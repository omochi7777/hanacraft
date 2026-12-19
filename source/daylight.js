import {Color,Vector3} from './vendor/three.js'
import {windowLight} from './interior.js'

// One endpoint describes every time-dependent effect, including the lens and particles.
export function daylight(view,season,time){
 const night=time===3,evening=time===2,room=view===3,shop=view===5
 const color=values=>new Color(values[time])
 const background=color([0xb7d3e2,0xa0caea,0xca9e99,0x293650])
 if(season===3&&!night)background.lerp(new Color(0xd8e4ee),.46)
 if(room&&!night)background.lerp(new Color(evening?0xffc392:0xc8e1f3),.52)
 if(view===4)background.set([0xa68c72,0xcbb498,0xa97959,0x463938][time])
 const sky=color([0xf5f2ff,0xffffff,0xffc6bf,0x354460])
 if(season===3)sky.lerp(new Color(0xcbd6e1),night?.04:.32)
 const x=view===2?-22:0
 const light={
  background,sky,fog:background.clone(),
  ambient:color([0xeceefe,0xf3f9ff,0xe1d8fa,0xabbffc]),
  ambientPower:[1.46,1.61,1.33,.56][time]*(room?.84:1),
  rimPower:night?.15:.52,
  sun:color([0xffe3c6,0xfff2d8,0xffae84,0x9fb5ff]),
  sunPower:[2.17,2.42,2.02,.45][time],
  position:new Vector3(x+(time===0?-7:7),[6,12,4,9][time],7),
  glass:new Color(night||evening?0xffbe79:0x7198b3),
  emission:new Color(0xffab57),emissionPower:night?2:evening?1.1:.04,
  lamp:night?1:evening?.76:season===3&&room?.34:.04,
  mist:color([0xd6e4ef,0xd3e1e6,0xf4c8bf,0x455471]),
  mistPower:[.18,.105,.15,.09][time]*(shop?.28:season===3?1.24:1),
  dusk:evening?1:0,night:night?1:0,smoke:season===3||time>=2?1:0
 }
 if(room){
  const {azimuth,slope,tint,power}=windowLight(season,time)
  light.position.set(azimuth*10,1+slope*10,-8)
  light.sun.set(tint);light.sunPower=power
  light.rimPower=night?.2:.65
 }
 if(shop){
  light.fog.set([0xbf9b73,0xc7ab88,0xa96a43,0x313649][time])
  light.position.set(9,[5,9,3,6][time],4)
  light.sunPower=[3.3,3.65,3.25,.24][time]
  light.ambientPower=[1.38,1.48,.98,.52][time]
  light.rimPower=night?.29:.72
  light.emission.set([0xffddab,0xcbeafa,0xff9554,0x576f99][time])
  light.emissionPower=night?.42:1.04
 }
 return light
}

// The start is the last frame actually shown, even if another tap interrupted a fade.
export function crossfade(from,to,start,duration=1800){
 const frame={}
 const fields=Object.keys(to)
 for(const key of fields)if(typeof to[key]!=='number')frame[key]=to[key].clone()
 return now=>{
  const t=Math.max(0,(now-start)/duration)
  if(t>=1)return to
  const u=t*t*(3-2*t)
  for(const key of fields){
   if(typeof to[key]==='number')frame[key]=from[key]+(to[key]-from[key])*u
   else frame[key].copy(from[key]).lerp(to[key],u)
  }
  return frame
 }
}
