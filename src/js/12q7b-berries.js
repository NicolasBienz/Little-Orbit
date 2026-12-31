/* ---------- leaves and berries from bushes, poisonous berries, the Night Owl potion ----------
   Wild plants (items 'wplant') can be picked with a right click, whatever he holds (never with a left click, and only on foot): a bush gives 2 leaves, a small leafy plant 1, flowers and grass nothing; a berry bush 2 to 4 ripe berries as well.
   Which bush carries what, and how it looks, is 13zx-nature2-berries (NAT.plantPick: bb 1 good, 2 poisonous). Kept on the record, both optional: lt when its leaves were picked (15 s, as on a tree), bt when its berries were
   (BRY.back = 20 minutes: nothing, green, half ripe, ripe). brWhen(rec) → what hangs on it now: '' b(lossom) g(reen) h(alf ripe) r(ipe) w(inter: a few frosty ones on some): the season on your own planets, always ripe on others.
   Nobody else's plants give anything (theirs), nor what was planted or stands on a lot, nor Lumbra's.
   Items: fberry (harmless, an ingredient like others: 12v4 FOOD_ING, goes off after 24 hours) and tberry (poisonous, keeps). Both are called Berries; ITEM_SUB[k] is the small line under a name (12v2 shows it everywhere).
   Eating (USE, VIT.use): a handful at a time. tberry: buff 'poisoned', a minute: health down to half at most, green skin, a face, the picture sways.
   The potion (powl, a row of VPOT in 12q7): profile.owl = when it ends (real time, so it runs while the game is closed). Whoever takes energy away goes through needAdd('rest', less than 0), and that asks owlLeft() here. */
