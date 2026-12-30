/* ---------- animals are solid ---------- (the user's rule of 29 Dec: every animal has a hitbox)
   LIV knows the body of everything alive that is neither a person nor an enemy. You can't walk, dash or drive through it, you can stand on the big ones (they take you along), and Settings › Show hitboxes draws it (13zy-hitboxes).
   Only the player's own steps ask for it (LIV.me: fpStep in 13-loop, fpNudge, the car), never fpBlocked as animals, companions and guests use it: an animal would be in its own way. An animal's walking code asks LIV.room instead.
   A sort of animal registers once, at the top level of its file (after this one in the alphabet):
     LIV.add({k:'cow', types, on(), n(), at(i,B), pos(i,v), caps, stand, hit(i,h)})
       types      optional: the build menu's items these are (['cow']): the old round post in the middle of its patch (HULL_R, 11) is then gone for you
       roam       true (or a list of the types that do): they walk away from where they were placed, so the round post is gone for guests and companions too
       on()       optional: are they there at all (their planet is loaded ...)
       n()        how many there are now (their numbers i are 0 ... n-1)
       at(i,B)    where number i is, as it was last DRAWN: write B.p = the middle between its feet in the world (a swimmer: the middle of its body), B.f = the way its body looks (unit vector, world), B.u = its own up (unit, world),
                  B.s = its size (1). Return false when it isn't there (dead, hidden, in the rocket). No new objects: it's called every frame for all within LIV.FAR metres of you.
       pos(i,v)   optional: just its place into the vector v, for the look round three times a second over all of them (without it `at` is asked). false = not there.
       caps       its shape: capsules in its own metres at size 1, [[x,y,z, x2,y2,z2, r], ...]; x to its left, y up, z forward. 1 to 6 of them: body, neck and head, the legs as one or two upright ones. Follow what you see: a giraffe is walked under.
                  Or caps(i,B) → one of several lists made beforehand, when it lies, grazes or stretches.
       limbs(i,B) better than caps for whatever has bones, the shape then goes with every pose by itself: → [[bone,[x,y,z],bone2,[x2,y2,z2],r], ...], the points as they are in the model at rest (feet at y 0, facing +z), made once, the body first.
                  `at` puts its bones in B.rig: a kit's body (CRK.Body, then also B.mx = the matrix of its mesh or its row in the herd) or {name: Object3D} (points from the object's own middle, or from its .rest = [x,y,z]).
       stand      true: you can stand and walk on it (capsules of .18 m and more that don't stand upright carry you). false: you slide off. Left out: true when its back is .5 m high or more.
       hit(i,h)   optional: a tool, a weapon or a shot touched it, h = {dir, kind}: it jumps, shouts, runs. It never dies (only fish do: 13zy-fish-kill).
       likes(i)   optional: what it eats out of your hand, a list of bag keys (['fwheat','fapple']). With one of them in hand and the animal in front of you the hint says Feed; a right click takes one piece and calls
       feed(i,h)  h = {key, p the middle of your hand (world)}: it takes it with its mouth. Return false when it won't now (asleep, mouth full): nothing is taken then. Nothing is earned by it.
       name(i)    its name in the hint
       soft       true: too small to be in your way (a frog, a songbird): blows and food find it, you don't bump into it
       mouth(i,v) optional: its mouth in the world into v (without it: the last capsule's middle), for the reach.
     LIV.offer = {K,i} of the animal you hold something out to at this moment, or null; LIV.palm(v) → the middle of your hand, held out, in the world.
   For the animals' own heads:
     LIV.you = {on you are there, p your feet, c your chest (world), d, y as in fp, v metres a second (smoothed), run, crouch, still seconds without a step, hand what you hold (item key or null), car, loud 0 ... 1: crouching .1, standing 0, walking .4, running .8, the car 1}
     LIV.room(p, r, me) → how deep a ball of r metres at p (world) is in you or in another animal, 0 = free; LIV.out = the way out of it then (unit). me = {k, i}: not in itself. Walk where it's 0, stop or go round where it isn't.
     LIV.dist(p) → metres from p to you (your feet, walking; your chest, swimming).
   Test: tools/items/livecheck.js. */
