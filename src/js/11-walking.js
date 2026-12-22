/* ---------- walking: first person on the planet ---------- */
let fp=null,fpPrev=null,fpDrag=null;const openDoors=new Set(),doorSide=new Map(),doorAuto=new Set();
const BR={shorebridge:[5,0],bridge:[4,.42],longbridge:[6.5,.42],logbridge:[4,.42],longlogbridge:[6.5,.42],stonebridge:[4.5,.55],neonbridge:[6,.42]};
/* the bridges on the planet, looked up again at most ten times a second (and whenever the planet changes): groundH asks
   for them thousands of times while a world is built, and going through every item each time (500 of them in the city)
   made arriving at the Corner Store take half a second longer */
var _brC={st:null,t:-1e9,list:[]};
function bridgeItems(){const now=performance.now();if(_brC.st!==state||now-_brC.t>100){_brC.st=state;_brC.t=now;_brC.list=state?Object.values(state.items).filter(it=>BR[it.type]&&!it.lot&&!it.bp):[];}return _brC.list;}
function bridgeAt(d){for(const it of bridgeItems()){const B=BR[it.type];const p=new V3(...it.p);if(p.distanceTo(d)*R>B[0])continue;
  const f=new V3(...it.f);f.addScaledVector(p,-f.dot(p)).normalize();const x=new V3().crossVectors(p,f),v=d.clone().sub(p).multiplyScalar(R),z=v.dot(f);
  if(Math.abs(z)<B[0]/2&&Math.abs(v.dot(x))<.6)return .14+B[1]*Math.cos(Math.PI*z/B[0])+.04;}return null;}
/* same as wDepth in the planet shader: deeper in proportion to the planet's size (3.4 m at most on the smallest),
   with sea-floor relief on bigger planets */
const _sin=Math.sin,seaN=(x,y,z)=>.55*_sin(.071*x+1.3+.6*_sin(.05*z))*_sin(.083*y+.4+.5*_sin(.06*x))+.3*_sin(.13*z+2.1+.9*_sin(.09*x))*_sin(.15*x-.7+.4*_sin(.11*y))+.15*_sin(.29*y+1)*_sin(.31*z+.3),
  seaR=(x,y,z)=>{const s=_sin(.11*x+.17*y-.5+.7*_sin(.07*z))*_sin(.12*z-.09*x+1.7);let r=1-s*s;r*=r;return r*r;};
const bedDepth=(wd,d)=>{if(wd>=0)return 0;const k=Math.max(1,R/10),t=Math.min(1,wd/(-.5*Math.sqrt(k))),base=3.4*k*(1-Math.exp(wd*1.1/Math.pow(k,1.6)))*t*t*(3-2*t);
  const v=Math.min(1,Math.max(0,(k-1)/2));if(v<=0||!d)return base;const il=R/Math.hypot(d.x,d.y,d.z),x=d.x*il,y=d.y*il,z=d.z*il;let s=Math.min(1,Math.max(0,(-wd-2)/7));s=s*s*(3-2*s);
  return Math.max(base*(1+v*s*.6*seaN(x,y,z))*(1-v*s*.45*seaR(x,y,z)),Math.min(base,1.1));};
function groundH(d){const b=bridgeAt(d);if(b!=null)return b;
  let berm=-1e9,pit=1e9;
  for(const[id,F]of LF){const L=lotLocal(F,d);if(L){const hw=F.w*T/2,hh=F.h*T/2,ox=Math.max(0,Math.abs(L.X)-hw),oz=Math.max(0,Math.abs(L.Z)-hh);
      if((ox>0||oz>0)&&ox<4&&oz<4){const cx=Math.max(-hw,Math.min(hw,L.X)),cz=Math.max(-hh,Math.min(hh,L.Z)),e=lp(F,cx/T+F.w/2,cz/T+F.h/2,.015).length()-R;pit=Math.min(pit,e+.015+Math.hypot(ox,oz)*1.-.04);}}
    if(insideLot(F,d,0)){const L=lotLocal(F,d),gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2;return lp(F,gi,gj,.015).length()-R+(state.floors[fk(id,Math.floor(gi),Math.floor(gj),0)]&&!state.floors[fk(id,Math.floor(gi),Math.floor(gj),0)].bp?.03:0);}}
  let g=Math.min(pit,Math.max(berm,-bedDepth(waterDist(d),d)));
  /* the ground under a connector's filled ground floor is pressed down to it (the planet shader does the same) */
  let FS=null;try{FS=fillShapes;}catch(e){}if(FS)for(const S of FS.values()){if(S.levels[0]!==0)continue;const uv=fillUV(S,d);if(uv&&uv[0]>-.03&&uv[0]<1.03&&uv[1]>-.03&&uv[1]<1.03)g=Math.min(g,S.hAt(Math.min(1,Math.max(0,uv[0])),Math.min(1,Math.max(0,uv[1])),.04)-.04);}
  return g;}