var BRY={back:1200,act:null,shk:[],bits:[],hold:null,how:'',sick:0,n:{fberry:5,tberry:3},fill:.4,ps:null};
/* any item's small line: ITEM_SUB[key]=... */var ITEM_SUB={tberry:'Poisonous'};
cues({/*cues*/
bushRustle:'foley-paper-slide .20 r2.3 ~.18 o.02|.08|.14 d.2 + foley-paper-slide .16 r2.0 ~.2 o.05|.12 d.2 @.09 + foley-paper-slide .12 r2.5 ~.2 d.2 @.17 + foley-fabric-slide .18 r1.6 d.3',
berryPick:'pop-small-bubble .42 r1.25 ~.09 + foley-fabric-touch .18 r1.5',
berryBite:'ck-chop .16 r1.85 ~.08'
/**/});
{const now=()=>Date.now(),V=()=>new THREE.Vector3(),GR='#6fb02e',ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
/* ================= what a plant has to give ================= */
const PK=new WeakMap(),pk=rec=>{let q=PK.get(rec);if(!q||q.st!==state){const K=NAT.plantPick(rec);PK.set(rec,q={st:state,v:K.v,id:K.id,bb:K.bb||0,s:NAT.seed(rec)});}return q;};
let yr=null,yt=-9;const year=()=>{const t=performance.now();if(t-yt>500||yt<0){yt=t;try{const id=ssnHere();yr=id?ssnPh(id):null;}catch(e){yr=null;}}return yr;};BRY.fresh=()=>{yt=-9;};
const since=rec=>{const d=rec.bt?(now()-rec.bt)/1000:1e9;return d<0?1e9:d;};
brWhen=function(rec){const K=pk(rec);if(!K.bb)return'';if(BRY.hold&&BRY.hold.rec===rec)return BRY.hold.k;const p=year(),d=since(rec),j=((K.s*17)%1-.5)*.03;let k='r';
  if(p!=null){const q=p+j;k=q<.02||q>=.755?((K.s*29)%1<.34?'w':''):q<.105?'b':q<.145?'g':q<.185?'h':'r';}
  if(k==='w')return d<BRY.back?'':'w';if(k==='r'&&d<BRY.back)return d<BRY.back*.25?'':d<BRY.back*.6?'g':'h';return k;};
const theirs=key=>{const r=state.items[key];return!r||!!r.lot||!!r.placed||!!r.pk||!!r.bp||!!state.magV||farmTheirs(key);};
const leaves=rec=>{const K=pk(rec);return K.v===4?2:K.v<2&&K.id!=='toadstool'?1:0;};
brGives=function(key){const rec=state.items[key];if(!rec||rec.type!=='wplant'||theirs(key))return null;const l=leaves(rec);if(!l)return null;const w=brWhen(rec),d=now()-(rec.lt||0);return{rec,key,l:d>=15000||d<0?l:0,b:w==='r'?1:w==='w'?.5:0,bb:pk(rec).bb,max:l};};
/* the plant he looks at: what the ray hits, or, when it hits nothing at all, the one nearest to the middle of the view. Its leaves have gaps, so a little to the side counts */
brAt=function(maxD=4.5){if(!fp||fp.inRocket||fp.sit||LOTCAM.on||state.magV)return null;const o=pickObj([groups.walls,groups.items],maxD);if(o){if(o.userData.kind!=='items')return null;const G=brGives(o.userData.key);return G&&near(o)?G:null;}
  let b=null,m=.90;const e=ray.ray.origin,d=ray.ray.direction,p=V();for(const key of list()){const q=objs.items.get(key);if(!q||!near(q))continue;const rec=state.items[key];if(!rec)continue;p.copy(q.position).setLength(q.position.length()+(pk(rec).v===4?.45:.18)*(rec.sc||1)).sub(e);const c=p.normalize().dot(d);if(c>m&&brGives(key)){m=c;b=key;}}return b?brGives(b):null;};
const near=o=>{const a=fp.p.clone().multiplyScalar(R+(fp.y||0)).distanceTo(o.position);return a<3.4;};
let LS={t:-9,st:null,L:[],p:V()};const list=()=>{const t=performance.now();if(LS.st===state&&t-LS.t<800&&LS.p.distanceToSquared(fp.p)*R*R<.6)return LS.L;LS.t=t;LS.st=state;LS.p.copy(fp.p);LS.L=[];const me=fp.p.clone().multiplyScalar(R);for(const[k,o]of objs.items){const r=state.items[k];if(r&&r.type==='wplant'&&o.position.distanceToSquared(me)<25&&leaves(r))LS.L.push(k);}return LS.L;};
/* ================= the right button ================= */
{const r0=ripeAt;ripeAt=function(maxD){const r=r0(maxD);if(r||!fp||BRY.how==='click'||!(maxD<=5))return r;const G=brAt(maxD);return G?{rec:G.rec,def:ITEM_BY.wplant,key:G.key,bush:G}:null;};
 const i0=fpInteract;fpInteract=function(how){const h=BRY.how;BRY.how=how;try{return i0.call(this,how);}finally{BRY.how=h;}};
 /* a gun or a guard has the right button too: the bush right before him comes first while it has something to give and nobody is after him */
 const u0=useHere;useHere=function(){if(u0())return true;if(!fp||fp.inRocket||fp.sit||BRY.act)return false;const f0=ray.far;ray.far=6;try{aimCenter();const G=ripeAt(4.5),g=G&&G.bush;if(!g||!(g.l||g.b))return false;const o=objs.items.get(g.key),me=fp.p.clone().multiplyScalar(R+(fp.y||0));return!!o&&o.position.distanceTo(me)<2.8&&!ENEMIES.some(E=>{const X=E.E||E.grp||E;try{return!E.nof&&!E.fish&&!E.live&&!X.dead&&!(X.hp<=0)&&E.pos().distanceTo(me)<12;}catch(e){return false;}});}finally{ray.far=f0;}};
 const h0=harvest;harvest=function(x){return x&&x.rec&&x.rec.type==='wplant'?pickIt(x.key):h0(x);};}
/* the name over it at the start (13e5) */
brTip=()=>{aimCenter();const r=ripeAt(4.5),g=r&&r.bush;return g?[g.max<2?'Plant':g.bb&&g.b?'Berry bush':'Bush',g.b?'Pick':g.l?'Pick leaves':'']:['Bush','Pick leaves'];};
/* ================= picking ================= */
const NOL='No leaves left within reach · they grow back soon';
function pickIt(key){const G=brGives(key);if(!G)return;if(BRY.act)return;if(!G.l&&!G.b)return toast(NOL);
  const{rec}=G,P=profile.res,nl=G.l*(skillHas('m1')?SKX.gather:1),nb=G.b===1?2+Math.floor(Math.random()*3):G.b?1+Math.floor(Math.random()*2):0,k=G.bb===2?'tberry':'fberry',t=now(),w=brWhen(rec);
  if(nl){P.leaves=(P.leaves||0)+nl;rec.lt=t;}if(nb){P[k]=(P[k]||0)+nb;BRY.hold={rec,k:w};rec.bt=t;}
  const o=objs.items.get(key),v=pk(rec).v===4,c=o?o.position.clone():fp.p.clone().multiplyScalar(R),up=c.clone().normalize(),h=(v?.62:.20)*(rec.sc||1);
  /* where his hand goes: the side of it towards him */const me=fp.p.clone().multiplyScalar(R+(fp.y||0)),d=me.clone().sub(c);d.addScaledVector(up,-d.dot(up));if(d.lengthSq()<.01)d.copy(fp.f).negate();d.normalize();c.addScaledVector(up,h).addScaledVector(d,(v?.42:.10)*(rec.sc||1));
  if(d.dot(fp.f)>-.2){fp.f.copy(d).negate().addScaledVector(fp.p,-fp.p.dot(d.clone().negate())).normalize();}
  BRY.act={t:0,T:nb?.95:.62,o,c,up,d,nl,nb,k,n:0,v,sp:pk(rec).id};useHand(o,c,BRY.act.T);cue('leaf',{at:.12});
  saveProfile();save();hotSig='';renderHot();renderInv();toast([nl?`+${nl} ${nl>1?'leaves':'leaf'}`:'',nb?`+${nb} ${nb>1?'berries':'berry'}`:''].filter(Boolean).join(' · '),true);}
const LFC=[0x4f8f34,0x74b03e,0x9ac852];
function act(dt){const A=BRY.act;if(!A)return;A.t+=dt;if(!fp){BRY.act=null;BRY.hold=null;return;}
  /* the first tug, then a berry after the other */
  if(!A.lf&&A.t>.20){A.lf=1;shake(A.o,A.v?1:1.4,A.d);if(A.nl){const p=A.c.clone();axeChips(p,A.d.clone().addScaledVector(A.up,.8).normalize(),A.up,A.nl*2+3,LFC);rustle(A.v?.8:.45);}}
  while(A.nb&&A.n<A.nb&&A.t>.30+.13*A.n){A.n++;if(BRY.hold)BRY.hold=null;shake(A.o,.45,A.d);bit(A,A.n);cue('berryPick',{rate:.94+.06*A.n});}
  if(A.t>=A.T){BRY.hold=null;BRY.act=null;}}
const rustle=k=>cue('bushRustle',{g:k});
/* it bends towards him, springs back, trembles */
function shake(o,k,d){if(!o||!o.children[0])return;let S=BRY.shk.find(q=>q.o===o);if(!S)BRY.shk.push(S={o,m:o.children[0],y:o.children[0].rotation.y,a:0});const q=o.getWorldQuaternion(new THREE.Quaternion()).invert(),l=d.clone().applyQuaternion(q);S.x=l.x;S.z=l.z;S.k=Math.max(k,S.k||0);S.a=0;}
function shakes(dt){for(let i=BRY.shk.length-1;i>=0;i--){const S=BRY.shk[i];S.a+=dt;const e=S.k*.13*Math.exp(-S.a*4.2)*Math.sin(S.a*19+.3);if(S.a>1.5||!S.o.parent){S.m.quaternion.setFromEuler(new THREE.Euler(0,S.y,0));BRY.shk.splice(i,1);continue;}S.m.quaternion.setFromAxisAngle(new THREE.Vector3(S.z,0,-S.x).normalize(),e).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),S.y));}}
/* a berry flies to him */
let BG=null;const BM={};
function bit(A,n){if(!BG)BG=new THREE.SphereGeometry(1,10,8);const S=typeof BBS!=='undefined'&&BBS[A.sp],c=S?S.c:A.k==='tberry'?'#170a26':'#d3123c',gr=NAT.rockOf({})==='noir',id=gr?'g':c,m=new THREE.Mesh(BG,BM[id]||(BM[id]=new THREE.MeshToonMaterial({color:gr?'#3a3a3a':c,gradientMap:cropInit().grad})));
  const p=A.c.clone().add(V().randomDirection().multiplyScalar(.10));m.position.copy(p);m.scale.setScalar(.036);scene.add(m);BRY.bits.push({m,p,t:0});}