var LIV={K:[],near:[],own:new Set(),roam:new Set(),FAR:14,me:0,on:null,t:0,out:null,you:{on:false,p:new V3(),c:new V3(),d:null,y:0,v:0,run:false,crouch:false,still:9,hand:null,car:false,loud:0}};
{const W=.2,LOW=.32,HIGH=1.5,V=()=>new V3(),_a=V(),_b=V(),_c=V(),_l=V(),_d=V(),_w=V(),_q=new THREE.Quaternion(),last=V();LIV.out=V();
LIV.add=o=>{const K={near:[],B:[],wt:Math.random()*.3,...o};if(!K.caps)K.caps=[];for(const t of K.types||[]){LIV.own.add(t);if(K.roam&&(K.roam===true||K.roam.includes(t)))LIV.roam.add(t);}if(typeof K.caps!=='function'){const C=K.caps;K.C0=C;K.caps=()=>C;}LIV.K.push(K);return K;};
const topOf=C=>{let t=0;for(const c of C)if(c[6]>=.18)t=Math.max(t,Math.max(c[1],c[4])+c[6]);return t;};
const body=(K,i)=>K.B[i]||(K.B[i]={K,i,p:V(),f:new V3(0,0,1),u:new V3(0,1,0),l:V(),s:1,C:null,w:new Float32Array(42),n:0,r:0,c:V(),ok:false});
/* where a point p of the animal standing at rest is now, on the bone called n: rig = a kit's body (CRK.Body; mx = its mesh's or its row's matrix in the world) or {name: bone} with the bone's place at rest in .rest (12v6) */
const joint=(rig,mx,n,p)=>{if(rig.M){const M=rig.M,m=rig.ix[n]*12;return _d.set(M[m]*p[0]+M[m+1]*p[1]+M[m+2]*p[2]+M[m+3],M[m+4]*p[0]+M[m+5]*p[1]+M[m+6]*p[2]+M[m+7],M[m+8]*p[0]+M[m+9]*p[1]+M[m+10]*p[2]+M[m+11]).applyMatrix4(mx);}
 const b=rig[n],q=b.rest;return q?_d.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]).applyMatrix4(b.matrixWorld):_d.set(p[0],p[1],p[2]).applyMatrix4(b.matrixWorld);};LIV.joint=joint;
/* its capsules in the world, and a ball round all of them */
const place=B=>{const K=B.K;B.u.copy(B.p).normalize();B.s=1;let ok=false;try{ok=K.at(B.i,B)!==false;}catch(e){if(!K.err){K.err=1;console.error('animal '+K.k,e);}}B.ok=ok&&isFinite(B.p.x)&&B.p.lengthSq()>1;if(!B.ok)return false;
 const C=B.C=K.limbs?K.limbs(B.i,B):K.caps(B.i,B),n=B.n=C?C.length:0;if(!n)return B.ok=false;if(B.w.length<n*7)B.w=new Float32Array(n*7);B.f.addScaledVector(B.u,-B.f.dot(B.u)*(B.tilt?0:1)).normalize();B.l.crossVectors(B.u,B.f).normalize();if(B.tilt)B.u.crossVectors(B.f,B.l);
 const s=B.s,p=B.p,l=B.l,u=B.u,f=B.f,w=B.w;let R2=0,top=0;
 if(K.limbs){for(let j=0;j<n;j++){const c=C[j],o=j*7,r=w[o+6]=c[4]*s;for(const e of[0,1]){const v=joint(B.rig,B.mx,c[e*2],c[e*2+1]),q=o+e*3;w[q]=v.x;w[q+1]=v.y;w[q+2]=v.z;v.sub(p);R2=Math.max(R2,v.length()+r);if(c[4]>=.18)top=Math.max(top,v.dot(u)+r);}}if(!isFinite(R2))return B.ok=false;B.r=R2;B.top=top;return true;}
 for(let j=0;j<n;j++){const c=C[j],o=j*7;for(const e of[0,3]){const x=c[e]*s,y=c[e+1]*s,z=c[e+2]*s;w[o+e]=p.x+l.x*x+u.x*y+f.x*z;w[o+e+1]=p.y+l.y*x+u.y*y+f.y*z;w[o+e+2]=p.z+l.z*x+u.z*y+f.z*z;R2=Math.max(R2,Math.hypot(x,y,z)+c[6]*s);}w[o+6]=c[6]*s;}B.r=R2;B.top=topOf(C)*s;return true;};
