/* ---------- the item sorter: what you see when it sorts ----------
   SRT.film(key, ev): ev = [{k, n, from: storage or null (the bag), to: storage}] from SRT.bag/tidy/drop. The things are already where they belong; here they fly into the funnel, the drum turns, a bump runs over the floor along the pipes (in the floor's own material, SRT.way), the storage opens and swallows, the bell rings.
   A full bag takes about 6 s. Walking away (SFM.FAR), leaving the planet or a storage that is gone ends it at once; nothing is left in the air. Ways over the floors are worked out once per net and storage (surf). */
var SFM={L:[],B:[],FAR:15,MAX:20};
cues({/*cues*/
srtDrop:'pop-medium-in .5 ~.1 + foley-plastic-slide .22 r1.4 @.03',                       /* a thing falls into the funnel */
srtSpin:'mechanical-ratchet-light .30 r1.1 ~.06 + foley-plastic-slide .20 r1.7 @.10',      /* the drum turns */
srtTube:'reverse-whoosh-short-soft .34 r1.35 d.35 + pop-large-out .42 r1.15 ~.1 @.22',     /* down the tube, plop */
srtGulp:'pop-large-in .46 r.85 ~.08 + foley-wood-touch .30 @.05',                          /* a storage swallows it */
srtBell:'gb-bell .46 ~.02',                                                                /* the machine's bell */
/*cues*/});
{const U=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),RC=new THREE.Raycaster(),NG=9,NR=5,DIRT=new THREE.MeshStandardMaterial({color:0x7a5a34,roughness:.95});
/* ---- the way over the floor ---- points every .3 m: where, which way is up, and how the floor's picture lies there */
const surf=p=>{U.copy(p).normalize();RC.set(A.copy(p).addScaledVector(U,.55),B.copy(U).negate());RC.near=0;RC.far=1.0;const h=RC.intersectObjects(groups.lots.children,true).find(h=>h.face&&h.uv&&h.object.visible&&!Array.isArray(h.object.material)&&h.object.material.isMeshStandardMaterial&&!h.object.material.transparent&&!h.object.isInstancedMesh);
  if(!h)return{p:p.clone(),u:U.clone(),m:DIRT,w:null};const g=h.object.geometry,P=g.attributes.position,T_=g.attributes.uv,f=h.face,W=[f.a,f.b,f.c].map(i=>new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(h.object.matrixWorld)),t=[f.a,f.b,f.c].map(i=>[T_.getX(i),T_.getY(i)]);
  /* u and v as slopes in the world */const e1=W[1].sub(W[0]),e2=W[2].sub(W[0]),a=e1.dot(e1),b=e1.dot(e2),c=e2.dot(e2),d=a*c-b*b;const gr=i=>{const x=t[1][i]-t[0][i],y=t[2][i]-t[0][i];return e1.clone().multiplyScalar((c*x-b*y)/d).addScaledVector(e2,(a*y-b*x)/d);};
  return Math.abs(d)<1e-9?{p:h.point.clone(),u:U.clone(),m:DIRT,w:null}:{p:h.point.clone(),u:U.clone(),m:h.object.material,w:{o:h.point.clone(),uv:[h.uv.x,h.uv.y],gu:gr(0),gv:gr(1)}};};
