/* ---------- the zoo's animals live (13zy-zoo-live) ---------- what 13zx-creatures3b can do, at the right place and time, in Bolon's zoo and in the pens at home.
   · ZLW.SP[pen] = the things in a pen that are used: {k, r, a (from the pen's middle) or l:[x,z] from its centre line, q how far from its middle the food reaches, d0 no nearer than, for:{kind:[act, how high the mouth goes, secs, how often]}, night, rain, hot}. Where to stand comes from ZLW.RE (how far before its feet a mouth is) and H.free.
   · Those on the ground (ZLW.K) are led by `brain`: st 0 stands (13zx-creatures3b picks what it does there), 1 walks, 2 turns, 3 does something at the place, 4 follows the one before it, 5 leaps (in and out of the pool). It gets up before it walks, goes round the others and round you, never through.
     On a perch, in the water, on the rocks: 13n3's own zooStep moves them, `perched` only sees that they finish what they're at.
   · Two together: `PAIR`. The keeper (DAY.feed) and visitors at the front (13n5) draw them there. You: they look at you, the shy ones slip away when you run or make noise, come back when you stand still or crouch; with food they like in your hand they come: right click gives them one piece (nothing earned).
     How well a pen knows you: bzpS().fm[pen] 0..1.
   · Work comes first: A.bz (13n6f), the shift's meal, ZHERD.meal at home.
   · LIV (11c): 'zoo' and 'zoohome', shapes on the bones: ZLV.SEG.   Crumbs, drops, dust: ZLW.bit, one draw for all.   Tests: tools/items/zoolive.js */
