// The light copy with its three small pictures. node pack_lite.mjs lite.glb picturedir ../../models/deco/hlrifle_lite.glb
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import fs from 'node:fs';
const rq=createRequire(new URL('../../tools/package.json',import.meta.url)),im=async n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=await im('@gltf-transform/extensions'),{prune,weld,quantize,reorder}=await im('@gltf-transform/functions'),{MeshoptEncoder}=await im('meshoptimizer');
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),doc=await io.read(process.argv[2]),D=process.argv[3];
doc.createExtension(EXTTextureWebP).setRequired(true);const T=n=>doc.createTexture(n).setMimeType('image/webp').setImage(new Uint8Array(fs.readFileSync(`${D}/${n}.webp`)));
const m=doc.createMaterial('rifle').setBaseColorTexture(T('base')).setNormalTexture(T('nrm')).setMetallicRoughnessTexture(T('rm')).setMetallicFactor(1).setRoughnessFactor(1);
for(const q of doc.getRoot().listMeshes())for(const p of q.listPrimitives())p.setMaterial(m);
await doc.transform(weld(),quantize({quantizePosition:14,quantizeTexcoord:14}),prune(),reorder({encoder:MeshoptEncoder,target:'size'}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});await io.write(process.argv[4],doc);
