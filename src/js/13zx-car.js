/* ---------- the car: the user's own orange Beetle, "Escarabajo" ----------
   This file: what it looks like, its measures and its moving parts. 13zy-car-drive.js: driving it. 13zy-car-cabin.js: getting in and out, him at the wheel, the view from inside, its sounds.
   Axes: metres; the origin on the ground in the middle between the axles; +z the way it drives, +y up, +x the driver's LEFT. The driver sits on the left (+x). Measures: CARM.
   carModel(look) → Group g; g.userData.car = C:
     C.set({...}) only what changes: doorL doorR hood lid 0..1 (open) · steer -1..1 (+1 full left: the front wheels turn CARM.lock, the steering wheel with them) · roll [fl,fr,rl,rr] how far each wheel has turned (radians, + forward) ·
        sus [fl,fr,rl,rr] metres a wheel stands above where it rests · gear 'n' '1' '2' '3' '4' 'r' or [x,z] -1..1 · hand 0..1 (handbrake pulled) · gas brake clutch 0..1 · wip 0..1 (the wipers' way) · lights 0 off, 1 side lights, 2 headlights ·
        stop, left, right, rev, dome, horn 0|1 · kmh · fuel 0..1
     C.P the parts (Groups, turned about their own hinge) · C.look
   The shapes come from models/deco/beetle.glb (blender/beetle/make_beetle.py), fetched when the first car is wanted; until then a stand-in of boxes has the same parts and the same C (what was set meanwhile is kept).
   In the file every point knows its part and its material (pack.mjs); a part 'x|m' is half of something the same left and right (the other half is made here), a door, a lamp and a wheel are there once and turned over for the other side.
   A car is three draws, whatever moves: solid, glass, ink. Every point carries its colour (color), how rough and how metal it is, which lamp it belongs to and which fine pattern lies on it (aRM), and which moving part it is (aPt; its second number: 1 = the car itself is over it, so no snow lies there and the light has no colour of the grass in it): the shader turns it with that part's matrix, read from the empty Groups in C.P.
   Three details by distance (C.lod): near, from 12 m, from 38 m; small things inside are drawn when you're within 5 m (C.close), engine and boot when lid or bonnet is open. The paper lantern on the mirror swings by itself (lantern()). A new material: a row in CAR_M; a new moving part: its name in CARP and its Group in carNew.
   The user's photo is the model: orange paint, a chrome strip down the middle of the bonnet, louvres before the windscreen, chrome bumpers with a black stripe, amber lights on the wings, black lattice wheels, black running boards, a plate from Ecuador. */
