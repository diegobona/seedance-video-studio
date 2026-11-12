import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { VGENV_WORKFLOW_ID, VGENV_UPSCALE_WORKFLOW_ID } from '../scripts/vgenv-video.mjs'
import { selectVideoWorkflow, assertVideoProviderConfigured, isVgenvWorkflow, submitVideoTask } from '../src/lib/video-providers'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'

for (const firstRead of ['header-first','concurrent','enhanced'] as const) test(`${firstRead}: account header and video share one signup bonus without funding images`, async () => {
  const { db, dispose } = await createD1TestDatabase()
  try {
    await db.prepare(`INSERT INTO "user"(id,name,email,email_verified,credit_balance,daily_credit_date)
      VALUES('bonus-route-user','Bonus user','bonus-route@example.test',1,0,date('now','+8 hours'))`).run()
    await db.prepare(`INSERT INTO account(id,account_id,provider_id,user_id)
      VALUES('bonus-route-google','bonus-route-google','google','bonus-route-user')`).run()
    const enhanced = firstRead === 'enhanced'
    const cost = enhanced ? 9 : 5
    const resolution = enhanced ? '1080p' : '768p'
    const submissions: Record<string,unknown>[] = []
    let signedIn = true
    const env = { DATABASE_BACKEND:'d1', DB:db, BETTER_AUTH_SECRET:'bonus-routes-test-secret-at-least-32-characters',
      GUEST_VIDEO_PROVIDER:'yir', VGENV_API_KEY:'test-only', VIDEO_REFERENCES:{}, IMAGE_RATE_LIMITER:{limit:async()=>({success:true})} }
    async function load(route: string, method: 'GET' | 'POST') {
      const file = new URL(`../src/routes/api/${route}.ts`, import.meta.url)
      const fallback = createRequire(file)
      const modules: Record<string,unknown> = {
        '@tanstack/react-router':{createFileRoute:()=> (value:unknown)=>value},'@tanstack/react-start':{},'cloudflare:workers':{env},
        '../../../lib/auth':{createAuth:()=>({api:{getSession:async()=>signedIn?{user:{id:'bonus-route-user'}}:null}})},
        '../../../lib/video-task-activity':{createTrackedVideoTaskStore:(store:unknown)=>store,createVideoTaskActivity:()=>({})},
        '../../../lib/creation-library':{recordVideoCreation:async()=>{}},
        '../../../lib/video-providers':{selectVideoWorkflow,assertVideoProviderConfigured,isVgenvWorkflow,VGENV_WORKFLOW_ID,VGENV_UPSCALE_WORKFLOW_ID,
          submitVideoTask:async(payload:Parameters<typeof submitVideoTask>[0],options:Parameters<typeof submitVideoTask>[1])=>submitVideoTask(payload,{
            ...options,fetchImpl:async(_url,init)=>{submissions.push(JSON.parse(String(init?.body)));return Response.json({id:'bonus-route-provider-job'})},
          })},
      }
      const exports = {} as {Route:{server:{handlers:Record<string,(input:{request:Request})=>Promise<Response>>}}}
      const compiled=ts.transpileModule(await readFile(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
      runInNewContext(compiled,{exports,require:(name:string)=>modules[name]??fallback(name),Request,Response,Headers,URL,crypto,console,Date})
      return (query='',body?:object,source='video') => exports.Route.server.handlers[method]({request:new Request(`https://seedance3-pro.com/api/${route}${query}`,{
        method,headers:{origin:'https://seedance3-pro.com','content-type':'application/json','cf-connecting-ip':'203.0.113.37','x-seedance-credit-source':source},
        ...(body?{body:JSON.stringify(body)}:{}),
      })})
    }
    const balance=await load('credits/balance','GET')
    const generate=await load('videos/generate','POST')
    const payload={prompt:'A paper boat floats across a quiet moonlit lake',duration:5,resolution,aspectRatio:'16:9',optimizePrompt:false}
    const firstResponses=firstRead==='header-first' ? [await balance('?account_summary=1')]
      : await Promise.all([balance('?account_summary=1'),balance('?guest_video=1')])
    for (const response of firstResponses) {
      assert.equal(response.status,200)
      assert.equal((await response.json() as any).credits.remaining,3,'the first header read waits for the one-time grant')
    }
    const headerReads=await Promise.all([balance('?account_summary=1'),balance('?account_summary=1')])
    for (const response of headerReads) assert.equal((await response.json() as any).credits.remaining,3)
    assert.equal((await db.prepare('SELECT count(*) AS claims FROM video_signup_bonus WHERE user_id=?').bind('bonus-route-user').first<{claims:number}>())?.claims,1)
    assert.equal((await (await balance()).json() as any).credits.remaining,0,'ordinary balance remains usable for images and excludes video-only credit')
    const initial=await balance('?guest_video=1')
    assert.equal(initial.status,200)
    const initialCredits=(await initial.json() as any).credits
    assert.equal(initialCredits.remaining,3)
    assert.equal(initialCredits.bonusRemaining,3)
    assert.equal(initialCredits.paidRemaining,0)
    assert.equal(initialCredits.guest,false)
    assert.equal(initialCredits.authenticated,true)
    assert.equal(initialCredits.minVideoCost,4)
    for(const duration of [4,5]) assert.equal((await generate('',{...payload,duration})).status,402)
    assert.equal(submissions.length,0,'no provider call before sufficient credits')
    assert.equal((await generate('',payload,'trial')).status,403,'changing the header cannot unlock a free video')
    assert.equal((await balance('?guest_image=1')).status,200)
    assert.equal((await (await balance('?guest_image=1')).json() as any).credits.remaining,0,'image balance excludes video bonus')
    await db.prepare('UPDATE "user" SET credit_balance=credit_balance+? WHERE id=?').bind(cost-3,'bonus-route-user').run()
    assert.equal((await (await balance('?guest_video=1')).json() as any).credits.remaining,cost)
    const header=(await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(header.remaining,cost)
    assert.equal(header.paidRemaining,cost-3)
    assert.equal(header.bonusRemaining,3)
    assert.equal((await (await balance('?guest_image=1')).json() as any).credits.remaining,cost-3)
    for(const invalid of [{resolution:'4k'},{upscale:'2x'},{duration:300},{resolution:'1080p',inputMode:'frames',referenceImageIds:['a'.repeat(32),'b'.repeat(32)]}]) {
      assert.equal((await generate('',{...payload,...invalid})).status,400,'unsupported or client-controlled quality cannot reach reservation')
    }
    assert.equal(submissions.length,0)
    assert.equal((await (await balance('?account_summary=1')).json() as any).credits.remaining,cost)
    assert.equal((await generate('',payload,'paid')).status,402,'explicit paid-only cannot spend bonus credits')
    const responses=await Promise.all([generate('',payload),generate('',payload)])
    assert.deepEqual(responses.map(r=>r.status).sort(),[202,402])
    assert.equal(submissions.length,1)
    assert.equal(submissions[0].resolution,'768p')
    assert.equal(submissions[0].upscale,enhanced?'2x':'none','the paid enhanced tariff reaches the actual provider body')
    assert.equal((await (await balance('?guest_video=1')).json() as any).credits.remaining,0)
    assert.equal((await (await balance('?account_summary=1')).json() as any).credits.remaining,0)
    if(enhanced){
      const task=await db.prepare('SELECT id,workflow_id,resolution FROM video_generation_task WHERE user_id=?').bind('bonus-route-user').first<{id:string;workflow_id:string;resolution:string}>()
      assert.ok(task);assert.equal(task.workflow_id,VGENV_UPSCALE_WORKFLOW_ID);assert.equal(task.resolution,'1080p')
      const store=createD1VideoGenerationTaskStore(db)
      const claimed=await store.claimForPoll(task.id,'bonus-route-user',new Date(Date.now()+1000),30000)
      assert.ok(claimed?.leaseUntil)
      await store.finalizeFailure(task.id,'Synthetic provider failure',claimed.leaseUntil)
      await store.finalizeFailure(task.id,'Duplicate failure',claimed.leaseUntil)
      const refunded=(await (await balance('?account_summary=1')).json() as any).credits
      assert.equal(refunded.remaining,9);assert.equal(refunded.bonusRemaining,3);assert.equal(refunded.paidRemaining,6)
      assert.equal((await (await balance('?guest_image=1')).json() as any).credits.remaining,6,'failed enhanced generation restores paid and bonus pools exactly once')
    }
    signedIn=false
    assert.equal((await balance('?account_summary=1')).status,401)
    assert.equal((await balance('?account_summary=1&guest_image=1')).status,401)
    assert.equal((await generate('',payload)).status,401)
    assert.equal(submissions.length,1)
    const anonymous=(await (await balance('?guest_video=1')).json() as any).credits
    assert.equal(anonymous.loginRequired,true)
    assert.equal(anonymous.signupGrant,3)
    const images=(await (await balance('?guest_image=1')).json() as any).credits
    assert.equal(images.guest,true)
    assert.equal(images.maxImages,2)
  } finally { await dispose() }
})
