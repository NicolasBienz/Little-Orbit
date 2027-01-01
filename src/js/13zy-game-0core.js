/* ---------- games at a thing: darts, pool, table tennis: what they share ----------
   Files: -0core (here) · -0hud (panel, score, keys and mouse) · -0net (friends) · -1darts · -2pool … · css z-game.css. Bodies, steps and the flat metres come from basketball (BALP, BAL.space).
   Right click → GAM.start(key): fp.hs = GAM.on = H {k:'game', W, me, key, view, menu …}. Esc leaves (GAM.leave).
   W (GAM.world) is the game itself, for whoever plays it and whoever only looks on: {S the room, K the kind, A [two players], g its state (plain numbers, goes over the line), n events so far, me his seat or -1, own this computer thinks for the computer player}.
     S.W(x,y,z) the room's metres → world · S.T(x,y,z) the THING's own metres → world · S.B(x,y,z) the thing's metres → the room's ([x,y,z]; the same on a lot, in the open the ground bends away under his feet).
   A player A is a BALP body: A.i seat 0|1, A.who 'me' | a friend's id | one of NPL.LOOK, A.goal [x,z,yaw] where he walks to.
   Whatever counts happens through an EVENT: W.emit({e,i,…whole numbers}) → K.ev(W,e) here and on every friend's computer. K.ready(W,e) = may it happen yet (somebody is still walking)? It waits till then.
   A kind GAM.K[name] = {types, name, opts [[key,label,[[value,text]…],default]], init(W) a new game, ev, ready, step(W,dt), think(W,A,dt) the computer player, draw(W,dt) things in hands and on the table, drop(W) takes them away,
     cam(W,H,view,pos,look) → field of view, score(W) → HTML, keys(W) → [[key,text]…], down/up/move/key(W,H,…) his hands, views, clean(g)/cleanEv(e) for what comes over the line, close(W)}.
   profile.games[name] = {o:{options}, view, won:[easy, normal, hard]}. Tests: tools/games/. */
var GAM={on:null,K:{},V:new Map(),of:{},LV:['Easy','Normal','Hard'],start:null,leave:null,err:null};
{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,{ss,nrm,cl,mx}=BALP,hyp=Math.hypot,_a=V(),_b=V(),_c=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),ez=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));GAM.ez=ez;
GAM.gauss=()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return(s-3)*1.414;};
GAM.pro=k=>{const g=profile.games=profile.games&&typeof profile.games==='object'?profile.games:{},q=g[k]=g[k]&&typeof g[k]==='object'?g[k]:{};q.o=q.o&&typeof q.o==='object'?q.o:{};for(const[id,,L,d]of GAM.K[k].opts)if(id==='op'?![0,1,2,3].includes(q.o.op):!L.some(x=>x[0]===q.o[id]))q.o[id]=d;if(!Array.isArray(q.won))q.won=[0,0,0];return q;};
/* ================= the room ================= */
GAM.room=(o,rec)=>{const S=BAL.space(o,rec);S.hoops=[];S.K=null;/* what hangs higher on its wall: the floor stays where it is */S.floor=-(rec.hy||0);if(!S.flat)S.floor=0;S.T=(x,y,z,w=V())=>w.copy(S.O).addScaledVector(S.X,x).addScaledVector(S.Y,y).addScaledVector(S.Z,z);S.B=(x,y,z)=>S.L(S.T(x,y,z,_c));
 /* nothing solid there? */S.free=(x,z)=>{S.W(x,0,z,_a);const l=_a.length();try{return!(fpBlocked(_a.divideScalar(l),l-R+.05)>0);}catch(e){return true;}};return S;};
