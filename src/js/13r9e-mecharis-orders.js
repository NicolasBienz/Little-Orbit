/* ---------- orders that ask for another works, not only for more of the same (13r9e) ----------
   Five more kinds for Mr. Rivett's board (MCORD of 13r9 has the plain ones); every piece is paid what a plain order pays, so an hour brings the same. No kind comes back before four others have been offered (board.again).
     sets   two goods in a proportion: c.set {good: how many in one set}. One good can't run ahead by more than a fifth of the order (mcrLim): both lines have to run side by side
     turn   two or three goods of one kind of machine, one after the other: c.seq [good, …]. Only the one whose turn it is counts, from the moment it's its turn: the same machine gets another recipe
     both   two goods a minute at the same time, for five minutes: c.rates {good: a minute}
     belt   c.belt: only what a Dispatch sends to the dock counts, nothing by hand
     now    a small order for what runs at this moment (mcfRate), four minutes: no building at all
   Only goods he has made, or can make at once out of what he makes (mcrEasy).
   mcrLim(c,k,l,belt) → how many of l more of k may go in now (13r9 mcrRoom asks it). mcrNext(c) after something went in: the next good's turn. Test: mcrDev('sets') puts one on the board. ---------- */
const mcrRec=g=>{for(const k in MCF_REC){const q=MCF_REC[k].find(q=>facGood(q)===g&&!q.alt);if(q)return q;}return null;};
const mcrEasy=(g,k)=>{const q=MCF_GOODS[g];if(!q||!q.tier||q.r>k)return false;if(mcrMade(g))return true;const r=mcrRec(g);return!!r&&Object.keys(r.need).every(mcrMade);};
const mcrNow=c=>c.seq&&c.seq.find(g=>(c.in&&c.in[g]||0)<(c.need&&c.need[g]||0));
function mcrLim(c,k,l,belt){if(c.belt&&!belt)return 0;if(c.seq&&mcrNow(c)!==k)return 0;if(c.set){const I=g=>c.in&&c.in[g]||0,has=g=>I(g)+(belt?0:Math.max(0,Math.min(profile.res[g]||0,mcrFresh(c,g)-I(g))));let m=1e9;for(const g in c.set)if(g!==k)m=Math.min(m,Math.floor(has(g)/c.set[g]));const box=Math.max(1,Math.ceil(c.need[k]/c.set[k]/5));return Math.max(0,Math.min(l,(m+box)*c.set[k]-I(k)));}return l;}
/* its turn is over: the next good counts from now on */
function mcrNext(c,k){if(!c.seq||!c.need||!c.m0||(c.in[k]||0)<c.need[k])return;const g=mcrNow(c);if(!g)return;c.m0[g]=mcrEver(g);if(c.u)delete c.u[g];c.sw=[k,Date.now()];sample('props-shop-bell',{g:.3,rate:1.2});toast(`Now ${mcrPlu(g,c.need[g])}`,true);}
/* what still lies on the belt of the turn before goes through the Dispatch into the bag, or it would stop the next good */{const w0=mcrWant;mcrWant=function(w){const o=w0(w);if(w==='ship')for(const c of mcrOrd())if(c.sw&&Date.now()-c.sw[1]<4e4&&!o[c.sw[0]])o[c.sw[0]]=8;return o;};}
const mcrPck=(r,L)=>L.length?L[Math.floor(r()*L.length)]:null,mcrMine=k=>Object.keys(MCF_GOODS).filter(g=>MCF_GOODS[g].tier&&MCF_GOODS[g].r<=k&&mcrMade(g));
/* those of the last ranks more often, as on the rest of the board */const mcrLate=(r,L,k)=>{const W=[];for(const g of L)for(let i=k-MCF_GOODS[g].r<=1?3:k-MCF_GOODS[g].r<=3?2:1;i--;)W.push(g);return mcrPck(r,W);};
const mcrCap=r=>Math.floor(r()*5),mcrWorth=need=>{let w=0;for(const g in need)w+=need[g]*MCF_GOODS[g].w;return w;};
const mcrPay=(need,mins)=>({cr:Math.round(mcrWorth(need)*mcop()/10)*10,pts:PW.fair('mecharis',mins).pts});
const mcrOne=g=>{const T=MCF_GOODS[g].tier;return T<3?30:T<5?15:T<6?7.5:3.75;};
MCORD.push(
 {id:'sets',r:2,w:3,on:()=>mcrMine(mcfRank()).length>1,make(r,k){const L=mcrMine(k),a=mcrLate(r,L,k),b=mcrPck(r,L.filter(g=>g!==a));if(!a||!b)return null;const wa=MCF_GOODS[a].w,wb=MCF_GOODS[b].w,[x,y]=wa>=wb?[a,b]:[b,a],q=MCF_GOODS[x].w/MCF_GOODS[y].w,m=q>5?4+Math.floor(r()*3):1+Math.floor(r()*3)+(q>2?1:0),set={[x]:1,[y]:m},n=Math.max(4,mcrNice(PW.fair('mecharis',6.5).cr/(2.2*mcrWorth(set)))),need={[x]:n,[y]:n*m},cap=mcrCap(r);
   return{t:`${n} sets: ${mcrPlu(x,1)}, ${mcrPlu(y,m)}`,ic:x,g:x,cap,set,need,pay:mcrPay(need,6.5)};}},
 {id:'turn',r:2,w:3,on:()=>!!mcrTurns(mcfRank()).length,make(r,k){const K=mcrPck(r,mcrTurns(k));if(!K)return null;let L=K.slice();const S=[];while(L.length&&S.length<(k>2?3:2)){const g=mcrPck(r,L);S.push(g);L=L.filter(q=>q!==g);}if(!S.some(mcrMade))return null;const need={},P=PW.fair('mecharis',S.length>2?2.4:3).cr;for(const g of S)need[g]=Math.max(1,mcrNice(P/(2.2*MCF_GOODS[g].w)));
   return{t:'First '+S.map(g=>mcrPlu(g,need[g])).join(', then '),ic:S[0],g:S[0],cap:mcrCap(r),seq:S,need,pay:mcrPay(need,S.length*2.6)};}},
 {id:'both',r:3,w:2,on:()=>mcrMine(mcfRank()).length>1&&mcfS().own.length>0,make(r,k){const L=mcrMine(k),a=mcrLate(r,L,k),A=mcrRec(a),b=mcrPck(r,L.filter(g=>g!==a&&!(mcrRec(g)?.need[a]||A?.need[g])));if(!a||!b)return null;const P=PW.fair('mecharis',6),x=k>=7?2:1,rates={[a]:mcrOne(a)*x,[b]:mcrOne(b)*x};
   return{t:`Make ${rates[a]} ${RESN[a]} and ${rates[b]} ${RESN[b]} a minute, for five minutes`,ic:a,g:a,rates,n:300,pay:{cr:Math.round(P.cr*.8/10)*10,pts:Math.round(P.pts*1.2/5)*5}};},prog:c=>[Math.min(c.n,Math.floor(c.x||0)),c.n]},
 {id:'belt',r:3,w:2,on:()=>mcrMine(mcfRank()).length>0,make(r,k){const g=mcrLate(r,mcrMine(k),k);if(!g)return null;const n=Math.max(1,mcrNice(PW.fair('mecharis',5).cr/(2.2*MCF_GOODS[g].w))),need={[g]:n};return{t:`Straight off the belt: ${mcrPlu(g,n)}`,ic:g,g,cap:mcrCap(r),belt:1,need,pay:mcrPay(need,5)};}},
 {id:'now',r:2,w:3,on:()=>mcrRuns().length>0,can:c=>mcfRate(c.g)>0,make(r,k){const g=mcrPck(r,mcrRuns());if(!g)return null;const w=MCF_GOODS[g].w,n=Math.max(2,Math.min(mcrNice(mcfRate(g)*2.2),mcrNice(PW.fair('mecharis',3).cr/(2.2*w)))),need={[g]:n};return{t:`Quick: ${mcrPlu(g,n)}`,ic:g,g,cap:mcrCap(r),need,secs:240,pay:mcrPay(need,Math.max(.6,2.2*n*w/PW.fair('mecharis',1).cr))};}});
/* the kinds of machines that can make two or more goods for him, as lists of goods */
function mcrTurns(k){const O=[];for(const K in MCF_REC){const L=[...new Set(MCF_REC[K].filter(q=>!q.alt).map(facGood))].filter(g=>mcrEasy(g,k));if(L.length>1&&L.some(mcrMade))O.push(L);}return O;}
/* what comes off his machines at this moment */
function mcrRuns(){return mcrMine(mcfRank()).filter(g=>mcfRate(g)>=4);}
PW.def('mecharis',{board:{again:4,tpl:MCORD}});
/* the clock of 'both' */
MCRTK.push(dt=>{for(const c of PW.active('mecharis'))if(c.rates){let q=1;for(const g in c.rates)if(mcfRate(g)<c.rates[g]*.97)q=0;c.x=Math.max(0,(c.x||0)+(q?dt:-dt*.25));}});
function mcrDev(id){const B=PW.S('mecharis').k.b,T=MCORD.find(q=>q.id===id);for(let i=0;i<9;i++){const q=(!T.on||T.on())&&T.make(Math.random,mcfRank());if(q){const c={...q,id:B.seq++,tp:id,t0:Date.now()};B.off.unshift(c);B.off.length=Math.min(5,B.off.length);return c;}}return null;}
