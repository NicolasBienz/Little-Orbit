// Pack one of the diving things as small as it goes: whole-number positions (BITS steps along its longest side, the node carries the scale), one byte of colour a point (attribute _C, into a palette of at most 256
// written in the scene's extras as hex), no normals. The game's own reader for them is dvGet in 13m8. node blender/dive/pack.mjs in.glb out.glb
import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';import fs from 'fs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),rq=createRequire(root+'/tools/pack_plain.mjs'),im=n=>import(pathToFileURL(rq.resolve(n)).href);
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression}=await im('@gltf-transform/extensions'),{prune,dedup,weld,reorder}=await im('@gltf-transform/functions'),{MeshoptEncoder,MeshoptDecoder}=await im('meshoptimizer');
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const BITS=+(process.env.BITS||12),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]),R=doc.getRoot(),buf=R.listBuffers()[0],enc=v=>Math.pow(Math.max(0,Math.min(1,v)),1/2.2)*255;
// ---- the palette: colours as the eye sees them, rounded to 6 bits and counted, then gathered into 256 at most
const count=new Map(),e=[];
for(const m of R.listMeshes())for(const p of m.listPrimitives()){const c=p.getAttribute('COLOR_0');for(let i=0;i<c.getCount();i++){c.getElement(i,e);const k=(Math.round(enc(e[0])/4)<<14)|(Math.round(enc(e[1])/4)<<7)|Math.round(enc(e[2])/4);count.set(k,(count.get(k)||0)+1);}}
const U=[...count].map(([k,n])=>[(k>>14)*4,((k>>7)&127)*4,(k&127)*4,n]),K=Math.min(256,U.length),d2=(a,b)=>(a[0]-b[0])**2*.9+(a[1]-b[1])**2*1.4+(a[2]-b[2])**2*.7;
let P=[U.reduce((a,b)=>b[3]>a[3]?b:a).slice(0,3)];{const D=U.map(u=>d2(u,P[0]));while(P.length<K){let b=0,bi=0;for(let i=0;i<U.length;i++){const v=D[i]*Math.sqrt(U[i][3]);if(v>b){b=v;bi=i;}}if(!b)break;const q=U[bi].slice(0,3);P.push(q);for(let i=0;i<U.length;i++)D[i]=Math.min(D[i],d2(U[i],q));}}
for(let it=0;it<14;it++){const S=P.map(()=>[0,0,0,0]);for(const u of U){let b=1e9,bi=0;for(let j=0;j<P.length;j++){const v=d2(u,P[j]);if(v<b){b=v;bi=j;}}const s=S[bi];s[0]+=u[0]*u[3];s[1]+=u[1]*u[3];s[2]+=u[2]*u[3];s[3]+=u[3];}P=P.map((p,j)=>S[j][3]?S[j].slice(0,3).map(v=>v/S[j][3]):p);}
{const L=P.slice(),O=[L.splice(0,1)[0]];while(L.length){let b=1e9,bi=0;L.forEach((q,i)=>{const v=d2(q,O[O.length-1]);if(v<b){b=v;bi=i;}});O.push(L.splice(bi,1)[0]);}P=O;}      // neighbours in the list look alike: packs smaller
const near=new Map(),idx=c=>{const k=c.map(v=>Math.round(v/2)).join();let r=near.get(k);if(r===undefined){let b=1e9;for(let j=0;j<P.length;j++){const v=d2(c,P[j]);if(v<b){b=v;r=j;}}near.set(k,r);}return r;};
for(const m of R.listMeshes())for(const p of m.listPrimitives()){const c=p.getAttribute('COLOR_0'),n=c.getCount(),o=new Uint8Array(n);for(let i=0;i<n;i++){c.getElement(i,e);o[i]=idx([enc(e[0]),enc(e[1]),enc(e[2])]);}p.setAttribute('_C',doc.createAccessor().setType('SCALAR').setArray(o).setBuffer(buf));p.setAttribute('COLOR_0',null);p.setAttribute('NORMAL',null);p.setAttribute('TEXCOORD_0',null);}
R.listScenes()[0].setExtras({...R.listScenes()[0].getExtras(),pal:P.map(c=>c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')).join('')});
// ---- positions: whole numbers, one node a mesh
let A=[1e9,1e9,1e9],B=[-1e9,-1e9,-1e9];for(const m of R.listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION');const lo=a.getMinNormalized([]),hi=a.getMaxNormalized([]);for(let j=0;j<3;j++){A[j]=Math.min(A[j],lo[j]);B[j]=Math.max(B[j],hi[j]);}}
const q=Math.max(...B.map((v,j)=>v-A[j]))/((1<<BITS)-1);
for(const nd of R.listNodes()){const m=nd.getMesh();if(!m)continue;const t=nd.getTranslation(),s=nd.getScale(),r=nd.getRotation();if(Math.hypot(...t)>1e-6||Math.hypot(s[0]-1,s[1]-1,s[2]-1)>1e-6||Math.abs(r[3])<.99999)throw new Error('node '+nd.getName()+' has a place of its own');
  for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION'),n=a.getCount(),o=new Int16Array(n*3);for(let i=0;i<n;i++){a.getElement(i,e);for(let j=0;j<3;j++)o[i*3+j]=Math.round((e[j]-A[j])/q);}p.setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(o).setBuffer(buf));}
  nd.setTranslation(A).setScale([q,q,q]);}
await doc.transform(weld(),dedup(),prune({keepAttributes:true,keepExtras:true}),reorder({encoder:MeshoptEncoder,target:'size'}));
const KQ=[...R.listExtensionsUsed()].map(x=>x.extensionName);const {KHRMeshQuantization}=await im('@gltf-transform/extensions');if(!KQ.includes('KHR_mesh_quantization'))doc.createExtension(KHRMeshQuantization).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);let t=0,v=0;for(const m of R.listMeshes())for(const p of m.listPrimitives()){t+=p.getIndices().getCount()/3;v+=p.getAttribute('POSITION').getCount();}
console.log(path.basename(process.argv[3]),t+' triangles',v+' points',P.length+' colours',(fs.statSync(process.argv[3]).size/1024).toFixed(1)+' KB');