GAM.say=(W,n,p,g=1,ra=1)=>{W.S.T(p[0],p[1],p[2],_b);const d=_b.distanceTo(camera.position),k=g/(1+Math.max(0,d-2.5)*.16);if(k>.03)try{cue(n,{g:k,rate:ra});}catch(e){}};
/* ================= shapes with their colours in them: one mesh and its ink ================= [[geometry, colour]…] */
GAM.geo=L=>{const G=[];for(const[g0,c]of L){const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b;}for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.setAttribute('color',new THREE.BufferAttribute(a,3));G.push(g);}return mergeGeometries(G);};
let TM=null;const tm=()=>TM||(TM=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}));
const INKS={};/* ink = how thick the outline is in metres (1 = the usual .009) */GAM.mesh=(g,ink=1)=>{const G=new THREE.Group(),m=new THREE.Mesh(g,tm());m.castShadow=true;G.add(m);if(ink){const i=new THREE.Mesh(g,ink===1?INK_THIN:INKS[ink]||(INKS[ink]=inkMat(ink)));i.userData.ink=1;G.add(i);}G.traverse(o=>{o.raycast=()=>{};});return G;};
GAM.cyl=(r0,r1,a,b,n=12)=>{/* along z from a to b */const g=new THREE.CylinderGeometry(r1,r0,b-a,n);g.rotateX(PI/2);g.translate(0,0,(a+b)/2);return g;};
/* turned about z: [[radius, z]…] */GAM.lathe=(P,n=18)=>{const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(Math.max(.0001,p[0]),p[1])),n);g.rotateX(PI/2);return g;};
/* ================= players ================= */
const KIT=[{top:['shirt'],bottom:['suitpants'],shoes:['smart']},{top:['waistcoat'],bottom:['chinos'],shoes:['loafer']},{top:['flannel'],bottom:['cords'],shoes:['boots']},{top:['polo'],bottom:['chinos'],shoes:['smart']},{top:['western'],bottom:['cords'],shoes:['boots']},{top:['vjumper'],bottom:['suitpants'],shoes:['loafer']}],SPORT={top:['polo'],bottom:['sportshorts'],shoes:['sneaker']};
const BAR=new Map(),folk=()=>NPL.L.map(p=>p.id).filter(i=>NPL.LOOK[i]);GAM.folk=folk;GAM.nameOf=id=>NPL.L.find(p=>p.id===id)?.nm||NPL.L.find(p=>p.id===id)?.n||'';
const body=(id,sport)=>{const k=id+(sport?'s':''),q=BAR.get(k);if(q){BAR.delete(k);return q;}const C0=TOON.cfg,L=NPL.LOOK[id]||{},{sc,ar,ht,wear,...lk}=L,i=Math.max(0,folk().indexOf(id)),w=sport?SPORT:KIT[i%KIT.length];let t=null;TOON.cfg={...C0,...lk,model:'little',top:'none',armor:null,wear:{...w}};try{t=newToon();}finally{TOON.cfg=C0;}t.own=false;t.wear={...w};const g=new THREE.Group();g.add(t.root);g.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});return{T:t,g,k};};
const giveBack=b=>{scene.remove(b.g);if(BAR.size<6&&!BAR.has(b.k))BAR.set(b.k,b);else b.g.traverse(o=>{if(o.isMesh&&o.geometry&&!o.geometry.userData.shared)try{o.geometry.dispose();}catch(e){}});};
GAM.sit=(W,i,who)=>{/* somebody takes seat i */const o=W.A[i];if(o)GAM.up(W,i);if(!who)return null;const A=BALP.make();A.i=i;A.who=who;A.fast=1;A.W=W;A.skill=1;A.goal=null;A.ev=(k,a)=>{if(k==='step'){const p=W.S.L(W.S.W(a.x,0,a.z,_a));W.S.W(a.x,0,a.z,_b);const d=_b.distanceTo(camera.position),g=.55/(1+Math.max(0,d-2)*.2);if(g>.05)cue('gamStep',{g});}};
 if(who==='me'){A.me=1;A.nm='You';}else if(NPL.LOOK[who]&&!/^(h|\d)$/.test(who)){A.bot=1;A.nm=GAM.nameOf(who);const b=A.bd=body(who,W.K.sport);A.T=b.T;A.g=b.g;scene.add(b.g);}else{A.fr=1;A.nm=CO.P.get(who)?.n||'Friend';}
 W.A[i]=A;const p=W.K.place(W,A);BALP.put(A,p[0],p[1],p[2]);A.goal=p;return A;};
