import assert from 'node:assert/strict'
import {advance,state as a,fillRing,restore,fresh,craft,seedOf,meadowSeed} from './source/life.js'
const reset=()=>restore(JSON.stringify(fresh()))
reset()
advance(true)
const summer=structuredClone(a)
assert.equal(summer.day,12)
assert.ok(summer.plots[1].mate)
assert.notEqual(seedOf(summer.plots[1]).color,summer.plots[1].color)
reset()
for(let i=0;i<48;i++)advance(false)
assert.deepEqual(a,summer)
advance(true);advance(true)
a.plots[0]={age:0,...a.seeds[0]}
advance(true)
assert.equal(a.day,48)
assert.equal(a.plots[0].age,1)
const stock=a.wood[0]
craft(7,0,[])
assert.equal(a.wood[0],stock-3)
assert.equal(craft(7,0,[]),undefined)
assert.equal(a.works.length,1)
a.bag=a.seeds.map(s=>({...s,at:a.day}))
fillRing()
const ring=craft(0,0,a.draft)
assert.equal(a.bag.length+a.draft.length,0)
assert.equal(ring.parts.length,3)
ring.paint='#888888'
assert.equal(a.album[0].paint,undefined)
const before=structuredClone(a)
restore(JSON.stringify(a))
assert.deepEqual(a,before)
assert.throws(()=>restore('{}'))
assert.deepEqual(a,before)
console.log('Clock, frost, pollination, materials, album, save round trip passed')
reset()
const anchor={...a.seeds[0],at:0,u:.76,d:.89}
a.draft.push({...anchor})
a.bag=Array.from({length:51},(_,i)=>({...a.seeds[i%3],at:0}))
fillRing()
assert.deepEqual(a.draft[0],anchor)
assert.equal(a.draft.length,48)
assert.equal(a.bag.length,4)
assert.ok(a.draft.every(f=>f.d>=.76&&f.d<=1.26))
restore(JSON.stringify(a))
console.log('Pinned flower, radial limits and full basket passed')

