/* ---------- driving the car ----------
   The model is 13zx-car.js, getting in and out, his pose, hands and sounds 13zy-car-cabin.js; the shared state CAR is described in tools/cars/BRIEF.md.
   Place: CAR.p (a direction on the planet), CAR.f (heading, a tangent), CAR.y (metres of the car's origin above R). Its own frame: U up, F ahead, X = U x F = its left. Speeds in that frame: v ahead, u to the left, w turning (+ left).
   Body: height y, nose up th, left side up ph, on four springs (carBody); each wheel asks for its own ground (wheelG). In the air the wheels hang and gravity has it.
   Collisions: RING, points inside the outline, asked with fpBlocked (which keeps .3 m from walls); a hit pushes it out, takes its speed towards the wall and turns it (carHit).
   Everything asked of the world while driving goes through near(f): only the things and walls round the car are in state.items/walls meanwhile, or a big world would be searched 14 times a step.
   A parked car is a free thing: rec.p, rec.f, rec.at [y,th,ph] = how it stands, rec.dr = how many times it was driven (undo doesn't take a drive back: carKeep).
   carEnter(key) in, carExit() out; CABIN: carGetIn(key), then carStart(key,side); carGetOut(key), then carLeave(). Without them it goes at once.
   carTop() top speed here: a small planet holds it down (faster than sqrt(g R) it would leave the ground). */
var CAR={on:null,v:0,u:0,w:0,rpm:0,gear:'n',thr:0,brk:0,hb:0,st:0,slip:0,air:0,hit:{t:9,k:0,side:0},light:0,wet:0,p:new THREE.Vector3(0,1,0),f:new THREE.Vector3(0,0,1),y:0,vy:0,th:0,vt:0,ph:0,vp:0,roll:[0,0,0,0],sus:[0,0,0,0],G:[0,0,0,0],on4:0,ly:0,lp:0,lt:9,keys:new Set()};
COPY_NO.push('at','dr','dt');/* a copied car is a new one: clean, and where you put it */
var carEnter,carExit,carStart,carLeave,carDrop,carPose,carTop,carNear,carSay;
{
const V=()=>new THREE.Vector3(),U=V(),F=V(),X=V(),_a=V(),_b=V(),_c=V(),_d=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),clamp1=x=>cl(x,0,1),ez=(a,b,r)=>a+(b-a)*Math.min(1,r);
const RING=[[.48,1.66],[0,1.72],[-.48,1.66],[.52,1.0],[-.52,1.0],[.52,.3],[-.52,.3],[.52,-.4],[-.52,-.4],[.52,-1.1],[-.52,-1.1],[.48,-1.78],[0,-1.84],[-.48,-1.78]];
const GR=9.5,isCar=r=>!!r&&r.type==='beetle';
carTop=()=>Math.min(15,.72*Math.sqrt(14*R))*CARU.top;
/* the car's own frame at a place and heading */
const frame=()=>{U.copy(CAR.p);F.copy(CAR.f).addScaledVector(U,-CAR.f.dot(U)).normalize();CAR.f.copy(F);X.crossVectors(U,F);};
const quat=(q,u,f)=>{_c.crossVectors(u,f);q.setFromRotationMatrix(_m.makeBasis(_c,u,f));return q.multiply(_q2.setFromAxisAngle(_X,-CAR.th)).multiply(_q2.setFromAxisAngle(_Z,CAR.ph));},_q2=new THREE.Quaternion(),_X=new THREE.Vector3(1,0,0),_Z=new THREE.Vector3(0,0,1);
/* the direction of a point x to its left, z ahead */
const dirAt=(x,z,o)=>o.copy(U).multiplyScalar(R+CAR.y).addScaledVector(X,x).addScaledVector(F,z).normalize();
/* ---- what's near ---- */
const NR={p:V(),t:-9,i:-1,d:-1,st:null,items:{},walls:{},dm:null};
const nearWork=()=>{const t=performance.now()/1000;if(NR.st===state&&NR.i===ITMV&&NR.d===(typeof DMV==='undefined'?0:DMV)&&t-NR.t<1.5&&NR.p.distanceTo(CAR.p)*R<4)return;NR.st=state;NR.i=ITMV;NR.d=typeof DMV==='undefined'?0:DMV;NR.t=t;NR.p.copy(CAR.p);NR.items={};NR.walls={};NR.dm=null;
 const me=_a.copy(CAR.p).multiplyScalar(R+CAR.y);for(const k in state.items){const r=state.items[k];if(k===CAR.me||CAR.flung&&CAR.flung(k))continue;const o=objs.items.get(k);let d;if(o)d=o.position.distanceTo(me);else if(r.p)d=_b.set(r.p[0],r.p[1],r.p[2]).multiplyScalar(R).distanceTo(me);else continue;if(d<15+(r.len||0)*2+(BR[r.type]?25:0))NR.items[k]=r;}
 for(const k in state.walls){const w=state.walls[k],Q=LF.get(w.lot);if(!Q)continue;if(lp(Q,...wallP(w,.5),0).distanceTo(me)<14)NR.walls[k]=w;}loadNear();};
