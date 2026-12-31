/* ---------- friends: a car somebody drives ----------
   Whoever sits at the wheel sends with his pose (13zy-co-4people, field c) where the car stands as seen from him (cp, cq), and its steering, gear, doors and lamps. So at the others' it goes as evenly as he does, and he never slips off his seat.
   The car's record stays off the line meanwhile (13zy-co-2world, see1): it goes over once, when the car stands again. At the others' the record goes along with the car drawn here (COW.calm keeps the healing off), so that they bump into it where it is.
   COP.wheels(F,p,q,z) his side: what stands in F.c · COP.car(X,F,dt) the others': every frame, right after X.g has its place · COP.carOff(X) he's out, or gone.
   He's out: the car stays where it was seen last until its record has come (COW.on.beetle), then it stands where that says. */
{
const _i=new THREE.Quaternion(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_u=new THREE.Vector3(),_f=new THREE.Vector3(),NEW=new Set(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
COP.wheels=(F,p,q,z)=>{const O=CAR.on;if(!O||!O.o||!F.c||F.c.key!==O.key)return;_i.copy(q).invert();_v.copy(O.o.position).sub(p).applyQuaternion(_i).divideScalar(z||1);_i.multiply(O.o.quaternion);F.c.cp=[_v.x,_v.y,_v.z];F.c.cq=[_i.x,_i.y,_i.z,_i.w];F.c.li=CAR.light|0;F.c.br=CAR.brk>.2?1:0;};
/* its engine, softer the further away it is (as the city's cars, 13c9c) */
const LP={on850:1.694127,on1900:1.705261},hum=(X,p,v)=>{if(!actx)return;const a=X.ce||(X.ce={}),k=typeof hearK==='function'?hearK(p,26):0,lo=Math.max(0,1-v/4);for(const n in LP){let e=a[n];if(k<.01&&!e)continue;if(!e){const b=smpLoad('car-'+n);if(!b)continue;const s=actx.createBufferSource(),g=actx.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+LP[n];g.gain.value=0;s.connect(g).connect(typeof sfxGain!=='undefined'?sfxGain:masterGain);s.start(0,.06);e=a[n]={s,g};}
  e.g.gain.setTargetAtTime(k*.42*(n==='on850'?lo:1-lo),actx.currentTime,.12);e.s.playbackRate.setTargetAtTime(n==='on850'?1:.72+v*.05,actx.currentTime,.12);}},
 hush=X=>{const a=X.ce;X.ce=null;if(a)for(const n in a)try{a[n].g.gain.setTargetAtTime(0,actx.currentTime,.1);a[n].s.stop(actx.currentTime+.6);}catch(e){}};
const stands=(k,r)=>{const o=objs.items.get(k);if(!o||!r||!r.p||!r.f||!r.at)return false;carPose(o,r);if(!r.at)return false;o.updateMatrixWorld(true);return true;};
COP.carOff=X=>{const k=X.ck;if(!k)return;X.ck=null;hush(X);const o=objs.items.get(k),C=o&&o.userData.car;if(C)try{C.set({lights:0,stop:0,rev:0,kmh:0,gear:'n',hand:1,doorL:0,doorR:0});}catch(e){}if(NEW.delete(k))stands(k,state.items[k]);};
COP.car=(X,F,dt)=>{/* only the host has cars there: from a guest it would move the host's own */if(X.id!=='h')return;const c=F.c,k=c&&c.key&&c.cp&&c.cq&&Object.hasOwn(state.items,c.key)&&state.items[c.key].type==='beetle'&&!(CAR.on&&CAR.on.key===c.key)?c.key:null;if(X.ck&&X.ck!==k)COP.carOff(X);if(!k)return;
  const o=objs.items.get(k),r=state.items[k];if(!o)return;_q.set(c.cq[0],c.cq[1],c.cq[2],c.cq[3]);if(_q.lengthSq()<.2)return;_q.normalize().premultiply(X.g.quaternion);_v.set(...c.cp).multiplyScalar(X.z||1).applyQuaternion(X.g.quaternion).add(X.g.position);
  _f.set(0,0,1).applyQuaternion(_q);const go=X.ck===k?_u.copy(_v).sub(o.position).dot(_f):0,far=Math.abs(go)>4;/* he was carried somewhere else */X.ck=k;if(!far){X.cw=((X.cw||0)+go/CARM.r)%6283.2;X.cv=(X.cv||0)+((dt>0?go/dt:0)-(X.cv||0))*Math.min(1,dt*8);}
  o.position.copy(_v);o.quaternion.copy(_q);const C=o.userData.car,v=Math.abs(X.cv||0);if(C)C.set({steer:cl(c.st||0,-1,1),roll:[X.cw,X.cw,X.cw,X.cw],gear:c.gear||'n',lights:c.li||0,stop:c.br?1:0,rev:c.gear==='r'?1:0,kmh:v*7.2,doorL:c.dL||0,doorR:c.dR||0,hand:0});o.updateMatrixWorld(true);hum(X,o.position,v);
  if(!NEW.has(k)){const u=_u.copy(_v).normalize();r.p=[u.x,u.y,u.z];_f.addScaledVector(u,-_f.dot(u)).normalize();r.f=[_f.x,_f.y,_f.z];}COW.calm(k,900);};
/* its record comes: only its place is new → nothing is made anew */
const place=new Set(['p','f','at','dr']);
COW.on.beetle=(k,r,old)=>{for(const q of new Set([...Object.keys(r),...Object.keys(old)]))if(!place.has(q)&&JSON.stringify(r[q])!==JSON.stringify(old[q]))return false;for(const X of COP.all())if(X.ck===k){NEW.add(k);return true;}return stands(k,r);};
}
