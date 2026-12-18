import * as T from './vendor/three.js'
import {PI} from './studio.js'
export function table(s,x,y,z,w,d,h,color,chair=false){
 const {plank,oval}=s
 s.shadow(x,y,z,w*1.9,d*1.9)
 for(let i=0;i<5;i++)plank([x,y+h,z+d*(i-2)/5],[w,.052,d/5-.004],color)
 for(let i of [-1,1]){
  plank([x,y+h-.09,z+i*d*.39],[w*.9,.15,.045],color)
  for(let j of [-1,1]){
   let a=x+i*w*.4,b=z+j*d*.39
   plank([a,y+h/2,b],[h,.067,.07],color,[0,0,PI/2])
   oval([a,y+h+.028,b],[.013,.005,.013],0xb9884a)
  }
  if(chair){
   plank([x+i*w*.4,y+h+.26,z-d*.42],[.59,.047,.048],color,[-.11,0,PI/2])
   plank([x,y+h+.36+i*.077,z-d*.44-.035],[w,.125,.035],color,[-.11,0,0])
  }
 }
}
export function house(s,f,season,lights,glass){
 const {box,oval,line,plank,card,wood,plaster,r}=s
 const oak=0x573e2e,blue=0x6895a6,iron=0x3e3932
 s.shadow(0,0,-.07,9,3.5)
 box([0,2,-2.55],[5.45,4,5],0xfff3df,plaster)
 box([0,.17,-.03],[5.5,.34,.14],0xb7a792,plaster)
 for(let side of [-1,1]){
  let a=side*1.265
  box([side*2.7,4.22,-2.55],[.06,3.6,3.6],0xe6d4bd,plaster,[PI/4,0,0])
  let tilt=side*.92
  const snowy=season===3
  plank([0,5.49,-2.55+a],[6.27,.23,4.67],snowy?0xe4edfa:0x362f29,[tilt,0,0])
  for(let i=0;i<13;i++)for(let j=0;j<36;j++){
   let u=i*.347
   plank([(j-17.5)*.174+(i%2)*.046,3.83+u*.796+r()*.038,-2.55+side*(2.775-u*.606)],
    [.181,.16,.53+r()*.06],new T.Color(snowy?0xf3f5ff:0x483e38).multiplyScalar(.64+r()*.5),[tilt-.042*side,0,0])
  }
 }
 line([-3.14,7.36,-2.55],[3.14,7.36,-2.55],.136,oak,wood)
 box([-2.1,6.96,-2],[.46,1.85,.52],0xb6a08d,plaster)
 box([-2.1,7.91,-2],[.58,.14,.62],iron)
 function windowAt(x,y,z,w,h,trim=oak){
  box([x,y,z],[w,h,.072],0xffecbd,glass)
  for(let i of [-1,0,1]){
   plank([x+i*w/2,y,z+.065],[h+.11,i?.07:.034,.1],trim,[0,0,PI/2])
   plank([x,y+i*h/2,z+.074],[w+.08,i?.07:.037,.1],trim)
  }
  for(let j of [-1,1])plank([x,y+j*h*.25,z+.074],[w,.021,.048],trim)
  plank([x,y-h/2-.06,z+.1],[w+.22,.09,.31],trim)
 }
 box([.18,4.94,-.71],[1.36,1.52,1.68],oak,wood)
 plank([.18,5.74,-.42],[1.61,.115,1.49],iron,[-.21,0,0])
 windowAt(.18,4.96,.15,1.14,1.25)
 windowAt(1.62,1.55,.02,1.39,1.18)
 for(let i=0;i<7;i++)plank([-1.42+i*.149,1.22,.02],[2.41,.147,.13],new T.Color(blue).multiplyScalar(.74+r()*.37),[0,0,PI/2])
 for(let i of [-1,1])plank([-.97+i*.588,1.25,.05],[2.53,.114,.19],blue,[0,0,PI/2])
 plank([-.97,2.54,.05],[1.3,.1,.19],blue)
 windowAt(-.97,1.68,.12,.81,1.25,blue)
 oval([-1.33,1,.2],[.058,.058,.065],0xbc894c)
 box([-.97,.066,.38],[1.6,.132,.77],0xb7a393,plaster)
 box([-.97,2.85,.18],[.18,.29,.18],0xffedb1,glass)
 for(let i of [-1,1])box([-.97,2.85+i*.16,.18],[.27,.045,.27],iron)
 lights.push(s.lamp([-.97,2.85,.44],0xffba62,4,2.9,1.22))
 // greenhouse
 const pane=new T.MeshStandardMaterial({color:0xaad3d8,transparent:true,opacity:.32,roughness:.23,depthWrite:false})
 box([-3.69,1.1,-1.18],[1.95,2.2,2.08],0xffffff,pane)
 for(let j=0;j<4;j++){
  let x=-4.68+.65*j,h=2.13+.32*j
  box([x,h/2,-.08],[.049,h,.05],iron)
  box([x,h,-1.13],[.052,.062,2.18],iron)
  if(j<3)f.pot(x+.25,.1,-.57,.19,1.2)
 }
 for(let h of [.25,1.26,2.13])box([-3.68,h,-.08],[2,.043,.056],iron)
 box([-3.68,2.64,-1.13],[2.24,.047,2.17],0xd6eeee,pane,[0,0,.46])
 plank([-3.68,2.64,-.06],[2.24,.06,.068],iron,[0,0,.46])
 // climbing vine
 for(let j=0;j<9;j++){
  let a=[2.52,0,.19]
  for(let i=1;i<=44;i++){
   let y=i*.094,x=2.52+.22*Math.sin(i*.33+j)-Math.max(0,y-2.9)*j*.32
   let b=[x,y,.19+.07*Math.sin(j+i*.5)]
   line(a,b,.012,oak)
   card([x+r()*.14,y,.32],.105,.176,r()<.6?0x526333:0x7a883f,f.leaf,[r(),r(),r()*6])
   a=b
  }
 }
 for(let i=0;i<3;i++)f.pot(-2.65+i*.38,0,.48+r()*.43,.14+r()*.13,.48+r()*.56)
 table(s,1.1,0,1.31,1.48,.96,.79,oak)
 for(let i of [-1,1])table(s,1.1+i*.95,0,1.32,.48,.48,.44,oak,true)
 box([1.1,.833,1.31],[1.09,.025,1.01],0xfff9e6,plaster)
 for(let i=0;i<29;i++)box([.574+i*.0375,.66,1.815+.018*Math.sin(i*.93)],[.039,.35+.02*Math.cos(i*.61),.021],0xfff9e6,plaster)
 f.pot(1.05,.85,1.31,.125,.34)
}
