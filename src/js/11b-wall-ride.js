/* ---------- wall riding: running along the outside of a building ----------
   Jump beside a wall holding forward and he catches it and runs along it at full speed, holding his height, as long as his breath lasts
   (it costs the same as running). Let go of forward, or run out of breath, and he slides down it, quickly; back lets go.
   He rides one straight wall (or the side of a connector, which may curve gently). Corners aren't taken for him: at an outside corner, or
   where the wall ends, he leaps off its end; a wall across his way stops him. Space jumps off, and he can catch a wall again right away:
   still holding forward he drifts back to it, after the jump or after a double jump on top of it; turned round in mid-air he rides back the
   other way; looking away from the wall, he kicks clear of it.
   How he follows it: the distance to the wall pieces in line with his, melted together (a smooth minimum, WRK.K), is a field without
   kinks; he runs along the line where it equals WRK.GAP. All of it is done with real points in space, so it is straight along flat lots
   and curves with connectors.
   fp.wr = the ride while it lasts: {n (off the wall), up, dir (along it), sg (+1 wall on his left, -1 on his right), v, h (his heading), ...}
   WRA = what his animation (12s3) and the view need, eased in and out also after the ride has ended; WRA.hop = after a jump off a wall */
var WRK={V:6.4,GAP:.3,K:4.5,REACH:.62,SLIDE:3.4};
var WRA={k:0,yaw:0,up:null,n:null,off:null,offT:9,cool:0,cam:0,hop:null};
function wrAng(a,b,up){return Math.atan2(new V3().crossVectors(a,b).dot(up),a.dot(b));}
var wrSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* a spring in steps short enough to stay calm at any frame rate: o[k] heads for `to`; w how quick, z how bouncy (1 = not at all) */
function wrSpring(o,k,to,w,z,dt){const v=k+'_v';let n=Math.max(1,Math.ceil(dt*w*3)),h=dt/n;if(o[v]==null)o[v]=0;while(n--){o[v]+=((to-o[k])*w*w-2*z*w*o[v])*h;o[k]+=o[v]*h;}return o[k];}
/* the walls near a point at his height, one group per straight line of wall pieces (or per side of a connector) */
function wrGroups(P){const G=[],y=P.length()-R,d=P.clone().normalize();
  for(const[id,F]of LF){if(d.dot(F.c)<=.2)continue;const X=P.dot(F.ex),Z=P.dot(F.ez),H=P.dot(F.c)-(R-(F.s||0));
    if(Math.abs(X)>F.w*T/2+8||Math.abs(Z)>F.h*T/2+8||H<-4)continue;const L=new Map();
    for(const[k,w]of Object.entries(state.walls)){const bot=LY(w.lot,w.l);if(w.lot!==id||w.bp||w.h||isFence(w)||!(H<bot+wallH(w)-.3&&H+1.4>bot+.3))continue;if(w.d===4){(L.cv||(L.cv=[])).push([k,w,H,bot]);continue;}
      const D=WALL_DIR[w.d||0],N=WALL_N[w.d||0],q=w.d>1?Math.SQRT1_2:1,P0=wallP(w,0),x=(P0[0]-F.w/2)*T,z=(P0[1]-F.h/2)*T,a=(x*D[0]+z*D[1])*q,off=x*N[0]+z*N[1],key=(w.d||0)+':'+off.toFixed(2);
      if(!L.has(key))L.set(key,{F,up:F.c,dx:D[0]*q,dz:D[1]*q,nx:N[0],nz:N[1],off,p:[],half:.08});
      const g=L.get(key),len=wallLen(w)*T;g.p.push([a,a+len]);if(w.style==='log')g.half=.14;
      for(const q of doorsOn(k)||[])if(doorPass(q)&&H-bot<q.h-.1)(g.holes=g.holes||[]).push([a+q.t0*len,a+q.t1*len]);}
    if(L.cv)cvRide(L.cv,F,G);
    for(const g of L.values()){/* pieces joined up; a gap of one tile counts as wall with nothing to step on */
      g.p.sort((a,b)=>a[0]-b[0]);g.runs=[];for(const[a,b]of g.p){const r=g.runs[g.runs.length-1];if(r&&a-r[1]<T*1.06){if(a-r[1]>.05)(g.holes=g.holes||[]).push([r[1],a]);r[1]=Math.max(r[1],b);}else g.runs.push([a,b]);}
      G.push(g);}}
  let FS=null;try{FS=fillShapes;}catch(e){}
  if(FS)for(const S of FS.values()){const m=S.at(.5,.5,0);if(m.distanceTo(P)>S.gm/2+Math.abs(S.lim[1]-S.lim[0])/2+8)continue;const base=S.ly(S.levels[0]);
    S.side.forEach(L=>{const pts=[],ups=[],ok=[];S.vs.forEach((v,i)=>{const s=L[i][0],h0=S.base(s,v,0).length()-R,Y=y-h0,q=S.base(s,v,Y);pts.push(q);ups.push(S.base(s,v,Y+.5).sub(q).normalize());ok.push(Y<S.top-.3&&Y+1.4>base+.3);});
      if(ok.some(x=>x))G.push({pts,ups,ok,half:.1});});}
  bhWallGroups(G,P);/* the Red Monster's upright hands (13i8) */
  return G;}