var CARM={L:3.98,F:1.90,B:-2.08,W:1.52,H:1.47,WB:2.35,lock:.60,r:.315,tw:.185,
 wheel:[[.640,1.175],[-.640,1.175],[.660,-1.175],[-.660,-1.175]],
 hip:{l:[.33,.46,-.28],r:[-.33,.46,-.28],b:[0,.47,-.98]},eye:[.33,1.17,-.16],
 sw:{p:[.33,.87,.17],ax:[0,.55,-.835],r:.20},gear:{p:[0,.34,.10],top:[0,.66,-.02]},hand:{p:[0,.36,-.12]},pedal:{clutch:[.43,.36,.60],brake:[.33,.36,.60],gas:[.20,.34,.62]},
 door:{hinge:[.60,.80,.47],back:-.46,sill:.32,top:1.33,handle:[.70,.83,-.355],max:1.15},floor:.30,belt:[0,.60,-1.50],dome:[0,1.41,-.35],lant:[0,1.262,.232],dial:[.33,.905,.434],wip:{l:[.125,1.0106,.5165],r:[-.205,1.0075,.515],ax:[0,.42,.907],a:1.62},
 lamp:{f:[[.520,.598,1.588],[-.520,.598,1.588]],r:[[0.685,0.597,-1.660],[-0.685,0.597,-1.660]]},pipe:[[.18,.24,-2.02],[-.18,.24,-2.02]]};
{
/* a stand-in of boxes until the real one is drawn: same axes, same parts, same C */
const mt=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.5,...o});
window.carStandIn=look=>{const g=new THREE.Group(),P={},M={o:mt(0xf26a12),k:mt(0x1a1a1c),c:mt(0xd8dde2,{metalness:.8,roughness:.2}),g:mt(0x9fc6d8,{transparent:true,opacity:.3}),s:mt(0x2a2522),l:mt(0xfff3d0),r:mt(0xb01818)};
 const box=(p,w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);p.add(q);return q;},part=(n,x,y,z,p=g)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return P[n]=q;};
 box(g,1.30,.06,3.5,0,.29,-.1,M.k);box(g,1.24,.50,.95,0,.62,1.30,M.o);box(g,1.24,.55,1.0,0,.64,-1.45,M.o);box(g,1.14,.05,1.55,0,1.44,-.45,M.o);for(const s of[-1,1]){box(g,.05,.50,.30,s*.56,1.18,-1.10,M.o);box(g,.28,.30,.75,s*.62,.55,1.18,M.o);box(g,.28,.30,.75,s*.62,.55,-1.18,M.o);box(g,.18,.03,1.5,s*.68,.29,0,M.k);}
 box(g,1.10,.40,.02,0,1.18,.44,M.g);box(g,1.0,.34,.02,0,1.18,-1.22,M.g);box(g,1.44,.09,.06,0,.46,1.86,M.c);box(g,1.44,.09,.06,0,.46,-2.04,M.c);box(g,1.16,.22,.06,0,.86,.44,M.k);
 for(const s of[-1,1]){box(g,.44,.10,.46,s*.33,.40,-.28,M.s);const b=box(g,.44,.55,.09,s*.33,.70,-.55,M.s);b.rotation.x=-.2;}box(g,1.0,.10,.42,0,.42,-.98,M.s);
 for(const[n,s]of[['doorL',1],['doorR',-1]]){const[x,y,z]=CARM.door.hinge,d=part(n,s*x,0,z);box(d,.05,.56,.92,0,.61,-.46,M.o);box(d,.04,.05,.92,0,1.36,-.46,M.o);box(d,.02,.44,.86,0,1.12,-.46,M.g);box(d,.03,.02,.12,s*.03,.86,-.82,M.c);}
 const h=part('hood',0,.98,.62);box(h,.80,.05,1.05,0,-.08,.52,M.o);const e=part('lid',0,.98,-1.42);box(e,.70,.05,.55,0,-.18,-.24,M.o).rotation.x=-.8;
 CARM.wheel.forEach(([x,z],i)=>{const st=part('st'+i,x,CARM.r,z),w=part('wh'+i,0,0,0,st),t=new THREE.Mesh(new THREE.CylinderGeometry(CARM.r,CARM.r,CARM.tw,20),M.k);t.rotation.z=Math.PI/2;w.add(t);box(w,CARM.tw+.01,.05,.40,0,0,0,M.c);});
 {const S=CARM.sw,q=part('steerAx',...S.p);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...S.ax).normalize());const w=part('steer',0,0,0,q);w.add(new THREE.Mesh(new THREE.TorusGeometry(S.r,.012,8,28),M.k));box(w,S.r*2,.02,.02,0,0,0,M.c);}
 {const q=part('gear',...CARM.gear.p);box(q,.02,.34,.02,0,.17,0,M.c);const k=part('hand',...CARM.hand.p);box(k,.02,.02,.22,0,0,-.11,M.c);for(const n in CARM.pedal){const d=part(n,...CARM.pedal[n]);box(d,.06,.08,.02,0,0,0,M.k);}}
 for(const[i,p]of CARM.lamp.f.entries())P['lf'+i]=box(g,.18,.18,.05,...p,M.l);for(const[i,p]of CARM.lamp.r.entries())P['lr'+i]=box(g,.10,.16,.05,...p,M.r);
 const C={P,look,set(o){const D=CARM.door.max;if('doorL'in o)P.doorL.rotation.y=-o.doorL*D;if('doorR'in o)P.doorR.rotation.y=o.doorR*D;if('hood'in o)P.hood.rotation.x=-o.hood*1.0;if('lid'in o)P.lid.rotation.x=o.lid*1.0;
  if('steer'in o){P.st0.rotation.y=P.st1.rotation.y=o.steer*CARM.lock;P.steer.rotation.z=o.steer*4.4;}if(o.roll)o.roll.forEach((a,i)=>P['wh'+i].rotation.x=a);if(o.sus)o.sus.forEach((y,i)=>P['st'+i].position.y=CARM.r+y);
  if('hand'in o)P.hand.rotation.x=o.hand*.45;for(const k of['gas','brake','clutch'])if(k in o)P[k].position.z=CARM.pedal[k][2]+o[k]*.05;}};
 g.userData.car=C;return g;};
}
/* ---------- the real one ---------- */
/* [colour, rough, metal, lamp (GLOW), pattern: 1 ribs up and down, 2 ribs across, 3 leather, 4 carpet, 5 little holes, 6 a tyre, 7 a door card, 8 a seat's pleats] */
var CAR_M={paint:[0xf26410,.15,0],wing:[0xf26410,.15,0],inpaint:[0xe25a0e,.22,0],chrome:[0xe9edf0,.08,1],black:[0x141416,.55,0],dark:[0x0b0b0d,.9,0],rubber:[0x17171a,.72,0,0,1],tyre:[0x1b1b1e,.86,0,0,6],rim:[0x141518,.38,.25],metal:[0x8d9196,.36,.85],white:[0xf0efe8,.35,0],bowl:[0xf4f6f8,.10,1,'head'],bulb:[0xfff2d0,.2,0,'head'],
 leather:[0x3a2b21,.46,0,0,3],pleat:[0x3a2b21,.46,0,0,8],piping:[0x171210,.4,0],card:[0x3a2b21,.52,0,0,7],pad:[0x17171a,.62,0,0,3],visor:[0xe0d5bb,.65,0,0,3],case:[0x8f5c2c,.48,0,0,3],mat:[0x17171a,.78,0,0,1],boot:[0x17171a,.7,0],strap:[0x17171b,.75,0],tread:[0xb4b8bb,.34,.8,0,1],
 paper:[0xf4b52e,.55,0,'dash'],redk:[0xbf2a1c,.4,0],ivory:[0xe6dcc4,.3,0],turq:[0x2fb8ae,.25,0],emblem:[0xffffff,.25,.3],radio:[0xffffff,.35,0,'dash'],domelens:[0xf4efe0,.35,0,'dome'],
 cloth:[0xe2d6ba,.95,0,0,5],carpet:[0x4b423b,1,0,0,4],mirror:[0xe8eef2,.03,1],amber:[0xf08a1c,.10,0,'ind'],red:[0xb8140e,.10,0,'tail'],rev:[0xf1f1ec,.12,0,'rev'],dial:[0xffffff,.4,0,'dash'],badge:[0xffffff,.25,.3],plate:[0xffffff,.45,0]},
 GLOW=['no','head','side','tail','left','right','rev','dome','dash'],
 /* what moves; the whole car is one draw, every point knows its part (aPt) and the shader turns it with that part's matrix (uPM) */
 CARP=['body','doorL','doorR','hood','lid','wh0','wh1','wh2','wh3','steer','gear','hand','gas','brake','clutch','needle','wipL','wipR','belt','lant'],
 CARG={f:null,on:0,wait:[],geo:new Map(),worn:new Map()};
{const V=THREE.Vector3,M4=THREE.Matrix4;
/* the file: one set of points, lists of triangles one after the other (near + what is only drawn beside it, mid, far) */
const get=()=>{if(CARG.on)return;CARG.on=1;ASSET.load('deco/beetle').then(b=>{ASSET.free('deco/beetle');const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{let o;gl.scene.updateMatrixWorld(true);gl.scene.traverse(m=>{if(m.isMesh)o=m;});
   const g=floatGeo(o.geometry),c=g.attributes.color,n=c.count,A=new Uint8Array(n*4),X=g.index.array;let at=0;g.applyMatrix4(o.matrixWorld);const U=o.geometry.attributes.uv,N=new Float32Array(n*3);for(let i=0;i<n;i++){let x=U.getX(i)/1023,y=U.getY(i)/1023;const z=1-Math.abs(x)-Math.abs(y);if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];const q=Math.hypot(x,y,z)||1;N[i*3]=x/q;N[i*3+1]=y/q;N[i*3+2]=z/q;
    A[i*4]=Math.round(c.getX(i)*255/63*255);A[i*4+1]=Math.round(c.getY(i)*255);A[i*4+2]=Math.round(c.getZ(i)*255);A[i*4+3]=c.getW(i)>.5?1:0;}
   CARG.f={P:g.attributes.position.array,N,A,fine:o.userData.n[0],I:[o.userData.n[0]+o.userData.n[1],o.userData.n[2],o.userData.n[3]].map(k=>X.subarray(at,at+=k)),parts:o.userData.parts,mats:o.userData.mats};
   CARG.wait.splice(0).forEach(f=>{try{f();}catch(e){console.error(e);}});},e=>console.error(e));}).catch(e=>{CARG.on=0;console.warn(e.message);});};
