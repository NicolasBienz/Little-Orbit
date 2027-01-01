/* ---------- world state ---------- */
let cutaway=true,showAll=false,viewMode='down',lvl=0,theme='',curR=0;
/* how the world that's standing was made. BLT.walk: whole walls, every storey, as you see it walking. Behind the title it's made that way from the start (titleWalk, 13-loop), so nothing has
   to be made a second time when you land after Play; BLT.prev = the builder's view for when you stop walking */
/* ITMV: goes up whenever a thing is put down or taken away */var ITMV=0;
var BLT={st:null,walk:false,prev:null};function titleWalk(){BLT.prev={showAll,cutaway};showAll=true;cutaway=false;}
/* ---------- how tall a storey is ----------
   Every storey of a lot has a height of its own (a wall's Customize, 13zy-storeys): state.lots[id].fh = {storey: 1 or 2}, an index into STH; nothing = 3 m. prepLot carries it as F.fh.
   Never write l*3 or l*WALL_H for a place on a lot: SH(q,l) how tall storey l is, LY(q,l) how high its floor is over the lot, lvOf(q,y) which storey a height is on, UPH(w,u) from a wall's foot to the floor u storeys up. q = the lot's key, its record or its LF frame. */
var STH=[3,4,5];
function fhOf(q){return(typeof q==='string'?LF.get(q)||state&&state.lots[q]:q)?.fh;}
function SH(q,l){const f=fhOf(q);return f&&STH[f[l||0]|0]||WALL_H;}
function LY(q,l){l=l||0;const f=fhOf(q);if(!f)return l*WALL_H;let y=0;for(let k=0;k<l;k++)y+=STH[f[k]|0]||WALL_H;return l<0?l*WALL_H:y;}
function lvOf(q,y){const f=fhOf(q);if(!f)return Math.max(0,Math.floor(y/WALL_H));let l=0;for(let t=0;l<12;l++){t+=STH[f[l]|0]||WALL_H;if(y<t)break;}return l;}
function UPH(w,u){return LY(w.lot,(w.l||0)+u)-LY(w.lot,w.l);}
const maxLv=()=>5;/* storeys on every planet (the user's rule); the level buttons go one higher, for the roof */
const groups={lots:new THREE.Group(),walls:new THREE.Group(),floors:new THREE.Group(),items:new THREE.Group()};Object.values(groups).forEach(g=>scene.add(g));
const objs={lots:new Map(),walls:new Map(),floors:new Map(),items:new Map()};const anims=new Set(),LF=new Map();
const picks=new THREE.Group(),overlay=new THREE.Group();scene.add(overlay);
/* the fine floor grid (G): every floor tile split 3 x 3, on the level you're looking at. SUB is one small square */
const SUB=2/3,fineG=new THREE.Group();scene.add(fineG);
const fineMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.28}),fineTileMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7});
const wk=(lot,i,j,d,l)=>`${lot}|${d}|${i}|${j}|${l||0}`,fk=(lot,i,j,l)=>`${lot}|${i}|${j}|${l||0}`;
const RAD={dnalab:1.02,jukebox:.45,pdirt:.45,prock:.45,pbrick:.45,shorebridge:.9,mlampf:.3,mlampt:.2,mlampa:.4,clight:.25,cspot:.25,hoverboard:.55,chair:.35,wplant:.3,sofa2:1.25,statue:.85,stick:.3,pebble:.25,wreck:1.05,pine:.6,boulder:.7,bridge:.9,longbridge:.9,roadbridge:1.9,longroadbridge:1.9,stonebridge:1,neonbridge:.9,wheat:.92,sunflower:.92,telescope:.5,ndesk:.85,nchair:.6,nfiling:.45,ncoat:.35,nlamp:.3,nhydrant:.3,nbench:.8,nplant:.3,ntree:.5,carrot:.92,corn:.92,pumpkin:.92,potato:.92,strawberry:.92,tomato:.92,pepper:.92,lettuce:.92,onion:.92,apple:.95,banana:.95,cocoa:.95,chicken:.55,coop:.85,scarecrow:.55,hay:.65,bed:.95,table:.75,bench:.8,barrel:.4,campfire:.65,lantern:.35,well:.75,flowers:.85,
  vend:.6,sign:.5,pod:.95,desk:.8,plant:.35,lamp:.5,sofa:.9,rack:.6,holo:.6,palm:.7};
const radOf=t=>RAD[t]||.8;
const BOXG=new THREE.BoxGeometry(1,1,1);
/* a wall piece {lot, i, j, d, l} starts at grid point (i, j) and runs one tile in direction d: 0 along i, 1 along j, and the two diagonals
   2 (i+1, j+1) and 3 (i+1, j-1). wallP: the grid point t (0..1) of the way along; wallLen: its length in tiles; wallLocal: a grid point as
   [how far along 0..1, how far off it in tiles]; wallNrm: its sideways direction.
   A shorter piece has w.a and w.b (sixths of a tile, 0 and 6 when left out): it runs from a to b, and t 0..1 is along that part. A lower one has w.h (2 = half, 3 = a third as high): wallH is its height in metres.
   wallShut: does it close a room (full height, the whole piece)? wallStep: the key of the piece n further on, '' when the wall doesn't run on (shorter piece, other height) */
/* d 4: a piece of a curved wall (12wa3). i, j is the middle between its two ends (not on the grid), w.cv = [hx, hy: from there to its right end, how far this piece turns (radians, + to the side of ez; 0 = a straight bit), the whole
   curve's turn, which piece it is, of how many], w.cg = the name all pieces of one curve share. arcOf works out the arc, arcP(w, t, o) a point on it (past its ends it goes straight on), o tiles off to the side; arcDir which way it runs there */
const WALL_DIR=[[1,0],[0,1],[1,1],[1,-1],[0,0]],WALL_N=[[0,1],[1,0],[-Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,Math.SQRT1_2],[0,0]],ARC=new WeakMap();
function arcOf(w){let q=ARC.get(w);if(q&&q.i===w.i&&q.j===w.j&&q.cv===w.cv)return q;const[hx,hy,k]=w.cv,c=2*Math.hypot(hx,hy)||1e-6,a=Math.atan2(hy,hx)-k/2;q={i:w.i,j:w.j,cv:w.cv,x:w.i-hx,y:w.j-hy,a,k,r:k?c/2/Math.sin(k/2):0,L:k?c*(k/2)/Math.sin(k/2):c};ARC.set(w,q);return q;}
function arcP(w,t,o=0){const q=arcOf(w),u=Math.max(0,Math.min(1,t)),b=q.a+q.k*u,e=(t-u)*q.L,c=Math.cos(b),s=Math.sin(b);let x=q.x,y=q.y;if(q.k){x+=q.r*(s-Math.sin(q.a));y+=q.r*(Math.cos(q.a)-c);}else{x+=c*q.L*u;y+=s*q.L*u;}return[x+c*e-s*o,y+s*e+c*o];}
const arcDir=(w,t)=>{const q=arcOf(w),b=q.a+q.k*Math.max(0,Math.min(1,t));return[Math.cos(b),Math.sin(b)];};
function arcLocal(w,x,y){const q=arcOf(w);x-=q.x;y-=q.y;const c=Math.cos(q.a),s=Math.sin(q.a),u=x*c+y*s,v=y*c-x*s;if(!q.k)return[u/q.L,v];const g=Math.sign(q.r),d=Math.hypot(u,q.r-v),m=q.k/2;let b=Math.atan2(u*g,(q.r-v)*g)-m;b-=Math.PI*2*Math.round(b/Math.PI/2);return[(b+m)/q.k,q.r-g*d];}
const wallA=w=>(w.a||0)/6,wallB=w=>w.b==null?1:w.b/6,wallPart=w=>w.a>0||w.b<6,wallH=w=>w.h?WALL_H/w.h:SH(w.lot,w.l),wallShut=w=>!w.h&&!wallPart(w)&&!isFence(w);
const wallP=(w,t)=>{if(w.d===4)return arcP(w,t);const D=WALL_DIR[w.d||0];if(wallPart(w))t=wallA(w)+(wallB(w)-wallA(w))*t;return[w.i+D[0]*t,w.j+D[1]*t];},wallLen=w=>w.d===4?arcOf(w).L:(w.d>1?Math.SQRT2:1)*(wallPart(w)?wallB(w)-wallA(w):1);
const wallLocal=(w,gi,gj)=>{if(w.d===4)return arcLocal(w,gi,gj);const D=WALL_DIR[w.d||0],N=WALL_N[w.d||0],x=gi-w.i,y=gj-w.j,t=(x*D[0]+y*D[1])/(w.d>1?2:1);return[wallPart(w)?(t-wallA(w))/(wallB(w)-wallA(w)):t,x*N[0]+y*N[1]];};
const wallNrm=(F,w)=>{let N=WALL_N[w.d||0];if(w.d===4){const D=arcDir(w,.5);N=[-D[1],D[0]];}return F.ex.clone().multiplyScalar(N[0]).addScaledVector(F.ez,N[1]);};
/* wall pieces are boxes in lot space bent onto the lot, so they meet cleanly at every corner */
function wallGeo(F,w,t0,t1,y0,y1,th,ext){
  const cv=w.d===4,g=cv?new THREE.BoxGeometry(1,1,1,Math.max(1,Math.ceil(Math.abs(w.cv[2])*(t1-t0)/.13)),1,1):BOXG.clone(),P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,v=new V3(),e0=t0===0&&!(cv&&w.cv[4])?ext:0,e1=t1===1&&!(cv&&w.cv[4]<w.cv[5]-1)?ext:0,s=w.d===1?-1:1,N2=WALL_N[w.d||0],ln=wallLen(w)*T,base=LY(w.lot,w.l);
  for(let k=0;k<P.count;k++){const px=P.getX(k),t=px<-.499?t0-e0/ln:px>.499?t1+e1/ln:t0+(t1-t0)*(px+.5),off=s*P.getZ(k)*th/T,Y=P.getY(k)<0?y0:y1;
    /* texture coordinates from where the corner really is on the wall, so a piece cut around a door or window looks exactly like the same patch of a whole wall */
    const nx=Math.abs(N.getX(k)),ny=Math.abs(N.getY(k));if(nx>.5)UV.setXY(k,P.getZ(k)*th/T+.5,(Y-base)/WALL_H);else if(ny>.5)UV.setXY(k,t,P.getZ(k)*th/T+.5);else UV.setXY(k,N.getZ(k)>0?t:1-t,(Y-base)/WALL_H);
    const q=cv?arcP(w,t,off):wallP(w,t);lp(F,q[0]+N2[0]*off,q[1]+N2[1]*off,Y,v);P.setXYZ(k,v.x,v.y,v.z);}
  g.computeVertexNormals();g.computeBoundingSphere();return g;}
