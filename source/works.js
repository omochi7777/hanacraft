import * as T from './vendor/three.js'
import {bow} from './botanical.js'
import {doily} from './slots.js'
import {studio,PI,V} from './studio.js'
import {flora} from './flora.js'
import {wreath} from './interior.js'
import {state,wall} from './life.js'
import {sizeOf,buildWood,timber} from './joinery.js'
export {sizeOf} from './joinery.js'
function dyeBottle(s,color){
 const profile=[[0,0],[.35,0],[.395,.052],[.395,.72],[.366,.783],[.165,.89],[.165,.98],[.19,1],[.19,1.068],[0,1.068]]
 const glaze=new T.MeshStandardMaterial({roughness:.17})
 s.add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),glaze,[0,0,0],[1,1,1],color)
 s.add(new T.CylinderGeometry(.139,.124,.135,24),s.wood,[0,1.13,0],[1,1,1],0xc49458)
 for(let y of [.09,.69,1.04])s.add(new T.TorusGeometry(y===1.04?.19:.395,.009,8,48),glaze,[0,y,0],[1,1,1],0xbd8949,[PI/2,0,0])
 s.add(new T.CylinderGeometry(.398,.398,.36,48,1,true),s.plaster,[0,.39,0],[1,1,1],0xffefcd)
 s.oval([0,.39,.399],[.114,.129,.014],color)
 s.shadow(0,0,0,1.25,1.25)
}
function vase(s,ribbon){
 // One continuous profile joins the foot, shoulder, rolled lip and inner wall.
 const profile=[[0,0],[.265,0],[.28,.04],[.27,.07],[.35,.19],[.374,.33],[.35,.44],
  [.296,.51],[.222,.56],[.2,.61],[.2,.7],[.232,.732],[.235,.76],[.222,.78],
  [.196,.78],[.18,.75],[.167,.62],[.174,.53],[0,.45]]
 const glaze=new T.MeshStandardMaterial({roughness:.29})
 s.add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),glaze,[0,0,0],[1,1,1],0x9cc8be)
 for(const [y,r] of [[.061,.276],[.755,.235],[.471,.329]]){
  s.add(new T.TorusGeometry(r,.009,8,48),glaze,[0,y,0],[1,1,1],0xeaca8d,[PI/2,0,0])
 }
 s.add(new T.CylinderGeometry(.211,.211,.078,48,1,true),null,[0,.64,0],[1,1,1],ribbon)
 bow(s,ribbon,[0,.64,.254],true)
}
function sprig(s,f,p,tip,color,upright,angle){
 const tilt=upright?-.53:-PI/2,yaw=upright?angle*.35:angle
 if(p.botany!==1&&p.botany!==2)return f.head(tip,upright?.55:.46,p.k,color,[tilt,yaw,angle])
 const orientation=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,0,'YXZ'))
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(orientation).add(V(...tip)).toArray()
 if(p.botany===1){
  for(let j=-2;j<=2;j++){
   const a=j*.61
   const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),a).premultiply(orientation)
   s.card(at(-.109*Math.sin(a),.109*Math.cos(a),.009*j),.143,.305,color,f.leaf,q)
  }
 }else if(p.botany===2){
  for(let j=0;j<7;j++){
   const a=j*PI/3,r=j?.133:0,b=at(r*Math.cos(a),r*Math.sin(a),j?.03:.099)
   s.line(tip,b,.009,0x746139)
   s.oval(b,[.073,.081,.072],color)
   s.oval([b[0],b[1]+.06,b[2]+.028],[.022,.019,.022],0x664636)
  }
 }
}
export function model(w,day){
 const g=new T.Group(),s=studio(g,59),k=w.kind
 const {line,oval,plank,card}=s
 const aged=Math.min(1,Math.max(0,(day-w.made)/48))
 const wood=new T.Color(w.paint||timber[w.sp]).multiplyScalar(1-.34*aged)
 if(k===4)dyeBottle(s,w.parts[0].color)
 else if(k>=5){
  buildWood(s,w,wood)
  if(k===10&&w.parts.length){
   const {width,depth,top}=sizeOf(w)
   const cluster=new T.Group(),branch=studio(cluster),leaves=flora(branch,0,{value:0})
   w.parts.forEach((p,i)=>{
    const a=i*2.4,r=.4*Math.sqrt(i/w.parts.length)
    const tip=[width*r*Math.cos(a),top+.072+.054*Math.cos(a),depth*r*Math.sin(a)]
    line([0,.05,0],tip,.006,0x708451)
    sprig(branch,leaves,p,tip.map(x=>x/.32),p.color,true,Math.sin(a))
   })
   branch.flush();cluster.scale.setScalar(.32);g.add(cluster)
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
   const ribbon=w.paint||0xbd6055
   if(k===1)vase(s,ribbon)
   w.parts.forEach((p,i)=>{
    const n=w.parts.length,ring=n>=7?n-1:n
    const a=i*2*PI/ring+(n===2?PI/2:.12)
    const c=new T.Color(p.color).lerp(new T.Color(0xb7915f),Math.min(.82,(k===2?.54:0)+(day-p.at)/52))
    if(k===1){
     const r=n===1||i===ring?0:Math.min(.64,.19+.071*n)
     const x=r*Math.sin(a),z=r*Math.cos(a)
     const tip=[x,1.57-z*.43,z]
     const neck=[x*.16,.776,z*.16]
     line([0,.46,0],neck,.016,0x62713e)
     line(neck,tip,.016,0x62713e)
     if(p.botany!==1)for(const side of [-1,1]){
      card([x*.56+side*.11,1.01,z*.56],.165,.38,0x748446,f.leaf,[-.34,a*.15,-side*.97])
     }
     sprig(s,f,p,tip,c,true,Math.sin(a))
    }else{
     const sign=k===2?1:-1
     const row=n<=2?0:i%2,cols=n<=2?n:Math.ceil((n-row)/2)
     const x=((n<=2?i:Math.floor(i/2))-(cols-1)/2)*.46
     const tip=[x,.16+i*.013,sign*((row?.2:.74)-Math.abs(x)*.25+.046*Math.sin(i*4))]
     line([0,.12,-sign*.99],tip,.014,0x788049)
     sprig(s,f,p,tip,c,false,a)
    }
   })
   if(k!==1)bow(s,ribbon,[0,.243,k===2?-.76:.79],false,.73)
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
   const {top,width,depth,form}=sizeOf(w)
   const usable=depth*(w.kind===8&&form===1?.58:1)
   const lace=doily(scene,'top'+w.id,p.x,top+.009,p.z,Math.min(.49,width*.86,usable*.82))
   lace.userData.surface={width,depth:usable,angle:p.angle}
   slots.push(lace)
  }
 }
 for(const anchor of slots){
  const w=state.works.find(w=>w.slot===anchor.name)
  if(!w)continue
  anchor.visible=false
  const g=model(w,state.day);g.position.copy(anchor.position)
  g.scale.setScalar(w.kind>=10?.76:w.kind===1?.41:.29)
  const surface=anchor.userData.surface
  if(surface){
   g.rotation.y=surface.angle
   if(w.kind>=10){
    const {width,depth}=sizeOf(w)
    g.scale.setScalar(Math.min(.76,surface.width/width*.95,surface.depth/depth*.95))
   }
  }
  if(wall(w.kind))g.rotation.x=PI/2
  placed.push({w,g})
  scene.add(g)
 }
 return placed
}