/* parts drawn once in the file and turned over for the other side; lamps by where they are */
const OVER={doorL:'doorR',lf0:'lf1',lr0:'lr1',si0:'si1',si2:'si3',rv0:'rv1'},LAMP={lf0:'head',lf1:'head',lr0:'tail',lr1:'tail',si0:'left',si1:'right',si2:'left',si3:'right',rv0:'rev',rv1:'rev'};
const GLASS={glass:[0xa8c4c0,.30],lens:[0xf4f8fa,.34]},FAR={glass:[0x4b5a62,.12,0],lens:[0xdfe5e8,.15,.2]};
const SWM=new M4().compose(new V(...CARM.sw.p),new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),new V(...CARM.sw.ax).normalize()),new V(1,1,1));
/* the whole car at one detail (0 near, 1 mid, 2 far) in its own axes, shut and at rest: solid (o) and see-through (g). what: per point part, material, lamp, shade */
function whole(l){let R=CARG.geo.get(l);if(R)return R;const F=CARG.f,I=F.I[l],nv=F.P.length/3,G=F.mats.map(m=>l<2&&!!GLASS[m]),late=F.parts.map(n=>/^(boot|motor|belt)/.test(n)),out={};
 const copies=F.parts.map(n0=>{const[n,m]=n0.split('|');if(n==='wh')return[0,1,2,3].map(i=>[5+i,0,n,i]);const on=k=>Math.max(0,CARP.indexOf(k)),L=[[on(n),0,n]];if(m==='m')L.push([on(n),1,n]);else if(OVER[n])L.push([on(OVER[n]),1,OVER[n]]);return L;});
 for(const kind of[0,1]){/* three stretches: always drawn, only beside it (n0), under bonnet and lid (n1) */const tri=[0,1,2].map(()=>F.parts.map(()=>[])),end=[0,0,0];let nt=0,x=0,n=0;for(let i=0;i<I.length;i+=3){const a=I[i]*4,p=F.A[a+2];if(G[F.A[a+1]]===!!kind){tri[late[p]?2:!l&&i>=F.fine?1:0][p].push(i);nt+=copies[p].length;}}if(!nt)continue;
  const X=new Uint32Array(nt*3),id=new Int32Array(nv),src=[],how=[];
  for(let y=0;y<3;y++){tri[y].forEach((L,p)=>{if(L.length)for(const q of copies[p]){id.fill(-1);for(const i of L)for(let k=0;k<3;k++){const v=I[i+(q[1]&&k?3-k:k)];let j=id[v];if(j<0){j=id[v]=n++;src.push(v);how.push(q);}X[x++]=j;}}});end[y]=x;}
  const P=new Float32Array(n*3),N=new Int16Array(n*3),U=new Float32Array(n*2),W=new Uint8Array(n*4),pic={},spots=[],a=new V(),b=new V();
  for(let j=0;j<n;j++){const v=src[j],q=how[j],s=q[1]?-1:1;a.set(F.P[v*3]*s,F.P[v*3+1],F.P[v*3+2]);b.set(F.N[v*3]*s,F.N[v*3+1],F.N[v*3+2]);if(q[3]!==undefined){const w=CARM.wheel[q[3]],r=q[3]&1?-1:1;a.set(a.x*r+w[0],a.y+CARM.r,a.z*r+w[1]);b.x*=r;b.z*=r;}else if(q[2]==='steer'||q[2]==='steerAx'){a.applyMatrix4(SWM);b.transformDirection(SWM);}
   a.toArray(P,j*3);N[j*3]=Math.round(b.x*32767);N[j*3+1]=Math.round(b.y*32767);N[j*3+2]=Math.round(b.z*32767);U[j*2]=.25;U[j*2+1]=.5;/* a white place on the sheet */const m=F.A[v*4+1];W[j*4]=q[0];W[j*4+1]=m;W[j*4+2]=LAMP[q[2]]?GLOW.indexOf(LAMP[q[2]]):0;W[j*4+3]=255-(255-F.A[v*4])*(1-l*.3);if(PIC[F.mats[m]]){let k=F.mats[m];if(k==='emblem'){/* there are several of these */const s=spots.findIndex(s=>s.distanceTo(a)<.12);k+=':'+(s<0?spots.push(a.clone())-1:s);}(pic[k]??=[]).push(j);}}
  for(const m in pic)picUV(P,N,pic[m],PIC[m.split(':')[0]],U);
  const g=new THREE.BufferGeometry(),T=new Uint8Array(n*4);for(let j=0;j<n;j++){T[j*4]=W[j*4];T[j*4+1]=F.A[src[j]*4+3];}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('aPt',new THREE.BufferAttribute(T,4));g.setIndex(new THREE.BufferAttribute(n>65535?X:new Uint16Array(X),1));g.boundingSphere=new THREE.Sphere(new V(0,.75,0),3.1);g.boundingBox=new THREE.Box3().setFromArray(P);out[kind?'g':'o']={g,W,n0:end[0],n1:end[1],n:x};}
 CARG.geo.set(l,out);return out;}
