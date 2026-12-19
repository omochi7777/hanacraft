export const flowers=['ノースポール','ワスレナグサ','コスモス']
export const woods=['桜','白樺','楢','胡桃','楓','林檎']
export const recipes=['リース','花束','ドライフラワー','押し花の額','染料','スツール','椅子','机','飾り棚','ベンチ','花籠','樹皮の小物入れ']
export const cost=[0,0,0,0,0,1,2,3,3,2,1,1]
export const wall=k=>[0,2,3].includes(k)
export const surfaces=['玄関の扉','庭のテーブル','アトリエの壁','窓辺','青い机']
export const palette=[['#fffcef','#9ecaff','#ffa2bc'],['#fff9db','#a798f7','#ffc448'],['#fff0d2','#e57851','#ffac40'],['#eeeef3','#daccee','#f1dddb']]
export const dates=d=>(Math.floor(d/48)+1)+'年目 '+'春夏秋冬'[Math.floor(d/12)%4]+(d%12+1)+'日'
export const stage=p=>!p?'空き地':p.age===0?'種':p.age<3?'芽':p.age<5?'蕾':p.age<=12?'開花':'枯れ花'
export const fresh=()=>catalog({
 version:1,day:0,time:0,id:1,used:[],searched:-1,
 plots:Array.from({length:12},(_,i)=>i%5?{age:6+i%4,k:i%3,color:palette[0][i%3]}:null),
 tree:{sp:0,planted:-20,pick:-1},wood:[3,2,0,0,0,0],bark:1,
 seeds:[0,1,2].map(k=>({k,color:palette[0][k]})),
 bag:[],draft:[],works:[],dyes:[],album:[]
})
// Keep the first sighting even when a flower is used up. Old saves have no
// reliable acquisition date for loose seeds, dyes or standing plants.
export function catalog(a,legacy=false){
 a.dex??={plants:[],trees:[],dyes:[],works:[]}
 const d=a.dex
 const byColor=new Map(d.plants.map(p=>[p.k+p.color,p]))
 const known=new Set(d.works.map(w=>w.id)),colors=new Set(d.dyes.map(e=>e.color))
 function tree(sp,at){
  const record=d.trees.find(e=>e.sp===sp)
  if(!record)d.trees.push({sp,at})
  else record.at=Math.min(record.at,at)
 }
 function plant(f){
  if(!f)return
  if(f.botany!=null){if(f.sp!=null)tree(f.sp,f.at);return}
  const previous=byColor.get(f.k+f.color)
  if(previous){
   if(f.parents&&!previous.parents)previous.parents=f.parents
   if(f.at!=null&&previous.at>f.at){previous.at=f.at;delete previous.estimated}
  }else{
   const {k,color,parents}=f
   const record={k,color,at:f.at??a.day,...(legacy&&f.at==null?{estimated:true}:{}),...(parents?{parents}:{})}
   d.plants.push(record);byColor.set(k+color,record)
  }
 }
 tree(a.tree.sp,Math.max(0,a.tree.planted))
 function dye(color){
  if(colors.has(color))return
  colors.add(color);d.dyes.push({color,at:a.day,estimated:legacy})
 }
 for(const w of [...a.works,...a.album]){
  if(!known.has(w.id)){
   d.works.push({id:w.id,kind:w.kind,at:w.made});known.add(w.id)
  }
  if(w.kind>=5&&w.kind!==11)tree(w.sp,w.made)
  if(w.paint)dye(w.paint)
  w.parts.forEach(plant)
 }
 ;[...a.bag,...a.draft,...a.plots,...a.seeds].forEach(plant)
 a.dyes.forEach(dye)
 return a
}
const key='hanacraft_v1'
function validate(a){
 const num=n=>Number.isSafeInteger(n)&&n>=0
 const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)
 const flower=f=>f&&num(f.k)&&f.k<3&&color(f.color)
 const sample=f=>flower(f)&&(f.at==null||num(f.at))&&(!f.parents||Array.isArray(f.parents)&&f.parents.length===2&&f.parents.every(flower))&&(f.sp==null||num(f.sp)&&f.sp<6)
 const part=f=>sample(f)&&num(f.at)&&Number.isFinite(f.u)&&Number.isFinite(f.d)&&f.d>=.65&&f.d<=1.4
 const work=w=>(w.seed===undefined||num(w.seed))&&num(w.id)&&num(w.kind)&&w.kind<recipes.length&&num(w.made)&&num(w.sp)&&w.sp<6&&
 (!w.paint||color(w.paint))&&Array.isArray(w.parts)&&w.parts.every(part)&&
 (!w.slot||surfaces.includes(w.slot)||/^top[0-9]+$/.test(w.slot))&&
 (!w.pos||([0,3].includes(w.pos.v)&&[w.pos.x,w.pos.z,w.pos.angle].every(Number.isFinite)))
 if(a.version!==1||![a.plots,a.used,a.seeds,a.bag,a.draft,a.works,a.dyes,a.album,a.wood].every(Array.isArray)||
 !num(a.day)||!num(a.time)||a.time>3||!num(a.id)||!num(a.bark)||!num(a.tree.sp)||a.tree.sp>5||
 !Number.isSafeInteger(a.tree.planted)||a.wood.length!==6||!a.wood.every(num)||a.plots.length!==12||
 !a.plots.every(p=>p===null||sample(p)&&num(p.age)&&(!p.mate||flower(p.mate)))||
 !a.seeds.every(sample)||!a.bag.every(f=>sample(f)&&num(f.at))||!a.draft.every(part)||
 !a.works.every(work)||!a.album.every(work)||!a.dyes.every(color)||!a.used.every(num))throw Error('形式が違います')
 const ids=new Set(a.works.map(w=>w.id))
 if(ids.size!==a.works.length||a.works.some(w=>w.id>=a.id)||a.album.some(w=>!ids.has(w.id)))throw Error('作品番号が不正です')
 const d=a.dex
 if(d!==undefined&&(![d?.plants,d?.trees,d?.works,d?.dyes].every(list=>Array.isArray(list)&&list.every(e=>e&&num(e.at)))||
  !d.plants.every(sample)||!d.trees.every(e=>num(e.sp)&&e.sp<6)||!d.works.every(e=>ids.has(e.id)&&num(e.kind)&&e.kind<12)||!d.dyes.every(e=>color(e.color))))throw Error('標本帳が不正です')
 return d?a:catalog(a,true)
}
export let state=fresh()
export function restore(data){state=validate(JSON.parse(data))}
export function save(){
 try{localStorage.setItem(key,JSON.stringify(catalog(state)));return true}catch{return false}
}
export let loadError=false
try{let raw=localStorage.getItem(key);if(raw)restore(raw)}catch{loadError=true}
export const blooming=p=>stage(p)==='開花'
function pollinate(){
 const p=state.plots
 for(let i=0;i<12;i++)if(blooming(p[i])&&!p[i].mate){
  const mate=[i-1,i+1,i-6,i+6].find(j=>blooming(p[j])&&(Math.abs(j-i)===6||Math.floor(j/6)===Math.floor(i/6)))
  if(mate!==undefined)p[i].mate={k:p[mate].k,color:p[mate].color}
 }
}
export function seedOf(p){
 const other=p.mate||p
 let color='#'
 for(let i of [1,3,5])color+=Math.round((parseInt(p.color.slice(i,i+2),16)+parseInt(other.color.slice(i,i+2),16))/2).toString(16).padStart(2,'0')
 return {k:state.id++%2?p.k:other.k,color,...(p.mate?{parents:[p,other].map(({k,color})=>({k,color}))}:{})}
}
export function meadowSeed(day){
 const k=day%3,base=palette[Math.floor(day/12)%4][k]
 // The first winter find of each species is the snow palette specimen.
 if(day%48>=36&&!state.dex.plants.some(e=>e.k===k&&e.color===base))return {k,color:base}
 const color=base.replace(/[0-9a-f]{2}/gi,pair=>{
  const channel=parseInt(pair,16)+Math.floor(Math.random()*49)-28
  return Math.max(0,Math.min(255,channel)).toString(16).padStart(2,'0')
 })
 return {k,color}
}
export function advance(skip){
 const a=state
 if(!skip&&a.time<3){a.time++;return}
 a.time=0
 let days=skip?12-a.day%12:1
 while(days--){
  pollinate()
  a.day++;a.used=[]
  for(let p of a.plots)if(p){
   if(a.day%48>=36){if(p.age)p.age=13}
   else p.age++
  }
  pollinate()
 }
}
export function selectedParts(indices){
 return indices.map((index,u)=>({...state.bag[index],u,d:1}))
}
export function craft(kind,sp,parts,indices,plan={}){
 const a=state
 if(plan.paint&&!a.dyes.includes(plan.paint))return
 if(kind===10&&indices?.length){
  if(indices.length>8||new Set(indices).size!==indices.length||indices.some(i=>!Number.isInteger(i)||!a.bag[i]))return
  parts=selectedParts(indices)
 }
 if(kind===11){if(!a.bark)return;a.bark--}
 else if(kind>=5){if(a.wood[sp]<cost[kind])return;a.wood[sp]-=cost[kind]}
 else if(kind===0){if(!a.draft.length)return;a.draft=[]}
 else{
  if(!indices?.length||indices.length>(kind===4?1:8)||new Set(indices).size!==indices.length||
   indices.some(i=>!Number.isInteger(i)||!a.bag[i]))return
  parts=selectedParts(indices)
  for(const i of [...indices].sort((a,b)=>b-a))a.bag.splice(i,1)
 }
 if(kind===4){a.dyes.push(parts[0].color);catalog(a);return}
 const w={kind,sp,id:a.id++,made:a.day,parts}
 if(kind>=5){
  w.seed=plan.seed??Math.floor(Math.random()*4294967296)
  if(plan.paint)w.paint=a.dyes.splice(a.dyes.indexOf(plan.paint),1)[0]
  if(kind===10)for(const i of [...(indices||[])].sort((a,b)=>b-a))a.bag.splice(i,1)
 }
 a.works.push(w)
 catalog(a)
 if(kind<4)a.album.unshift(structuredClone(w))
 return w
}
export function insert(index,u,d){
 if(!state.bag[index])return
 state.draft.push({...state.bag.splice(index,1)[0],u,d})
}
export function fillRing(){
 while(state.bag.length&&state.draft.length<48){
  // Compare actual centres, including the radial offset and size of each flower.
  const radius=f=>[.192,.126,.221][f.k]
  const next=state.bag[0],n=state.draft.length
  let best=-Infinity,u=0,d=1
  for(let i=0;i<128;i++){
   const a=i*2.399963+n*.53-.97
   const r=1+.168*Math.sin(i*1.77+n*.17)+.07*Math.sin(3*a)
   let clearance=3,main=3
   for(const f of state.draft){
    const gap=Math.sqrt(Math.max(0,r*r+f.d*f.d-2*r*f.d*Math.cos(a-f.u)))-radius(next)-radius(f)
    clearance=Math.min(clearance,gap)
    if(f.k!==1)main=Math.min(main,gap)
   }
   // Keep a small break at the knot. Let forget-me-nots fill the edges of a larger bloom.
   const knot=Math.hypot(r*Math.cos(a),r*Math.sin(a)-1.26)-radius(next)-.10
   const score=(next.k===1&&main<3&&clearance>=-.04
    ?.96-.5*Math.abs(main-.035)+.09*Math.sin(a*8)
    :Math.min(clearance,next.k===1&&main<3?.6:2))+
    Math.min(0,knot)*2.5+.054*Math.cos(3*a+.7)+.022*Math.cos(i)
   if(score>best){best=score;u=a;d=r}
  }
  insert(0,u,d)
 }
}
