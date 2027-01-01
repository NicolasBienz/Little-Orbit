/* ---------- the extractor hood ---------- (its shapes: 13zx-home-7hood)
   Right click: on and off (rec.sw=1, saved): the fan hums and turns and its lamps burn. They burn by hand only (not in LAMP_AUTO): off = no lamp at all for 13e2 (styLampOf answers nothing).
   Somebody cooks on an oven or a worktop under it: the steam goes up into it (HST, 13zy-use-zcoffee). */
var HOOD={L:[],t:0,s:0,pl:new Map(),pull:rec=>{const t=HOOD.pl.get(rec);return t?Math.max(0,1-(performance.now()-t)/260):0;}};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),on=r=>r.sw===1;
LAMP_AUTO.delete('hood');
{const s0=styLampOf;styLampOf=function(rec){return rec.type==='hood'&&!on(rec)&&!(CUZ.on&&popSel&&popSel.kind==='items'&&state.items[popSel.key]===rec)?undefined:s0(rec);};}
const list=()=>{HOOD.L=[];if(!state||!state.items||!fp)return;for(const[k,r]of Object.entries(state.items)){if(r.type!=='hood'||r.bp)continue;const o=objs.items.get(k);if(!o)continue;const w=o.localToWorld(V(0,1.66,0));HOOD.L.push({k,r,o,w});if(!styLampOf(r))lampShow(o,false);else if(o.userData.lit===false)lampShow(o,true);}};
HOOD.tick=dt=>{HOOD.t-=dt;if(HOOD.t<0){HOOD.t=.4;list();}let b=0;for(const q of HOOD.L)if(on(q.r))b=Math.max(b,HST.hear(q.w,8));if(b>.01)HLP('ck-hum',.10*b,.62,'hood');
  if(KCK&&KCK.o&&HOOD.L.length){HOOD.s-=dt;if(HOOD.s<0){HOOD.s=.13;const c=KCK.G.getWorldPosition(V()),U=c.clone().normalize();let h=null;for(const q of HOOD.L){if(!on(q.r))continue;const d=q.w.clone().sub(c),y=d.dot(U);if(y>.2&&y<2.2&&d.addScaledVector(U,-y).length()<1.1)h=q;}if(h)HST.puff(c.addScaledVector(U,.10).add(V().randomDirection().multiplyScalar(.05)),U,{to:h.w,r:.075,a:.42,life:1.25});}}};
{const a0=avatarUpdate;avatarUpdate=function(dt){safe(HOOD.tick,Math.min(dt,.06));a0(dt);};}
const show=(k,r)=>{HOOD.t=0;ROOM.lampT=0;HOOD.pl.set(r,performance.now());if(HOOD.pl.size>40)HOOD.pl.delete(HOOD.pl.keys().next().value);};
HOOD.far=(k,r)=>{show(k,r);cue(r.sw?'hoodOn':'hoodOff',{g:.6});};
cues({/*cues*/
hoodOn:'mechanical-switch-heavy .4 r1.0 + foley-plastic-slide .15 r.7 @.06',      /* the hood over the oven is switched on */
hoodOff:'mechanical-switch-heavy .35 r.8',                                        /* and off */
/*end*/});
POKE.hood=[q=>on(q.r)?'Switch off':'Switch on','',[],q=>{const p=q.o.getObjectByName('pull');useHand(q.o,p?p.getWorldPosition(V()):q.o.localToWorld(V(0,1.62,.2)),.5);if(on(q.r))delete q.r.sw;else q.r.sw=1;show(q.k,q.r);cue(q.r.sw?'hoodOn':'hoodOff');save();}];
}
