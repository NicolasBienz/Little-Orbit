/* ---------- what each of the new enclosures does in the feeding show ---------- (13zx-biz-zoo-7acts; the show itself: 13zx-biz-zoo-6show; the old enclosures: 13zx-biz-zoo-7old)
   ZSH.A[enclosure] = function*(D): D = the show's helper (Dir in 6show); it yields seconds or D.until(f, T at most). About 25 seconds; the greeting, the bow and the meal are 6show's. D.fin() is called at the bow: what they all do then.
   First they eat out of the keeper's hand (`hands`: Z.vg is the giver as for a visitor who feeds them, 4use), then their number, then what their kind is known for (`own` = Pen.play), aimed at the front row.
   An animal is told what to do by A.fc = C (`tell`): {p [x,z] where to, a which way it looks there or l [x,z] what at, sp how fast, hp its head down, dn 1 it lies, fn(A,dt,C) moves it itself once it is there}. It stands above the moods and the daily round, below a meal, the night and an act; when the show is over it's gone (S.off).
   P(D,u,v) = a place in the pen's own space: u metres along the fence on the side of the crowd, v out from its line (inside: v < 0). The moves made for it (tall, bow, catch, wave, gulp, over) are at the end of 13zx-biz-zoo-3moves.
     elephants  up on their hind legs, trunks high; a shower for the front row        giraffes   one bows over the fence to the smallest and licks its head; necks crossed
     lions      leap for the meat, one after the other; the roar                       sea lions  snap fish at the wall, catch one in the middle of a leap, clap on the deck, the ball
     red pandas all upright, arms high, swaying (the crowd with them); two box        capuchins  on the fence for bananas, catch them on their perches, ape the crowd
     flamingos  march in a block, dance                                                petting    the goats leap over the sheep
     farm animals behind his own fences: they come to the bell, eat what is thrown to each of them, hop and call
   Owner without a keeper (D.me): the same, the food flies out of his own hand. */
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},ang=a=>Math.atan2(sin(a),cos(a)),SA=ZSH.A,W=ZOX.w,_a=new V3(),_b=new V3();
const P=(D,u,v)=>{const e=W.line(D.Z)+v,s=D.c.side;return s===0?[u,e]:s===1?[-u,-e]:s===2?[e,-u]:[-e,u];},out=D=>[0,PI,PI/2,-PI/2][D.c.side],nor=D=>[[0,1],[0,-1],[1,0],[-1,0]][D.c.side],adults=Z=>Z.A.filter(A=>!A.bb),
 /* its head, for the eyes of the crowd */head=(D,A)=>v=>{const Z=D.Z;if(!A.B||!A.B.M)return v.copy(D.m.p);return Z.g.localToWorld(Z.spot(A,'Head',ZOX.K[A.k].hd,v));},
 /* how far along the fence a place [x,z] of the pen is */lat=(D,x,z)=>[x,-x,-z,z][D.c.side],along=(D,p)=>{const q=D.Z.g.worldToLocal(_a.copy(p));return lat(D,q.x,q.z);},
 /* the place in front of the crowd an act is aimed at */front=(D,u=0)=>{const N=D.front(u),p=N?D.Z.g.worldToLocal(N.p.clone()):null;if(p){p.y+=.8;return p;}const[x,z]=P(D,u,.85);return new V3(x,.9,z);};
/* ================= told what to do ================= */
const tell=(D,A,o)=>{const S=D.S,Z=D.Z;Z.fs=S;if(A.fcS!==S){A.fcS=S;S.off.push(()=>{A.fc=null;A.fcS=null;A.go=null;A.t=rnd(.5,2.5);if(!(A.md&&A.md.k==='meat'))ZOX.mvEnd(A,null);if(Z.fs===S)Z.fs=null;});}return A.fc={t:0,at:0,w:0,...o};},
 free=L=>{for(const A of L){A.fc=null;A.go=null;}},there=(L,T=4)=>({f:()=>L.every(C=>C.at),T}),
 /* the last centimetres, for two who touch: [[A, [x,z]], ...] */close=(L,T=1.5)=>({f:dt=>{let e=0;for(const[X,p]of L){const x=p[0]-X.x,z=p[1]-X.z,d=hyp(x,z),k=Math.min(d,dt*.5);if(d>.01){X.x+=x/d*k;X.z+=z/d*k;X.tv=.2;}e=Math.max(e,d);}return e<.03;},T});
