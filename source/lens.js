import * as T from './vendor/three.js'

// Depth in world units. Each view keeps its interactive area inside the sharp band.
const bands=[
 [4.4,7.8,16,27], [1.6,3.5,6.6,14], [.85,2.45,6.5,22],
 [1.25,3.4,8.3,17], [0,1,12,18]
]
export function lens(renderer,camera){
 const target=new T.WebGLRenderTarget(1,1,{
  colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
  samples:Math.min(2,renderer.capabilities.maxSamples)
 })
 const size=new T.Vector2()
 const uniforms={
  photo:{value:target.texture},depthMap:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},band:{value:new T.Vector4()},
  mist:{value:new T.Color()},strength:{value:0},indoor:{value:false},
  near:{value:camera.near},far:{value:camera.far}
 }
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 v;
   uniform sampler2D photo,depthMap;
   uniform vec4 band;
   uniform vec2 pixel;
   uniform vec3 mist;
   uniform bool indoor;
   uniform float near,far,strength;
   float distanceAt(vec2 p){
    float z=texture2D(depthMap,p).r;
    return near*far/(far-z*(far-near));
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
    float fog=indoor?smoothstep(8.4,14.,d):smoothstep(band.z-1.,band.w,d);
    float veil=1.-smoothstep(.04,.48,abs(v.y-.54));
    c=mix(c,mist,strength*fog*(.38+.62*veil));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 const screen=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (scene,view,time,season)=>{
  if(view===4){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/innerWidth,1/innerHeight)
  uniforms.band.value.fromArray(bands[view])
  uniforms.indoor.value=view===3
  uniforms.mist.value.set([0xd6e4ef,0xd3e1e6,0xf4c8bf,0x455471][time])
  uniforms.strength.value=[.18,.105,.15,.09][time]*(season===3?1.24:1)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,quadCam)
 }
}
