/* ---------- the worlds on the big screen: a little turning model of each ----------
   Every card in the worlds menu (14, worldCard → glbHTML) has a canvas; while the screen is open the home globe's loop (homeSpin, 14) calls
   glbFrame, which draws them a couple per frame with the home globe's own renderer (HP.r) and copies the picture over.
   A world's model: the same ground and water as the real planet (miniGround) on a coarser ball, and on it everything that stands there as chunky
   simple shapes: glbLite takes the real model of each kind of thing and melts its corners together on a coarse grid. On big planets things are drawn
   larger and fewer, so a town still reads as a town. Built a few milliseconds a frame (glbBuild), kept until the world may have changed.
   Worlds that aren't unlocked: thick drifting clouds with only a blur of colour behind them (GLB_CLOUD); unlocking one blows them away */
var GLB={m:new Map(),open:{},lite:new Map(),avg:new WeakMap(),q:[],job:null,n:0,err:0,sc:null,cam:null,piv:null,ls:null,lm:null,stale:new Set()};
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
function glbMelt(root,K=6){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),L=[],box=new THREE.Box3(),v=new V3(),M=new THREE.Matrix4(),I=new THREE.Matrix4();
  root.traverse(o=>{if(!o.isMesh||o.userData.ink||!o.visible||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.side===THREE.BackSide||m.blending===THREE.AdditiveBlending||(m.transparent&&m.opacity<.25))return;
    const n=o.isInstancedMesh?Math.min(o.count,60):1;for(let i=0;i<n;i++){M.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiply(I);}L.push([o.geometry,m,M.clone()]);}});
  for(const[g,,mm]of L){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!isFinite(b.min.x))continue;for(let k=0;k<8;k++)box.expandByPoint(v.set(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).applyMatrix4(mm));}
  if(box.isEmpty())return{pos:[],col:[],size:0,h:0};const sz=box.getSize(new V3()),size=Math.max(sz.x,sz.y,sz.z),cell=Math.max(size/K,.02),/* across a thin side the grid is finer, or a post would melt to a line */ce=[sz.x,sz.y,sz.z].map(d=>Math.min(cell,Math.max(d*.55,.02))),C=new Map(),A=[],tri=new Set(),out=[];
  const id=(p,c,w)=>{const k=Math.floor((p.x-box.min.x)/ce[0])+64*Math.floor((p.y-box.min.y)/ce[1])+4096*Math.floor((p.z-box.min.z)/ce[2]);let i=C.get(k);if(i==null){i=A.length;C.set(k,i);A.push([0,0,0,0,0,0,0]);}const a=A[i];a[0]+=p.x;a[1]+=p.y;a[2]+=p.z;a[3]+=c.r*w.r;a[4]+=c.g*w.g;a[5]+=c.b*w.b;a[6]++;return i;};
  const W=new THREE.Color(1,1,1),wc=new THREE.Color();
  for(const[g,m,mm]of L){const P=g.attributes.position,X=g.index,c=glbAvg(m),VC=m.vertexColors&&g.attributes.color,n=(X?X.count:P.count)/3,st=Math.max(1,Math.ceil(n/9000));
    for(let t=0;t<n;t+=st){const q=[0,0,0];for(let k=0;k<3;k++){const i=X?X.getX(t*3+k):t*3+k;v.fromBufferAttribute(P,i).applyMatrix4(mm);if(VC)wc.fromBufferAttribute(VC,i);q[k]=id(v,c,VC?wc:W);}
      if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;const s=[...q].sort((a,b)=>a-b),key=s[0]*1e8+s[1]*1e4+s[2];if(tri.has(key))continue;tri.add(key);out.push(q);}}
  const pos=[],col=[];for(const q of out)for(const i of q){const a=A[i],w=1/a[6];pos.push(a[0]*w,a[1]*w,a[2]*w);col.push(a[3]*w,a[4]*w,a[5]*w);}
  return{pos,col,size,h:box.max.y};}