var ZLW={by:new Map(),pens:{},n:0,bits:null,homes:[],near:null,SP:{},K:{},RE:{}};
{const rnd=(a,b)=>a+Math.random()*(b-a),sin=Math.sin,cos=Math.cos,PI=Math.PI,min=Math.min,max=Math.max,abs=Math.abs,hyp=Math.hypot,wrap=a=>Math.atan2(sin(a),cos(a)),D=PI/180,V=()=>new V3(),_p=V(),_u=V(),_v=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_s=V(),_f=V();
/* L, w: half its length and its width (two circles); run m/s; shy, cur(ious) 0..1; see how far it notices you; eats: what it takes from a hand, hand: how */
const K=ZLW.K={
 llama:{L:.36,w:.30,run:3.2,shy:.45,cur:.8,eats:['carrot','wheat','apple','lettuce','corn','hay'],hand:['browse',.98]},
 giraffe:{L:.55,w:.42,run:3.4,shy:.35,cur:.7,eats:['lettuce','carrot','apple','banana'],hand:['browse',1.35]},
 jaguar:{L:.40,w:.24,run:4.6,shy:.1,cur:.35,eats:['beef','pork','fish','turkey'],hand:['eat']},
 capybara:{L:.27,w:.24,run:2.4,shy:.3,cur:.6,eats:['corn','carrot','lettuce','pumpkin','apple','banana','strawberry'],hand:['eat',.42]},
 tortoise:{L:.30,w:.40,run:.35,shy:.6,cur:.4,eats:['lettuce','strawberry','tomato','banana','apple'],hand:['eat',.35]},
 penguin:{L:0,w:.19,run:1.5,shy:.45,cur:.8,eats:['fish','prawn'],hand:['eat']},
 booby:{L:0,w:.17,run:1,shy:.3,cur:.5,eats:['fish','prawn'],hand:['eat']},
 condor:{L:0,w:.25,run:1,shy:.2,cur:.2,eats:['beef','pork','turkey'],hand:['eat']},
 flamingo:{L:0,w:.18,run:1,shy:.6,cur:.2,eats:['prawn'],hand:['drink']},
 parrot:{L:0,w:.1,run:1,shy:.3,cur:.8,eats:['banana','apple','corn','strawberry'],hand:['eat']},
 monkey:{L:0,w:.14,run:1,shy:.15,cur:1,eats:['banana','apple','strawberry','corn'],hand:['eat']}};
/* metres from between its feet to its mouth, doing that (ZMOUTH, tools/items/zoostrip.js) */
const RE=ZLW.RE={llama:{graze:.67,browse:1.08,drink:1.00},giraffe:{browse:1.6,drink:1.74},jaguar:{drink:.65,claws:.62},capybara:{graze:.46,eat:.54,drink:.48},tortoise:{graze:.94,eat:.97,drink:.97},penguin:{}};
/* what they show people at the front, and each other */
const SHOW={penguin:['flap','bray','bow','flap'],booby:['stick','flap'],jaguar:['roar','stretch','greet'],llama:['greet','hum','spit'],giraffe:['greet','lick'],capybara:['greet','yawn'],monkey:['beg','beg','threat','tumble','eat'],parrot:['screech','hang','bob','flap'],toucan:['clack','eat','flap'],flamingo:['flag','salute'],condor:['show','look'],tortoise:['greet']},
 PAIR={llama:[['greet','f',1.30,2],['wrestle','s',.72,1]],giraffe:[['necking','s',1.05,2],['greet','f',2.7,1]],jaguar:[['rub','s',.50,2],['greet','f',1.45,1]],capybara:[['groomf','p',.62,3],['greet','f',1.25,1]],tortoise:[['bob','f',2.05,1]],penguin:[['bow','f',.62,2],['stone','f',.62,1.4],['preen','s',.40,.6]]};
/* sounds: rare and quiet; [name, loud, speed, chance] */
const SND={llama:{hum:['bol-llama',.20,1,.35],spit:['pm-sniff2',.22,1.5,1],startle:['bol-llama',.40,1.2,1],sleep:0,drink:['bol-sip',.14,.8,1]},giraffe:{drink:['bol-sip',.16,.6,1],startle:['pm-sniff1',.3,.7,1]},jaguar:{roar:['atl-growl',.42,.85,1],startle:['atl-snarl',.4,1,1],yawn:['pm-yawn1',.1,1.2,.5],drink:['bol-sip',.10,1.3,1],eat:['atl-growl2',.10,.9,.3]},capybara:{call:['an-peep',.16,.62,.6],startle:['an-peep',.4,.7,1],sneeze:['pm-sniff3',.14,1.5,.7]},penguin:{bray:['bol-squawk2',.22,.62,.5],startle:['bol-squawk2',.35,.8,1],eat:['lum-gulp',.12,1.5,.6]},booby:{flap:['bol-squawk2',.12,.9,.3],startle:['bol-squawk2',.3,1,1]},parrot:{screech:['bol-squawk',.26,1.05,.7],startle:['bol-squawk',.35,1.2,1]},toucan:{clack:['bol-squawk2',.14,1.4,.5],startle:['bol-squawk2',.3,1.3,1]},monkey:{chatter:['bol-monkey',.22,1.1,.45],threat:['bol-monkey',.30,1.25,1],startle:['bol-monkey',.4,1.35,1]},flamingo:{flag:['bol-squawk2',.10,.7,.25],startle:['bol-squawk2',.25,.8,1]},condor:{hiss:['pm-sniff2',.14,.8,.6],startle:['pm-sniff2',.3,.8,1]}};
/* the pens: r metres from the zoo's middle, a from the pen's middle line */
ZLW.SP={
 gal:[{k:'heap',r:17.6,a:.34,q:.28,for:{tortoise:['eat',.12,[18,30],3]}},{k:'basin',r:15.4,a:.36,q:.32,for:{tortoise:['drink',.16,[12,18],1.2]},hot:2},{k:'shade',r:25.6,a:-.30,q:1.2,d0:.9,for:{tortoise:['rest',null,[20,40],.4]},hot:4,night:2},{k:'ball',r:0,a:0,skip:1}],
 jir:[{k:'tree1',r:22,l:[-3.5,0],q:1.5,d0:.8,for:{giraffe:['browse',3.72,[16,28],3]}},{k:'tree2',r:22,l:[4.5,2.5],q:1.3,d0:.8,for:{giraffe:['browse',3.05,[16,28],3]}},{k:'hay',r:24.9,a:.33,l:[.62,0],q:.30,for:{giraffe:['browse',2.95,[14,24],2.4]}},{k:'trough',r:17,a:.25,q:.55,for:{giraffe:['drink',.40,[11,16],1.4]},hot:2.4},{k:'rub',r:22,l:[-3.5,0],q:0,d0:.9,re:.95,for:{giraffe:['rub',null,[7,10],.6]}},{k:'home',r:25.2,a:-.25,q:.2,d0:.9,re:1,for:{giraffe:['lie',null,[30,50],.01]},night:60,rain:120}],
 jag:[{k:'pond',r:19.8,a:.18,q:1.5,d0:2.05,for:{jaguar:['drink',.15,[8,12],1.4]},hot:2},{k:'swim',r:19.8,a:.18,q:1.2,d0:0,in:1,for:{jaguar:['sit',null,[12,22],.35]},hot:5},{k:'log',r:18.5,a:-.2,q:.12,for:{jaguar:['claws',null,[6,9],1.3]}},{k:'toy',r:16.3,a:.34,q:.2,re:1.35,for:{jaguar:['pounce',null,null,1.2]},night:2},{k:'rub',r:18.5,a:-.2,q:.1,re:.7,for:{jaguar:['rub',null,[5,8],.7]}},{k:'home',r:23.2,a:.05,q:.8,re:.7,for:{jaguar:['sleep',null,[30,50],1.2]},night:.2,rain:6,hot:2}],
 lla:[{k:'hay',r:18.6,a:-.24,q:.75,for:{llama:['browse',.66,[14,26],3]}},{k:'trough',r:15.6,a:.30,q:.35,for:{llama:['drink',.45,[9,14],1.4]},hot:2.4},{k:'home',r:18.6,a:-.24,q:1.5,d0:1.7,re:1.4,for:{llama:['lie',null,[30,50],.05]},night:12,rain:40}],
 cap:[{k:'heap',r:15.4,a:.28,q:.32,for:{capybara:['eat',.13,[13,22],3]}},{k:'pond',r:20.5,a:0,q:2.4,d0:0,in:1,for:{capybara:[null,null,[25,60],2.4]},hot:3,night:.4},{k:'shore',r:20.5,a:0,q:.2,d0:2.7,re:3.9,for:{capybara:['drink',.10,[8,12],.8]}},{k:'home',r:25.6,a:.2,q:1.4,d0:1.7,re:1.3,for:{capybara:['lie',null,[30,50],.1]},night:10,rain:.6}]};
/* ================= little things in the air ================= */
const BC={hay:[0xe0c060,1],leaf:[0x5a9a3a,1],drop:[0xa8dcf4,0],crumb:[0xd89a4a,0],meat:[0xb84a3c,0],fruit:[0xf0a03a,0],nut:[0x9a6a38,1],peel:[0xf8d23a,1],banana:[0xfff2c8,0],dust:[0xcbb48a,2]};for(const k in BC)BC[k][0]=new THREE.Color(BC[k][0]);
const BN=90,BP=new Float32Array(BN*12);let bi=0,bl=0;
const bitInit=()=>{const m=ZLW.bits=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({roughness:.7}),BN);m.frustumCulled=false;m.castShadow=false;m.count=0;m.raycast=()=>{};m.userData.lsw=1e9;m.setColorAt(0,BC.hay[0]);scene.add(m);};
/* one at p (world), v m/s away from p's ground, w about it sideways */
ZLW.bit=(id,p,up,w,r=.012,T=.8)=>{if(!ZLW.bits)bitInit();const o=bi*12;bi=(bi+1)%BN;const c=BC[id]||BC.crumb;_u.copy(p).normalize();_v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(w*2);BP[o]=p.x;BP[o+1]=p.y;BP[o+2]=p.z;BP[o+3]=_v.x+_u.x*up;BP[o+4]=_v.y+_u.y*up;BP[o+5]=_v.z+_u.z*up;BP[o+6]=0;BP[o+7]=T*rnd(.7,1.3);BP[o+8]=r*rnd(.6,1.4);BP[o+9]=c[1];BP[o+10]=p.length();BP[o+11]=1;ZLW.bits.setColorAt((o/12),c[0]);ZLW.bits.instanceColor.needsUpdate=true;bl=1;};
const bitTick=dt=>{const m=ZLW.bits;if(!m||!bl)return;let live=0;for(let i=0;i<BN;i++){const o=i*12;if(!BP[o+11]){_m.makeScale(0,0,0);m.setMatrixAt(i,_m);continue;}const t=BP[o+6]+=dt,T=BP[o+7],h=BP[o+9];if(t>T){BP[o+11]=0;_m.makeScale(0,0,0);m.setMatrixAt(i,_m);continue;}live=1;_p.set(BP[o],BP[o+1],BP[o+2]);_u.copy(_p).normalize();const g=h===2?.3:h===1?3.2:7,dr=h===2?2.4:h===1?1.6:.1;for(let j=0;j<3;j++){const v=BP[o+3+j]=(BP[o+3+j]-_u.getComponent(j)*g*dt)*(1-dr*dt);BP[o+j]+=v*dt;}_p.set(BP[o],BP[o+1],BP[o+2]);const k=t/T,s=BP[o+8]*(h===2?1+4*k:1)*(k>.6?1-(k-.6)/.4:1);_q.setFromAxisAngle(_v.set(.6,.6,.52),t*(h===1?7:0)+i);_m.compose(_p,_q,_s.set(s*(h===1?.35:1),s*(h===1?.35:1),s*(h===1?2.4:1)));m.setMatrixAt(i,_m);}m.count=BN;m.visible=!!live;m.instanceMatrix.needsUpdate=true;bl=live;};
/* a point on one of its bones, in the world */
const o3=[0,0,0],bone=(S,n,pt,out)=>{const B=S.B,i=B.ix[n];if(i==null||!S.mx)return null;const p=B.p;ZLV.at3(B,n,pt?pt[0]:p[i*3],pt?pt[1]:p[i*3+1],pt?pt[2]:p[i*3+2],o3);return out.set(o3[0],o3[1],o3[2]).applyMatrix4(S.mx);},NEAR=S=>S.wd!=null&&S.wd<16;
ZLV.spray=(S,b,pt,id,n,w)=>{if(!NEAR(S)||!bone(S,b,pt,_f))return;for(let i=0;i<n;i++)ZLW.bit(id,_f,w*.6,w*.5,id==='peel'||id==='leaf'?.016:.010,.9);};
ZLV.puff=(S,w)=>{if(!NEAR(S)||!S.mx)return;_f.set(rnd(-w,w),.05,rnd(-w,w)).applyMatrix4(S.mx);ZLW.bit('dust',_f,.35,.3,.05,1.3);};
const shot=(S,n,g,rate)=>{if(!S.mx||S.wd>22)return;const k=max(0,1-S.wd/22);try{busIn('npc',()=>sample(n,{g:g*k*k,rate:rate*rnd(.94,1.06)*(S.sm?1.25:1)}));}catch(e){}};let sndT=0;
ZLV.snd=(S,n,g)=>shot(S,n.split('|')[0],g,1);
ZLV.on=(S,k,n)=>{const q=(SND[S.kk||k]||SND[k]||0)[n];if(!q||Math.random()>q[3])return;const t=performance.now()/1000;if(t<sndT&&n!=='startle')return;sndT=t+2.5;shot(S,q[0],q[1],q[2]);};
/* ================= where they are to each other ================= a pen's animals in the pen's own metres; E.yx, yz you */
const _o=[0,0,0];
/* how deep animal A, standing at x, z, facing a, is in another or in you; the way out into _o */
const deep=(A,x,z,a,E,you=1)=>{const Q=K[A.kk],s=A.sc,l=Q.L*s,w=Q.w*s,sx=sin(a)*l,sz=cos(a)*l,n=l>0?2:1;let m=0;const one=(bx,bz,r)=>{for(let i=0;i<n;i++){const px=x+(i?-sx:sx),pz=z+(i?-sz:sz),dx=px-bx,dz=pz-bz,d2=dx*dx+dz*dz,R=r+w;if(d2<R*R){const d=Math.sqrt(d2)||1e-3,q=R-d;if(q>m){m=q;_o[0]=dx/d;_o[1]=dz/d;}}}};
 for(const C of E.L){if(C===A||C===A.pal||C.away)continue;const P=K[C.kk];if(!P||abs(C.x-x)+abs(C.z-z)>6)continue;const L=P.L*C.sc;if(L>0){const u=sin(C.a)*L,v=cos(C.a)*L;one(C.x+u,C.z+v,P.w*C.sc);one(C.x-u,C.z-v,P.w*C.sc);}else one(C.x,C.z,P.w*C.sc);}
 if(you&&E.yd<9)one(E.yx,E.yz,.34);return m;};
