import assert from 'node:assert/strict'
import test from 'node:test'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { createRegisteredVideoTrialStore } from '../src/db/registered-video-trials'
import { createVideoGenerationTaskStore } from '../src/db/video-generation-tasks'
import { createStripePaymentStore } from '../src/db/stripe-payments'
import { findCreation, hideCreation, listCreations, publicCreation } from '../src/lib/creation-library'
import { creationMediaResponse } from '../src/lib/creation-storage'
import { protectVideoGenerationPoll } from '../src/lib/protected-video-generation'
import { withVideoDownloadAccess } from '../src/lib/video-download-access'

const origin = 'https://seedance3-pro.com'
const providerUrl = 'https://media.example.test/private-provider-result.mp4'
type TaskResponse = { task: { resultUrl: string; downloadUrl: string; downloadLocked: boolean; bonusVideo: boolean } }

async function fixture() {
  const h = await createD1TestDatabase()
  for (const id of ['owner', 'other']) {
    await h.db.prepare(`INSERT INTO user(id,name,email,email_verified,credit_balance,created_at,daily_credit_date)
      VALUES(?,?,?,1,100,?,date('now','+8 hours'))`).bind(id,id,`${id}@test.invalid`,Date.now()).run()
  }
  await createRegisteredVideoTrialStore(h.db).claim('owner','a'.repeat(64),null)
  const tasks = createVideoGenerationTaskStore(h.db)
  async function video(bonus: boolean) {
    const reserved = await tasks.reserveAndCreate('owner',5,{
      // Deliberately share a workflow: access follows funding, never model names.
      workflowId:'test-workflow',duration:5,resolution:'768p',aspectRatio:'16:9',
    }, undefined, bonus ? {videoBonus:true,bonusOnly:true} : {paidOnly:true})
    assert.ok(reserved)
    await h.db.prepare(`UPDATE video_generation_task SET status='succeeded',result_url=? WHERE id=?`)
      .bind(providerUrl,reserved.task.id).run()
    await h.db.prepare(`UPDATE generation_credit_reservation SET status='settled' WHERE id=?`)
      .bind(reserved.task.reservationId).run()
    return reserved.task.id
  }
  const bonusId = await video(true), paidId = await video(false)
  const payments = createStripePaymentStore(h.db)
  async function order(id: string, userId='owner', live=true, paid=true) {
    await payments.createOrder(id,userId,'price_pack',live)
    if (paid) await payments.fulfill({eventId:`evt_${id}`,orderId:id,sessionId:`cs_${id}`,paymentIntentId:`pi_${id}`})
  }
  async function status(id=bonusId,userId='owner') {
    const request = new Request(`${origin}/api/videos/status?task=${id}`)
    const response = await protectVideoGenerationPoll({request,localTaskId:id,
      getSession:async()=>({user:{id:userId}}),taskStore:tasks,
      query:async()=>{throw new Error('Completed task must not query provider')},
    })
    return withVideoDownloadAccess(response,h.db,request.url)
  }
  return {...h,bonusId,paidId,order,payments,status}
}