/* things you can climb onto: their top height above the ground (scaled by how grown they are) */
const STAND={boulder:.82,pdirt:.03,prock:.08,pbrick:.06};   /* low enough to walk over */
function itemTop(it){const k=STAND[it.type];if(k==null)return Infinity;return groundH(new V3(...it.p).normalize())+k*(it.type==='boulder'?.2+.8*growP(it,120):1);}
/* the height your feet can stand on here: the ground, or the top of a boulder you're on */
/* walkable boxes of each kind of stairs, in the item's own frame: [x0,x1,z0,z1,top] (they climb from +z to -z) */
const STAIR_BOX=(()=>{const B={},st=[];for(let k=0;k<10;k++)st.push([-.55,.55,.9-.18*(k+1),.9-.18*k,(k+1)*.3]);B.stairs=B.neonstairs=B.nstairs=B.logstairs=st;
  const L=[];for(let k=0;k<4;k++)L.push([-.9,-.05,.9-(k+1)*.2375,.9-k*.2375,(k+1)*.3]);L.push([-.9,-.05,-.9,-.05,1.5]);for(let k=0;k<5;k++)L.push([-.05+k*.19,-.05+(k+1)*.19,-.9,-.05,1.8+k*.3]);
  L.push([.9,1.06,-.9,-.05,3,2.9]);B.lstairs=L;
  const S=[];for(let k=0;k<4;k++)S.push([-.9,-.02,.9-(k+1)*.325,.9-k*.325,(k+1)*.3]);S.push([-.9,.9,-.9,-.4,1.5]);for(let k=0;k<5;k++)S.push([.02,.9,-.4+k*.26,-.4+(k+1)*.26,1.8+k*.3]);
  S.push([.02,.9,.9,1.06,3,2.9]);B.switchstairs=S;
  const D=[];for(let k=1;k<=10;k++)D.push([-.4,.4,-1.05,-.35,k*.3]);D.push([-.5,.5,-1.25,-.9,3]);B.ladder=D;return B;})();
function stairHeights(type,x,z,out,base){const m=.06;
  if(type==='spiral'){for(let k=0;k<12;k++){const a=k*.5,u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a);if(Math.abs(u-.45)<.4+m&&Math.abs(v)<.16+m)out.push(base+(k+1)*.25);}return;}
  for(const[x0,x1,z0,z1,top]of STAIR_BOX[type]||[])if(x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m)out.push(base+top);}
/* stairs as solid things: how far you'd be inside a step that's too tall to step onto (0 = free). Body radius ~.22 m */
function stairPen(F,id,gi,gj,y){let pen=0;const rb=.22;
  for(const it of Object.values(state.items)){if(it.lot!==id||it.bp||it.type==='ladder'||!ITEM_BY[it.type]?.stairs)continue;if(Math.abs(gi-it.i-.5)>.8||Math.abs(gj-it.j-.5)>.8)continue;
    const dx=(gi-it.i-.5)*T,dz=(gj-it.j-.5)*T,th=(it.rot||0)*Math.PI/2,c=Math.cos(th),sn=Math.sin(th),x=dx*c-dz*sn,z=dx*sn+dz*c,base=lotY(it);
    const test=(dist,top,bot)=>{if(dist>=rb)return;if(base+top>y+.65&&base+bot<y+1.5)pen=Math.max(pen,rb-dist);};
    if(it.type==='spiral'){for(let k=0;k<12;k++){const a=k*.5,u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a);test(Math.hypot(Math.max(0,Math.abs(u-.45)-.4),Math.max(0,Math.abs(v)-.16)),(k+1)*.25,(k+1)*.25-.3);}
      test(Math.hypot(x,z)-.07,3.2,0);continue;}
    for(const[x0,x1,z0,z1,top,bot=0]of STAIR_BOX[it.type]||[]){const ox=Math.max(x0-x,0,x-x1),oz=Math.max(z0-z,0,z-z1),inside=ox===0&&oz===0;
      test(inside?-Math.min(x-x0,x1-x,z-z0,z1-z):Math.hypot(ox,oz),top,bot);}}
  return pen;}
