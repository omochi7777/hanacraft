import * as T from './vendor/three.js'
import {state} from './life.js'
import {V} from './studio.js'

// Only update the picked instances while dragging. Persist one undoable edit on release.
export function grabFlower(e,scene,camera,game,invalidate){
 const parts=scene.children.find(child=>child.userData.parts)?.userData.parts
 if(!parts)return
 let index=-1,best=21,origin
 state.draft.forEach(({u,d},i)=>{
  const center=V(Math.cos(u)*d,.368+.0015*i,Math.sin(u)*d)
  const ndc=center.clone().project(camera)
  const distance=Math.hypot((ndc.x+1)*innerWidth/2-e.x,(1-ndc.y)*innerHeight/2-e.y)
  if(distance<=best){index=i;best=distance;origin=center}
 })
 if(index<0||!parts[index])return
 const plane=new T.Plane(V(0,1,0),-origin.y),ray=new T.Raycaster()
 function at(evt){
  ray.setFromCamera({x:2*evt.x/innerWidth-1,y:1-2*evt.y/innerHeight},camera)
  return ray.ray.intersectPlane(plane,V())
 }
 const down=at(e)
 if(!down)return
 const offset=origin.clone().sub(down),matrix=new T.Matrix4()
 let pos
 function translate(delta){
  for(const {mesh,id,base} of parts[index]){
   matrix.makeTranslation(delta.x,0,delta.z).multiply(base)
   mesh.setMatrixAt(id,matrix)
   mesh.instanceMatrix.needsUpdate=true
  }
  invalidate()
 }
 return {
  move(evt){
   const p=at(evt)?.add(offset)
   if(!p)return
   const u=Math.atan2(p.z,p.x),d=T.MathUtils.clamp(Math.hypot(p.x,p.z),.76,1.26)
   pos={u,d}
   translate(V(d*Math.cos(u),0,d*Math.sin(u)).sub(origin))
  },
  cancel(){translate(V())},
  release(){if(pos)game.adjust(index,pos);else game.inspectFlower(index)}
 }
}
