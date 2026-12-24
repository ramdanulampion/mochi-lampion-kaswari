import React from 'react'
export default function Landscape(){
 return <svg className="land" viewBox="0 0 700 700" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#ffbe71"/><stop offset=".65" stopColor="#ffefd1"/></linearGradient>
 <path id="pine" d="M0 0l-7 16 4-1-9 15 6-2-10 18h32L6 28l6 2-9-15 4 1Z"/>
 </defs>
 <path fill="url(#sky)" d="M0 0H700V700H0Z"/>
 <circle cx="446" cy="225" r="104" fill="#fff4cb" style={{transform:'translateY(var(--drift))'}}/>
 <g fill="none" stroke="#843827" strokeWidth="3" strokeLinecap="round">{[0,1,2,3].map(i=><path key={i} transform={'translate('+(172+i*45)+' '+(180+Math.cos(i)*22)+')'} d="M0 0q12 0 16 9 4-9 16-9"/>)}</g>
 <path fill="#ed9858" d="M0 416L188 261 239 249 274 215 315 207 346 240 377 249 532 356 700 294V700H0"/>
 <path fill="#d56a40" d="M0 270Q225 304 384 430Q552 307 700 355V700H0"/>
 <g fill="#9b3e2a">
 <path d="M0 507Q155 407 290 456T700 360V700H0"/>
 {Array.from({length:55},(_,i)=><use key={i} href="#pine" transform={`translate(${i*14} ${448-41*Math.sin(i*.13)-Math.max(0,i-33)*9}) scale(${.42+Math.sin(i*41)*.26})`}/>)}
 </g>
 <path fill="#622921" d="M0 386Q197 420 359 524T700 481V700H0"/>
 <g fill="#421d19" style={{transform:'translateY(calc(var(--drift) * -1))'}}>
 {Array.from({length:20},(_,i)=><use key={i} href="#pine" transform={`translate(${i*42} ${538+60*Math.sin(i*.31)}) scale(${2+Math.cos(i)*1.1})`}/>)}
 <path d="M0 580Q320 730 700 498V830H0"/>
 </g>
 </svg>
}
