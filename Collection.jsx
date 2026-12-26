import {Favorite,BestSeller} from './Favorites'
import React,{useRef} from 'react'

import {artwork} from './catalogArt'
import tree from './branding/menu-background.webp'

const posters=import.meta.glob('./branding/koleksi/*.jpeg',{eager:true,import:'default'})
const pages=[
 ['#ede6d3','Aneka Oleh-Oleh',['Bika Ambon Lampion',60000],['Bola Susu',32500],['Roti Gulung Abon',85000],['Banana Crispy',80000]],
 ['#efc89f','Brownies',['Almond & Chocochip Brownies',95000],['Dubai Chocolate Brownies',185000]],
 ['#f0e8d5','Bakpia',['Bakpia Pistachio Kunafa Premium',45000],['Bakpia Premium Kacang Hijau',40000],['Bakpia Premium Keju',40000],['Bakpia Premium Coklat',40000]],
 ['#efc89f','Banana Cakes',['Banana Cakes Coklat',60000],['Banana Cakes Keju',60000],['Banana Cakes Original',55000]],
 ['#f4ce9f','Bolen',['Bolen Lampion',70000],['Bolen Keju Coklat',73000]],
 ['#aa0718','Roti Mochi',['Roti Mochi Original Kacang',16000],['Roti Mochi Pistachio Kunafa',25000],['Roti Mochi Lotus Biscoff',20000]],
 ['#aa0718','Roti Mochi',['Roti Mochi Cream Cheese',25000],['Roti Mochi Durian',25000],['Roti Mochi Ovomaltine',25000]],
 ['#d03109','Kue Soes',['Soes Durian Lampion',60000],['Soes Durian Minion Lampion',50000]],
 ['#f4ce9f','Dubai Chewy Cookie',['Dubai Chewy Cookie “The OG”',39000],['Dubai Chewy Cookie Ube',39000],['Dubai Chewy Cookie Matcha',40000],['Dubai Chewy Susu Dancow',39000]],
 ['#fde1d6','Daifuku Mochi',['Dubai Choco Daifuku',20000],['Cookies & Cream Daifuku',16000],['Lotus Biscoff Daifuku',18000]],
 ['#fde1d6','Daifuku Mochi',['Strawberry Daifuku',18000],['Strawberry Ovomaltine Daifuku',18000],['Matcha Daifuku',18000]],
 ['#f0e8d5','Bolu Ketan',['Bolu Ketan Hitam Original Lampion',60000],['Bolu Ketan Hitam Cheese Lampion',70000]]
].map(([background,title,...items],i)=>({
 id:i+1,background,title,src:posters['./branding/koleksi/'+(i+1)+'.jpeg'],
 items:items.map(([name,price],j)=>{
  const [viewBox,path,description]=artwork[i][j]
  return [name,'koleksi-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),price,description,null,{viewBox,path,page:i}]
 })
}))
export const extras=pages.flatMap(page=>page.items)

const groups=[]
for(const page of pages){
 const previous=groups.at(-1)
 if(previous?.title===page.title)previous.items.push(...page.items)
 else groups.push({...page,items:[...page.items]})
}

function TreeBackdrop(){
 const id=React.useId()
 return <svg className="catalog-tree" aria-hidden="true" viewBox="0 0 370 526" preserveAspectRatio="none">
  <defs>
   {/* The tree has more blue than the red background and orange glow. */}
   <filter id={id} colorInterpolationFilters="sRGB">
    <feColorMatrix result="silhouette" values="0 0 0 0 0
                           0 0 0 0 0
                           0 0 0 0 0
                           0 0 15 0 -1"/>
    <feFlood floodColor="currentColor"/>
    <feComposite in2="silhouette" operator="in"/>
   </filter>
  </defs>
  <image href={tree} width="370" height="526" preserveAspectRatio="none" filter={'url(#'+id+')'}/>
 </svg>
}

function Catalog({page,order,Icon,money,showPrices}){
 const zoom=useRef(null)
 const {title,items,background}=page
 const dark=background==='#aa0718'||background==='#d03109'
 function enlarge(art){
  const image=zoom.current.querySelector('img')
  image.src=pages[art.page].src
  image.alt=title
  zoom.current.showModal()
 }
 return <section className={dark?'catalog-band dark':'catalog-band'} style={{backgroundColor:background}}>
  <TreeBackdrop/>
  <div className="catalog">
   <div className="eyebrow">Koleksi Produk Lampion</div>
   <h2>{title}</h2>
   <div className="catalog-items" data-count={items.length}>
    {items.map(item=>{
     const [name,key,price,description,,art]=item
     return <div className="catalog-card" key={key}>
      <button className="catalog-photo" aria-label={'Perbesar katalog '+name} onClick={()=>enlarge(art)}>
       <CollectionArt art={art}/>
      </button>
      <h3>{name}</h3><BestSeller id={key}/>
      <p>{description}</p>
      <div className="row">
       {showPrices&&<strong>{money(price)}</strong>}
       {showPrices?<button className="primary" aria-label={'Pesan '+name} onClick={()=>order(item)}><Icon name="bag"/>Pesan</button>:<Favorite id={key} name={name}/> }
      </div>
     </div>
    })}
   </div>
  </div>
  <dialog ref={zoom} aria-label={title} className="zoom" onClick={()=>zoom.current.close()}>
   <button aria-label="Tutup katalog"><Icon name="close"/></button>
   <img alt={title}/>
  </dialog>
 </section>
}

export default function ProductCollection({order,Icon,money,showPrices}){
 return <section id="koleksi-produk" className="collection" aria-label="Koleksi Produk Lampion">
  {groups.map(page=><Catalog showPrices={showPrices} key={page.id} page={page} order={order} Icon={Icon} money={money}/>)}
 </section>
}

export function CollectionArt({art}){
 const id=React.useId()
 return <svg className="collection-art" viewBox={art.viewBox} aria-hidden="true">
  <defs><clipPath id={id}><path d={art.path}/></clipPath></defs>
  <image href={pages[art.page].src} width="721" height="1024" clipPath={'url(#'+id+')'}/>
 </svg>
}