const edgeEnds=w=>[wallP(w,0),wallP(w,1)];
function winFrameAt(rec){const F=LF.get(rec.lot),L=LY(rec.lot,rec.l),at=t=>wallP(rec,t),m=at(.5);
  const pA=lp(F,...at(0),L),pB=lp(F,...at(1),L),pM=lp(F,...m,L),up=lotUp(F,m[0],m[1],L),x=pB.clone().sub(pA);x.addScaledVector(up,-x.dot(up)).normalize();
  const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,new V3().crossVectors(x,up)));g.position.copy(pM);return g;}
/* a window's own size and place on its wall: w, h, x (from the middle of its wall piece, metres) and y (sill). It can be stretched over the
   pieces next to it, as far as the wall runs on straight with no door or other window in the way */
const WIN_MIN=.35,WIN_REACH=6;
function wallStep(rec,n){const D=WALL_DIR[rec.d||0],k=wk(rec.lot,rec.i+n*D[0],rec.j+n*D[1],rec.d,rec.l);if(!n)return k;if(rec.d===4)return'';if(n>0?rec.b<6:rec.a>0)return'';const w=state.walls[k];return w&&((n>0?w.a>0:w.b<6)||(w.h||1)!==(rec.h||1))?'':k;}
/* A window pulled up past the ceiling goes on through the storeys above, as far as there are walls over it (a 6 or 9 m high room). It belongs to its lowest wall piece; every storey's wall draws its own part of it (winParts), so that storeys can be hidden and cut low as always.
   winTalls: all of them. winBelow(rec): those that come up from below into this piece, [its wall, the window, storeys down, pieces along]. winUpOk: can this piece carry on a window from below (self: that window) */
const WIN_UP=4;let WTL=null,WTLs=null;
function winTalls(){const W=state.windows;if(!W)return[];if(WTL&&WTLs===W)return WTL;WTL=[];WTLs=W;Promise.resolve().then(()=>{WTL=null;});for(const k in W){const v=W[k];if(v.h==null)continue;const r=state.walls[k];if(r&&r.d!==4&&!r.h&&(v.y??WIN_BY[v.type]?.y0??0)+v.h>SH(r.lot,r.l)-.09)WTL.push([r,v]);}return WTL;}
function winBelow(rec){const o=[];if(rec.d===4)return o;for(const[r,v]of winTalls()){const u=(rec.l||0)-(r.l||0);if(r.lot!==rec.lot||(r.d||0)!==(rec.d||0)||u<1||u>WIN_UP)continue;const D=WALL_DIR[r.d||0],n=D[0]?(rec.i-r.i)*D[0]:(rec.j-r.j)*D[1];if(Math.abs(n)>WIN_REACH||rec.i!==r.i+n*D[0]||rec.j!==r.j+n*D[1])continue;o.push([r,v,u,n]);}return o;}
function winUpOk(w,rec,self){if(!w||w.bp||w.h||isFence(w)||(w.a||0)!==(rec.a||0)||(w.b??6)!==(rec.b??6))return false;const k=wk(w.lot,w.i,w.j,w.d,w.l);if(doorsOn(k)||state.windows?.[k])return false;const T1=T*wallLen(rec);return!winBelow(w).some(([r,v,u,n])=>{if(v===self)return false;const hw=(v.w??WIN_BY[v.type].w)/2,x=v.x||0,q=n*T1;return(v.y??0)+v.h>UPH(r,u)&&x+hw>q-T1/2&&x-hw<q+T1/2;});}
const winOver=(rec,n,u)=>{const D=WALL_DIR[rec.d||0];return state.walls[wk(rec.lot,rec.i+n*D[0],rec.j+n*D[1],rec.d,(rec.l||0)+u)];};
/* how high a window as wide as f can go, metres over this floor: also not in front of a floor that somebody can stand on */
function winTop(rec,win,f){const t0=wallH(rec)-.1;if(rec.d===4||rec.h)return t0;const T1=T*wallLen(rec),n0=Math.floor((f.x-f.w/2)/T1+.5+1e-3),n1=Math.floor((f.x+f.w/2)/T1+.5-1e-3);let u=0;up:while(u<WIN_UP){for(let n=n0;n<=n1;n++){const w=winOver(rec,n,u+1);if(!winUpOk(w,rec,win))break up;const a=wallP(w,.5),b=wallP(w,.52),z=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(const s of[-.3,.3]){const i=Math.floor(a[0]-(b[1]-a[1])/z*s),j=Math.floor(a[1]+(b[0]-a[0])/z*s);if(state.floors[fk(w.lot,i,j,w.l)]||state.floors[fk(w.lot,i,j,w.l-1)+'|c'])break up;}}u++;}return u?UPH(rec,u+1)-.1:t0;}
function winRoom(rec,self){const T1=T*wallLen(rec),up=(rec.l||0)>0&&winTalls().length,side=s=>{let n=0;while(n<WIN_REACH){const k=wallStep(rec,s*(n+1)),w=state.walls[k];if(!w||w.bp||doorsOn(k)||state.windows?.[k]||up&&!winUpOk(w,w,self))break;n++;}return T1/2+n*T1-.08;};return[-side(-1),side(1)];}
function winFit(rec,win){const def=WIN_BY[win.type];let[lo,hi]=win.w==null&&!win.x?[-T/2*wallLen(rec),T/2*wallLen(rec)]:winRoom(rec,win),top=wallH(rec)-.1,U=0;if(win.h!=null&&rec.d!==4&&!rec.h){const H1=(win.y??def.y0)+win.h;while(U<WIN_UP&&H1>UPH(rec,U+1)-.1+.01&&winUpOk(winOver(rec,0,U+1),rec,win)){U++;if(win.w!=null||win.x){const q=winRoom(winOver(rec,0,U),win);lo=Math.max(lo,q[0]);hi=Math.min(hi,q[1]);}}if(U)top=UPH(rec,U+1)-.1;}
  const w=Math.max(WIN_MIN,Math.min(win.w??def.w,hi-lo,rec.d===4&&rec.cv[2]?Math.sqrt(.6*Math.abs(arcOf(rec).r)*T):99/* on a curve it stays flat: not so wide that it stands out of the wall */)),h=Math.max(WIN_MIN,Math.min(win.h??def.h,top-.13)),
    x=rec.d===4?0:Math.min(hi-w/2,Math.max(lo+w/2,win.x||0)),y=Math.min(top-h,Math.max(.13,win.y??def.y0));return{def,w,h,x,y,lo,hi,top,U};}
/* the openings in one wall piece: its own window's and those of stretched windows next to it, as [t0, t1, y0, y1, own] */
function winHoles(rec){const o=[],T1=T*wallLen(rec);if(!state.windows)return o;const add=(n,win,r)=>{const f=winFit(r,win),c=n+.5+f.x/T1,t0=c-f.w/2/T1,t1=c+f.w/2/T1;if(t1>1e-3&&t0<1-1e-3)o.push([Math.max(0,t0),Math.min(1,t1),f.y,f.U?Math.min(SH(rec.lot,rec.l),f.y+f.h):f.y+f.h,n===0,...(f.U?[f.y+f.h]:[])]);};
  for(const q of winUps(rec))o.push([q.t0,q.t1,q.y0,q.y1,false]);
  const k0=wallStep(rec,0);if(state.windows[k0])add(0,state.windows[k0],rec);
  for(const s of[-1,1])for(let n=1;n<=WIN_REACH;n++){const k=wallStep(rec,s*n),r=state.walls[k];if(!r||doorsOn(k))break;const win=state.windows[k];if(win){if(win.w!=null||win.x)add(s*n,win,r);break;}}return o;}
/* the parts of windows from below in this piece: where, and (n 0: its own column) the window itself, to draw this storey's part of it */
function winUps(rec){const o=[];if(!(rec.l>0)||rec.h)return o;const T1=T*wallLen(rec);for(const[r,v,u,n]of winBelow(rec)){const f=winFit(r,v);if(f.U<u)continue;const c=.5-n+f.x/T1,t0=c-f.w/2/T1,t1=c+f.w/2/T1,y0=Math.max(0,f.y-UPH(r,u)),y1=Math.min(SH(rec.lot,rec.l),f.y+f.h-UPH(r,u));if(t1>1e-3&&t0<1-1e-3&&y1>.01)o.push({t0:Math.max(0,t0),t1:Math.min(1,t1),y0,y1,r,v,u,n});}return o;}
function winParts(rec,g,mat){for(const q of winUps(rec))if(!q.n&&WIN_BY[q.v.type])g.add(makeWindow(q.r,q.v.type,wk(q.r.lot,q.r.i,q.r.j,q.r.d,q.r.l),q.v,mat,q.u));}
/* only what lies between two heights (y of g) of everything in g */
function sliceY(g,y0,y1){g.updateMatrixWorld(true);const iv=g.matrixWorld.clone().invert(),out=[];g.traverse(m=>{if(!m.isMesh)return;const G=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(iv.clone().multiply(m.matrixWorld)),A=Object.entries(G.attributes),P=G.attributes.position,V=A.map(()=>[]),flip=m.matrixWorld.determinant()*g.matrixWorld.determinant()<0;
    const at=(a,i)=>{const r=[];for(let k=0;k<a.itemSize;k++)r.push(a.getComponent(i,k));return r;},cut=(L,y,s)=>{const o=[];for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],da=(a.y-y)*s,db=(b.y-y)*s;if(da>=0)o.push(a);if(da>=0!==db>=0){const t=da/(da-db);o.push({y,v:a.v.map((c,k)=>c.map((x,q)=>x+(b.v[k][q]-x)*t))});}}return o;};
    for(let i=0;i<P.count;i+=3){let L=[0,1,2].map(k=>({y:P.getY(i+k),v:A.map(([,a])=>at(a,i+k))}));const lo=Math.min(L[0].y,L[1].y,L[2].y),hi=Math.max(L[0].y,L[1].y,L[2].y);if(hi<=y0||lo>=y1)continue;if(lo<y0)L=cut(L,y0,1);if(hi>y1)L=cut(L,y1,-1);for(let k=1;k+1<L.length;k++)for(const p of flip?[L[0],L[k+1],L[k]]:[L[0],L[k],L[k+1]])A.forEach((_,q)=>V[q].push(...p.v[q]));}
    G.dispose();if(!V[A.findIndex(a=>a[0]==='position')].length)return;const N=new THREE.BufferGeometry();A.forEach(([n,a],q)=>N.setAttribute(n,new THREE.Float32BufferAttribute(V[q],a.itemSize)));const o=new THREE.Mesh(N,m.material);Object.assign(o.userData,m.userData,{own:1});o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;o.renderOrder=m.renderOrder;o.layers.mask=m.layers.mask;out.push(o);if(m.userData.own)m.geometry.dispose();});g.clear();for(const o of out)g.add(o);return g;}
