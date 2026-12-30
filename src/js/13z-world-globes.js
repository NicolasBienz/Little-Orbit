/* ---------- the worlds on the big screen: a little turning model of each ----------
   Every card in the worlds menu (14, worldCard → glbHTML) has a canvas; while the screen is open the home globe's loop (homeSpin, 14) calls
   glbFrame, which draws them a couple per frame with the home globe's own renderer (HP.r) and copies the picture over.
   A world's model: the same ground and water as the real planet (miniGround) on a coarser ball, and on it everything that stands there as chunky
   simple shapes: glbLite takes the real model of each kind of thing and melts its corners together on a coarse grid. On big planets things are drawn
   larger and fewer, so a town still reads as a town. Built a few milliseconds a frame (glbBuild), kept until the world has changed (glbSig).
   Nothing is ever built, compiled or uploaded while the screen opens: all of it is one queue of small steps (SCR.q, scrWork: a few ms a frame)
   that already runs while you sit or stand in the rocket (from frame()) and goes on while the screen is open (from homeSpin, 14). A globe is
   drawn once its shaders are ready (scrReady waits for them without blocking) and an old one stays until the new one is done. The cards' canvases are kept
   between openings (GLB.cvs), so what was drawn last time is there at once. Behind the open screen the world isn't drawn (scrCovers)
   Worlds that aren't unlocked: thick drifting clouds with only a blur of colour behind them (GLB_CLOUD); unlocking one blows them away */
var GLB={m:new Map(),open:{},lite:new Map(),avg:new WeakMap(),n:0,err:0,sc:null,cam:null,piv:null,ls:null,lm:null,cvs:new Map(),rev:{},ready:0};
var SCR={q:[],on:null,tx:new WeakSet(),wh:''};
function glbHTML(id,c){return`<canvas class="glb" width="208" height="208" data-g="${id}" data-c="${c[0]},${c[1]}" aria-hidden="true"></canvas>`;}
const glbLocked=id=>STORY_WORLDS.some(w=>w.id===id)&&!storyOpen(id);
/* one colour for a whole material: its picture's average times its tint */
function glbAvg(m){let c=GLB.avg.get(m);if(c)return c;c=new THREE.Color(.6,.55,.5);
  try{if(m.color)c.copy(m.color);else if(m.uniforms){for(const k of['uCol','uColor','uC','color','uBase','uA'])if(m.uniforms[k]&&m.uniforms[k].value&&m.uniforms[k].value.isColor){c.copy(m.uniforms[k].value);break;}}
    const t=m.map||(m.uniforms&&m.uniforms.map&&m.uniforms.map.value),im=t&&(t.image||t.source?.data);
    if(im&&im.width){const cv=GLB.cv||(GLB.cv=document.createElement('canvas'));cv.width=cv.height=8;const x=cv.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,8,8);x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0,w=0;for(let i=0;i<256;i+=4){const a=d[i+3];r+=d[i]*a;g+=d[i+1]*a;b+=d[i+2]*a;w+=a;}
      if(w>0){const q=new THREE.Color().setRGB(r/w/255,g/w/255,b/w/255,THREE.SRGBColorSpace);if(m.color)c.multiply(q);else c.copy(q);}}
    if(m.emissive&&m.emissiveIntensity&&!m.emissiveMap){c.r=Math.max(c.r,m.emissive.r);c.g=Math.max(c.g,m.emissive.g);c.b=Math.max(c.b,m.emissive.b);}}catch(e){}
  GLB.avg.set(m,c);return c;}