const obey=(Z,A,C,dt)=>{if(Z.dark||Z.m){A.fc=null;return false;}if(Z.show&&(Z.show.A===A||Z.D.act&&Z.D.act.all))return false;if(A.md)W.drop(Z,A);
 if(A.up&&Z.climb(A,dt,true)){Z.settle(A,dt,0,0,0);return true;}
 A.sip=0;A.eat=0;A.gz=0;A.down=C.dn&&C.at?1:0;A.tv=0;A.stay=0;A.do=null;C.t+=dt;if(C.fn&&C.at){C.fn(A,dt,C);return true;}
 const to=()=>C.l?Math.atan2(C.l[0]-A.x,C.l[1]-A.z):C.a;
 if(!C.at){if(C.p&&!C.wy){C.wy=1;const p=A.map.f(C.p[0],C.p[1])?C.p:A.map.near(C.p[0],C.p[1]);A.go=null;if(hyp(p[0]-A.x,p[1]-A.z)>.15&&!Z.go(A,p[0],p[1]))A.go=[p];}
  if(A.go&&A.go.length)W.runs(Z,A,dt,C.sp||1.7);else{W.rest(A,dt);const a=to();C.w+=dt;if(a==null||Z.turn(A,a,dt,1.7)||C.w>2.4){C.at=1;C.t=0;ZOX.mvEnd(A,'gallop');}}}
 else{W.rest(A,dt);const a=to();if(a!=null)Z.turn(A,a,dt,.8);}
 Z.settle(A,dt,C.hp||0,C.hy||0,1);return true;};
{const l0=ZOX.Pen.prototype.land;ZOX.Pen.prototype.land=function(A,dt){if(A.fc&&this.fs&&obey(this,A,A.fc,dt))return;l0.call(this,A,dt);};}
/* nobody of them is in the middle of something for somebody else */const calm=D=>{const Z=D.Z;Z.pt=70;return D.until(()=>!Z.show&&!Z.m,6);};
/* ================= food ================= */
/* what flies, how big */const SZ={bzele:.26,bzgir:.24,bzlio:.38,bzsea:.30,bzpan:.18,bzmon:.20,bzfla:.13,bzpet:.17},PEL={bzfla:1};
const piece=(D,s)=>PEL[D.m.kind]?BZH.mesh('pellets'):ZOX.piece(D.key,s||SZ[D.m.kind]||.2);
/* the giver at the fence as they see him (Z.vg, as for a visitor who feeds them; y how much higher he holds it): from the bell on, so that they are there when it begins; quit: they have seen enough of him */
const giver=(D,y=0)=>{const{Z,S}=D;if(S.vg){S.vg.up_=y;return S.vg;}const F=S.food||(S.me?BZV.zooBag(D.m.E):(w=>w&&w[0].s[w[1]].k)(BZV.zooLot(D.V,D.m.E)));if(!F||!S.g)return null;const h=W.line(Z),G=Z.g,[nx,nz]=nor(D),q=G.worldToLocal(S.g.p.clone()),l0=nx?q.z:q.x,g=S.vg={on:1,H:new V3(),x:nx?nx*(h+.3):q.x,y:q.y,z:nz?nz*(h+.3):q.z,nx,nz,d:.3,hand:F,loud:0,still:9,cr:0,v:0,N:D.N||BZV.ME,up_:y};
 const hold=()=>{if(D.N){BZV.mine(()=>pplHand(D.N,'r',_a));G.worldToLocal(_a);}else _a.set(nx?nx*(h+.2):l0,W.top(Z)+.1,nz?nz*(h+.2):l0);const u=Math.max(_a.x*nx+_a.z*nz,h+.12),l=cl(nx?_a.z:_a.x,-(h-.32),h-.32);g.H.set(nx?nx*u:l,Math.max(_a.y,W.top(Z)+.08+g.up_),nz?nz*u:l);};
 hold();Z.vg=g;S.off.push(()=>quit(D));for(const A of Z.A){A.full=0;A.f0=0;A.shy=0;}D.each(()=>{if(!g.on||S.done)return true;if(S.food)g.hand=S.food;hold();return false;});return g;},
 quit=D=>{const g=D.S.vg;if(g){g.on=0;if(D.Z.vg===g)D.Z.vg=null;D.S.vg=null;}};
ZSH.wait=D=>{if(D.Z&&D.Z.made&&ZSH.A[D.m.kind])giver(D,D.Z.q.tank?.27:0);};
/* out of his hand over the fence, up to n pieces in T seconds; each(k, A) at every one of them */
function*hands(D,n,T,each){const{Z,S}=D,h=W.line(Z),key=D.key,N=D.N,G=Z.g,[nx,nz]=nor(D),q=G.worldToLocal(S.g.p.clone()),sc=N&&N.sc||1,zy=cl((W.top(Z)+.07)/sc,.66,1),o=h+Math.max(.27,(.42-.09*pS(.75,1,zy))*sc-.10),g=giver(D);if(!g)return 0;if(nx)q.x=nx*o;else q.z=nz*o;D.keep('zofeed','in',{to:G.localToWorld(q.clone()),zy:[zy]});
 const bit=()=>{if(N)D.give(piece(D,.14),{y:.012,sw:0});};bit();let k=0,t=0,nt=.9,full=0,w=0;const had=new Map();
 yield D.until(dt=>{t+=dt;if(k>=n)return t>w;const A=Z.A.filter(A=>A.md&&A.md.k==='beg'&&A.md.at&&!A.md.eat&&A.md.g===g).sort((a,b)=>(had.get(a)||0)-(had.get(b)||0))[0];
  if(A&&t>nt){W.eat(Z,A,key,G.worldToLocal(D.hand(new V3())));had.set(A,k+1);if(PEL[D.m.kind]&&A.pcs){const c=A.pcs.g;while(c.children.length)c.remove(c.children[0]);c.add(BZH.mesh('pellets'));}if(N)D.take();D.say('zoHand',.8,S.g.p);k++;nt=t+1.3;full=k<n?t+.8:0;w=t+2.0;each&&each(k,A);}
  if(full&&t>full){full=0;bit();}return false;},T);
 quit(D);D.take();if(N&&!S.done)D.keep('stand','in',{to:S.g.p.clone()});return k;}
