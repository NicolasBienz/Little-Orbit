/* ---------- Log builds: real logs, modelled in Blender (logs.glb), cut and fitted into walls, floors, stairs,
   bridges, connectors and sky bridges. Only the look changes: every hitbox stays exactly as before ---------- */
const LOGM={ready:false,log:[],half:[],mats:null};
const LOG_D=WALL_H/12;/* course height of a log wall: 25 cm logs */
loadModel('logs','logs.json',sc=>{
  sc.updateMatrixWorld(true);const maps={};
  for(const top of[...sc.children]){const parts={};top.traverse(o=>{if(!o.isMesh)return;const n=o.material?.name||'Bark';maps[n]=maps[n]||o.material.map;const g=floatAll(o.geometry.clone());g.applyMatrix4(o.matrixWorld);parts[n]=g;});
    if(top.name.startsWith('Log'))LOGM.log.push(parts);else if(top.name.startsWith('Half'))LOGM.half.push(parts);}
  const M=(map,rough)=>{if(map){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;}return new THREE.MeshStandardMaterial({map,roughness:rough,metalness:0});};
  LOGM.mats={Bark:M(maps.Bark,.95),End:M(maps.End,.8),Split:M(maps.Split,.78)};LOGM.ready=true;
  /* anything built before the logs arrived was drawn with the stand-in look: build it again */
  if(typeof state!=='undefined'&&state&&logsInUse()){try{rebuild();}catch(e){}}});
function logsInUse(){const S=state;if(!S)return false;return Object.values(S.walls||{}).some(w=>WALL_BY_LOG(w.style))||Object.values(S.floors||{}).some(f=>f.style==='logf')||
  Object.values(S.items||{}).some(i=>LOG_ITEMS.has(i.type))||Object.values(S.lots||{}).some(l=>l.style==='log')||Object.values(S.fills||{}).some(f=>f.wall==='logw'||f.floor==='logf'||Object.values(f.tiles||{}).includes('logf'))||Object.values(S.bridges||{}).some(b=>b.style==='log');}
let skyStyle='plank';
const LOG_PICK=new THREE.MeshBasicMaterial({visible:false});
/* chinking: the mortar packed between a real cabin's logs; a thin strip of it inside every log wall so you can never see through */
const CHINK=new THREE.MeshStandardMaterial({color:0x8a8174,roughness:1,metalness:0});
const WALL_BY_ID=Object.fromEntries(WALLS.map(w=>[w.id,w])),FLOOR_BY_ID=Object.fromEntries(FLOORS.map(f=>[f.id,f]));
const WALL_BY_LOG=id=>id==='logw',LOG_ITEMS=new Set(['logstairs','logbridge','longlogbridge']);
/* a batch of log pieces, merged into one mesh per material when done */
/* the cartoon logs of the Log cabin wall (blender/logs_cartoon): the same pieces, smoother and chunkier, hand-painted
   in the farm table's style, with an ink line. Batches carry the set they're cut from */
const LOGC={ready:false,log:[],half:[],mats:null,ink:null};
loadModel('logs_cartoon','logs_cartoon.json',sc=>{logSetLoad(LOGC,sc);if(typeof state!=='undefined'&&state&&Object.values(state.walls||{}).some(w=>w.style==='log')){try{rebuild();}catch(e){}}});
/* packed models keep some attributes as small whole numbers: plain floats, so cut pieces (floats) merge with whole ones */
function floatAll(g){for(const k in g.attributes){const a=g.attributes[k];if(a.array instanceof Float32Array&&!a.normalized)continue;const f=new Float32Array(a.count*a.itemSize);
  for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize));}return g;}
function logSetLoad(S,sc){sc.updateMatrixWorld(true);const maps={};
  for(const top of[...sc.children]){const parts={};top.traverse(o=>{if(!o.isMesh)return;const n=o.material?.name||'Bark';maps[n]=maps[n]||o.material.map;const g=floatAll(o.geometry.clone());g.applyMatrix4(o.matrixWorld);parts[n]=g;});
    if(top.name.startsWith('Log'))S.log.push(parts);else if(top.name.startsWith('Half'))S.half.push(parts);}
  const M=(map,rough)=>{if(map){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;}return new THREE.MeshStandardMaterial({map,roughness:rough,metalness:0});};
  S.mats={Bark:M(maps.Bark,.9),End:M(maps.End,.85),Split:M(maps.Split,.8)};S.ready=true;}
