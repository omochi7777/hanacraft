import * as T from './vendor/three.js'
import {paint} from './studio.js'

export function markers(scene,kind){
 if(kind===2)return []
 const tag=paint('tag',96,144,c=>{
  c.strokeStyle='#5b4129';c.lineWidth=4;c.beginPath();c.moveTo(30,58);c.lineTo(48,9);c.lineTo(62,58);c.stroke()
  c.fillStyle='#453326';c.beginPath();c.arc(48,10,9,0,7);c.fill()
  c.translate(48,59);c.rotate(.14);c.fillStyle='#f7dfb2';c.fillRect(-32,-10,64,83)
  c.fillStyle='#7a613e';c.beginPath();c.arc(0,1,5,0,7);c.fill()
  c.fillRect(-17,34,34,4);c.fillRect(-2,19,4,34)
 })
 const list=kind===0?[['玄関の扉',-.97,2.17,.24,true],['庭のテーブル',1.48,.855,1.48]]:
 [['アトリエの壁',-2.59,2.15,.12,true],['窓辺',-.66,.438,-.01],['青い机',-.48,.952,4.35]]
 return list.map(([name,x,y,z,wall])=>{
  if(!wall)return doily(scene,name,x,y,z)
  let m=new T.Mesh(new T.PlaneGeometry(.29,.42),new T.MeshBasicMaterial({map:tag,transparent:true,side:T.DoubleSide}))
  m.position.set(x,y,z);m.name=name;scene.add(m);return m
 })
}

export function doily(scene,name,x,y,z,size=.49){
 const lace=paint('lace',192,192,c=>{
  c.translate(96,96);c.fillStyle='#ffefd4';c.strokeStyle='#fff0dc';c.lineWidth=4
  c.beginPath();c.arc(0,0,54,0,7);c.fill()
  for(let i=0;i<28;i++){c.rotate(Math.PI/14);c.beginPath();c.ellipse(0,69,8,22,0,0,7);c.stroke()}
 })
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:lace,transparent:true,side:T.DoubleSide,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.name=name;scene.add(m)
 return m
}
