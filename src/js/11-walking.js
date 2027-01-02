/* ---------- walking: first person on the planet ---------- */
let fp=null,fpPrev=null,fpDrag=null;const openDoors=new Set(),doorSide=new Map(),doorAuto=new Set();
const BR={shorebridge:[5,0],bridge:[4,.42],longbridge:[6.5,.42],logbridge:[4,.42],longlogbridge:[6.5,.42],stonebridge:[4.5,.55],neonbridge:[6,.42],/* wide enough for the car: length, rise, how far to the side you can go, how long the way down at the ends is, width */roadbridge:[9,.72,1.8,1.1,3.7],longroadbridge:[14,1.05,1.8,1.1,3.7]};/* and a short way down to the ground at both ends (a shore bridge: only at the shore) */const BR_END=.35;
/* the bridges on the planet, looked up again at most ten times a second (and whenever the planet changes): groundH asks
   for them thousands of times while a world is built, and going through every item each time (500 of them in the city)
   made arriving at the Corner Store take half a second longer */
var _brS=new WeakMap(),_brC=null;/* one list a world: while the sky's copies are made the game goes back and forth between worlds */
function bridgeItems(){const now=performance.now();if(state){if(!_brC||_brC.st!==state){_brC=_brS.get(state);if(!_brC)_brS.set(state,_brC={st:state,v:-1,t:-1e9,list:[]});}}else return[];if(now-_brC.t>100&&_brC.v!==ITMV||now-_brC.t>2000){_brC.v=ITMV;_brC.t=now;_brC.list=state?Object.values(state.items).filter(it=>BR[it.type]&&!it.lot&&!it.bp):[];}return _brC.list;}
function bridgeAt(d){for(const it of bridgeItems()){const B=BR[it.type];const p=new V3(...it.p);if(p.distanceTo(d)*R>B[0])continue;
  const f=new V3(...it.f);f.addScaledVector(p,-f.dot(p)).normalize();const x=new V3().crossVectors(p,f),v=d.clone().sub(p).multiplyScalar(R),/* metres along the ground, as the bridges are drawn (13zx-bridges) */z=R*Math.asin(Math.max(-1,Math.min(1,v.dot(f)/R))),a=Math.abs(z)-B[0]/2,be=B[3]||BR_END;
  if(a<be&&Math.abs(v.dot(x))<(B[2]||.6)){if(a<0)return .14+B[1]*Math.cos(Math.PI*z/B[0])+.04;if(B[1]||z<0)return .18*(1-a/be);}}return null;}
/* the railings of a road bridge, if it has them on that side: you and the car stay on it */
function roadRail(d,y,h){if(y<h-.7)return 0;for(const it of bridgeItems()){const B=BR[it.type];if(!B[2])continue;const p=_rr0.set(...it.p);if(p.distanceTo(d)*R>B[0])continue;const f=_rr1.set(...it.f);f.addScaledVector(p,-f.dot(p)).normalize();const x=_rr2.crossVectors(p,f).dot(d)*R,z=R*Math.asin(Math.max(-1,Math.min(1,f.dot(d))));if(Math.abs(z)>B[0]/2||Math.abs(x)>B[2]+.05)continue;const r=it.lk&&it.lk.r||'both';if(r==='none'||r==='r'&&x<0||r==='l'&&x>0)return 0;return Math.max(0,Math.abs(x)-(B[4]/2-.42));}return 0;}
const _rr0=new THREE.Vector3(),_rr1=new THREE.Vector3(),_rr2=new THREE.Vector3();
/* same as wDepth in the planet shader: as deep as the lake or river is big (WPR, left by waterDist: ask it for the same spot just before),
   with sea-floor relief on bigger planets */
const _sin=Math.sin,seaN=(x,y,z)=>.55*_sin(.071*x+1.3+.6*_sin(.05*z))*_sin(.083*y+.4+.5*_sin(.06*x))+.3*_sin(.13*z+2.1+.9*_sin(.09*x))*_sin(.15*x-.7+.4*_sin(.11*y))+.15*_sin(.29*y+1)*_sin(.31*z+.3),
  seaR=(x,y,z)=>{const s=_sin(.11*x+.17*y-.5+.7*_sin(.07*z))*_sin(.12*z-.09*x+1.7);let r=1-s*s;r*=r;return r*r;};
const bedDepth=(wd,d)=>{if(state.water&&state.water.sea)return atlDepth(d);if(wd>=0)return 0;const k=Math.max(1,R/10),t=Math.min(1,-wd/(.5*(state.bolV?Math.sqrt(k):Math.min(Math.sqrt(k),WPR.s)))),g=Math.min(1,-wd/1.5),u=Math.max(0,Math.min(1,(-wd+(wd-WPR.z)*g*g*(3-2*g))/WPR.s)),base=(state.bolV?3.4*k*(1-Math.exp(wd*1.1/Math.pow(k,1.6))):Math.min(3.4*k,WPR.D)*u*(2-u))*t*t*(3-2*t);
  const v=Math.min(1,Math.max(0,(k-1)/2));if(v<=0||!d)return base;const il=R/Math.hypot(d.x,d.y,d.z),x=d.x*il,y=d.y*il,z=d.z*il;let s=Math.min(1,Math.max(0,(-wd-2)/7));s=s*s*(3-2*s);
  return Math.max(base*(1+v*s*.6*seaN(x,y,z))*(1-v*s*.45*seaR(x,y,z)),Math.min(base,1.1));};
function groundH(d){const b=bridgeAt(d);if(b!=null)return b;
  let berm=-1e9,pit=1e9;
  for(const[id,F]of LF){const L=lotLocal(F,d);if(L){const hw=F.w*T/2,hh=F.h*T/2,ox=Math.max(0,Math.abs(L.X)-hw),oz=Math.max(0,Math.abs(L.Z)-hh);
      if((ox>0||oz>0)&&ox<4&&oz<4){const cx=Math.max(-hw,Math.min(hw,L.X)),cz=Math.max(-hh,Math.min(hh,L.Z)),e=lp(F,cx/T+F.w/2,cz/T+F.h/2,.015).length()-R;pit=Math.min(pit,e+.015+Math.hypot(ox,oz)*1.-.04);}}
    if(insideLot(F,d,0)){const L=lotLocal(F,d),gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2;return(F.hs?lotPlaneAt(F,d,.015+lvGround(F,d,gi,gj)).h:lp(F,gi,gj,.015).length()-R)+(state.floors[fk(id,Math.floor(gi),Math.floor(gj),0)]&&!state.floors[fk(id,Math.floor(gi),Math.floor(gj),0)].bp?.03:0);}}
  let g=Math.min(pit,Math.max(berm,-bedDepth(waterDist(d),d)));
  /* the ground under a connector's filled ground floor is pressed down to it (the planet shader does the same) */
  let FS=null;try{FS=fillShapes;}catch(e){}if(FS)for(const S of FS.values()){if(S.levels[0]!==0)continue;const uv=fillUV(S,d);if(uv&&uv[0]>-.03&&uv[0]<1.03&&uv[1]>-.03&&uv[1]<1.03)g=Math.min(g,S.hAt(Math.min(1,Math.max(0,uv[0])),Math.min(1,Math.max(0,uv[1])),.04)-.04);}
  return g;}