function logBatch(set){return{Bark:[],End:[],Split:[],n:0,set:set||LOGM};}
const _lx=new V3(),_ly=new V3(),_lz=new V3(),_lm=new THREE.Matrix4();
/* a round log from A to B (centre line), diameter d; `up` only sets which way it rolls */
/* texture shifts stay between 0 and 1: huge texture coordinates lose precision on the graphics card and turn into speckle */
function logPiece(B,A,Bp,up,d,seed=0,dz,keep){if(!B.set.ready)return;const L=A.distanceTo(Bp);if(L<.02)return;
  const v=B.set.log[Math.abs(seed)%B.set.log.length];_lx.copy(Bp).sub(A).normalize();
  _ly.copy(up).addScaledVector(_lx,-up.dot(_lx)).normalize();/* stacked logs (dz given) keep their height axis upright; loose ones roll freely */const roll=dz?((seed&1)?Math.PI:0):(seed*2.399)%6.283;_lz.crossVectors(_lx,_ly);
  const y=_ly.clone().multiplyScalar(Math.cos(roll)).addScaledVector(_lz,Math.sin(roll)),z=new V3().crossVectors(_lx,y);
  _lm.makeBasis(_lx.clone().multiplyScalar(L),y.multiplyScalar(d),z.multiplyScalar(dz||d)).setPosition(A.clone().add(Bp).multiplyScalar(.5));
  if(keep){logPieceCut(B,v,keep,L,d,seed);return;}
  for(const k in v){const g=v[k].clone().applyMatrix4(_lm);if(k==='Bark'){const uv=g.attributes.uv;const f=L/(Math.PI*d)/2;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*f+((seed*.37)%1));}B[k].push(g);}B.n++;}
/* the same log with parts cut out of it (a door or window through a log wall): only the stretches in keep (along the
   log, -.5 to .5) stay, sawn off flat with rings on the cut, so the rest of the wall looks exactly as it did */
function clipX(g,x0,x1){const src=g.index?g.toNonIndexed():g,P=src.attributes.position,N=src.attributes.normal,U=src.attributes.uv,out={p:[],n:[],u:[]};
  const vtx=i=>({p:[P.getX(i),P.getY(i),P.getZ(i)],n:N?[N.getX(i),N.getY(i),N.getZ(i)]:[1,0,0],u:U?[U.getX(i),U.getY(i)]:[0,0]});
  const mix=(a,b,t)=>({p:a.p.map((x,i)=>x+(b.p[i]-x)*t),n:a.n.map((x,i)=>x+(b.n[i]-x)*t),u:a.u.map((x,i)=>x+(b.u[i]-x)*t)});
  const clip=(poly,keepFn,xc)=>{const o=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=keepFn(a.p[0]),ib=keepFn(b.p[0]);
    if(ia)o.push(a);if(ia!==ib)o.push(mix(a,b,(xc-a.p[0])/(b.p[0]-a.p[0])));}return o;};
  for(let t=0;t<P.count;t+=3){let poly=[vtx(t),vtx(t+1),vtx(t+2)];poly=clip(poly,x=>x>=x0,x0);if(poly.length>2)poly=clip(poly,x=>x<=x1,x1);
    for(let i=1;i+1<poly.length;i++)for(const q of[poly[0],poly[i],poly[i+1]]){out.p.push(...q.p);out.n.push(...q.n);out.u.push(...q.u);}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(out.u,2));return o;}
