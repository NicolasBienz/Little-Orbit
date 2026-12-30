/* ---------- storages for everything ----------
   Six things that keep whatever you put in: chest (16 kinds), chest of drawers (20), cabinet (24), barrel (8), storage rack (48), wall box (6); any number of each kind. Food and seeds get older in them as in the bag (FR_BOX .age): only the fridge, the crate and the sacks keep food fresh.
   What's in one stands in profile.fridges[rec.fid] like the fridge's (12v5), so moving, undo, selling and clearing a lot can't copy or lose it. Its screen: 13zx-store-6screen.js.
   This file: STO (the list), the shapes they share (STO.k), how they open (stoRun), the things you see inside (STO.fill) and the name on them (rec.stn). The looks: 13zx-store-2chest, -3cabinet, -4rack.
   A style's own row so = {mv: what moves, at: where things lie, lab: where its name stands, all: you see in while it's shut}
     mv:  [[part, 'rx'|'ry'|'rz'|'x'|'y'|'z'|'sq' (rolled up: a negative part of its height), how far, how late 0..1], ...]    a part may have several rows
     at:  [[x, y, z, size, part], ...]    size = how wide a thing may be (metres); part: it moves along with that drawer or lid
     lab: [x, y, z, w, part, rx, ry]      the middle of its name plate, facing +z */