/* the simple version of a model: corners that fall in the same cell of a coarse grid become one, triangles that collapse are dropped */
function glbMelt(root,K=6){const it=glbMeltJob(root,K);for(;;){const r=it.next();if(r.done)return r.value;}}
function* glbMeltJob(root,K=6){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),L=[],box=new THREE.Box3(),v=new V3(),M=new THREE.Matrix4(),I=new THREE.Matrix4();
  root.traverse(o=>{if(!o.isMesh||o.userData.ink||!o.visible||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.side===THREE.BackSide||m.blending===THREE.AdditiveBlending||(m.transparent&&m.opacity<.25))return;
    const n=o.isInstancedMesh?Math.min(o.count,60):1;for(let i=0;i<n;i++){M.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiply(I);}L.push([o.geometry,m,M.clone()]);}});
  for(const[g,,mm]of L){if(!g.boundingBox){g.computeBoundingBox();yield;}const b=g.boundingBox;if(!isFinite(b.min.x))continue;for(let k=0;k<8;k++)box.expandByPoint(v.set(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).applyMatrix4(mm));}
  if(box.isEmpty())return{pos:[],col:[],size:0,h:0};const sz=box.getSize(new V3()),size=Math.max(sz.x,sz.y,sz.z),cell=Math.max(size/K,.02),/* across a thin side the grid is finer, or a post would melt to a line */ce=[sz.x,sz.y,sz.z].map(d=>Math.min(cell,Math.max(d*.55,.02))),C=new Map(),A=[],tri=new Set(),out=[];
  const id=(p,c,w)=>{const k=Math.floor((p.x-box.min.x)/ce[0])+64*Math.floor((p.y-box.min.y)/ce[1])+4096*Math.floor((p.z-box.min.z)/ce[2]);let i=C.get(k);if(i==null){i=A.length;C.set(k,i);A.push([0,0,0,0,0,0,0]);}const a=A[i];a[0]+=p.x;a[1]+=p.y;a[2]+=p.z;a[3]+=c.r*w.r;a[4]+=c.g*w.g;a[5]+=c.b*w.b;a[6]++;return i;};
  const W=new THREE.Color(1,1,1),wc=new THREE.Color();let wk0=0;
  for(const[g,m,mm]of L){const P=g.attributes.position,X=g.index,c=glbAvg(m),VC=m.vertexColors&&g.attributes.color,n=(X?X.count:P.count)/3,st=Math.max(1,Math.ceil(n/9000));
    for(let t=0;t<n;t+=st){if(++wk0%600===0)yield;const q=[0,0,0];for(let k=0;k<3;k++){const i=X?X.getX(t*3+k):t*3+k;v.fromBufferAttribute(P,i).applyMatrix4(mm);if(VC)wc.fromBufferAttribute(VC,i);q[k]=id(v,c,VC?wc:W);}
      if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;const s=[...q].sort((a,b)=>a-b),key=s[0]*1e8+s[1]*1e4+s[2];if(tri.has(key))continue;tri.add(key);out.push(q);}}
  const pos=[],col=[];for(const q of out)for(const i of q){const a=A[i],w=1/a[6];pos.push(a[0]*w,a[1]*w,a[2]*w);col.push(a[3]*w,a[4]*w,a[5]*w);}
  return{pos,col,size,h:box.max.y};}
const glbKey=rec=>rec.type+'|'+(rec.color??'')+'|'+(rec.type==='roof'?JSON.stringify([rec.shape,rec.mat,rec.ht,rec.cv,rec.ov,rec.rw,rec.rd,rec.cut,rec.trim,rec.wl]):JSON.stringify([rec.lk,rec.skin,rec.sz,rec.pk,rec.len,rec.path,rec.rh,rec.td,rec.wy,rec.type==='wplant'?rec.v:0]));
function glbLite(rec,K){const it=glbLiteJob(rec,K);for(;;){const r=it.next();if(r.done)return r.value;}}
function* glbLiteJob(rec,K,ctx=f=>f()){const k=glbKey(rec);let L=GLB.lite.get(k);if(L)return L;
  /* a thing in styles nobody has made yet is left to its own queue (12w8b2), at most 90 frames; whoever runs this in one go doesn't wait */if(ITEM_BY[rec.type]?.sty){let f=-1,n=0;for(const f0=STW.n;STW.n-f0<90&&n<2e4;n++){if(f!==STW.n){f=STW.n;n=0;if(styReady(rec,1))break;}yield;}}
  if(rec.type==='cpark')L=glbPark();else try{const ms=modelMiss.n;let bad=false;const o=ctx(()=>{STY.thin=1;try{return ITEM_BY[rec.type].make(rec);}finally{STY.thin=0;bad=ms!==modelMiss.n;}});yield;if(bad){/* its model is still on its way: this globe again when it's there */if(!GLB.owe){GLB.owe=1;modelThen(()=>{GLB.owe=0;GLB.v=(GLB.v||0)+1;});}return yield* glbMeltJob(o,K);}L=yield* glbMeltJob(o,K);}catch(e){L={pos:[],col:[],size:0,h:0};}GLB.lite.set(k,L);return L;}
