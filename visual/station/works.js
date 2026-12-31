// Traced districts in the source plate's 1536 x 1024 coordinate system.
// The same map drives lighting, picking and the instrument display.
const districts=[
 [777,274,'M648 388L657 312 675 288 684 242 716 206 727 119 752 39 755 195 798 195 802 40 825 120 839 207 871 238 895 338 871 339 864 407 804 423 792 448 693 448 682 389Z'],
 [1137,256,'M989 330L990 212 1088 154 1097 205 1207 209 1215 168 1309 106 1317 174 1435 147 1426 195 1303 221 1205 320 1046 350Z'],
 [165,187,'M16 289L48 212 58 114 119 119 135 209 156 138 202 144 226 222 241 161 275 166 293 229 307 237 299 263 259 282 246 347 124 340 96 305Z'],
 [1408,375,'M1228 448L1259 311 1319 286 1331 237 1463 199 1519 229 1519 462 1480 473 1280 456Z'],
 [1098,497,'M977 572L999 450Q1017 423 1060 435L1083 453 1088 424Q1111 386 1162 412L1188 445 1171 513 1127 570 1117 622 1016 614Z'],
 [264,509,'M12 410L180 398 212 426 436 443 522 477 493 599 411 653 335 606 291 604 246 535 24 496Z'],
 [324,820,'M72 780Q94 655 204 631L314 609 427 649 468 703 460 806 412 864 354 901 245 885 116 849Z'],
 [1337,732,'M1102 805L1150 532 1209 541 1233 469 1489 479 1525 541 1526 869 1410 920 1222 855 1202 797 1183 811Z'],
 [376,351,'M288 348A89 92 0 1 0 466 348A89 92 0 1 0 288 348Z']
]
export function works(model){
 const mark=document.getElementById('mark')
 const outline=mark.querySelector('#outline')
 const tag=mark.querySelector('#tag')
 const link=mark.querySelector('#link')
 const paths=districts.map(d=>new Path2D(d[2]))
 // Compose the deck only when a construction threshold changes.
 const life=document.getElementById('life')
 const surface=document.createElement('canvas')
 surface.width=1536;surface.height=1024
 const ctx=surface.getContext('2d')
 const rock=new Image(),metal=new Image()
 let previous=''
 // Anchor points for the superstructure and width of each service gantry.
 const roofs=[[728,221,100],[1075,224,136],[70,160,142],[1342,269,135],[1056,459,97],[183,442,151],[204,669,154],[1258,532,167],[304,300,138]]
 function effect(kind,x,y,delay=0){
  const el=document.createElement('i')
  el.className=kind
  el.style.left=x/15.36+'%'
  el.style.top=y/10.24+'%'
  el.style.animationDelay=-delay+'s'
  life.append(el)
 }
 function gantry(i,rank){
  const [x,y,w]=roofs[i]
  ctx.save()
  ctx.translate(x,y)
  function bar(a,b,c,d,size,color){
   ctx.strokeStyle=color;ctx.lineWidth=size
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()
  }
  // Reinforced catwalk, lit service bays and progressively taller lattice masts.
  const h=Math.min(y-12,38+rank*23)
  for(const side of [0,w]){
   const top=side===0?h:h*.72
   bar(side,10,side,-top,12,'#111417')
   bar(side-4,6,side-4,-top,2,'#976f50')
   for(let k=0;k<top-12;k+=12)bar(side-5,-k,side+5,-k-10,2,'#625144')
   if(rank>=2){
    bar(side,-top,side,-top-23,3,'#211b19')
    effect('beacon',x+side,y-top-23,i*.46+side/100)
   }
  }
  bar(-9,-18,w+9,-18,20,'#171615')
  bar(-9,-28,w+9,-28,3,'#896548')
  for(let u=3;u<w;u+=11)bar(u,-17,u+5,-17,4,u%3?'#ffab57':'#584a3b')
  if(rank>=2){
   // Upper walkway with a narrow rail and work lights.
   ctx.save()
   ctx.transform(1,.28*h/w,0,1,0,-h)
   bar(-8,0,w+8,0,12,'#191a1b')
   bar(-8,-6,w+8,-6,2,'#bd9167')
   for(let j=6;j<w;j+=20)bar(j,-2,j+6,-2,3,'#ffc784')
   ctx.restore()
   bar(0,-h,w,-h*.72,3,'#17171a')
   bar(0,-h,w,-28,2,'#201c19')
   bar(w,-h*.72,0,-28,2,'#201c19')
  }
  if(rank>=3){
   const n=rank-1
   for(let j=1;j<=n;j++){
    const a=j*w/(n+1),b=-h*(.67+.21*Math.sin(j*8))
    bar(a,-29,a,b,14,'#191e22')
    bar(a-5,-29,a-5,b,3,'#8b7964')
    bar(a-7,b,a+7,b,4,'#ff9c49')
   }
   effect('steam',x+w*.48,y-h*.65,i)
  }
  if(rank>=4){
   // A canted relay dish breaks the skyline at the hundredth level.
   const a=w*.66,b=-h*.82-35
   bar(a,b,a,-h*.8,10,'#1c1a1a')
   bar(a-3,b,a-3,-h*.8,2,'#b67f56')
   ctx.translate(a,b)
   ctx.rotate(i%2?.45:-.45)
   ctx.fillStyle='#16191e'
   ctx.beginPath();ctx.arc(0,-36,40,.27,Math.PI-.27);ctx.fill()
   ctx.strokeStyle='#966843';ctx.lineWidth=2;ctx.stroke()
   bar(-38,-25,38,-25,3,'#b68b6b')
   bar(-29,-25,0,-54,2,'#4f4945')
   bar(29,-25,0,-54,2,'#4f4945')
   const tip=ctx.getTransform().transformPoint({x:0,y:-54})
   effect('beacon',tip.x,tip.y,i+.35)
  }
  ctx.restore()
 }
 // Each cut includes the wall, abutments and bridges behind its machinery.
 // Paint in build order so the nearer cut can conceal the previous foundation.
 const layers=[
  'M645 330L661 269 684 215 711 174 728 113 753 32 759 96 779 78 796 102 802 35 824 110 844 186 874 223 900 305 900 371 857 374 850 455 835 465 827 561 849 682 821 709 791 702 745 734 663 713 645 637 630 478 655 450Z',
  'M851 280L963 280 983 207 1095 145 1104 197 1207 210 1213 159 1315 98 1324 176 1536 73 1536 189 1395 225 1269 306 1200 326 1112 367 1102 493 1065 512 1057 657 1037 682 946 702 858 691 820 657 823 375Z',
  'M0 0H307L340 197 420 228 485 223 515 261 493 280 296 276 295 425 320 477 275 553 240 590 133 564 0 601Z',
  'M1010 351L1190 311 1301 210 1536 118 1536 566 1451 588 1401 573 1309 583 1173 567 1094 606 1030 528Z',
  'M539 518L625 488 629 454 852 454 879 483 883 449 944 431 983 340 1197 332 1223 519 1162 549 1149 733 1069 798 910 824 751 812 540 735Z',
  'M0 371L289 379 323 437 481 437 503 390 544 403 546 454 599 463 628 520 614 764 465 749 340 628 176 620 0 687Z',
  'M0 508L209 528 330 607 442 628 530 714 885 722 1070 737 1110 1024H0Z',
  'M985 735L1058 709 1096 563 1155 462 1190 450 1536 458V1024H1010Z',
  'M242 383L245 245 455 238 493 257 517 253 531 274 694 266 701 448 661 477 655 682 602 727 516 714 472 687 380 685 292 632 278 473 237 448Z'
 ].map(d=>new Path2D(d))
 function reactor(){
  // Recess the illuminated fusion core inside the turbine beside the siphon.
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(385,355,42,45,0,0,2*Math.PI)
  ctx.clip()
  ctx.drawImage(metal,250,745,164,173,341,310,90,93)
  ctx.restore()
  const halo=ctx.createRadialGradient(385,355,4,385,355,100)
  halo.addColorStop(0,'#b1fffb')
  halo.addColorStop(.38,'#00dffc66')
  halo.addColorStop(1,'#00aeca00')
  ctx.fillStyle=halo
  ctx.fillRect(285,255,200,200)
  effect('steam vent',421,398,1)
 }
 // The source is a finished station. Expose retaining walls at the
 // construction edge until the nearer platforms and tanks cover them.
 function abutment(d){
  ctx.save()
  const path=new Path2D(d)
  ctx.clip(path)
  ctx.fillStyle='#19191b'
  ctx.fill(path)
  for(let x=0;x<1536;x+=166){
   ctx.drawImage(metal,885+(x/166%3)*30,495,132,218,x,365,167,375)
  }
  const shade=ctx.createLinearGradient(0,369,0,701)
  shade.addColorStop(0,'#15121444')
  shade.addColorStop(1,'#0e0a09be')
  ctx.fillStyle=shade
  ctx.fill(path)
  ctx.restore()
 }
 function compose(){
  const ranks=model.levels.map((n,i)=>n?model.stage(i):-1)
  const key=ranks.join()
  if(previous===key||!rock.naturalWidth||!metal.naturalWidth)return
  previous=key
  life.replaceChildren()
  if(!ctx)return
  ctx.drawImage(rock,0,0)
  for(const i of model.order){
   if(ranks[i]<0)break
   ctx.save()
   ctx.clip(layers[i])
   ctx.drawImage(metal,0,0)
   if(i===0)abutment('M620 459H868V750H620Z')
   if(i===8)abutment('M202 380L285 380 324 435 481 438 492 396 550 407 549 468 626 482 633 741 207 741Z')
   if(i===1||i===3)abutment('M946 372L1198 366 1210 446 1536 465V718H946Z')
   if(i===2)abutment('M0 375H310V605H0Z')
   // The nearest rock ledges hide the footings until their sites are developed.
   if(i===0||i===1||i===2||i===3||i===8){
    ctx.clip(new Path2D('M0 480L96 478 163 503 231 494 299 550 351 551 365 589 437 600 456 636 534 631 581 670 653 678 693 649 773 668 802 683 877 676 924 637 1030 609 1103 599 1168 539 1241 535 1277 512 1354 547 1442 532 1536 494V1024H0Z'))
    ctx.drawImage(rock,0,0)
   }
   ctx.restore()
   if(i===8)reactor()
   const [x,y]=roofs[i]
   effect('beacon',x,y,i*.61)
   if(ranks[i]>0)gantry(i,ranks[i])
  }
  if(ranks[2]>=0)for(const x of [86,173,255])effect('steam',x,110+x*.19,x/47)
  if(ranks[6]>=0)effect('steam vent',364,853,2)
  if(ranks[0]>=0)effect('shuttle',0,122)
  if(ranks[8]>=0)effect('shuttle distant',0,58)
  if(ranks[5]>=0)effect('tram',0,557)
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
  outline.setAttribute('d',districts[i][2])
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
  surface,get online(){return model.levels[0]>0},
  motion(){life.classList.toggle('paused',this.paused)},
  async prepare(){
   rock.src='basalt.png';metal.src='foundry.png'
   await Promise.all([rock.decode(),metal.decode()])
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
   if(model.index===null){this.light.set(0,0,0);return}
   if(model.spark)model.track(position(model.index))
   const [x,y]=districts[model.index]
   this.light.set(x/1536,1-y/1024,pulse+.45*charge)
  }
 }
 return view
}