var STO={T:{stchest:16,stdrawer:20,stcab:24,stbarrel:8,strack:48,stwall:6},M:new Map(),Q:[],lab:new Map(),gulp:new Map(),k:{},near:11};
var stoIs=t=>!!STO.T[t];
{const PI=Math.PI,TAU=PI*2,S=SHP,NM={stchest:'Chest',stdrawer:'Chest of drawers',stcab:'Cabinet',stbarrel:'Storage barrel',strack:'Storage rack',stwall:'Wall box'},PR={stchest:120,stdrawer:160,stcab:220,stbarrel:60,strack:380,stwall:45};
STO.name=NM;
for(const id in STO.T){const d={id,name:NM[id],cat:'home',th:'earth',price:PR[id],make(){return new THREE.Group();}};if(id==='stwall')d.wall=1;ITEMS.push(d);ITEM_BY[id]=d;}
Object.assign(RAD,{stchest:.62,stdrawer:.6,stcab:.62,stbarrel:.42,strack:1});
/* what can't be put away: things there is only one of, and what isn't a thing of its own */
const NO=new Set(['carkey','luxwand','fabricator','computer','dvbottle','bolbit','fspoiled','scanner']);
STO.no=NO;STO.ok=k=>!NO.has(k)&&!(typeof HOT_FREE==='object'&&HOT_FREE&&HOT_FREE.has&&HOT_FREE.has(k));
for(const id in STO.T)FR_BOX[id]={n:NM[id],ok:k=>STO.ok(k),own:1,age:1,sl:STO.T[id],full:`${NM[id]} full · it holds ${STO.T[id]} kinds of things`,mine:'Your bag',none:'Nothing in your bag.',back:`What was in the ${NM[id].toLowerCase()} is in your bag`};

/* ================= shapes they share ================= */
const Q=STO.k;
/* four walls and a floor, open at the top: w wide, d deep, from y0 to y1, t thick */
Q.tub=(Z,m,w,d,y0,y1,t,o={})=>{const h=y1-y0,y=(y0+y1)/2,n=o.n||1,g=o.gap||.003;for(let i=0;i<n;i++){const hh=h/n,yy=y0+hh*(i+.5);for(const e of[-1,1]){Z.b(w,hh-(n>1?g:0),t,m,0,yy,e*(d/2-t/2),{gr:o.gr||'h',b:o.b||.004});Z.b(t,hh-(n>1?g:0),d-2*t,m,e*(w/2-t/2),yy,0,{gr:o.gr==='v'?'v':'z',b:o.b||.004});}}if(n>1){for(const e of[-1,1]){Z.b(w-.012,h-.01,.004,Z.dk,0,y,e*(d/2-t),{b:.0005});Z.b(.004,h-.01,d-t*2,Z.dk,e*(w/2-t),y,0,{b:.0005});}}Z.b(w-t,.02,d-t,o.mf||m,0,y0+.012,0,{b:.002});};
/* boards (n) along a half round roof w wide over a depth d, rise high, hinged at z 0; off: that much further out. from..to: which part of the bow */
Q.bow=(Z,m,w,d,rise,t,x,o={})=>{const n=o.n||9,f=o.off||0,a0=o.a0??0,a1=o.a1??PI,P=a=>[d/2-Math.cos(a)*(d/2+f),(o.y||0)+Math.sin(a)*(rise+f)];for(let i=0;i<n;i++){const[z0,y0]=P(a0+(a1-a0)*i/n),[z1,y1]=P(a0+(a1-a0)*(i+1)/n);Z.b(w,t,Math.hypot(z1-z0,y1-y0)+(o.ov??.004),o.m2&&i%2?o.m2:m,x||0,(y0+y1)/2,(z0+z1)/2,{gr:o.gr||'h',rx:-Math.atan2(y1-y0,z1-z0),b:o.b||.003});if(o.rv&&i%o.rv===0)for(const e of o.rx||[0]){const a=a0+(a1-a0)*(i+.5)/n,[z,y]=P(a);Z.at((x||0)+e,y+Math.sin(a)*(t/2),z-Math.cos(a)*(t/2),0,()=>Z.rv([0,0,0],[0,0,0],1,o.rr||.008,o.rm||Z.st,'y'),-(a-PI/2)*-1);}}};
/* the half round end of such a roof */
Q.bowEnd=(Z,m,d,rise,t,x,o={})=>{const O=[];for(let i=0;i<=18;i++){const a=PI*i/18;O.push([Math.cos(a)*(d/2-.004),(o.y||0)+Math.sin(a)*rise]);}Z.pl(O,t,m,x,0,d/2,{ry:PI/2,b:.003});};
/* a rope handle on the side e (-1 left, 1 right) of a box w wide */
Q.rope=(Z,e,w,y,o={})=>Z.at(e*w/2,y,o.z||0,e*PI/2,()=>{for(const q of[-1,1])Z.sp(.020,o.m2||Z.c(0xb8904e),q*.095,.02,.014);Z.rd([[-.095,.02,.016],[-.088,-.045,.040],[0,-.070,.052],[.088,-.045,.040],[.095,.02,.016]],.0115,o.m||Z.c(0xe0c48e),{n:22,s:8});});
/* a swinging metal handle on the side */
Q.grip=(Z,e,w,y,m,o={})=>Z.at(e*w/2,y,o.z||0,e*PI/2,()=>{const l=o.l||.09;for(const q of[-1,1])Z.b(.028,.044,.014,m,q*l,.018,.004,{b:.004});Z.rd([[-l,.016,.014],[-l*.92,-.040,.030],[l*.92,-.040,.030],[l,.016,.014]],o.r||.0095,m,{n:18,s:8});});
/* an iron corner over a box's edge: at the corner (x,z) with signs a,b */
Q.corner=(Z,m,x,y,z,a,b,h,o={})=>{const w=o.w||.055,t=.005;Z.b(w,h,t,m,x-a*w/2+a*t,y,z+b*t/2,{b:.0015});Z.b(t,h,w,m,x+a*t/2,y,z-b*w/2+b*t,{b:.0015});if(o.rv!==0)for(const q of[-1,1]){Z.rv([x-a*w*.55,y+q*h*.3,z+b*t],[x-a*w*.55,y+q*h*.3,z+b*t],1,.006,o.rm||m,b>0?'z':'-z');Z.rv([x+a*t,y+q*h*.3,z-b*w*.55],[x+a*t,y+q*h*.3,z-b*w*.55],1,.006,o.rm||m,a>0?'x':'-x');}};
/* a keyhole plate */Q.key=(Z,m,x,y,z,s=1)=>{Z.pl(S.ell(.024*s,.034*s,20),.006,m,x,y,z+.003,{b:.0015});Z.cy(.0065*s,.003,Z.dk,x,y+.006*s,z+.007,{d:'z',n:10});Z.b(.006*s,.020*s,.003,Z.dk,x,y-.008*s,z+.007,{b:.0004});};
/* a ball foot */Q.bun=(Z,m,x,z,r=.05,h=.06)=>Z.la([[0,0],[r*.55,0],[r*.95,h*.22],[r,h*.48],[r*.9,h*.76],[r*.55,h*.94],[r*.55,h],[0,h]],m,x,0,z,{n:18});
/* a wheel on a fork, its floor at y 0 */Q.castor=(Z,m,x,z,r=.034)=>{Z.cy(r,.022,Z.rub,x,r,z+.012,{d:'x',n:18});Z.cy(r*.5,.026,m,x,r,z+.012,{d:'x',n:12});for(const e of[-1,1])Z.b(.004,r*1.5,.026,m,x+e*.016,r*1.35,z+.008,{b:.001});Z.b(.040,.006,.040,m,x,r*2.1,z,{b:.0015});};
/* round staves: an upright cask with its floor at y0; R(v) its radius at v 0..1 */
const staveG=(R,H,n,t,gap)=>{const M=10,k=[],I=[],p=[],w=u=>TAU*u/n/2-gap/2;for(let j=0;j<=M;j++){const v=j/M,r=R(v),a=w(1)-gap*.5/r,b=(TAU/n/2)-gap/r;k.push([r,v*H]);for(const[q,rr]of[[-b,r],[-b/2,r],[0,r],[b/2,r],[b,r],[b,r-t],[-b,r-t]])p.push(Math.sin(q)*rr,v*H,Math.cos(q)*rr);}const N=7;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,b,b+N,a,b+N,a+N);}for(const[j,s]of[[0,0],[M,1]])for(let i=1;i<N-1;i++){const a=j*N;s?I.push(a,a+i,a+i+1):I.push(a,a+i+1,a+i);}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();
  /* smooth up its length */const P=g.attributes.position,No=g.attributes.normal,m=new Map(),K=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(q=>Math.round(q*1e4)).join();for(let i=0;i<P.count;i++){const s=K(i);(m.get(s)||m.set(s,[]).get(s)).push(i);}const o=new Float32Array(No.count*3);for(const l of m.values())for(const i of l){let x=0,y=0,z=0;for(const j of l){const c=No.getX(i)*No.getX(j)+No.getY(i)*No.getY(j)+No.getZ(i)*No.getZ(j);if(c>.8){x+=No.getX(j);y+=No.getY(j);z+=No.getZ(j);}}const q=Math.hypot(x,y,z)||1;o.set([x/q,y/q,z/q],i*3);}No.array.set(o);return g;};