/* metres between two lines p1-q1 and p2-q2 (numbers); the two nearest points into _a and _b */
const gap=(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz)=>{const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-cx,vy=dy-cy,vz=dz-cz,wx=ax-cx,wy=ay-cy,wz=az-cz,a=ux*ux+uy*uy+uz*uz,e=vx*vx+vy*vy+vz*vz,f=vx*wx+vy*wy+vz*wz;let s=0,t=0;
 if(a<1e-9){t=e<1e-9?0:Math.max(0,Math.min(1,f/e));}else{const c=ux*wx+uy*wy+uz*wz;if(e<1e-9)s=Math.max(0,Math.min(1,-c/a));else{const b=ux*vx+uy*vy+uz*vz,D=a*e-b*b;s=D>1e-9?Math.max(0,Math.min(1,(b*f-c*e)/D)):0;t=(b*s+f)/e;if(t<0){t=0;s=Math.max(0,Math.min(1,-c/a));}else if(t>1){t=1;s=Math.max(0,Math.min(1,(b-c)/a));}}}
 _a.set(ax+ux*s,ay+uy*s,az+uz*s);_b.set(cx+vx*t,cy+vy*t,cz+vz*t);return _a.distanceTo(_b);};
/* how deep an upright body (feet at y over d) is in any animal: as fpBlocked says it */
const deep=(d,y,all)=>{const l=d.length()||1,k0=(R+y+LOW)/l,k1=(R+y+(!fp||!(fp.swim||fp.cr)?HIGH:fp.swim?1.1:HIGH-.6*fp.cr))/l;let m=0;for(const B of LIV.near){if(!B.ok||B.K.soft||LIV.sit===B||!all&&B.gh)continue;const w=B.w,hx=d.x*k0,hy=d.y*k0,hz=d.z*k0,far=B.r+2;if((hx-B.p.x)**2+(hy-B.p.y)**2+(hz-B.p.z)**2>far*far)continue;
  for(let j=0;j<B.n;j++){const o=j*7,q=w[o+6]+W-gap(hx,hy,hz,d.x*k1,d.y*k1,d.z*k1,w[o],w[o+1],w[o+2],w[o+3],w[o+4],w[o+5]);if(q>m){m=q;OUT.copy(_a).sub(_b);}}}return m;},OUT=V();LIV.pen=deep;
const L1=[],one=(B,d,y)=>{const N=LIV.near;L1[0]=B;LIV.near=L1;const m=deep(d,y,1);LIV.near=N;return m;};
LIV.stands=B=>B.K.stand!==false&&(B.K.stand||B.top>=.5);
/* the highest back under your feet, no higher than y + tol (heights as groundH); -1e9: none */
LIV.top=(d,y,tol)=>{let best=-1e9,who=null;const l=d.length()||1,ux=d.x/l,uy=d.y/l,uz=d.z/l,H=R+y;for(const B of LIV.near){if(!B.ok)continue;if(!LIV.stands(B))continue;const w=B.w,far=B.r+3;if((ux*H-B.p.x)**2+(uy*H-B.p.y)**2+(uz*H-B.p.z)**2>far*far)continue;
  for(let j=0;j<B.n;j++){const o=j*7,r=w[o+6];if(r<.18)continue;const ax=w[o],ay=w[o+1],az=w[o+2],vx=w[o+3]-ax,vy=w[o+4]-ay,vz=w[o+5]-az,L=Math.hypot(vx,vy,vz),up=vx*ux+vy*uy+vz*uz;if(L>r*.8&&Math.abs(up)>L*.75)continue;
   /* where along it the line up from your feet passes nearest */const hx=vx-ux*up,hy=vy-uy*up,hz=vz-uz*up,h2=hx*hx+hy*hy+hz*hz,a0=ax*ux+ay*uy+az*uz,px=ax-ux*a0,py=ay-uy*a0,pz=az-uz*a0,t=h2<1e-9?0:Math.max(0,Math.min(1,-(px*hx+py*hy+pz*hz)/h2)),q=Math.hypot(px+hx*t,py+hy*t,pz+hz*t);if(q>r*.82)continue;
   const h=a0+up*t+Math.sqrt(r*r-q*q)-R;if(h<=y+tol&&h>best){best=h;who=B;}}}
 if(who&&best>-1e8){LIV.on=who;LIV.onH=best;}return best;};
