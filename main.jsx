import React,{useState,useEffect,useRef,useId} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import Scene from './Scene'
import './journey.css'
import Dust from './Dust'
import './style.css'
import navbarLogo from './branding/navbar-logo.png'

const photo=(key,small=false)=>'./'+key+(small?'-small':'')+'.webp'
const products=[
 ['Kacang','kacang',25000,'Kulit mochi yang lembut dan kenyal berpadu dengan gurihnya kacang sangrai.'],
 ['Cokelat','cokelat',30000,'Mochi kenyal berbalut bubuk kakao dengan isian cokelat pekat yang lumer.'],
 ['Matcha','matcha',30000,'Aroma teh hijau dalam setiap gigitan, dengan isian krim matcha yang lembut.'],
 ['Ovomaltine','ovomaltine',null,'Perpaduan rasa cokelat malt dan mochi yang lembut serta kenyal.'],
 ['Keju','keju',null,'Rasa keju yang gurih berpadu dengan kelembutan mochi.'],
 ['Durian','durian',null,'Varian mochi dengan aroma dan rasa durian yang khas.'],
 ['Nutella','nutella',null,'Paduan mochi lembut dengan rasa cokelat hazelnut yang khas.']
]
const money=n=>'Rp'+n.toLocaleString('id-ID')
const priceLabel=n=>n===null?'Konfirmasi harga':money(n)
const pad=n=>String(n).padStart(2,'0')
const flavorColors={
 ovomaltine:['#ffe6bc','#c77a36','#784021','#d8a060'],
 keju:['#fff5d6','#f0cd65','#b68a32','#fff2a8'],
 durian:['#fff5c7','#d5c468','#a89b36','#efe99c'],
 nutella:['#f9e2cf','#ad6744','#633525','#c59873']
}
function FlavorArt({flavor,small=false,label='' }){
 const id=useId(),palette=flavorColors[flavor]
 if(!palette)return <img src={photo(flavor,small)} alt={label}/>
 const [light,mid,dark,accent]=palette
 return <svg className="flavor-illustration" viewBox="0 0 640 640" role={label?'img':undefined} aria-label={label?'Ilustrasi '+label:undefined} aria-hidden={!label} xmlns="http://www.w3.org/2000/svg">
  <defs>
   <radialGradient id={id+'bg'} cx="52%" cy="42%" r="70%"><stop stopColor={light}/><stop offset="1" stopColor={mid}/></radialGradient>
   <radialGradient id={id+'shell'} cx="32%" cy="22%" r="80%"><stop stopColor="#fffaf1"/><stop offset=".65" stopColor="#f4e2cc"/><stop offset="1" stopColor="#d4ae8c"/></radialGradient>
   <radialGradient id={id+'core'} cx="38%" cy="28%" r="75%"><stop stopColor={accent}/><stop offset=".65" stopColor={mid}/><stop offset="1" stopColor={dark}/></radialGradient>
  </defs>
  <rect width="640" height="640" rx="40" fill={'url(#'+id+'bg)'}/>
  <circle cx="320" cy="320" r="245" fill="none" stroke="#fff8" strokeWidth="2"/>
  <circle cx="320" cy="320" r="210" fill="none" stroke="#fff5" strokeWidth="1.5"/>
  <ellipse cx="326" cy="492" rx="206" ry="39" fill={dark} opacity=".16"/>
  <g transform="rotate(-17 260 300)">
   <ellipse cx="225" cy="305" rx="142" ry="129" fill={'url(#'+id+'shell)'}/>
   <ellipse cx="194" cy="241" rx="57" ry="25" fill="white" opacity=".48"/>
  </g>
  <g transform="rotate(17 404 369)">
   <ellipse cx="405" cy="384" rx="158" ry="124" fill={'url(#'+id+'shell)'}/>
   <ellipse cx="405" cy="365" rx="124" ry="94" fill={'url(#'+id+'core)'}/>
   <ellipse cx="372" cy="335" rx="56" ry="17" fill="#fff" opacity=".22"/>
   {Array.from({length:14},(_,i)=><circle key={i} cx={405+Math.cos(i*2.4)*(36+(i%4)*19)} cy={365+Math.sin(i*2.4)*(18+(i%4)*15)} r={3+i%4} fill={dark} opacity=".28"/>)}
  </g>
  {Array.from({length:20},(_,i)=><circle key={i} cx={320+Math.cos(i*2.4)*(240+(i%3)*17)} cy={320+Math.sin(i*2.4)*(235+(i%3)*14)} r={2+i%5} fill={dark} opacity=".25"/>)}
 </svg>
}
function initialCart(){
 try{
  const saved=JSON.parse(localStorage.getItem('mochi-cart')||'[]')
  return products.map((_,i)=>Number.isSafeInteger(saved?.[i])?Math.max(0,saved[i]):0)
 }catch{return products.map(()=>0)}
}
const menu=['Beranda','Varian Rasa','Tentang Kami','FAQ']
function Icon({name}){
 const paths={bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M5 19 19 5',menu:'M3 8h18M3 16h18',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7'}
 return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
const brandTop = 'Mochi Kaswari'
const brandBottom = 'Lampion'
const brandName = brandTop+' '+brandBottom
function Brand(){return <span className="brand"><svg viewBox="0 0 44 50" width="39" fill="currentColor" aria-hidden="true">
<rect x="14" y="2" width="16" height="4" rx="2"/><ellipse cx="22" cy="21" rx="21" ry="14.5"/><g stroke="#fff1de" fill="none" strokeWidth="1.4"><ellipse cx="22" cy="21" rx="13" ry="15"/><ellipse cx="22" cy="21" rx="5" ry="15"/></g><rect x="14" y="36" width="16" height="4" rx="2"/><path d="M19 41h6v7h-6z"/></svg>{brandName}</span>}
import Landscape from './Landscape'
function App(){
 const [index,select]=useState(0),[panel,open]=useState(''),[qty,setQty]=useState(1)
 const [cart,setCart]=useState(initialCart)
 const [copied,copy]=useState(false)
 const dialog=useRef()
 const [active,setActive]=useState(0)
 const [name,key,price,desc]=products[index]
 const count=cart.reduce((a,b)=>a+b,0)
 const total=cart.reduce((n,q,i)=>n+(products[i][2]??0)*q,0)
 const hasPendingPrice=products.some(([, ,p],i)=>p===null&&cart[i]>0)
 const totalLabel=hasPendingPrice?(total?'Subtotal '+money(total)+' + harga konfirmasi':'Total menunggu konfirmasi'):'Total '+money(total)
 const summary=['Pesanan Mochi Lampion',...products.map(([n,,p],i)=>cart[i]&&n+' × '+cart[i]+' kotak — '+(p===null?'harga konfirmasi':money(cart[i]*p))).filter(Boolean),totalLabel].join('\n')
 useEffect(()=>{if(panel)dialog.current.showModal();else dialog.current.close();copy(false)},[panel])
 function change(i,n){
  const next=cart.map((q,j)=>i===j?q+n:q)
  localStorage.setItem('mochi-cart',JSON.stringify(next))
  setCart(next)
 }
 function order(i){select(i);setQty(1);open('Pesan Mochi')}
 function nav(label){
  dialog.current.close()
  open('')
  document.getElementById(['home','rasa','cerita','faq'][menu.indexOf(label)]).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{threshold:.12})
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
  const hero=document.querySelector('main'),story=document.querySelector('#cerita')
  const sections=[hero,document.querySelector('#rasa'),story,document.querySelector('#faq')]
  const header=document.querySelector('header')
  function scroll(){
   hero.style.setProperty('--shift',Math.min(scrollY,innerHeight)*.13+'px')
   story.style.setProperty('--drift',(story.getBoundingClientRect().top-innerHeight*.4)*.09+'px')
   header.classList.toggle('scrolled',scrollY>24)
   const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2
   setActive(atEnd?3:sections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.35))
  }
  scroll()
  window.addEventListener('scroll',scroll,{passive:true})
  return ()=>{observer.disconnect();window.removeEventListener('scroll',scroll)}
 },[])
 const links=menu.map((label,i)=><button key={label} aria-current={active===i?'location':undefined} onClick={()=>nav(label)}>{label}</button>)
 function stepper(q,fn,min=0){return <span className="step"><button aria-label="Kurangi" disabled={q<=min} onClick={()=>fn(-1)}>−</button>{q}<button aria-label="Tambah" onClick={()=>fn(1)}>+</button></span>}
 return <>
 <header className="glass">
 <button className="home-logo" aria-label={brandName+' — Beranda'} onClick={()=>nav(menu[0])}>
  <svg viewBox="150 100 954 1060" aria-hidden="true">
   <filter id="red-ink" colorInterpolationFilters="sRGB">
    {/* Use the difference between red and green as opacity so white becomes transparent. */}
    <feColorMatrix values="0 0 0 0 .92
                           0 0 0 0 0
                           0 0 0 0 0
                           1.12 -1.12 0 0 -.02"/>
   </filter>
   <image href={navbarLogo} width="1254" height="1254" filter="url(#red-ink)"/>
  </svg>
  <span>{brandTop} <small>{brandBottom}</small></span>
 </button>
 <nav>{links}</nav>
 <button className="cart" aria-label={'Keranjang, '+count+' kotak'} onClick={()=>open('Keranjang')}><Icon name="bag"/><span>Keranjang</span><b>{count}</b></button>
 <button className="burger" aria-label="Menu" onClick={()=>open('Menu')}><Icon name="menu"/></button>
 </header>
 <main id="home" className={key}>
 <div className="art" key={key}><FlavorArt flavor={key} label={'mochi rasa '+name}/></div>
 <Dust/>
 <section className="intro">
 <div className="eyebrow">Khas Sukabumi</div>
 <h1>Mochi <br/>Lampion<span>.</span></h1>
 <p aria-live="polite">{desc}</p>
 <button className="primary" onClick={()=>order(index)}>Pesan Sekarang <Icon name="arrow"/></button>
 </section>
 <footer>
 <div className="flavors">{products.map(([n,k],i)=><button key={k} className="glass" aria-pressed={index===i} onClick={()=>select(i)}><FlavorArt flavor={k} small/>{n}</button>)}</div>
 <div className="controls">
 <button className="glass" aria-label="Rasa sebelumnya" onClick={()=>select((index+products.length-1)%products.length)}><Icon name="left"/></button>
 <strong>{pad(index+1)}</strong><i><em style={{width:(index+1)*100/products.length+'%'}}/></i>{pad(products.length)}
 <button className="glass" aria-label="Rasa berikutnya" onClick={()=>select((index+1)%products.length)}><Icon name="right"/></button>
 </div>
 </footer>
 <button className="down" aria-label="Jelajahi mochi" onClick={()=>document.querySelector('.journey').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><Icon name="arrow"/></button>
 </main>
 <Scene fallback={photo('kacang')}/>
 <section id="rasa" className="block">
 <div className="reveal"><div className="eyebrow">Varian rasa</div><h2>Pilih favoritmu<span>.</span></h2></div>
 <div className="grid">{products.map(([n,k,p,d],i)=><div key={k} className={'product reveal '+k} style={{'--delay':i*.11+'s'}}
 onPointerMove={e=>{if(e.pointerType!=='mouse')return
 const el=e.currentTarget,r=el.getBoundingClientRect()
 el.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*12+'deg')
 }}>
 <button className="picture" aria-label={'Pesan mochi '+n} onClick={()=>order(i)}>{flavorColors[k]?<><FlavorArt flavor={k}/><span className="illustration-note">Ilustrasi</span></>:<img loading="lazy" src={photo(k)} alt=""/>}</button>
 <h3>{n}</h3><p>{d}</p>
 <div className="row"><b>{priceLabel(p)} {p!==null&&<small>/ kotak</small>}</b><button aria-label={'Pilih '+n} onClick={()=>order(i)}><Icon name="bag"/> Pesan</button></div>
 </div>)}</div>
 </section>
 <section id="cerita">
 <Landscape/>
 <div className="reveal"><div className="eyebrow">Tentang kami</div><h2>Dari Sukabumi,<br/>untuk dibagi<span>.</span></h2>
 <p>Di Sukabumi, mochi sering dibawa pulang sebagai buah tangan. Buat kami, momen paling seru itu saat kotaknya dibuka. Ada yang langsung mengambil kacang, ada yang membelah cokelat jadi dua untuk dicicipi bersama.</p>
 <button className="primary" onClick={()=>nav(menu[1])}>Pilih Rasa <Icon name="arrow"/></button></div>
 </section>
 <section id="faq" className="block reveal"><div><div className="eyebrow">FAQ</div><h2>Sering ditanya<span>.</span></h2></div>
 <div>{[['Apa saja pilihan rasanya?','Ada tujuh pilihan rasa: kacang, cokelat, matcha, Ovomaltine, keju, durian, dan Nutella.'],['Bisa pesan beberapa rasa?','Bisa. Tambahkan tiap rasa ke keranjang sesuai jumlah kotak yang kamu inginkan.'],['Bagaimana cara memesan?','Pilih rasa dan jumlah kotak, lalu buka keranjang. Salin ringkasan dan kirim sendiri ke penjual untuk konfirmasi harga dan pengiriman.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
 <div className="end row"><Brand/><button onClick={()=>nav(menu[0])}>Kembali ke atas <Icon name="arrow"/></button></div>
 <dialog ref={dialog} onCancel={()=>open('')} onClick={e=>{if(e.target===dialog.current)open('')}} aria-label={panel}>
 <article><div className="row"><h2>{panel}</h2><button aria-label="Tutup" onClick={()=>open('')}><Icon name="close"/></button></div>
 {panel==='Menu'&&<div className="list">{links}</div>}
 {panel===menu[1]&&products.map(([n,k,p],i)=><button className="row item" key={k} onClick={()=>{select(i);open('')}}><FlavorArt flavor={k} small/><span>{n}<small>{priceLabel(p)}{p!==null?" / kotak":""}</small></span><Icon name="arrow"/></button>)}
 {panel==='Pesan Mochi'&&<><div className="row item"><FlavorArt flavor={key} small/><span>{name}<small>{priceLabel(price)}{price!==null?" / kotak":""}</small></span>{stepper(qty,n=>setQty(qty+n),1)}</div><button className="primary" onClick={()=>{change(index,qty);open('Keranjang')}}>Masukkan Keranjang · {priceLabel(price===null?null:qty*price)}</button></>}
 {panel==='Keranjang'&&<>{count?<>
 {products.map(([n,k,p],i)=>cart[i]>0&&<div className="row item" key={k}><FlavorArt flavor={k} small/><span>{n}<small>{priceLabel(p===null?null:p*cart[i])}</small></span>{stepper(cart[i],d=>change(i,d))}</div>)}
 <h3 className="row">{hasPendingPrice?"Subtotal":"Total"} <span>{hasPendingPrice&&!total?"Konfirmasi":money(total)}</span></h3>{hasPendingPrice&&<small>Harga varian baru dikonfirmasi oleh penjual dan belum termasuk subtotal.</small>}
 <button className="primary" onClick={()=>open('Ringkasan Pesanan')}>Lanjut Pesan <Icon name="arrow"/></button></>:<p>Keranjangmu masih kosong.</p>}<button className="more" onClick={()=>open(menu[1])}>Pilih Rasa</button></>}
 {panel==='Ringkasan Pesanan'&&<><p style={{whiteSpace:'pre-line'}}>{summary}</p><small>Kirim ringkasan ini ke penjual untuk konfirmasi harga dan pengiriman. Pesanan belum terkirim.</small><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(summary);copy('Pesanan disalin')}catch{copy('Pilih dan salin teks di atas')}}}>{copied||'Salin Pesanan'}</button></>}
 </article></dialog>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)