/* everything you could stand on over this spot of a lot: steps, upper floors and the tops of ceilings (heights like groundH) */
function lotSurfaces(d){const out=[];
  for(const[id,F]of LF){if(!insideLot(F,d,.3))continue;
    for(const it of Object.values(state.items)){if(it.lot!==id||it.bp||!ITEM_BY[it.type]?.stairs)continue;const base=lotY(it),g0=lotPlaneAt(F,d,base+1.5);if(!g0||Math.abs(g0.gi-it.i-.5)>.9||Math.abs(g0.gj-it.j-.5)>.9)continue;
      /* a step counts if, at that step's own height, you're over it */
      for(const top of stairTops(it.type)){const Y=base+top,g=lotPlaneAt(F,d,Y);if(!g)continue;const dx=(g.gi-it.i-.5)*T,dz=(g.gj-it.j-.5)*T,th=(it.rot||0)*Math.PI/2,c=Math.cos(th),sn=Math.sin(th),tmp=[];
        stairHeights(it.type,dx*c-dz*sn,dx*sn+dz*c,tmp,base);if(tmp.some(v=>Math.abs(v-Y)<1e-6))out.push({h:g.h,stair:true});}}
    for(let l=0;l<4;l++){
      {const g=lotPlaneAt(F,d,l*WALL_H+.04);if(l>0&&g){const f=state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)];if(f&&!f.bp&&!overStairs(f))out.push({h:g.h,stair:false});}}
      {const g=lotPlaneAt(F,d,(l+1)*WALL_H);if(g){const c=state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)+'|c'];if(c&&!c.bp&&!overStairs(c))out.push({h:g.h,stair:false});}}}}
  return out;}
const STAIR_TOPS={};function stairTops(type){if(STAIR_TOPS[type])return STAIR_TOPS[type];const t=new Set();if(type==='spiral')for(let k=0;k<12;k++)t.add((k+1)*.25);else for(const b of STAIR_BOX[type]||[])t.add(b[4]);return STAIR_TOPS[type]=[...t];}
/* which storey a height is on */
const storeyOf=y=>Math.max(0,Math.floor((y+.6)/WALL_H));
function fpGround(d,y=Infinity,tol=.42){let h=groundH(d);for(const it of Object.values(state.items)){if(it.lot||it.bp||STAND[it.type]==null)continue;if(new V3(...it.p).distanceTo(d)*R<radOf(it.type)*.5)h=Math.max(h,itemTop(it));}
  for(const s of lotSurfaces(d)){const t=s.stair&&tol>0?Math.max(tol,1.25):tol;if(s.h>h&&s.h<=y+t)h=s.h;}
  if(y<1e8){const sk=skySurface(d,y,tol);if(sk>h)h=sk;for(const fh of fillSurfaces(d))if(fh>h&&fh<=y+tol)h=fh;}return h;}
/* how deep you'd be inside something at d (0 = free). y = your feet: high enough and you pass over boulders */
function fpCross(p0,p1,y){if(fillCross(p0,p1,y))return true;for(const[id,F]of LF){if(p0.dot(F.c)<=.2||p1.dot(F.c)<=.2)continue;const A=lotAt(F,p0,y),B=lotAt(F,p1,y);if(Math.min(Math.abs(A.X),Math.abs(B.X))>F.w*T/2+1||Math.min(Math.abs(A.Z),Math.abs(B.Z))>F.h*T/2+1)continue;
    const a=[A.X/T+F.w/2,A.Z/T+F.h/2],b=[B.X/T+F.w/2,B.Z/T+F.h/2],ry=A.H;
    for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id||w.bp)continue;const bot=(w.l||0)*WALL_H;if(!(ry<bot+WALL_H-.16&&ry+1.65>bot+.02))continue;
      const[u0,s0]=wallLocal(w,...a),[u1,s1]=wallLocal(w,...b);if(s0*s1>0||s0===s1)continue;const tt=s0/(s0-s1),along=u0+(u1-u0)*tt;
      if(along<-.08||along>1.08)continue;if(state.doors[k]&&openDoors.has(k)&&Math.abs(along-.5)<.26/wallLen(w))continue;return true;}}
  return false;}
/* furniture blocks by its real outline: the item's own box (measured once from its model), plus your body's width */
function itemPen(key,p){const o=objs.items.get(key);if(!o)return 0;o.updateMatrixWorld(true);
  if(!o.userData.lbox){const inv=o.matrixWorld.clone().invert(),b=new THREE.Box3(),tb=new THREE.Box3();o.traverse(m=>{if(!m.isMesh||!m.geometry||m.userData.ink)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv);b.union(tb);});
    const c=b.getCenter(new V3()),h=b.getSize(new V3()).multiplyScalar(.45);o.userData.lbox={c,h};}
  const{c,h}=o.userData.lbox,q=p.clone().applyMatrix4(o.matrixWorld.clone().invert()),dx=Math.abs(q.x-c.x)-h.x,dz=Math.abs(q.z-c.z)-h.z,rb=.22;
  if(h.x<.12&&h.z<.12)return 0;const out=Math.hypot(Math.max(dx,0),Math.max(dz,0)),inside=Math.min(Math.max(dx,dz),0);const dist=out>0?out:inside;return dist<rb?rb-dist+.005:0;}