/* for the animals: is this ball in you or in one of the others? */
LIV.room=(p,r,me)=>{let m=0;const y=LIV.you;if(y.on&&!y.car&&!y.ride){const u=y.d,k=y.sw?.2:.15,q=r+W+.06-gap(p.x,p.y,p.z,p.x+u.x*.01,p.y+u.y*.01,p.z+u.z*.01,y.p.x+u.x*k,y.p.y+u.y*k,y.p.z+u.z*k,y.p.x+u.x*1.4,y.p.y+u.y*1.4,y.p.z+u.z*1.4);if(q>m){m=q;LIV.out.copy(_a).sub(_b);if(LIV.out.lengthSq()<1e-6)LIV.out.copy(p).sub(y.p);LIV.out.addScaledVector(u,-LIV.out.dot(u)).normalize();}}
 for(const B of LIV.near){if(!B.ok||me&&B.K.k===me.k&&B.i===me.i)continue;const w=B.w,far=B.r+r+.1;if(p.distanceToSquared(B.p)>far*far)continue;for(let j=0;j<B.n;j++){const o=j*7,q=r+w[o+6]-gap(p.x,p.y,p.z,p.x,p.y,p.z,w[o],w[o+1],w[o+2],w[o+3],w[o+4],w[o+5]);if(q>m){m=q;LIV.out.copy(p).sub(_b);if(LIV.out.lengthSq()<1e-6)LIV.out.copy(p).sub(B.p);LIV.out.addScaledVector(B.u,-LIV.out.dot(B.u)).normalize();}}}return m;};
LIV.dist=p=>{const y=LIV.you;return y.on?p.distanceTo(y.sw?y.c:y.p):1e9;};
/* ---- each frame, before you take your step ---- */
const you=dt=>{const Y=LIV.you,on=!!(fp&&fp.p&&fp.y!=null&&state&&!fp.inRocket&&!fp.dive&&!flight&&!intro);if(!on){Y.on=false;Y.v=0;LIV.on=null;return false;}
 Y.d=fp.p;Y.y=fp.y;Y.sw=!!fp.swim;Y.p.copy(fp.p).multiplyScalar(R+fp.y);Y.c.copy(fp.p).multiplyScalar(R+fp.y+1);if(!Y.on)last.copy(Y.p);Y.on=true;const g=Math.min(20,last.distanceTo(Y.p)/Math.max(dt,.004));last.copy(Y.p);Y.v+=(g-Y.v)*Math.min(1,dt*8);
 Y.car=!!(typeof CAR!=='undefined'&&CAR&&CAR.on);Y.crouch=fp.cr>.4;Y.run=Y.v>4.2;Y.still=Y.v<.25?Y.still+dt:0;Y.hand=heldItemTP();const L=Y.car?Math.min(1,.4+Y.v*.06):Y.v<.25?0:Y.crouch?.1:Y.run?.8:.4;Y.loud+=(L-Y.loud)*Math.min(1,dt*(L>Y.loud?12:1.5));return true;};