Q.cask=(Z,R,H,m,h,o={})=>{const n=o.n||18,G=staveG(R,H,n,o.t||.022,.0022);for(let i=0;i<n;i++)Z.put(G,o.m2&&i%2?o.m2:m,0,o.y||0,0,{ry:i/n*TAU});Z.cy(R(0)-(o.t||.022)*.6,.004,Z.dk,0,(o.y||0)+.03,0,{n:24});/* dark behind the gaps */Z.put(new THREE.CylinderGeometry(R(1)-.0215,R(0)-.0215,H-.02,24,1,true),Z.dk,0,(o.y||0)+H/2,0);
  for(const[v,w]of o.hoops||[[.05,.040],[.25,.032],[.75,.032],[.95,.040]]){const a=Math.max(0,v-w/H/2),b=Math.min(1,v+w/H/2),r0=R(a),r1=R(b);Z.la([[r0-.003,a*H],[r0+.0045,a*H],[(r0+r1)/2+.0065,(a+b)/2*H],[r1+.0045,b*H],[r1-.003,b*H]],h,0,o.y||0,0,{n:36});for(const d of[-.03,.03]){const t=v*17+d/r0*.6,r=(r0+r1)/2+.006;Z.at(Math.sin(t)*r,(o.y||0)+v*H,Math.cos(t)*r,t,()=>Z.rv([0,0,0],[0,0,0],1,.0065,o.rm||h));}}};
