/* ---------- the bag and the game (13zy-bag-3-hook) ----------
   Third person: while the inventory is open Little has his bag out (first person: the hands of 12z4, unchanged). IBG.want(T,st) says whether, littleAnim runs IBG.step, littleHeld puts it all in its place (IBG.place, -1-body).
   · The picture slides aside (IBG.slide, camera.setViewOffset) so he stands in the free strip beside the panels; too narrow a window: it stays. IBG.SHIFT = 0 switches it off.
   · IBG.key(): what the player points at (over .1 s) or holds: he pulls just that out; into the hotbar: into his belt (IBG.belt).
   · The style is TOON.cfg.bag (row Bag in his looks; saved with them), others get it with the looks (profLook/profClean). Whether somebody has it open: an eighth number in PNET.me (older games don't read it).
   · Everything is made at quiet moments (IBG.warm, a step of INVW_STEPS), so the first opening builds nothing. */
cues({/*cues*/
ibgGrab:'foley-fabric-touch .30 r.9',
ibgSwing:'whoosh-medium-soft .26 r1.15 ~.05',
ibgLand:'impact-light-soft .42 r.8 + foley-fabric-slide .22 r.8',
ibgBuckle:'mechanical-latch-light .24 r1.25',
ibgFlap:'foley-fabric-slide .30 r1.15',
ibgCloth:'foley-fabric-slide|foley-fabric-touch .20 ~.08',
ibgRummage:'foley-fabric-touch .22 ~.1 + foley-plastic-slide .07 r1.1 @.05',
ibgClat:'ck-clink .10 r.85 ~.08 + foley-wood-touch .20 @.04 ~.08',
ibgZip:'swish-soft .22 r1.2 ~.06',
ibgStuff:'foley-fabric-slide .26 r.85 + foley-fabric-touch .16 @.07',
ibgPat:'foley-fabric-touch .34 r.8',
ibgPop:'pop-small-out .24',
ibgSnap:'mechanical-latch-heavy .24 r1.2 + foley-fabric-touch .25',
ibgShake:'foley-fabric-slide .26 r1.2 ~.08',
ibgTick:'click-tap-firm .16 r1.5 ~.08',
ibgWipe:'foley-fabric-slide .12 r1.5',
ibgSilk:'foley-paper-slide .13 r1.35',
ibgStamp:'impact-light-soft .34 r.95 + foley-fabric-touch .22',
ibgPuff:'foley-fabric-touch .2 r.7',
ibgTuck:'foley-fabric-touch .26 r1.15'
/**/});
{
const K=IBG.kit,{V,mix,cl,ss,PI}=K,R_=Math.random,_v=V(),_n=V(),_t=V(),_m=new THREE.Matrix4(),Q0=()=>new THREE.Quaternion();
if(!IBG.by[TOON.cfg.bag])TOON.cfg.bag=IBG.L[0].id;
IBG.fr=0;IBG.held=new Map();IBG.hov={k:null,t:0};IBG.belt=null;
/* ---- his looks ---- */
{const s0=saveLook;saveLook=function(){const r=s0.apply(this,arguments);try{const l=STORE.get('neon-orbit-look');if(l){l.bag=TOON.cfg.bag;STORE.set('neon-orbit-look',l);}}catch(e){}return r;};
 const p0=profLook;profLook=function(){const o=p0.apply(this,arguments);if(TOON.cfg.bag&&TOON.cfg.bag!==IBG.L[0].id)o.bag=TOON.cfg.bag;return o;};
 const c0=profClean;profClean=function(d,id){const r=c0.apply(this,arguments);if(r&&r.look){const b=d&&d.look&&d.look.bag;r.look.bag=typeof b==='string'&&IBG.by[b]?b:IBG.L[0].id;}return r;};
 const n0=newToon;newToon=function(){const T=n0.apply(this,arguments);if(T)T.bagId=TOON.cfg.bag;return T;};}
/* ---- other players ---- */
{const m0=PNET.me;PNET.me=function(){const a=m0.apply(this,arguments);if(IBG.me&&IBG.me.ph&&IBG.me.ph!=='draw'&&IBG.me.ph!=='close'&&Array.isArray(a))a.push(1);return a;};
 const p0=PNET.pres;PNET.pres=function(p){const r=p0.apply(this,arguments);if(r)r.bag=p.presence.a[7]===1;return r;};
 const t0=PNET.toons;PNET.toons=function(dt,L){for(const r of L){const q=PNET.TN.get(r.id);if(q&&q.T)q.T.bagNet=!!r.bag;}return t0.apply(this,arguments);};}
/* ---- does he have it out, and how ---- */
const free=(T,st)=>!st.dv&&!st.wr&&!(st.zen>.02)&&!st.lie&&!st.bath&&!st.board&&st.trip==null&&st.eat==null&&st.roll==null&&st.flip==null&&!st.sj&&!st.car&&!T.wl&&!(st.ph&&st.ph!==undefined&&typeof st.ph==='object')&&!st.npl;
IBG.want=(T,st)=>{if(st.inv!==undefined)return st.inv>.02;if(T===TOON.av)return!$('inv').hidden&&!!fp&&!!fp.tp&&!invaFirst()&&!fp.inRocket&&!fp.dive&&!fp.hs&&!intro&&!CAR.on&&!flight&&!SEAC.on&&fp.emote==null&&!VIT.use&&!VIT.down;return!!T.bagNet;};
/* where the camera is: he turns so that we see him and the bag from the side */
const own_=T=>T===TOON.av;
const face=(T,S,mode)=>{const p=T.root.parent;S.yaw=0;S.s=1;if(!p)return;/* a friend stands as he stands at his own place (13zy-co-4people) */if(T.bgY){S.yaw=T.bgY.y;S.s=T.bgY.s<0?-1:1;return;}p.updateWorldMatrix(true,false);_v.copy(camera.position).applyMatrix4(_m.copy(p.matrixWorld).invert());let a=Math.atan2(_v.x,_v.z);/* 0 before him, + to his left, ±PI behind */if(a<-.6&&a>-2.4)S.s=-1;const s=S.s;a*=s;if(a<0&&a<-2.3)a+=2*PI;const to=mode==='s'||mode==='low'?cl(a,.86,1.22):cl(a,.9,2.0);/* a little from the front: his face counts */S.yaw=(a-to)*s;if(mode==='sit'||mode==='swim')S.yaw*=mode==='sit'?.25:.8;};
const world=(T,p,s)=>T.root.localToWorld(_v.set(p.x*s,p.y,p.z));
/* ---- what the acts ask for ---- */
const wire=(T,S,own)=>{S.T=T;const near=()=>{if(own)return 1;const d=T.root.getWorldPosition(_v).distanceTo(camera.position);return d>14?0:Math.max(0,1-d/14)*.7;};
  S.say=(n,rate=1)=>{const g=near();S.near=g>.3;if(g>.04)cue(n,{g,rate});};
  S.puff=(k,top)=>{if(S.o&&S.o.mode==='swim')return;T.root.updateWorldMatrix(true,false);_n.copy(T.root.getWorldPosition(V())).normalize();for(const x of k>.8?[-.26,-.1,.08,.26]:[-.12,.14]){const p=world(T,{x:x+.05,y:top?S.B.H*S.P.sc:.03,z:S.P.bz+(x>.05?-.12:.1)},S.s).clone();_t.set(-x*S.s,0,.1).transformDirection(T.root.matrixWorld);lwPuff(p,_n.clone().multiplyScalar(top?.5:.15),_t.clone(),top?.05:.05+.075*k);}};
  S.fling=(n,p,v,o)=>IBG.toss(T,S,n,p,v,o);
  S.drop3=()=>{for(let i=0;i<3;i++)IBG.toss(T,S,'drop',V(.40,.88,.17),[.9+.5*R_(),.7+.8*R_(),-.2+.4*R_()],{T:.7,s:1,w:0,g:6});};
  S.moth0=()=>{S.mt=0;S.mo_=V(0,.6,.6);if(!S.moth){S.moth=mothMake();T.root.add(S.moth);}S.moth.visible=true;};
  S.own=k=>{let key=k;if(!key&&own){const L=INV.map(x=>x[0]).filter(q=>(profile.res[q]||0)>0&&(IBG.held.get(q)||{}).o);if(L.length)key=L[R_()*L.length|0];}let o=null;if(key)o=heldOf(key);if(!o&&!k){key='';o=heldOf('#'+['brolly','duck','sock','bottle'][(S.n)%4]);}
    if(S.it&&S.it.o&&S.it.o!==o){S.it.o.visible=false;S.it.o.removeFromParent();}S.it={o,k:0,key:key||k||'',n:'b',s:1,u:0,r:[0,.5,0]};if(o){o.visible=false;T.root.add(o);}};
  S.after=(S,P,g)=>after(T,S,P,g);};
/* the thing k at the size of his hand: its foot at the glove, up along y */
const heldOf=k=>{let q=IBG.held.get(k);if(q&&q.o){q.t=IBG.fr;return q.o;}if(!q)IBG.held.set(k,q={o:null,n:0,t:IBG.fr});if(q.n++>90&&k[0]!=='#')return heldOf('#parcel');if(q.n%8!==1)return null;
  let o=null;try{o=k[0]==='#'?IBG.thing(k.slice(1)):lhMake(k);}catch(e){console.warn('bag',k,e);q.n=99;}if(!o)return null;const W=new THREE.Group(),I=new THREE.Group();I.add(o);W.add(I);W.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),s=b.getSize(V()),c=b.getCenter(V()),m=Math.max(s.x,s.y,s.z,.01),tall=s.y>s.x*1.7,f=Math.min((tall?.50:.32)/m,2.2);I.scale.setScalar(f);I.position.set(-c.x*f,-b.min.y*f-(tall?.19:-.075),-c.z*f+(tall?0:.02));
  try{snwOff(W);heroWear(W);}catch(e){}q.o=W;/* no more than a dozen kept */if(IBG.held.size>16){let l=null;for(const[a,x]of IBG.held)if(x.o&&!x.o.parent&&a!==k&&a[0]!=='#'&&(!l||x.t<l[1]))l=[a,x.t];if(l)IBG.held.delete(l[0]);}return W;};IBG.heldOf=heldOf;
