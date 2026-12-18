export const flowers=['ノースポール','ワスレナグサ','コスモス']
export const woods=['桜','白樺','楢','胡桃','楓','林檎']
export const recipes=['リース','花束','ドライフラワー','押し花の額','染料','スツール','椅子','机','飾り棚','ベンチ','花籠','樹皮の小物入れ']
export const cost=[0,0,0,0,0,1,2,3,3,2,1,1]
export const wall=k=>[0,2,3].includes(k)
export const surfaces=['玄関の扉','庭のテーブル','アトリエの壁','窓辺','青い机']
export const palette=[['#fffcef','#9ecaff','#ffa2bc'],['#fff9db','#a798f7','#ffc448'],['#fff0d2','#e57851','#ffac40'],['#eeeef3','#daccee','#f1dddb']]
export const dates=d=>(Math.floor(d/48)+1)+'年目 '+'春夏秋冬'[Math.floor(d/12)%4]+(d%12+1)+'日'
export const stage=p=>!p?'空き地':p.age===0?'種':p.age<3?'芽':p.age<5?'蕾':p.age<=12?'開花':'枯れ花'
export const fresh=()=>({
 version:1,day:0,time:0,id:1,used:[],searched:-1,
 plots:Array.from({length:12},(_,i)=>i%5?{age:6+i%4,k:i%3,color:palette[0][i%3]}:null),
 tree:{sp:0,planted:-20,pick:-1},wood:[3,2,0,0,0,0],bark:1,
 seeds:[0,1,2].map(k=>({k,color:palette[0][k]})),
 bag:[],draft:[],works:[],dyes:[],album:[]
})
const key='hanacraft_v1'
function validate(a){
 const num=n=>Number.isSafeInteger(n)&&n>=0
 const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)
 const flower=f=>f&&num(f.k)&&f.k<3&&color(f.color)
 const part=f=>flower(f)&&num(f.at)&&Number.isFinite(f.u)&&Number.isFinite(f.d)&&f.d>=.65&&f.d<=1.4
 const work=w=>num(w.id)&&num(w.kind)&&w.kind<recipes.length&&num(w.made)&&num(w.sp)&&w.sp<6&&
 (!w.paint||color(w.paint))&&Array.isArray(w.parts)&&w.parts.every(part)&&
 (!w.slot||surfaces.includes(w.slot)||/^top[0-9]+$/.test(w.slot))&&
 (!w.pos||([0,3].includes(w.pos.v)&&[w.pos.x,w.pos.z,w.pos.angle].every(Number.isFinite)))
 if(a.version!==1||![a.plots,a.used,a.seeds,a.bag,a.draft,a.works,a.dyes,a.album,a.wood].every(Array.isArray)||
 !num(a.day)||!num(a.time)||a.time>3||!num(a.id)||!num(a.bark)||!num(a.tree.sp)||a.tree.sp>5||
 !Number.isSafeInteger(a.tree.planted)||a.wood.length!==6||!a.wood.every(num)||a.plots.length!==12||
 !a.plots.every(p=>p===null||flower(p)&&num(p.age)&&(!p.mate||flower(p.mate)))||
 !a.seeds.every(flower)||!a.bag.every(f=>flower(f)&&num(f.at))||!a.draft.every(part)||
 !a.works.every(work)||!a.album.every(work)||!a.dyes.every(color)||!a.used.every(num))throw Error('形式が違います')
 const ids=new Set(a.works.map(w=>w.id))
 if(ids.size!==a.works.length||a.works.some(w=>w.id>=a.id)||a.album.some(w=>!ids.has(w.id)))throw Error('作品番号が不正です')
 return a
}
export let state=fresh()
export function restore(data){state=validate(JSON.parse(data))}
export function save(){
 try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}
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
 return {k:state.id++%2?p.k:other.k,color}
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
export function craft(kind,sp,parts){
 const a=state
 if(kind===11){if(!a.bark)return;a.bark--}
 else if(kind>=5){if(a.wood[sp]<cost[kind])return;a.wood[sp]-=cost[kind]}
 else if(kind===0){if(!a.draft.length)return;a.draft=[]}
 else{if(!parts.length||parts.length>a.bag.length)return;a.bag.splice(0,parts.length)}
 if(kind===4){a.dyes.push(parts[0].color);return}
 const w={kind,sp,id:a.id++,made:a.day,parts}
 a.works.push(w)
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
