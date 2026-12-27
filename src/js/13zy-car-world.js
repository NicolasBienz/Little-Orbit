/* ---------- the car: what the world does to it, and it to the world (13zy-car-world) ----------
   Grip: CAR.gk 0..1, by the ground under it (GRIP; GND.k is worked out in 13zy-car-games): the drive's own step uses it for steering, brakes and gas, so it slides on snow and wet stone.
   Dirt: rec.dt = [mud 0..1, slush 0..1], shown by the car's own shader (dress(): the uniforms uDt mud slush wet, C.dirt) low down and behind the wheels first. From driving on grass, earth, sand, snow; off again by rain, deep water, and the water shot (12y: wgSplash close to it).
   Weather: the wipers (C.set wip) and drops on the glass (uRn: how much, the wipers' way, their direction, clock), never under a roof. Exhaust: puffs from the pipes, thick ones when it's cold.
   Nobody is run over: BEINGS() = who walks about here (marmot, alien, monkey, Pip, people), each {k,p(),set(d),o,y}; whoever is in its way hops aside (hopTick), over the car if there's no room. The arc is added right before drawing (lightTick), after they were placed.
   The horn: honked(). C held: look back, only through his own eyes. */
{
const V=()=>new THREE.Vector3(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_up=V(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ez=(a,b,r)=>a+(b-a)*Math.min(1,r);
const guard=(n,f)=>{let bad=0;return(...a)=>{if(bad>20)return;try{return f(...a);}catch(e){if(!bad++)console.error('car life: '+n,e);}};};
const wx=()=>typeof WX!=='undefined'&&WX.on?WX:null,own=()=>CAR.on&&CAR.on.ph==='drive';
/* ================= grip ================= */
const GRIP={hard:1,grass:.92,sand:.78,snow:.40,wet:.80};
const gripNow=()=>{let k=GRIP[GND.k]??1;const w=wx();if(w&&w.wet>.3&&(GND.k==='hard'||GND.k==='grass')&&!inside)k*=1-.30*cl((w.wet-.3)/.5,0,1);return k;};
CAR.gk=1;
/* ================= dirt, and rain on the glass: added to the car's own shader ================= */
const DIRT=`uniform vec3 uDt;
float cdF(vec3 p){return carN(p*7.)*.45+carN(p*19.)*.33+carN(p*53.)*.22;}
/* how covered this spot is: from the sills up, more round the wheels and at the back */
vec2 cdA(float k,vec3 p,float wh){float n=cdF(p+vec3(3.1,0.,7.7)),a=min(length(vec2(p.y-.32,p.z-1.175)),length(vec2(p.y-.32,p.z+1.175))),h=wh>.5?.95:max(1.-p.y/1.15,1.10-a*1.25)+.30*smoothstep(-1.2,-2.0,p.z),q=k*1.5*h;
 /* a film that thins out upwards, and splashes in it: small ones further up */return vec2(smoothstep(.02,1.05,q+(n-.5)*.35)*step(.004,k),smoothstep(.0,.10,q-.42+(n-.62)*1.1+.30*(smoothstep(.70,.82,carN(p*43.))*smoothstep(.1,.5,q))));}
`,DROPS=`uniform vec4 uRn;
float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* drops on the glass: they land, swell, a few run down; the wipers take them along where they go */
vec2 rnDrop(vec3 p,vec3 L,vec3 Q){vec2 s=vec2(p.x,p.z>.2?length(p.yz-vec2(1.,.52)):p.y)*vec2(1.,1.);if(p.z>-1.&&p.z<.2)s.x=p.z;float r=0.,hi=0.,w=0.;
 if(p.z>.2){for(int i=0;i<2;i++){vec3 c=i==0?L:Q;vec2 d=vec2(c.x-p.x,length(p.yz-c.yz));float l=length(d),a=atan(d.y,d.x)/1.62;if(l<.39&&l>.13&&a>0.&&a<1.){float ph=uRn.y,t=uRn.z>0.?(a<ph?ph-a:ph+a):(a>ph?a-ph:2.-ph-a);w=max(w,1.-smoothstep(.0,1.7,t));}}}
 for(int i=0;i<2;i++){float g=i==0?46.:25.;vec2 q=s*g+float(i)*3.7;float id=floor(q.x),sp=i==0?0.:.35+.9*rh(vec2(id,4.));q.y+=uRn.w*sp;vec2 c=floor(q),f=fract(q)-.5;float n=rh(c),u=fract(n*7.3+uRn.w*(.25+.3*n)),o=step(1.-uRn.x*(i==0?.85:.4),rh(c+9.))*(1.-w);vec2 e=f-(vec2(rh(c+2.),rh(c+5.))-.5)*.5;float R=(.16+.2*n)*smoothstep(0.,.12,u)*(1.-smoothstep(.8,1.,u)*.6),d=length(e*vec2(1.,i==0?1.:.7));float m=o*smoothstep(R,R*.72,d);r=max(r,m);hi=max(hi,m*smoothstep(R*.45,.0,length(e-vec2(-.3,.32)*R)));}
 return vec2(r,hi);}
`;
const dress=(m,C,glass)=>{const b=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=(sh,r)=>{b.call(m,sh,r);sh.uniforms.uDt={value:C.dirt};sh.uniforms.uRn={value:C.drops};
  const f0=sh.fragmentShader;
  if(!glass)sh.fragmentShader=f0.replace('void main() {',DIRT+'void main() {').replace('#include <normal_fragment_begin>',`float wh=step(length(vOp.yz),.34)*step(abs(vOp.x),.13);if((vCv<.5||wh>.5)&&uDt.x+uDt.y>.004){float n=carN(vOp*31.),z=uDt.z;vec2 m=cdA(uDt.x,vOp,wh),s=cdA(uDt.y*.95,vOp.zyx+vec3(4.,0.,1.),wh);
 /* dust when it's dry, mud when it's wet */float f=m.x*mix(.80,.62,z),q=m.y*mix(.38,.96,z);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.330,.215,.115),vec3(.150,.090,.042),z),f);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.215,.135,.068),vec3(.090,.050,.023),z)*(.8+.4*n),q);
 float w=max(s.x*.55,s.y*.92);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.60,.66,.74),vec3(.90,.93,.97),n),w);float c=max(max(f,q),w);roughnessFactor=mix(roughnessFactor,.95-.42*z*q,c);metalnessFactor*=1.-c;}
#include <normal_fragment_begin>`);
  else sh.fragmentShader=f0.replace('void main() {',DROPS+'void main() {').replace('#include <normal_fragment_begin>',`if(uRn.x>.01){vec2 q=rnDrop(vOp,vec3(${CARM.wip.l.join()}),vec3(${CARM.wip.r.join()}));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.22,.33,.43),vec3(1.05),q.y),q.x);diffuseColor.a=max(diffuseColor.a,q.x*(.50+.5*q.y));}
#include <normal_fragment_begin>`);
  if(sh.fragmentShader===f0&&!window._cdE){window._cdE=1;console.error('car life: its shader has changed');}};
 m.customProgramCacheKey=()=>k.call(m)+(glass?'r':'d');m.needsUpdate=true;};
const fit=(g,C)=>{if(!C.real||C.dirtOn)return;let n=0;const E=C.lod;for(const o of g.children)if(o.isMesh&&(o.name==='car'||o.name==='car_glass')&&o.material.onBeforeCompile){dress(o.material,C,o.name==='car_glass');n++;}if(n)C.dirtOn=1;};
{const m0=carModel;carModel=function(look){const g=m0(look),C=g.userData.car;if(!C)return g;C.dirt=new THREE.Vector3();C.drops=new THREE.Vector4();const s0=C.set;C.set=o=>{s0(o);if(!C.dirtOn)fit(g,C);};fit(g,C);return g;};}
/* for other players: carPack's text also tells what the car looks like and how dirty it is, after a '~'; carUnpack puts it in P.look and P.dt, only words and numbers a look can have (draw it with carModel(styLook(ITEM_BY.beetle,{lk:P.look}))) */
const LKS='spqdwyrvoti';
{const p0=carPack,u0=carUnpack;carPack=()=>{const t=p0();if(t===null)return t;const r=CAR.on.rec||{},L=[];for(const k of LKS){const v=r.lk&&r.lk[k];if(/^[a-z0-9]{1,8}$/i.test(v||''))L.push(k+v);}const d=(r.dt||[0,0]).map(v=>Math.round(cl(v,0,1)*9)).join('');const[a,u]=t.split('~');/* the look second, the add-ons (13zy-car-upgrades) third */return a+'~'+d+(L.length?'.'+L.join('.'):'')+(u?'~'+u:'');};
 carUnpack=(t,P,k)=>{const[a,b='',c]=String(t||'').split('~');P=u0(c?a+'~'+c:a,P,k);if(!P)return P;const m=/^(\d)(\d)((?:\.[a-z0-9]{2,9}){0,11})$/i.exec(b);if(m){P.dt=[m[1]/9,m[2]/9];P.look={};for(const q of m[3].split('.'))if(q&&LKS.includes(q[0]))P.look[q[0]]=q.slice(1);}return P;};}
const isCar=r=>!!r&&r.type==='beetle',look=(o,r)=>{const C=o&&o.userData.car;if(C&&C.dirt)C.dirt.set(r.dt?r.dt[0]:0,r.dt?r.dt[1]:0,C.dirt.z);};
{const a0=addObj;addObj=function(kind,key,rec){a0(kind,key,rec);if(kind==='items'&&isCar(rec))look(objs.items.get(key),rec);};}
const add=(r,m,s)=>{const D=r.dt||(r.dt=[0,0]);D[0]=cl(+(D[0]+m).toFixed(4),0,1);D[1]=cl(+(D[1]+s).toFixed(4),0,1);if(!D[0]&&!D[1])delete r.dt;};
/* driving through it: how much a metre brings, and up to where */
const SOIL={grass:[.0011,.42],sand:[.0022,.70],wet:[-.004,0]};
let inside=false,rT=0,wT=0,wK=0,wD=1,rn=0,ex=0,sq=0;
const dirtTick=dt=>{const Q=CAR.on;if(!own())return;const r=Q.rec,w=wx(),wet=w&&!inside?cl(w.wet,0,1):0,sp=Math.hypot(CAR.v,CAR.u)*dt*(CAR.on4>1?1:0)*(1+2.5*CAR.slip);
 if(CAR.wet>.4)add(r,-dt*.30,-dt*.40);else if(sp>0){if(GND.k==='snow')add(r,0,sp*.0030);else{const S=SOIL[GND.k];if(S){const top=Math.min(1,S[1]+wet*.6),D=r.dt?r.dt[0]:0;if(S[0]<0)add(r,sp*S[0],sp*S[0]);else if(D<top)add(r,sp*S[0]*(1+3*wet),0);}}}
 look(Q.o,r);};
/* rain on any car standing about: once a second */
const rainTick=dt=>{if((rT-=dt)>0)return;rT=1;const w=wx(),k=w&&w.rain>.15?w.rain:0;for(const[key,o]of objs.items){const r=state.items[key];if(!isCar(r))continue;const C=o.userData.car;if(!C||!C.dirt)continue;const over=typeof cvOver==='function'&&cvOver(o.position)>1.2;C.dirt.z=k&&!over?1:w&&!over?cl(w.wet,0,1):Math.max(0,C.dirt.z-.05);if(key!==CAR.me||!CAR.on){if(k&&!over&&r.dt)add(r,-.011*k,-.02*k);C.drops.x=over||!w?0:ez(C.drops.x,cl(w.rain*1.2,0,1),.4);}look(o,r);}};
/* the water shot washes it */
const wash=(p,big)=>{for(const[key,o]of objs.items){const r=state.items[key];if(!isCar(r)||!r.dt||o.position.distanceToSquared(p)>6.5)continue;add(r,big?-.16:-.07,big?-.22:-.10);const C=o.userData.car;if(C&&C.dirt)C.dirt.z=1;look(o,r);if(!r.dt){_up.copy(o.position).normalize();for(let i=0;i<5;i++)lwPuff(_a.copy(o.position).addScaledVector(_up,.5+Math.random()).clone(),_up.clone(),_b.randomDirection().multiplyScalar(1.4).clone(),.10);try{sample('shimmer-short-soft',{g:.22});}catch(e){}}return;}};
{const w0=wgSplash;wgSplash=function(p,n,big){w0(p,n,big);wash(p,big);};}
/* ================= wipers, exhaust ================= */
const roofT={t:0};
const weatherTick=dt=>{const Q=CAR.on;if(!own())return;const w=wx(),C=Q.C;if((roofT.t-=dt)<0){roofT.t=.25;inside=typeof cvOver==='function'&&cvOver(Q.o.position)>1.2;if(!inside&&CAR.under)inside=CAR.under();}
 const fallK=w&&!inside?Math.max(w.rain,w.snow*.7):0,run=fallK>.12;rn=ez(rn,w&&!inside?cl(w.rain*1.2,0,1):0,dt*(inside?1.2:.8));
 if(run||wK>0){const s=(run?1.5+1.6*fallK:1.6)*dt,a=wK;wK+=wD*s;if(wK>=1){wK=1;wD=-1;squeak();}else if(wK<=0){wK=0;wD=1;if(run)squeak();}if(a!==wK)C.set({wip:(1-Math.cos(wK*Math.PI))/2});}
 wT=(wT+dt)%500;if(C.drops)C.drops.set(rn,(1-Math.cos(wK*Math.PI))/2,wD,wT);
 /* its breath: always a little, clouds of it in the cold */const S=typeof SSN!=='undefined'&&SSN.S,cold=(S&&S.key==='winter')||GND.k==='snow'||w&&w.snow>.2?1:0;if(CAR.wet<.3&&(ex-=dt*(1+3*CAR.thr*(1-cl(Math.abs(CAR.v)/7,0,1))+cold*2.2))<0){ex=.62;_a.set(...CARM.pipe[Math.random()<.5?0:1]).applyQuaternion(Q.o.quaternion).add(Q.o.position);const A=CAR.api;lwPuff(_a.clone(),A.U,_d.copy(A.F).multiplyScalar(-1.1+CAR.v*.25).addScaledVector(A.U,.35+.3*cold).clone(),(.045+.05*cold)*(1+.6*CAR.thr));}};
const squeak=()=>{if(++sq%2)try{sample('foley-glass-slide',{g:fp&&fp.tp?.025:.05,rate:1.25+Math.random()*.1,dur:.32});}catch(e){}};
/* ================= who is in the way ================= */
const L=[],HOP=new Map(),gy=d=>fpGround(d,CAR.y+.6,.8);
const add1=(k,p,set,o,y)=>{L.push({k,p,set,o,y});};
const BEINGS=()=>{L.length=0;const on=o=>o&&o.visible&&o.parent;
 if(MARMOT.g&&MARMOT.p&&on(MARMOT.g)&&PET.carry!=='marmot'&&!compWith('marmot'))add1('marmot',MARMOT.p,d=>{MARMOT.p.copy(d);MARMOT.goal=null;MARMOT.y=gy(d);MARMOT.t=2.5;},MARMOT.g);
 if(alienP&&alien&&alien.visible&&PET.carry!=='alien'&&!compWith('alien'))add1('alien',alienP,d=>{alienP.copy(d);SQ.dart=null;SQ.mode='stand';SQ.t=1.4;SQ.last=null;},alien);
 if(MONKEY.p&&on(MONKEY.g))add1('monkey',MONKEY.p,d=>{MONKEY.p.copy(d);MONKEY.walk=false;MONKEY.t=2.2;},MONKEY.g);
 if(typeof PIPY!=='undefined'&&PIP.on&&PIPY.P)add1('pip',PIPY.d,d=>PIPY.d.copy(d),PIPY.P.g);if(typeof PIPV!=='undefined'&&PIPV.on&&PIPV.P)add1('pipv',PIPV.d,d=>PIPV.d.copy(d),PIPV.P.g);
 const folk=S=>{for(const N of S)if(N.p&&(N.on===undefined||N.on)&&!N.seat)add1(N,N.p,d=>{const l=N.p.length();N.p.copy(d).multiplyScalar(l>2?l:1);},null);};if(BOL.on)folk(PPL.L);else if(NCP.on)folk(NCP.L);/* what crosses the road (13zy-car-scenic) */if(CAR.walk)for(const D of CAR.walk)add1(D,D.p,D.set,D.o);if(CAR.lift)add1(CAR.lift,CAR.lift.p,CAR.lift.set,CAR.lift.o);return L;};
const free=d=>waterDist(d)>.35&&Math.abs(gy(d)-CAR.y)<1.2&&!(CAR.api.near(()=>fpBlocked(d,gy(d)))>0);
const at=(x,z,o)=>CAR.api.dirAt(x,z,o);
const jump=(B,to,h,T)=>{HOP.set(B.k,{t:0,T,a:B.p.clone().normalize(),b:to.clone(),h,o:B.o});if(B.o&&hearK(B.o.position,14)>.02)busIn('npc',()=>sample(h>1?'whoosh-medium-soft':'whoosh-fast-soft',{g:.16,rate:1.2+Math.random()*.3}));};
let hc=0;const hopLook=dt=>{if(!own()||CAR.wet>.5)return;const v=CAR.v,sp=Math.abs(v);if(sp<.7||(hc-=dt)>0)return;hc=.05;const A=CAR.api,s=Math.sign(v),kap=cl(CAR.w/(v||1),-.5,.5),reach=2.1+sp*.45;
 for(const B of BEINGS()){if(HOP.has(B.k))continue;_a.copy(B.p).normalize();const c=_a.dot(A.U);if(c<.6)continue;_b.copy(_a).multiplyScalar(R/c).addScaledVector(A.U,-R);const z=_b.dot(A.F)*s;if(z<-1.9||z>reach)continue;const x=_b.dot(A.X)-.5*kap*z*z*s;if(Math.abs(x)>1.12)continue;
  const side=Math.sign(x)||1,z0=_b.dot(A.F);let ok=0;for(const[q,e]of[[side,1.75],[side,2.4],[-side,1.75],[-side,2.4]]){at(q*e+.5*kap*z*z*s,z0+s*.35,_c);if(free(_c)){jump(B,_c,q===side?.55:.95,.42);ok=1;break;}}
  if(!ok){/* no room beside it: over the top */for(const e of[-3.2,-4.2,-5.4]){at(0,s*e,_c);if(free(_c)){jump(B,_c,2.5,.8);ok=1;break;}}if(!ok)jump(B,_a,2.6,Math.max(.8,3.6/sp));}}};
const hopTick=dt=>{if(!HOP.size)return;const S=BEINGS();for(const[k,H]of HOP){const B=S.find(b=>b.k===k);H.t+=dt;const u=Math.min(1,H.t/H.T);if(B){_a.copy(H.a).lerp(H.b,u*(2-u)).normalize();B.set(_a);}if(!B||u>=1){HOP.delete(k);if(k.hopY)k.hopY=0;}else{H.lift=H.h*4*u*(1-u);if(typeof k==='object')k.hopY=H.lift;}}};
/* people (Bolon, the city) share one drawing: their height goes into their own row's matrix */
{const m0=pplMat;pplMat=function(N){const m=m0(N);if(N.hopY>0){_up.copy(N.p).normalize().multiplyScalar(N.hopY);m.elements[12]+=_up.x;m.elements[13]+=_up.y;m.elements[14]+=_up.z;}return m;};}
const liftAll=()=>{for(const H of HOP.values())if(H.o&&H.lift>0)H.o.position.addScaledVector(_up.copy(H.o.position).normalize(),H.lift);};
/* ================= the horn ================= */
let hq=0;const animalOf=o=>{const u=o.userData;return u.an||u.A||null;};
const honked=()=>{const t=performance.now()/1000;if(!CAR.on||t-hq<.9)return;hq=t;const me=CAR.on.o.position,far=11;
 for(const B of BEINGS()){const p=_a.copy(B.p).normalize().multiplyScalar(R+CAR.y);if(p.distanceTo(me)>far||HOP.has(B.k))continue;const f=me.clone().sub(p).normalize();
  if(B.k==='alien'){AP.wave=1.8;AP.waveCd=8;SQ.mode='stand';SQ.t=2;SQ.dart=null;jump(B,B.p.clone().normalize(),.30,.34);}
  else if(B.k==='marmot'){MARMOT.goal=null;MARMOT.t=4;MARMOT.f.copy(f);jump(B,B.p.clone().normalize(),.42,.36);if(!MARMOT.sing&&Math.random()<.6)setTimeout(()=>{if(!MARMOT.sing&&CAR.on)swissYodel(1);},450);}
  else if(B.k==='monkey'){MONKEY.walk=false;MONKEY.t=2.5;MONKEY.f.copy(f).addScaledVector(MONKEY.p,-f.dot(MONKEY.p)).normalize();jump(B,B.p.clone().normalize(),.16,.3);}
  else if(B.k==='pip'){if(!PIPY.busy){PIPY.busy={act:'wave',T:2.6};PIPY.say=2.6;}}
  else if(B.o)jump(B,B.p.clone().normalize(),.2,.32);
  else if(typeof B.k==='object')B.k.look=me.clone();}
 for(const[key,o]of objs.items){if(o.position.distanceToSquared(me)>far*far)continue;const A=animalOf(o);if(A&&typeof A.joy==='number'){A.joy=Math.max(A.joy,.9+Math.random()*.5);A.vo=Math.min(A.vo??9,.1+Math.random()*1.2);if(typeof AN!=='undefined')AN.next=0;}}};
{const h0=carHorn;carHorn=function(on){h0(on);if(on)honk();};}const honk=guard('horn',honked);
/* bumping an animal's stall: it hops and has its say */
/* what stands beside a road is made of rubber: it swings and stands again. Trees shake */
const RUB=/^(road(sign|light|block)|racegate|racestart|lamp)$/,SWG=new Map(),_q=new THREE.Quaternion();
const swing=(o,k)=>{const f=_a.copy(CAR.api.F).multiplyScalar(Math.sign(CAR.v0||CAR.v)||1),u=_b.copy(o.position).normalize(),ax=u.clone().cross(f.addScaledVector(u,-f.dot(u))).normalize(),W=SWG.get(o);SWG.set(o,{t:0,k:Math.min(.8,.16+k*.8),ax,q:W?W.q:o.quaternion.clone()});};
const swingTick=dt=>{for(const[o,W]of SWG){W.t+=dt;if(W.t>2.4||!o.parent){o.quaternion.copy(W.q);SWG.delete(o);continue;}o.quaternion.copy(W.q).premultiply(_q.setFromAxisAngle(W.ax,W.k*Math.exp(-W.t*2.2)*Math.sin(W.t*11)));}};
let hitN=0;const hitTick=dt=>{if(SWG.size)swingTick(dt);const n=CAR.hit.n||0;if(n===hitN){CAR.v0=CAR.v;return;}hitN=n;if(!CAR.on||!n)return;let nb=null,nd=7.5;for(const[key,o]of objs.items){const l=o.position.distanceToSquared(CAR.on.o.position);if(l>9)continue;const ty=state.items[key]?.type;if((RUB.test(ty)||ty==='pine')&&l<nd){nd=l;nb=[key,o,ty];}const A=animalOf(o);if(A&&typeof A.joy==='number'){A.joy=1.3;A.vo=0;if(typeof AN!=='undefined')AN.next=0;}}if(nb){if(nb[2]==='pine'){const e=CTW.L.get(nb[0])||[...CTW.L.values()].find(e=>e.o===nb[1]);if(e){ctShake(e,.4+.6*CAR.hit.k,CAR.api.F);ctRustle(e,.8);ctShed(e,Math.round(3+8*CAR.hit.k));}}else swing(nb[1],CAR.hit.k);}};
/* ================= trees between the camera and the car let you see it ================= */
const _sz=new THREE.Vector2(),seeTick=()=>{const W=CTU.uCr.value;if(!own()||!fp.tp){W.z=0;return;}renderer.getDrawingBufferSize(_sz);_a.copy(CAR.on.o.position).addScaledVector(CAR.api.U,.8);const l=_a.distanceTo(camera.position);camera.updateMatrixWorld();_a.project(camera);W.set((_a.x*.5+.5)*_sz.x,(_a.y*.5+.5)*_sz.y,_sz.y*.5*2.3/(l*Math.tan(camera.fov*Math.PI/360)),Math.max(.1,l-1.9));};
const gS=guard('see',seeTick),gG=guard('grip',()=>{CAR.gk=own()?1-(1-gripNow())*(CARU.on.tyr?.3:1):1;}),gD=guard('dirt',dirtTick),gR=guard('rain',rainTick),gW=guard('weather',weatherTick),gL=guard('in the way',hopLook),gH=guard('hop',hopTick),gB=guard('bump',hitTick),gU=guard('lift',liftAll);
{const u0=updateCamera;updateCamera=function(dt){u0(dt);if(!fp||!state||flight)return;gG();gD(dt);gW(dt);gR(dt);gL(dt);gH(dt);gB(dt);};const l0=lightTick;lightTick=function(dt){gS();if(HOP.size)gU();return l0(dt);};}
window.carLifeDev={HOP,BEINGS,add,GRIP,get inside(){return inside;}};
}