let budget=0;const free=(E,x,z)=>{budget--;return E.free(x,z);};
const line=(E,x0,z0,x1,z1)=>{const d=hyp(x1-x0,z1-z0),n=Math.ceil(d/.45);let was=free(E,x0,z0);for(let i=1;i<=n;i++){const f=free(E,x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);if(!f&&(was||i*d/n>1.1))return false;if(f)was=true;}return true;};
/* a way for A to x, z: straight, or by one more point */
const way=(A,E,x,z)=>{const W=A.W;W.wk=0;if(line(E,A.x,A.z,x,z)){W.x=x;W.z=z;return true;}for(let i=0;i<9&&budget>0;i++){E.any(_o);const a=_o[0],b=_o[1];if(free(E,a,b)&&line(E,A.x,A.z,a,b)&&line(E,a,b,x,z)){W.wk=1;W.wx=a;W.wz=b;W.x=x;W.z=z;return true;}}return false;};
/* a place to stand from which a mouth `re` metres before it gets to s */
const stand=(A,E,s,re)=>{const a0=Math.atan2(A.x-s.x,A.z-s.z);for(let i=0;i<9&&budget>0;i++){const a=a0+(i&1?1:-1)*Math.ceil(i/2)*.62+rnd(-.2,.2);if(s.in){const q=s.q*Math.sqrt(Math.random()),x=s.x+sin(a)*q,z=s.z+cos(a)*q;if(free(E,x,z)&&deep(A,x,z,a,E)<=0&&way(A,E,x,z)){A.W.a=rnd(-PI,PI);return true;}continue;}
  const lo=max(s.d0||0,re-s.q);for(let d=re+s.q*.5;d>=lo;d-=.17){const x=s.x+sin(a)*d,z=s.z+cos(a)*d;if(!free(E,x,z))continue;if(deep(A,x,z,a+PI,E)>0)break;if(way(A,E,x,z)){A.W.a=a+PI;return true;}break;}}return false;};
/* ================= the brain of one on the ground ================= */
const brainOf=A=>{if(!A.W||A.W.zl!==1){A.W={zl:1,st:0,nx:rnd(1,14),x:A.x,z:A.z,wk:0,wx:0,wz:0,a:A.a,act:null,secs:0,mh:null,v:0,t:0,rt:Math.random()*.4,bl:0,s:0,go:null,lk:0,ly:0,fd:0,sc:0,hy:0,fx:0,fz:0,h0:0,n:0,ps:0,w8:0};}return A.W;};
const DO=(A,n,secs)=>ZLV.do(A.S,n,secs);
const send=(A,act,secs,v,why)=>{const W=A.W;W.st=1;W.t=0;W.bl=0;W.act=act;W.secs=Array.isArray(secs)?rnd(secs[0],secs[1]):secs||0;W.v=v;W.go=why;W.s=0;W.mh=null;return true;};
const quit=(A,nx)=>{const W=A.W;W.st=0;W.nx=nx??rnd(3,12);W.go=null;W.pre=null;A.v=0;if(A.pal){const P=A.pal;A.pal=null;if(P.pal===A){P.pal=null;if(P.W&&P.W.st){P.W.st=0;P.W.nx=rnd(2,8);}}}};
const turn=(A,a,dt,k)=>{const e=wrap(a-A.a),m=max(-k*dt,min(k*dt,e*min(1,dt*6)));A.a+=m;A.S.tv=abs(m)/dt>.12&&abs(e)>.1?min(.4,abs(m)/dt*.30):0;return abs(e);};
/* one step on its way; → there? */
const stride=(A,E,dt,gx,gz,near,v)=>{const W=A.W,Q=K[A.kk],dx=gx-A.x,dz=gz-A.z,d=hyp(dx,dz);if(d<near)return true;const e=wrap(Math.atan2(dx,dz)-A.a),tr=(A.kk==='tortoise'?.7:A.kk==='giraffe'?1.5:2.6)*(v>1.2?1.8:1);A.a+=max(-tr*dt,min(tr*dt,e*min(1,dt*7)));const c=abs(e)>1.2?.08:abs(e)>.6?.45:1;A.v+=(v*c*min(1,.35+d*1.1)-A.v)*min(1,dt*(v>1.2?5:2.6));const m=min(d,A.v*dt),h=A.a+(d<.6?e*.8:0),x=A.x+sin(h)*m,z=A.z+cos(h)*m,q0=deep(A,A.x,A.z,A.a,E),q=deep(A,x,z,A.a,E);
 if(q>0&&q>=q0-1e-4){/* somebody there: past them, or wait */W.bl+=dt;A.v*=max(0,1-dt*6);const s=W.sd||(W.sd=Math.random()<.5?-1:1),k=v*.7*dt,X=A.x+(_o[0]*.5-_o[1]*s)*k,Z=A.z+(_o[1]*.5+_o[0]*s)*k;if(E.free(X,Z)&&deep(A,X,Z,A.a,E)<=q0+.002){A.x=X;A.z=Z;A.v=max(A.v,v*.5);}else if(W.bl%1<dt)W.sd=-s;return false;}
 if(!E.free(x,z)&&E.free(A.x,A.z)){W.bl+=dt*2;A.v*=.8;const s=W.sd||(W.sd=1),X=A.x+cos(A.a)*s*v*dt,Z=A.z-sin(A.a)*s*v*dt;if(E.free(X,Z)){A.x=X;A.z=Z;}else W.sd=-s;return false;}
 W.bl=max(0,W.bl-dt*.5);A.x=x;A.z=z;return false;};
