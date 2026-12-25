/* ---------- the car: the user's own orange Beetle, "Escarabajo" ----------
   This file: what it looks like, its measures and its moving parts. 13zy-car-drive.js: driving it. 13zy-car-cabin.js: getting in and out, him at the wheel, the view from inside, its sounds.
   Axes: metres; the origin on the ground in the middle between the axles; +z the way it drives, +y up, +x the driver's LEFT. The driver sits on the left (+x). Measures: CARM.
   carModel(look) → Group g; g.userData.car = C:
     C.set({...}) only what changes: doorL doorR hood lid 0..1 (open) · steer -1..1 (+1 full left: the front wheels turn CARM.lock, the steering wheel with them) · roll [fl,fr,rl,rr] how far each wheel has turned (radians, + forward) ·
        sus [fl,fr,rl,rr] metres a wheel stands above where it rests · gear 'n' '1' '2' '3' '4' 'r' or [x,z] -1..1 · hand 0..1 (handbrake pulled) · gas brake clutch 0..1 · wip 0..1 (the wipers' way) · lights 0 off, 1 side lights, 2 headlights ·
        stop, left, right, rev, dome, horn 0|1 · kmh · fuel 0..1
     C.P the parts (Groups, turned about their own hinge) · C.look
   The shapes come from models/deco/beetle.glb (blender/beetle/make_beetle.py), fetched when the first car is wanted; until then a stand-in of boxes has the same parts and the same C (what was set meanwhile is kept).
   In the file a mesh is called part~material~detail; part 'x|m' is half of something the same left and right (the other half is made here), a door, a lamp and a wheel are there once and turned over for the other side.
   All that is solid in one moving part is one draw: every point carries its colour (color), how rough and how metal it is, which lamp it belongs to and which fine pattern lies on it (aRM), so one material does paint, chrome, rubber, leather... (carMats). MATS: what the materials are.
   The user's photo is the model: orange paint, a chrome strip down the middle of the bonnet, louvres before the windscreen, chrome bumpers with a black stripe, amber lights on the wings, black lattice wheels, black running boards, a plate from Ecuador. */