/* the flat sawn face where bark geometry g is cut at x = xc, facing s (-1 or 1): the outline the cut leaves, filled */
function cutCap(g,xc,s){const src=g.index?g.toNonIndexed():g,P=src.attributes.position,pts=[];
  for(let t=0;t<P.count;t+=3)for(let e=0;e<3;e++){const i=t+e,j=t+(e+1)%3,xa=P.getX(i),xb=P.getX(j);if((xa-xc)*(xb-xc)<0){const f=(xc-xa)/(xb-xa);pts.push([P.getY(i)+(P.getY(j)-P.getY(i))*f,P.getZ(i)+(P.getZ(j)-P.getZ(i))*f]);}}
  if(pts.length<3)return null;const cy=pts.reduce((a,p)=>a+p[0],0)/pts.length,cz=pts.reduce((a,p)=>a+p[1],0)/pts.length;
  pts.sort((a,b)=>Math.atan2(a[1]-cz,a[0]-cy)-Math.atan2(b[1]-cz,b[0]-cy));const R=Math.max(...pts.map(p=>Math.hypot(p[0]-cy,p[1]-cz)))||.5;
  const P2=[],N2=[],U2=[],put=(y,z)=>{P2.push(xc,y,z);N2.push(s,0,0);U2.push(.5+(z-cz)/(2*R)*.98,.5+(y-cy)/(2*R)*.98);};
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(s>0){put(cy,cz);put(...a);put(...b);}else{put(cy,cz);put(...b);put(...a);}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));return o;}
function logPieceCut(B,v,keep,L,d,seed){const f=L/(Math.PI*d)/2;
  for(let[x0,x1]of keep){if(x1-x0<.004)continue;
    /* an outer end keeps the log's own (slightly domed) end: clipping exactly there cut the rings off and left it black */if(x0<=-.499)x0=-9;if(x1>=.499)x1=9;
    for(const k in v){const g=clipX(v[k],x0,x1);if(!g.attributes.position.count)continue;
      if(k==='Bark'){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*f+((seed*.37)%1));}g.applyMatrix4(_lm);B[k].push(g);}
    for(const[xc,s]of[[x0,-1],[x1,1]]){if(Math.abs(xc)>=.499)continue;const c=v.Bark&&cutCap(v.Bark,xc,s);if(c){c.applyMatrix4(_lm);c.computeVertexNormals();B.End.push(c);}}}
  B.n++;}
/* a split half log lying flat: its sawn face on top, on the line A to B, `w` wide and `t` thick, bark underneath */
function halfPiece(B,A,Bp,up,w,t,seed=0){if(!B.set.ready)return;const L=A.distanceTo(Bp);if(L<.02)return;
  const v=B.set.half[Math.abs(seed)%B.set.half.length];_lx.copy(Bp).sub(A).normalize();
  const zUp=up.clone().addScaledVector(_lx,-up.dot(_lx)).normalize(),z=zUp.clone().negate(),y=new V3().crossVectors(z,_lx);
  _lm.makeBasis(_lx.clone().multiplyScalar(L),y.multiplyScalar(w),z.multiplyScalar(2*t)).setPosition(A.clone().add(Bp).multiplyScalar(.5));
  for(const k in v){const g=v[k].clone().applyMatrix4(_lm);if(k==='Bark'){const uv=g.attributes.uv;const f=L/(Math.PI*w)/2;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*f);}
    if(k==='Split'){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/1.2+((seed*.21)%1),uv.getY(i)*w/1.2+((seed*.13)%1));}B[k].push(g);}B.n++;}
function logFinish(B,g,tag){if(!B.n)return g;const ink=[];for(const k of['Bark','End','Split']){if(!B[k].length)continue;const arr=B[k].some(x=>!x.index)?B[k].map(x=>x.index?x.toNonIndexed():x):B[k],geo=mergeGeometries(arr,false);B[k].forEach(x=>x.dispose());if(!geo)continue;geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,B.set.mats[k]);m.userData.own=1;if(tag)Object.assign(m.userData,tag);g.add(m);
    if(B.set!==LOGC)continue;const ig=new THREE.BufferGeometry();ig.setAttribute('position',geo.attributes.position);if(geo.index)ig.setIndex(geo.index);ink.push(geo.index?ig:ig.toNonIndexed());}
  /* the cartoon logs' ink line: one dark back-face shell over all the logs, its normals smoothed across the bark and the cut ends */
  if(ink.length){const ig=ink.length>1?mergeGeometries(ink.map(x=>x.index?x.toNonIndexed():x),false):ink[0];if(ig){smoothSeamNormals(ig);ig.computeBoundingSphere();
    if(!LOGC.ink){LOGC.ink=TOOL_INK.clone();LOGC.ink.uniforms.uW.value=.012;}const k=new THREE.Mesh(ig,LOGC.ink);k.userData.own=1;k.userData.ink=1;k.castShadow=false;if(tag)Object.assign(k.userData,tag);g.add(k);}}
  return g;}
