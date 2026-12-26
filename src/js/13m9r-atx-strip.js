/* ---------- the strip at a machine (13m9r) ---------- what it wants and how far you are, for all seventeen ----------
   The Commodore only gives a riddle to somebody he has sent; whoever swims past by himself had no clue at all. Within reach of a machine that isn't lit (atxHm, 13m9g) the kit's strip (PW.hud) shows its quarter, a goal of a few words, a count, and a clock where time runs.
   ATX_STRIP[id](m) → [words, share done 0..1 or null, seconds left or null]. It never says the answer. */
{
const wet=m=>{let n=0;for(const t of m.T)n+=t.f?1:0;return n;},lit=L=>L.reduce((n,l)=>n+(l.on?1:0),0);
const ATX_STRIP={
 stair:m=>m.i?[`Next bowl · ${m.i} of 8`,m.i/8,m.T]:['Swim to the flickering bowl',0],
 gate2:m=>{const n=m.R.filter(e=>!atxTurn(e.to/(axPi/4),8)).length;return[`Make one ship · ${n} of 3 rings`,n/3];},
 avenue:m=>{const n=m.H.filter((h,i)=>atxTurn(h.k,8)===m.W[i]).length;return[`Each looks at the picture on its plinth · ${n} of 4`,n/4];},
 acro:m=>{const n=Math.max(0,(m.bn||1)-1);return[`Light to the dark crystal · ${n} of 6 mirrors`,n/6];},
 market:m=>{let w=0;for(const J of m.J)if(J.to)w+=J.w;return[`Balance the gold · ${w<m.want?'too light':w>m.want?'too heavy':'level'}`];},
 arena:m=>m.go?[`Ring ${m.i+1} of 12`,m.i/12,62-m.T]:['Ring the bell · 12 rings in 62 s'],
 /* the bar gets longer the nearer you are */obs:m=>['Find the spot where the stars make a whale',Math.max(m.k,.8*axSS(16,.8,camera.position.distanceTo(m.E)))],
 hill:m=>{const n=m.C.filter(c=>c.done).length,me=atxMe();let k=0,d=14;for(const c of m.C){const l=c.p.distanceTo(me);if(!c.done&&l<d){d=l;k=c.k;}}return[`Float still near a crab · ${n} of 3 home`,(n+k)/3];},
 baths:m=>[`4 in the tall tube · now ${m.A[0]} and ${m.A[1]}`],
 palace:m=>{const n=m.O.filter((k,i)=>k===i).length;return[`The city's story from left to right · ${n} of 6`,n/6];},
 heart:m=>[m.st===2?`Your turn · note ${m.i+1} of ${m.seq.length}`:m.st?'Listen':'Sing back what you hear',(m.len-3)/4],
 aqua:m=>{const n=wet(m);return[`Water from the funnel to the basin · ${n} wet`,Math.min(.95,n/10)];},
 wall:m=>{const L=m.h.filter(h=>h.T>0);return[`4 horns at once · ${L.length} of 4`,L.length/4,L.length?Math.min(...L.map(h=>h.T)):null];},
 light:m=>{let p=(m.ph||0)-1.2,k=0;for(const c of m.code){if(p<0)break;k++;p-=(c?1.15:.28)+.6;}return[`Copy the lamp · long up, short down · ${k&&p<.6?`flash ${k} of 6`:'pause'}`];},
 tombs:m=>{const n=lit(m.L);return[`Light them in the order they ruled · ${n} of 4`,n/4];},
 ships:m=>m.run?['Stay with the lantern',Math.min(1,m.s/m.len)]:['Ring the bell'],
 abyss:m=>{const n=lit(m.S);const me=atxMe();let s=null,d=6;for(const q of m.S){const l=q.p.distanceTo(me);if(!q.on&&l<d){d=l;s=q;}}return[`Lids on between the coughs · ${n} of 4${s?((m.t0||0)+s.ph)%m.per<2.6?' · wait':' · now':''}`,n/4,n?m.T:null];}};
let w=0,on=0;const off=()=>{if(on){on=0;atxP('hud',null);}};
const near=()=>{const m=atxHm();if(m)return m;const W=ATX.M.wall;if(!W||!W.can()||!W.h)return null;if(W.h.some(h=>h.T>0))return W;const me=atxMe();return W.h.some(h=>h.p.distanceTo(me)<9)?W:null;};
const tick=dt=>{if((w-=dt)>0)return;w=.2;if(!fp||!fp.swim||fp.board||fp.inRocket||flight||VIT.down||ATL.ride||!(ATL.dep<-1.5||ATL.under)||!atxS().jr&&!atxS().met){off();return;}
  const m=near(),f=m&&ATX_STRIP[m.id];if(!f){off();return;}const[s,pr,secs]=f(m);on=1;atxP('hud',{t:m.n,s,pr:pr??null,secs:secs==null?null:Math.max(0,Math.ceil(secs))});};
tick.off=off;ATX.tick.push(tick);
/* the stair: a mark over the bowl that's next */
PW.mark('atlantis',()=>{const m=ATX.M.stair;if(!on||!m||!m.L||m.i>7||atxHm()!==m)return null;return[{at:m.wp(0,0,0).copy(m.L[m.i].p).multiplyScalar(1+.9/m.L[m.i].p.length()),ic:ICON.flame||axSvg('flame','#ffd23f'),edge:1}];});
/* at the submarine's wheel the bag bar goes to the right corner, small: it lay over the dials (z-dive.css) */
let sb=false;const sf=()=>{const q=!!(ASB.me&&ASB.me.ph==='sail'&&fp&&fp.board&&!fp.tp);if(q!==sb){sb=q;document.body.classList.toggle('insub',q);}};sf.off=()=>{if(sb){sb=false;document.body.classList.remove('insub');}};ATX.tick.push(sf);
}
