import React,{useEffect,useRef,useState} from 'react'

export default function Scene({products,photo,Icon}){
 const [index,setIndex]=useState(0)
 const [playing,setPlaying]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [visible,setVisible]=useState(false)
 const root=useRef(null),touch=useRef(null)
 const count=products.length
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.25})
  observer.observe(root.current)
  return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(!visible || !playing)return
  const timer=setTimeout(()=>setIndex((index+1)%count),1500)
  return ()=>clearTimeout(timer)
 },[index,count,visible,playing])
 function move(step){
  setIndex(current=>(current+step+count)%count)
 }
 return <section ref={root} className="journey" aria-label="Koleksi mochi" aria-roledescription="karusel"
  onKeyDown={e=>{
   if(e.key==='ArrowRight')move(1)
   if(e.key==='ArrowLeft')move(-1)
  }}>
  <div className="stage">
   <div className="eyebrow">Koleksi Mochi Lampion</div>
   <div className="orbit" aria-hidden="true"
    onTouchStart={e=>touch.current=e.touches[0]}
    onTouchEnd={e=>{
     if(!touch.current)return
     const dx=e.changedTouches[0].clientX-touch.current.clientX
     const dy=e.changedTouches[0].clientY-touch.current.clientY
     if(Math.abs(dx)>Math.max(42,Math.abs(dy)))move(dx<0?1:-1)
     touch.current=null
    }}>
    {products.map(([,flavor],i)=>{
     const offset=(i-index+count+Math.floor(count/2))%count-Math.floor(count/2)
     if(Math.abs(offset)>3)return null
     const pos=Math.min(3,Math.abs(offset))
     return <img key={flavor} alt="" src={photo('menu-'+flavor+(flavor==='keranjang'?'-box':''))}
      data-depth={pos} style={{'--side':Math.sign(offset),zIndex:4-pos}}
      draggable="false" onClick={()=>move(offset)}/>
    })}
   </div>
   <div className="captions" aria-live={playing?'off':'polite'} aria-atomic="true">
    {products.map(([name,key,,description],i)=><div className="caption" key={key} aria-hidden={i!==index}>
     <h2>{name}</h2>
     <p>{description}</p>
    </div>)}
   </div>
   <div className="orbit-controls">
    <button aria-label="Produk sebelumnya" onClick={()=>move(-1)}><Icon name="left"/></button>
    <span>{String(index+1).padStart(2,'0')} / {count}</span>
    <button aria-label="Produk berikutnya" onClick={()=>move(1)}><Icon name="right"/></button>
    <button aria-label={playing?'Jeda putaran':'Mulai putaran'} onClick={()=>setPlaying(!playing)}>
     <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d={playing?'M3 2h3v12H3zm7 0h3v12h-3z':'M3 1l11 7-11 7z'}/>
     </svg>
    </button>
   </div>
   <button className="next-collection" onClick={()=>document.getElementById('koleksi-produk').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>
    Koleksi Produk Lampion <Icon name="arrow"/>
   </button>
  </div>
 </section>
}
