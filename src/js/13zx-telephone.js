/* ---------- the telephone (the user's own model, painted after the user's photo: blender/phone) ----------
   This file: the model and its moving parts. Using it (picking up, on the ear, hanging up; both views; sounds): 13zy-phone-use.js.
   House → Decorations, stands on the floor or on a table (STATUES, PLN.top). Its file models/deco/phone.glb is fetched when the first one is drawn; until then a dark block stands there.
   Axes: metres, origin on what it stands on, +z = its front. Size 1 = PHN.H tall. In the item's Group o: phoneOf(o) → C (null while the file is on its way):
     C.g its Group · C.recv the receiver (a Group in C.g; its own frame: origin in the middle of the handle, +y towards the ear end, +z where the two cups open, -y the end the cord comes out of)
     C.rest {p,q} its place on the hooks · C.place(P,Q) puts it anywhere: P, Q in the world · C.home() back on the hooks, at once · C.hook(k) the hooks 0 pressed down by it .. 1 up
     C.ear(v) C.mouth(v) C.grip(v) the middle of each cup and of the handle, in the world · PHN.ear/mouth/thick the same in the receiver's frame, metres at size 1
     C.key(i,k) presses key i (order PHN.keys) by k 0..1 · C.keyAt(i,v) where it is in the world, C.keyN(v) which way the keys face · C.dial(k) the green REDIAL button
     C.cord(dt) the coiled cord hangs and swings by itself: call it every frame while the receiver is off · C.pull how tight it is, 0 slack .. 1 as long as it gets (PHN.reach metres)
   Two people never use one at once: C.busy. */
var PHN={H:.5,keys:'1234567890#*',keyA:[49,76.6,104.2,131.8,159.4,187,214.6,242.2,269.8,297.4,-16,18],keyR:.1135,DC:[.0135,.2965,.2225],DN:[-.031,.8241,.5651],plug:[.262,.12,-.262],pdir:[.72,.10,-.69],exit:[0,-.405,.05],reach:2.6,
 RO:[-.0302,.8996,-.3433],RF:[[.0144,-.9999,.0009],[.2696,.003,-.963],[.9629,.0141,.2696]],ear0:[-.019,.269,.118],mouth0:[-.015,-.307,.120],M:null,job:null,wait:[]};
{const V=(a,k=PHN.H)=>new V3(a[0]*k,a[1]*k,a[2]*k);PHN.ear=V(PHN.ear0);PHN.mouth=V(PHN.mouth0);PHN.thick=.045*PHN.H/.5;
const Rq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(PHN.RF[0][0],PHN.RF[0][1],PHN.RF[0][2],0,PHN.RF[1][0],PHN.RF[1][1],PHN.RF[1][2],0,PHN.RF[2][0],PHN.RF[2][1],PHN.RF[2][2],0,0,0,0,1)).normalize(),Rp=V(PHN.RO);PHN.rest={p:Rp,q:Rq};
/* the file: four pieces, one picture for the colour, one for height (red), roughness (green), metal (blue) */
PHN.load=()=>PHN.job||(PHN.job=ASSET.load('deco/phone').then(b=>new Promise((ok,no)=>{ASSET.free('deco/phone');const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{const G={};let m0=null;gl.scene.updateMatrixWorld(true);
  gl.scene.traverse(o=>{if(!o.isMesh||/_\d$/.test(o.name))return;const g=floatGeo(o.geometry);g.applyMatrix4(o.matrixWorld);g.computeBoundingBox();g.computeBoundingSphere();G[o.name]=g;m0=o.material;});
  /* lighter versions: other triangles on the same points (tools/pack_lods.mjs) */gl.scene.traverse(o=>{if(!o.isMesh||!/_\d$/.test(o.name))return;const b=G[o.name.slice(0,-2)],g=new THREE.BufferGeometry();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(o.geometry.index);g.boundingBox=b.boundingBox;g.boundingSphere=b.boundingSphere;G[o.name]=g;});
  const M=new THREE.MeshStandardMaterial({map:m0.map,roughnessMap:m0.roughnessMap,metalnessMap:m0.roughnessMap,bumpMap:m0.roughnessMap,bumpScale:.8,roughness:1,metalness:1,vertexColors:true});M.map.anisotropy=8;M.name='phone';PHN.M={G,mat:M};PHN.wait.splice(0).forEach(f=>f());ok();},no);})).catch(e=>{PHN.job=null;console.warn('telephone',e);throw e;}));
