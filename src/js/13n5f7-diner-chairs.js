/* ---------- guests at a table with the chairs pushed in ----------
   A chair close to its table (tuckOf, 12w-lot-tuck) is pulled out for a guest, who comes round its side, sits down and slides back in with it, like the player (12o1); the same backwards to get up.
   rslPull(key, rec, object, x, z, turn): how that seat is pulled: {k, d metres, sd: free sides} or null (seat.pul, worked out in 13n5f with the places). rslSitIn = the sit command of 13n5 for such a seat. A bench stays (pul.e = how far to its ends): down at the end where nobody sits in the way, then along it.
   rslChairHome(key?) puts a chair (all of them) back where it stands in the save; rslChairs(dt): nobody on it any more → it slides back */
var RSPUL=new Map();
function rslPull(k,rec,o,x,z,a){const tab=tuckOf(rec);if(!tab||tab.d>=.62)return null;let d=.66-tab.d;const C={p:o.position.clone(),q:o.quaternion.clone()};
  if(!TUCK.slide.has(rec.type)){/* a bench: down at its end, then along it */if(tab.d>.45)return null;const b=footBox(rec),e={1:b.x1-x,[-1]:x-b.x0},sd=[1,-1].filter(s=>sitFree(C,x+s*(e[s]+.30),z+.04));return sd.length?{k,d:0,sd,e,x}:null;}
  const y0=o.position.length()-R,b=footBox(rec).z0,A=sitAt(C,x,.3,b+.05).normalize();while(d>.05&&fpCross(A,sitAt(C,x,.3,b-d-.02).normalize(),y0))d-=.1;d=Math.max(0,d);if(d<.12)return null;
  return{k,d,sd:[1,-1].filter(s=>sitFree(C,x+Math.cos(a)*s*.50+Math.sin(a)*(.06-d),z-Math.sin(a)*s*.50+Math.cos(a)*(.06-d)))};}
function rslChairAt(P,f,off){const o=objs.items.get(P.k);if(!o)return;let B=RSPUL.get(P.k);if(!B||B.o!==o)RSPUL.set(P.k,B={o,p:o.position.clone()});B.off=off;B.f=f;B.t=.15;o.position.copy(B.p).addScaledVector(f,-off);o.updateMatrixWorld(true);}
function rslChairHome(k){for(const[q,B]of RSPUL)if(k==null||q===k){if(B.o.parent){B.o.position.copy(B.p);B.o.updateMatrixWorld(true);}RSPUL.delete(q);}}
function rslChairs(dt){for(const[k,B]of RSPUL){if((B.t-=dt)>0)continue;B.off*=Math.exp(-dt*9);if(!B.o.parent||B.off<.004){rslChairHome(k);continue;}B.o.position.copy(B.p).addScaledVector(B.f,-B.off);B.o.updateMatrixWorld(true);}}
const _rciU=new THREE.Vector3(),_rciX=new THREE.Vector3(),_rciA=new THREE.Vector3(),_rciB=new THREE.Vector3();
function rslSitIn(N,c,dt,t){const s=c.sit,P=s.pul,up=!(c.wait>0),T=dt>.2?.5:2.2;if(!up){c.wait-=dt;c.k=Math.min(1,c.k+dt/T);}else c.k=Math.max(0,c.k-dt/(T*.85));const k=c.k,lb=N.back.length(),ls=s.p.length(),u=_rciU.copy(s.p).normalize(),x=_rciX.crossVectors(u,s.f).normalize();
  if(!c.sd||up&&P.e&&!c.su){c.su=up;const l=c.sd||(_rciA.copy(N.back).sub(s.p).dot(x)<0?-1:1),/* nobody sits in the way */sd=P.e&&N.V?.seats?P.sd.filter(q=>!N.V.seats.some(o=>o!==s&&o.who&&o.who!==N&&o.pul?.k===P.k&&(o.pul.x-P.x)*q>0)):P.sd,S=sd.length?sd:P.sd;c.sd=S.includes(l)||!S.length?l:-l;}
  const at=(v,l,q,h)=>v.copy(s.p).addScaledVector(s.f,l).addScaledVector(x,q).setLength(h),a=pS(0,.30,k),b=pS(.27,.46,k),q=pS(.46,.68,k),off=P.d*((up?1:pS(.08,.28,k))-pS(.76,1,k)),p0=_nB.copy(N.p),w=P.e?P.e[c.sd]+.30:P.sd.length?.50:.40;
  N.p.copy(N.back).lerp(at(_rciA,.06-P.d,c.sd*w,lb),a).lerp(at(_rciA,.33-P.d,0,lb),b).setLength(lb);if(P.e){const h=lb+(ls-lb)*pS(0,.8,q),g=pS(.34,.60,k);N.p.copy(N.back).lerp(at(_rciA,.05,c.sd*w,lb),a).lerp(at(_rciA,0,c.sd*Math.max(0,P.e[c.sd]-.16),lb),g);N.p.lerp(at(_rciA,0,0,lb),pS(.64,1,k)).setLength(h);}else N.p.lerp(at(_rciA,-off,0,ls),q).setLength(lb+(ls-lb)*pS(0,.8,q));if(!P.e&&(off>1e-4||RSPUL.has(P.k)))rslChairAt(P,s.f,off);
  const walk=q<=0&&k<1&&k>0;N.v=walk&&dt>0&&dt<.2?Math.min(1.4,p0.distanceTo(N.p)/dt):0;if(N.v)N.ph+=pplGait(N)[2]*6.283185*dt;N.sq=q;N.fy=Math.max(-.60,Math.min(0,(lb-N.p.length())/N.sc));
  if(dt>.2)N.f.copy(s.f);else{_rciB.copy(N.p).sub(p0);pplTurn(N,k<.27&&_rciB.lengthSq()>1e-6?_rciB:s.f,dt,k<.27?8:9);}
  N.pose=q>.62?c.pose||'sit':'stand';if(!up&&c.each)c.each(dt,t);if(up&&k<=(P.sd.length?.30:0)){/* off from beside the chair, which slides back by itself */if(!P.sd.length)N.p.copy(N.back);N.sq=0;N.at=N.bat;N.v=0;N.cmd=null;}}