function fpBlocked(d,y=-1e9){
  if(bridgeAt(d)!=null)return 0;let pen=0;
  {const cp=cavePen(d,y);if(cp>0)return cp;}
  {const tp=typeof cityPen==='function'?cityPen(d):0;if(tp>0)return tp;}/* the city planet's towers */
  {const sp=skyPen(d,y);if(sp>0)return sp;if(onSkyDeck(d,y))return 0;const fp2=fillPen(d,y);if(fp2>0)return fp2;}
  for(const[ik,it]of Object.entries(state.items)){if(it.lot||it.bp||BR[it.type]||it.type==='stick'||it.type==='pebble'||it.type==='wplant'||it.type==='hoverboard')continue;
    if(it.type==='sofa2'){if(ik!==fp?.sit?.key&&y<itemTop(it)-.3){const ip=itemPen(ik,d.clone().multiplyScalar(R+(y>-1e8?y:groundH(d))+.3));if(ip>0)pen=Math.max(pen,ip);}continue;}const r=radOf(it.type)*.55,dd=new V3(...it.p).distanceTo(d)*R;
    if(dd<r&&y<itemTop(it)-.3)pen=Math.max(pen,r-dd);}
  if(pen>0)return pen;
  for(const[id,F]of LF){if(d.dot(F.c)<=.2)continue;const L=y<-1e8?lotLocal(F,d):lotAt(F,d,y);if(!L||Math.abs(L.X)>F.w*T/2+1||Math.abs(L.Z)>F.h*T/2+1)continue;const gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2;
    /* storey measured from this lot's own floor (lots are sunk, so the planet's ground level means nothing here) */
    /* walls block whatever they physically overlap: your body (feet to head) against the wall's full height */
    const ry=y<-1e8?0:L.H,lv=storeyOf(ry),hit=(b,t)=>ry<t-.16&&ry+1.65>b+.02;/* feet within .16 of a wall's top = standing on it (e.g. on a connector roof at a level-1 doorway) */
    for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id||w.bp||!hit((w.l||0)*WALL_H,(w.l||0)*WALL_H+WALL_H))continue;const[ax,off]=wallLocal(w,gi,gj),t=Math.max(0,Math.min(1,ax));
      const dist=Math.hypot((ax-t)*wallLen(w),off)*T;if(dist>.32)continue;if(state.doors[k]&&(openDoors.has(k)||state.doors[k].bp)&&Math.abs(ax-.5)<.24/wallLen(w))continue;return .33-dist;}
    {const sp=stairPen(F,id,gi,gj,ry);if(sp>0)return sp;}
    for(const[ik,it]of Object.entries(state.items)){if(it.lot!==id||ik===fp?.sit?.key||it.bp||ITEM_BY[it.type]?.stairs||!hit((it.l||0)*WALL_H,(it.l||0)*WALL_H+1.5))continue;{const c=itemC(it);if(Math.hypot(gi-c[0],gj-c[1])*T>2.2)continue;}const ip=itemPen(ik,lp(F,gi,gj,(it.l||0)*WALL_H+.3));if(ip>0)return ip;}}
  return 0;}
/* the nearest built wall right beside you on your storey: its normal (pointing at you) and direction along it, for wall running */
function wallNear(d,y,reach=.55){let best=null;
  for(const[id,F]of LF){if(d.dot(F.c)<=.2)continue;const L=lotAt(F,d,y);if(Math.abs(L.X)>F.w*T/2+1||Math.abs(L.Z)>F.h*T/2+1)continue;const gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2,ry=L.H;
    for(const[k,w]of Object.entries(state.walls)){const bot=(w.l||0)*WALL_H;if(w.lot!==id||w.bp||!(ry<bot+WALL_H-.3&&ry+1.4>bot+.3))continue;const[ax,off]=wallLocal(w,gi,gj);if(ax<-.05||ax>1.05)continue;
      if(state.doors[k]&&Math.abs(ax-.5)<.3/wallLen(w))continue;const dist=Math.abs(off)*T;if(dist>reach||(best&&dist>best.dist))continue;
      const D=WALL_DIR[w.d||0],nrm=wallNrm(F,w).multiplyScalar(off>=0?1:-1),along=F.ex.clone().multiplyScalar(D[0]).addScaledVector(F.ez,D[1]).normalize();best={n:nrm,along,dist};}}
  /* the outside of a connector's side walls counts too */
  let FS=null;try{FS=fillShapes;}catch(e){}
  if(FS)for(const S of FS.values()){const uv=fillUVy(S,d,y);if(!uv||(uv[1]>=0&&uv[1]<=1&&uv[0]>=0&&uv[0]<=1))continue;const N=fillNear(S,uv[2],uv[1]*S.gm,uv[1]<0||uv[1]>1);if(!N||N.d>reach||(best&&N.d>best.dist))continue;
    const base=S.levels[0]*WALL_H,q=S.base(N.s,N.v,0);if(!(y<S.hAt(N.side,N.v,S.top)-.3&&y+1.4>S.hAt(N.side,N.v,base)+.3))continue;
    const L=S.side[N.side],a=S.base(L[N.k][0],L[N.k][1]/S.gm,0),b=S.base(L[N.k+1][0],L[N.k+1][1]/S.gm,0),along=b.sub(a).normalize(),nrm=S.base(uv[2],uv[1],0).sub(q);if(nrm.lengthSq()<1e-6)continue;best={n:nrm.normalize(),along,dist:N.d};}
  if(best){for(const v of[best.n,best.along])v.addScaledVector(d,-v.dot(d)).normalize();}return best;}
