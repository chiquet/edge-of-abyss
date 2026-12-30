// Run with node tests/pacing.js from the repository root.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const engine = readFileSync('tools/levels.js','utf8');
const page = readFileSync('tools/pacing.html','utf8');
const simulate = runInNewContext(engine + '\n' + page.slice(page.indexOf('function simulate('),page.indexOf('const el=')) + '\nsimulate');
const levelCurve = runInNewContext(engine + '\nlevelCurve');
for(const limit of [500,1000,2500]){
  const curve=levelCurve(limit);
  for(const i of [0,4,7]){
    for(const n of [1,10,25,250,limit+1]){
      const levels=Array(8).fill(n);
      const size=curve.toNext(n);
      const bulk=curve.quote(levels,i,size);
      let cost=0;
      for(let j=0;j<size;j++){
        cost+=curve.quote(levels,i,1).cost;
        levels[i]++;
      }
      assert(Math.abs(cost/bulk.cost-1)<1e-9);
    }
  }
}
let max=0,cases=0;
for(const policy of ['roi','active']) for(const hours of [1,4,8,16,24]) for(const drain of [0,.2,.35,.5]){
  const r=simulate({mode:'levels',limit:1000,policy,hours,drain,days:7});
  for(const v of r.visits){
    max=Math.max(max,v.gap);
    assert(v.gap<=120.0001 && v.longest<=120.0001,JSON.stringify({policy,hours,drain,v}));
  }
  assert(r.snapshots.every(d=>Number.isFinite(d.rate)&&Math.abs(d.shares.reduce((a,b)=>a+b)-1)<1e-8));
  cases++;
}
const main=simulate({mode:'levels',days:14});
assert(Math.abs(main.opened[7]/86400-7)<.5);
console.log({cases,max,unlockHours:main.opened[7]/3600,worst14days:Math.max(...main.visits.map(v=>v.gap))});
