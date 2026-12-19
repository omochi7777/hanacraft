import {state} from './life.js'
import {play,session} from './play.js'
import {brushes,icon} from './brush.js'
const $=s=>document.querySelector(s)
export function journal(change,tick,nav,commit,png){
 brushes()
 const sheet=$('#sheet'),shade=$('#shade'),page=$('#page'),places=$('#places')
 let location=0,focus,day,time,season,turn=0,timer,oldTime
 function toast(text){
  clearTimeout(timer);$('#msg').textContent=text
  timer=setTimeout(()=>$('#msg').textContent='',2200)
 }
 function button(parent,text,fn,style=''){
  const b=document.createElement('button');b.className=style;b.innerHTML=text;b.onclick=fn
  parent.append(b);return b
 }
 function note(text){const p=document.createElement('p');p.textContent=text;page.append(p)}
 function active(i){nav.forEach((b,j)=>b.setAttribute('aria-current',i===j))}
 function close(){
  sheet.hidden=shade.hidden=true
  for(let el of document.querySelectorAll('nav,header,#places'))el.inert=false
  active(location<3?0:Math.min(2,location-2));focus?.focus()
 }
 function open(title){
  $('#heading').textContent=title;page.replaceChildren()
  if(sheet.hidden)focus=document.activeElement
  for(let el of document.querySelectorAll('nav,header,#places'))el.inert=true
  sheet.hidden=shade.hidden=false;$('#close').focus();sheet.scrollTop=0
 }
 function go(i){close();change(i)}
 const game=play({open,button,note,toast,page,places,go,close,active,commit,png})
 const {recipes,inventory}=game
 nav.forEach((b,i)=>{
  b.insertAdjacentHTML('afterbegin',icon(i))
  b.onclick=[()=>{session.moving=null;change(0)},()=>{session.moving=null;change(3)},recipes,()=>inventory()][i]
 })
 $('#date').onclick=()=>{
  open('日めくり')
  let next='夏秋冬春'[season]
  note('次の'+next+'まで、あと'+(12-day%12)+'日。'+next+'の初日の朝に進みます。')
  const fading=state.plots.filter(p=>p&&p.age>0&&p.age<=12&&(season===2||p.age+12-day%12>12)).length
  if(fading)note('花壇の'+fading+'株が枯れます。枯れた後も種をとれます。')
  button(page,next+'を迎える',()=>{close();tick(true);toast(next+'になりました')},'action')
  button(page,'今の季節にとどまる',close)
 }
 $('#time').onclick=()=>{
  tick(false);toast(['新しい朝です','お昼になりました','夕暮れになりました','夜になりました'][time])
 }
 shade.onclick=$('#close').onclick=close
 sheet.onkeydown=e=>{
  if(e.key!=='Tab')return
  const list=sheet.querySelectorAll('button'),first=list[0],last=list[list.length-1]
  if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
  if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
 }
 function update(v,d,t,s){
  location=v;day=d;time=t;season=s
  document.body.classList.toggle('night',t===3)
  $('#year').textContent=(Math.floor(day/48)+1)+'年目'
  $('#day').innerHTML=(day%12+1)+'<small>日</small>'
  $('#season').textContent='春夏秋冬'[s]
  $('#season').style.setProperty('--stamp',['#a25857','#396e55','#a45528','#405e89'][s])
  $('#date').setAttribute('aria-label',$('#year').textContent+'春夏秋冬'[s]+(day%12+1)+'日、次の季節へ')
  $('#time').setAttribute('aria-label','朝昼夕夜'[t]+'、時間を進める')
  turn+=oldTime==null?t:(t-oldTime+4)%4;oldTime=t
  $('.dial b').style.rotate=turn*90+'deg'
  active(v<3?0:Math.min(2,v-2))
  
  places.dataset.view=v
  places.replaceChildren()
  if(v<3&&!session.moving)['家の前','花壇','花の丘'].forEach((label,i)=>{
   if(i!==v)button(places,label,()=>change(i))
  })
  game.actions(v)
 }
 return {update,close,toast,game,isOpen:()=>!sheet.hidden,slot:game.slot}
}