const near=f=>{nearWork();bridgeItems();/* that list is kept for a while: never made from the short one */const i=state.items,w=state.walls,D=DMAP;state.items=NR.items;CAR.all=CAR.all||i;state.walls=NR.walls;DMAP=NR.dm;/* the list of doors goes by which walls there are */try{return f();}finally{NR.dm=DMAP;DMAP=D;state.items=i;state.walls=w;if(CAR.all===i)CAR.all=null;}};
/* the ground under a point of the car, in metres above its own flat plane at R */
const groundAt=(x,z)=>{const d=dirAt(x,z,_d),y=CAR.y+z*CAR.th+x*CAR.ph,h=fpGround(d,y,.36);return(R+h)*d.dot(U)-R;};
/* how deep a point is in something: walls, things, a step too high to climb */
const penAt=(x,z)=>{const d=dirAt(x,z,_d),y=CAR.y+z*CAR.th+x*CAR.ph,l=(R+y)/Math.max(.2,d.dot(U))-R;LIV.me=1;let p=0;try{p=fpBlocked(d,l+.12);}finally{LIV.me=0;}if(p>0)return p;/* a step only stops the end that leads */if(Math.abs(z)<.9||z*CAR.v<0&&Math.abs(CAR.v)>.3)return 0;const r=groundH(d)-l-.42-.6*Math.max(0,Math.abs(z)-1.2);return r>0?.04+Math.min(.25,r*.5):0;};
/* what it carries on its roof stands higher than its walls do: [x, z, height] of its corners, against the leaves of low trees (the body itself drives under all of them) */
const LOAD={bag:[[.38,.05,1.86],[-.38,.05,1.86],[.38,-.75,1.86],[-.38,-.75,1.86]],surf:[[0,.80,1.80],[.26,.1,1.83],[-.26,.1,1.83],[.24,-.8,1.83],[-.24,-.8,1.83],[0,-1.40,1.80]],taxi:[[.30,-.35,1.62],[-.30,-.35,1.62]],rack:[[.45,.1,1.56],[-.45,.1,1.56],[.45,-.8,1.56],[-.45,-.8,1.56]]};
const CRN=[],_im=new THREE.Matrix4();let LD=null,LH=0,LE=null;
const loadNear=()=>{CRN.length=0;const r=CAR.on&&CAR.on.rec,k=r&&styLook(ITEM_BY.beetle,r).r;LD=LOAD[k]||null;if(LD&&typeof CTW!=='undefined'&&CTW&&CT_T)for(const i in NR.items)if(NR.items[i].type==='pine'){const e=CTW.L.get(i);if(e&&e.sz)CRN.push({e,I:_im.copy(e.M).invert().clone()});}};
const loadPen=(x,z)=>{_p3.copy(U).multiplyScalar(R+CAR.y+LH+z*CAR.th+x*CAR.ph).addScaledVector(X,x).addScaledVector(F,z);let m=0;for(const C of CRN){const e=C.e;if(e.at.distanceToSquared(_p3)>25)continue;_q3.copy(_p3).applyMatrix4(C.I);for(const c of CT_T[e.s.v].clumps){const l=Math.hypot((_q3.x-c[0])/c[3],(_q3.y-c[1])/c[4],(_q3.z-c[2])/c[5]);if(l<1){const p=(1-l)*c[4]*e.sz;if(p>m){m=p;LE=e;}}}}return m;},_p3=V(),_q3=V();
const loadBump=()=>{if(!LD||!CRN.length)return;for(let it=0;it<2;it++){let b=null,bp=.01;for(const q of LD){LH=q[2];const p=loadPen(q[0],q[1]);if(p>bp){bp=p;b=q;}}if(!b)return;LH=b[2];loadPen(b[0],b[1]);const e=LE,k=Math.min(1,Math.abs(CAR.v)/6);bump(b,bp,loadPen);if(e&&k>.06&&!(CTU.uCT.value-e.ts<.8)){e.ts=CTU.uCT.value;ctShake(e,.4+.6*k,CAR.f);ctRustle(e,.6+.4*k);ctShed(e,Math.round(4+9*k));}}};
const surfAt=()=>MW.on&&MW.inT?mnSurf(CAR.p,CAR.y):poolTop(CAR.p)??(waterDist(CAR.p)>.8||lvDry(CAR.p)?-1e4:-.35);
/* a move along the planet by x to its left and z ahead */
const go=(x,z)=>{const L=Math.hypot(x,z);if(L<1e-7)return;_a.copy(F).multiplyScalar(z).addScaledVector(X,x);_b.crossVectors(U,_a).normalize();_q.setFromAxisAngle(_b,L/(R+CAR.y));CAR.p.applyQuaternion(_q).normalize();CAR.f.applyQuaternion(_q);frame();};
const turn=a=>{CAR.f.applyAxisAngle(U,a);frame();};
/* a bump: out of it, off it, and round */
const bump=(q,p,pen=penAt)=>{const[x,z]=q,e=.07,gx=pen(x+e,z)-pen(x-e,z),gz=pen(x,z+e)-pen(x,z-e);let nx=-gx,nz=-gz,l=Math.hypot(nx,nz);if(l<1e-5){nx=-x;nz=-z;l=Math.hypot(nx,nz);}nx/=l;nz/=l;go(nx*Math.min(p,.12),nz*Math.min(p,.12));
 const vx=CAR.u+CAR.w*z,vz=CAR.v-CAR.w*x,vn=vx*nx+vz*nz;if(vn<0){const arm=z*nx-x*nz,j=-vn*(vn<-2?1.38:1.02)/(1+arm*arm/1.5);CAR.u+=j*nx;CAR.v+=j*nz;CAR.w=cl(CAR.w+j*arm/1.5,-3,3);const k=clamp1((-vn-.8)/9);if(k>0&&CAR.hit.t>.12){CAR.hit={t:0,k,side:nx,n:(CAR.hit.n||0)+1};CAR.vy+=k*1.5;CAR.vt+=-nz*k*-2.4;CAR.vp+=nx*k*2;bang(x,z,k);}}};