/* a round lid of boards, its underside at y */
Q.lid=(Z,r,m,y,o={})=>{const k=o.k||6,t=o.t||.022;for(let i=0;i<k;i++){const x0=-r+2*r*i/k+.0012,x1=-r+2*r*(i+1)/k-.0012,O=[],q=8;for(let j=0;j<=q;j++){const x=x0+(x1-x0)*j/q;O.push([x,-Math.sqrt(Math.max(0,r*r-x*x))]);}for(let j=q;j>=0;j--){const x=x0+(x1-x0)*j/q;O.push([x,Math.sqrt(Math.max(0,r*r-x*x))]);}Z.pl(O,t,m,0,y+t/2,o.z||0,{rx:-PI/2,b:.0025});}};
Q.belly=(e,m)=>v=>e+(m-e)*(1-Math.pow(2*v-1,2));
/* the inside of a drawer: front at z 0 looking +z (you draw that), w × h × d behind it */
Q.drw=(Z,m,w,h,d)=>{for(const e of[-1,1])Z.b(.010,h*.80,d,m,e*(w/2-.008),-h*.06,-d/2,{gr:'z',b:.001});Z.b(w-.018,.007,d,m,0,-h*.46+.004,-d/2,{gr:'z',b:.001});Z.b(w-.026,h*.72,.010,m,0,-h*.08,-d+.005,{gr:'h',b:.001});};
/* rows of places: nx beside each other over w, nz behind each other over d */
Q.grid=(nx,nz,w,d,y,s,p,x=0,z=0)=>{const L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)L.push([x+(nx>1?(i/(nx-1)-.5)*w:0),y,z+(nz>1?(j/(nz-1)-.5)*d:0),s,p]);return L;};

/* ================= the things you see inside =================
   every item's own model (lhMake), once: its parts melted together by material and made lighter, so forty of them on a rack are cheap. Made one a frame, only when somebody is near */
const lite=(L,c)=>{/* points in cells of c metres that look the same way become one. Everything else a point carries (colours, the machines' aC) comes along */const P=[],N=[],I=[],m=new Map(),nn=new THREE.Vector3(),pp=new THREE.Vector3(),nm=new THREE.Matrix3(),tx=L.some(o=>o.material.map),E={};let n0=0;
  for(const o of L)for(const k in o.geometry.attributes)if(k!=='position'&&k!=='normal'&&!k.startsWith('skin')&&!E[k]){const a=o.geometry.attributes[k];E[k]={s:a.itemSize,n:a.normalized,A:(a.array||a.data.array).constructor,v:[],c:/^(color|aC)$/.test(k),f:(a.array||a.data.array).constructor===Float32Array&&!a.normalized};}
  const G4=['getX','getY','getZ','getW'];
  for(const o of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,X=g.index,ct=X?X.count:p.count;nm.getNormalMatrix(o.matrixWorld);const fl=o.matrixWorld.determinant()<0,id=new Int32Array(p.count).fill(-1),at=i=>{if(id[i]>=0)return id[i];pp.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(n)nn.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();else nn.set(0,1,0);let k=Math.round(pp.x/c)+','+Math.round(pp.y/c)+','+Math.round(pp.z/c)+'|'+Math.round(nn.x*1.4)+Math.round(nn.y*1.4)+Math.round(nn.z*1.4);
      for(const e in E){const a=g.attributes[e];if(!a)continue;if(E[e].c)for(let q=0;q<Math.min(3,a.itemSize);q++)k+=','+Math.round(a[G4[q]](i)*(E[e].f||E[e].n?12:.05));else if(e==='uv'&&tx)k+='|'+Math.round(a.getX(i)*24)+','+Math.round(a.getY(i)*24);}
      let r=m.get(k);if(r==null){r=n0++;m.set(k,r);P.push(pp.x,pp.y,pp.z);N.push(nn.x,nn.y,nn.z);for(const e in E){const a=g.attributes[e];for(let q=0;q<E[e].s;q++)E[e].v.push(a&&q<a.itemSize?a[G4[q]](i):E[e].c?1:0);}}return id[i]=r;};
    for(let t=0;t+2<ct;t+=3){let a=at(X?X.getX(t):t),b=at(X?X.getX(t+1):t+1),d=at(X?X.getX(t+2):t+2);if(a===b||b===d||a===d)continue;if(fl)[b,d]=[d,b];I.push(a,b,d);}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));for(const e in E){const q=E[e],A=new THREE.BufferAttribute(new q.A(q.v.length),q.s,q.n);G.setAttribute(e,A);for(let i=0;i<n0;i++)for(let k=0;k<q.s;k++)A['set'+'XYZW'[k]](i,q.v[i*q.s+k]);}G.setIndex(I);return G;};