for(const kind of [1,2,3,4]){
 reset()
 a.bag=Array.from({length:10},(_,i)=>({...a.seeds[i%3],at:0,...(i===8?{botany:2}:{})}))
 const stock=[...a.bag]
 for(const invalid of [[],[2,2],[10],[-1],Array.from({length:9},(_,i)=>i)]){
  craft(kind,0,[],invalid)
  assert.deepEqual(a.bag,stock)
 }
 const indices=kind===4?[8]:[8,0,5]
 const w=craft(kind,0,[],indices)
 assert.deepEqual(a.bag,stock.filter((_,i)=>!indices.includes(i)))
 if(kind===4)assert.deepEqual(a.dyes,[stock[8].color])
 else assert.deepEqual(w.parts,indices.map((i,u)=>({...stock[i],u,d:1})))
 restore(JSON.stringify(a))
}
for(let day=0;day<48;day++)assert.match(meadowSeed(day).color,/^#[0-9a-f]{6}$/)
console.log('Flower selection, dye and seasonal seed formats passed')

import {sizeOf,footprint,fitsFloor,buildWood} from './source/joinery.js'
import {catalog,palette} from './source/life.js'
import {entries} from './source/book.js'
for(let kind=5;kind<=11;kind++){
 const forms=new Set(),dimensions=new Set()
 for(let seed=0;seed<100;seed++){
  const w={kind,seed},size=sizeOf(w)
  assert.deepEqual(size,sizeOf({kind,id:seed}))
  assert.deepEqual(size,sizeOf({...w,id:900,paint:'#fefefe'}))
  assert.ok(size.width>0&&size.depth>0&&size.height>=size.top&&size.top>0)
  assert.deepEqual(footprint(w,0),[size.width/2,size.depth/2])
  assert.ok(Math.abs(footprint(w,Math.PI/2)[0]-size.depth/2)<1e-8)
  forms.add(size.form);dimensions.add(size.width)
 }
 assert.equal(forms.size,[3,3,4,4,3,3,3][kind-5])
 assert.equal(dimensions.size,100)
}
// Capture dimensions and orientations without a browser or a GPU.
function geometry(w){
 const pieces=[]
 const draw=(...args)=>pieces.push(args)
 buildWood({plank:draw,box:draw,line:draw,oval:draw,
  add:(g,...args)=>{draw(g.type,g.parameters,...args);g.dispose()}
 },w,0x806040)
 return JSON.stringify(pieces)
}
for(let kind=5;kind<=11;kind++){
 assert.equal(geometry({kind,id:35}),geometry({kind,seed:35}))
 assert.notEqual(geometry({kind,seed:35}),geometry({kind,seed:56}))
}
const table={kind:7,seed:12,pos:{x:1.5,z:4,v:3,angle:0}}
assert.ok(fitsFloor(table,table.pos,[table]))
assert.ok(!fitsFloor({...table},table.pos,[table]))
assert.ok(!fitsFloor(table,{...table.pos,x:3.69},[]))
const legacy=fresh()
delete legacy.dex
legacy.day=23
legacy.bag=[{k:0,color:'#ecbbda',at:12}]
legacy.seeds.push({k:1,color:'#6767ff'})
legacy.plots[0]={age:1,k:2,color:'#faba22'}
legacy.works=[{kind:5,id:1,sp:3,parts:[],made:4},{kind:1,id:2,sp:0,made:13,parts:[]}]
legacy.album=[{...legacy.works[1],parts:[{k:1,color:'#807fb3',at:12,u:0,d:1}]}]
legacy.id=3
restore(JSON.stringify(legacy))
assert.deepEqual(sizeOf(a.works[0]),sizeOf({kind:5,seed:1}))
for(const color of ['#ecbbda','#6767ff','#faba22','#807fb3'])assert.ok(a.dex.plants.some(e=>e.color===color))
assert.deepEqual(a.dex.trees.map(e=>e.sp),[0,3])
assert.equal(a.dex.works.length,2)
assert.throws(()=>restore(JSON.stringify({...a,works:[{...a.works[0],seed:-1},a.works[1]]})))
const child=seedOf({k:0,color:palette[0][0],mate:{k:2,color:palette[0][2]}})
a.seeds.push(child);catalog(a)
assert.equal(entries(a,0).find(e=>e.color===child.color).record.parents.length,2)
a.seeds=[]
a.dyes=['#ab9345']
a.bag.push({k:2,color:'#ba7821',at:22,botany:2,sp:5})
const stockBefore=structuredClone(a)
assert.equal(craft(10,0,[],[1,1],{seed:44,paint:'#ab9345'}),undefined)
assert.equal(craft(10,5,[],[1],{seed:44,paint:'#ab9345'}),undefined)
assert.deepEqual(a,stockBefore)
const basket=craft(10,0,[],[1,0],{seed:48,paint:'#ab9345'})
assert.equal(basket.parts[0].botany,2)
assert.equal(basket.paint,'#ab9345')
assert.equal(basket.seed,48)
assert.equal(a.bag.length+a.dyes.length,0)
assert.ok(entries(a,3).some(e=>e.w===basket))
assert.ok(entries(a,0).some(e=>e.color===child.color))
const preserved=structuredClone(a)
restore(JSON.stringify(a));catalog(a)
assert.deepEqual(a,preserved)
reset()
a.day=36
for(let k=0;k<3;k++)assert.equal(meadowSeed(a.day+k).color,palette[3][k])
console.log('All timber forms, dimensions, rotation, legacy saves, specimens and basket round trip passed')

import {windowLight} from './source/interior.js'
for(let season=0;season<4;season++){
 const [morning,noon,evening,moon]=[0,1,2,3].map(time=>windowLight(season,time))
 assert.ok(morning.azimuth>noon.azimuth&&noon.azimuth>evening.azimuth)
 assert.ok(noon.slope>morning.slope&&morning.slope>evening.slope)
 assert.ok(moon.power<evening.power)
}
for(let time=0;time<4;time++){
 assert.ok(windowLight(1,time).slope>windowLight(3,time).slope)
}
console.log('Seasonal atelier window light passed')

import {daylight,crossfade} from './source/daylight.js'
for(let view=0;view<6;view++)for(let season=0;season<4;season++)for(let time=0;time<4;time++){
 const from=daylight(view,season,time)
 const to=daylight(view,season,(time+1)%4)
 const fade=crossfade(from,to,100,1800)
 assert.deepEqual(fade(100),from)
 const middle=fade(1000)
 assert.ok(Math.abs(middle.lamp-(from.lamp+to.lamp)/2)<1e-9)
 assert.ok(middle.position.distanceTo(from.position.clone().lerp(to.position,.5))<1e-9)
 assert.ok(middle.sun.equals(from.sun.clone().lerp(to.sun,.5)))
 const interrupted=crossfade(middle,daylight(view,season,(time+2)%4),1000)
 assert.deepEqual(interrupted(1000),middle)
 assert.deepEqual(fade(1900),to)
 assert.deepEqual(fade(9000),to)
}
console.log('Light transitions across 6 views, 4 seasons, midnight and repeated taps passed')
