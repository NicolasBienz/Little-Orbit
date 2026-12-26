/* sh tools/items/r.sh file tools/worlds/noir-you/clock.js   then  r.sh eval 'CLOCK()'   (on Inkwell)
   How long the ranks take and what a minute pays, worked out, not played: a case = the way between everybody and everywhere in it (nearest first, 1.25 × 1.3 the straight line, 4.6 m a second) + talking, looking, the board;
   a tune = its length and the talk; a page = 3.4 minutes. Cab and stage are paid by the minutes they really take (caps in their files), so they go at the kit's own pace. */
window.CLOCKC=(rk,kind,n=30,SP=4.6)=>{let T=0,W=0,ps=0;const D=id=>INR.dir(id),K=PW.S('noir').k,k0={...K};PW.dev('noir',rk);
 for(let i=1;i<=n;i++){const C=INRC.make(i*31+rk,rk,INR_CAST,{kind});if(!C)continue;INR.place(C);const loc=id=>INR_CAST[id].at,d=(a,b)=>D(a).angleTo(D(b))*R*1.3;
  const stops=[...new Set([C.at,C.pl2,C.doc.pl,...C.sus.map(loc),...C.sus.map(s=>C.al[s].w).filter(Boolean).map(loc),...C.sus.map(s=>C.mot[s]?.g).filter(Boolean).map(loc)].filter(Boolean))];let cur=loc(C.v),rest=stops.filter(s=>s!==cur),w=0;
  while(rest.length){rest.sort((a,b)=>d(cur,a)-d(cur,b));w+=d(cur,rest[0]);cur=rest.shift();}w=(w+d(cur,loc(C.cul)))*1.25;
  const talks=C.sus.length*2+C.sus.filter(s=>C.al[s].w).length+Object.keys(C.mot).length+2,lens=C.T.length*(1+C.sus.length*.6)+2;T+=w/SP+talks*14+lens*11+60+(kind==='coat'?45:kind==='pet'?20:0);W+=w;ps+=INR.fee(C);}
 const m=T/n/60,pts=PW.fair('noir',5+(kind==='coat'||kind==='pet'?2:0)+(rk<2?3:rk<5?4:5)+3).pts;Object.assign(K,k0);return{m,cr:ps/n/m,pt:pts/m};};
window.CLOCK=()=>{const o=['rank  detective (theft pen coat pet) credits/min, minutes a case | hours to the next rank'];let H=0;for(let r=1;r<=10;r++){const L=[undefined,'pen',...(r>1?['coat']:[]),'pet'].map(k=>CLOCKC(r,k)),pt=L.reduce((a,b)=>a+b.pt,0)/L.length,h=r<10?(PW.AT[r]-PW.AT[r-1])/pt/60:0;H+=h;o.push(`${r}  ${L.map(l=>Math.round(l.cr)+' ('+l.m.toFixed(1)+')').join('  ')} | ${h.toFixed(2)}, in all ${H.toFixed(1)}`);}return o.join('\n');};'CLOCK CLOCKC'
