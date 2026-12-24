/* the ledger: everything made from raw stuff counts as what went into it, so the sum over bag, belts, machines, things in the air and things sold may never change.
   LED_() the sums · SOLD_ what was sold · RAN_(n) runs n steps of .05 s without drawing and checks the sum at the end */
window.ATOM_=(()=>{const A={wood:[1,0,0,0],stone:[0,1,0,0],iron:[0,0,1,0],food:[0,0,0,1]},mk=r=>{const q=[0,0,0,0];for(const[k,v]of Object.entries(r.need))A[k].forEach((x,i)=>q[i]+=x*v/r.n);return q;};for(const r of FAC_RECIPES)if(r.id!=='chips')A[r.id]=mk(r);for(const id of['chips','toys','chairs','lamps','motors','robots'])A[id]=mk(COMB_BY[id]);return A;})();
window.SOLD_={n:{},cr:0};if(!window.led0){window.led0=facTake;facTake=function(M,t,does,f){const c0=state.credits,r=led0(M,t,does,f===undefined?1:f);if(r&&does&&M.kind==='sell'){SOLD_.n[t]=(SOLD_.n[t]||0)+1;SOLD_.cr+=state.credits-c0;}return r;};}
window.LED_=(parts)=>{const T=[0,0,0,0],P={},add=(t,n,w)=>{const a=ATOM_[t];if(!a||!n)return;a.forEach((x,i)=>T[i]+=x*n);(P[w]||(P[w]={}))[t]=(P[w][t]||0)+n;};
  for(const t in ATOM_)add(t,profile.res[t]||0,'bag');for(const N of FAC.nodes.values()){for(const l of N.lanes)for(const x of l.items)add(x.t,1,'belts');const R=N.R;for(const t in R.inv||{})add(t,R.inv[t],'inside');for(const t of R.q||[])add(t,1,'inside');if(R.out)add(R.made,R.out,'inside');if(R.busy>0){const rc=R.doing?(FAC_REC_BY[R.doing]&&N.kind==='fab'?FAC_REC_BY[R.doing]:COMB_BY[R.doing]):facRec(N.kind,N.rec);for(const t in rc.need)add(t,rc.need[t],'work');}}
  for(const C of FAC.carry.values()){for(const x of C.i||[])add(x[1],1,'carry');for(const t in C.v||{})add(t,C.v[t],'carry');for(const t of C.q||[])add(t,1,'carry');if(C.o)add(C.m,C.o,'carry');if(C.b){const q=(C.b[2]==='comb'?COMB_BY:FAC_REC_BY)[C.b[0]];for(const t in q.need)add(t,q.need[t],'carry');}}
  for(const f of FAC.fall)add(f.t,1,'air');for(const t in SOLD_.n)add(t,SOLD_.n[t],'sold');return parts?{T,P}:T;};
window.SAME_=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6);
window.RAN_=n=>{const r0=renderer.render;renderer.render=()=>{};try{for(let i=0;i<n;i++)facTick(.05);}finally{renderer.render=r0;}};
/* what lies where: {thing: [kind, places on its lanes, what's inside, waiting, ready, at work]} */
window.RSNAP_=()=>Object.fromEntries([...FAC.nodes.values()].map(N=>[N.k,[N.kind,N.lanes.map(l=>l.items.map(x=>x.t+x.d.toFixed(1)).join()).join('/'),JSON.stringify(Object.entries(N.R.inv).filter(e=>e[1]).sort()),N.R.q.join(),N.R.out||0,N.R.doing||'']]));
'ledger'
