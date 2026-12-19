import * as T from './vendor/three.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
export const V=(...p)=>new T.Vector3(...p), PI=Math.PI
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Only fixed artwork keys belong here. Materials remain scene-local.
const textures=new Map()
export function paint(key,w,h,fn){
 if(textures.has(key))return textures.get(key)
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'),random(518))
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.userData.shared=true
 textures.set(key,tex)
 return tex
}
export function studio(scene,seed=18){
 const r=random(seed), batches=new Map(), mats=new Map(), dummy=new T.Object3D()
 const cube=new T.BoxGeometry(), round=new RoundedBoxGeometry(1,1,1,1,.035)
 const ball=new T.SphereGeometry(1,10,7),rod=new T.CylinderGeometry(1,1,1,8)
 const shadowMat=new T.MeshBasicMaterial({map:paint('shadow',96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#1b0e07b0');g.addColorStop(.56,'#25170460');g.addColorStop(1,'#27170a00')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 }),transparent:true,depthWrite:false})
 const shadow=(x,y,z,w,d)=>card([x,y+.008,z],w,d,0xffffff,shadowMat,[-PI/2,0,0])
 const quad=new T.PlaneGeometry(), up=V(0,1,0)
 function surface(name){
  if(mats.has(name))return mats.get(name)
  const grain=paint(name,512,256,(c,q)=>{
   c.fillStyle='#e8e5de';c.fillRect(0,0,512,256)
   for(let i=0;i<31000;i++){
    c.fillStyle=q()<.5?'#321e1122':'#ffffff55'
    c.fillRect(q()*512,q()*256,1+q()*2,1+q()*2)
   }
   if(name==='wood'||name==='bark'){
    for(let i=0;i<950;i++){
     let x=q()*650-138,y=q()*256
     c.lineWidth=q()**3*3+.2;c.strokeStyle=q()>.45?'#43291033':'#ffefce55'
     c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+65,y+6*Math.sin(y),x+96,y-4,x+220,y+q()*4);c.stroke()
    }
    for(let i=0;i<4;i++){
     let x=q()*512,y=q()*256
     for(let k=1;k<13;k++){c.beginPath();c.ellipse(x,y,k*3,k*.68,.03,0,PI*2);c.strokeStyle='#41231244';c.stroke()}
    }
   }
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  if(name==='bark')grain.rotation=PI/2
  const mat=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.025,roughness:.88})
  mats.set(name,mat);return mat
 }
 const basic=new T.MeshStandardMaterial({roughness:.84}),wood=surface('wood'),bark=surface('bark'),plaster=surface('lime')
 let current=null
 function part(index){current=index}
 function add(geo,mat,p,size,color,rotation=[0,0,0]){
  mat=mat||basic
  let key=geo.id+'_'+mat.id+(p[0]<-13?'_hill':'')
  if(!batches.has(key))batches.set(key,{geo,mat,list:[]})
  dummy.position.set(...p);dummy.scale.set(...size)
  if(rotation.isQuaternion)dummy.quaternion.copy(rotation)
  else dummy.rotation.set(...rotation,'YXZ')
  dummy.updateMatrix()
  batches.get(key).list.push([dummy.matrix.clone(),new T.Color(color),current])
 }
 const box=(p,size,col,mat,rot)=>add(cube,mat,p,size,col,rot)
 const plank=(p,size,col,rot)=>add(round,wood,p,size,col,rot)
 const oval=(p,size,col,mat,rot)=>add(ball,mat,p,size,col,rot)
 const card=(p,w,h,col,mat,rot)=>add(quad,mat,p,[w,h,1],col,rot)
 function line(a,b,d,col,mat){
  let v=V(...b).sub(V(...a))
  add(rod,mat,V(...a).lerp(V(...b),.5).toArray(),[d,v.length()+.002,d],col,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function lamp(p,color,power,dist,radius){
  let l=new T.PointLight(color,power,dist);l.position.set(...p);scene.add(l)
  let map=paint('halo',128,128,c=>{
   let g=c.createRadialGradient(64,64,0,64,64,64)
   for(let i=0;i<=48;i++){
    const v=i/48,alpha=Math.exp(-5*v)*(1-v*v)**3
    g.addColorStop(v,'rgba(255,210,123,'+alpha+')')
   }
   c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  let s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  s.scale.setScalar(radius);s.position.copy(l.position);scene.add(s)
  return {l,s,power}
 }
 function flush(castShadow=true){
  for(let {geo,mat,list} of batches.values()){
   let m=new T.InstancedMesh(geo,mat,list.length)
   list.forEach(([a,c,index],i)=>{
    m.setMatrixAt(i,a);m.setColorAt(i,c)
    if(index!==null){
     const parts=scene.userData.parts??=[]
     ;(parts[index]??=[]).push({mesh:m,id:i,base:a})
    }
   })
   m.receiveShadow=true;m.castShadow=castShadow&&!mat.userData.noShadow&&!mat.transparent
   scene.add(m)
  }
  batches.clear()
 }
 return {scene,part,r,shadow,add,box,plank,oval,card,line,lamp,wood,bark,plaster,flush}
}
