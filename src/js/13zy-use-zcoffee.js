/* ---------- making a coffee ---------- (the machines: 13zx-home-6coffee)
   Right click: 1 coffee beans out of the bag and it brews (CFM.T seconds); the cup stays on the machine (rec.cup=1, saved) until somebody takes it: right click again and he drinks it, as every drink (12v4, 13zx-food2-3). Needs electricity.
   'f_coffee' is a dish nobody cooks and that is never in the bag: not enumerable in PLATES, like the phone's parcel (13n5fa).
   HST: soft puffs of steam, for the machine and the extractor hood. HLP(name,g,rate): a recording that goes on for as long as it's asked for. */
var HST={p:[],t:0},HLP,CFM={T:5.5,on:new Map(),k:rec=>{for(const X of CFM.on.values())if(X.rec===rec)return Math.min(1,X.t/CFM.T);return-1;}};
{
const PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* ================= steam ================= */
const tex=()=>HST.x||(HST.x=new THREE.CanvasTexture(cv(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);})));
/* from p, rising along up; to = where it is drawn in */
HST.puff=(p,up,o={})=>{let q=HST.p.find(a=>a.u>=1);if(!q){if(HST.p.length>=36)return;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(),transparent:true,opacity:0,depthWrite:false}));s.raycast=()=>{};s.renderOrder=4;s.castShadow=false;q={s};HST.p.push(q);}if(q.s.parent!==scene)scene.add(q.s);q.u=0;q.p=p.clone();q.up=up.clone();q.to=o.to||null;q.L=o.life||1.3;q.r=o.r||.05;q.v=o.v||.28;q.a=o.a||.5;q.w=Math.random()*6;q.sd=V().randomDirection().multiplyScalar(.03);q.s.visible=true;};
HST.tick=dt=>{const day=Math.max(.25,Math.min(1,.3+(sun.intensity||0)*.35));for(const q of HST.p){if(q.u>=1)continue;q.u=Math.min(1,q.u+dt/q.L);const u=q.u;if(q.to)q.s.position.copy(q.p).lerp(q.to,u*u*(1.6-.6*u)).addScaledVector(q.sd,4*u*(1-u)*2);else q.s.position.copy(q.p).addScaledVector(q.up,q.v*u*q.L).addScaledVector(q.sd,u*2);const r=q.to?q.r*(1+1.6*u*(1.35-u)):q.r*(1+1.8*u);q.s.scale.set(r*2,r*2,1);q.s.material.opacity=q.a*Math.min(1,u*5)*(q.to?1-Math.pow(u,4):1-u);q.s.material.color.setScalar(day);if(u>=1)q.s.visible=false;}};
/* ================= a sound that goes on ================= */
const LP={};HLP=(n,g,rate=1,id='')=>{const L=LP[n+id]||(LP[n+id]={n});L.on=.15;L.g=g;L.r=rate;};
const loops=dt=>{for(const k in LP){const L=LP[k];L.on-=dt;if(L.on>0){const A=audio(),b=A&&smpLoad(L.n);if(!b)continue;if(!L.s){const s=A.createBufferSource(),v=A.createGain();s.buffer=b;s.loop=true;v.gain.value=0;s.connect(v).connect(sfxGain);s.start();L.s=s;L.v=v;}L.s.playbackRate.value=L.r;L.v.gain.setTargetAtTime(SET.vol?L.g:0,A.currentTime,.08);}else if(L.s){const s=L.s;L.s=null;L.v.gain.setTargetAtTime(0,actx.currentTime,.08);try{s.stop(actx.currentTime+.5);}catch(e){}}}};
const hear=(p,r=9)=>{const d=camera.position.distanceTo(p);return d>r?0:(1-d/r)**2;};HST.hear=hear;
/* ================= the cup ================= */
const k0='f_coffee',dish={n:'Coffee',skill:'',need:{fcoffee:1},eat:{food:4,rest:25},worth:20,buff:''};Object.defineProperty(PLATES,k0,{value:dish,enumerable:false});Object.defineProperty(FOOD2.P,k0,{value:dish,enumerable:false});Object.defineProperty(USE,k0,{value:{dur:PLATE_DUR,at:PLATE_BITE[2],n:'Coffee'},enumerable:false});
FOOD2.sip.add(k0);FOOD2.c[k0]='#e8d8c0';FOOD2.hold[k0]={tip:V(0,.066,.043),yaw:PI/2,ty:1,t:[.35,1.05],r:.064,y:.026};
F2[k0]=K=>{const h=.062,r=.046,W=0xfbf6ea;K.at(0,.0055,0,()=>{K.s({c:0xf4ecdc,g:.85},()=>{K.lathe([[.001,0],[r*.60,0],[r*.64,.004],[r*.92,h*.45],[r,h*.97,W],[r*.985,h,W],[r*.94,h*.97,W],[r*.86,h*.5,W],[r*.5,.007,W],[.001,.006,W]],34);K.tube([[r*.95,h*.80,0],[r*1.46,h*.86,0],[r*1.60,h*.54,0],[r*1.24,h*.30,0],[r*.88,h*.36,0]],.0056,9,{n:16});});
  K.s({c:0xc23b2a,g:.8,w:0},()=>K.lathe([[r*.972,h*.74],[r*.998,h*.80],[r*1.004,h*.86]],34));K.sinks(.04,.94,0,.010,0,.66,()=>K.s({c:0x3a1c0e,i:0x8a5232,g:.9,w:0},()=>K.lathe([[r*.93,h*.89],[r*.88,h*.90,0x7a4424],[r*.80,h*.90],[.001,h*.90]],30)));});};