function bits(dt){for(let i=BRY.bits.length-1;i>=0;i--){const F=BRY.bits[i];F.t+=dt/.40;if(F.t>=1||!fp){scene.remove(F.m);BRY.bits.splice(i,1);continue;}const u=F.t*F.t,up=F.p.clone().normalize(),to=fp.tp?playerFeet().clone():camera.position.clone();F.m.position.copy(F.p).lerp(to,u*(fp.tp?1:.92)).addScaledVector(up,(fp.tp?.55:0)*u+.20*Math.sin(Math.PI*F.t)-(fp.tp?0:.34*u));F.m.scale.setScalar(.036*(1-.5*u));}}
/* ================= the two items ================= fberry is registered with the other ingredients (12v4) */
ICON.tberry=`<img class="icf" src="${ASSET.uri('ic_tberry')}" alt="" draggable="false">`;INV.push(['tberry','Berries']);HOT_ORDER.push('tberry');if(profile&&profile.res&&profile.res.tberry==null)profile.res.tberry=0;ITEM_WORTH.tberry=1;Object.assign(RESN,{tberry:'poisonous berries',fberry:'berries'});Object.assign(RES1,{tberry:'poisonous berry',fberry:'berry'});
USE.fberry={dur:.95,at:.55,n:'Berries'};USE.tberry={dur:.95,at:.55,n:'Berries'};
/* ================= eating them ================= */
{const u0=useItem;useItem=function(k){if(k!=='fberry'&&k!=='tberry')return u0(k);if(!fp||fp.inRocket||flight||VIT.down||NEED.trip||!((profile.res[k]||0)>0))return false;if(VIT.use)return true;if(needs().food>=99){toast('You\'re full',true);return true;}
   VIT.use={k,t:0,dur:USE[k].dur,done:0,s:{}};for(const a of[.40,.58,.74])cue('berryBite',{at:a});return true;};
 const t0=useTick;useTick=function(dt){const X=VIT.use;if(!X||!BRY.n[X.k])return t0(dt);if(!fp||fp.inRocket||flight||VIT.down){VIT.use=null;return;}X.t+=dt;if(!X.done&&X.t>=USE[X.k].at){X.done=1;const h=Math.max(0,Math.floor(profile.res[X.k]||0)),n=Math.min(BRY.n[X.k],h);if(n){profile.res[X.k]=h-n;foodFill(X.k,n*BRY.fill);needPop(['food']);if(X.k==='tberry'){buffAdd('poisoned');BRY.sick=2.6;toast('Poisonous berries · your stomach hurts');}saveProfile();hotSig='';renderHot();try{renderInv();}catch(e){}}}
   if(X.t>=X.dur)VIT.use=null;};}
