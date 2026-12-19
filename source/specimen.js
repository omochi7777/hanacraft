import * as T from './vendor/three.js'
import {random,PI} from './studio.js'
import {model} from './works.js'
import {timber} from './joinery.js'

// Paper, ink and washes share a repeatable hand, even after a page turn.
export function paints(c,seed=56){
 const r=random(seed)
 function at(x,y,a,draw){
  c.save();c.translate(x,y);c.rotate(a);draw();c.restore()
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fill()
 }
 function pen(x,y,u,v,color='#583c27',w=1,b=0){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2+b,(y+v)/2-b,u,v)
  c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function wash(x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function leaf(x,y,l,a,color='#687034',wide=.22){
  at(x,y,a,()=>{
   const w=l*wide
   c.fillStyle=wash(-w,0,w*2,-l*.24,'#373a22',color,'#aba45c')
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*1.55,-l*.34,-w,-l*.61,0,-l)
   c.bezierCurveTo(w,-l*.7,w*1.66,-l*.29,0,0);c.fill()
   pen(0,1,.5,-l*.93,'#e6d78a99',.9,.7)
   for(let i=1;i<8;i++)for(let b of [-1,1]){
    const d=i/10
    pen(0,-l*d,w*b*Math.sin(PI*(d+.087))*.78,-l*(d+.128),'#ead49468',.45)
   }
   for(let i=0;i<17;i++)oval(w*(r()-.5),-l*(.2+.6*r()),.6,r()*2,'#33200930')
  })
 }
 function bloom(x,y,R,k,color){
  at(x,y,r()*PI,()=>{
   const n=[18,5,8][k]
   for(let i=0;i<n;i++)at(0,0,i*2*PI/n+.092*r(),()=>{
    const l=R*(.86+.18*r()),w=[.168,.58,.386][k]*l
    c.fillStyle=wash(0,0,0,-l,'#8c492d',color,color,'#ffefcf')
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(-w*.55,-.22*l,-w*1.41,-.96*l,-.37*w,-l)
    c.lineTo(0,-l*.945);c.lineTo(w*.46,-l)
    c.bezierCurveTo(w*1.17,-.94*l,w*.72,-l*.25,0,0)
    c.fill();c.strokeStyle='#59342180';c.lineWidth=.56;c.stroke()
    for(let j=-4;j<=4;j++)pen(0,-l*.12,w*j*.164,-l*(.65+r()*.29),j%2?'#71321e42':'#fff5cb77',.53,r()*w*.12)
   })
   oval(0,0,R*.233,R*.233,'#874725')
   for(let i=0;i<82;i++){
    let a=r()*PI*2,d=R*.218*Math.sqrt(r())
    oval(Math.cos(a)*d,Math.sin(a)*d,R*.033,R*.034,i%4?'#e4a02f':'#ffe59f')
   }
  })
 }
 function stem(x,y,h,lean,k,color){
  pen(x,y,x+lean,y-h,'#514c27',1.8,-6)
  pen(x+1,y,x+lean+1,y-h,'#a79d4c',.68,-6)
  for(let i=1;i<=5;i++){
   let u=.128*i,j=i%2?1:-1
   leaf(x+lean*u-11*u*(1-u),y-h*u,h*(.29-.016*i),j*(.77+r()*.46),'#687030',k===2?.075:.205)
  }
  bloom(x+lean,y-h,h*(k===1?.159:.284),k,color)
 }
 function tree(sp){
  const greens=['#788135','#83933a','#656b24','#375b35','#9b491b','#517536']
  for(let i=0;i<10;i++)pen(-78+i*3,43,-68+i*3,-24,sp===1?'#f2e7d8':timber[sp],4,r()*6)
  for(let i=0;i<20;i++)pen(-73+r()*19,r()*59-20,-65+r()*20,r()*54-15,'#3123136b',.95)
  pen(-32,83,25,-59,'#6e4520',4,-16)
  for(let i=1;i<=7;i++){
   const j=i%2?1:-1,u=i/8,x=-32+57*u-31*u*(1-u),y=83-142*u+31*u*(1-u)
   pen(x,y,x+24*j,y-17,'#765132',1.7)
   if(sp===4)for(let t=-2;t<=2;t++)leaf(x+24*j,y-17,37-Math.abs(t)*6,j*.63+t*.55,greens[sp],.17)
   else leaf(x+24*j,y-17,33+i*1.6,j*.74,greens[sp],[.24,.31,.21,.18,.2,.32][sp])
  }
  for(let i=0;i<3;i++)bloom(16+i*14,-63+(i%2)*14,17,1,sp===0?'#efa2aa':'#fff4d8')
  for(let j=0;j<2;j++)at(54+j*21,46-j*8,.27*j,()=>{
   pen(-5,-22,0,0,'#584820',2)
   oval(0,0,sp===1?6:12,15,['#963623','#b49b61','#986634','#94653c','#c58746','#b23e22'][sp])
   if(sp===2)oval(0,-9,13,7,'#67441f')
   oval(-5,-4,2,4,'#fff5cc7a')
  })
 }
 return {at,leaf,pen,wash,rect,oval,bloom,stem,tree,r}
}