RSP.own3[k0]=(K,lo)=>{F2[k0](K);if(!lo)F2.cut[k0]=[K.raw.X.length,K.rawG.X.length];return K.done();};
/* ================= brewing ================= */
const start=(k,rec,o)=>{CFM.on.set(k,{rec,o,t:0,s:0,p:0});};
const spot=(X,y=.06)=>{const c=X.o.getObjectByName('cup');return c?c.localToWorld(V(0,y,0)):X.o.localToWorld(V(0,.95,.05));};
CFM.tick=dt=>{dt=Math.min(dt,.06);HST.tick(dt);loops(dt);for(const[k,X]of CFM.on){const r=state&&state.items[k],o=r&&objs.items.get(k);if(!r||!o||!r.cup){CFM.on.delete(k);continue;}X.rec=r;X.o=o;X.t+=dt;const u=X.t/CFM.T,p=o.getWorldPosition(V()),h=hear(p),st=styOf(r).id;
   const at=(a,f)=>{if(u>=a&&X.s<a){X.s=a;if(h>.01)try{f();}catch(e){}}};at(.001,()=>cue('cofOn',{g:h}));if(st==='mill')at(.04,()=>cue('cofMill',{g:h}));if(st==='lever'){at(.05,()=>cue('cofLever',{g:h}));at(.9,()=>cue('cofSteam',{g:h}));}at(.5,()=>cue('cofPour',{g:h}));at(.97,()=>cue('cofDone',{g:h}));
   if(u<.9&&h>.01&&st!=='mill')HLP('ck-hum',.16*h,st==='capsule'?1.25:.8,'cof');if(u>.42&&(X.p-=dt)<0){X.p=.22;HST.puff(spot(X),p.clone().normalize(),{r:.022,a:.34,v:.16,life:1.2});}if(u>=1)CFM.on.delete(k);}};
{const a0=avatarUpdate;avatarUpdate=function(dt){safe(CFM.tick,dt);a0(dt);};}
cues({/*cues*/
cofOn:'mechanical-switch-heavy .4 r1.2',                                           /* the coffee machine is switched on */
cofMill:'mechanical-ratchet-heavy .3 r1.1 + mechanical-ratchet-heavy .3 r1.2 @.45 + mechanical-ratchet-heavy .3 r1.1 @.95 + mechanical-ratchet-heavy .3 r1.25 @1.45', /* beans ground by hand */
cofLever:'mechanical-latch-heavy .35 r.8 + mechanical-slider-heavy .25 r.8 @.05',         /* the lever pulled down */
cofPour:'ck-pour .35 r1.3',                                                        /* it runs into the cup */
cofSteam:'gd-steam .22 r1.5',                                                      /* the last of the steam */
cofDone:'kn-impact-glass-light-001 .2 r1.2',                                       /* done: the cup rings */
cofTake:'foley-glass-slide .35 r1.2',                                              /* the cup off the machine */
/*end*/});
/* a friend's click, played here */CFM.far=(k,r)=>{if(r.cup)start(k,r,objs.items.get(k));else CFM.on.delete(k);};
const busy=()=>fp.swim||VIT.use||VIT.down||NEED.trip||fp.board;
POKE.coffeemaker=[q=>q.r.cup?'Drink':'Make a coffee','',[],q=>{const{k,r,o}=q;if(busy())return false;const X=CFM.on.get(k);if(X)return false;const P=V(0,(r.y?.20:.86),.10);useHand(o,o.localToWorld(P),.6);
  if(r.cup){if(foodFull(dish)&&needs().rest>=99){toast('You\'re full',true);return false;}delete r.cup;save();cue('cofTake');VIT.use={k:k0,t:0,dur:PLATE_DUR,done:0,s:{b:0}};return;}
  {const E=powerAt(r);if(!E.on){toast(powerTxt(E,r.type));cue('cofOn',{g:.6});return false;}}if(!have(dish.need)){toast('Needs 1 '+FOOD_ING.fcoffee[0].toLowerCase());return false;}
  needPay(dish.need);hotSig='';renderHot();saveProfile();r.cup=1;start(k,r,o);save();}];
/* a copy of the machine (pasting, blueprints) comes without the full cup: nothing for free */
{const m0=makeClip;makeClip=function(...a){const c=m0(...a),go=(q,d)=>{if(!q||typeof q!=='object'||d>7)return;if(q.type==='coffeemaker')delete q.cup;for(const k in q)go(q[k],d+1);};go(c,0);return c;};}
}
