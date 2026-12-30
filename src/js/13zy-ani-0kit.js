/* ---------- the small animals: what they share ---------- (kinds: 13zy-ani-1shapes, 13zy-ani-2wild; audit: notes/animals-small.md)
   ANK.kind(id,{...}) says what a sort of animal is, ANK.make(id,o) makes one. Each has a queue of steps (`A.q`) which its own `think(A)` fills when it's empty, a few times a second at most; nothing but the pose is worked out every frame, and that only near you.
     steps   {k:'go',d,sp,r}      walks (hops ...) to the direction d at sp m/s, round what stands there (ANK.free), done within r metres
             {k:'do',id,dur,at}   an act, `at` = a world point it turns to first; fn(A) when it begins, end(A) when it's over
             {k:'fly',b,u,f,h}    through the air to the world point b (its up there u: a branch), h metres high in between; {k:'climb',h,a,sp} along the trunk it's on (13zy-ani-2wild); {k:'fn',fn}
     postures `A.po`: 'stand' or one of the kind's own ('sit', 'lie' ...); A.w[po] 0..1 how far it's in it, eased. An act has one (`po`) and stays in it when the next one has the same: it doesn't get up in between.
     acts    K.acts[id]={po,dur:[from,to],f(P,t,k,A,dt)}: adds to the numbers of the pose P, times k (eases in and out), so an act can be cut off anywhere without a jump
     drawing K.pose(B,P,A,dt) turns P into bones (CRK.Body). All of a kind are one CRK.herd.
   What they make of you (`sense`, 3 times a second): A.tr 0..1 how well it knows you (grows while you're near and quiet, gone when you hit it), fl = how near you may come standing still (loud: much further), eats = what it takes out of your hand.
     It notices you (ears at once, then the head, then the body), goes on with what it did after a while, flees (K.flee) or comes for the food (`beg`). A right click with that food in hand (LIV): ANK.give, one piece less, nothing earned.
   Bits and drops: ANK.bits; rings on the water: ANK.ring; a thing it holds: ANK.prop. Test: tools/items/anitest.js. */