/* ---- the glove at the pocket, the moth, the handkerchiefs ---- */
const mothMake=()=>{const g=new THREE.Group(),H=K.heap();H.add(new THREE.CapsuleGeometry(.0095,.030,6,10).rotateX(PI/2),(v,c)=>c.set('#9a8468').lerp(K.C('#5d4c3a'),Math.sin(v.z*400)>0?.5:0));H.add(new THREE.SphereGeometry(.0105,10,8),'#6b5842',K.M4(0,.002,.027));for(const s of[-1,1]){H.add(new THREE.SphereGeometry(.0048,8,6),'#15110d',K.M4(s*.007,.006,.034));H.add(K.tube([V(s*.004,.008,.032),V(s*.011,.022,.040),V(s*.021,.026,.044)],.0016,8,5),'#5d4c3a');}g.add(K.hard(H.done()));
  const w=K.heap(),wing=(rx,rz,x,z,c)=>w.add(new THREE.SphereGeometry(1,16,8),(v,k)=>k.set(c).lerp(K.C('#7d6648'),Math.hypot(v.x-x*1.25,v.z-z)<.009?.9:0),K.M4(x,0,z,0,0,0,rx,.0022,rz));wing(.034,.025,.034,.012,'#e0cfa8');wing(.024,.020,.024,-.018,'#cdb98f');const G=w.done();g.userData.w=[-1,1].map(s=>{const o=K.hard(G),q=new THREE.Group();q.add(o);if(s<0)o.rotation.y=PI;g.add(q);return q;});try{snwOff(g);heroWear(g);}catch(e){}g.visible=false;g.scale.setScalar(1.35);return g;};
