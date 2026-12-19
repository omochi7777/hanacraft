import * as T from './vendor/three.js'
import {PI,paint} from './studio.js'
import {table} from './house.js'
// Direction from the atelier towards its window (negative Z). A shallower
// slope sends the winter light farther across the floor than the summer sun.
export function windowLight(season,time){
 const azimuth=[.37,-.055,-.44,.17][time]+[0,.12,-.085,-.16][season]
 const slope=[.67,1.04,.46,.72][time]*[1,1.29,.86,.66][season]
 const tint=[
  [0xffdfa5,0xfff4dc,0xffa166,0x98baff],
  [0xffe7bc,0xfffbee,0xffb879,0xa7caff],
  [0xffcd8b,0xffe7b6,0xff9254,0xabbaff],
  [0xffe4ca,0xe7f2ff,0xffb587,0x92bdff]
 ][season][time]
 return {azimuth,slope,tint,power:[3.9,3.45,4.2,.54][time]}
}
export function room(s,f,season,lights,glass){
 const {plank,box,oval,r,line,wood,bark}=s,oak=0x694734,beam=0x47342a,black=0x28272a
 box([0,-.155,2.6],[11,.12,11],0x352820)
 for(let side of [-1,1]){
  box([side*3.92,3,-.54],[3.35,6.4,.12],beam)
  box([side*5.02,3,3.7],[.12,6.4,8.4],beam)
 }
 for(let i=-15;i<=15;i++){
  plank([i*.362,-.067,2.6],[11,.128,.358],new T.Color(0x946546).multiplyScalar(.61+r()*.71),[0,PI/2,0])
  if(i<0||i>12)continue
  for(let a of [-1,1]){
   plank([a*3.95,i*.51+.23,-.36],[3.4,.503,.19],oak)
   plank([a*4.86,i*.51+.23,3.62],[8,.503,.19],oak,[0,PI/2,0])
  }
 }
 for(let a of [-1,1]){
  plank([a*2.37,3,0],[6,.31,.38],beam,[0,0,PI/2])
  plank([a*2.68,4.88,.28],[3.88,.22,.29],beam,[0,0,-a*.92])
 }
 for(let i=-2;i<=2;i++)plank([i*1.13,3,-.21],[6,.093,.15],oak,[0,0,PI/2])
 for(let j=0;j<=5;j++)plank([0,.38+j*1.21,-.13],[4.65,.11,.2],oak)
 plank([0,.35,-.04],[4.7,.15,.58],oak)
 box([0,6.21,2.8],[11,.55,8],beam,wood)
 plank([0,5.61,.04],[9.8,.76,.49],beam)
 for(let i=0;i<8;i++)plank([0,6.41,.68+i*1.03],[10,.65,1.04],oak)
 // The distant forest is a backdrop. Keep the window frame, plants and
 // furniture in the shadow map without letting the whole forest eclipse it.
 s.flush()
 const pine=new T.ConeGeometry(1,1,8)
 for(let i=0;i<52;i++){
  let x=r()*24-12,z=-4-r()*11,h=5+r()*9
  line([x,-2,z],[x+.25,h,z],.068+r()*.14,0x514641,bark)
  for(let j=0;j<9;j++)s.add(pine,null,[x,h-j*h*.093,z],[.48+j*.105,2.9,.56+j*.11],0x426059)
 }
 f.tree(-1.7,-1,-2.6,4)
 s.flush(false)
 f.pot(1.57,0,.75,.48,3.06)
 f.pot(.43,0,1.18,.25,1.68)
 f.pot(-.16,0,.67,.21,.98)
 f.pot(-1.95,0,.9,.33,1.95)
 for(let j=0;j<16;j++)line([1.57,j*.032+.035,.75],[1.57,j*.032+.063,.75],.439+j*.005,0xbe905e,wood)
 table(s,-.98,0,1.05,.71,.61,.64,0x996e4e)
 plank([-.93,.717,1.04],[.47,.062,.34],0xe8d2ac,[0,-.24,0])
 table(s,-1.58,0,4.23,3.3,1.32,.91,0x548399)
 f.pot(-1.21,.94,4.2,.184,0)
 for(let i=0;i<29;i++)f.flower(-1.21+(r()-.5)*.39,1.1,4.2+r()*.24,.24+r()*.53,i%3,.15,true)
 // Worn folios and a pressed-flower bookmark on the left of the worktop.
 for(let i=0;i<3;i++){
  const p=[-1.72,.995+i*.082,4.38],tilt=[0,[.18,-.08,.32][i],0]
  const cover=[0x663b32,0x4a6355,0x995730][i]
  for(let side of [-1,1])plank([p[0],p[1]+side*.034,p[2]],[.51,.015,.39],cover,tilt)
  box(p,[.493,.063,.377],0xedd3a2,s.plaster,tilt)
 }
 for(let i=0;i<3;i++)plank([-.84+i*.023,.957+i*.009,4.66],[.44,.007,.24],0xe9d9b9,[0,.14-i*.15,0])
 line([-.94,.988,4.7],[-.73,.988,4.62],.005,0x7e8a5c)
 f.head([-.73,.993,4.62],.12,1,0xa9b3d9,[-PI/2,0,0],false)
 // iron stove and logs
 s.shadow(3.09,0,1.06,2.86,2.7)
 box([3.09,.83,1.06],[1.22,1.38,.85],black)
 for(let y of [.17,1.56])box([3.09,y,1.06],[1.36,.09,.96],0x39363a)
 line([3.13,1.54,1],[3.13,6,1],.147,black)
 for(let y of [1.67,3.41,5])line([3.13,y,1],[3.13,y+.1,1],.163,0x373637)
 box([3.09,.95,1.51],[.94,.72,.052],0x171718)
 box([3.09,.95,1.55],[.77,.56,.025],0xf88936,glass)
 for(let j=0;j<15;j++)oval([2.81+r()*.56,.86,1.586],[.045,.09+r()*.17,.021],0xffae38,glass,[0,0,r()-.5])
 for(let i=-2;i<=2;i++)box([3.09+i*.145,.94,1.62],[.024,.59,.04],black)
 lights.push(s.lamp([3.09,1,1.79],0xff8228,7,4.5,1.6))
 for(let x of [1.91,2.66])plank([x,.33,2.01],[.086,.69,.75],oak)
 plank([2.28,.13,2.32],[.86,.26,.065],oak)
 for(let i=0;i<14;i++){
  let x=2.02+(i%4)*.16,y=.12+Math.floor(i/4)*.17
  line([x,y,1.72],[x,y,2.28+r()*.09],.088,oak,wood)
 }
 // Brass kettle, arched handle and spout
 oval([2.89,1.79,1.19],[.217,.191,.193],0x9e6d3c)
 line([2.89,1.92,1.19],[2.89,1.964,1.19],.15,black)
 oval([2.89,1.994,1.19],[.046,.045,.046],black)
 line([2.75,1.78,1.19],[2.52,1.953,1.19],.048,0x966138)
 for(let i=0;i<19;i++){
  const arc=n=>[2.89+.202*Math.cos(n*PI/19),1.86+.29*Math.sin(n*PI/19),1.19]
  line(arc(i),arc(i+1),.017,black)
 }
 for(let x of [-1.6,.81]){
  let y=x<0?3.47:4.26
  line([x,y,2.1],[x,6,2.1],.012,black)
  line([x,y-.43,2.1],[x,y,2.1],.142,0xffe5a7,glass)
  for(let j of [-1,1]){
   line([x,y-.22+j*.24,2.1],[x,y-.17+j*.24,2.1],.202,black)
   line([x+j*.15,y-.45,2.22],[x+j*.15,y,2.22],.017,black)
  }
  lights.push(s.lamp([x,y-.22,2.32],0xffbf65,3.6,4,1.41))
 }
}
export function bench(s,f,desk){
 const {r,plank,oval,line,card}=s
 // Sample the bare top edge of the supplied antique boards.
 let map=paint('board',1024,92,c=>c.drawImage(desk,0,0,desk.width,89,0,0,1024,92))
 map.wrapS=T.MirroredRepeatWrapping;map.repeat.x=3
 let board=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.016})
 for(let i=-24;i<=24;i++)s.box([(i%2?.4:-.4),-.065,i*.446],[24,.13,.442],new T.Color(0xffebd5).multiplyScalar(.71+r()*.44),board)
}
export function wreath(s,f,parts,day){
 const {r,line,card,oval}=s
 const pos=(u,d,h)=>[Math.cos(u)*d,h,Math.sin(u)*d]
 for(let j=0;j<10;j++){
  let prev=pos(0,1,.08)
  for(let i=1;i<=90;i++){
   let u=i*2*PI/90,b=pos(u,1+.083*Math.sin(7*u+j),.08+.038*Math.cos(5*u+j))
   line(prev,b,.021,0x73502e,s.bark);prev=b
  }
 }
 for(let i=0;i<390;i++){
  let u=i*.048,a=u+r()*.27,d=.72+r()*.63
  line(pos(u,1,.1),pos(a,d,.18),.006,0x67713c)
  card(pos(a,d,.18),.093+r()*.1,.22+r()*.19,r()>.5?0x6a813d:0x465423,f.leaf,[-1.47,r()*.48,a*-1+r()])
 }
 for(let i=0;i<68;i++){
  const a=r()*PI*2,d=.69+r()*.72,top=pos(a,d,.31)
  line(pos(a-.23,1,.1),top,.006,0x7e7946)
  for(let j=0;j<8;j++){
   let p=pos(a+r()*.087,d+r()*.08,.31+r()*.061)
   oval(p,[.014,.023,.016],i%2?0xfff7db:0xeabbd0)
  }
 }
 if(parts){
  for(let [i,b] of parts.entries()){
   s.part(i)
   const w=[.39,.26,.45][b.k],p=pos(b.u,b.d,.368+.0015*i)
   line(pos(b.u-.25,1,.12),p,.009,0x73783f)
   const color=new T.Color(b.color).lerp(new T.Color(0xb49164),Math.min(.77,Math.max(0,day-b.at)/52))
   const tilt=[-1.57+(r()-.5)*.58,r()*6,(r()-.5)*.38]
   if(b.botany===1){
    for(let j=0;j<7;j++)card(pos(b.u+j*.047-.17,b.d+.07*(j%2),p[1]+.012*j),.16,.35,color,f.leaf,[-1.44,-b.u+(j%2?1:-1),0])
   }else if(b.botany===2){
    for(let j=0;j<6;j++)oval(pos(b.u+.094*Math.cos(j),b.d+.09*Math.sin(j),p[1]),[.061,.063,.068],color)
   }else f.head(p,w,b.k,color,tilt)
   s.part(null)
  }
  return
 }
 for(let i=0;i<132;i++){
  let u=i*2.4,d=.77+r()*.51,w=i<26?.28+r()*.16:.08+r()*.159
  let p=pos(u,d,.21+w*.37+r()*.05)
  line(pos(u-.2,1,.12),p,.009,0x73783f)
  f.head(p,w,i%3,[0xfffcef,0xf6a0b3,0xc2b6ff,0xffe3ce,0xfffbed][i%5],[-1.56+(r()-.5)*.91,r()*6,0],i<26)
 }
}