GAM.up=(W,i)=>{const A=W.A[i];if(!A)return;if(A.bd)giveBack(A.bd);if(A.X&&A.X.bal===A.dr)A.X.bal=null;for(const k in A.props||{})scene.remove(A.props[k]);A.props=null;W.A[i]=null;};
/* something he carries: made once, kept with him */GAM.prop=(A,k,mk)=>{const P=A.props=A.props||{};let m=P[k];if(!m){m=P[k]=mk();scene.add(m);}return m;};
/* walking to A.goal; K.route may send him round the table first */
const walk=(W,A,dt)=>{const g=A.goal;let vx=0,vz=0,ty=A.yaw,tr=9;if(g){const t=W.K.route?W.K.route(W,A,g):g,dx=t[0]-A.x,dz=t[1]-A.z,d=hyp(dx,dz),e=hyp(g[0]-A.x,g[1]-A.z);A.left=e;if(e>.02){const top=(A.pace||2.5)*(W.hurry?1.6:1),v=Math.min(top,(t===g?e*6:9)+.12);vx=dx/(d||1)*v;vz=dz/(d||1)*v;}if(e>.45&&!A.back)ty=Math.atan2(dx,dz);else ty=g[2];}
 const k=1-Math.exp(-dt*12);A.vx+=(vx-A.vx)*k;A.vz+=(vz-A.vz)*k;if(hyp(A.vx,A.vz)<.05&&A.left<.03){A.vx=A.vz=0;}A.x+=A.vx*dt;A.z+=A.vz*dt;const d=nrm(ty-A.yaw);A.yaw=nrm(A.yaw+d*Math.min(1,tr*dt));};
