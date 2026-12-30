// Fixed prices by factory and level. Costs never inspect the player's bank or total income.
function levelCurve(limit=1000){
  const gates=[10,25,100,250,500,600,750,limit].map(n=>Math.min(n,limit));
  const milestones=[10,25,50,100,250,500,750,1000,1500,2000,2500].filter(n=>n<=limit);
  const toNext=n=>milestones.find(m=>m>n%limit)-n%limit;
  const base=[75], factors=[0,1];
  for(let l=2;l<=limit;l++)
    factors[l]=factors[l-1]*1.02*(milestones.includes(l)?2:1);
  for(let i=1;i<8;i++)base[i]=base[i-1]*factors[gates[i-1]]*2.5;
  function output(i,n){
    if(!n)return 0;
    const p=Math.floor((n-1)/limit),l=(n-1)%limit+1;
    return base[i]*factors[l]*(factors[limit]*1.75)**p;
  }
  const cache=base.map(()=>new Map());
  function quote(level,i,count){
    const n=level[i];
    const key=n*10000+count;
    if(cache[i].has(key))return cache[i].get(key);
    let cost=0;
    for(let k=n;k<n+count;k++){
      const l=k%limit;
      const seconds=10+45*Math.min(1,l/gates[i])**1.5;
      cost+=k===0?base[i]/2.5*60:output(i,k)*seconds;
    }
    const gain=output(i,n+count)-output(i,n);
    const order={i,count,gain,cost,score:cost/gain,watts:0,plants:0};
    cache[i].set(key,order);
    return order;
  }
  function counts(i,level,rate){
    const n=level[i], size=toNext(n), options=new Set([1,size]);
    for(const count of [5,10,25]){
      if(count>=size)break;
      if(output(i,n+1)-output(i,n)>=rate*.01)break;
      options.add(count);
    }
    return options;
  }
  return {counts,limit,gates,milestones,toNext,output,quote};
}