/* the rocket car park: the real one takes a quarter of a second to make; from here it's a dark deck with lit lines and a few rockets */
function glbPark(){const pos=[],col=[],bx=(x,y,z,w,h,d,c)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed().attributes.position;for(let i=0;i<g.count;i++){pos.push(g.getX(i)+x,g.getY(i)+y,g.getZ(i)+z);col.push(...c);}};bx(0,0,0,PARK_W,.5,PARK_D,[.05,.05,.09]);
  for(const z of PARK_ROWS)for(let i=0;i<=PARK_COLS;i++)bx((i-PARK_COLS/2)*PARK_SP,.3,z,.35,.12,4.6,[.1,.75,.9]);for(const[x,z]of[[-10,3.4],[6,-3.4],[14,9],[-2,-9]]){bx(x,1.6,z,1.3,3,1.3,[.85,.85,.8]);bx(x,3.4,z,.8,.9,.8,[.8,.2,.12]);}return{pos,col,size:PARK_W,h:4};}
/* everything standing on the world, into one mesh; yields so a frame never gets long */
function* glbBuild(G,st){const Rf=(st.size||20)/2,wd=!!st.wild/* thousands of trees (12p5): more of them, not so big */,big=Math.max(1,Math.min(wd?2.7:6,Rf/20)),pos=[],col=[],lf=G.lf,v=new V3(),
    add=(L,mx,s)=>{for(let i=0;i<L.pos.length;i+=3){v.set(L.pos[i]*s,L.pos[i+1]*s,L.pos[i+2]*s).applyMatrix4(mx);pos.push(v.x,v.y,v.z);col.push(L.col[i],L.col[i+1],L.col[i+2]);}},
    quad=(a,b,c,d,C,k=1)=>{for(const p of[a,b,c,a,c,d]){pos.push(p.x,p.y,p.z);col.push(C.r*k,C.g*k,C.b*k);}};let n=0;
  /* floors and walls: plain slabs in their material's colour */
  const step=fn=>miniCtx(st,lf,fn);
  for(const r of Object.values(st.floors||{})){step(()=>{const F=LF.get(r.lot);if(!F)return;const M=FMATS[r.style]||(r.ceil?FMATS.plaster:FMATS.oak),Y=r.ceil?LY(r.lot,(r.l||0)+1):.06+LY(r.lot,r.l);quad(lp(F,r.i,r.j,Y),lp(F,r.i,r.j+1,Y),lp(F,r.i+1,r.j+1,Y),lp(F,r.i+1,r.j,Y),glbAvg(M));});if(++n%60===0)yield;}
  for(const r of Object.values(st.walls||{})){step(()=>{const F=LF.get(r.lot);if(!F)return;const M=WMATS[r.style]||WMATS.log,C=glbAvg(M.body||M),y0=LY(r.lot,r.l)+(isFence(r)?lvWallBase(r):0),y1=LY(r.lot,r.l)+(isFence(r)?FENCE_H+lvWallBase(r):wallH(r)),a=wallP(r,0),b=wallP(r,1),nx=-(b[1]-a[1])*.05,nz=(b[0]-a[0])*.05,q=(t,s,Y)=>{const p=t?b:a;return lp(F,p[0]+nx*s,p[1]+nz*s,Y);};
      for(const s of[1,-1]){const A=q(0,s,y0),B=q(1,s,y0),D=q(1,s,y1),E=q(0,s,y1);if(s>0)quad(A,B,D,E,C);else quad(B,A,E,D,C);}quad(q(0,1,y1),q(1,1,y1),q(1,-1,y1),q(0,-1,y1),C,.8);const dr=st.doors&&st.doors[wk(r.lot,r.i,r.j,r.d,r.l||0)];if(dr)for(const s of[1.6,-1.6]){const A=q(0,s,y0),B=q(1,s,y0),u=(p,w,t)=>p.clone().lerp(w,t);const p0=u(A,B,.25),p1=u(A,B,.75),t0=u(q(0,s,y1),q(1,s,y1),.25),t1=u(q(0,s,y1),q(1,s,y1),.75),k=.8,W={r:.16,g:.09,b:.05};if(s>0)quad(p0,p1,u(p1,t1,k),u(p0,t0,k),W);else quad(p1,p0,u(p0,t0,k),u(p1,t1,k),W);}});if(++n%30===0)yield;}
  /* things: the biggest kinds first, spaced out so they don't pile up when they're drawn larger */
  const ds=new THREE.Object3D(),put=[],L0=Object.values(st.items||{}).filter(r=>ITEM_BY[r.type]&&!r.away&&r.type!=='wreck'&&(r.p||r.lot)&&!(st.sky&&r.type!=='cpark'&&!r.lot)),kinds=[...new Set(L0.map(r=>r.type))],size={};
  for(const k of kinds){const r=L0.find(r=>r.type===k);size[k]=(yield* glbLiteJob(r,k==='ssafe'?12:6,step)).size;yield;}
  L0.sort((a,b)=>size[b.type]-size[a.type]);let free=0,on=0;
  for(const r of L0){const s0=size[r.type];if(r.lot){if(on>220||s0<.5)continue;on++;}else{if(free>=(wd?420:170))break;if(s0<(Rf<30?.45:1))continue;}
    const S=r.lot?1:s0>14?Math.max(1,big*.45):big;
    if(!r.lot){const d=new V3(...r.p).normalize(),w=s0*S*.42/Rf;if(put.some(q=>q.d.angleTo(d)<(q.w+w)*(Rf<30?.6:wd?.62:.95)))continue;put.push({d,w});free++;}
    const L=yield* glbLiteJob(r,6,step);step(()=>{try{if(r.lot){const F=LF.get(r.lot);if(!F)return;const c=itemC(r);frameOnLot(ds,F,c[0],c[1],lotY(r)+(r.y||0)+(r.hy||0),r.rot||0);}else freeFrame(ds,new V3(...r.p),new V3(...r.f),r.y||0);ds.updateMatrix();add(L,ds.matrix,S);}catch(e){}});if(++n%6===0)yield;}
  /* a few puffs of cloud over the green worlds */
  if((st.theme||'earth')==='earth'&&!st.maze&&!st.sparta&&!st.mine){const puff=new THREE.IcosahedronGeometry(1,1).attributes.position,m=new THREE.Matrix4(),W={r:1,g:1,b:1};let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let c=0;c<6;c++){const d=new V3(rn()-.5,(rn()-.5)*1.1,rn()-.5).normalize(),[a,b]=basisAt(d);for(let k=0;k<3;k++){const o=d.clone().multiplyScalar(Rf*1.2).addScaledVector(a,(k-1)*Rf*.10).addScaledVector(b,(rn()-.5)*Rf*.05),s=Rf*(k===1?.085:.055);for(let i=0;i<puff.count;i++){pos.push(o.x+puff.getX(i)*s,o.y+puff.getY(i)*s,o.z+puff.getZ(i)*s);col.push(1,1,1);}}}yield;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();yield;
  let far=Rf;for(let i=0;i<pos.length;i+=9)far=Math.max(far,Math.hypot(pos[i],pos[i+1],pos[i+2]));
  G.things=new THREE.Mesh(g,GLB.mat||(GLB.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));G.g.add(G.things);G.far=Math.max(G.far,Math.min(far,Rf*1.7));}