/* away from you */
const flee=(A,E,much)=>{const W=A.W;if(A.kk==='tortoise'){ZLV.now(A.S,'tortoise','startle',7);W.st=0;W.nx=6;return;}let b=-1,bx=0,bz=0;budget=80;for(let i=0;i<9&&budget>0;i++){E.any(_o);const x=_o[0],z=_o[1],d=hyp(x-E.yx,z-E.yz)-.35*hyp(x-A.x,z-A.z);if(d>b&&free(E,x,z)&&line(E,A.x,A.z,x,z)){b=d;bx=x;bz=z;}}if(A.pal)quit(A);W.go='flee';if(b<0){W.nx=2;return;}ZLV.stop(A.S);send(A,'look',3,K[A.kk].run*(much?1:.6)*(A.sc<.75?.8:1),'flee');W.wk=0;W.x=bx;W.z=bz;W.a=Math.atan2(E.yx-bx,E.yz-bz);W.ff=1;};
const KIDS={llama:1,capybara:1,giraffe:1,tortoise:1};
const likes=(kk,h)=>!!h&&K[kk]&&K[kk].eats.includes(isFish(h)||h==='ffish'?'fish':h[0]==='f'&&!FOOD_[h]?h.slice(1):h),FOOD_={};ZLW.likes=likes;
/* what next? */
const plan=(A,E)=>{const W=A.W,k=A.kk,Z=ZLV.W,Q=K[k],v0=(CRIT[k].v||.5)*(E.home?.8:1)*rnd(.85,1.15);budget=170;W.go=null;
 /* the small one keeps by its mother */if(A.kid&&E.L[0]!==A&&E.mom){const M=E.mom(A),d=M?hyp(M.x-A.x,M.z-A.z):0;if(M&&d>2.2*M.sc){const a=M.a+PI*.75;for(const s of[1,-1]){const x=M.x+sin(M.a+s*1.9)*1.25*M.sc,z=M.z+cos(M.a+s*1.9)*1.25*M.sc;if(free(E,x,z)&&deep(A,x,z,M.a,E)<=0&&way(A,E,x,z)){W.a=M.a;return send(A,Math.random()<.4?'greet':null,4,v0*1.7,'mom');}}}}
 let s=0;const T=PL;T.length=0;const add=(w,n,o)=>{if(w>0){T.push(w,n,o);s+=w;}};
 for(const p of E.S){const f=p.for[k];if(f)add(f[3]*(1+(p.hot||1)*Z.hot*(p.hot?1:0))*(p.night?THREE.MathUtils.lerp(1,p.night,Z.night):1-.8*Z.night)*(p.rain?THREE.MathUtils.lerp(1,p.rain,max(Z.rain,Z.snow)):1),'spot',p);}
 const day=1-.92*Z.night;add(2.2*day,'any');if(PAIR[k]&&!A.kid)add(1.8*day,'pal');if(E.vis&&E.front)add((k==='tortoise'||k==='giraffe'?.7:1.8)*day,'front');if(E.feed&&E.front)add(14,'feed');if(E.hungry&&E.yd<12&&E.front)add(5,'you');
 if(k==='penguin'&&E.c)add((E.sw<3?6:E.sw>5?.2:1.6)*(1-.6*Z.night),'pool');
 for(let tr=0;tr<3&&budget>0;tr++){let q=Math.random()*s,n='any',o=null;for(let i=0;i<T.length;i+=3)if((q-=T[i])<=0){n=T[i+1];o=T[i+2];break;}
  if(n==='spot'){const f=o.for[k],re=(o.re??(RE[k]&&RE[k][f[0]])??.6)*A.sc;if(stand(A,E,o,re)){send(A,f[0],f[2],v0,o.k);W.mh=f[1]!=null?f[1]/A.sc:null;return true;}}
  else if(n==='any'){for(let i=0;i<8;i++){E.any(_o);const x=_o[0],z=_o[1],d=hyp(x-A.x,z-A.z);if(d>1.2&&d<9&&free(E,x,z)&&deep(A,x,z,A.a,E)<=0&&way(A,E,x,z)){W.a=null;send(A,null,0,v0,'any');if(k==='penguin')column(A,E);return true;}}}
  else if(n==='pal'){let b=null,bd=8;for(const C of E.L){if(C===A||C.kk!==k||C.kid||C.pal||!C.W||C.W.st||C.away||ZLV.down(C.S))continue;const d=hyp(C.x-A.x,C.z-A.z);if(d<bd){bd=d;b=C;}}if(b){let P=PAIR[k],u=0;for(const p of P)u+=p[3];u*=Math.random();let p=P[0];for(const z of P)if((u-=z[3])<=0){p=z;break;}const sd=Math.random()<.5?1:-1,S=(A.sc+b.sc)/2;for(const e of[sd,-sd]){const f=p[1]==='f'?b.a:b.a+PI/2*e,off=p[1]==='p'?.18:0,x=b.x+sin(f)*p[2]*S+sin(b.a)*off,z=b.z+cos(f)*p[2]*S+cos(b.a)*off;A.pal=b;const ok=free(E,x,z)&&deep(A,x,z,b.a,E)<=0&&way(A,E,x,z);A.pal=null;if(ok){W.a=p[1]==='f'||p[1]==='p'?f+PI:b.a;send(A,p[0],rnd(5,10),v0,'pal');A.pal=b;b.pal=A;b.W.st=6;b.W.t=0;ZLV.stop(b.S);W.d=p[1]==='s'?-e:0;return true;}if(p[1]==='f')break;}}}
  else{const P=n==='you'?E.y:n==='feed'?E.fp:n==='front'?E.vp:null;if(P){const x0=n==='you'?E.yx:P[0],z0=n==='you'?E.yz:P[1];if(E.front(A,x0,z0,_o)&&way(A,E,_o[0],_o[1])){W.a=Math.atan2(x0-W.x,z0-W.z);const L=SHOW[A.S.kk||k]||SHOW[k];send(A,n==='feed'?({penguin:'eat',jaguar:'eat',llama:'graze',capybara:'graze',tortoise:'graze'}[k]||'greet'):L[Math.random()*L.length|0],n==='feed'?null:0,v0*(n==='feed'?2:1.1),n);return true;}}
   if(n==='pool'){for(let i=0;i<8;i++){const a=rnd(-PI,PI),x=E.c[0]+sin(a)*4.85,z=E.c[1]+cos(a)*4.85;if(free(E,x,z)&&deep(A,x,z,A.a,E)<=0&&way(A,E,x,z)){W.a=a+PI;return send(A,'dive',0,v0,'pool');}}}}}
 W.nx=rnd(3,8);return false;},PL=[];
/* the others fall in behind it, one after the other */
const column=(A,E)=>{let P=A;for(const C of E.L){if(C===A||C.kk!==A.kk||!C.W||C.W.st||C.away||ZLV.down(C.S)||C.pal||hyp(C.x-A.x,C.z-A.z)>5||Math.random()<.3)continue;C.W.st=4;C.W.t=0;C.W.pre=P;C.W.ld=A;ZLV.stop(C.S);P=C;}};
const react=(A,E)=>{const W=A.W,S=A.S,Q=K[A.kk],Y=LIV.you;W.lk=0;const d=E.yd<1e8?hyp(E.yx-A.x,E.yz-A.z):1e9;A.yd=d;if(ZLV.is(S)==='sleep'&&d>3)return;
 const fam=E.fm(),shy=Q.shy*(1-.75*fam)*(A.kid?1.3:1),wants=Y.on&&!Y.car&&likes(A.kk,Y.hand);W.want=wants&&d<11;
 if(d<9&&Y.on){/* too loud, too fast, or something to hit with */const l=max(Y.loud,Y.car?1:0),r=(l>.6?4.2:l>.3?1.5:0)*shy*2+(Y.car?3:0);if(d<r&&W.go!=='flee'&&!W.want&&E.inside&&W.fr!==1){flee(A,E,l>.75);return;}
  /* it looks: at you when you come near or do something, longer when it's curious or knows you */if(d<7&&(W.want||(sin(performance.now()/1000*.31+A.i*2.1)>.55-.9*Q.cur*(1-d/9)-.4*fam)))W.lk=1;
  if(!W.st&&!ZLV.down(S)&&E.inside&&(W.want||(Y.still>2.5||Y.crouch)&&d>2.2&&Math.random()<.05*Q.cur*(1+2*fam))){let n=0;for(const C of E.L)if(C!==A&&C.W&&(C.W.go==='you'||C.W.go==='hand'))n++;if(n<(W.want?3:1)){const re=(W.want&&RE[A.kk]&&RE[A.kk][Q.hand[0]]||(A.kk==='giraffe'?1.9:.9))*A.sc+(W.want?.18:.35),a=Math.atan2(A.x-E.yx,A.z-E.yz);budget=60;for(const o of[0,.5,-.5,1,-1]){const x=E.yx+sin(a+o)*re,z=E.yz+cos(a+o)*re;if(d<re+.3&&d>re-.25&&!o){W.x=A.x;W.z=A.z;}else if(!(free(E,x,z)&&deep(A,x,z,a+o,E,0)<=0&&way(A,E,x,z)))continue;W.a=a+o+PI;send(A,W.want?'wait':'greet',W.want?12:4,(CRIT[A.kk].v||.5)*(W.want?1.8:1),W.want?'hand':'you');break;}}}}
 else if(E.vis&&d>9&&sin(performance.now()/1000*.23+A.i*1.7)>.6)W.lk=2;else if(E.feed)W.lk=3;
 /* others in it (or it in them): they shift */W.ps=!ZLV.down(S)&&W.st!==6&&deep(A,A.x,A.z,A.a,E)>.02?.35:0;};
