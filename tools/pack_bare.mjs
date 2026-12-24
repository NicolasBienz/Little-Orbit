// Pack a Blender-prepped glb whose normals the game works out itself (loadModel does, ctNormals in 12p3 for the trees): no normals in the file, coarser numbers, meshopt. node pack_bare.mjs in.glb out.glb [bits]
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup,weld,reorder} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;const b=+(process.argv[4]||12);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives())p.setAttribute('NORMAL',null);
await doc.transform(weld(),dedup(),reorder({encoder:MeshoptEncoder,target:'size'}),quantize({quantizePosition:b,quantizeTexcoord:12,pattern:/^(POSITION|TEXCOORD)(_\d)?$/}),prune());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);
