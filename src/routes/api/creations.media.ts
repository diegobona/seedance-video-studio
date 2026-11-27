import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'
import { creationAccess } from '../../lib/creation-access'
import { findCreation } from '../../lib/creation-library'
import { creationMediaResponse } from '../../lib/creation-storage'
async function serve({request}:{request:Request}) {
  let code='MEDIA_ACCESS_FAILED'
  try {
    const {db,owners}=await creationAccess(request,env)
    code='MEDIA_LOOKUP_FAILED'
    const row=await findCreation(db,owners,new URL(request.url).searchParams.get('id')??'')
    if(!row || row.status!=='succeeded')return new Response(null,{status:404,headers:{'cache-control':'no-store'}})
    code='MEDIA_STREAM_FAILED'
    return await creationMediaResponse(request,row,env.VIDEO_REFERENCES)
  } catch(error) {
    const name=error instanceof Error && /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(error.name)?error.name:'Error'
    console.error(JSON.stringify({event:'creation_media_response_failed',name,code}))
    return new Response(null,{status:503,headers:{'cache-control':'private, no-store',vary:'Cookie'}})
  }
}
export const Route=createFileRoute('/api/creations/media')({server:{handlers:{GET:serve,HEAD:serve}}})