var ANK={K:{},L:[],g:null,t:0,n:0,on:false,PR:{}};
{
const V=()=>new V3(),PI=Math.PI,sin=Math.sin,cos=Math.cos,rnd=(a=1,b=0)=>b+(a-b)*Math.random(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,{ss,mix,to}=CRK,_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion();
Object.assign(ANK,{rnd,cl});
ANK.night=d=>sunDir.dot(d)<-.10;ANK.day=d=>sunDir.dot(d)>.06;ANK.wet=()=>typeof WX!=='undefined'&&WX.on!==false&&WX.rain>.18;
/* recordings, all through the one table (10c); g loudness, reach metres */
cues({wlCroak:'lum-frog 1 ~.05',wlSniff:'drg-sneeze 1 ~.08',wlSong:'bol-birds 1 ~.05',wlSquawk:'bol-squawk 1 ~.06',wlPeep:'an-peep 1 ~.08',wlCrack:'ck-crack 1 ~.12',wlChew:'gd-chomp 1 ~.1',wlSplash:'props-splash 1 ~.08',wlDrip:'props-drip 1 ~.1',wlGrass:'kn-footstep-grass-000|kn-footstep-grass-001|kn-footstep-grass-002|kn-footstep-grass-003|kn-footstep-grass-004 1 ~.08',wlBark:'foley-wood-touch 1 ~.1',wlWing:'foley-fabric-slide 1 ~.08',wlLand:'foley-fabric-touch 1 ~.08',wlGulp:'pop-small-in 1 ~.08'});
ANK.snd=(n,p,g=.3,rate=1,reach=16,at=0)=>{const h=hearK(p,reach);if(h>.03)busIn('npc',()=>cue(n,{g:g*h,rate,at}));};
/* the water's surface lies .35 m below the land (buildPlanet): ANK.wd(d) = metres to the line where the bank goes into it, less than 0 in the water; frozen over: ANK.ice() */
const WY=ANK.WY=-.35;ANK.wd=d=>waterDist(d)+.38;ANK.ice=()=>{const S=season();return!!S&&S.ice>.25;};
/* a direction m metres from d, the way w (unit, on the ground there) */
ANK.off=(d,w,m,o=V())=>o.copy(d).multiplyScalar(cos(m/R)).addScaledVector(w,sin(m/R)).normalize();
const tang=(o,u)=>{o.addScaledVector(u,-o.dot(u));const l=o.length();return l<1e-7?o.copy(basisAt(u)[0]):o.divideScalar(l);};ANK.tang=tang;
ANK.side=(d,a,o=V())=>{const[x,z]=basisAt(d);return o.copy(x).multiplyScalar(sin(a)).addScaledVector(z,cos(a));};
/* on a lot, or within m metres of one */
ANK.lot=(d,m=1.2)=>{for(const F of LF.values()){if(d.dot(F.c)<=.2)continue;const L=lotLocal(F,d);if(L&&Math.abs(L.X)<F.w*T/2+m&&Math.abs(L.Z)<F.h*T/2+m)return true;}return false;};
/* may an animal of kind K stand at d? (no further into the water than K.wade metres, in nothing, on no lot) */
ANK.dry=(d,K)=>{const w=ANK.wd(d);return w>(K.wade==null?.06:-K.wade)&&(K.shore==null||w<K.shore);};
const ME={k:'',i:0};
ANK.free=(d,A)=>{const K=A.K;if(!ANK.dry(d,K)||ANK.lot(d,K.lot??1.2))return false;const y=groundH(d);if(fpBlocked(d,y+.001)>0)return false;ME.k=K.id;ME.i=A.i;return LIV.room(_g.copy(d).multiplyScalar(R+y+K.r),K.r,ME)<=0&&!others(A,d,K.r);};
/* its own sort and the other small ones (LIV only knows those near you) */
const others=(A,d,r)=>{for(const O of ANK.L)if(O!==A&&O.on&&!O.air&&!O.tree){const m=r+O.K.r;if(Math.abs(O.d.x-d.x)*R<m&&O.d.distanceToSquared(d)*R*R<m*m)return true;}return false;};
/* a free place from a to b metres round d; f(d) says more about it */
ANK.spot=(A,d,a,b,f,n=14)=>{for(let i=0;i<n;i++){const o=ANK.off(d,ANK.side(d,rnd(2*PI)),rnd(b,a));if((!f||f(o))&&ANK.free(o,A))return o;}return null;};
/* the nearest shore from d: walks towards smaller waterDist; `w` metres from the edge */
ANK.shore=(d,w=.25,max=30)=>{const o=d.clone(),t=V();let D=ANK.wd(o);if(D>max)return null;for(let i=0;i<24&&Math.abs(D-w)>.04;i++){const[x,z]=basisAt(o),e=.12,gx=ANK.wd(ANK.off(o,x,e,t))-D,gz=ANK.wd(ANK.off(o,z,e,t))-D,l=Math.hypot(gx,gz)||1,s=cl(D-w,-2,2)*.9;t.copy(x).multiplyScalar(-gx/l).addScaledVector(z,-gz/l);ANK.off(o,t,Math.abs(s),t);if(s<0){t.sub(o).negate().add(o).normalize();}o.copy(t);D=ANK.wd(o);}return Math.abs(D-w)<.15?o:null;};
/* out over the water from a place on the shore */
ANK.wetward=(d,o=V())=>{const[x,z]=basisAt(d),t=V(),D=ANK.wd(d),gx=ANK.wd(ANK.off(d,x,.15,t))-D,gz=ANK.wd(ANK.off(d,z,.15,t))-D;return tang(o.copy(x).multiplyScalar(-gx).addScaledVector(z,-gz),d);};
ANK.pick=(A,L)=>{let s=0;for(const e of L)s+=e[0]*(A.last===e[1]?.15:1);let x=Math.random()*s;for(const e of L){x-=e[0]*(A.last===e[1]?.15:1);if(x<=0&&e[0]>0){A.last=e[1];return e[1];}}A.last=null;return null;};
/* ---- crumbs, shells, drops, chips of earth: small balls that fly and lie a moment ---- */
{const N=90,P=[];let M=null,on=0;const c=new THREE.Color();
ANK.bits=(p,u,col,n=3,sp=.7,r=.010,life=1.6,wet=0)=>{if(LIV.dist(p)>18)return;if(!M){M=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshToonMaterial({color:0xffffff,gradientMap:toonGrad}),N);M.frustumCulled=false;M.raycast=()=>{};M.setColorAt(0,c);for(let i=0;i<N;i++)P.push({t:9,T:0,p:V(),v:V(),u:V(),r:0,g:0,w:0});}if(!M.parent)scene.add(M);
 for(let i=0;i<n;i++){let b=P[0];for(const q of P)if(q.t-q.T>b.t-b.T)b=q;b.t=0;b.T=life*rnd(1.2,.8);b.p.copy(p);b.u.copy(u);b.v.set(rnd(1,-1),rnd(1,-1),rnd(1,-1));tang(b.v,u).multiplyScalar(sp*rnd(.9,.2)).addScaledVector(u,sp*rnd(1.5,.6));b.r=r*rnd(1.35,.65);b.w=wet;_a.copy(p).normalize();b.g=Math.max(WY,groundH(_a));if(b.g<=WY+.001)b.w=2;c.set(Array.isArray(col)?col[i%col.length]:col);M.setColorAt(P.indexOf(b),c);}M.instanceColor.needsUpdate=true;on=1;};
ANK.bitsT=dt=>{if(!on||!M)return;on=0;M.visible=true;for(let i=0;i<N;i++){const b=P[i];if(b.t<b.T){on=1;b.t+=dt;if(b.v.lengthSq()>0){b.v.addScaledVector(b.u,-7.5*dt);b.p.addScaledVector(b.v,dt);const h=b.p.length()-R,g=b.g;if(h<g+b.r*.6&&b.v.dot(b.u)<0){if(b.w){b.t=b.T;}else{b.p.setLength(R+g+b.r*.6);b.v.multiplyScalar(-.22).addScaledVector(b.u,-2*b.v.dot(b.u)*.0);if(b.v.lengthSq()<.02)b.v.set(0,0,0);}}}
   const k=b.r*Math.min(1,(b.T-b.t)*5);_m.makeScale(k,k,k);_m.elements[12]=b.p.x;_m.elements[13]=b.p.y;_m.elements[14]=b.p.z;}else _m.makeScale(0,0,0);M.setMatrixAt(i,_m);}M.instanceMatrix.needsUpdate=true;if(!on)M.visible=false;};}
/* ---- rings that run out over the water ---- */
{const N=14,P=[];let M=null,on=0,n=0;
ANK.ring=(d,r=.35,T=1.1)=>{if(!M){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});M=new THREE.InstancedMesh(new THREE.RingGeometry(.86,1,40).rotateX(-PI/2),m,N);M.frustumCulled=false;M.raycast=()=>{};M.renderOrder=3;for(let i=0;i<N;i++)P.push({t:9,T:0,d:V(),r:0});}if(!M.parent)scene.add(M);const b=P[n++%N];b.t=0;b.T=T;b.d.copy(d);b.r=r;on=1;};
ANK.ringT=dt=>{if(!on||!M)return;on=0;M.visible=true;for(let i=0;i<N;i++){const b=P[i];if(b.t<b.T){on=1;b.t+=dt;const u=cl(b.t/b.T),k=b.r*(.12+.88*Math.sqrt(u));_q.setFromUnitVectors(_a.set(0,1,0),b.d);_m.compose(_b.copy(b.d).multiplyScalar(R+WY+.012),_q,_c.set(k,1,k));if(u>=1)_m.makeScale(0,0,0);}else _m.makeScale(0,0,0);M.setMatrixAt(i,_m);}M.material.opacity=.4;M.instanceMatrix.needsUpdate=true;if(!on)M.visible=false;};}
ANK.splash=(p,k=1)=>{const u=_d.copy(p).normalize().clone();ANK.bits(u.clone().multiplyScalar(R+WY+.03),u,[0xd8f0ff,0xa8d8f4,0xffffff],Math.round(6*k),1.1*k,.014*Math.sqrt(k),1.1,2);ANK.ring(u,.30*k,1);ANK.ring(u,.5*k,1.5);ANK.snd('wlSplash',p,.30*k,1.7-.5*k,14);};
/* ---- things they hold: one mesh each, made when first wanted; ANK.PR[id]=()=>Object3D ---- */
ANK.prop=(A,id)=>{if(A.prId===id)return A.pr;if(A.pr)A.pr.visible=false;A.prs=A.prs||{};if(!id){A.pr=A.prId=null;return null;}let m=A.prs[id];if(!m){m=A.prs[id]=ANK.PR[id]();m.traverse(o=>{o.raycast=()=>{};if(o.isMesh)o.castShadow=true;});ANK.g.add(m);}A.pr=m;A.prId=id;m.visible=true;m.scale.setScalar(1);return m;};
/* where a point of its shape is now, in the world (after B.solve) */
ANK.at=(A,bone,p,o=V())=>{const M=A.B.M,j=A.B.ix[bone]*12;o.set(M[j]*p[0]+M[j+1]*p[1]+M[j+2]*p[2]+M[j+3],M[j+4]*p[0]+M[j+5]*p[1]+M[j+6]*p[2]+M[j+7],M[j+8]*p[0]+M[j+9]*p[1]+M[j+10]*p[2]+M[j+11]);return o.applyMatrix4(A.mx);};
/* the same in its own metres */
ANK.in=(B,bone,p,o)=>{const M=B.M,j=B.ix[bone]*12;o.set(M[j]*p[0]+M[j+1]*p[1]+M[j+2]*p[2]+M[j+3],M[j+4]*p[0]+M[j+5]*p[1]+M[j+6]*p[2]+M[j+7],M[j+8]*p[0]+M[j+9]*p[1]+M[j+10]*p[2]+M[j+11]);return o;};
/* put the held thing at a bone's point, turned as the animal is */
ANK.hold=(A,bone,p,s=1,rx=0,ry=0,rz=0)=>{const m=A.pr;if(!m)return;ANK.at(A,bone,p,m.position);m.quaternion.setFromRotationMatrix(A.mx);if(rx||ry||rz)m.quaternion.multiply(_q.setFromEuler(EU.set(rx,ry,rz)));m.scale.setScalar(Math.max(.001,s*A.sz));m.visible=s>.01;};const EU=new THREE.Euler();
/* ================= kinds and animals ================= */
ANK.kind=(id,K)=>{K.id=id;K.po=K.po||['stand'];ANK.K[id]=K;return K;};
ANK.herd=K=>{if(!K.H){if(!ANK.g){ANK.g=new THREE.Group();scene.add(ANK.g);}K.H=CRK.herd(CRK.kind('an-'+K.id,K.shape,K.so||{}),K.max,ANK.g);for(let i=0;i<K.max;i++)K.H.set(i,NOWH);K.free=[...Array(K.max).keys()];}return K.H;};
const NOWH=new THREE.Matrix4().makeScale(0,0,0);
ANK.make=(id,o={})=>{const K=ANK.K[id],H=ANK.herd(K);if(!K.free.length)return null;const i=K.free.shift(),A={K,i,B:H.B[i],mx:new THREE.Matrix4(),on:true,d:V(),p:V(),u:V(),f:V(),y:0,v:0,ph:rnd(),mv:0,hop:0,sz:1,q:[],s:null,a:{id:null,t:0,dur:0,k:0,out:0},po:'stand',w:{},P:{},tr:0,al:0,md:'calm',wt:rnd(.4),lk:null,lkT:0,hy:0,hp:0,ey:0,ep:0,ear:0,br:rnd(6),air:0,hung:rnd(.7,.2),thirst:rnd(.6),tired:rnd(.5),age:0,sd:rnd(100),dist:99,vis:1,...o,d:V()};/* a vector of its own, never the caller's */
  for(const p of K.po)A.w[p]=p==='stand'?1:0;if(o.d){A.d.copy(o.d).normalize();A.y=groundH(A.d);ANK.side(A.d,rnd(2*PI),A.f);A.u.copy(A.d);A.p.copy(A.d).multiplyScalar(R+A.y);}const t=K.tints&&K.tints[Math.floor(rnd(K.tints.length))];H.tint(i,A.sd%7,t);ANK.L.push(A);K.init&&K.init(A);return A;};
