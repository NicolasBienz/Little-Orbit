/* ---------- the feeding show at the four older enclosures ---------- (13zx-biz-zoo-7old; the show itself: 13zx-biz-zoo-6show, the eight new enclosures: 13zx-biz-zoo-7acts)
   Penguins (mgzoo), llamas, capybaras and parrots are no ZOX pens: the thing's own anim moves them, and while a show is on what stands here has the last word over it, frame by frame:
     ZSH.old(R, dt, L)                 llamas, capybaras, parrots: called in `over` of 13zy-zoo-herds, just before the poses are worked out
     ZSH.peng(G, i, o, dt, t, W, tp)   the penguins of the styles ice, port, glass: in `herd` of 13zx-business
     ZSH.piece(g, q, i, dt)            the first penguin house, one solid piece each: in 13zy-zoo-live
   Q = stage(D): what is told to them, from the bell on: Q.c[i] = the command for animal i (its place in the list, so it holds for the fine and the coarse copy of the thing). When the show is over Q.back brings them to where the thing wants them, then Q is forgotten.
     penguins   a fish each, thrown; then they queue up and slide, dive or leap one after the other, round the pool, out again
     llamas     out of his hand, all at once; one spits at the keeper when he turns his back; a round of pronking; they kneel
     capybaras  an orange on every head, two more on the first: nobody moves, until one of them has to yawn
     parrots    a round over the crowd and onto his arm; onto a child's head; a nut caught on the wing; all three
   Places [x, y, z] are the thing's own space; D.c.side = the side the crowd stands on. */
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},ang=a=>Math.atan2(sin(a),cos(a)),SA=ZSH.A,SH={},_a=new V3(),_b=new V3(),_c=new V3(),o3=[0,0,0];
const OB=D=>objs.items.get(D.m.key)||D.m.o,loc=(D,p,v=new V3())=>OB(D).worldToLocal(v.copy(p)),wor=(D,p,v=new V3())=>OB(D).localToWorld(v.set(p[0],p[1],p[2])),out=D=>[0,PI,PI/2,-PI/2][D.c.side],style=D=>((state.items[D.m.key]||{}).lk||{}).s||'own',
 /* u along the crowd's side, v out from the thing's edge */U=(D,u,v,y=0)=>{const[x,z]=ZSH.at(D.c,u,v);return[x,y,z];},
 /* a point p of its shape, hanging on bone n: in the world */bone=(A,n,p,v=new V3())=>{const S=A.S,B=S&&S.B;if(!B||!S.mx||B.ix[n]==null)return null;ZLV.at3(B,n,p[0],p[1],p[2],o3);return v.set(o3[0],o3[1],o3[2]).applyMatrix4(S.mx);},
 stop=S=>{if(ZLV.is(S))ZLV.stop(S);};
/* ================= who has the say ================= */
const stage=D=>{const S=D.S;if(S.Q)return S.Q;for(const k in SH)if(!state.items[k])delete SH[k];const Q=S.Q=SH[D.m.key]={S,D,c:[],L:[],bt:0,U:OB(D).userData};ZSH.hk=1;S.off.push(()=>{Q.U.show=1;});return Q;};
const done=Q=>{Q.U.show=0;for(const k in SH)if(SH[k]===Q)delete SH[k];ZSH.hk=Object.keys(SH).length;};
const of=o=>ZSH.hk&&o?SH[o.userData.key]:null;
/* f(Q) while it's on, Q.back(Q) after it for as long as that is true, 9 seconds at most */
const say=(Q,dt,f,g)=>{if(!Q)return false;if(Q.S.done&&((Q.bt+=dt)>9||!g(Q))){done(Q);return false;}if(!Q.S.done)f(Q);return true;};
ZSH.old=(R,dt)=>{const Q=of(R.H&&R.H.o);if(!Q||!Q.f||R.bb)return false;return say(Q,dt,()=>{Q.L=R.L;Q.R=R;Q.f(R.L,dt,R);},()=>!!Q.back&&Q.back(R.L,dt,R));};
/* drops in the thing's own space: one draw a colour, gone with the show */
const wet=(D,c=0xcfeefa)=>{const S=D.S,M=S.wet||(S.wet={});if(M[c])return M[c];const q=M[c]=ZOX.drops(OB(D),c,80);D.each(dt=>{q.step(dt);return S.done;});S.off.push(()=>q.m.removeFromParent());return q;},
 splash=(D,p,n=16,k=1)=>{const q=wet(D);for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.25,.9)*k;q.add(p[0]+cos(a)*.10,p[1]+.02,p[2]+sin(a)*.10,cos(a)*s,rnd(1.1,2.5)*k,sin(a)*s,rnd(.012,.028),rnd(.5,.9),6.5);}};
/* he throws m: it leaves his hand at .42 s; to = a place or f(v) in the world; → {t so far, T, dn 1 there} */
function*cast(D,make,to,o={}){D.keep('zsup',o.way||'in');D.give(make(),{y:.01,sw:0});yield D.N?.42:.05;D.take();D.say('zoThrow',.8,D.S.g.p);const m=make(),q=D.fly(m,v=>D.hand(v),to,{T:.8,h:.55,spin:7,...o});return q;}
const piece=(D,s)=>()=>ZOX.piece(D.key,s);
/* where his head is */const face=D=>v=>D.N?v.copy(D.N.p).addScaledVector(_c.copy(D.N.p).normalize(),1.12*(D.N.sc||1)):(p=>p?v.copy(p).addScaledVector(_c.copy(p).normalize(),1.12):v.copy(D.S.g.p))(BZV.me());
/* ================= penguins =================
   A command is a list of legs: {p:[x,y,z] where to, m 0 on foot, 1 on its belly, 2 swimming, v metres a second, h: a leap that high, T seconds long, f: when it's there, w seconds it waits, a: which way it looks}. */
