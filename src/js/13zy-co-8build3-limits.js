/* ---------- playing with friends: how much one wish may bring (13zy-co-8build3-limits) ----------
   COW's `fits`, `strokes` and `lakes` say how big one record may be. This says how much of it: a changed game could send thousands of proper records in one go, or so many that nobody could land on the planet any more (COW.open takes no more than MOST).
   COB.much(wish) → true: more than one step of honest building brings, or more than a planet may hold. Waters can only be filled in by a guest (judge), so they never grow. What makes things fewer is always allowed; undo (w.u) only puts back what was there.
   COB.pace(g, wish) → false: not yet. Each guest has COB.LIM.fill records in hand, COB.LIM.rate a second are added: whoever sends more waits, nothing is lost; above LIM.wait waiting records nothing more is taken in. */
{
const I=COW.in,L=COB.LIM={put:6000,lots:30,bridges:60,fills:60,plines:60,paths:6,ink:1e5,fill:8000,rate:1500,wait:6e4,strokes:2000,allInk:3e6};
const ink=q=>(q||[]).reduce((n,s)=>n+(s.p?s.p.length:0),0),size=t=>Object.keys(state[t]||{}).length;
COB.much=w=>{if(w.u)return false;let put=0,sum=0,all=0;const add={},grow={};
  for(const[t,k,r]of w.c){if(t==='*'){if(k!=='paths'||!r)continue;const now=state.paths||[],S=new Set(now.map(s=>JSON.stringify(s))),n=r.filter(s=>!S.has(JSON.stringify(s)));if(n.length>L.paths||ink(n)>L.ink)return true;if(r.length>L.strokes&&r.length>now.length||ink(r)>L.allInk&&ink(r)>ink(now))return true;continue;}
    if(t==='wild')continue;const o=state[t]&&state[t][k];if(r){put++;if(!o){add[t]=(add[t]||0)+1;grow[t]=(grow[t]||0)+1;}}else if(o)grow[t]=(grow[t]||0)-1;}
  if(put>L.put)return true;for(const t of['lots','bridges','fills','plines'])if((add[t]||0)>L[t])return true;
  for(const t of I.TAB){const g=grow[t]||0,n=size(t)+g;sum+=g;all+=n;if(g>0&&n>(I.MOST[t]||6e4))return true;}return sum>0&&all>6e4;};
COB.pace=(g,w)=>{const t=performance.now(),n=w.c.length+1;g.b=Math.min(L.fill,(g.b??L.fill)+(t-(g.bt??t))/1e3*L.rate);g.bt=t;if(g.b<Math.min(n,L.fill))return false;g.b-=n;g.w=Math.max(0,(g.w||0)-n);return true;};
}