ANK.drop=A=>{A.on=false;const i=ANK.L.indexOf(A);if(i>=0)ANK.L.splice(i,1);A.K.H.set(A.i,NOWH);A.K.free.push(A.i);if(A.prs)for(const k in A.prs)ANK.g.remove(A.prs[k]);A.K.gone&&A.K.gone(A);};
/* ---- steps ---- */
ANK.stop=A=>{const f=A.air&&!A.s&&A.q[0]&&A.q[0].k==='fly'?A.q[0]:null;A.q.length=0;if(f){A.q.push(f);return;}const s=A.s;if(s&&s.k==='fly')return;/* nobody stops in the air */A.s=null;if(s&&s.k==='do'&&s.cut)s.cut(A);A.a.out=1;A.ask=0;if(A.prId&&!A.keep)ANK.prop(A,null);};
ANK.do=(A,id,o={})=>{const D=A.K.acts[id];if(!D){console.error('no act '+A.K.id+' '+id);return;}A.q.push({k:'do',id,dur:o.dur??(D.dur?rnd(D.dur[1],D.dur[0]):2),...o});};
ANK.go=(A,d,sp,o={})=>{A.q.push({k:'go',d:d.clone().normalize(),sp:sp??A.K.sp,r:.12,...o});};
ANK.fn=(A,fn)=>A.q.push({k:'fn',fn});
ANK.look=(A,p,T=1.5)=>{if(!A.lk)A.lk=V();A.lk.copy(p);A.lkT=T;A.lo=1;};
const turnTo=(A,w,dt,k=1)=>{/* w a unit tangent: turn the body that way */const c=cl(A.f.dot(w),-1,1),s=_e.crossVectors(A.f,w).dot(A.u),an=Math.atan2(s,c),m=A.K.turn*k*dt,t=cl(an*Math.min(1,dt*7),-m,m);A.f.applyAxisAngle(A.u,t);tang(A.f,A.u);A.tw=(A.tw||0)+(Math.abs(t)/Math.max(dt,.001)-(A.tw||0))*Math.min(1,dt*8);return Math.abs(an);};ANK.turnTo=turnTo;
const probe=(A,want)=>{/* look ahead: the angle beside the way it wants to go that is free */const L=A.K.r+.22+A.v*.28,t=(a)=>{_c.copy(want).applyAxisAngle(A.u,a);return ANK.free(ANK.off(A.d,_c,L,_f),A);};if(t(A.av||0)&&(!A.av||t(A.av*.45)))return A.av?A.av*.55:0;if(t(0))return 0;const s=A.avs||(A.avs=Math.random()<.5?1:-1);for(const a of[.5,1,1.5,2.1])for(const q of[s,-s])if(t(a*q)){A.avs=q;return a*q;}return null;};
const stepT=(A,dt)=>{let s=A.s;if(!s){s=A.s=A.q.shift()||null;if(!s)return;s.t=0;A.stk=0;A.av=0;if(s.k==='fn'){A.s=null;s.fn(A);return;}if(s.k==='fly'){s.a=A.p.clone();s.ua=A.u.clone();s.L=s.a.distanceTo(s.b);s.T=s.T||Math.max(.5,s.L/(s.sp||A.K.fsp||4));A.air=1;A.perch=null;s.u=s.u||s.b.clone().normalize();A.K.off&&A.K.off(A,s);}}
 s.t+=dt;
 if(s.k==='go'){const D=s.d.angleTo(A.d)*R;if(D<s.r+.02||s.until&&s.until(A)){A.s=null;s.end&&s.end(A);return;}
   if(A.po!=='stand'&&!s.po){A.po='stand';}if(s.po)A.po=s.po;let up=0;for(const p of A.K.po)if(p!=='stand'&&p!==s.po)up=Math.max(up,A.w[p]);tang(_a.copy(s.d),A.d);
   A.pt=(A.pt||0)-dt;if(A.pt<=0){A.pt=.11+.05*Math.random();const a=probe(A,_a);if(a==null){A.sp=0;A.stk+=.25;}else{A.av=a;A.sp=s.sp;A.stk=Math.max(0,A.stk-(a?-.04:.05));}if(A.stk>2.2){A.s=null;A.stk=0;A.q.length=0;s.fail&&s.fail(A);return;}}
   if(A.av)_a.applyAxisAngle(A.d,A.av);const an=turnTo(A,_a,dt,1+A.v);A.want=up>.35?0:(A.sp??0)*(an>1.1?.12:an>.5?.6:1)*Math.min(1,.25+D*(s.fast?6:2.2)/Math.max(.2,A.K.sp));}
 else if(s.k==='do'){const D=A.K.acts[s.id];if(D.po&&A.po!==D.po)A.po=D.po;else if(!D.po&&!D.any&&A.po!=='stand')A.po='stand';A.want=0;if(s.at&&!A.tree&&!A.air){tang(_a.copy(s.at),A.d);const an=turnTo(A,_a,dt);if(!s.on&&an>.22&&s.t<1.6)return;}
   if(!s.on){if(A.v>.12&&!D.run)return;if(A.po!=='stand'&&A.w[A.po]<.72&&s.t<1.5)return;if(A.a.id&&A.a.k>.02&&A.a.id!==s.id){A.a.out=1;return;}s.on=1;A.a.id=s.id;A.a.t=0;A.a.dur=s.dur;A.a.out=0;A.a.s=s;s.fn&&s.fn(A);}
   if(D.tick)D.tick(A,A.a.t,dt,s);if(A.a.t>=s.dur||A.a.id!==s.id){A.s=null;A.a.out=1;s.end&&s.end(A);}}
 else if(s.k==='fly')flyT(A,s,dt);
 else if(A.K.steps&&A.K.steps[s.k])A.K.steps[s.k](A,s,dt);else A.s=null;};