/* the nearest point of one group: {d (to the wall's face), n, up, q (on its middle), end (it's where the wall stops), g} */
function wrNear(g,P){if(g.pts){let b=null;const v=new V3(),e=new V3();for(let i=0;i+1<g.pts.length;i++){if(!g.ok[i]||!g.ok[i+1])continue;const A=g.pts[i];e.copy(g.pts[i+1]).sub(A);const f0=v.copy(P).sub(A).dot(e)/e.lengthSq(),f=Math.max(0,Math.min(1,f0)),up=g.ups[i].clone().lerp(g.ups[i+1],f).normalize(),q=A.clone().addScaledVector(e,f),n=P.clone().sub(q);n.addScaledVector(up,-n.dot(up));const d=n.length();
      const fn=new V3().crossVectors(up,e).normalize();if(fn.dot(n)<0)fn.negate();if(!b||d<b.d)b={d,at:(i+f)/(g.pts.length-1),fn,n:n.multiplyScalar(1/Math.max(d,1e-5)),up,q,end:(f<=0&&(i===0||!g.ok[i-1]))||(f>=1&&(i+2===g.pts.length||!g.ok[i+2])),g};}
    if(b)b.d-=g.half;return b;}
  const F=g.F,X=P.dot(F.ex),Z=P.dot(F.ez),t=X*g.dx+Z*g.dz,o=X*g.nx+Z*g.nz-g.off;let r=null,c=0,bd=1e9;for(const u of g.runs){const x=Math.max(u[0],Math.min(u[1],t)),e=Math.abs(x-t);if(e<bd){bd=e;r=u;c=x;}}
  const a=t-c,d=Math.max(1e-5,Math.hypot(a,o));
  const sn=o<0?-1:1;return{d:d-g.half,fn:F.ex.clone().multiplyScalar(g.nx*sn).addScaledVector(F.ez,g.nz*sn),n:F.ex.clone().multiplyScalar((a*g.dx+o*g.nx)/d).addScaledVector(F.ez,(a*g.dz+o*g.nz)/d),up:F.c,q:P.clone().addScaledVector(F.ex,-(a*g.dx+o*g.nx)).addScaledVector(F.ez,-(a*g.dz+o*g.nz)),end:Math.abs(a)>1e-6||c<r[0]+1e-6||c>r[1]-1e-6,t:c,r,g};}
/* is point q in the middle of this group's wall (not at an end)? Then a wall that ends there only meets it from behind (a T) */
function wrOn(g,q){if(g.pts)return false;const F=g.F,X=q.dot(F.ex),Z=q.dot(F.ez),t=X*g.dx+Z*g.dz;return Math.abs(X*g.nx+Z*g.nz-g.off)<.09&&g.runs.some(u=>t>u[0]+.12&&t<u[1]-.12);}
/* the melted field at P: {m distance, n, up, near, fn (straight off the wall's face), free (the wall simply stops here)}. Only walls in line with
   the one he's on count (ref: the way its face looks; none yet: the nearest wall's), so he never goes round a corner by himself */
