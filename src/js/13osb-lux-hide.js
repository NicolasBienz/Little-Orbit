/* ---------- guns and blades on Lumbra (13osb) ----------
   What lives in the dark here is made of soot, paper and wax: light works best on it. Spells (o.lux) and the starlight from your finger (o.fin) count in full. Anything else (guns, blades, what you throw) fills a small measure for each enemy: up to `cap` damage at once counts in full, the measure
   empties by `rate` a second, and what goes over it counts only `over`. So one good blow is worth something, and no gun ends a fight in seconds. lxHide(T, o, H) → the same hit with its damage as it counts. */
const LXHD={foe:{cap:6,rate:2.4,over:.12},boss:{cap:7,rate:2.0,over:.05}};
function lxHide(T,o,H){const d=o.dmg||1;if(o.lux||o.fin||o.k==='finger'||!MAG.on)return o;const t=MAG.t||0;let q=T._hd;if(!q||q.t>t+.01)q=T._hd={t,v:0,n:0};q.v=Math.max(0,q.v-(t-q.t)*H.rate);q.t=t;const free=Math.min(d,Math.max(0,H.cap-q.v)),x=free+(d-free)*H.over;q.v+=free;if(x<d*.45&&++q.n>3&&!MAG.hdS&&!CIN.sub&&!CIN.on){MAG.hdS=1;cinSub('Lila','They hardly feel that! Light! Use light!',3);magVoice('lila',1.4);}return{...o,dmg:Math.max(.05,x)};}
{const h0=Foe.prototype.hit;Foe.prototype.hit=function(o){return h0.call(this,this.dead?o:lxHide(this,o,LXHD.foe));};
 const b0=bosHit;bosHit=function(o,x){return b0(BOS.on&&!BOS.win?lxHide(BOS,o,LXHD.boss):o,x);};}
/* nobody is hurt while a film runs or while he talks to somebody on Lumbra */
{const h0=hurt;hurt=function(d,o){if(MAG.on&&(CIN.on||dlg))return false;return h0(d,o);};}