/* through the air: up off the ground, over, and down with a flare */
const flyT=(A,s,dt)=>{const u=cl(s.t/s.T),e=u<.5?2*u*u*.55+u*.45:1-(2*(1-u)*(1-u)*.55+(1-u)*.45),ua=_a.copy(s.a).normalize(),h=s.h??Math.min(2.4,s.L*.28),ra=s.a.length(),rb=s.b.length();_b.copy(s.b).normalize();const an=ua.angleTo(_b);if(an>1e-4){_c.copy(_b).addScaledVector(ua,-_b.dot(ua)).normalize();_d.copy(ua).multiplyScalar(cos(an*e)).addScaledVector(_c,sin(an*e));}else _d.copy(_b);
 const up=h*Math.pow(sin(PI*Math.pow(u,s.lop||.85)),1.1),wv=s.wave?s.wave*sin(s.t*7)*sin(PI*u):0;_e.copy(_d).multiplyScalar(mix(ra,rb,e)+up+wv);if(s.sway){_f.crossVectors(_d,_c);_e.addScaledVector(_f,s.sway*sin(s.t*3.1+A.sd)*sin(PI*u));}
 _f.copy(_e).sub(A.p);const sp=_f.length()/Math.max(dt,.001);A.vy=_f.dot(_d)/Math.max(dt,.001);A.v=to(A,'fv',sp,dt,8);A.p.copy(_e);A.d.copy(_d);A.u.lerp(_g.copy(_d).lerp(s.u,ss(.82,1,u)),Math.min(1,dt*9)).normalize();if(u<.93){tang(_f,A.u);if(sp>.05)A.f.lerp(_f,Math.min(1,dt*7));}else if(s.f)A.f.lerp(s.f,Math.min(1,dt*9));tang(A.f,A.u);A.y=A.p.length()-R;A.fu=u;
 if(u>=1){A.s=null;A.air=0;A.v=0;A.fv=0;A.perch=s.perch||null;if(!A.perch){A.y=groundH(A.d);A.u.copy(A.d);}else{A.p.copy(s.b);A.u.copy(s.u);}s.end&&s.end(A);}};