const way=(N,s)=>{if(s.path)return s.path;const L=SRT.way(N,s),O=[];let len=0;for(let i=0;i<L.length;i++){if(!i){O.push({...surf(L[0]),d:0});continue;}const n=Math.max(1,Math.ceil(L[i].distanceTo(L[i-1])/.32));for(let j=1;j<=n;j++){const q=surf(L[i-1].clone().lerp(L[i],j/n)),l=O[O.length-1];const st=Math.abs(q.p.length()-l.p.length())>.6?0:q.p.distanceTo(l.p);len+=st;O.push({...q,d:len,j:st===0&&q.p.distanceTo(l.p)>.6});}}return s.path={L:O,len};};
/* ---- a bump ---- a round hill with its own points; a ring of crumbs runs with it */
const INK=new THREE.MeshBasicMaterial({color:0x14112b,side:THREE.BackSide});INK.userData.noInk=1;/* crumbs thrown up behind it: one instanced mesh, 48 of them */const CR={L:[],i:0,m:null,t:0},crumb=m=>{const now=performance.now();if(now-CR.t<45)return;CR.t=now;if(!CR.m){CR.m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:.9}),48);CR.m.frustumCulled=false;CR.m.raycast=()=>{};CR.m.userData.noShadow=1;const o=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<48;i++){CR.m.setMatrixAt(i,o);CR.m.setColorAt(i,new THREE.Color(1,1,1));}scene.add(CR.m);}
  const u=m.position.clone().normalize();for(let q=0;q<2;q++){const r=new THREE.Vector3().randomDirection();r.addScaledVector(u,-r.dot(u)).normalize();const i=CR.i=(CR.i+1)%48;CR.L[i]={p:m.position.clone().addScaledVector(r,.2).addScaledVector(u,.06),v:r.multiplyScalar(.7).addScaledVector(u,1.7),u,a:0,s:.022+Math.random()*.022,r:Math.random()*6};CR.m.setColorAt(i,new THREE.Color(m.material===DIRT?0x8a6a44:0xa8a39a));}CR.m.instanceColor.needsUpdate=true;CR.on=CR.m.visible=true;},
 crumbs=dt=>{if(!CR.m)return;let n=0;const q=new THREE.Quaternion();for(let i=0;i<48;i++){const c=CR.L[i];if(!c)continue;n++;c.a+=dt;c.v.addScaledVector(c.u,-8*dt);c.p.addScaledVector(c.v,dt);const z=c.a>.42?0:c.s*Math.min(1,(.42-c.a)*8);CR.m.setMatrixAt(i,new THREE.Matrix4().compose(c.p,q.setFromAxisAngle(c.u,c.r+c.a*9),new THREE.Vector3(z,z,z)));if(!z)CR.L[i]=null;}CR.m.visible=n>0;CR.on=n>0;if(n)CR.m.instanceMatrix.needsUpdate=true;};
const hill=()=>{const g=new THREE.BufferGeometry(),n=1+NR*NG*2,p=new Float32Array(n*3),q=new Float32Array(n*3),I=[],C=NG*2;for(let i=0;i<C;i++){I.push(0,1+(i+1)%C,1+i);for(let r=0;r<NR-1;r++){const a=1+r*C+i,b=1+r*C+(i+1)%C;I.push(a,b,b+C,a,b+C,a+C);}}
  const X=[[0,1,0]];q.set([0,1,0]);for(let r=1;r<=NR;r++)for(let i=0;i<C;i++){const u=r/NR,a=i/C*Math.PI*2,h=Math.pow(Math.cos(u*Math.PI/2),1.35);p.set([Math.cos(a)*u,h,Math.sin(a)*u],(1+(r-1)*C+i)*3);const s=1.35*Math.PI/2*Math.pow(Math.cos(u*Math.PI/2),.35)*Math.sin(u*Math.PI/2)*.75,l=Math.hypot(1,s);q.set([Math.cos(a)*s/l,1/l,Math.sin(a)*s/l],(1+(r-1)*C+i)*3);}p.set([0,1,0]);
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.5);const m=new THREE.Mesh(g,DIRT);m.raycast=()=>{};m.receiveShadow=true;m.userData.noShadow=1;m.visible=false;const i=new THREE.Mesh(g,INK);i.scale.set(1.055,1.10,1.055);i.position.y=-.02;i.raycast=()=>{};i.userData.noShadow=1;m.add(i);scene.add(m);return m;};
const X1=new THREE.Vector3(),Z1=new THREE.Vector3(),M4=new THREE.Matrix4(),V=new THREE.Vector3();
const lay=(m,W,d,r,h)=>{const L=W.L;let i=1;while(i<L.length-1&&L[i].d<d)i++;const a=L[i-1]||L[0],b=L[i]||a,sp=b.d-a.d,k=sp>0?Math.min(1,Math.max(0,(d-a.d)/sp)):1;V.copy(a.p).lerp(b.p,b.j?1:k);const u=U.copy(V).normalize();X1.copy(b.p).sub(a.p);X1.addScaledVector(u,-X1.dot(u));if(X1.lengthSq()<1e-8)X1.set(1,0,0).addScaledVector(u,-u.x);X1.normalize();Z1.crossVectors(X1,u);M4.makeBasis(X1,u,Z1);
  m.quaternion.setFromRotationMatrix(M4);m.position.copy(V).addScaledVector(u,.004);m.scale.set(r*1.12,h,r);const s=k<.5?a:b;if(m.material!==s.m)m.material=s.m;if(s.w){m.updateMatrix();const P=m.geometry.attributes.position,T_=m.geometry.attributes.uv;for(let q=0;q<P.count;q++){A.fromBufferAttribute(P,q);A.y=0;A.applyMatrix4(m.matrix).sub(s.w.o);T_.setXY(q,s.w.uv[0]+A.dot(s.w.gu),s.w.uv[1]+A.dot(s.w.gv));}T_.needsUpdate=true;}crumb(m);return m;};
