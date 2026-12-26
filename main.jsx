import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import ProductCollection,{extras,CollectionArt} from './Collection'
import Scene from './Scene'
import './journey.css'
import Dust from './Dust'
import './style.css'
import navbarLogo from './branding/navbar-logo.png'

const photo=(key,small=false)=>'./'+key+(small?'-small':'')+'.webp'
const products=[
 ['Mixed Special Flavours','mixed',60000,'Aneka mochi favorit dalam satu kemasan. Kombinasi rasa dipilih secara acak.',18],
 ['Keju','keju',60000,'Kulit mochi beraroma pandan dengan isian keju yang manis dan gurih.',15],
 ['Nutella','nutella',60000,'Mochi beraroma moka dengan selai cokelat hazelnut Nutella.',15],
 ['Ovomaltine','ovomaltine',60000,'Isian cokelat malt Ovomaltine dalam balutan mochi beraroma moka.',15],
 ['Durian','durian',60000,'Isian durian Medan dengan aroma khas dan rasa manis yang lembut.',15],
 ['Coklat Crunchy','coklat-crunchy',60000,'Mochi beraroma moka dengan isian cokelat dan potongan wafel renyah.',15],
 ['Pistachio','pistachio',60000,'Selai pistachio yang gurih dan manis dibalut kulit mochi vanila.',15],
 ['Original Keranjang','keranjang',50000,'Lima besek berisi masing-masing 8 mochi kacang dengan aroma acak.',40],
 ['Kacang Original','kacang',50000,'Dua kotak mika berisi masing-masing 18 mochi kacang dengan aroma acak.',36],
 ['Matcha','matcha',50000,'Kulit mochi beraroma pandan berpadu dengan selai matcha yang lembut.',15],
 ['Cookies & Cream','cookies-cream',50000,'Mochi beraroma moka dengan isian dan taburan remah biskuit cokelat.',15],
 ['Coklat','cokelat',50000,'Isian cokelat yang lumer dibalut mochi beraroma moka.',15],
 ['Tiramisu','tiramisu',50000,'Mochi moka dengan isian tiramisu manis dan taburan bubuk kacang tanah.',15],
 ['Blueberry','blueberry',50000,'Selai blueberry dengan rasa manis dan sedikit asam dalam balutan mochi.',15],
 ['Strawberry','strawberry',50000,'Mochi lembut berisi selai stroberi yang manis dan segar.',15],
 ['Keju Kacang','keju-kacang',50000,'Kulit mochi pandan dengan isian kacang tanah renyah dan keju gurih.',15],
 ['Kacang Hijau','kacang-hijau',50000,'Mochi beraroma pandan dengan isian selai kacang hijau lembut.',15],
 ['Wijen','wijen',50000,'Mochi isi kacang tanah renyah dengan taburan biji wijen.',15],
 ['Wijen Coklat','wijen-coklat',50000,'Balutan wijen dengan isian kacang tanah dan cokelat.',15]
]
const choices=new Intl.ListFormat('id').format(products.map(([name])=>name))
const money=n=>'Rp'+n.toLocaleString('id-ID')
const pad=n=>String(n).padStart(2,'0')
function FlavorArt({flavor,small=false,label='',loading}){
 const bowl=photo('menu-'+(flavor==='keranjang'?'kacang':flavor))
 if(small)return <img src={bowl} alt=""/>
 return <span className={'serving '+flavor}>
  <img className="box" src={photo('menu-'+flavor+'-box')} alt={label} loading={loading}/>
  <img className="bowl" src={bowl} alt="" loading={loading}/>
 </span>
}
const inventory=[...products,...extras]
function OrderArt({flavor}){
 return flavor.startsWith('koleksi-')?<Icon name="bag"/>:<FlavorArt flavor={flavor} small/>
}
function initialCart(){
 try{
  const saved=JSON.parse(localStorage.getItem('mochi-cart')||'{}')
  const legacyKeys=['kacang','cokelat','matcha','ovomaltine','keju','durian','nutella']
  return inventory.map(([,key])=>{
   const qty=Array.isArray(saved)?saved[legacyKeys.indexOf(key)]:saved[key]
   return Number.isSafeInteger(qty)?Math.max(0,qty):0
  })
 }catch{return inventory.map(()=>0)}
}
const menu=['Beranda','Produk','Tentang Kami','FAQ']
const routes=['#/beranda','#/varian-rasa','#/tentang-kami','#/faq','#/produk/koleksi']
const collectionPage=routes.indexOf('#/produk/koleksi')
const currentPage=()=>Math.max(0,routes.indexOf(location.hash))
const homeTitle=document.title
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
 const [active,setActive]=useState(currentPage)
 const dialog=useRef(),flavors=useRef()
 useEffect(()=>{
  if(active!==0)return
  const list=flavors.current,button=list.children[index]
  list.scrollLeft=button.offsetLeft-(list.clientWidth-button.offsetWidth)/2
 },[index,active])
 const [name,key,price,desc,pieces]=products[index]
 const count=cart.reduce((a,b)=>a+b,0)
 const total=cart.reduce((n,q,i)=>n+inventory[i][2]*q,0)
 const summary=['Pesanan '+brandName,...inventory.map(([n,,p,,size],i)=>cart[i]&&n+' × '+cart[i]+(size?' paket ('+size+' butir/paket)':'')+' — '+money(cart[i]*p)).filter(Boolean),'Total '+money(total)].join('\n')
 useEffect(()=>{if(panel){dialog.current.showModal();dialog.current.scrollTop=0}else dialog.current.close();copy(false)},[panel])
 function change(i,n){
  const next=cart.map((q,j)=>i===j?q+n:q)
  localStorage.setItem('mochi-cart',JSON.stringify(Object.fromEntries(inventory.map(([,key],i)=>[key,next[i]]))))
  setCart(next)
 }
 const [orderIndex,setOrderIndex]=useState(0)
 const [orderName,orderKey,orderPrice,,size]=inventory[orderIndex]
 function order(i){
  setOrderIndex(i)
  if(i<products.length)select(i)
  setQty(1)
  open('Pesan Produk')
 }
 function top(){
  window.scrollTo({top:0,behavior:'instant'})
 }
 function nav(label){
  open('')
  const route=routes[menu.indexOf(label)]
  if(location.hash===route)top()
  else location.hash=route
 }
 useEffect(()=>{
  function navigate(){
   open('')
   setActive(currentPage())
  }
  window.addEventListener('hashchange',navigate)
  return ()=>window.removeEventListener('hashchange',navigate)
 },[])
 useLayoutEffect(()=>{
  const title=active===collectionPage?'Koleksi Produk Lampion':menu[active]
  document.title=active?title+' — '+brandName:homeTitle
  top()
 },[active])
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{threshold:.12})
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
  const story=document.querySelector('#cerita')
  const header=document.querySelector('header')
  function scroll(){
   story?.style.setProperty('--drift',(story.getBoundingClientRect().top-innerHeight*.4)*.09+'px')
   header.classList.toggle('scrolled',scrollY>24)
  }
  scroll()
  window.addEventListener('scroll',scroll,{passive:true})
  return ()=>{observer.disconnect();window.removeEventListener('scroll',scroll)}
 },[active])
 const isCollection=active===collectionPage
 const listings=isCollection?extras:products
 const activeMenu=active===collectionPage?1:active
 const links=menu.map((label,i)=><a key={label} href={routes[i]} aria-current={activeMenu===i?'page':undefined}
  onClick={e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   open('')
   if(active===i)top()
  }}>{label}</a>)
 function stepper(q,fn,min=0){return <span className="step"><button aria-label="Kurangi" disabled={q<=min} onClick={()=>fn(-1)}>−</button>{q}<button aria-label="Tambah" onClick={()=>fn(1)}>+</button></span>}
 return <>
 <header className="glass">
 <button className="home-logo" aria-label={brandName+' — Beranda'} onClick={()=>nav(menu[0])}>
  <Logo/>
  <span>{brandTop} <small>{brandBottom}</small></span>
 </button>
 <nav>{links}</nav>
 <button className="cart" aria-label={'Keranjang, '+count+' paket'} onClick={()=>open('Keranjang')}><Icon name="bag"/><span>Keranjang</span><b>{count}</b></button>
 <button className="burger" aria-label="Menu" onClick={()=>open('Menu')}><Icon name="menu"/></button>
 </header>
 {active===0&&<>
 <main id="home" className={key}>
 <div className="art" key={key}><FlavorArt flavor={key} label={'mochi rasa '+name}/></div>
 <Dust/>
 <section className="intro">
 <div className="eyebrow">Oleh-Oleh Khas Sukabumi Sejak Tahun 1983</div>
 <h1>{brandTop} <br/>{brandBottom}</h1>
 <p aria-live="polite"><strong>{name}</strong> · {pieces} butir<br/>{desc}</p>
 <button className="primary" onClick={()=>order(index)}>Pesan · {money(price)} <Icon name="arrow"/></button>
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
 <Scene products={products} photo={photo} Icon={Icon}/>
 </>}
 {activeMenu===1&&<div className="product-pages" role="navigation" aria-label="Kategori produk">
  <a href={routes[1]} aria-current={active===1?'page':undefined}>Varian Rasa Mochi</a>
  <a href={routes[collectionPage]} aria-current={active===collectionPage?'page':undefined}>Koleksi Produk Lampion</a>
 </div>}
 {active===0&&<ProductCollection Icon={Icon} money={money} order={item=>order(inventory.indexOf(item))}/>}
 {activeMenu===1&&<section key={active} id="rasa" className="block">
 <div className="reveal"><div className="eyebrow">{isCollection?'Koleksi Produk Lampion':'Varian Rasa Mochi'}</div><h2>Pilih favoritmu<span>.</span></h2></div>
 <div className="grid">{listings.map(([n,k,p,d,size,art],i)=><div key={k} className={'product reveal '+k} style={{'--delay':(i%3)*.09+'s'}}
 onPointerMove={e=>{if(e.pointerType!=='mouse')return
 const el=e.currentTarget,r=el.getBoundingClientRect()
 el.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*12+'deg')
 }}>
 <button className="picture" aria-label={'Pesan '+n} onClick={()=>order(isCollection?products.length+i:i)}>{art?<CollectionArt art={art}/>:<FlavorArt flavor={k} loading="lazy"/>}</button>
 <h3>{n}</h3><p>{d}</p>
 <div className="row"><b>{money(p)} {size&&<small>/ {size} butir</small>}</b><button aria-label={'Pilih '+n} onClick={()=>order(isCollection?products.length+i:i)}><Icon name="bag"/> Pesan</button></div>
 </div>)}</div>
 </section>}
 {active===2&&<section id="cerita">
 <Landscape/>
 <div className="reveal"><div className="eyebrow">Tentang kami</div><h2>Dari Sukabumi,<br/>untuk dibagi<span>.</span></h2>
 <p>Di Sukabumi, mochi sering dibawa pulang sebagai buah tangan. Buat kami, momen paling seru itu saat kotaknya dibuka. Ada yang langsung mengambil mochi wijen, ada yang membelah cokelat jadi dua untuk dicicipi bersama.</p>
 <button className="primary" onClick={()=>nav(menu[1])}>Pilih Rasa <Icon name="arrow"/></button></div>
 </section>}
 {active===3&&<section id="faq" className="block reveal"><div><div className="eyebrow">FAQ</div><h2>Sering ditanya<span>.</span></h2></div>
 <div>{[['Apa saja pilihan rasanya?','Ada '+products.length+' pilihan, yaitu '+choices+'.'],['Apa saja isi satu kotak Mixed Spesial Flavour?', 'Satu kotak berisi 18 butir mochi, masing-masing dengan rasa yang berbeda. Kamu bisa mencicipi hampir semua varian Mochi Kaswari Lampion dan menemukan rasa favoritmu!'],['Bisa pesan beberapa rasa?','Bisa. Tambahkan tiap rasa ke keranjang sesuai jumlah paket yang kamu inginkan.'],['Bagaimana cara memesan?','Pilih rasa dan jumlah paket, lalu buka keranjang. Salin ringkasan dan kirim sendiri ke penjual untuk konfirmasi harga dan pengiriman.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>}
 <div className="end row">
  <Brand/>
  <address>
   <strong>Toko SUKABUMI</strong>
   Gg. Kaswari No.1, Selabatu, Kec. Cikole, Kota Sukabumi, Jawa Barat 43114
  </address>
  <button onClick={top}>Kembali ke atas <Icon name="arrow"/></button>
  <small>© 2026 PT Lampion Prima Gemilang. <span>All rights reserved.</span></small>
 </div>
 <dialog ref={dialog} onCancel={()=>open('')} onClick={e=>{if(e.target===dialog.current)open('')}} aria-label={panel}>
 <article><div className="row"><h2>{panel}</h2><button aria-label="Tutup" onClick={()=>open('')}><Icon name="close"/></button></div>
 {panel==='Menu'&&<div className="list">{links}</div>}
 {panel===menu[1]&&products.map(([n,k,p,,size],i)=><button className="row item" key={k} onClick={()=>order(i)}><FlavorArt flavor={k} small/><span>{n}<small>{money(p)} · {size} butir</small></span><Icon name="arrow"/></button>)}
 {panel==='Pesan Produk'&&<><div className="row item"><OrderArt flavor={orderKey}/><span>{orderName}<small>{money(orderPrice)}{size&&' · '+size+' butir'}</small></span>{stepper(qty,n=>setQty(qty+n),1)}</div><button className="primary" onClick={()=>{change(orderIndex,qty);open('Keranjang')}}>Masukkan Keranjang · {money(qty*orderPrice)}</button></>}
 {panel==='Keranjang'&&<>{count?<>
 {inventory.map(([n,k,p,,size],i)=>cart[i]>0&&<div className="row item" key={k}><OrderArt flavor={k}/><span>{n}<small>{money(p*cart[i])}{size&&" · "+size+" butir/paket"}</small></span>{stepper(cart[i],d=>change(i,d))}</div>)}
 <h3 className="row">Total <span>{money(total)}</span></h3>
 <button className="primary" onClick={()=>open('Ringkasan Pesanan')}>Lanjut Pesan <Icon name="arrow"/></button></>:<p>Keranjangmu masih kosong.</p>}<button className="more" onClick={()=>open(menu[1])}>Pilih Rasa</button></>}
 {panel==='Ringkasan Pesanan'&&<><p style={{whiteSpace:'pre-line'}}>{summary}</p><small>Kirim ringkasan ini ke penjual untuk konfirmasi harga dan pengiriman. Pesanan belum terkirim.</small><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(summary);copy('Pesanan disalin')}catch{copy('Pilih dan salin teks di atas')}}}>{copied||'Salin Pesanan'}</button></>}
 </article></dialog>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)