const pg=(D,Q)=>{const F=i=>Q.c[i];
 Q.leg=(C,dt)=>{const s=C.L[0];if(!s){C.v=0;C.pt=0;if(C.f!=null)C.a=ang(C.a+cl(ang(C.f-C.a)*6,-3.4,3.4)*dt);return;}
  if(s.w!=null){C.v=0;C.pt=0;if(s.a!=null)C.a=ang(C.a+cl(ang(s.a-C.a)*6,-4,4)*dt);if((s.w-=dt)<=0){C.L.shift();s.f&&s.f(C);}return;}
  const p=typeof s.p==='function'?s.p():s.p;if(!s.q){s.q=[C.x,C.y,C.z];s.t=0;s.g&&s.g(C);}const[ax,ay,az]=s.q,dx=p[0]-ax,dy=p[1]-ay,dz=p[2]-az,d=Math.max(.001,hyp(dx,dz)),l=hyp(d,dy),T=s.T||l/(s.v||.42),a=Math.atan2(dx,dz),e=ang(a-C.a);
  /* on foot it turns first */if(!s.m&&!s.h&&s.t<.01&&abs(e)>.9&&d>.08){C.v=.05;C.a=ang(C.a+cl(e*6,-5,5)*dt);return;}
  s.t+=dt/T;const k=Math.min(1,s.t);C.m=s.m||0;C.x=ax+dx*k;C.z=az+dz*k;C.y=ay+dy*k+(s.h?4*s.h*k*(1-k):0);C.v=C.m||s.h?0:s.v||.42;if(d>.04)C.a=ang(C.a+cl(e*(C.m?9:7),-8,8)*dt);C.pt=s.h?-Math.atan2(dy+4*s.h*(1-2*k),d)*.9:C.m?-Math.atan2(dy,d):0;if(k>=1){C.L.shift();s.f&&s.f(C);}};
 Q.at=(i,p,f)=>{const C=F(i);return C&&!C.L.length;};return Q;};
const L_=(p,v=.42,m=0,f)=>({p,v,m,f}),leap=(p,h,T,f,m=1,g)=>({p,h,T,f,m,g}),ring=(cx,cz,rx,rz,y,a0,a1,v,n)=>{const R=[];n=n||Math.ceil(abs(a1-a0)/.42);for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n;R.push(L_([cx+cos(a)*rx,typeof y==='function'?y(i/n):y,cz+sin(a)*rz],v,2));}return R;};
/* F where they stand for the keeper and at the end, up(i) how they get to the start, q the queue (0 first), go(i, D) from there round and back to F[i], n rounds, dt between two, home(i) how they get back to what they did, wt the water */
const WAY={
 own:{n:2,wt:.10,F:[[-.28,.09,1.06],[-.60,.09,.82],[-.88,.09,.46]],q:[[-.50,.12,.62],[-.80,.09,.66],[-1.02,.09,.40]],up:i=>[],
  go:(i,W)=>[leap([.10,.09,.36],.30,.55,C=>W.wet(C)),...ring(.28,.18,.52,.50,.08,2.4,2.4-TAU*.86,1.05),L_([-.02+.05*i,.09,.70],.9,2),leap(W.F[i],.24,.48,null,1,C=>W.wet(C,8))],
  home:(i,W)=>i?[leap([.02,.09,.40],.2,.45,C=>W.wet(C)),L_(i===1?[-.12,.08,.0]:[.46,.08,-.10],.7,2),leap(i===1?[-.30,.11,-.30]:[.62,.11,-.42],.2,.45)]:[L_([-.55,.11,.35],.3)]},
 ice:{n:1,wt:.12,F:[[-.44,.13,1.08],[.05,.13,1.15],[.52,.13,1.07]],q:[[-.22,.80,-.84],[-.48,.70,-.86],[-.70,.50,-.80]],
  up:(i,W)=>[leap([-.30+.32*i,.12,.62],.14,.36,C=>W.wet(C,9)),L_([-.34,.12,.48],.8,2),L_([-.60,.12,.38],.8,2),L_([-.82,.13,.24],.5),L_([-.98,.13,-.10],.55),L_([-1.02,.13,-.42],.55),L_([-.92,.30,-.66],.42),L_([-.70,.50,-.80],.42),L_([-.48,.70,-.86],.42),L_([-.22,.80,-.84],.42)],
  go:(i,W)=>[L_([.02,.80,-.80],.7,1),L_([.30,.66,-.72],1.1,1),L_([.62,.42,-.46],1.5,1),L_([.72,.24,-.10],1.8,1),L_([.67,.13,.22],1.7,1,C=>W.wet(C,22,1.25)),L_([.46,.10,.56],1.1,2),L_([.05,.11,.60],.9,2),L_([W.F[i][0]*.8,.12,.74],.8,2),leap(W.F[i],.16,.42,null,1,C=>W.wet(C,8))],
  home:(i,W)=>[leap([-.05,.12,.62],.14,.36,C=>W.wet(C,9)),...(i===2?[]:[L_([-.60,.12,.38],.6,2),L_(i?[-.52,.13,.02]:[-.82,.13,.24],.35)])]},
 port:{n:2,wt:.17,F:[[-.80,.36,.72],[-.82,.36,.38],[-.84,.36,.04]],q:[[-.70,.36,-.30],[-.90,.36,-.02],[-.90,.36,.34]],up:i=>[],
  go:(i,W)=>[leap([-.22,.17,-.42],.30,.55,C=>W.wet(C)),...ring(.18,.10,.80,.80,.17,-2.2,2.62,1.25),leap([-.78,.36,.46],.40,.55,null,1,C=>W.wet(C,14)),L_(W.F[i],.5)],
  home:(i,W)=>i===1?[L_([-.70,.36,.16],.4),{p:W.boat,h:.34,T:.6,m:1}]:i?[L_([-.70,.36,-.10],.4),leap([-.20,.17,-.40],.3,.55,C=>W.wet(C))]:[]},
 glass:{n:2,wt:.965,F:[[0,1.035,.17],[-.19,1.035,-.10],[.19,1.035,-.10]],q:[[0,1.035,.20],[-.17,1.035,-.08],[.17,1.035,-.08]],up:i=>[],
  go:(i,W)=>[leap([.0,.90,.66],.16,.42,C=>W.wet(C,18)),L_([.10,.50,.86],1.5,2),...ring(0,0,.90,.90,k=>.46+.20*sin(k*9),1.45,1.45-TAU*1.12,1.75),L_([.62*(i===1?-1:1),.62,-.02],1.2,2),L_([.50*(i===1?-1:1),.94,-.02],1.4,2),leap(W.F[i],.22,.45,null,1,C=>W.wet(C,14))],
  home:(i,W)=>i===2?[]:[leap([i?-.72:.72,.88,.1],.14,.42,C=>W.wet(C)),L_([i?-.80:.80,.56,-.2],.8,2)]}};