STO.lite=lite;
/* a parcel for what has no model of its own */
const parcel=()=>{const g=new THREE.Group(),b=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),toonMat(c));o.position.set(x,y,z);g.add(o);};b(.15,.11,.12,'#c99a62',0,.055,0);b(.154,.114,.014,'#f0e2c0',0,.055,0);b(.014,.114,.124,'#f0e2c0',0,.055,0);for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.TorusGeometry(.016,.005,6,12),toonMat('#f0e2c0'));o.position.set(s*.018,.120,0);o.rotation.set(.5,s*.5,0);g.add(o);}return g;};
/* {L: [[shape, material]...], w, h}: 1 m wide at most, standing on y 0, its middle on x 0 z 0; null while it's on its way */
STO.model=k=>{const e=STO.M.get(k);if(e&&e.L)return e;if(!e){STO.M.set(k,{n:0,t:0});STO.Q.push(k);}return null;};
const make=k=>{const e=STO.M.get(k);let o=null;try{o=lhMake(k);}catch(q){}if(!o&&e.n++<14){e.t=performance.now()+(e.n<4?250:900);STO.Q.push(k);return;}if(!o)o=parcel();
  const W=new THREE.Group();W.add(o);W.updateMatrixWorld(true);const by=new Map(),b=new THREE.Box3(),q=new THREE.Box3();W.traverse(m=>{if(!m.isMesh||!m.visible||m.isSkinnedMesh||m.isInstancedMesh||m.userData.ink||m.material&&m.material.side===THREE.BackSide||!m.geometry.attributes.position)return;let v=m;while(v){if(!v.visible)return;v=v.parent;}const M=Array.isArray(m.material)?m.material[0]:m.material;if(M.isShaderMaterial&&!M.uniforms?.map&&M.transparent)return;q.setFromObject(m);if(!isFinite(q.min.x))return;b.union(q);(by.get(M)||by.set(M,[]).get(M)).push(m);});
  if(!by.size||b.isEmpty()){e.L=[];e.w=e.h=1;return;}const z=b.getSize(new V3()),c=b.getCenter(new V3()),s=1/Math.max(z.x,z.z,z.y*.8);e.L=[];for(const[M,l]of by){const g=lite(l,Math.max(z.x,z.y,z.z)/52);g.translate(-c.x,-b.min.y,-c.z);g.scale(s,s,s);if(g.index.count)e.L.push([g,M]);}e.w=Math.max(z.x,z.z)*s;e.h=z.y*s;STO.mv=(STO.mv||0)+1;};