const brain=(A,E,dt)=>{const W=brainOf(A),S=A.S,k=A.kk;S.tv=0;S.hold=W.st&&W.st!==6?1:0;W.t+=dt;if((W.rt-=dt)<0){W.rt=rnd(.2,.34);react(A,E);}
 const is=ZLV.is(S),dn=ZLV.down(S);A.hpT=0;A.wT=0;let hy=0;
 if(W.st===1||W.st===4){if(is&&(dn||S.zs.e>.25)){ZLV.stop(S);A.v=0;W.t=min(W.t,1);}
  else if(W.st===1){if(is)ZLV.stop(S);const far=W.wk?.5:W.act||W.a!=null?.07:.25;if(stride(A,E,dt,W.wk?W.wx:W.x,W.wk?W.wz:W.z,far,W.v)){if(W.wk){W.wk=0;}else{A.v=0;W.st=W.a!=null||W.act?2:0;W.t=0;if(!W.st)quit(A);}}else if(W.bl>1.6||W.t>45){if(W.go==='flee')W.nx=1;quit(A,rnd(1,4));}
   if(W.go==='hand'&&!W.want)quit(A,1);}
  else{const P=W.pre;if(!P||W.t>40||W.ld.W.st!==1&&W.t>1.2||!P.W||P.away)quit(A,rnd(2,9));else stride(A,E,dt,P.x-sin(P.a)*.55*A.sc,P.z-cos(P.a)*.55*A.sc,.12,max(.25,hyp(P.x-A.x,P.z-A.z)*.9));}}
 else if(W.st===2){A.v=0;const e=W.a!=null?turn(A,W.a,dt,2.4):0;if(e<.07||W.t>3.5){W.t=0;W.s=0;if(!W.act)quit(A);else if(W.act==='dive'){leap(A,E,1);}else{W.st=3;W.w8=0;if(W.act!=='wait'){S.mh=W.mh??undefined;if(A.pal){const P=A.pal;if(P.W.st!==6)quit(A);else{DO(A,W.act,W.secs);DO(P,W.act,W.secs);}}else DO(A,W.act,W.secs);}}}}
 else if(W.st===3){A.v=0;if(W.act==='wait'){turn(A,Math.atan2(E.yx-A.x,E.yz-A.z),dt,1.6);W.fd=1;if(is&&is!=='greet'&&S.fed!==1)ZLV.stop(S);if(!is&&(W.w8-=dt)<0){W.w8=rnd(3,6);DO(A,'greet',rnd(2.5,4));}if(is===K[k].hand[0])W.t=0;if(!W.want||W.t>16||A.yd>3.6*max(1,A.sc)){W.fd=0;quit(A,2);}}
  else if(is===W.act){W.s=1;if(A.pal){/* they do it to each other: the sides fit */const q=S.zs,p=A.pal.S.zs;if(W.d){q.d=W.d;if(p.n===W.act)p.d=-W.d;}if(q.n===p.n){q.me=1;p.me=0;q.v=.9;p.v=.1;}}}else if(W.s||W.t>4)quit(A);}
 else if(W.st===6){A.v=0;const P=A.pal;if(!P||P.pal!==A||W.t>26){A.pal=null;W.st=0;W.nx=rnd(2,9);}else if(P.W.st===1){if(!is)hy=wrap(Math.atan2(P.x-A.x,P.z-A.z)-A.a);}}
 else{A.v=0;if(!is){W.nx-=dt*(1-.6*ZLV.W.night);if(W.nx<0&&ZLW.n!==ZLW.pf){ZLW.pf=ZLW.n;plan(A,E);}}else if(E.feed&&!W.fed0&&!dn){W.fed0=1;W.nx=min(W.nx,rnd(0,2));}if(!E.feed)W.fed0=0;}
 if(W.fd&&W.st!==3)W.fd=0;
 /* shifting out of each other's way */if(W.ps>0&&!A.pal){W.ps-=dt;const q=deep(A,A.x,A.z,A.a,E);if(q>.01){const m=min(q,.45*dt),x=A.x+_o[0]*m,z=A.z+_o[1]*m;if(E.free(x,z)){A.x=x;A.z=z;S.tv=max(S.tv,.3);}}}
 /* the head turns: to you, to people, to the one who comes */
 if(W.lk&&!(is&&HEAD[is])&&W.st!==1){const x=W.lk===1?E.yx:W.lk===2?E.vp[0]:E.fp[0],z=W.lk===1?E.yz:W.lk===2?E.vp[1]:E.fp[1];hy=wrap(Math.atan2(x-A.x,z-A.z)-A.a);if(abs(hy)>2)hy=0;A.hpT=W.lk===1&&A.yd<2.5?(k==='giraffe'?.5:-.12):0;}
 else if(!is&&W.st!==1){hy=.45*sin(S.T*.31+A.i*2)*ss_(sin(S.T*.17+A.i));}
 A.hyT=max(-1.05,min(1.05,hy));};
const ss_=x=>{x=max(0,min(1,(x+.2)/.6));return x*x*(3-2*x);},HEAD={graze:1,browse:1,eat:1,drink:1,sleep:1,nibble:1,scratch:1,roll:1,groomf:1,preen:1,flank:1,yawn:1,stretch:1,startle:1,necking:1,wrestle:1,doze:1,groom:1,lick:1,claws:1,pounce:1,tuck:1};ZLW.brain=brain;
/* into the pool and out of it, in a bow */
const leap=(A,E,inn)=>{const W=A.W;W.st=5;W.t=0;W.in=inn;W.fx=A.x;W.fz=A.z;W.h0=A.y;if(inn){const a=Math.atan2(A.x-E.c[0],A.z-E.c[1]);W.x=E.c[0]+sin(a)*2.7;W.z=E.c[1]+cos(a)*2.7;W.s=.27;}W.a=Math.atan2(W.x-A.x,W.z-A.z);ZLV.stop(A.S);};
const air=(A,E,dt)=>{const W=A.W,T=W.in?.75:.95,k=min(1,W.t/T);W.t+=dt;A.m='idle';A.v=0;A.a+=wrap(W.a-A.a)*min(1,dt*9);A.x=W.fx+(W.x-W.fx)*k;A.z=W.fz+(W.z-W.fz)*k;A.y=W.h0+(W.s-W.h0)*k+.85*sin(PI*k)*(W.in?.7:1);A.wT=k<1?1.1:0;A.hpT=W.in?-.3:-.2;A.S.hold=1;
 if(k>=1){if(W.in){const c=E.c;A.m='swim';A.qr=max(1,min(3.1,hyp(A.x-c[0],(A.z-c[1]-.35)/.92)));A.q=Math.atan2((A.z-c[1]-.35)/.92,A.x-c[0])*(A.i%2?-1:1);W.st=0;W.nx=rnd(35,110);splash(A,9);}else{A.y=.03;A.m='idle';W.st=0;W.nx=rnd(6,16);DO(A,'shake',1.4);}}};
const splash=(A,n)=>{if(A.S.wd>20)return;_f.copy(A.p).setLength(R+.40);for(let i=0;i<n;i++)ZLW.bit('drop',_f,2.4,.9,.022,.9);if(A.S.wd<14)shot(A.S,'props-splash',.10,1.5);};
/* ================= Bolon: the pens ================= */
const fmOf=ks=>{const S=bzpS();return S.fm||(S.fm={});};
const penOf=(H,ks)=>{let E=ZLW.pens[ks];if(E&&E.zoo===ZOO.herds)return E;const L=bzpFolk(ks),am=ks==='monkey'?0:(BPEN[ks].a[0]+BPEN[ks].a[1])/2*D,G=L.find(A=>A.H.free&&A.H.r0),Hq=G?G.H:H;
 E=ZLW.pens[ks]={zoo:ZOO.herds,ks,L,am,H:Hq,S:[],free:Hq.free,c:L[0].k==='penguin'?L[0].H.c:null,yx:0,yz:0,yd:1e9,vis:null,vp:[0,0],fp:[0,0],y:1,sw:0,feed:0,inside:0,hungry:0,vt:Math.random(),fm:()=>fmOf(ks)[ks]||0,
  any:o=>{const r=rnd(Hq.r0,Hq.r1),a=rnd(Hq.a0,Hq.a1);o[0]=sin(a)*r;o[1]=cos(a)*r;},mom:A=>L.find(C=>C.k===A.k&&C!==A&&!C.away),
  /* the free place at the pen's front nearest to x, z */front:(A,x,z,o)=>{const a0=Math.atan2(x,z),r0=Hq.r0+(A.k==='giraffe'?.6:.1)+(A.k==='jaguar'?1.2:0);for(let i=0;i<7;i++){const a=a0+wrap(max(-1,min(1,wrap(a0-am)))+am-a0)+(i&1?1:-1)*Math.ceil(i/2)*.075+rnd(-.03,.03),b=am+max(Hq.a0-am,min(Hq.a1-am,wrap(a-am))),r=r0+rnd(0,.9),X=sin(b)*r,Z=cos(b)*r;if(free(E,X,Z)&&deep(A,X,Z,b+PI,E)<=0){o[0]=X;o[1]=Z;return true;}}return false;}};
 for(const s of ZLW.SP[ks]||[]){if(s.skip)continue;const a=am+(s.a||0),q={...s,x:sin(a)*s.r,z:cos(a)*s.r};if(s.l){q.x+=cos(am)*s.l[0]+sin(am)*s.l[1];q.z+=-sin(am)*s.l[0]+cos(am)*s.l[1];}E.S.push(q);}
 L.forEach((A,i)=>{A.kk=A.k;A.kid=A.sc/(CRIT[A.k].sc||1)<.75;if(A.S)A.S.sm=A.kid;});return E;};
