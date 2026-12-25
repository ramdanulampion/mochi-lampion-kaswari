import React from 'react'

export default function Scene({photo}){
 return <section className="journey" aria-labelledby="kacang-title">
  <div className="stage">
   <div className="reveal">
    <div className="eyebrow">Kacang Original</div>
    <h2 id="kacang-title">Lembut di&nbsp;luar.</h2>
   </div>
   <img className="reveal" src={photo} width="461" height="316" alt="Semangkuk mochi warna-warni dengan potongan mochi merah yang memperlihatkan isian kacang"/>
   <div className="inside reveal">
    <h2>Gurih di&nbsp;dalam.</h2>
    <p>Kulit ketan yang kenyal membungkus potongan kacang sangrai yang renyah.</p>
   </div>
  </div>
 </section>
}
