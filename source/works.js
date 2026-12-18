import * as T from './vendor/three.js'
import {bow} from './botanical.js'
import {studio,PI,V} from './studio.js'
import {flora} from './flora.js'
import {wreath} from './interior.js'
import {state,wall} from './life.js'
export const heights=[0,0,0,0,0,.48,.5,.78,1.27,.52,.5,.4]
export const widths=[0,0,0,0,0,.48,.52,1.32,1.02,1.42,.54,.45]
export function model(w,day){
 const g=new T.Group(),s=studio(g,59),k=w.kind
 const {line,oval,plank,card}=s
 const aged=Math.min(1,Math.max(0,(day-w.made)/48))
 const wood=new T.Color(w.paint||[0xb07750,0xe8cfa3,0x97633f,0x664332,0xbc7144,0xca9058][w.sp]).multiplyScalar(1-.34*aged)
 if(k>=5){
  const width=widths[k],h=heights[k],d=k===7?.74:.46
  if(k>=10){
   for(let j=0;j<16;j++){
    const y=h*j/16
    for(let i=0;i<32;i++){
     const p=a=>[Math.cos(a)*(.17+y*.18),y+.014,Math.sin(a)*(.17+y*.18)]
     line(p(i*PI/16),p((i+1)*PI/16),.016,wood.clone().multiplyScalar((j+i)%2?.88:1),k===10?s.wood:s.bark)
    }
   }
   oval([0,.018,0],[.185,.02,.185],wood,s.wood)
   if(k===10)for(let i=0;i<20;i++){
    let p=a=>[.25*Math.cos(a),h+.31*Math.sin(a),0]
    line(p(i*PI/20),p((i+1)*PI/20),.018,wood,s.wood)
   }
  }else{
   for(let j=0;j<(k===8?4:1);j++)for(let i=-2;i<=2;i++)
    plank([0,h-.028-j*.36,i*d/5],[width,.055,d/5-.004],wood)
   for(let a of [-1,1]){
    for(let b of [-1,1]){
     let x=a*(width/2-.05),z=b*(d/2-.05)
     plank([x,h/2,z],[h,.064,.067],wood,[0,0,PI/2])
     oval([x,h,z],[.013,.007,.013],0xc29c4e)
    }
    plank([0,h-.09,a*(d/2-.05)],[width-.11,.085,.042],wood)
    if(k===6||k===9){
     plank([a*(width/2-.05),h+.24,-d/2],[.53,.055,.055],wood,[-.09,0,PI/2])
     plank([0,h+.32+a*.078,-d/2],[width,.124,.035],wood)
    }
   }
  }
 }else{
  const f=flora(s,0,{value:0})
  if(k===0){
   wreath(s,f,w.parts,day)
   bow(s,w.paint||0xc18b7d)
  }else{
   if(k===3){
    s.box([0,0,0],[1.96,.1,2.52],0xffefd2,s.plaster)
    for(let a of [-1,1]){
     plank([a,.08,0],[2.72,.13,.13],wood,[0,PI/2,0])
     plank([0,.08,a*1.29],[1.9,.13,.13],wood)
    }
   }
   if(k===1)f.pot(0,0,0,.34,0)
   w.parts.forEach((p,i)=>{
    const angle=i*2.4,l=.26+.59*Math.sqrt(i/w.parts.length)
    const x=l*Math.cos(angle),z=(k===2?1:-1)*(.36+.57*Math.sin(angle)+.14*i/w.parts.length)
    const y=.14+i*.019
    const c=new T.Color(p.color).lerp(new T.Color(0xb7915f),Math.min(.82,(k===2?.54:0)+(day-p.at)/52))
    if(k===1)f.flower(x*.64,.28,l*Math.sin(angle)*.69,.76+i*.046,p.k,.53,true,c)
    else{
     line([0,.12,k===2?-.98:.99],[x,y,z],.014,0x788049)
     f.head([x,y,z],.48,p.k,c,[-PI/2,angle,0])
    }
   })
   oval([0,k===1?.48:.2,k===1?0:k===2?-.76:.79],[.29,.075,k===1?.27:.084],w.paint||0xbd745f)
  }
 }
 s.flush()
 return g
}
export function furnish(scene,view,slots){
 const placed=[]
 for(const w of state.works.filter(w=>w.pos?.v===view)){
  const g=model(w,state.day),p=w.pos
  g.position.set(p.x,0,p.z);g.rotation.y=p.angle;scene.add(g)
  placed.push({w,g})
  if(w.kind<=9){
   const anchor=new T.Group()
   anchor.position.set(p.x,heights[w.kind]+.02,p.z)
   anchor.name='top'+w.id;slots.push(anchor);scene.add(anchor)
  }
 }
 for(const anchor of slots){
  const w=state.works.find(w=>w.slot===anchor.name)
  if(!w)continue
  anchor.visible=false
  const g=model(w,state.day);g.position.copy(anchor.position)
  g.scale.setScalar(w.kind===1?.41:.29)
  if(wall(w.kind))g.rotation.x=PI/2
  scene.add(g)
 }
 return placed
}