const bang=(x,z,k)=>{const w=dirAt(x*1.45,z*1.1,V()).multiplyScalar(R+CAR.y+.5);for(let i=0;i<3+k*4;i++)lwPuff(w,U,_a.copy(X).multiplyScalar((Math.random()-.5)*4).addScaledVector(F,(Math.random()-.5)*4).clone(),.10+k*.10);};
/* ---- one step ---- */
const step=(dt,I)=>{const top=carTop(),GR=9.5*CARU.grip,wetD=surfAt()-near(()=>groundH(CAR.p)),deep=wetD>.7;if(deep&&CAR.wet<.1&&!CAR.spl){CAR.spl=1;waterSplash(CAR.p,1.2+Math.abs(CAR.v)*.3+Math.max(0,-CAR.vy),surfAt());}else if(!deep&&CAR.wet<.02)CAR.spl=0;CAR.wet=ez(CAR.wet,deep?1:0,dt*5);
 frame();const g=14*FPG.g;
 /* the wheels: their ground, how far their springs are pressed */
 let n=0,Fz=0,Mt=0,Mp=0;const wl=surfAt()-.38,C0=[];near(()=>{for(let i=0;i<4;i++){const[x,z]=CARM.wheel[i];let q=groundAt(x,z);if(deep&&wl>q)q=wl+.03*Math.sin(CAR.t*2.3+i);CAR.G[i]=q;}});
 for(let i=0;i<4;i++){const[x,z]=CARM.wheel[i],yw=CAR.y+z*CAR.th+x*CAR.ph,c=Math.min(.20,CAR.G[i]-yw),vw=CAR.vy+z*CAR.vt+x*CAR.vp;C0[i]=c;let f=0;if(c>-.13){n++;f=g/4+(deep?14:38)*c+(c>.09?420*(c-.09):0)-(deep?1.6:2.1)*vw;if(f<0)f=0;}Fz+=f;Mt+=f*z;Mp+=f*x;CAR.sus[i]=cl(c,-.13,.10);}
 CAR.on4=n;const grip=n/4;
 /* engine, brakes, steering */
 const v0=CAR.v,sp0=Math.abs(v0);let a=0;CAR.thr=ez(CAR.thr,I.f>0?1:0,dt*7);const back=I.f<0;CAR.brk=ez(CAR.brk,(back&&CAR.v>.5)||(I.f>0&&CAR.v<-.5)||I.stop?1:0,dt*10);
 if(I.f>0&&CAR.v>-.5)a+=deep?0:(CAR.v<top*.35?6.4:5)*CARU.acc*Math.max(0,1-Math.pow(Math.max(0,CAR.v)/top,2.2));else if(I.f>0)a+=11;
 if(back&&CAR.v>.5)a-=12;else if(back)a-=deep?3.2:4.6*Math.max(0,1+CAR.v/(deep?1.8:Math.min(5,top*.5)));
 if(I.stop&&Math.abs(CAR.v)>.05)a-=Math.sign(CAR.v)*7;if(I.hb)a-=Math.sign(CAR.v)*Math.min(I.s&&sp0>2?3.4:5.5,Math.abs(CAR.v)*6);
 a-=(I.f?0:.9)*Math.tanh(CAR.v*3)+.012*CAR.v*Math.abs(CAR.v);if(deep)a-=CAR.v*2.6;a*=grip;if(CAR.jt)a=0;if(!deep&&(CAR.gk??1)<1){const m=GR*CAR.gk;a=cl(a,-m*1.05,m*.95);}
 {/* downhill */const s=((CAR.G[0]+CAR.G[1])-(CAR.G[2]+CAR.G[3]))/2/CARM.WB,s1=((CAR.G[0]+CAR.G[2])-(CAR.G[1]+CAR.G[3]))/2/1.3;if(n&&!deep&&(Math.abs(CAR.v)>.15||I.f||Math.abs(s)>.35)){a-=g*.62*cl(s,-.9,.9)*grip;if(Math.abs(s1)>.3)CAR.u-=g*.5*s1*dt;}}
 CAR.v+=a*dt;if(!I.f&&!deep&&Math.abs(CAR.v)<.12)CAR.v=0;
 const sp=Math.abs(CAR.v);CAR.st=ez(CAR.st,I.s,dt*CARU.turn*(I.s?5.5:7.5)*(1-.35*clamp1(sp/15)));
 const gk=deep?1:CAR.gk??1,mu=(CAR.jt?.3:I.hb?3.6:GR)*gk*grip,lock=CARM.lock/(1+Math.pow(sp/7.5,1.6)*.9);let want=CAR.v*Math.tan(lock*CAR.st)/CARM.WB*(I.hb&&sp>2.2?2.5:1);/* on snow it turns more than it goes round: the tail comes out */const lim=(I.hb?2.15:1)*GR*Math.min(1,gk*1.45)/Math.max(1.2,sp);want=cl(want,-lim*CARU.turn,lim*CARU.turn);if(grip>0)CAR.w=ez(CAR.w,want,dt*(I.hb?7:9)*grip);else if(CAR.air>.08&&!deep)/* in the air he can spin it */CAR.w=cl(CAR.w+I.s*13*dt,-5.2,5.2);
 /* out of reverse with the handbrake: the nose whips round and it rolls on forwards */
 if(!CAR.jt&&I.hb&&I.s&&CAR.v<-2.2&&grip>.7&&!deep)CAR.jt={s:-I.s,a:0,k:Math.max(3,-CAR.v)};if(CAR.jt){const J=CAR.jt,e=1-J.a/2.95;if(e<=0){CAR.jt=null;CAR.v=Math.max(CAR.v,J.k*.85);CAR.u*=.3;}else if(CAR.hit.t<.1||grip<.5||deep||J.a>.6&&sp+Math.abs(CAR.u)<.7){CAR.jt=null;}else{CAR.w=ez(CAR.w,J.s*(1.2+5.2*Math.min(1,e*2.4)),dt*11);J.a+=Math.abs(CAR.w)*dt;}}
 /* turning takes the speed sideways; the tyres bring it back as well as they can */
 const dw=CAR.w*dt,v1=CAR.v*Math.cos(dw)+CAR.u*Math.sin(dw),u1=CAR.u*Math.cos(dw)-CAR.v*Math.sin(dw);CAR.v=v1;CAR.u=u1;const m=mu*dt,du=cl(-CAR.u,-m,m);CAR.u+=du;if(Math.abs(CAR.u)<.002)CAR.u=0;CAR.v+=Math.sign(CAR.v)*Math.abs(du)*(I.hb?.62:.45);CAR.slip=ez(CAR.slip,grip*clamp1(Math.abs(CAR.u)/2.6+(I.hb&&sp>1.5?.5:0)),dt*9);
 if(sp>top*(CARU.push>0||CARU.drift.on>0?1.5:1.08))CAR.v*=1-dt;
 turn(dw);go(CAR.u*dt,CAR.v*dt);
 /* bumps */
 const all=(CAR.rn=(CAR.rn||0)+1)%3===0||Math.abs(CAR.v)<1||CAR.hit.t<.5;/* the end that leads every step, the rest every third */near(()=>{let left=0;for(let it=0;it<3;it++){let b=null,bp=1e-3;for(const q of RING){if(!all&&q[1]*CAR.v<.9)continue;const p=penAt(q[0],q[1]);if(p>bp){bp=p;b=q;}}left=b?bp:0;if(!b)break;bump(b,bp);}CAR.jam=left>.03?(CAR.jam||0)+dt:0;loadBump();});
 corner(dt,I);
 /* the body: gravity less what the speed round the ball takes off it, the springs, squat and dive, leaning out of bends */
 const acc=(CAR.v-v0)/dt;CAR.ac=CAR.jt?0:acc;CAR.vy+=(Fz-g+Math.min(g*.55,CAR.v*CAR.v/R))*dt;CAR.vt+=(Mt/1.05+cl(acc,-14,8)*.62*grip-CAR.vt*(n?1.2:.5)-(n?0:CAR.th*1.5))*dt;CAR.vp+=(Mp/.52+cl(CAR.v*CAR.w,-12,12)*1.05*grip-CAR.vp*(n?1.2:.5)-(n?0:CAR.ph*1.5))*dt;
 CARU.fly(dt,I,n,deep,top);CAR.vy=Math.min(CAR.vy,6.5*Math.sqrt(FPG.g)*CARU.jump);CAR.vt=cl(CAR.vt,-4,4);CAR.vp=cl(CAR.vp,-4,4);CAR.y+=CAR.vy*dt;CAR.th=cl(CAR.th+CAR.vt*dt,-.75,.75);CAR.ph=cl(CAR.ph+CAR.vp*dt,-.6,.6);{let lo=-1e9;for(let i=0;i<4;i++){const[x,z]=CARM.wheel[i];lo=Math.max(lo,Math.min(CAR.G[i],CAR.y+z*CAR.th+x*CAR.ph+.5)-.17-z*CAR.th-x*CAR.ph);}if(CAR.y<lo){CAR.y=lo;if(CAR.vy<0)CAR.vy*=-.12;}}
 if(n<1)CAR.air+=dt;else{if(CAR.air>.35)thud(CAR.air);CAR.air=0;}
 for(let i=0;i<4;i++){const lk=I.hb&&i>1&&sp>1;CAR.roll[i]=(CAR.roll[i]+(lk?0:(n?CAR.v:CAR.thr*top*(i>1?1:.4))/CARM.r)*dt)%6283.2;}
 gears(dt,top,n);};
