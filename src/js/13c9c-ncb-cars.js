/* ---------- somebody drives through the district (13c9c) ----------
   Every one to three minutes (sooner after you've come) an Escarabajo comes along the avenue, turns in by the rocket, goes round the streets on the right-hand side, stops at the light, for people and for you, and leaves by the avenue. Out there it comes and goes behind the horizon.
   NCR.c = {g the car (13zx-car), L the way: points every STEP metres [dir], s metres along it, v speed, N who drives (a person of 13c5 on a seat), st: what the light stops}. The light, the signs: ncbRoadside. Sounds: two of the car's own loops (13zy-car-sound's files).
   Test: NCR.go() = one comes now, NCR.go(style) in those looks. */
var NCR={c:null,w:35};
{
const _v=new V3(),_u=new V3(),_w=new V3(),_m=new THREE.Matrix4(),STEP=.25,any=l=>l[Math.floor(Math.random()*l.length)];
/* ================= the way ================= */
/* z of the avenue at x, off metres to its right (seen going +x) */
const AV=()=>{let b=null,bd=1e9;const q=ncbD(0,31);for(const a of CITY_AVE){const d=Math.abs(q.dot(a));if(d<bd){bd=d;b=a;}}return b;};
const aveZ=(x,off)=>{const a=AV(),f=z=>ncbD(x,z,_v).dot(a)*NCB_R;let z0=20,z1=44;const s=Math.sign(f(z1)-f(z0));if(f(z0)*f(z1)>0)return null;for(let i=0;i<24;i++){const m=(z0+z1)/2;if(f(m)*s>0)z1=m;else z0=m;}return(z0+z1)/2+off;};
const way=()=>{const out=Math.random()<.5?-1:1,P=[],av=(x,o)=>{const z=aveZ(x,o);if(z!=null)P.push([x,z,0]);};
 for(let x=-58;x<=-12;x+=4)av(x,1.05);const c=(x,z,r)=>P.push([x,z,r]);c(-5.75,aveZ(-5.75,1.05),3.2);c(-5.75,7.85,2.2);c(15.05,7.85,1.9);c(15.05,-15.75,2.4);c(-7.25,-15.75,2.2);c(-7.25,aveZ(-7.25,out>0?1.05:-1.05),3);
 for(let x=out>0?-1:-13;Math.abs(x)<60;x+=4*out)av(x,out>0?1.05:-1.05);
 /* corners rounded: a curve from r before to r after */const Q=[];P.forEach((p,i)=>{const a=P[i-1],b=P[i+1],r=p[2];if(!r||!a||!b){Q.push(p);return;}const t=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.min(r,l*.48)/l;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];},A=t(a),B=t(b);for(let k=0;k<=8;k++){const u=k/8,w=1-u;Q.push([w*w*A[0]+2*u*w*p[0]+u*u*B[0],w*w*A[1]+2*u*w*p[1]+u*u*B[1]]);}});
 const L=[];let rest=0;for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let d=rest;for(;d<l;d+=STEP)L.push([a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]);rest=d-l;}return L;};