const HK=['#d8322a','#f4ecd8','#2f6fb3','#f7c92b','#3f8f3a','#f4ecd8','#8a4fb0','#ef7d1a'];
const chainMake=()=>{const c=K.C('#fff'),g=K.strip(s=>{const q=(s*8)%1;return .012+.044*Math.pow(Math.sin(cl(q)*PI),.6);},.0035,{nu:6,nv:96,col:(u,s,k)=>{const q=(s*8)%1,i=Math.min(7,Math.floor(s*8));k.set(HK[i]);if(Math.abs(u)>.72)k.lerp(K.C('#fffaf0'),.55);if(q<.06||q>.94)k.multiplyScalar(.62);},puff:(u,s)=>.007*Math.sin(u*5+s*40)});const o=K.ribbon(g);o.visible=false;try{snwOff(o);heroWear(o);}catch(e){}return o;};
const after=(T,S,P,g)=>{const s=S.s,dt=S.dt||.016;
  /* somebody's glove, out of the side pocket away from him */
  if(S.wvk>.01||S.wv.x){if(!S.wg){S.wg=IBG.thing('glove');try{snwOff(S.wg);heroWear(S.wg);}catch(e){}}if(S.wg.parent!==S.B.i)S.B.i.add(S.wg);const q=S.B.pock,k=S.wvk;IBG.spr(S.wv,0,3,.3,dt);S.wg.visible=k>.01;S.wg.position.set(-q.p.x*s,q.p.y,q.p.z).addScaledVector(_v.set(-q.n.x*s,q.n.y,q.n.z),-.03+.15*k);S.wg.rotation.set(0,0,Math.atan2(q.n.x,q.n.y)*s*(1-.45*cl(k))+S.wvr+S.wv.x*.2);S.wg.scale.set(.5+.5*cl(k),k,.5+.5*cl(k)).multiplyScalar(1.15);}else if(S.wg)S.wg.visible=false;
  /* the moth: up out of the bag, twice round his head, away */
  if(S.moth&&S.moth.visible){const t=S.mt=(S.mt||0)+dt,u=cl(t/.5),a=t*2.55-.5,r=.40*ss(.1,.9,t),e=ss(2.35,3.2,t);S.mo_.set(Math.sin(a)*r+.04*Math.sin(t*13)+.35*e,mix(.60,1.30,ss(0,.8,t))+.06*Math.sin(t*9.5)+.04*Math.sin(t*21)+1.1*e,mix(.62,.12+.0,ss(.1,1.1,t))+Math.cos(a)*r*.95+.03*Math.sin(t*11));const o=S.moth,x=S.mo_.x*s;_v.set(x-o.position.x,0,S.mo_.z-o.position.z);if(_v.lengthSq()>1e-7)o.rotation.set(-.5,Math.atan2(_v.x,_v.z),.3*Math.sin(t*7));o.position.set(x,S.mo_.y,S.mo_.z);const f=1.05*Math.sin(t*46)+.25;o.userData.w[0].rotation.z=-f;o.userData.w[1].rotation.z=f;o.scale.setScalar(1.35*Math.min(1,.2+u*1.6)*(1-ss(2.9,3.25,t)));if(t>3.25||S.ph==='close'&&S.t>.3)o.visible=false;}
  /* the chain: out of the bag, over his hands, down in a heap */
  if(S.ch>.02){const c=S.chain||(S.chain=chainMake());if(c.parent!==T.root)T.root.add(c);c.visible=true;const p=c.userData.P,n=p.length,A=S.ha,B=S.hb,hi=A.y>B.y?A:B,lo=hi===A?B:A,H=S.B.H,b=IBG.pt(P,0,H*.8,0,V());b.x*=s;const back=S.t>3.0,L=mix(0,1,cl(S.ch));/* points: in the bag, the hand that's low, the hand that's high, then hanging, then on the ground behind his feet */
    for(let i=0;i<n;i++){const q=i/(n-1),d=p[i];if(q<.2)d.copy(b).lerp(lo,q/.2);else if(q<.42){const k=(q-.2)/.22;d.copy(lo).lerp(hi,k);d.y-=.05*Math.sin(k*PI);}else{const k=(q-.42)/.58*L*1.35,dn=hi.y*.62;if(back){d.copy(hi).lerp(b,ss(0,1,k));d.y-=.18*Math.sin(cl(k)*PI)*L;}else{d.set(hi.x+.10*s*Math.sin(k*3)+.03*Math.sin(S.t*5+k*6),hi.y-k*1.02,hi.z-.06-.05*k+.03*Math.sin(S.t*4+k*5));if(d.y<.02){const o=.02-d.y;d.y=.018+.035*Math.abs(Math.sin(o*16));d.x+=.12*Math.sin(o*13)*s;d.z+=.10*Math.cos(o*13)-.05;}}}}
    {/* its broad side to the camera */T.root.worldToLocal(_v.copy(camera.position)).sub(hi);c.userData.X.set(_v.z,0,-_v.x).normalize();}}else if(S.chain)S.chain.visible=false;};
