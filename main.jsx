import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import Scene from './Scene'
import './journey.css'
import Dust from './Dust'
import './style.css'
import navbarLogo from './branding/navbar-logo.png'

const photo=(key,small=false)=>'./'+key+(small?'-small':'')+'.webp'
const products=[
 ['Blueberry','blueberry',null,'Rasa blueberry yang manis dan sedikit asam dalam balutan mochi lembut.'],
 ['Coklat','cokelat',30000,'Isian coklat yang pekat berpadu dengan kulit mochi yang kenyal.'],
 ['Cookies & Cream','cookies-cream',null,'Rasa biskuit coklat dan krim manis dengan lapisan remah biskuit.'],
 ['Durian','durian',null,'Aroma durian yang khas dengan rasa manis yang lembut.'],
 ['Keju','keju',null,'Rasa gurih keju mengimbangi manisnya kulit mochi.'],
 ['Keju Kacang','keju-kacang',null,'Gurihnya keju berpadu dengan rasa kacang dalam satu gigitan.'],
 ['Mixed Special Flavours','mixed',null,'Aneka rasa mochi dalam satu kotak untuk dicicipi bersama.'],
 ['Strawberry','strawberry',null,'Mochi merah muda dengan rasa manis dan asam khas stroberi.'],
 ['Nutella','nutella',null,'Rasa coklat dan hazelnut khas Nutella dalam mochi kenyal.'],
 ['Wijen Coklat Kacang','wijen-coklat-kacang',null,'Balutan wijen dengan perpaduan coklat dan kacang.'],
 ['Wijen','wijen',null,'Butiran wijen memberi tekstur renyah pada permukaan mochi.'],
 ['Kacang Hijau','kacang-hijau',null,'Rasa kacang hijau yang lembut dengan sentuhan manis.'],
 ['Ovomaltine','ovomaltine',null,'Perpaduan rasa coklat dan malt khas Ovomaltine.'],
 ['Pistachio','pistachio',null,'Rasa kacang pistachio yang gurih dalam balutan mochi lembut.'],
 ['Tiramisu','tiramisu',null,'Rasa kopi dan kakao khas tiramisu dalam setiap gigitan.'],
 ['Aroma Strawberry','besek-strawberry',null,'Mochi beraroma stroberi dalam besek berlabel jingga.'],
 ['Aroma Blueberry','besek-blueberry',null,'Mochi beraroma blueberry dalam besek berlabel merah muda.'],
 ['Aroma Pandan','besek-pandan',null,'Wangi pandan dalam kemasan besek berlabel hijau.'],
 ['Aroma Mocca','besek-mocca',null,'Mochi beraroma moka dalam besek berlabel coklat.']
]
const unit=k=>k.startsWith('besek-')?'besek':'kotak'
const choices=new Intl.ListFormat('id').format(products.map(([name])=>name))
const money=n=>'Rp'+n.toLocaleString('id-ID')
const priceLabel=n=>n===null?'Konfirmasi harga':money(n)
const pad=n=>String(n).padStart(2,'0')
function FlavorArt({flavor,small=false,label='',loading}){
 return <img src={photo('varian-'+flavor,small)} alt={label} loading={loading}/>
}
function initialCart(){
 try{
  const saved=JSON.parse(localStorage.getItem('mochi-cart')||'{}')
  const legacyKeys=['kacang','cokelat','matcha','ovomaltine','keju','durian','nutella']
  return products.map(([,key])=>{
   const qty=Array.isArray(saved)?saved[legacyKeys.indexOf(key)]:saved[key]
   return Number.isSafeInteger(qty)?Math.max(0,qty):0
  })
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
function Logo({light=false}){
 const ink=light?'cream-ink':'red-ink'
 return <svg viewBox="150 100 954 1060" aria-hidden="true">
  <filter id={ink} colorInterpolationFilters="sRGB">
   {/* Use the difference between red and green as opacity so white becomes transparent. */}
   <feColorMatrix values={`0 0 0 0 ${light?1:.92}
                          0 0 0 0 ${light ? 0.94:0}
                          0 0 0 0 ${light ? 0.86:0}
                          1.12 -1.12 0 0 -.02`}/>
  </filter>
  <image href={navbarLogo} width="1254" height="1254" filter={`url(#${ink})`}/>
 </svg>
}
function Brand(){return <span className="brand"><Logo light/>{brandName}</span>}
import Landscape from './Landscape'
function App(){
 const [index,select]=useState(0),[panel,open]=useState(''),[qty,setQty]=useState(1)
 const [cart,setCart]=useState(initialCart)
 const [copied,copy]=useState(false)
 const dialog=useRef(),flavors=useRef()
 useEffect(()=>{
  const list=flavors.current,button=list.children[index]
  list.scrollLeft=button.offsetLeft-(list.clientWidth-button.offsetWidth)/2
 },[index])
 const [active,setActive]=useState(0)
 const [name,key,price,desc]=products[index]
 const count=cart.reduce((a,b)=>a+b,0)
 const total=cart.reduce((n,q,i)=>n+(products[i][2]??0)*q,0)
 const hasPendingPrice=products.some(([, ,p],i)=>p===null&&cart[i]>0)
 const totalLabel=hasPendingPrice?(total?'Subtotal '+money(total)+' + harga konfirmasi':'Total menunggu konfirmasi'):'Total '+money(total)
 const summary=['Pesanan '+brandName,...products.map(([n,k,p],i)=>cart[i]&&n+' × '+cart[i]+' '+unit(k)+' — '+(p===null?'harga konfirmasi':money(cart[i]*p))).filter(Boolean),totalLabel].join('\n')
 useEffect(()=>{if(panel)dialog.current.showModal();else dialog.current.close();copy(false)},[panel])
 function change(i,n){
  const next=cart.map((q,j)=>i===j?q+n:q)
  localStorage.setItem('mochi-cart',JSON.stringify(Object.fromEntries(products.map(([,key],i)=>[key,next[i]]))))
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
  <Logo/>
  <span>{brandTop} <small>{brandBottom}</small></span>
 </button>
 <nav>{links}</nav>
 <button className="cart" aria-label={'Keranjang, '+count+' kemasan'} onClick={()=>open('Keranjang')}><Icon name="bag"/><span>Keranjang</span><b>{count}</b></button>
 <button className="burger" aria-label="Menu" onClick={()=>open('Menu')}><Icon name="menu"/></button>
 </header>
 <main id="home" className={key}>
 <div className="art" key={key}><FlavorArt flavor={key} label={'mochi rasa '+name}/></div>
 <Dust/>
 <section className="intro">
 <div className="eyebrow">Khas Sukabumi</div>
 <h1>Mochi <br/>Lampion<span>.</span></h1>
 <p aria-live="polite"><strong>{name}</strong> · {desc}</p>
 <button className="primary" onClick={()=>order(index)}>Pesan Sekarang <Icon name="arrow"/></button>
 </section>
 <footer>
 <div className="flavors" ref={flavors}>{products.map(([n,k],i)=><button key={k} className="glass" aria-pressed={index===i} onClick={()=>select(i)}><FlavorArt flavor={k} small/>{n}</button>)}</div>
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
 <div className="grid">{products.map(([n,k,p,d],i)=><div key={k} className={'product reveal '+k} style={{'--delay':(i%3)*.09+'s'}}
 onPointerMove={e=>{if(e.pointerType!=='mouse')return
 const el=e.currentTarget,r=el.getBoundingClientRect()
 el.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*12+'deg')
 }}>
 <button className="picture" aria-label={'Pesan mochi '+n} onClick={()=>order(i)}><FlavorArt flavor={k} loading="lazy"/></button>
 <h3>{n}</h3><p>{d}</p>
 <div className="row"><b>{priceLabel(p)} {p!==null&&<small>/ {unit(k)}</small>}</b><button aria-label={'Pilih '+n} onClick={()=>order(i)}><Icon name="bag"/> Pesan</button></div>
 </div>)}</div>
 </section>
 <section id="cerita">
 <Landscape/>
 <div className="reveal"><div className="eyebrow">Tentang kami</div><h2>Dari Sukabumi,<br/>untuk dibagi<span>.</span></h2>
 <p>Di Sukabumi, mochi sering dibawa pulang sebagai buah tangan. Buat kami, momen paling seru itu saat kotaknya dibuka. Ada yang langsung mengambil mochi wijen, ada yang membelah cokelat jadi dua untuk dicicipi bersama.</p>
 <button className="primary" onClick={()=>nav(menu[1])}>Pilih Rasa <Icon name="arrow"/></button></div>
 </section>
 <section id="faq" className="block reveal"><div><div className="eyebrow">FAQ</div><h2>Sering ditanya<span>.</span></h2></div>
 <div>{[['Apa saja pilihan rasanya?','Ada '+products.length+' pilihan, yaitu '+choices+'.'],['Bisa pesan beberapa rasa?','Bisa. Tambahkan tiap rasa ke keranjang sesuai jumlah kemasan yang kamu inginkan.'],['Bagaimana cara memesan?','Pilih rasa dan jumlah kemasan, lalu buka keranjang. Salin ringkasan dan kirim sendiri ke penjual untuk konfirmasi harga dan pengiriman.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
 <div className="end row"><Brand/><button onClick={()=>nav(menu[0])}>Kembali ke atas <Icon name="arrow"/></button></div>
 <dialog ref={dialog} onCancel={()=>open('')} onClick={e=>{if(e.target===dialog.current)open('')}} aria-label={panel}>
 <article><div className="row"><h2>{panel}</h2><button aria-label="Tutup" onClick={()=>open('')}><Icon name="close"/></button></div>
 {panel==='Menu'&&<div className="list">{links}</div>}
 {panel===menu[1]&&products.map(([n,k,p],i)=><button className="row item" key={k} onClick={()=>{select(i);open('')}}><FlavorArt flavor={k} small/><span>{n}<small>{priceLabel(p)}{p!==null?" / kotak":""}</small></span><Icon name="arrow"/></button>)}
 {panel==='Pesan Mochi'&&<><div className="row item"><FlavorArt flavor={key} small/><span>{name}<small>{priceLabel(price)}{price!==null?" / kotak":""}</small></span>{stepper(qty,n=>setQty(qty+n),1)}</div><button className="primary" onClick={()=>{change(index,qty);open('Keranjang')}}>Masukkan Keranjang · {priceLabel(price===null?null:qty*price)}</button></>}
 {panel==='Keranjang'&&<>{count?<>
 {products.map(([n,k,p],i)=>cart[i]>0&&<div className="row item" key={k}><FlavorArt flavor={k} small/><span>{n}<small>{priceLabel(p===null?null:p*cart[i])}</small></span>{stepper(cart[i],d=>change(i,d))}</div>)}
 <h3 className="row">{hasPendingPrice?"Subtotal":"Total"} <span>{hasPendingPrice&&!total?"Konfirmasi":money(total)}</span></h3>{hasPendingPrice&&<small>Harga yang belum tertera dikonfirmasi oleh penjual dan belum termasuk subtotal.</small>}
 <button className="primary" onClick={()=>open('Ringkasan Pesanan')}>Lanjut Pesan <Icon name="arrow"/></button></>:<p>Keranjangmu masih kosong.</p>}<button className="more" onClick={()=>open(menu[1])}>Pilih Rasa</button></>}
 {panel==='Ringkasan Pesanan'&&<><p style={{whiteSpace:'pre-line'}}>{summary}</p><small>Kirim ringkasan ini ke penjual untuk konfirmasi harga dan pengiriman. Pesanan belum terkirim.</small><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(summary);copy('Pesanan disalin')}catch{copy('Pilih dan salin teks di atas')}}}>{copied||'Salin Pesanan'}</button></>}
 </article></dialog>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)