/* pictures on it: [u0, v0, u1, v1] on one sheet, up = which way is up in them */
const PIC={plateF:[0,0,.5,.25],plateR:[0,0,.5,.25],badge:[.5,.75,.75,1,'back'],dial:[.5,.25,1,.75],emblem:[.5,.75,.75,1],radio:[0,.8828,.5,1]};
function picUV(P,NN,L,[a,b,c,d,up],U){const m=new V(),N=new V(),lo=new V(1e9,1e9,1e9),hi=new V(-1e9,-1e9,-1e9),q=new V();for(const k of L){q.fromArray(P,k*3);lo.min(q);hi.max(q);N.add(q.fromArray(NN,k*3));}N.normalize();m.addVectors(lo,hi).multiplyScalar(.5);const u=up==='back'?new V(0,0,-1):new V(0,1,0),r=new V().crossVectors(u,N).normalize();u.crossVectors(N,r);let w=0,h=0;for(const k of L){q.fromArray(P,k*3).sub(m);w=Math.max(w,Math.abs(q.dot(r)));h=Math.max(h,Math.abs(q.dot(u)));}
 for(const k of L){q.fromArray(P,k*3).sub(m);U[k*2]=a+(c-a)*(.5+q.dot(r)/w/2);U[k*2+1]=b+(d-b)*(.5+q.dot(u)/h/2);}}
