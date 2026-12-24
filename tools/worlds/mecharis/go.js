/* pictures of Mecharis:  r.sh file tools/worlds/go.js; r.sh eval 'GOTO("mecharis")'; r.sh file tools/worlds/mecharis/go.js
   MV(place|direction,[x,z,y],[x,z,y],fov) a picture with everything the camera would show; x, z in the place's own metres (z towards you from the works... see mecP)   MPH(n) the phase   MSUN(place,.7) */
(()=>{const D=d=>typeof d==='string'?mecFrame(d).o:d.isVector3?d:new V3(...d).normalize();
window.MPH=n=>{MEC.phDev=n;NODRAW(50,.1);return MEC.ph;};
window.MSUN=(d,v=.7)=>SUNUP(v,D(d));
window.MV=(d,e,t,f=55,w=960,h=560)=>{const F=typeof d==='string'?mecFrame(d):mecFrameAt(D(d)),P=q=>q.isVector3?q:mecOff(F,q[0],q[1]).clone().normalize().multiplyScalar(R+(q[2]||0)),E=P(e),T=P(t);const c0=camera.position.clone();camera.position.copy(E);camera.updateMatrixWorld(true);
  mecTick(.001,performance.now()/1000);for(const a of MEC_TK)a(.001,MEC.t||0);camera.position.copy(E);const s=VW(F.o,E,T,f,w,h);return s;};
return'MV MPH MSUN';})()