/* redraw a wall piece and the ones a stretched window can reach */
function wallRedraw(key){WTL=null;const rec=state.walls[key];if(!rec){removeObj('walls',key);return;}for(let n=-WIN_REACH;n<=WIN_REACH;n++){const k=wallStep(rec,n);if(n&&!state.walls[k])continue;removeObj('walls',k);addObj('walls',k,state.walls[k]);}
  /* and those above, where what comes up from below isn't what they were made with */for(let u=1;u<=WIN_UP;u++)for(let n=-WIN_REACH;n<=WIN_REACH;n++){const w=winOver(rec,n,u);if(!w)continue;const k=wk(w.lot,w.i,w.j,w.d,w.l),o=objs.walls.get(k);if(o&&(o.userData.wup||'')!==wupOf(w)){removeObj('walls',k);addObj('walls',k,w);}}}
const wupOf=w=>w.l>0&&winTalls().length?winUps(w).map(q=>JSON.stringify([q.v,q.t0,q.t1,q.y0,q.y1,q.n])).join():'';
/* a window in its wall: drawn for its size, its place's thickness and curve (12w41: winModel), standing as far open as its record says. part: only that storey's slice */
var WIN_AIM=new THREE.MeshBasicMaterial({visible:false});WIN_AIM.userData.noInk=1;
function makeWindow(rec,type,key,wrec,bodyMat,part){const def=WIN_BY[type],g=winFrameAt(rec),f=wrec?winFit(rec,wrec):{w:def.w,h:def.h,x:0,y:def.y0};
  const kit=WL.by[rec.style],dp=(/^log/.test(rec.style)?.30:kit?.17+2*(kit.dep||0):.17)/2;let sg=0;/* a curved wall: how far its ends lie behind (or before) the window's plane */if(rec.d===4){const F=LF.get(rec.lot),v=lp(F,...wallP(rec,Math.max(0,.5-f.w/2/(T*wallLen(rec)))),LY(rec.lot,rec.l));g.updateMatrixWorld(true);sg=g.worldToLocal(v).z;}
  const q=wallIns(rec,g.quaternion),fl=q[0]&&!q[1],A=dp+Math.max(0,sg),B=dp+Math.max(0,-sg),U=f.U||0,m=WL.mini?winFar(def,wrec,f):winModel(def,wrec,f,fl?[B,-A,Math.abs(sg)]:[A,-B,Math.abs(sg)],U);if(U&&!WL.mini)winSlice(m,part?UPH(rec,part)-f.y:-99,part<U?UPH(rec,part+1)-f.y:99);
  m.position.set(f.x,f.y,0);/* its outside (shutters, sill) looks out of the room */if(fl)m.rotation.y=Math.PI;m.userData.fit=f;if(wrec&&!U){const a=WINA.get(key)||winGoal(wrec);if(a[0]||a[1])winPose(m,a[0],a[1]);}g.add(m);/* open, there's still something to point at */if(key&&wrec&&!wrec.bp&&!rec.bp&&!U&&!WL.mini&&bodyMat){const o=new THREE.Mesh(BOXG,WIN_AIM);o.scale.set(f.w-.02,f.h-.02,.01);o.position.set(f.x,f.y+f.h/2,0);o.castShadow=false;g.add(o);}
  /* one that isn't square: the opening's corners are filled with wall */if(bodyMat&&def.shape&&def.shape!=='rect'){const o=new THREE.Shape([[f.w/2,0],[f.w/2,f.h],[-f.w/2,f.h],[-f.w/2,0]].map(p=>new THREE.Vector2(...p)));o.holes.push(new THREE.Path(winOutline(def,f.w,f.h).map(p=>new THREE.Vector2(p[0]*.9995,f.h/2+(p[1]-f.h/2)*.9995))));
    const eg=new THREE.ExtrudeGeometry(o,{depth:.16,bevelEnabled:false});{const P=eg.attributes.position,UV=eg.attributes.uv;for(let k=0;k<P.count;k++)UV.setXY(k,.5+(P.getX(k)+f.x)/(T*wallLen(rec)),(f.y+P.getY(k))/WALL_H);}eg.translate(0,0,-.08);const c=new THREE.Mesh(eg,bodyMat);c.userData.own=1;const G=new THREE.Group();G.add(c);if(U)sliceY(G,part?UPH(rec,part)-f.y:-99,part<U?UPH(rec,part+1)-f.y:99);G.position.set(f.x,f.y,0);g.add(G);}
  Object.assign(g.userData,{kind:'windows',key,l:(rec.l||0)+(part||0)});return g;}
/* a door in its place on the wall (h: how tall the wall is drawn, less when it's cut away). The door stands in a frame of reference with x along the wall, y up from this
   storey's floor and z out of the wall; hinge is only a spring that says how far open it is (11 swings it) */
function doorFrameAt(rec,x=0){const F=LF.get(rec.lot),L=LY(rec.lot,rec.l),T1=T*wallLen(rec),m=wallP(rec,.5+x/T1),dt=rec.d===4?.1:0,pA=lp(F,...wallP(rec,dt?.5+x/T1-dt:0),L),pB=lp(F,...wallP(rec,dt?.5+x/T1+dt:1),L),up=lotUp(F,m[0],m[1],L),ax=pB.clone().sub(pA);ax.addScaledVector(up,-ax.dot(up)).normalize();
  const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax,up,new V3().crossVectors(ax,up)));g.position.copy(lp(F,...m,L));return g;}
function makeDoor(rec,type,h,key,drec){const def=DOOR_BY[type],g=doorFrameAt(rec,(drec&&drec.x)||0),hinge=new THREE.Group();Object.assign(g.userData,{kind:'doors',key,l:rec.l||0,hinge});if(!def){g.add(hinge);return g;}
  const log=rec.style==='log',m=doorModel(def,drec||{},def.gate?.17:log?.30:WL.by[rec.style]?.17+2*WL.by[rec.style].dep:.17,rec.style),t=new THREE.Group();t.add(hinge,m);g.add(t);if(drec&&drec.turn)t.rotation.y=Math.PI;if(drec&&drec.flip)t.scale.x=-1;
  if(h<def.h&&!def.gate)doorCut(m,h);const pose=m.userData.pose;hinge.userData.pose=k=>pose(Math.abs(k),k<0?-1:1);hinge.userData.slow=def.slow;if(key&&openDoors.has(key)){const s=doorSide.get(key)||-1;hinge.rotation.y=s*1.35;hinge.userData.pose(s);}return g;}
/* a wall is "inside" when there's a closed room on both sides of it */
let roomCache=new Map();
/* "far walls" (the user's rule): of every building only its two far sides, seen from the camera, stay up; all its other walls, inside ones too, are cut low. A side = the
   farthest wall of each column (walls along i) or row (walls along j) of tiles, so stepped houses keep their whole back; a diagonal wall counts when it's the farthest both ways.
   sg remembers which way each building is seen, so it doesn't flicker when you look at it nearly square on */
const cv2=v=>(v+1e-7).toFixed(2);
const FARW={up:new Set(),t:-1,n:-1,w:null,sg:new Map()};
function farWalls(){const W=state.walls,ks=Object.keys(W),now=performance.now();if(FARW.w===W&&FARW.n===ks.length&&now-FARW.t<120)return FARW.up;FARW.w=W;FARW.n=ks.length;FARW.t=now;const up=FARW.up=new Set(),pa=new Map(),
  root=x=>{while(pa.get(x)!==x){pa.set(x,pa.get(pa.get(x)));x=pa.get(x);}return x;},L=ks.filter(k=>(W[k].l||0)===lvl);
  for(const k of L){const w=W[k],e=wallP(w,1),s=wallP(w,0),a=w.lot+'|'+s.map(cv2),b=w.lot+'|'+e.map(cv2);for(const x of[a,b])if(!pa.has(x))pa.set(x,x);pa.set(root(a),root(b));if(w.cg){const c=w.lot+'~'+w.cg;if(!pa.has(c))pa.set(c,c);pa.set(root(a),root(c));}}
  const G=new Map();for(const k of L){const w=W[k],s=wallP(w,0),r=root(w.lot+'|'+s.map(cv2));(G.get(r)||G.set(r,[]).get(r)).push(k);}
  for(const g of G.values()){const F=LF.get(W[g[0]].lot);if(!F)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const M=g.map(k=>{const q=wallP(W[k],.5);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);return q;});
    const v=camera.position.clone().sub(lp(F,(x0+x1)/2,(z0+z1)/2,LY(F,lvl))),look=farLook(),cx=Math.abs(v.dot(F.ex))>(x1-x0)/2*T?v.dot(F.ex):-look.dot(F.ex),cz=Math.abs(v.dot(F.ez))>(z1-z0)/2*T?v.dot(F.ez):-look.dot(F.ez),n=Math.hypot(cx,cz)||1,id=W[g[0]].lot+'|'+x0+'|'+z0,o=FARW.sg.get(id),side=(c,p)=>p&&Math.abs(c/n)<.07?p:c>0?1:-1,sx=side(cx,o&&o[0]),sz=side(cz,o&&o[1]);FARW.sg.set(id,[sx,sz]);
    const col=new Map(),row=new Map(),put=(m,c,d)=>{if(!m.has(c)||m.get(c)<d)m.set(c,d);},at=i=>{const w=W[g[i]],d=w.d||0;return{d,c:d===1||d===4?null:w.i,r:d===0||d===4?null:d===3?w.j-1:w.j,fz:-sz*M[i][1],fx:-sx*M[i][0]};};
    g.forEach((k,i)=>{const a=at(i);if(a.c!==null)put(col,a.c,a.fz);if(a.r!==null)put(row,a.r,a.fx);});
    g.forEach((k,i)=>{const a=at(i);if(a.d===4){/* a curve: its far half stands */if((M[i][0]-(x0+x1)/2)*cx+(M[i][1]-(z0+z1)/2)*cz<=.01)up.add(k);return;}if((a.c===null||a.fz>=col.get(a.c)-.01)&&(a.r===null||a.fx>=row.get(a.r)-.01))up.add(k);});}
  farClear(up,L);if(FARW.sg.size>400)FARW.sg.clear();return up;}
/* which way the camera looks, flat along the ground: it decides on an axis along which the camera stands inside the building's own length (over a yard or a big house; its place against the middle
   then says nothing about what's near, and the wall in front of you stayed up) */
function farLook(){const e=camera.matrixWorld.elements,U=camera.position.clone().normalize(),d=new V3(-e[8],-e[9],-e[10]).addScaledVector(new V3(e[4],e[5],e[6]),.8);return d.addScaledVector(U,-d.dot(U)).normalize();}
/* the raised view on lots: whatever else, no wall stands between the camera and you */
function farClear(up,L){if(!fp||!LOTCAM.on)return;const U=fp.up||fp.p,A=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(U,.5),D=camera.position.clone().sub(A),h=D.dot(U),cr=new V3().crossVectors(D,U).normalize(),done=new Map();
  for(const k of L){if(!up.has(k))continue;const w=state.walls[k],F=LF.get(w.lot);if(!F)continue;let q=done.get(w.lot);if(!q){const O=lp(F,0,0,LY(F,lvl)),pt=(v,o)=>{const e=v.clone().addScaledVector(cr,o).sub(O);return[e.dot(F.ex)/T,e.dot(F.ez)/T];};q=[-.45,0,.45].map(o=>[pt(A,o),pt(camera.position,o)]);done.set(w.lot,q);}
    const a=wallP(w,0),b=wallP(w,1);for(const[p,c]of q){const dx=c[0]-p[0],dy=c[1]-p[1],ex=b[0]-a[0],ey=b[1]-a[1],m=dx*ey-dy*ex;if(Math.abs(m)<1e-9)continue;const t=((a[0]-p[0])*ey-(a[1]-p[1])*ex)/m,s=((a[0]-p[0])*dy-(a[1]-p[1])*dx)/m;if(t>0&&t<1&&s>=0&&s<=1&&t*h+.5<wallH(w)){up.delete(k);break;}}}}