LIV.tick=dt=>{LIV.me=1;try{tick(dt);}finally{LIV.me=0;}};
let fr=0;const tick=dt=>{const N=LIV.near;N.length=0;fr++;if(!you(dt)){LIV.sit=null;return;}const Y=LIV.you,F=LIV.FAR;
 for(const K of LIV.K){let on=false;try{on=!K.on||K.on();}catch(e){}if(!on){K.near.length=0;continue;}K.wt-=dt;if(K.wt<=0){K.wt=.33;K.near.length=0;let n=0;try{n=K.n();}catch(e){}const g=F+4+(K.big||0);for(let i=0;i<n;i++){let p=_d;if(K.pos){if(K.pos(i,p)===false)continue;}else{const B=body(K,i);if(!place(B))continue;p=B.p;}if(p.distanceToSquared(Y.p)<g*g)K.near.push(i);}}
  for(const i of K.near){const B=body(K,i);/* those further off than 6 m move on every third frame: nothing touches them */if(B.ok&&B.far>6+B.r&&(fr+i)%3&&K.near.length>12){N.push(B);continue;}if(place(B)&&(B.far=B.p.distanceTo(Y.p))<F+(K.big||0))N.push(B);}}
 /* one that has walked right into you holds you no longer: you can always step out of it, also between it and a wall */
 if(!Y.car)for(const B of N){if(B.far>B.r+2){B.gh=false;continue;}const m=one(B,fp.p,fp.y);B.gh=B.gh?m>.01:m>.12;}
 /* you stand on its back: it takes you along */
 const B=LIV.on;if(B&&LIV.at){const A=LIV.at;if(B===A.B&&B.ok&&N.includes(B)&&!fp.jy&&!fp.swim&&!Y.car&&!fp.sit&&Math.abs(fp.y-A.y)<.12){_w.copy(B.p).addScaledVector(B.l,A.x*B.s).addScaledVector(B.u,A.h*B.s).addScaledVector(B.f,A.z*B.s);const r=_w.length();_w.divideScalar(r);const mv=_w.angleTo(fp.p)*R;
   if(mv<1.5&&(mv<1e-5||!(fpBlocked(_w,fp.y)>fpBlocked(fp.p,fp.y)+1e-4)&&!fpCross(fp.p,_w,fp.y))){_q.setFromUnitVectors(_c.copy(A.f).addScaledVector(_w,-A.f.dot(_w)).normalize(),_l.copy(B.f).addScaledVector(_w,-B.f.dot(_w)).normalize());fp.p.copy(_w);fp.f.applyQuaternion(_q).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.y+=r-R-A.r;last.copy(fp.p).multiplyScalar(R+fp.y);}}}
 /* it walked into you, or you fell on its side: softly out of it */else if(N.length&&!Y.car&&!fp.sit&&!fp.hs&&!fp.wr){const m=deep(fp.p,fp.y,1);if(m>.03){_w.copy(OUT).addScaledVector(fp.p,-OUT.dot(fp.p));if(_w.lengthSq()<1e-6)_w.copy(fp.f).negate();fpNudge(_w.normalize().multiplyScalar(Math.min(m,1.6*dt)));last.copy(fp.p).multiplyScalar(R+fp.y);}}
 LIV.on=null;LIV.at=null;LIV.foes(dt);};
/* after the camera has put you where you stand: where on its back that is */
LIV.keep=()=>{const B=LIV.on;if(!B||!fp||fp.y>LIV.onH+.06){LIV.on=LIV.at=null;return;}_w.copy(fp.p).multiplyScalar(R+LIV.onH).sub(B.p);LIV.at={B,x:_w.dot(B.l)/B.s,h:_w.dot(B.u)/B.s,z:_w.dot(B.f)/B.s,f:B.f.clone(),y:fp.y,r:LIV.onH};};
/* ---- into the player's step ---- */
const fpB0=fpBlocked;/* for swimmers (13m9v3): the way out after LIV.pen, and what's solid without the animals */LIV.push=OUT;LIV.solid=(d,y)=>fpB0(d,y);fpBlocked=function(d,y=-1e9){const p=fpB0(d,y);if(p>0||!LIV.me||y<-1e8||!LIV.near.length)return p;return LIV.pen(d,y);};
{const n0=fpNudge;fpNudge=function(v){const m=LIV.me;LIV.me=1;try{return n0(v);}finally{LIV.me=m;}};}
{const t0=frnTop;frnTop=function(d,y,tol){const a=t0(d,y,tol);if(!LIV.near.length||!fp||fp.sit||fp.hs||CAR.on)return a;const b=LIV.top(d,y,tol);if(b>a){if(b>-1e8)FRN.on=y-b<.3||FRN.on;return b;}LIV.on=null;return a;};}
/* ---- what a blow or a shot touches ---- near ones stand among ENEMIES while you hold something that hits (as the fish do, 13zy-fish-kill) */
const EN=[],clear=()=>{for(const E of EN){const i=ENEMIES.indexOf(E);if(i>=0)ENEMIES.splice(i,1);}EN.length=0;};let ht=0,lastHit=-9;
const entry=B=>{const m=V(),mid=()=>{const o=0,w=B.w;return m.set((w[o]+w[o+3])/2,(w[o+1]+w[o+4])/2,(w[o+2]+w[o+5])/2);};return{r:Math.max(.32,B.w[6]),nof:1,fishy:1,liv:B,pos:mid,test:(a,b,rad)=>{for(let j=0;j<B.n;j++){const w=B.w,o=j*7,g=gap(a.x,a.y,a.z,b.x,b.y,b.z,w[o],w[o+1],w[o+2],w[o+3],w[o+4],w[o+5]);if(g<w[o+6]+rad)return{p:_a.clone(),n:_a.clone().sub(_b).normalize(),spot:''};}return null;},
  hit(h){const t=performance.now()/1000;if(t-lastHit<.25)return null;lastHit=t;try{B.K.hit(B.i,h||{});}catch(e){console.error('animal '+B.K.k,e);}return null;}};};