/* a ball of radius Rf, cut from one ball per detail */
function glbBall(Rf,det){const k='b'+Rf+'_'+det;if(GLB[k])return GLB[k];const B=GLB['u'+det]||(GLB['u'+det]=new THREE.IcosahedronGeometry(1,det)),g=new THREE.BufferGeometry(),P=B.attributes.position.array,Q=new Float32Array(P.length);for(let i=0;i<P.length;i++)Q[i]=P[i]*Rf;g.setAttribute('position',new THREE.BufferAttribute(Q,3));g.setAttribute('normal',B.attributes.normal);g.setAttribute('uv',B.attributes.uv);return GLB[k]=g;}
/* one world's globe in small steps: the ground, then everything on it, then its shaders and textures; it takes the old one's place when it's all there */
function* glbJob(id){const sig=glbSig(id),G=yield* glbMakeJob(id);yield;if(!G)return;G.sig=sig;if(G.job)yield* G.job;G.job=null;
  yield* scrReady(G.g,GLB.cam,GLB.sc);const O=GLB.m.get(id);if(O){G.t0=O.t0;G.zoom=O.zoom;O.g.removeFromParent();}else G.t0=null;GLB.m.set(id,G);
  glbShow(G);glbTiny(GLB.sc,GLB.cam);if(O){yield;copyFree([O.g]);}}