/* things you can climb onto: their top height above the ground (scaled by how grown they are) */
const STAND={boulder:.82,pdirt:.03,prock:.08,pbrick:.06};   /* low enough to walk over */
function itemTop(it){const k=STAND[it.type];if(k==null)return Infinity;if(it.type==='boulder'&&NAT.top)return groundH(new V3(...it.p).normalize())+NAT.top(it);return groundH(new V3(...it.p).normalize())+k*(it.type==='boulder'?.2+.8*growP(it,120):1);}
/* the height your feet can stand on here: the ground, or the top of a boulder you're on */
/* walkable boxes of a stair that stands, in its own frame: [x0,x1,z0,z1,top] (they climb from +z to -z). 13zx-stairs works them out, for as high as it has to climb */
var stairBox=it=>[];/* stairs with a longer flight (rec.sl, 13zx-stairs): how many tiles it reaches out past its own */var stairKind=()=>null,stairSize=()=>null,STAIR_W={};const stairExt=it=>it.sl>2&&stairKind(it)==='one'?(Math.min(3.4,it.sl)-2)/T:0;
/* the few things of one sort (stairs, say) out of all that stand on this world, without going through them all several times a frame: looked for again when something was put down or taken away (ITMV), and every quarter of a second */
var ITX={};
function itemsNear(n,f,ms){const t=performance.now();let e=ITX[n];if(!e||e.i!==state.items||e.v!==ITMV||!(t-e.t<ms&&t>=e.t)){e=ITX[n]={i:state.items,v:ITMV,t,k:[],r:[]};for(const k in state.items){const it=state.items[k];if(it&&f(it)){e.k.push(k);e.r.push(it);}}}return e;}/* {k keys, r records}: whoever uses one looks whether it's still there */
/* the things of one type, or those f picks (n = its name): [[key, record], ...], found once and kept until a thing is added or removed (400 ms at most). For whoever asks every frame: going through all things of a big planet takes a third of a millisecond each time */
const KND={};
function kindOf(n,f){const t=performance.now(),e=KND[n];if(e&&e.i===state.items&&e.v===ITMV&&t-e.t<400&&t>=e.t){let ok=true;for(const p of e.L)if(state.items[p[0]]!==p[1]){ok=false;break;}if(ok)return e.L;}
  const L=[];for(const k in state.items){const r=state.items[k];if(r&&(f?f(r):r.type===n))L.push([k,r]);}KND[n]={i:state.items,v:ITMV,t,L};return L;}
/* the walls of one lot: [[key, wall], ...], the same way */
const WLN={};
function wallsOf(id){const t=performance.now(),e=WLN[id];if(e&&e.i===state.walls&&e.v===DMV&&t-e.t<400&&t>=e.t){let ok=true;for(const p of e.L)if(state.walls[p[0]]!==p[1]){ok=false;break;}if(ok)return e.L;}
  const L=[];for(const k in state.walls){const w=state.walls[k];if(w&&w.lot===id)L.push([k,w]);}WLN[id]={i:state.walls,v:DMV,t,L};return L;}
const isOut=it=>!(it.lot||BR[it.type]||it.type==='stick'||it.type==='pebble'||it.type==='wplant'||it.type==='hoverboard');/* what can stand in your way in the open */
function itemsOf(n,f){const e=itemsNear(n,f,250);
  for(let i=0;i<e.r.length;i++)if(state.items[e.k[i]]!==e.r[i]){ITX[n]=null;return itemsOf(n,f);}return e.r;}
const isStand=it=>STAND[it.type]!=null;
function stairHeights(type,x,z,out,base,it){const m=.06;
  for(const[x0,x1,z0,z1,top]of stairBox(it||{type}))if(x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m)out.push(base+top);}
/* stairs as solid things: how far you'd be inside a step that's too tall to step onto (0 = free). Body radius ~.22 m */
function stairPen(F,id,gi,gj,y){let pen=0;const rb=.22;
  for(const it of itemsOf('stairs',isStair)){if(it.lot!==id||it.bp||it.type==='ladder'||!ITEM_BY[it.type]?.stairs)continue;const ex=stairExt(it);if(Math.abs(gi-it.i-.5)>.8+ex||Math.abs(gj-it.j-.5)>.8+ex)continue;
    const dx=(gi-it.i-.5)*T,dz=(gj-it.j-.5)*T,th=(it.rot||0)*Math.PI/2,c=Math.cos(th),sn=Math.sin(th),x=dx*c-dz*sn,z=dx*sn+dz*c,base=lotY(it);
    const test=(dist,top,bot)=>{if(dist>=rb)return;if(base+top>y+.65&&base+bot<y+1.5)pen=Math.max(pen,rb-dist);};
    if(it.type==='spiral'){pen=Math.max(pen,wstPen(it,x,z,y-base));continue;}/* 12w8s */
    for(const[x0,x1,z0,z1,top,bot=0]of stairBox(it)){const ox=Math.max(x0-x,0,x-x1),oz=Math.max(z0-z,0,z-z1),inside=ox===0&&oz===0;
      test(inside?-Math.min(x-x0,x1-x,z-z0,z1-z):Math.hypot(ox,oz),top,bot);}}
  return pen;}
/* everything you could stand on over this spot of a lot: steps, upper floors and the tops of ceilings (heights like groundH) */
function lotSurfaces(d){const out=[];
  for(const[id,F]of LF){if(!insideLot(F,d,.3)){/* the edge of a roof reaches past the lot */if(fp&&d===fp.p&&insideLot(F,d,2))roofTops(F,id,d,out);continue;}
    for(const it of itemsOf('stairs',isStair)){if(it.lot!==id||it.bp)continue;if(it.type==='spiral'){wstTops(it,d,out);continue;}const base=lotY(it),g0=lotPlaneAt(F,d,base+1.5);const ex=stairExt(it);if(!g0||Math.abs(g0.gi-it.i-.5)>.9+ex||Math.abs(g0.gj-it.j-.5)>.9+ex)continue;
      /* a step counts if, at that step's own height, you're over it */
      for(const top of new Set(stairBox(it).map(b=>b[4]))){const Y=base+top,g=lotPlaneAt(F,d,Y);if(!g)continue;const dx=(g.gi-it.i-.5)*T,dz=(g.gj-it.j-.5)*T,th=(it.rot||0)*Math.PI/2,c=Math.cos(th),sn=Math.sin(th),tmp=[];
        stairHeights(it.type,dx*c-dz*sn,dx*sn+dz*c,tmp,base,it);if(tmp.some(v=>Math.abs(v-Y)<1e-6))out.push({h:g.h,stair:true});}}
    /* low walls */for(const[,w]of wallsOf(id)){if(!w.h||w.lot!==id||w.bp||isFence(w))continue;const g=lotPlaneAt(F,d,wallTop(w)+.004);if(!g)continue;const[u,o]=wallLocal(w,g.gi,g.gj),m=.06/wallLen(w);if(Math.abs(o)<.09&&u>-m&&u<1+m)out.push({h:g.h,stair:false});}
    roofTops(F,id,d,out);if(F.hs)lvStepTops(F,id,d,out);
    for(let l=0;l<=maxLv();l++){
      {const g=lotPlaneAt(F,d,LY(F,l)+.04);if(l>0&&g){const f=state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)];if(f&&!f.bp&&!overStairs(f)&&!arcOff(f,g)&&!offHole(f,g))out.push({h:g.h,stair:false});}}
      {const g=lotPlaneAt(F,d,LY(F,l+1));if(g){const c=state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)+'|c'];if(c&&!c.bp&&!overStairs(c)&&!arcOff(c,g)&&!offHole(c,g))out.push({h:g.h,stair:false});}}}}
  return out;}