/* what W[i], the path of the thing, wants: the moment of it that is nearest to where the penguin is now */
const phase=(i,C,W,tp,t)=>{const x={dt:.02,a:0,sc:1};let b=0,bd=1e9;for(let u=0;u<44;u+=.1){W[i](u,x);const d=hyp(x.x-C.x,(x.y-C.y)*1.5,x.z-C.z);if(d<bd-.002){bd=d;b=u;}}tp[i]=b-t;};
ZSH.peng=(G,i,o,dt,t,W,tp)=>{if(!ZSH.hk)return;const Q=of(zRoot(G));if(!Q||!Q.leg)return;let C=Q.c[i];if(!C){if(Q.S.done)return;C=Q.c[i]={x:o.x,y:o.y,z:o.z,a:o.a||0,m:o.m||0,v:0,pt:0,L:[],f:null};}Q.boat=[o.x,o.y,o.z];if(i===1&&style(Q.D)==='port')Q.bt1=Q.boat;C.S=o.L.S;C.o=o;
 if(Q.S.done){/* over: back to its round trip, the last bit of the way straight */if(!C.h){C.h=1;C.L=Q.T.home(i,Q.W);C.f=null;}if(C.h===1&&!C.L.length){C.h=2;phase(i,C,W,tp,t);C.k=0;W[i](t+tp[i],o);}if(C.h===2){C.k+=dt/.7;const k=ss(0,1,C.k);if(C.k>=1){C.h=3;return;}o.x=mix(C.x,o.x,k);o.y=mix(C.y,o.y,k);o.z=mix(C.z,o.z,k);return;}if(C.h===3){if(Q.c.every(C=>!C||C.h===3))done(Q);return;}if((Q.bt+=dt)>30){done(Q);return;}}
 Q.leg(C,dt);o.x=C.x;o.y=C.y;o.z=C.z;o.a=C.a;o.m=C.m;o.v=C.v;o.sl=C.pt;o.rol=0;if(C.m&&!C.h&&C.L[0]&&C.L[0].h)o.li=Math.max(o.li||0,.6);};
/* the first house: three solid pieces, so all of it is posture */
ZSH.piece=(g,q,i,dt)=>{if(!ZSH.hk)return false;const Q=of(zRoot(g));if(!Q||!Q.leg)return false;let C=Q.c[i];const o=q.o;if(!C){if(Q.S.done)return false;C=Q.c[i]={x:o.position.x,y:q.y<1e8?q.y:o.position.y,z:o.position.z,a:q.a,m:0,v:0,pt:0,L:[],f:null,li:0,w:0,ph:0,pc:1,H:[.66,.57,.48][i]};}
 if(Q.S.done){if(!C.h){C.h=1;C.L=Q.T.home(i,Q.W);C.f=null;}if(!C.L.length||(Q.bt+=dt/3)>14){C.h=3;q.dx=C.x-q.x;q.dz=C.z-q.z;q.a=C.a;q.to=C.a;q.t=0;q.T=2;q.n='look';q.go=null;if(Q.c.every(C=>!C||C.h===3))done(Q);return false;}}
 Q.leg(C,dt);const T=(C.T=(C.T||0)+dt);C.li+=((C.m?1:0)-C.li)*Math.min(1,dt*9);C.w+=((C.v>.02?1:0)-C.w)*Math.min(1,dt*8);C.ph+=dt*(6+6*C.w);C.pp=(C.pp||0)+(C.pt-(C.pp||0))*Math.min(1,dt*9);let b=0,j=0,s=0;const n=C.n;if(n){n.t+=dt;const k=n.t/n.T;if(k>=1)C.n=null;else if(n.k==='bow'){b=.55*Math.max(0,sin(PI*cl(k*1.6)))-.32*ss(.6,.75,k)*ss(1,.9,k);}else if(n.k==='eat'){b=-.45*ss(0,.2,k)*ss(.7,.5,k)+.10*sin(k*30)*ss(.6,.7,k)*ss(1,.9,k);j=.07*Math.max(0,sin(PI*cl(k*4)));}else if(n.k==='flap'){j=.06*abs(sin(T*9));s=.10*sin(T*18);}}
 const sw=C.m===2;o.position.set(C.x,C.y+.02*C.w*abs(sin(C.ph))+j+(sw?-.015+.012*sin(T*2.2+i):.09*C.li),C.z);o.rotation.set(1.28*C.li+C.pp*(C.li>.3?.8:0)+b,C.a,(.17*C.w*sin(C.ph)+s)*(1-C.li)+(sw?.10*sin(T*5+i):0),'YXZ');o.scale.set(1,1,1);return true;};
const act=(C,n,T)=>{if(!C)return;if(C.pc)C.n={k:n,t:0,T:T||2.4};else if(C.S&&C.o)ZLV.now(C.S,'penguin',n,T);};
/* the head of penguin i, in the world */const pHead=(D,Q,i)=>v=>{const C=Q.c[i];if(!C)return v.copy(D.m.p);return C.o&&bone(C.o.L,'Head',[0,.62,.10],v)||wor(D,[C.x+sin(C.a)*.06,C.y+(C.m?.12:(C.H||.62)*.80),C.z+cos(C.a)*.06],v);};
const penguins=D=>{const Q=stage(D);if(Q.leg)return Q;pg(D,Q);const T=Q.T=WAY[style(D)]||WAY.own;Q.W={F:T.F,wet:(C,n=16,k=1)=>{splash(D,[C.x,T.wt,C.z],n,k);D.say(n>12?'zoSplash':'zoDrip',.75,wor(D,[C.x,T.wt,C.z]));},boat:()=>Q.bt1||[.02,.315,.20]};return Q;};
/* from the bell on: out of the water, up to the rail, they know that pail */
const pWait=D=>{const Q=penguins(D),T=Q.T;let t=0;D.each(dt=>{t+=dt;if(D.S.done||D.S.st==='on')return true;for(let i=0;i<3;i++){const C=Q.c[i];if(!C||C.go)continue;C.go=1;C.f=out(D);const F=T.F[i],l=hyp(F[0]-C.x,F[2]-C.z),wet=C.m===2||C.y<T.wt+.02&&T!==WAY.own&&T!==WAY.ice;
  /* there by the way of the place: over the water in a leap, along the bank on foot */if(T===WAY.port)C.L=C.m===2?[...ring(.18,.10,.80,.80,.17,Math.atan2(C.z-.1,C.x-.18),2.62+(Math.atan2(C.z-.1,C.x-.18)>2.62?TAU:0),1.1),leap([-.78,.36,.46],.40,.55,null,1,C=>Q.W.wet(C,14)),L_(F,.5)]:i===1?[leap([-.72,.36,.14],.34,.6),L_(F,.5)]:[L_(F,.5)];
  else if(T===WAY.glass)C.L=C.m===2?[L_([i===1?-.62:.62,.62,-.02],1.1,2),L_([i===1?-.50:.50,.94,-.02],1.4,2),leap(F,.22,.45,null,1,C=>Q.W.wet(C,14))]:[L_(F,.3)];
  else if(T===WAY.ice)C.L=C.m===2?[L_([F[0]*.8,.12,.74],.8,2),leap(F,.16,.42)]:C.m===1?[leap([.5,.12,.5],.2,.6,C=>Q.W.wet(C)),L_([F[0]*.8,.12,.74],.8,2),leap(F,.16,.42)]:C.y>.2?/* on the steps: up, down the slide */[...T.up(i,Q.W).slice(C.z<-.6?(C.x>-.6?9:7):6),...T.go(i,Q.W)]:[L_([-.72,.13,.28],.5),leap([-.45,.12,.46],.12,.36,C=>Q.W.wet(C,9)),L_([F[0]*.8,.12,.74],.8,2),leap(F,.16,.42)];
  else C.L=l>.9?[leap([.02,.09,.34],.2,.5,C=>Q.W.wet(C)),L_([-.05,.08,.70],.8,2),leap(F,.22,.45)]:[L_(F,.4)];}
  return false;});};