test('bonus playback is available while site downloads and provider URLs are locked; paid videos are unaffected',async()=>{
  const h=await fixture()
  try {
    const rows=await listCreations(h.db,['owner'])
    const row=rows.items.find(row=>row.id===h.bonusId)!
    const item=publicCreation(row)
    assert.equal(item.bonusVideo,true);assert.equal(item.downloadLocked,true)
    assert.ok(item.mediaUrl);assert.equal(item.downloadUrl,null)
    const paid=publicCreation(rows.items.find(row=>row.id===h.paidId)!)
    assert.equal(paid.bonusVideo,false);assert.equal(paid.downloadLocked,false);assert.ok(paid.downloadUrl)
    const deniedFetch:typeof fetch=async()=>assert.fail('Locked download must not access upstream')
    const bucket={get:async()=>assert.fail('Locked download must not access R2')} as unknown as R2Bucket
    for(const stored of [null,'creations/saved']) for(const method of ['GET','HEAD']) {
      const response=await creationMediaResponse(new Request(`${origin}${item.mediaUrl}&download=1`,{method}),{...row,storage_key:stored},bucket,deniedFetch)
      assert.equal(response.status,403)
      assert.equal(response.headers.get('cache-control'),'private, no-store')
      assert.equal(response.headers.get('content-disposition'),null)
      if(method==='GET')assert.equal((await response.json() as {code:string}).code,'VIDEO_DOWNLOAD_REQUIRES_PURCHASE')
      else assert.equal(await response.text(),'')
    }
    const stream=await creationMediaResponse(new Request(`${origin}${item.mediaUrl}`,{headers:{range:'bytes=4-'}}),row,bucket,async(url,init)=>{
      assert.equal(url,providerUrl);assert.equal((init?.headers as Record<string,string>).range,'bytes=4-')
      return new Response('video',{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 4-8/9'}})
    })
    assert.equal(stream.status,206);assert.equal(await stream.text(),'video')
    assert.equal(stream.headers.get('content-disposition'),null)
    const head=await creationMediaResponse(new Request(`${origin}${item.mediaUrl}`,{method:'HEAD'}),row,bucket,async(_url,init)=>{
      assert.equal(init?.method,'GET');return new Response(null,{headers:{'content-type':'video/mp4','content-length':'9'}})
    })
    assert.equal(head.status,200);assert.equal(await head.text(),'')
    const result=await h.status()
    const body=await result.json() as TaskResponse
    assert.equal(result.status,200);assert.equal(body.task.downloadLocked,true)
    assert.equal(body.task.bonusVideo,true)
    assert.equal(body.task.resultUrl,`${origin}${item.mediaUrl}`)
    assert.equal(body.task.downloadUrl,`${origin}${item.mediaUrl}&download=1`)
    assert.equal(JSON.stringify(body).includes(providerUrl),false)
    assert.equal((await (await h.status(h.paidId)).json() as TaskResponse).task.resultUrl,providerUrl)
  } finally {await h.dispose()}
})

test('only a successful live purchase by the owner unlocks old bonus videos, without a balance requirement or download charge',async()=>{
  const h=await fixture()
  try {
    const locked=async()=>publicCreation((await findCreation(h.db,['owner'],h.bonusId))!).downloadLocked
    await h.order('pending','owner',true,false)
    await h.order('test','owner',false)
    await h.order('other','other')
    assert.equal(await locked(),true,'pending, test and other-account orders cannot unlock')
    await h.order('purchase')
    await h.db.prepare('UPDATE user SET credit_balance=0,video_bonus_credits=0 WHERE id=?').bind('owner').run()
    assert.equal(await locked(),false,'unlock persists after all credits are spent')
    assert.equal((await (await h.status()).json() as TaskResponse).task.downloadLocked,false)
    const row=(await findCreation(h.db,['owner'],h.bonusId))!
    assert.ok(publicCreation(row).downloadUrl)
    const response=await creationMediaResponse(new Request(`${origin}/api/creations/media?id=${h.bonusId}&download=1`),row,{} as R2Bucket,
      async()=>new Response('video',{headers:{'content-type':'video/mp4'}}))
    assert.equal(response.status,200);assert.match(response.headers.get('content-disposition')!,/^attachment;/)
    assert.equal(await response.text(),'video')
    assert.equal(await h.db.prepare('SELECT credit_balance FROM user WHERE id=?').bind('owner').first('credit_balance'),0)
    await h.payments.reverse('evt_refund','pi_purchase','charge.refunded')
    assert.equal(await locked(),true,'reversed orders do not count as a valid purchase')
    await h.order('repurchase')
    assert.equal(await locked(),false)
  } finally {await h.dispose()}
})

test('bonus result access preserves ownership and retention and fails closed if access cannot be checked',async()=>{
  const h=await fixture()
  try {
    assert.equal(await findCreation(h.db,['other'],h.bonusId),null)
    const forbidden=await h.status(h.bonusId,'other')
    assert.equal(forbidden.status,404)
    assert.equal((await forbidden.text()).includes(providerUrl),false)
    const row=(await findCreation(h.db,['owner'],h.bonusId))!
    await hideCreation(h.db,row)
    const deleted=await h.status()
    assert.equal(deleted.status,410);assert.equal((await deleted.text()).includes(providerUrl),false)
    const brokenDb={prepare:()=>{throw new Error('Database unavailable')},batch:()=>{}} as unknown as D1Database
    const failure=await withVideoDownloadAccess(Response.json({task:{id:h.bonusId,status:'succeeded',resultUrl:providerUrl}}),brokenDb,origin)
    assert.equal(failure.status,503);assert.equal((await failure.text()).includes(providerUrl),false)
    const queued=Response.json({task:{id:h.bonusId,status:'queued'}},{status:202})
    assert.equal(await withVideoDownloadAccess(queued,brokenDb,origin),queued,'pending responses need no entitlement query')
  } finally {await h.dispose()}
})