/* which storey a height is on */
const storeyOf=(y,q)=>lvOf(q,y+.6);
function fpGround(d,y=Infinity,tol=.42){let h=groundH(d);for(const it of itemsOf('stand',isStand)){if(it.lot||it.bp)continue;if(new V3(...it.p).distanceTo(d)*R<radOf(it.type)*.5)h=Math.max(h,itemTop(it));}
  for(const s of lotSurfaces(d)){const t=s.stair&&tol>0?Math.max(tol,1.25):tol;if(s.h>h&&s.h<=y+t)h=s.h;}
  if(y<1e8){const sk=skySurface(d,y,Math.max(tol,.42)/* a jump up its slope: the deck still carries you */);if(sk>h)h=sk;for(const fh of fillSurfaces(d))if(fh>h&&fh<=y+tol)h=fh;}return h;}
/* how deep you'd be inside something at d (0 = free). y = your feet: high enough and you pass over boulders */
function fpCross(p0,p1,y){if(fillCross(p0,p1,y)||skyCross(p0,p1,y))return true;for(const[id,F]of LF){if(p0.dot(F.c)<=.2||p1.dot(F.c)<=.2)continue;const A=lotAt(F,p0,y),B=lotAt(F,p1,y);if(Math.min(Math.abs(A.X),Math.abs(B.X))>F.w*T/2+1||Math.min(Math.abs(A.Z),Math.abs(B.Z))>F.h*T/2+1)continue;
    const a=[A.X/T+F.w/2,A.Z/T+F.h/2],b=[B.X/T+F.w/2,B.Z/T+F.h/2],ry=A.H;
    for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id||w.bp)continue;const bot=LY(w.lot,w.l);if(!(ry<wallTop(w)-.16&&ry+1.65>bot+.02))continue;
      const[u0,s0]=wallLocal(w,...a),[u1,s1]=wallLocal(w,...b);if(s0*s1>0||s0===s1)continue;const tt=s0/(s0-s1),along=u0+(u1-u0)*tt;
      if(along<-.08||along>1.08)continue;if(doorGap(k,along,T*wallLen(w),-.02))continue;return true;}}
  return false;}
/* furniture blocks by its real outline: from above, the shape round everything solid in its model between your ankles and your head (16 half planes,
   so slanted and round things aren't boxes). Not counted: ink shells, glows, glass-thin or invisible helpers. Measured once per kind and shape
   (length of a stretched sofa, size...; again once its model has loaded), and nothing but what you see: your body adds .2 m */
const HULL_NO=new Set(['pdirt','prock','pbrick','xhwy','xhwyramp','rkpark','cpark','ssafe','gtele','grunes','cspring','xledarch','flowers','wplant','stick','pebble','ctower','clight','cspot','fwpipe','fwline']),   /* walked on or through */
  HULL_R={wreck:.6,pine:.26,apple:.24,banana:.2,cocoa:.22,cow:.52,bull:.58,turkey:.38,beehive:.42,ntree:.16,palm:.28,wheat:.45,sunflower:.45,carrot:.4,corn:.45,pumpkin:.5,potato:.45,strawberry:.45,tomato:.45,pepper:.45,lettuce:.45,onion:.4,cboard:.33};   /* only the trunk, the thick of the crop, the post: metres round the middle */
const HULL_D=[...Array(16)].map((_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);var HULLS=new Map();
function hullKey(o,it){let n=0;o.traverse(m=>{if(m.isMesh)n++;});return[it.type,it.len||0,it.off||0,it.sz||1,it.pk||0,it.bw||0,it.bl||0,it.lot?1:0,n,styKey(it),o.userData.hk||''].join('|');}
function itemHull(o,it){const U=o.userData,sig=hullKey(o,it);if(U.hull&&U.hullSig===sig)return U.hull;U.hullSig=sig;let H=HULLS.get(sig);
  if(!H){o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),s=new Float64Array(16).fill(-1e9),M=new THREE.Matrix4(),I=new THREE.Matrix4(),v=new V3();let any=false;
    const solid=m=>{const x=Array.isArray(m)?m[0]:m;return x&&x.visible!==false&&x.colorWrite!==false&&x.blending!==THREE.AdditiveBlending&&!(x.transparent&&x.opacity<.35)&&!(x.side===THREE.BackSide)&&!(x.isShaderMaterial&&x.uniforms&&x.uniforms.uW);};
    /* triangle by triangle, cut off at ankle and head height: a tall flat side counts even when all its corners are above or below that */
    const add=(x,z)=>{any=true;for(let d=0;d<16;d++){const q=x*HULL_D[d][0]+z*HULL_D[d][1];if(q>s[d])s[d]=q;}},LO=.12,HI=1.6,A=new V3(),B=new V3(),C=new V3(),
      edge=(p,q)=>{if(p.y>q.y)[p,q]=[q,p];if(q.y<LO||p.y>HI)return;for(const h of[Math.max(LO,p.y),Math.min(HI,q.y)]){const t=q.y-p.y<1e-6?0:(h-p.y)/(q.y-p.y);add(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t);}};
    const go=(m,vis)=>{vis=vis&&m.visible;if(m.isMesh&&vis&&m.geometry&&!m.userData.ink&&!m.userData.fine&&!m.userData.soft/* leaves (13zx-plants) */&&solid(m.material)){const P=m.geometry.attributes.position,X=m.geometry.index,T3=(X?X.count:P.count)/3,N=m.isInstancedMesh?m.count:1,st=Math.max(1,Math.floor(T3*N/40000));
          for(let k=0;k<N;k++){M.multiplyMatrices(inv,m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(k,I);M.multiply(I);}for(let i=0;i<T3;i+=st){const g=j=>X?X.getX(i*3+j):i*3+j;A.fromBufferAttribute(P,g(0)).applyMatrix4(M);B.fromBufferAttribute(P,g(1)).applyMatrix4(M);C.fromBufferAttribute(P,g(2)).applyMatrix4(M);edge(A,B);edge(B,C);edge(C,A);}}}
      for(const c of m.children)go(c,vis);};const vis0=o.visible;o.visible=true;go(o,true);o.visible=vis0;
    let r=0;for(const x of s)r=Math.max(r,x);H=any?{s,r}:null;if(HULLS.size>600)HULLS.clear();HULLS.set(sig,H);}
  return U.hull=H;}
const _hlq=new V3(),_hlm=new THREE.Matrix4();
/* how far from its middle a thing on a lot can be in your way: worth asking itemPen only that near */
function itemReach(it,o){const U=o?.userData;return Math.max(2.2+(it.sz>2?it.sz:0)+(it.len||0)*1.2+Math.abs(it.off||0)*1.2,(RAD[it.type]||0)*1.5*(it.sz||1)+.5,(U?.hull?.r||0)*1.1+.4,U?.frn?.r||0);}
function itemPen(key,p){const o=objs.items.get(key),it=state.items[key];if(!o||!it||(LIV.me?LIV.own:LIV.roam).has(it.type)&&!it.bp/* an animal: its body is where it stands now (11c) */||HULL_NO.has(it.type)&&!o.userData.solid)return 0;/* solid: a flower bed in a planter, of brick... (13zx) */if(o.parent)o.updateMatrixWorld(true);
  _hlq.copy(p).applyMatrix4(_hlm.copy(o.matrixWorld).invert());if(o.userData.bent)o.userData.bent(_hlq);/* laid over the round ground (a court) */const po=o.userData.posts;/* only these posts are in the way [x, z, radius] (a flag high up on its poles) */if(po){let m=0;for(const[x,z,r]of po){const d=Math.hypot(_hlq.x-x,_hlq.z-z)-r;if(d<.2)m=Math.max(m,.205-d);}return m;}const hr=HULL_R[it.type];if(hr){const d=Math.hypot(_hlq.x,_hlq.z)-hr;return d<.2?.205-d:0;}const H=itemHull(o,it);if(!H||H.r<.1)return 0;if(Math.hypot(_hlq.x,_hlq.z)>H.r*1.1+.3)return 0;let d=-1e9;for(let i=0;i<16;i++)d=Math.max(d,_hlq.x*HULL_D[i][0]+_hlq.z*HULL_D[i][1]-H.s[i]);return d<.2?.205-d:0;}
