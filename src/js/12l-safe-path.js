/* ---------- flight paths that never pass through a planet ----------
   Each planet is a "keep out" ball a good bit bigger than the planet itself (room for trees, houses and the camera).
   A path first climbs straight up from where it starts, then, if a planet is in the way, swings round it along an arc
   until the way ahead is clear, and finally comes straight down onto where it lands. The corners are smoothed out */
const keepOut=(c,R0)=>({c:c.clone(),r:R0*1.22+9,R0});
function segHits(a,b,c,r){const ab=b.clone().sub(a),L2=ab.lengthSq();let t=L2>1e-9?c.clone().sub(a).dot(ab)/L2:0;t=Math.max(0,Math.min(1,t));return a.clone().addScaledVector(ab,t).distanceTo(c)<r;}
/* A, B: start and end. onA, onB: the keep-out ball each one sits on (or null) */
function safePath(A,B,obs,onA,onB){const lift=(P,o)=>o?o.c.clone().add(P.clone().sub(o.c).normalize().multiplyScalar(Math.max(P.distanceTo(o.c),o.r*1.08))):null;
  const A1=lift(A,onA),B1=lift(B,onB),pts=[A];if(A1)pts.push(A1);let cur=A1||A;const tgt=B1||B;
  for(let n=0;n<4;n++){const o=obs.find(o=>segHits(cur,tgt,o.c,o.r));if(!o)break;
    /* swing round this planet at a safe height, in the plane holding its centre, where we are and where we're going */
    const rr=Math.max(o.r*1.08,Math.min(cur.distanceTo(o.c),o.r*1.6)),d0=cur.clone().sub(o.c).normalize(),d1=tgt.clone().sub(o.c).normalize();
    let ax=new V3().crossVectors(d0,d1);if(ax.lengthSq()<1e-8)ax=new V3().crossVectors(d0,Math.abs(d0.y)<.9?new V3(0,1,0):new V3(1,0,0));ax.normalize();
    const st=.14;let p=o.c.clone().addScaledVector(d0,rr);if(p.distanceTo(cur)>.5)pts.push(p);
    for(let a=st;a<Math.PI*2;a+=st){p=o.c.clone().addScaledVector(d0.clone().applyAxisAngle(ax,a),rr);pts.push(p);if(!segHits(p,tgt,o.c,o.r))break;}cur=p;}
  if(B1)pts.push(B1);pts.push(B);
  const clean=[pts[0]];for(const p of pts.slice(1))if(p.distanceTo(clean[clean.length-1])>.8)clean.push(p);if(clean.length<2)clean.push(B.clone());
  return new THREE.CatmullRomCurve3(clean,false,'centripetal');}
/* keep a camera outside every planet: anything inside one is pushed back out to just above its ground */
function camOutside(p,planets){for(const[c,r]of planets){const d=p.clone().sub(c),L=d.length();if(L<r)p.copy(c).addScaledVector(L>1e-6?d.divideScalar(L):new V3(0,1,0),r);}return p;}