function wrField(G,P,ref){let H=[];for(const g of G){const h=wrNear(g,P);if(h&&h.d<2.4)H.push(h);}
  H=H.filter(h=>!(h.end&&H.some(o=>o!==h&&wrOn(o.g,h.q))));if(!H.length)return null;
  if(!ref){let q=null;for(const h of H)if(!q||h.d<q.d-1e-4||(h.d<q.d+1e-4&&q.end&&!h.end))q=h;ref=q.fn;}
  H=H.filter(h=>h.fn.dot(ref)>(h.g.hand?.2:.84));if(!H.length)return null;let near=null;for(const h of H)if(!near||h.d<near.d)near=h;
  const n=new V3(),up=new V3(),fn=new V3();let W=0;for(const h of H){const w=Math.exp(-WRK.K*(h.d-near.d));W+=w;n.addScaledVector(h.n,w);up.addScaledVector(h.up,w);fn.addScaledVector(h.fn,w);}
  up.normalize();n.addScaledVector(up,-n.dot(up)).normalize();fn.addScaledVector(up,-fn.dot(up)).normalize();
  return{m:near.d-Math.log(Math.max(W,1e-6))/WRK.K,n,up,fn,near,free:near.end&&!H.some(h=>h!==near&&h.q.distanceTo(near.q)<.3)};}
/* how far off is a wall that stands across his way (dir)? */
function wrFront(G,P,dir){let m=1e9;for(const g of G){const h=wrNear(g,P);if(h&&!h.end&&h.d<m&&h.fn.dot(dir)<-.45)m=h.d;}return m;}
/* walk the path ahead by `a` metres from P: where he'll be, and the wall there */
function wrAhead(W,a){let P=W.P.clone(),F=W.F;const N=Math.max(1,Math.ceil(Math.abs(a)/.13)),h=a/N;let end=false;
  for(let i=0;i<N;i++){const t=new V3().crossVectors(F.up,F.n).multiplyScalar(W.sg);P.addScaledVector(t,h);const F2=wrField(W.G,P,F.fn);if(!F2||(F2.free&&P.clone().sub(F2.near.q).dot(t)*Math.sign(h)>.02)){end=true;continue;}P.addScaledVector(F2.n,(W.D-F2.m)*.6);F=F2;}
  return{P,F,end};}
/* the spot on the wall beside the path, `a` metres ahead and h above his feet: {p, n, up, t, solid} */
function wrSpot(W,a,h){const A=wrAhead(W,a),F=A.F,s=F.near,g=s.g,t=new V3().crossVectors(F.up,F.n).multiplyScalar(W.sg);
  /* onto the face (square corners stick out a little further than the rounded field) */
  const p=s.q.clone().addScaledVector(s.n,g.half).addScaledVector(F.up,h);if(A.end)p.addScaledVector(t,A.P.clone().sub(s.q).dot(t));
  return{p,n:F.n.clone(),up:F.up.clone(),t,solid:!A.end&&!(g.holes&&s.t!=null&&g.holes.some(u=>s.t>u[0]&&s.t<u[1]))};}
/* can he catch a wall right now? */
function wrFind(reach=WRK.REACH){const P=fp.p.clone().multiplyScalar(R+fp.y);try{for(const S of fillShapes.values()){const uv=fillUVy(S,fp.p,fp.y);if(uv&&uv[1]>=0&&uv[1]<=1&&uv[0]>=0&&uv[0]<=1)return null;}}catch(e){}
  const G=wrGroups(P);if(!G.length)return null;const F=wrField(G,P);if(!F||F.free||F.near.d>(F.near.g.hand?1.5:reach)||F.near.d<.05||fp.f.dot(F.fn)>.55)return null;
  return{G,F,P};}
/* move him to a point in space (feet), unless something's in the way there */
function wrPut(P,force){const np=P.clone().normalize(),ny=P.length()-R;if(!force&&(fpBlocked(np,ny)>fpBlocked(fp.p,fp.y)+1e-4||fpCross(fp.p,np,fp.y)))return false;
  const q=new THREE.Quaternion().setFromUnitVectors(fp.p,np);fp.p.copy(np);fp.y=ny;fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return true;}
