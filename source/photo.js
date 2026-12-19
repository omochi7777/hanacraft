// Capture the live scene before WebGL releases its drawing buffer.
export function printView(canvas,grain,day,time,view,dusk){
 const photo=document.createElement('canvas')
 const w=photo.width=canvas.width,h=photo.height=canvas.height
 const c=photo.getContext('2d')
 c.drawImage(canvas,0,0)
 if(dusk>0){
  const glow=c.createLinearGradient(0,0,w,h*.56)
  glow.addColorStop(0,'rgba(255,175,122,'+(.149*dusk)+')');glow.addColorStop(.56,'#ffaf7a00')
  c.fillStyle=glow;c.fillRect(0,0,w,h)
 }
 c.save();c.scale(w,h)
 const vignette=c.createRadialGradient(.48,.42,.28,.48,.42,.78)
 vignette.addColorStop(0,'#251a2400');vignette.addColorStop(1,'#251a244a')
 c.fillStyle=vignette;c.fillRect(0,0,1,1);c.restore()
 c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h)
 const link=document.createElement('a')
 link.download=['にわ','花壇','花の丘','へや','作業台','木工房'][view]+'-'+(Math.floor(day/48)+1)+'年目'+'春夏秋冬'[Math.floor(day/12)%4]+(day%12+1)+'日-'+'朝昼夕夜'[time]+'.png'
 link.href=photo.toDataURL();link.click()
}
