/* ---------- cooking a whole batch (12v8c) ----------
   The user's rules: you cook one plate by hand (12v8), and the rest of the batch is simply there with it: one plate on the station with a number over it. Right click takes one, left click takes all; both go in the bag, and from there in a fridge, as one stack.
   How many: the − 1 + row under the dish in the crafting menu (KCB.n, at most KCB.MAX, never more than there are ingredients for). It starts at 1, in a diner's kitchen (KCB.shop, 13n5f2) at as many as you can. One plate made at home goes straight into the bag, as ever.
   What stands there is NOT in the item: the station's record only has an id (rec.ks), the plates are profile.stacks[id] = {w world, at, on 0, s:[{k, b:[[how many, ms left]]}], p [x,y,z in the station's own space]}, the way a fridge keeps its food (12v5). So undo, moving or selling can't copy or lose
   them: is the station gone, they're back in the bag. They go off like food in the bag.
   stkPut(rec,k,n,p) adds (another dish there goes to the bag first) · stkOf(rec) → F or null · stkTake(F,n) → into the bag · stkOut(F) one out of it for the diner's staff. */
var KCB={MAX:8,n:{},shop:()=>false,M:new Map(),miss:{}},stkOf=rec=>rec&&rec.ks&&profile.stacks&&profile.stacks[rec.ks]||null,stkN=F=>F&&F.s[0]?frAll(F.s[0]):0,stkPut,stkTake,stkOut;
{
const each=c=>Object.entries(c.need),most=c=>{if(CREATIVE)return KCB.MAX;let n=KCB.MAX;for(const[k,v]of each(c))n=Math.min(n,Math.floor((profile.res[k]||0)/v));return Math.max(0,n);};
const stNow=id=>{const s=KC_OF[id],N=s&&kcNear(s);return N||null;},shop=id=>{const N=stNow(id);return!!N&&KCB.shop(N);};
KCB.many=c=>{const m=Math.max(1,most(c)),n=KCB.n[c.id];return Math.min(m,n||(shop(c.id)?m:1));};
const isDish=c=>!!(c&&KC_OF[c.id]);
/* ================= how many, in the crafting menu ================= */
{const f0=craftFill;craftFill=function(c){f0(c);let e=$('kcN');if(!isDish(c)||craftLocked(c)){if(e)e.hidden=true;return;}if(!e){e=document.createElement('div');e.id='kcN';e.setAttribute('role','group');e.setAttribute('aria-label','How many plates');$('invItemCraft').before(e);e.addEventListener('click',q=>{const b=q.target.closest('button'),r=RECIPES.find(x=>x.id===IVP.k);if(!b||!r)return;KCB.n[r.id]=Math.max(1,Math.min(Math.max(1,most(r)),KCB.many(r)+ +b.dataset.d));sfx('pick');craftFill(r);});}
   const n=KCB.many(c),m=most(c);e.hidden=false;const h=`<button data-d="-1" aria-label="Fewer" ${n<=1?'disabled':''}>−</button><b>${n===1?'1 plate':n+' plates'}</b><button data-d="1" aria-label="More" ${n>=m?'disabled':''}>+</button>`;if(e._h!==h){const f=document.activeElement&&e.contains(document.activeElement)&&document.activeElement.dataset.d;e._h=h;e.innerHTML=h;if(f)e.querySelector(`[data-d="${f}"]`)?.focus();}
   if(n>1){const q={};for(const[k,v]of each(c))q[k]=v*n;$('invItemCost').innerHTML=craftCostHTML({...c,need:q});}};}
/* ================= cooked: all of it is paid for and made in the one step 12v8 knows ================= */
{const p0=kcPay;kcPay=function(H){const K=KCK,c=H.rc,n=c&&H.kn?Math.min(H.kn,Math.max(1,most(c))):1;if(!c||n<2&&!H.kshop)return p0(H);if(!have(c.need))return p0(H);K.paid=1;const q={};for(const[k,v]of each(c))q[k]=v*n;needPay(q);const w=kv(...(K.fin||[0,0,0]));H.o.updateMatrixWorld(true);const p=H.o.worldToLocal(K.w(w));stkPut(K.rec,c.id,n,[p.x,p.y,p.z]);const F=stkOf(K.rec);if(F)F.hid=1;H.stk=F;H.kn=n;saveProfile();try{renderInv();}catch(e){}return true;};
 const e0=kcEnd;kcEnd=function(H,ok){const F=H.stk;if(F){delete F.hid;const k=F.s[0]&&F.s[0].k;KCB.pop=F;const t0=toast;try{toast=()=>{};e0(H,ok);}finally{toast=t0;}if(k)toast(`${nameOf(k)} ×${H.kn} on the ${ITEM_BY[state.items[H.key]?.type]?.name.toLowerCase()||'worktop'}`,true);try{sample('pop-large-bubble',{g:.4,rate:1.1});}catch(e){}/* and he looks at it */if(ok&&fp&&F.p&&H.o){const e=fp.p.clone().multiplyScalar(R+(fp.y||0)+1.6/* EYE, 05 */),d=H.o.localToWorld(new V3(...F.p)).addScaledVector(fp.p,.08).sub(e),u=d.dot(fp.p),l=d.addScaledVector(fp.p,-u).length();if(l>.05){fp.f.copy(d.divideScalar(l));fp.pitch=Math.max(-1.1,Math.min(.3,Math.atan2(u,l)));}}return;}return e0(H,ok);};
 const o0=kcOver;kcOver=function(){for(const id in profile.stacks||{})delete profile.stacks[id].hid;return o0();};
 const c0=kcCook;kcCook=function(id){const c=RECIPES.find(r=>r.id===id),n=c?KCB.many(c):1,sh=c&&shop(id),r=c0(id);const H=fp&&fp.hs;if(r&&H&&H.k==='cook'&&H.rc===c&&H.kn==null){H.kn=n;H.kshop=sh;}return r;};
 const t0=kcTada;kcTada=function(K,x,z,o={}){K.fin=[x,o.y||0,z];return t0(K,x,z,o);};}
/* ================= what stands there ================= */
const LASTS=()=>FOOD_LASTS;
stkPut=function(rec,k,n,p){const A=profile.stacks||(profile.stacks={});let F=stkOf(rec);if(!F){rec.ks='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);F=A[rec.ks]={w:here(),at:Date.now(),on:0,s:[null]};save();}frAge(F,Date.now());if(F.s[0]&&F.s[0].k!==k)frOut(F,0,Infinity);const q=F.s[0]||(F.s[0]={k,b:[]});btPut(q.b,[[n,LASTS()]]);if(p)F.p=p.map(v=>+v.toFixed(3));F.v=(F.v||0)+1;return F;};
stkOut=function(F){if(!stkN(F))return null;const b=btTake(F.s[0].b,1);if(!F.s[0].b.length)F.s[0]=null;F.v=(F.v||0)+1;return b[0]||null;};
stkTake=function(F,n){if(!F||!F.s[0])return 0;frAge(F,Date.now());if(!F.s[0])return 0;const k=F.s[0].k,m=frOut(F,0,n);F.v=(F.v||0)+1;if(m){saveProfile();hotSig='';renderHot();if(!$('inv').hidden)renderBag();try{sample('foley-glass-slide',{g:.4,rate:1.15});}catch(e){}}return m;};
/* the plate and its number */
function tag(n){const c=document.createElement('canvas');c.width=128;c.height=72;const x=c.getContext('2d');x.font='700 46px Fredoka,system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.strokeStyle='#14112b';x.fillStyle='#fff7e4';x.beginPath();x.roundRect(8,6,112,60,26);x.fill();x.stroke();x.fillStyle='#14112b';x.fillText('×'+n,64,39);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(.26,.146,1);s.raycast=()=>{};return s;}
const drop=E=>{E.g.removeFromParent();if(E.s){E.s.material.map.dispose();E.s.material.dispose();}};
let tm=0,tl=0;const _w=new THREE.Vector3();
function tick(dt){for(const E of KCB.M.values())if(E.t<.5&&E.m){E.t+=dt;const s=kcEl(kC(E.t/.45));E.m.scale.setScalar(E.k*Math.max(.01,s));}
  if((tl+=dt)<.12&&!KCB.dirty)return;tm+=tl;tl=0;KCB.dirty=0;const A=profile.stacks;if(!A&&!KCB.M.size)return;const seen={},w=here(),sec=tm>=1;if(sec)tm=0;const now=Date.now();let ch=0;
  for(const key in state.items){const r=state.items[key];if(!r.ks)continue;if(!A||!A[r.ks]||r.ks in seen){delete r.ks;continue;}const F=A[r.ks];if(!stkN(F)&&!F.hid){delete A[r.ks];delete r.ks;ch=1;continue;}seen[r.ks]=1;F.w=w;KCB.miss[r.ks]=0;const o=objs.items.get(key);if(!o)continue;let E=KCB.M.get(r.ks);const see=!F.hid&&F.p;
    if(!E||E.o!==o||E.k0!==F.s[0].k||E.v!==F.v){if(E)drop(E);E={g:new THREE.Group(),o,k0:F.s[0].k,v:F.v,t:KCB.pop===F?0:1,k:1,key,F};if(KCB.pop===F)KCB.pop=null;KCB.M.set(r.ks,E);o.add(E.g);E.g.userData.key=key;if(F.p)E.g.position.set(...F.p);const n=stkN(F);if(n>1){E.s=tag(n);E.s.position.y=.34;E.g.add(E.s);}}
    if(!E.m){const m=lhMake(E.k0);if(m){const W=new THREE.Group();W.add(m);const b=new THREE.Box3().setFromObject(W),z=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),s=E.k=.34/Math.max(z.x,z.z,.01);m.position.sub(new THREE.Vector3(c.x,b.min.y,c.z));W.scale.setScalar(E.t<.5?.01:s);W.traverse(q=>{q.raycast=()=>{};q.castShadow=false;});E.m=W;E.g.add(W);if(E.s)E.s.position.y=z.y*s+.12;}}
    E.g.visible=!!see;}
  for(const[id,E]of KCB.M)if(!seen[id]||!E.g.parent){drop(E);KCB.M.delete(id);}
  if(sec&&A){const calm=!flight&&!intro&&!moving;for(const id in A){const F=A[id];if(F.hid&&!KCK)delete F.hid;if(frAge(F,now)){ch=1;F.v=(F.v||0)+1;}if(!stkN(F)&&!(id in seen)){delete A[id];ch=1;continue;}if(!(id in seen)&&(F.w===w?calm:F.w==='home'&&profile.homeBoom)&&(KCB.miss[id]=(KCB.miss[id]||0)+1)>2){const k=F.s[0]&&F.s[0].k,n=frOut(F,0,Infinity);delete A[id];delete KCB.miss[id];ch=1;if(n){hotSig='';renderHot();toast(`${nameOf(k)} ×${n} is in your bag`,true);}}}if(ch)saveProfile();}}
{const f0=bolTick;let err=0;bolTick=function(dt){try{tick(dt);}catch(e){if(!err){err=1;console.error('batches',e);}}return f0(dt);};}
/* ================= taking them ================= */
const at=()=>{if(!KCB.M.size||!frFree())return null;aimCenter();const me=fp.p.clone().multiplyScalar(R+(fp.y||0));let b=null,bd=.30;for(const E of KCB.M.values()){if(!E.g.visible||!stkN(E.F))continue;E.g.getWorldPosition(_w).addScaledVector(fp.p,.06);if(_w.distanceTo(me)>2.8)continue;const d=ray.ray.distanceToPoint(_w);if(d<bd){bd=d;b=E;}}return b;};
KCB.at=at;
{const f0=fpInteract;fpInteract=function(how){const E=how==='key'||how==='click'?at():null;if(E){const k=E.k0,n=stkTake(E.F,how==='key'?1:Infinity);if(n){KCB.dirty=1;toast(`${nameOf(k)}${n>1?' ×'+n:''}`,true);return;}}return f0(how);};
 /* (an empty hand would shoot water) */const l0=leftUse;leftUse=function(){return at()?fpInteract('click'):l0();};
 const t0=frTip;frTip=function(){const E=at();if(!E)return t0();const n=stkN(E.F);return`<b>${esc(nameOf(E.k0))}</b> · ${n}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Take one</span>${n>1?`<span>${LMB_ICON}Take all</span>`:''}</div>`;};}
}