/* he throws one: it leaves his hand at .42 s; b = where to (the pen's own space, may still move); → the flight {g, t, T, dn} */
function*cast(D,A,b,o={}){const Z=D.Z;D.keep('zsup',o.way||'in');D.give(piece(D),{y:.01,sw:0});yield D.N?.42:.05;D.take();return W.toss(Z,A,D.key,b,{from:Z.g.worldToLocal(D.hand(new V3())),...o});}
/* ================= what their kind is known for, towards the front row ================= at = [[second of the act, f], ...] */
function*own(D,p,at=[],who){const Z=D.Z,s=Z.play(p);if(!s)return 0;/* a sea lion that is up already (who sits on the drum first), a monkey that isn't eating; where all do it, each where it stands */if(who)s.A=who;else if(Z.D.act.all)s.A.go=[];else if(Z.q.tank&&s.A.w){const B=adults(Z).filter(A=>A.w&&A.w.m==='deck').sort((a,b)=>a.w.s-b.w.s)[0];if(B)s.A=B;}
 D.eye(head(D,s.A));if(s.A.w&&Z.q.tank)D.each(dt=>{if(s.on||s.end||D.S.done)return true;if(s.A.w.m==='deck'&&s.A.w.s===-2)Z.turn(s.A,Math.atan2(s.p.x-s.A.x,s.p.z-s.A.z),dt,1.8);return false;});
 /* the others stand by and look at the people */if(!Z.D.act.all&&!s.A.w){const u=lat(D,p.x,p.z);let k=0;for(const A of adults(Z))if(A!==s.A&&!(A.md&&A.md.k==='meat')){const q=lat(D,A.x,A.z),w=Z.D.S*.30;tell(D,A,{p:P(D,cl(q>u?u+w*(1+k*.5):u-w*(1+k*.5),1-W.line(Z),W.line(Z)-1),-Z.D.S*.30),a:out(D),sp:1.6});k++;}}
 /* 9 seconds at most until it begins */let i=0,t=0;yield D.until(dt=>{t+=s.on?0:dt;while(i<at.length&&s.on&&s.t>=at[i][0])at[i++][1](s);return!!s.end||Z.show!==s||t>9;},22);if(!s.on&&Z.show===s){s.end=1;Z.show=null;}return 1;}
const bows=(D,L,n='bow')=>{D.fin=()=>{L.forEach((A,i)=>{if(A.md&&A.md.k==='meat')return;ZOX.mvEnd(A,null);const f=out(D);if(abs(ang(A.a-f))>.12)tell(D,A,{a:f});ZOX.mv(A,n,{new:1,d:i%2?1:-1});});};};
/* ================= elephants ================= */
/* its front feet come down: a thud and dust */
const thud=(D,A,m)=>{if(!m)return;const Z=D.Z;D.each(()=>{if(!m.thud)return!!m.off;D.say('zoLand',1.6);const Q=Z.drops(0xd8c090),x=A.x+sin(A.a)*.62*A.sc,z=A.z+cos(A.a)*.62*A.sc;for(let i=0;i<34;i++){const a=rnd(0,TAU),s=rnd(.5,1.5);Q.add(x+cos(a)*.3,A.y+.04,z+sin(a)*.3,cos(a)*s,rnd(.4,1.4),sin(a)*s,rnd(.02,.055),rnd(.5,1),4);}return true;});};
SA.bzele=function*(D){const Z=D.Z,L=adults(Z);yield calm(D);bows(D,L);
 D.eye(head(D,L[0]));yield*hands(D,2,9,(k,A)=>{D.eye(head(D,A));D.ev(k>1?'laugh':'aww');});
 /* back a little, a finger in the air, up */const C=L.map((A,i)=>tell(D,A,{p:P(D,(i-(L.length-1)/2)*2.9,-2.45),a:out(D),sp:1.7}));yield there(C,3.2);D.keep('zssig','in');yield .55;
 for(const A of L){D.eye(head(D,A));thud(D,A,ZOX.mv(A,'tall',{new:1}));D.ev('gasp',0,A!==L[0]);yield .35;D.say('zoTrump',A===L[0]?1:.8);yield .45;}
 yield .7;D.ev('wow');yield 2.3;D.keep('clap','in');yield .7;free(L);
 /* and now the front row */D.keep('stand','out');const p=front(D),u=lat(D,p.x,p.z);yield*own(D,p,[[1.55,()=>{D.ev('duck',u);D.eye(Z.g.localToWorld(p.clone()));}],[3.6,()=>D.ev('laugh')]]);};
/* ================= giraffes ================= */
SA.bzgir=function*(D){const Z=D.Z,L=adults(Z),Q=ZOX.K.giraffe;yield calm(D);bows(D,L);
 D.eye(head(D,L[0]));yield*hands(D,2,9.5,(k,A)=>{D.eye(head(D,A));D.ev(k>1?'clap':'aww');});
 /* down over the fence to the smallest of the front row, who may come up to it */const N=D.front(0,1);if(N){const h=W.line(Z),u=cl(along(D,N.p),1-h,h-1),up=(u,v)=>{const[x,z]=P(D,u,v);return Z.g.localToWorld(new V3(x,0,z));},one=D.S.one={N,p:'look',to:up(u,.36)},q=L.slice().sort((a,b)=>abs(lat(D,a.x,a.z)-u)-abs(lat(D,b.x,b.z)-u)),A=q[0],B=q[1];D.keep('stand','out');
  const c=tell(D,A,{p:P(D,u,-Q.fz*.88*A.sc),a:out(D),sp:1.9});if(B)tell(D,B,{p:P(D,u>0?u-2.1:u+2.1,-2.0),a:out(D),sp:1.8});D.eye(head(D,A));yield there([c],4);yield D.until(()=>one.at,2);
  const[nx,nz]=nor(D),H=()=>{Z.g.worldToLocal(_a.copy(N.p).addScaledVector(_b.copy(N.p).normalize(),1.24*(N.sc||1)));_a.x+=nx*.18;_a.z+=nz*.18;_a.y=Math.max(_a.y,W.top(Z)-.34);return _a;},m=ZOX.mv(A,'sniff',{new:1,H:H().clone()});let e=0;
  yield D.until(()=>{m.H.lerp(H(),.1);if(!e&&m.t>1.9){e=1;one.p='zsgasp';D.ev('gasp');}if(e===1&&m.t>4.3){e=2;one.p='laugh';D.ev('laugh');BZH.bub(N,'heart',1.8);D.say('zoSniff',1.4);}return m.t>6.6;},7.5);D.S.one=null;D.ev('aww');}
 /* necks crossed */if(L.length>1){const[B,A]=L.slice(0,2).sort((a,b)=>lat(D,a.x,a.z)-lat(D,b.x,b.z)),w=.585*(A.sc+B.sc)/2,a=P(D,w,-2.3),b=P(D,-w,-2.3);yield there([tell(D,A,{p:a,a:out(D),sp:1.7}),tell(D,B,{p:b,a:out(D),sp:1.7})],4);yield close([[A,a],[B,b]]);
  ZOX.mv(A,'lay',{new:1,d:-1,a:0,q:B,T:7});ZOX.mv(B,'lay',{new:1,d:1,a:1,q:A,T:7});D.eye(head(D,B));yield 1.3;D.ev('aww');yield 2.4;D.ev('clap');yield 1.8;}};