const lhash=(s)=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);};

/* ---- walls: courses of logs. The two directions sit half a log apart, so at every corner they cross like a real cabin's ---- */
function logWallRects(rec,F,rects,g,holes){const set=rec.style==='log'?LOGC:LOGM;if(!set.ready)return false;const B=logBatch(set),L=(rec.l||0)*WALL_H,up=F.c,d=LOG_D,dir=rec.d?1:0,ext=.2/T,seed0=lhash(wk(rec.lot,rec.i,rec.j,rec.d,rec.l));
  /* where the wall carries on straight into the next piece, the logs stop flush (overlapping logs flicker) */
  const nb=(di)=>!!state.walls[wk(rec.lot,rec.d?rec.i:rec.i+di,rec.d?rec.j+di:rec.j,rec.d,rec.l)],cont0=nb(-1),cont1=nb(1);
  /* where this wall's end meets the middle of a straight wall running across it (a T), its logs stop just short of that wall's
     middle (11 cm), inside its logs, instead of poking out through it or showing in the grooves between them; only a real corner of the building (an L) shows crossed log ends */
  const W=(i,j,d)=>!!state.walls[wk(rec.lot,i,j,d,rec.l)],thru=(x,y)=>rec.d?(W(x-1,y,0)&&W(x,y,0)):(W(x,y-1,1)&&W(x,y,1));
  const thru0=thru(rec.i,rec.j),thru1=rec.d?thru(rec.i,rec.j+1):thru(rec.i+1,rec.j);
  for(const[t0,t1,y0,y1]of rects){const m=new THREE.Mesh(wallGeo(F,rec,t0,t1,y0,y1,.1,0),CHINK);m.userData.own=1;g.add(m);}
  const at=(t,Y)=>lp(F,rec.d?rec.i:rec.i+t,rec.d?rec.j+t:rec.j,Y);
  /* every course runs the whole wall, as if there were no opening (same logs, same look); a door or window then just cuts
     its stretch out of the courses it crosses (holes: [t0, t1, y0, y1], heights from this storey's floor) */
  const Y0=Math.min(...rects.map(r=>r[2])),Y1=Math.max(...rects.map(r=>r[3])),n=Math.ceil(WALL_H/d)+1;
  for(let k=-1;k<n;k++){const c=L+(dir?k*d:d/2+k*d);if(c<Y0-d*.26||c>=Y1-d*.26)continue;
    const a=cont0?0:thru0?.055:-ext,b=cont1?1:thru1?.945:1+ext,s=seed0+k*7,hh=d*(1.14+(s%4)*.015),rev=k%2;
    /* alternate which end is thick, like a real stack of logs */
    const X=t=>(rev?(b-t):(t-a))/(b-a)-.5;let keep=null;
    for(const[h0,h1,hy0,hy1]of holes||[]){if(c<L+hy0-d*.26||c>=L+hy1-d*.26)continue;const xa=Math.min(X(h0),X(h1)),xb=Math.max(X(h0),X(h1));
      keep=(keep||[[-.5,.5]]).flatMap(([p,q])=>[[p,Math.min(q,xa)],[Math.max(p,xb),q]]).filter(([p,q])=>q-p>1e-3);}
    if(keep&&!keep.length)continue;
    if(rev)logPiece(B,at(b,c),at(a,c),up,hh,s,d*.98,keep);else logPiece(B,at(a,c),at(b,c),up,hh,s,d*.98,keep);}
  logFinish(B,g);return true;}
/* ---- floors: split logs, sawn side up ---- */
function logFloorTile(F,i,j,Y,g){if(!LOGM.ready)return false;const B=logBatch(),n=5,up=F.c;
  for(let k=0;k<n;k++){const a=i+(k+.5)/n,s=lhash(i*97+j*13+k),Yk=Y+(s%3)*.003;halfPiece(B,lp(F,a,j+.002,Yk),lp(F,a,j+.998,Yk),up,T/n*.995,.12,s);}
  logFinish(B,g);return true;}