/* has this world changed since its globe was made? commit() counts changes to the world you're on */
const glbSig=id=>[GLB.rev[id]||0,GLB.v||0,id==='home'&&profile.homeBoom?1:0,id==='magic'&&profile.mag?[profile.mag.free,...(profile.mag.lit||[])].join():''].join('|');
function* glbMakeJob(id){const G={id,g:new THREE.Group(),far:1,U:null};
  if(id==='home'&&profile.homeBoom){/* Provisional Home in pieces round its glowing core */const rk=(o,c)=>new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:c,flatShading:true}));let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    G.g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,2),new THREE.MeshBasicMaterial({color:0xffb347})),new THREE.Mesh(new THREE.IcosahedronGeometry(2.7,2),new THREE.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.35,depthWrite:false})));
    for(let i=0;i<46;i++){const o=rk(0,[0x8a7560,0x6b5a4a,0x5aa040,0xa86c3a][Math.floor(rn()*4)]),a=rn()*6.283,r=5+rn()*5;o.position.set(Math.cos(a)*r,(rn()-.5)*5,Math.sin(a)*r);o.scale.set(.4+rn()*1.1,.4+rn()*.9,.4+rn()*1.1);o.rotation.set(rn()*6,rn()*6,0);G.g.add(o);}G.far=10.5;return G;}
  const st=id===here()?state:minis.get(id)?.st||loadWorld(id);if(!st)return null;G.st=st;const Rf=(st.size||20)/2;G.far=Rf;
  const det=st.mine?46:26;if(!GLB['u'+det]){GLB['u'+det]=new THREE.IcosahedronGeometry(1,det);yield;}const ball=glbBall(Rf,det),built=new Set();yield;
  miniCtx(st,[],()=>{for(const[k,r]of Object.entries(st.lots||{}))LF.set(k,prepLot(r));for(const Q of[st.floors,st.walls])for(const r of Object.values(Q||{}))if(r.lot&&LF.has(r.lot)&&built.size<24)built.add(r.lot);
    miniGround(G.g,st,Rf,built,ball);G.U=G.g.userData.U;G.lf=[...LF];});try{uploadWater();uploadLots();}catch(e){}yield;const ctx=f=>miniCtx(st,G.lf,f);
  if(G.lf.length)try{G.g.add(yield* miniLotsJob(st,built,ctx));}catch(e){}if(st.sky)try{ctx(()=>G.g.add(skyGroup(st.sky,Rf,false,true,st.items)));G.far=Rf*1.32;}catch(e){}yield;if(st.maze)try{ctx(()=>G.g.add(mzMini(st,Rf)));G.far=Rf*1.08;}catch(e){}if(farOf(st))try{ctx(()=>G.g.add(farMini(st)));G.far=Math.max(G.far,Rf+farTop(st)*.9);}catch(e){}
  G.job=glbBuild(G,st);return G;}
/* the clouds that hide a locked world: only a soft blur of its two colours shows between them. About ninety puffy cartoon clouds, each a clump of balls,
   drifting round in two layers (uOpen 0 shut … 1 blown away) */
const GLB_NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function glbBlur(){return new THREE.ShaderMaterial({transparent:true,uniforms:{uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},uSun:{value:HP.sun.clone()},uOpen:{value:0},uSd:{value:0}},
  vertexShader:'varying vec3 vP,vN;void main(){vP=position;vN=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:GLB_NOISE+`uniform float uOpen,uSd;uniform vec3 uA,uB,uSun;varying vec3 vP,vN;void main(){vec3 n=normalize(vN);float l=smoothstep(-.4,.8,dot(n,uSun)),k=.65*n3(vP*1.5+uSd)+.35*n3(vP*2.9+uSd*2.);
    vec3 c=mix(uB,uA,smoothstep(.30,.68,k))*(.22+.85*l);c=mix(c,vec3(.72,.78,.95)*(.3+.7*l),.22+.35*pow(1.-max(0.,n.z),2.));gl_FragColor=vec4(c,1.-smoothstep(.15,.7,uOpen));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});}
