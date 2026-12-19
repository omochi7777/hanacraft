import * as T from './vendor/three.js'
import {random,PI,V} from './studio.js'

export const timber=['#b07750','#e8cfa3','#97633f','#664332','#bc7144','#ca9058']
export const newSeed=()=>Math.floor(Math.random()*4294967296)
const forms=[
 ['丸座面','角座面','切り株と年輪'],['横桟','縦格子','アーチの背'],['板張り','カフェ','交差脚','コンソール'],
 ['開き棚','はしご棚','背板付き','段違い'],['古材','横桟','縦格子'],['収穫かご','深かご','ピクニック'],['蓋付き','曲げわっぱ','浅いトレイ']
]
// All dimensions are in scene units. top is the usable surface, height includes the back or handle.
export function sizeOf(w){
 const k=w.kind,r=random(Math.imul(w.seed??w.id??1,2654435761))
 const form=Math.floor(r()*forms[k-5].length),pick=()=>r()<.5
 const round=pick(),arms=pick(),brace=pick(),legs=pick()?3:4,levels=2+Math.floor(r()*3)
 const thick=.042+r()*.036,count=3+Math.floor(r()*4)
 const range=(a,b)=>a+(b-a)*r()
 let width,depth,top,height,extra=''
 if(k===5){
  width=range(.39,.55);depth=form===1?range(.36,.48):width;top=range(.39,.59)
  if(form!==2)extra=legs+'本脚・'+(round?'八の字':'角脚')+(brace?'・貫付き':'')
 }else if(k===6||k===9){
  width=k===6?range(.48,.63):range(1.12,1.74);depth=range(.43,.55);top=range(.4,.53)
  if(k===6||form)height=top+range(.39,.64)
  extra=(arms&&height?'肘付き・':'')+(k===9&&!round?'板脚':round?'丸脚':'角脚')
 }else if(k===7){
  width=form===1?range(.78,1.24):range(1.08,1.65)
  depth=form===3?range(.38,.5):form===1?width*range(.74,1):range(.62,.86)
  top=range(.65,.84);extra=brace?'下棚付き':form===1?'丸脚':'引き出し付き'
 }else if(k===8){
  width=range(.77,1.35);depth=range(.35,.51);top=range(.29,.42)*(levels-1)+.19;extra=levels+'段'
 }else if(k===10){
  width=range(.46,.61)*(form===1?.8:1);depth=width*(form===1?1:range(.59,.84))
  top=range(.21,.32)*(form===0?.72:form===1?1.42:1)
  height=top+(round?width*.56:.105);extra=round?'アーチの持ち手':'両手付き'
 }else{
  width=range(.31,.49);depth=form===1?width:width*range(.56,.8);top=range(.15,.26)*(form===2?.48:1)
  if(form!==2){extra=round?'真鍮つまみ':'木のつまみ';height=top+.05}
 }
 const label=[forms[k-5][form],extra].filter(Boolean).join('・')
 return {width,depth,top,height:height??top,form,round,arms,brace,legs,levels,thick,count,label}
}
export const measure=w=>{
 const {width,depth,height}=sizeOf(w)
 return [width,depth,height].map(n=>Math.round(n*100)).join(' × ')+' cm'
}
export function footprint(w,angle){
 const {width,depth,form}=sizeOf(w),c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
 if(w.kind===5&&form!==1||w.kind===11&&form===1)return [width/2,depth/2]
 return [(width*c+depth*s)/2,(width*s+depth*c)/2]
}
export function fitsFloor(w,pos,works){
 const {x,z,v,angle}=pos,[a,b]=footprint(w,angle)
 if(v===3?(Math.abs(x)+a>3.7||z-b<2.45||z+b>6.63||x-a<.35&&Math.abs(z-4.23)<.93+b):
 (Math.abs(x)+a>5.25||z-b<2.85||z+b>9.5||Math.abs(x-1.77)<1.7+a&&Math.abs(z-4.65)<1.4+b))return false
 return !works.some(other=>{
  if(other===w||other.pos?.v!==v)return false
  // Project the two footprints onto both pairs of local axes.
  return [angle,other.pos.angle].every(axis=>{
   const [u,v]=footprint(w,angle-axis),[c,d]=footprint(other,other.pos.angle-axis)
   const dx=x-other.pos.x,dz=z-other.pos.z,C=Math.cos(axis),S=Math.sin(axis)
   return Math.abs(dx*C-dz*S)<u+c+.05&&Math.abs(dx*S+dz*C)<v+d+.05
  })
 })
}
export function buildWood(s,w,color){
 const {width:W,depth:D,top:h,height:H,form:t,round,arms,brace,legs,levels,thick,count}=sizeOf(w)
 const {line,oval,plank,add,wood,bark}=s,k=w.kind,X=W/2,Z=D/2,brass=0xca9949
 const shade=n=>new T.Color(color).multiplyScalar(n)
 const board=(x,y,z,a,b,c,col=color,rot)=>plank([x,y,z],[a,b,c],col,rot)
 const post=(x,y,z,l,d)=>board(x,y,z,l,d,d,color,[0,0,PI/2])
 const cylinder=new T.CylinderGeometry(1,1,1,36)
 const disc=(y,a,b,l,col=color,mat=wood)=>add(cylinder,mat,[0,y,0],[a,l,b],col)
 const arc=(fn,d,c=color,start=0,end=PI*2,n=28)=>{
  let p=fn(start)
  for(let i=1;i<=n;i++){const next=fn(start+(end-start)*i/n);line(p,next,d,c,wood);p=next}
 }
 const sides=[-1,1]
 if(k===11){
  if(t===1){
   disc(h*.46,X-.003,Z-.003,h*.92,color,bark);disc(h-.018,X-.001,Z-.001,.036,shade(1.2))
   for(const y of [.032,h-.044])disc(y,X,Z,.014,shade(.55))
  }else{
   board(0,.012,0,W,.024,D)
   const l=t===2?h:h-.032
   for(const j of sides){
    s.box([0,l/2,j*(Z-.012)],[W,l,.024],color,bark)
    board(j*(X-.012),l/2,0,.024,l,D-.048)
   }
   if(!t)board(0,h-.014,0,W,.028,D,shade(1.18))
  }
  if(t!==2)oval([0,h+.021,0],[.034,.029,.034],round?brass:shade(.55))
  return
 }
 if(k===10){
  disc(.012,X*.74,Z*.74,.024)
  const point=(a,v,b=0)=>[(X-.017)*(.73+.27*v+b)*Math.cos(a),.017+(h-.034)*v,(Z-.017)*(.73+.27*v+b)*Math.sin(a)]
  const rows=Math.ceil(h/.027)
  for(let i=0;i<=rows;i++)arc(a=>point(a,i/rows,.024*(1-i/rows)*Math.sin(12*a+i*PI)),i===rows?.016:.012,shade(i%2?.84:1.09),0,PI*2,48)
  for(let i=0;i<24;i++){let a=i*PI/12;line(point(a,0),point(a,1),.011,shade(.69),wood)}
  if(round)arc(a=>[(X-.018)*Math.cos(a),h-.017+W*.56*Math.sin(a),0],.017,color,0,PI)
  else for(let j of sides)arc(a=>[j*(X-.032),h-.015+.105*Math.sin(a),Z*.46*Math.cos(a)],.015,color,0,PI)
  return
 }
 if(k===8){
  for(let i=0;i<levels;i++){
   const u=i/(levels-1),d=t===1?D*(1-.42*u):D,y=.14+(h-.14)*u
   if(t===3&&i<levels-1){
    for(let j of sides)board(j*W/4,y-.02+(i%2?j:-j)*.07,0,W/2,.04,d)
   }else board(0,y-.02,0,W,.04,d)
  }
  for(let j of sides)for(let b of sides)line([j*(X-.03),t===1?.005:.001,b*(Z-.03)],[j*(X-.03),h-.03,b*(Z-.03)*(t===1?.58:1)],.028,shade(.78),wood)
  if(t===2)for(let i=0;i<7;i++)board((i-3)*W/7,h/2,-Z+.013,h,W/7-.004,.025,shade(.69),[0,0,PI/2])
  if(t===3)board(0,h/2-.02,0,.035,h-.04,D)
  return
 }
 if(k===5&&t===2){
  disc((h-.004)/2,X,Z,h-.004,color,bark);disc(h-.014,X*.91,Z*.91,.022,0xdcb176)
  for(let i=1;i<12;i++)arc(a=>[X*i*.074*Math.cos(a)+.007,h-.0018,Z*i*.074*Math.sin(a)],.0018,0x926242)
  return
 }
 const circular=k===5&&!t||k===7&&t===1
 const boards=k===5?1:k===7?count:4
 if(circular)disc(h-thick/2,X,Z,thick)
 else for(let i=0;i<boards;i++)board(0,h-thick/2,(i+.5-boards/2)*D/boards,W,thick,D/boards-.001,shade(1-.054*(i%3)))
 const y=h-thick,x=X-.055,z=Z-.055
 if(k===7&&t===2){
  // Stand the crossing planks on their lower corners, not their centre lines.
  const dz=2*(Z-.078),angle=Math.atan2(dz,y)
  const rise=y-.065*Math.sin(angle)
  for(const j of sides)for(const b of sides)board(j*x,y/2,b*.028,Math.hypot(rise,dz),.065,.055,color,[0,PI/2,PI/2-b*Math.atan2(dz,rise)])
  line([-x,y/2,0],[x,y/2,0],.037,color,wood)
 }else if(k===9&&!round){
  for(let j of sides)board(j*x*.85,y/2,0,.067,y,D*.89)
 }else{
  const n=k===5?legs:4,feet=[],taper=round||k===7&&t===1
  const leg=new T.CylinderGeometry(.034,.021,1,12)
  for(let i=0;i<n;i++){
   const a=2*PI*i/n+PI/4,m=circular||n===3?1:Math.SQRT2
   const foot=V(x*m*Math.cos(a),0,z*m*Math.sin(a)),head=foot.clone().multiplyScalar(taper?.79:1)
   head.y=y
   if(taper){
    const run=Math.hypot(head.x-foot.x,head.z-foot.z)
    foot.y=.021*run/Math.hypot(run,y)
   }
   const dir=head.clone().sub(foot)
   if(taper)add(leg,wood,foot.clone().lerp(head,.5).toArray(),[1,dir.length(),1],color,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
   else post(head.x,y/2,head.z,y,.055)
   feet.push(foot.lerp(head,.31).toArray())
  }
  if(brace&&k!==7)feet.forEach((p,i)=>line(p,feet[(i+1)%n],.015,shade(.85),wood))
 }
 if(k===7){
  if(brace){
   const l=circular?.68:.91
   board(0,.17,0,W*l,.037,D*l)
   for(let j of sides)line([-x*l,.142,j*z*l],[x*l,.142,j*z*l],.016,color,wood)
  }
  else if(!circular){
   board(0,y-.074,0,W*.72,.14,D*.91,shade(.78))
   board(0,y-.075,Z-.024,W*.7,.12,.026)
   oval([0,y-.076,Z-.015],[.032,.03,.015],brass)
  }
 }
 if(H===h)return
 for(let j of sides){
  const cap=(k===6&&!t||k===9&&t===1)?0:t===2&&k===6?.091:.03
  post(j*x,(H+y-cap)/2,-z,H-y-cap,.046)
  if(arms){
   post(j*x,h+.105,z*.74,.21,.037)
   board(j*x,h+.213,0,D*.86,.038,.06,color,[0,PI/2,0])
  }
 }
 if((k===6&&!t)||(k===9&&t===1)){
  for(let i=0;i<levels;i++)board(0,H-.042-i*(H-h-.14)/(levels-1),-z,x*2,.058,.033)
 }else{
  const n=Math.floor(W/.083),rise=k===6&&t===2?.072:0
  for(let i=1;i<n;i++){
   let u=i/n*2-1
   line([x*u,h,-z],[x*u,H-.03-rise*u*u,-z],.013,color,wood)
  }
  arc(u=>[x*u,H-.026-rise*u*u,-z],.026,color,-1,1,18)
 }
}