/* ---- where things go in and out ---- */
const TOP={stchest:.42,stdrawer:.62,stcab:.8,stbarrel:.62,strack:.9,stwall:0,fridge:1.0,fcrate:.4,fpallet:.4,wproom:1.0},ob=k=>objs.items.get(k),mouthOf=(s,o)=>{const g=ob(s.key);return g?g.localToWorld(new THREE.Vector3(0,(TOP[s.t]??.8)+(o?.55:0),o?.62:.12)):null;};
const thing=(k,s)=>{const o=STO.one(k,s);if(!o)return null;scene.add(o);return o;},stand=(o,p,sp)=>{o.position.copy(p);o.quaternion.setFromUnitVectors(B.set(0,1,0),U.copy(p).normalize());o.rotateY(sp);};
const arc=(a,b,h,k,out)=>out.copy(a).lerp(b,k).addScaledVector(U.copy(a).normalize(),h*4*k*(1-k));
const say=(n,p,g=1)=>{const d=fp?A.copy(p).distanceTo(V.copy(fp.p).multiplyScalar(R+(fp.y||0)+1)):9,q=g*Math.min(1,2.6/Math.max(2,d));if(q>.12)cue(n,{g:q});};
const gulp=(s,ms)=>{if(s.id!=='wr')STO.gulp.set(s.id,performance.now()+ms);};
const drop=J=>{if(J.o){scene.remove(J.o);J.o=null;}if(J.b){J.b.visible=false;SFM.B.push(J.b);J.b=null;}},end=F=>{for(const J of F.J)drop(J);SRT.work.delete(F.key);SFM.L.splice(SFM.L.indexOf(F),1);};
SRT.film=(key,ev,quiet)=>{const N=SRT.net(key),g=ob(key);if(!g||!fp)return;const near=q=>SFM_d(q)<SFM.FAR;if(!near(key))return;let E=ev.filter(e=>e.k!=='fspoiled');if(quiet)E=E.slice(0,8);if(!E.length)return;for(const e of E)STO.model(e.k);
  const n=E.length,iv=Math.min(.38,5/n);let F=SFM.L.find(F=>F.key===key);const t0=F?Math.max(F.t,F.last+iv):0;if(!F){F={key,t:0,J:[],last:0,N,bell:0};SFM.L.push(F);}F.last=t0+iv*(n-1);
  E.forEach((e,i)=>{const s=N.S.find(q=>q.id===e.to.id)||e.to,f=e.from&&(N.S.find(q=>q.id===e.from.id)||e.from);F.J.push({k:e.k,s,f,t:t0+i*iv+(f?0:.05),p:0,x:0,z:Math.random()*6});});};