/* what's new for a pen: you, people, the keeper (three times a second) */
let yx=0,yz=0,yon=false,yt=0;const penTick=(E,dt)=>{E.yx=yx;E.yz=yz;if((E.vt-=dt)>0)return;E.vt=.35;E.yd=1e9;E.inside=0;if(yon){const r=hyp(yx,yz);if(E.ks==='monkey')E.yd=max(0,r-6.5);else{const a=wrap(Math.atan2(yx,yz)-E.am),w=(BPEN[E.ks].a[1]-BPEN[E.ks].a[0])/2*D,s=max(0,abs(a)-w)*r;E.yd=hyp(s,max(0,13.4-r,r-28.5));E.inside=E.yd<=.01?1:0;}}
  let n=0;for(const A of E.L){if(A.k==='penguin'&&A.m==='swim')n++;A.away=A.m==='swim'||A.m==='perch'||A.m==='hop'||A.m==='sit'||!!A.H.ctr;}E.sw=n;E.hungry=BZP.pn&&BZP.pn[E.ks]&&BZP.pn[E.ks].f<45?1:0;
  const F=DAY.feed;E.feed=F&&F.an===E.ks&&F.st<2&&F.p?1+F.st:0;if(E.feed){const[x,z]=bolXZ('zoo',_u.copy(F.p).normalize());E.fp[0]=x;E.fp[1]=z;}
  if((E.v2=(E.v2||0)-.35)<0){E.v2=1.2;E.vis=null;const r=E.ks==='monkey'?0:12;_v.copy(bolP('zoo',sin(E.am)*r,cos(E.am)*r,_v)).multiplyScalar(R);let b=E.ks==='monkey'?10:6;for(const N of PPL.L){if(!N.on||N.at!=='zoo'||N.staff||!N.p)continue;const d=N.p.distanceTo(_v);if(d<b){b=d;E.vis=N;}}if(E.vis){const[x,z]=bolXZ('zoo',_u.copy(E.vis.p).normalize());E.vp[0]=x;E.vp[1]=z;}}
  /* it gets to know you while you're about, quietly */if(E.yd<5&&LIV.you.loud<.5){const f=fmOf(E.ks);f[E.ks]=min(1,(f[E.ks]||0)+.35*.0012);}};
/* those that sit, perch, swim or stand in the round pond */
const face=(A,x,z)=>{bolP('zoo',x,z,_p).multiplyScalar(R+1).sub(A.p);const F=bolFrame('zoo');return Math.atan2(_p.dot(F.x),_p.dot(F.z));};
const perched=(A,E,dt,t,z1)=>{const W=brainOf(A),S=A.S,is=ZLV.is(S),a0=A.a,m0=A.m,Z=ZLV.W;S.tv=0;S.hold=0;if(is&&A.m==='perch')A.t=max(A.t,.4);if(Z.night>.5&&A.t<.1&&A.m==='perch'&&Math.random()<.9)A.t=rnd(5,12);if(is){A.jig=0;if(A.H.ctr)A.qv=0;}z1(A,dt,t);
 if(m0==='perch'&&A.m==='perch'){W.a=A.a!==a0?A.a:W.pa===undefined?a0:W.a;W.pa=1;A.a=a0+wrap(W.a-a0)*min(1,dt*3.2);}
 A.wT=A.m==='hop'?A.wT:0;A.fl=0;if(A.H.ctr)A.hpT=0;if(is){if(HEAD[is]){A.hyT=0;}A.hpT=0;}else A.hpT=max(-.3,min(.3,A.hpT));
 if((W.rt-=dt)<0){W.rt=rnd(.25,.4);const Y=LIV.you;W.lk=0;if(Y.on&&A.m!=='hop'){const d=A.p.distanceTo(Y.p);A.yd=d;const Q=K[A.k],want=likes(A.k,Y.hand);W.want=want&&d<9;if(d<7&&!(is==='sleep')){
    /* a bang beside it: up and away */if(d<(Y.loud>.6?2.6:Y.car?6:0)*Q.shy*2*(1-.7*E.fm())&&A.m==='perch'&&!W.want&&E.L.length>1)hopFrom(A,t);
    else if(want&&A.H.perch&&A.m==='perch'&&d>1.9&&!is)hopTo(A,t,Y.p,d);W.lk=want||sin(t*.33+A.i*2.3)>.35-.8*Q.cur*(1-d/7)?1:0;if(want&&!is&&d<3&&(W.w8-=.3)<0){W.w8=rnd(2,4);DO(A,A.k==='monkey'?'beg':'greet',rnd(2.5,4));}}}
   if(!is&&!W.lk&&(E.vis||E.feed)&&(W.nx-=.33)<0&&A.m!=='hop'){W.nx=rnd(9,26);const L=SHOW[S.kk]||SHOW[A.k],n=E.feed===2&&K[A.k].hand[0]==='eat'?'eat':L[Math.random()*L.length|0];W.a=E.feed?face(A,E.fp[0],E.fp[1]):face(A,E.vp[0],E.vp[1]);W.lk=E.feed?3:2;W.pa=1;if(S.no&&S.no[n]);else if(A.H.ctr&&n==='flag')for(const C of E.L)if(C.k==='flamingo'&&C.S&&!ZLV.is(C.S)&&Math.random()<.85)DO(C,'flag',rnd(6,8));else;else DO(A,n,0);}}
 if(W.lk&&!(is&&HEAD[is])&&A.m!=='hop'){const e=W.lk===1?faceY(A):W.lk===2?face(A,E.vp[0],E.vp[1]):face(A,E.fp[0],E.fp[1]),h=A.H.ctr?0:wrap(e-A.a);A.hyT=max(-1.05,min(1.05,h));if(abs(h)>1&&A.m==='perch')W.a=e;}
 /* a leap out of the water now and then */if(A.m==='swim'){W.nx-=dt;if(W.pj>0){W.pj=max(0,W.pj-dt);const q=1-W.pj/.7;A.y=.27+.50*sin(PI*q);A.pit=1.25+.9*cos(PI*q);if(!W.pj)splash(A,6);}else if((W.pn=(W.pn??rnd(4,20))-dt)<0){W.pn=rnd(9,30);W.pj=.7;splash(A,5);}
  if(W.nx<0&&!W.pj){W.nx=6;if(E.sw>2&&ZLW.pf!==ZLW.n){budget=20;const a=Math.atan2(A.x-E.c[0],A.z-E.c[1]);for(const o of[0,.3,-.3,.6]){const x=E.c[0]+sin(a+o)*4.85,z=E.c[1]+cos(a+o)*4.85;if(free(E,x,z)&&deep(A,x,z,a,E)<=0){W.x=x;W.z=z;W.s=.03;E.sw--;leap(A,E,0);break;}}}}}
 else if(A.m==='bath'){/* the capybaras: out of the bath after a while */if((W.nx-=dt)<-rnd(30,60)){A.m='idle';W.st=3;W.act=null;W.s=1;W.t=0;}}};
