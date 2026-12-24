(()=>{try{delete profile.rst;for(const k in FOOD_ING)profile.res[k]=60;const id=rstDev('tst');let n=0;while(RSL.job&&n++<500)rslTick(.05);
window.RUN=(s,dt=.05,f)=>{const N=Math.round(s/dt);for(let i=0;i<N;i++){swingStep(dt);rslTick(dt);f&&f(i*dt);}};
window.RSTAT=()=>JSON.stringify({day:rslSave().day,st:{...RSL.V.st,hap:0},L:RSL.L.length,jobs:RSL.V.jobs.map(j=>j.k+(j.who?'*':'')).join(','),ch:RSL.ch&&RSL.ch.st+' '+RSL.ch.n,G:RSL.V.G.map(g=>g.st).join(),run:RSL.run.length,carry:RSL.carry&&RSL.carry.k,stars:rslStars()});
const o=rslOpenSet(true);const t=performance.now();RUN(90);return id+' ready '+RSL.ready+' miss '+RSL.V.miss+' open '+o+' menu '+RSL.V.menu.length+' '+(performance.now()-t).toFixed(0)+'ms '+window.RSTAT()}catch(e){return e.stack}})()