const SFM_d=k=>{const g=ob(k);return g&&fp?g.getWorldPosition(A).normalize().angleTo(fp.p)*R:1e9;};
const hand=()=>{const p=fp.p.clone().multiplyScalar(R+(fp.y||0)+1.05);return p;};
/* one thing: p 0 waits, 1 out of a storage, 2 the bump to the machine, 3 into the funnel, 4 through the drum, 5 the bump away, 6 into the storage */
const bump=J=>{if(!J.b){J.b=SFM.B.pop()||(SFM.n=(SFM.n||0)+1,hill());J.b.visible=true;}return J.b;};
const run=(F,J,dt)=>{J.t-=J.p?0:dt;if(!J.p){if(J.t>0)return;J.p=J.f?1:3;J.x=0;if(J.p===3){J.a=hand();}else gulp(J.f,420);}
  J.x+=dt;const g=ob(F.key),m=()=>g.localToWorld(new THREE.Vector3(0,SRT.mouth(state.items[F.key])+.02,0));
  const mdl=s=>{if(!J.o)J.o=thing(J.k,s);return J.o;};
  if(J.p===1){const D=.30,k=Math.min(1,J.x/D),a=mouthOf(J.f),b=mouthOf(J.f,1);if(!a)return true;const o=mdl(.34);if(o){const W=way(F.N,J.f).L,e=W[W.length-1].p;arc(a,e,.55,k,V);stand(o,V,J.z+J.x*9);o.scale.setScalar(.34*(1-k*.45));}if(k>=1){drop(J);J.p=2;J.x=0;}}
  else if(J.p===2){const W=way(F.N,J.f),D=Math.max(.22,Math.min(.8,W.len/11)),k=J.x/D;if(k>=1||W.len<.4){drop(J);J.p=4;J.x=0;enter(F,J,1);}else lay(bump(J),W,W.len*(1-k),.30,.24*Math.min(1,Math.sin(Math.min(1,k)*Math.PI)*4)*(1+.2*Math.sin(J.x*38)));}
  else if(J.p===3){const D=.40,k=Math.min(1,J.x/D),b=m(),o=mdl(.36);if(o){arc(J.a,b,.62,k,V);stand(o,V,J.z+J.x*10);o.scale.setScalar(.36*(k>.85?1-(k-.85)*3.6:1));}if(k>=1){drop(J);J.p=4;J.x=0;enter(F,J);}}
  else if(J.p===4){if(J.x>=.34){J.p=5;J.x=0;say('srtTube',g.getWorldPosition(new THREE.Vector3()),.8);SRT.hit.set(F.key,-1.6);}}
  else if(J.p===5){const W=way(F.N,J.s),D=Math.max(.22,Math.min(1,W.len/9)),k=J.x/D;if(k>D?false:J.x>D-.22&&!J.g){J.g=1;gulp(J.s,560);}if(k>=1||W.len<.4){drop(J);J.p=6;J.x=0;gulp(J.s,460);}else lay(bump(J),W,W.len*k,.31,.26*Math.min(1,Math.sin(k*Math.PI)*4)*(1+.22*Math.sin(J.x*38)));}
  else if(J.p===6){const D=.34,k=Math.min(1,J.x/D),b=mouthOf(J.s);if(!b)return true;const W=way(F.N,J.s).L,a=W[W.length-1].p,o=mdl(.30);if(o){arc(a,b,.62,k,V);stand(o,V,J.z+J.x*9);o.scale.setScalar(.30*(k>.8?1-(k-.8)*3:.6+k*.5));}if(k>=1){drop(J);if(J.s.id!=='wr')STO.hit.set(J.s.id,2.2);say('srtGulp',b,.9);F.did=1;return true;}}
  return false;};
const enter=(F,J,quiet)=>{const g=ob(F.key),p=g.getWorldPosition(new THREE.Vector3());SRT.work.set(F.key,performance.now()+520);SRT.hit.set(F.key,quiet?1.4:2.6);if(!quiet)say('srtDrop',p);say('srtSpin',p,.8);};
const tick=dt=>{for(const F of SFM.L.slice()){F.t+=dt;if(!fp||flight||!ob(F.key)||!SRT.of(F.key)||SFM_d(F.key)>SFM.FAR||here()!==(F.w||(F.w=here()))){end(F);continue;}
  for(let i=F.J.length-1;i>=0;i--){const J=F.J[i];if(!ob(J.s.key)||J.f&&!ob(J.f.key)||run(F,J,dt)){drop(J);F.J.splice(i,1);}}
  if(!F.J.length){const p=ob(F.key).getWorldPosition(new THREE.Vector3());SRT.rung.set(F.key,1);say('srtBell',p);end(F);}}};
{const f0=useTick;useTick=function(dt){if(SFM.L.length)safe(tick,Math.min(dt,.05));if(CR.on||CR.L.length&&CR.m.visible)safe(crumbs,Math.min(dt,.05));return f0(dt);};}
/* a belt's thing drops in: seen like the others, a few at a time */
SRT.fed=(key,t)=>{const ev=SRT.belt(key,t);SRT.hit.set(key,1.2);SRT.work.set(key,performance.now()+300);if(ev.length&&(SFM.L.find(F=>F.key===key)?.J.length||0)<4)SRT.film(key,ev,1);};
/* a storage box of the belts on the same pipes: what comes out of its belt goes on into the storages while the sorter works by itself */
const src=k=>{for(const[key]of SRT.keys()){const N=SRT.net(key);if(N.src.includes(k)&&SRT.rules(key).a)return key;}return null;};
{const f0=facTake;facTake=function(M,t,does,f=1){if(does&&M.kind==='store'&&SRT.keys().length&&SRT.mine()){const key=src(M.k);if(key){M.R.blink=.25;SRT.fed(key,t);return true;}}return f0(M,t,does,f);};}
}