/* slide along the planet by a tangent vector (metres), unless that pushes you deeper into something */
function fpNudge(v){const L=v.length();if(L<1e-6)return;const ax=new V3().crossVectors(fp.p,v).normalize(),q=new THREE.Quaternion().setFromAxisAngle(ax,L/R),np=fp.p.clone().applyQuaternion(q).normalize();
  if(fpBlocked(np,fp.y)>fpBlocked(fp.p,fp.y)+1e-4||fpCross(fp.p,np,fp.y))return;fp.p.copy(np);fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();}
function fpLook(mx,my){const k=.0025*SET.sens/100;fp.f.applyAxisAngle(fp.p,-mx*k).normalize();fp.pitch=Math.max(-1.3,Math.min(1.3,fp.pitch-my*k));
  /* sitting in first person you can look round the half the sofa faces, no further (90° either side) */
  if(fp.sit&&!fp.tp){const a=sitLookYaw();if(Math.abs(a)>Math.PI/2)fp.f.copy(fp.sit.f).applyAxisAngle(fp.p,Math.sign(a)*Math.PI/2).normalize();}}
/* how far the look is turned from the way the sofa faces, + to the left */
function sitLookYaw(){const f=fp.sit.f,l=fp.f.clone().addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return Math.atan2(new V3().crossVectors(f,l).dot(fp.p),f.dot(l));}
function fpStep(dt,fw,st){if(fp.sit){if(fw||st)sofaStand();return;}if((!fw&&!st)||fp.inRocket||fp.dive||scope||flight||dlg||!$('inv').hidden||!$('diary').hidden)return;const sp=(fp.board?BOARD.SPEED:fp.swim?1.7*(skillHas('e1')?1.5:1)*Math.max(.3,Math.cos(fp.pitch)):keys.has('ShiftLeft')||keys.has('ShiftRight')?6*(skillHas('e2')?1.25:1):3)*dt,up=fp.p,right=new V3().crossVectors(fp.f,up).normalize();
  const mv=new V3().addScaledVector(fp.f,fw).addScaledVector(right,st).normalize().multiplyScalar(sp);
  const tryMove=m=>{if(m.lengthSq()<1e-10)return false;const q=new THREE.Quaternion().setFromAxisAngle(new V3().crossVectors(fp.p,m).normalize(),m.length()/R),np=fp.p.clone().applyQuaternion(q).normalize();
    if(fpCross(fp.p,np,fp.y))return false;
    const pn=fpBlocked(np,fp.y);if(pn>0){const pc=fpBlocked(fp.p,fp.y);if(!(pc>0&&pn<pc-1e-5))return false;}if(fp.y<-.2){const ah=np.clone().applyAxisAngle(new V3().crossVectors(fp.p,m).normalize(),.3/R).normalize(),rise=Math.max(groundH(np),groundH(ah))-fp.y;if(rise>.42)return false;}fp.p.copy(np);fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();return true;};
  if(tryMove(mv))return;
  /* walked into something: slide along it instead of stopping. Which side is open comes from how deep you'd be a little to
     each side of where the step lands; the step turns toward that side just enough to get by, and keeps the part of its
     length that runs that way (cos of the turn): look past it and you slip round it, look straight at it and you stop */
  if(fpSlide(mv,right,tryMove))return;
  if(!tryMove(fp.f.clone().multiplyScalar(mv.dot(fp.f))))tryMove(right.clone().multiplyScalar(mv.dot(right)));}
function fpSlide(mv,right,tryMove){const L=mv.length();if(L<1e-6)return false;const at=v=>fp.p.clone().applyAxisAngle(new V3().crossVectors(fp.p,v).normalize(),v.length()/R).normalize();
  const base=mv.clone().setLength(Math.max(L,.12)),pr=fpBlocked(at(base.clone().addScaledVector(right,.09)),fp.y),pl=fpBlocked(at(base.clone().addScaledVector(right,-.09)),fp.y);
  if(Math.abs(pr-pl)<.004)return false;const sg=pr<pl?-1:1;
  for(let a=10;a<=80;a+=10){const r=a*Math.PI/180,v=mv.clone().applyAxisAngle(fp.p,sg*r).multiplyScalar(Math.cos(r));if(tryMove(v))return true;}return false;}