/* ---- legs ---- */
/* a step further into something solid than it is now? (asked a few times a metre) */
const wall=(A,d)=>{if(A.wd0&&A.wd0.distanceToSquared(d)*R*R<.0036)return A.wd1;(A.wd0||(A.wd0=V())).copy(d);const p=fpBlocked(d,A.y+.01);return A.wd1=p>0&&p>=fpBlocked(A.d,A.y+.01);};
/* on a bank it leans with the ground: A.sln = how the ground's up differs from the planet's; A.slf, A.slx how steep it is ahead and to its left */
const slope=A=>{if(A.slp&&A.slp.distanceToSquared(A.d)*R*R<.0009)return;(A.slp||(A.slp=V(),A.sln=V(),A.slp)).copy(A.d);const w=ANK.wd(A.d);if(w>.45||A.K.ground&&A.wd<-.02){A.slo=0;A.slf=A.slx=0;return;}const e=.09,h=(v,q)=>groundH(ANK.off(A.d,v,q,_g));_f.crossVectors(A.d,A.f).normalize();const f=cl((h(A.f,e)-h(A.f,-e))/(2*e),-1,1),x=cl((h(_f,e)-h(_f,-e))/(2*e),-1,1);A.slo=1;A.slf=f;A.slx=x;const k=Math.min(1,.75/Math.max(.01,Math.hypot(f,x)));A.sln.copy(A.f).multiplyScalar(-f*k).addScaledVector(_f,-x*k);};
const moveT=(A,dt)=>{const K=A.K;if(A.air)return;if(A.tree||A.perch){A.v=0;return;}const w=A.s&&(A.s.k==='go'||A.s.push)?A.want||0:0;A.v+=(w-A.v)*Math.min(1,dt*(w>A.v?K.acc||5:K.dec||9));if(A.v<.01&&!w)A.v=0;A.hop=0;
 if(A.v>0){let v=A.v;if(K.hop){/* on the ground it stands, it only gets on while it's in the air */const H=K.hop,run=A.v>K.sp*1.4,len=run?H.rl||H.len*1.7:H.len,du=run?.30:H.du??.42,up=run?H.ru||H.up*1.5:H.up,p0=A.ph;A.ph+=v*dt/len;const c=A.ph%1;if(p0%1>c){A.fell=1;if(w<.05&&A.v<.3){A.v=0;A.ph=0;}}if(c>du){const x=(c-du)/(1-du);A.hop=x;A.hy1=A.K.ground&&A.wd<-.02?0:up*4*x*(1-x);v=A.v/(1-du);}else{A.hy1=0;v=0;}A.len=len;}
  else{const st=mix(K.st,K.rst||K.st*1.6,ss(K.sp,K.rn||K.sp*3,A.v));A.stl=st;A.ph+=A.v*dt*.62/st;A.hy1=0;}
  if(v>0){ANK.off(A.d,A.f,v*dt,_f);ME.k=K.id;ME.i=A.i;const q=LIV.room(_g.copy(_f).multiplyScalar(R+A.y+K.r),K.r,ME);if(q>.02&&LIV.out.dot(A.f)<.1){A.v*=.5;A.stk=(A.stk||0)+dt;}else if(wall(A,_f)){A.v*=.3;A.stk=(A.stk||0)+dt*3;A.pt=0;}else if(ANK.dry(_f,K)||!ANK.dry(A.d,K)||A.s&&A.s.wet){A.d.copy(_f);tang(A.f,A.d);}else{A.v*=.4;A.stk=(A.stk||0)+dt*2;}A.gy=null;}}
 else{A.hy1=0;/* somebody walked up to it: it gives way */if(A.dist<2.5){ME.k=K.id;ME.i=A.i;const q=LIV.room(_g.copy(A.p).addScaledVector(A.u,K.r),K.r,ME);if(q>.015){tang(_f.copy(LIV.out),A.d);ANK.off(A.d,_f,Math.min(q,1.6*dt),_g);if(ANK.dry(_g,K)&&!(fpBlocked(_g,A.y)>0)){A.d.copy(_g);tang(A.f,A.d);A.gy=null;A.give=Math.min(1,(A.give||0)+dt*6);}}else A.give=Math.max(0,(A.give||0)-dt*3);}else A.give=0;}
 if(A.gy==null)A.gy=K.ground?K.ground(A):groundH(A.d);A.y+=(A.gy-A.y)*Math.min(1,dt*16);slope(A);_a.copy(A.d);if(A.slo&&!K.up)_a.addScaledVector(A.sln,1);A.u.lerp(_a.normalize(),Math.min(1,dt*8)).normalize();tang(A.f,A.u);A.p.copy(A.d).multiplyScalar(R+A.y);};
