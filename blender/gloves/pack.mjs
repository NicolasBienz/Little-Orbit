// Pack make_grip_glove.py output (quantized, meshopt). Position quantization 15 bits: at 14, one run of the encoded data
// happened to look like a cloud key to GitHub's secret scanner and the push was refused.
// Pack export_game.py output for the game: no materials (the game paints it), quantized and meshopt-packed.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup,weld} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);
await doc.transform(weld(),dedup(),quantize({quantizePosition:15,quantizeNormal:10}),prune());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);