/* ================= lions ================= */
SA.bzlio=function*(D){const Z=D.Z,S=D.S,L=adults(Z),n=L.length,g=Z.g.worldToLocal(S.g.p.clone());yield calm(D);bows(D,L);quit(D);
 /* they have smelt it: to the front, eyes on his hand */const C=L.map((A,i)=>tell(D,A,{p:P(D,(i-(n-1)/2)*2.0,-(i%2?2.9:2.05)),l:[g.x,g.z],sp:2.2}));D.keep('zssig','out');D.give(piece(D),{y:-.02,sw:.4});D.eye(v=>D.hand(v));yield .9;D.ev('gasp');yield there(C,3.2);D.keep('zssig','in');
 for(const A of L)ZOX.mv(A,'beg');D.say('zoGrowl');yield 1.1;D.take();
 const Q=L.slice().sort((a,b)=>hyp(a.x-g.x,a.z-g.z)-hyp(b.x-g.x,b.z-g.z));
 for(const A of Q){const f=Math.atan2(g.x-A.x,g.z-A.z),b=new V3(A.x+sin(f)*.30*A.sc,(Z.D.y||.125)+1.78*A.sc,A.z+cos(f)*.30*A.sc);D.eye(head(D,A));const T=1.12,F=yield*cast(D,A,b,{T,h:.75,f:{held:1}});leap(D,A,F);yield T+.05;D.ev('wow');D.say('zoTear');yield 1.35;}
 /* and the roar */yield*own(D,front(D),[[.9,()=>D.ev('gasp')],[4.2,()=>D.ev('clap')]]);};
/* the leap for what comes flying (F), then it lies down with it and eats (the mood 'meat') */
const leap=(D,A,F)=>{const Z=D.Z,C=A.fc,G=F.g,y0=A.y,a0=A.a,T0=F.T-.80;let m=null;if(!C)return;ZOX.mvEnd(A,null);C.at=1;D.S.off.push(()=>{if(!(A.md&&A.md.g===G))G.removeFromParent();});
 C.fn=(A,dt)=>{A.v=0;if(!m){if(F.t<T0){Z.settle(A,dt,0,0,1);return;}m=ZOX.mv(A,'catch',{new:1});C.x0=[A.x,A.z];}const u=m.t,c=cl((u-.40)/.80),k=ss(.38,1.15,u)*.42*A.sc,x=C.x0[0]+sin(a0)*k,z=C.x0[1]+cos(a0)*k;A.y=y0+4*.30*c*(1-c);A.a=a0;if(A.map.f(x,z)){A.x=x;A.z=z;}
  /* right into its mouth, and it keeps it there */if(A.B&&A.B.M){Z.spot(A,'Jaw',[0,.79,.80],_a);if(F.t<F.T)F.b.lerp(_a,ss(.5,.95,F.t/F.T)*.5);else{G.position.copy(_a);G.rotation.set(.3,A.a+PI/2,0);/* lets it fall before its paws */const r=(A.o.mouth||.74)*A.sc,q=cl((u-1.40)/.34);if(q>0)G.position.lerp(_b.set(A.x+sin(A.a)*r,(Z.D.y||.125)+.07,A.z+cos(A.a)*r),q*q);}}
  if(u>=1.75){/* laid down before its paws */const r=(A.o.mouth||.74)*A.sc,p=[A.x+sin(A.a)*r,A.z+cos(A.a)*r];A.y=y0;A.fc=null;W.set(Z,A,'meat',{st:3,sn:1,p:F,g:G,b:p,T:rnd(11,14),off:(Z,A,M)=>{if(M.g)M.g.removeFromParent();}});G.position.set(p[0],(Z.D.y||.125)+.07,p[1]);return;}
  Z.settle(A,dt,0,0,0);};};
/* ================= sea lions ================= */
/* told what to do in the water: swims to p, looks a */
const pool=(Z,A,C,dt)=>{const t=Z.q.tank,I=A.S.in,w=A.w;if(Z.dark||Z.m){A.fc=null;return false;}if(w.m==='arc'||w.m==='leap')return false;if(w.m==='deck'){w.t=-1;A.md=null;return false;}
 C.t+=dt;w.m='swim';A.md=null;ZOX.mvEnd(A,'spy');I.swim=1;I.leap=0;I.turn=0;I.roll=0;I.fish=null;A.down=0;const x=C.p[0]-A.x,z=C.p[1]-A.z,d=hyp(x,z),v=Math.min(C.sp||2.4,.5+d*2.2),m=Math.min(d,v*dt),e=ang((d>.25?Math.atan2(x,z):C.a??A.a)-A.a);A.a=ang(A.a+cl(e*7,-5,5)*dt);if(d>.02){A.x+=x/d*m;A.z+=z/d*m;}
 A.v=.4+v*.6*Math.min(1,d*2);A.y+=(t.y-.76-A.y)*Math.min(1,dt*3);A.px=(A.px||0)*Math.exp(-dt*5);A.hp*=Math.exp(-dt*5);A.hy*=Math.exp(-dt*3);if(d<.16&&abs(e)<.35||C.t>4.5)C.at=1;return true;};
