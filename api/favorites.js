import {votesHandler} from '../server/votes.js'
async function redis(...command){
 const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL
 const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN
 if(!url||!token)throw Error('Redis configuration required')
 const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)})
 const data=await response.json()
 if(!response.ok||data.error)throw Error('Vote store unavailable')
 return data.result
}
const counts='lampion:v1:counts'
const userKey=voter=>'lampion:v1:voter:'+voter
export default votesHandler({
 async set(voter,id,selected){
  const change=selected?'SADD':'SREM'
  await redis('EVAL',"if redis.call(ARGV[1],KEYS[1],ARGV[2])==1 then redis.call('HINCRBY',KEYS[2],ARGV[2],ARGV[3]) end return 1",2,userKey(voter),counts,change,id,selected?1:-1)
 },
 async read(voter){
  const [pairs,selected]=await Promise.all([redis('HGETALL',counts),redis('SMEMBERS',userKey(voter))])
  const totals={}
  for(let i=0;i<pairs.length;i+=2)totals[pairs[i]]=Number(pairs[i+1])
  return {counts:totals,selected}
 }
})