function fpBlocked(d,y=-1e9){
  {const b=bridgeAt(d);if(b!=null)return fp&&y===fp.y&&y<b-.5?.5/* from under or beside it you don't come up through a bridge over water or a road */:roadRail(d,y,b);}let pen=0;
  {const cp=cavePen(d,y);if(cp>0)return cp;}
  {const tp=typeof cityPen==='function'?cityPen(d):0;if(tp>0)return tp;}/* the city planet's towers */
  {const sp=skyPen(d,y);if(sp>0)return sp;if(onSkyDeck(d,y))return 0;const fp2=fillPen(d,y);if(fp2>0)return fp2;
    if(fp&&fp.jy&&y===fp.y){const s=slabPen(d,y);if(s>0&&!(slabPen(fp.p,y)>0))return s;}}
  const O=itemsNear('out',isOut,250);for(let n=0;n<O.k.length;n++){const ik=O.k[n],it=O.r[n];if(it.lot||it.bp)continue;if(MW.on&&(it.y!=null?Math.abs(it.y-y)>3:MW.inT&&y<-6))continue;/* above or below you, in the mine */
    /* things in the open block by their real outline too (12 m round them is as far as it's worth looking) */
    /* how high it is comes last: that asks for the ground under it */if(Math.abs(it.p[0]*d.x+it.p[1]*d.y+it.p[2]*d.z)<.2)continue;const dx=it.p[0]-d.x,dy=it.p[1]-d.y,dz=it.p[2]-d.z,dd=Math.sqrt(dx*dx+dy*dy+dz*dz)*R;if(dd>(it.type==='balfull'?13:it.type==='balhalf'?9:4.5)+(it.sz>2?it.sz:0)+(it.len||0)+Math.abs(it.off||0)||ik===fp?.sit?.key||state.items[ik]!==it||y>=itemTop(it)-.3)continue;
    const oo=objs.items.get(ik),ot=y>-1e8&&oo?y-(oo.position.length()-R):0;let ip=null;if(ot>.19&&frnOut(oo,it))ip=frnPen(oo,it,d.clone().multiplyScalar(R+y));if(ip==null)ip=itemPen(ik,d.clone().multiplyScalar(R+(y>-1e8?y:groundH(d))+.3));if(ip>pen)pen=ip;}
  if(pen>0)return pen;
  for(const[id,F]of LF){if(d.dot(F.c)<=.2)continue;const L=y<-1e8?lotLocal(F,d):lotAt(F,d,y);if(!L||Math.abs(L.X)>F.w*T/2+1||Math.abs(L.Z)>F.h*T/2+1)continue;const gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2;
    /* storey measured from this lot's own floor (lots are sunk, so the planet's ground level means nothing here) */
    /* walls block whatever they physically overlap: your body (feet to head) against the wall's full height */
    const ry=y<-1e8?0:L.H,lv=storeyOf(ry,F),hit=(b,t)=>ry<t-.16&&ry+1.65>b+.02;/* feet within .16 of a wall's top = standing on it (e.g. on a connector roof at a level-1 doorway) */
    for(const[k,w]of wallsOf(id)){if(w.lot!==id||w.bp||!hit(LY(w.lot,w.l),wallTop(w)))continue;const[ax,off]=wallLocal(w,gi,gj),t=Math.max(0,Math.min(1,ax));
      const dist=Math.hypot((ax-t)*wallLen(w),off)*T;if(dist>.32)continue;if(doorGap(k,ax,T*wallLen(w),.02))continue;return .33-dist;}
    {const sp=stairPen(F,id,gi,gj,ry);if(sp>0)return sp;}if(F.hs){const q=lvPen(F,gi,gj,ry);if(q>0)return q;}
    const I=itemsNear('lot '+id,q=>q.lot===id,250);for(let n=0;n<I.k.length;n++){const ik=I.k[n],it=I.r[n];if(it.lot!==id||ik===fp?.sit?.key||it.bp||ITEM_BY[it.type]?.stairs)continue;const ib=LY(it.lot,it.l);/* above the floor its real shape counts (13zy-stand-on) */const up=ry-ib>.19;if(up?ry<ib-1.7||ry>ib+13:!hit(ib,ib+1.5))continue;const oo=up?objs.items.get(ik):null;{const c=itemC(it);if(Math.hypot(gi-c[0],gj-c[1])*T>itemReach(it,oo||objs.items.get(ik))||state.items[ik]!==it)continue;if(up?ITEM_BY[it.type]?.wall||ITEM_BY[it.type]?.ceil:it.hy>0&&hangBox(it).y0+it.hy>1.62)continue;/* hung over your head */}let ip=null;if(up){if(oo)ip=frnPen(oo,it,lp(F,gi,gj,ry));if(ip==null&&!hit(ib,ib+1.5))continue;}if(ip==null)ip=itemPen(ik,lp(F,gi,gj,ib+.3));if(ip>0)return ip;}}
  return 0;}
/* as it is before other files add to it: 13zy-hitboxes tells by it what is a wall, a thing or a stair */var fpBlocked0=fpBlocked;
/* slide along the planet by a tangent vector (metres), unless that pushes you deeper into something */
function fpNudge(v){const L=v.length();if(L<1e-6)return;/* over a sky bridge in short steps, up its slope with your feet on it */if(L>.16&&skyPaths.size&&onSkyDeck(fp.p,fp.y)){const n=Math.ceil(L/.15),q=v.clone().divideScalar(n);for(let i=0;i<n;i++){fpNudge(q);const g=skySurface(fp.p,fp.y,.42);if(g>fp.y)fp.y=g;}return;}const ax=new V3().crossVectors(fp.p,v).normalize(),q=new THREE.Quaternion().setFromAxisAngle(ax,L/R),np=fp.p.clone().applyQuaternion(q).normalize();
  if(fpBlocked(np,fp.y)>fpBlocked(fp.p,fp.y)+1e-4||fpCross(fp.p,np,fp.y))return;fp.p.copy(np);fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();}
function fpLook(mx,my){if(fp.hs)return;const k=.0025*SET.sens/100;fp.f.applyAxisAngle(fp.p,-mx*k).normalize();fp.pitch=Math.max(-1.3,Math.min(1.3,fp.pitch-my*k));
  /* sitting in first person you can look round the half the sofa faces, no further (90° either side) */
  if(fp.sit&&!fp.tp){const a=sitLookYaw();if(Math.abs(a)>Math.PI/2)fp.f.copy(fp.sit.f).applyAxisAngle(fp.p,Math.sign(a)*Math.PI/2).normalize();}}