/* held up by a corner with the pedal down: it feels which way its nose (or its tail) is freer and slides round, so tight passages don't stop it */
const feel=(s,D,a,x,z)=>{_p1.copy(CAR.p);_f1.copy(CAR.f);turn(s*a);go(s*x,D*z);let t=0;for(const q of RING)if(q[1]*D>.2||Math.abs(q[1])<.5)t+=Math.min(.3,penAt(q[0],q[1]));CAR.p.copy(_p1);CAR.f.copy(_f1);frame();return t;},_p1=V(),_f1=V();
const corner=(dt,I)=>{const D=I.f>0?1:-1;if(!I.f||Math.abs(CAR.v)>.7||CAR.wet>.3||CAR.on4<2){CAR.sk=Math.max(0,(CAR.sk||0)-dt*2);if(!CAR.sk)CAR.skS=0;return;}CAR.sk=(CAR.sk||0)+dt;if(CAR.sk<.3)return;if(CAR.sk>2.8){/* a dead end: only backwards helps */CAR.sk=3;return;}
 CAR.skT=(CAR.skT||0)-dt;if(CAR.skT<=0||!CAR.skS){CAR.skT=.35;near(()=>{let b=0,bt=feel(0,D,0,0,.3)-.02;if(bt<=0){CAR.skS=0;return;}for(const[a,x]of[[.14,.05],[.05,.22],[.4,.1],[.75,.15]]){for(const s of[1,-1]){const t=feel(s,D,a,x,.22)+(I.s?-.05*s*I.s*D:0)+(CAR.skS&&s!==CAR.skS?.08:0);if(t<bt){bt=t;b=s;}}if(b&&bt<.05)break;}CAR.skS=b;});}
 if(CAR.skS){turn(CAR.skS*.95*dt);go(CAR.skS*.34*dt,0);CAR.st=ez(CAR.st,CAR.skS*D,dt*5);}};
const thud=t=>{CAR.land=Math.min(1,t);CAR.landT=0;for(const[x,z]of CARM.wheel){const w=dirAt(x*1.25,z,V()).multiplyScalar(R+CAR.y+.05);for(const s of[-1,1])lwPuff(w,U,X.clone().multiplyScalar(Math.sign(x)*1.8).addScaledVector(F,s*1.2),.13);}};
/* four gears and reverse; the revs climb in each and drop at the change */
const gears=(dt,top,n)=>{const k=Math.abs(CAR.v)/top,T=[0,.22,.45,.72,1.02];let g=CAR.gN||0;if(CAR.v<-.25)g=-1;else if(CAR.v<.12&&!(CAR.thr>.2))g=0;else{if(g<1)g=1;while(g<4&&k>T[g])g++;while(g>1&&k<T[g-1]-.06)g--;}if(g!==CAR.gN){CAR.gN=g;CAR.gT=0;}CAR.gT=(CAR.gT||0)+dt;CAR.gear=g<0?'r':g?''+g:'n';
 const w=g<0?.25+Math.abs(CAR.v)/5*.6:g?.22+.78*(k/T[g]):.12+CAR.thr*.5;CAR.rpm=ez(CAR.rpm,clamp1(n||!CAR.thr?w+(CAR.gT<.18&&g>1?-.12:0):.95),dt*9);};
/* ---- the model where the car is ---- */
const at3=p=>Math.round((p[0]*7+p[1]*13+p[2]*17)*1e5);
carPose=(o,rec)=>{if(!o||!rec||!rec.at||rec.lot||rec.bp)return;if(rec.at[3]!==at3(rec.p)){/* moved with the building tools since: stands as they put it */delete rec.at;return;}const u=_a.set(...rec.p).normalize().clone(),f=_b.set(...rec.f);f.addScaledVector(u,-f.dot(u)).normalize();const t=CAR.th,p=CAR.ph;CAR.th=rec.at[1];CAR.ph=rec.at[2];quat(o.quaternion,u,f.clone());CAR.th=t;CAR.ph=p;o.position.copy(u).multiplyScalar(R+rec.at[0]);};
{const a0=addObj;addObj=function(kind,key,rec){a0(kind,key,rec);if(kind==='items'&&isCar(rec))carPose(objs.items.get(key),rec);};}
const SUS=[0,0,0,0];
const show=()=>{const Q=CAR.on,o=Q.o;quat(o.quaternion,U,F);o.position.copy(U).multiplyScalar(R+CAR.y);carFeelOn(o);for(let i=0;i<4;i++)SUS[i]=carFeelSus(i);const r=Q.rec;r.p=[U.x,U.y,U.z];r.f=[F.x,F.y,F.z];r.at=[+CAR.y.toFixed(3),+CAR.th.toFixed(3),+CAR.ph.toFixed(3),at3(r.p)];
 Q.C.set({steer:CAR.st,roll:CAR.roll,sus:SUS,gear:CAR.gear,gas:CAR.thr,brake:CAR.brk,clutch:clamp1(1-(CAR.gT||9)/.22),hand:CAR.hb,lights:CAR.light,stop:CAR.brk>.2?1:0,rev:CAR.gear==='r'?1:0,kmh:Math.abs(CAR.v)*3.6*CAR_K});o.updateMatrixWorld(true);
 fp.p.copy(U);fp.f.copy(F);fp.y=CAR.y;fp.vy=0;fp.gnd=CAR.y;fp.wr=null;fp.roll=null;fp.kick=null;fp.swim=false;};
