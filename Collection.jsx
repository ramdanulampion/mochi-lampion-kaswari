import React,{useState,useRef} from 'react'

const posters=import.meta.glob('./branding/koleksi/*.jpeg',{eager:true,import:'default'})
const pages=[
 ['Aneka Oleh-Oleh',['Bika Ambon Lampion',60000],['Bola Susu',32500],['Roti Gulung Abon',85000],['Banana Crispy',80000]],
 ['Brownies',['Almond & Chocochip Brownies',95000],['Dubai Chocolate Brownies',185000]],
 ['Bakpia',['Bakpia Pistachio Kunafa Premium',45000],['Bakpia Premium Kacang Hijau',40000],['Bakpia Premium Keju',40000],['Bakpia Premium Coklat',40000]],
 ['Banana Cakes',['Banana Cakes Coklat',60000],['Banana Cakes Keju',60000],['Banana Cakes Original',55000]],
 ['Bolen',['Bolen Lampion',70000],['Bolen Keju Coklat',73000]],
 ['Roti Mochi (1/2)',['Roti Mochi Original Kacang',16000],['Roti Mochi Pistachio Kunafa',25000],['Roti Mochi Lotus Biscoff',20000]],
 ['Roti Mochi (2/2)',['Roti Mochi Cream Cheese',25000],['Roti Mochi Durian',25000],['Roti Mochi Ovomaltine',25000]],
 ['Kue Soes',['Soes Durian Lampion',60000],['Soes Durian Minion Lampion',50000]],
 ['Dubai Chewy Cookie',['Dubai Chewy Cookie “The OG”',39000],['Dubai Chewy Cookie Ube',39000],['Dubai Chewy Cookie Matcha',40000],['Dubai Chewy Susu Dancow',39000]],
 ['Daifuku Mochi (1/2)',['Dubai Choco Daifuku',20000],['Cookies & Cream Daifuku',16000],['Lotus Biscoff Daifuku',18000]],
 ['Daifuku Mochi (2/2)',['Strawberry Daifuku',18000],['Strawberry Ovomaltine Daifuku',18000],['Matcha Daifuku',18000]],
 ['Bolu Ketan',['Bolu Ketan Hitam Original Lampion',60000],['Bolu Ketan Hitam Cheese Lampion',70000]]
].map(([title,...items],i)=>({
 title,src:posters['./branding/koleksi/'+(i+1)+'.jpeg'],
 items:items.map(([name,price])=>[name,'koleksi-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),price])
}))
export const extras=pages.flatMap(page=>page.items)

export default function ProductCollection({order,Icon,money}){
 const [index,setIndex]=useState(0)
 const zoom=useRef(null)
 const start=useRef(null)
 const {title,src,items}=pages[index]
 const move=step=>setIndex(i=>(i+step+pages.length)%pages.length)
 return <section id="koleksi-produk" className="collection" aria-labelledby="collection-title">
  <div className="catalog">
   <h2 id="collection-title">Koleksi Produk <span>Lampion</span></h2>
   <div className="browse">
    <button aria-label="Katalog sebelumnya" onClick={()=>move(-1)}><Icon name="left"/></button>
    <select aria-label="Pilih katalog" value={index} onChange={e=>setIndex(Number(e.target.value))}>
     {pages.map(({title},i)=><option key={title} value={i}>{i+1}. {title}</option>)}
    </select>
    <button aria-label="Katalog berikutnya" onClick={()=>move(1)}><Icon name="right"/></button>
   </div>
   <button className="poster" aria-label={'Perbesar katalog '+title} onClick={()=>zoom.current.showModal()}
    onTouchStart={e=>start.current=e.touches[0]} onTouchEnd={e=>{
     const t=e.changedTouches[0],dx=t.clientX-start.current.clientX
     if(Math.abs(dx)>Math.max(45,Math.abs(t.clientY-start.current.clientY)))move(dx<0?1:-1)
    }}>
    <img src={src} alt={title} loading="lazy"/>
   </button>
   <div className="catalog-items" aria-live="polite">
    {items.map(item=><div className="row" key={item[1]}>
     <div><strong>{item[0]}</strong><small>{money(item[2])}</small></div>
     <button className="primary" aria-label={'Pesan '+item[0]} onClick={()=>order(item)}><Icon name="bag"/>Pesan</button>
    </div>)}
   </div>
  </div>
  <dialog ref={zoom} aria-label={title} className="zoom" onClick={()=>zoom.current.close()}>
   <button aria-label="Tutup katalog"><Icon name="close"/></button>
   <img src={src} alt={title} loading="lazy"/>
  </dialog>
 </section>
}