let ink=null;const inkM=()=>{if(!ink){ink=INKM.clone();ink.uniforms.w.value=.0055;}return ink;};
let cordM=null;const black=()=>cordM||(cordM=new THREE.MeshStandardMaterial({color:0x141416,roughness:.34}));
/* the cord: a chain of points that hangs, a curve through them, a wire wound round the curve. RG rings, five sides */
const NP=11,TURNS=46,RG=TURNS*8+26,SD=5,LEAD=.13,SEG=.075;
function cordGeo(){const g=new THREE.BufferGeometry(),n=RG*SD,ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
  for(let i=0;i<RG-1;i++)for(let j=0;j<SD;j++){const a=i*SD+j,b=i*SD+(j+1)%SD,c=a+SD,d=b+SD;ix.push(a,b,c,b,d,c);}g.setIndex(ix);return g;}
const _a=new V3(),_b=new V3(),_c=new V3(),_t=new V3(),_n=new V3(),_m=new V3(),_e=new V3(),_q=new THREE.Quaternion(),_r=new V3();
function curveAt(P,u,o,d){/* a smooth line through the points: place o, direction d */const k=Math.min(P.length-1.0001,Math.max(0,u*(P.length-1))),i=Math.floor(k),f=k-i,p1=P[i],p2=P[i+1],p0=P[i-1]||_a.copy(p1).multiplyScalar(2).sub(p2),p3=P[i+2]||_b.copy(p2).multiplyScalar(2).sub(p1),f2=f*f,f3=f2*f;
  for(const c of['x','y','z']){const a=p0[c],b=p1[c],e=p2[c],g=p3[c];o[c]=.5*(2*b+(e-a)*f+(2*a-5*b+4*e-g)*f2+(3*b-a-3*e+g)*f3);d[c]=.5*((e-a)+2*(2*a-5*b+4*e-g)*f+3*(3*b-a-3*e+g)*f2);}d.normalize();}
function wind(C){/* the wire round the line */const P=C.P,g=C.cg,p=g.attributes.position.array,n=g.attributes.normal.array,H=PHN.H;let len=0;for(let i=1;i<P.length;i++)len+=P[i].distanceTo(P[i-1]);const L0=SEG*(NP-1)*H*2,st=Math.max(1,len/(L0*.55)),R0=.026*H*Math.min(1,1.12/Math.sqrt(st)),w=.0088*H;
  _n.set(1,0,0);for(let i=0;i<RG;i++){const u=i/(RG-1);curveAt(P,u,_c,_t);_n.addScaledVector(_t,-_n.dot(_t));if(_n.lengthSq()<1e-6)_n.set(0,0,1).addScaledVector(_t,-_t.z);_n.normalize();_m.crossVectors(_t,_n);
    /* straight out of the plug and out of the receiver, wound in between */const e=smooth01(u,.012,.035)*(1-smooth01(u,1-LEAD-.02,1-LEAD+.012)),v=Math.max(0,Math.min(1,(u-.02)/(1-LEAD-.02))),a=v*TURNS*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),r=R0*e;
    _e.copy(_n).multiplyScalar(ca).addScaledVector(_m,sa);/* outwards */const pitch=len*(1-LEAD)/TURNS/(Math.PI*2);_r.copy(_n).multiplyScalar(-sa).addScaledVector(_m,ca).multiplyScalar(r).addScaledVector(_t,Math.max(pitch,.0004)).normalize();/* along the wire */
    _a.crossVectors(_r,_e).normalize();const cx=_c.x+_e.x*r,cy=_c.y+_e.y*r,cz=_c.z+_e.z*r;
    for(let j=0;j<SD;j++){const q=j/SD*Math.PI*2,c=Math.cos(q),s=Math.sin(q),k=(i*SD+j)*3,x=_e.x*c+_a.x*s,y=_e.y*c+_a.y*s,z=_e.z*c+_a.z*s;p[k]=cx+x*w;p[k+1]=cy+y*w;p[k+2]=cz+z*w;n[k]=x;n[k+1]=y;n[k+2]=z;}}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;}