const CAR_K=2;/* the dial's numbers: a small planet's 15 m/s feels like more */
/* ---- in and out ---- */
carNear=()=>{if(!fp||fp.inRocket||fp.board||fp.swim||fp.dive||flight||fp.sit)return null;let b=null,bd=useAim()?.type==='beetle'?2.6:1.35;/* looking at it he needn't touch it: he walks round to the door by himself */const me=_a.copy(fp.p).multiplyScalar(R+(fp.y||0)+.7);for(const[k,o]of objs.items){const r=state.items[k];if(!isCar(r)||r.bp||!o.userData.car)continue;if(o.position.distanceToSquared(me)>16)continue;/* its model is still on the way: boxes in its colour, and he can sit in them already */if(!o.userData.car.real)o.userData.car.box?.(true);const q=_b.copy(me).sub(o.position).applyQuaternion(_q.copy(o.quaternion).invert()),x=cl(q.x,-.72,.72),z=cl(q.z,-1.95,1.8),d=Math.hypot(q.x-x,q.z-z);if(d>=bd)continue;
  const l=_c.set(-q.x,0,cl(q.z,-1.2,.9)-q.z).applyQuaternion(o.quaternion);if(l.dot(fp.f)<l.length()*.15&&d>.3)continue;bd=d;b=k;}return b;};
carEnter=key=>{const rec=state.items[key],o=objs.items.get(key);if(!isCar(rec)||!o||CAR.on||!fp)return false;const C=o.userData.car;if(!C)return false;if(!C.real)C.box?.(true);
 const q=_b.copy(fp.p).multiplyScalar(R+(fp.y||0)).sub(o.position).applyQuaternion(_q.copy(o.quaternion).invert());if(CAR.fall)CAR.fallEnd();CAR.me=key;CAR.on={key,rec,o,C,ph:'in',side:q.x<0?'r':'l',t:0};
 CAR.p.copy(o.position).normalize();CAR.f.set(0,0,1).applyQuaternion(o.quaternion);if(rec.lot){/* it stood on a lot's grid: from now on it's a free thing */delete rec.lot;delete rec.i;delete rec.j;delete rec.gx;delete rec.gy;delete rec.rot;delete rec.l;const nk='car'+Date.now().toString(36);state.items[nk]=rec;delete state.items[key];objs.items.delete(key);objs.items.set(nk,o);o.userData.key=nk;CAR.on.key=CAR.me=nk;ITMV++;}
 CAR.y=rec.at&&rec.at[0]!=null&&rec.p?rec.at[0]:o.position.length()-R;CAR.y=o.position.length()-R;CAR.th=rec.at?rec.at[1]:0;CAR.ph=rec.at?rec.at[2]:0;CAR.v=CAR.u=CAR.w=CAR.vy=CAR.vt=CAR.vp=0;CAR.thr=CAR.brk=CAR.st=CAR.slip=CAR.air=CAR.wet=0;CAR.t=0;CAR.gN=0;CAR.gear='n';CAR.hb=0;CAR.ly=0;CAR.lp=0;CAR.lt=9;CAR.ck=0;CAR.keys.clear();CAR.hit={t:9,k:0,side:0};NR.t=-9;CAR.jt=null;CAR.ac=0;carFeelReset();frame();CAR.good=null;
 rec.dr=(rec.dr||0)+1;fp.board='car';fp.vy=0;fp.roll=null;fp.wr=null;fp.emote=null;stlThaw();if(typeof carGetIn==='function')carGetIn(CAR.on.key);else carStart(CAR.on.key,CAR.on.side);return true;};
carStart=(key,side)=>{if(!CAR.on)return;CAR.on.ph='drive';CAR.on.t=0;if(side)CAR.on.side=side;hud(true);};
carExit=()=>{const Q=CAR.on;if(!Q||Q.ph==='out')return;if(Math.abs(CAR.v)>2.2||CAR.air>.1){CAR.wantOut=1;return;}CAR.wantOut=0;Q.ph='out';Q.t=0;CAR.v=CAR.u=CAR.w=0;if(typeof carGetOut==='function')carGetOut(Q.key);else carLeave();};
/* beside the driver's door, or wherever there's room */
const spotOut=()=>near(()=>{const L=[[1.3,-.1],[-1.3,-.1],[1.3,-1.2],[-1.3,-1.2],[1.35,1],[-1.35,1],[0,-2.7],[0,2.6],[1.9,-.2],[-1.9,-.2],[1.9,-2.4],[-1.9,-2.4]];for(const q of[2.8,3.6,4.6])for(let i=0;i<10;i++)L.push([Math.cos(i*.628)*q,Math.sin(i*.628)*q]);for(const[x,z]of L){const d=dirAt(x,z,V()),h=fpGround(d,CAR.y,.6);if(Math.abs(h-CAR.y)>(Math.hypot(x,z)>2.7?1.9:.9)||fpBlocked(d,h)>0||(poolTop(d)??(waterDist(d)>.2?-1e4:-.35))-h>.9)continue;return{d,h};}return null;});
carLeave=()=>{const Q=CAR.on;if(!Q)return;frame();if(CAR.wet>.5&&CAR.good)rescue();const s=spotOut()||{d:dirAt(0,0,V()),h:CAR.y+1.5};CAR.on=null;hud(false);CAR.slip=0;if(fp){fp.board=0;fp.p.copy(s.d);fp.y=s.h;fp.vy=0;fp.gnd=s.h;fp.f.copy(F).addScaledVector(fp.p,-F.dot(fp.p)).normalize();lastP.copy(fp.p);}CAR.light=0;CAR.v=0;try{Q.C.set({lights:0,stop:0,rev:0,kmh:0,gas:0,brake:0,clutch:0,hand:1,gear:'n'});}catch(e){}
 settle(Q);ITMV++;save();};
