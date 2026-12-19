import * as T from './vendor/three.js'
import {botanics} from './botanical.js'
import {PI,paint,random} from './studio.js'
const tau=PI*2
function petalMap(n){
 return paint('petals'+n,192,192,(c,r)=>{
  c.translate(96,96)
  for(let i=0;i<n;i++){
   c.rotate(tau/n);c.save();c.scale(14/n,.85+r()*.15)
   let g=c.createLinearGradient(0,-88,0,-12)
   g.addColorStop(0,'white');g.addColorStop(.62,'#fff7ef');g.addColorStop(1,'#b98e78')
   c.fillStyle=g;c.beginPath();c.moveTo(0,0)
   c.bezierCurveTo(-7,-16,-38,-91,-3,-89);c.lineTo(0,-84);c.bezierCurveTo(35,-96,18,-31,0,0);c.fill()
   for(let j=-2;j<=2;j++){
    c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(j*8,-38,j*6,-77)
    c.strokeStyle='#bb907642';c.stroke()
   }
   c.restore()
  }
  c.fillStyle='#c08c35';c.beginPath();c.arc(0,0,23,0,tau);c.fill()
  for(let i=0;i<240;i++){
   let a=r()*tau,d=Math.sqrt(r())*22
   c.fillStyle='hsl(41 95% '+(36+r()*32-d*Math.sin(a)*.6)+'%)'
   c.beginPath();c.arc(d*Math.cos(a),d*Math.sin(a),2.2,0,tau);c.fill()
  }
 })
}
const cutout=map=>new T.MeshStandardMaterial({map,alphaTest:.38,side:T.DoubleSide,roughness:.91})
export function flora(s,season,wind){
 const {r,line,oval,card,bark}=s
 const head=botanics(s)
 const petals=[18,6,9].map(n=>cutout(petalMap(n)))
 const palette=[['#fffcef','#9ecaff','#ffa2bc'],['#fff9db','#a798f7','#ffc448'],['#fff0d2','#e57851','#ffac40'],['#eee','#daccee','#f1dddb']][season]
 const grass=cutout(paint('grass',256,256,(c,q)=>{
  for(let i=0;i<59;i++){
   let x=q()*256,y=10+q()*158,dx=(q()-.5)*92
   c.fillStyle='hsl(48 22% '+(45+q()*54)+'%)'
   c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x,170,x+dx,y)
   c.quadraticCurveTo(x+7,170,x+5,256);c.fill()
  }
 }))
 grass.userData.noShadow=true
 grass.onBeforeCompile=shader=>{
  shader.uniforms.breeze=wind
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ntransformed.x+=uv.y*uv.y*.047*sin(breeze*1.6+instanceMatrix[3].x*2.+instanceMatrix[3].z);')
 }
 const leaf=cutout(paint('leaf',96,128,c=>{
  c.fillStyle='#fff';c.beginPath();c.moveTo(48,128);c.bezierCurveTo(-23,52,30,29,48,0);c.bezierCurveTo(104,69,92,76,48,128);c.fill()
  c.strokeStyle='#998';c.beginPath();c.moveTo(48,128);c.lineTo(48,12);c.stroke()
 }))
 function flower(x,y,z,h,k,w,full=false,tint){
  let a=r()*tau,dx=h*.24*Math.sin(a),col=tint||palette[k]
  line([x,y,z],[x+dx,y+h,z],w*.022,0x66713b)
  if(full)for(let j=1;j<=3;j++)card([x+dx*j/4+(j%2?1:-1)*w*.36,y+j*h*.22,z],w*.56,w*1.22,0x778745,leaf,[0,a+j,j%2?-1:1])
  const rot=[-r()*.98,(r()-.5)*1.5,a]
  if(full&&(w>.22||x>-12||Math.abs(x+22)<2.6&&z>7))
   head([x+dx,y+h,z],w,k,col,rot,w>.22)
  else card([x+dx,y+h,z],w,w,col,petals[k],rot)
  return [x+dx,y+h,z]
 }
 const spray=cutout(paint('spray',128,128,(c,q)=>{
  for(let i=0;i<128;i++){
   let a=q()*tau,d=Math.sqrt(q())*58
   c.fillStyle='hsl(53 16% '+(48+q()*51)+'%)'
   c.beginPath();c.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d,3+q()*5,2+q()*2,a,0,tau);c.fill()
  }
 }))
 function tree(x,y,z,h,potted=false,species=0,branches){
  // Growth and seasonal foliage share the same branch skeleton.
  const r=random(Math.round(x*7192+z*151)),detail=random(727)
 
  const color=potted?0x758539:species===4&&season===2?0xc54222:[0x89a451,0x537739,0xc66829,0xbdcad0][season]
  function branch(a,len,angle,n){
   let b=[a[0]+len*Math.sin(angle),a[1]+len*(.48+r()*.52)*Math.cos(angle),a[2]+len*(r()-.5)]
   branches?.push({a:new T.Vector3(...a),b:new T.Vector3(...b),radius:Math.max(.14,h*(n<2&&season!==3?.125:.045))})
   line(a,b,len*(potted?.009:.013)*(n+1),species===1?0xe0d7ca:0x68462e,bark)
   if(n<2&&(season!==3||potted))for(let j=0;j<(potted?9:11);j++){
    let size=h*(potted?.025+detail()*.041:.073+detail()*.104)
    let c=new T.Color(!potted&&(species===0||species===5)&&season===0&&detail()<.79?0xffcbd6:color).multiplyScalar(.69+detail()*.73)
    card(b.map(v=>v+(detail()-.5)*h*.13),size*.94,size*1.15,c,potted?leaf:spray,[detail()*2,detail()*3,detail()*6])
   }
   if(n)for(let i=-1;i<=1;i++)branch(b,len*(.51+r()*.29),angle*.68+i*(.47+r()*.67),n-1)
  }
  branch([x,y,z],h*.46,.045,4)
 }
 function pot(x,y,z,d,h){
  s.shadow(x,y,z,d*3.4,d*3.4)
  let mat=r()<.5?0xb36344:0x885039
  s.add(new T.CylinderGeometry(1,.72,1,18),s.plaster,[x,y+d*.55,z],[d,d*1.1,d],mat)
  line([x,y+d,z],[x,y+1.16*d,z],d*1.05,mat)
  oval([x,y+d*1.16,z],[d*.94,d*.09,d*.94],0x38291d)
  if(h>0)tree(x,y+d,z,h,true)
 }
 return {head,grass,leaf,petals,flower,tree,pot}
}
