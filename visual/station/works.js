// Traced districts in the source plate's 1536 x 1024 coordinate system.
// The same map drives lighting, picking and the instrument display.
const districts=[
 [777,274,'M648 388L657 312 675 288 684 242 716 206 727 119 752 39 755 195 798 195 802 40 825 120 839 207 871 238 895 338 871 339 864 407 804 423 792 448 693 448 682 389Z'],
 [1137,256,'M989 330L990 212 1088 154 1097 205 1207 209 1215 168 1309 106 1317 174 1435 147 1426 195 1303 221 1205 320 1046 350Z'],
 [376,351,'M288 348A89 92 0 1 0 466 348A89 92 0 1 0 288 348Z'],
 [165,187,'M16 289L48 212 58 114 119 119 135 209 156 138 202 144 226 222 241 161 275 166 293 229 307 237 299 263 259 282 246 347 124 340 96 305Z'],
 [1408,375,'M1228 448L1259 311 1319 286 1331 237 1463 199 1519 229 1519 462 1480 473 1280 456Z'],
 [1098,497,'M977 572L999 450Q1017 423 1060 435L1083 453 1088 424Q1111 386 1162 412L1188 445 1171 513 1127 570 1117 622 1016 614Z'],
 [264,509,'M12 410L180 398 212 426 436 443 522 477 493 599 411 653 335 606 291 604 246 535 24 496Z'],
 [1337,732,'M1102 805L1150 532 1209 541 1233 469 1489 479 1525 541 1526 869 1410 920 1222 855 1202 797 1183 811Z'],
 [324,820,'M72 780Q94 655 204 631L314 609 427 649 468 703 460 806 412 864 354 901 245 885 116 849Z']
]
export function works(model){
 const mark=document.getElementById('mark')
 const outline=mark.querySelector('#outline')
 const tag=mark.querySelector('#tag')
 const link=mark.querySelector('#link')
 const paths=districts.map(d=>new Path2D(d[2]))
 const picker=document.createElement('canvas').getContext('2d')
 const pins=districts.map(([x,y],i)=>{
  const pin=document.createElement('span')
  pin.className='pin'
  pin.style.left=100*x/1536+'%'
  pin.style.top=100*y/1024+'%'
  mark.append(pin)
  return pin
 })
 let width,height,depth,vessel,departure=-1e5
 function position(i){
  const [x,y]=districts[i]
  return {x:x*width/1536,y:y*depth/1024+height-depth}
 }
 function trace(){
  const i=model.index,p=position(i)
  pins.forEach((pin,j)=>pin.classList.toggle('active',j===i))
  outline.setAttribute('d',districts[i][2])
  tag.textContent='0'+(i+1)+'  /  '+model.name+'  ·  '+model.level
  const rect=tag.getBoundingClientRect(),right=p.x<=width*.51
  const tx=right?width-rect.width-13:13
  const sy=p.y-height+depth,ty=-rect.height-9
  tag.style.transform='translate('+tx+'px,'+ty+'px)'
  const endX=right?tx:tx+rect.width,endY=ty+rect.height*.5
  link.setAttribute('viewBox','0 0 '+width+' '+depth)
  link.firstElementChild.setAttribute('points',p.x+','+sy+' '+(p.x+(right?1:-1)*Math.min(Math.abs(endX-p.x)*.5,26))+','+endY+' '+endX+','+endY)
  model.track(p)
 }
 const view={
  paused:false,intensity:.74,refresh(){},
  stats(fps){document.getElementById('fps').textContent=fps?fps+' FPS':'Paused'},
  layout(w,h,center,r,base,scale){
   width=w;height=h;depth=base/.902
   this.hole={x:w/2,y:h-center,r}
   this.center={x:w/2,y:h-base,scale}
   mark.hidden=false
   mark.style.height=depth+'px'
   trace()
  },
  hit(x,y){
   if(!width)return
   const dx=x/width*1536,dy=(y-height+depth)/depth*1024
   const index=paths.findIndex(path=>picker?.isPointInPath(path,dx,dy))
   if(index!==-1)return model.select(index)
   if(Math.hypot(x-this.hole.x,y-this.hole.y)<this.hole.r*1.17)return model.abyss()
   const d=districts.map((_,j)=>{const p=position(j);return Math.hypot(x-p.x,y-p.y)})
   if(Math.min(...d)<32)model.select(d.indexOf(Math.min(...d)))
  },
  focus(){
   if(!width)return
   trace()
   if(!this.paused)outline.animate([{opacity:.28},{opacity:1}],{duration:260})
   this.refresh()
  },
  mount({T,rig,group,part,blocks,trim,graphite,steel,glowTex}){
   const ice=new T.MeshBasicMaterial({color:0xb8f2ff}),orange=new T.MeshBasicMaterial({color:0xff771f})
   function glow(g,x,y,z,color,size){
    const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color}))
    sp.scale.set(size,size,1);sp.position.set(x,y,z);g.add(sp);return sp
   }
   glow(rig,0,0,0,0xff8543,46)
   glow(rig,0,0,0,0xffddb0,13)
   // Departure preview leaves the lower dock, then banks toward the photon ring.
   vessel=group(rig)
   blocks(vessel,add=>{
    add(trim,0,0,0,3.8,2.9,13)
    add(graphite,0,1,0,3,2,7)
    add(ice,0,1.2,-3,2.6,1.5,1.5)
    for(const side of [-1,1]){
     add(steel,side*3,0,2,5,.95,5,0,-side*.42)
     add(graphite,side*4,0,3,1.9,2,7)
     add(orange,side*4,0,1,2.2,2.1,1)
     add(ice,side*4,0,7,1.5,1.5,1.2)
     glow(vessel,side*4,0,8,0x58dfff,10)
    }
   })
   vessel.visible=false
   const route=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()])
   this.launch=()=>{
    const top=(this.hole.y-this.center.y)/-this.center.scale/.827
    route.points[0].set(-20,-57,32)
    route.points[1].set(-37,9,28)
    route.points[2].set(-39,top*.63,12)
    route.points[3].set(0,top,0)
    departure=performance.now()
    model.notice('Kestrel · Launching')
    this.refresh()
   }
   this.depart=now=>{
    const f=(now-departure)/3600
    vessel.visible=f<1
    if(!vessel.visible)return
    const k=f*f*.6+f*.4
    vessel.position.copy(route.getPoint(k))
    vessel.lookAt(vessel.localToWorld(new T.Vector3(0,0,0)).sub(route.getTangent(k)))
    vessel.scale.setScalar(Math.min(1.5,(1-f)*3))
    if(this.paused)this.refresh()
   }
  },
  frame(t,camera,paused){
   const now=performance.now()
   this.depart(now)
   const pulse=paused?0:Math.max(0,1-(now-model.impact)/760)
   const charge=model.charging&&!paused ? .5+.5*Math.sin(now*.016):0
   this.intensity=Math.min(1,.49+.31*model.power+.25*pulse+.16*charge)
   if(model.spark)model.track(position(model.index))
   const [x,y]=districts[model.index]
   this.light.set(x/1536,1-y/1024,pulse+.45*charge)
  }
 }
 return view
}
