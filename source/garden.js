import * as T from './vendor/three.js'
import {state,stage,palette} from './life.js'
import {house} from './house.js'
export function garden(s,f,season,day,lights,glass,wild){
 const {box,r,line,card,plank,oval}=s
 house(s,f,season,lights,glass)
 const branches=s.scene.userData.tree=[]
 let winter=season===3
 const elevation=(x,z)=>Math.min(1,Math.max(0,(-x-12)/5))*(
  .52*Math.sin(x*.39+1.8)*Math.cos(z*.38)+.35*Math.cos(z*.54)+.32)
 const ground=new T.PlaneGeometry(76,54,130,94)
 ground.rotateX(-Math.PI/2)
 const pos=ground.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,elevation(pos.getX(i)-10,pos.getZ(i)))
 ground.computeVertexNormals()
 s.add(ground,s.plaster,[-10,0,0],[1,1,1],winter?0xe5edf5:0x797946)
 // approach and stepping stones
 for(let i=0;i<23;i++){
  let z=.9+i*.54
  oval([-1-z*.25,.012,z],[.68+r()*.23,.043,.34],r()<.5?0xb9aa94:0x9f927c,s.plaster,[0,r()*.42,0])
 }
 for(let x of [-7,5.6,8,-11,12])f.tree(x,0,-2-r()*5,4.2+r()*3)
 if(state.tree.cut){
  const a=new T.Vector3(4.15,0,2.54),b=new T.Vector3(4.15,.33,2.54)
  branches.push({a,b,radius:.29})
  line(a.toArray(),b.toArray(),.23,0x734933,s.bark)
 }
 else f.tree(4.15,0,2.54,Math.min(5.2,1+(day-state.tree.planted)*.085),false,state.tree.sp,branches)
 const meadow=[0x8b964e,0x75883e,0xbb8b42,0xb4a687][season]
 for(let i=0;i<8200;i++){
  let x=r()*41-33,z=r()*19-7,h=.14+r()*.45
  if(z<2.32&&Math.abs(x)<4.7||Math.abs(x+1+z*.25)<.92&&z>0||Math.abs(x-1.77)<1.86&&Math.abs(z-4.65)<1.44)continue
  let groundY=elevation(x,z);if(winter){if(r()<.96)continue;h*=.47}
  let m=new T.Color(meadow).multiplyScalar(.63+r()*.74)
  card([x,groundY+h*.45,z],.89,h,m,f.grass,[0,(r()-.5)*2,.08*Math.sin(x)])
  if(!winter&&r()<(x<-14?.67:.125)){
   let k=Math.floor(r()*3)
   const height=h+.06+r()*.24,w=(.057+r()*.105)*(k===1?.78:1)
   if(state.used.includes(i)){r();r();r();continue}
   const p=f.flower(x,groundY,z,height,k,w,x<-14&&z>6)
   if(x<-14)wild.push({p,k,color:palette[season][k],id:i})
  }else if(x>-12&&r()<.104){
   let y=h+.52*r()+.18
   line([x,groundY,z],[x+.12,y+groundY,z],.005,0xad9255)
   oval([x+.15,y+groundY,z],[.011,.171,.014],0xe5c990,null,[0,0,-.25])
  }
 }
 for(let i=0;i<2;i++){
  let z=4.05+i*1.19
  box([1.77,.13,z],[3,.26,.96],winter?0xeeeef4:0x523725,s.plaster)
  for(let j of [-1,1]){
   plank([1.77,.175,z+.51*j],[3.2,.34,.072],0xa37550)
   plank([1.77+1.55*j,.175,z],[1,.34,.072],0x936145,[0,Math.PI/2,0])
  }
  for(let j=0;j<6;j++){
   let x=.52+j*.5
   const plant=state.plots[i*6+j]
   if(plant?.age===0){
    oval([x,.27,z],[.195,.089,.23],winter?0x90715a:0x90613e,s.plaster)
    for(let side of [-1,1])oval([x+side*.078,.34,z+.025*side],[.041,.022,.033],0xb58254)
    box([x,.555,z+.409],[.173,.102,.009],plant.color)
   }else if(plant){
    const st=stage(plant)
    if(st==='開花'||st==='枯れ花'){
     for(let b=0;b<7;b++)f.flower(x+r()*.34-.17,.24,z+r()*.58-.29,.28+r()*.42,plant.k,.13+r()*.092,true,st==='枯れ花'?0x927452:plant.color)
    }else{
     line([x,.25,z],[x,.25+plant.age*.09,z],.015,0x586630)
     if(plant.age>=3)oval([x,.25+plant.age*.09,z],[.06,.082,.06],plant.color)
    }
   }
   plank([x,.42,z+.39],[.31,.03,.035],0xc89b69,[0,0,1.57])
   plank([x,.55,z+.39],[.157,.088,.027],0xf5dba7)
  }
 }
 for(let i=0;i<17;i++){
  let x=-14+i*.61
  plank([x,.46,-1],[.95,.087,.09],0x664938,[0,0,1.57])
  for(let y of [.3,.74])plank([x,y,-1],[.65,.074,.05],0x6f5139)
 }
}