function findSpot(d){if(!fpBlocked(d)&&waterDist(d)>.3)return d;return nearestShore(d,.5)||d;}
function enterFP(spawn,lookAt){if(fp)return;closePop();deselectLot();setTool('look');$('worlds').hidden=$('rocket').hidden=true;if(lvl)setLvl(0,true);
  fpPrev={showAll,cutaway};showAll=true;cutaway=false;rebuild();overlay.visible=false;
  const p=(spawn||findSpot(cam.f.clone())).clone().normalize();let f=lookAt?lookAt.clone().sub(p):cam.t.clone();f.addScaledVector(p,-f.dot(p));if(f.lengthSq()<1e-8)f=basisAt(p)[0];f.normalize();
  fp={p,f,pitch:-Math.min(.6,Math.acos(R/(R+1.6))*.85),h:groundH(p),jy:0,vy:0,swim:false,tp:SET.view==='third'||SET.view==='front',front:SET.view==='front'};lastP.copy(p);/* tiny planets: the horizon sits well below eye level */document.body.classList.add('fp');camera.fov=SET.fov;camera.updateProjectionMatrix();
  lockPointer();}
function exitFP(){if(!fp)return;lotCamLeave(false);if(fp.inRocket)exitRocket();if(BOARD.ride)boardOff();cam.f.copy(fp.p);cam.t.copy(fp.f);cam.dist=Math.min(cam.dist,24);fp=null;document.body.classList.remove('fp','swim');try{document.exitPointerLock();}catch(e){}
  camera.fov=50;camera.updateProjectionMatrix();showAll=fpPrev.showAll;cutaway=fpPrev.cutaway;rebuild();overlay.visible=!(tool==='look'||tool==='pick')||lvl>0;setTimeout(()=>{if(!fp&&!flight)alienWarn();},350);}
/* the door you're pointing at while walking, on any floor: hitting its frame or the wall it sits in counts too */
function doorObj(key){let d=null;objs.walls.get(key)?.traverse(x=>{if(!d&&x.userData.kind==='doors')d=x;});return d;}
function fpDoorAt(maxD=5){const gT=Math.min(groundT()+.3,maxD);for(const h of ray.intersectObjects([groups.walls,groups.items],true)){if(h.distance>gT)break;let a=h.object,vis=true;for(let x=a;x;x=x.parent)if(!x.visible)vis=false;if(!vis)continue;
    while(a&&!a.userData.kind)a=a.parent;if(!a)continue;if(a.userData.kind==='doors')return a;if(a.userData.kind==='walls')return state.doors[a.userData.key]?doorObj(a.userData.key):null;return null;}return null;}
/* doors swing open by themselves when you walk up to them */
const doorHold=new Set();
/* doors swing open away from you as you walk up, and fall shut once you're through.
   A door you clicked open stays open; one you clicked shut stays shut until you walk away from it */
function autoDoors(){if(!fp)return;const me=fp.p.clone().multiplyScalar(R+fp.y);
  for(const k of Object.keys(state.doors)){const D=doorInfo(k);if(!D)continue;const far=D.dir.distanceTo(fp.p)*R,level=Math.abs(fp.y-D.h)<1.4;
    if(doorHold.has(k)){if(far>2.2)doorHold.delete(k);continue;}
    if(doorAuto.has(k)){if(far>1.35||!level){doorAuto.delete(k);const o=doorObj(k);if(o&&openDoors.has(k))toggleDoor(o);}continue;}
    if(openDoors.has(k))continue;
    if(far<1.05&&level){const o=doorObj(k);if(o){toggleDoor(o,D.p.clone().sub(me));doorAuto.add(k);}}}}
/* which way the leaf must turn to swing toward a world direction (the leaf runs along the hinge's +x) */
function doorSwingSign(o,toward){const h=o.userData.hinge,par=h&&h.parent;if(!par||!toward)return -1;par.updateMatrixWorld(true);
  const v=toward.clone().applyQuaternion(par.getWorldQuaternion(new THREE.Quaternion()).invert());return v.z>0?-1:1;}
/* clicking: an auto-opened door stays open (turned the way you're looking); an open door shuts; a shut one opens the way you're looking */
function clickDoor(o){const k=o.userData.key,dir=ray.ray.direction.clone();
  if(doorAuto.has(k)){doorAuto.delete(k);if(doorSwingSign(o,dir)!==doorSide.get(k)){openDoors.delete(k);toggleDoor(o,dir,true);}toast('Door left open',true);return;}
  if(openDoors.has(k)){toggleDoor(o);doorHold.add(k);return;}
  toggleDoor(o,dir);doorHold.delete(k);}
