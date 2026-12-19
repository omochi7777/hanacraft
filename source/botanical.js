import * as T from './vendor/three.js'
import {random,PI,V,paint} from './studio.js'

// Reuse a single indexed corolla per flower type, including the subtle folds at the tips.
function corolla(k){
 const count=[19,5,8][k],rng=random(53+k)
 const xyz=[],rgb=[],uv=[],indices=[]
 const rows=7,cols=k===0?4:8
 for(let n=0;n<count;n++){
  const a=2*PI*(n+rng()*.16)/count
  const reach=.452+.055*rng(),rise=.025+rng()*.065,twist=rng()*.096-.048
  const base=xyz.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=j/rows,v=i/cols*2-1
   const width=[.068,.214,.163][k]*Math.pow(Math.sin(PI*(.07+.79*u)),.65)
   const cut=k===2?.042*Math.cos(v*PI*3)**2:.01
   const x=v*width+twist*u*u
   const y=.055+(reach-.055)*u-(v*v*.042+cut)*u**5
   const z=rise*u+(.026+.018*k)*Math.sin(u*PI)+v*v*u*.04+twist*v*u+.009*Math.cos(v*8)*u
   xyz.push(y*Math.cos(a)-x*Math.sin(a),y*Math.sin(a)+x*Math.cos(a),z)
   uv.push(i/cols,u)
   const light=.52+.51*Math.sqrt(u)+.04*Math.cos(v*6)
   rgb.push(light,light*(.77+.23*u),light*(.68+.32*u))
   const b=base+j*(cols+1)+i
   if(j&&i)indices.push(b-cols-2,b-1,b,b-cols-2,b,b-cols-1)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function stamens(){
 const pos=[],col=[],r=random(218)
 for(let i=0;i<86;i++){
  const angle=i*2.39996,d=Math.sqrt(i/86),h=.052+.065*Math.sqrt(1-d*d)
  const x=.122*d*Math.cos(angle),y=.122*d*Math.sin(angle)
  const c=new T.Color(i%5?0xffc33d:0xc57621).multiplyScalar(.72+r()*.5)
  for(let j=0;j<5;j++){
   pos.push(x,y,h+.016)
   for(let a of [j,j+1])pos.push(x+.018*Math.cos(a*PI*.4),y+.018*Math.sin(a*PI*.4),h-.009)
   col.push(c.r,c.g,c.b,c.r*.71,c.g*.68,c.b*.6,c.r*.93,c.g*.92,c.b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 return g
}
export function botanics(s){
 const shapes=[]
 let dust,material,pollen
 return (p,w,k,color,angles,detail=true)=>{
  if(!material){
   const veins=paint('veins',128,192,(c,r)=>{
    c.fillStyle='#fffdf6';c.fillRect(0,0,128,192)
    for(let i=0;i<55;i++){
     const x=r()*128
     c.lineWidth=.3+r()*1.3;c.strokeStyle='#9b62412b';c.beginPath()
     c.moveTo(x,r()*83);c.quadraticCurveTo(x,114,64+(x-64)*.25,192);c.stroke()
    }
   })
   material=new T.MeshStandardMaterial({map:veins,vertexColors:true,side:T.DoubleSide,roughness:.79})
  }
  const q=new T.Quaternion().setFromEuler(new T.Euler(...angles,'YXZ'))
  s.add(shapes[k]??=corolla(k),material,p,[w,w,w],color,q)
  const scale=k===1?.7:1
  const center=V(0,0,.049*w).applyQuaternion(q).add(V(...p))
  s.oval(center.toArray(),[w*.125*scale,w*.125*scale,w*.061],0xefab24,null,q)
  if(detail)s.add(dust??=stamens(),pollen??=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),p,[w*scale,w*scale,w],0xffffff,q)
 }
}

// Sewn ribbon loops with a satin highlight along the fold.
export function bow(s,color,knot=[0,.358,1.255],vase=false,scale=1){
 const ribbon=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.55})
 for(const side of [-1,1]){
  for(const loop of [true,false]){
   const g=new T.PlaneGeometry(1,1,5,24),attr=g.attributes.position
   for(let i=0;i<attr.count;i++){
    const t=Math.floor(i/6)/24,u=(i%6)/5-.5,a=PI*t
    const x=side*(loop?.266*Math.sin(a):(.057+.069*Math.sin(4*t)+.093*t+u*.103))
    const z=loop?1.265+Math.sin(a)*(.15*(t-.68)+u*.15):1.26+.34*t-.043*(1-Math.abs(u)*2)*t**6
    const y=loop?.351+.078*Math.sin(a*2)+.021*Math.cos(u*6):.326+(vase?.21:-.18)*t+.023*Math.sin(8*t+side)
    attr.setXYZ(i,x,y,z)
   }
   g.translate(0,-.358,-1.255)
   if(vase)g.rotateX(PI/2)
   g.computeVertexNormals()
   s.add(g,ribbon,knot,[scale,scale,scale],color)
  }
 }
 s.oval(knot,[.065,.072,.081].map(n=>n*scale),color,ribbon)
}