ZOX.late.push(()=>{const s0=ZOX.A.sealion.brain;ZOX.A.sealion.brain=(Z,A,dt)=>{if(A.fc&&Z.fs&&A.w&&pool(Z,A,A.fc,dt))return;s0(Z,A,dt);};});
/* once it's up there it stays until the show is over */const stay=(D,A)=>D.each(()=>{if(D.S.done||A.fc)return true;if(A.w.m!=='deck')return A.w.m==='swim';A.w.t=Math.max(A.w.t,4);return false;});
/* out of the water onto a free place of the deck */
const deck=(D,A)=>{const Z=D.Z,t=Z.q.tank,S=ZOX.seats(Z);if(!A.w||A.w.m==='arc')return 0;if(A.w.m==='deck'){A.fc=null;stay(D,A);return 1;}let b=-1,bd=1e9;t.deck.forEach((d,i)=>{const w=S.get(i);if(w&&w!==A)return;const e=abs(d[0]-A.x)+.3*abs(d[1]);if(e<bd){bd=e;b=i;}});if(b<0){/* no place left: it looks on from the wall */A.fc=null;return 0;}const d=t.deck[b];S.set(b,A);A.w.s=b;const C=tell(D,A,{p:[cl(d[0],-2.2,2.2),t.lap[1]-t.lap[3]*.86],a:PI,sp:3.2});
 D.each(()=>{if(D.S.done||A.fc!==C)return true;if(!C.at)return false;A.fc=null;ZOX.spray(Z,A.x,A.z,t.y,12);D.say('zoDrip',.8);ZOX.arc(A.w,A,[d[0],t.dy,d[1]],Math.max(.35,t.dy-A.y+.30),.85,'deck',{i:b,out:1});stay(D,A);return true;});return 1;};
SA.bzsea=function*(D){const Z=D.Z,S=D.S,L=adults(Z),t=Z.q.tank,hand=()=>Z.g.worldToLocal(D.hand(new V3()));yield calm(D);
 D.fin=()=>L.forEach((A,i)=>{if(A.w&&A.w.m==='deck'&&!A.ball){A.S.ac=null;ZOX.mv(A,'wave',{new:1,d:i%2?1:-1});}});for(const A of L){A.full=0;A.fed=0;}Z.fs=S;S.off.push(()=>{if(Z.fs===S)Z.fs=null;});
 /* a fish held up at the wall: whoever swims comes and stands up in the water, those on the deck bark */giver(D,.27);
 D.keep('zssig','in');D.give(piece(D),{y:-.02,sw:.3});D.eye(v=>D.hand(v));yield 1.2;D.ev('aww');yield D.until(()=>L.some(A=>A.w&&A.w.m==='spy'&&A.w.hi>.85),4.5);D.take();
 const had=new Set(),up=A=>A.w&&!A.fs&&!had.has(A)&&(A.w.m==='spy'&&A.w.hi>.85||A.w.m==='deck'&&A.w.s>=0);for(let i=0;i<3;i++){const c=L.filter(up),A=c.find(A=>A.w.m==='spy')||c[0];if(!A)break;had.add(A);D.keep('zsup','in');D.give(piece(D),{y:.01,sw:0});D.eye(head(D,A));yield D.N?.42:.05;D.take();ZOX.fish(Z,A,D.key,hand());yield 1.0;D.ev(i?'clap':'wow');yield .75;}
 quit(D);
 /* caught in the middle of a leap; two of them, one from each side */const F=L.slice().sort((a,b)=>(a.w&&a.w.m==='deck')-(b.w&&b.w.m==='deck')).slice(0,2).sort((a,b)=>a.x-b.x),C=F.map((A,i)=>tell(D,A,{p:[i?2.15:-2.15,t.lap[1]+(i?.0:.95)],a:i?-PI/2:PI/2,sp:2.8}));yield there(C,4.8);D.keep('zssig','in');yield .45;
 for(let i=0;i<F.length;i++){const A=F[i],w=A.w;if(!A.fc||w.m!=='swim'){A.fc=null;continue;}const x1=-A.x,z1=A.z,top=new V3(A.x*-.12,t.y+1.6+(Z.D.y||.125),z1);/* thrown first: they meet at the top */D.keep('zsup','in');D.give(piece(D),{y:.01,sw:0});D.eye(head(D,A));yield D.N?.42:.05;D.take();const f=W.toss(Z,A,D.key,top,{from:hand(),T:.72,h:.55,low:1,f:{gone:1}});yield .10;
  A.fc=null;ZOX.spray(Z,A.x,A.z,t.y,20,1.2);D.say('zoSplash',.8);ZOX.arc(w,A,[x1,t.y-.9,z1],3.9,1.25,'swim');ZOX.mv(A,'gulp',{new:1,fl:.62});let k=0;
  yield D.until(()=>{if(A.B&&A.B.M&&f.t<f.T){Z.spot(A,'Head',[0,.93,.80],_a);f.b.lerp(_a,ss(.45,.95,f.t/f.T)*.6);}if(!k&&f.t>=f.T){k=1;D.say('zoGulp',1.6);D.ev(i?'wow':'gasp');}return w.m!=='arc';},1.8);if(!i)D.ev('duck',cl(lat(D,A.x,A.z),-2.4,2.4));yield .3;}
 D.ev('laugh');
 /* all of them out, up, and now they clap */D.keep('clap','in');const U=L.slice().sort((a,b)=>(b.w.m==='deck')-(a.w.m==='deck')).filter(A=>deck(D,A));yield D.until(()=>U.every(A=>A.w.m==='deck'),4.2);const K=L.filter(A=>A.w&&A.w.m==='deck');if(K[0])D.eye(head(D,K[0]));for(const A of K){A.S.ac='clap';A.S.at=0;A.S.al=2.8;yield .22;}D.ev('clap');yield 1.9;
 yield*own(D,front(D),[[.8,()=>D.ev('wow')],[4.6,()=>D.ev('clap')]]);};
