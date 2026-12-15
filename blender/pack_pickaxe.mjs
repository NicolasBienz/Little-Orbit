// Pack blender/make_pickaxe.py output. The haft, twig and rope use the same textures as the axe, so they are left out
// here (the game borrows the axe's materials); only the stone head keeps its own. Same meshopt packing as pack_axe.mjs.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);
for(const m of doc.getRoot().listMaterials()){if(m.getName()==='PickStone')continue;m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null);}
await doc.transform(dedup(),quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}),prune());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);
