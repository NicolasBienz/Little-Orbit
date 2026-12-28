/* ---------- weapon levels, attachments, perks (13zy-arms-0core) ----------
   Every weapon has a level, 1 to 10, that grows by using it: ARMS.hit (called where a blow, a bullet or a blast lands: 13zx-guns-1, 13zx-guns-d4, 13zx-weapons-0) counts the damage done to a real enemy, what xpKill gives for beating one, bosses more. Practice targets give at most PRAC points a weapon.
   Each level above the first lets him CHOOSE one attachment out of those open at his level (def.lv); what he chose is his for good and goes on and off as he likes, one a slot, in the class editor (13zy-class-1edit).
     profile.arms = {x:{weapon: points}, o:{weapon: [chosen ids]}, f:{weapon: {slot: id}} worn last (counts outside a class), q:{weapon: points from practice}, b: bosses beaten}
     a class (profile.cl.L[i]) = {n,w,i, a:{weapon:{slot:id}}, p:[perk ids]}; `w` stays a row of plain weapon ids. While he plays with it profile.clOn has its own copy: a, p.
   ARMS.def(slot,id,{n,lv,for(weapon),stats:[[label,text]],ic}) · slots of guns: sight barrel mag grip stock under, of melee weapons: edge handle charm · ic: the inside of a 32 x 32 svg, else the slot's icon
   ARMS.xp(w,pts) lv(w) next(w) → {p,n} points into this level and what it takes · open(w,id) chosen? · free(w) choices left · can(w,id) · take(w,id) choose it · fit(w) → {slot:id} worn now · on(w,id) · set(C,w,slot,id|null) in class C · cfit(C,w)
   ARMS.ver goes up when anything worn changes: whoever keeps a model or numbers made of it compares. ARMS.look = {weapon,fit}: drawn with this instead (the picture in the editor); ARMS.other = 1 while somebody else's avatar is drawn (nothing worn).
   ARMS.perk(id): has the class he plays with this perk (13zy-perks). ARMS.gmul(id,kind) may be given by whoever has attachments that make a gun's track run faster. */
