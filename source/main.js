import * as T from './vendor/three.js'
import {atmosphere,cloudBank} from './weather.js'
import {printView} from './photo.js'
import {grabFlower} from './arrange.js'
import {state,advance,save,loadError} from './life.js'
import {workshop} from './workshop.js'
import {sizeOf} from './joinery.js'
import {model,furnish} from './works.js'
import {session} from './play.js'
import {journal} from './ui.js'
import {markers} from './slots.js'
import {lens} from './lens.js'
import {studio,paint,V,PI,random} from './studio.js'
import {flora} from './flora.js'
import {garden} from './garden.js'
import {daylight,crossfade} from './daylight.js'
import {room,bench,wreath} from './interior.js'

const $=s=>document.querySelector(s), canvas=$('canvas'), message=$('#msg')
const nav=[...document.querySelectorAll('nav button')]
const ui=journal(change,tick,nav,commit,png)
let slots=[]
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})}
catch(e){message.textContent='この庭の表示には WebGL 2 が必要です。ブラウザのグラフィック設定を確認してください。';throw e}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
const camera=new T.PerspectiveCamera(45,1,.045,95)
const photograph=lens(renderer,camera)
const wind={value:0}, images=['assets/hill.jpg','assets/desk.jpg'].map(src=>{
 const image=new Image();image.dataset.src=src;return image
})
const grain=paint('noise',192,192,(c,r)=>{
 for(let i=0;i<192*192;i++){
  c.fillStyle=r()<.5?'#fff':'#000';c.globalAlpha=r()*.048;c.fillRect(i%192,Math.floor(i/192),1,1)
 }
})
document.body.style.setProperty('--noise','url('+grain.image.toDataURL()+')')
let day=0,time=0,view=0,scene,kind=-1,season,lights,glass,sun,ambient,rim,sky,particles
day=state.day;time=state.time
let wild=[],placed=[]
function commit(animate=false){
 day=state.day;time=state.time
 if(!save())ui.toast('保存できません。書き出してください')
 rebuild();lighting(animate);frame()
}
function png(w,transparent=false){
 const target=new T.WebGLRenderTarget(1400,1400,{colorSpace:T.SRGBColorSpace})
 const c=new T.PerspectiveCamera(42,1,.05,50)
 if(w.kind===1)c.position.set(0,1.8,4.7)
 else c.position.set(0,5.2,.001)
 c.lookAt(0,w.kind===1?.8:.15,0)
 const bg=scene.background,board=scene.children.filter(o=>o.isInstancedMesh)
 if(transparent){scene.background=null;renderer.setClearColor(0,0);board.forEach(o=>o.visible=false)}
 renderer.setRenderTarget(target);renderer.render(scene,c)
 if(transparent){scene.background=bg;renderer.setClearColor(0,1);board.forEach(o=>o.visible=true)}
 const bytes=new Uint8Array(1400*1400*4)
 renderer.readRenderTargetPixels(target,0,0,1400,1400,bytes)
 renderer.setRenderTarget(null);target.dispose()
 const out=document.createElement('canvas');out.width=out.height=1400
 const g=out.getContext('2d'),image=g.createImageData(1400,1400)
 for(let i=0;i<1400;i++)image.data.set(bytes.subarray(i*5600,(i+1)*5600),(1399-i)*5600)
 g.putImageData(image,0,0)
 const a=document.createElement('a')
 a.href=out.toDataURL();a.download='Hanacraft-'+w.id+'.png';a.click()
}
function clear(root=scene){
 const resources=new Set()
 root?.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.isLight)o.dispose()
  for(let a of [o.geometry,o.material,o.material?.map,o.material?.bumpMap])if(a&&!a.userData?.shared)resources.add(a)
 })
 resources.forEach(a=>a.dispose())
}
let furniture
function replaceFurniture(){
 if(furniture){scene.remove(furniture);clear(furniture);furniture=null}
 const w=session.sample
 if(!w)return
 furniture=model(w,day)
 const {width,height,depth}=sizeOf(w)
 furniture.scale.setScalar(Math.min(2.6,1.68/Math.max(width,depth),1.32/height))
 scene.add(furniture)
}
function rebuild(){
 cancelGrip();start=null;pointers.clear()
 if(kind===3&&view===5){replaceFurniture();return}
 clear();furniture=null
 kind=Math.max(0,view-2)
 season=Math.floor(day/12)%4
 scene=new T.Scene()
 const s=studio(scene),f=flora(s,season,wind)
 lights=[]
 glass=new T.MeshStandardMaterial({emissive:0xffab57,roughness:.28})
 wild=[]
 if(kind===0)garden(s,f,season,day,lights,glass,wild)
 if(kind===1)room(s,f,season,lights,glass)
 if(kind===3){
  workshop(s,f,lights,glass)
  replaceFurniture()
 }
 if(kind===2){
  bench(s,f,images[1])
  const sample=session.edit?ui.game.editModel():session.sample
  if(!sample)wreath(s,f)
  else{
   const obj=model(sample,session.old?sample.made:day)
   scene.add(obj)
  }
 }
 s.flush()
 slots=kind===3?[]:markers(scene,kind)
 placed=kind>=2?[]:furnish(scene,kind===0?0:3,slots)
 scene.background=new T.Color()
 scene.fog=kind===1?new T.Fog(0xabcad4,6.4,22):new T.FogExp2(0xabcad4,[.035,0,.012,.026][kind])
 if(kind===0){
  let map=paint('sky',2048,1536,(c,r)=>{
   const g=c.createLinearGradient(0,0,0,1100)
   g.addColorStop(0,'#5d8eb3');g.addColorStop(.65,'#94b7d0');g.addColorStop(1,'#e4d3bd')
   c.fillStyle=g;c.fillRect(0,0,2048,1536)
   cloudBank(c,r)
   // feather the mountain layer into the upper sky
   for(let i=0;i<724;i++){
    c.globalAlpha=Math.min(1,i/150)
    c.drawImage(images[0],6,i,1524,1,0,714+i*.88,2048,1.5)
   }
  })
  map.wrapS=T.MirroredRepeatWrapping
  map.repeat.set(5,180/54);map.offset.y=(1-180/54)/2
  sky=new T.Mesh(new T.PlaneGeometry(360,180),new T.MeshBasicMaterial({map,fog:false}))
  sky.position.set(-39,13,-28);scene.add(sky)
 }
 ambient=new T.HemisphereLight(0xfff6eb,0xc2aa99,1)
 sun=new T.DirectionalLight()
 rim=new T.DirectionalLight(0xaacbff,.56);rim.position.set(3,4,-5)
 scene.add(sun,sun.target,ambient,rim)
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(innerWidth<650?1024:2048)
 let d=[10,6,2.6,5][kind]
 Object.assign(sun.shadow.camera,{left:-d,right:d,bottom:-d,top:d,near:.1,far:50})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012;sun.shadow.bias=-.00025
 particles=atmosphere(scene,kind,season)
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let currentLight,fade
function applyLight(light){
 currentLight=light
 scene.background.copy(light.background)
 scene.fog.color.copy(light.fog)
 if(kind===0)sky.material.color.copy(light.sky)
 ambient.color.copy(light.ambient);ambient.intensity=light.ambientPower
 rim.intensity=light.rimPower
 sun.color.copy(light.sun);sun.intensity=light.sunPower
 sun.position.copy(light.position)
 if(kind===1){
  const window=scene.userData.windowLight
  window.azimuth=sun.position.x/10
  window.slope=(sun.position.y-1)/10
  window.power=sun.intensity
 }
 glass.color.copy(light.glass)
 glass.emissive.copy(light.emission);glass.emissiveIntensity=light.emissionPower
 for(const {l,s,power} of lights){
  l.intensity=power*light.lamp;s.material.opacity=light.lamp
 }
 renderer.shadowMap.needsUpdate=true
 document.body.style.setProperty('--leak','rgba(255,175,122,'+(.149*light.dusk)+')')
}
function lighting(animate=false){
 dirty=true
 if(kind===0){
  sky.position.x=view===2?-37:-16;sky.position.y=view===2?14:8
 }
 sun.target.position.set(view===2?-22:0,kind===1?1:0,kind===1?2:1)
 if(kind===1){
  scene.userData.windowLight={color:sun.color}
  sun.shadow.radius=2.3
  rim.position.set(-1,4,6)
 }
 if(kind===3)rim.position.set(-2,3,4)
 if(animate&&!reducedMotion.matches){
  const target=daylight(view,season,time)
  fade={view,day,time,target,sample:crossfade(currentLight,target,performance.now())}
 }else if(fade&&(fade.view!==view||fade.day!==day||fade.time!==time))fade=null
 applyLight(fade?currentLight:daylight(view,season,time))
 particles(wind.value,view,currentLight)
 ui.update(view,day,time,season)
 slots.forEach(m=>m.visible=(view===0||view===3)&&!state.works.some(w=>w.slot===m.name))
}
let az=0,el=0,zoom=1
let dirty=true
function frame(){
 dirty=true
 const aspect=innerWidth/innerHeight
 let [x,y,z,dist,tilt,yaw,height,width]=[
  [-.37,3.19,0,13,-.083,.115,10.5,8.6],
  [1.88,.72,4.49,5.2,.46,-.16,4.8,4.84],
  [-22,1.3,4.1,6.1,.071,0,6.5,4.7],
  [.13,1.84,2.06,7.12,.126,-.09,5.96,6.18],
  [0,.2,0,5,1.49,0,4.2,3.82],
  [0,1.02,0,4.8,.169,-.138,3.72,2.74]
 ][view]
 if(view===4&&[1,4].includes(session.sample?.kind)&&!session.edit){
  tilt=.52;y=session.sample.kind===4?.58:.82;zoom=Math.max(zoom,1.06)
 }
 if(view===5){
  if(furniture){
   furniture.rotation.y=-az
   // Bring the object centre under the lens as the workshop falls out of frame.
   const middle=sizeOf(session.sample).height*furniture.scale.y/2
   y=T.MathUtils.lerp(y,middle+.08,Math.min(1,Math.max(0,(zoom-1)*2)))
  }
  renderer.shadowMap.needsUpdate=true
  el=T.MathUtils.clamp(el,-.085,.46)
 }
 const phi=T.MathUtils.clamp(tilt+el,[ -.136,.09,-.145,-.16,.4,.04 ][view],1.566)
 camera.aspect=aspect
 camera.fov=360/PI*Math.atan(Math.max(height,width/aspect)/(2*dist*zoom))
 camera.position.set(x+dist*Math.sin(yaw+(view===5?0:az))*Math.cos(phi),y+dist*Math.sin(phi),z+dist*Math.cos(yaw+(view===5?0:az))*Math.cos(phi))
 camera.lookAt(x,y,z);camera.updateProjectionMatrix()
}
let quality=1
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2250000/(innerWidth*innerHeight)))*quality)
 renderer.setSize(innerWidth,innerHeight,false);frame()
}
let requested=0
async function change(v){
 requested=v
 if(v<4){
  session.history=[]
  session.sample=null;session.edit=false;session.old=false
 }
 if(v===4&&!images[1].naturalWidth){
  images[1].src=images[1].dataset.src
  message.textContent='作業板を用意しています…'
  try{await images[1].decode()}catch{message.textContent='作業板を読み込めませんでした';return}
  message.textContent=''
  if(requested!==v)return
 }
 if(view!==5||v!==5){az=el=0;zoom=1}
 view=v
 if(v>=4||kind!==Math.max(0,v-2)||v===0||v===3)rebuild()
 if(v===1)ui.toast('花壇の区画をタップ')
 if(v===2)ui.toast(season===3?'雪の下の種を探そう':'手前の花をタップして摘む')
 if(v===4&&session.edit)ui.toast('輪をタップして花を挿す')
 lighting();frame()
}
function tick(skip){
 advance(skip)
 if(state.day!==day)commit(true)
 else{time=state.time;lighting(true);if(!save())ui.toast('保存できません')}
}
const pointers=new Map()
let start,span,grip
function cancelGrip(){
 grip?.cancel();grip=null
}
function gap(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function scale(v){zoom=T.MathUtils.clamp(v,.92,2.4);frame()}
function rotate(dx,dy){
 az=T.MathUtils.clamp(az+dx,view>=4?-Infinity:-.44,view>=4?Infinity:.44)
 el=T.MathUtils.clamp(el+dy,-.36,.57);frame()
}
function tap(e){
 let ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=y=>ray.ray.intersectPlane(new T.Plane(V(0,1,0),-y),V())
 if(session.moving)return ui.game.place(hit(0),view)
 if(view===4&&session.edit){
  const p=hit(.26);if(!p)return
  let d=Math.hypot(p.x,p.z)
  if(d<.54||d>1.57)return ui.toast('枝の輪に沿って挿してください')
  return ui.game.placeFlower(Math.atan2(p.z,p.x),T.MathUtils.clamp(d,.76,1.26))
 }
 if(view===1){
  const p=hit(.46)
  if(p&&p.x>.17&&p.x<3.37&&p.z>3.38&&p.z<5.92)return ui.game.plot(T.MathUtils.clamp(Math.round((p.x-.52)/.5),0,5)+(p.z>4.645?6:0))
 }
 if(view===2){
  let best=null,d=27
  for(let f of wild){
   const p=V(...f.p).project(camera)
   if(p.z>1||p.z<0||camera.position.distanceTo(V(...f.p))>7)continue
   const delta=Math.hypot((p.x+1)*innerWidth/2-e.x,(1-p.y)*innerHeight/2-e.y)
   if(delta<d){d=delta;best=f}
  }
  if(best){state.used.push(best.id);ui.game.collect(best)}
  else ui.toast('近くの花を選んでください')
  return
 }
 for(const m of slots){
  if(view!==0&&view!==3)continue
  let p=m.position.clone().project(camera)
  const radius=m.name==='玄関の扉'?(m.visible?14:30):22
  if(Math.hypot((p.x+1)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY)<radius)return ui.slot(m.name)
 }
 if(view===0||view===3)for(const {w,g} of placed){
  if(ray.intersectObject(g).length)return ui.game.detail(w)
 }
 if((view===0||view===1)&&scene.userData.tree.some(({a,b,radius})=>ray.ray.distanceSqToSegment(a,b)<radius*radius))return ui.game.tree()
 let point=ray.ray.intersectPlane(new T.Plane(V(0,0,1),-.16),V())
 if(view===0&&point&&Math.abs(point.x+.97)<.72&&point.y<2.6&&point.y>0)return change(3)
 let ground=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.35),V())
 if(view===0&&ground&&Math.abs(ground.x-1.77)<1.85&&Math.abs(ground.z-4.65)<1.4)return change(1)
 if(view===3){
  if(ray.ray.intersectsBox(new T.Box3(V(-2.02,.94,4.13),V(-1.42,1.22,4.63))))return ui.game.book()
  const desk=new T.Box3(V(-3.23,.77,3.57),V(.07,.95,4.89))
  if(ray.ray.intersectsBox(desk))return ui.game.desk()
 }
}
let shooting=false
function setCamera(on){
 cancelGrip();start=null;pointers.clear()
 shooting=on;dirty=true
 document.body.classList.toggle('shooting',on)
 document.body.classList.remove('quiet')
 $('#finder').hidden=!on
 message.textContent=''
 for(const m of slots)m.visible=!on&&(view===0||view===3)&&!state.works.some(w=>w.slot===m.name)
 if(on)$('#shutter').focus({preventScroll:true})
 else $('#camera').focus({preventScroll:true})
}
function controls(){
 $('#camera').onclick=()=>setCamera(true)
 $('#leave').onclick=()=>setCamera(false)
 $('#quiet').onclick=()=>{document.body.classList.add('quiet');ui.toast('画面をタップすると戻ります')}
 $('#shutter').onclick=()=>{
  photograph(scene,view,currentLight,furniture)
  printView(canvas,grain.image,day,time,view,currentLight.dusk)
  ui.toast('写真を書き出しました')
 }

 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
  start=pointers.size===1?e:null
  if(pointers.size===2){cancelGrip();span=gap()}
  if(!shooting&&pointers.size===1&&view===4&&session.edit)
   grip=grabFlower(e,scene,camera,ui.game,()=>{renderer.shadowMap.needsUpdate=true;dirty=true})
 }
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  pointers.set(e.pointerId,e)
  if(pointers.size===2){const d=gap();if(span)scale(zoom*d/span);span=d;return}
  if(start&&Math.hypot(start.x-e.x,start.y-e.y)>6)start=null
  if(grip){if(!start)grip.move(e);return}
  if(!start)rotate((prev.x-e.x)*.004,(e.y-prev.y)*.004)
 }
 canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(grip){const picked=grip;grip=null;picked.release()}
  else if(start&&shooting)document.body.classList.toggle('quiet')
  else if(start)tap(e)
  start=null
 }
 canvas.onpointercancel=e=>{cancelGrip();start=null;pointers.delete(e.pointerId)}
 canvas.onwheel=e=>scale(zoom*Math.exp(-e.deltaY*.001))
 window.onkeydown=e=>{
  let k=e.key.toLowerCase()
  if(ui.isOpen()){if(k==='escape')ui.close();return}
  if(k==='escape'){
   if(shooting)setCamera(false)
   else change(view)
  }
  if(['a','arrowleft'].includes(k))rotate(-.07,0)
  if(['d','arrowright'].includes(k))rotate(.07,0)
  if(['arrowup','w'].includes(k))scale(zoom*1.1)
  if(['arrowdown','s'].includes(k))scale(zoom/1.1)
 }
 window.onresize=resize
}
let last=0,slow=0
function render(t){
 requestAnimationFrame(render)
 const interval=matchMedia('(pointer: coarse)').matches?30:15
 if(document.hidden||document.getElementById('herbarium')?.open||(!dirty&&!fade&&kind>=2)||t-last<interval)return
 dirty=false
 if(t-last>interval*1.8&&t-last<350)slow++
 else slow=Math.max(0,slow-1)
 if(slow>16&&quality>.7){quality*=.83;resize();slow=0}
 last=t;wind.value=reducedMotion.matches?0:t*.001
 if(fade){
  applyLight(reducedMotion.matches?fade.target:fade.sample(t))
  if(currentLight===fade.target)fade=null
 }
 particles(wind.value,view,currentLight)
 if(kind===1){lights[0].l.intensity=lights[0].power*lights[0].s.material.opacity*(1+.066*Math.sin(wind.value*8)+.054*Math.cos(wind.value*14))}
 photograph(scene,view,currentLight,furniture)
}
try{
 images[0].src=images[0].dataset.src
 await images[0].decode()
 await change(0);resize();controls();render(100);message.textContent='';if(loadError)ui.toast('保存データを読み込めませんでした')
}catch(e){message.textContent='庭を読み込めませんでした。';throw e}
