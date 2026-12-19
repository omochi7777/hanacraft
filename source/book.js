import {state,flowers,woods,palette,recipes,dates} from './life.js'
import {colorName} from './colors.js'
import {sizeOf,measure,timber} from './joinery.js'
import {desktop} from './desk.js'
import {paints,specimen} from './specimen.js'

const categories=['草花','木と恵み','花の作品','木工の家具']
const pigments=['#e5be6d','#90aa83','#dd9270','#94afb8']
const seasons='春夏秋冬'
const memos=['陽を受けると、細い花びらの影が重なる。','小さな花の真ん中に、金色の目がある。','花びらの先の切れ込みまで、そっと残す。']
const treeNotes=['花のあと、若葉が赤みを帯びる。','白い幹に、細い横筋が走る。','葉の縁は波打ち、実に小さな帽子。','葉を並べて、丸い実を包むように。','手のひらに似た葉を一枚はさんだ。','白い花がほどけ、やがて赤い実になる。']
const workNotes=['枝の重なりをたどって一周。','花瓶の口で茎を束ねる。','逆さに吊り、風にまかせる。','紙の上に季節を閉じ込めた。','一輪から移した色の記録。','腰かけて、庭を眺めたい。','背中に沿う木の線をなぞる。','木目が長く続く天板。','何をどの段に置こうか。','木陰でひと休みするために。','編み目からのぞく花の色。','指先に樹皮の手触りが残る。']