function nearSide(rec){const k=wk(rec.lot,rec.i,rec.j,rec.d,rec.l);return !!state.walls[k]&&!farWalls().has(k);}
const wallCut=rec=>cutaway&&!(GRIP&&GRIP.tall&&GRIP.tall(rec))&&(rec.l||0)===lvl&&(viewMode==='down'||nearSide(rec));
/* follow the camera: re-cut only the walls whose side changed */
let wallCutT=0;function wallCutStep(dt){if((fp&&!LOTCAM.on)||viewMode!=='up')return;if((wallCutT-=dt)>0)return;wallCutT=.15;
  for(const[k,w]of Object.entries(state.walls)){if((w.l||0)!==lvl)continue;const o=objs.walls.get(k);/* against how it was really built */if(o&&!!o.userData.cutLow!==!!wallCut(w)){removeObj('walls',k);addObj('walls',k,w);}}}
function makeWall(rec,gm){
  const F=LF.get(rec.lot),L=LY(rec.lot,rec.l),low=wallCut(rec),h=low?.7:wallH(rec),M=WMATS[rec.style]||WMATS.log,g=new THREE.Group();g.userData.cutLow=low;
  const key=wk(rec.lot,rec.i,rec.j,rec.d,rec.l),door=gm?null:state.doors[key];
  const LOGW=!gm&&rec.style==='log'&&LOGC.ready,rects=[];/* the Log cabin wall: cartoon logs (12b) */
  const part=(t0,t1,y0,y1,th,m)=>{if(LOGW){if(m===M.body){rects.push([t0,t1,L+y0,L+y1]);return;}if(m===M.bot)return;if(m===M.top&&y0>=h-.08)return;}/* the wall ends inside its top edge: two faces at one height flickered on walls cut low */if(m===M.body&&y1>h-1e-3)y1=h-.006;const o=new THREE.Mesh(wallGeo(F,rec,t0,t1,L+y0,L+y1,th,th/2+.01),m);o.userData.own=1;g.add(o);};
  /* windows and doors cut their openings out of it: [t0, t1, y0, y1]. Cut-away walls stay low; only door openings show in them. A door may belong to a neighbouring piece (12w4) */
  const DH=(!gm&&doorsOn(key)||[]).map(q=>[q.t0,q.t1,0,Math.min(q.h,h)]),HO=[...DH,...(!gm&&!low?winHoles(rec):[])];
  /* the storey above lies 4 cm higher than the wall is tall: a strip along the top closes the gap (inside the floor, 6 mm under its top, or it drew a line across the floor upstairs) (daylight came in all round a dark room) */
  if(!gm&&!low&&!rec.h){let a=0;const S=[];for(const q of HO.filter(q=>q[3]>h-1e-3).sort((p,q)=>p[0]-q[0])){if(q[0]>a)S.push([a,q[0]]);a=Math.max(a,q[1]);}if(a<1)S.push([a,1]);for(const[t0,t1]of S){const o=new THREE.Mesh(wallGeo(F,rec,t0,t1,L+h-.05,L+h+.034,.19,.1),M.top||M.body);o.userData.own=1;g.add(o);}}
  if(HO.length){const ts=[...new Set([0,1,...HO.flatMap(q=>[q[0],q[1]])])].sort((a,b)=>a-b);
    for(let k=0;k+1<ts.length;k++){const a=ts[k],b=ts[k+1];if(b-a<1e-4)continue;let y=0,dr=false;for(const q of HO.filter(q=>q[0]<(a+b)/2&&q[1]>(a+b)/2).sort((p,q)=>p[2]-q[2])){if(q[2]>y)part(a,b,y,q[2],.16,M.body);if(!q[2])dr=true;y=Math.max(y,q[3]);}if(y<h-1e-3)part(a,b,y,h,.16,M.body);if(!dr)part(a,b,.01,.11,.2,M.bot);if((!dr||!low)&&y<h-1e-3)part(a,b,h-.07,h,.2,M.top);}
    const win=state.windows?.[key];if(win&&!DH.length&&!low&&WIN_BY[win.type])g.add(makeWindow(rec,win.type,key,win,M.body,0));if(!gm&&!low){winParts(rec,g,M.body);g.userData.wup=wupOf(rec);}
    if(door&&DOOR_BY[door.type]){const dg=makeDoor(rec,door.type,h,key,door);if(door.bp&&!rec.bp)blueprintify(dg,door.bp);g.add(dg);}
    if(LOGW)logWallRects(rec,F,rects,g,HO.map(q=>q.slice(0,4)));return g;}
  part(0,1,0,h,.16,gm||M.body);part(0,1,.01,.11,.2,gm||M.bot);part(0,1,h-.07,h,.2,gm||M.top);
  if(LOGW)logWallRects(rec,F,rects,g,null);
  return g;}
/* like the Sims: a floor tile right above stairs (or a ceiling over them) is left out, so there's a hole to climb through */
const isStair=r=>!!r&&!!ITEM_BY[r.type]?.stairs;
function overStairs(rec){if(!rec?.lot)return false;const l=rec.l||0;return rec.ceil?isStair(state.items[fk(rec.lot,rec.i,rec.j,l)]):l>0&&isStair(state.items[fk(rec.lot,rec.i,rec.j,l-1)]);}
/* a spiral stair in the middle of a round tower (12w-lot-grid: towerMid) stands off the tiles, its i and j have a fraction: its square is cut out of the tiles round it.
   midHoles = what is cut out of this tile, [x0,y0,x1,y1] in the tile; offHole = is this spot in it */
const midStair=r=>r.type==='spiral'&&(r.i%1!==0||r.j%1!==0),stT=(r,v)=>r.type==='spiral'?Math.floor(v+.5):v;
function midHoles(rec){if(!rec?.lot)return null;const l=(rec.l||0)-(rec.ceil?0:1);if(l<0)return null;let o=null;for(const it of itemsOf('stairs',isStair))if(it.lot===rec.lot&&(it.l||0)===l&&midStair(it)&&Math.abs(it.i-rec.i)<1&&Math.abs(it.j-rec.j)<1)(o||(o=[])).push([Math.max(0,it.i-rec.i),Math.max(0,it.j-rec.j),Math.min(1,it.i-rec.i+1),Math.min(1,it.j-rec.j+1)]);return o;}
function offHole(f,g){const H=midHoles(f),x=g.gi-f.i,y=g.gj-f.j;return!!H&&H.some(h=>x>h[0]&&x<h[2]&&y>h[1]&&y<h[3]);}
/* a flat shape (uv 0..1 over its tile) without the rectangles H */
function cutHoles(geo,H){const P=geo.attributes.position,U=geo.attributes.uv,X=geo.index?geo.index.array:Array.from({length:P.count},(_,i)=>i);let L=[];const V=i=>[U.getX(i),U.getY(i),P.getX(i),P.getY(i),P.getZ(i)];for(let t=0;t<X.length;t+=3)L.push([V(X[t]),V(X[t+1]),V(X[t+2])]);
  /* the part of polygon p where s * (its coordinate a - v) is above 0 */const half=(p,a,v,s)=>{const o=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],da=s*(A[a]-v),db=s*(B[a]-v);if(da>=-1e-7)o.push(A);if((da>1e-7&&db<-1e-7)||(da<-1e-7&&db>1e-7)){const t=da/(da-db);o.push(A.map((q,k)=>q+(B[k]-q)*t));}}return o.length>2?o:null;};
  for(const[x0,y0,x1,y1]of H){const N=[];for(const p of L){const a=half(p,0,x0,-1),r=half(p,0,x0,1),b=r&&half(r,0,x1,1),m=r&&half(r,0,x1,-1),c=m&&half(m,1,y0,-1),d=m&&half(m,1,y1,1);for(const q of[a,b,c,d])if(q)N.push(q);}L=N;}
  const pos=[],uv=[],ix=[],at=new Map();for(const p of L){const n=p.map(v=>{const k=v[0].toFixed(5)+','+v[1].toFixed(5);let i=at.get(k);if(i===undefined){i=pos.length/3;at.set(k,i);pos.push(v[2],v[3],v[4]);uv.push(v[0],v[1]);}return i;});for(let i=2;i<n.length;i++)if(n[0]!==n[i-1]&&n[i-1]!==n[i]&&n[0]!==n[i]){const[A,B,C]=[p[0],p[i-1],p[i]];if(Math.abs((B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]))>1e-7)ix.push(n[0],n[i-1],n[i]);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();geo.dispose();return g;}
