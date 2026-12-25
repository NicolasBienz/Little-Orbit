/* ---------- your companion rides along (12q5b: the marmot or the alien) ----------
   He runs to the right-hand door, it flies open, he hops onto the seat and stands at the window, looking out: leans into the bends, bounces on the bumps, looks at you when you hoot. When you get out he hops out too.
   CM {k who, a 0 outside .. 1 on the seat, go +1 in / -1 out, d the door}. Too far off, or a wall beside that door: he's simply there with a pop. His place is ours only while CM.k is set; afterwards 12q5b goes on from where he landed. */
var CM={k:null,a:0,go:0,d:0};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),_a=V(),_b=V(),_c=V(),_u=V(),_f=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_m=new THREE.Matrix4(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},ez=(a,b,r)=>a+(b-a)*Math.min(1,r);
const SEAT={marmot:[-.35,.445,-.25,.92],alien:[-.30,.735,-.27,.52]},OUT=[-1.25,0,-.25];
const C0=k=>k==='marmot'?COMP.M:COMP.A,obj=k=>k==='marmot'?MARMOT.g:alien;
const who=()=>compWith('marmot')?'marmot':compWith('alien')?'alien':null;
const toW=(o,p,O)=>o.copy(p).applyQuaternion(O.quaternion).add(O.position);
const door=k=>{k=cl(k,0,1);if(k===CM.d)return;CM.d=k;try{CM.C.set({doorR:k});}catch(e){}};
/* the ground beside the right-hand door, a direction and a height */
const spot=()=>{const O=CM.O;toW(_a,_b.set(...OUT),O);const l=_a.length(),d=_a.clone().divideScalar(l);let h;try{h=fpGround(d,l-R+.3,.6);}catch(e){h=l-R;}return{d,h,ok:(()=>{try{return fpBlocked(d,h)<=.03&&Math.abs(h-(l-R))<.8;}catch(e){return true;}})()};};
const start=(k,go)=>{const Q=CAR.on;CM.k=k;CM.go=go;CM.O=Q?Q.o:CM.O;CM.C=Q?Q.C:CM.C;const S=spot(),C=C0(k);CM.S=S;CM.t=0;if(go>0){CM.y=CM.vy=0;CM.yw=-.6;CM.from=C.p?{p:C.p.clone().multiplyScalar(R+(C.y||0))}:null;CM.pop=!S.ok||!CM.from||CM.from.p.distanceTo(CM.O.position)>7||Q&&Q.ph==='in'&&SCright();CM.run=CM.from&&!CM.pop?cl(CM.from.p.distanceTo(_a.copy(S.d).multiplyScalar(R+S.h))/4.5,.15,1.3):0;}else{CM.pop=!S.ok;CM.run=0;}};
const SCright=()=>carSceneOn()&&CM.C.P&&CM.C.P.doorR&&Math.abs(CM.C.P.doorR.rotation.y)>.02;
const land=()=>{const k=CM.k,C=C0(k),S=spot();C.p=S.d.clone();C.y=S.h;C.f=_f.set(-1,0,0).applyQuaternion(CM.O.quaternion).clone();C.f.addScaledVector(C.p,-C.f.dot(C.p)).normalize();C.w=here();C.on=1;C.pop=1;C.st=0;C.v=0;C.go=0;if(k==='alien'){alienP=C.p.clone();alienF=C.f.clone();alienFace=C.f.clone();SQ.last=null;alien.scale.setScalar(1);if(alien.userData.shadow)alien.userData.shadow.visible=true;}else if(MARMOT.g)MARMOT.g.scale.setScalar(1);CM.k=null;};
/* where he is and how he stands, for this frame */
const step=dt=>{const k=CM.k,O=CM.O,g=obj(k),s=SEAT[k],Q=CAR.on;if(!g||!objs.items.has(CM.key)&&!Q){door(0);CM.k=null;return;}if(Q){CM.key=Q.key;if(Q.o!==O){CM.O=Q.o;CM.C=Q.C;}}
 CM.t+=dt;g.visible=compShown()&&!!fp;const J=.42;let u,lift=0,walk=0,yaw,pit=0,rol=0,sc=s[3];const S=CM.S;
 const seat=_c.set(s[0],s[1],s[2]);
 if(CM.pop&&CM.t<9){if(!CM.pp){CM.pp=1;try{dvPuff(toW(V(),seat,CM.O),5);sample('pop-large-in',{rate:1.35,g:.22});}catch(e){}}if(CM.go<0){CM.pp=0;land();door(0);return;}u=1;sc*=ss(0,.25,CM.t);}
 else if(CM.go>0){const t=CM.t-CM.run;door(t<-.15?0:t<.10?ss(-.15,.10,t):1-ss(J+.08,J+.26,t));if(!CM.n1&&t>-.12){CM.n1=1;carNoise('latch');carNoise('open');}if(!CM.n2&&t>J+.24){CM.n2=1;carNoise('slam');CM.vy-=.5;CAR.vp+=CAR.on&&CAR.on.ph==='drive'?.5:0;}u=cl(t/J,0,1);walk=t<0?1.7:0;}
 else if(!CM.go){u=1;door(0);}
 else{const t=CM.t;door(t<.22?ss(0,.22,t):1-ss(.22+J+.05,.22+J+.25,t));if(!CM.n1){CM.n1=1;carNoise('latch');carNoise('open');}u=1-cl((t-.22)/J,0,1);if(t>.22+J+.25){if(!CM.n2)carNoise('slam');door(0);CM.n1=CM.n2=CM.pp=0;land();return;}}
 if(CM.go>0&&u>=1&&CM.t>CM.run+J+.3){CM.go=0;CM.n1=CM.n2=0;}
 CM.a=u;
 /* on the seat: springs, bends, the window */const vy=CAR.vy||0,dv=Q?(vy-(CM.cv||0))/Math.max(dt,1e-3):0;CM.cv=vy;CM.vy+=(-CM.y*150-CM.vy*8-cl(dv,-60,60)*.30)*dt;CM.y=cl(CM.y+CM.vy*dt,-.03,.13);if(!isFinite(CM.y))CM.y=CM.vy=0;
 const la=Q?cl(CAR.v*CAR.w,-12,12)/12:0,fa=Q?cl((CAR.v-(CM.v0??CAR.v))/Math.max(dt,1e-3),-14,10)/14:0;CM.v0=CAR.v;CM.la=ez(CM.la||0,la,dt*7);CM.fa=ez(CM.fa||0,fa,dt*7);
 /* he looks out to the side, ahead when it goes fast, at you when you hoot */CM.lt=(CM.lt??2)-dt;if(CM.lt<0){CM.lt=1.4+Math.random()*3.2;const r=Math.random();CM.want=r<.55?-1.15:r<.8?-.45:r<.92?-.05:.9;}const want=CARS.horn?1.15:Q&&CAR.v>8.5?-.35:CM.want??-.8;CM.yw=ez(CM.yw??-.6,want,dt*6);
 yaw=CM.yw;rol=CM.la*-.30;pit=-CM.fa*.30;
 if(u<1){/* the run and the hop */const h=_b.copy(S.d).multiplyScalar(R+S.h+(k==='alien'?.56:0)),inn=toW(_a,seat,CM.O);if(walk&&CM.from){const q=cl(CM.t/CM.run,0,1);_u.copy(CM.from.p).setLength(CM.from.p.length()+(k==='alien'?.56:0));_f.copy(h).sub(_u);const l=_u.length()+(h.length()-_u.length())*q;h.copy(_u).lerp(_b.copy(S.d).multiplyScalar(R+S.h+(k==='alien'?.56:0)),q).setLength(l+(k==='marmot'?Math.abs(Math.sin(CM.t*13))*.04:0));_b.copy(h);}
  else _f.copy(inn).sub(h);if(CM.go<0)_f.negate();lift=Math.sin(Math.PI*u)*.30;g.position.copy(_b).lerp(inn,ss(0,1,u)*.35+u*.65);_u.copy(g.position).normalize();g.position.addScaledVector(_u,lift);_f.addScaledVector(_u,-_f.dot(_u));if(_f.lengthSq()<1e-8)_f.set(0,0,1).applyQuaternion(CM.O.quaternion);_f.normalize();_a.crossVectors(_u,_f);g.quaternion.setFromRotationMatrix(_m.makeBasis(_a,_u,_f));if(CM.go>0&&u>.6)g.quaternion.slerp(_q.copy(CM.O.quaternion).multiply(_q2.setFromEuler(_e.set(0,yaw,0))),ss(.6,1,u));sc=1+(s[3]-1)*u;const z=1+.10*Math.sin(Math.PI*2*u);g.scale.set(sc/z,sc*z,sc/z);}
 else{const O2=CM.O;seat.x+=CM.la*-.03;seat.y+=CM.y;toW(g.position,seat,O2);g.quaternion.copy(O2.quaternion).multiply(_q2.setFromEuler(_e.set(pit,yaw,rol,'ZXY')));const z=1+CM.y*1.4;g.scale.set(sc/Math.sqrt(z),sc*z,sc/Math.sqrt(z));}
 if(k==='alien'){const U=g.userData;if(U.shadow)U.shadow.visible=false;if(U.hm&&u>.3)U.hm.visible=false;/* his hammer stays out of the window */}
 CM.up=u<1&&u>0?1:CM.y>.05?1:0;CM.w=walk;},_q2=new THREE.Quaternion();