function* glbPuffs(seed,N,r0){const ball=new THREE.IcosahedronGeometry(1,2).attributes.position,pos=[],ctr=[],nor=[];let sd=seed;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996+rn()*.5,q=Math.sqrt(1-y*y),d=new V3(Math.cos(a)*q,y,Math.sin(a)*q).add(new V3(rn()-.5,rn()-.5,rn()-.5).multiplyScalar(.16)).normalize(),[e1]=basisAt(d),t=e1.applyAxisAngle(d,rn()*6.283),b=new V3().crossVectors(t,d),r=r0*(.8+.5*rn()),C=d.clone().multiplyScalar(1.03+.05*rn());
    for(const[u,v,s]of[[0,0,1],[.95,.12,.72],[-.92,-.05,.76],[.30,.55,.6],[-.35,-.5,.58],[1.55,.05,.42]]){const c=C.clone().addScaledVector(t,u*r).addScaledVector(b,v*r);for(let k=0;k<ball.count;k++){const nx=ball.getX(k),ny=ball.getY(k),nz=ball.getZ(k),y2=ny*.72,q=s*r;pos.push((t.x*nx+d.x*y2+b.x*nz)*q+c.x,(t.y*nx+d.y*y2+b.y*nz)*q+c.y,(t.z*nx+d.z*y2+b.z*nz)*q+c.z);nor.push(t.x*nx+d.x*ny+b.x*nz,t.y*nx+d.y*ny+b.y*nz,t.z*nx+d.z*ny+b.z*nz);ctr.push(C.x,C.y,C.z);}}yield;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(ctr,3));return g;}