/* ---- stairs: two stringer logs and split-log treads (same 10 steps and hitboxes as the plank stairs) ---- */
function logStairs(g){if(!LOGM.ready){steps(g,WOOD);return;}const B=logBatch(),up=new V3(0,1,0),run=1.8,n=10;
  for(let k=0;k<n;k++){const z=.9-run/n*(k+.5),top=(k+1)*.3;halfPiece(B,new V3(-.58,top,z),new V3(.58,top,z),up,.21,.13,k*11+3);}
  for(const x of[-.5,.5]){const a=new V3(x,-.05,1.0),b=new V3(x,2.82,-.95);logPiece(B,a,b,new V3(0,1,0),.17,x>0?5:9);}
  /* a post at the top to hold it */for(const x of[-.5,.5])logPiece(B,new V3(x,0,-.86),new V3(x,3.0,-.86),new V3(0,0,1),.16,x>0?2:4);
  logFinish(B,g);}
/* ---- bridges: the same arch as the plank bridges, built from split-log deck boards, log stringers, posts and rails ---- */
function logBridge(g,len){if(!LOGM.ready){archBridge(g,len,WOOD,WOOD_D,false);return;}const B=logBatch(),H=.42,W=1.3,y=z=>.14+H*Math.cos(Math.PI*z/len),up=new V3(0,1,0);
  const n=Math.round(len/.24);for(let k=0;k<n;k++){const z=-len/2+(k+.5)*len/n;halfPiece(B,new V3(-W/2,y(z)+.04+(k%3)*.003,z),new V3(W/2,y(z)+.04+(k%3)*.003,z),up,len/n*.99,.1,k*5+1);}
  const seg=8;for(const x of[-.42,.42]){for(let k=0;k<seg;k++){const z0=-len/2+k*len/seg,z1=z0+len/seg;logPiece(B,new V3(x,y(z0)-.12,z0-.02),new V3(x,y(z1)-.12,z1+.02),up,.16,k+(x>0?20:0));}}
  for(const x of[-W/2+.06,W/2-.06]){const posts=[];for(let z=-len/2+.15;z<=len/2-.1;z+=len/Math.round(len))posts.push(z);
    for(const z of posts)logPiece(B,new V3(x,y(z)-.02,z),new V3(x,y(z)+.72,z),new V3(0,0,1),.1,Math.round(z*10));
    for(let k=0;k<posts.length-1;k++){const z0=posts[k],z1=posts[k+1];logPiece(B,new V3(x,y(z0)+.64,z0-.04),new V3(x,y(z1)+.64,z1+.04),up,.09,k+40);}}
  for(const z of[-len/2+.12,len/2-.12])for(const x of[-W/2+.1,W/2-.1])logPiece(B,new V3(x,y(z)-1.4,z),new V3(x,y(z)-.05,z),new V3(0,0,1),.17,Math.round(x*10+z));
  logFinish(B,g);}
/* ---- connectors: log courses along the two open sides (down into the ground, like the plain walls), split-log floor tiles ---- */
function logFillWalls(S,g,TY,set){const B=logBatch(set||LOGM),d=LOG_D,base=S.levels[0]*WALL_H;if(!B.set.ready)return false;
  for(const u of[0,1]){/* the side as straight runs: a new log starts where it turns, and every 1.6 m to follow the planet */
    const V=S.vs,P=V.map(v=>S.at(u,v,1)),cut=[0];let from=0;for(let j=1;j<V.length-1;j++){const a=P[j].clone().sub(P[from]),b=P[j+1].clone().sub(P[j]);if(a.angleTo(b)>.1||P[j+1].distanceTo(P[from])>1.7){cut.push(j);from=j;}}cut.push(V.length-1);
    let Ymin=base;for(const v of V){const dd=S.at(u,v,0).normalize();Ymin=Math.min(Ymin,groundH(dd)-S.hAt(u,v,0)-.3);}
    for(let k=Math.floor((Ymin-base)/d);;k++){const Y=base+d/2+k*d;if(Y>TY-d*.3)break;
      for(let j=0;j+1<cut.length;j++){const v0=V[cut[j]],v1=V[cut[j+1]],a=S.at(u,v0,Y),b=S.at(u,v1,Y),L=a.distanceTo(b);if(L<.03)continue;const x=b.clone().sub(a).multiplyScalar(1/L),up=S.at(u,(v0+v1)/2,Y+.5).sub(S.at(u,(v0+v1)/2,Y)).normalize();
        /* a little overlap where it turns, so corners close */const ov=(i)=>{if(i<=0||i>=cut.length-1)return .03;const p=P[cut[i]],q=P[cut[i]].clone().sub(P[cut[i-1]]).angleTo(P[cut[i+1]].clone().sub(p));return .004+Math.min(d*.5,Math.tan(Math.min(1.5,q)/2)*d*.5);};
        a.addScaledVector(x,-ov(j));b.addScaledVector(x,ov(j+1));logPiece(B,a,b,up,d*1.14,k*5+j*3+u*17,d*.98);}}}
  logFinish(B,g);return true;}