SA.mgzoo=function*(D){const Q=penguins(D),T=Q.T,S=D.S,C=Q.c,all=(t=6)=>D.until(()=>C.length>2&&C.every(c=>!c.L.length),t);yield all(7);if(C.length<3){yield 20;return;}
 D.fin=()=>C.forEach((c,i)=>{c.L=[];c.f=out(D);act(c,'bow',6);});
 /* a fish for each, thrown: it turns it round in its beak and down it goes */const o=[0,1,2].sort((a,b)=>T.F[a][0]-T.F[b][0]);for(const i of o){const c=C[i],h=pHead(D,Q,i);D.eye(h);const q=yield*cast(D,piece(D,.17),h,{T:.72,h:.6,s1:.8,spin:9});yield D.until(()=>q.dn,1.2);act(c,'eat',c.pc?1.6:3.6);D.say('zoGulp',1.2,h(new V3()));D.ev(i===o[1]?'laugh':'aww');yield .95;}
 for(let r=0;r<T.n;r++){/* one behind the other */D.keep(r?'clap':'point','in');D.eye(pHead(D,Q,1));if(r)yield .5;C.forEach((c,i)=>{const L=T.up(i,Q.W);c.f=null;if(L.length){c.L=[{w:.05+i*1.25},...L.slice(0,L.length-i)];}else c.L=[{w:i*.25},L_(T.q[i],.5)];});if(!r){yield 1.2;D.ev('laugh');}yield all(T.up(0,Q.W).length?14:4);
  const f0=T.q===WAY.port.q?PI/2:T.q===WAY.glass.q?0:T.q===WAY.ice.q?PI/2:2.1;for(const c of C)c.f=f0;D.keep('zssig','in');yield r?.35:.7;
  for(let i=0;i<3;i++){D.eye(pHead(D,Q,i));C[i].L=T.go(i,Q.W);/* the next one moves up */for(let j=i+1;j<3;j++)C[j].L=[{w:.12*(j-i)},L_(T.q[j-i-1],.5),{w:.01,f:c=>{c.f=f0;}}];if(!r)D.keep(i===1?'laugh':'point','in');yield r?.62:.85;D.ev(['gasp','wow','laugh'][r?1:i],0,r&&i>0);yield r?.15:.75;}
  D.keep('clap','in');for(const c of C)c.f=out(D);D.eye(pHead(D,Q,2));yield D.until(()=>C.every(c=>!c.L.length),9);D.ev(r?'laugh':'clap');for(const c of C)act(c,'flap',1.6);yield .7;}};
/* ================= llamas ================= */
/* where they can't go: the hay under its roof, the trough, what grows in the corners */
const bad=(R,x,z)=>abs(x)>2.32||abs(z)>2.32||(R.g.userData.at?R.g.userData.at(x,z):x<.25&&z<-.3||x>1.15&&z<-1.1),
 near=(R,p)=>{if(!bad(R,p[0],p[1]))return p;let b=p,bd=1e9;for(let x=-2.2;x<=2.21;x+=.2)for(let z=-2.2;z<=2.21;z+=.2){const d=hyp(x-p[0],z-p[1]);if(d<bd&&!bad(R,x,z)){bd=d;b=[x,z];}}return b;},
 clear=(R,a,b)=>{const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/.2);for(let i=2;i<=n;i++)if(bad(R,mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)))return false;return true;};
/* {p [x,z] or f() where to, a / l which way or at what it looks there, sp, hp, fn(A,dt,C) what it does once it's there} */
const llStep=(Q,A,i,dt,R)=>{const C=Q.c[i];A.go=0;A.t=Math.max(A.t||0,1.2);A.gz=0;A.lk=0;A.v=0;A.S.hold=1;if(A.zl){A.zl.sp=null;A.zl.st=0;}if(!C)return;C.t+=dt;if(ZLV.down(A.S)&&!C.dn){ZLV.stop(A.S);return;}
 if(C.fn&&C.at){C.fn(A,dt,C);return;}const p=typeof C.p==='function'?C.p(A):C.p;if(p){const q=C.via||p,dx=q[0]-A.x,dz=q[1]-A.z,d=hyp(dx,dz);if(C.via===undefined)C.via=clear(R,[A.x,A.z],p)?null:[.75,.45];
  if(C.via&&d<.3){C.via=null;return;}if(d>(C.at?.14:.05)){C.at=0;const e=ang(Math.atan2(dx,dz)-A.a),far=d>.35;/* a last step sideways or back is a step, no turn */if(far)A.a+=cl(e*6,-4.5,4.5)*dt;const sp=(C.sp||1.1)*(far?abs(e)>.9?.25:1:.4),m=Math.min(d,sp*dt);let x=A.x+dx/d*m,z=A.z+dz/d*m;for(let j=0;j<Q.L.length;j++){const B=Q.L[j];if(j===i)continue;const r=.34*(A.sc+B.sc)*.72+.14,ex=x-B.x,ez=z-B.z,l=hyp(ex,ez);if(l<r&&l>.01){x+=ex/l*(r-l)*.5;z+=ez/l*(r-l)*.5;}}A.x=x;A.z=z;A.v=sp;if(far){A.hy*=Math.exp(-dt*4);return;}}}
 C.at=1;const l=typeof C.l==='function'?C.l(A):C.l,a=l?Math.atan2(l[0]-A.x,l[1]-A.z):C.a;if(a!=null){const e=ang(a-A.a);if(!C.st||abs(e)>1.1)A.a+=cl(e*4,-2.6,2.6)*dt;A.hy+=(cl(e,-.9,.9)-A.hy)*Math.min(1,dt*5);}else A.hy*=Math.exp(-dt*4);A.hp+=((C.hp||0)-A.hp)*Math.min(1,dt*4);};