GAM.there=(A,m=.06)=>!A||!A.goal||hyp(A.goal[0]-A.x,A.goal[1]-A.z)<m&&Math.abs(nrm(A.goal[2]-A.yaw))<.18;
/* where his hand is in the world: p what it holds, u the thumb's side, f the fingers' */
const FR=new THREE.Object3D();GAM.hand=(W,A,i,o={p:V(),u:V(),f:V()})=>{W.S.F(A.x,A.z,FR);const h=A.P.hands&&A.P.hands[i];if(!h)return null;o.p.copy(h.p).applyQuaternion(FR.quaternion).add(FR.position);o.u.copy(h.u).applyQuaternion(FR.quaternion);o.f.copy(h.f).applyQuaternion(FR.quaternion);return o;};
/* a thing pointing its z at d, its y near u */
GAM.point=(m,p,d,u)=>{m.position.copy(p);_a.copy(d).normalize();_b.crossVectors(u,_a);if(_b.lengthSq()<1e-6)_b.set(1,0,0).cross(_a);_b.normalize();_c.crossVectors(_a,_b);m.quaternion.setFromRotationMatrix(_m.makeBasis(_b,_c,_a));};
/* ================= the game ================= */
GAM.world=(o,rec,key)=>{const k=GAM.of[rec.type],W={o,rec,key,k,K:GAM.K[k],S:GAM.room(o,rec),A:[null,null],g:null,n:0,me:-1,own:false,q:[],t:0,o_:{},on:()=>{}};
 W.emit=e=>{W.n++;if(GAM.net)GAM.net.ev(W,e);W.K.ev(W,e);W.on(e);};
 W.take=e=>{W.q.push({e,t:W.t});};
 W.begin=(opt,who,g)=>{W.o_={...opt};W.q.length=0;if(W.K.reset)W.K.reset(W);const M=W.A.find(A=>A&&A.me),m0=who.indexOf('me'),at=M&&[M.x,M.z,M.yaw];who.forEach((w,i)=>{const A=W.A[i];if(!A||A.who!==w){const B=GAM.sit(W,i,w);if(w==='me'&&B){if(at)BALP.put(B,...at);B.T=hsAv();}}else A.act=null;});W.me=m0;W.two=!!who[1];W.g=null;W.g=W.K.init(W);if(g)W.g=g;if(W.K.fresh)W.K.fresh(W);W.live=1;};
 W.step=dt=>{W.t+=dt;/* events that came in, when the picture is ready for them */while(W.q.length){const q=W.q[0];if(W.g&&!W.K.ready(W,q.e)&&W.t-q.t<6){W.hurry=W.q.length>1||W.t-q.t>1.2;break;}W.hurry=0;W.q.shift();if(!W.g)continue;W.n++;W.K.ev(W,q.e);W.on(q.e);}
  if(W.g)W.K.step(W,dt);const A=W.g&&W.K.turn(W);if(A&&!W.pause&&(W.own&&A.bot||A.me&&GAM.auto/* tests */))W.K.think(W,A,dt);for(const B of W.A)if(B){if(!B.still)walk(W,B,dt);BALP.pose(B,W.S,dt);}};
 W.draw=dt=>{for(const A of W.A){if(!A)continue;if(A.bot)BALP.draw(A,W.S,A.T,A.g,dt);else if(A.fr){let X=null;if(typeof COP!=='undefined')for(const x of COP.all())if(x.id===A.who)X=x;if(X!==A.X){if(A.X&&A.X.bal===A.dr)A.X.bal=null;A.X=X;if(X)X.bal=A.dr=(X,d)=>{if(X.T&&A.P.hands)BALP.draw(A,W.S,X.T,X.g,d);};}}}if(W.g)W.K.draw(W,dt);};
 W.drop=()=>{for(const i of[0,1])GAM.up(W,i);W.K.drop(W);W.live=0;};return W;};
/* ================= he comes and goes ================= */
GAM.start=key=>{const rec=state.items[key],o=objs.items.get(key);if(!rec||!o||!GAM.of[rec.type]||!fp||fp.hs||fp.inRocket||flight||VIT.down||!TOON.tpl||!hsAv())return false;if(LOTCAM.on)lotCamLeave(false);const v=GAM.V.get(key);if(v&&v.who.filter(w=>/^(h|\d)$/.test(w)).length>1){toast('Taken');return false;}
 if(v)GAM.unwatch(key);const W=GAM.world(o,rec,key),K=W.K,S0=fp.p.clone().multiplyScalar(R+fp.y),l=W.S.L(S0),fw=W.S.L(S0.clone().addScaledVector(fp.f,.5));W.me=0;W.own=true;
 const c0={p:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov};document.body.classList.add('diving','gameOn');HS.on=1;HS.cam=null;keys.clear();fp.vy=0;fp.jy=0;
 const H=fp.hs=GAM.on={k:'game',ph:'play',t:0,tt:0,W,key,o,rec,c0,K:new Set(),pr:GAM.pro(W.k),cam:{},view:fp.tp?'tp':'fp',mx:0,my:0};const A=GAM.sit(W,0,'me');BALP.put(A,l[0],l[2],Math.atan2(fw[0]-l[0],fw[2]-l[2]));A.T=hsAv();
 if(H.pr.view&&K.views.some(x=>x[0]===H.pr.view))H.view=H.pr.view;audio();for(const n of K.cues||[])for(const L of cueParse(CUE[n]))for(const f of L.f)smpLoad(f);GAM.open(H);
 if(v&&GAM.net&&GAM.net.ask(H,v))return true;GAM.menu(H);return true;};
