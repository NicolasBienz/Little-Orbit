// Like pack_textured.mjs, plus lighter versions of every mesh that share its points: nodes NAME_1, NAME_2 ... (only their triangles count).
//   node pack_lods.mjs in.glb out.glb .3 .07        the shares of the triangles that each version keeps
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup,weld} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]),part=process.argv.slice(4).map(Number),root=doc.getRoot();await doc.transform(weld(),dedup());
for(const n of root.listNodes()){const m=n.getMesh();if(!m||/_\d$/.test(n.getName()))continue;const p=m.listPrimitives()[0],ix=new Uint32Array(p.getIndices().getArray()),P=new Float32Array(p.getAttribute('POSITION').getArray()),N=new Float32Array(p.getAttribute('NORMAL').getArray()),T=p.getAttribute('TEXCOORD_0'),C=p.getAttribute('COLOR_0'),c=P.length/3;
  const A=new Float32Array(c*6);for(let i=0;i<c;i++){A.set(N.subarray(i*3,i*3+3),i*6);if(T){const u=T.getElement(i,[]);A[i*6+3]=u[0];A[i*6+4]=u[1];}if(C)A[i*6+5]=C.getElement(i,[])[0];}
  part.forEach((k,l)=>{const want=Math.max(60,Math.floor(ix.length*k/3))*3,[I,err]=MeshoptSimplifier.simplifyWithAttributes(ix,P,3,A,6,[.35,.35,.35,1.6,1.6,.25],null,want,1,l?['Permissive']:[]);const q=doc.createPrimitive().setMaterial(p.getMaterial()).setIndices(doc.createAccessor().setType('SCALAR').setArray(c<65536?new Uint16Array(I):I).setBuffer(root.listBuffers()[0]));for(const s of p.listSemantics())q.setAttribute(s,p.getAttribute(s));
    const name=n.getName()+'_'+(l+1);root.listScenes()[0].addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(q)));console.log(name,I.length/3,'of',ix.length/3,'off by',err.toFixed(4));});}
await doc.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:16,quantizationVolume:'scene'}),prune());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});await io.write(process.argv[3],doc);