/* ================= red pandas ================= */
SA.bzpan=function*(D){const Z=D.Z,L=adults(Z),n=L.length;yield calm(D);D.fin=()=>L.forEach(A=>{ZOX.mvEnd(A,null);ZOX.mv(A,'start',{new:1,T:2.6});});
 D.eye(head(D,L[n>>1]));yield*hands(D,3,9,(k,A)=>{D.eye(head(D,A));D.ev(k===2?'laugh':'aww');});
 D.keep('talk','out');yield D.until(()=>!L.some(A=>A.md&&A.md.eat),4.5);
 /* in a row, up, arms in the air: the crowd does it with them */let C=L.map((A,i)=>tell(D,A,{p:P(D,(i-(n-1)/2)*1.3,-.95),a:out(D),sp:2.2}));yield there(C,3);D.keep('cheer0','in');D.eye(head(D,L[n>>1]));for(const A of L){ZOX.mv(A,'wave');yield .30;}D.ev('wave');yield 2.2;D.ev('wave');yield 2.3;D.ev('laugh');for(const A of L)ZOX.mvEnd(A,'wave');
 /* two of them have it out, beside the gate where all can see it */if(n>1){D.keep('laugh','in');const A=L[0],B=L[1],s=(A.sc+B.sc)/2*.75,ok=u=>[u-s/2,u+s/2].every(u=>{const p=P(D,u,-1.3);return A.map.f(p[0],p[1]);}),m=[1.6,-1.6,1.3,-1.3].find(ok)||0,a=P(D,m-s/2,-1.3),b=P(D,m+s/2,-1.3),f=Math.atan2(b[0]-a[0],b[1]-a[1]);C=[tell(D,A,{p:a,a:f,sp:1.8}),tell(D,B,{p:b,a:f+PI,sp:1.8})];if(L[2])tell(D,L[2],{p:P(D,m?-m*.6:1.7,-.85),l:b,sp:1.8});yield there(C,2.6);yield close([[A,a],[B,b]],1.2);
  D.eye(head(D,A));ZOX.mv(A,'box',{new:1,d:1,q:B});ZOX.mv(B,'box',{new:1,d:-1,q:A});if(L[2])ZOX.mv(L[2],'wave');yield 1.7;D.ev('laugh');yield 3.6;D.ev('laugh');yield 1.7;if(L[2])ZOX.mvEnd(L[2],'wave');}};
/* ================= capuchins ================= */
SA.bzmon=function*(D){const Z=D.Z,S=D.S,L=adults(Z),q=Z.q.perch,g=Z.g.worldToLocal(S.g.p.clone()),idle=A=>!A.md&&A.w&&A.w.m==='sit'&&q[A.w.at][3]!==1&&!ZOX.mvIs(A,'take')&&!ZOX.mvIs(A,'catch');yield calm(D);D.fin=()=>L.forEach(A=>{if(idle(A)){ZOX.mvEnd(A,null);ZOX.mv(A,'start',{new:1});}});D.eye(head(D,L[0]));
 yield*hands(D,2,10,(k,A)=>{D.eye(head(D,A));D.ev(k>1?'laugh':'aww');});
 /* what the crowd does they can do too */const p=front(D);let X=null;yield D.until(()=>!!(X=L.filter(idle).sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0]),3);if(X)yield*own(D,p,[[.7,()=>D.ev('ape')],[2.9,()=>D.ev('laugh')]],X);
 /* then they fly: to those who sit where they can catch one */const had=new Set();for(let i=0;i<3;i++){let A=null;yield D.until(()=>!!(A=L.filter(A=>!had.has(A)&&idle(A))[0]),i?4:2);if(!A)break;had.add(A);A.w.R=null;const f=Math.atan2(g.x-A.x,g.z-A.z);D.eye(head(D,A));D.keep('stand','in');yield D.until(dt=>{A.w.t=Math.max(A.w.t,9);return Z.turn(A,f,dt,1.8);},1.1);
  const b=new V3(A.x+sin(A.a)*.20*A.sc,(Z.D.y||.125)+A.y+.80*A.sc,A.z+cos(A.a)*.20*A.sc),T=.98,F=yield*cast(D,A,b,{T,h:.6,f:{held:1}}),m=ZOX.mv(A,'catch',{new:1,H:b,fl:T-.02,d:i%2?1:-1});if(m)A.pcs={g:F.g,m,t:0,a:null};else F.gone=1;yield T+.05;D.ev(i?'clap':'wow');D.say('zoMonkey',.8);yield 1.0;}};
/* ================= flamingos ================= */
SA.bzfla=function*(D){const Z=D.Z,L=adults(Z);yield calm(D);bows(D,L);D.eye(head(D,L[0]));yield*hands(D,3,9.5,(k,A)=>{D.eye(head(D,A));D.ev(k===2?'laugh':'aww');});
 /* in step, heads left and right */if(ZOX.pair(Z,'march',L)!==false&&Z.mr){const R=Z.mr;D.S.off.push(()=>{if(Z.mr===R)Z.mr=null;});D.keep('point','in');D.eye(v=>Z.g.localToWorld(v.set(R.x,1.4,R.z)));R.T=13;yield D.until(()=>R.n>=Math.max(2,R.L-1)||Z.mr!==R,5);D.keep('clap','in');D.ev('wow');yield 2.8;D.ev('laugh');yield 2.4;Z.mr=null;yield .3;}
 yield*own(D,front(D),[[.8,()=>D.ev('gasp')],[3.7,()=>D.ev('wow')],[5.6,()=>D.ev('clap')]]);};
