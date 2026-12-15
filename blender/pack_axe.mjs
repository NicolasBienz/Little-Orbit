// Pack blender/make_axe.py output for the game: meshopt-compressed, quantized, WITHOUT reordering (the rope must keep its wrapping order).
// Run from a folder with @gltf-transform/core, @gltf-transform/extensions, @gltf-transform/functions and meshoptimizer installed:
//   node blender/pack_axe.mjs /tmp/axe/axe.glb models/axe.glb
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);
await doc.transform(dedup(),quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}),prune());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);
