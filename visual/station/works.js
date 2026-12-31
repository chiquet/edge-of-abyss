// Image space is shared by the artwork, hologram, hit testing and lighting.
// The reactor is the last production ID but the second construction site.
const districts=[
 [920,338,'M646 438L661 354 696 317 772 289 794 253 819 237 832 210Q920 186 1016 211L1041 248 1058 275 1118 276 1122 258 1222 255 1221 441 1127 458 1037 444 963 461 796 452 731 464Z'],
 [992,681,'M783 775L802 674 831 662 842 607 899 581 1038 597 1091 632 1536 777 1536 866 1112 750 1010 764 990 883 908 909 814 878Z'],
 [259,743,'M45 875L58 720 99 707 111 651 146 626 144 563 195 561 215 637 286 651 305 611 340 612 356 672 404 676 404 653 439 654 464 766 529 812 525 934 352 964 226 985 90 942Z'],
 [163,322,'M0 371L20 314 29 267 118 257 120 230 207 248 249 268 256 236 305 223 335 275 342 337 373 350 370 380 303 372 263 351 198 370 154 392 0 378Z'],
 [518,344,'M399 387L408 345 449 335 467 291 504 289 526 301 575 300 579 327 627 339 635 389 552 398 425 393Z'],
 [1395,233,'M1236 320L1254 238 1286 217 1312 183 1360 182 1385 147 1536 145 1536 247 1434 304 1294 340Z'],
 [1321,519,'M1189 590L1194 553 1231 524 1265 425 1301 411 1342 420 1355 402 1380 407 1390 455 1463 461 1491 551 1494 592 1416 621 1275 609Z'],
 [244,448,'M41 493L94 391 160 398 185 376 217 356 288 350 354 399 384 454 407 496 394 532 247 554 121 526Z']
]
// Independent cuts of the same locked camera view. No drawn-on hardware.
const regions=[
 'M631 472L641 287 756 257 787 122 1067 124 1073 241 1228 245 1228 403 1171 466 1057 490 789 488Z',
 'M753 925L759 663 828 635 850 559 999 565 1190 613 1291 621 1320 700 1536 761V921Z',
 'M0 565L140 557 385 547 541 676 542 1005H0Z',
 'M0 0H384V383L347 384 299 354 215 353 178 390 0 393Z',
 'M382 0H646V379L592 406 389 411Z',
 'M1231 0H1536V381L1469 389 1230 352Z',
 'M1184 562L1234 478 1237 356 1456 373 1536 337V693L1301 673 1294 617 1184 599Z',
 'M23 395L173 388 207 338 300 332 352 384 404 421 415 539 276 547 126 551 22 516Z'
].map(d=>new Path2D(d))
const paths=districts.map(d=>new Path2D(d[2]))
const plates=['basalt.png','collector.png','outpost.png','intake.png','complex.png','retrofit.png','heavy.png']
export function works(model,assets=plates){
 const mark=document.getElementById('mark')
 const outline=mark.querySelector('#outline')
 const tag=mark.querySelector('#tag')
 const link=mark.querySelector('#link')
 const life=document.getElementById('life')
 const surface=document.createElement('canvas')
 surface.width=1536;surface.height=1024
 const ctx=surface.getContext('2d')
 const images=plates.map(()=>new Image())
 const raised=new Path2D('M801 255V147H1052V255Z')
 let previous='',aperture=216
 function effect(kind,x,y,delay=0){
  const el=document.createElement('i')
  el.className=kind
  el.style.left=x/15.36+'%'
  el.style.top=y/10.24+'%'
  el.style.animationDelay=-delay+'s'
  life.append(el)
 }
 function paint(image,path){
  ctx.save()
  ctx.clip(path)
  ctx.drawImage(images[image],0,0)
  ctx.restore()
 }
 function compose(){
  if(!ctx||!images.every(img=>img.naturalWidth))return
  const levels=model.levels
  const tiers=levels.map(n=>n>=100?2:n>=25?1:n?0:-1)
  const key=tiers.join()+'|'+levels.map(n=>Number(n>1000)).join('')
  if(previous===key)return
  previous=key
  mark.dataset.tiers=tiers.join()
  const count=levels.filter(Boolean).length
  // Construction plates 1, 2 and 4 share the original canyon geometry.
  // Plate 3 includes the separator. Until step four, reveal only its right bank.
  const base=count===8?4:count>=4?3:Math.min(count,2)
  ctx.drawImage(images[base],0,0)
  if(count===3)paint(3,new Path2D('M697 532H1536V1024H698Z'))
  if(count>4&&count<8){
   for(const i of model.order.slice(4,count))paint(4,regions[i])
  }
  for(const i of model.order)if(tiers[i]>0)paint(4+tiers[i],regions[i])
  aperture=tiers[0]>0?166:216
  life.replaceChildren()
  if(count>=1){effect('shuttle',0,108);effect('beacon',1045,480)}
  if(count>=2){effect('shuttle distant',0,50);effect('beacon',440,467,1.2)}
  if(count>=3)effect('beacon',1092,622,.7)
  if(count>=4)effect('beacon',486,779,1.6)
  if(count>=5){effect('steam',280,254,1);effect('beacon',49,253,.5)}
  if(count>=6)effect('steam vent',510,301,2)
  if(count>=7)effect('beacon',1497,128,1.1)
  if(count>=8)effect('beacon',1484,494,.3)
  levels.forEach((n,i)=>{if(n>1000)effect("prestige",districts[i][0],districts[i][1])})
  view.upload?.()
 }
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
  const i=model.index
  pins.forEach((pin,j)=>pin.hidden=!model.levels[j]&&j!==i)
  mark.hidden=i===null
  if(i===null)return
  const p=position(i)
  pins.forEach((pin,j)=>pin.classList.toggle('active',j===i))
  const silhouette=districts[i][2]
  outline.setAttribute('d',i===0&&aperture===166?silhouette.replace('832 210Q920 186 1016 211','811 159Q923 137 1041 159'):silhouette)
  tag.textContent='0'+(model.order.indexOf(i)+1)+'  /  '+model.name+'  ·  '+model.level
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
  position,surface,get inlet(){return {x:width*(920/1536-.5),y:depth*(.098-aperture/1024)}},get production(){return model.power},get online(){return model.levels[0]>0},
  motion(){life.classList.toggle('paused',this.paused)},
  async prepare(){
   await Promise.all(images.map((image,i)=>{
    image.src=assets[i]
    return image.decode()
   }))
   compose()
  },
  paused:false,intensity:.74,refresh(){},
  stats(fps){document.getElementById('fps').textContent=fps?fps+' FPS':'Paused'},
  layout(w,h,center,r,base,scale){
   width=w;height=h;depth=base/.902
   this.hole={x:w/2,y:h-center,r}
   this.center={x:w/2,y:h-base,scale}
   life.style.height=depth+'px'
   surface.style.height=depth+'px'
   mark.style.height=depth+'px'
   trace()
  },
  hit(x,y){
   if(!width)return
   const dx=x/width*1536,dy=(y-height+depth)/depth*1024
   if(!mark.hidden){
    const marker=pins.findIndex((pin,j)=>model.levels[j]&&Math.hypot(x-position(j).x,y-position(j).y)<8)
    if(marker>=0)return model.select(marker)
   }
   if(aperture===166&&ctx?.isPointInPath(raised,dx,dy))return model.select(0)
   const index=model.order.findLast(i=>model.levels[i]&&ctx?.isPointInPath(paths[i],dx,dy))
   if(index!==undefined)return model.select(index)
   if(!ctx){
    const pin=pins.findIndex((_,j)=>model.levels[j]&&Math.hypot(x-position(j).x,y-position(j).y)<16)
    if(pin>=0)return model.select(pin)
   }
   if(model.index!==null)return model.clear()
   if(Math.hypot(x-this.hole.x,y-this.hole.y)<this.hole.r*1.17)return model.abyss()
  },
  focus(){
   compose()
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
   const focus=group(rig)
   glow(focus,0,0,0,0xff8543,40)
   glow(focus,0,0,0,0xffddb0,11)
   this.aim=point=>focus.position.copy(point)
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
   this.intensity=Math.min(1,.43+.54*model.power+.25*pulse+.16*charge)
   if(model.index===null){this.light.set(0,0,0);return}
   if(model.spark)model.track(position(model.index))
   const [x,y]=districts[model.index]
   this.light.set(x/1536,1-y/1024,pulse+.45*charge)
  }
 }
 return view
}
