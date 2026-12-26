import React,{createContext,useContext,useEffect,useState,useRef} from 'react'
import groups from './server/vote-groups.json'

const Context=createContext(null)
const offline=location.protocol==='file:'
const localKey='lampion-offline-favorites'
const empty={counts:{},selected:[]}
function localVotes(){
 const selected=JSON.parse(localStorage.getItem(localKey)||'[]')
 return {...empty,selected}
}
async function request(options){
 const response=await fetch('/api/favorites',{cache:'no-store',...options,signal:AbortSignal.timeout(12000)})
 if(!response.ok)throw Error('Vote service unavailable')
 return response.json()
}
export function FavoritesProvider({children}){
 const [data,update]=useState(empty)
 const [ready,setReady]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const revision=useRef(0),locked=useRef(false)
 async function refresh(){
  if(locked.current)return
  const current=++revision.current
  try{
   const next=offline?localVotes():await request()
   if(current===revision.current){update(next);setReady(true);setError('')}
  }catch{if(current===revision.current)setError('Favorit belum tersambung.')}
 }
 useEffect(()=>{
  refresh()
  const timer=setInterval(()=>{if(!document.hidden)refresh()},30000)
  window.addEventListener('focus',refresh)
  return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh);revision.current++}
 },[])
 async function toggle(id){
  if(locked.current)return
  if(!ready){await refresh();return}
  locked.current=true;revision.current++;setBusy(true)
  try{
   const selected=!data.selected.includes(id)
   if(offline){
    const existing=new Set(localVotes().selected)
    if(selected)existing.add(id);else existing.delete(id)
    localStorage.setItem(localKey,JSON.stringify([...existing]))
    update(localVotes())
   }else update(await request({method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,selected})}))
   setError('')
  }catch{setError('Perubahan favorit belum tersimpan. Coba lagi.')}
  finally{locked.current=false;setBusy(false)}
 }
 const winners=new Set()
 for(const ids of Object.values(groups)){
  const ranked=ids.map(id=>data.counts[id]||0).sort((a,b)=>b-a)
  const cutoff=Math.max(1,ranked[Math.min(2,ranked.length-1)])
  for(const id of ids)if(data.counts[id]>=cutoff)winners.add(id)
 }
 return <Context.Provider value={{data,busy,toggle,winners}}>{children}
 {error&&<div role="status" className="vote-message">{error} <button onClick={refresh}>Coba lagi</button></div>}
 </Context.Provider>
}
export function Favorite({id,name}){
 const {data,toggle,busy}=useContext(Context)
 const selected=data.selected.includes(id)
 return <button className="favorite-btn" disabled={busy} aria-pressed={selected} aria-label={'Favorit '+name} onClick={()=>toggle(id)}>
 <span aria-hidden="true">{selected?'♥':'♡'}</span>Favorit{offline?' lokal':''}{!offline&&data.counts[id]>0?' · '+data.counts[id]:''}
 </button>
}
export function BestSeller({id}){
 const {winners}=useContext(Context)
 return winners.has(id)?<span className="bestseller" title="Berdasarkan suara favorit pengunjung"><span aria-hidden="true">★</span> Best Seller</span>:null
}
