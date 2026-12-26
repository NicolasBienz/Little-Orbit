/* ---------- sitting down and getting up ----------
   He walks to the seat, turns his back to it, leans forward, sits with a small bounce and settles; at a table the chair is pulled out for him first and slides back in with him on it. Getting up is the same the other way round.
   sofaSit(s, 1) / sofaStand() are at once (tests, somebody grabs him, a flight); sofaSit(s) and sofaUp() are the films. fp.sit is set all the while; fp.sit.fm = the film, fp.sit.v how fast he walks, fp.sit.k how much he sits (0..1, 12s-little),
   fp.sit.lean. SITC = a chair that's out of its place: off metres back along its own z. */
var SITC=null;
const _sfv=new V3();
/* the chair's own frame where it stands in the save, not where the film has pushed it */
function sitBase(o){if(!SITC||SITC.o!==o){if(SITC)sitChair(0);SITC={o,p:o.position.clone(),q:o.quaternion.clone(),off:0,to:0};}return SITC;}
function sitChair(off){const C=SITC;if(!C)return;C.off=off;C.o.position.copy(_sfv.set(0,0,-off).applyQuaternion(C.q)).add(C.p);C.o.updateMatrixWorld(true);}
/* metres in that frame → world */
const sitAt=(C,x,y,z)=>new V3(x,y,z).applyQuaternion(C.q).add(C.p);
function sitPut(P,f){const d=P.clone().normalize();fp.p.copy(d);fp.y=P.length()-R;fp.vy=0;fp.jy=0;if(fp.sit){fp.sit.hy=fp.y;fp.sit.f.copy(f).addScaledVector(d,-f.dot(d)).normalize();}fp.f.addScaledVector(d,-fp.f.dot(d)).normalize();}
const sitFree=(C,x,z)=>{const P=sitAt(C,x,.05,z);return fpBlocked(P.clone().normalize(),P.length()-R)<=0;};
var sofaUp,sitFilm;const _sfw=new V3();
{const st0=sofaSit,ez=u=>u*u*(3-2*u),cl1=u=>Math.max(0,Math.min(1,u)),turnTo=(a,b,k)=>{/* a turned towards b */const up=fp.p,q=Math.atan2(_sfv.crossVectors(a,b).dot(up),a.dot(b));return a.applyAxisAngle(up,q*k).normalize();},
  wood=(g,r)=>{try{busIn('sfx',()=>sample('foley-wood-slide',{g,rate:r}));}catch(e){}},cloth=()=>{try{busIn('sfx',()=>sample('foley-fabric-slide',{g:.22,rate:1.1}));}catch(e){}};
/* which way in or out: [x, z] places from the seat's front to the open, in the chair's frame */
const ways=(C,s,pull,tab,side)=>{const S=[s.x,s.z],a=s.a,F=(l,q)=>[S[0]+Math.cos(a)*l+Math.sin(a)*q,S[1]-Math.sin(a)*l+Math.cos(a)*q];if(!tab)return[F(0,.40)];/* at a table: out to the side of the pulled chair, else round behind it */
  if(!TUCK.slide.has(state.items[C.o.userData.key]?.type)){/* a bench doesn't move: along it to its end */const b=footBox(state.items[C.o.userData.key]||{}),e=k=>k*Math.cos(a)>0?b.x1-s.x+.32:s.x-b.x0+.32,L=[side,-side];if(Math.abs(e(side)-e(-side))>.4&&e(side)>e(-side))L.reverse();for(const k of L)if(sitFree(C,...F(k*e(k),.12)))return[F(0,.20),F(k*(e(k)-.05),.22),F(k*(e(k)+.12),.05)];}
  for(const k of[side,-side])if(sitFree(C,...F(k*.54,.06-pull)))return[F(0,.36-pull),F(k*.50,.10-pull)];for(const k of[side,-side])for(const z of[-.72,-.95])if(sitFree(C,...F(k*.42,z-pull*.4)))return[F(0,.36-pull),F(k*.40,.02-pull),F(k*.46,z-pull*.4)];return[F(0,.36-pull)];};
sofaSit=function(s,now){const me=fp.p.clone().multiplyScalar(R+fp.y),f0=fp.f.clone(),y0=fp.y,p0=fp.p.clone();if(SITC)sitChair(0);const rec=state.items[s.key],tab=tuckOf(rec);st0(s);const X=fp.sit;if(!X)return;if(tab&&tab.d<.42)X.st.tab={d:tab.d-(s.zo+.13),y:tab.top,go:now};
  if(X.bed||X.bath||X.wc)return;X.end={p:fp.p.clone(),y:fp.y,hy:X.hy,fl:X.st.fl,f:X.f.clone()};if(now)return;
  const C=sitBase(s.o),sx={x:s.x,z:s.zo+.13,a:s.a||0,y:s.y||0},L=me.clone().sub(C.p).applyQuaternion(C.q.clone().invert());let pull=0;if(tab&&TUCK.slide.has(rec.type)&&tab.d<.66){pull=.66-tab.d;/* a wall right behind it: as far as it goes */const b=footBox(rec).z0,A=sitAt(C,sx.x,.3,b+.05);while(pull>.05&&fpCross(A.clone().normalize(),sitAt(C,sx.x,.3,b-pull-.02).normalize(),y0))pull-=.1;pull=Math.max(0,pull);}
  const lat=(L.x-sx.x)*Math.cos(sx.a)-(L.z-sx.z)*Math.sin(sx.a),W=ways(C,sx,pull,!!tab&&tab.d<.66,lat<0?-1:1).reverse();
  /* what stands between him and the first place: he starts there */let q=[L.x,L.z];const[bx,bz]=W[0],n=8;for(let i=1;i<=n;i++)if(!sitFree(C,q[0]+(bx-q[0])*i/n,q[1]+(bz-q[1])*i/n)){q=W[0];break;}
  const P=[q,...W],D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=D[D.length-1],y1=q===W[0]?0:L.y;
  X.fm={in:1,t:0,C,s:sx,P,D,len,y1,pull,tw:Math.max(.12,len/2.9),ts:.44,tp:pull?.42:0};X.k=0;X.v=0;X.st.fl=0;fp.f.copy(f0);X.f.copy(f0);sitPut(sitAt(C,q[0],y1,q[1]),f0);if(pull)wood(.35,1);sitFilm(0);};
/* out of the seat again */
sofaUp=function(){const X=fp&&fp.sit;if(!X)return;if(X.fm){X.fm.out=X.fm.in&&X.fm.t>.25;/* already wants up again: as soon as he sits */return;}const o=objs.items.get(X.key),rec=state.items[X.key];if(X.bed||X.bath||X.wc||fp.hs||!o||!rec||!X.end)return sofaStand();const C=sitBase(o),tab=tuckOf(rec),sx={x:X.x,z:X.zo+.13,a:X.a||0,y:X.end.y-0};
  sx.y=Math.max(0,X.end.fl);let pull=0;if(tab&&TUCK.slide.has(rec.type)&&tab.d<.66){pull=.66-tab.d;const b=footBox(rec).z0,A=sitAt(C,sx.x,.3,b+.05);while(pull>.05&&fpCross(A.clone().normalize(),sitAt(C,sx.x,.3,b-pull-.02).normalize(),fp.y))pull-=.1;pull=Math.max(0,pull);}
  const a=sitLookYaw(),W=ways(C,sx,pull,!!tab&&tab.d<.66,a>0?1:-1);if(W.length===1){const u=X.st.up||.62;W.push([sx.x+Math.sin(sx.a)*u,sx.z+Math.cos(sx.a)*u]);if(u<0)W.shift();}
  const P=W,D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));X.fm={in:0,t:0,C,s:sx,P,D,len:D[D.length-1],pull,tw:D[D.length-1]/2.7,ts:.40,tp:pull?.34:0};if(X.st.tab)X.st.tab.go=0;if(pull)wood(.3,1.08);};