export function entries(a,type){
 const d=a.dex
 if(type===0){
  const list=palette.flatMap((colors,s)=>colors.map((color,k)=>{
   const record=d.plants.find(e=>e.k===k&&e.color===color)
   return {type,k,color,record,title:flowers[k],caption:seasons[s]+'の色',hint:s===3?'冬、雪の下で種を探してみよう。':seasons[s]+'の丘で揺れているかも。'}
  }))
  for(const e of d.plants)if(!list.some(p=>p.k===e.k&&p.color===e.color))
   list.push({type,k:e.k,color:e.color,record:e,title:flowers[e.k],caption:e.parents?'交配':'庭の色'})
  if(!d.plants.some(e=>e.parents))list.push({type,k:2,color:'#dc9fa5',title:'交配の花',caption:'交配',hint:'花壇で隣り合わせて咲かせ、種をとろう。'})
  return list
 }
 if(type===1)return woods.map((title,sp)=>({type,k:sp,title,sp,color:timber[sp],record:d.trees.find(e=>e.sp===sp),hint:'成木を伐ったら、切り株に苗を植えてみよう。'}))
 const list=[]
 for(let k=type===2?0:5;k<(type===2?5:12);k++){
  const title=recipes[k],works=a.works.filter(w=>w.kind===k)
  if(k===4&&d.dyes.length){
   for(const record of d.dyes)list.push({type,k,title,record,color:record.color})
  }else if(works.length){
   for(const w of works)list.push({type,k,title,w,record:{at:w.made},color:w.paint||(type===3?timber[w.sp]:w.parts[0]?.color)||timber[w.sp]})
  }else list.push({type,k,title,w:{kind:k,id:k+2,sp:0,made:0,parts:Array.from({length:7},(_,i)=>({k:i%3,color:palette[0][i%3],at:0,u:i*.9,d:1}))},
   color:'#ae7555',hint:type===2?'花を摘み、「つくる」で'+title+'を試そう。':k===11?'成木を伐って樹皮を集めよう。':'木でつくる手帳で'+title+'を選ぼう。'})
 }
 return list
}
function notes(item){
 const {type,k,w,record:e,color}=item
 if(!e)return ['発見の手がかり',item.hint]
 const lines=[(e.estimated?'復元した日　':type>=2?'作った日　':'出会った日　')+dates(e.at)]
 if(type===0&&e.parents)lines.push(...e.parents.map(p=>'親　'+flowers[p.k]+'・'+colorName(p.color)))
 if(type===3)lines.push((k===11?'樹皮':woods[w.sp])+'　'+sizeOf(w).label,'幅 × 奥行 × 高さ　'+measure(w))
 if(w?.parts.length)lines.push('花材 '+w.parts.length+'つ　'+Array.from(new Set(w.parts.map(f=>colorName(f.color)))).join('・'))
 if(type===1)lines.push('花枝・葉・実・樹皮')
 lines.push('覚え書き　'+[memos[k],treeNotes[k],workNotes[k],workNotes[k]][type])
 return lines
}
let album
export function openBook(preview){
 if(album?.open)return
 const dialog=album=document.createElement('dialog')
 dialog.id='herbarium';dialog.setAttribute('aria-label','標本帳')
 document.body.append(dialog)
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 dialog.append(canvas)
 const pictures=new Map()
 const groups=categories.map((_,i)=>entries(state,i))
 let group=0,page=0,current=null,start
 function picture(item){
  if(pictures.has(item))return pictures.get(item)
  const paper=document.createElement('canvas')
  paper.width=paper.height=540
  const g=paper.getContext('2d');g.scale(2.7,2.7);g.translate(100,100)
  specimen(g,item)
  if(!item.record){
   const data=g.getImageData(0,0,540,540),d=data.data
   for(let i=0;i<d.length;i+=4){
    const edge=Math.abs(d[i+3]-(d[i+19]||0))+Math.abs(d[i+3]-(d[i+8643]||0))
    d[i]=75;d[i+1]=63;d[i+2]=49;d[i+3]=Math.min(132,edge*.55+d[i+3]*.119)
   }
   g.putImageData(data,0,0)
  }
  if(pictures.size>=24)pictures.delete(pictures.keys().next().value)
  pictures.set(item,paper);return paper
 }
 function step(dir){
  if(current){current=null;draw();return}
  const spread=innerWidth>innerHeight*1.15?2:1
  const next=page+dir*spread
  if(next<0||next>=Math.ceil(groups[group].length/4)){
   group=(group+dir+4)%4
   page=dir>0?0:Math.floor((groups[group].length-1)/(4*spread))*spread
  }else page=next
  draw()
 }
 const close=()=>dialog.close()
 const back=()=>{if(current){current=null;draw()}else close()}
 function draw(){
  if(!dialog.open)return
  dialog.focus({preventScroll:true})
  dialog.querySelectorAll('button').forEach(b=>b.remove())
  const W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio||1,2)
  canvas.width=W*dpr;canvas.height=H*dpr
  const dual=W>H*1.15,spread=dual?2:1,half=dual?420:210
  page-=page%spread
  const scale=Math.min(W/(dual?1180:524),H/(dual?815:771))
  const ox=W*.5-(dual?0:16*scale),oy=H*.535
  // Cover the viewport with one continuous crop before applying the page transform.
  const desk=desktop()
  const cover=Math.max(canvas.width/desk.width,canvas.height/desk.height)
  const dw=desk.width*cover,dh=desk.height*cover
  c.drawImage(desk,(canvas.width-dw)/2,(canvas.height-dh)/2,dw,dh)
  c.setTransform(dpr*scale,0,0,dpr*scale,ox*dpr,oy*dpr)
  const {at,pen,oval,rect,r,wash,leaf}=paints(c,328)
  const ink='#543922',green='#42533a'
  function text(str,x,y,size=16,color=ink,font='Klee',max=390){
   c.fillStyle=color;c.font=size+'px '+font+',serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
  }
  function hit(name,x,y,w,h,fn){
   const b=document.createElement('button');b.setAttribute('aria-label',name)
   Object.assign(b.style,{left:ox+(x-w/2)*scale+'px',top:oy+(y-h/2)*scale+'px',width:w*scale+'px',height:h*scale+'px'})
   b.onclick=fn;dialog.append(b)
  }
  function raised(x,y,w,h,color,blur=12){
   c.save();c.shadowBlur=blur*scale*dpr;c.shadowOffsetY=blur*.56*scale*dpr;c.shadowColor='#210e06a3'
   rect(x,y,w,h,color);c.restore()
  }
  function tape(x,y,a,w=58,col='#d6af64a6'){
   at(x,y,a,()=>{
    rect(-w/2,-9,w,18,col)
    for(let i=0;i<24;i++)pen(-w/2+r()*w,-9,-w/2+r()*w,9,'#ffffd82e',.64)
   })
  }
  function filler(x,y,w,h){
   for(let i=0;i<Math.round(w*h*.046);i++)rect(x+r()*w,y+r()*h,r()*4+.4,.4+r(),i%3?'#69391910':'#ffffff57')
  }
  function button(label,x,y,w,fn){
   raised(x-w/2,y-21,w,42,'#eddbb5',6)
   pen(x-w/2+4,y+17,x+w/2-4,y+17,'#9c7548',.9,1)
   text(label,x,y,19,green,'Yuji')
   hit(label,x,y,w,48,fn)
  }
  raised(-half-17,-281,half*2+34,578,'#262821',26)
  rect(-half-12,-277,half*2+24,568,'#714b32')
  for(let j=0;j<4;j++){
   let y=-183+111*j
   at(half+18,y,j%2?.038:-.045,()=>{
    raised(-27,-52,61,104,pigments[j],6)
    if(group===j)rect(25,-48,4,96,'#fff3cf')
    const title=categories[j]
    for(let i=0;i<title.length;i++)text(title[i],12,(i-(title.length-1)/2)*18,17,'#32281e','Yuji')
   })
   if(!current)hit(categories[j],half+29,y,46,108,()=>{group=j;page=0;draw()})
  }
  const list=groups[group],pages=Math.ceil(list.length/4)
  for(let side=0;side<spread;side++){
   const origin=-half+side*420,idx=page+side
   at(origin,0,0,()=>{
    for(let j=6;j>=0;j--)rect(-3+r()*4,-269+j*2,421,544,j%2?'#b38c5a':'#f5ddb1')
    rect(0,-270,420,540,wash(0,0,420,0,'#caa975','#f8e7bf','#f8e8c3','#ffefca','#e3c491'))
    for(let i=0;i<35;i++)oval(r()*420,r()*525-262,r()*22,r()*22,'#905e2610')
    for(let i=0;i<35;i++)pen(23,-243+i*14,396,-243+i*14,'#98592022',.67,r()*1.8)
    if(idx>=pages){
     if(!current)hit('右のページ端',origin+406,0,28,513,()=>step(1))
     text('採集の覚え書き',211,-222,24,green,'Yuji')
     text('次の出会いのために。',210,155,17)
     for(let j=0;j<12;j++)leaf(206,80-j*13,68,j%2?.83:-.83)
     pen(206,112,206,-78,green,2)
     return
    }
    text(categories[group],208,-236,26,green,'Yuji')
    text('標本帳',69,-234,15);text((idx+1)+' / '+pages,351,-234,16)
    pen(32,-212,392,-212,'#905b38',1.1,2);pen(34,-209,389,-209,'#a97f54',.6)
    const items=list.slice(idx*4,idx*4+4)
    items.forEach((item,i)=>{
     const single=items.length===1,wide=items.length===3&&i===2
     const x=single||wide?210:123+174*(i%2),y=items.length<=2?10:-99+222*Math.floor(i/2)
     const w=single?306:163,h=single?364:items.length===2?281:195
     at(x,y,r()*.076-.038,()=>{
      raised(-w/2,-h/2,w,h,item.record?'#fff2ce':'#f5dfb3',5)
      for(let j=0;j<13;j++)pen(-w/2+7,-h/2+11+j*10,w/2-7,-h/2+11+j*10,'#93612d1b',.65)
      text('No. '+String(idx*4+i+1).padStart(2,'0'),-w/2+32,-h/2+19,12,'#846443')
      if(item.record){
       at(-w*.28,h*.124,-.12,()=>{
        rect(-22,-32,42,54,'#ce9b4b30')
        for(let j=0;j<8;j++)pen(-19,-24+j*5,13-r()*11,-24+j*5,'#5e362455',.55,.4)
        for(let j=0;j<5;j++)pen(-17+6*j,-26,-17+6*j,16,'#7b46233a',.5)
       })
      }
      const dim=Math.min(w-10,h-55)
      c.drawImage(picture(item),-dim/2,-dim/2-10,dim,dim)
      if(item.record){
       oval(w/2-21,-h/2+23,12,12,'#a0472f95')
       oval(w/2-21,-h/2+23,10,10,'#ffedca')
       text('採',w/2-21,-h/2+23,14,'#93442d','Yuji')
      }
      tape(-10,-h/2,.08-r()*.18)
      text(item.title,0,h/2-33,18,ink,'Yuji',w-7)
      text([item.caption,item.record?colorName(item.color):'未発見',item.w?.id&&item.record?'No.'+item.w.id:''].filter(Boolean).join('　'),0,h/2-12,14,green,'Klee',w-8)
     })
     if(!current)hit(item.title+' '+(idx*4+i+1),origin+x,y,w,h,()=>{current=item;draw()})
    })
    filler(0,-270,420,540)
    text('—  '+list.filter(e=>e.record).length+' 点 採集  —',210,249,14)
    if(!current){
     if(!side)hit('左のページ端',origin+14,0,28,513,()=>step(-1))
     if(side===spread-1)hit('右のページ端',origin+406,0,28,513,()=>step(1))
    }
   })
  }
  const spine=dual?0:-207
  for(let j=0;j<6;j++)at(spine,-186+68*j+(j>=3?32:0),0,()=>{
   for(let b of [-1,1])oval(b*16,2,6,8,'#392513')
   for(const [w,col,dy] of [[8,'#44281080',4],[7,'#513824',0],[4,'#c7b9a3',0],[1.6,'#fff9de',-1]]){
    c.beginPath();c.ellipse(0,dy,17,7,0,Math.PI,2*Math.PI);c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
  })
  if(!current){
   button('前の頁',-125,328,103,()=>step(-1))
   button('閉じる',0,328,103,close)
   button('次の頁',125,328,103,()=>step(1))
  }else{
   rect(-W/scale,-H/scale,W*2/scale,H*2/scale,'#201407a8')
   raised(-214,-302,428,595,'#f7e8c5',26);filler(-214,-302,428,595)
   tape(-9,-299,-.03,110)
   text(current.title,0,-261,27,green,'Yuji')
   pen(-178,-234,178,-234,'#815936',1,3)
   c.beginPath();c.arc(0,-100,119,0,2*Math.PI);c.fillStyle='#fff2d1';c.fill()
   c.lineWidth=6;c.strokeStyle=wash(-112,0,220,0,'#88602d','#e8ba58','#614122');c.stroke()
   pen(85,-13,149,51,'#593722',13)
   c.drawImage(picture(current),-108,-208,216,216)
   if(current.record){
    oval(-53,51,12,12,current.color)
    text(colorName(current.color),18,51,19)
   }
   notes(current).forEach((line,i)=>text(line,0,88+i*28,16,ink,'Klee',395))
   if(current.record&&(current.w||current.type===2&&current.k===4)){
    button('３Ｄで見る',-80,249,139,()=>{const w=current.w||{kind:4,sp:0,made:current.record.at,parts:[{color:current.color}],specimen:true}
     close();preview(w)})
    button('戻る',81,249,112,back)
   }else button('戻る',0,249,112,back)
  }
 }
 function key(e){
  if(!dialog.open)return
  e.stopImmediatePropagation()
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowLeft'?-1:1)
  if(e.key==='Escape'){e.preventDefault();back()}
 }
 let swiped=false
 dialog.onpointerdown=e=>{start=e.clientX;swiped=false}
 dialog.onpointerup=e=>{
  if(start!=null&&Math.abs(e.clientX-start)>47){
   swiped=true
   step(e.clientX<start?1:-1)
  }
  start=null
 }
 dialog.addEventListener('click',e=>{if(swiped){e.stopImmediatePropagation();swiped=false}},true)
 dialog.onpointercancel=()=>{start=null}
 addEventListener('keydown',key,true)
 dialog.onclose=()=>{removeEventListener('keydown',key,true);removeEventListener('resize',draw);dialog.remove()}
 dialog.showModal();addEventListener('resize',draw);draw()
 document.fonts.ready.then(draw)
}