const faceY=A=>{const F=bolFrame('zoo');_p.copy(LIV.you.c).sub(A.p);return Math.atan2(_p.dot(F.x),_p.dot(F.z));};
const hop=(A,t,j)=>{const P=A.H.perch,d=P[j].distanceTo(A.p);A.to=j;A.m='hop';A.h0=t;A.hT=A.k==='parrot'?.8+d*.22:.45+d*.12;ZLV.stop(A.S);},taken=(A,j)=>{for(const C of A.H===ZLW.lh?ZLW.ll:(ZLW.lh=A.H,ZLW.ll=bzpFolk(A.H.ks||'monkey')))if(C!==A&&C.H===A.H&&(C.at===j||C.m==='hop'&&C.to===j))return true;return false;};
const hopTo=(A,t,p,d)=>{const P=A.H.perch,far=A.k==='parrot'?7:4.2;let b=-1,bd=d-.3;for(let j=0;j<P.length;j++){if(j===A.at||P[j].distanceTo(A.p)>far)continue;const q=P[j].distanceTo(p);if(q<bd&&!taken(A,j)){bd=q;b=j;}}if(b>=0)hop(A,t,b);},hopFrom=(A,t)=>{const P=A.H.perch,far=A.k==='parrot'?9:4.2,y=LIV.you.p;let b=-1,bd=A.p.distanceTo(y)+.3;for(let j=0;j<P.length;j++){const e=P[j].distanceTo(A.p);if(j===A.at||e>far||e<.4)continue;const q=P[j].distanceTo(y)-.3*e;if(q>bd&&!taken(A,j)){bd=q;b=j;}}if(b>=0)hop(A,t,b);};
/* ================= in the zoo's step ================= */
{const z1=zooStep;zooStep=function(A,dt,t){const S=A.S,ks=A.H.ks||'monkey';if(!S||!S.B||!BPEN[ks]||!fp||!K[A.k])return z1(A,dt,t);const E=penOf(A.H,ks),W=brainOf(A);S.kk=A.k==='parrot'?(['parrot','toucan','macaw'][A.i%3]==='toucan'?'toucan':'parrot'):A.k;
  const work=A.bz||A.ail||BZP.keep&&BZP.keep.A.H===A.H||BZP.meal&&BZP.meal.P[ks]&&!A.fed;
  if(work){if(W.st===5){A.y=.03;if(W.in||A.m==='swim')A.m='idle';}if(W.st)quit(A,2);S.hold=1;const is=ZLV.is(S);if(is&&(A.eat==null||is!=='eat'))ZLV.stop(S);
   /* caught: it eats as its kind does */if(A.eat!=null&&A.bz&&!is&&!S.q1&&!W.ea){W.ea=1;const n={llama:'graze',giraffe:'browse',capybara:'graze',tortoise:'graze'}[A.k]||'eat';if(ZLV.A[A.k==='parrot'?S.kk:A.k][n]){S.mh=n==='graze'?undefined:A.k==='giraffe'?3.2:undefined;ZLV.now(S,A.k==='parrot'?S.kk:A.k,n,A.k==='jaguar'?6:3.4);A.eat=max(A.eat,A.k==='jaguar'?5.6:3);}}if(A.eat==null)W.ea=0;z1(A,dt,t);if(A.eat!=null)A.hpT=0;return;}
  W.ea=0;if(W.st===5){air(A,E,dt);ease(A,dt);return;}
  if((A.m==='idle'||A.m==='go')&&!A.H.ctr&&K[A.k].run>0&&CRIT[A.k].v){A.t=9;A.pit=0;A.rol=0;A.jig=0;A.y=A.k==='capybara'?A.y:.03;brain(A,E,dt);A.m=A.v>.01?'go':'idle';if(A.k==='penguin'&&A.v>.01)A.wT=.35;ease(A,dt);return;}
  perched(A,E,dt,t,z1);};
const ease=(A,dt)=>{A.hy+=(A.hyT-A.hy)*min(1,dt*3);A.hp+=(A.hpT-A.hp)*min(1,dt*2.6);A.w+=(A.wT-A.w)*min(1,dt*7);};}
{const b0=bolZooTick;bolZooTick=function(dt,t){ZLW.n++;if(ZOO.P&&BZP.on&&fp){const Y=LIV.you;yon=Y.on;if((yt-=dt)<0||yon&&Y.v>.1){yt=.2;if(yon){const q=bolXZ('zoo',fp.p);yx=q[0];yz=q[1];}}for(const ks in ZLW.pens)if(ZLW.pens[ks].zoo===ZOO.herds)penTick(ZLW.pens[ks],dt);
   if(ZLW.fk!==ZOO.P){ZLW.fk=ZOO.P;ZLW.F=[];for(const q in ZOO.P){const{L,H}=ZOO.P[q];L.forEach((A,i)=>{ZLW.F.push({A,H,i,q});A.S.mx=H.mx[i];A.S.no=q==='toucan'?null:null;});}}
   for(const f of ZLW.F)f.A.S.wd=f.A.p.distanceTo(camera.position);}b0(dt,t);};}