/* parked: down on its springs, level with the ground under its wheels */
const settle=Q=>{Q.o.scale.setScalar(1);CAR.jt=null;const n=60;for(let i=0;i<n;i++)stepStill(1/60);U.copy(CAR.p);quat(Q.o.quaternion,U,F);Q.o.position.copy(U).multiplyScalar(R+CAR.y);Q.rec.p=U.toArray();Q.rec.f=F.toArray();Q.rec.at=[+CAR.y.toFixed(3),+CAR.th.toFixed(3),+CAR.ph.toFixed(3),at3(Q.rec.p)];try{Q.C.set({sus:CAR.sus});}catch(e){}};
const stepStill=dt=>{const k=CAR.keep;CAR.v=CAR.u=CAR.w=0;const p=_p0.copy(CAR.p),f=_f0.copy(CAR.f);step(dt,{f:0,s:0,hb:1,stop:1});CAR.p.copy(p);CAR.f.copy(f);frame();CAR.keep=k;},_p0=V(),_f0=V();
/* at once, no scene: he fell, went to the title, was carried off */
carDrop=()=>{if(CAR.on)carLeave();};
{const b0=boardOff;boardOff=function(){if(CAR.on){carDrop();return;}return b0();};}
/* back to the last dry place it stood on */
/* set down facing where there's room to drive on, or holding W takes him straight into the water again */
const openWay=()=>near(()=>{let b=0,bs=-9;for(let i=0;i<12;i++){const a=i*PI2/12,x=Math.sin(a),z=Math.cos(a);let l=2;for(;l<16;l+=1.4){const d=dirAt(x*l,z*l,_d);if(waterDist(d)<1.4||fpBlocked(d,groundH(d)+.3)>0)break;}const s=l-Math.min(i,12-i)*.35;if(s>bs){bs=s;b=a;}}return b;}),PI2=Math.PI*2;
const rescue=()=>{const G=CAR.good;if(!G)return;bang(0,0,1);CAR.p.copy(G.p);CAR.f.copy(G.f);frame();CAR.f.applyAxisAngle(U,openWay());CAR.y=G.y+1.2;CAR.v=CAR.u=CAR.w=0;CAR.vy=0;CAR.th=CAR.ph=CAR.vt=CAR.vp=0;CAR.wet=0;CAR.wetT=0;NR.t=-9;frame();bang(0,0,1);};
/* ---- every frame while he's in it ---- */
const drive=dt=>{const Q=CAR.on;if(!Q)return;if(!state.items[Q.key]||!objs.items.get(Q.key)){CAR.on=null;hud(false);fp.board=0;return;}if(objs.items.get(Q.key)!==Q.o){Q.o=objs.items.get(Q.key);Q.C=Q.o.userData.car;}Q.rec=state.items[Q.key];Q.t+=dt;CAR.t+=dt;CAR.hit.t+=dt;CAR.lt+=dt;
 const free=Q.ph==='drive'&&!CAR.hold/* on the grid (13zy-car-rivals) */&&!mousePanel()&&!dlg&&!ZEN.k&&!(PW.open&&PW.open()),K=c=>keys.has(c),I=free?{f:(K('KeyW')||K('ArrowUp')?1:0)-(K('KeyS')||K('ArrowDown')?1:0),s:(K('KeyA')||K('ArrowLeft')?1:0)-(K('KeyD')||K('ArrowRight')?1:0),hb:CAR.keys.has('Space')}:{f:0,s:0,hb:0,stop:1};if(CAR.wantOut){I.f=0;I.stop=1;I.hb=0;}CARU.keys(dt,I);
 CAR.hb=ez(CAR.hb,I.hb||Q.ph!=='drive'?1:0,dt*12);
 if(Q.ph==='drive'){const n=Math.max(1,Math.min(6,Math.ceil(dt/.0175)));for(let i=0;i<n;i++)step(dt/n,I);
  if(CAR.wet>.5){CAR.wetT=(CAR.wetT||0)+dt;if(CAR.wetT>4.5&&CAR.good)rescue();}else{CAR.wetT=0;if(CAR.on4===4&&CAR.wet<.05&&Math.abs(CAR.th)<.35&&Math.abs(CAR.ph)<.3&&(CAR.gt=(CAR.gt||0)+dt)>.5){CAR.gt=0;const w=surfAt()-CAR.y;/* a place well away from the shore stays the one to come back to until he's far from it */const dry=waterDist(CAR.p)>3.5,G=CAR.good;if(w<.05&&(dry||!G||!G.dry||G.p.angleTo(CAR.p)*R>16))CAR.good={p:CAR.p.clone(),f:CAR.f.clone(),y:CAR.y,dry};}}
  /* wedged into something: out to the nearest free place, with a hop */if(CAR.jam>.9){CAR.jam=0;bang(0,0,1);if(CAR.unjam()){CAR.y+=.5;CAR.v=CAR.u=CAR.w=0;CAR.vy=1.5;bang(0,0,1);}else if(CAR.good)rescue();}
  if(!isFinite(CAR.y)||!isFinite(CAR.v)||!isFinite(CAR.p.x)){if(CAR.good){CAR.y=0;CAR.v=0;rescue();}}
  if(CAR.wantOut&&Math.abs(CAR.v)<1.2&&CAR.air<.05)carExit();}
 if(!CAR.on)return;carFeel(dt);show();Q.sv=(Q.sv||0)+dt;if(Q.sv>25&&Math.abs(CAR.v)<.5){Q.sv=0;save();}carFx(dt);if(typeof carSound==='function')carSound(dt);hudTick(dt);};
{const h0=boardHover;boardHover=function(dt,gh,surf){if(CAR.on){drive(dt);return;}return h0(dt,gh,surf);};
 const s0=fpStep;fpStep=function(dt,fw,st){if(CAR.on)return;return s0(dt,fw,st);};
 const l0=fpLook;fpLook=function(mx,my){if(!CAR.on)return l0(mx,my);const k=.0025*SET.sens/100;CAR.ly-=mx*k;if(fp.tp)CAR.ly=Math.atan2(Math.sin(CAR.ly),Math.cos(CAR.ly));else CAR.ly=cl(CAR.ly,-2.75,2.75);CAR.lp=cl(CAR.lp-my*k,-.95,.8);if(Math.abs(mx)+Math.abs(my)>.5)CAR.lt=0;};}
