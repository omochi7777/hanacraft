import * as T from './vendor/three.js'
import {paint,random,PI} from './studio.js'

export function cloudBank(c,r){
 c.save()
 for(let n=0;n<22;n++){
  const x=r()*2048,y=195+r()*586
  for(let j=0;j<26;j++){
   c.save()
   c.translate(x+(r()-.5)*410,y+(r()-.5)*65)
   c.scale(1,.26+r()*.51)
   const radius=18+r()*106
   const g=c.createRadialGradient(0,0,0,0,0,radius)
   g.addColorStop(0,'#fff8ed18');g.addColorStop(1,'#fff6f000')
   c.fillStyle=g;c.fillRect(-radius,-radius,2*radius,2*radius)
   c.restore()
  }
 }
 c.restore()
}

export function atmosphere(scene,kind,season){
 const r=random(532)
 const soft=paint('soft',64,64,c=>{
  let g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'white');g.addColorStop(.18,'#ffffffbb');g.addColorStop(.48,'#ffffff43');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const layers=[]
 function layer(type,count,size,color,opacity,map=soft){
  const xyz=[],brightness=[]
  for(let i=0;i<count;i++){
   xyz.push(r(),r(),r());brightness.push(1,1,1)
  }
  const geometry=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(xyz,3),col=new T.Float32BufferAttribute(brightness,3)
  geometry.setAttribute('position',pos);geometry.setAttribute('color',col)
  const obj=new T.Points(geometry,new T.PointsMaterial({
   size,color,opacity,map,transparent:true,depthWrite:false,vertexColors:true,
   blending:type==='leaf'?T.NormalBlending:T.AdditiveBlending
  }))
  obj.frustumCulled=false
  scene.add(obj);layers.push({type,obj,xyz,pos,col})
 }
 if(kind===1)layer('dust',135,.042,0xffefca,.60)
 if(kind===0&&season===1)layer('firefly',83,.19,0xffed73,.96)
 if(kind<2&&season===3)layer('snow',600,.082,0xf4f7ff,.92)
 if(kind===0&&(season===0||season===2)){
  const petal=paint('fall',48,48,c=>{
   c.fillStyle='white';c.beginPath();c.ellipse(24,24,9,20,-.85,0,2*PI);c.fill()
  })
  layer('leaf',season===0?80:54,season===0?.062:.104,season===0?0xffced7:0xe9a04a,.82,petal)
 }
 if(kind===0)layer('smoke',16,1.16,0xf9e5cf,.038)
 return (t,view,sky)=>{
  for(const {type,obj,xyz,pos,col} of layers){
   if(type==='firefly')obj.material.opacity=.96*sky.night
   if(type==='smoke')obj.material.opacity=view===0?.038*sky.smoke:0
   obj.visible=obj.material.opacity>0
   if(!obj.visible)continue
   obj.position.x=view===2?-22:0
   if(type==='dust'){
    obj.material.opacity=.66-.47*sky.night
    obj.material.color.copy(scene.userData.windowLight.color)
   }
   for(let i=0;i<pos.count;i++){
    const a=xyz[3*i],b=xyz[3*i+1],d=xyz[3*i+2]
    let x=(a-.5)*18,y,z=d*14-5,light=1
    if(type==='dust'){
     x=(a-.5)*4+.11*Math.sin(i+t*.6);z=d*2.75
     y=.48+b*4.36+.13*Math.sin(i*.7+t*.43)
     const {azimuth,slope}=scene.userData.windowLight
     const wx=x+(z+.13)*azimuth,wy=y+(z+.13)*slope
     const lit=Math.abs(wx)<2.2&&wy<5.2&&Math.abs(wx%1.13)>.09&&Math.abs((wy-.38)%1.21)>.1
     light=(lit?1.22:.12)*(.51+.47*Math.sin(i+t*.85))
    }else if(type==='firefly'){
     x+=.47*Math.sin(t*.61+i);z+=.45*Math.cos(t*.5+i)
     y=.44+b*1.52+.29*Math.cos(t*.89+i)
     light=.06+.94*(.5+.5*Math.sin(i+t*(1.5+a)))**3
    }else if(type==='smoke'){
     const u=(i/pos.count+t*.142)%1
     x=-2.1+2.7*u*u+.23*Math.sin(u*9+t)*u
     y=7.96+u*3.85;z=-2+.12*Math.cos(t+u*4)
     light=Math.sin(PI*u)
    }else{
     const u=(b+t*(type==='leaf'?.061:.107)*(.6+a*.6))%1
     x+=u*1.8+Math.sin(i+t*1.23)*.29
     y=(1-u)*8.4
     if(kind===1)z=-1.1-d*5
     if(type==='leaf')light=.75+.24*Math.cos(i+t*3)
    }
    pos.setXYZ(i,x,y,z);col.setXYZ(i,light,light,light)
   }
   pos.needsUpdate=true;col.needsUpdate=true
  }
 }
}