/* ================= poisoned ================= */
Object.assign(BUFFS,{poisoned:{n:'Poisoned',good:0,t:60,d:'You lose health, down to half at most'}});
Object.assign(BUFF_ART,{poisoned:'<path d="M14 4.500c4.700 0 8 3.200 8 7.500 0 2.700-1.200 4.500-3 5.600V21h-10v-3.400c-1.800-1.100-3-2.900-3-5.600 0-4.300 3.300-7.500 8-7.500Z"/><circle cx="10.900" cy="12.400" r="1.900" fill="#14112b"/><circle cx="17.100" cy="12.400" r="1.900" fill="#14112b"/><path d="M12 18.500V21M16 18.500V21" fill="none"/>',
 owl:'<path d="M6 5.500 10 7.300c2.500-.8 5.500-.8 8 0l4-1.800v9.300c0 4.700-3.500 8.200-8 8.200s-8-3.500-8-8.200Z"/><circle cx="10.600" cy="12.800" r="2.500" fill="#14112b"/><circle cx="17.400" cy="12.800" r="2.500" fill="#14112b"/><path d="m14 15.200 1.500 2.600h-3Z" fill="#14112b" stroke-width="1"/>'});
const ill=()=>(buffTimed().poisoned||0)>0;
function sickTick(dt){BRY.sick=Math.max(0,BRY.sick-dt);const on=ill();BRY.gr=(BRY.gr||0)+((on?1:0)-(BRY.gr||0))*Math.min(1,dt*(on?1.2:.8));if(BRY.gr<.004&&!on)BRY.gr=0;
  if(!on||!fp||needBusy()||VIT.down)return;const lo=hpMax()*.5;VIT.wait=Math.max(VIT.wait,1.5);if(hpNow()>lo){profile.hp=Math.max(lo,hpNow()-.9*dt);VIT.sig=VIT.sig||'';}
  BRY.gu=(BRY.gu??3)-dt;if(BRY.gu<=0){BRY.gu=9+9*Math.random();BRY.sick=Math.max(BRY.sick,1.3);}}
