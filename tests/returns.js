// Run from repository root. Sample single-passage returns, excluding passive income.
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const game=readFileSync('index.html','utf8').split('<script>')[1].split('// Campaign station controls')[0]
const noop=()=>{}
const document={addEventListener:noop,getElementById:()=>({addEventListener:noop}),hidden:true}
const results=[]
for(const depth of [1,3,10,21,36]){
 const script=`
 let seed=7
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 if(!S.levels[0])S.levels[0]=1
 const initial=JSON.stringify(s)
 for(const path of [0,1]){
  const costs=[],returns=[]
  for(let n=0;n<1000;n++){
   Object.assign(s,JSON.parse(initial))
   S.res=income()*600;S.samples=0
   launch();cross(path)
   if(s.run)finish(true)
   const trip=s.log[0]
   if(Math.abs(S.res-(income()*600-trip.paid+trip.recovered))>income()*1e-9)throw Error('Settlement mismatch')
   costs.push(trip.damage/income())
   returns.push((trip.recovered-trip.paid-trip.damage)/income())
  }
  const median=a=>Math.round(a.sort((a,b)=>a-b)[500])
  results.push({depth:s.depth,ships:s.party.length,path,repairSeconds:median(costs),netSeconds:median(returns)})
 }`
 runInNewContext(game+script,{results,document,window:document,matchMedia:noop,URLSearchParams,
   location:{search:'?trial='+depth},localStorage:{getItem:noop}})
}
console.table(results)