const swingDoors=new Set();
function toggleDoor(o,toward,quiet){const k=o.userData.key;if(openDoors.has(k))openDoors.delete(k);else{openDoors.add(k);doorSide.set(k,doorSwingSign(o,toward));}const h=o.userData.hinge;if(h){h.userData.tgt=openDoors.has(k)?doorSide.get(k)*1.35:0;h.userData.v=h.userData.v||0;swingDoors.add(h);}try{if(openDoors.has(k)){tone(340,210,.28,'sawtooth',.04);noise(.2,1800,2,.06,'bandpass');}else{noise(.12,450,1,.35);tone(120,70,.14,'sine',.3,.02);}}catch(e){}}
function swingStep(dt){for(const h of swingDoors){const u=h.userData,e=u.tgt-h.rotation.y;u.v+=e*85*dt;u.v*=Math.pow(.00006,dt);h.rotation.y+=u.v*dt;if(Math.abs(e)<.002&&Math.abs(u.v)<.01){h.rotation.y=u.tgt;u.v=0;swingDoors.delete(h);}}}
/* third person (P): your body in the world, camera behind it */
const avatar=makeFigure();avatar.visible=false;scene.add(avatar);let tpEye=new V3(),walkPh=0,lastP=new V3();
function aimCenter(){if(fp&&LOTCAM.on){/* on a lot: what's under the pointer, measured from near you */const r=canvas.getBoundingClientRect();ndc.set((LOTCAM.mx-r.left)/r.width*2-1,-(LOTCAM.my-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
    const o=ray.ray.origin,d=ray.ray.direction,t0=Math.max(0,tpEye.clone().sub(o).dot(d)-2.5);o.addScaledVector(d,t0);return;}
  ndc.set(0,0);ray.setFromCamera(ndc,camera);if(fp&&fp.tp)ray.ray.origin.copy(tpEye);}
/* in first person your own figure is only out for others to see (meditating): your camera skips it, hat, clothes and held
   things included. It moves to layer SELF_L, which the main camera doesn't draw but the sun's shadow camera does */
const SELF_L=7;var SELF_HID=false;
function selfHide(h){if(!h&&!SELF_HID)return;SELF_HID=h;avatar.traverse(o=>{if(h){o.layers.disable(0);o.layers.enable(SELF_L);}else{o.layers.enable(0);o.layers.disable(SELF_L);}});
  try{sun.shadow.camera.layers.enable(SELF_L);}catch(e){}}
function avatarUpdate(dt){autoDoors();boardTick(dt);if(fp&&fp.dive)return;if(fp&&fp.emote!=null){fp.emote+=dt;if(fp.emote>2.45)fp.emote=null;}const on=!!fp&&!fp.inRocket&&!flight&&(!!fp.tp||fp.emote!=null||camBlendAv()||ZEN.k>0);avatar.visible=on;selfHide(on&&!fp.tp&&fp.emote==null&&!camBlendAv());if(!on)return;const up=fp.up||fp.p,fw=(fp.sit?fp.sit.f:fp.f).clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(up,fw);
  avatar.position.copy(fp.p).multiplyScalar(R+fp.y);avatar.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));
  if(fp.board){avatar.rotateZ(BOARD.bank*.7);avatar.rotateX(.12);}   /* surfing it: leaning forward and into the turns */
  const moved=lastP.distanceTo(fp.p)*R/Math.max(dt,1e-3);lastP.copy(fp.p);const sp=Math.min(1,moved/3);walkPh+=dt*(fp.swim?4:12)*Math.max(sp,fp.swim?.3:0);
  if(TOON.tpl){if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);TOON.av.root.position.y=zenLift();toonAnim(TOON.av,dt,zenSt({board:!!fp.board,sit:!!fp.sit,headYaw:fp.sit?Math.max(-Math.PI/2,Math.min(Math.PI/2,sitLookYaw())):0,headPitch:fp.sit?fp.pitch:0,speed:fp.sit||fp.board?0:sp,run:fp.sit||fp.board||fp.swim?0:Math.max(0,Math.min(1,(moved-3.6)/1.6)),air:!!fp.jy&&!fp.swim,vy:fp.vy||0,swim:!!fp.swim,under:!!fp.under,wall:fp.wr?-Math.sign(fp.wr.n.dot(rt))||1:0,flip:fp.flipT,roll:fp.roll?Math.min(1,fp.roll.t/ROLL_T):null,emote:fp.emote}));return;}
  const U=avatar.userData,sw=Math.sin(walkPh)*(fp.swim?.9:.7)*Math.max(sp,fp.swim?.4:0);U.legL.rotation.x=sw;U.legR.rotation.x=-sw;U.armL.rotation.x=fp.swim?-2.2+Math.sin(walkPh)*.8:-sw*.8;U.armR.rotation.x=fp.swim?-2.2-Math.sin(walkPh)*.8:sw*.8;
  const has=profile.outfit==='leaf';U.leaf.visible=U.vine.visible=has;}
const tpRay=new THREE.Raycaster();
/* P cycles the view: third person from behind → first person → third person from the front → back again.
   In the rocket it just swaps between your own eyes and looking at the rocket from outside */
