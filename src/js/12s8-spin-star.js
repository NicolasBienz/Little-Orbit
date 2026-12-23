/* ---------- Little's spin and star double jumps ----------
   Made from scratch (the user's wish: no odd bending of the arms). Each arm is one straight line from the shoulder: it only ever swings, as a whole, and never folds
   at the elbow. Where it points is a height (deg: -90 hanging, 0 straight out, 90 up) and a sweep (deg forward +, back -), as curves over the whole move
   (f 0..1, wgKey in 12y: smooth, still for an instant at every key). ljPose sets arms and legs, ljBody the turn and the stretch, ljArm puts the arm there (from laNow, 12s1).
   spin: arms swing out and up as he winds up the other way, two quick turns standing tall like a top with his legs together, arms trailing a little behind
         the turn, then they float down as it slows to face front again.
   star: a dip with arms down along his sides, then everything shoots out at once into a big flat X, holds it with a little rock, and closes the way it came */
var LJ={
  spin:{k:[[0,0],[.12,1],[.84,1],[1,0]],up:[[0,-62],[.20,14],[.34,6],[.62,10],[1,-60]],sw:[[0,0],[.16,16],[.36,-22],[.62,-14],[.86,4],[1,0]],
    turn:[[0,0],[.13,-.42],[1,12.566]],tall:[[0,1],[.13,.93],[.36,1.10],[.68,1.05],[.90,.98],[1,1]],kick:[[0,.10],[.13,.34],[.36,-.05],[.8,-.03],[1,.10]],wide:[[0,0],[.13,.02],[.34,-.016],[.75,-.012],[1,0]]},
  star:{k:[[0,0],[.10,1],[.88,1],[1,0]],up:[[0,-66],[.16,-74],[.36,44],[.46,36],[.70,39],[1,-62]],sw:[[0,0],[.16,-10],[.36,4],[.7,2],[1,0]],
    tall:[[0,1],[.16,.88],[.34,1.09],[.46,1.0],[.72,1.02],[1,1]],kick:[[0,0],[.16,.42],[.34,-.04],[.72,0],[1,.08]],wide:[[0,0],[.16,.0],[.35,.215],[.46,.185],[.72,.195],[.94,.01],[1,0]],rock:[[0,0],[.34,0],[.50,.11],[.66,-.08],[.82,.02],[1,0]]}};
function ljPose(T,U,dj,f){const J=LJ[dj],k=wgKey(J.k,f);T.djP={dj,f,k,up:wgKey(J.up,f)*Math.PI/180,sw:wgKey(J.sw,f)*Math.PI/180};
  const set=(n,v)=>{U[n].value+=(v-U[n].value)*k;};set('uKick',wgKey(J.kick,f));set('uSpread',wgKey(J.wide,f));set('uFlut',0);set('uTw',0);}
function ljBody(T,dj,f){const J=LJ[dj],y=wgKey(J.tall,f),x=1/Math.sqrt(y);T.mov.scale.y*=y;T.mov.scale.x*=x;T.mov.scale.z*=x;
  if(dj==='spin')T.mov.rotation.y+=wgKey(J.turn,f);else{T.mov.rotation.z+=wgKey(J.rock,f);T.mov.rotation.x-=.10*wgKey(J.wide,f)/.19;}}
/* o: the arm as it would be; swung (never shortened) to where the move wants it. The hand carries on in a line with it, palm to the front */
function ljArm(T,i,o){const P=T.djP,s=i?1:-1,k=P.k;if(k<=0)return;
  /* the sweep goes against the turn, so in the spin one arm trails forward and the other back */const sw=P.dj==='spin'?P.sw*(i?1:-1):P.sw,c=Math.cos(P.up);
  const to=new V3(s*c*Math.cos(sw),Math.sin(P.up),c*Math.sin(sw)),a=o.W.clone().sub(o.S),l=a.length()||1e-4;a.divideScalar(l);
  /* both arms go up round the outside, never through his body: blend the angles, not the points */
  const e0=Math.asin(Math.max(-1,Math.min(1,a.y))),h0=Math.atan2(a.z,s*a.x),e1=Math.asin(to.y),h1=Math.atan2(to.z,s*to.x),e=e0+(e1-e0)*k,h=h0+(h1-h0)*k,ce=Math.cos(e),L=LA.L*2,r=l+(L*.998-l)*k;
  const W=o.S.clone().add(new V3(s*ce*Math.cos(h),Math.sin(e),ce*Math.sin(h)).multiplyScalar(r)),pole=o.E.clone().sub(o.S).addScaledVector(a,-o.E.clone().sub(o.S).dot(a));pole.multiplyScalar(1-k);pole.z-=.04;
  const S=o.S.clone(),q=o.Q.clone(),n=laNew();n.S.copy(S);laReach(n,i,W,pole,new V3(0,-.15,1));const held=T.arm[i].hq;o.E.copy(n.E);o.W.copy(n.W);o.Q.copy(held?q:q.slerp(n.Q,k));}
