import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { creationMediaResponse } from '../src/lib/creation-storage'
import type { CreationAsset } from '../src/lib/creation-library'

test('media route diagnostics report only safe failure phase and name, never provider URLs or account details',async()=>{
  const source=await readFile(new URL('../src/routes/api/creations.media.ts',import.meta.url),'utf8')
  const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  for(const phase of ['ACCESS','LOOKUP','STREAM']){
    const failure=new Error('secret-session, private-prompt, https://cdn.test/media?signature=private')
    failure.name='TypeError'
    const logs:unknown[]=[]
    const exports={} as {Route:{server:{handlers:{GET:(args:{request:Request})=>Promise<Response>}}}}
    const modules:Record<string,unknown>={
      '@tanstack/react-router':{createFileRoute:()=>((value:unknown)=>value)},
      'cloudflare:workers':{env:{VIDEO_REFERENCES:{}}},
      '../../lib/creation-access':{creationAccess:async()=>{if(phase==='ACCESS')throw failure;return {db:{},owners:['owner']}}},
      '../../lib/creation-library':{findCreation:async()=>{if(phase==='LOOKUP')throw failure;return {status:'succeeded'}}},
      '../../lib/creation-storage':{creationMediaResponse:async()=>{throw failure}},
    }
    runInNewContext(compiled,{exports,require:(name:string)=>modules[name],URL,Response,Error,console:{error:(value:string)=>logs.push(JSON.parse(value))}})
    const response=await exports.Route.server.handlers.GET({request:new Request('https://site.test/api/creations/media?id=private-task')})
    assert.equal(response.status,503);assert.equal(await response.text(),'')
    assert.deepEqual(logs,[{event:'creation_media_response_failed',name:'TypeError',code:`MEDIA_${phase}_FAILED`}])
  }
})

test('fresh GET-signed provider media supports local HEAD without leaking or reading its body',async()=>{
  const row:CreationAsset={id:'123e4567-e89b-42d3-a456-426614174000',user_id:'owner',kind:'video',source_url:'https://cdn.example.test/video?signature=private',storage_key:null,mime_type:'video/mp4',prompt:null,model:null,created_at:Date.now(),expires_at:Date.now()+60000,archive_attempts:0,deleted_at:null,bonus_video:1,download_locked:1}
  let cancelled=false,calls=0
  const response=await creationMediaResponse(new Request('https://site.test/api/creations/media',{method:'HEAD',headers:{range:'bytes=0-10'}}),row,{} as R2Bucket,async(_url,init)=>{
    calls++
    if(init?.method==='HEAD')return new Response('Signature is for GET',{status:403})
    assert.deepEqual(init?.headers,{})
    return new Response(new ReadableStream({cancel(){cancelled=true}}),{headers:{'content-type':'video/mp4','content-length':'1024','accept-ranges':'bytes'}})
  })
  assert.equal(response.status,200);assert.equal(response.headers.get('content-length'),'1024')
  assert.equal(await response.text(),'');assert.equal(cancelled,true);assert.equal(calls,1)
  assert.equal(response.headers.get('content-disposition'),null)
  assert.equal(response.headers.get('location'),null)
})

// Execute the actual storage module inside workerd, against a real local R2
// binding. Plain object mocks do not reproduce R2's full-object range metadata.
test('R2 playback returns full GET/HEAD as 200 and byte ranges as 206, preserving locked downloads', async()=>{
  const source=await readFile(new URL('../src/lib/creation-storage.ts',import.meta.url),'utf8')
  const library=await readFile(new URL('../src/lib/creation-library.ts',import.meta.url),'utf8')
  const compile=(value:string)=>ts.transpileModule(value,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
  const runtime=new Miniflare(convertV4MiniflareOptions({
    compatibilityDate:'2026-09-18',r2Buckets:{BUCKET:'local-video-test'},
    modules:[
      {type:'ESModule',path:'worker.mjs',contents:`import {creationMediaResponse} from './creation-storage.mjs';
        export default {async fetch(request,env){
          if(request.method==='PUT'){await env.BUCKET.put('video',await request.arrayBuffer(),{httpMetadata:{contentType:'video/mp4'}});return new Response('stored');}
          return creationMediaResponse(request,{id:'123e4567-e89b-42d3-a456-426614174000',kind:'video',storage_key:'video',mime_type:'video/mp4',expires_at:Date.now()+60000,download_locked:1},env.BUCKET);
        }}`},
      {type:'ESModule',path:'creation-storage.mjs',contents:compile(source).replace("'./creation-library'","'./creation-library.mjs'")},
      {type:'ESModule',path:'creation-library.mjs',contents:compile(library)},
    ],
  }))
  try {
    const bytes=new Uint8Array(1024);for(let index=0;index<bytes.length;index++)bytes[index]=index%256
    assert.equal((await runtime.dispatchFetch('https://test.invalid/media',{method:'PUT',body:bytes})).status,200)
    for(const method of ['GET','HEAD']){
      const response=await runtime.dispatchFetch('https://test.invalid/media',{method})
      assert.equal(response.status,200,`${method} without Range is a complete representation`)
      assert.equal(response.headers.get('content-range'),null)
      assert.equal(response.headers.get('content-length'),'1024')
      assert.equal(response.headers.get('content-type'),'video/mp4')
      assert.equal(response.headers.get('cache-control'),'private, no-store')
      assert.equal((await response.arrayBuffer()).byteLength,method==='HEAD'?0:1024)
    }
    for(const [range,offset,length]of [['bytes=0-99',0,100],['bytes=100-',100,924],['bytes=-64',960,64]] as const){
      const response=await runtime.dispatchFetch('https://test.invalid/media',{headers:{range}})
      assert.equal(response.status,206)
      assert.equal(response.headers.get('content-range'),`bytes ${offset}-${offset+length-1}/1024`)
      assert.equal(response.headers.get('content-length'),String(length))
      assert.deepEqual(new Uint8Array(await response.arrayBuffer()),bytes.slice(offset,offset+length))
    }
    for(const method of ['GET','HEAD']){
      const response=await runtime.dispatchFetch('https://test.invalid/media?download=1',{method})
      assert.equal(response.status,403)
      await response.body?.cancel()
    }
  } finally {await runtime.dispose()}
})
