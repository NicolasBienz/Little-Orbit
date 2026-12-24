/* the Wind-up Derby without a player:  r.sh file tools/worlds/mecharis/derby.js; r.sh eval 'DERBY(60)'
   Three made-up players (how close to the limit they dare to go, how late they react, how well they wind) race n times in every class: share of wins, mean place, seconds, falls. Wanted: a beginner wins the first class now and then, a good player needs a few tries from the third on. */
window.DERBY=(n=60)=>{const P={beginner:[.76,.22,.55],decent:[.88,.15,.8],expert:[.96,.09,.95]},S=mcrS(),keep=S.db,o=[];
 for(const p in P){const[dare,lag,wind]=P[p];for(let c=0;c<6;c++){let w=0,pl=0,T=0,f=0,E=0;for(let i=0;i<n;i++){S.db={c,toy:c,w:0,r:0,best:0};const L=mdField(),me=L[2],q=[];me.E=(18+9*wind)*MDTOY[me.id].e;me.x=.94+.08*wind;let t=0;while(!me.done&&t<150){const dt=1/30;t+=dt;
   /* he sees the needle against the green, a moment late */const g=me.v<mdSafe(me.s,MDTOY[me.id].g,.35+me.v*.42)*(dare+.05*Math.sin(t*3+i));q.push(g);const h=q.length>lag*30?q.shift():true;mdAll(L,t,dt,()=>h);}const r=mdOrder(L).indexOf(me);if(!r)w++;pl+=r+1;T+=t;f+=me.n;E+=me.E;}
  o.push(`${p} ${MDCL[c]}: wins ${Math.round(100*w/n)}%, place ${(pl/n).toFixed(1)}, ${(T/n).toFixed(1)} s, falls ${(f/n).toFixed(1)}, spring left ${(E/n).toFixed(1)}`);}}
 S.db=keep;return o.join('\n');};'DERBY'