/* ---- every frame of his body ---- */
const dress=(T,id)=>{if(IBG.wf)unwarm();const own=T===TOON.av;let S=T.bag||(own?IBG.me:null);if(!S){S=IBG.state(T,id);T.bag=S;}if(S.B.id!==id){S.B.g.removeFromParent();const B=IBG.make(id);S.B=B;S.wg&&S.wg.removeFromParent();}T.bag=S;if(own)IBG.me=S;if(S.T!==T){wire(T,S,own);for(const f of S.fly)T.root.add(f.o);if(S.moth)T.root.add(S.moth);if(S.it&&S.it.o)T.root.add(S.it.o);}home(T,S);return S;},home=(T,S)=>{if(S.B.g.parent!==T.root)T.root.add(S.B.g);if(S.moth&&S.moth.parent!==T.root)T.root.add(S.moth);if(S.chain&&S.chain.parent!==T.root)T.root.add(S.chain);};
IBG.dress=dress;const idOf=T=>T===TOON.av?IBG.by[TOON.cfg.bag]?TOON.cfg.bag:IBG.L[0].id:IBG.by[T.bagId]?T.bagId:IBG.L[0].id;
/* with the bag out you hear the bag, not the usual sound of the panel (10d); craftonly = only the crafting panel */
panCue('inv',()=>document.body.classList.contains('craftonly')?'invCraft':invaFirst()||IBG.fit&&IBG.want(TOON.av,{})?'':'invOpen',()=>IBG.me&&IBG.me.ph?'':'invClose');
{const a0=littleAnim;littleAnim=function(T,dt,st){const own=T===TOON.av;let S=T.bag||(own&&IBG.me&&IBG.me.ph?dress(T,idOf(T)):null);const can=free(T,st),fit=can&&(!st.air||!!st.sit||!!st.swim),w=IBG.want(T,st)&&fit;if(own)IBG.fit=fit;
  if(!w&&!(S&&S.ph))return a0.apply(this,arguments);
  if(!S||S.B.id!==idOf(T)||S.T!==T)S=dress(T,idOf(T));
  /* he wasn't there for a while (a film, a rocket), or can't now */if(S.ph&&(!can||IBG.fr-S.fr>4)){IBG.clear(T,S);if(!w)return a0.apply(this,arguments);}S.fr=IBG.fr;
  const mode=st.sit?'sit':st.swim?'swim':own&&typeof CRH!=='undefined'&&CRH.k>.3?'low':'s';if(!S.ph&&w){home(T,S);face(T,S,mode);}
  const o=S.o||(S.o={});o.mode=mode;const v=st.speed||0;o.go=(o.go||0)+((v>.12?1:0)-(o.go||0))*Math.min(1,dt*9);if(o.go<.01)o.go=0;o.own=own;o.key=own&&w?IBG.key():null;o.belt=own&&IBG.belt?IBG.belt.k:null;S.dt=dt;S.legs=mode==='sit'?false:o.go<.05||mode==='swim';S.floor=mode==='swim'||mode==='sit'?-3:0;
  const on=IBG.step(T,S,w,dt,o);if(own&&IBG.belt&&(S.it&&S.it.belt!=null||(IBG.belt.t-=dt)<0))IBG.belt=null;
  if(!on){if(!S.ph)IBG.clear(T,S);return a0.apply(this,arguments);}
  if(S.ph==='draw'){/* the tool he holds comes out from behind him */const e=S.k*S.k;st.mv=own&&heldItem()?{k:Math.min(1,S.k*3),pi:-.85*e,pid:-.85*e,ab:.25*e,ub:[0,-.12*e,0],pit:-.05*e}:null;if(!st.mv)delete st.mv;return a0.apply(this,arguments);}
  st.mv=IBG.mv(S);st.emote=null;if(mode==='sit'||mode==='swim'){st.headYaw=0;st.headPitch=0;}if(mode==='swim'){/* upright, treading water: the pose has his legs, not the breast stroke */st.swim=false;st.air=false;st.speed=0;const r=a0.apply(this,arguments);st.swim=true;return r;}return a0.apply(this,arguments);};
 const h0=littleHeld;littleHeld=function(T,dt,st){const r=h0.apply(this,arguments),S=T.bag;/* upright in the water he'd stand half a metre deeper than he swims */if(S){const w=S.o&&S.o.mode==='swim'&&S.ph;if(w)T.bgL=1;if(T.bgL){const u=1-T.swim;if(!st.swim&&!w||u<.01&&!w){T.bgL=0;T.root.position.y=0;}else T.root.position.y=.50*u;}}if(S&&S.ph&&S.ph!=='draw'&&S.fr===IBG.fr){IBG.place(T,S,dt);if(S.o.mode==='swim'&&(own_(T)||S.near)&&(S.bub=(S.bub||0)-dt)<0){/* bubbles out of the bag */S.bub=.22+.35*R_();const p=world(T,{x:(R_()-.5)*.36,y:S.P.by+.02+.2*R_(),z:S.P.bz+(R_()-.5)*.3},S.s).clone(),n=p.clone().normalize();lwPuff(p,n.multiplyScalar(.55),_t.set(0,0,0).clone(),.018+.022*R_());}if(S.o.mode==='sit'&&T.stLeg){/* his feet stay where the seat puts them (13zx-a-forms), his back bends all the same */T.U.uUb.value.set(S.P.ux,S.P.uy*S.s,-S.P.uz*S.s).multiplyScalar(S.P.k);}}else if(S&&S.rot&&(!S.ph||S.ph==='draw')){S.rot=0;const p=S.ph,k=S.k,t=S.t;IBG.clear(T,S);S.ph=p;S.k=k;S.t=t;}return r;};}
