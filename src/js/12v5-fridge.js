/* ---------- food goes off, the fridge, and electricity ----------
   Seeds go off too (SEED_LASTS, 7 real days) unless they're in sacks; ingredients keep in a crate, seeds in sacks, without electricity: FR_BOX, below, lists everything that works like the fridge.
   Food (the user's rules): it lasts FOOD_LASTS (24 real hours, also while the game is closed) from when you got it; in a fridge that has electricity it doesn't age.
   · Clocks: profile.fresh {b: bag, s: rocket storage} → {item: [[how many, goes off at (ms)], ...]}, soonest first. Nothing that gives or takes food has to know about them: freshSync
     compares the batches with the real counts (profile.res, rinv()); more than there was = a new batch from now, less = the oldest went first, down here and up there = it moved, with its clock.
     Dry goods (FOOD_DRY) keep. What goes off disappears, with a small "Food expired" message (the user's rule; spoilSay). 'fspoiled' is only what older saves still hold: throw it away (right click in the bag) or put it on a growing crop (compostUse).
   · Fridge ('fridge', E → frOpen): the food is NOT in the item but in profile.fridges[rec.fid] {w: world, at, on, s: 12 slots of {k, b: [[how many, ms left], ...]}}. So undo, moving, selling or
     clearing a lot can't copy or lose it: frTick gives back to the bag whatever is in a fridge that isn't there any more. Without power (on: 0) its clocks run on from where they stood.
   · Electricity, for any item: PWR_GIVE what makes it, PWR_USE what needs it (units), for the whole planet; first placed, first served; on the player's own planets a network of power lines at a time (13zx-pline-0core). powerAt(rec) → {on, have, need}.
   Models m_fridge, m_mill: blender/fridge/make_fridge.py. The panel's look: z-fridge.css */
var FOOD_LASTS=864e5,SEED_LASTS=7*864e5,FOOD_DRY=new Set(['fflour','frice','fbeans','fcoffee','fnori','fsoy','fwheat','fhoney','foil','fchoc','fcocoa']);
var foodOld=k=>k==='food'||foodIs(k)&&!FOOD_DRY.has(k)||isSeed(k),lastsMs=k=>isSeed(k)?SEED_LASTS:FOOD_LASTS,foodAll=k=>k==='food'||foodIs(k),FR_KS=null;
for(const n of['m_fridge','m_mill'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});

/* ---- batches: [[how many, when or how long]], soonest first ---- */
const btSum=L=>{let n=0;if(L)for(const b of L)n+=b[0];return n;};
function btTake(L,n){const out=[];while(n>0&&L.length){const b=L[0],q=Math.min(n,b[0]);out.push([q,b[1]]);b[0]-=q;n-=q;if(b[0]<=0)L.shift();}return out;}
/* batches within ten minutes of each other are one, on the older one's clock */
function btPut(L,add){for(const[n,e]of add){if(!(n>0))continue;const b=L.find(x=>Math.abs(x[1]-e)<6e5);if(b){b[0]+=n;b[1]=Math.min(b[1],e);}else L.push([n,e]);}L.sort((a,b)=>a[1]-b[1]);}
const leftTxt=ms=>ms>=48*36e5?`${Math.floor(ms/864e5)} days left`:ms>=36e5?`${Math.floor(ms/36e5)} h left`:`${Math.max(1,Math.ceil(ms/6e4))} min left`;
const freshCol=q=>q>.5?'#7be06a':q>.2?'#ffd84a':'#ff6a4a';
const freshBar=(ms,k)=>{const q=Math.max(0,Math.min(1,ms/lastsMs(k)));return`<em class="frB" aria-hidden="true"><i style="width:${Math.round(8+92*q)}%;background:${freshCol(q)}"></i></em>`;};
/* how long the oldest of k in the bag has left, or null if it keeps */
function freshLeft(k){const L=profile.fresh&&profile.fresh.b&&profile.fresh.b[k];return foodOld(k)&&L&&L.length?Math.max(0,L[0][1]-Date.now()):null;}