/* one step of the ride (from updateCamera). c: {ok: he's in the air and may ride, fwd, back, run (has the breath), fl: the ground here}. true while he's on the wall */
function wrTick(dt,c){WRA.cool=Math.max(0,WRA.cool-dt);let W=fp.wr;const J=WRA.hop;
  if(!c.ok){if(W)wrEnd('drop');WRA.hop=null;return false;}
  if(!W){if(J)J.t+=dt;if(!c.fwd||c.back||c.inLot||c.nearSky||!c.run||WRA.cool>0||(fp.kick&&!J))return false;
    const s=wrFind(J&&!J.away?1.9:WRK.REACH);if(!s)return false;
    if(J){/* he has just jumped off a wall: up and out first, then back to it (or on to another one) */
      if(s.F.fn.dot(J.n)>.8&&J.t<.34&&fp.vy>.8)return false;if(s.F.near.d>WRK.REACH){fpNudge(s.F.n.clone().multiplyScalar(-3.4*wrSS(.22,.5,J.t)*dt));return false;}}
    const F=s.F,x=new V3().crossVectors(F.up,F.fn),hv=WRA.hv||new V3(),a=fp.f.dot(x)+.15*hv.dot(x),sg=a>=0?1:-1;
    W=fp.wr={G:s.G,F,P:s.P,n:F.fn,up:F.up,sg,dir:x.multiplyScalar(sg),D:WRK.GAP,vr:Math.max(-3.5,Math.min(3.5,hv.dot(F.fn))),t:0,gt:0,cl:0,turn:0,stuck:0,cb:fp.f.clone(),cw:0,look:0,lt:9};
    W.v=Math.max(4.4,Math.min(WRK.V*1.2,hv.dot(W.dir)));W.eh=wrAng(W.dir,fp.f,F.up);W.h=fp.f.clone();fp.kick=null;fp.flipT=null;fp.dj=0;
    if(!fp.grab){fp.vy=Math.max(fp.vy,1.6);fp.grab=1;}else fp.vy=Math.max(fp.vy,.7);cue('wallGrab');WRA.off=null;WRA.hop=null;WRA.ride=(WRA.ride||0)+1;}
  if(c.back){wrEnd('drop');return false;}
  W.t+=dt;W.gt+=dt;if(W.gt>(W.F&&W.F.near.g.hand?.03:.25)){W.gt=0;W.G=wrGroups(W.P);}
  W.P=fp.p.clone().multiplyScalar(R+fp.y);let F=wrField(W.G,W.P,W.n);if(!F||F.near.d>(F.near.g.hand?2.4:1.3)){wrEnd('end');return false;}
  const dir0=W.dir,A=wrAhead(Object.assign(W,{F}),.55),tn=A.end?0:Math.asin(Math.max(-1,Math.min(1,A.F.fn.dot(dir0))));W.turn+=(tn-W.turn)*Math.min(1,dt*12);
  /* full speed or nothing: running needs breath; a wall across the way stops him */
  const fr=wrFront(W.G,W.P,W.dir),fw=c.fwd&&c.run&&fr>.46,V=fw?Math.min(WRK.V*(skillHas('e2')?SKX.run:1)*buffMul('speed'),Math.max(0,fr-.38)*7):0;W.v+=Math.max(-(fw?40:26)*dt,Math.min(16*dt,V-W.v));if(W.v<.01)W.v=0;if(fw)NEED.run=true;
  W.cl+=((!fw&&W.v<1.6?1:0)-W.cl)*Math.min(1,dt*9);
  /* along the wall in short steps, a soft spring holding his distance from it */
  const N=Math.max(1,Math.ceil(W.v*dt/.05)),h=dt/N;let P=W.P,dir=dir0,free=false;
  for(let i=0;i<N;i++){if(F.near.d<.26&&W.vr<0)W.vr=0;W.vr+=((W.D-F.m)*121-22*W.vr)*h;P=P.clone().addScaledVector(dir,W.v*h).addScaledVector(F.fn,W.vr*h);const F2=wrField(W.G,P,F.fn);if(!F2){free=true;break;}F=F2;dir=new V3().crossVectors(F.up,F.fn).multiplyScalar(W.sg);if(F.free&&P.clone().sub(F.near.q).dot(dir)>-.03&&!bhWallIn(F,dir)){free=true;break;}}
  if(free&&W.v>.6){wrEnd('end');return false;}
  /* something in the way (a bush, a lamp): swing out round it, up and over it, or let go */
  if(!free&&W.v>0&&!wrPut(P)){W.stuck+=dt;W.D=Math.min(WRK.GAP+.45,W.D+dt*2.2);if(W.stuck>.55){wrEnd('drop');return false;}
    const Q=W.P.clone().addScaledVector(F.fn,1.4*dt);wrPut(Q);}
  else{W.stuck=Math.max(0,W.stuck-dt*2);if(!W.stuck)W.D+=(WRK.GAP-W.D)*Math.min(1,dt*2.5);}
  const bend=wrAng(dir0,dir,F.up);W.F=F;W.n=F.fn;W.up=F.up;W.dir=dir;W.P=fp.p.clone().multiplyScalar(R+fp.y);
  /* up and down: the jump carries him up, then he holds his height, at least .6 m off the ground; not running, he slides down, faster and faster */
  const g=fp.y-c.fl;let vt=fw||W.v>1.6?0:-WRK.SLIDE*W.cl;if(g<.6&&fw)vt=Math.min(1.3,(.62-g)*5);
  {const g=F.near.g;if(g.hand&&fw)vt=W.v*g.sl*(W.dir.dot(g.ax)>0?1:-1);}/* up along his hand, as it's held */if(W.stuck>0)vt=1.6;fp.vy=fp.vy>vt+.02&&fp.vy>0?Math.max(vt,fp.vy-9*dt):fp.vy+(vt-fp.vy)*Math.min(1,dt*(vt<-.1?6:9));
  /* his heading: swings round to the way he runs */
  W.eh-=bend*.4;wrSpring(W,'eh',0,15,.9,dt);W.h=dir.clone().applyAxisAngle(F.up,W.eh);
  /* the view follows the path more slowly; look round with the mouse as you like, it comes back when you stop */
  if(W.lf){const m=wrAng(W.lf,fp.f,fp.p);if(Math.abs(m)>2e-4){W.look=Math.max(-2.6,Math.min(2.6,W.look+m));W.lt=0;}else W.lt+=dt;}
  if(W.lt>1)W.look*=Math.pow(.1,dt);W.cb.addScaledVector(fp.p,-W.cb.dot(fp.p)).normalize();const e=wrAng(W.cb,W.v>.5&&!A.end?new V3().crossVectors(A.F.up,A.F.fn).multiplyScalar(W.sg):dir,fp.p);
  {const w=7;let n=Math.max(1,Math.ceil(dt*w*4)),s=0;const q=dt/n;for(let i=0;i<n;i++){W.cw+=((e-s)*w*w-2*w*W.cw)*q;s+=W.cw*q;}W.cb.applyAxisAngle(fp.p,s);}
  fp.f.copy(W.cb).applyAxisAngle(fp.p,W.look).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();W.lf=fp.f.clone();return true;}