const llamas=D=>{const Q=stage(D);if(!Q.f){Q.f=(L,dt,R)=>L.forEach((A,i)=>llStep(Q,A,i,dt,R));Q.back=()=>false;}return Q;},
 cmd=(Q,i,o)=>Q.c[i]={t:0,at:0,...o},gl=D=>{const p=loc(D,D.S.g.p);return[p.x,p.z];};
/* round the keeper, one before him, one from each side */
const fan=(D,Q,k=0)=>{const g=gl(D),f=out(D),H=[g[0]-sin(f)*.44,g[1]-cos(f)*.44];return i=>A=>{const a=f+[0,.95,-.95][i%3],r=(ZLW.RE.llama.browse*A.sc)*(k||1.35);return near(Q.R,[H[0]-sin(a)*r,H[1]-cos(a)*r]);};};
const lWait=D=>{const Q=llamas(D);D.each(()=>{if(!Q.R)return D.S.done;const f=fan(D,Q),g=gl(D);Q.L.forEach((A,i)=>cmd(Q,i,{p:f(i)(A),l:g,sp:1.0,st:1}));return true;});};
/* mouths up to his hand, all of them */
SA.bgllama=function*(D){const Q=llamas(D),S=D.S;yield D.until(()=>!!Q.R,2);if(!Q.R){yield 20;return;}const n=Q.L.length,A=i=>Q.L[i],hd=i=>v=>bone(A(i),'Head',[0,1.60,.45],v)||v.copy(D.m.p),mouth=i=>bone(A(i),'Head',[0,1.60,.80],new V3())||D.m.p,g=gl(D);
 D.fin=()=>{for(let i=0;i<n;i++){const C=cmd(Q,i,{a:out(D),dn:1}),a=A(i);D.each(dt=>{if(S.done)return true;C.at=1;if((C.w=(C.w||0)+dt)<.15*i+.35)return false;ZLV.now(a.S,'llama','lie',4.6);return true;});}};
 /* a carrot in his hand */const sc=D.N&&D.N.sc||1;D.keep('zofeed','in',{zy:[cl(.86/sc,.66,1)]});const F=fan(D,Q,.98);for(let k=0;k<3;k++){const i=k%n;if(D.N)D.give(ZOX.piece(D.key,.15),{y:.012,sw:0});D.eye(hd(i));
  cmd(Q,i,{p:F(i),l:g,sp:1.1,st:1});yield D.until(()=>Q.c[i].at,2.4);const h=loc(D,D.hand());A(i).S.mh=cl(h.y,.62,1.05)/A(i).sc;ZLV.now(A(i).S,'llama','browse',4.2);yield .75;D.take();D.say('zoMunch',1.3,mouth(i));D.ev(k===1?'laugh':'aww');yield .55;}
 /* he turns to the people, a finger up: behind his back one takes aim */const j=0;for(let k=0;k<n;k++){ZLV.stop(A(k).S);cmd(Q,k,{p:fan(D,Q,k===j?1.12:1.5)(k)(A(k)),l:g,sp:1,st:k===j?0:1});}D.keep('talk','out');D.eye(face(D));yield 1.5;D.eye(hd(j));ZLV.now(A(j).S,'llama','spit',2.4);yield .84;
 {const q=wet(D,0xe4f2ea),m=loc(D,mouth(j)),t=loc(D,face(D)(new V3())),T=.24;for(let k=0;k<26;k++){const e=rnd(0,.10);q.add(m.x,m.y,m.z,(t.x-m.x)/T+rnd(-.35,.35),(t.y-m.y)/T+3.25*T+rnd(-.30,.30),(t.z-m.z)/T+rnd(-.35,.35),rnd(.010,.024),T+.05+e,6.5);}D.say('zoSpray',.7,mouth(j));yield T;for(let k=0;k<16;k++)q.add(t.x,t.y+.06,t.z,rnd(-1,1),rnd(.6,1.9),rnd(-1,1),rnd(.010,.020),.6,6.5);}
 D.keep('duck','out');yield .5;D.keep('zsgasp','out');D.ev('laugh');yield 1.25;/* what, me? */D.keep('hips','in');cmd(Q,j,{a:Math.atan2(g[0]-A(j).x,g[1]-A(j).z)+1.5});ZLV.now(A(j).S,'llama','hum',2.6);yield 1.7;D.ev('laugh');
 /* a round of the meadow, all four feet off the ground at once */const E=[0,1.12,1.34,.80],on=(p,o=0)=>[E[0]+cos(p)*E[2],E[1]+sin(p)*E[3]],P=[];for(let k=0;k<n;k++){P[k]=PI/2-(k+.5)*TAU/n;const p=on(P[k]);cmd(Q,k,{p,a:Math.atan2(sin(P[k])*E[2],-cos(P[k])*E[3]),sp:1.5});}yield D.until(()=>Q.c.every(C=>C.at),4);D.keep('zssig','in');yield .35;
 Q.c.forEach((C,k)=>{C.w=k*.13;C.fn=(A,dt,C)=>{const S=A.S,z=S.zs;if(C.w>0){C.w-=dt;return;}if(!C.go){C.go=1;ZLV.now(S,'llama','pronk',5.4);}if(ZLV.is(S)!=='pronk')return;const c=z.t*2.6%1;if(z.e>.5&&c>.12&&c<.9){const p=P[k];P[k]-=1.75*dt/hyp(E[2]*sin(p),E[3]*cos(p));}const[x,zz]=on(P[k]);A.x+=(x-A.x)*Math.min(1,dt*16);A.z+=(zz-A.z)*Math.min(1,dt*16);const a=Math.atan2(sin(P[k])*E[2],-cos(P[k])*E[3]);A.a+=cl(ang(a-A.a)*9,-6,6)*dt;if(c<C.c0&&k<2)D.say('zoHop',.8,mouth(k));C.c0=c;};});D.eye(hd(0));yield .8;D.ev('wow');D.keep('clap','in');yield 2.4;D.ev('clap');yield 2.2;
 /* to the front, in a row */const f=out(D);for(let k=0;k<n;k++){const u=(k-(n-1)/2)*1.05,q=U(D,u,-.95);cmd(Q,k,{p:near(Q.R,[q[0],q[2]]),a:f,sp:1.4});}yield D.until(()=>Q.c.every(C=>C.at&&C.t>.6),3);};