var SPOIL={ks:new Map(),last:-1e12};
function spoilNote(k,n){SPOIL.ks.set(k,(SPOIL.ks.get(k)||0)+n);}
/* one small message for everything that expired, not in the middle of a flight or the title */
function spoilSay(){if(!SPOIL.ks.size||Date.now()-SPOIL.last<2e4||intro||flight||!$('title').hidden)return;const K=[...SPOIL.ks],sd=K.every(q=>isSeed(q[0])),N=new Map();for(const[k,n]of K){const m=k==='food'?'Food':isSeed(k)?seedShort(k):nameOf(k);N.set(m,(N.get(m)||0)+n);}
  const L=[...N].map(([m,n])=>`${m} ×${fmt(n)}`);SPOIL.last=Date.now();SPOIL.ks.clear();toast(`${sd?'Seeds':'Food'} expired · ${L.length>3?L.slice(0,2).join(', ')+` and ${L.length-2} more`:L.join(', ')}`);}
function freshSync(){const F=profile.fresh&&profile.fresh.b&&profile.fresh.s?profile.fresh:profile.fresh={b:{},s:{}},now=Date.now(),res=profile.res,box=profile.rinv||null;let went=0;
  const sd=new Set();for(const I of[res,box,F.b,F.s])if(I)for(const k in I)if(k.charCodeAt(0)===115&&isSeed(k)||isFish(k))sd.add(k);if(held&&(isSeed(held.k)||isFish(held.k)))sd.add(held.k);
  for(const k of[...(FR_KS||(FR_KS=['food',...Object.keys(PLATES),...Object.keys(FOOD_ING)].filter(foodOld))),...sd]){const end=now+lastsMs(k);
    const hb=held&&held.k===k?held.n:0,nb=(res[k]||0)+(hb&&held.src!=='S'?hb:0),ns=(box&&box[k]||0)+(hb&&held.src==='S'?hb:0);if(!nb&&!ns){if(F.b[k])delete F.b[k];if(F.s[k])delete F.s[k];continue;}
    const B=F.b[k]||(F.b[k]=[]),S=F.s[k]||(F.s[k]=[]);for(const L of[B,S])for(const b of L)if(b[1]>end)b[1]=end;   /* the computer's clock was put back */
    let db=nb-btSum(B),ds=ns-btSum(S);if(db<0&&ds>0){const m=Math.min(-db,ds);btPut(S,btTake(B,m));db+=m;ds-=m;}else if(ds<0&&db>0){const m=Math.min(-ds,db);btPut(B,btTake(S,m));ds+=m;db-=m;}
    for(const[L,d]of[[B,db],[S,ds]]){if(d>0)btPut(L,[[d,end]]);else if(d<0)btTake(L,-d);}
    if(!hb)for(const[L,I]of[[B,res],[S,box]])while(L.length&&L[0][1]<=now){const n=L.shift()[0];I[k]=Math.max(0,(I[k]||0)-n);spoilNote(k,n);went=1;}
    if(!B.length)delete F.b[k];if(!S.length)delete F.s[k];}
  return went;}
{const f0=saveProfile;saveProfile=function(){try{freshSync();}catch(e){console.warn(e);}return f0();};}

/* ---- the bar and the hours under food in the bag and the hotbar ---- */
function freshMark(el,k){const ms=k?freshLeft(k):null;if(ms==null)return;const h=freshBar(ms,k);if(el._fr===h)return;/* the slot may be the same one as last time (setHTML, 12): only its bar moves on */const o=el.querySelector('.frB');if(o)o.remove();el._fr=h;if(el._ti==null)el._ti=el.title;el.insertAdjacentHTML('beforeend',h);el.title=el._ti+' · '+leftTxt(ms);}
{const f0=renderBag;renderBag=function(){f0();const V=bagView();for(const el of $('invBag').querySelectorAll('.bs')){const k=V[+el.dataset.i];if(k==='fspoiled'&&!el.title.includes('throws it away'))el.title+=' · right click throws it away';else freshMark(el,k);}};
 const h0=renderHot;renderHot=function(){h0();for(const el of $('hotbar').children)freshMark(el,profile.hot[+el.dataset.i]);};}

