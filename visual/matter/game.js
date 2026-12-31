import {works} from '../station/works.js'
import {startView} from '../engine.js'

const art=['basalt','collector','outpost','intake','complex','retrofit','heavy'].map(name=>new URL(name+'.webp',import.meta.url))
const model={
 order:districts,
 get levels(){return districts.map((_,id)=>S.levels[districts.indexOf(id)])},
 get index(){return expanded||selected===null?null:districts[selected]},
 get name(){return factories[selected]},
 get level(){return level('f'+selected)},
 get impact(){return impact},
 get charging(){return !!hold},
 get power(){
  // Interpolate on a log scale across the campaign's eight industry anchors.
  const rate=income()
  if(!rate)return 0
  const i=anchors.findIndex(([,base])=>base>rate)
  if(i<0)return 1
  const lo=anchors[i-1][1]
  return .05+.95*(i-1+Math.log(rate/lo)/Math.log(anchors[i][1]/lo))/(anchors.length-1)
 },
 select:id=>selectSite(districts.indexOf(id)),
 clear:()=>selectSite(null),abyss:()=>navigate('ops'),
 track(){},notice(){toast('Expedition launched')}
}
const view=works(model,art)
function still(){
 canvas.style.background='center / 100% 100% no-repeat url("visual/station/station.jpg")'
 $('loading').hidden=true
 view.paused=true
 view.motion()
 view.surface.style.top='auto'
 view.surface.style.maskImage='linear-gradient(transparent,#000 18%)'
 canvas.after(view.surface)
 function layout(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  view.layout(w,h,.705*h,Math.min(w*.273,h*.159),.902*h*.445,1)
 }
 new ResizeObserver(layout).observe(canvas)
 layout()
 $('motion').disabled=true
 $('motion').textContent='Still'
}
try{
 await view.prepare()
 if(!canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false}))still()
 else{
  try{await startView(view)}catch(error){console.warn(error);still()}
 }
 station=view
 if(view.pause&&!$('motion').disabled){
  if(S.paused!==undefined&&S.paused!==view.paused)view.pause()
  function label(){$('motion').textContent=view.paused?'Play motion':'Pause motion'}
  $('motion').onclick=()=>{view.pause();S.paused=view.paused;label();save()}
  label()
 }
 view.focus()
}catch(error){
 console.error(error)
 $('loading').textContent='Art offline · Industry controls available'
}