/* the wheel, the lights, the horn: H L are keys of the car while he's in it; Space the handbrake */
const mine={Space:1,KeyH:1,KeyL:1,KeyR:1,KeyC:1,KeyX:1,KeyY:1,ControlLeft:1,ControlRight:1,ShiftLeft:1,ShiftRight:1,AltLeft:1/* the drift's boost, 13zy-car-upgrades */};
addEventListener('keydown',e=>{if(!CAR.on||!fp||!mine[e.code]||mousePanel()||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='KeyX'&&CAR.go)CAR.go();CAR.keys.add(e.code);if(CAR.on.ph!=='drive')return;if(e.code==='KeyL'){CAR.light=(CAR.light+1)%3;try{cue('tap');}catch(x){}}else if(e.code==='KeyH'&&typeof carHorn==='function')carHorn(true);else if(e.code==='KeyR'&&typeof carRadio==='function')carRadio();},true);
addEventListener('keyup',e=>{if(!CAR.keys.has(e.code))return;CAR.keys.delete(e.code);if(e.code==='KeyH'&&typeof carHorn==='function')carHorn(false);},true);addEventListener('blur',()=>CAR.keys.clear());
{const f0=fpInteract;fpInteract=function(how){if(fp&&!dlg&&CAR.on){if(how!=='click'&&CAR.on.ph==='drive')carExit();return;}if(fp&&how!=='click'&&!dlg&&!fp.hs&&!NEED.trip&&!VIT.down){const k=carNear();if(k){carEnter(k);return;}}return f0(how);};
 const u0=updateBpTip0;updateBpTip0=function(el){if(CAR.on){el.classList.remove('on');return;}const k=carNear();if(k){el.innerHTML=`<b>${state.items[k].taxi?'Taxi':ITEM_BY.beetle.name}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Drive</span></div>`;el.classList.add('on');return;}return u0(el);};}
/* ---- the camera: behind it, swinging after it, never a view from the front (V changes between behind and his eyes); turned with the mouse it stays turned (the user's rules, 26 Dec); through his eyes from his seat ---- */
const _b0=V(),camF=V(),camE=V(),camT=V();let camD=5;
const camera3=dt=>{const o=CAR.on.o,first=!fp.tp,sp=Math.abs(CAR.v);if(!CAR.ck){CAR.ck=1;camF.copy(F);camD=5;}
 if(first){camE.set(...CARM.eye).applyQuaternion(o.quaternion).add(o.position);const q=_q.copy(o.quaternion);_a.set(0,0,1).applyQuaternion(q);_b.set(0,1,0).applyQuaternion(q);/* his head stays steadier than the car */_b.lerp(U,.45).normalize();_a.applyAxisAngle(_b,cl(CAR.ly+(CAR.keys.has('KeyC')?2.75:0),-2.75,2.75)+CAR.st*.10*clamp1(sp/3));_c.crossVectors(_a,_b).normalize();_a.applyAxisAngle(_c,CAR.lp-.04);camera.position.copy(camE);camera.up.copy(_b);camera.lookAt(camE.add(_a));return;}
 /* swing after the way it goes: in a drift that isn't the way it points */_a.copy(F);if(sp>1){_a.multiplyScalar(Math.abs(CAR.v)).addScaledVector(X,CAR.u*.6);if(_a.lengthSq()>.01)_a.normalize();else _a.copy(F);}camF.addScaledVector(U,-camF.dot(U));if(camF.lengthSq()<1e-4)camF.copy(F);camF.normalize();camF.lerp(_a,1-Math.exp(-dt*(2.2+sp*.32))).addScaledVector(U,-camF.dot(U)).normalize();
 const yaw=CAR.ly;camD=ez(camD,4.7+Math.min(2.4,sp*.17)+(CAR.air>.2?.7:0)+carFeelCam(dt),dt*4);camT.copy(U).multiplyScalar(R+Math.max(CAR.y,-.6)+1.15);
 _b.copy(camF).applyAxisAngle(U,yaw);_c.crossVectors(_b,U).normalize();const el0=cl(-CAR.lp+.27,-.12,1.25),dir=e=>camE.copy(_b0).multiplyScalar(-Math.cos(e)).addScaledVector(U,Math.sin(e));_b0.copy(_b);
 /* never in the ground, a wall or a tower: out along the line as far as it's free; too close to the car's own back, it looks from higher up */
 let L=CAR.cL||0,up=CAR.cU||0;if(!L||(CAR.cn=(CAR.cn||0)+1)%3===0){L=up=0;
  /* under a roof or an upper floor it stays below it, on the car's own floor (the user's rule): CAR.em = how high it may look from. With something right over the car that goes for the whole way out */
  near(()=>{let m=1.5;const T=camT.length()-R,h0=headLid(U,CAR.y,CAR.y+14);for(let s=0;s<=7;s+=1){const q=camD*Math.max(.4,s)/7;dir(Math.min(1.35,el0));_a.copy(camT).addScaledVector(camE,q).normalize();const h=s===7&&h0<1e8?Math.min(h0,headLid(_a,CAR.y,CAR.y+14)):headLid(_a,CAR.y,CAR.y+14);if(h<1e8)m=Math.min(m,Math.asin(cl((h-.38-T)/q,-.2,1)));}CAR.eT=m;});
  near(()=>{const it=state.items;state.items={};try{for(let h=0;h<4;h++){const e=Math.min(1.35,CAR.eT,el0+h*.33);dir(e);let l=camD;for(let s=2;s<=7;s++){const q=camD*s/7;_a.copy(camT).addScaledVector(camE,q);const r=_a.length();_a.divideScalar(r);if(q>1.1&&fpBlocked(_a,r-R-1.0)>0){l=camD*(s-1)/7-.15;break;}}if(l>L+.4){L=l;up=Math.max(0,e-el0);}if(L>3.3)break;}}finally{state.items=it;}});CAR.cL=L;CAR.cU=up;}L=Math.max(1.6,L);
 CAR.ce=ez(CAR.ce||0,up,dt*5);{const e=CAR.eT??1.5;CAR.em=e<(CAR.em??1.5)?ez(CAR.em??1.5,e,dt*14):ez(CAR.em??1.5,e,dt*2.5);}dir(Math.min(el0+CAR.ce,CAR.em));CAR.cl=L<(CAR.cl??L)?L:ez(CAR.cl??L,L,dt*3);camera.position.copy(camT).addScaledVector(camE,CAR.cl);
 {const r=camera.position.length();_a.copy(camera.position).divideScalar(r);const m=R+Math.max(near(()=>groundH(_a)),-.35)+.4;if(r<m)camera.position.setLength(m);}
 if(CAR.hit.t<.35){const k=(1-CAR.hit.t/.35)*CAR.hit.k*.16;camera.position.addScaledVector(U,Math.sin(CAR.hit.t*70)*k);}
 camera.up.copy(U);camera.lookAt(camT);};
{const u0=updateCamera;updateCamera=function(dt){u0(dt);if(CAR.on&&fp&&!flight&&!CIN.on&&!fp.inRocket&&CAR.on.ph==='drive'){camera3(dt);}if(typeof carMirrors==='function')carMirrors(dt)};
 /* him in it: until 13zy-car-cabin.js sits him down properly (carHands), the pose he has on a sofa */
 const a0=avatarUpdate;avatarUpdate=function(dt){const Q=CAR.on;if(!Q||!fp)return a0(dt);if(typeof carHands==='function'){a0(dt);carHands(dt);return;}const b=fp.board,s=fp.sit;fp.board=0;fp.sit={f:fp.f.clone(),car:1};try{a0(dt);}finally{fp.board=b;fp.sit=s;}
  if(avatar.visible){avatar.quaternion.copy(Q.o.quaternion);avatar.position.set(CARM.hip.l[0],CARM.hip.l[1]-.52,CARM.hip.l[2]+.02).applyQuaternion(Q.o.quaternion).add(Q.o.position);}};}