function sheet(){if(CARG.tex)return CARG.tex;const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);
 {/* the plate: Ecuador's, with a number of our own */x.save();x.translate(0,768);x.fillStyle='#f3f1ea';x.fillRect(0,0,512,256);x.strokeStyle='#1b1b1d';x.lineWidth=7;x.beginPath();x.roundRect(9,9,494,238,22);x.stroke();x.fillStyle='#1b1b1d';x.textAlign='center';x.textBaseline='middle';x.font='700 50px "Chakra Petch",sans-serif';x.fillText('ECUADOR',256,50);x.font='700 136px "Chakra Petch",sans-serif';x.fillText('LTO-1930',256,158,456);for(const u of[52,460]){x.beginPath();x.arc(u,48,9,0,7);x.fill();}x.restore();}
 {/* the badge: a small planet with a ring */x.save();x.translate(640,128);x.fillStyle='#15203a';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.lineWidth=11;x.strokeStyle='#eef2f5';x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle='#eef2f5';x.beginPath();x.arc(0,0,50,0,7);x.fill();x.rotate(-.42);x.lineWidth=13;x.beginPath();x.ellipse(0,0,88,25,0,-.35,Math.PI+.35);x.stroke();x.restore();}
 {/* the speedometer, 0 to 140 */x.save();x.translate(768,512);x.fillStyle='#0c0c0e';x.beginPath();x.arc(0,0,256,0,7);x.fill();x.strokeStyle=x.fillStyle='#f2efe4';x.textAlign='center';x.textBaseline='middle';const A=k=>(135+270*k/140)*Math.PI/180;for(let k=0;k<=140;k+=5){const a=A(k),b=k%20===0;x.lineWidth=b?9:4;x.beginPath();x.moveTo(Math.cos(a)*236,Math.sin(a)*236);x.lineTo(Math.cos(a)*(b?196:214),Math.sin(a)*(b?196:214));x.stroke();if(b){x.font='600 44px Fredoka,sans-serif';x.fillText(k,Math.cos(a)*158,Math.sin(a)*158);}}
  x.font='500 30px Fredoka,sans-serif';x.fillText('km/h',0,-66);x.fillStyle='#1d1d20';x.fillRect(-78,74,156,46);x.fillStyle='#f2efe4';x.font='600 36px "Chakra Petch",monospace';x.fillText('01930',0,99);x.restore();}
 {/* the radio's scale */x.fillStyle='#0b0b0c';x.fillRect(0,0,512,120);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffc65c';x.font='600 34px "Chakra Petch",sans-serif';['54','60','70','80','100','130','160'].forEach((k,i)=>x.fillText(k,40+i*72,34));x.font='600 24px "Chakra Petch",sans-serif';x.fillText('ORBITON',256,96);x.fillRect(16,62,480,3);for(let i=0;i<=48;i++)x.fillRect(16+i*10,i%4?56:50,2,i%4?8:14);x.fillStyle='#ff4a30';x.fillRect(322,14,5,64);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return CARG.tex=t;}
/* ---- the materials of a car: solid, glass, ink, and the one that casts its shadow. Its lamps (uGl) and parts (uPM) are its own; the shaders are the same for all cars ---- */
const HEAD=`attribute vec4 aPt;uniform mat4 uPM[${CARP.length}];
`,TURN=`transformed=(carM*vec4(transformed,1.)).xyz;`;
const VARS='varying vec4 vRM;varying float vGw,vCv;varying vec3 vOp,vUv3;\n';
/* the reflection's own piece of shader stands long before main and needs these: they go right in front of it */
const lib0=VARS+`float carEd=.45,carEs=.45,carMe=0.,carK=0.;vec3 carSC;
vec3 carGrey(vec3 c,float k){return mix(vec3(dot(c,vec3(.25,.60,.15))),c,k);}
`,lib=`float carN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)))*43758.5453),k=fract(sin(vec4(1.,58.,114.,171.)+dot(i,vec3(1.,57.,113.)))*43758.5453);h=mix(h,k,f.x);return mix(mix(h.x,h.y,f.y),mix(h.z,h.w,f.y),f.z);}
/* how high (metres) the fine pattern stands, and what it does to the colour */
float carH=0.,carD=1.;
void carPat(float k,float f){
 if(k<1.5){float a=vOp.x*503.;carH=.0011*sin(a);carH*=1.-smoothstep(.002,.006,f);}
 else if(k<2.5){carH=.0007*sin(vOp.y*900.)*(1.-smoothstep(.001,.0035,f));}
 else if(k<3.5){float q=1.-smoothstep(.0006,.0022,f);if(q>0.)carH=.00022*q*carN(vOp*620.);}
 else if(k<4.5){float q=1.-smoothstep(.001,.005,f);if(q>0.){float a=carN(vOp*420.);carH=.0012*q*a;carD=mix(1.,.72+.5*a,q);}}
 else if(k<5.5){vec3 u=abs(cross(dFdx(vOp),dFdy(vOp)));vec2 a=fract((u.x>u.y?vOp.zy:vOp.xz)*90.)-.5;float q=1.-smoothstep(.0012,.004,f);carD=1.-.45*q*smoothstep(.16,.08,length(a));}
 else if(k<6.5){float r=length(vOp.yz),t=atan(vOp.y,vOp.z)*7.0028,s=abs(vOp.x),q=1.-smoothstep(.003,.011,f),w=s<.021?0.:s<.054?1.:2.,u=fract(t+w*.5+vOp.x*(w==1.?-7.:7.)),d=min(min(abs(s-.021),abs(s-.054)),min(u,1.-u)*.045),g=smoothstep(.0045,.0020,d)*smoothstep(.293,.300,r);
  carH=-.0045*g*q;carD=1.-.72*g*q;if(r<.293){float e=smoothstep(.0035,.0015,abs(r-.274))+smoothstep(.0035,.0015,abs(r-.222));carH=.0016*e*q;}}
 else{float q=1.-smoothstep(.0012,.006,f),g=1.-smoothstep(.0006,.0022,f);
  if(k<7.5){float y=vOp.y,w=smoothstep(.499,.503,y)*smoothstep(.747,.743,y),a=abs(sin(vOp.z*98.17)),s=smoothstep(.0024,.0008,abs(y-.4985))+smoothstep(.0024,.0008,abs(y-.7475)),t=(smoothstep(.0012,.0005,abs(y-.4910))+smoothstep(.0012,.0005,abs(y-.7550)))*smoothstep(.16,.24,abs(fract(vOp.z*118.)-.5))*g;
   carH=q*(.0030*sqrt(a)*w-.0012*s);carD=mix(1.-.5*q*(w*smoothstep(.34,.0,a)+s*.8),6.5,t);}
  else{float a=abs(sin(vOp.x*104.72));carH=.0036*sqrt(a)*q;carD=1.-.55*q*smoothstep(.34,.0,a);}
  if(g>0.)carH+=.00020*g*carN(vOp*620.);}}
vec3 carBump(vec3 n,float h){vec3 p=-vViewPosition,X=dFdx(p),Y=dFdy(p),a=cross(Y,n),b=cross(n,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}
`;
const WCS=`const vec3 carWC[4]=vec3[4](${CARM.wheel.map(([x,z])=>`vec3(${x.toFixed(3)},${CARM.r.toFixed(3)},${z.toFixed(3)})`).join()});
`;
function dress(m,U,T,glass){m.onBeforeCompile=sh=>{sh.uniforms.uGl=U;sh.uniforms.uPM=T;sh.vertexShader=(HEAD+'attribute vec4 aRM;'+VARS+'uniform float uGl['+GLOW.length+'];\n'+WCS+sh.vertexShader).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nint carI=int(aPt.x+.5);mat4 carM=uPM[carI];objectNormal=mat3(carM)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+TURN+`vRM=aRM;vOp=position;if(carI>4&&carI<9)vOp-=carWC[carI-5];{vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;vUv3=(viewMatrix*vec4(length(q)>9.?normalize(q):vec3(0.,1.,0.),0.)).xyz;}vGw=uGl[int(aRM.z*255.+.5)];vCv=aPt.y;`);
  const env=THREE.ShaderChunk.envmap_physical_pars_fragment.split('envMapIntensity');let e=env[0];for(let i=1;i<env.length;i++)e+=(/getIBLIrradiance[^}]*$/.test(e)?'carEd':'carEs')+env[i];
  /* the ground's green stays out of the chrome (and mostly out of the paint): what it mirrors from below is silver */e=e.replace(/return envMapColor\.rgb \* carEs;/,'float carU=smoothstep(-.15,.4,dot(normalize(vUv3),reflect(-viewDir,normal)));return carGrey(envMapColor.rgb,mix(mix(.4,.08,carMe),mix(.9,.6,carMe),carU))*carEs*mix(mix(1.,1.45,carMe),1.,carU);');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',lib+'void main() {').replace('#include <envmap_physical_pars_fragment>',lib0+e).replace('#include <color_fragment>',`#include <color_fragment>
carK=floor(vRM.w*255.+.5);if(carK>.5){vec3 w=fwidth(vOp);carPat(carK,max(w.x,max(w.y,w.z)));diffuseColor.rgb*=carD;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=vRM.y;carEs=metalnessFactor>.5?1.:roughnessFactor<.3?1.05:.45;carEd=metalnessFactor>.5?.9:.45;carMe=metalnessFactor>.5?1.:0.;`)
   /* the game's second light comes from the side away from the sun, so from below the horizon: it brightens the shaded side, but shiny paint must not mirror it as a white patch */
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('vSnS<.5','vSnS+vCv<.5').replace(/(DirectionalLight directionalLight;[\s\S]*?)(RE_Direct\([^;]*;)/,'$1carSC=material.specularColor;if(UNROLLED_LOOP_INDEX>0)material.specularColor*=.10;\n#if NUM_DIR_LIGHT_SHADOWS == 0\ndirectLight.color*=1.-.7*vCv;\n#endif\n$2material.specularColor=carSC;'))
   .replace('#include <lights_fragment_end>','{float k=vCv>.5?.10:.5;irradiance=carGrey(irradiance,k);iblIrradiance=carGrey(iblIrradiance,k);}\n#include <lights_fragment_end>')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(carK>.5)normal=carBump(normal,carH);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGw;'+(glass?'diffuseColor.a=min(1.,diffuseColor.a+vGw*.12);':''));};
 m.customProgramCacheKey=()=>'car6'+(glass?'g':'');m.userData.envSet=1;m.envMapIntensity=1;return m;}
function mats(U,T){const o=dress(new THREE.MeshStandardMaterial({vertexColors:true,map:sheet(),side:THREE.DoubleSide,shadowSide:THREE.BackSide,roughness:1,metalness:0}),U,T),g=dress(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:1,metalness:0}),U,T,1);o.name='car_body';g.name='car_glass';g.forceSinglePass=true;
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=sh=>{sh.uniforms.uPM=T;sh.vertexShader=(HEAD+sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nmat4 carM=uPM[int(aPt.x+.5)];'+TURN);};d.customProgramCacheKey=()=>'car3d';
 const k=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055},uPM:T},vertexShader:HEAD+'uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*uPM[int(aPt.x+.5)]*vec4(position+normalize(normal)*uW,1.);}',fragmentShader:TOOL_INK.fragmentShader});return{o,g,d,k};}
/* a detail in the colours of a look (its points and normals are shared); look.m[material] = [colour, rough, metal, lamp, pattern] in place of CAR_M's */
const c3=new THREE.Color();
function wear(l,kind,look){const E=whole(l)[kind];if(!E)return null;const key=l+kind+JSON.stringify(look.m);let g=CARG.worn.get(key);if(g)return g;g=new THREE.BufferGeometry();for(const k of['position','normal','uv','aPt'])g.setAttribute(k,E.g.attributes[k]);g.setIndex(E.g.index);g.boundingSphere=E.g.boundingSphere;g.boundingBox=E.g.boundingBox;g.userData.E=E;
 const n=E.W.length/4,C=new Uint16Array(n*4),R=new Uint8Array(n*4),T=CARG.f.mats.map(mat=>{const see=kind==='g',m=see?[GLASS[mat]?GLASS[mat][0]:0,.04,0]:look.m[mat]||(l===2&&FAR[mat])||CAR_M[mat]||CAR_M[mat.replace(/[FR]$/,'')]||CAR_M.dark;c3.setHex(m[0]);return{r:c3.r*257,g:c3.g*257,b:c3.b*257,a:(see&&GLASS[mat]?GLASS[mat][1]:1)*65535,q:m[1]*255,e:m[2]*255,lens:mat==='lens',own:m[3]?GLOW.indexOf(m[3]):0,glows:!!m[3],bulb:mat==='bulb',pat:m[4]||0,};});
 for(let i=0;i<n;i++){const t=T[E.W[i*4+1]],s=E.W[i*4+3],on=E.W[i*4+2];C[i*4]=t.r*s;C[i*4+1]=t.g*s;C[i*4+2]=t.b*s;C[i*4+3]=t.a;R[i*4]=t.q;R[i*4+1]=t.e;R[i*4+2]=on&&(t.lens||t.glows)?on:Math.max(0,t.own);R[i*4+3]=t.lens?1:on&&kind==='o'&&!t.bulb&&t.glows?2:t.pat;}
 g.setAttribute('color',new THREE.BufferAttribute(C,4,true));g.setAttribute('aRM',new THREE.BufferAttribute(R,4,true));if(CARG.worn.size>8)CARG.worn.delete(CARG.worn.keys().next().value);CARG.worn.set(key,g);return g;}
/* the ink line round it, for near and mid: a hull from the mid version, only of what is seen from outside */
const INKM=new Set(['paint','wing','tyre','chrome']);
function ink(){if(CARG.ink)return CARG.ink;const E=whole(1).o,M=CARG.f.mats,P=E.g.attributes.position,X=E.g.index.array,W=E.W,I=[],out=i=>{const p=W[i*4];if(p<5||p>8)return INKM.has(M[W[i*4+1]]);const w=CARM.wheel[p-5];return M[W[i*4+1]]==='tyre'&&Math.hypot(P.getY(i)-CARM.r,P.getZ(i)-w[1])>.24;};for(let i=0;i<X.length;i+=3)if(out(X[i])&&out(X[i+1])&&out(X[i+2]))I.push(X[i],X[i+1],X[i+2]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',P);g.setIndex(I);smoothSeamNormals(g);g.setAttribute('aPt',E.g.attributes.aPt);g.boundingSphere=E.g.boundingSphere;return CARG.ink=g;}
/* what you bump into (itemHull, 11): the outline of the shut car between ankle and head height, worked out once */
function hull(){if(CARG.hull)return CARG.hull;const P=whole(1).o.g.attributes.position.array,s=new Float64Array(16).fill(-1e9);let r=0;for(let i=0;i<P.length;i+=3)if(P[i+1]>.10&&P[i+1]<1.6)for(let d=0;d<16;d++)s[d]=Math.max(s[d],P[i]*HULL_D[d][0]+P[i+2]*HULL_D[d][1]);for(const x of s)r=Math.max(r,x);return CARG.hull={s,r};}
/* one car: C.P are Groups with nothing in them, moved by C.set and whoever holds the car; turn() hands them to the shader */
const _a=new M4(),_b=new M4(),NO=()=>{};
/* the paper lantern: a pendulum that feels how the car moves and leans */
const _p=new V(),_v=new V(),_u=new V(),_q=new THREE.Quaternion();
function lantern(g,C){const S=C.sw||(C.sw={x:0,z:0,vx:0,vz:0,p:new V(),v:new V(),t:0}),now=performance.now()/1e3,dt=now-S.t;if(dt<.005)return;S.t=now;_p.setFromMatrixPosition(g.matrixWorld);if(dt>.3){S.p.copy(_p);S.v.set(0,0,0);return;}
 _v.subVectors(_p,S.p).divideScalar(dt);S.p.copy(_p);_u.copy(_p);if(_u.length()>9)_u.normalize();else _u.set(0,1,0);_u.multiplyScalar(-9.8);const a=_v.clone().sub(S.v).divideScalar(dt);if(a.length()<60)_u.addScaledVector(a.clampLength(0,14),-1);S.v.copy(_v);
 _u.applyQuaternion(_q.setFromRotationMatrix(_b.extractRotation(g.matrixWorld)).invert());const tx=Math.atan2(-_u.z,Math.max(1,-_u.y)),tz=Math.atan2(_u.x,Math.max(1,-_u.y)),n=Math.ceil(dt/.016),h=dt/n;for(let i=0;i<n;i++){S.vx+=((tx-S.x)*58-S.vx*1.3)*h;S.vz+=((tz-S.z)*58-S.vz*1.3)*h;S.x+=S.vx*h;S.z+=S.vz*h;}
 for(const k of['x','z'])if(Math.abs(S[k])>1.1){S[k]=Math.sign(S[k])*1.1;S['v'+k]*=-.3;}C.P.lant.rotation.set(S.x,0,S.z);}
const at=(q,g,o)=>{q.updateMatrix();o.copy(q.matrix);while((q=q.parent)&&q!==g){q.updateMatrix();o.premultiply(q.matrix);}return o;};
function real(g,C,look){const U={value:C.gl=new Float32Array(GLOW.length)},T={value:new Float32Array(CARP.length*16)},P=C.P,L={m:look.m||{}};
 for(const o of[...g.children])if(!Object.values(P).includes(o))g.remove(o);for(const n in P)for(const o of[...P[n].children])if(!Object.values(P).includes(o))P[n].remove(o);
 if(typeof STY!=='undefined'&&STY.thin){const E=wear(2,'o',L),q=new THREE.BufferGeometry(),n=E.attributes.color.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=E.attributes.color.getX(i);c[i*3+1]=E.attributes.color.getY(i);c[i*3+2]=E.attributes.color.getZ(i);}q.setAttribute('position',E.attributes.position.clone());q.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>E.attributes.normal.array[i]/32767),3));q.setAttribute('color',new THREE.BufferAttribute(c,3));q.setIndex(E.index.clone());g.add(new THREE.Mesh(q,CARG.thin||(CARG.thin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}))));C.lod=NO;C.real=1;return;}
 const M=mats(U,T),turn=C.turn=()=>{for(let i=0;i<CARP.length;i++){const q=P[CARP[i]];if(q)at(q,g,_a).multiply(C.rest[CARP[i]]);else _a.identity();_a.toArray(T.value,i*16);}};turn();
 const D=[null,null,null],hit=new THREE.Mesh(whole(2).o.g,M.o),put=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.raycast=NO;m.matrixAutoUpdate=false;return m;};
 const make=l=>{const o=put(wear(l,'o',L),M.o),r=[o],E=o.geometry.userData.E;o.name='car';o.castShadow=o.receiveShadow=true;o.customDepthMaterial=M.d;o.onBeforeShadow=turn;o.onBeforeRender=()=>{if(!l)lantern(g,C);turn();o.geometry.setDrawRange(0,C.now.hood||C.now.lid?E.n:C.close?E.n1:E.n0);};o.raycast=(rc,h)=>{hit.matrixWorld.copy(o.matrixWorld);const n=h.length;hit.raycast(rc,h);for(let i=n;i<h.length;i++)h[i].object=o;};
  if(l<2){const k=C.inkM||(C.inkM=put(ink(),M.k));k.userData.ink=1;r.push(k);const q=wear(l,'g',L);if(q){const m=put(q,M.g);m.name='car_glass';m.renderOrder=2;r.push(m);}}return r;};
 C.lod=l=>{if(C.l===l)return;if(C.l>=0)for(const m of D[C.l])g.remove(m);C.l=l;for(const m of D[l]||(D[l]=make(l))){g.add(m);m.matrixWorld.copy(g.matrixWorld);}};C.lod(0);
 /* which detail: by how far your eye is, looked at when it's drawn */{const q=new V(),b=new THREE.Mesh(CARG.dot||(CARG.dot=new THREE.SphereGeometry(1.9,6,4).translate(0,.7,0)),CARG.dotM||(CARG.dotM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})));b.raycast=NO;b.userData.noShadow=b.userData.ink=b.userData.fine=1;b.renderOrder=-9;b.onBeforeRender=(r,sc,cam)=>{if(cam!==camera)return;if(C.hold!=null){C.close=!C.hold;return;}const d=q.setFromMatrixPosition(g.matrixWorld).distanceTo(cam.position)*(cam.fov||60)/60,n=C.l;C.close=d<(C.close?6:5);C.lod(d<(n<1?14:12)?0:d<(n<2?42:38)?1:2);};g.add(b);C.eye=b;}
 if(typeof HULL_D!=='undefined')g.userData.zxHull=hull();C.real=1;}
||||||| base
function inkOf(E,part,lod){if(E.ink!==undefined)return E.ink;/* the full shape has the line of the lighter one: nobody sees the difference and it's a third of the points */if(lod===0){const e=shapes(part,1);if(e.o)return E.ink=inkOf(e.o,part,1);}const P=E.g.attributes.position,X=E.g.index.array,I=[],out=part==='wh'?i=>Math.hypot(P.getY(i),P.getZ(i))>.24:()=>true;for(const[mat,v,n]of E.M)if(INKM.has(mat)&&!(mat==='chrome'&&n<120))for(let i=0;i<X.length;i+=3)if(X[i]>=v&&X[i]<v+n&&out(X[i])&&out(X[i+1])&&out(X[i+2]))I.push(X[i],X[i+1],X[i+2]);if(!I.length)return E.ink=null;
 const g=new THREE.BufferGeometry();g.setAttribute('position',P);g.setIndex(I);smoothSeamNormals(g);g.boundingSphere=E.g.boundingSphere;return E.ink=g;}
const INK=(()=>{let m;return()=>m||(m=(()=>{const t=TOOL_INK.clone();t.uniforms.uW.value=.0055;return t;})());})();
/* one car: Groups for everything that moves, C to move it */
function real(g,C,look){const U={value:new Float32Array(GLOW.length)},M=mats(U),L={m:look&&look.m||{}},P=C.P;for(const n in P)if(P[n].isMesh){const q=new THREE.Group();q.position.copy(P[n].position);g.remove(P[n]);g.add(P[n]=q);}for(const o of[...g.children])if(!Object.values(P).includes(o))g.remove(o);for(const n in P)for(const o of[...P[n].children])if(!Object.values(P).includes(o))P[n].remove(o);
 const mesh=(to,part,lod)=>{const S=shapes(part,lod);if(S.o){const m=new THREE.Mesh(wear(S.o,0,L),M.o);m.name=part;if(lod<2)m.raycast=()=>{};to.add(m);const k=lod<2&&inkOf(S.o,part,lod);if(k){const q=new THREE.Mesh(k,INK());q.userData.ink=1;q.castShadow=false;q.raycast=()=>{};to.add(q);}}if(S.g){const m=new THREE.Mesh(wear(S.g,1,L),M.g);m.name=part+'_glass';m.renderOrder=2;m.raycast=()=>{};to.add(m);}};
 /* three details, by distance: full with the inside, the outside alone, one piece */const all=[[],[],[]],lev=(to,part,l)=>{const q=new THREE.Group();q.visible=false;mesh(q,part,l);to.add(q);all[l].push(q);return q;};
 const thin=typeof STY!=='undefined'&&STY.thin;if(!thin){for(const l of[0,1]){lev(g,'body',l);for(const n of['doorL','doorR','hood','lid'])lev(P[n],n,l);for(let i=0;i<4;i++){const q=lev(P['wh'+i],'wh',l);if(i&1)q.rotation.y=Math.PI;}}
  for(const n of['steer','steerAx','gear','hand','gas','brake','clutch'])lev(P[n],n,0);
  const at=(n,p)=>{const q=P[n]=new THREE.Group();q.position.set(...p);g.add(q);lev(q,n,0);return q;};at('needle',CARM.dial);at('wipL',CARM.wip.l);at('wipR',CARM.wip.r);}
 lev(g,'far',2);for(let i=0;i<4;i++){const q=lev(P['wh'+i],'wh',2);if(i&1)q.rotation.y=Math.PI;}
 C.lod=l=>{if(C.l===l)return;C.l=l;all.forEach((L,k)=>L.forEach(q=>q.visible=k===l));};C.lod(thin?2:0);
 /* which one: when it is drawn, by how far the camera is */if(!thin){const q=new THREE.Vector3(),b=new THREE.Mesh(CARG.dot||(CARG.dot=new THREE.SphereGeometry(1.9,6,4).translate(0,.7,0)),CARG.dotM||(CARG.dotM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})));b.raycast=()=>{};b.userData.noShadow=1;b.userData.ink=1;b.renderOrder=-9;b.onBeforeRender=(r,sc,cam)=>{const d=q.setFromMatrixPosition(g.matrixWorld).distanceTo(cam.position)*(cam.fov||60)/60,n=C.l||0;C.want=d<(n<1?15:13)?0:d<(n<2?50:46)?1:2;};g.add(b);C.eye=b;}
 C.gl=U.value;C.real=1;}
window.carReal=(g,C,look)=>{if(CARG.f)real(g,C,look);else{CARG.wait.push(()=>{real(g,C,look);C.set(C.now);});get();}};
const WA=new V(...CARM.wip.ax).normalize(),GEARS={n:[0,0],1:[1,1],2:[1,-1],3:[-.7,1],4:[-.7,-1],r:[1.5,-1]};
window.carNew=function(look){const g=carStandIn(look),C=g.userData.car,s0=C.set,P=C.P;C.now={};C.gl=null;C.l=-1;
 for(const n in P)if(P[n].isMesh){const m=P[n],q=P[n]=new THREE.Group();q.position.copy(m.position);g.add(q);m.position.set(0,0,0);q.add(m);}for(const[n,p]of[['needle',CARM.dial],['wipL',CARM.wip.l],['wipR',CARM.wip.r],['belt',CARM.belt],['lant',CARM.lant],...[0,1,2,3].map(i=>['si'+i,i<2?[i?-.52:.52,.79,1.25]:CARM.lamp.r[i-2]]),['dome',CARM.dome]]){const q=P[n]=new THREE.Group();q.position.set(...p);g.add(q);}
 C.rest={};for(const n of CARP)if(P[n])C.rest[n]=at(P[n],g,new M4()).invert();
 C.set=o=>{Object.assign(C.now,o);s0(o);const n=C.now,p=P,w=(n.wip||0)*CARM.wip.a;p.needle.rotation.z=(-135+270*Math.min(150,Math.abs(n.kmh||0))/140)*Math.PI/180;for(const q of[p.wipL,p.wipR])q.quaternion.setFromAxisAngle(WA,w);if(n.belt!==undefined)p.belt.rotation.z=n.belt;
  if(n.gear){const v=Array.isArray(n.gear)?n.gear:GEARS[n.gear]||[0,0];p.gear.rotation.set(v[1]*.20,0,-v[0]*.16);}
  const G=C.gl;if(!G)return;const l=n.lights||0;G[1]=l>1?3.2:l>0?.35:0;G[2]=l?1:0;G[3]=(l?.7:0)+(n.stop?2.4:0);G[4]=n.left?2.6:0;G[5]=n.right?2.6:0;G[6]=n.rev?2.2:0;G[7]=n.dome?1.4:0;G[8]=l?.7:0;};
 carReal(g,C,look||{});return g;};
}
var carModel=window.carNew;window.CAR_REAL=1;
/* the item: Build → House → Cars. It stands on open ground or on a lot; right click gets in (13zy-car-cabin.js) */
{const it={id:'beetle',name:'Escarabajo',cat:'home',th:'earth',price:12000,make(rec){return carModel(rec&&rec.lk||{});}};/* players get it once the real model stands in for the boxes: window.CAR_REAL, set by carModel's file */if(!DEV_BUILD&&!window.CAR_REAL)it.hide=1;ITEMS.push(it);ITEM_BY.beetle=it;RAD.beetle=1.9;Object.defineProperty(it,'icon',{configurable:true,enumerable:true,get(){return imgUri('ic_beetle');},set(){}});
 if(!it.hide){const i=BROOMS.house.findIndex(r=>r[0]==='rockets');BROOMS.house.splice(i+1,0,['cars','Cars',['beetle']]);}}