/* ---- eyes, ears, head ---- */
const lookT=(A,dt)=>{const K=A.K;A.lkT-=dt;if(A.lkT<=0){A.lo=0;if(!A.lk)A.lk=V();if(A.lkT<-(A.idl||1)){A.idl=rnd(3.2,.5);A.lkT=rnd(.0);/* a small look somewhere by itself */A.iy=rnd(1,-1)*(K.idy||.7);A.ip=rnd(.35,-.25);}}
 let y=A.iy||0,p=A.ip||0;if(A.lo){_a.copy(A.lk).sub(A.p).addScaledVector(A.u,-(K.eye||.2)*A.sz);const h=_a.dot(A.u),fz=_a.dot(A.f),lx=_e.crossVectors(A.u,A.f).dot(_a);y=Math.atan2(lx,fz);p=-Math.atan2(h,Math.hypot(fz,lx));if(Math.abs(y)>1.9)A.lb=(A.lb||0)+dt;else A.lb=Math.max(0,(A.lb||0)-dt);}else A.lb=0;
 if(A.v>K.sp*1.5&&!A.lo){y*=.2;p*=.3;}const my=K.my||1.2;A.ey+=(cl(y,-1.4,1.4)-A.ey)*Math.min(1,dt*18);A.ear+=(cl(y,-1.5,1.5)-A.ear)*Math.min(1,dt*13);
 /* the head goes in quick turns, then holds still */if(Math.abs(cl(y,-my,my)-A.ty)>.16||Math.abs(cl(p,-.8,.8)-A.tp)>.12||A.ty==null){A.hd=(A.hd||0)+dt;if(A.hd>.10||A.ty==null){A.ty=cl(y,-my,my);A.tp=cl(p,-.8,.8);A.hd=0;}}const s=1-Math.exp(-dt*(K.hs||9));A.hy+=(A.ty-A.hy)*s;A.hp+=(A.tp-A.hp)*s;};