function refreshHole(key){const[lot,i,j,l]=key.split('|'),K=[];for(const a of new Set([Math.floor(+i),Math.ceil(+i)]))for(const b of new Set([Math.floor(+j),Math.ceil(+j)]))K.push(fk(lot,a,b,+l+1),fk(lot,a,b,+l)+'|c');for(const k of K)if(state.floors[k]&&objs.floors.has(k)){removeObj('floors',k);addObj('floors',k,state.floors[k]);}}
/* a floor tile with a diagonal wall across it: only the half inside the room is laid (rooms on its own storey, or the one below for a roof) */
function floorHalf(rec){const cf=floorArc(rec);if(cf)return cf;const l=rec.l||0,L=rec.ceil?[l]:[l,l-1];for(const q of L){if(q<0)continue;const D=[2,3].filter(d=>state.walls[wk(rec.lot,rec.i,d===3?rec.j+1:rec.j,d,q)]);if(D.length!==1)continue;const S=roomTris(rec.lot,q),a=S.has(rec.i+','+rec.j+',0'),b=S.has(rec.i+','+rec.j+',2');if(a!==b)return{d:D[0],top:a};}return null;}
function halfGeo(F,i,j,Y,H){const C=H.d===2?(H.top?[[0,0],[1,0],[1,1]]:[[0,0],[1,1],[0,1]]):(H.top?[[0,0],[1,0],[0,1]]:[[1,0],[1,1],[0,1]]),pos=[],uv=[];for(const k of[0,2,1]){const[u,v]=C[k],p=lp(F,i+u,j+v,Y);pos.push(p.x,p.y,p.z);uv.push(u,v);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex([0,1,2]);g.computeVertexNormals();return g;}
function makeFloor(rec){if(overStairs(rec)){const g=new THREE.Group();g.userData.hole=1;return g;}const HF=floorHalf(rec);if(HF){const o=new THREE.Mesh((HF.f?arcFloorGeo:halfGeo)(LF.get(rec.lot),rec.i,rec.j,rec.ceil?LY(rec.lot,(rec.l||0)+1)-.04:.04+LY(rec.lot,rec.l),HF),FMATS[rec.style]||(rec.ceil?FMATS.plaster:FMATS.oak));o.userData.own=1;if(rec.ceil)o.userData.ceil=1;return o;}if(rec.ceil){const o=new THREE.Mesh(lotGeo(LF.get(rec.lot),[[rec.i,rec.j]],LY(rec.lot,(rec.l||0)+1)-.04,false),FMATS[rec.style]||FMATS.plaster);o.userData.own=1;o.userData.ceil=1;return o;}
  if(rec.style==='logf'&&LOGM.ready){const g=new THREE.Group();logFloorTile(LF.get(rec.lot),rec.i,rec.j,.04+LY(rec.lot,rec.l),g);return g;}
  const o=new THREE.Mesh(lotGeo(LF.get(rec.lot),[[rec.i,rec.j]],.04+LY(rec.lot,rec.l),false),FMATS[rec.style]||FMATS.oak);o.userData.own=1;return o;}
const lotY=(rec)=>LY(rec.lot,rec.l)+(rec.type&&ITEM_BY[rec.type]?.ceil?SH(rec.lot,rec.l)-WALL_H:0)/* what hangs, hangs higher under a taller ceiling */+(rec.l||rec.gx==null&&rec.i==null?0:rec.type&&ITEM_BY[rec.type]?.edge?edgeBase(rec):lvAt(rec.lot,stT(rec,rec.i),stT(rec,rec.j)))+(state.floors[fk(rec.lot,stT(rec,rec.i),stT(rec,rec.j),rec.l)]?.04:rec.l?0:.015);
/* how high the land lies at a direction, metres over the bare ball, on the worlds with real ground (Atlantis' island, Lumbra, Bolon, Mining). It asks the world's own numbers, so
   it's right for a world you haven't reached yet too. Your rocket stands on it (makeItem), a flight ends on it and the flying camera stays over it (14) */
const _lyN=new V3();
function landY(d,st=state){if(!st)return 0;const n=_lyN.copy(d).normalize(),of=(F,raw)=>F.full?F.at(n):raw(n.x,n.y,n.z)[0];
  if(st.atlV)return Math.max(-.35,-atlField().at(n));if(st.bolV)return of(bolField(),bolRaw);if(st.magV)return of(magField(),magRaw);if(st.mecV)return of(mecField(),mecRaw);if(st.inkV)return inkH(n);
  if(st.mine){const M=st.mine;if(!M.st)Object.defineProperty(M,'st',{value:st,enumerable:false,configurable:true});return mineH(n,M);}return 0;}
function makeItem(rec){const g=ITEM_BY[rec.type].make(rec);
  if(rec.lot){const c=itemC(rec);if(ITEM_BY[rec.type].wall){const o=paintWallOff(rec);g.userData.woff=o+'';c[0]+=o[0];c[1]+=o[1];}frameOnLot(g,LF.get(rec.lot),c[0],c[1],lotY(rec)+(rec.y||0)+(rec.hy||0),rec.rot||0);}else freeFrame(g,new V3(...rec.p),new V3(...rec.f),(rec.y||0)+(rec.type==='wreck'&&rec.land?landY(new V3(...rec.p)):0));return g;}
const stoneTex=tex(cv(256,256,draw.stone)),grateTex=tex(cv(256,256,draw.grate));for(const t of[stoneTex,grateTex])t.wrapS=t.wrapT=THREE.RepeatWrapping;
const bermTex=tex(cv(256,256,(x,w,h)=>{x.fillStyle='#4e7a2e';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const g=Math.random();x.fillStyle=g<.5?`rgba(${70+Math.random()*40},${120+Math.random()*50},${40+Math.random()*20},.8)`:g<.85?`rgba(40,${80+Math.random()*30},25,.7)`:`rgba(${110+Math.random()*40},${85+Math.random()*25},${50+Math.random()*20},.6)`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,2+Math.random()*4);}}));bermTex.wrapS=bermTex.wrapT=THREE.RepeatWrapping;
const FOUND={earth:new THREE.MeshStandardMaterial({map:stoneTex,roughness:.95}),cyber:new THREE.MeshStandardMaterial({map:grateTex,roughness:.4,metalness:.7})};FOUND.desert=new THREE.MeshStandardMaterial({map:stoneTex,color:0xd9cfc0,roughness:.85,metalness:.05});/* the desert city's lots: pale paved stone */
const FSIDE={earth:new THREE.MeshStandardMaterial({color:0x7a746a,roughness:.95,side:THREE.DoubleSide}),cyber:new THREE.MeshStandardMaterial({color:0x2a2e3a,roughness:.4,metalness:.7,side:THREE.DoubleSide})};FSIDE.desert=FSIDE.cyber;
const FWALL={earth:new THREE.MeshStandardMaterial({map:stoneTex,roughness:.95,side:THREE.DoubleSide})};
function slab(F,top,sideMat,topMat){
  /* a flat top with straight stone sides that drop down along the lot's own vertical until they're well under the ground */
  const g=new THREE.Group(),o=new THREE.Mesh(lotGeo(F,F.hs?allTiles(F).filter(t=>!(lvH(F,...t)<0)):allTiles(F),top,true),topMat);o.userData.own=1;g.add(o);const pos=[],nor=[],uv=[],P=(a,b,Y)=>lp(F,a,b,Y);
  const down=E=>E.clone().addScaledVector(F.c,-(Math.max(0,E.length()-R)+.45));
  const N=8,edge=(a0,b0,a1,b1,out)=>{const len=Math.hypot(a1-a0,b1-b0)*T;for(let k=0;k<N;k++){const A=P(a0+(a1-a0)*k/N,b0+(b1-b0)*k/N,top),B=P(a0+(a1-a0)*(k+1)/N,b0+(b1-b0)*(k+1)/N,top),Ad=down(A),Bd=down(B);
    const u0=len*k/N*.5,u1=len*(k+1)/N*.5,hA=A.distanceTo(Ad)*.5,hB=B.distanceTo(Bd)*.5;
    for(const[p,u,v]of[[A,u0,0],[Ad,u0,hA],[Bd,u1,hB],[A,u0,0],[Bd,u1,hB],[B,u1,0]]){pos.push(p.x,p.y,p.z);nor.push(out.x,out.y,out.z);uv.push(u,v);}}};
  const ex=F.ex,ez=F.ez;
  edge(0,0,F.w,0,ez.clone().negate());edge(F.w,F.h,0,F.h,ez.clone());edge(0,F.h,0,0,ex.clone().negate());edge(F.w,0,F.w,F.h,ex.clone());
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const sk=new THREE.Mesh(sg,theme==='cyber'||theme==='desert'?sideMat:FWALL.earth);sk.userData.own=1;g.add(sk);return g;}
function makeLot(rec,key){return slab(LF.get(key),.015,FSIDE[theme]||FSIDE.earth,FOUND[theme]||FOUND.earth);}
function addObj(kind,key,rec){if(kind==='items')ITMV++;if(kind==='walls')DMV=(DMV||0)+1;if(kind==='items')faceFix(rec);const o=kind==='walls'?makeWall(rec):kind==='floors'?makeFloor(rec):kind==='lots'?makeLot(rec,key):makeItem(rec);if(rec.bp)blueprintify(o,rec.bp);
  Object.assign(o.userData,{kind,key,l:rec.l||0});o.visible=showAll||(rec.l||0)<=lvl;groups[kind].add(o);objs[kind].set(key,o);if(o.userData.anim&&!rec.bp)anims.add(o);if(kind==='items'&&rec.lot&&isStair(rec)){o.userData.stairHole=1;refreshHole(key);}}
function removeObj(kind,key){if(kind==='items')ITMV++;if(kind==='walls')DMV=(DMV||0)+1;const o=objs[kind].get(key);if(!o)return;o.removeFromParent();anims.delete(o);o.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});objs[kind].delete(key);if(kind==='items'&&o.userData.stairHole)setTimeout(()=>refreshHole(key),0);}
const pickMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),gridMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45});
/* invisible pick surfaces (one per lot per level) tell which lot and which grid spot the mouse is over */
function rebuildPicks(){for(const _ of picksJob());}
/* a lot at a time (a landing makes them on the side: 13p) */
function*picksJob(){
  for(const m of[...picks.children])m.geometry.dispose();picks.clear();for(const m of[...overlay.children])m.geometry.dispose();overlay.clear();for(const m of[...fineG.children])m.geometry.dispose();fineG.clear();yield;
  for(const[id,F]of LF){for(let l=0;l<=maxLv();l++){const m=new THREE.Mesh(lotGeo(F,allTiles(F),LY(F,l)+.04,true,1),pickMat);m.userData={lot:id,l};picks.add(m);}
    const pts=[],Y=LY(F,lvl)+.06,seg=(a0,b0,a1,b1)=>{for(let k=0;k<4;k++){pts.push(lp(F,a0+(a1-a0)*k/4,b0+(b1-b0)*k/4,Y),lp(F,a0+(a1-a0)*(k+1)/4,b0+(b1-b0)*(k+1)/4,Y));}};
    for(let i=0;i<=F.w;i++)for(let j=0;j<F.h;j++)seg(i,j,i,j+1);for(let j=0;j<=F.h;j++)for(let i=0;i<F.w;i++)seg(i,j,i+1,j);
    overlay.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),gridMat));
    /* fine grid: tile lines bright, the two lines inside each tile faint */
    const fp2=[],tp2=[],Y2=LY(F,lvl)+.065,ln=(arr,a0,b0,a1,b1)=>{for(let k=0;k<3;k++){arr.push(lp(F,a0+(a1-a0)*k/3,b0+(b1-b0)*k/3,Y2),lp(F,a0+(a1-a0)*(k+1)/3,b0+(b1-b0)*(k+1)/3,Y2));}};
    for(let q=0;q<=F.w*3;q++){const i=q/3;for(let j=0;j<F.h;j++)ln(q%3?fp2:tp2,i,j,i,j+1);}
    for(let q=0;q<=F.h*3;q++){const j=q/3;for(let i=0;i<F.w;i++)ln(q%3?fp2:tp2,i,j,i+1,j);}
    for(const[a,m]of[[fp2,fineMat],[tp2,fineTileMat]])if(a.length)fineG.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(a),m));yield;}
  overlay.visible=!(tool==='look'||tool==='pick')||lvl>0;gridMat.color.set(theme==='cyber'?0x19e6ff:0xfff4c0);for(const m of[fineMat,fineTileMat])m.color.set(theme==='cyber'?0x19e6ff:0xfff4c0);}