// Project each timber component from the same meshes used in the workshop.
// A convex outline and translucent brush washes keep the drawing legible at stamp size.
function sketch(c,w,p){
 const {pen,r}=p,g=model(w,w.made),pieces=[],m=new T.Matrix4(),v=new T.Vector3()
 const eye=new T.Matrix4().makeRotationFromEuler(new T.Euler(.36,-.58,0))
 g.updateMatrixWorld()
 const bounds=new T.Box2()
 const turn=(a,b,d)=>(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)
 function edge(points){
  const line=[]
  for(let a of points){
   while(line.length>1&&turn(line.at(-2),line.at(-1),a)<=0)line.pop()
   line.push(a)
  }
  line.pop();return line
 }
 const col=new T.Color()
 g.traverse(o=>{
  if(!o.isInstancedMesh)return
  const pos=o.geometry.attributes.position
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld).premultiply(eye)
   const dots=[]
   for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j).applyMatrix4(m)
    const a=new T.Vector2(v.x,-v.y)
    dots.push(a);bounds.expandByPoint(a)
   }
   dots.sort((a,b)=>a.x-b.x||a.y-b.y)
   o.getColorAt(i,col)
   pieces.push({z:m.elements[14],points:edge(dots).concat(edge(dots.reverse())),color:'#'+col.getHexString()})
  }
  o.dispose();o.geometry.dispose();o.material.dispose()
 })
 const mid=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2()),scale=170/Math.max(size.x,size.y)
 for(let q of pieces.sort((a,b)=>a.z-b.z)){
  c.beginPath()
  for(let a of q.points)c.lineTo((a.x-mid.x)*scale+r()*.62,(a.y-mid.y)*scale+r()*.62)
  c.closePath();c.fillStyle=q.color;c.fill();c.strokeStyle='#45240fbc';c.lineWidth=w.kind===10?.45:1.22;c.stroke()
  c.save();c.clip()
  for(let i=-84;i<96;i+=4)pen(-93,i,94,i-19,i%8?'#ffdc8c52':'#422b2159',r()*1.6,2)
  c.restore()
 }
}
export function specimen(c,item){
 const {k,color,sp,w}=item,p=paints(c,101+k),{at,bloom,pen,leaf,stem,oval,rect,wash,r}=p
 if(item.type===0){
  stem(-13,85,129,17,k,color)
  if(k===1)for(let i=0;i<6;i++){
   const x=(i%2?1:-1)*(22+r()*35),y=-58+r()*36
   pen(-9,19,x,y,'#576339',1,-4);bloom(x,y,13,1,color)
  }
 }else if(item.type===1)p.tree(sp)
 else if(item.type===3)sketch(c,w,p)
 else if(k===4){
  rect(-29,-38,58,98,wash(-29,0,58,0,'#553c29',color,'#ffefd5',color,'#573722'))
  rect(-18,-62,36,26,'#a67a48');rect(-23,-48,46,12,'#54442d')
  rect(-24,-8,48,45,'#f4ddb0');oval(0,14,14,14,color);oval(52,56,22,9,color,-.46)
 }else{
  const parts=w.parts
  if(k===0){
   for(let i=0;i<82;i++)at(0,0,i*.077,()=>leaf(0,57,22+r()*24,r()+.41))
  }else if(k===3){
   rect(-77,-87,154,174,'#89562f');rect(-70,-80,140,160,'#f6e7c6')
  }
  for(let [i,b] of parts.entries()){
   if(k===0){
    const x=Math.cos(b.u)*61*b.d,y=Math.sin(b.u)*61*b.d
    if(b.botany===1)leaf(x,y,31,b.u)
    else if(b.botany===2)oval(x,y,9,8,b.color)
    else bloom(x,y,16,b.k,b.color)
   }else at(0,k===2?-64:61,(k===2?PI:0)+(i-(parts.length-1)/2)*.164,()=>{
    if(b.botany===1)leaf(0,0,100,0,b.color)
    else if(b.botany===2){pen(0,0,0,-87);oval(0,-87,10,10,b.color)}
    else stem(0,0,89+r()*37,r()*27-14,b.k,b.color)
   })
  }
  if(k===1){oval(0,48,32,36,'#85aa99');rect(-19,12,38,22,'#718e7d')}
  for(let j of [-1,1])oval(11*j,k===0?74:k===1?21:k===2?-40:45,16,7,w.paint||'#b4503c',-j*.35)
 }
}