/* ---- spoiled food ---- */
ICON.fspoiled=`<svg viewBox="0 0 32 32" width="1em" height="1em" style="font-size:1.15em" aria-hidden="true"><g stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M16 11c5.500-3.500 11.500 0 10.500 7.500C25.500 25 21.500 28.500 16 27c-5.500 1.500-9.500-2-10.500-8.500C4.500 11 10.500 7.500 16 11Z" fill="#8a7a3c"/><path d="M20 10.500c4.500-1.500 7.500 2 6.500 7.500-1 5-3.500 8-6.500 9 1-3-3-3.500-1.500-7 1.300-3-1.500-5.500 1.500-9.500Z" fill="#5f8f3f" stroke-width="1.600"/><path d="M16 11c-.5-2.500.5-4 2-5" fill="none"/><path d="M8.500 4.500c-1.500 1.500 1.500 2.500 0 4.500M12.500 2.500c-1.500 1.500 1.500 2.500 0 4.500M25 3.500c-1.500 1.500 1.500 2.500 0 4.500" fill="none" stroke="#8fd05a"/></g><g fill="#c7e88a"><circle cx="22.500" cy="15" r="1.300"/><circle cx="23.500" cy="19" r="1"/><circle cx="20.500" cy="22.500" r="1.200"/></g><path d="m9 16 2.600 2.600M11.600 16 9 18.600M14 16l2.600 2.600M16.600 16 14 18.600M10 23.200c1.500-1.700 4-1.700 5.500 0" fill="none" stroke="#14112b" stroke-width="1.700" stroke-linecap="round"/></svg>`;
INV.push(['fspoiled','Spoiled food']);HOT_ORDER.push('fspoiled');RESN.fspoiled='spoiled food';ITEM_WORTH.fspoiled=0;profile.res.fspoiled=profile.res.fspoiled||0;
{const l0=lhMake;lhMake=function(k){if(k!=='fspoiled')return l0(k);const g=new THREE.Group(),add=(r,c,x,y,z,sy=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),toonMat(c));o.position.set(x,y,z);o.scale.y=sy;o.castShadow=true;g.add(o);};
  add(.075,'#8a7a3c',0,.06,0,.85);add(.052,'#5f8f3f',.045,.075,.012);add(.035,'#6fa04a',.02,.115,-.02);add(.012,'#c7e88a',.085,.09,.035);add(.010,'#c7e88a',.07,.112,.03);add(.011,'#c7e88a',.03,.142,0);lhInk(g);g.scale.setScalar(1.5);return g;};}
function spoilBin(){const n=profile.res.fspoiled||0;if(!n)return;profile.res.fspoiled=0;saveProfile();try{sample('foley-paper-slide',{g:.5});sample('impact-light-soft',{at:.16,rate:.8,g:.3});}catch(e){}hotSig='';renderHot();renderBag();toast('Threw the spoiled food away',true);}
$('invBag').addEventListener('contextmenu',e=>{const b=e.target.closest('.bs');if(b&&slotGet('G',+b.dataset.i)==='fspoiled'){e.preventDefault();spoilBin();}});
/* compost: one on a growing crop brings it a quarter of its time further */
const COMPOST=.25,compostAt=x=>!!(x&&SEED_T[x.rec.type]&&x.rec.t0&&growP(x.rec,x.def.grow)<1);
function compostUse(x){if(!((profile.res.fspoiled||0)>0))return;profile.res.fspoiled--;x.rec.t0-=x.def.grow*COMPOST*1000;dnaNoUndo();commit();saveProfile();hotSig='';renderHot();spearThrust=.35;try{sample('foley-fabric-slide',{rate:.8,g:.45,dur:.35});sample('pop-large-bubble',{at:.14,rate:.7,g:.3});}catch(e){}toast(`Compost on the ${x.def.name.toLowerCase()} · it grows on faster`,true);}

/* ---- electricity ---- */
var PWR_GIVE={hmill:1,fwind:4,fcoalgen:6},PWR_USE={fridge:1};
function powerList(){const it=state.items;let have=0,need=0;const L=[];for(const k in it){const r=it[k];if(r.bp||r.lot&&state.lots[r.lot]?.npc/* another player's: his own electricity */)continue;const g=PWR_GIVE[r.type],u=PWR_USE[r.type];if(g)have+=g;if(u){need+=u;L.push([r,u,need]);}}return{have,need,L};}
function powerAt(rec){const P=powerList();if(rec&&rec.lot&&state.lots[rec.lot]?.npc)return{on:true,have:P.have,need:P.need};const x=P.L.find(q=>q[0]===rec);return{on:!!x&&x[2]<=P.have,have:P.have,need:P.need};}
var PWR_NONE='No energy · build a Little windmill, a Wind turbine or a Coal generator',powerTxt=(P,t)=>P.on?`Uses ${enH(PWR_USE[t]||0)} an hour · ${enUsed(P)}`:P.have?`Not enough energy (needs ${enH(P.need)} an hour, there is ${enH(P.have)}) · build another Little windmill`:PWR_NONE;/* energy an hour: 13zy-energy-hud */