function finishBlueprints(){if(!state)return;for(const k of['lots','walls','floors','items','doors'])for(const r of Object.values(state[k]||{}))if(r&&r.bp)delete r.bp;if(state.alien?.q)state.alien.q=[];}
function rebuild(kinds=['lots','walls','floors','items']){DMV=(DMV||0)+1;wlRenew(state);finishBlueprints();roomCache=new Map();WTL=null;rebuildPins();
  LF.clear();for(const[id,r]of Object.entries(state.lots))LF.set(id,prepLot(r));uploadWater();shoreMesh();uploadLots();
  for(const k of kinds){for(const key of[...objs[k].keys()])removeObj(k,key);
    for(const[key,rec]of Object.entries(state[k])){if(k==='items'&&!ITEM_BY[rec.type])continue;if(rec.lot&&!LF.has(rec.lot))continue;addObj(k,key,rec);}}
  rebuildPicks();if(selLot)showArrows();rebuildSky();rebuildFills();hexRefresh();if(kinds.includes('walls')&&kinds.includes('floors')){BLT.st=state;BLT.walk=showAll&&!cutaway;}else if(!showAll||cutaway)BLT.walk=false;}
/* from walking to building, to the raised view and back (after cutaway, showAll, viewMode, lvl have changed): nothing about the planet itself is different, so only the walls that stand cut in one view and whole in the other are made anew, the rest is shown or hidden.
   A full rebuild() when this world hasn't had one yet, or something is still being built */
function viewSwitch(){if(BLT.st!==state||bpAny()||WL.mini||typeof LND==='object'&&LND.defer)return rebuild();rebuildPins();
  for(const kind of['lots','walls','floors','items']){const O=objs[kind];for(const k of[...O.keys()])if(!state[kind][k])removeObj(kind,k);
    for(const k in state[kind]){const r=state[kind][k];if(kind==='items'&&!ITEM_BY[r.type]||r.lot&&!LF.has(r.lot))continue;const o=O.get(k);if(o&&(kind!=='walls'||!!o.userData.cutLow===!!wallCut(r))){const U=o.userData;U.hzOff=0;o.visible=!U.ncbFar&&(showAll||(U.l||0)<=lvl);continue;}if(o)removeObj(kind,k);addObj(kind,k,r);}}
  /* the neighbours of a wall that was only cut are the same as before */WL.v=DMV;rebuildPicks();if(selLot)showArrows();if(state.fills&&Object.keys(state.fills).length)rebuildFills();hexRefresh();BLT.walk=showAll&&!cutaway;try{lampLook();}catch(e){}}
const wallRec=w=>state.walls[wk(w.lot,w.i,w.j,w.d,w.l)];
/* an upper-level wall needs a wall right below it, or a floor tile below on either side of it */
/* a wall upstairs needs a wall under it, or a floor: the one it stands on or the one a storey down. A curve stands on the same curve whatever its design (they're cut into pieces of different lengths) */
function supported(w){if(!w.l)return true;const b=w.l-1,q=state.walls[wk(w.lot,w.i,w.j,w.d,b)];if(q&&!q.h&&wallA(q)<=wallA(w)+.01&&wallB(q)>=wallB(w)-.01)return true;
  return(w.d===4?[wallP(w,.5).map(Math.floor)]:w.d===2?[[w.i,w.j]]:w.d===3?[[w.i,w.j-1]]:w.d?[[w.i,w.j],[w.i-1,w.j]]:[[w.i,w.j],[w.i,w.j-1]]).some(([i,j])=>state.floors[fk(w.lot,i,j,w.l)]||state.floors[fk(w.lot,i,j,b)])||(w.d===4&&!!w.cg&&Object.values(state.walls).some(q=>q.d===4&&q.cg===w.cg&&q.lot===w.lot&&(q.l||0)===b&&!q.h));}
/* free items keep clear of each other and of lots */
/* a statue's footprint grows and shrinks with its size; something standing on a table takes no ground of its own */
const radRec=it=>it.type==='bed'&&(it.bw||it.bl)?Math.hypot(.58+bedDim(it).dx,.92+bedDim(it).dz)*.92:it.type==='rkpark'?rkparkRad(it):styRad(it)*(it.sz||1);
/* furniture with a flat top a small statue can stand on, and how high that top is */
const TOP_H={table:.79,nightstand:.61,ndesk:.82,desk:.79};
const ON_TOP_MAX=.4;   // statues this size or smaller fit on a table
/* the table out in the open you point at: where the ray meets its top, not the ground behind it (the nearest one) */
function tableAimOut(){const S=new THREE.Sphere(new V3(),R),q=new V3();let b=null,bd=1e9;for(const[k,it]of Object.entries(state.items)){if(it.lot||it.y||k===moving?.key)continue;const h=styTopOf(it);if(!h)continue;S.radius=R+h;if(!ray.ray.intersectSphere(S,q))continue;
  const d=q.distanceTo(ray.ray.origin),dir=q.clone().normalize();if(d<bd&&dir.distanceTo(new V3(...it.p).normalize())*R<radOf(it.type)*.75){bd=d;b={key:k,dir};}}return b;}
function tableUnder(dir){for(const[k,it]of Object.entries(state.items)){if(it.lot||it.y||!styTopOf(it))continue;if(dir.distanceTo(new V3(...it.p))*R<radOf(it.type)*.75)return k;}return null;}
var WEEDS=new Set(['wplant','stick','pebble']);
function freeOk(dir,r,skip,weeds/* true: flowers, sticks and pebbles give way (13zx-road) */){for(const[k,it]of Object.entries(state.items)){if(it.lot||it.y||k===skip||ITEM_BY[it.type]?.over||weeds&&WEEDS.has(it.type)||natGive()&&ITEM_BY[it.type]?.cat==='wild'&&!it.bp/* 13zy-nature-aside */)continue;if(dir.distanceTo(new V3(...it.p))*R<r+radRec(it)-.05)return false;}
  for(const F of LF.values())if(insideLot(F,dir,r*.8))return false;return waterDist(dir)>r*.6;}
/* bridges: the middle must be over a lake or river, clear of lots and other things */
var bridgeWhy='';/* 'short' = a road bridge with an end in the water: a car has to get on and off */
function bridgeEnds(dir,f,type){const B=BR[type];if(!B||!B[4]||!f)return true;const p=dir.clone().normalize(),z=(f.isVector3?f.clone():new V3(...f)).addScaledVector(p,0);z.addScaledVector(p,-z.dot(p)).normalize();const x=new V3().crossVectors(p,z),q=new V3();
  for(const s of[-1,1])for(const u of[-1,0,1]){const a=s*(B[0]/2+B[3]*.8)/R;q.copy(p).multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a)).addScaledVector(x,u*1.2/R).normalize();if(waterDist(q)<.05)return false;}return true;}
function bridgeOk(dir,r,f,type){bridgeWhy='';if(waterDist(dir)>-.15)return false;if(!bridgeEnds(dir,f,type)){bridgeWhy='short';return false;}for(const F of LF.values())if(insideLot(F,dir,r))return false;
  for(const it of Object.values(state.items))if(!it.lot&&!it.y&&dir.distanceTo(new V3(...it.p))*R<r+radRec(it)-.05)return false;return true;}
/* natural things (trees, rocks, sticks, pebbles that grew there on their own) don't stop a lot: they're cleared away when it's laid */
const isWild=it=>ITEM_BY[it.type]?.cat==='wild'&&!it.placed&&!it.bp;
const natR=it=>it.type==='wplant'&&it.v===4?1.02*(it.sc||1):radOf(it.type)*.8;/* a bush is wide: standing next to the lot its leaves came through the wall */
function clearNature(rec){const F=prepLot(rec);let n=0;for(const[k,it]of Object.entries(state.items))if(!it.lot&&isWild(it)&&insideLot(F,new V3(...it.p),natR(it))){delete state.items[k];removeObj('items',k);n++;}return n;}
/* what keeps a lot from lying there, in words ('' = nothing) */function lotWhy(rec,skip){
  if(Math.max(rec.w,rec.h)>maxSide())return'Too big for this planet';const F=prepLot(rec),pts=G=>[[0,0],[G.w,0],[0,G.h],[G.w,G.h],[G.w/2,G.h/2]].map(([a,b])=>lp(G,a,b,0).normalize());
  for(const[id,G]of LF){if(id===skip)continue;if(pts(F).some(d=>insideLot(G,d,.05))||pts(G).some(d=>insideLot(F,d,.05)))return'Another lot is in the way';}
  for(const it of Object.values(state.items))if(!it.lot&&!isWild(it)&&insideLot(F,new V3(...it.p),radOf(it.type)*.8))return it.type==='wreck'?'Your rocket is in the way':`${ITEM_BY[it.type]?.name||'Something'} in the way`;
  /* check the whole footprint every 40 cm (plus a little margin) so even a thin river can't slip under a lot */
  const nx=Math.ceil(F.w*T/.4),nz=Math.ceil(F.h*T/.4),m=.25/T;
  for(let a=0;a<=nx;a++)for(let b=0;b<=nz;b++)if(waterDist(lp(F,-m+(F.w+2*m)*a/nx,-m+(F.h+2*m)*b/nz,0).normalize())<.2)return'Too close to the water';return'';}
function lotValid(rec,skip){return!lotWhy(rec,skip);}

/* ---------- starting world: a small planet with only nature on it, and the alien (the user's rule: nothing is built when you begin).
   With farm: a log cabin on its lot and a farm around it (Pip's planet, 14) ---------- */
function starter(size=20,th='earth',farm){
  const N_=th==='cyber',s={v:2,slowV:1,size,theme:th,name:'World 1',credits:4000,lots:{},walls:{},floors:{},items:{},doors:{},storage:{}},now=Date.now();
  const at=(x,z)=>new V3(x,size/2,z).normalize();
  if(farm){s.lots.home={c:at(0,-2.2).toArray(),ex:[1,0,0],w:3,h:3};
  const W=(i,j,d)=>{s.walls[wk('home',i,j,d,0)]={lot:'home',i,j,d,l:0,style:N_?'chrome':'log'};};
  for(let i=0;i<3;i++){W(i,0,0);W(i,2,0);}for(let j=0;j<2;j++){W(0,j,1);W(3,j,1);}
  s.doors[wk('home',1,2,0,0)]={type:N_?'slidedoor':'plankdoor'};
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)s.floors[fk('home',i,j,0)]={lot:'home',i,j,l:0,style:j<2?(N_?'neon':'oak'):(N_?'grate':'cobble')};
  const LI=(type,i,j,r=0)=>{s.items[fk('home',i,j,0)]={lot:'home',i,j,l:0,type,rot:r};};
  LI('bed',0,0);LI('table',1,0);LI('barrel',2,1);LI('bench',0,2);LI('lantern',2,2);
  let n=0;const FI=(type,x,z,age,fz=[0,0,1])=>{const p=at(x,z),f=new V3(...fz);f.addScaledVector(p,-f.dot(p)).normalize();
    s.items['f'+(n++)]={type,p:p.toArray(),f:f.toArray(),...(age!=null?{t0:now-age*10000}:{})};};
  FI('wheat',-3,4.4,40);FI('wheat',-1,4.4,30);FI('carrot',1,4.4,20);FI('corn',3,4.4,10);FI('pumpkin',2,6.5,0);FI('scarecrow',-.6,6.6);
  FI('chicken',5.4,1.6,45);FI('chicken',6,-.6,20);FI('coop',6.3,-2.7,null,[-1,0,0]);FI('apple',-5.6,-1,120);FI('well',-5,2.6);FI('campfire',4.2,2.2);FI('flowers',-4.4,1.6);FI('hay',-6.6,4.2);}
  s.water={v:6,lakes:[],rivers:[]};genWater(s);genNature(s);return s;
}