/* ================= capybaras ================= */
BZH.MK.zsorange=K=>{K.ball(0,0,0,.052,.049,.052,cP(0xff9a1c),{seg:14});K.tube([[0,.046,0],[.004,.058,-.001]],.006,5,cW(0x5a4a20));K.ball(.020,.056,.006,.022,.004,.011,cP(0x5a9a3a),{seg:8});};
const EL=[.5,-.6,1.25,.95],elA=(x,z)=>Math.atan2((z-EL[1])/EL[3],(x-EL[0])/EL[2]);
/* the two in the water come to the crowd's side and stay there, the two on land only look; Q.w[i] = its way round the pond, Q.k how much it is ours */
const capys=D=>{const Q=stage(D);if(Q.f)return Q;Q.w=[];Q.k=0;Q.o=[];Q.nod=[0,0,0,0];const f0=out(D),mid=[PI/2,-PI/2,0,PI][D.c.side];
 Q.f=(L,dt)=>{Q.k=Math.min(1,Q.k+dt);const g=gl(D);/* they swim on the way they always do: whoever comes first takes the farther place */if(Q.far==null){const e=i=>(ang(mid+.42-elA(L[i].x,L[i].z))+TAU)%TAU;Q.far=e(0)<e(1)?0:1;}L.forEach((A,i)=>{A.S.hold=1;Q.nod[i]*=Math.exp(-dt*5);if(i<2){const W=Q.w[i]||(Q.w[i]={p:elA(A.x,A.z),a:A.a,at:0}),t=mid+(i===Q.far?.42:-.42);let e=ang(t-W.p);if(e<-.5)e+=TAU;const v=cl(e*2.2,-.7,.95);W.p+=v*dt;const x=EL[0]+cos(W.p)*EL[2],z=EL[1]+sin(W.p)*EL[3],a=abs(e)>.22?Math.atan2(-sin(W.p)*EL[2]*Math.sign(v),cos(W.p)*EL[3]*Math.sign(v)):f0;W.a+=cl(ang(a-W.a)*4,-2.2,2.2)*dt;W.at=abs(e)<.05&&abs(ang(f0-W.a))<.2?1:0;A.x=x;A.z=z;A.a=W.a;A.hy=W.at?.25*sin(ZLW.at*.5+i):0;A.hp=-.05+Q.nod[i];}
  else{const f=Math.atan2(g[0]-A.x,g[1]-A.z);if(A.v<.05){A.a+=ang(f-A.a)*ss(0,1,Q.k);A.hp=Q.nod[i];A.hy=0;}if(A.zl&&!A.zl.st)A.zl.nx=Math.max(A.zl.nx||0,2);}});};
 Q.back=(L,dt)=>{Q.k=Math.max(0,Q.k-dt*.8);let on=Q.k>0;L.forEach((A,i)=>{if(i<2){const W=Q.w[i];if(!W||W.end)return;let e=ang(elA(A.x,A.z)-W.p);if(e<-.25)e+=TAU;if(abs(e)<.03){W.end=1;return;}on=true;W.p+=cl(e*3,-.5,1.1)*dt;A.x=EL[0]+cos(W.p)*EL[2];A.z=EL[1]+sin(W.p)*EL[3];const a=Math.atan2(-sin(W.p)*EL[2],cos(W.p)*EL[3]);W.a+=cl(ang(a-W.a)*4,-2.6,2.6)*dt;A.a=W.a;}else if(A.v<.05&&!A.W){const g=gl(D),f=Math.atan2(g[0]-A.x,g[1]-A.z);A.a+=ang(f-A.a)*ss(0,1,Q.k);}});return on;};
 /* what lies on a head when it's over rolls off it */D.S.off.push(()=>{Q.L.forEach((A,i)=>{if(i===2||!A.S.fr)return;A.S.fr=0;const a=top(A)(new V3()),m=BZH.mesh('zsorange');BZH.fly(m,a,wor(D,[A.x+sin(A.a+.8)*.6,i<2?.10:.16,A.z+cos(A.a+.8)*.6]),{T:.5,h:.18,spin:5,s0:A.sc,s1:A.sc});});for(const q of Q.o)BZH.away(q.m);Q.o=[];});return Q;};
