import {randomUUID} from 'node:crypto'
import groups from './vote-groups.json' with {type:'json'}
const ids=new Set(Object.values(groups).flat())
export function votesHandler(store,secure=true){
 return async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store')
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  try{
   const saved=req.headers.cookie?.match(/(?:^|; *)lampion_voter=([a-f0-9-]{36})(?:;|$)/)?.[1]
   let voter=saved
   if(req.method==='PUT'){
    if(!voter || !req.headers['content-type']?.startsWith('application/json'))return reply(400,{})
    let body=req.body
    if(body===undefined){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>1024)return reply(413,{})}body=raw}
    if(typeof body==='string')body=JSON.parse(body)
    if(!ids.has(body?.id)||typeof body.selected!=='boolean')return reply(400,{})
    await store.set(voter,body.id,body.selected)
   }else if(req.method==='GET'){
    if(!voter){voter=randomUUID();res.setHeader('Set-Cookie','lampion_voter='+voter+'; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict'+(secure?'; Secure':''))}
   }else return reply(405,{})
   reply(200,await store.read(voter))
  }catch(err){reply(err instanceof SyntaxError?400:503,{error:'Suara belum dapat disinkronkan.'})}
 }
}
