import React,{useEffect,useRef} from 'react'

export default function Scene({fallback}){
 const ref=useRef()
 useEffect(()=>{
  const root=ref.current,canvas=root.querySelector('canvas')
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!canvas.getContext('webgl2'))return
  let disposed=false,cleanup
  import('three').then(T=>{
   if(disposed)return
   const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,40)
   camera.position.z=10
   const light=new T.DirectionalLight(0xffedd2,2.4)
   light.position.set(-3,5,4)
   scene.add(light,new T.HemisphereLight(0xfff7ee,0xbd6740,1.9))
   const rim=new T.DirectionalLight(0xffddb4,3)
   rim.position.set(3,3,-4)
   scene.add(rim)
   const grain=new T.DataTexture(Uint8Array.from({length:512*512},()=>Math.random()*255),512,512,T.RedFormat)
   grain.needsUpdate=true
   const dough=new T.MeshStandardMaterial({color:0xffefe0,bumpMap:grain,bumpScale:.025,roughness:.94})
   const caramel=new T.MeshStandardMaterial({color:0x9c4513,bumpMap:grain,bumpScale:.05})
   const shell=new T.SphereGeometry(1,96,64,0,Math.PI)
   const ring=new T.CircleGeometry(1,96),core=new T.CircleGeometry(.76,96)
   const nut=new T.DodecahedronGeometry(1,0)
   const roasted=new T.MeshStandardMaterial({roughness:.76})
   const group=new T.Group()
   scene.add(group)
   const sides=[-1,1].map(sign=>{
    const half=new T.Group()
    half.scale.set(1.44,1.13,1.42)
    half.add(new T.Mesh(shell,dough))
    for(const [geometry,material,z] of [[ring,dough,-.001],[core,caramel,-.005]]){
     const face=new T.Mesh(geometry,material)
     face.rotation.y=Math.PI
     face.position.z=z
     half.add(face)
    }
    const crumbs=new T.InstancedMesh(nut,roasted,650)
    const dummy=new T.Object3D()
    for(let i=0;i<crumbs.count;i++){
     const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*.72,s=.026+Math.random()*.048
     dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,-.012-Math.random()*.045)
     dummy.rotation.set(i,2*a,r)
     dummy.scale.set(s,s*.82,s*1.24)
     dummy.updateMatrix()
     crumbs.setMatrixAt(i,dummy.matrix)
     crumbs.setColorAt(i,new T.Color().setHSL(.056+Math.random()*.046,.83,.3+Math.random()*.38))
    }
    half.add(crumbs)
    group.add(half)
    return {half,sign}
   })
   const bits=new T.InstancedMesh(nut,roasted,140)
   const dummy=new T.Object3D()
   for(let i=0;i<bits.count;i++){
    const a=i*2.4,r=1.6+Math.random()*1.95
    dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,Math.random()*3-1.5)
    dummy.rotation.set(i,a,r)
    dummy.scale.setScalar(i%11===0?.11:Math.random()*.037)
    dummy.scale.x*=1.55
    dummy.updateMatrix()
    bits.setMatrixAt(i,dummy.matrix)
    bits.setColorAt(i,new T.Color(i%3?0xffdda4:0xd87b2b))
   }
   scene.add(bits)
   let x=0,y=0,p=0
   const move=e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
   function update(){
    const rect=root.getBoundingClientRect()
    p=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-canvas.parentElement.offsetHeight)))
    root.style.setProperty('--p',p)
   }
   function resize(){
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    camera.aspect=canvas.clientWidth/canvas.clientHeight
    camera.position.z=Math.max(9.8,(matchMedia('(max-width:820px),(max-aspect-ratio:1/1)').matches?12:16.6)/camera.aspect)
    camera.updateProjectionMatrix()
    update()
   }
   function frame(t){
    const split=T.MathUtils.smoothstep(p,.18,.84)
    group.rotation.z=.27-.56*p+Math.sin(t*.001)*.04
    group.rotation.y+=(x*.52+(1-split)*Math.PI*(p*3-1)-group.rotation.y)*.12
    group.rotation.x+=(y*.4+.12-group.rotation.x)*.1
    group.position.y=.09*Math.sin(t*.0018)
    for(const {half,sign} of sides){
     half.rotation.y=sign*(Math.PI/2+.75*split)
     half.position.x=sign*1.47*split
    }
    bits.rotation.z=t*.00008+p*1.4
    bits.rotation.y=x*.4
    renderer.render(scene,camera)

   }
   root.classList.add("ready")
   const observer=new IntersectionObserver(([e])=>renderer.setAnimationLoop(e.isIntersecting?frame:null))
   observer.observe(root)
   resize()
   window.addEventListener('resize',resize)
   window.addEventListener('scroll',update,{passive:true})
   window.addEventListener('pointermove',move)
   cleanup=()=>{
    observer.disconnect()
    window.removeEventListener('resize',resize)
    window.removeEventListener('scroll',update)
    window.removeEventListener('pointermove',move)
    renderer.setAnimationLoop(null)
    scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
    for(const resource of [shell,ring,core,nut,dough,caramel,roasted,grain,renderer])resource.dispose()
   }
  })
  return ()=>{disposed=true;cleanup?.()}
 },[])
 return <section className="journey" ref={ref}>
 <div className="stage">
 <div className="reveal"><div className="eyebrow">Mochi kacang</div>
 <h2>{['Lembut','di luar.'].map(w=><span key={w}>{w} </span>)}</h2></div>
 <img src={fallback} alt="Mochi kacang terbelah"/>
 <canvas role="img" aria-label="Animasi mochi terbuka memperlihatkan kacang sangrai"/>
 <div className="inside"><h2>Gurih di dalam.</h2>
 <p>Kulit ketan yang kenyal membungkus potongan kacang sangrai yang renyah.</p></div>
 </div></section>
}