/* one of k as a group, s wide */
STO.one=(k,s)=>{const e=STO.model(k);if(!e)return null;const g=new THREE.Group();for(const[ge,m]of e.L){const o=new THREE.Mesh(ge,m);o.raycast=()=>{};o.userData.recvShadow=1;o.receiveShadow=true;o.userData.noShadow=1;g.add(o);}g.scale.setScalar(s);return g;};
var stoWork=()=>{if(!STO.Q.length)return;const now=performance.now(),i=STO.Q.findIndex(k=>!(STO.M.get(k).t>now));if(i>=0)make(STO.Q.splice(i,1)[0]);};
const frs=(k)=>{let h=0;for(let i=0;i<k.length;i++)h=h*31+k.charCodeAt(i)|0;return Math.abs(h);};
/* puts what's in F on the places; true when all of it is there */
STO.fill=(G,P,so,F,h)=>{for(const o of h.L)o.parent&&o.parent.remove(o);h.L=[];if(!F)return true;let all=true;const K=F.s.filter(Boolean).map(q=>q.k),A=so.at;for(let i=0;i<K.length&&i<A.length;i++){const[x,y,z,s,p]=A[i],e=STO.model(K[i]);if(!e){all=false;continue;}const o=STO.one(K[i],s*.92);o.position.set(x,y,z);o.rotation.y=((frs(K[i])%100)/100-.5)*.7;const to=p&&P[p]||G.children[0];to.add(o);h.L.push(o);}
  return all;};