/* ---- the things ---- */
RAD.fridge=.62;RAD.hmill=.62;
var FR={fid:null,t:0,v:0,on:{},hum:null,miss:{}},FR_SH=[1.215,.885,.555],FR_N=12;
{const add=it=>{ITEMS.push(it);ITEM_BY[it.id]=it;};
 add({id:'fridge',name:'Fridge',cat:'home',th:'earth',price:400,make(rec){const g=new THREE.Group(),P=machineModel('m_fridge',g),box=new THREE.Group();g.add(box);let e=0,v=0,l=0,ver=-1,try0=0,was=0,lit=null;box.visible=false;for(const n of['In','DoorIn','Glow'])if(P[n])P[n].w.visible=false;
   g.userData.anim=t=>{const dt=Math.min(.05,Math.max(0,t-l));l=t;const open=!!(rec&&rec.fid&&FR.fid===rec.fid),on=!!(rec&&rec.fid&&FR.on[rec.fid]);v+=((open?1:0)-e)*(open?70:110)*dt;v*=Math.pow(open?.0009:.00002,dt);e+=v*dt;if(e<0){e=0;v=0;}
     if(was!==open){was=open;frDoorSound(open);}for(const n of['Door','DoorIn'])machSpin(P[n],-e*1.95);const see=e>.004;for(const n of['In','DoorIn','Glow'])if(P[n])P[n].w.visible=see;box.visible=see;
     if(P.Arr0)P.Arr0.mt.color.set(on?0xffd83a:0x33343c);if(P.Glow)P.Glow.mt.color.setScalar(on?1.35:.32);
     if(see&&rec&&(ver!==FR.v||try0&&t>try0)){ver=FR.v;try0=frFill(box,rec.fid)?0:t+.4;lit=null;}
     if(see&&lit!==on){lit=on;const A=machMats().toon,B=frLit();for(const o of[P.In&&P.In.w,P.DoorIn&&P.DoorIn.w,box])if(o)o.traverse(m=>{if(m.material===A||m.material===B)m.material=on?B:A;});}};
   g.userData.anim(0);return g;}});
 add({id:'hmill',name:'Little windmill',cat:'home',th:'earth',price:150,make(){const g=new THREE.Group(),P=machineModel('m_mill',g);let a=Math.random()*6,l=0;const ph=Math.random()*9;g.userData.anim=t=>{const dt=Math.min(.1,Math.max(0,t-l));l=t;a+=dt*(2.1+.9*Math.sin(t*.37+ph)+.4*Math.sin(t*1.1+ph));machSpin(P.Rotor,a);machGlow(P.Glow,1+.18*Math.sin(t*5+ph));};return g;}});}
/* the lamp inside: what's in there glows a little by itself (no real light, those are few) */
function frLit(){if(!FR.lit){FR.lit=machMats().toon.clone();FR.lit.emissive.set(0x6e5c34);}return FR.lit;}
/* what's in it, standing on its three shelves; false while some models are still on their way */
function frFill(box,fid,at){box.clear();const F=frOf(fid);let all=true;if(!F)return true;F.s.forEach((q,i)=>{if(!q)return;const o=lhMake(q.k);if(!o){if(q.k!=='food')all=false;return;}const W=new THREE.Group();W.add(o);const b=new THREE.Box3().setFromObject(W),z=b.getSize(new V3()),c=b.getCenter(new V3()),s=Math.min((at?.15:.185)/Math.max(z.x,z.z),(at?.17:.24)/z.y);
    o.position.sub(new V3(c.x,b.min.y,c.z));W.scale.setScalar(s);if(at)at(i,W);else W.position.set(-.30+.20*(i%4),FR_SH[i>>2],.04+.05*(i%2));W.traverse(m=>{m.raycast=()=>{};m.castShadow=false;});box.add(W);});return all;}
function frDoorSound(open){try{if(open){sample('mechanical-latch-heavy',{rate:1.15,g:.4});sample('foley-glass-slide',{at:.12,rate:.8,g:.22});}else{sample('impact-medium-soft',{at:.12,rate:.7,g:.45});sample('mechanical-latch-light',{at:.16,rate:.8,g:.35});}}catch(e){}}