/* ================= at home ================= the pens' own anim walks them; here they look, eat, drink, sleep, get to know you */
const SPH={bgllama:[{x:-1.75,z:-2.0,sx:-1.75,sz:-1.12,act:'browse',mh:.40},{x:1.9,z:-1.9,sx:1.22,sz:-1.22,act:'drink',mh:.40}]};
const homeStep=R0=>{const{k,g,L}=R0,n=performance.now()/1000,dt=min(.1,max(.001,n-(R0.zt||n)));R0.zt=n;const H=R0.o;if(!H)return;const Y=LIV.you,busy=typeof ZHERD!=='undefined'&&ZHERD.eats(H.userData.key);
 if((R0.yt=(R0.yt||0)-dt)<0){R0.yt=.12;g.updateWorldMatrix(true,false);R0.yd=1e9;if(Y.on){_p.copy(Y.p);g.worldToLocal(_p);R0.yx=_p.x;R0.yz=_p.z;R0.yd=hyp(_p.x,_p.z);}}
 const own=(H.userData.key&&state.items[H.userData.key]||{}),plain=!g.userData.no&&own.type==='bgllama',wd=R0.wd=g.getWorldPosition(_p).distanceTo(camera.position);
 for(let i=0;i<L.length;i++){const A=L[i],S=A.S;if(!S||!S.B)continue;A.i=i;A.kk=K[k]?k:null;if(!A.kk)continue;const W=brainOf(A),is=ZLV.is(S),d=A.yd=hyp((R0.yx||0)-A.x,(R0.yz||0)-A.z)+(R0.yd>1e8?1e9:0);S.wd=wd;S.kk=k;S.hold=busy?1:0;S.tv=0;
  if(k==='llama'){A.gz=0;if(is)A.t=max(A.t,.6);A.a+=0;if(!busy&&!is&&!A.go&&W.st===0&&A.t<.05&&plain&&Math.random()<.35*(1-.9*ZLV.W.night)){const s=SPH.bgllama[Math.random()*2|0];if(!L.some(C=>C!==A&&(C.W&&C.W.sp===s||hyp(C.x-s.sx,C.z-s.sz)<.9))){W.sp=s;W.st=1;W.t=0;A.tx=s.sx;A.tz=s.sz;A.go=1;A.t=0;}}
   if(W.sp){W.t+=dt;if(W.st===1&&!A.go){if(hyp(A.x-W.sp.sx,A.z-W.sp.sz)<.4){A.t=2;if(turn(A,Math.atan2(W.sp.x-A.x,W.sp.z-A.z),dt,2)<.1||W.t>25){W.st=3;W.s=0;W.t=0;S.mh=W.sp.mh/(A.sc||1);DO(A,W.sp.act,rnd(9,18));}}else{W.sp=null;W.st=0;}}else if(W.st===3){A.t=max(A.t,.6);if(is===W.sp.act)W.s=1;else if(W.s||W.t>3){W.sp=null;W.st=0;}}if(W.t>40||busy){W.sp=null;W.st=0;}}}
  /* you */const want=Y.on&&!Y.car&&likes(k,Y.hand)&&d<4.5;W.want=want;const see=d<4.2&&!busy&&!(is&&HEAD[is])&&(want||sin(n*.31+i*2.1)>.2-d*.05);
  if(see&&!(A.v>.05)){const e=wrap(Math.atan2(R0.yx-A.x,R0.yz-A.z)-A.a);if(abs(e)<1.6||want){W.hy=max(-1,min(1,e));if(want&&!is&&abs(e)>.5&&(k==='llama'||k==='parrot'&&A.k>=1)){A.a+=wrap(e)*min(1,dt*2);if(k==='llama')A.t=max(A.t,.5);}}}else W.hy=0;W.hw=(W.hw||0)+((see?1:0)-(W.hw||0))*min(1,dt*3);A.hy=(A.hy||0)*(1-W.hw)+(W.hk=(W.hk||0)+((W.hy||0)-(W.hk||0))*min(1,dt*4))*W.hw;if(is){A.hp=0;if(k==='parrot'&&A.k>=1)A.w=0;if(HEAD[is])A.hy*=.2;}W.fd=want&&d<2.9?1:0;}};
{const h0=mgHerd;mgHerd=function(g,k,L){const up=h0(g,k,L),R0={k,g,L,n:0,o:null,yd:1e9};for(const A of L)if(A.S){A.S.sm=(A.sc||1)<.7;}return function(){if(R0.n++%16===0){R0.o=zRoot(g);ZLW.at=performance.now()/1000;if(R0.o&&!ZLW.homes.includes(R0))ZLW.homes.push(R0);}R0.ln=performance.now()/1000;if(R0.o&&K[k])homeStep(R0);return up();};};}
/* ================= every frame, on LIV's tick ================= */
let wt=0;{const t0=LIV.tick;LIV.tick=function(dt){t0(dt);bitTick(min(dt,.05));if((wt-=dt)<0){wt=.5;const Z=ZLV.W,home=!BOL.on,s=THREE.MathUtils.smoothstep,dk=LIT.dayK??1;Z.night=1-s(dk,.14,.34);const on=home&&WX&&WX.on;Z.rain=on?min(1,(WX.rain||0)*1.4):0;Z.snow=on?min(1,WX.snow||0):0;Z.cold=Z.snow;Z.hot=(1-Z.rain)*(1-Z.snow)*s(dk,.80,1)*.6;const n=performance.now()/1000;if(ZLW.homes.length)ZLW.homes=ZLW.homes.filter(R0=>R0.o&&R0.o.parent&&n-R0.ln<4);ZLW.hf=null;}};}
/* ================= solid ================= */
const MXF=(B,mx)=>{B.mx=mx;const e=mx.elements;B.p.set(e[12],e[13],e[14]);B.f.set(e[8],e[9],e[10]);B.s=B.f.length();if(!(B.s>1e-4))return false;B.f.divideScalar(B.s);return true;};
LIV.add({k:'zoo',on:()=>!!(BOL.on&&BOL.done&&!BOL.warm&&ZOO.P&&ZLW.F&&BZP.on),n:()=>ZLW.F.length,pos(i,v){const e=ZLW.F[i].H.mx[ZLW.F[i].i].elements;v.set(e[12],e[13],e[14]);return e[0]||e[5]?undefined:false;},at(i,B){const f=ZLW.F[i];if(!f)return false;B.b=f;return MXF(B,f.H.mx[f.i]);},limbs(i,B){B.rig=B.b.H.B[B.b.i];return ZLV.SEG[ZLV.kind(B.b.q)];},hit(i){const f=ZLW.F[i];if(f)scare(f.A,ZLW.pens[f.A.H.ks||'monkey']);}});
const HF=()=>{if(ZLW.hf)return ZLW.hf;const F=ZLW.hf=[];for(const R0 of ZLW.homes)if(K[R0.k])for(const A of R0.L)if(A.S&&A.S.B&&A.S.mx)F.push({A,R0,q:A.S.q});return F;};
LIV.add({k:'zoohome',on:()=>ZLW.homes.length>0,n:()=>HF().length,pos(i,v){const f=HF()[i];if(!f)return false;v.setFromMatrixPosition(f.R0.g.matrixWorld);},at(i,B){const f=HF()[i];if(!f||!f.R0.g.parent)return false;B.b=f;return MXF(B,f.A.S.mx);},limbs(i,B){B.rig=B.b.A.S.B;return ZLV.SEG[ZLV.kind(B.b.q)];},hit(i){const f=HF()[i];if(f){const S=f.A.S;ZLV.now(S,S.q,'startle',1.2);}}});
/* struck: up it jumps, shouts, runs; nobody dies */
const scare=(A,E)=>{const S=A.S;if(!S||A.bz)return;const k=S.kk||A.k;ZLV.now(S,k,'startle',ZLV.A[k].startle.T);const f=fmOf(E.ks);f[E.ks]=max(0,(f[E.ks]||0)-.15);const t=BZP.t;setTimeout(()=>{if(A.bz)return;if(A.m==='perch'){hopFrom(A,BZP.t);return;}if(A.m==='idle'||A.m==='go')for(const C of E.L)if((C===A||hyp(C.x-A.x,C.z-A.z)<3&&K[C.k].shy>.2)&&!C.bz&&(C.m==='idle'||C.m==='go')&&!C.H.ctr&&C.W&&C.W.st!==5)flee(C,E,1);},A.k==='tortoise'?0:700);};ZLW.scare=scare;
/* the body and the matrix of each, for all this: noted as they're posed and set */
{const z0=CRK.zoo;CRK.zoo=function(k,S,B,dt){S.B=B;B.S=S;S.q=k;return z0(k,S,B,dt);};if(z0.bzp)CRK.zoo.bzp=1;}
{const h0=CRK.herd;CRK.herd=function(Kd,n,parent){const H=h0(Kd,n,parent);if(/^z_/.test(Kd.id)&&parent&&parent!==BOL.g){const s0=H.set;H.wm=[...Array(n)].map(()=>new THREE.Matrix4());H.set=(i,mx)=>{s0(i,mx);H.wm[i].multiplyMatrices(parent.matrixWorld,mx);const S=H.B[i].S;if(S)S.mx=H.wm[i];};}return H;};}
/* ================= feeding by hand ================= */
const NM={llama:'Llama',giraffe:'Giraffe',jaguar:'Jaguar',capybara:'Capybara',tortoise:'Tortoise',penguin:'Penguin',booby:'Booby',condor:'Condor',flamingo:'Flamingo',parrot:'Parrot',toucan:'Toucan',monkey:'Monkey'};
ZLW.reach=()=>{const Y=LIV.you;if(!Y.on||Y.car||!fp||fp.sit||fp.inRocket||dlg||!Y.hand)return null;let b=null,bd=9;const go=(A,E,k,mx,home)=>{const W=A.W,S=A.S;if(!W||!likes(k,Y.hand)||!mx||S.wd>14)return;const is=ZLV.is(S);if(is===K[k].hand[0]&&S.fed===1||is==='sleep'||A.bz)return;const M=ZLV.MOUTH[k],p=M?bone(S,M[0],M.length>3?M.slice(1,4):null,_f):bone(S,'Head',null,_f);if(!p)return;const d=p.distanceTo(_p.copy(Y.c));let lim=home?2.6:k==='giraffe'?2.9:A.away||A.H&&A.H.perch?2.5:1.9;if(d<lim&&_p.sub(p).negate().normalize().dot(fp.f)>-.25&&d<bd){bd=d;b={A,E,k,home};}};
 if(BOL.on&&ZLW.F){for(const f of ZLW.F)if(f.A.S.wd<9)go(f.A,ZLW.pens[f.A.H.ks||'monkey'],f.A.k,f.A.S.mx,0);}else for(const R0 of ZLW.homes)if(R0.yd<6)for(const A of R0.L)if(A.S)go(A,null,R0.k,A.S.mx,1);return b;};
ZLW.give=q=>{const{A,E,k}=q,S=A.S,h=LIV.you.hand;if(!likes(k,h)||!(bagN(h)>0))return false;if(!CREATIVE){if((profile.res[h]||0)>0)profile.res[h]--;else needPay({[h]:1});}
 const kk=S.kk||k,[n,mh]=K[k].hand,T=k==='jaguar'||k==='condor'?14:k==='parrot'||k==='monkey'?9:k==='penguin'||k==='booby'?4.2:7;S.mh=mh!=null?mh/(A.sc||1):undefined;S.fed=1;ZLV.now(S,kk,n,T);S.fed=1;if(A.W){A.W.t=0;A.W.hf=1;}if(E){const f=fmOf(E.ks);f[E.ks]=min(1,(f[E.ks]||0)+.06);const P=bzpPen(E.ks);P[0]=min(100,P[0]+4);}shot(S,'impact-light-soft',.25,1.4);saveProfile();hotSig='';renderHot();return true;};
{const r0=bolReach;bolReach=function(){const q=r0();if(q&&q.k!=='bzp'||BRC.on)return q;const f=BOL.on&&!BZP.act&&ZLW.reach();return f?{k:'zlw',t:NM[f.A.S.kk||f.k],s:'Feed',f}:q;};const u0=bolUse;bolUse=function(){const q=bolReach();if(q&&q.k==='zlw'){ZLW.give(q.f);return true;}return u0();};
 const f0=fpInteract;fpInteract=function(how){if(how!=='click'&&!BOL.on&&!mousePanel()&&!VIT.down){const q=ZLW.reach();if(q){ZLW.give(q);return;}}return f0(how);};
 const p0=updateBpTip0;updateBpTip0=function(el){p0(el);if(BOL.on||mousePanel())return;const q=ZLW.homes.length&&ZLW.reach();if(!q)return;const h=`<b>${NM[q.k]}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Feed</span></div>`;if(el.innerHTML!==h)el.innerHTML=h;el.classList.add('on');};}
}