var ARMS={ver:1,look:null,other:0,cur:null,SL:{sight:'Sight',barrel:'Barrel',mag:'Magazine',grip:'Grip',stock:'Stock',under:'Underbarrel',edge:'Edge',handle:'Handle',charm:'Charm'},A:{},MAX:10,PRAC:60,gmul:null};
{
const NONE=Object.freeze({}),S=ARMS.A;
const need=l=>Math.round(16*Math.pow(l,1.4))*10,TOT=[0,0];for(let l=1;l<ARMS.MAX;l++)TOT[l+1]=TOT[l]+need(l);
const st=()=>{const a=profile.arms||(profile.arms={});for(const k of['x','o','f','q'])if(!a[k]||typeof a[k]!=='object')a[k]={};return a;};ARMS.st=st;
ARMS.is=k=>!!k&&!!(GUN.L[k]||WPN.W[k])&&clasWeapon(k);
ARMS.def=(slot,id,o)=>{if(!ARMS.SL[slot])throw new Error('slot '+slot);S[id]={id,slot,lv:1,stats:[],for:()=>true,...o};LS.clear();ARMS.ver++;return S[id];};
/* those a weapon can wear, by slot in the order of SL, then by level */
const LS=new Map();ARMS.list=w=>{let L=LS.get(w);if(!L){const sl=Object.keys(ARMS.SL);LS.set(w,L=Object.values(S).filter(d=>{try{return d.for(w);}catch(e){return false;}}).sort((a,b)=>sl.indexOf(a.slot)-sl.indexOf(b.slot)||a.lv-b.lv));}return L;};
/* ---- levels ---- */
const lvAt=x=>{let l=1;while(l<ARMS.MAX&&x>=TOT[l+1])l++;return l;};
ARMS.lv=w=>CREATIVE?ARMS.MAX:profile&&profile.arms&&profile.arms.x?lvAt(profile.arms.x[w]||0):1;
ARMS.next=w=>{const l=ARMS.lv(w);return l>=ARMS.MAX?{p:1,n:1,max:1}:{p:Math.floor((st().x[w]||0)-TOT[l]),n:need(l)};};
/* all weapon levels won together: what opens the perks */
ARMS.sum=()=>{if(CREATIVE)return 999;const x=st().x;let n=0;for(const k in x)n+=lvAt(x[k])-1;return n;};
let sv=0;
ARMS.xp=(w,p)=>{if(!(p>0)||!profile||CREATIVE||!ARMS.is(w))return;const a=st(),l0=lvAt(a.x[w]||0);if(l0>=ARMS.MAX)return;const s0=ARMS.sum();a.x[w]=Math.min(TOT[ARMS.MAX],Math.round(((a.x[w]||0)+p)*10)/10);const l=lvAt(a.x[w]);bar(w);if(l>l0){saveProfile();up(w,l,s0);}else{clearTimeout(sv);sv=setTimeout(()=>saveProfile(),1500);}};
/* ---- choosing and wearing ---- */
ARMS.open=(w,id)=>!!S[id]&&(CREATIVE||(st().o[w]||[]).includes(id));
ARMS.free=w=>CREATIVE?0:Math.max(0,ARMS.lv(w)-1-(st().o[w]||[]).length);
ARMS.can=(w,id)=>{const d=S[id];return!!d&&!ARMS.open(w,id)&&d.lv<=ARMS.lv(w)&&ARMS.free(w)>0&&ARMS.list(w).includes(d);};
ARMS.left=w=>ARMS.free(w)>0&&ARMS.list(w).some(d=>ARMS.can(w,d.id));
ARMS.take=(w,id)=>{if(!ARMS.can(w,id))return false;const o=st().o;(o[w]||(o[w]=[])).push(id);saveProfile();return true;};
ARMS.cfit=(C,w)=>C&&C.a&&C.a[w]||profile&&profile.arms&&profile.arms.f&&profile.arms.f[w]||NONE;
ARMS.set=(C,w,slot,id)=>{if(id&&(!ARMS.open(w,id)||S[id].slot!==slot))return false;const f={...ARMS.cfit(C,w)};if(id)f[slot]=id;else delete f[slot];if(C)(C.a||(C.a={}))[w]=f;st().f[w]={...f};ARMS.ver++;saveProfile();return true;};
ARMS.fit=w=>{if(ARMS.look&&ARMS.look.weapon===w)return ARMS.look.fit||NONE;if(ARMS.other||!profile)return NONE;const c=profile.clOn;if(c&&c.a&&c.a[w]&&clasOn())return c.a[w];const a=profile.arms;return a&&a.f&&a.f[w]||NONE;};
ARMS.on=(w,id)=>{const d=S[id];return!!d&&ARMS.fit(w)[d.slot]===id;};
/* a word for what is worn: models are kept under it */
ARMS.sig=w=>{const f=ARMS.fit(w);let s='';for(const k in f)s+=f[k]+',';return s;};
ARMS.clean=p=>(p||[]).filter((k,i,L)=>ARMS.P&&ARMS.P[k]&&L.indexOf(k)===i&&ARMS.pOpen(k)).slice(0,3);
ARMS.perk=id=>{const c=profile&&profile.clOn;return!!(c&&c.p&&c.p.length)&&c.p.includes(id)&&clasOn();};
{const f0=clasBegin;clasBegin=function(to,C){ARMS.ctx=C||{};try{f0(to,C);}finally{ARMS.ctx=null;}const c=profile.clOn;if(!c)return;c.a={};for(const k of c.w)if(k&&C&&C.a&&C.a[k])c.a[k]={...C.a[k]};c.p=ARMS.clean(C&&C.p);ARMS.ver++;saveProfile();};
 const e0=clasEnd;clasEnd=function(q){e0(q);ARMS.ver++;};}
/* ================= what gives points ================= */
/* a real enemy, or something to practise on */
const real=E=>{if(E.E&&E.E.ally)return false;if(E.tgt||E.tin||E.gr||E.wall)return false;const X=E.grp;if(X&&(X.part||X.hp!=null)||E.boss)return true;if(SP.list&&SP.list.some(q=>q.api===E))return true;if(MAG.foes&&MAG.foes.some(q=>q.api===E))return true;if(typeof BOR!=='undefined'&&BOR.E===E)return true;return false;};
let kills=0;
/* a weapon's blow lands: E.hit with the weapon known, so whoever is beaten by it counts for it */
const life=E=>{const X=E.grp;if(X&&X.hp==null&&X.part&&X.part.length){let n=0;for(const v of X.part)if(v>0)n+=v;return n;}/* a purple one: its legs, tail and head */const h=X&&X.hp!=null?X.hp:E.E?E.E.hp:null;return typeof h==='number'?h:null;};/* what it really took off: a boss's hide lets little through */
ARMS.hit=(w,E,o,f)=>{const c0=ARMS.cur,k0=kills,l0=life(E);ARMS.cur=w;let r;try{r=f?f(E,o):E.hit(o);}finally{ARMS.cur=c0;}if(!w||!profile||CREATIVE||E.fishy/* a fish (13zy-fish-kill) is no fight */)return r;
 if(r===false||r===null||r&&r.block&&!r.ko)return r;let d=Math.min(40,(o.dmg||1));if(l0!=null){const l=life(E);if(l!=null)d=Math.min(d,Math.max(d*.1,l0-Math.max(0,l)));}if(kills>k0||real(E))ARMS.xp(w,d*(kills>k0?.6:1));else{const q=st().q,p=Math.min(d*.25,ARMS.PRAC-(q[w]||0));if(p>0){q[w]=(q[w]||0)+p;ARMS.xp(w,p);}}return r;};
/* a blast has no name on it: it's the gun in his hand, if that throws any */
ARMS.blast=()=>{const k=heldItem(),D=k&&GUN.L[k];return D&&(D.shot||D.cls==='bazooka'||D.cls==='rocket'||D.ammo==='rocket')?k:null;};
{const x0=xpKill;xpKill=function(n){x0(n);ARMS.beat(n);};
 ARMS.beat=n=>{kills++;if(ARMS.cur)ARMS.xp(ARMS.cur,Math.min(160,n)*.6);if(ARMS.onKill)safe(()=>ARMS.onKill(n));};
 /* the War Zone's soldiers don't go through xpKill: only those he beats himself, by hand or gun */WZ.on('down',E=>{if(!E.ally&&ARMS.cur)ARMS.beat(E.role==='cap'?50:E.bty?110:12);});}
/* a boss is beaten. mini: one of the Maze's halls */
ARMS.boss=mini=>{if(!profile)return;st().b=(st().b||0)+1;const w=heldItem();if(ARMS.is(w))ARMS.xp(w,mini?90:260);if(ARMS.onBoss)ARMS.onBoss(mini);saveProfile();};
{const b0=bossBeaten;bossBeaten=function(id){b0(id);safe(()=>ARMS.boss(0));};
 /* the Red Monster's eyes */const h0=bossHitEye;bossHitEye=function(e,w){const k=heldItem();if(WPN.W[k])ARMS.xp(k,30);return h0(e,w);};}
/* ================= on the screen: a line in the weapon's place of the hotbar, a small message for a level ================= */
document.head.insertAdjacentHTML('beforeend',`<style>#hotbar .hs .arB{position:absolute;left:7px;right:7px;bottom:3px;height:4px;border-radius:3px;background:rgba(20,17,43,.28);overflow:hidden;pointer-events:none}#hotbar .hs .arB::after{content:'';position:absolute;inset:0;width:var(--k,0%);background:#ffb52e;border-radius:3px}
#armUp{position:fixed;left:50%;bottom:132px;z-index:15;display:none;align-items:center;gap:12px;padding:9px 18px 9px 12px;border:3.5px solid #14112b;border-radius:18px;background:#fff6e0;color:#14112b;box-shadow:0 5px 0 #14112b;font:600 16px/1.2 Fredoka,system-ui,sans-serif;pointer-events:none;transform:translateX(-50%)}#armUp.on{display:flex;animation:armUp 3.6s both}#armUp i{font-style:normal;height:46px;display:grid;place-items:center}#armUp i img,#armUp i svg{max-width:96px;height:46px;object-fit:contain}#armUp b{display:block;font-size:20px}#armUp em{font-style:normal;color:#a8321f}
@keyframes armUp{0%{transform:translate(-50%,-26px) scale(.7);opacity:0}7%{transform:translate(-50%,3px) scale(1.06);opacity:1}11%{transform:translate(-50%,0)}90%{transform:translate(-50%,0);opacity:1}100%{transform:translate(-50%,-14px);opacity:0}}@media (prefers-reduced-motion:reduce){#armUp.on{animation:none}}</style>`);
const bar=(w,again)=>{const b=$('hotbar');if(!b||!b.children)return;let hit=0;for(const c of b.children){const e=c.querySelector&&c.querySelector('.arB');if(e&&e.dataset.k===w){hit=1;const q=ARMS.next(w);e.style.setProperty('--k',Math.round(q.p/q.n*100)+'%');}}if(!hit&&!again&&(profile.hot||[]).includes(w)){renderHot();bar(w,1);}};
{const r0=renderHot;renderHot=function(){r0();if(CREATIVE||!profile)return;const b=$('hotbar');for(let i=0;i<b.children.length;i++){const c=b.children[i],k=profile.hot&&profile.hot[i],e=c.querySelector('.arB'),on=k&&ARMS.is(k)&&!!st().x[k]&&ARMS.lv(k)<ARMS.MAX;if(!on){if(e)e.remove();continue;}if(e&&e.dataset.k===k)continue;if(e)e.remove();const q=document.createElement('span');q.className='arB';q.dataset.k=k;const n=ARMS.next(k);q.style.setProperty('--k',Math.round(n.p/n.n*100)+'%');c.appendChild(q);}};}
let ut=0;const QU=[];const show=()=>{const q=QU.shift();if(!q)return;ut=1;let e=$('armUp');if(!e){e=document.createElement('div');e.id='armUp';e.setAttribute('role','status');document.body.appendChild(e);}e.innerHTML=`<i>${q.ic}</i><span><b>${q.t}</b>${q.s}</span>`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');try{sample('shimmer-short-soft',{g:.4,rate:1.2});sample('mechanical-latch-heavy',{g:.4,rate:1.25});}catch(x){}setTimeout(()=>{e.classList.remove('on');ut=0;show();},3650);};
ARMS.say=(ic,t,s)=>{if(QU.length<4)QU.push({ic,t,s});if(!ut)show();};
const up=(w,l,s0)=>{const n=ARMS.free(w);ARMS.say(ICON[w]||'',`${esc(nameOf(w))} · Level ${l}`,ARMS.left(w)?`<em>${n} attachment${n>1?'s':''} to choose</em>`:'');if(ARMS.P)for(const k in ARMS.P){const p=ARMS.P[k];if(p.at&&p.at>s0&&p.at<=ARMS.sum())ARMS.say(ARMS.svg(p.ic),`Perk · ${esc(p.n)}`,ARMS.chips(p.stats));}};
/* ---- pictures ---- */
ARMS.svg=d=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none">${d}</g></svg>`;
ARMS.chips=L=>L.map(s=>`<u>${esc(s[0])}${s[1]!=null&&s[1]!==''?` <b>${esc(String(s[1]))}</b>`:''}</u>`).join('');
const IC={sight:'<circle cx="16" cy="16" r="9.500" fill="#bfe9ff"/><path d="M16 3v8M16 21v8M3 16h8M21 16h8"/><circle cx="16" cy="16" r="1.600" fill="#e0452f" stroke="none"/>',
 barrel:'<path d="M3 12h9v8H3z" fill="#8c98a4"/><path d="M12 9h15v14H12z" fill="#4d5866"/><path d="M16 9v14M20 9v14M24 9v14"/>',
 mag:'<path d="M10 4h12l-1 24H9z" fill="#8c98a4"/><path d="M10 9h12M9.700 14h12M9.500 19h12"/><path d="M12 4V2h8v2" fill="#ffd23f"/>',
 grip:'<path d="M12 4h9l-2 24h-8z" fill="#7a4524"/><path d="M12.500 11h7M12.300 16h6.800M12 21h6.500"/>',
 stock:'<path d="M3 10l12 2h14v6H17L6 25H3z" fill="#a8682f"/><path d="M8 11v12"/>',
 under:'<path d="M3 7h26v5H3z" fill="#8c98a4"/><path d="M12 12h8l-2 15h-4z" fill="#4d5866"/>',
 edge:'<path d="M5 27 24 4l4 1-1 5L9 28z" fill="#cfd9e2"/><path d="M9 28 27 10" stroke="#fff"/>',
 handle:'<path d="M13 3h6v26h-6z" fill="#7a4524"/><path d="M13 9l6-3M13 14l6-3M13 19l6-3M13 24l6-3"/>',
 charm:'<path d="M16 3c-5 4 5 6 0 10"/><circle cx="16" cy="20" r="7" fill="#ffd23f"/><path d="M16 16.500v7M13.500 20h5"/>'};
/* a picture of its own (ARMS.icon, 13zy-arms-3guns) or the drawn one */ARMS.ic=d=>ARMS.icon&&ARMS.icon(d.id)?`<img src="${ARMS.icon(d.id)}" alt="" draggable="false">`:ARMS.svg(d.ic||IC[d.slot]);ARMS.slotIc=s=>ARMS.svg(IC[s]);
/* the weapon as it would look with this on it: drawn by the Diary's little camera, bigger. → canvas or null */
ARMS.shot=(w,fit,W=600,H=300)=>{const l0=ARMS.look;ARMS.look={weapon:w,fit};let o=null;try{o=lhMake(w);if(!o)return null;const{r,sc,cam}=diaryRen(),g=new THREE.Group(),melee=!!WPN.W[w];g.add(o);if(melee&&WPN.W[w].hands!=='fists')o.rotation.set(0,0,-1.19);const h=new THREE.Group();h.add(g);h.rotation.set(.16,melee?.30:fit&&fit.charm?Math.PI+.34:-.34,0)/* a charm hangs on the gun's left side */;sc.add(h);h.updateMatrixWorld(true);
  const bb=new THREE.Box3(),t=new THREE.Box3();o.traverse(m=>{if(!m.isMesh||m.userData.ink||m.userData.trail||m.userData.fx)return;for(let q=m;q&&q!==h;q=q.parent)if(!q.visible)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bb.union(t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));});
  const c=bb.getCenter(new V3()),z=bb.getSize(new V3()),A=W/H,f0=cam.fov,tn=Math.tan(f0*Math.PI/360),d=Math.max(z.y/2/tn,z.x/2/tn/A)*1.12+z.z/2;cam.aspect=A;cam.near=d/60;cam.far=d*4;cam.position.set(c.x,c.y,c.z+d);cam.lookAt(c);cam.updateProjectionMatrix();r.setSize(W,H,false);
  try{r.render(sc,cam);const v=document.createElement('canvas');v.width=W;v.height=H;v.getContext('2d').drawImage(r.domElement,0,0);return v;}finally{sc.remove(h);cam.aspect=1;r.setSize(256,256,false);}}catch(e){console.warn('shot',e);return null;}finally{ARMS.look=l0;}};
}