const pt=(L,s,o)=>{const q=Math.max(0,Math.min(L.length-1.001,s/STEP)),i=Math.floor(q),k=q-i,a=L[i],b=L[i+1];return ncbD(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,o);};
/* how much it bends at s: radians a metre */
const bend=(L,s)=>{const i=Math.floor(s/STEP),a=L[i-3],b=L[i],c=L[i+3];if(!a||!c)return 0;let d=Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d/(3*STEP);};
/* ================= the light and the signs ================= */
const LT=[-4.42,25.1],RS=[['roadlight','post',...LT,0],['roadsign','n30',-4.42,22.6,0],['roadsign','walk',-8.62,21.4,Math.PI],['roadsign','bend',11.2,9.05,-Math.PI/2]];let side=null;
let sideN=0;const ncbRoadside=()=>{if(side||!ncbG())return;side=new THREE.Group();side.name='ncbRoad';side.userData.an=[];for(const[t,s,x,z,a]of RS){if(ncbOff(x,z,.4))continue;const o=ITEM_BY[t].make({type:t,lk:{s}}),F=ncbFr(x,z,a);_m.makeBasis(F.x,F.o,F.z);o.quaternion.setFromRotationMatrix(_m);o.position.copy(F.o).multiplyScalar(R+.03);side.add(o);side.userData.an.push(o);}ncbG().add(side);};
NCB.boxers.push(B=>{for(const[,,x,z]of RS)if(!ncbOff(x,z,.4))B.push([x,z,.14,.14,0]);});
const red=()=>!ncbOff(...LT,.4)&&roadDev.sig(Date.now()/1000,0)!=='g';
/* ================= coming and going ================= */
const LOOKS=['own','two','mint','flo','surf','bug','rod','race'];
const drop=()=>{const c=NCR.c;if(!c)return;NCR.c=null;c.g.removeFromParent();if(c.N){c.N.gone=1;c.N.on=false;c.N.seat=null;}hush(c);NCB.peopleSync();};
NCR.go=s=>{drop();const L=way();if(L.some(p=>!isFinite(p[1])||ncbOff(p[0],p[1],.9)))return false;const g=ITEM_BY.beetle.make({type:'beetle',lk:{s:s||any(LOOKS)}});g.visible=false;ncbG().add(g);const seat=new THREE.Object3D(),h=CARM.hip.l;seat.position.set(h[0],h[1]+NCR.SY,h[2]);g.add(seat);
 NCR.c={g,C:g.userData.car,L,s:0,v:6,seat,N:null,st:null,roll:[0,0,0,0],wt:0,hn:0,a:{}};
 const cr=L.findIndex(p=>p[1]<28.6&&p[0]>-7&&p[0]<-4),ex=L.findIndex((p,i)=>i>cr+40&&p[0]<-6.9&&p[0]>-8&&p[1]>25.3);NCR.c.st=[[cr*STEP-1.95],[ex*STEP-1.95]].map(q=>q[0]);NCB.peopleSync();return true;};NCR.SY=-.16;
NCB.folk.push(want=>{const c=NCR.c;if(c)want.set('driver',{make:()=>{const N=NCB.person(Math.floor(Math.random()*1e6),{nm:'Driver'});N.p.copy(c.g.position);N.on=true;N.seat=c.seat;N.pose='ride';N.act=()=>'Hello';N.say=()=>{honk(c);PW.say('driver',N.nm,[any(['Nice street. Who built it?','Looking for a parking spot since Tuesday.','Is this the way to the noodles?','The light likes me. It is red every time.'])],[['Bye',()=>{}]],{pitch:.95});};N.g=function*(){while(NCR.c===c)yield{pose:'ride',wait:3};N.gone=1;}();c.N=N;return N;}});});
/* ================= what you hear ================= */
const LP={on850:1.694127,on1900:1.705261},loud=c=>typeof hearK==='function'?hearK(c.g.position,26):0;
const noise=(c,dt)=>{if(!actx)return;const k=loud(c),lo=Math.max(0,1-c.v/4);for(const n in LP){let a=c.a[n];if(k<.01&&!a)continue;if(!a){const b=smpLoad('car-'+n);if(!b)continue;const s=actx.createBufferSource(),v=actx.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+LP[n];v.gain.value=0;s.connect(v).connect(typeof sfxGain!=='undefined'?sfxGain:masterGain);s.start(0,.06);a=c.a[n]={s,v};}
  a.v.gain.setTargetAtTime(k*.42*(n==='on850'?lo:1-lo),actx.currentTime,.12);a.s.playbackRate.setTargetAtTime(n==='on850'?1:.72+c.v*.05,actx.currentTime,.12);}};