/* the picture sways like on a boat */
{const k0=vitKick;vitKick=function(cam){k0(cam);const g=BRY.gr||0;if(!g||!fp||SET.shake===false)return;const t=performance.now()/1000;cam.rotateZ(g*.030*Math.sin(t*1.15));cam.rotateX(g*.012*Math.sin(t*.83+1));};}
/* green, his cheeks full, doubled up now and then */
const GREEN=new THREE.Color('#6f9a3a'),_gc=new THREE.Color();
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);if(T!==TOON.av||!T.U||!T.U.uSkin||!T.U.uSkin.value)return;const U=T.U,g=BRY.gr||0,s=U.uSkin.value;
   if(g>0||T.psB){if(!T.psB)T.psB={c:s.clone(),l:s.clone()};const B=T.psB;if(!s.equals(B.l))B.c.copy(s);s.copy(B.c).lerp(GREEN,g*.62);B.l.copy(s);if(!(g>0)){s.copy(B.c);T.psB=null;}}};
 /* the face last of all, after whatever else he does: his mouth shut, eyes half closed, his cheeks full when it hits him */
 const m0=littleMouth;littleMouth=function(T,dt,st){const U=T.U,g=BRY.gr||0,on=T===TOON.av&&g>.05&&!VIT.use,f=ss(0,.35,BRY.sick);if(T===TOON.av){if(on){if(T.psM==null||U.uMouth.value!==T.psW)T.psM=U.uMouth.value;U.uMouth.value=T.psW=LITTLE_MOUTHS.indexOf('sad');U.uPuff.value=Math.max(U.uPuff.value,1.0*f);U.uPit.value+=.30*f;if(U.uLid)U.uLid.value=Math.max(U.uLid.value,.30*g+.18*f);T.psL=1;}else if(T.psM!=null){if(U.uMouth.value===T.psW)U.uMouth.value=T.psM;T.psM=null;if(T.psL&&U.uLid)U.uLid.value=0;T.psL=0;}}return m0(T,dt,st);};
 const a0=fpArmRgb;fpArmRgb=function(){const c=a0(),g=BRY.gr||0;return g?c.lerp(_gc.copy(GREEN).convertLinearToSRGB(),g*.62):c;};}
/* ================= the Night Owl potion ================= */
const DAY=864e5;owlLeft=function(){if(!profile||!profile.owl)return 0;const l=profile.owl-now();if(l>DAY)profile.owl=now()+DAY;return Math.max(0,Math.min(DAY,l))/1000;};
{const a0=buffAdd;buffAdd=function(id,s){if(id!=='owl')return a0(id,s);profile.owl=now()+DAY;VIT.sig='';saveProfile();};
 const n0=needAdd;needAdd=function(k,v){if(k==='rest'&&v<0&&owlLeft()>0)return;return n0.apply(this,arguments);};
 /* 23 h, 59 min, 12 s */const tag=s=>s>=3600?Math.floor(s/3600)+' h':s>=60?Math.floor(s/60)+' min':Math.ceil(s)+' s';BRY.tag=tag;
 const l0=buffList;buffList=function(){const L=l0(),l=owlLeft();if(l>0){const i=L.findIndex(b=>!BUFFS[b.id].good);L.splice(i<0?L.length:i,0,{id:'owl',left:l,tag:tag(l)});}return L;};
 const s0=buffStat;buffStat=function(id){return id==='owl'?['Energy doesn\'t drop · 24 h']:s0(id);};}
function owlTick(){if(profile&&profile.owl&&profile.owl<=now()){delete profile.owl;VIT.sig='';saveProfile();toast('Night owl wore off');}}
/* ================= every frame ================= */
{const h0=hpTick;hpTick=function(dt){h0(dt);if(!profile||!state)return;act(dt);if(BRY.shk.length)shakes(dt);if(BRY.bits.length)bits(dt);if(BRY.gr||ill()||BRY.sick)sickTick(dt);if(profile.owl)owlTick();};}
/* in first person: a handful, thrown into his mouth */
{const u0=uvSetup;uvSetup=function(){const r=u0();if(r&&!UVM.it.fberry)for(const k of['fberry','tberry']){const m=lhMake(k);if(!m)return r;const o=new THREE.Group();o.add(m);m.scale.multiplyScalar(.62);m.position.y=.035;m.traverse(q=>{q.frustumCulled=false;q.userData.fpHand=true;});o.visible=false;UVM.it[k]=o;UVM.R.add(o);}return r;};}
}
var brWhen,brGives,brAt,brTip,owlLeft;