/* the old sack of 12z4 stays away: only whether his hands are full */
invaLittle=function(T){const S=T.bag;return!!(S&&S.ph&&S.ph!=='draw'&&S.fr===IBG.fr);};
/* ---- what the player points at ---- */
const slotKey=e=>{const b=e&&e.closest&&e.closest('#invBag .bs[data-i],#hotbar .hs[data-i]');if(!b)return null;const i=+b.dataset.i;return b.classList.contains('hs')?profile.hot[i]:slotGet('G',i);};
addEventListener('pointermove',e=>{if($('inv').hidden)return;const k=slotKey(e.target)||null;if(k!==IBG.hov.k){IBG.hov.k=k;IBG.hov.t=0;}},{passive:true});
IBG.key=()=>invHold?invHold.k:slotDrag?slotGet(slotDrag.w,slotDrag.i):IBG.hov.k&&IBG.hov.t>.10&&(profile.res[IBG.hov.k]||0)>0?IBG.hov.k:null;
{const m0=slotMove;slotMove=function(a,b){const k=b.w==='H'&&a.w==='G'?slotGet(a.w,a.i):null,r=m0.apply(this,arguments);if(k&&profile.hot[b.i]===k){IBG.belt={k,t:.4};IBG.hov.k=null;}return r;};}
/* ---- the picture beside the panels ---- */
IBG.vs={k:0,x:0,to:0,on:0,w:0};
IBG.room=()=>{/* → how far (px) to slide the picture so that he stands in the middle of what is free beside the panels, 0 none */const W=innerWidth,L=[...$('inv').querySelectorAll('*')].filter(e=>e.id==='invBag'||e.id==='craftBox'||e.classList.contains('invP')||e.dataset&&e.dataset.panel!=null);let r=0,l=W;const add=e=>{const b=e.getBoundingClientRect();if(b.width>40&&b.height>40&&b.width<W*.97){r=Math.max(r,b.right);l=Math.min(l,b.left);}};for(const e of $('inv').children)add(e);if(!r)L.forEach(add);const free=W-r;if(!(r>W*.5)||free<118)return 0;return Math.round(W/2-(r+free/2)-Math.min(free*.12,innerHeight*.05)/* the bag stands to his left */);};
IBG.tick=dt=>{IBG.fr++;const H=IBG.hov;if(H.k)H.t+=dt;if($('inv').hidden)H.k=null;
  const S=IBG.me,G=IBG.vs,on=!!(IBG.SHIFT&&S&&S.ph&&!$('inv').hidden&&S.fr>=IBG.fr-3&&fp&&fp.tp&&!LOTCAM.on);if(on&&!G.on){G.ask=3;}if(on&&G.ask>0&&--G.ask===0||on&&G.w!==innerWidth&&!G.ask){G.w=innerWidth;G.to=IBG.room();}G.on=on;if(!on)G.ask=0;
  const to=on?1:0;G.v=G.v||0;G.k+=(to-G.k)*(1-Math.exp(-dt*(on?7.5:9)));if(Math.abs(G.k-to)<.002)G.k=to;const x=G.k*G.to;
  if(Math.abs(x)>.4){const el=renderer.domElement,w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,x,0,w,h);G.set=1;}else if(G.set){G.set=0;camera.clearViewOffset();}};