/* ---- what it makes of you ---- */
const sense=(A,h)=>{const K=A.K,Y=LIV.you,d=A.dist,near=Y.on&&d<(K.nr||10);A.hung=Math.min(1,A.hung+h/90);A.thirst=Math.min(1,A.thirst+h/160);A.tired=Math.min(1,A.tired+h/220);
 if(!near){A.al=Math.max(0,A.al-h*.6);if(A.md!=='calm'&&A.md!=='flee')A.md='calm';A.nt=Math.max(0,(A.nt||0)-h);return;}
 if(Y.loud<.18&&d<K.nr*.8)A.tr=Math.min(1,A.tr+h*(Y.crouch?.020:.012)*(K.bold||1));if(Y.loud>.7&&d<4)A.tr=Math.max(0,A.tr-h*.10);
 const asleep=A.a.id==='sleep'&&A.a.k>.5,fr=K.fl*(.42+1.9*Y.loud)*(1-.82*A.tr)*(Y.car?1.6:1)*(asleep?.7:1),lk=Y.hand&&!A.fed&&K.eats&&K.eats.includes(Y.hand)&&Y.loud<.55;A.fr=fr;
 if(d<fr&&!(lk&&d>.5&&Y.loud<.3)&&A.md!=='hand'){if(A.md!=='flee'||!A.q.length&&!A.s){A.md='flee';A.al=1;ANK.stop(A);ANK.look(A,Y.c,1);K.flee(A,Y);A.fleeT=ANK.t;}return;}
 if(A.md==='flee'){if(A.q.length||A.s)return;A.md='calm';}
 if(A.md==='hand')return;
 if(lk&&d<K.nr&&d>.3&&!asleep&&!A.tree&&!A.air&&(A.tr>.10||K.brave)&&(A.bt||0)<=ANK.t){if((A.bp=(A.bp||0)+h)>(A.bq=A.bq||rnd(46,28))){/* it holds out food and never gives it: back to its own life, and another try later */A.bp=A.bq=0;A.bt=ANK.t+rnd(80,45);A.md='calm';ANK.stop(A);return;}if(A.md!=='beg'){A.md='beg';ANK.stop(A);ANK.look(A,Y.c,2);if(K.acts.alert)ANK.do(A,'alert',{dur:rnd(1.1,.5)});}beg(A,Y);return;}if(A.md==='beg'){A.md='calm';A.bp=0;ANK.stop(A);}
 /* it notices you, and after a while you're part of the meadow */if(!asleep&&(A.nt||0)<=0){A.nt=rnd(16,7)*(1+A.tr);A.al=1;ANK.look(A,Y.c,rnd(2.6,1.2));if(K.acts.alert&&Math.random()<.75-.5*A.tr&&!A.tree&&!A.air&&!A.perch&&(!A.s||A.s.k==='go'||!A.K.acts[A.s.id]?.deep)){ANK.stop(A);ANK.do(A,'alert',{at:Y.p.clone(),dur:rnd(2.4,1.1)});if(K.curious&&Math.random()<K.curious*(.3+A.tr)&&d>2.2&&d>fr+1){const t=ANK.spot(A,A.d,.4,1.2,o=>o.distanceTo(Y.d)*R<d-.2&&o.distanceTo(Y.d)*R>Math.max(1.3,fr+.5));if(t){ANK.go(A,t);ANK.do(A,'alert',{at:Y.p.clone(),dur:rnd(2,1)});}}}}else A.nt-=h;A.al=Math.max(.0,A.al-h*.35);};
/* it comes for what you hold: in front of you, a hand's breadth away, waiting */
const beg=(A,Y)=>{ANK.look(A,Y.c,.8);if(A.s||A.q.length)return;const D=A.K.near||.95;tang(_a.copy(A.d),Y.d);tang(_b.copy(fp.f),Y.d);if(_a.dot(_b)<.35){_a.lerp(_b,.75);tang(_a,Y.d);}ANK.off(Y.d,_a,D,_c);let fr=_c.distanceTo(A.d)*R<=.3||ANK.free(_c,A);if(!fr){/* somebody or something is there: a place beside it */const a=_a.clone();for(const s of[.6,-.6,1.15,-1.15]){ANK.off(Y.d,_a.copy(a).applyAxisAngle(Y.d,s),D,_c);if(fr=ANK.free(_c,A))break;}}if(fr&&_c.distanceTo(A.d)*R>.3){/* in stages, with a look in between */const L=_c.distanceTo(A.d)*R;if(L>1.4&&A.tr<.6&&Math.random()<.6){const m=A.d.clone().lerp(_c,.8/L).normalize();if(ANK.free(m,A)){ANK.go(A,m);ANK.do(A,'alert',{dur:rnd(.9,.35),at:Y.p.clone()});return;}}ANK.go(A,_c.clone(),null,{fail:B=>{B.bt=ANK.t+9;}});}else ANK.do(A,A.K.acts.beg?'beg':'alert',{at:Y.p.clone(),dur:rnd(2.2,1.2)});};
/* ---- out of your hand ---- (LIV.offer finds who's near and takes the piece: 11c) */
ANK.give=A=>{if(!A||!A.on||A.air||A.tree||A.perch||A.md==='flee'||A.md==='hand'||A.a.id==='sleep')return false;A.md='hand';ANK.stop(A);ANK.look(A,LIV.you.c,1);A.tr=Math.min(1,A.tr+.15);const dur=A.K.handT||3.4,n=A.K.bites||4;A.bq=0;
 ANK.do(A,'hand',{at:LIV.you.p.clone(),dur,end:A=>{/* that was good */A.fed=1;A.fedT=ANK.t+rnd(40,20);A.hung=Math.max(0,A.hung-.5);A.tr=Math.min(1,A.tr+.25);A.md='calm';if(A.prId)ANK.prop(A,null);if(A.K.after)A.K.after(A);}});A.crb=()=>{const q=Math.floor(cl(A.a.t/dur*1.08)*n);if(q>A.bq){A.bq=q;const m=A.K.mouth;if(m)ANK.bits(ANK.at(A,m[0],m[1],_a),A.d,A.K.crumb||0xe8c890,2,.4,.006,1.6);}};return true;};
/* ---- a day, a frame at a time ---- */
const FAR=44;
const one=(A,dt)=>{const K=A.K;A.dist=LIV.you.on?LIV.dist(A.p):camera.position.distanceTo(A.p);A.age+=dt;if(A.dist>FAR&&!A.air&&!(A.q[0]&&A.q[0].k==='fly'))return;if(A.fed&&ANK.t>A.fedT)A.fed=0;
 A.wt-=dt;if(A.wt<=0){const h=A.dist<16?.28:.8;A.wt=h*rnd(1.2,.8);sense(A,h);if(!A.on)return;if(A.md==='hand'&&!A.s&&!A.q.length)A.md='calm';if(!A.s&&!A.q.length&&A.md!=='hand')K.think(A);}if(A.md==='hand'&&A.a.id==='hand')A.crb();
 stepT(A,dt);if(!A.on)return;moveT(A,dt);lookT(A,dt);K.tick&&K.tick(A,dt);
 /* the act eases in and out */const a=A.a;if(a.id){a.t+=dt;const D=K.acts[a.id];a.k=cl(a.k+(a.out?-dt*(A.md==='flee'?9:D.off||4):dt*(D.in||4.5)));if(a.out&&a.k<=0){a.id=null;a.k=0;}}
 for(const p of K.po){const t=A.po===p?1:0,s=(K.pos||4.2)*(A.md==='flee'?2.4:1);A.w[p]+=cl(t-A.w[p],-dt*s,dt*s);}A.br+=dt;};
