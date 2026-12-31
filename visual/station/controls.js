import {startView} from '../engine.js'
import {works} from './works.js'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const list=['Kinetic siphon','Magnetic intake','Mass separator','Plasma refinery','Molecular forge','Compression plant','Atomic assembler','Fusion reactor']
// Production IDs and costs stay stable. The reactor is a non-producing facility.
const order=[0,7,1,2,3,4,5,6]
const frontier=()=>order.find(i=>!levels[i])
const unlocked=i=>!!levels[i]||i===frontier()
const presets=[Array(list.length).fill(0),[10,0,0,0,0,0,0,1],[24,99,9,24,9,24,9,24]]
const sites=presets.map(levels=>levels.slice())
let site=location.hash==='#zero'?0:location.hash==='#outpost'?1:2
let levels=sites[site]
const rates=[3,5,7,12,15,28,52]
const milestones=[10,25,50,100,250,500,750,1000]
const comparison=[1,25,100]
let study=location.hash==='#tiers'
if(study)levels=Array(list.length).fill(1)
function previewTier(index){
 study=true
 $('milestone').value=index
 const n=comparison[+$('milestone').value]
 levels=Array(list.length).fill(n)
 impact=-1000
 select(null)
}
$('milestone').oninput=e=>previewTier(e.target.value)
$('done').onclick=()=>{study=false;levels=sites[site];select(null)}
const fmt=n=>new Intl.NumberFormat('en',{notation:'compact',maximumSignificantDigits:3}).format(n)
const next=i=>milestones.find(n=>n>levels[i])??levels[i]+250
const yieldAt=(i,n)=>rates[i]*n*2**milestones.filter(m=>m<=n).length*100
const income=()=>rates.reduce((total,_,i)=>total+yieldAt(i,levels[i]),0)*bonus
const tier=i=>milestones.filter(n=>levels[i]>=n).length
const cost=(i,n)=>Math.round(1800000*(1+i*.06)*(1+levels[i]/300)*n)
let funds=1.42e9,matter=128,bonus=1,current=null,sheet='',hold=null,gesture=null,impact=-1000
const model={
 get levels(){return levels},clear:()=>select(null),
 get name(){return list[current]},get level(){return levels[current]},
 get index(){return current},get charging(){return !!hold},get impact(){return impact},
 get power(){return Math.min(1,Math.log1p(income()/6000)/Math.log1p(12e6/6000))},
 notice(msg){
  const pop=$('pop')
  pop.textContent=msg
  pop.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:1200})
 },
 order,select,abyss:()=>open('abyss'),
 track(p){

  if(model.spark){
   const box=$('actions').getBoundingClientRect()
   for(let i=0;i<model.spark;i++){
    const dot=document.createElement('i')
    dot.className='spark'
    const x=box.x-$('stage').getBoundingClientRect().left+box.width*(model.spark===4 ? .15:.63),y=box.y+25
    const place=(x,y)=>'translate('+x+'px,'+y+'px)'
    $('stage').append(dot)
    dot.animate([{transform:place(x,y)},{transform:place((x+p.x)/2+Math.sin(i*4)*65,(y+p.y)/2-45)},{transform:place(p.x,p.y),opacity:.5}],{duration:370,delay:i*9,easing:'ease-in'}).onfinish=()=>dot.remove()
   }
   model.spark=0
  }

 }
}
const view=works(model)
function update(){
 $('balance').textContent=fmt(funds)
 $('rate').textContent='+'+fmt(income())+'/s'
 $('matterCount').textContent=fmt(matter)
 document.querySelectorAll('[data-buy]').forEach(b=>b.disabled=study||cost(+b.dataset.buy,1)>funds||!unlocked(+b.dataset.buy))
 if(current===null)return
 const i=current,n=next(i)-levels[i]
 $('single').disabled=cost(i,1)>funds
 $('hold').disabled=cost(i,n)>funds

}
function label(i){
 if(!levels[i])return unlocked(i)?'Next construction site':'Requires '+list[order[order.indexOf(i)-1]]
 return i===7?'Power grid · '+levels[i]*12+' MW':fmt(yieldAt(i,levels[i])*bonus)+'/s · '+(yieldAt(i,levels[i])*bonus/income()*100).toFixed(1)+'% of output'
}
function show(){
 const i=current,idle=i===null
 $('actions').hidden=idle
 $('presets').hidden=!idle||study
 $('compare').hidden=!study
 if(study){
  $('actions').hidden=true
  $('label').textContent=(idle?'All facilities':list[i])+' · Lv '+levels[0]
  $('detail').textContent='Milestone preview · '+(+$('milestone').value+1)+' / 3'
  $('summary').setAttribute('aria-label','Clear preview selection')
  update()
  return
 }
 if(idle){
  document.querySelectorAll('[data-site]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.site===site))
  const id=frontier()
  $('label').textContent=id===undefined?'Matter station':'Build '+list[id].toLowerCase()
  $('detail').textContent=id===undefined?'Tap a facility or swipe to select':'Site 0'+(order.indexOf(id)+1)+' / 08 · Tap to survey'
  $('summary').setAttribute('aria-label',id===undefined?'Open station overview':'Survey '+list[id])

  update()
  return
 }
 $('summary').setAttribute('aria-label','Open station overview')
 $('one').textContent=levels[i]?'+1':'Build'
 $('label').innerHTML=list[i]+'<em>Lv '+levels[i]+'</em>'
 $('detail').textContent=label(i)
 $('price').textContent=fmt(cost(i,1))+' ▦'
 $('target').textContent='Lv '+next(i)+' · '+fmt(cost(i,next(i)-levels[i]))+' ▦'
 update()
}
function select(i){
 if(i!==null&&!unlocked(i))return
 cancel()
 current=i
 view.focus();show()
}
function cycle(step){
 if(study)return previewTier(+$("milestone").value+step)
 const choices=order.filter(unlocked)
 const from=current===null?(step>0?-1:0):choices.indexOf(current)
 select(choices[(from+step+choices.length)%choices.length])
}
for(const button of document.querySelectorAll('[data-site]')){
 button.onclick=()=>{
  site=+button.dataset.site
  levels=sites[site]
  impact=-1000
  select(null)
 }
}
function buy(i,n){
 if(study||i===null||!unlocked(i))return
 const price=cost(i,n)
 if(funds<price)return
 funds-=price
 const before=tier(i)
 levels[i]+=n
 impact=performance.now()
 select(i)
 if(sheet==='industry')overview()
 else{
  if(!view.paused){
   model.spark=before<tier(i)?12:4
   $('outline').animate([{fill:'#81ebff',fillOpacity:.75},{fill:'#81ebff',fillOpacity:0}],{duration:460})
  }
  const pop=$('pop')
  pop.textContent=list[i]+' · Lv '+levels[i]+(before<tier(i)&&i<7?' · ×2':'')
  pop.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:1,offset:.6},{opacity:0,transform:'translate(-50%,-32px)'}],{duration:1120})
 }
}
const control=$('hold')
function cancel(){
 if(!hold)return
 cancelAnimationFrame(hold.frame);hold=null
 control.style.removeProperty('--fill')
 $('tag').style.removeProperty('--charge');$('outline').classList.remove('charging')
 $('upgrade').textContent='Hold to upgrade'
 view.refresh()
}
function start(){
 if(study||hold||control.disabled)return
 hold={start:performance.now()}
 $('upgrade').textContent='Charging…'
 $('outline').classList.add('charging')
 function charge(time){
  if(!hold)return
  const f=Math.max(0,(time-hold.start)/940)
  if(f>=1){cancel();buy(current,next(current)-levels[current]);return}
  const v=f<.46 ? .56*(1-(1-f/.46)**2):f<.76 ? .56+.1*((f-.46)/.3)**2:.66+.34*((f-.76)/.24)**2
  control.style.setProperty('--fill',v)
  $('tag').style.setProperty('--charge',v)
  hold.frame=requestAnimationFrame(charge)
 }
 hold.frame=requestAnimationFrame(charge)
}
control.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 control.setPointerCapture(e.pointerId);start()
}
control.onpointermove=e=>{
 const b=control.getBoundingClientRect()
 if(hold&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))cancel()
}
control.onpointerup=control.onpointercancel=control.onlostpointercapture=control.onblur=cancel
control.oncontextmenu=e=>e.preventDefault()
control.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}}
control.onkeyup=cancel
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',cancel)
$('prev').onclick=()=>cycle(-1)
$('next').onclick=()=>cycle(1)
$('single').onclick=()=>buy(current,1)
function overview(){
 $('body').innerHTML=order.map(i=>{
  const locked=!unlocked(i)
  const action=locked?'Locked':(levels[i]?'+1':'Build')+' · '+fmt(cost(i,1))
  return '<div class="row '+(i===current?'active':'')+'"><button data-select="'+i+'" '+(locked?'disabled':'')+'>'+list[i]+' · '+levels[i]+'<small>'+label(i)+'</small></button><button class="mini" data-buy="'+i+'">'+action+'</button></div>'
 }).join('')
 update()
}
function open(id){
 cancel();sheet=id
 document.querySelector('h2').textContent={industry:'Station overview',abyss:'Abyss · Depth 01',research:'Research',settings:'Visual Lab 1.6'}[id]
 const body=$('body')
 if(id==='industry')overview()
 if(id==='abyss'){
  body.innerHTML='<p>Accretion Zone · Radiation detected</p><div class="row"><span>Kestrel · Bulwark<small>Capt. Reyes · 100 hull</small></span><span class="accent">4 cargo</span></div><p>Visual trial · Preview a departure from the station.</p><button class="solid" id="depart">Preview launch</button>'
  $('depart').disabled=!view.launch||!levels[0]
  $('depart').onclick=()=>{dialog.close();view.launch?.()}
 }
 if(id==='research'){
  body.innerHTML='<div class="row"><b>Exotic refining</b><span class="accent">'+matter+' ◇</span></div><p>Boost all seven producers by 50% for this session.</p><button class="solid" id="refine" '+(matter<30?'disabled':'')+'>Refine · 30 ◇</button>'
  $('refine').onclick=()=>{matter-=30;bonus*=1.5;show();view.refresh();dialog.close()}
 }
 if(id==='settings'){
  body.innerHTML='<p>Visual trial · Simulated resources reset on reload. Seven producers share the canyon with a fusion reactor. Equipment changes at levels 25 and 100. Tap a district or swipe sideways to move the hologram. Swipe up for all facilities. Tap empty space to clear selection. Switch sites to compare construction. Upgrades stay with each site and share one resource pool.</p><div class="row"><span>Matter station</span><span id="status"></span></div><button class="solid" id="artwork">Compare milestones</button><button class="solid" id="pause"></button><button class="solid" id="clean">Unobstructed view</button><button class="solid" id="resetSite">Restore current site to starting levels</button>'
  $('artwork').onclick=()=>{dialog.close();previewTier(0)}
  $('resetSite').disabled=study
  $('resetSite').onclick=()=>{levels=sites[site]=presets[site].slice();select(null);dialog.close()}
  const refresh=()=>{$('status').textContent=$('fps').textContent;$('pause').textContent=view.paused?'Resume motion':'Pause motion'}
  refresh()
  $('pause').disabled=!view.pause
  $('pause').onclick=()=>{view.pause?.();refresh()}
  $('clean').onclick=()=>{dialog.close();document.querySelector('main').classList.add('clean')}
 }
 if(!dialog.open)dialog.showModal()
}
function clean(){return document.querySelector('main').classList.contains('clean')}
$('options').onclick=()=>clean()?document.querySelector('main').classList.remove('clean'):open('settings')
$('summary').onclick=()=>study?select(null):current===null&&frontier()!==undefined?select(frontier()):open('industry')
for(const id of ['industry','abyss','research'])$(id).onclick=()=>open(id)
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>{if(!dialog.open)sheet=''}
dialog.onpointerdown=e=>{
 if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()
}
dialog.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-select')){select(+b.dataset.select);dialog.close()}
 if(b.hasAttribute('data-buy'))buy(+b.dataset.buy,1)
}
let suppress=false
for(const id of ['stage','focus','grip']){
 const el=$(id)
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  gesture={x:e.clientX,y:e.clientY}
  e.target.setPointerCapture(e.pointerId)
 }
 el.onpointercancel=()=>gesture=null
 el.onpointerup=e=>{
  if(!gesture)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  gesture=null
  if(clean())return
  if(Math.max(Math.abs(dx),Math.abs(dy))>32){
   suppress=true;setTimeout(()=>suppress=false,250)
   if(id==='grip'){if(dy>32)dialog.close();return}
   if(Math.abs(dx)>Math.abs(dy))cycle(dx<0?1:-1)
   else if(dy<0)open('industry')
  }else if(id==='stage'){
   const rect=el.getBoundingClientRect()
   view.hit(e.clientX-rect.left,e.clientY-rect.top)
  }
 }
 el.addEventListener('click',e=>{if(suppress){suppress=false;e.stopPropagation()}},true)
}
window.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape'){document.querySelector('main').classList.remove('clean');select(null)}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')cycle(e.key==='ArrowLeft'?-1:1)
 if(e.key==='ArrowUp')open('industry')
})
show()
const stats=document.createElement('span');stats.id='fps';stats.hidden=true;document.body.append(stats)
let then=performance.now()
setInterval(()=>{
 const now=performance.now()
 if(!study)funds+=income()*(now-then)/1000
 then=now;update()
 if($('status'))$('status').textContent=$('fps').textContent
},250)
function still(){
 const canvas=document.querySelector('canvas')
 canvas.style.background='center / contain no-repeat url("station.jpg")'
 $('loading').hidden=true
 stats.textContent='Still · WebGL 2 unavailable'
 view.paused=true
 view.motion()
 if(view.surface.getContext('2d')){
  view.surface.style.top='auto'
  view.surface.style.maskImage='linear-gradient(transparent,#000 18%)'
  canvas.after(view.surface)
 }
 function layout(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  view.layout(w,h,.705*h,Math.min(w*.273,h*.159),.902*h*.445,1)
 }
 canvas.style.backgroundSize='100% 100%'
 new ResizeObserver(layout).observe(canvas)
 layout()
}
await view.prepare()
if(!document.querySelector('canvas').getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false}))still()
else try{await startView(view)}catch(error){console.error(error);still()}