/* ================= goats and sheep ================= */
/* a goat's run from u0 to u1 on the lane v, with a leap over everyone who lies in it */
const over=(D,A,v,u0,u1,row)=>{const Z=D.Z,d=Math.sign(u1-u0),H=.60,w=.66,C=tell(D,A,{at:1,done:0,u:u0,s:0});let last=null;ZOX.mvEnd(A,null);
 C.fn=(A,dt,C)=>{if(C.done){W.rest(A,dt);Z.settle(A,dt,0,0,1);const q=P(D,u0,v);Z.turn(A,Math.atan2(q[0]-A.x,q[1]-A.z),dt,1.6);return;}const p0=P(D,C.u,v),p1=P(D,C.u+d*.2,v),a=Math.atan2(p1[0]-p0[0],p1[1]-p0[1]);
  /* first into the lane */if(!C.in){if(hyp(A.x-p0[0],A.z-p0[1])>.10&&(C.w+=dt)<1.5){Z.walk(A,p0[0],p0[1],dt,1.6,.08);Z.settle(A,dt,0,0,0);return;}C.in=1;}
  C.s+=(2.35-C.s)*Math.min(1,dt*4);C.u+=d*C.s*dt;const p=P(D,C.u,v);A.x+=(p[0]-A.x)*Math.min(1,dt*18);A.z+=(p[1]-A.z)*Math.min(1,dt*18);A.a=ang(A.a+cl(ang(a-A.a)*9,-7,7)*dt);A.v=C.s;let y=0,on=null;for(const r of row){const c=((C.u-r.u)*d+w)/(2*w);if(c>0&&c<1){y=Math.max(y,4*H*c*(1-c));on=r;}}A.y=y;
  if(on&&on!==last){last=on;ZOX.mvEnd(A,'gallop');ZOX.mv(A,'over',{new:1,T:2*w/2.35/.80});D.say('zoHop',.8);}else if(!on){last=null;ZOX.mv(A,'gallop');}
  if((u1-C.u)*d<=0){C.done=1;A.y=0;ZOX.mvEnd(A,null);}Z.settle(A,dt,0,0,0);};return C;};
SA.bzpet=function*(D){const Z=D.Z,L=adults(Z),go=L.filter(A=>A.k==='goat'),sh=L.filter(A=>A.k==='sheep');yield calm(D);
 D.fin=()=>L.forEach(A=>{const C=A.fc||tell(D,A,{});C.dn=0;C.fn=null;ZOX.mvEnd(A,null);ZOX.mv(A,'pronk',{v:Math.random()});});D.eye(head(D,L[0]));yield*hands(D,3,9,(k,A)=>{D.eye(head(D,A));D.ev(k===2?'laugh':'aww');});
 /* a free lane across the pen: the sheep lie down in it, the goats go over them */let B=null;const M=go[0]&&go[0].map;for(let v=-.85;M&&v>-4.2;v-=.25){const f=u=>{const p=P(D,u,v);return M.f(p[0],p[1]);};let u0=0,u1=0;if(!f(0))continue;while(u0>-2.3&&f(u0-.1))u0-=.1;while(u1<2.3&&f(u1+.1))u1+=.1;const s=u1-u0-.12*abs(v+1.4);if(u1-u0>3.1&&(!B||s>B[3]))B=[v,u0,u1,s];}
 if(B&&sh.length){const[v,u0,u1]=B,n=cl(Math.floor((u1-u0-1.5)/.95),1,sh.length),mid=(u0+u1)/2,row=sh.slice(0,n).map((A,i)=>({A,u:mid+(i-(n-1)/2)*1.02})),C=row.map(r=>tell(D,r.A,{p:P(D,r.u,v),a:out(D),sp:2.0,dn:1}));for(const A of sh.slice(n))tell(D,A,{p:P(D,u1-.2,v-1.1),l:P(D,mid,v),sp:1.9});
  yield there([...C,...go.map((A,i)=>tell(D,A,{p:P(D,u0+.05,v-i*.62),l:P(D,u1,v),sp:2.3}))],5);D.keep('zssig','in');D.eye(head(D,go[0]));yield .8;
  for(let r=0;r<2;r++){const run=[];for(const A of go){run.push(over(D,A,v,r?u1-.05:u0+.05,r?u0+.05:u1-.05,row));D.eye(head(D,A));yield .85;if(A===go[0])D.ev(r?'clap':'wow');}yield D.until(()=>run.every(c=>c.done),4);D.ev(r?'wow':'laugh');yield .3;}
  for(const r of row)if(r.A.fc)r.A.fc.dn=0;yield .5;}
 else if(go.length>1){free(L);ZOX.pair(Z,'butt',go);yield 3.5;D.ev('gasp');yield 3;D.ev('wow');yield 3;}
 yield*own(D,front(D),[[1.2,()=>D.ev('aww')]]);};
/* ================= farm animals behind his own fences ================= they know the bell: they come to the fence; everyone gets something thrown, walks to it and eats it; he lifts his hand and they hop and call, one after the other.
   Their own head moves them (13zx-farmlife): FLF.ACT.*.zs = the act for it, a.Z the show, a.fd what lies there for that one {p, m the piece, t}. It only runs while they are drawn, so the show never waits for them. */