const smooth01=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
function ends(C){const H=PHN.H,E=C.E.set(PHN.exit[0]*H,PHN.exit[1]*H,PHN.exit[2]*H).applyQuaternion(C.recv.quaternion).add(C.recv.position);C.P[0].copy(C.plug);C.P[1].copy(C.plug).addScaledVector(C.pd,SEG*.42*H);C.P[NP-1].copy(E);_e.set(0,-.96,.10).normalize().applyQuaternion(C.recv.quaternion);C.P[NP-2].copy(E).addScaledVector(_e,SEG*.55*H);}
function hang(C,dt,loops){/* the points: pulled down, kept at their distance, never through what the phone stands on */const H=PHN.H,L=SEG*H,P=C.P,O=C.O,h=Math.min(dt,.034),fl=C.floor;ends(C);let far=P[NP-1].distanceTo(P[0]),seg=Math.max(L,far/(NP-1)*1.015);C.pull=Math.min(1,far/PHN.reach);
  for(let s=0;s<loops;s++){for(let i=2;i<NP-2;i++){const p=P[i],o=O[i];_a.copy(p);p.x+=(p.x-o.x)*.965;p.y+=(p.y-o.y)*.965-6.5*h*h;p.z+=(p.z-o.z)*.965;o.copy(_a);}
    /* C.hold: a finger has the cord at point C.hi */for(let k=0;k<7;k++)for(let i=1;i<NP-2;i++){if(C.hold)P[C.hi].copy(C.hold);const a=P[i],b=P[i+1];_a.subVectors(b,a);const d=_a.length()||1e-6,f=(d-seg)/d;/* a coil gives way more easily than it lets itself be pushed */const w=f>0?.5:.32,l=i<2,r=i+1>NP-3;if(l&&r)continue;if(!l)a.addScaledVector(_a,f*w*(r?2:1));if(!r)b.addScaledVector(_a,-f*w*(l?2:1));}
    for(let i=2;i<NP-2;i++){const p=P[i],y=.03*H+(Math.abs(p.x)<.42*H*1.2&&Math.abs(p.z)<.45*H*1.2?0:fl);if(p.y<y){p.y=y;O[i].x+=(p.x-O[i].x)*.4;O[i].z+=(p.z-O[i].z)*.4;}/* round the foot of the phone, not through it */const r=Math.hypot(p.x,p.z),m=(.41-.10*Math.min(1,p.y/(.28*H)))*H;if(p.y<.30*H&&r<m&&r>1e-4){p.x*=m/r;p.z*=m/r;}}}}
function phoneBuild(g,C,rec){const D=PHN.M,H=PHN.H,mk=(n,p=g)=>{const m=new THREE.Mesh(D.G[n],D.mat);m.scale.setScalar(H);m.castShadow=m.receiveShadow=true;m.name=n;const s=new THREE.Mesh(D.G[n],inkM());s.userData.ink=1;s.raycast=()=>{};m.add(s);p.add(m);return m;};
  C.body=mk('Body');C.keysM=mk('Keys');C.cradle=mk('Cradle');C.recv=new THREE.Group();C.recv.name='receiver';g.add(C.recv);C.rm=mk('Recv',C.recv);C.ms=[C.body,C.keysM,C.cradle,C.rm];C.cg=cordGeo();C.cm=new THREE.Mesh(C.cg,black());C.cm.castShadow=true;C.cm.frustumCulled=false;C.cm.raycast=()=>{};g.add(C.cm);
  C.plug=V(PHN.plug);C.pd=V(PHN.pdir,1).normalize();C.E=new V3();C.P=[];C.O=[];C.floor=0;C.pull=0;C.recv.position.copy(PHN.rest.p);C.recv.quaternion.copy(PHN.rest.q);
  for(let i=0;i<NP;i++){const k=i/(NP-1),p=new V3().lerpVectors(C.plug,_a.set(PHN.exit[0]*H,PHN.exit[1]*H,PHN.exit[2]*H).applyQuaternion(PHN.rest.q).add(PHN.rest.p),k);p.x+=Math.sin(k*Math.PI)*.12*H;C.P.push(p);C.O.push(p.clone());}
  hang(C,1/60,90);for(const o of C.O.keys())C.O[o].copy(C.P[o]);wind(C);}
