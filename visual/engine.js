import * as T from './three.module.min.js'
import {vertexShader,fragmentShader} from './sky.js'

export async function startView(station=null){
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),main=document.querySelector('main')
const stages=[
 ['The Harvest','Kinetic siphon','255,151,56','#ffac5e',[1,.36,.071],[1,.86,.34]],
 ['The Crown','Radiation array','255,58,54','#ff6562',[1,.046,.026],[1,.285,.18]],
 ['The Communion','Occult conduit','181,93,255','#c59aff',[.51,.105,1],[.87,.43,1]]
]
const buttons=[...document.querySelectorAll('nav button')]
const TAU=Math.PI*2, V=(...a)=>new T.Vector3(...a)
let phase=0,amount=.72,gain=amount,t=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let seed=83738
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function texture(){
 const n=512,bytes=new Uint8Array(n*n)
 // Smooth, tileable value noise. GPU mipmaps limit shimmer on narrow bands.
 const table=Float32Array.from({length:64*64},rand)
 function sample(x,y){return table[(x&63)+((y&63)<<6)]}
 function fade(x){return x*x*(3-2*x)}
 for(let i=0;i<n*n;i++){
  const x=i%n/8,y=(i>>9)/8,a=x|0,b=y|0,u=fade(x-a),v=fade(y-b)
  bytes[i]=255*((1-v)*((1-u)*sample(a,b)+u*sample(a+1,b))+v*((1-u)*sample(a,b+1)+u*sample(a+1,b+1)))
 }
 const tex=new T.DataTexture(bytes,n,n,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function glowMap(){
 const data=new Uint8Array(128*128*4)
 for(let i=0;i<data.length/4;i++){
  const r=Math.hypot(i%128-63.5,(i>>7)-63.5)/64
  data.set([255,255,255,Math.min(255,255*(Math.exp(-5*r)+.56*Math.exp(-35*r*r))*(1-r*.7))],i*4)
 }
 const tex=new T.DataTexture(data,128,128);tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.autoClear=false
const world=new T.Scene(),sky=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,5000)
camera.position.set(0,station?680:320,1000);camera.lookAt(0,0,0)
const deck=station ? new T.CanvasTexture(station.surface) : await new T.TextureLoader().loadAsync(new URL('./deck.png',import.meta.url).href)
const uniforms={size:new T.Vector2(),layout0:new T.Vector4(),time:0,gain,phase,tint:new T.Vector3(),hot:new T.Vector3(),grain:texture(),deck}
if(station){uniforms.target=station.light=V();station.upload=()=>{deck.needsUpdate=true}}
const u=Object.fromEntries(Object.entries(uniforms).map(([key,value])=>[key,{value}]))
sky.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:station?{FOUNDRY:1}:{},uniforms:u,vertexShader,fragmentShader,depthWrite:false,depthTest:false})))
const source=new T.PointLight(0xff9632,12000,200,1.7),rim=new T.DirectionalLight(0xffca8a,3.6)
rim.position.set(-3,6,-3)
world.add(source,rim,new T.HemisphereLight(0xe1edff,0x504446,1.35))
const key=new T.DirectionalLight(0xffc898,1.35);key.position.set(-6,2,3);world.add(key)
const glowTex=glowMap(),box=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0)
const steel=new T.MeshStandardMaterial({color:0x77777e,metalness:.48,roughness:.56})
const trim=new T.MeshStandardMaterial({color:0xd1bd9d,metalness:.36,roughness:.35})
const graphite=new T.MeshStandardMaterial({color:0x302c30,metalness:.56,roughness:.64})
const lit=new T.MeshBasicMaterial(),white=new T.MeshBasicMaterial({color:0xfff3db})
const mirror=new T.MeshStandardMaterial({color:0x8f96ae,metalness:.67,roughness:.25})
let rig,rotors=[],streams=[],glows=[],rocks,fragments,heart,scale,sourceY,radius
const part=(root,geo,mat,x=0,y=0,z=0)=>{
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m
}
function group(root,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);root.add(g);return g
}
function halo(root,pos,size,ratio=1,core=false){
 const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:core?0xffe6c9:stages[phase][3]}))
 m.position.copy(pos);m.scale.set(size,size*ratio,1);root.add(m);glows.push(m);return m
}
// Static details on each rotating subassembly share one draw call per material.
function blocks(root,build){
 const bins=new Map(),node=new T.Object3D()
 build((mat,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  node.position.set(x,y,z);node.rotation.set(rx,ry,rz,"YXZ");node.scale.set(w,h,d);node.updateMatrix()
  if(!bins.has(mat))bins.set(mat,[])
  bins.get(mat).push(node.matrix.clone())
 })
 for(const [mat,items] of bins){
  const mesh=new T.InstancedMesh(box,mat,items.length)
  items.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));root.add(mesh)
 }
}
function collar(parent,y,r,h,speed,segments=40){
 const g=group(parent,0,y);rotors.push([g,speed])
 part(g,new T.CylinderGeometry(r,r*1.02,h,72,1,true),graphite)
 for(const side of [-1,1])part(g,new T.TorusGeometry(r,.53,6,96),lit,0,side*h*.45).rotation.x=Math.PI/2
 blocks(g,add=>{
  for(let i=0;i<segments;i++){
   const a=i*TAU/segments,k=Math.sin(a),j=Math.cos(a),w=TAU*r/segments
   const put=(mat,rad,up,width,height,d)=>add(mat,k*rad,up,j*rad,width,height,d,0,a)
   put(i%4===0?trim:steel,r+.35,0,w*.89,h*.78,2.4)
   put(graphite,r+1.6,0,w*.69,h*.43,.5)
   put(i%5?lit:white,r+1.93,0,w*(i%3?.35:.6),.44,.28)
   if(!(i%4))put(graphite,r+2,0,.84,h*1.3,2.2)
   for(let n=0;n<3;n++)put(rand()>.65?steel:graphite,r-(2+n*1.5),h*.23,w*(.36+rand()*.6),h*(.44+rand()*.7),1.6)
  }
 })
 return g
}
function spires(count,h,r,flared){
 blocks(rig,add=>{
  for(let i=0;i<count;i++){
   const a=(i+.5)*TAU/count,x=Math.sin(a),z=Math.cos(a)
   for(let j=0;j<22;j++){
    const f=j/22,d=r+(flared?f*f*26:-f*f*13),w=8.5*(1-f*.82)
    add(j%5===0?graphite:steel,x*d,6+f*h,z*d,w,h/20,w*.7,0,a)
    add(j%6?trim:graphite,x*(d+w*.36),6+f*h,z*(d+w*.36),w*.68,h/23,.6,0,a)
    add(lit,x*(d-w*.4),6+f*h,z*(d-w*.4),.7,h/19,1,0,a)
    if(j%3===0)add(lit,x*(d+w*.42),6+f*h,z*(d+w*.42),w*.55,.35,.5,0,a)
   }
  }
 })
}
function buildMachine(){
 const color=stages[phase][3]
 source.color.set(color);lit.color.set(color);rim.color.set(color);key.color.set(color).lerp(new T.Color(0xffffff),.48)
 collar(rig,2,39,5,.06,60)
 collar(rig,8,31,7,-.09)
 collar(rig,14,22,5,.22)
 if(!phase){
  part(rig,new T.CylinderGeometry(1.1,2.7,39,18),lit,0,35)
  for(let k=0;k<3;k++)halo(rig,V(0,27+k*11,0),46,.46)
  spires(4,23,27,false)
  for(let n=0;n<4;n++)collar(rig,20+11*n,16-n*2,4,(n%2?1:-1)*(.34+.14*n),20)
  heart=V(0,55,0)
 }else if(phase===1){
  spires(6,34,22,true)
  const fan=group(rig,0,15);rotors.push([fan,.065])
  blocks(fan,add=>{
   for(let i=0;i<16;i++){
    const a=TAU*i/16,x=Math.sin(a),z=Math.cos(a)
    for(let j=0;j<8;j++){
     const r=22+5*j,h=j*2.8+j*j*.19
     add(mirror,r*x,h,r*z,r*.35,.95,6.95,-.49-j*.05,a,0)
     add(lit,r*x,h+.92,r*z,.58,.29,7.4,-.49-j*.05,a,0)
     if(j===7)add(lit,r*x,h+2.85,r*z,r*.36,.65,.7,0,a,0)
     add(graphite,r*x,h+.74,r*z,r*.34,.28,.35,0,a,0)
     add(steel,r*x,h-1.5,r*z,1.8,1.8,7.5,-.49-j*.05,a,0)
    }
   }
  })
  collar(rig,25,13,15,-.14,24);heart=V(0,53,0)
 }else{
  spires(6,61,29,false)
  for(let j=0;j<3;j++){
   const g=group(rig,0,54);g.rotation.x=.55+j*.82
   part(g,new T.TorusGeometry(20+j*4,.62,5,96),trim)
   part(g,new T.TorusGeometry(19+j*4,.18,4,96),lit)
   rotors.push([g,.21+j*.09,'z'])
   blocks(g,add=>{
    for(let n=0;n<60;n++){
     const a=TAU*n/60,r=20+j*4
     add(n%5?lit:trim,r*Math.sin(a),r*Math.cos(a),0,.43,n%5?1.2:4,.6,0,0,-a)
    }
   })
  }
  heart=V(0,54,0)
 }
 source.position.copy(heart)
 part(rig,new T.SphereGeometry(phase===2?6:3,24,16),white,...heart.toArray())
 halo(rig,heart,96);halo(rig,heart,120,.075,true);halo(rig,heart,30,1,true)
 halo(rig,V(0,19,3),88,.41)
}
// Ribbons follow a three-dimensional path. Animated intensity travels from the disk to the receiver.
const ribbonShader=`
varying vec2 st;
uniform vec3 hue;
uniform float flow,pulse,power,weight;
void main(){
 float d=abs(st.x);
 float packet=sin(st.y*49.-flow*9.+pulse)*.24+.78;
 float streak=pow(max(0.,cos(st.y*21.-flow*5.+pulse)),9.);
 vec3 c=hue*(exp(-4.*d)*.42+exp(-19.*d)*1.12)+vec3(1.,.87,.78)*exp(-48.*d)*.78;
 float alpha=power*weight*(packet+.6*streak)*smoothstep(0.,.13,st.y);
 gl_FragColor=vec4(c,alpha);
}`
const seg=84
function stream(index,count){
 const geometry=new T.BufferGeometry(),data=new Float32Array((seg+1)*6),uv=[],ids=[]
 for(let i=0;i<=seg;i++){
  uv.push(-1,i/seg,1,i/seg)
  const j=i*2
  if(i)ids.push(j-2,j-1,j,j,j-1,j+1)
 }
 geometry.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(ids)
 const mat=new T.ShaderMaterial({
  uniforms:{hue:u.tint,power:u.gain,flow:{value:0},pulse:{value:index*2},weight:{value:index===0?1.6:.84}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:ribbonShader,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const mesh=part(rig,geometry,mat);mesh.frustumCulled=false
 streams.push({index,count,data,mesh})
}
// Each inlet follows the disk tilt. Tributaries join the main channel
// at different heights, sharing the same tangent at the junction.
const inlets=[.97,-1.06,1.63,-1.83,.52,-.61,2.12]
const strength=new Float32Array(inlets.length)
let throughput=0,activeInlets=-1
function feed(dt){
 const target=station.production
 throughput=paused||!station.online?target:throughput+(target-throughput)*(1-Math.exp(-dt*2.6))
 strength[0]=1
 let active=station.online?1:0
 for(let i=1;i<inlets.length;i++){
  strength[i]=T.MathUtils.smoothstep(throughput,.14+(i-1)*.14,.29+(i-1)*.14)
  if(strength[i]>.001)active++
 }
 if(active!==activeInlets){
  activeInlets=active
  canvas.dataset.inlets=active
  canvas.setAttribute('aria-label',active?'Matter station · '+active+' active siphon inlet'+(active===1?'':'s'):'Bare surface')
 }
}
const pos=V(),other=V(),axis=V()
function path(v,f,i,count){
 const j=i?((i%2?1:-1)*Math.ceil(i/2)):0,a=i*TAU/count
 const fade=1-f,bend=Math.sin(f*Math.PI),r=radius
 let x,y,z
 if(station){
  const fork=i ? .69+.053*(i%4):0
  const spread=i ? 1-T.MathUtils.smoothstep(f,0,fork):0
  const offset=inlets[i]-inlets[0]
  const curl=spread*Math.sin(f*5.1)
  x=heart.x*f*f+r*(.97*fade-.71*bend+.18*Math.sin(f*TAU)+offset*spread+curl*(.32+.09*Math.sin(t*1.3+i))*j)
  y=sourceY*(1-f*f*.24-f*.76)+heart.y*f+r*(.15*(.97*fade+offset*spread)-.26*bend+.044*j*curl)
  z=bend*(13*Math.cos(f*4)+j*spread*3)
 }else if(phase===0){
  x=r*(fade*.97-.83*bend+.15*Math.sin(f*TAU))+bend*j*2.8*Math.sin(f*8+t*2+i)
  y=sourceY*(1-f*f*.24-f*.76)+heart.y*f+r*(.095*fade-.27*bend)
  z=bend*(16*Math.cos(f*4)+j*2)
 }else if(phase===1){
  x=r*j*.225*fade
  y=(sourceY-r*(.14-j*.043))*fade+heart.y*f
  z=Math.sin(a)*bend*12
 }else{
  x=r*fade*(i?Math.cos(a)*.78:0)+bend*(19*Math.sin(f*6+t*.72+i)+7*Math.cos(f*16-t*1.2+a))
  y=(sourceY+r*.67*Math.sin(a))*fade+heart.y*f
  z=bend*20*Math.cos(a+t+f*6)
 }
 return v.set(x,y,z)
}
function flow(){
 for(const {index:i,count,data,mesh} of streams){
  if(station){
   mesh.visible=strength[i]>.001
   if(!mesh.visible)continue
   mesh.material.uniforms.weight.value=i?strength[i]*.96:1.67
  }
  for(let k=0;k<=seg;k++){
   const f=k/seg
   path(pos,f,i,count);path(other,f+.001,i,count)
   axis.set((other.y-pos.y)*.952-(other.z-pos.z)*.305,pos.x-other.x,0).normalize()
   const width=station ? (i?6:10)*(gain+.45)*(1.08-.41*f)*(i?1-T.MathUtils.smoothstep(f,.47,.81):1)
    :(i?(phase===1?4:5):12)*(gain+.45)*(.65+.42*(1-f))
   for(let n=0;n<2;n++){
    const o=k*6+n*3,w=n?-width:width
    data[o]=pos.x+axis.x*w;data[o+1]=pos.y+axis.y*w;data[o+2]=pos.z
   }
  }
  mesh.geometry.attributes.position.needsUpdate=true
  mesh.material.uniforms.flow.value=t
 }
}
const count=480,particles=Array.from({length:count},()=>[rand(),rand(),rand(),rand()])
const node=new T.Object3D()
function debris(){
 const n=Math.floor(count*gain)
 fragments.count=n;rocks.count=phase?0:Math.floor(n*.14)
 for(let k=0;k<n;k++){
  const [offset,speed,phi,dist]=particles[k],f=(offset+t*(.12+.19*speed))%1
  const inlet=k%streams.length
  path(node.position,f,station&&dist>strength[inlet]?0:inlet,streams.length)
  const radius=(3+dist*9)*(1-f)**.6
  node.position.x+=radius*Math.cos(phi*TAU+f*9)
  node.position.z+=radius*Math.sin(phi*TAU+f*9)
  const s=Math.min(1,f*10,(1-f)*15)*(.14+dist*.38)
  node.rotation.set(phi+t,t*speed*3,f*6);node.scale.setScalar(s);node.updateMatrix()
  fragments.setMatrixAt(k,node.matrix)
  if(k<rocks.count){
   node.scale.set(s*5,s*3,s*4);node.updateMatrix();rocks.setMatrixAt(k,node.matrix)
  }
 }
 rocks.instanceMatrix.needsUpdate=true;fragments.instanceMatrix.needsUpdate=true
}
const grainMat=new T.MeshBasicMaterial({color:0xfff1da})
function change(id){
 phase=id
 const [title,name,rgb,color,tint,hot]=stages[id]
 document.documentElement.style.setProperty('--c',color);document.documentElement.style.setProperty('--tone',rgb)
 if(!station){
 $('era').textContent='0'+(id+1)+' / '+title;$('name').textContent=name
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===id))
 }
 if(rig){
  world.remove(rig);rig.traverse(m=>{
   if(m.isInstancedMesh)m.dispose()
   if(m.isMesh&&m.geometry!==box&&m.geometry!==rock)m.geometry.dispose()
   if(m.isSprite||m.material?.isShaderMaterial)m.material.dispose()
  })
 }
 u.phase.value=id;u.tint.value.fromArray(tint);u.hot.value.fromArray(hot)
 rig=group(world);rotors=[];glows=[];streams=[]
 if(station){
  heart=V()
  station.mount({T,rig,group,part,blocks,steel,graphite,trim,glowTex})
 }else buildMachine()
 const n=station?inlets.length:[5,9,11][id]
 for(let i=0;i<n;i++)stream(i,n)
 rocks=new T.InstancedMesh(rock,steel,count)
 fragments=new T.InstancedMesh(box,grainMat,count)
 rocks.frustumCulled=fragments.frustumCulled=false
 rig.add(rocks,fragments)
 resize()
}
let ratio=Math.min(1.6,devicePixelRatio),dirty=true
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const pad=Math.min(w*.5625,h*.86)
 scale=station?Math.min(w/231,h/316):Math.min(w/198,h/265)
 const base=station ? .902*Math.min(h*.55,Math.max(h*.445,w/1.5)):Math.min(h*.173,pad*.36)
 const center=h*(station ? .705:.65),r=Math.min(w*.273,h*(station ? .159:.199))
 if(station)station.layout(w,h,center,r,base,scale)
 u.size.value.set(w,h);u.layout0.value.set(w*.5,center,r,base)
 radius=r/scale;sourceY=(center-base)/scale/(station ? .82693:.95242)
 rig.scale.setScalar(scale)
 camera.left=-w/2;camera.right=w/2;camera.top=h-base;camera.bottom=-base
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(ratio,Math.sqrt(1850000/(w*h))))
 renderer.setSize(w,h,false);dirty=true
}
function tick(){
 if(station){
  rig.visible=station.online
  const inlet=station.inlet
  heart.set(inlet.x/scale,inlet.y/(scale*.82693),0)
  station.aim(heart)
  station.frame(t,camera,paused)
  source.position.copy(heart)
 }
 u.time.value=t;u.gain.value=gain
 for(const [g,speed,axis='y'] of rotors)g.rotation[axis]=t*speed
 source.intensity=(120+10080*gain)*(1+.08*Math.sin(t*9))*scale**1.7
 source.distance=170*scale
 lit.color.set(stages[phase][3]).multiplyScalar(.065+gain*1.3)
 for(const m of glows)m.material.opacity=(.025+gain*1.24)*(.94+.06*Math.sin(t*8))
 flow();debris()
 renderer.clear();renderer.render(sky,camera);renderer.render(world,camera)
}
let last=0,frames=0,stamp=0,fps=0
function updateStats(){
 if(station){station.stats(paused?0:fps);return}
 $('stats').textContent=paused?'Still':fps?fps+' FPS':'FPS'
 $('readout').textContent='WebGL 2 · '+canvas.width+' × '+canvas.height+'\n'+(paused?'paused':fps+' fps')+' · adaptive quality\n'+(fragments.count+rocks.count)+' particles'
}
function animate(now){
 requestAnimationFrame(animate)
 if(document.hidden||paused&&!dirty)return
 if(!dirty&&now-last<1000/60-.65)return
 const dt=Math.min(.1,(now-last)/1000);last=now;dirty=false
 if(station){feed(dt);amount=station.intensity}
 if(!paused)t+=dt*(.31+gain*.93)
 gain=paused?amount:gain+(amount-gain)*Math.min(1,dt*8)
 tick();frames++
 if(paused||(!station&&!$('readout').hidden))updateStats()
 if(!stamp)stamp=now
 if(now-stamp>1400){
  fps=Math.round(frames*1000/(now-stamp))
  updateStats()
  if(stamp&&!paused){
   const next=fps<22?Math.max(.78,ratio*.82):fps>=40?Math.min(devicePixelRatio,1.8,ratio*1.08):ratio
   if(Math.abs(next-ratio)>.01){ratio=next;resize()}
  }
  stamp=now;frames=0
 }
}
function pauseUI(){
 if(station){station.paused=paused;station.motion();dirty=true;stamp=frames=0;return}
 $('symbol').setAttribute('d',paused?'M8 5L18 12L8 19Z':'M9 6v12m6-12v12')
 $('pause').setAttribute('aria-label',paused?'Play motion':'Pause motion')
 $('stats').textContent=paused?'Still':'FPS';dirty=true;stamp=frames=0
}
if(station){
 station.refresh=()=>{dirty=true}
 station.pause=()=>{paused=!paused;pauseUI()}
}else{
buttons.forEach((b,i)=>b.onclick=()=>change(i))
$('amount').oninput=e=>{
 amount=e.target.value/100;$('value').textContent=e.target.value+'%'
 e.target.style.setProperty('--p',$('value').textContent);dirty=true
}
$('pause').onclick=()=>{paused=!paused;pauseUI()}
$('clean').onclick=()=>{$('clean').setAttribute('aria-pressed',main.classList.toggle('clear'))}
$('stats').onclick=()=>{$('readout').hidden=!$('readout').hidden;$('stats').setAttribute('aria-expanded',!$('readout').hidden)}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&main.classList.contains('clear'))$('clean').click()})
}
document.addEventListener('visibilitychange',()=>{last=stamp=frames=0})
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();paused=true;pauseUI()
 $('loading').textContent='Graphics interrupted · Restoring…';$('loading').hidden=false
})
canvas.addEventListener('webglcontextrestored',()=>{resize();$('loading').hidden=true})
new ResizeObserver(resize).observe($('stage'))
change(0);pauseUI();if(station){throughput=station.production;feed(0)}tick();$('loading').hidden=true;requestAnimationFrame(animate)
}