/* ================= the name on it ================= */
const plate=n=>{let e=STO.lab.get(n);if(e)return e;const c=document.createElement('canvas');c.width=384;c.height=96;const x=c.getContext('2d');x.fillStyle='#fbf0d4';x.fillRect(0,0,384,96);x.strokeStyle='#1b1a1e';x.lineWidth=5;x.strokeRect(9,9,366,78);let f=58;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1b1a1e';do{x.font=`700 ${f}px "Fredoka","Baloo 2",system-ui,sans-serif`;f-=2;}while(x.measureText(n).width>344&&f>20);x.fillText(n,192,51,346);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;e=new THREE.MeshStandardMaterial({map:t,roughness:.8});e.userData.noInk=1;if(STO.lab.size>150){const k=STO.lab.keys().next().value,o=STO.lab.get(k);if(!o.used){o.map.dispose();o.dispose();STO.lab.delete(k);}}STO.lab.set(n,e);return e;};
let pg=null,rg=null;
STO.label=(G,P,so,rec,h)=>{const n=rec&&rec.stn||'';if(h.n===n)return;h.n=n;if(h.lb){h.lb.parent&&h.lb.parent.remove(h.lb);h.lb=null;}if(!n||!so.lab)return;const[x,y,z,w,p,rx,ry]=so.lab,g=new THREE.Group();if(!pg){pg=new THREE.PlaneGeometry(1,.25);rg=new THREE.BoxGeometry(1.07,.31,.04);}const a=new THREE.Mesh(rg,stMat('stplate',{color:0xb98a3a,roughness:.35,metalness:.8})),b=new THREE.Mesh(pg,plate(n));b.position.z=.0225;for(const o of[a,b]){o.raycast=()=>{};o.userData.noShadow=1;o.receiveShadow=true;}g.add(a,b);g.scale.setScalar(w);g.position.set(x,y,z);g.rotation.set(rx||0,ry||0,0);(p&&P[p]||G.children[0]).add(g);h.lb=g;};

/* ================= how they open ================= while their screen is up, or for a moment when something falls in (STO.gulp: fid → until when) */
const _p=new THREE.Vector3();
STO.run=(P,rec,L,G)=>{const st=ITEM_BY[rec&&rec.type||G.userData.stT]?.sty?.by[L.s]||{},so=st.so||{mv:[],at:[]},M=so.mv.map(m=>({p:P[m[0]],ax:m[1],a:m[2],d:m[3]||0,e:0,v:0,b:P[m[0]]?(m[1][0]==='r'||m[1]==='sq'?0:P[m[0]].position[m[1]]):0})).filter(m=>m.p),h={L:[],n:''};let d0=0;
  let k=0,l=0,was=false,ver=-1,mv=-1,t0=0,id=null,seen=false,sq=0,sv=0,lk=0;
  const pose=()=>{for(const m of M){if(m.ax[0]==='r')m.p.rotation[m.ax[1]]=m.a*m.e;else if(m.ax==='sq'){m.p.scale.y=1+m.a*m.e;m.p.scale.z=1+m.a*.8*m.e;}else m.p.position[m.ax]=m.b+m.a*m.e;}};
  return t=>{const dt=Math.min(.05,Math.max(0,t-l));l=t;if(!rec)return;const now=performance.now(),gu=rec.fid&&STO.gulp.get(rec.fid),open=!!(rec.fid&&(FR.fid===rec.fid||gu&&gu>now));
    if(was!==open){was=open;if(d0<STO.near)STO.sound(rec.type,open,so,L.s);if(!open)sv-=1.6;}
    /* 0..1: how far along the whole opening is; each part has its own share of it, with a bounce at the end */
    let mvs=0;const goal=open?1:0;if(k!==goal){k=goal>k?Math.min(1,k+dt*2.6):Math.max(0,k-dt*3.4);mvs=1;}
    for(const m of M){const g=goal?(k>m.d*.75?1:0):(k<1-m.d*.75?0:1);if(m.e===g&&!m.v)continue;m.v+=((g-m.e)*(g?95:150))*dt;m.v*=Math.pow(g?.0012:.0002,dt);m.e+=m.v*dt;if(m.e<0){m.e=0;m.v=m.v<-1?-m.v*.18:0;}if(Math.abs(m.e-g)<.0012&&Math.abs(m.v)<.012){m.e=g;m.v=0;}mvs=1;}
    /* it swallows: down and wide, up and thin */if(gu&&gu.hit){}const hit=STO.hit&&rec.fid?STO.hit.get(rec.fid):0;if(hit){STO.hit.delete(rec.fid);sv+=hit;}
    if(sq||sv){sv+=-sq*260*dt;sv*=Math.pow(.002,dt);sq+=sv*dt;if(Math.abs(sq)<.0008&&Math.abs(sv)<.01)sq=sv=0;const g=G.children[0],s=(ITEM_BY[rec.type].sty.own?1:rec.sz||1);if(!ITEM_BY[rec.type].wall)g.scale.set(s*(1+sq*.05),s*(1-sq*.07),s*(1+sq*.05));mvs=1;}
    if(mvs)pose();
    /* what's in it and its name: only from near */if(now<lk&&!mvs&&ver===FR.v&&mv===STO.mv)return;lk=now+400+(t*37%1)*120;const d=d0=camera.position.distanceTo(G.getWorldPosition(_p)),far=STO.near*(rec.type==='strack'?1:.9),shw=d<far&&(so.all||k>.02||open);
    if(shw){if(!seen||ver!==FR.v||id!==rec.fid||t0&&mv!==STO.mv){ver=FR.v;id=rec.fid;mv=STO.mv;const F=frOf(rec.fid),sg=F?F.s.map(q=>q?q.k:'').join():'';if(!seen||sg!==h.sg||t0){h.sg=sg;t0=STO.fill(G,P,so,F,h)?0:1;}seen=true;}}
    else{if(seen){seen=false;for(const o of h.L)o.parent&&o.parent.remove(o);h.L=[];h.sg=null;}ver=FR.v;mv=STO.mv;}
    if(d<STO.near+3)STO.label(G,P,so,rec,h);else if(h.lb)h.n='\u0001',h.lb.parent&&h.lb.parent.remove(h.lb),h.lb=null;};};
STO.hit=new Map();
/* zxStyled for a storage: every style with its row so */
STO.styled=(id,o)=>zxStyled(id,{near:12,grain:1.4,ink:.008,anim:STO.run,sz:[.7,1.4],...o});}
{const f0=useTick;useTick=function(dt){try{stoWork();}catch(e){console.error(e);}return f0(dt);};}