function glbLite(rec,K){const k=rec.type+'|'+(rec.color??'')+'|'+(rec.type==='roof'?JSON.stringify([rec.shape,rec.mat,rec.ht,rec.cv,rec.ov,rec.rw,rec.rd,rec.cut,rec.trim]):JSON.stringify([rec.lk,rec.sz,rec.pk,rec.len,rec.path,rec.rh,rec.td,rec.wy]));let L=GLB.lite.get(k);if(L)return L;try{let o;try{STY.thin=1;o=ITEM_BY[rec.type].make(rec);}finally{STY.thin=0;}L=glbMelt(o,K);}catch(e){L={pos:[],col:[],size:0,h:0};}GLB.lite.set(k,L);return L;}
/* everything standing on the world, into one mesh; yields so a frame never gets long */
function* glbBuild(G,st){const Rf=(st.size||20)/2,big=Math.max(1,Math.min(6,Rf/20)),pos=[],col=[],lf=G.lf,v=new V3(),
    add=(L,mx,s)=>{for(let i=0;i<L.pos.length;i+=3){v.set(L.pos[i]*s,L.pos[i+1]*s,L.pos[i+2]*s).applyMatrix4(mx);pos.push(v.x,v.y,v.z);col.push(L.col[i],L.col[i+1],L.col[i+2]);}},
    quad=(a,b,c,d,C,k=1)=>{for(const p of[a,b,c,a,c,d]){pos.push(p.x,p.y,p.z);col.push(C.r*k,C.g*k,C.b*k);}};let n=0;
  /* floors and walls: plain slabs in their material's colour */
  const step=fn=>miniCtx(st,lf,fn);
  for(const r of Object.values(st.floors||{})){step(()=>{const F=LF.get(r.lot);if(!F)return;const M=FMATS[r.style]||(r.ceil?FMATS.plaster:FMATS.oak),Y=r.ceil?((r.l||0)+1)*WALL_H:.06+(r.l||0)*WALL_H;quad(lp(F,r.i,r.j,Y),lp(F,r.i,r.j+1,Y),lp(F,r.i+1,r.j+1,Y),lp(F,r.i+1,r.j,Y),glbAvg(M));});if(++n%60===0)yield;}
  for(const r of Object.values(st.walls||{})){step(()=>{const F=LF.get(r.lot);if(!F)return;const M=WMATS[r.style]||WMATS.log,C=glbAvg(M.body||M),y0=(r.l||0)*WALL_H+(isFence(r)?lvWallBase(r):0),y1=(r.l||0)*WALL_H+(isFence(r)?FENCE_H+lvWallBase(r):WALL_H),a=wallP(r,0),b=wallP(r,1),nx=-(b[1]-a[1])*.05,nz=(b[0]-a[0])*.05,q=(t,s,Y)=>{const p=t?b:a;return lp(F,p[0]+nx*s,p[1]+nz*s,Y);};
      for(const s of[1,-1]){const A=q(0,s,y0),B=q(1,s,y0),D=q(1,s,y1),E=q(0,s,y1);if(s>0)quad(A,B,D,E,C);else quad(B,A,E,D,C);}quad(q(0,1,y1),q(1,1,y1),q(1,-1,y1),q(0,-1,y1),C,.8);const dr=st.doors&&st.doors[wk(r.lot,r.i,r.j,r.d,r.l||0)];if(dr)for(const s of[1.6,-1.6]){const A=q(0,s,y0),B=q(1,s,y0),u=(p,w,t)=>p.clone().lerp(w,t);const p0=u(A,B,.25),p1=u(A,B,.75),t0=u(q(0,s,y1),q(1,s,y1),.25),t1=u(q(0,s,y1),q(1,s,y1),.75),k=.8,W={r:.16,g:.09,b:.05};if(s>0)quad(p0,p1,u(p1,t1,k),u(p0,t0,k),W);else quad(p1,p0,u(p0,t0,k),u(p1,t1,k),W);}});if(++n%30===0)yield;}
  /* things: the biggest kinds first, spaced out so they don't pile up when they're drawn larger */
  const ds=new THREE.Object3D(),put=[],L0=Object.values(st.items||{}).filter(r=>ITEM_BY[r.type]&&!r.away&&r.type!=='wreck'&&(r.p||r.lot)&&!(st.sky&&r.type!=='cpark'&&!r.lot)),kinds=[...new Set(L0.map(r=>r.type))],size={};
  for(const k of kinds){const r=L0.find(r=>r.type===k);step(()=>{size[k]=glbLite(r,k==='ssafe'||k==='cpark'?12:6).size;});yield;}
  L0.sort((a,b)=>size[b.type]-size[a.type]);let free=0,on=0;
  for(const r of L0){const s0=size[r.type];if(r.lot){if(on>220||s0<.5)continue;on++;}else{if(free>=170)break;if(s0<(Rf<30?.45:1))continue;}
    const S=r.lot?1:s0>14?Math.max(1,big*.45):big;
    if(!r.lot){const d=new V3(...r.p).normalize(),w=s0*S*.42/Rf;if(put.some(q=>q.d.angleTo(d)<(q.w+w)*(Rf<30?.6:.95)))continue;put.push({d,w});free++;}
    step(()=>{try{const L=glbLite(r,6);if(r.lot){const F=LF.get(r.lot);if(!F)return;const c=itemC(r);frameOnLot(ds,F,c[0],c[1],lotY(r)+(r.y||0),r.rot||0);}else freeFrame(ds,new V3(...r.p),new V3(...r.f),r.y||0);ds.updateMatrix();add(L,ds.matrix,S);}catch(e){}});if(++n%6===0)yield;}
  /* a few puffs of cloud over the green worlds */
  if((st.theme||'earth')==='earth'&&!st.maze&&!st.sparta&&!st.mine){const puff=new THREE.IcosahedronGeometry(1,1).attributes.position,m=new THREE.Matrix4(),W={r:1,g:1,b:1};let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let c=0;c<6;c++){const d=new V3(rn()-.5,(rn()-.5)*1.1,rn()-.5).normalize(),[a,b]=basisAt(d);for(let k=0;k<3;k++){const o=d.clone().multiplyScalar(Rf*1.2).addScaledVector(a,(k-1)*Rf*.10).addScaledVector(b,(rn()-.5)*Rf*.05),s=Rf*(k===1?.085:.055);for(let i=0;i<puff.count;i++){pos.push(o.x+puff.getX(i)*s,o.y+puff.getY(i)*s,o.z+puff.getZ(i)*s);col.push(1,1,1);}}}yield;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();yield;
  let far=Rf;for(let i=0;i<pos.length;i+=9)far=Math.max(far,Math.hypot(pos[i],pos[i+1],pos[i+2]));
  if(G.things){G.things.removeFromParent();G.things.geometry.dispose();}G.things=new THREE.Mesh(g,GLB.mat||(GLB.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));G.g.add(G.things);G.far=Math.max(G.far,Math.min(far,Rf*1.7));}