GAM.leave=quick=>{const H=GAM.on;if(!H||H.gone)return;H.gone=1;const{W}=H,S=W.S,A=W.A[W.me];if(GAM.net)GAM.net.bye(H);GAM.close(H);if(A){S.W(A.x,0,A.z,_a);const l=_a.length();fp.p.copy(_a).divideScalar(l);fp.y=l-R;fp.vy=0;S.W(A.x+Math.sin(A.yaw),0,A.z+Math.cos(A.yaw),_b).sub(_a);_b.addScaledVector(fp.p,-_b.dot(fp.p)).normalize();fp.f.copy(_b);fp.pitch=-.1;lastP.copy(fp.p);}
 W.drop();GAM.on=null;document.body.classList.remove('gameOn');camera.fov=H.c0.f;camera.updateProjectionMatrix();avatar.scale.setScalar(1);selfNoHead(false);hsDone(H);if(TOON.av)toonAnim(TOON.av,.001,{speed:0,air:false,vy:0,swim:false});keys.clear();saveProfile();};
/* a new game with what is chosen in the panel */
GAM.play=H=>{const{W,pr}=H,f=GAM.net&&GAM.net.mate(H);W.own=true;if(W.me===1){/* the friend who ran it has gone */const A=W.A[1];if(W.A[0])GAM.up(W,0);W.A=[A,null];A.i=0;W.me=0;}let b='';if(!f&&pr.o.op>0){const L=folk();b=W.A[1]&&W.A[1].bot?W.A[1].who:L[Math.floor(Math.random()*L.length)];}W.lv=Math.max(0,pr.o.op-1);W.begin(pr.o,['me',f||b]);W.pause=0;H.over=0;if(GAM.net)GAM.net.state(W);GAM.menuOff();GAM.word(W.K.startWord||'Play!',1);cue('gamStart');};
/* somebody has won: w = seat */
GAM.over=(W,w)=>{const H=GAM.on;if(!H||H.W!==W)return;const me=w===W.me,solo=!W.two;cue(me?'gamWon':'gamLost');GAM.word(solo?'Done!':me?'You win!':(W.A[w]?.nm||'They')+' wins',me?1:0);const o=W.A[1-W.me];if(me&&o&&o.bot){H.pr.won[W.lv|0]++;}if(me)needAdd('cozy',4);saveProfile();H.over=W.t+2.2;};
/* ================= every frame ================= */
const tick=dt=>{const H=GAM.on,T=hsAv();if(!H)return;dt=Math.min(dt,.05);HS.film=1;const o=objs.items.get(H.key),r=state.items[H.key];if(!T||VIT.down||flight||fp.inRocket||!r||!o){GAM.leave(1);return;}const{W}=H,S=W.S,A=W.A[W.me];if(o!==W.o){W.o=o;H.o=o;}H.t+=dt;H.tt+=dt;hsShow();
 if(GAM.net)GAM.net.pre(H,dt);if(GAM.on!==H)return;W.pause=H.menu&&!(GAM.net&&GAM.net.mate(H));if(!(W.pause&&H.menuT>.6&&W.live&&!H.over&&W.g&&W.g.done<0))W.step(dt);H.menuT=H.menu?(H.menuT||0)+dt:0;if(H.over&&W.t>H.over&&!H.menu){H.over=0;GAM.menu(H);}
 const own=H.view==='fp';A.P.own=own;BALP.draw(A,S,T,avatar,dt);W.draw(dt);S.W(A.x,0,A.z,_a);const l=_a.length();fp.p.copy(_a).divideScalar(l);fp.y=l-R;S.W(A.x+Math.sin(A.yaw),0,A.z+Math.cos(A.yaw),_b).sub(_a);_b.addScaledVector(fp.p,-_b.dot(fp.p)).normalize();fp.f.copy(_b);lastP.copy(fp.p);
 selfNoHead(own||!!(W.K.noHead&&W.K.noHead(W,H)));view(H,dt);GAM.frame(H,dt);};
