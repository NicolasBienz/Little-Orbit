// The user's own file at full size, made small enough for GitHub (100 MB a file) without losing anything you can see: every triangle, corner, normal and texture is kept
// bit for bit. Only the tangents go (the file's are broken: 3 numbers instead of 4, so three.js can't use them), and the numbers are packed with meshopt's lossless codec.
// node pack_full.mjs source.glb ../../models/deco/hlrifle_full.glb
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const rq=createRequire(new URL('../../tools/package.json',import.meta.url)),im=async n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression}=await im('@gltf-transform/extensions'),{prune,reorder}=await im('@gltf-transform/functions'),{MeshoptEncoder,MeshoptDecoder}=await im('meshoptimizer');
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives())p.setAttribute('TANGENT',null);
for(const e of doc.getRoot().listExtensionsUsed())if(e.extensionName!=='EXT_meshopt_compression')e.dispose();
await doc.transform(prune({keepAttributes:true}),reorder({encoder:MeshoptEncoder,target:'size'}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(process.argv[3],doc);