const hush=c=>{for(const n in c.a){try{c.a[n].v.gain.setTargetAtTime(0,actx.currentTime,.1);c.a[n].s.stop(actx.currentTime+.6);}catch(e){}}c.a={};};
const honk=c=>{const k=loud(c);c.hn=.45;if(k>.02&&actx)sample('car-horn',{g:.4*k,dur:.35});};
/* ================= driving ================= */
/* metres free ahead: who stands or walks in the lane */
const free=c=>{let m=99,who=0;const F=c.f,X=c.x,o=c.g.position,see=(p,w)=>{_w.copy(p).sub(o);const z=_w.dot(F)-1.95,x=Math.abs(_w.dot(X));if(z>-.6&&z<7&&x<1.15&&Math.abs(_w.dot(c.u))<2&&z<m){m=z;who=w;}};if(fp&&!fp.inRocket&&fp.y<1.5)see(_v.copy(fp.p).multiplyScalar(R+fp.y),1);if(typeof CAR!=='undefined'&&CAR.on)see(_v.copy(CAR.p).multiplyScalar(R),1);if(c.wt<9)for(const N of NCP.L)if(N.on&&N!==c.N&&!N.zz)see(N.p,2);return[m,who];};
const drive=(c,dt)=>{if(!c.C.real&&c.s>.1)return;/* sets off once its model is there */const L=c.L,end=(L.length-6)*STEP;let want=6.2;for(const d of[1.5,3,5,7])if(Math.abs(bend(L,c.s+d))>.12)want=Math.min(want,2.6+d*.35);
 for(const s of c.st){const d=s-c.s;if(d>-.4&&d<9&&red())want=Math.min(want,Math.max(0,(d-.2)*1.1));}
 if(c.f){const[m,who]=free(c);if(m<6){const w=Math.max(0,(m-1.0)*1.2);want=Math.min(want,w);if(w<.2){c.wt+=dt;if(who===1&&c.wt>5&&!(c.hw>0)){honk(c);c.hw=9;}}}else if(c.wt>0)c.wt=Math.max(0,c.wt-dt*2);}c.hw=(c.hw||0)-dt;
 const br=want<c.v-.05;c.v+=Math.max(-7*dt,Math.min(2.4*dt,want-c.v));if(c.v<.02)c.v=0;c.s+=c.v*dt;if(c.s>=end){drop();return;}
 const p=pt(L,c.s,_v).clone(),a=pt(L,c.s+1.17,_u).clone(),b=pt(L,c.s-1.17,_w).clone(),f=(c.f=c.f||new V3()).copy(a).sub(b);c.u=p;f.addScaledVector(p,-f.dot(p)).normalize();c.x=(c.x||new V3()).crossVectors(p,f);
 const g=c.g;_m.makeBasis(c.x,p,f);g.quaternion.setFromRotationMatrix(_m);g.position.copy(p).multiplyScalar(R+.036);const real=!!(g.userData.car&&g.userData.car.real);g.visible=true;if(c.N)c.N.on=real;if(c.hn>0)c.hn-=dt;
 for(let i=0;i<4;i++)c.roll[i]=(c.roll[i]+c.v*dt/CARM.r)%6283.2;const st=Math.max(-1,Math.min(1,bend(L,c.s+1.2)*2.35/CARM.lock));c.steer=(c.steer||0)+(st-(c.steer||0))*Math.min(1,dt*7);
 c.C.set({steer:c.steer,roll:c.roll,lights:(LIT.dayK||0)<.5?2:0,stop:br||!c.v?1:0,left:c.steer>.3&&Date.now()%800<400?1:0,right:c.steer<-.3&&Date.now()%800<400?1:0,kmh:c.v*3.6,horn:c.hn>0?1:0});noise(c,dt);};
/* you can't walk through it */
{const b0=fpBlocked;fpBlocked=function(d,y=-1e9){const p=b0(d,y),c=NCR.c;if(p>0||y<-1e8||!c||!c.f||!c.C.real||y>1.3)return p;_w.copy(d).normalize().multiplyScalar(R).sub(_u.copy(c.u).multiplyScalar(R));const x=.95-Math.abs(_w.dot(c.x)),z=2.1-Math.abs(_w.dot(c.f)+.09);return x>0&&z>0?Math.min(x,z):p;};}
NCB.enters.push(on=>{drop();if(side){side.removeFromParent();side=null;}NCR.w=30;});
NCB.ticks.push((dt,near)=>{if(!NCB.scanned)return;if(!side){/* their shapes are made in pieces first (12w8b2) */if(sideN<900&&RS.reduce((n,[t,s])=>n+(styReady({type:t,lk:{s}},1)?0:1),0)){sideN++;return;}ncbRoadside();}if(side){if(side.parent!==ncbG()){side=null;return;}const t=NCB.t;if(near)for(const o of side.userData.an)if(o.userData.anim)o.userData.anim(t);}
 if(!near||!fp||flight||fp.inRocket||!showAll){if(NCR.c)drop();return;}if(NCR.c){drive(NCR.c,Math.min(dt,.1));return;}
 if((NCR.w-=dt)>0||LIFE.now&&LIFE.now.k==='fest'||typeof ITEM_BY.beetle?.make!=='function')return;NCR.w=60+Math.random()*120;NCR.go();});
}
