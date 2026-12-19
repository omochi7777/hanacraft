import {paints} from './specimen.js'
import {PI} from './studio.js'

let desk
export function desktop(){
 if(desk)return desk
 desk=document.createElement('canvas');desk.width=1800;desk.height=1200
 const c=desk.getContext('2d'),{at,rect,oval,pen,leaf,bloom,stem,wash,r}=paints(c,1516)
 const gold=(x,w)=>wash(x,0,w,0,'#533722','#c09450','#f4d781','#755226','#cda45a','#422219')
 function shadow(b=22){c.shadowBlur=b;c.shadowColor='#160e05d9';c.shadowOffsetY=b*.53;c.shadowOffsetX=b*.32}
 function clean(){c.shadowColor='transparent'}
 for(let i=0;i<10;i++){
  let y=i*120
  rect(0,y,1800,120,wash(0,y,0,120,'#392419','#93603b','#855131','#ad794e','#64412b','#352014'))
  for(let j=0;j<1700;j++){
   let x=r()*1900-400,v=y+r()*116
   pen(x,v,x+r()*540,v+2,r()<.5?'#220c0933':'#ffd29118',.3+r()*2.6,7*Math.sin(v*.13))
  }
  for(let j=0;j<4;j++){
   let x=r()*1800,v=y+46+r()*21
   for(let d=0;d<15;d++)oval(x,v,d*6,d*.96,'#4c271317')
  }
 }
 // Collectors' drawers and engraved label holders.
 shadow();rect(497,-70,824,245,'#241812');clean()
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)at(505+162*i,j*82-4,0,()=>{
  rect(0,0,158,79,wash(0,0,0,79,'#80542e','#472b1d','#281914','#704226'))
  rect(43,23,72,36,gold(43,72));rect(48,27,62,26,'#c8ad73')
  for(let u=0;u<14;u++)pen(59+u*3,45,63+u*3,36+r()*7,'#624028',.76)
  oval(79,56,11,7,'#25160f');oval(77,52,8,6,'#ad8046')
 })
 function card(x,y,a,k){
  at(x,y,a,()=>{
   shadow(9);rect(-78,-98,156,196,'#e6c993');clean()
   rect(-71,-92,141,180,'#efe0b8')
   for(let i=0;i<14;i++)pen(-67,-72+i*11,65,-72+i*11,'#956f4342')
   stem(-7,63,113,10,k,['#eee7c5','#5675ae','#b15230'][k])
   rect(27,33,38,38,'#aa513433');oval(42,49,13,13,'#b4553749')
  })
 }
 for(let i=0;i<15;i++)card(260+i*100,1143+r()*108,r()-.6,i%3)
 card(1268,281,-.29,1);card(682,235,.18,0);card(224,688,.17,2);card(1565,812,-.22,1)
 function bottle(x,y,a,col,flowers){
  at(x,y,a,()=>{
   shadow();oval(7,0,64,18,'#2c190e');clean()
   const glass=wash(-57,0,114,0,'#211910ea',col,'#faf0b486',col,'#2a1c0ae3')
   rect(-58,-127,116,126,glass);oval(0,-125,58,23,glass);oval(0,-1,58,19,glass)
   rect(-35,-169,70,41,glass);oval(0,-168,41,14,glass);oval(0,-170,34,11,'#21190be6')
   pen(-48,-116,-48,-18,'#fffddac7',4,4);pen(45,-115,46,-76,'#fff7c788',5)
   if(!flowers){
    rect(-31,-199,62,30,'#865529');oval(0,-199,31,11,'#d3a261')
    rect(-44,-94,88,58,'#cdb587');rect(-38,-89,76,46,'#eee0b3')
    bloom(0,-65,18,0,'#ce8e36')
   }else for(let j=0;j<flowers;j++){
    let u=r()*172-86,v=-184-r()*117
    pen((r()-.5)*62,-12,0,-167,'#455021af',3);pen(0,-167,u,v,'#747335',2)
    leaf(u*.53,-171+(v+171)*.5,54,j%2?1:-1)
    bloom(u,v,j%3?10+r()*7:31,0,'#fffced')
   }
  })
 }
 bottle(479,312,-.075,'#415124dd',0)
 bottle(1135,292,.086,'#76867494',13)
 bottle(1341,314,.07,'#c95c0be3',0)
 bottle(317,403,-.05,'#8792659a',14)
 at(209,66,.16,()=>{
  shadow();oval(0,0,155,147,'#ac986e');clean();oval(0,-18,144,124,'#392b19')
  for(let i=0;i<38;i++)leaf(0,0,83+r()*202,r()*PI*2,i%2?'#59622a':'#3c5928',.194)
 })
 for(let i=0;i<4;i++)at(1580,230-i*41,.09*r(),()=>{
  shadow();rect(-159,-104,318,211,i===3?'#28374c':'#48281d');clean()
  rect(-152,104,306,31,'#b69a6a')
  for(let u=0;u<13;u++)pen(-151,105+u*2,150,105+u*2,'#61411fa3')
  for(let j of [-1,1])rect(j*135,-95,3,188,'#bea368')
  oval(0,-12,37,39,'#b09551');oval(0,-12,32,34,'#293942');leaf(0,6,43,.31,'#c8aa68')
 })
 at(251,581,.64,()=>{
  shadow();rect(-12,84,24,202,gold(-12,24));oval(0,0,101,101,gold(-97,194));clean()
  oval(0,0,89,89,'#442816');oval(0,0,84,84,wash(-62,-90,132,180,'#fff8ddaa','#55402d9a','#c0894f'))
  pen(-54,-39,5,-68,'#fffad9ac',6,-15);rect(-17,113,34,166,'#34241d')
 })
 oval(201,927,119,104,'#33211b');oval(201,923,110,95,'#d6c198');oval(201,923,96,82,'#856642')
 for(let i=0;i<157;i++){let a=r()*6.28,l=Math.sqrt(r())*75;oval(201+l*Math.cos(a),920+l*Math.sin(a),11,5,i%3?'#dda039':'#bc5521',r()*PI)}
 for(let i=0;i<2;i++)at(1489+i*84,591,.25-i*.51,()=>{
  shadow(8);rect(0,-90,25,362,i?'#252236':gold(0,25));clean()
  for(let y of [-68,11,237])rect(-2,y,29,8,gold(-2,29))
  for(let j=0;j<18;j++)rect(j*.68,272+j*3,25-j*1.36,4,'#d7af6a')
 })
 for(let [x,y] of [[354,431],[1611,898]])at(x,y,.2,()=>{
  shadow();rect(-45,-31,90,62,'#1b1614');clean()
  for(let j of [-1,1]){
   pen(-32,28*j,41,28*j,'#b0a189',4)
   pen(-29,23*j,-113,11*j,'#d4cbba',4)
  }
  pen(-113,11,-113,-11,'#d4cbba',4)
 })
 rect(0,0,1800,1200,wash(0,0,730,1200,'#170f0bbe','#23150a28','#43210c05','#25140bb0'))
 for(let i=0;i<145;i++){
  const x=r()*1800,y=r()*1200
  at(x,y,-.77,()=>{
   c.scale(1,.29)
   const light=c.createRadialGradient(0,0,1,0,0,33+r()*95)
   light.addColorStop(0,i%3?'#ffdb783e':'#180e1346');light.addColorStop(1,'transparent')
   rect(-145,-145,290,290,light)
  })
 }
 for(let i=0;i<117000;i++)rect(r()*1800,r()*1200,1+r()*3,1,i%2?'#fff2be19':'#2e0f0c24')
 return desk
}