window.phoneOf=o=>{let C=null;if(o)o.traverse(q=>{if(!C&&q.userData.phone&&q.userData.phone.recv)C=q.userData.phone;});return C;};
window.phoneMake=rec=>{const G=new THREE.Group(),g=new THREE.Group();G.add(g);g.scale.setScalar(rec?.sz||1);const H=PHN.H,box=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({visible:false}));box.scale.set(.84*H,H,.9*H);box.position.y=H/2;g.add(box);
  const C={g,recv:null,rest:PHN.rest,busy:null,
    place(P,Q){C.recv.position.copy(g.worldToLocal(_a.copy(P)));g.getWorldQuaternion(_q).invert();C.recv.quaternion.copy(_q.multiply(Q));},home(){C.recv.position.copy(PHN.rest.p);C.recv.quaternion.copy(PHN.rest.q);C.hook(0);},hook(k){C.cradle.position.y=.012*H*k-.006*H;},
    ear:v=>C.recv.localToWorld(v.copy(PHN.ear)),mouth:v=>C.recv.localToWorld(v.copy(PHN.mouth)),grip:v=>C.recv.getWorldPosition(v),
    key(i,k){const a=C.keysM;C.det(0);if(!C.kg)a.geometry=a.children[0].geometry=C.kg=PHN.M.G.Keys.clone();const p=a.geometry.attributes.position,q=PHN.M.G.Keys.attributes.position,I=keyPts();for(const j of I[i])p.setXYZ(j,q.getX(j)-PHN.DN[0]*.0085*k,q.getY(j)-PHN.DN[1]*.0085*k,q.getZ(j)-PHN.DN[2]*.0085*k);p.needsUpdate=true;},
    keyAt(i,v){const a=PHN.keyA[i]*Math.PI/180,r=PHN.keyR;return g.localToWorld(v.copy(X0).multiplyScalar(r*Math.cos(a)).addScaledVector(Y0,r*Math.sin(a)).add(_b.set(...PHN.DC)).addScaledVector(_c.set(...PHN.DN),.015).multiplyScalar(H));},keyN:v=>v.set(...PHN.DN).transformDirection(g.matrixWorld),
    cord(dt){hang(C,dt,1);wind(C);},
    /* 0 near, 1 from about 7 m, 2 from about 20 m (no ink, no cord) */det(l){if(l===C.lv||!C.recv)return;C.lv=l;for(const m of C.ms){if(m===C.keysM&&!l&&C.kg){m.geometry=C.kg;}else m.geometry=PHN.M.G[m.name+(l?'_'+l:'')];m.children[0].geometry=m.geometry;m.children[0].visible=l<2;}C.cm.visible=l<2;}};
  G.userData.anim=()=>{if(!C.recv||C.busy)return;const d=G.getWorldPosition(_a).distanceTo(camera.position)*45/(camera.fov||45)/(g.scale.x||1);C.det(d<7?0:d<20?1:2);};
  g.userData.phone=C;const put=()=>{g.remove(box);phoneBuild(g,C,rec);C.floor=rec&&rec.y?-rec.y:0;};if(PHN.M)put();else{PHN.wait.push(put);PHN.load().catch(()=>{});}return G;};
const X0=new V3(1,.025,.017).normalize(),Y0=new V3(0,.566,-.825).normalize();let KP=null;
/* which points of the piece 'Keys' belong to which key */function keyPts(){if(KP)return KP;KP=PHN.keys.split('').map(()=>[]);const p=PHN.M.G.Keys.attributes.position;for(let j=0;j<p.count;j++){_a.fromBufferAttribute(p,j).sub(_b.set(...PHN.DC));const x=_a.dot(X0),y=_a.dot(Y0);let b=0,bd=9;PHN.keyA.forEach((a,i)=>{const d=Math.hypot(x-PHN.keyR*Math.cos(a*Math.PI/180),y-PHN.keyR*Math.sin(a*Math.PI/180));if(d<bd){bd=d;b=i;}});KP[b].push(j);}return KP;}
const it={id:'phone',name:'Telephone',cat:'home',th:'earth',price:420,make:phoneMake};ITEMS.push(it);ITEM_BY.phone=it;RAD.phone=.27;SIZE_OPT.phone={min:.7,max:1.5,h:PHN.H};STATUES.add('phone');PLN.top.add('phone');
{const r=BROOMS.house.find(r=>r[2].includes('hlrifle'))||BROOMS.house.find(r=>/decor/i.test(r[1]));if(r)r[2].unshift('phone');}
}