/* ---- the food in a fridge ---- */
/* what keeps things fresh (own: it opens by itself, not through frOpen's right click · age: food in it gets older like in the bag · sl how many places, FR_N otherwise): n its name, ok(k) what goes in, pw it needs electricity for that, and the words in its panel. The contents are profile.fridges[rec.fid] for all of them (t: which kind) */
var FR_BOX={fridge:{n:'Fridge',ok:k=>foodAll(k)||k==='tberry',pw:1,full:'The fridge is full · it holds 12 kinds of food',mine:'Your food',none:'No food in your bag.',back:'The food from the fridge is in your bag'},
 fcrate:{n:'Crate',ok:k=>k==='food'||k==='tberry'||!!FOOD_ING[k],keep:'Ingredients in here never go bad',full:'The crate is full · it holds 12 kinds of ingredients',mine:'Your ingredients',none:'No ingredients in your bag.',back:'The ingredients from the crate are in your bag'},
 fpallet:{n:'Sacks',ok:k=>isSeed(k),keep:'Seeds in here never go bad',full:'The sacks are full · they hold 12 kinds of seeds',mine:'Your seeds',none:'No seeds in your bag.',back:'The seeds from the sacks are in your bag'}};
const frBox=F=>FR_BOX[F&&F.t]||FR_BOX.fridge,seedShort=k=>{const s=seedOf(k);return s?SEED_T[s.type][0]+' seed':'Seed';};
const frOf=fid=>fid&&typeof NPL==='object'&&NPL.box&&fid.startsWith('npl|')?NPL.box(fid)/* another player's shelf (13cp3) */:fid&&profile.fridges&&profile.fridges[fid]||null;
function frMake(rec){if(!rec.fid||!frOf(rec.fid)){if(!rec.fid){rec.fid='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);save();}(profile.fridges||(profile.fridges={}))[rec.fid]={w:here(),t:rec.type,at:Date.now(),on:FR_BOX[rec.type].age?0:!FR_BOX[rec.type].pw||powerAt(rec).on?1:0,s:Array(FR_BOX[rec.type].sl||FR_N).fill(null)};saveProfile();}return frOf(rec.fid);}
/* a fridge's clocks up to now; what went off is gone */
function frAge(F,now){const el=Math.max(0,now-F.at);F.at=now;if(F.on||!el)return 0;let went=0;for(let i=0;i<F.s.length;i++){const q=F.s[i];if(!q||!foodOld(q.k))continue;for(const b of q.b)b[1]-=el;let n=0;while(q.b.length&&q.b[0][1]<=0)n+=q.b.shift()[0];if(!n)continue;went=1;spoilNote(q.k,n);if(!q.b.length)F.s[i]=null;}return went;}
/* n of slot i into the bag, oldest first, their clocks with them */
function frOut(F,i,n){const q=F.s[i];if(!q)return 0;const now=Date.now(),out=btTake(q.b,Math.min(n,btSum(q.b))),m=btSum(out);if(!q.b.length)F.s[i]=null;if(!m)return 0;freshSync();
  if(foodOld(q.k))btPut(profile.fresh.b[q.k]||(profile.fresh.b[q.k]=[]),out.map(b=>[b[0],now+b[1]]));profile.res[q.k]=(profile.res[q.k]||0)+m;if(isSeed(q.k))seedReg(q.k);return m;}
/* n of k from the bag into slot i (or where k already is, or the first free one) */
function frIn(F,k,n,i=-1){freshSync();n=Math.min(n,profile.res[k]||0);if(!(n>0)||!frBox(F).ok(k))return 0;const has=F.s.findIndex(q=>q&&q.k===k);if(has>=0)i=has;else if(i<0||F.s[i])i=F.s.indexOf(null);if(i<0)return-1;
  const now=Date.now(),L=profile.fresh.b[k],bs=foodOld(k)&&L?btTake(L,n).map(b=>[b[0],b[1]-now]):[[n,FOOD_LASTS]];profile.res[k]-=n;btPut((F.s[i]||(F.s[i]={k,b:[]})).b,bs);return n;}
const frAll=q=>btSum(q&&q.b);
/* once a second: clocks, power, and food of fridges that are gone back to the bag */
function frTick(dt){FR.t+=dt;frHum();if(FR.t<1)return;FR.t=0;const now=Date.now();let went=freshSync(),chg=0;const P=powerList(),mine={},w=here(),calm=!flight&&!intro&&!moving;
  /* every fridge has its own id; a copied one gets a new one (and is empty) */
  for(const[r,,sum]of P.L)if(r.type==='fridge'){if(!r.fid||r.fid in mine)r.fid='r'+now.toString(36)+Math.random().toString(36).slice(2,6);mine[r.fid]=powerAt(r).on;}
  for(const k in state.items){const r=state.items[k];if(!FR_BOX[r.type]||FR_BOX[r.type].pw||r.bp||!r.fid)continue;if(r.fid in mine)r.fid='r'+now.toString(36)+Math.random().toString(36).slice(2,6);mine[r.fid]=!FR_BOX[r.type].age;}FR.on=mine;
  for(const id in profile.fridges||{}){const F=profile.fridges[id];if(frAge(F,now)){went=1;FR.v++;}
    const at=id in mine,gone=!at&&(F.w===w?calm:F.w==='home'&&profile.homeBoom);if(at){FR.miss[id]=0;F.w=w;const on=mine[id]?1:0;if(F.on!==on){F.on=on;chg=1;if(!on&&F.s.some(Boolean)){const q=P.L.find(z=>z[0].fid===id),z=q?powerAt(q[0]):P;toast(`The fridge has no energy · ${z.why==='line'?'its lot has no power line':P.have?'it has to be made first':'build a Little windmill'}`);};}}
    else if(gone&&(FR.miss[id]=(FR.miss[id]||0)+1)>2){let n=0;for(let i=0;i<F.s.length;i++)if(F.s[i])n+=frOut(F,i,Infinity);delete profile.fridges[id];delete FR.miss[id];chg=1;if(n){hotSig='';renderHot();if(!$('inv').hidden)renderBag();toast(frBox(F).back,true);}if(FR.fid===id)frClose();}}
  if(went||chg){saveProfile();if(went){hotSig='';renderHot();if(!$('inv').hidden)renderBag();}}if(FR.fid&&(went||chg||(FR.r=(FR.r||0)+1)%20===0))frRender();spoilSay();}
{const f0=useTick;let err=0;useTick=function(dt){try{frTick(dt);}catch(e){if(!err){err=1;console.error(e);}}return f0(dt);};}
/* the compressor: a low, quiet hum near a fridge that's on, a little louder with the door open */
function frHum(){const A=actx;let k=0;if(A&&SET.vol&&fp&&!fp.inRocket&&!flight)for(const[key,o]of FR.near||[]){const r=state.items[key];if(r&&r.fid&&FR.on[r.fid])k=Math.max(k,hearK(o.getWorldPosition(_frP),6)*(FR.fid===r.fid?1.4:1));}
  if(!FR.nt||performance.now()>FR.nt){FR.nt=performance.now()+1500;FR.near=[...objs.items].filter(([key])=>state.items[key]?.type==='fridge');}
  if(!FR.hum){if(k<.02)return;const out=A.createGain(),lp=A.createBiquadFilter(),n=A.createBufferSource(),b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0),os=[];out.gain.value=0;lp.type='lowpass';lp.frequency.value=210;let v=0;for(let i=0;i<d.length;i++){v=v*.985+(Math.random()*2-1)*.05;d[i]=v*(.85+.15*Math.sin(i/A.sampleRate*Math.PI*2*8));}
    n.buffer=b;n.loop=true;n.connect(lp);n.start();os.push(n);for(const[f,g]of[[50,.30],[100,.22],[150.4,.07]]){const o=A.createOscillator(),q=A.createGain();o.frequency.value=f;q.gain.value=g;o.connect(q).connect(lp);o.start();os.push(o);}lp.connect(out).connect(sfxGain);FR.hum={out,os};}
  FR.hum.out.gain.setTargetAtTime(.10*k,A.currentTime,.25);if(k<.005){if((FR.hum.q=(FR.hum.q||0)+1)>200){for(const o of FR.hum.os)try{o.stop();}catch(e){}FR.hum.out.disconnect();FR.hum=null;}}else FR.hum.q=0;}
const _frP=new V3();

/* ---- E: its panel, beside the open fridge ---- */
MOUSE_PANELS.push('frPan');
const BOLT_SVG='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M16.500 3 6 16h7l-2 9 11-13.500h-7.500Z" fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/></svg>';
function frSlot(side,i,k,n,ms,old){const nm=k?k==='food'?'Food':isSeed(k)?seedShort(k):nameOf(k):'',t=k?ms==null?'keeps':old?leftTxt(ms):'':'';return`<button class="frS${k?'':' none'}${k==='fspoiled'?' bad':''}" data-side="${side}" data-i="${i}" ${k?`data-k="${k}" draggable="true" title="${esc(isSeed(k)?nameOf(k):nm)}${t?' · '+t:''}${ITEM_SUB[k]?' · '+ITEM_SUB[k]:''}"`:''} aria-label="${k?esc(`${nm}, ${n}${t?', '+t:''}`):'Empty'}">${k?`<span class="frI">${ICON[k]||'•'}${n>1?`<b>${stackTxt(n)}</b>`:''}</span><small>${esc(nm)}${subTag(k)}</small>${ms!=null&&k!=='fspoiled'?freshBar(ms,k):''}`:''}</button>`;}
function frBagKs(B=FR_BOX.fridge){return INV.map(x=>x[0]).filter(k=>B.ok(k)&&(profile.res[k]||0)>0);}
function frRender(){const el=$('frPan'),F=frOf(FR.fid);if(!el||el.hidden)return;if(!F)return frClose();freshSync();const X=frBox(F),rec=FR.rec(),P=!X.pw?{on:!X.age}:rec?powerAt(rec):{on:false,have:0,need:1},L=frBagKs(X),sc=el.querySelector('.frBag')?.scrollTop||0,foc=document.activeElement?.closest?.('#frPan .frS'),fk=foc&&[foc.dataset.side,foc.dataset.i];F.on=P.on?1:0;
  el.innerHTML=`<div class="frBox${X.pw?'':' frW'}" role="dialog" aria-label="${X.n}"><header><h2>${X.n}</h2><button class="frX" data-x="1" aria-label="Close">✕</button></header>
   ${X.pw?`<p class="frP ${P.on?'on':'off'}">${BOLT_SVG}<span>${P.on?`Cold · the food in here doesn't age<small>${powerTxt(P)}</small>`:`${powerTxt(P)}<small>Food in here goes off like anywhere else</small>`}</span></p>`:X.keep?`<p class="frP on"><span>${X.keep}</span></p>`:X.top?X.top():''}
   <div class="frIn${P.on?' on':''}" aria-label="Inside">${F.s.map((q,i)=>frSlot('F',i,q&&q.k,frAll(q),q&&foodOld(q.k)?q.b[0][1]:q&&q.k==='fspoiled'?0:null,1)).join('')}</div>
   <h3>${X.mine}</h3><div class="frBag" aria-label="${X.mine}">${L.length?L.map((k,i)=>frSlot('B',i,k,profile.res[k],freshLeft(k),1)).join(''):`<p>${X.none}</p>`}</div>
   <footer>Click moves all of it · right click moves one</footer></div>`;const b=el.querySelector('.frBag');if(b)b.scrollTop=sc;if(fk)el.querySelector(`.frS[data-side="${fk[0]}"][data-i="${fk[1]}"]`)?.focus();}
function frMoved(n){if(n===-1){toast(frBox(frOf(FR.fid)).full);return;}if(!n)return;FR.v++;try{sample('foley-plastic-slide',{rate:1.2+Math.random()*.2,g:.35});}catch(e){}saveProfile();hotSig='';renderHot();if(!$('inv').hidden)renderBag();frRender();}
function frGo(side,i,k,one,to=-1){const F=frOf(FR.fid);if(!F)return;frAge(F,Date.now());if(side==='F'){const q=F.s[i];if(q)frMoved(frOut(F,i,one?1:Infinity));}else if(k)frMoved(frIn(F,k,one?1:Infinity,to));}
function frOpen(x){const rec=x.rec,F=frMake(rec);frAge(F,Date.now());let el=$('frPan');if(!el){el=document.createElement('div');el.id='frPan';document.body.appendChild(el);let dr=null;
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))return frClose();const b=e.target.closest('.frS');if(b&&b.dataset.k)frGo(b.dataset.side,+b.dataset.i,b.dataset.k,false);});
    el.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('.frS');if(b&&b.dataset.k)frGo(b.dataset.side,+b.dataset.i,b.dataset.k,true);});
    el.addEventListener('dragstart',e=>{const b=e.target.closest('.frS');if(!b||!b.dataset.k)return e.preventDefault();dr={s:b.dataset.side,i:+b.dataset.i,k:b.dataset.k};e.dataTransfer.setData('text/plain','food');e.dataTransfer.effectAllowed='move';});
    el.addEventListener('dragover',e=>{if(dr&&e.target.closest('.frIn,.frBag'))e.preventDefault();});el.addEventListener('dragend',()=>dr=null);
    el.addEventListener('drop',e=>{const inn=e.target.closest('.frIn'),bag=e.target.closest('.frBag');if(!dr||!inn&&!bag)return;e.preventDefault();const d=dr,b=e.target.closest('.frS'),to=inn&&b?+b.dataset.i:-1;dr=null;
      if(d.s==='F'&&inn){const F=frOf(FR.fid);if(!F||to<0||to===d.i)return;[F.s[to],F.s[d.i]]=[F.s[d.i],F.s[to]];frMoved(1);}else if(d.s==='F'&&bag||d.s==='B'&&inn)frGo(d.s,d.i,d.k,false,to);});}
  FR.fid=rec.fid;FR.v++;FR.rec=()=>{const id=FR.fid;for(const k in state.items)if(state.items[k].fid===id)return state.items[k];return null;};FR.on[rec.fid]=!FR_BOX[rec.type].pw||powerAt(rec).on;el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}saveProfile();frRender();}
