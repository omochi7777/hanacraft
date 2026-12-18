import {state as a,stage,flowers,woods,recipes as titles,dates,cost,seedOf,wall,surfaces,insert,fillRing,craft,fresh,restore} from './life.js'
import {widths} from './works.js'
export const session={sample:null,edit:false,moving:null,selected:0,history:[],old:false}
export function play({open,button,note,toast,page,places,go,close,active,commit,png}){
 const S=session
 const add=(text,fn,primary=false)=>button(page,text,fn,primary?'action':'')
 const tool=(text,fn)=>button(places,text,fn)
 const viewOf=name=>surfaces.includes(name)?(surfaces.indexOf(name)<2?0:3):a.works.find(x=>'top'+x.id===name)?.pos?.v
 const label=name=>name.startsWith('top')?'家具の上':name
 function refresh(msg){
  S.moving=null;close();commit();if(msg)toast(msg)
 }
 function collect(p){
  a.bag.push({k:p.k,color:p.color,at:a.day})
  refresh(flowers[p.k]+'を摘みました')
 }
 function plot(i){
  const p=a.plots[i],st=stage(p)
  open('花壇　'+(i+1)+'　'+st)
  if(!p){
   if(!a.seeds.length)note('花の丘で種を探してみよう。')
   a.seeds.forEach((seed,j)=>add(flowers[seed.k]+'の種をまく',()=>{
    a.plots[i]={...a.seeds.splice(j,1)[0],age:0}
    refresh(a.day%48>=36?'春まで土の中で眠ります':'種をまきました')
   }))
   return
  }
  note(flowers[p.k]+(p.mate?'　隣の花と交配しました':''))
  if(st==='開花')add('花を摘む',()=>{a.plots[i]=null;collect(p)},true)
  if(['開花','枯れ花'].includes(st))add(p.mate?'交配した種をとる':'種をとる',()=>{
   a.seeds.push(seedOf(p));a.plots[i]=null;refresh('種をとりました')
  })
  else note(a.day%48>=36?'冬の間は休眠中です。':'あと'+(5-p.age)+'日ほどで咲きます。')
 }
 function tree(){
  const t=a.tree,age=a.day-t.planted
  open(t.cut?'切り株に苗を植える':woods[t.sp]+'の木')
  if(t.cut){
   woods.forEach((name,sp)=>add(name+'の苗',()=>{a.tree={sp,planted:a.day,pick:-1};refresh('苗を植えました')}))
   return
  }
  const n=Math.floor(a.day/12)%4
  if(t.pick!==a.day)add(['枝と花枝','枝と葉','枝と木の実','冬の枝'][n]+'を集める',()=>{
   t.pick=a.day;a.wood[t.sp]+=age>=18?2:1
   if(n!==3)a.bag.push({k:n,color:['#f9b6d0','#71904a','#d37b39'][n],at:a.day,botany:n})
   refresh('木の恵みを受け取りました')
  },true)
  else note('次の朝にまた採れます。')
  if(age>=18)add('幹を伐る',()=>{
   open('木を伐りますか')
   note('木材を５つ、樹皮を２つ手に入れ、切り株が残ります。')
   add('伐採する',()=>{t.cut=true;a.wood[t.sp]+=5;a.bark+=2;refresh('苗を植え替えられます')},true)
  })
  else note('成木まであと'+(18-age)+'日です。')
 }
 function recipes(){
  open('花と木のレシピ帳');active(2)
  add('リースを編む　'+a.draft.length+'輪',()=>preview(null,true),true)
  add('リースの見本を見る',()=>preview(null))
  for(let kind=1;kind<5;kind++)add(titles[kind],()=>flowerRecipe(kind))
  add('木でつくる',woodMenu,true)
 }
 function flowerRecipe(kind){
  open(titles[kind])
  note('花を選ぶと、その花から順に'+(kind===4?'１輪':'最大８輪')+'使います。')
  if(!a.bag.length)note('花壇や丘で花を摘んできてください。')
  a.bag.forEach((p,index)=>add(nameOf(p),()=>{
   const parts=a.bag.slice(index,index+(kind===4?1:8)).map((f,i)=>({...f,u:i,d:1}))
   preview({kind,parts,sp:0,index,made:a.day})
  }))
 }
 function nameOf(p){return (['花枝','葉','木の実'][p.botany]||flowers[p.k])+'　'+(a.day-p.at)+'日前'}
 function woodMenu(){
  open('木工の手帳')
  for(let k=5;k<12;k++)add(titles[k],()=>{
   open(titles[k]);note(k===11?'樹皮１枚を使います。':'同じ木の材を'+cost[k]+'つ使います。')
   if(k===11){if(a.bark)add('樹皮　'+a.bark+'枚',()=>preview({kind:k,parts:[],sp:0,made:a.day}));else note('成木を伐ると樹皮がとれます。')}
   else woods.forEach((w,i)=>add(w+'　'+a.wood[i],()=>{
    if(a.wood[i]<cost[k])return toast('木材が足りません')
    preview({kind:k,parts:[],sp:i,made:a.day})
   }))
  })
 }
 function preview(sample,edit=false,old=false){
  if(!edit)S.history=[]
  Object.assign(S,{sample,edit,old,moving:null});go(4)
 }
 function editModel(){return {kind:0,sp:0,made:a.day,parts:a.draft}}
 function finish(w){
  if(!w.parts.length&&w.kind<5)return toast('花を挿してください')
  if(w.index!=null){
   if(!w.parts.every((f,i)=>a.bag[i+w.index]?.color===f.color&&a.bag[i+w.index].at===f.at))return recipes()
   a.bag.unshift(...a.bag.splice(w.index,w.parts.length))
  }
  S.history=[]
  const result=craft(w.kind,w.sp,w.parts)
  S.sample=result||null;S.edit=false;S.old=false
  commit()
  if(result)detail(result)
  else{close();toast('染料を作りました')}
 }
 function slot(name){
  const w=a.works.find(x=>x.slot===name)
  if(w)return detail(w)
  open(label(name))
  const list=a.works.filter(x=>x.kind<4&&fits(x,name))
  if(!list.length)note('ここに飾れる作品はまだありません。')
  for(const item of list)add(titles[item.kind]+'　No.'+item.id,()=>hang(item,name))
  add('レシピ帳をひらく',recipes,true)
 }
 const fits=(w,name)=>wall(w.kind)===[surfaces[0],surfaces[2]].includes(name)
 function hang(w,name){
  S.moving=null
  for(const item of a.works)if(item.slot===name)delete item.slot
  w.slot=name;commit();go(viewOf(name));toast('飾りました')
 }
 function detail(w){
  open(titles[w.kind]+'　No.'+w.id)
  if(w.kind<4&&a.day-w.made>=12)note('穏やかに色が褪せてきました。')
  note(dates(w.made)+' 制作'+(w.slot?'　'+label(w.slot):w.pos?'　配置中':'　収納中'))
  if(w.kind<4){
   add('飾る場所を選ぶ',()=>{
    open('飾る場所')
    const targets=[...surfaces,...a.works.filter(x=>x.pos&&x.kind<=9).map(x=>'top'+x.id)]
    for(const name of targets.filter(n=>fits(w,n)))add(label(name)+(name.startsWith('top')?' No.'+name.slice(3):'')+(a.works.some(x=>x.slot===name)?' ・入れ替え':''),()=>hang(w,name))
   },true)
  }else{
   for(let v of [0,3])add(v?'へやに置く':'にわに置く',()=>{
    S.moving=w;go(v);toast('置きたい床や地面をタップ')
   },true)
   if(w.pos)add('回転する',()=>{w.pos.angle+=Math.PI/4;refresh()})
  }
  if(w.pos||w.slot)add('しまう',()=>{
   for(let item of a.works)if(item.slot==='top'+w.id)delete item.slot
   delete w.pos;delete w.slot;refresh('もちものに戻しました')
  })
  if(a.dyes.length)add(w.kind<4?'紐を染める':'家具を塗る',()=>{
   open('染料を選ぶ')
   a.dyes.forEach((c,i)=>add('●　'+c,()=>{w.paint=a.dyes.splice(i,1)[0];commit();preview(w)}).style.borderLeft='22px solid '+c)
  })
  add('回して見る',()=>preview(w))
 }
 function place(p,v){
  const w=S.moving
  if(!w||!p)return
  let x=Math.round(p.x*8)/8,z=Math.round(p.z*8)/8,r=widths[w.kind]*.5
  if((v===3?(Math.abs(x)>3.7-r||z<2.5+r||z>6.3||(x<.35+r&&Math.abs(z-4.23)<.93+r)):(Math.abs(x)>5||z<2.85+r||z>9.2||(Math.abs(x-1.77)<1.7+r&&Math.abs(z-4.65)<1.4+r)))||
   a.works.some(other=>other!==w&&other.pos?.v===v&&Math.hypot(other.pos.x-x,other.pos.z-z)<r+widths[other.kind]/2+.08))return toast('もう少し広い場所を選んでください')
  w.pos={x,z,v,angle:w.pos?.angle||0};S.moving=null;refresh('家具を置きました')
 }
 function basket(){
  open('花かご')
  a.bag.forEach((f,i)=>{
   const b=add(nameOf(f),()=>{S.selected=i;close();commit()},i===S.selected)
   b.style.borderLeft='12px solid '+f.color
  })
  if(!a.bag.length)note('花壇や丘で摘んだ花が入ります。')
  add('編むのをやめて花を戻す',()=>{
   a.bag.push(...a.draft);a.draft=[];S.history=[];commit();go(0)
  })
 }
 function remember(){
  if(S.history.length>=32)S.history.shift()
  S.history.push({draft:[...a.draft],bag:[...a.bag]})
 }
 function adjust(index,pos){
  if(!a.draft[index])return
  remember()
  if(pos)a.draft[index]={...a.draft[index],...pos}
  else{
   const [part]=a.draft.splice(index,1)
   a.bag.unshift(part);S.selected=0
  }
  refresh(pos?'挿し直しました':'花かごに戻しました')
 }
 function inspectFlower(i){
  open(nameOf(a.draft[i]))
  note('指で花を押さえたまま動かすと、好きな場所に挿し直せます。')
  add('この一輪をかごに戻す',()=>adjust(i,null),true)
  if(a.bag.length)add('ここに花を重ねる',()=>{
   close();placeFlower(a.draft[i].u,a.draft[i].d)
  })
 }
 function placeFlower(u,d,auto=false){
  if(a.draft.length>=48)return toast('一つの輪に48輪まで挿せます')
  if(!a.bag.length)return toast('かごに花がありません')
  remember()
  if(auto)fillRing()
  else insert(Math.min(S.selected,a.bag.length-1),u,d)
  S.selected=0;commit()
 }
 function actions(v){
  places.classList.toggle('editing',v===4&&S.edit)
  if(S.moving){tool('配置をやめる',()=>{S.moving=null;refresh()});return}
  if(v===0)tool('育つ木',tree)
  if(v===2)tool('種探し',()=>{
   if(a.searched===a.day)return toast('今日はもう探しました')
   a.searched=a.day;a.seeds.push(seedOf({k:a.day%3,color:['#e8b6ef','#91c3fa','#f79683'][a.day%3]}));commit();toast('種を見つけました')
  })
  if(v!==4)return
  if(S.edit){
   tool('かご '+a.bag.length,basket)
   tool('戻す',()=>{
    if(S.history.length)Object.assign(a,S.history.pop())
    else if(a.draft.length)a.bag.push(a.draft.pop())
    commit()
   })
   tool('おまかせ',()=>placeFlower(0,0,true))
   tool('完成',()=>finish(editModel()))
  }else if(!S.sample)tool('自分で編む',()=>preview(null,true))
  else if(S.sample.id){
   const w=S.sample
   if(w.kind<4){
    tool(S.old?'いまを見る':'完成した日',()=>preview((S.old?a.works:a.album).find(x=>x.id===w.id),false,!S.old))
    tool('PNG保存',()=>{
     open('画像の背景')
     add('古材の作業台',()=>{png(w);close()},true)
     add('背景を透明にする',()=>{png(w,true);close()})
    })
   }
   tool('詳細',()=>detail(a.works.find(x=>x.id===w.id)))
  }else{
   tool('戻る',recipes)
   tool('作る',()=>finish(S.sample))
  }
 }
 function inventory(tab=0){
  open('もちもの帳');active(3)
  const tabs=document.createElement('div');tabs.className='tabrow';page.append(tabs)
  ;['草花','素材','作品','家具','手帳','保存'].forEach((name,i)=>button(tabs,name,()=>inventory(i)).setAttribute('aria-pressed',i===tab))
  if(tab===0){
   note('種 '+a.seeds.length+'粒　摘んだ花 '+a.bag.length+'輪　編みかけ '+a.draft.length+'輪')
   add('花壇へ',()=>go(1));add('リースを編む',()=>preview(null,true))
   for(let f of a.bag)note(nameOf(f)+(a.day-f.at>12?'　ドライ':''))
  }else if(tab===1){
   note(woods.map((name,i)=>name+' '+a.wood[i]).join('　'))
   note('樹皮 '+a.bark+'枚　染料 '+a.dyes.length+'個')
   add('育つ木',tree)
  }else if(tab===5)backup()
  else{
   const list=tab===4?a.album:a.works.filter(w=>tab===2?w.kind<4:w.kind>=5)
   if(!list.length)note('まだ何もありません。')
   for(const w of list)add(titles[w.kind]+' No.'+w.id+'　'+dates(w.made),()=>tab===4?preview(w,false,true):detail(w))
   add('レシピ帳を開く',recipes)
  }
 }
 function backup(){
  note('このブラウザに自動保存します。別の端末へはファイルで移せます。')
  add('セーブを書き出す',()=>{
   let link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(a)],{type:'application/json'}))
   link.download='Hanacraft-'+a.day+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  })
  function replace(json){
   open('今の庭を置き換えますか')
   note('現在の庭は消えます。必要なら先に書き出してください。')
   add('置き換える',()=>{
    try{restore(json)}catch{return toast('このファイルは読み込めません')}
    Object.assign(S,{sample:null,old:false,moving:null,edit:false,history:[],selected:0})
    go(0);commit();toast('庭を開きました')
   },true)
  }
  add('セーブを読み込む',()=>{
   const input=document.createElement('input');input.type='file';input.accept='.json'
   input.onchange=async()=>{if(input.files[0])replace(await input.files[0].text())};input.click()
  })
  add('庭をリセットする',()=>replace(JSON.stringify(fresh())))
 }
 return {adjust,inspectFlower,recipes,inventory,tree,plot,collect,actions,place,placeFlower,slot,detail,editModel}
}
