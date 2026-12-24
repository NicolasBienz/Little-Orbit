// Little's mesh as the game has it (parts labelled, left arm mirrored: littleParts, littleArmSwap in 12s), written out as json for fitting things on him in Blender.
// node blender/dive/little_rest.mjs out.json   (from the repo root; needs tools/node_modules, see tools/setup.sh)
import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';import fs from 'fs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),rq=createRequire(root+'/tools/pack_plain.mjs'),im=n=>import(pathToFileURL(rq.resolve(n)).href);
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS}=await im('@gltf-transform/extensions'),{dequantize}=await im('@gltf-transform/functions'),{MeshoptDecoder}=await im('meshoptimizer');
const THREE=await import(pathToFileURL(root+'/vendor/three/three.module.js').href);await MeshoptDecoder.ready;
const doc=await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}).read(root+'/models/little.glb');await doc.transform(dequantize());
const src=fs.readFileSync(root+'/src/js/12s-little.js','utf8'),a=src.indexOf('function smoothSeamNormals'),b=src.indexOf("loadModel('little'");
const F=new Function('THREE','V3',src.slice(a,b)+'\nreturn{smoothSeamNormals,littleParts,littleArmSwap};')(THREE,THREE.Vector3);
const node=doc.getRoot().listNodes().find(n=>n.getMesh()),pr=node.getMesh().listPrimitives()[0],P=pr.getAttribute('POSITION'),n=P.getCount(),pa=new Float32Array(n*3),t=[];
for(let i=0;i<n;i++){P.getElement(i,t);pa.set(t,i*3);}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pa,3));g.setIndex(Array.from(pr.getIndices().getArray()));g.applyMatrix4(new THREE.Matrix4().fromArray(node.getWorldMatrix()));
F.smoothSeamNormals(g);F.littleParts(g);F.littleArmSwap(g);
const Q=g.attributes.position,A=g.attributes.aPart,S=g.attributes.aSide,N=g.attributes.normal,key=new Map(),V=[],T=[],vid=i=>{const p=[Q.getX(i),Q.getY(i),Q.getZ(i)],k=p.map(x=>Math.round(x*2e4)).join();if(!key.has(k)){key.set(k,V.length);V.push([...p,A.getX(i),S.getX(i),N.getX(i),N.getY(i),N.getZ(i)].map(x=>+x.toFixed(5)));}return key.get(k);};
for(let i=0;i<g.index.count;i+=3){const q=[0,1,2].map(j=>vid(g.index.getX(i+j)));if(q[0]!==q[1]&&q[1]!==q[2]&&q[0]!==q[2])T.push(q);}
fs.writeFileSync(process.argv[2],JSON.stringify({V,T}));console.log(V.length+' points, '+T.length+' triangles');
