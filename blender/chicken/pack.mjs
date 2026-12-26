// low.glb packed for the game: node pack.mjs low.glb ../../models/deco/chicken.glb
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const rq=createRequire(new URL('../../tools/package.json',import.meta.url)),im=async n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression}=await im('@gltf-transform/extensions'),{prune,weld,quantize,reorder}=await im('@gltf-transform/functions'),{MeshoptEncoder}=await im('meshoptimizer');
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),doc=await io.read(process.argv[2]);
await doc.transform(weld(),quantize({quantizePosition:14,quantizeTexcoord:14}),prune(),reorder({encoder:MeshoptEncoder,target:'size'}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});await io.write(process.argv[3],doc);