function frClose(){const el=$('frPan');FR.fid=null;if(!el||el.hidden)return;el.hidden=true;canvas.focus();try{if(fp)lockPointer();}catch(e){}}
addEventListener('keydown',e=>{const el=$('frPan');if(el&&!el.hidden&&(e.code==='Escape'||e.code==='KeyE')){e.preventDefault();e.stopImmediatePropagation();frClose();}},true);
const frFree=()=>fp&&!dlg&&!fp.hs&&!fp.inRocket&&!fp.dive&&!fp.sit&&!fp.board&&!NEED.trip&&!VIT.down&&!(PET&&PET.carry);
{const f0=fpInteract;fpInteract=function(how){if(frFree()&&(how==='key'||how==='click'&&heldItem()==='fspoiled')){aimCenter();const x=labCropAt();if(how==='key'&&x&&FR_BOX[x.rec.type]&&!FR_BOX[x.rec.type].own){frOpen(x);return;}
    if(how==='click'){if(compostAt(x))compostUse(x);else toast('Spoiled food · click a growing crop to use it as compost, or right click it in the bag to throw it away');return;}}return f0(how);};}
/* the line under the crosshair */
function frTip(){if(!frFree())return'';aimCenter();const x=labCropAt();if(!x)return'';const t=x.rec.type;
  if(FR_BOX[t]&&!FR_BOX[t].pw&&!FR_BOX[t].own){const F=frOf(x.rec.fid),n=F?F.s.filter(Boolean).length:0;return`<b>${esc(x.rec.stn||FR_BOX[t].n)}</b> · ${n} of ${FR_BOX[t].sl||FR_N}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Open</span></div>`;}
  if(t==='fridge'){const P=powerAt(x.rec),F=frOf(x.rec.fid),n=F?F.s.filter(Boolean).length:0;return`<b>${esc(x.rec.stn||'Fridge')}</b> · ${n} of ${FR_N}<small class="${P.on?'pwOn':'pwOff'}">${BOLT_SVG}${powerTxt(P,t)}</small><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Open</span></div>`;}
  if(PWR_GIVE[t]){const P=powerAt(x.rec);return`<b>${esc(x.def.name)}</b><small class="pwOn">${BOLT_SVG}Makes ${enH(PWR_GIVE[t])} an hour · ${enUsed(P)}</small>`;}
  if(heldItem()==='fspoiled'&&compostAt(x))return`<b>${esc(x.def.name)}</b> · ${Math.floor(growP(x.rec,x.def.grow)*100)}% grown<div class="keys"><span>${LMB_ICON}Put the spoiled food on it as compost</span></div>`;return'';}
{const f0=updateBpTip0;let was='';updateBpTip0=function(el){const h=frTip();if(h){if(was!==h||!el.querySelector('b')){el.innerHTML=h;was=h;}el.classList.add('on','frT');return;}if(was){was='';el.classList.remove('frT');}return f0(el);};}