function glbPuffMat(ink){return new THREE.ShaderMaterial({side:ink?THREE.BackSide:THREE.FrontSide,uniforms:{uSun:{value:HP.sun.clone()},uOpen:{value:0}},
  vertexShader:`attribute vec3 aC;uniform float uOpen;varying vec3 vN;void main(){float o=clamp(uOpen*1.6-.5*fract(aC.x*7.+aC.y*13.+aC.z*5.),0.,1.);vec3 p=aC*(1.+o*.9)+(position-aC)*(1.-o)${ink?'+normal*.013*(1.-o)':''};vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:ink?`void main(){gl_FragColor=vec4(.10,.09,.20,1.);
    #include <colorspace_fragment>
  }`:`uniform vec3 uSun;varying vec3 vN;void main(){float l=dot(normalize(vN),uSun),a=smoothstep(-.18,-.08,l),b=smoothstep(.30,.42,l);vec3 c=mix(mix(vec3(.27,.29,.50),vec3(.62,.67,.88),a),vec3(1.),b);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`});}
function* glbInit(){GLB.sc=new THREE.Scene();GLB.sc.add(new THREE.HemisphereLight(0xeaf2ff,0x4a4060,1.5));const dl=new THREE.DirectionalLight(0xfff2dc,2.7);dl.position.copy(HP.sun).multiplyScalar(10);GLB.sc.add(dl);GLB.cam=new THREE.PerspectiveCamera(26,1,.1,9000);
  GLB.piv=new THREE.Group();GLB.piv.rotation.x=.36;GLB.sc.add(GLB.piv);GLB.ls=new THREE.Scene();const p=new THREE.Group(),L=GLB.lm=[];p.rotation.x=.36;const blur=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),glbBlur());p.add(blur);L.push(blur);
  for(const[sd,n,r]of[[31,50,.155],[977,38,.12]]){const g=yield* glbPuffs(sd,n,r);for(const ink of[1,0]){const m=new THREE.Mesh(g,glbPuffMat(ink));p.add(m);L.push(m);}yield;}GLB.ls.add(p);yield* scrReady(GLB.ls,GLB.cam,GLB.ls);GLB.cam.position.set(0,0,6);GLB.cam.near=.1;GLB.cam.far=50;GLB.cam.updateProjectionMatrix();glbTiny(GLB.ls,GLB.cam);GLB.ready=1;}
function glbShow(G){GLB.piv.clear();GLB.piv.add(G.g);const z=G.far;GLB.cam.position.set(0,0,z*1.05/Math.sin(GLB.cam.fov*Math.PI/360));GLB.cam.near=z*.5;GLB.cam.far=z*9;GLB.cam.updateProjectionMatrix();GLB.cam.lookAt(0,0,0);}
/* drawn once into a corner nobody sees, so its shapes are on the graphics card before it's needed */
function glbTiny(sc,cam){const r=HP.r,ac=r.autoClear;r.autoClear=false;r.setViewport(0,0,4,4);r.setScissor(0,0,4,4);r.setScissorTest(true);try{r.render(sc,cam);}finally{r.autoClear=ac;r.setScissorTest(false);r.getSize(_glS);r.setViewport(0,0,_glS.x,_glS.y);}}
const _glQ=new THREE.Quaternion(),_glS=new THREE.Vector2();
function glbDraw(cv,t){const id=cv.dataset.g,r=HP.r,pr=r.getPixelRatio(),S=Math.min(208,HP.cv.width,HP.cv.height),s=S/pr,lock=glbLocked(id),op=GLB.open[id]?(t-GLB.open[id])/1.9:9;
  let G=null;if(!lock){G=GLB.m.get(id)||null;if(!G){if(!(op<1.05))return;}else if(G.t0==null)G.t0=t;}
  r.setViewport(0,0,s,s);r.setScissor(0,0,s,s);r.setScissorTest(true);r.setClearColor(0,0);r.clear();const ac=r.autoClear;r.autoClear=false;
  try{if(G){GLB.piv.clear();GLB.piv.add(G.g);G.g.rotation.y=(t-G.t0)*.3+id.length;G.zoom=G.zoom||G.far;G.zoom+=(G.far-G.zoom)*.08;GLB.cam.position.set(0,0,G.zoom*1.05/Math.sin(GLB.cam.fov*Math.PI/360));GLB.cam.near=G.zoom*.5;GLB.cam.far=G.zoom*9;GLB.cam.updateProjectionMatrix();GLB.cam.lookAt(0,0,0);
      if(G.U){GLB.piv.updateMatrixWorld(true);G.g.getWorldQuaternion(_glQ).invert();G.U.uLight.value.copy(HP.sun).applyQuaternion(_glQ);G.U.uTime.value=t;}r.render(GLB.sc,GLB.cam);}
    if(lock||op<1.05){const[c1,c2]=cv.dataset.c.split(','),o=lock?0:Math.max(.002,op);GLB.lm.forEach((m,i)=>{const U=m.material.uniforms;U.uOpen.value=o;if(!i){U.uA.value.set(c1);U.uB.value.set(c2);U.uSd.value=id.length*3.7+id.charCodeAt(0);}m.rotation.y=t*[.05,.09,.09,.16,.16][i]+id.length*1.7+id.charCodeAt(1);});
      GLB.cam.near=.1;GLB.cam.far=50;GLB.cam.position.set(0,0,1.24/Math.sin(GLB.cam.fov*Math.PI/360));GLB.cam.updateProjectionMatrix();GLB.cam.lookAt(0,0,0);r.clearDepth();r.render(GLB.ls,GLB.cam);}
  }finally{r.autoClear=ac;r.setScissorTest(false);r.getSize(_glS);r.setViewport(0,0,_glS.x,_glS.y);}
  const x=cv.getContext('2d');x.clearRect(0,0,208,208);x.drawImage(HP.cv,0,HP.cv.height-S,S,S,0,0,208,208);}
function glbFrame(t,dt){if(!HP.r||!GLB.ready)return;const pi=$('plInfo'),L=[...document.querySelectorAll(pi&&!pi.hidden?'#plInfo canvas.glb':'#bigScr canvas.glb')].filter(c=>c.offsetWidth);if(!L.length)return;
  /* the ones that have never been drawn first */const N=L.filter(c=>!c._dr&&(glbLocked(c.dataset.g)||GLB.m.has(c.dataset.g)));for(let k=0;k<Math.min(2,L.length);k++){const c=N[k]||L[GLB.n++%L.length];glbDraw(c,t);if(GLB.m.has(c.dataset.g)||glbLocked(c.dataset.g))c._dr=1;}}
/* put the canvases from before back into freshly written cards: they still show their world */
function glbKeep(host){for(const c of host.querySelectorAll('canvas.glb')){const k=c.dataset.g,o=GLB.cvs.get(k);if(o&&o!==c&&!(o._lk&&!glbLocked(k)&&!GLB.open[k])){o.dataset.c=c.dataset.c;c.replaceWith(o);}else GLB.cvs.set(k,c);const n=GLB.cvs.get(k);n._lk=glbLocked(k);}}
/* ---------- the queue ---------- */
/* a thing's shaders and textures, one at a time; ends when the graphics driver has finished them (it compiles on its own threads) */
function* scrReady(o,cam,sc){const M=new Map(),r=HP.r;o.traverse(q=>{if(q.material&&(q.isMesh||q.isPoints||q.isLine||q.isSprite))for(const m of[].concat(q.material)){const k=m.uuid+(q.isInstancedMesh?'i':'');if(!M.has(k))M.set(k,[m,q]);}});
  for(const[,q]of M.values()){try{r.compile({traverse:f=>f(q),traverseVisible(){}},cam,sc);}catch(e){console.warn('screen',e);}yield;}
  for(const[m]of M.values()){const T=[];for(const k in m)if(m[k]&&m[k].isTexture)T.push(m[k]);if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;for(const x of Array.isArray(v)?v:[v])if(x&&x.isTexture)T.push(x);}
    for(const x of T)if(!SCR.tx.has(x)&&!x.isRenderTargetTexture&&x.version>0){SCR.tx.add(x);try{r.initTexture(x);}catch(e){}yield;}}
  const t0=performance.now();for(const[m]of M.values()){for(;;){const p=r.properties.get(m).currentProgram;if(!p||performance.now()-t0>12000)break;if(p.isReady()){try{p.getUniforms();}catch(e){}break;}yield'wait';}yield;}}
const scrMine=()=>WORLDS.nhome&&profile.newHome?'nhome':'home';
/* what still has to be made: the clouds and your own planet, then the worlds you can fly to */
function scrPlan(){if(!GLB.sc)return glbInit();const mine=scrMine();if(!HP.g||HP.id!==mine||HP.sig!==glbSig(mine))return hpJob(mine);
  for(const id of['home','store',...STORY_WORLDS.filter(w=>w.live).map(w=>w.id),'pip'])if(id!==mine&&!glbLocked(id)&&(id==='home'||WORLDS[id])){const G=GLB.m.get(id);if(G&&G.sig===glbSig(id))continue;if((SCR.bad||(SCR.bad={}))[id]===glbSig(id))continue;SCR.bad[id]=glbSig(id);return glbJob(id);}
  return null;}
function scrWork(ms){if(SCN.el&&!SCN.el.hidden)return;if(!HP.cv){hpSetup();return;}if(!HP.r)return;const t0=performance.now();
  try{while(performance.now()-t0<ms){if(!SCR.on){SCR.on=scrPlan();if(!SCR.on)return;}const d=SCR.on.next();if(d.done)SCR.on=null;else if(d.value==='wait')return;}}catch(e){console.warn('globes',e);SCR.on=null;}}
/* from frame(): while you're in the rocket and nothing else is going on */
function scrWarm(){/* its own drawing context takes a moment to start: behind the title, not in the first second in the rocket */if(!HP.cv&&intro&&intro.menu&&!intro.land&&(profile.level||0)>=1){if((SCR.n0=(SCR.n0||0)+1)>200)hpSetup();return;}if(rkInside&&!rkInside.out&&!flight&&$('bigScr').hidden&&(profile.level||0)>=1&&!(LND.on)&&!CIN.on)scrWork(2.5);}
/* the open screen covers the view: what's behind it keeps still, and isn't drawn again unless the window changes size */
function scrCovers(){if($('bigScr').hidden&&!(SCN.el&&!SCN.el.hidden)){SCR.wh='';return false;}const k=innerWidth+'x'+innerHeight;if(SCR.wh!==k){SCR.wh=k;return false;}return true;}