/* when: in as he turns the key (or at once, if there was no scene); out as the door opens */
const plan=()=>{const Q=CAR.on;if(Q&&!flight){const k=who();if(CM.k&&CM.k!==k&&CM.go>=0){CM.n1=CM.n2=CM.pp=0;door(0);const o=CM.k;land();if(k!==o&&k)start(k,1);return;}if(!CM.k&&k&&Q.ph==='drive'||!CM.k&&k&&Q.ph==='in'&&CARF.eng<1&&carSceneAt()>.45){CM.n1=CM.n2=CM.pp=0;start(k,1);}else if(CM.k&&Q.ph==='out'&&CM.go>=0&&carSceneAt()>.30){CM.n1=CM.n2=CM.pp=0;start(CM.k,-1);}}
 else if(CM.k&&CM.go>=0){if(flight||!fp||fp.inRocket){door(0);CM.k=null;return;}CM.n1=CM.n2=CM.pp=0;start(CM.k,-1);}};
const go=dt=>{plan();if(CM.k)step(dt);return!!CM.k;};
{const m0=compMarmot;compMarmot=function(dt){let on=false;try{on=(CAR.on||CM.k)&&go(dt)&&CM.k==='marmot';}catch(e){if(!window._cmE){window._cmE=1;console.error(e);}CM.k=null;}if(!on)return m0(dt);marmotLips(dt);const g=MARMOT.g,t=performance.now()/1000;C0('marmot').on=1;MARMOT.walk=CM.w||0;
  /* a big hop and he sings out */if(CAR.air>.45&&!MARMOT.sing&&(CM.sg||0)<t){CM.sg=t+40;swissYodel(1+(Math.random()*3|0));}
  marmotPose(g.userData.P,dt,{sing:!!MARMOT.sing,mouth:MARMOT.mouth,walk:MARMOT.walk,jump:CM.up,look:.35*Math.sin(t*1.7)*Math.sin(t*.9),t});};}
{const a0=alienUpdate;alienUpdate=function(dt,t){a0(dt,t);if(!(CAR.on||CM.k==='alien'))return;if(who()!=='alien'&&CM.k!=='alien')return;try{if(go(dt)&&CM.k==='alien'){const C=C0('alien');C.on=1;SQ.last=null;SQ.mv=0;}}catch(e){if(!window._cmE){window._cmE=1;console.error(e);}CM.k=null;}};
 const c0=compAlien;compAlien=function(dt){if(CM.k==='alien'){squirrelIdle(dt);return;}return c0(dt);};}
}
