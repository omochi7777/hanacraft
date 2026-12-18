import {random} from './studio.js'
export function brushes(){
 const r=random(843)
 function texture(key,w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d');g.lineCap='round'
  draw(g,w,h)
  document.body.style.setProperty('--'+key,'url('+c.toDataURL()+')')
 }
 function stroke(g,x,y,len,size,col,alpha,bend){
  g.lineWidth=size;g.strokeStyle=col;g.globalAlpha=alpha
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+len*.5,y+bend,x+len,y+(r()-.5)*size*.8);g.stroke()
 }
 texture('fiber',190,190,g=>{
  for(let i=0;i<4900;i++)stroke(g,r()*190,r()*190,r()**5*12,.5+r()*1.4,i%3?'#683b17':'#fff',.018+r()*.052,r()*3)
 })
 for(let dark of [false,true])texture(dark?'inkwash':'wash',480,156,(g,w,h)=>{
  for(let i=0;i<100;i++){
   let x=30+r()*78
   stroke(g,x,34+r()*88,w-x-r()*69-32,12+r()*46,dark?'#242b22':i%2?'#96ad75':'#b5c98b',dark?.135:.064,(r()-.5)*34)
  }
 })
 texture('rule',640,9,g=>{for(let i=0;i<76;i++)stroke(g,r()*600,3+r()*2,r()*46,.5+r()*2,'#896349',.36,r()*3)})
 texture('cord',1600,28,g=>{
  for(let i=0;i<16;i++)stroke(g,0,2+r()*9,1600,2+r()*2,i%3?'#765738':'#eed5a1',.6,14)
  for(let i=0;i<1600;i+=6)stroke(g,i,5+28*(i/1600)*(1-i/1600),3,2,'#59381e',.47,7)
 })
}
const paths=[
 'M16 30Q21 19 13 11 M17 24Q3 24 3 16Q13 15 17 24 M18 21Q18 13 29 14Q29 21 18 21 M12 7C6 -3 3 8 8 10C0 14 9 19 12 13C18 21 22 12 16 10C24 5 15 1 12 7 M12 9l1 1',
 'M2 15L16 3L30 15 M6 14L6 28L26 28L26 14 M13 28L13 18L20 18L20 28 M21 7L21 3L25 3L25 11 M15 12a1.5 1.5 0 1 0 .1 0',
 'M8 24C-6 9 18 -5 26 11Q33 21 21 26 M6 17L2 13 M8 10L8 5 M20 7L24 3 M25 18L30 14 M14 24Q4 17 9 26L15 25Q23 19 21 27L15 25L11 31 M16 26L20 31 M10 20C5 10 22 4 23 16',
 'M3 14Q16 17 29 14L25 27Q15 29 7 27Z M9 14Q10 -5 20 14 M15 14Q24 -6 26 14 M5 19Q17 22 27 19 M7 23Q15 25 26 23 M11 16L12 27 M21 16L20 27'
]
export function icon(i){
 return '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+paths[i]+'"/><path d="'+paths[i]+'" opacity=".4" transform="translate(.65 .4)"/></svg>'
}