ZOX.late.push(()=>{const F=FLF,wr=F.wrap,w=new V3(),zs={T:[90,90],tick(A,S,a,dt){const D=a.Z,q=a.fd,ox=S.K.herd==='cattle',md=(m,o)=>{if(!ox){if(A.mode!==m){A.mode=m;A.mt=0;}A.tm=99;}Object.assign(S.P={},o);};if(D.S.done)return true;
 if(q){const[x,z]=F.back(A,q.p),s=A.s||1,r=ox?(A.rec.type==='bull'?.96:.87)*s:A.rec.type==='turkey'?(A.p<AN_HATCH?.28:.50*(A.bs_||.8)):.285;
  if(!q.go){if(F.bud<=0)return;F.bud--;const h=Math.atan2(A.x-x,A.z-z);F.go(A,x+sin(h)*r,z+cos(h)*r,{sure:1,near:1,run:!ox,sp:1.7,r:.05});q.go=1;return;}
  if(S.to&&(q.w=(q.w||0)+dt)<4){md('step',ox?{hand:.35}:{});return;}if(q.t==null){q.t=0;S.to=null;S.face=Math.atan2(x-A.x,z-A.z);}if(S.face!=null&&q.t<.02)return;
  q.t+=dt;const T=ox?3.0:2.4;md('peck',ox?{gz:q.t<T-.3?1:0,tug:q.t>1&&q.t<T-.6?.7*sin(q.t*7):0}:{});if(ox)S.chew=2.5;if((q.c=(q.c??.8)-dt)<0){q.c=.45;F.crumb(w.copy(q.p),_b.copy(q.p),D.S.crumb||0xf0c850,ox?3:1,{s:.7,up:.6,out:.4});}
  q.m.scale.setScalar(Math.max(.02,1-ss(.7,T-.3,q.t)));if(q.t>T){BZH.away(q.m);a.fd=null;A.joy=1.2;S.need.eat=Math.max(0,S.need.eat-.2);}return;}
 /* at the fence, as near to him as there's room, the head towards him */if(!a.st){const g=F.back(A,D.S.g.p),m=F.back(A,D.m.p),h=Math.atan2(m[0]-g[0],m[1]-g[1]),r=F.seek(A,a,k=>{const e=(k%2?1:-1)*(.10+k*(ox?.17:.11)),/* they don't go further than they do on their own: then as near as that is */l=.75+(ox?.80:.15)*(A.s||1)+rnd(0,.05*k)+Math.max(0,k-5)*.24;return[g[0]+sin(h)*l+cos(h)*e,g[1]+cos(h)*l-sin(h)*e,{run:!ox,sp:1.8}];},26);if(r==='try')return;a.st=1;}
 if(S.to){md('step',{});return;}const[gx,gz]=F.back(A,D.S.g.p),h=Math.atan2(gx-A.x,gz-A.z);if(abs(wr(h-A.h))>.15)S.face=h;md('look',ox?{hand:.6}:{up:1});if(!ox&&(a.j=(a.j??rnd(.4,2))-dt)<0){a.j=rnd(1.6,3.5);S.hopv=1;}}};
 for(const h of['cattle','hen','turkey'])if(F.ACT[h])F.ACT[h].zs=zs;});
const flock=D=>(D.m.A||[]).filter(a=>a.o&&a.o.userData.an).map(a=>objs.items.get(a.o.userData.key)||a.o).filter(o=>o.userData.an),
 /* it does its act, whatever it was at; asleep or a chick in the egg: not */zs_=(D,A)=>{const S=A.lf;if(!S||!S.on)return null;if(S.act&&S.act.n==='zs'&&S.act.Z===D)return S.act;if(S.act&&S.act.lock)return null;FLF.start(A,'zs',{Z:D});return S.act;};
{const w0=ZSH.wait;ZSH.wait=D=>{if(w0)w0(D);if(D.m.A)D.each(()=>{for(const o of flock(D))zs_(D,o.userData.an);return D.S.done;});};}
SA.farm=function*(D){const L=flock(D),n=L.length,S=D.S,g=S.g,G=D.key?({fwheat:0xe8c468,fcorn:0xf4c63a,fapple:0xf2ead0,fcarrot:0xee8a2a,flettuce:0x86c24c,fpumpkin:0xe8872a}[D.key]):0,U=g.p.clone().normalize(),at=o=>{const A=o.userData.an;return A.wp?A.wp.clone().addScaledVector(U,-.38):o.getWorldPosition(new V3());};S.crumb=G||0xe8d49a;D.eye(BZV.head(D.m.p,.5));
 D.fin=()=>{for(const o of L){o.userData.an.joy=1.5;}};
 const O=L.slice().sort((a,b)=>at(a).distanceTo(g.p)-at(b).distanceTo(g.p)),t=Math.min(5,Math.max(3,n));
 for(let i=0;i<t;i++){const o=n?O[i%n]:null;D.keep('zsup','in');D.give(piece(D),{y:.01,sw:0});yield D.N?.42:.05;D.take();/* before its feet, a bit towards the middle, so all can see it */const q=o?at(o).lerp(D.m.p,.22):D.m.p.clone().lerp(g.p,.3),m=piece(D);q.setLength(g.p.length()+.05);D.fly(m,D.hand(new V3()),q,{T:.8,h:.8,s0:1,s1:1,keep:1});if(o)D.eye(BZV.head(q,.4));yield .85;D.say('zoLand',.7,q);const a=o&&zs_(D,o.userData.an);if(a)a.fd={p:q,m};D.ev(['aww','laugh','clap','aww','laugh'][i]);yield 1.6;}
 yield 1.0;D.keep('zssig','in');yield .6;for(let i=0;i<Math.min(6,n);i++){const A=O[i].userData.an,P=A.lf&&FLF.POSE[A.lf.K.herd];A.joy=1.8;if(P&&P.cry)P.cry(A);D.eye(BZV.head(at(O[i]),.6));if(!i)D.ev('laugh');yield Math.max(.45,Math.min(.8,3/n));}for(const o of L)o.userData.an.joy=1.6;D.ev('wow');yield 1.6;D.keep('clap','in');D.ev('clap');yield 2.2;};
/* any other */
SA.any=function*(D){D.keep('zssig','in');yield 1;for(let i=0;i<3;i++){D.keep('zsup','in');D.give(piece(D),{y:.01,sw:0});yield D.N?.42:.05;D.take();D.fly(piece(D),D.hand(new V3()),D.m.p.clone().lerp(D.S.g.p,.3),{T:.8,h:.8,s0:1,s1:1});yield .85;D.ev(['aww','laugh','wow'][i]);yield 2.2;}D.ev('clap');yield 2;};
Object.assign(ZSH,{tell,hands,cast,own,head,P,front,free,there,adults,piece,SZ});
}