/* the top of its head, where an orange lies */const top=(A,h=0)=>v=>{const b=bone(A,'Fruit',[0,.700,.425],v);if(!b)return v;return v.addScaledVector(_c.copy(v).normalize(),(.044+h)*A.sc);};
const cWait=D=>{capys(D);};
SA.bgcapy=function*(D){const Q=capys(D),S=D.S;yield D.until(()=>Q.L.length>3,2);if(Q.L.length<4){yield 20;return;}const A=i=>Q.L[i],hd=i=>top(A(i)),W=n=>(ZLV.is(A(n).S)||'');
 D.fin=()=>{for(const i of[2,3])ZLV.now(A(i).S,'capybara','greet',3);};
 /* a leaf for the two on land */for(const i of[3,2]){const a=A(i),r=.62*a.sc,p=()=>wor(D,[a.x+sin(a.a)*r,.17,a.z+cos(a.a)*r]);D.eye(hd(i));const q=yield*cast(D,piece(D,.17),p(),{T:.8,h:.6,keep:1});yield D.until(()=>q.dn,1.2);a.S.mh=.15/a.sc;ZLV.now(a.S,'capybara','eat',3.4);D.each(()=>{if(S.done||ZLV.is(a.S)!=='eat'||a.S.zs.t>.9){BZH.away(q.m);return true;}return false;});D.say('zoMunch',1.2,p());D.ev('aww',0,i===2);yield .75;}
 D.keep('talk','out');yield D.until(()=>Q.w.every(w=>w.at)&&![2,3].some(i=>W(i)==='eat'),3.4);for(const i of[2,3])ZLV.now(A(i).S,'capybara','sit',40);
 /* one orange a head: nobody moves */let c=0;for(const i of[3,0,1]){const a=A(i);if(a.S.fr)continue;D.keep('zssig','in');D.eye(hd(i));yield .30;const q=yield*cast(D,()=>BZH.mesh('zsorange'),hd(i),{T:.86,h:.75,spin:8,s1:a.sc});yield D.until(()=>q.dn,1.3);a.S.fr=1;Q.nod[i]=.30;D.say('zoHand',.9,hd(i)(new V3()));D.ev(['wow','laugh','clap'][c++]);yield .75;}
 /* and two more on the first */const a=A(2),up=m=>{const q={m,k:Q.o.length+1,t:0,x:rnd(-1,1)};Q.o.push(q);D.each(dt=>{if(q.off)return true;q.t+=dt;top(a,.094*q.k)(_a);const w=.010*q.k*sin(q.t*3.1+q.x),b=_b.copy(_a).normalize();_c.set(b.z,0,-b.x).normalize();m.position.copy(_a).addScaledVector(_c,w*a.sc);BZH.upright(m,m.position,_c.cross(b),q.x);m.scale.setScalar(a.sc);m.visible=true;return false;});};
 for(let k=0;k<2;k++){D.keep('zssig','in');D.eye(top(a,.10+.1*k));yield .25;const q=yield*cast(D,()=>BZH.mesh('zsorange'),top(a,.094*(k+1)),{T:.90,h:.85,spin:8,s1:a.sc,keep:1});yield D.until(()=>q.dn,1.3);BZH.away(q.m);const m=BZH.mesh('zsorange');scene.add(m);up(m);Q.nod[2]=.22;D.say('zoHand',.9);D.ev(k?'wow':'gasp');yield k?1.3:.7;}
 /* it has held out for as long as it could */D.keep('point','in');ZLV.now(a.S,'capybara','yawn',2.8);yield .95;D.ev('gasp');const f=a.a;Q.o.splice(0).reverse().forEach((q,k)=>{q.off=1;const s=k?1:-1,p=wor(D,[a.x+sin(f+s*.5)*.72,.17,a.z+cos(f+s*.5)*.72]),e=wor(D,[a.x+sin(f+s*.32)*(.70+.2*k),.17,a.z+cos(f+s*.32)*(.70+.2*k)]),m0=q.m.position.clone();D.fly(q.m,m0,p,{T:.46,h:.10,spin:7,s0:a.sc,s1:a.sc,keep:1,at:.10*k,end:m=>{D.say('zoHand',.8,p);if(!S.done)D.fly(q.m,p,e,{T:.34,h:.10,spin:-6,s0:a.sc,s1:a.sc,keep:1});}});});yield .8;D.ev('laugh');yield .9;
 a.S.mh=.16/a.sc;ZLV.now(a.S,'capybara','eat',3.2);D.say('zoMunch',1.3);D.keep('laugh','in');yield .8;D.ev('clap');yield 1.1;};
/* ================= parrots ================= */
/* their perches, as in 13n8 and 13zx-farm3: [angle, height, how far out] */const PQ=[[.2,1.32,.78],[2.3,1.62,.66],[4.2,1.92,.60],[.35,1.22,.42]],perch=k=>{const[a,y,l]=PQ[k]||PQ[0];return[cos(a)*l,y,sin(a)*l];};
/* C = {P points still to be made into a curve, to f(v) the end if it moves (world), sp, hold f(v) where it sits then, face, f when it's down} */
const pFly=(D,Q,A,i,dt)=>{const C=Q.c[i];if(!C)return;A.t=Math.max(A.t||0,3);
 if(!C.cu){stop(A.S);C.cu=new THREE.CatmullRomCurve3([[A.x,A.y,A.z],...C.P].map(p=>new V3(p[0],p[1],p[2])),false,'centripetal');C.T=C.cu.getLength()/(C.sp||3.9)+.30;C.t=0;C.e=C.cu.points[C.cu.points.length-1].clone();D.say('zoWings',.8,wor(D,[A.x,A.y,A.z]));}
 if(!C.dn){C.t+=dt;const u=cl(C.t/C.T),k=cl(u<.12?u*u/.24:u>.84?1-(1-u)*(1-u)/.32*.9238:.06+(u-.12)*(.9261-.06)/.72);C.cu.getPointAt(k,_a);if(C.to){loc(D,C.to(_b),_b).sub(C.e);_a.addScaledVector(_b,ss(.5,1,k));}const dx=_a.x-A.x,dz=_a.z-A.z;if(hyp(dx,dz)>.004)A.a+=cl(ang(Math.atan2(dx,dz)-A.a)*10,-9,9)*dt;A.x=_a.x;A.y=_a.y;A.z=_a.z;A.w=1.2;A.hp=0;A.hy=0;A.k=u>.93?1:.5;if(u>=1){C.dn=1;A.k=1;if(C.home){const p=perch(A.at||0);A.x=p[0];A.y=p[1];A.z=p[2];Q.c[i]=null;}C.f&&C.f();}return;}
 /* it sits somewhere that isn't a perch */A.k=1;A.w=0;A.hp=0;if(C.hold){loc(D,C.hold(_b),_a);A.x=_a.x;A.y=_a.y;A.z=_a.z;}if(C.face!=null)A.a+=cl(ang(C.face-A.a)*7,-6,6)*dt;};
const birds=D=>{const Q=stage(D);if(Q.f)return Q;Q.cage=style(D)==='cage';
 Q.fly=(i,P,o={})=>{const A=Q.L[i];if(!A)return null;/* out of the cage and in again by the front, which is open */const io=Q.cage&&A.at!=null&&hyp(A.x,A.z)<.84?[[0,1.28,.62],[0,1.34,1.15]]:hyp(A.x,A.z)<.84?[[A.x*1.75,A.y+.10,A.z*1.75]]:[];return Q.c[i]={P:[...io,...P],...o};};
 Q.home=i=>{const A=Q.L[i];if(!A)return;const p=perch(A.at||0);Q.c[i]={P:[...(Q.cage?[[0,1.34,1.15],[0,1.28,.62]]:[[p[0]*1.75,p[1]+.16,p[2]*1.75]]),p],home:1,sp:3.4};if(hyp(A.x,A.z)<.84){Q.c[i]=null;A.k=1;}};
 Q.f=(L,dt)=>L.forEach((A,i)=>{A.S.hold=1;if(Q.c[i])pFly(D,Q,A,i,dt);else{A.t=Math.max(A.t||0,3);const g=gl(D),e=ang(Math.atan2(g[0]-A.x,g[1]-A.z)-A.a);A.hy=cl(e,-1,1)*.9;}});
 Q.back=(L,dt)=>{let on=false;L.forEach((A,i)=>{const C=Q.c[i];if(!C)return;if(!C.home)Q.home(i);if(Q.c[i]){pFly(D,Q,A,i,dt);on=on||!!Q.c[i];}});return on;};return Q;};