const along=(F,d)=>{const{P,D}=F;let i=1;while(i<P.length-1&&D[i]<d)i++;if(P.length<2)return P[0];const u=cl1((d-D[i-1])/Math.max(1e-6,D[i]-D[i-1])),a=P[i-1],b=P[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];};
sitFilm=function(dt){const X=fp&&fp.sit,F=X&&X.fm;if(SITC&&!F&&(!X||!X.key||objs.items.get(X.key)!==SITC.o)){/* nobody on it: it slides back into its place */const C=SITC;if(!C.o.parent||C.off<.004){if(C.o.parent)sitChair(0);SITC=null;}else sitChair(C.off*Math.exp(-dt*9));}
  if(!F)return;const C=F.C,s=F.s;if(!C.o.parent||SITC!==C){delete X.fm;X.k=null;X.v=0;return;}F.t+=dt;const f1=_sfw.set(Math.sin(s.a),0,Math.cos(s.a)).applyQuaternion(C.q).clone(),Q=F.in?F.P[F.P.length-1]:F.P[0],up=C.p.clone().normalize();
  if(F.in){const t=F.t;/* the chair comes out while he walks up */if(F.pull)sitChair(F.pull*ez(cl1(t/Math.min(.34,Math.max(.2,F.tw)))));
    if(t<F.tw){const u=cl1(t/F.tw),d=F.len*(1-(1-u)*(1-u*.35)),p=along(F,d),q=along(F,Math.min(F.len,d+.06)),y=F.y1*(1-u);X.v=F.len>.05?2.9*(1-.5*u):0;X.k=0;X.st.fl=y;const g=sitAt(C,q[0],0,q[1]).sub(sitAt(C,p[0],0,p[1])),near=cl1((d-F.len+.34)/.34),w=near>.02||g.lengthSq()<1e-6?f1:g.normalize(),b=X.f.clone();turnTo(b,w,1-Math.exp(-dt*(near>.02?11:16)));sitPut(sitAt(C,p[0],y,p[1]),b);}
    else if(t<F.tw+F.ts){/* back and down (or up onto a high seat), leaning forward as one does */const u=(t-F.tw)/F.ts,e=ez(u),z=-F.pull*Math.cos(s.a)*1,x=s.x+(Q[0]-s.x)*(1-e),zz=s.z+z+(Q[1]-(s.z+z))*(1-e),y=s.y*e+.055*Math.sin(Math.PI*u);X.v=0;X.k=ez(cl1((u-.10)/.80));X.lean=.34*Math.sin(Math.PI*Math.pow(u,.8));X.st.fl=y;const b=X.f.clone();turnTo(b,f1,1-Math.exp(-dt*22));sitPut(sitAt(C,x,y,zz),b);}
    else{if(!F.down){F.down=1;cloth();if(TOON.av){TOON.av.land=1;TOON.av.landA=.2;}if(F.tp)wood(.32,.92);}X.k=1;X.lean=0;const u=F.tp?cl1((t-F.tw-F.ts-.16)/F.tp):1,/* two little shuffles */e=u<.5?.55*ez(u*2):.55+.45*ez(u*2-1),off=F.pull*(1-e);sitChair(off);X.st.fl=s.y;if(X.st.tab)X.st.tab.go=u>.4;X.lean=F.tp?.10*Math.sin(Math.PI*u):0;sitPut(sitAt(C,s.x,s.y,s.z-off),f1);
      if(u>=1){sitChair(0);const E=X.end;if(X.st.tab)X.st.tab.go=1;delete X.fm;X.k=null;X.lean=0;X.hy=E.hy;X.st.fl=E.fl;X.f.copy(E.f);fp.p.copy(E.p);fp.y=E.y;fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();if(F.out)sofaUp();}}
    /* what you look at comes round with him */if(X.k!==1||F.pull){const k=1-Math.exp(-dt*5);turnTo(fp.f,f1,k);fp.pitch*=1-k;}}
  else{let t=F.t;if(t<F.tp){const e=ez(t/F.tp),off=F.pull*e;sitChair(off);X.k=1;X.lean=.10*Math.sin(Math.PI*e);sitPut(sitAt(C,s.x,s.y,s.z-off),f1);}
    else if((t-=F.tp)<F.ts){const u=t/F.ts,e=ez(u),z=s.z-F.pull,y=s.y*(1-e)+(F.P.length===1?.18:.05)*Math.sin(Math.PI*u);if(!F.off){F.off=1;cloth();}X.k=1-ez(cl1((u-.12)/.75));X.lean=.40*Math.sin(Math.PI*Math.pow(u,.7));X.st.fl=y;sitPut(sitAt(C,s.x+(Q[0]-s.x)*e,y,z+(Q[1]-z)*e),f1);}
    else if((t-=F.ts)<F.tw&&F.len>.04){const u=t/F.tw,d=F.len*(u*(1.2-.2*u)),p=along(F,d),q=along(F,Math.min(F.len,d+.05)),g=sitAt(C,q[0],0,q[1]).sub(sitAt(C,p[0],0,p[1])),b=X.f.clone();X.k=0;X.lean=0;X.v=2.6;X.st.fl=0;if(g.lengthSq()>1e-6)turnTo(b,g.normalize(),1-Math.exp(-dt*12));sitPut(sitAt(C,p[0],0,p[1]),b);}
    else{const e=F.P[F.P.length-1],P=sitAt(C,e[0],.02,e[1]);fp.sit=null;fp.p.copy(P.normalize());fp.y=null;fp.vy=0;fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();}}};
{const a0=avatarUpdate;avatarUpdate=function(dt){safe(sitFilm,dt);return a0(dt);};}}
