/* ---------- the zoo's things under the owner's own hand ---------- (13zx-biz-zoo-7poke)
   Rows for POKE (13zy-use-poke): a right click lets each of them do what it does for a visitor, with its own sound; nothing is earned, sold or used up (H.pk: no pellets, no cup, no ice come out of it, -4b and -4f).
     bzfeed the handle turns, the scoop goes into the barrel, the hippo opens its jaw · bzhut the door opens for a moment, a light goes on inside · bzice the crank, and what each cart does while it runs · bzsouv the till and the postcards
     bzinfo the zoo's books, at the animals' names (without an open zoo it only knocks) · bzview the telescope: ZSC
   ZSC: he looks through the telescope up there, wherever he stood when he clicked, and is back there afterwards. It is the view of the telescope at home (`scope`, 14) with near:1: the eye lies before its glass, the mouse turns it (ZSC.Y, ZSC.D its limits), the wheel changes how near,
     the animal in the middle says its name. Right click, Esc, T or a walking key ends it. A visitor may look at the same time: the tube then turns as he wants. */
var ZSC={k:null,Y:1.95,D:[-.95,.55],F:[4.5,30]};
{
const V3=THREE.Vector3,U=ZTX.U,_a=new V3(),_b=new V3(),_d=new V3(),_u=new V3(),cl=(x,a,b)=>x<a?a:x>b?b:x,S=(n,g,rate=1,at=0)=>{try{sample(n,{g,rate,at});}catch(e){}};
const ht=q=>q.o.userData.ht,sty=(q,d)=>(q.r.lk&&q.r.lk.s)||d,at=k=>{for(const V of BZV.B)for(const f of V.zt||[])if(f.key===k)return f;return null;};
/* one of them runs for T seconds: v(0..1) -> H.u */
const ON=new Map(),run=(q,T,c,v)=>{const H=ht(q),f=at(q.k);if(!H||H.on||ON.has(q.k)||f&&f.who){S('foley-wood-slide',.12);return false;}ON.set(q.k,{t:0,T,v});if(c)cue(c);return false;};
const tick=dt=>{for(const[k,e]of ON){const o=objs.items.get(k),H=o&&o.userData.ht,f=at(k);e.t+=dt;if(!H||e.t>=e.T||f&&f.who){ON.delete(k);if(H){H.pk=0;if(!(f&&f.who)){H.on=0;H.u=0;}}continue;}H.pk=1;H.on=1;H.u=e.v?e.v(e.t/e.T):0;}};
/* these say each frame whether they are in use: a click of his counts too */
for(const t of['bzhut','bzice','bzsouv','bzfeed']){const l0=U[t].late;U[t].late=function(V,f,H,dt){if(l0)l0(V,f,H,dt);if(ON.has(f.key))H.on=1;};}
{const l0=U.bzview.late;U.bzview.late=function(V,f,H,dt){l0(V,f,H,dt);if(ZSC.k===f.key&&!H.on){H.on=1;H.yaw=ZSC.yaw;H.hy=ZSC.h;}};}
{const b0=bzTick;bzTick=function(dt){b0(dt);if(ON.size)safe(tick,dt);};}
/* ================= the telescope ================= */
const live=()=>scope&&scope.near?scope:null,LX=()=>ZTV.H+ZTV.ty+(ZSC.h||0),thing=()=>ZSC.k&&objs.items.get(ZSC.k);
const dir=(o,y,p,v)=>v.set(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)).transformDirection(o.matrixWorld);
/* every animal that is out: f(Z, A, where its head is); max: only enclosures that moved in the last so many seconds (those in sight do) */
const heads=(f,max)=>{const t=performance.now()/1000;for(const Z of ZOX.pens){if(!Z.g.parent||max&&Math.abs(t-Z.at)>max||Z.dark)continue;for(const A of Z.A){if(!A.B||!A.H||!ZOX.K[A.k])continue;f(Z,A,Z.g.localToWorld(Z.spot(A,'Head',ZOX.K[A.k].hd||[0,0,0],_a)));}}};
/* where it points first: at the animal that lies most ahead of it */
const first=o=>{let b=null,bs=1e9;o.updateMatrixWorld(true);heads((Z,A,p)=>{o.worldToLocal(_b.copy(p));const x=_b.x,y=_b.y-LX(),z=_b.z-ZTV.tz,l=Math.hypot(x,z),a=Math.atan2(-x,-z),e=Math.atan2(y,l);if(Math.abs(a)>ZSC.Y-.1||l<2||l>45||e<ZSC.D[0]+.05)return;const s=Math.abs(a)*9+l;if(s<bs){bs=s;b=[a,e,l];}});return b;};
ZSC.open=q=>{if(!fp||fp.inRocket||fp.dive||fp.hs||flight||dlg||scope)return false;const o=q.o;ZSC.k=q.k;ZSC.h=.10;const b=first(o);ZSC.yaw=b?b[0]:0;ZSC.pt=b?cl(b[1],...ZSC.D):-.16;ZSC.n='';ZSC.nt=0;
 scope={near:1,o,fov:b?cl(2.6/b[2]*57,ZSC.F[0]+3,24):20,yaw:0,pitch:0,eye:new V3()};ZSC.f=scope.fov*1.6;document.body.classList.add('scoping');$('scopeV').hidden=false;$('scopeCap').innerHTML='';cue('scope');S('mechanical-ratchet-light',.22,1.05,.12);
 toast('Wheel to zoom · move the mouse to look around · Right click or Esc to stop',true);return false;};
{const c0=scopeCam;scopeCam=function(){if(!live())return c0();const o=thing();if(!o||!state.items[ZSC.k]){exitScope();return;}o.updateMatrixWorld(true);const dt=Math.min(.05,ZSC.lt?(performance.now()-ZSC.lt)/1000:.016);ZSC.lt=performance.now();
  scope.fov=cl(scope.fov,...ZSC.F);ZSC.f+=(scope.fov-ZSC.f)*Math.min(1,dt*9);const H=o.userData.ht;if(H&&!at(ZSC.k)){H.on=1;H.yaw=ZSC.yaw;H.hy=ZSC.h;}
  dir(o,ZSC.yaw,ZSC.pt,_d);_u.set(0,1,0).transformDirection(o.matrixWorld);camera.position.copy(o.localToWorld(_b.set(0,LX(),ZTV.tz))).addScaledVector(_d,.33);camera.up.copy(_u);camera.lookAt(_a.copy(camera.position).add(_d));camera.fov=ZSC.f;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  /* who is in the middle */if((ZSC.nt-=dt)<=0){ZSC.nt=.12;let b=null,bs=Math.cos(camera.fov*.33*Math.PI/180);const e=camera.position;heads((Z,A,p)=>{_b.copy(p).sub(e);const l=_b.length(),c=_b.dot(_d)/Math.max(l,.01);if(l<70&&c>bs){bs=c;b=[Z,A];}},1.5);const n=b?`<b>${esc(ZOX.nameOf(b[0],b[1]))}</b> ${esc(ZOX.kindOf({names:null},b[1]))}`:'';if(n!==ZSC.n){ZSC.n=n;$('scopeCap').innerHTML=n;}}};}
{const l0=scopeLook;scopeLook=function(dx,dy){if(!live())return l0(dx,dy);const k=.0021*SET.sens/100*Math.pow(ZSC.f/60,.85);ZSC.yaw=cl(ZSC.yaw+(-dx*k),-ZSC.Y,ZSC.Y);ZSC.pt=cl(ZSC.pt-dy*k,...ZSC.D);};}
{const c0=scopeCaption;scopeCaption=function(){if(!live())c0();};}
{const x0=exitScope;exitScope=function(){const near=!!live(),o=near&&thing();x0();if(!near)return;ZSC.k=null;ZSC.lt=0;$('scopeCap').innerHTML='';const H=o&&o.userData.ht;if(H)H.on=0;S('mechanical-slider-light',.3,1.1);};}
/* a step ends it as well */addEventListener('keydown',e=>{if(live()&&/^(Key[WASD]|Arrow\w+|Space)$/.test(e.code)&&!e.repeat)exitScope();},true);
/* ================= the rows ================= */
const names=q=>{const f=at(q.k),V=f&&BZV.B.find(V=>(V.zt||[]).includes(f));if(!V||!V.ready){S('car-wood',.25,1.3);return;}bizOpen('zoo');const go=()=>{const e=$('bizPan'),h=e&&[...e.querySelectorAll('h3')].find(h=>/^Names/.test(h.textContent));if(h)h.scrollIntoView({block:'start'});};go();setTimeout(go,60);S('foley-paper-touch',.3);return false;};
queueMicrotask(()=>Object.assign(POKE,{
 bzfeed:[q=>({cart:'Stir',hippo:'Open'})[sty(q)]||'Turn the handle','',[],q=>{const s=sty(q);return s==='cart'?run(q,1.9,'zoScoop',u=>.38*Math.sin(Math.PI*u)):s==='hippo'?run(q,2,'zoHippo'):run(q,2.2,'zoCrank',u=>.12+.55*u);}],
 bzhut:['Open','',[],q=>run(q,2.6,'htDoor')],
 bzview:['Look through','',[],ZSC.open],
 bzinfo:[q=>at(q.k)?'Names':'Knock','',[],names],
 bzice:['Turn the crank','',[],q=>run(q,2.6,'zoCrank',u=>u)],
 bzsouv:['Open the till','',[],q=>run(q,2.4,'zoTill')]}));
}