/* over their heads: s 1 or -1 which way round */const over=(D,s=1,r=1,y=0)=>[[-1.0,.35,2.05],[-1.65,1.05,2.40],[-1.25,1.95,2.55],[0,2.35,2.55],[1.25,1.95,2.50],[1.65,1.05,2.35]].map(([u,v,h])=>U(D,u*s*r,v*r,h+y));
const bWait=D=>{const Q=birds(D);let t=1;D.each(dt=>{if(D.S.done||D.S.st==='on')return true;if((t-=dt)<0&&Q.L.length){t=rnd(1.5,3);const A=Q.L[Math.random()*Q.L.length|0];if(A.S&&!ZLV.is(A.S))ZLV.now(A.S,A.S.q||'parrot','bob',2.6);}return false;});};
SA.bgbirds=function*(D){const Q=birds(D),S=D.S;yield D.until(()=>Q.L.length>0,2);const n=Q.L.length;if(!n){yield 20;return;}const A=i=>Q.L[i%n],at=i=>v=>{const a=A(i);return wor(D,[a.x,a.y+.18,a.z],v);},f=out(D),kd=i=>A(i).S.q||'parrot';
 D.fin=()=>{for(let i=0;i<n;i++)ZLV.now(A(i).S,kd(i),i%2?'screech':'bob',3.2);};
 /* the back of his hand; without a keeper: the head of somebody in front */const arm=v=>{if(D.N){D.hand(v);return v.addScaledVector(_c.copy(v).normalize(),.035);}const N=D.front(-1,1);return N?tip(N)(v):v.copy(S.g.p);},tip=N=>v=>v.copy(N.p).addScaledVector(_c.copy(N.p).normalize(),1.34*(N.sc||1)),
  land=i=>D.until(()=>!Q.c[i]||Q.c[i].dn,6),sit=k=>{if(D.N)D.N.zl=k;};S.off.push(()=>{if(S.giver)S.giver.zl=0;});
 /* one round, onto his arm */D.keep('zssig','in');yield .55;D.keep('zsperch','out');yield .4;D.eye(at(0));Q.fly(0,[...over(D,-1),U(D,-.95,.80,1.60),U(D,-.42,.55,1.0)],{to:arm,hold:arm,face:f});yield .9;D.ev('gasp');yield land(0);sit(1);D.ev('wow');yield .35;ZLV.now(A(0).S,kd(0),'eat',2.6);D.say('zoMunch',.9,S.g.p);yield 1.2;D.ev('aww');yield 1.1;ZLV.stop(A(0).S);sit(0);Q.home(0);yield .35;
 /* the next one makes a mistake */const N=D.front(n>1?.9:-.9,1);if(N&&n>1){const one=S.one={N,p:'point'},p=loc(D,N.p);D.eye(at(1));Q.fly(1,[...over(D,1),[p.x*1.12,2.0,p.z*1.12]],{to:tip(N),hold:tip(N),face:f});yield land(1);one.p='zsgasp';D.say('zoHand',.8,N.p);yield .30;D.ev('gasp');ZLV.now(A(1).S,kd(1),'bob',2.4);yield 1.05;D.ev('laugh');D.keep('laugh','out');yield 1.0;one.p='laugh';
  D.keep('zsperch','out');Q.fly(1,[U(D,.2,.9,1.75)],{to:arm,hold:arm,face:f,sp:2.8});yield land(1);sit(1);BZH.bub(N,'heart',1.6);ZLV.now(A(1).S,kd(1),'eat',2.2);D.ev('clap');yield 1.5;S.one=null;ZLV.stop(A(1).S);sit(0);Q.home(1);yield .4;}
 /* a nut in the air, the third one snaps it */if(n>2){D.eye(at(2));D.keep('stand','out');const P=over(D,1,.95),M=wor(D,P[3]);Q.fly(2,[...P,U(D,.9,.35,2.0),...(Q.cage?[[0,1.34,1.15],[0,1.28,.62]]:[]),perch(A(2).at||0)],{home:1,sp:3.7});yield .30;const q=yield*cast(D,piece(D,.12),v=>v.copy(M),{way:'out',T:.80,h:.35,s1:.9});
  yield D.until(()=>{const a=A(2),d=hyp(a.x-P[3][0],a.z-P[3][2]);/* they meet: whoever is early waits for the other */return q.dn||d<.25;},1.6);BZH.away(q.m);D.say('zoTear',1.2,M);D.ev('wow');{const w=wet(D,0xc98a4a),p=P[3];for(let k=0;k<9;k++)w.add(p[0],p[1],p[2],rnd(-.6,.6),rnd(-.2,.8),rnd(-.6,.6),rnd(.006,.014),.8,6.5);}yield land(2);ZLV.now(A(2).S,kd(2),'eat',3);}
 /* all of them */D.keep('zssig','in');yield D.until(()=>Q.c.every(c=>!c),2);for(let i=0;i<n;i++)ZLV.stop(A(i).S);yield .35;for(let i=0;i<n;i++){Q.fly(i,[...over(D,1,1,.12*i),...over(D,1,.92,-.08+.12*i).slice(0),...(Q.cage?[[0,1.34,1.15],[0,1.28,.62]]:[U(D,.9,.35,2.1)]),perch(A(i).at||0)],{home:1,sp:4.6});D.eye(at(i));yield .33;if(!i)D.ev('wow');}D.keep('clap','out');yield 1.7;D.ev('clap');yield D.until(()=>Q.c.every(c=>!c),5);yield .2;};
/* ================= from the bell on ================= */
const WT={mgzoo:pWait,bgllama:lWait,bgcapy:cWait,bgbirds:bWait};
{const w0=ZSH.wait;ZSH.wait=D=>{if(w0)w0(D);const f=WT[D.m.kind];if(f&&D.m.o)try{f(D);}catch(e){console.error('zoo show',e);}};}
}