/* straight up or down the wall */
function wrRise(dy){const W=fp.wr;if(!W||!dy)return;wrPut(fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(W.up,dy),true);W.P=fp.p.clone().multiplyScalar(R+fp.y);W.lf=fp.f.clone();}
/* off the wall: 'jump' (Space), 'end' (the wall stops: he leaps), 'drop' (lets go), 'land'. He keeps his speed along it */
function wrEnd(why){const W=fp.wr;if(!W)return;fp.wr=null;const sp=(keys.has('ShiftLeft')||keys.has('ShiftRight')?6:3),on=W.dir.clone().multiplyScalar(Math.max(0,W.v-(why==='drop'?W.v:sp)));
  if(why==='jump'){/* mostly up; looking away from the wall he kicks clear of it */const away=wrSS(.15,.6,fp.f.dot(W.n));fp.kick=W.n.clone().multiplyScalar(1.9+2.2*away).add(on);const j=fp.wj||0;fp.vy=Math.max(1.8,4.4-j*.8);fp.wj=j+1;fp.flipT=null;fp.dj=0;staUse(6);WRA.cool=.1;WRA.hop={t:0,n:W.n.clone(),away:away>.5};}
  else if(why==='end'){fp.kick=on.addScaledVector(W.n,.7);fp.vy=Math.max(fp.vy,2.7);WRA.cool=.15;WRA.hop={t:.5,n:W.n.clone(),away:true};}
  else if(why==='drop'){fp.kick=W.n.clone().multiplyScalar(1.3);fp.vy=Math.min(fp.vy,.4);WRA.cool=.4;WRA.hop=null;}
  else WRA.hop=null;
  if(W.F.near.g.hand)bhWallOff(W,why);WRA.off=why;WRA.offT=0;}
/* after the physics, every frame on foot: how far his speed over the ground carried him (for the catch), and the ease in and out */
function wrView(dt){if(fp.lp){const v=fp.p.clone().sub(fp.lp).multiplyScalar(R/Math.max(dt,1e-3));WRA.hv=v.addScaledVector(fp.p,-v.dot(fp.p));}fp.lp=fp.p.clone();
  const W=fp.wr;WRA.offT+=dt;wrSpring(WRA,'k',W?1:0,W?13:11,1,dt);if(!W&&WRA.k<.002){WRA.k=0;WRA.k_v=0;}
  if(W){WRA.up=W.up.clone();WRA.n=W.n.clone();WRA.sg=W.sg;WRA.yaw=wrAng(fp.f,W.h,W.up);}else WRA.yaw*=Math.pow(.0008,dt);}
