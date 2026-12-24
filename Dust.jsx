import React,{useEffect,useRef} from 'react'

export default function Dust(){
 const ref=useRef()
 useEffect(()=>{
  const el=ref.current
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || !el.getContext('webgl2')) return
  let disposed=false, cleanup
  import('three').then(T=>{
   if(disposed)return
   const renderer=new T.WebGLRenderer({canvas:el,alpha:true})
   const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.1,20)
   camera.position.z=6
   const geom=new T.BufferGeometry(), coords=[]
   for(let i=0;i<450;i++)coords.push((Math.random()-.5)*5,(Math.random()-.5)*4,(Math.random()-.5)*5)
   geom.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=22./-p.z;}`,
    fragmentShader:`void main(){float a=1.-smoothstep(0.,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.99,.93,a*.84);}`})
   const dust=new T.Points(geom,mat)
   scene.add(dust)
   const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight,false);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix()}
   let x=0,y=0
   const move=e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
   resize()
   window.addEventListener('resize',resize)
   window.addEventListener('pointermove',move)
   const frame=t=>{
    dust.rotation.z=t*.000025
    dust.rotation.y+=(x*.32-dust.rotation.y)*.04
    dust.rotation.x+=(y*.24-dust.rotation.x)*.04
    renderer.render(scene,camera)
   }
   const observer=new IntersectionObserver(([entry])=>renderer.setAnimationLoop(entry.isIntersecting?frame:null))
   observer.observe(el)
   cleanup=()=>{observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);renderer.setAnimationLoop(null);geom.dispose();mat.dispose();renderer.dispose()}
  })
  return ()=>{disposed=true;cleanup?.()}
 },[])
 return <canvas ref={ref} aria-hidden="true"/>
}