var CARM={L:3.98,F:1.90,B:-2.08,W:1.52,H:1.47,WB:2.35,lock:.60,r:.315,tw:.185,
 wheel:[[.640,1.175],[-.640,1.175],[.660,-1.175],[-.660,-1.175]],
 hip:{l:[.33,.46,-.28],r:[-.33,.46,-.28],b:[0,.47,-.98]},eye:[.33,1.17,-.16],
 sw:{p:[.33,.87,.17],ax:[0,.55,-.835],r:.20},gear:{p:[0,.34,.10],top:[0,.66,-.02]},hand:{p:[0,.36,-.12]},pedal:{clutch:[.43,.36,.60],brake:[.33,.36,.60],gas:[.20,.34,.62]},
 door:{hinge:[.60,.80,.47],back:-.46,sill:.32,top:1.33,handle:[.70,.83,-.355],max:1.15},floor:.30,dial:[.33,.905,.434],wip:{l:[.125,1.0106,.5165],r:[-.205,1.0075,.515],ax:[0,.42,.907],a:1.62},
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
/* [colour, rough, metal, lamp (GLOW), pattern: 1 ribs up and down, 2 ribs across, 3 leather, 4 carpet, 5 little holes] */
var CAR_M={paint:[0xf26410,.15,0],wing:[0xf26410,.15,0],chrome:[0xe9edf0,.08,1],black:[0x141416,.55,0],dark:[0x0b0b0d,.9,0],rubber:[0x17171a,.72,0,0,1],tyre:[0x1b1b1e,.86,0],rim:[0x141518,.38,.25],metal:[0x8d9196,.36,.85],white:[0xf0efe8,.35,0],bowl:[0xf4f6f8,.10,1,'head'],bulb:[0xfff2d0,.2,0,'head'],
 leather:[0x2b211b,.48,0,0,3],piping:[0x171210,.4,0],cloth:[0xc9bda2,.95,0,0,5],carpet:[0x232226,1,0,0,4],mirror:[0xe8eef2,.03,1],amber:[0xf08a1c,.10,0,'ind'],red:[0xb8140e,.10,0,'tail'],rev:[0xf1f1ec,.12,0,'rev'],dial:[0xffffff,.4,0,'dash'],badge:[0xffffff,.25,.3],plate:[0xffffff,.45,0]},
 GLOW=['no','head','side','tail','left','right','rev','dome','dash'],
 CARG={f:null,on:0,wait:[],geo:new Map()};
{const V=THREE.Vector3;
/* the file → raw pieces {part, mat, lod, P, N, S (shade), I} */
const get=()=>{if(CARG.on)return;CARG.on=1;ASSET.load('deco/beetle').then(b=>{ASSET.free('deco/beetle');const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{const F=[];gl.scene.updateMatrixWorld(true);
   gl.scene.traverse(o=>{if(!o.isMesh)return;const g=floatGeo(o.geometry.clone()),n=(o.parent&&/~/.test(o.parent.name)?o.parent:o).name.split('~');g.applyMatrix4(o.matrixWorld);const c=g.attributes.color,k=g.attributes.position.count,S=new Uint8Array(k).fill(255);if(c)for(let i=0;i<k;i++)S[i]=Math.round(c.getX(i)*255);F.push({part:n[0],mat:n[1],lod:+n[2]||0,P:g.attributes.position.array,N:g.attributes.normal.array,S,I:g.index.array});});
   CARG.f=F;CARG.wait.splice(0).forEach(f=>{try{f();}catch(e){console.error(e);}});},e=>console.error(e));}).catch(e=>{CARG.on=0;console.warn(e.message);});};
/* where each moving part turns; a: made of which parts of the file, x-1: turned over */
const D=CARM.door.hinge,W0=[0,0,0],PV={doorL:[D[0],0,D[2]],doorR:[-D[0],0,D[2]],hood:[0,.98,.62],lid:[0,.98,-1.42],gear:CARM.gear.p,hand:CARM.hand.p,...CARM.pedal,needle:CARM.dial,wipL:CARM.wip.l,wipR:CARM.wip.r};
const SRC={doorR:'doorL',lf1:'lf0',lr1:'lr0',si1:'si0',si3:'si2',rv1:'rv0'},ON={lf0:'body',lf1:'body',si0:'body',si1:'body',lr0:'body',lr1:'body',si2:'body',si3:'body',rv0:'body',rv1:'body'};
const GLASS={glass:[0xa8c4c0,.30],lens:[0xf4f8fa,.34]};
/* everything of one moving part in one shape: solid (o) and see-through (g) */
function shapes(part,lod){const key=part+lod;let R=CARG.geo.get(key);if(R)return R;const L=[];const add=(name,mir,on)=>{for(const f of CARG.f){if(f.lod!==lod)continue;const[n,m]=f.part.split('|');if(n!==name)continue;L.push([f,mir,on]);if(m&&m[0]==='m')L.push([f,!mir,on]);}};
 const own=n=>SRC[n]?add(SRC[n],true,n):add(n,false,n);own(part);for(const n in ON)if(ON[n]===part)own(n);const[ox,oy,oz]=PV[part]||W0,out={};
 for(const kind of['o','g']){const l=L.filter(([f])=>!!GLASS[f.mat]===(kind==='g'));if(!l.length)continue;let nv=0,ni=0;for(const[f]of l){nv+=f.P.length/3;ni+=f.I.length;}
  const P=new Float32Array(nv*3),N=new Int16Array(nv*3),X=nv>65535?new Uint32Array(ni):new Uint16Array(ni),U=new Float32Array(nv*2),M=[],S=new Uint8Array(nv);let v=0,i=0;
  for(const[f,mir,on]of l){const n=f.P.length/3,s=mir?-1:1;for(let k=0;k<n;k++){P[(v+k)*3]=f.P[k*3]*s-ox;P[(v+k)*3+1]=f.P[k*3+1]-oy;P[(v+k)*3+2]=f.P[k*3+2]-oz;N[(v+k)*3]=Math.round(f.N[k*3]*s*32767);N[(v+k)*3+1]=Math.round(f.N[k*3+1]*32767);N[(v+k)*3+2]=Math.round(f.N[k*3+2]*32767);}S.set(f.S,v);
   for(let k=0;k<f.I.length;k+=3){X[i+k]=f.I[k]+v;X[i+k+1]=f.I[k+(mir?2:1)]+v;X[i+k+2]=f.I[k+(mir?1:2)]+v;}const at=PIC[f.mat];if(at)picUV(f,at,U,v,n);else for(let k=0;k<n;k++){U[(v+k)*2]=.004;U[(v+k)*2+1]=.996;}M.push([f.mat,v,n,on]);v+=n;i+=f.I.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(X,1));g.computeBoundingSphere();g.computeBoundingBox();out[kind]={g,M,S};}
 CARG.geo.set(key,out);return out;}
/* pictures on it: [u0, v0, u1, v1] on one sheet, up = which way is up in them */
const PIC={plateF:[0,0,.5,.25],plateR:[0,0,.5,.25],badge:[.5,.75,.75,1,'back'],dial:[.5,.25,1,.75]};
function picUV(f,[a,b,c,d,up],U,v,n){const m=new V(),N=new V(),lo=new V(1e9,1e9,1e9),hi=new V(-1e9,-1e9,-1e9),q=new V();for(let k=0;k<n;k++){q.fromArray(f.P,k*3);lo.min(q);hi.max(q);N.add(q.fromArray(f.N,k*3));}N.normalize();m.addVectors(lo,hi).multiplyScalar(.5);const u=up==='back'?new V(0,0,-1):new V(0,1,0),r=new V().crossVectors(u,N).normalize();u.crossVectors(N,r);let w=0,h=0;for(let k=0;k<n;k++){q.fromArray(f.P,k*3).sub(m);w=Math.max(w,Math.abs(q.dot(r)));h=Math.max(h,Math.abs(q.dot(u)));}
 for(let k=0;k<n;k++){q.fromArray(f.P,k*3).sub(m);U[(v+k)*2]=a+(c-a)*(.5+q.dot(r)/w/2);U[(v+k)*2+1]=b+(d-b)*(.5+q.dot(u)/h/2);}}
function sheet(){if(CARG.tex)return CARG.tex;const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);
 {/* the plate: Ecuador's, with a number of our own */x.save();x.translate(0,768);x.fillStyle='#f3f1ea';x.fillRect(0,0,512,256);x.strokeStyle='#1b1b1d';x.lineWidth=7;x.beginPath();x.roundRect(9,9,494,238,22);x.stroke();x.fillStyle='#1b1b1d';x.textAlign='center';x.textBaseline='middle';x.font='700 50px "Chakra Petch",sans-serif';x.fillText('ECUADOR',256,50);x.font='700 136px "Chakra Petch",sans-serif';x.fillText('LTO-1930',256,158,456);for(const u of[52,460]){x.beginPath();x.arc(u,48,9,0,7);x.fill();}x.restore();}
 {/* the badge: a small planet with a ring */x.save();x.translate(640,128);x.fillStyle='#15203a';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.lineWidth=11;x.strokeStyle='#eef2f5';x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle='#eef2f5';x.beginPath();x.arc(0,0,50,0,7);x.fill();x.rotate(-.42);x.lineWidth=13;x.beginPath();x.ellipse(0,0,88,25,0,-.35,Math.PI+.35);x.stroke();x.restore();}
 {/* the speedometer, 0 to 140 */x.save();x.translate(768,512);x.fillStyle='#0c0c0e';x.beginPath();x.arc(0,0,256,0,7);x.fill();x.strokeStyle=x.fillStyle='#f2efe4';x.textAlign='center';x.textBaseline='middle';const A=k=>(135+270*k/140)*Math.PI/180;for(let k=0;k<=140;k+=5){const a=A(k),b=k%20===0;x.lineWidth=b?9:4;x.beginPath();x.moveTo(Math.cos(a)*236,Math.sin(a)*236);x.lineTo(Math.cos(a)*(b?196:214),Math.sin(a)*(b?196:214));x.stroke();if(b){x.font='600 44px Fredoka,sans-serif';x.fillText(k,Math.cos(a)*158,Math.sin(a)*158);}}
  x.font='500 30px Fredoka,sans-serif';x.fillText('km/h',0,-66);x.fillStyle='#1d1d20';x.fillRect(-78,74,156,46);x.fillStyle='#f2efe4';x.font='600 36px "Chakra Petch",monospace';x.fillText('01930',0,99);x.restore();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return CARG.tex=t;}
/* the two materials of a car (its lamps shine by themselves, so each car has its own; the shader is the same one) */
const lib=`varying vec4 vRM;varying float vGw;varying vec3 vOp,vAx,vAy,vUv3;
float carEd=.45,carEs=.45,carMe=0.;
vec3 carGrey(vec3 c,float k){return mix(vec3(dot(c,vec3(.25,.60,.15))),c,k);}
`;
function dress(m,U,glass){m.onBeforeCompile=sh=>{sh.uniforms.uGl=U;sh.vertexShader=('attribute vec4 aRM;varying vec4 vRM;varying float vGw;varying vec3 vOp,vAx,vAy,vUv3;uniform float uGl['+GLOW.length+'];\n'+sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM;vOp=position;{vec3 q=(modelMatrix*vec4(position,1.)).xyz;vUv3=(viewMatrix*vec4(length(q)>9.?normalize(q):vec3(0.,1.,0.),0.)).xyz;}vAx=normalMatrix*vec3(1.,0.,0.);vAy=normalMatrix*vec3(0.,1.,0.);vGw=uGl[int(aRM.z*255.+.5)];');
  const env=THREE.ShaderChunk.envmap_physical_pars_fragment.split('envMapIntensity');let e=env[0];for(let i=1;i<env.length;i++)e+=(/getIBLIrradiance[^}]*$/.test(e)?'carEd':'carEs')+env[i];
  /* the ground's green stays out of the chrome (and mostly out of the paint): what it mirrors from below is silver */e=e.replace(/return envMapColor\.rgb \* carEs;/,'float carU=smoothstep(-.15,.4,dot(normalize(vUv3),reflect(-viewDir,normal)));return carGrey(envMapColor.rgb,mix(mix(.4,.08,carMe),mix(.9,.6,carMe),carU))*carEs*mix(mix(1.,1.45,carMe),1.,carU);');
  sh.fragmentShader=(lib+sh.fragmentShader).replace('#include <envmap_physical_pars_fragment>',e).replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=vRM.y;carEs=metalnessFactor>.5?1.:roughnessFactor<.3?1.05:.45;carEd=metalnessFactor>.5?.9:.45;carMe=metalnessFactor>.5?1.:0.;`)
   .replace('#include <lights_fragment_end>','{float k=vRM.w*255.>15.5?.10:.5;irradiance=carGrey(irradiance,k);iblIrradiance=carGrey(iblIrradiance,k);}\n#include <lights_fragment_end>')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=mod(floor(vRM.w*255.+.5),16.);if(k>.5){vec3 X=normalize(vAx);vec3 w=fwidth(vOp);float f=max(w.x,max(w.y,w.z));
 if(k<1.5){float a=vOp.x*503.;normal=normalize(normal+X*sin(a)*.35*(1.-smoothstep(.002,.006,f)));}
 else if(k<2.5){float a=vOp.y*900.;normal=normalize(normal+normalize(vAy)*sin(a)*.3*(1.-smoothstep(.001,.0035,f)));}}}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGw;'+(glass?'diffuseColor.a=min(1.,diffuseColor.a+vGw*.12);':''));};
 m.customProgramCacheKey=()=>'car2'+(glass?'g':'');m.userData.envSet=1;m.envMapIntensity=1;return m;}
function mats(U){const o=dress(new THREE.MeshStandardMaterial({vertexColors:true,map:sheet(),side:THREE.DoubleSide,shadowSide:THREE.BackSide,roughness:1,metalness:0}),U),g=dress(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:1,metalness:0}),U,1);o.name='car_body';g.name='car_glass';g.forceSinglePass=true;return{o,g};}
/* what is inside: the light there has no colour of the grass in it */const INMAT=new Set(['leather','piping','cloth','carpet','card','inpaint']);
/* a shape in the colours of a look (its points and normals are shared) */
const LAMP={lf0:'head',lf1:'head',lr0:'tail',lr1:'tail',si0:'left',si1:'right',si2:'left',si3:'right',rv0:'rev',rv1:'rev'},c3=new THREE.Color();
function wear(E,glass,look){const g=new THREE.BufferGeometry();for(const k of['position','normal','uv'])g.setAttribute(k,E.g.attributes[k]);g.setIndex(E.g.index);g.boundingSphere=E.g.boundingSphere;g.boundingBox=E.g.boundingBox;const n=E.S.length,C=new Uint16Array(n*4),R=new Uint8Array(n*4);
 for(const[mat,v,k,on]of E.M){const m=glass?[GLASS[mat][0],.04,0]:look.m[mat]||CAR_M[mat]||CAR_M[mat.replace(/[FR]$/,'')]||CAR_M.dark,a=glass?GLASS[mat][1]:1;c3.setHex(m[0]);const l=LAMP[on],gl=l&&(mat==='lens'||m[3])?l:m[3]&&GLOW.includes(m[3])?m[3]:'no',G=GLOW.indexOf(gl),pat=(mat==='lens'?1:l&&!glass&&mat!=='bulb'?2:m[4]||0)+(INMAT.has(mat)?16:0);
  for(let i=v;i<v+k;i++){const s=E.S[i]/255;C[i*4]=c3.r*65535*s;C[i*4+1]=c3.g*65535*s;C[i*4+2]=c3.b*65535*s;C[i*4+3]=a*65535;R[i*4]=m[1]*255;R[i*4+1]=m[2]*255;R[i*4+2]=G;R[i*4+3]=pat;}}
 g.setAttribute('color',new THREE.BufferAttribute(C,4,true));g.setAttribute('aRM',new THREE.BufferAttribute(R,4,true));return g;}
const INKM=new Set(['paint','wing','tyre','chrome']);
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
window.carNew=function(look){const g=carStandIn(look),C=g.userData.car,s0=C.set;C.now={};C.gl=null;
 C.set=o=>{Object.assign(C.now,o);s0(o);const G=C.gl;if(!G)return;const n=C.now,l=n.lights||0;G[1]=l>1?3.2:l>0?.35:0;G[2]=l?1:0;G[3]=(l?.7:0)+(n.stop?2.4:0);G[4]=n.left?2.6:0;G[5]=n.right?2.6:0;G[6]=n.rev?2.2:0;G[7]=n.dome?1.4:0;G[8]=l?.7:0;const p=C.P,w=(o.wip??n.wip??0)*CARM.wip.a;if(p.needle)p.needle.rotation.z=(-135+270*Math.min(150,Math.abs(n.kmh||0))/140)*Math.PI/180;if(p.wipL)for(const q of[p.wipL,p.wipR])q.quaternion.setFromAxisAngle(WA,w);
  if(Array.isArray(n.gear)||n.gear){const v=Array.isArray(n.gear)?n.gear:GEARS[n.gear]||[0,0];p.gear.rotation.set(v[1]*.20,0,-v[0]*.16);}};
 g.userData.anim=()=>{if(C.want!==undefined&&C.want!==C.l)C.lod(C.want);};carReal(g,C,look);return g;};
}
var carModel=window.carNew;window.CAR_REAL=1;
/* the item: Build → House → Cars. It stands on open ground or on a lot; right click gets in (13zy-car-cabin.js) */
{const it={id:'beetle',name:'Escarabajo',cat:'home',th:'earth',price:12000,make(rec){return carModel(rec&&rec.lk||{});}};/* players get it once the real model stands in for the boxes: window.CAR_REAL, set by carModel's file */if(!DEV_BUILD&&!window.CAR_REAL)it.hide=1;ITEMS.push(it);ITEM_BY.beetle=it;RAD.beetle=1.9;Object.defineProperty(it,'icon',{configurable:true,enumerable:true,get(){return imgUri('ic_beetle');},set(){}});
 if(!it.hide){const i=BROOMS.house.findIndex(r=>r[0]==='rockets');BROOMS.house.splice(i+1,0,['cars','Cars',['beetle']]);}}