/* ---- made beforehand ---- */
IBG.warm=()=>{const T=TOON.av;if(!TOON.tpl)return true;if(IBG.me&&IBG.me.ph)return false;const id=IBG.by[TOON.cfg.bag]?TOON.cfg.bag:IBG.L[0].id;let S=IBG.me;if(!S){S=IBG.me=IBG.state(T,id);return false;}if(S.B.id!==id)S.B=IBG.make(id);
  if(!IBG.wq){IBG.wq=[...Object.keys(IBG.THINGS)];return false;}if(IBG.wq.length){const n=IBG.wq.pop();const o=IBG.thing(n);(IBG.wg||(IBG.wg=new THREE.Group())).add(o);return IBG.wq.length?false:false;}
  if(!S.moth){S.moth=mothMake();S.chain=chainMake();return false;}
  if(!IBG.wd){IBG.wd=1;const g=new THREE.Group(),b=S.B.g,B=S.B;b.visible=true;for(const t of B.tops)t.visible=true;S.chain.visible=S.moth.visible=true;const t=renderer.getRenderTarget(),G=[b,S.chain,S.moth,IBG.wg];for(const o of G)g.add(o);try{snwOff(g);heroWear(g);}catch(e){}scene.add(g);try{renderer.setRenderTarget(composer.renderTarget1);renderer.compile(g,camera,scene);}finally{renderer.setRenderTarget(t);g.removeFromParent();for(const o of G)o.removeFromParent();b.visible=S.chain.visible=S.moth.visible=false;}return false;}
  /* and drawn once: the graphics card only gets ready for a thing as it's drawn. Tiny, in the ground below his feet, for two frames */
  if(!IBG.wd2){if(!fp||fp.inRocket||flight)return false;IBG.wd2=1;const g=IBG.wf=new THREE.Group(),b=S.B.g;IBG.wfC=[];b.visible=true;for(const t of S.B.tops)t.visible=true;S.chain.visible=S.moth.visible=true;b.position.set(0,0,0);for(const o of[b,S.chain,S.moth,IBG.wg])g.add(o);g.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;IBG.wfC.push(o);}});g.scale.setScalar(.03);g.position.copy(fp.p).normalize().multiplyScalar(R+(fp.y||0)-.6);g.userData.n=IBG.fr;scene.add(g);return false;}
  if(IBG.wf){if(IBG.fr-IBG.wf.userData.n<3)return false;unwarm();return false;}
  return true;};
const unwarm=()=>{const g=IBG.wf,S=IBG.me;if(!g)return;IBG.wf=null;for(const o of IBG.wfC)o.frustumCulled=true;g.removeFromParent();for(const o of[...g.children])o.removeFromParent();if(S){S.B.g.visible=false;S.chain.visible=S.moth.visible=false;}IBG.wg=null;IBG.wfC=null;};
INVW_STEPS.push(()=>IBG.warm());
}