/* ---------- worlds: 10 save slots. Each is kept in this browser and, when the page can reach it,
   in the player's own Claude account (private to them), so saves follow them to other devices ---------- */
const FKEY='neon-orbit-friend-v1',KEY='neon-orbit-save-v3',LKEY='neon-orbit-worlds-v1',SLOTS=10;
/* worlds from the old planet-wide grid move to lots: what was bought goes to Storage, walls and floors are refunded */
/* ---- credits are your account's, not a planet's: one wallet in the profile (synced to your Claude account).
   Every world's state.credits is a window onto it. The first time, the wallet starts with what all your worlds held */
function worldCredits(o){if(!o)return 0;const own=Object.getOwnPropertyDescriptor(o,'credits');if(own&&own.get)return 0;return(o.devReal!=null?o.devReal:o.credits)||0;}
function walletStart(){let n=0;try{const a=localAll();for(const[k,w]of Object.entries(a.worlds||{}))if(+k!==active||state.visit)n+=worldCredits(w);}catch(e){}if(!state.visit)n+=worldCredits(state);
  try{n+=worldCredits(STORE.get('neon-orbit-newhome-v1'));}catch(e){}
  for(const k in(typeof cloudMeta!=='undefined'?cloudMeta:{})){if(!/^w\d$/.test(k))continue;const l=localAll().worlds?.[k.slice(1)];if(!l)try{n+=worldCredits(JSON.parse(cloudMeta[k].data));}catch(e){}}
  return Math.max(0,Math.round(n));}
let walletT=null;
function walletGet(){if(profile.credits==null){profile.credits=walletStart();saveProfile();}return profile.credits;}
function walletSet(v){profile.credits=Math.max(0,Math.round(+v||0));clearTimeout(walletT);walletT=setTimeout(saveProfile,400);}
function bindWallet(st){if(!st)return st;st.slowV=1;/* anything in use has been through fixUp or was just made: its plants already grow at the slow pace (cropSlow) */noLogWall(st);const d=Object.getOwnPropertyDescriptor(st,'credits');if(d&&d.get)return st;if(profile.credits==null)walletGet();/* count this world's coins before they move into the wallet */delete st.credits;delete st.devReal;
  Object.defineProperty(st,'credits',{get:walletGet,set:walletSet,enumerable:false,configurable:true});return st;}
let snapState=()=>JSON.stringify(Object.assign({},state,{credits:state.credits}));
/* a thing out in the open that faces nowhere (its f is no direction, or straight up or down) was drawn flat and tipped over: give it one */
function faceFix(it){if(!it||it.lot||!it.p||it.f===undefined)return it;const p=new V3(...it.p).normalize(),f=new V3(...(Array.isArray(it.f)?it.f:[0,0,0]));if(!(f.addScaledVector(p,-f.dot(p)).lengthSq()>1e-6))it.f=new V3().crossVectors(Math.abs(p.y)<.9?new V3(0,1,0):new V3(1,0,0),p).normalize().toArray();return it;}
/* crops and trees grow 10 times slower than they did (the user's wish): in a save from before, each keeps how far it had got */
function cropSlow(o){if(o.slowV)return;o.slowV=1;const now=Date.now();for(const k in o.items){const it=o.items[k];if(it&&it.t0&&(SEED_OLD.includes(it.type)))it.t0=now-Math.min(ITEM_BY[it.type].grow*1000,Math.max(0,now-it.t0)*10);}}
var SEED_OLD=['wheat','sunflower','carrot','corn','pumpkin','apple','pine'];
const fixUp=o=>{if(!o||!o.items)return null;for(const k in o.items)faceFix(o.items[k]);cropSlow(o);if(o.size==null){const L=OLD_LEVELS[o.level||0]||OLD_LEVELS[0];o.size=L.d;o.theme=L.th;}o.doors=o.doors||{};o.storage=o.storage||{};o.level=o.level||0;o.savedAt=o.savedAt||0;o.credits=o.credits||0;
  if(o.v!==2){for(const it of Object.values(o.items||{}))if(ITEM_BY[it.type])o.storage[it.type]=(o.storage[it.type]||0)+1;
    for(const d of Object.values(o.doors||{}))if(DOOR_BY[d.type])o.storage[d.type]=(o.storage[d.type]||0)+1;
    for(const w of Object.values(o.walls||{}))o.credits+=WALL_BY[w.style]?.price||0;for(const f of Object.values(o.floors||{}))o.credits+=FLOOR_BY[f.style]?.price||0;
    Object.assign(o,{v:2,lots:{},walls:{},floors:{},items:{},doors:{}});delete o.plats;o._moved=1;}
  o.lots=o.lots||{};o.walls=o.walls||{};o.floors=o.floors||{};if(!o.water||o.water.v!==6){if(o.water&&o.nature)waterMigrate(o);else{o.water={v:6,lakes:[],rivers:[]};genWater(o);}}if(!o.nature)genNature(o);else if(!o.loose)genLoose(o);return o;};
function localAll(){let a;try{a=STORE.get(LKEY);}catch(e){}
  if(!a){a={active:0,worlds:{}};try{const old=fixUp(STORE.get(KEY));if(old){old.name=old.name||'World 1';a.worlds[0]=old;}}catch(e){}}
  return a;}
function localSet(fn){try{const a=localAll();fn(a);STORE.set(LKEY,a);}catch(e){}}
const boot=localAll();let active=boot.active||0;
let state=fixUp(boot.worlds[active])||Object.assign(starter(),{name:`World ${active+1}`});
let cloud=null,uid=null,cloudReady=false,cloudMeta={},cloudT=null,writeChain=Promise.resolve();
/* a document of the game being played (creative mode's have c- in front). Ask for the path when a save is queued, not when it's sent: the mode may have changed by then */
const udoc=id=>`data/users/${uid}/${CREATIVE?'c-':''}${id}`,docPath=k=>udoc('w'+k);let CLOUD_DOCS=null;
const payload=st=>({name:st.name||'World',size:st.size||20,theme:st.theme||'earth',credits:st.credits||0,savedAt:st.savedAt||Date.now(),data:JSON.stringify(st)});
function push(k,st){if(!cloudReady||STORE.lock||!st||st.visit)return;const doc=payload(st),at=docPath(k);writeChain=writeChain.then(()=>cloud.doc(at).set(doc)).catch(()=>{$('wnote').textContent='Could not reach your Claude account just now · saved in this browser';});}
/* your new home is kept in your Claude account too, not only in this browser */
let nhT=null;function pushNewHome(st){if(!cloudReady||STORE.lock||!st)return;const doc=payload(st),at=udoc('nhome');writeChain=writeChain.then(()=>cloud.doc(at).set(doc)).catch(()=>{});}
function save(){if(state.visit){if(state.visit==='nhome'){state.savedAt=saveDate(state.savedAt);delete state.remade;}try{STORE.set(WORLDS[here()].key,state);}catch(e){}
    if(state.visit==='nhome'&&cloudReady){clearTimeout(nhT);const st=state;nhT=setTimeout(()=>{if(state===st)pushNewHome(st);},2500);}return;}state.savedAt=saveDate(state.savedAt);localSet(a=>{a.active=active;a.worlds[active]=persisted();});
  if(cloudReady){clearTimeout(cloudT);const k=active;cloudT=setTimeout(()=>{if(k===active)push(k,persisted());},2500);}}
function flush(){if(state.visit)return save();clearTimeout(cloudT);state.savedAt=saveDate(state.savedAt);localSet(a=>{a.active=active;a.worlds[active]=persisted();});push(active,persisted());}
/* newest copy of a slot, from the browser or the account */
function slotState(k){let l=fixUp(localAll().worlds[k]);if(l&&l.visit)l=null;const c=cloudMeta['w'+k];
  if(c&&(!l||c.savedAt>l.savedAt)){try{return fixUp(JSON.parse(c.data));}catch(e){}}return l;}
function slotMeta(k){const l=localAll().worlds[k],c=cloudMeta['w'+k];const m=c&&(!l||c.savedAt>(l.savedAt||0))?c:l;return m?{name:m.name||`World ${k+1}`,size:m.size||(OLD_LEVELS[m.level||0]||OLD_LEVELS[0]).d,theme:m.theme||(OLD_LEVELS[m.level||0]||OLD_LEVELS[0]).th,credits:m.credits||0,savedAt:m.savedAt||0}:null;}
function enterWorld(st,k){if(st&&st.visit==='nhome'&&!st.plants)genPlants(st);/* New Home grows wild plants (once) */active=k;state=bindWallet(st);alienP=null;alienBack=null;undoStack.length=redoStack.length=0;pending=null;drag=null;clearGhost();if(lvl)setLvl(0,true);applyLevel();rebuild();commit();renderTray();renderWorlds();setTimeout(()=>heroCheck(),900);}
(async()=>{try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  if(!db||!user){SAVEG.off=true;$('wnote').textContent=SAVED_HERE;return;}uid=await user.id();cloud=db;
  cloud.collection(`data/users/${uid}`).onSnapshot(snap=>{CLOUD_DOCS=snap.docs;const cached=!!(snap.metadata&&snap.metadata.fromCache);bprCloud(snap.docs,cached);cloudSeen(snap.docs,cached);},()=>{SAVEG.off=true;$('wnote').textContent=SAVED_HERE;});
}catch(e){$('wnote').textContent=SAVED_HERE;}})();
/* what's in the account now, for the game being played: normal or creative */
const cloudMine=docs=>docs.filter(d=>d.id.startsWith('c-')===CREATIVE).map(d=>CREATIVE?{id:d.id.slice(2),data:()=>d.data()}:d);
function cloudRead(docs){let cp=null;cloudMeta={};for(const d of docs){if(/^w\d$/.test(d.id)){const v=d.data();/* a slot holding a planet you were only visiting (an old bug copied it there) is not a save of that slot: ignore it, the browser's copy replaces it */let bad=false;try{bad=!!JSON.parse(v.data).visit;}catch(e){}if(!bad)cloudMeta[d.id]=v;}else if(d.id==='nhome')cloudMeta[d.id]=d.data();else if(d.id==='profile')cp=d.data();}saveSeen(docs);return cp;}
function cloudSeen(all,cached){
    const cp=cloudRead(cloudMine(all));if(STORE.lock)return;if(!cached&&saveBehind())return;const first=!cloudReady&&!cached;if(first&&saveMeet())return;
    if(cp&&(cloudReady||first)&&cpBeats(cp)){try{profile=profReal(JSON.parse(cp.p));try{STORE.put(PKEY,cp.p);}catch(e){}renderLevel();}catch(e){}}
    if(!cloudReady&&!cached){cloudReady=true;
      /* reconcile: a newer copy in the account replaces the open world; slots only in this browser get uploaded */
      const c=cloudMeta['w'+active];if(c&&!state.visit&&c.savedAt>(state.savedAt||0)){try{const st=fixUp(JSON.parse(c.data));if(st){enterWorld(st,active);toast('Loaded your latest save',true);}}catch(e){}}
      const L=localAll();for(let k=0;k<SLOTS;k++){const l=fixUp(L.worlds[k]),cm=cloudMeta['w'+k];if(l&&!l.visit&&(!cm||l.savedAt>cm.savedAt))push(k,k===active&&!state.visit?state:l);}/* never the planet you're visiting */
      if(!cp||(profile.savedAt||0)>cp.savedAt)saveProfile();
      /* the new home: upload this browser's copy if it's the newer one; if the account's is newer and you're standing on it, load it */
      if(profile.newHome){let l=null;try{l=STORE.get(HKEY);}catch(e){}const cn=cloudMeta.nhome;
        if(l&&!l.remade&&(!cn||(l.savedAt||0)>(cn.savedAt||0)))pushNewHome(state.visit==='nhome'?state:l);
        else if(cn&&state.visit==='nhome'&&(cn.savedAt||0)>(state.savedAt||0)){const st=newHomeState();if(st){st.visit='nhome';enterWorld(st,active);}}
        else if(cn&&!state.visit&&!flight)MINI_ST=null;/* its copy in the sky is made again, a little a frame (readyTick, 13pa) */}
      $('wnote').textContent='Saved automatically to your Claude account · only you can see your worlds';}
    renderWorlds();}
