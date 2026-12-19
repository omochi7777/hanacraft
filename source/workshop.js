import * as T from './vendor/three.js'
import {PI,paint,studio} from './studio.js'
import {buildWood} from './joinery.js'

export function workshop(s,f,lights,glass){
 const {r,plank,line,oval,box,wood,shadow,card}=s
 const oak=0x8c5939,dark=0x432b21,iron=0x272823,brass=0xc49655,blue=0x66868a
 const post=(x,y,z,h,w,c=oak)=>plank([x,y,z],[h,w,w],c,[0,0,PI/2])
 const cross=(x,y,z,l,h,d,c=oak)=>plank([x,y,z],[l,h,d],c,[0,PI/2,0])
 const tint=(c,n)=>new T.Color(c).multiplyScalar(n)
 // Wide, staggered floorboards and recessed iron nails.
 for(let i=-18;i<10;i++){
  let x=i*.317
  for(let j=-1;j<3;j++){
   let z=j*3.7+(i%2?1.3:-.42)
   cross(x,-.043,z,3.696,.085,.313,tint(0x93684a,.74+r()*.44))
   for(let a of [-1,1])oval([x+a*.091,0,z-1.79],[.009,.002,.009],iron)
  }
 }
 for(let i=-16;i<=8;i++)plank([i*.35,2.23,-3.64],[4.6,.343,.1],tint(dark,.7+r()*.62),[0,0,PI/2])
 box([-3.16,1.65,-3.5],[3.52,3.3,.15],0x638487,s.plaster)
 for(let i=0;i<24;i++){
  let z=-3.48+i*.354
  const piece=(y,h)=>plank([2.74,y,z],[h,.106,.35],tint(0x69402d,.74+r()*.5),[0,0,PI/2])
  if(z>-.8&&z<2.6){piece(.68,1.36);piece(4.15,.94)}
  else piece(2.3,4.6)
 }
 box([0,4.55,0],[12,.14,11],dark,wood)
 box([-5,2,0],[.15,5,12],dark,wood)
 for(let z of [-3.32,-1.7,.38,2.4])plank([0,4.3,z],[10,.21,.23],dark)
 box([0,2.1,-3.77],[12,5,.08],dark)
 for(let x of [-4.5,-1.49,.55,2.55])post(x,2.2,-3.32,4.4,.16,dark)
 // Window panes glow but let sunlight through the timber bars.
 const pane=new T.Mesh(new T.BoxGeometry(.036,2.36,3.5),glass)
 pane.position.set(2.81,2.52,.89);s.scene.add(pane)
 for(let i=0;i<=6;i++)post(2.66,2.51,-.86+i*.58,2.36,i%3?.037:.105,dark)
 for(let i=0;i<=4;i++)cross(2.65,1.35+i*.58,.89,3.55,i%4?.046:.12,.12,dark)
 cross(2.58,1.35,.89,3.7,.085,.35)
 // Double doors with floating panels, brass pulls and a stepped cornice.
 const cx=-.81
 box([cx,1.32,-2.97],[1.55,2.6,.7],dark,wood)
 for(let j of [-1,1]){
  let x=cx+j*.38
  box([x,1.35,-2.595],[.745,2.48,.06],0x784732,wood)
  for(let b of [-1,1])post(x+b*.325,1.35,-2.54,2.5,.089)
  for(let y of [.17,1.02,1.6,2.54])plank([x,y,-2.54],[.62,.112,.08],oak)
  oval([cx+j*.088,1.27,-2.467],[.034,.036,.034],brass)
  for(let y of [.34,2.23])box([cx+j*.704,y,-2.49],[.1,.12,.02],iron)
 }
 for(let y of [.12,2.61,2.68])plank([cx,y,-2.96],[1.72,.083,.84],oak)
 for(let i=0;i<2;i++)box([-.64,2.85+i*.28,-2.94],[.68,.27,.61],oak,wood)
 const prop=(k,seed,x,y,z,angle)=>{
  const g=new T.Group()
  // Build props into their own local coordinate system.
  const local=studio(g,seed)
  buildWood(local,{kind:k,seed},0x885136);local.flush()
  g.position.set(x,y,z);g.rotation.y=angle;s.scene.add(g)
 }
 prop(6,73,-.13,0,-1.92,-.45)
 prop(9,2,-2.06,0,.66,.26)
 for(let j of [-1,1])line([1.39+j*.31,0,-1.96],[1.39+j*.31,3.12,-3.12],.039,oak,wood)
 for(let i=1;i<9;i++)line([1.08,i*.34,-1.96-i*.126],[1.7,i*.34,-1.96-i*.126],.028,oak,wood)
 for(let i=0;i<6;i++){
  const x=i<4?1.39:-2.92,y=i<4?.64+i*.48:2.15+(i-4)*.51
  plank([x,y,-3.12],[1.75,.058,.55],oak)
  for(let j=0;j<8;j++){
   const p=x-.76+j*.21,h=.12+r()*.23
   line([p,y+.04,-3.03],[p,y+h,-3.03],.077,[blue,0x986444,0x404432][j%3])
   line([p,y+h,-3.03],[p,y+h+.067,-3.03],.037,brass)
  }
 }
 for(let x of [-2.63,-1.93])f.pot(x,0,-2.34,.188,1.46)
 line([.84,2.63,-3.4],[.84,2.63,-3.25],.33,dark,wood)
 line([.84,2.63,-3.25],[.84,2.63,-3.23],.287,0xe9ce9b)
 for(let i=0;i<12;i++)oval([.84+.24*Math.sin(i*PI/6),2.63+.24*Math.cos(i*PI/6),-3.216],[.012,.019,.009],iron)
 for(let a of [-1,.74])line([.84,2.63,-3.21],[.84+.19*Math.sin(a),2.63+.19*Math.cos(a),-3.21],.011,iron)
 // Workbench, two wooden vises, threaded spindles, tool rack and blue crates.
 for(let i=0;i<5;i++)cross(1.39+i*.227,.999,-.39,3.95,.145,.224,tint(0xae7951,.85+r()*.3))
 for(let z of [-2.02,1.21])for(let x of [1.49,2.23])post(x,.5,z,1,.156)
 cross(1.4,.843,-.39,3.78,.19,.11)
 for(let z of [-1.37,.96]){
  cross(1.194,.911,z,.55,.28,.143,0xb58359)
  for(let i=0;i<9;i++)line([1+i*.035,.91,z],[1.03+i*.035,.91,z],i%2?.042:.059,iron)
  line([1,.7,z-.12],[1,1.08,z+.09],.019,oak,wood)
  oval([1,.7,z-.12],[.032,.032,.032],brass)
 }
 for(let i=0;i<5;i++){
  const y=.17+(i%2)*.343,z=-1.37+Math.floor(i/2)*1.07
  box([1.9,y,z],[.68,.33,.77],blue,wood)
  box([1.9,y+.137,z],[.72,.068,.79],0x819b98,wood)
  box([1.553,y,z],[.022,.076,.23],dark)
  box([1.537,y,z],[.021,.044,.18],0xddc49c)
 }
 cross(2.31,1.38,-.45,3.21,.52,.076,oak)
 cross(2.24,1.61,-.45,3.25,.062,.19,0xab734d)
 for(let i=0;i<16;i++){
  let z=-1.82+i*.19,y=1.53+.06*r()
  line([2.19,y-.04,z],[2.19,y-.35,z],.012,iron)
  line([2.19,y-.09,z],[2.19,y+.1,z],.032,i%3?0xc69057:dark,wood)
  if(i%5===0)cross(2.19,y+.06,z,.164,.074,.083,dark)
  else if(i%4===0)cross(2.19,y-.26,z,.116,.23,.018,0x858579)
  else if(i%3===0)cross(2.19,y-.27,z,.089,.146,.033,0xd7b983)
 }
 cross(1.67,1.118,-.34,.38,.09,.13,dark)
 line([1.67,1.12,-.43],[1.67,1.28,-.49],.037,iron)
 const photo=paint('sepia',192,245,(c,q)=>{
  c.fillStyle='#c7b498';c.fillRect(0,0,192,245)
  for(let i=0;i<50;i++){
   let x=q()*192,h=72+q()*160
   c.fillStyle='rgba(44,32,23,'+(.05+.34*i/50)+')'
   c.beginPath();c.moveTo(x,245-h);c.lineTo(x-31,245);c.lineTo(x+31,245);c.fill()
  }
 })
 cross(2.6,2.46,-1.71,.97,1.23,.099,dark)
 card([2.544,2.46,-1.71],.82,1.06,0xffffff,new T.MeshStandardMaterial({map:photo}),[0,-PI/2,0])
 for(let [x,y,z] of [[1.14,2.49,.24],[-.16,2.56,-1.51]]){
  line([x,y,z],[x,4.45,z],.009,iron)
  s.add(new T.CylinderGeometry(.076,.303,.196,32,1,true),null,[x,y,z],[1,1,1],0x183329)
  oval([x,y-.099,z],[.302,.017,.302],0xe5d6b2)
  oval([x,y-.129,z],[.058,.071,.058],0xffefc0,new T.MeshStandardMaterial({emissive:0xffb652,emissiveIntensity:.35}))
  lights.push(s.lamp([x,y-.22,z],0xffbb72,4.75,5.8,1.52))
 }
 // A near fern is deliberately outside the sharp plane.
 for(let j=0;j<9;j++){
  const root=[-2.2,1.93+r()*.79,2.12+r()*.54]
  let prev=root
  for(let i=0;i<20;i++){
   let u=i/20,p=[root[0]+u*(.82+j*.071),root[1]+.23*Math.sin(u*PI)-.44*u,root[2]+u*.15]
   line(prev,p,.006,0x455331);prev=p
   for(let b of [-1,1])card([p[0]+.032,p[1]+b*.065,p[2]+b*.049],.067,.24*(1-.48*u),tint(0x79934c,.53+r()),f.leaf,[.6,.42,b*.57-.3])
  }
 }
 shadow(0,0,0,1.68,1.17)
}