/* what a shot's own ray must fly past: the skin of an animal whose shape is known (else the bullet stops on the skin, a hand before the shape). obj: a mesh */LIV.skin=o=>{for(;o&&o!==scene;o=o.parent){const A=o.userData.an;if(!A)continue;for(const B of LIV.near)if(B.A===A)return B.ok;return false;}return false;};
LIV.foes=dt=>{ht-=dt;if(ht>0)return;ht=.3;clear();const arm=LIV.you.on&&typeof FKL!=='undefined'&&FKL.armed?FKL.armed():null;/* a shot carries further than a blow */LIV.FAR=arm&&arm!=='melee'?30:14;if(!arm||!LIV.near.length)return;const far=arm==='melee'?5:30;for(const B of LIV.near)if(B.K.hit&&B.ok&&B.p.distanceTo(LIV.you.p)<far+B.r)EN.push(entry(B));ENEMIES.push(...EN);};
/* what has no blow of its own (hammer, hoe, spear, drill): the nearest one in front, within arm's reach (FKL.strike asks) */
LIV.strike=(reach=2)=>{const Y=LIV.you;if(!Y.on)return false;let b=null,bd=Math.min(reach,1.6);for(const B of LIV.near){if(!B.ok||!B.K.hit)continue;for(let j=0;j<B.n;j++){const o=j*7,w=B.w,g=gap(Y.p.x+Y.d.x*.3,Y.p.y+Y.d.y*.3,Y.p.z+Y.d.z*.3,Y.c.x+Y.d.x*.4,Y.c.y+Y.d.y*.4,Y.c.z+Y.d.z*.4,w[o],w[o+1],w[o+2],w[o+3],w[o+4],w[o+5])-w[o+6];if(g>=bd)continue;_c.copy(_b).sub(_a);_c.addScaledVector(Y.d,-_c.dot(Y.d));if(g>.3&&_c.normalize().dot(fp.f)<.6)continue;b=B;bd=g;}}
 if(!b)return false;entry(b).hit({dir:fp.f.clone(),kind:heldItem()});return true;};
/* ---- out of your hand ---- */
LIV.offer=null;const _m=V(),_h=V();
LIV.palm=v=>v.copy(fp.p).multiplyScalar(R+fp.y+1.02-.35*(fp.cr||0)).addScaledVector(fp.f,.52);
const offer=()=>{const Y=LIV.you;if(!Y.on||!Y.hand||Y.car||fp.sit||fp.board||dlg)return null;let b=null,bd=.78;LIV.palm(_h);for(const B of LIV.near){const K=B.K;if(!B.ok||!K.likes||!K.feed||B.p.distanceToSquared(Y.p)>25||/* he stands on it */B.top>.5&&Y.y>B.p.length()-R+B.top*.7)continue;const L=K.likes(B.i);if(!L||!L.includes(Y.hand))continue;
  if(K.mouth)K.mouth(B.i,_m);else{const o=(B.n-1)*7,w=B.w;_m.set((w[o]+w[o+3])/2,(w[o+1]+w[o+4])/2,(w[o+2]+w[o+5])/2);}
  /* a low one: he bends down to it */_m.sub(_h);const u=_m.dot(Y.d);_m.addScaledVector(Y.d,-u);const l=_m.length()+Math.max(0,Math.abs(u+.3)-1.1);if(l<bd&&(l<.5||_m.dot(fp.f)>l*.4)){b=B;bd=l;}}return b;};
LIV.offerNow=()=>{const B=offer();return LIV.offer=B?{K:B.K,i:B.i}:null;};
{const t0=updateBpTip0;updateBpTip0=function(el){const O=LIV.offerNow();if(!O)return t0(el);el.innerHTML=`<b>${O.K.name?O.K.name(O.i):''}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Feed</span></div>`;el.classList.add('on');};}
{const i0=fpInteract;fpInteract=function(how){if(how!=='click'&&fp&&!fp.inRocket&&!dlg){const O=LIV.offerNow();if(O){const key=LIV.you.hand;if(have({[key]:1})&&O.K.feed(O.i,{key,p:LIV.palm(V())})!==false){needPay({[key]:1});saveProfile();hotSig='';renderHot();renderInv();}return;}}return i0.apply(this,arguments);};}
}