setTimeout(()=>{if(!cloudReady&&$('wnote').textContent.startsWith('Connecting'))$('wnote').textContent=window.orbitSaves?SAVED_HERE:'Saved in this browser only (your account is not reachable right now)';renderWorlds();},10000);
const ago=t=>{if(!t)return'';const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?`${Math.round(s/60)} min ago`:s<86400?`${Math.round(s/3600)} h ago`:`${Math.round(s/86400)} d ago`;};
let creating=null,cSize=20,cTheme='earth';
function renderWorlds(){
  if($('worlds').hidden)return;let n=0,h='';
  for(let k=0;k<SLOTS;k++){const m=k===active?{name:state.name,size:state.size,theme:state.theme,credits:state.credits,savedAt:state.savedAt}:slotMeta(k);
    if(!m&&creating===k){const mx=maxPlanet();cSize=Math.min(cSize,mx);if(profile.level<4)cTheme='earth';
      h+=`<div class="wrow empty"><div class="newf"><span class="wn">New world in slot ${k+1}</span><label>Size <input type="range" min="20" max="${mx}" step="10" value="${cSize}" data-cs ${mx<=20?'disabled':''} aria-label="Planet size"><b>${cSize} m</b></label>
        <div class="seg"><button data-th="earth" class="${cTheme==='earth'?'on':''}">Farm planet</button><button data-th="cyber" class="${cTheme==='cyber'?'on':''}" ${profile.level<4?'disabled title="Rocket level 4"':''}>Neon city</button></div>
        <span class="wm">${mx<=20?'Upgrade your rocket to unlock bigger planets':`Your rocket allows up to ${mx} m`}${profile.level<4?' · neon city at rocket level 4':''}</span></div>
        <div class="wb"><button class="go" data-w="create" data-k="${k}">Create</button><button data-w="cancelnew" data-k="${k}">Cancel</button></div></div>`;continue;}
    if(!m){h+=`<div class="wrow empty"><div class="wi"><span class="wn" style="color:var(--mut)">Slot ${k+1}</span><span class="wm">Empty</span></div><div class="wb"><button data-w="new" data-k="${k}">New world</button><button data-w="copy" data-k="${k}">Save a copy here</button></div></div>`;continue;}
    n++;const on=k===active;
    h+=`<div class="wrow${on?' on':''}"><div class="wi"><input class="wn" data-k="${k}" value="${esc(m.name)}" maxlength="28" aria-label="World name"><span class="wm">${m.size} m ${m.theme==='cyber'?'neon':'farm'} planet · saved ${ago(m.savedAt)}</span></div><div class="wb">`+
      (on?`<span class="badge">Playing</span><button class="go" data-w="save" data-k="${k}">Save now</button>`:`<button class="go" data-w="play" data-k="${k}">Play</button><button data-w="over" data-k="${k}">Overwrite</button><button data-w="del" data-k="${k}">Delete</button>`)+`</div></div>`;}
  $('wlist').innerHTML=h+bakHtml();$('wcount').textContent=`${n} of ${SLOTS}`;$('wcount').style.color='var(--mut)';
}
let armed=null,armT=null;
function armed2(b,label){if(armed===b){clearTimeout(armT);armed=null;return true;}if(armed){armed.classList.remove('warn');armed.textContent=armed.dataset.l;}armed=b;b.dataset.l=b.textContent;b.textContent=label;b.classList.add('warn');
  armT=setTimeout(()=>{if(armed){armed.classList.remove('warn');armed.textContent=armed.dataset.l;armed=null;}},3000);return false;}
const undoStack=[];let pending=null,moving=null;
/* what gets saved: a thing being moved still counts as where it was */
const persisted=()=>moving&&!state.items[moving.key]?{...state,items:{...state.items,[moving.key]:moving.rec}}:state;
const begin=()=>{pending=snapState();};
const redoStack=[];
const changed=()=>{if(pending){undoStack.push(pending);if(undoStack.length>80)undoStack.shift();redoStack.length=0;pending=null;}};
function undo(){if(moving){setTool('look');return toast('Move cancelled');}const s=undoStack.pop();if(!s)return toast('Nothing to undo');if(!matSwap(state,JSON.parse(s))){undoStack.push(s);return;}redoStack.push(snapState());const was=state;{const o=JSON.parse(s);const c=o.credits;state=bindWallet(o);if(c!=null)walletSet(c);}applyLevel();houseSwap(was);commit();renderTray();}
function redo(){if(moving){setTool('look');}const s=redoStack.pop();if(!s)return toast('Nothing to redo');if(!matSwap(state,JSON.parse(s))){redoStack.push(s);return;}undoStack.push(snapState());const was=state;{const o=JSON.parse(s);const c=o.credits;state=bindWallet(o);if(c!=null)walletSet(c);}applyLevel();houseSwap(was);commit();renderTray();}

function commit(){if(!storeCheck())return;if(GLB){const id=here();GLB.rev[id]=(GLB.rev[id]||0)+1;}try{xpBuildCheck();}catch(e){}bindWallet(state);devTopUp();save();$('credits').textContent=crFree()?'₵ ∞':'₵ '+fmt(state.credits);hoverKey='~';$('bUndo').disabled=!undoStack.length;$('bRedo').disabled=!redoStack.length;renderWorlds();
  if(state._moved){delete state._moved;setTimeout(()=>toast('Buildings now go on lots · everything you owned is in Storage',true),600);}}

/* ---------- theme ---------- */
const SKY=new THREE.Color(0x9fd3ff),SPACE=new THREE.Color(0x05040c),DSKY=new THREE.Color(0x3a2a5e);/* DSKY: the city planet's smoggy violet sky */
const WALL_DEF={earth:'log',cyber:'chrome',noir:'nbrick',desert:'chrome'},FLOOR_DEF={earth:'oak',cyber:'grate',noir:'ncobble',desert:'grate'};
let avail=x=>x&&!x.city&&!x.craftOnly&&!(x.noMec&&here()==='mecharis')&&(!x.mcOn||!!MCF_BR&&!x.no&&here()==='mecharis')&&(CREATIVE||mcfAvail(x)||(x.mcr?!!mcfOpen&&mcfOpen(x.mcr):x.from?been(x.from)||!!x.sk2&&skillHas(x.sk2)/* a skill opens it as well (13zx-biz-hotel-1) */||!!(profile.kept&&profile.kept[x.id])||x.th==='cyber'&&(theme==='cyber'||theme==='desert'):x.lic?bolLic(x.lic):x.skill?skillHas(x.skill)||!!x.lic2&&bolLic(x.lic2):(x.th==='earth'||theme==='cyber'||theme==='desert')));/* the desert city sells both farm and neon things */
function setTheme(th){
  if(th===theme)return;theme=th;const DS=th==='desert',E=th!=='cyber'&&!DS,NO=th==='noir';
  /* the desert city: sunny sand and blue water like the farm planets, but a hot orange-pink sky glow, neon that blooms,
     flying cars overhead and no clouds */
  planetMat.uniforms.uEarth.value=th==='cyber'?0:1;planetMat.uniforms.uNoir.value=NO?1:0;planetMat.uniforms.uDesert.value=DS?1:0;farBlur.uniforms.uNoir.value=NO?1:0;
  /* the city planet ('desert' theme, from when it was sand): a smoggy violet dusk so the neon and the screens glow */
  atmoMat.uniforms.uA.value.set(DS?0x6a2a7a:E?0x7fc4ff:0xff26b3);atmoMat.uniforms.uB.value.set(DS?0x2a6a8a:E?0xe8f6ff:0x19d9ff);
  bloom.strength=DS?.55:E?.14:.6;bloom.threshold=DS?.86:E?.95:.82;renderer.toneMappingExposure=DS?1.1:E?1:1.15;
  amb.color.set(DS?0x9a8ad8:E?0xdfe8ff:0x6b5aa8);amb.intensity=DS?.75:E?1.05:.75;sun.color.set(DS?0xffb88a:E?0xfff0d6:0xc8dcff);sun.intensity=DS?1.5:E?2.6:1.7;rim.color.set(DS?0xff3fb8:E?0xa8d4ff:0xff3fb8);rim.intensity=DS?1.1:E?.5:.7;
  cars.forEach(c=>c.im.visible=!E);clouds.visible=E;giant.visible=!E&&!DS;
  if(!avail(WALL_BY[wallStyle]))wallStyle=WALL_DEF[th];if(!avail(FLOOR_BY[floorStyle]))floorStyle=FLOOR_DEF[th];
  if(tab==='neon'&&E)tab='build';
}
function applyLevel(){const r=(state.size||20)/2;setTheme(state.theme||'earth');
  if(r!==curR){curR=R=r;buildPlanet();atmo.scale.setScalar(R);cam.dist=Math.min(cam.dist,maxDist());}
  if(lvl>maxLv())setLvl(maxLv(),true);else updLvl();}
const maxDist=()=>R*4.2+20;

