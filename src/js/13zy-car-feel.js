/* ---------- the car: how it feels ----------
   The driving itself (13zy-car-drive) stays what it is; this is the rubber on top, seen and not driven: a soft second body on springs (FL) that nods when he brakes, rocks back when it stands, sits down on its tail when he
   pulls away, leans out of bends, and squashes when it lands.  t nose up, p leaning, y sunk, q squashed (1 = as it is); each with its speed (vt vp vy vq).
   carFeelOn(o) lays it over the model after show() has placed it, the wheels stay on the ground: carFeelSus(i) says how much each has to come up for that. Nothing of it is kept in the save.
   The camera: opens up with speed (camera.fov, given back exactly), falls behind when he steps on it and runs up when he brakes (carFeelCam), dips at a landing.
   The turn out of reverse (CAR.jt, in the drive's step): backwards faster than 2.2 m/s, handbrake and a side: it whips round and rolls on forwards. */
var carFeel,carFeelOn,carFeelSus,carFeelCam,carFeelReset;
{
const FL={t:0,vt:0,p:0,vp:0,y:0,vy:0,q:1,vq:0,a:0,l:0,z:0,fv:0,set:0},cl=(v,a,b)=>v<a?a:v>b?b:v,ez=(a,b,k)=>a+(b-a)*(1-Math.exp(-k)),X=new THREE.Vector3(1,0,0),Z=new THREE.Vector3(0,0,1),q=new THREE.Quaternion();
let lt=9,air=0;
carFeelReset=()=>{FL.t=FL.p=FL.y=FL.vt=FL.vp=FL.vy=FL.vq=FL.a=FL.l=0;FL.q=1;FL.z=0;air=0;};
carFeel=dt=>{if(!(dt>0))return;const on=CAR.on4>1&&CAR.wet<.2,bump=CAR.hit.t<.12;FL.a=ez(FL.a,on&&!bump?cl(CAR.ac||0,-13,9):0,dt*16);FL.l=ez(FL.l,on?cl(CAR.v*CAR.w,-12,12):0,dt*12);
 if(CAR.air>.05)air=CAR.air;else if(air){if(air>.18){const k=cl(air*1.25,.25,1);FL.vy-=1.15*k;FL.vq-=2.6*k;FL.vt+=(CAR.v>2?-.5:0)*k;lt=0;}air=0;}lt+=dt;
 const n=Math.max(1,Math.min(5,Math.ceil(dt/.012))),h=dt/n;for(let i=0;i<n;i++){FL.vt+=(-FL.t*78-FL.vt*5.2+FL.a*.44)*h;FL.t+=FL.vt*h;FL.vp+=(-FL.p*70-FL.vp*5.4+FL.l*.52)*h;FL.p+=FL.vp*h;FL.vy+=(-FL.y*150-FL.vy*8)*h;FL.y+=FL.vy*h;FL.vq+=((1-FL.q)*210-FL.vq*9.5)*h;FL.q+=FL.vq*h;}
 FL.t=cl(FL.t,-.10,.09);FL.p=cl(FL.p,-.13,.13);FL.y=cl(FL.y,-.10,.05);FL.q=cl(FL.q,.80,1.10);};
/* the wheels don't lean with it */
carFeelSus=i=>{const w=CARM.wheel[i];return cl(CAR.sus[i]-w[1]*FL.t-w[0]*FL.p-FL.y,-.17,.15);};
carFeelOn=o=>{o.quaternion.multiply(q.setFromAxisAngle(X,-FL.t)).multiply(q.setFromAxisAngle(Z,FL.p));o.position.addScaledVector(CAR.api.U,FL.y);const s=CAR.on.ph==='drive'?FL.q:1,b=1+(1-s)*.45;o.scale.set(b,s,b);};
/* metres nearer or further, and metres down */
carFeelCam=dt=>{FL.z=ez(FL.z,cl((CAR.ac||0)*.09,-.95,.6)*(CAR.v>0?1:-.4),dt*3.2);return FL.z;};
const dip=()=>lt<1?-.34*Math.exp(-lt*5)*Math.sin(lt*17):0;
{const u0=updateCamera;updateCamera=function(dt){if(FL.set){if(Math.abs(camera.fov-FL.set)<1e-6)camera.fov-=FL.fv;FL.set=0;}u0(dt);const d=CAR.on&&fp&&!flight&&!CIN.on&&CAR.on.ph==='drive';FL.fv=ez(FL.fv,d?cl((Math.abs(CAR.v)-5)/9,0,1)*(fp.tp?11:7)+(CAR.air>.25?3:0):0,dt*2.4);
  if(d&&fp.tp)camera.position.addScaledVector(CAR.api.U,dip());
  if(FL.fv>.05){camera.fov+=FL.fv;FL.set=camera.fov;camera.updateProjectionMatrix();}else if(FL.fv){FL.fv=0;camera.updateProjectionMatrix();}};}
window.carFeelDev=()=>FL;
}
