/* ---------- flight paths that never pass through a planet ----------
   Each planet is a "keep out" ball a good bit bigger than the planet itself (room for trees, houses and the camera).
   A path first climbs straight up from where it starts, then, if a planet is in the way, swings round it along an arc
   until the way ahead is clear, and finally comes straight down onto where it lands. The corners are smoothed out */
const keepOut=(c,R0)=>({c:c.clone(),r:R0*1.22+9,R0});
function segHits(a,b,c,r){const ab=b.clone().sub(a),L2=ab.lengthSq();let t=L2>1e-9?c.clone().sub(a).dot(ab)/L2:0;t=Math.max(0,Math.min(1,t));return a.clone().addScaledVector(ab,t).distanceTo(c)<r;}
/* everything else solid in the sky while you fly: the other worlds, the wreck of Provisional Home, the sun and the moon. They all hold
   still during a flight (ORB.hold), so a path that is clear when you set off stays clear */
function skyBalls(from,dest){const L=[];for(const id of['home',...Object.keys(WORLDS)]){if(id===from||id===dest)continue;if(id==='home'&&profile.homeBoom){L.push({c:posOf('home').clone(),r:(DEB.Rh||10)*3.6,R0:(DEB.Rh||10)*3.2});continue;}
    const m=minis.get(id);if(m)L.push(keepOut(posOf(id),m.g.userData.R));}
  L.push({c:sunBall.position.clone(),r:sunBall.scale.x*1.5+8,R0:sunBall.scale.x*1.2});L.push({c:moon.position.clone(),r:moon.scale.x*1.6+3,R0:moon.scale.x*1.15});return L;}
/* A, B: start and end. onA, onB: the keep-out ball each one sits on (or null) */
function safePath(A,B,obs,onA,onB){const lift=(P,o)=>o?o.c.clone().add(P.clone().sub(o.c).normalize().multiplyScalar(Math.max(P.distanceTo(o.c),o.r*1.08))):null;
  const A1=lift(A,onA),B1=lift(B,onB),pts=[A];if(A1)pts.push(A1);let cur=A1||A;const tgt=B1||B;
  for(let n=0;n<8;n++){/* the first thing in the way */const ab=tgt.clone().sub(cur);let o=null,bt=9;for(const q of obs){if(!segHits(cur,tgt,q.c,q.r))continue;const t=q.c.clone().sub(cur).dot(ab)/Math.max(ab.lengthSq(),1e-6);if(t<bt){bt=t;o=q;}}if(!o)break;
    /* swing round this planet at a safe height, in the plane holding its centre, where we are and where we're going */
    const rr=Math.max(o.r*1.08,Math.min(cur.distanceTo(o.c),o.r*1.6)),d0=cur.clone().sub(o.c).normalize(),d1=tgt.clone().sub(o.c).normalize();
    let ax=new V3().crossVectors(d0,d1);if(ax.lengthSq()<1e-8)ax=new V3().crossVectors(d0,Math.abs(d0.y)<.9?new V3(0,1,0):new V3(1,0,0));ax.normalize();
    /* from further off: straight to the ball's edge (where the line touches it), not to the point nearest us */
    const far=cur.distanceTo(o.c),st=.14;let a0=0;if(far>rr*1.02){a0=Math.acos(Math.min(1,rr/far));}else{const p0=o.c.clone().addScaledVector(d0,rr);if(p0.distanceTo(cur)>.5)pts.push(p0);}
    let p=o.c.clone().addScaledVector(d0.clone().applyAxisAngle(ax,a0),rr);if(a0)pts.push(p);
    for(let a=a0+st;a<Math.PI*2;a+=st){if(!segHits(p,tgt,o.c,o.r))break;p=o.c.clone().addScaledVector(d0.clone().applyAxisAngle(ax,a),rr);pts.push(p);}cur=p;}
  if(B1)pts.push(B1);pts.push(B);
  const clean=[pts[0]];for(const p of pts.slice(1))if(p.distanceTo(clean[clean.length-1])>.8)clean.push(p);if(clean.length<2)clean.push(B.clone());
  return pathClear(new THREE.CatmullRomCurve3(clean,false,'centripetal'),obs,onA,onB);}
/* the last word: walk the finished curve; wherever it still cuts into something, those points are pushed out and the curve smoothed again.
   The two planets you fly between only count up to their own ground (the path starts and ends on it) */
function pathClear(C,obs,onA,onB){C.arcLengthDivisions=800;const n=140,P=C.getSpacedPoints(n),hard=o=>o===onA||o===onB?o.R0*1.03+1.2:o.r*.97;let bad=false;
  for(let it=0;it<10;it++){let hit=false;for(let i=3;i<=n-3;i++)for(const o of obs){const d=P[i].clone().sub(o.c),L=d.length(),r=hard(o);if(L<r){P[i].copy(o.c).addScaledVector(L>1e-4?d.divideScalar(L):new V3(0,1,0),r*1.015);hit=bad=true;}}
    if(!hit)break;for(let i=2;i<n-1;i++)P[i].multiplyScalar(2).add(P[i-1]).add(P[i+1]).multiplyScalar(.25);}
  if(!bad)return C;const Q=new THREE.CatmullRomCurve3(P.filter((_,i)=>i%2===0||i===n),false,'centripetal');Q.arcLengthDivisions=800;return Q;}
/* how far along the path (0..1) after a share t of the flight. Every flight takes the same time (the user's rule), so a longer way means a faster
   rocket: the first and last stretch are always the same gentle lift-off and landing, the rest is added as speed in between */
function flightK(t,L){const L0=Math.min(L,70),t2=t*t,t3=t2*t;return Math.max(0,Math.min(1,(L0*(3*t2-2*t3)+(L-L0)*(10*t3-15*t2*t2+6*t3*t2))/Math.max(L,1e-3)));/* never past the end: the curve has no point there */}
/* keep a camera outside every planet: anything inside one is pushed back out to just above its ground */
function camOutside(p,planets){for(const[c,r]of planets){const d=p.clone().sub(c),L=d.length();if(L<r)p.copy(c).addScaledVector(L>1e-6?d.divideScalar(L):new V3(0,1,0),r);}return p;}