/* ---- undo, and the city putting things back: a drive is not a change to take back ---- */
const keep=()=>{const m={};for(const k in state.items){const r=state.items[k];if(isCar(r)&&!r.lot)m[k]={p:r.p,f:r.f,at:r.at,dr:r.dr||0};}return m;},back=m=>{for(const k in m){const r=state.items[k];if(!isCar(r)||r.lot||(r.dr||0)>=m[k].dr)continue;Object.assign(r,m[k]);const o=objs.items.get(k);if(o)carPose(o,r);}};
for(const n of['undo','redo','storeCheck']){const f0={undo,redo,storeCheck}[n],f=function(){const m=keep(),r=f0.apply(this,arguments);back(m);return r;};if(n==='undo')undo=f;else if(n==='redo')redo=f;else storeCheck=f;}
KB_ACTIONS.splice(KB_ACTIONS.findIndex(a=>a[1]==='edit'),0,['horn','walk','Car horn · Heal in the Depths',['KeyH']]);
CAR.api={step,frame,quat,near,penAt,groundAt,dirAt,surfAt,settle,stepStill,bang,drop(k){delete NR.items[k];},wheel:(i,o)=>dirAt(CARM.wheel[i][0],CARM.wheel[i][1],o),U,F,X,fresh(){NR.t=-9;}};
/* ---- the dial ---- */
let H=null,sig='';const ICO={l:'<svg viewBox="0 0 24 24"><path d="M11 4C4 4 3 9 3 12s1 8 8 8z" fill="#ffe9a8" stroke="#141a2b" stroke-width="2" stroke-linejoin="round"/><path d="M14 7l7-2M14 12h7M14 17l7 2" stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round"/></svg>'};
const hud=on=>{if(on&&!H){H=document.createElement('div');H.id='carHud';let t='';for(let i=0;i<=14;i++){/* 0 to 140, like the one in the car */const a=(-225+i*270/14)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),r=i%2?40:37;t+=`<path d="M${60+c*r} ${60+s*r}L${60+c*46} ${60+s*46}" stroke="#141a2b" stroke-width="${i%2?1.8:3.2}" stroke-linecap="round"/>`;}
  H.innerHTML=`<svg viewBox="0 0 120 120"><circle cx="60" cy="62" r="56" fill="#141a2b" opacity=".35"/><circle cx="60" cy="60" r="55" fill="#e8edf2" stroke="#141a2b" stroke-width="4"/><circle cx="60" cy="60" r="48" fill="#fff6e0" stroke="#141a2b" stroke-width="2.4"/>${t}<g class="nd"><path d="M57.6 64L60 20l2.4 44z" fill="#f26a12" stroke="#141a2b" stroke-width="1.8" stroke-linejoin="round"/></g><circle cx="60" cy="60" r="6.5" fill="#141a2b"/></svg><b class="kn">0</b><i class="gr">N</i><span class="lt">${ICO.l}</span><div class="ky"><span><kbd>${['fwd','left','back','right'].map(k=>kbName(kbBind(k))).join(' ')}</kbd>Drive</span><span><kbd>${kbName(kbBind('jump'))}</kbd>Handbrake</span><span><kbd>${kbName(kbBind('horn'))}</kbd>Horn</span><span><kbd>${kbName(kbBind('lotv'))}</kbd>Lights</span><span><kbd>C</kbd>Look back</span><span><kbd>${kbName(kbBind('view'))}</kbd>View</span><span><kbd class="rc" aria-label="Right click"></kbd>Get out</span></div>`;document.body.appendChild(H);}
 if(H){H.classList.toggle('on',!!on);document.body.classList.toggle('incar',!!on);if(on){sig='';const s=!profile.carTip;H.classList.toggle('tip',s);if(s){profile.carTip=1;saveProfile();CAR.tip=9;}}}};
let hn=0,hq=null,h0=[];/* each number is written only when it changes, the needle every third frame: a write makes the page work out its layout again */
const hudTick=dt=>{if(!H)return;if(hn++%3===0){if(!hq||hq[4]!==H)hq=[...['.nd','.kn','.gr','.lt'].map(q=>H.querySelector(q)),H];const k=Math.abs(CAR.v)*3.6*CAR_K,n=Math.round(k),a=Math.round(-135+Math.min(1,k/140)*270+(CAR.rpm>.9?Math.random()*2:0));
 if(h0[0]!==a)hq[0].style.transform=`rotate(${h0[0]=a}deg)`;if(h0[1]!==n)hq[1].textContent=h0[1]=n;if(h0[2]!==CAR.gear)hq[2].textContent=(h0[2]=CAR.gear).toUpperCase();if(h0[3]!==CAR.light)hq[3].style.opacity=(h0[3]=CAR.light)/2;}if(CAR.tip>0&&(CAR.tip-=dt)<=0)H.classList.remove('tip');};
}
