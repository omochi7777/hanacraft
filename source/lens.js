import * as T from './vendor/three.js'

// Depth in world units. Each view keeps its interactive area inside the sharp band.
const bands=[
 [4.4,7.8,16,27], [1.6,3.5,6.6,14], [.85,2.45,6.5,22],
 [1.25,3.4,8.3,17], [0,1,12,18], [2.9,4.25,5.39,8.8]
]
export function lens(renderer,camera){
 const target=new T.WebGLRenderTarget(1,1,{
  colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
  samples:Math.min(2,renderer.capabilities.maxSamples)
 })
 // Alpha of the preview alone. Its mip levels provide soft silhouettes at
 // several scales, so even the gaps between chair spindles get a little light.
 const mask=new T.WebGLRenderTarget(1,1,{
  depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const size=new T.Vector2()
 const uniforms={
  silhouette:{value:mask.texture},glow:{value:0},
  photo:{value:target.texture},depthMap:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},band:{value:new T.Vector4()},
  roomCamera:{value:camera.matrixWorld},roomProjection:{value:camera.projectionMatrixInverse},
  daylight:{value:new T.Vector3()},beamColor:{value:new T.Color()},
  mist:{value:new T.Color()},strength:{value:0},indoor:{value:false},
  near:{value:camera.near},far:{value:camera.far}
 }
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;
   varying vec3 ray;
   uniform mat4 roomCamera,roomProjection;
   void main(){
    v=uv;
    ray=mat3(roomCamera)*(roomProjection*vec4(position.xy,1.,1.)).xyz;
    gl_Position=vec4(position.xy,0.,1.);
   }`,
  fragmentShader:`
   varying vec2 v;
   uniform sampler2D photo,depthMap,silhouette;
   uniform float glow;
   uniform vec4 band;
   uniform vec2 pixel;
   uniform vec3 mist;
   uniform bool indoor;
   varying vec3 ray;
   uniform mat4 roomCamera;
   uniform vec3 daylight,beamColor;
   uniform float near,far,strength;
   float distanceAt(vec2 p){
    float z=texture2D(depthMap,p).r;
    return near*far/(far-z*(far-near));
   }
   // Integrate just the air between the eye and the first visible surface.
   // Trace each sample back to the window, fading at the lintel and mullions.
   float shafts(float depth){
    vec3 eye=roomCamera[3].xyz;
    float dz=max(.001,-ray.z);
    float start=max(0.,(eye.z-5.)/dz);
    float end=min(depth,(eye.z+.13)/dz);
    if(end<=start)return 0.;
    float sum=0.;
    for(int i=0;i<12;i++){
     vec3 p=eye+ray*mix(start,end,(float(i)+.5)/12.);
     vec2 q=p.xy+(p.z+.13)*daylight.xy;
     float edge=min(2.23-abs(q.x),min(q.y-.43,5.21-q.y));
     vec2 cell=abs(fract((q-vec2(0.,.38))/vec2(1.13,1.21))-.5);
     float pane=1.-smoothstep(.32,.5,max(cell.x,cell.y));
     sum+=smoothstep(0.,.38,edge)*pane*(1.-smoothstep(.1,5.,p.z));
    }
    return sum*(end-start)/12.;
   }
   void main(){
    float d=distanceAt(v);
    float closeBlur=1.-smoothstep(band.x,band.y,d);
    float farBlur=smoothstep(band.z,band.w,d);
    float radius=closeBlur*4.6+farBlur*2.15;
    vec3 c=texture2D(photo,v).rgb;
    if(radius>.12){
     float weight=1.;
     vec2 delta=vec2(.36,0.);
     for(int i=0;i<16;i++){
      vec2 p=v+delta*sqrt(float(i)+1.)*.72*pixel*radius;
      // Stop blurred background colour bleeding across a sharp foreground edge.
      float w=1.-smoothstep(.12,.42,(d-distanceAt(p))/d);
      c+=texture2D(photo,p).rgb*w;weight+=w;
      delta=mat2(-.7374,.6755,-.6755,-.7374)*delta;
     }
     c/=weight;
    }
    float fog=indoor?smoothstep(10.,16.,d):smoothstep(band.z-1.,band.w,d);
    float veil=1.-smoothstep(.04,.48,abs(v.y-.54));
    c=mix(c,mist,strength*fog*(.38+.62*veil));
    if(indoor)c+=beamColor*daylight.z*shafts(d);
    if(glow>0.){
     float body=textureLod(silhouette,v,0.).a;
     float soft=textureLod(silhouette,v,glow).a;
     float wide=textureLod(silhouette,v,glow+1.35).a;
     float edge=textureLod(silhouette,v,glow-1.6).a;
     c=mix(c,vec3(1.,.936,.82),(.16*soft+.13*wide+.075*edge)*(1.-body));
     c*=1.+body*(.25+.48*(1.-soft));
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 const screen=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (scene,view,light,furniture)=>{
  if(view===4){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/innerWidth,1/innerHeight)
  uniforms.band.value.fromArray(bands[view])
  uniforms.indoor.value=view===3
  if(view===3){
   const {azimuth,slope,color,power}=scene.userData.windowLight
   uniforms.daylight.value.set(azimuth,slope,power*.004)
   uniforms.beamColor.value.copy(color)
  }
  uniforms.mist.value.copy(light.mist)
  uniforms.strength.value=light.mistPower
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  uniforms.glow.value=0
  if(view===5&&furniture){
   mask.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
   const alpha=renderer.getClearAlpha()
   renderer.setClearAlpha(0)
   renderer.setRenderTarget(mask)
   renderer.render(furniture,camera)
   renderer.setClearAlpha(alpha)
   uniforms.glow.value=Math.log2(Math.max(6,mask.height*.035))
  }
  renderer.setRenderTarget(null)
  renderer.render(screen,quadCam)
 }
}