function togglePerson(){if(!fp)return;
  if(fp.inRocket){fp.tp=!fp.tp;fp.front=false;}
  else if(fp.tp&&!fp.front)fp.tp=false;else if(!fp.tp){fp.tp=true;fp.front=true;}else fp.front=false;
  if(!fp.inRocket){SET.view=!fp.tp?'first':fp.front?'front':'third';saveSet();}lastP.copy(fp.p);
  toast(!fp.tp?'First person':fp.front?'Third person · front':'Third person · behind',true);}
function fpInteract(how){if(dlg){advanceDlg();return;}if(how==='key'&&!fp.inRocket&&petHello())return;if(how==='click'&&toolClick())return;if(how==='click'&&typeof bossMelee==='function'&&bossMelee())return;if(how==='key'&&!fp.inRocket&&typeof mshopNear==='function'){const sh=mshopNear();if(sh){mshopOpen(sh[1].shop||0);return;}}if(how==='key'&&!fp.inRocket){const tk=teleNear();if(tk){teleGo(tk);return;}}if(how==='key'&&!fp.inRocket&&typeof mzChestNear==='function'&&mzChestNear()){mzChestOpen();return;}if(how==='key'&&!fp.inRocket){const db=drillBoxNear();if(db){drillBoxOpen(db);return;}const sk=swissNear();if(sk){swissOpen(sk);return;}}if(how==='key'&&!fp.inRocket){const jk=jbNear();if(jk){jbPick(jk);return;}}if(how==='key'&&!fp.inRocket){const fx=facNear();if(fx){facOpen(fx);return;}}if(how==='key'&&fp.sit){sofaStand();return;}if(how==='key'&&fp.board){boardOff();return;}if(how==='key'&&!fp.inRocket&&!fp.swim){const b=boardNear();if(b){boardPick(b);return;}}if(how==='key'&&!fp.inRocket&&storeSignNear())return;if(how==='key'&&monkeyNear()){toast(`${MONKEY.name} doesn't follow orders`);return;}if(how==='key'&&!fp.inRocket){const s=sofaSeatAt();if(s){sofaSit(s);return;}}if(pickLeaf())return;aimCenter();if(npcAt(5))return npcTalk();
  /* a rocket bobbing on the water: haul it in from anywhere you can see it */
  if(how==='key'){const fr=farRocket();if(fr&&fr.it.float)return towRocket(fr.k);}if(alienAt(5))return alienSay();const B=bpAt(5);if(!B){const F=fishAt(6);if(F)return spearFish(F);}if(B)return deposit(B);const r=ripeAt(4.5);if(r)return harvest(r);
  {const dr=fpDoorAt(5);if(dr){clickDoor(dr);return;}}
  const o=pickObj([groups.walls,groups.items],5);if(!o||(heldItem()==='hoe'&&!(o.userData.kind==='doors'||state.items[o.userData.key]?.type==='wreck'))){if(heldItem()==='hoe')hoeDig();else if(how==='click')toolAirSwing();return;}if(o.userData.kind==='doors'){if(state.doors[o.userData.key]?.bp)return;return clickDoor(o);}const it_=state.items[o.userData.key];/* the rocket: E gets in (or hauls it ashore), right click opens its storage, left click does nothing */
  if(it_?.type==='wreck'){if(how==='rclick'){if(rocketDist(it_)>3)return toast('Get closer to the rocket to open its storage');openRinv();return;}if(how!=='key')return;if(it_.float)return towRocket(o.userData.key);enterRocket();return;}if(it_?.type==='telescope'){enterScope(o);return;}if(how==='click')toolAirSwing();}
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
document.addEventListener('mousemove',e=>{if(fp&&!$('inv').hidden)return;if(document.pointerLockElement!==canvas)return;const D=lookDelta(e);if(!D)return;e={movementX:D[0],movementY:D[1]};if(fp&&fp.inRocket&&document.pointerLockElement===canvas){rocketLook(e.movementX,e.movementY);return;}if(scope&&document.pointerLockElement===canvas){scopeLook(e.movementX,e.movementY);return;}if(fp&&document.pointerLockElement===canvas)fpLook(e.movementX,e.movementY);});
document.addEventListener('pointerlockchange',()=>{if(fp&&document.pointerLockElement!==canvas)setTimeout(()=>{if(fp&&!document.pointerLockElement&&!LOTCAM.on&&$('inv').hidden&&(!$('swissKit')||$('swissKit').hidden)&&$('diary').hidden&&$('pins').hidden&&$('craft').hidden&&$('rocket').hidden&&$('rinv').hidden&&$('menuWrap').hidden&&!fp.inRocket&&!scope&&!flight&&!ALS&&$('friends').hidden&&(!$('skills')||$('skills').hidden))openMenu();},60);});
$('bWalk').onclick=()=>enterFP();$('bEdit').onclick=()=>{if(state.visit==='store'&&!storeMine())return toast('Buy a lot first · walk up to a FOR SALE sign and press E');if(state.visit&&state.visit!=='nhome'&&state.visit!=='store')return toast(`You're visiting ${worldName(here())} · you can only build at home`);exitFP();};