GAM.tick=tick;
/* ================= the picture ================= K.cam puts it (in the thing's metres), here it gets there softly and not through a wall */
const RY=new THREE.Raycaster(),pos=V(),look=V();
GAM.eye=(W,A,o=V())=>{W.S.W(A.x+Math.sin(A.yaw)*.10-Math.sin(A.yaw)*A.lean*-.5,1.13-A.drop-.35*Math.max(0,A.lean-.15),A.z+Math.cos(A.yaw)*.10+Math.cos(A.yaw)*A.lean*.5,o);return o;};
const view=(H,dt)=>{const{W}=H,S=W.S,C=H.cam,f0=W.K.cam(W,H,H.view,pos,look)||50,f=camera.aspect<1.45?Math.min(88,2*Math.atan(Math.tan(f0*PI/360)*1.45/camera.aspect)*180/PI):f0/* a tall window sees as much from side to side */,own=H.view==='fp';
 if(!own){if((C.rt=(C.rt||0)-dt)<0){C.rt=.2;const d=_a.copy(pos).sub(look),l=d.length();RY.set(look,d.divideScalar(l));RY.near=.5;RY.far=l+.2;let L=[];try{L=RY.intersectObjects([groups.walls,groups.floors].filter(Boolean),true).filter(x=>x.object.visible&&!(x.object.material&&x.object.material.transparent&&x.object.material.opacity<.6)&&!x.object.userData.fine);}catch(e){}C.hit=L.length?Math.max(.8,L[0].distance-.2)/l:1;}C.ck=C.ck==null?C.hit:ez(C.ck,C.hit,7,dt);if(C.ck<.999)pos.sub(look).multiplyScalar(C.ck).add(look);}
 const k=C.p?1-Math.exp(-dt*(own?24:C.rate||5)):1;if(!C.p){C.p=pos.clone();C.l=look.clone();C.f=f;}C.p.lerp(pos,k);C.l.lerp(look,k);C.f=mx(C.f,f,k);camera.up.copy(S.Y);camera.position.copy(C.p);camera.lookAt(C.l);const u=ss(0,.7,H.t);if(u<1){_q.copy(camera.quaternion);camera.position.lerpVectors(H.c0.p,C.p,u);camera.quaternion.slerpQuaternions(H.c0.q,_q,u);}const q=mx(H.c0.f,C.f,u);if(Math.abs(camera.fov-q)>.02){camera.fov=q;camera.updateProjectionMatrix();}};
{const u0=hsUpdate;hsUpdate=function(dt){return fp.hs&&fp.hs.k==='game'?tick(dt):u0(dt);};const s0=hsStop;hsStop=function(){if(GAM.on)GAM.leave(1);return s0();};const w0=lotCamWanted;lotCamWanted=function(){return GAM.on?false:w0();};}
/* games others play, seen from outside */
GAM.unwatch=k=>{const v=GAM.V.get(k);if(!v)return;GAM.V.delete(k);if(v.W)v.W.drop();};
{const t0=spearUpdate;spearUpdate=function(dt){if(GAM.V.size)for(const[k,v]of[...GAM.V]){try{if(!v.W)continue;const o=objs.items.get(k);if(!o||!state.items[k]||performance.now()-v.at>7000){GAM.unwatch(k);continue;}v.W.o=o;const d=Math.min(dt,.05);v.W.step(d);v.W.draw(d);}catch(e){GAM.unwatch(k);if(!GAM.err){GAM.err=e;console.error(e);}}}return t0(dt);};}
GAM.add=(name,K)=>{GAM.K[name]=K;for(const t of K.types){GAM.of[t]=name;queueMicrotask(()=>{POKE[t]=[K.poke,'',[],q=>{GAM.start(q.k);return false;}];});}};
}
cues({gamStep:'impact-light-soft .10 r.9 ~.1 d.12',gamStart:'notification-success-pluck .22',gamWon:'celebration-applause-small .5 + sting-playful-long .5',gamLost:'notification-failure-pluck .30',gamTurn:'foley-card-touch .22 r1.1'});