/* the ground (at once), then everything on it (a bit at a time) */
function glbMake(id){const G={id,g:new THREE.Group(),far:1,U:null};
  if(id==='home'&&profile.homeBoom){/* Provisional Home in pieces round its glowing core */const rk=(o,c)=>new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:c,flatShading:true}));let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    G.g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,2),new THREE.MeshBasicMaterial({color:0xffb347})),new THREE.Mesh(new THREE.IcosahedronGeometry(2.7,2),new THREE.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.35,depthWrite:false})));
    for(let i=0;i<46;i++){const o=rk(0,[0x8a7560,0x6b5a4a,0x5aa040,0xa86c3a][Math.floor(rn()*4)]),a=rn()*6.283,r=5+rn()*5;o.position.set(Math.cos(a)*r,(rn()-.5)*5,Math.sin(a)*r);o.scale.set(.4+rn()*1.1,.4+rn()*.9,.4+rn()*1.1);o.rotation.set(rn()*6,rn()*6,0);G.g.add(o);}G.far=10.5;return G;}
  const st=id===here()?state:minis.get(id)?.st||loadWorld(id);if(!st)return null;G.st=st;const Rf=(st.size||20)/2;G.far=Rf;
  const sv={R,state,cut:cutaway,show:showAll,LFe:[...LF]};
  try{R=Rf;state=st;cutaway=false;showAll=true;LF.clear();for(const[k,r]of Object.entries(st.lots||{}))LF.set(k,prepLot(r));const built=new Set();for(const Q of[st.floors,st.walls])for(const r of Object.values(Q||{}))if(r.lot&&LF.has(r.lot)&&built.size<24)built.add(r.lot);
    const det=st.mine?46:26;miniGround(G.g,st,Rf,built,GLB['b'+Rf+det]||(GLB['b'+Rf+det]=new THREE.IcosahedronGeometry(Rf,det)));G.U=G.g.userData.U;
    if(LF.size)try{G.g.add(miniLots(st,built));}catch(e){}if(st.sky)try{G.g.add(skyGroup(st.sky,Rf,false,true,st.items));G.far=Rf*1.32;}catch(e){}if(st.maze)try{G.g.add(mzMini(st,Rf));G.far=Rf*1.08;}catch(e){}if(farOf(st))try{G.g.add(farMini(st));G.far=Math.max(G.far,Rf+farTop(st)*.9);}catch(e){}G.lf=[...LF];
  }finally{R=sv.R;state=sv.state;cutaway=sv.cut;showAll=sv.show;LF.clear();for(const[k,q]of sv.LFe)LF.set(k,q);try{uploadWater();uploadLots();}catch(e){}}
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
function glbPuffs(seed,N,r0){const ball=new THREE.IcosahedronGeometry(1,2).attributes.position,pos=[],ctr=[],nor=[];let sd=seed;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996+rn()*.5,q=Math.sqrt(1-y*y),d=new V3(Math.cos(a)*q,y,Math.sin(a)*q).add(new V3(rn()-.5,rn()-.5,rn()-.5).multiplyScalar(.16)).normalize(),[e1]=basisAt(d),t=e1.applyAxisAngle(d,rn()*6.283),b=new V3().crossVectors(t,d),r=r0*(.8+.5*rn()),C=d.clone().multiplyScalar(1.03+.05*rn());
    for(const[u,v,s]of[[0,0,1],[.95,.12,.72],[-.92,-.05,.76],[.30,.55,.6],[-.35,-.5,.58],[1.55,.05,.42]]){const c=C.clone().addScaledVector(t,u*r).addScaledVector(b,v*r);for(let k=0;k<ball.count;k++){const n=new V3().fromBufferAttribute(ball,k),w=t.clone().multiplyScalar(n.x).addScaledVector(d,n.y).addScaledVector(b,n.z),h=t.clone().multiplyScalar(n.x).addScaledVector(d,n.y*.72).addScaledVector(b,n.z).multiplyScalar(s*r).add(c);pos.push(h.x,h.y,h.z);nor.push(w.x,w.y,w.z);ctr.push(C.x,C.y,C.z);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(ctr,3));return g;}
function glbPuffMat(ink){return new THREE.ShaderMaterial({side:ink?THREE.BackSide:THREE.FrontSide,uniforms:{uSun:{value:HP.sun.clone()},uOpen:{value:0}},
  vertexShader:`attribute vec3 aC;uniform float uOpen;varying vec3 vN;void main(){float o=clamp(uOpen*1.6-.5*fract(aC.x*7.+aC.y*13.+aC.z*5.),0.,1.);vec3 p=aC*(1.+o*.9)+(position-aC)*(1.-o)${ink?'+normal*.013*(1.-o)':''};vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:ink?`void main(){gl_FragColor=vec4(.10,.09,.20,1.);
    #include <colorspace_fragment>
  }`:`uniform vec3 uSun;varying vec3 vN;void main(){float l=dot(normalize(vN),uSun),a=smoothstep(-.18,-.08,l),b=smoothstep(.30,.42,l);vec3 c=mix(mix(vec3(.27,.29,.50),vec3(.62,.67,.88),a),vec3(1.),b);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`});}
function glbInit(){GLB.sc=new THREE.Scene();GLB.sc.add(new THREE.HemisphereLight(0xeaf2ff,0x4a4060,1.5));const dl=new THREE.DirectionalLight(0xfff2dc,2.7);dl.position.copy(HP.sun).multiplyScalar(10);GLB.sc.add(dl);GLB.cam=new THREE.PerspectiveCamera(26,1,.1,9000);
  GLB.piv=new THREE.Group();GLB.piv.rotation.x=.36;GLB.sc.add(GLB.piv);GLB.ls=new THREE.Scene();const p=new THREE.Group(),L=GLB.lm=[];p.rotation.x=.36;const blur=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),glbBlur());p.add(blur);L.push(blur);
  for(const[sd,n,r]of[[31,50,.155],[977,38,.12]]){const g=glbPuffs(sd,n,r);for(const ink of[1,0]){const m=new THREE.Mesh(g,glbPuffMat(ink));p.add(m);L.push(m);}}GLB.ls.add(p);}
const _glQ=new THREE.Quaternion(),_glS=new THREE.Vector2();
function glbDraw(cv,t){const id=cv.dataset.g,r=HP.r,pr=r.getPixelRatio(),S=Math.min(208,HP.cv.width,HP.cv.height),s=S/pr,lock=glbLocked(id),op=GLB.open[id]?(t-GLB.open[id])/1.9:9;
  let G=null;if(!lock){G=GLB.m.get(id);if(!G||(GLB.stale.has(id)&&!G.job&&!GLB.q.includes(G))){if(GLB.made)return;GLB.made=1;/* one a frame */GLB.stale.delete(id);const N=glbMake(id);if(!N)return;N.t0=G?G.t0:t;if(G&&G.things){N.old=G.things;N.g.add(G.things);N.far=G.far;}G=N;GLB.m.set(id,G);if(G.job)GLB.q.push(G);}}
  r.setViewport(0,0,s,s);r.setScissor(0,0,s,s);r.setScissorTest(true);r.setClearColor(0,0);r.clear();const ac=r.autoClear;r.autoClear=false;
  try{if(G){GLB.piv.clear();GLB.piv.add(G.g);G.g.rotation.y=(t-G.t0)*.3+id.length;G.zoom=G.zoom||G.far;G.zoom+=(G.far-G.zoom)*.08;GLB.cam.position.set(0,0,G.zoom*1.05/Math.sin(GLB.cam.fov*Math.PI/360));GLB.cam.near=G.zoom*.5;GLB.cam.far=G.zoom*9;GLB.cam.updateProjectionMatrix();GLB.cam.lookAt(0,0,0);
      if(G.U){GLB.piv.updateMatrixWorld(true);G.g.getWorldQuaternion(_glQ).invert();G.U.uLight.value.copy(HP.sun).applyQuaternion(_glQ);G.U.uTime.value=t;}r.render(GLB.sc,GLB.cam);}
    if(lock||op<1.05){const[c1,c2]=cv.dataset.c.split(','),o=lock?0:Math.max(.002,op);GLB.lm.forEach((m,i)=>{const U=m.material.uniforms;U.uOpen.value=o;if(!i){U.uA.value.set(c1);U.uB.value.set(c2);U.uSd.value=id.length*3.7+id.charCodeAt(0);}m.rotation.y=t*[.05,.09,.09,.16,.16][i]+id.length*1.7+id.charCodeAt(1);});
      GLB.cam.near=.1;GLB.cam.far=50;GLB.cam.position.set(0,0,1.24/Math.sin(GLB.cam.fov*Math.PI/360));GLB.cam.updateProjectionMatrix();GLB.cam.lookAt(0,0,0);r.clearDepth();r.render(GLB.ls,GLB.cam);}
  }finally{r.autoClear=ac;r.setScissorTest(false);r.getSize(_glS);r.setViewport(0,0,_glS.x,_glS.y);}
  const x=cv.getContext('2d');x.clearRect(0,0,208,208);x.drawImage(HP.cv,0,HP.cv.height-S,S,S,0,0,208,208);}
function glbFrame(t,dt){if(!HP.r)return;const L=[...document.querySelectorAll('#bigScr canvas.glb')].filter(c=>c.offsetWidth);if(!L.length)return;if(!GLB.sc)glbInit();GLB.made=0;
  /* 5 ms of building */const t0=performance.now();while(GLB.q.length&&performance.now()-t0<5){const G=GLB.q[0];let d;try{d=G.job.next();}catch(e){console.warn('globe',G.id,e);d={done:true};}if(d.done){G.job=null;if(G.old&&G.old!==G.things){G.old.removeFromParent();G.old.geometry.dispose();}G.old=null;GLB.q.shift();}}
  for(let k=0;k<Math.min(2,L.length);k++)glbDraw(L[GLB.n++%L.length],t);}