const zero=ANK.zero=P=>{for(const k in P){const v=P[k];if(typeof v==='number')P[k]=0;else v.fill(0);}};
const draw=(A,dt)=>{const K=A.K,H=K.H;if(A.dist>FAR||A.hid){if(!A.off){A.off=1;H.set(A.i,NOWH);if(A.pr)A.pr.visible=false;}return;}A.off=0;/* behind you or far: seldom worked out */_a.copy(A.p).sub(camera.position);const l=_a.length(),vis=l<2.5||_a.dot(CF)>l*.35;A.fr0=(A.fr0||0)+1;if(vis||l<5){if(l<15||(A.fr0+A.i)%3===0||A.air||A.vis!==1){const P=A.P,a=A.a;zero(P);if(a.id&&a.k>0)K.acts[a.id].f&&K.acts[a.id].f(P,a.t,a.k*a.k*(3-2*a.k),A,dt);const B=A.B;B.rest();K.pose(B,P,A,l<15?dt:dt*3);B.solve();}A.vis=1;}else A.vis=0;
 const e=A.mx.elements,s=A.sz,x=_b.crossVectors(A.u,A.f),h=(A.hy1||0)+(A.lift||0);e[0]=x.x*s;e[1]=x.y*s;e[2]=x.z*s;e[3]=0;e[4]=A.u.x*s;e[5]=A.u.y*s;e[6]=A.u.z*s;e[7]=0;e[8]=A.f.x*s;e[9]=A.f.y*s;e[10]=A.f.z*s;e[11]=0;e[12]=A.p.x+A.u.x*h;e[13]=A.p.y+A.u.y*h;e[14]=A.p.z+A.u.z*h;e[15]=1;H.set(A.i,A.mx);K.held&&K.held(A,dt);};
const CF=V();
ANK.tick=dt=>{if(!state||flight||intro){if(ANK.on){ANK.on=false;ANK.clear();}return;}dt=Math.min(dt,.06);ANK.t+=dt;ANK.on=true;ANK.world&&ANK.world(dt);if(!ANK.L.length){ANK.bitsT(dt);ANK.ringT(dt);return;}camera.getWorldDirection(CF);for(let i=ANK.L.length-1;i>=0;i--){const A=ANK.L[i];try{one(A,dt);if(A.on)draw(A,dt);}catch(e){if(!A.K.err){A.K.err=1;console.error('animal '+A.K.id,e);}ANK.drop(A);}}
 for(const k in ANK.K){const K=ANK.K[k];if(K.H&&(K.free.length<K.max||K.was)){K.H.flush(camera.position,K.lod||7,FAR);K.was=K.free.length<K.max;}}ANK.bitsT(dt);ANK.ringT(dt);};
ANK.clear=()=>{for(const A of[...ANK.L])ANK.drop(A);for(const k in ANK.K){const K=ANK.K[k];if(K.H)K.H.flush(camera.position,1,1);}};
/* ---- solid: those worth it ---- */
ANK.solid=(id,limbs,o={})=>LIV.add({k:id,on:()=>{const K=ANK.K[id];return ANK.on&&!!K.H&&K.free.length<K.max;},n:()=>ANK.K[id].max,pos:(i,v)=>{const A=who(id,i);if(!A||A.dist>FAR||A.hid||A.off)return false;v.copy(A.p);},
 at:(i,B)=>{const A=who(id,i);if(!A||A.hid||A.off||A.dist>FAR||A.age<=.1)return false;B.p.copy(A.p).addScaledVector(A.u,(A.hy1||0)+(A.lift||0));B.f.copy(A.f);B.u.copy(A.u);B.s=A.sz;B.rig=A.B;B.mx=A.mx;},limbs:()=>limbs,stand:false,hit:i=>{const A=who(id,i);if(A)ANK.hurt(A);},
 likes:i=>{const A=who(id,i);return A&&!A.fed&&!A.air&&!A.tree&&!A.perch&&A.md!=='flee'&&A.md!=='hand'?A.K.eats:null;},feed:i=>ANK.give(who(id,i)),name:()=>ANK.K[id].name,mouth:(i,v)=>{const A=who(id,i),m=A.K.mouth;ANK.at(A,m[0],m[1],v);},...o});
const who=(id,i)=>{for(const A of ANK.L)if(A.i===i&&A.K.id===id)return A;return null;};
/* struck: a jump, a cry, away; it won't trust you for a while */
ANK.hurt=A=>{A.tr=0;A.al=1;A.md='flee';A.bt=ANK.t+60;A.nt=20;ANK.stop(A);A.jolt=1;const v=A.K.voice;if(v)ANK.snd(v[0],A.p,v[1]*1.6,v[2]*1.15,22);A.K.flee(A,LIV.you);};
}
