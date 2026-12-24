(()=>{const O=[];const fresh=()=>{rslStop();delete profile.rst;for(const k in FOOD_ING)profile.res[k]=400;state.credits=1000;fp.p.copy(L_(-6,-6,0).normalize());rstDev('tst');let n=0;while(RSL.job&&n++<900)rslTick(.05);for(const r in window.STF0)rslSave().staff[r]=STF0[r];rslOpenSet(true);rslStaff();};
const sm=()=>{const d=rslSave().day;return JSON.stringify(d)+' cred '+state.credits+' stars '+rslStars().toFixed(1)+' plates '+RSL.V.st.plates+'/'+RSL.V.st.dirty+' jobs '+RSL.V.jobs.length+' ppl '+RSL.L.length+' trips '+RSL.ch.n+' TL '+TL.splice(0).slice(0,4).join('/');};
const T=(n,st,s)=>{window.STF0=st;fresh();const t=performance.now();RUN(s,.05);O.push(n+': '+sm()+' '+((performance.now()-t)/(s*20)).toFixed(2)+'ms/f');};
T('nobody',{},420);T('full',{cook:2,waiter:2,cashier:1,dish:1},900);T('one each',{cook:1,waiter:1,cashier:1,dish:1},900);
/* food runs out */for(const k in FOOD_ING)profile.res[k]=3;RUN(200);O.push('short: '+sm()+' bare '+RSL.V.bare);const left=Object.keys(FOOD_ING).filter(k=>profile.res[k]<0);O.push('neg '+left);
return O.join('\n')})()