/* one floor tile of split logs, cut to the connector's outline; along: the logs run across the gap, else along the lots' sides */
function logFillTile(S,a,b,G,Y,g,along){if(!LOGM.ready)return false;const B=logBatch(),n=5,x0=a*T,x1=x0+T,y0=b*T,y1=Math.min(G,y0+T),piece=(s0,t0,s1,t1,k)=>{if(Math.hypot(s1-s0,t1-t0)<.08)return;const A=S.base(s0,t0/G,Y),Bp=S.base(s1,t1/G,Y),up=S.base((s0+s1)/2,(t0+t1)/2/G,Y+.5).sub(S.base((s0+s1)/2,(t0+t1)/2/G,Y)).normalize(),jy=((a+k)%3)*.003;
      halfPiece(B,A.addScaledVector(up,jy),Bp.addScaledVector(up,jy),up,T/n*.99,.11,Math.abs(a*31+b*7+k));};
  for(let k=0;k<n;k++){if(along){const q=x0+(k+.5)*T/n;let st=null;for(let j=0;j<=20;j++){const t=y0+(y1-y0)*j/20,v=t/G,ok=q>=S.sL(v)&&q<=S.sR(v);if(ok&&st==null)st=t;if(st!=null&&(!ok||j===20)){piece(q,st,q,ok?t:t-(y1-y0)/20,k);st=null;}}}
    else{const t=y0+(k+.5)*T/n;if(t>G)break;const v=t/G,l=Math.max(x0,S.sL(v)),r=Math.min(x1,S.sR(v));if(r>l)piece(l,t,r,t,k);}}
  logFinish(B,g);return true;}
/* ---- sky bridges: split-log deck across the walkway, log rails on log posts ---- */
function logSky(P,side,up,g){if(!LOGM.ready)return false;const B=logBatch(),hw=SKY_W/2;let acc=0,next=0;const posts=[];
  for(let q=0;q<P.N;q++){const a=P.pts[q],b=P.pts[q+1],seg=a.distanceTo(b),n=Math.max(1,Math.round(seg/.24));
    for(let k=0;k<n;k++){const t=(k+.5)/n,c=a.clone().lerp(b,t),S=side[q].clone().lerp(side[q+1],t).normalize(),U=up[q].clone().lerp(up[q+1],t).normalize();
      halfPiece(B,c.clone().addScaledVector(S,-hw),c.clone().addScaledVector(U,(k%3)*.003).addScaledVector(S,hw),U,seg/n*.99,.11,q*9+k);}}
  for(let q=0;q<=P.N;q++){if(q)acc+=P.pts[q].distanceTo(P.pts[q-1]);if(acc<next&&q!==P.N)continue;next=acc+1.1;posts.push(q);}
  for(const s2 of[-1,1]){const pt=(q,h)=>P.pts[q].clone().addScaledVector(side[q],s2*(hw-.06)).addScaledVector(up[q],h);
    for(const q of posts)logPiece(B,pt(q,-.02),pt(q,.95),side[q],.1,q+(s2>0?50:0));
    for(let k=0;k<posts.length-1;k++){const q0=posts[k],q1=posts[k+1];for(const h of[.9,.48])logPiece(B,pt(q0,h),pt(q1,h),up[q0],h>.6?.09:.07,k*3+(h>.6?1:2)+(s2>0?60:0));}}
  /* two stringer logs under the deck */for(const s2 of[-.3,.3])for(let q=0;q<P.N;q++){const a=P.pts[q].clone().addScaledVector(side[q],s2).addScaledVector(up[q],-.2),b=P.pts[q+1].clone().addScaledVector(side[q+1],s2).addScaledVector(up[q+1],-.2);logPiece(B,a,b,up[q],.16,q+(s2>0?80:90));}
  logFinish(B,g);return true;}