/* how far the look is turned from the way the sofa faces, + to the left */
function sitLookYaw(){const f=fp.sit.f,l=fp.f.clone().addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return Math.atan2(new V3().crossVectors(f,l).dot(fp.p),f.dot(l));}
/* how much faster than a gentle breaststroke you swim: Shift kicks harder (it takes stamina); in Atlantis everyone is quicker, it's a big place */
function swimV(){return(ATL.on?1.75:1)*((keys.has('ShiftLeft')||keys.has('ShiftRight'))&&needRunOK()?(NEED.run=true,1.75):1);}
function fpStep(dt,fw,st){if(fp.wr||NEED.trip)return;if(fp.sit){if((fw||st)&&!((NEED.use?.t??9)<.6&&(fp.sit.bed||fp.sit.bath)))sofaUp();return;}if((!fw&&!st)||fp.inRocket||fp.dive||scope||flight||dlg||!$('inv').hidden||!$('diary').hidden)return;const sp=(fp.board?BOARD.SPEED:fp.swim?1.7*swimV()*(skillHas('e1')?SKX.swim:1)*Math.max(.3,Math.cos(fp.pitch)):(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&needRunOK()?(NEED.run=true,6*(skillHas('e2')?SKX.run:1)):3)*(fp.board?1:buffMul('speed'))*dt;
  /* fast up a steep sky bridge: in short steps, his feet follow each one */if(sp>.16&&skyPaths.size&&!fp.jy&&onSkyDeck(fp.p,fp.y)){const n=Math.ceil(sp/.15),q=dt/n;for(let i=0;i<n&&fp;i++){fpStep1(sp/n,fw,st,q);const g=skySurface(fp.p,fp.y,fp.board?.6:.42);if(g+(fp.board?.15:0)>fp.y)fp.y=g+(fp.board?.15:0);}return;}
  /* fast, or few frames a second: in short steps too, or a long one lands beyond a thin rail (a walkway's holds within .3 m) */const n=Math.max(1,Math.ceil(sp/.2));for(let i=0;i<n&&fp;i++)fpStep1(sp/n,fw,st,dt/n);}
/* one step of sp metres */
function fpStep1(sp,fw,st,dt){const up=fp.p,right=new V3().crossVectors(fp.f,up).normalize();
  const mv=new V3().addScaledVector(fp.f,fw).addScaledVector(right,st).normalize().multiplyScalar(sp);
  const tryMove=m=>{if(m.lengthSq()<1e-10)return false;const q=new THREE.Quaternion().setFromAxisAngle(new V3().crossVectors(fp.p,m).normalize(),m.length()/R),np=fp.p.clone().applyQuaternion(q).normalize();
    if(fpCross(fp.p,np,fp.y))return false;
    const pn=fpBlocked(np,fp.y);if(pn>0){const pc=fpBlocked(fp.p,fp.y);if(!(pc>0&&pn<pc-1e-5))return false;}if(fp.y<-.2){const ah=np.clone().applyAxisAngle(new V3().crossVectors(fp.p,m).normalize(),.3/R).normalize(),rise=Math.max(groundH(np),groundH(ah))-fp.y;if(rise>.42&&(ATL.on||MW.on||bankWall(fp.p,ah)))return false;}fp.p.copy(np);fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return true;};
  if(tryMove(mv)){fp.wedge=0;return;}
  /* walked into something: slide along it instead of stopping. Which side is open comes from how deep you'd be a little to
     each side of where the step lands; the step turns toward that side just enough to get by, and keeps the part of its
     length that runs that way (cos of the turn): look past it and you slip round it, look straight at it and you stop */
  if(fpSlide(mv,right,tryMove)){fp.wedge=0;return;}
  if(tryMove(fp.f.clone().multiplyScalar(mv.dot(fp.f)))||tryMove(right.clone().multiplyScalar(mv.dot(right)))){fp.wedge=0;return;}
  fp.wedge=(fp.wedge||0)+dt;if(fp.wedge>.4){fp.wedge=0;frnHop(mv)||fpUnwedge(mv);}}
/* in a gap between two things that's no wider than he is, nothing works any more, not even back the way he came: then he squeezes out to the nearest spot with room round it, rather the way he wants to go, never through a wall. Only when every way is shut (standing in front of a wall isn't that) */
function fpUnwedge(mv){const at=(p,v)=>p.clone().applyAxisAngle(new V3().crossVectors(p,v).normalize(),v.length()/R).normalize(),dir=(a,l)=>mv.clone().applyAxisAngle(fp.p,a).setLength(l);
  if(fp.y<-.2||fp.swim)return false;for(let i=0;i<16;i++)if(!fpBlocked(at(fp.p,dir(i*.3927,.10)),fp.y))return false;
  for(let l=.2;l<=1.4;l+=.1)for(const a of[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2,-2,2.4,-2.4,2.8,-2.8,3.14]){const q=at(fp.p,dir(a,l));if(fpBlocked(q,fp.y)||fpCross(fp.p,q,fp.y)||Math.abs(groundH(q)-fp.y)>.45)continue;let n=0;for(let k=0;k<8;k++)if(!fpBlocked(at(q,dir(k*.7854,.15)),fp.y))n++;if(n<6)continue;fp.p.copy(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return true;}return false;}
/* between two spots .3 m apart: does the ground jump up like a wall (a pool's side, a cliff)? A lake's own bank may be steep on a small planet: it's a slope, and you must be able to get out of the water */
function bankWall(a,b){let h=groundH(a);const v=new V3();for(let i=1;i<=6;i++){const g=groundH(v.copy(a).lerp(b,i/6).normalize());if(g-h>.2){if(waterDist(v)>.3)return true;/* the steep bank of a lake isn't a wall (he couldn't get out of the big ones): only a jump that stays when the step is an eighth as long */let lo=(i-1)/6,hi=i/6,gl=h,gh=g;for(let k=0;k<3;k++){const m=(lo+hi)/2,q=groundH(v.copy(a).lerp(b,m).normalize());if(q-gl>gh-q){hi=m;gh=q;}else{lo=m;gl=q;}}if(gh-gl>.12)return true;}h=g;}return false;}
function fpSlide(mv,right,tryMove){const L=mv.length();if(L<1e-6)return false;const at=v=>fp.p.clone().applyAxisAngle(new V3().crossVectors(fp.p,v).normalize(),v.length()/R).normalize();
  const base=mv.clone().setLength(Math.max(L,.12)),pr=fpBlocked(at(base.clone().addScaledVector(right,.09)),fp.y),pl=fpBlocked(at(base.clone().addScaledVector(right,-.09)),fp.y);
  if(Math.abs(pr-pl)<.004)return false;const sg=pr<pl?-1:1;
  for(let a=10;a<=80;a+=10){const r=a*Math.PI/180,v=mv.clone().applyAxisAngle(fp.p,sg*r).multiplyScalar(Math.cos(r));if(tryMove(v))return true;}return false;}
function findSpot(d){if(!fpBlocked(d)&&waterDist(d)>.3)return d;return nearestShore(d,.5)||d;}
function enterFP(spawn,lookAt){if(fp)return;FPB=null;CUZ.on=false;closePop();deselectLot();deselectWall();setTool('look');$('worlds').hidden=$('rocket').hidden=true;if(lvl)setLvl(0,true);
  fpPrev=BLT.prev||{showAll,cutaway};BLT.prev=null;showAll=true;cutaway=false;if(BLT.st!==state||!BLT.walk)viewSwitch();overlay.visible=false;
  const p=(spawn||findSpot(cam.f.clone())).clone().normalize();let f=lookAt?lookAt.clone().sub(p):cam.t.clone();f.addScaledVector(p,-f.dot(p));if(f.lengthSq()<1e-8)f=basisAt(p)[0];f.normalize();
  fp={p,f,pitch:-Math.min(.6,Math.acos(R/(R+1.6))*.85),h:groundH(p),jy:0,vy:0,swim:false,tp:SET.view==='third'||SET.view==='front',front:SET.view==='front'};lastP.copy(p);/* tiny planets: the horizon sits well below eye level */document.body.classList.add('fp');camera.fov=SET.fov;camera.updateProjectionMatrix();
  lockPointer();}
function exitFP(title){if(!fp)return;/* title: to the main menu; the world stays as you saw it walking (BLT, 04) */landFinish();lotCamLeave(false);
  /* in the middle of the window or of a home scene: that ends first, or its hidden bars stay hidden */if(fp.dive){const D=fp.dive;fp.dive=null;try{dvEnd(D);if(D.out&&D.then)D.then();}catch(e){}}if(fp.hs)hsStop();if(fp.inRocket)exitRocket();if(BOARD.ride||typeof CAR!=='undefined'&&CAR.on)boardOff();cam.f.copy(fp.p);cam.t.copy(fp.f);cam.dist=Math.min(cam.dist,24);fp=null;document.body.classList.remove('fp','swim');try{document.exitPointerLock();}catch(e){}
  camera.fov=50;camera.updateProjectionMatrix();if(title===true&&showAll&&!cutaway&&!state.alien?.q?.length)BLT.prev=fpPrev;else{showAll=fpPrev.showAll;cutaway=fpPrev.cutaway;viewSwitch();}overlay.visible=!(tool==='look'||tool==='pick')||lvl>0;setTimeout(()=>{if(!fp&&!flight)alienWarn();},350);}
/* the door you're pointing at while walking, on any floor: hitting its frame or the wall it sits in counts too */
function doorObj(key){let d=null;objs.walls.get(key)?.traverse(x=>{if(!d&&x.userData.kind==='doors')d=x;});return d;}
function fpDoorAt(maxD=5){const gT=Math.min(groundT()+.3,reachFar(maxD));for(const h of ray.intersectObjects([groups.walls,groups.items],true)){if(h.distance>gT)break;if(!reachOk(h,maxD))continue;let a=h.object,vis=true;for(let x=a;x;x=x.parent)if(!x.visible)vis=false;if(!vis)continue;
    while(a&&!a.userData.kind)a=a.parent;if(!a)continue;if(a.userData.kind==='doors')return a;if(a.userData.kind==='walls')return state.doors[a.userData.key]?doorObj(a.userData.key):null;return null;}return null;}
/* doors swing open by themselves when you walk up to them */
const doorHold=new Set();
/* doors swing open away from you as you walk up, and fall shut once you're through.
   A door you clicked open stays open; one you clicked shut stays shut until you walk away from it */
const _dv=new V3();
/* how far you are from the way through a door (0: standing in it) */
function doorFar(D){_dv.copy(fp.p).sub(D.dir).multiplyScalar(R);return Math.hypot(Math.max(0,Math.abs(_dv.dot(D.a))-Math.max(0,D.hw-.45)),_dv.dot(D.n));}
function autoDoors(){if(!fp||fp.wr)return;const me=fp.p.clone().multiplyScalar(R+fp.y);
  /* a door on a lot far from you is passed over before anything is worked out */const reach=CAR.on?75:15;
  for(const k in state.doors){if(!doorAuto.has(k)&&!doorHold.has(k)){const w=state.walls[k],F=w&&LF.get(w.lot);if(!F||F.c.distanceTo(fp.p)*R>Math.hypot(F.w,F.h)*T/2+reach&&!COU.lot(F))continue;}const D=doorInfo(k);if(!D||!D.def||D.def.open||D.def.auto/* 13zy-phouse-door */||state.doors[k].bp)continue;if(D.dir.dot(fp.p)<.5&&!doorAuto.has(k)&&!COU.W.length)continue;let far=doorFar(D),level=Math.abs(fp.y-D.h)<1.4,who=me;/* friends open them too (13zy-co-5use) */if(COU.W.length){const q=COU.door(D,level?far:99);if(q){far=q.far;level=true;who=q.w;}}const sl=(D.def.slow?1.5:0)+(CAR.on&&D.def.w>1.6?5+Math.abs(CAR.v)*1.3:0)/* a car needs it open sooner (13zy-car-drive) */;
    if(doorHold.has(k)){if(far>2.2+sl)doorHold.delete(k);continue;}
    if(doorAuto.has(k)){if(far>1.35+sl||!level){doorAuto.delete(k);const o=doorObj(k);if(o&&openDoors.has(k))toggleDoor(o);}continue;}
    if(openDoors.has(k))continue;
    if(far<1.05+sl&&level){const o=doorObj(k);if(o){toggleDoor(o,D.p.clone().sub(who));doorAuto.add(k);}}}}
/* which way the leaf must turn to swing toward a world direction (the leaf runs along the hinge's +x) */
function doorSwingSign(o,toward){const h=o.userData.hinge,par=h&&h.parent;if(!par||!toward)return -1;par.updateMatrixWorld(true);
  const v=toward.clone().applyQuaternion(par.getWorldQuaternion(new THREE.Quaternion()).invert());return v.z>0?-1:1;}
/* clicking: an auto-opened door stays open (turned the way you're looking); an open door shuts; a shut one opens the way you're looking */
function clickDoor(o){const k=o.userData.key,dir=ray.ray.direction.clone();if(DOOR_BY[state.doors[k]?.type]?.open)return;
  if(doorAuto.has(k)){doorAuto.delete(k);if(doorSwingSign(o,dir)!==doorSide.get(k)){openDoors.delete(k);toggleDoor(o,dir,true);}toast('Door left open',true);return;}
  if(openDoors.has(k)){toggleDoor(o);doorHold.add(k);return;}
  toggleDoor(o,dir);doorHold.delete(k);}
const swingDoors=new Set();
/* an ordinary wooden door, recorded sounds only: the handle clicks and the leaf brushes open; closing, it brushes shut, meets the frame and the latch catches */
function doorSound(open,kind){if(kind&&kind!=='wood'&&doorNoise(open,kind))return;const r=.96+Math.random()*.08;if(open){sample('mechanical-latch-light',{rate:.82*r,g:.42});sample('impact-light-soft',{at:.05,rate:.62*r,g:.22});sample('foley-wood-slide',{at:.07,rate:.8*r,g:.12});}
  else{sample('foley-wood-slide',{rate:1.1*r,g:.11,dur:.34});sample('impact-medium-soft',{at:.30,rate:.78*r,g:.5});sample('mechanical-latch-heavy',{at:.26,rate:.95*r,g:.34});}}
function toggleDoor(o,toward,quiet){if(toward)wgAway();const k=o.userData.key;if(openDoors.has(k))openDoors.delete(k);else{openDoors.add(k);doorSide.set(k,doorSwingSign(o,toward));}const h=o.userData.hinge;if(h){h.userData.key=k;h.userData.tgt=openDoors.has(k)?doorSide.get(k)*1.35:0;h.userData.v=h.userData.v||0;swingDoors.add(h);}try{doorSound(openDoors.has(k),DOOR_BY[state.doors[k]?.type]?.snd);}catch(e){}}
function swingStep(dt){for(const h of swingDoors){const u=h.userData,q=u.slow?.20:1,e=u.tgt-h.rotation.y;if(u.slow){/* a motor: steady, easing in and out */const d=Math.sign(e)*Math.min(Math.abs(e)*3.2+.05,.62)*1.35*(CAR.on?1.8:1)*(+u.slow||1);u.v+=(d-u.v)*Math.min(1,dt*5);h.rotation.y+=Math.sign(e)*Math.min(Math.abs(u.v*dt),Math.abs(e));}else{u.v+=e*85*dt;u.v*=Math.pow(.00006,dt);h.rotation.y+=u.v*dt;}
    if(Math.abs(e)<.002&&(u.slow||Math.abs(u.v)<.01)){h.rotation.y=u.tgt;u.v=0;swingDoors.delete(h);}if(u.pose)u.pose(h.rotation.y/1.35);if(u.slow&&u.key)DOOR_E.set(u.key,Math.abs(h.rotation.y)/1.35);}}
/* third person (P): your body in the world, camera behind it */
const avatar=makeFigure();avatar.visible=false;scene.add(avatar);let tpEye=new V3(),walkPh=0,lastP=new V3();
function aimCenter(){if(fp&&LOTCAM.on){/* on a lot: what's under the pointer, measured from near you */const r=cvRect();ndc.set((LOTCAM.mx-r.left)/r.width*2-1,-(LOTCAM.my-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
    const o=ray.ray.origin,d=ray.ray.direction,t0=Math.max(0,tpEye.clone().sub(o).dot(d)-2.5);o.addScaledVector(d,t0);return;}
  ndc.set(0,0);ray.setFromCamera(ndc,camera);if(fp&&fp.tp)ray.ray.origin.copy(tpEye);}
/* in first person your own figure is only out for others to see (meditating): your camera skips it, hat, clothes and held
   things included. It moves to layer SELF_L, which the main camera doesn't draw but the sun's shadow camera does */
const SELF_L=7;var SELF_HID=false;
function selfHide(h){if(!h&&!SELF_HID)return;SELF_HID=h;avatar.traverse(o=>{if(h){o.layers.disable(0);o.layers.enable(SELF_L);}else{o.layers.enable(0);o.layers.disable(SELF_L);}});
  try{sun.shadow.camera.layers.enable(SELF_L);}catch(e){}}
function selfNoHead(h){const T=TOON.av;if(!T||!T.U||!T.U.uNoHd)return;T.U.uNoHd.value=h?1:0;if(T.head)T.head.visible=!h;}
const skTreeUp=()=>{const k=$('skills');return!!k&&!k.hidden;};
/* where his figure stands and how it is turned: put into o; gives back which way his left is. Friends (13zy-co-4people) ask for it in first person too, when he isn't drawn */
function selfPlace(o){let up=fp.up||fp.p;/* riding a wall: upright with the wall, facing along it (eased in and out, 11b) */
  if(WRA.k>0&&WRA.up)up=up.clone().lerp(WRA.up,Math.min(1,WRA.k)).normalize();const fw=(fp.sit?fp.sit.f:fp.f).clone();if(!fp.sit&&Math.abs(WRA.yaw)>1e-4)fw.applyAxisAngle(up,WRA.yaw);fw.addScaledVector(up,-fw.dot(up)).normalize();const rt=new V3().crossVectors(up,fw);
  o.position.copy(fp.p).multiplyScalar(R+fp.y);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));
  if(fp.board){o.rotateZ(BOARD.bank*.7);o.rotateX(.12);}   /* surfing it: leaning forward and into the turns */
  return rt;}
/* what he is doing, for toonAnim. moved: how fast he went since the last frame (m/s) */
function selfPose(moved,rt){return zenSt({board:!!fp.board,sit:!!fp.sit&&!fp.sit.bed,lie:!!(fp.sit&&fp.sit.bed),bath:!!(fp.sit&&fp.sit.bath),trip:NEED.trip?NEED.trip.t:null,eat:NEED.eat?NEED.eat.t:null,sitK:fp.sit&&fp.sit.k!=null?fp.sit.k:null,lean:fp.sit&&fp.sit.lean||0,headYaw:fp.sit?Math.max(-Math.PI/2,Math.min(Math.PI/2,sitLookYaw()))*(fp.sit.k??1):0,headPitch:fp.sit?fp.pitch:0,speed:fp.sit?fp.sit.v||0:fp.board?0:Math.min(1,moved/3),run:fp.sit||fp.board||fp.swim?0:Math.max(0,Math.min(1,(moved-3.6)/1.6)),air:!!fp.jy&&!fp.swim,vy:fp.vy||0,swim:!!fp.swim,under:!!fp.under,wall:fp.wr?-Math.sign(fp.wr.n.dot(rt))||1:0,wr:fp.wr||null,flip:fp.flipT,emote:fp.emote});}
function avatarUpdate(dt){autoDoors();boardTick(dt);if(fp&&(fp.dive||fp.hs))return;if(fp&&fp.emote!=null){fp.emote+=dt;if(fp.emote>EMO_T)fp.emote=null;}const own=!!fp&&!fp.tp&&!!fp.sit&&!!(fp.sit.bath||fp.sit.wc)&&fp.emote==null&&!camBlendAv(),/* in the bath or on the toilet you see your own body, all but the head */on=!!fp&&!fp.inRocket&&!flight&&(own||!!fp.tp||fp.emote!=null||camBlendAv()||ZEN.k>0&&skTreeUp()/* paused in first person he isn't drawn at all (the user's rule); the skill tree's portrait needs him */);selfNoHead(own);avatar.visible=on;selfHide(on&&!own&&!fp.tp&&fp.emote==null&&!camBlendAv());if(!on){/* not drawn, but where he stands counts: who is near what (machines, pads...) */if(fp&&!fp.inRocket&&!flight)avatar.position.copy(fp.p).multiplyScalar(R+fp.y);return;}
  const rt=selfPlace(avatar),moved=lastP.distanceTo(fp.p)*(MW.inT?R+fp.y:R)/Math.max(dt,1e-3);lastP.copy(fp.p);const sp=Math.min(1,moved/3);walkPh+=dt*(fp.swim?4:12)*Math.max(sp,fp.swim?.3:0);
  if(TOON.tpl){if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);TOON.av.root.position.y=zenLift();toonAnim(TOON.av,dt,selfPose(moved,rt));return;}
  const U=avatar.userData,sw=Math.sin(walkPh)*(fp.swim?.9:.7)*Math.max(sp,fp.swim?.4:0);U.legL.rotation.x=sw;U.legR.rotation.x=-sw;U.armL.rotation.x=fp.swim?-2.2+Math.sin(walkPh)*.8:-sw*.8;U.armR.rotation.x=fp.swim?-2.2-Math.sin(walkPh)*.8:sw*.8;
  const has=profile.outfit==='leaf';U.leaf.visible=U.vine.visible=has;}
const tpRay=new THREE.Raycaster();
/* P cycles the view: first person → third person from behind → from the front → back again (the front used to come first: W then walked him towards you).
   In the rocket it just swaps between your own eyes and looking at the rocket from outside */
function togglePerson(){if(!fp)return;
  if(fp.inRocket){if(landHeld())return;fp.tp=!fp.tp;fp.front=false;}
  else if(CAR.on){fp.tp=!fp.tp;fp.front=false;}
  else if(!fp.tp){fp.tp=true;fp.front=false;}else if(!fp.front)fp.front=true;else fp.tp=fp.front=false;
  if(!fp.inRocket){SET.view=!fp.tp?'first':fp.front?'front':'third';saveSet();}lastP.copy(fp.p);
  toast(!fp.tp?'First person':fp.front?'Third person · front':CAR.on?'Third person':'Third person · behind',true);}
function fpInteract(how){if(dlg){advanceDlg();return;}if(fp.hs)return;if(NEED.trip)return;if(VIT.down)return;if(how==='click'&&VIT.use)return;if(how==='click'&&!fp.inRocket&&!fp.sit){const hk=heldItem();if(hk==='food'?needEat():hk&&(USE[hk]||ARMORS[hk])&&useItem(hk))return;}if(how==='key'&&!fp.inRocket&&!fp.board&&needUse())return;if(how==='key'&&!fp.inRocket&&petHello())return;if(how==='key'&&!fp.inRocket&&lampUse())return;if(how==='click'&&toolClick())return;if(how==='click'&&typeof bossMelee==='function'&&bossMelee())return;if(how==='key'&&!fp.inRocket&&typeof mshopNear==='function'){const sh=mshopNear();if(sh){mshopOpen(sh[1].shop||0);return;}}if(how==='key'&&!fp.inRocket){const tk=teleNear();if(tk){teleGo(tk);return;}}if(how==='key'&&!fp.inRocket&&typeof mzChestNear==='function'&&mzChestNear()){mzChestOpen();return;}if(how==='key'&&!fp.inRocket){const db=drillBoxNear();if(db){drillBoxOpen(db);return;}const sk=swissNear();if(sk){swissOpen(sk);return;}}if(how==='key'&&!fp.inRocket){const jk=jbNear();if(jk){jbPick(jk);return;}}if(how==='key'&&!fp.inRocket){const fx=facNear();if(fx){facOpen(fx);return;}}if(how==='key'&&fp.sit){sofaUp();return;}if(how==='key'&&fp.board){boardOff();return;}if(how==='key'&&!fp.inRocket&&!fp.swim){const b=boardNear();if(b){boardPick(b);return;}}if(how==='key'&&!fp.inRocket&&storeSignNear())return;if(how==='key'&&monkeyNear()){toast(`${MONKEY.name} doesn't follow orders`);return;}if(how==='key'&&!fp.inRocket){const s=sofaSeatAt();if(s){sofaSit(s);return;}}aimCenter();if(npcAt(5))return npcTalk();
  /* a rocket bobbing on the water: haul it in from anywhere you can see it */
  if(how==='key'){const fr=farRocket();if(fr&&fr.it.float)return towRocket(fr.k);}if(!alienShy()&&alienAt(5))return alienSay();const B=bpAt(5);if(!B){const F=fishAt(6);if(F)return spearFish(F);}if(B)return deposit(B);const r=ripeAt(4.5);if(r)return harvest(r);
  {const dr=fpDoorAt(5);if(dr){clickDoor(dr);return;}}if(how==='key'){const wk_=winAt(5);if(wk_){winClick(wk_);return;}}
  const o=pickObj([groups.walls,groups.items],5);if(!o||(heldItem()==='hoe'&&!(o.userData.kind==='doors'||state.items[o.userData.key]?.type==='wreck'))){if(heldItem()==='hoe')hoeDig();else if(how==='click')toolAirSwing();return;}if(o.userData.kind==='doors'){if(state.doors[o.userData.key]?.bp)return;return clickDoor(o);}const it_=state.items[o.userData.key];/* the rocket: E gets in (or hauls it ashore), left click does nothing */
  if(it_?.type==='wreck'){if(how!=='key')return;/* its storage is only inside it, on the screen (07b; the user's rule) */if(it_.float)return towRocket(o.userData.key);enterRocket();return;}if(it_?.type==='telescope'){enterScope(o);return;}if(how==='click')toolAirSwing();}
/* mouse look: ask for raw mouse input (no OS acceleration, and it avoids a Chrome bug that sometimes reports one huge jump);
   if raw input isn't supported, fall back to a normal lock */
function lockPointer(){try{const r=canvas.requestPointerLock({unadjustedMovement:true});
  if(r&&r.catch)r.catch(()=>{try{const r2=canvas.requestPointerLock();r2&&r2.catch&&r2.catch(()=>{});}catch(e){}});}
  catch(e){try{canvas.requestPointerLock();}catch(e2){}}}
/* backup: drop a lone mouse event far bigger than your recent movement (a real fast flick builds up over several events) */
let mAvg=0,mOdd=0,mFresh=true;
function lookDelta(e){const dx=e.movementX||0,dy=e.movementY||0,m=Math.hypot(dx,dy);
  if(mFresh){mFresh=false;if(m>60)return null;}
  if(m>150&&m>mAvg*6+60&&mOdd<2){mOdd++;return null;}
  mOdd=0;mAvg=mAvg*.75+m*.25;return[dx,dy];}
document.addEventListener('pointerlockchange',()=>{mFresh=true;mAvg=0;mOdd=0;});
document.addEventListener('mousemove',e=>{if(fp&&!$('inv').hidden)return;if(document.pointerLockElement!==canvas)return;const D=lookDelta(e);if(!D)return;e={movementX:D[0],movementY:D[1]};if(flight){domeLook(e.movementX,e.movementY);return;}if(fp&&fp.inRocket&&document.pointerLockElement===canvas){rocketLook(e.movementX,e.movementY);return;}if(scope&&document.pointerLockElement===canvas){scopeLook(e.movementX,e.movementY);return;}if(fp&&document.pointerLockElement===canvas)fpLook(e.movementX,e.movementY);});
document.addEventListener('pointerlockchange',()=>{const mp=MAPX.skip;MAPX.skip=false;if(document.pointerLockElement&&mousePanel()){/* asked for before the panel opened, granted after it: the panel needs the mouse */document.exitPointerLock();return;}if(fp&&document.pointerLockElement!==canvas&&!mp/* it closed the big map (06b) */)setTimeout(()=>{if(fp&&!document.pointerLockElement&&!LOTCAM.on&&!mousePanel()&&!fp.hs&&!scope&&!flight&&!ALS&&!CIN.on/* a film: Escape skips it */)openMenu();},60);});
/* panels that need the mouse: letting go of the pointer for one of these doesn't bring up the Esc menu */
const MOUSE_PANELS=['inv','bprints','swissKit','diary','pins','craft','rocket','rinv','menuWrap','friends','skills','facPanel','mshop','buyLot','profView','sleepBox','psPick','bigScr','scanScr','worlds','custom','rkCust','cmpPan','plMet'],mousePanel=()=>MOUSE_PANELS.some(id=>{const e=$(id);return!!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&(id==='inv'/* open from the key press on, though it stays invisible until the hands have pulled it up (12z4) */||getComputedStyle(e).visibility!=='hidden');});
$('bWalk').onclick=()=>backHere();$('bEdit').onclick=()=>{if(state.visit==='store'&&!storeMine())return toast('Buy a lot first · walk up to a FOR SALE sign and right click');if(state.visit&&state.visit!=='nhome'&&state.visit!=='store'&&!mcfBuild())return toast(state.visit==='mecharis'?'Take your plot on the works first':`You're visiting ${worldName(here())} · you can only build at home`);buildHere();};

