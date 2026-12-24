// The light copy's shape: the same model with far fewer triangles, its texture coordinates kept, so the big one's textures fit it too.
// node simplify.mjs source.glb out.glb 45000
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const rq=createRequire(new URL('../../tools/package.json',import.meta.url)),im=async n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO}=await im('@gltf-transform/core'),{prune,weld,simplify}=await im('@gltf-transform/functions'),{MeshoptSimplifier}=await im('meshoptimizer');
await MeshoptSimplifier.ready;const doc=await new NodeIO().read(process.argv[2]),want=+process.argv[4];
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){p.setAttribute('TANGENT',null);p.setAttribute('NORMAL',null);/* the shading comes from the baked normal picture */}
for(const m of doc.getRoot().listMaterials())m.dispose();for(const t of doc.getRoot().listTextures())t.dispose();
const pr=doc.getRoot().listMeshes()[0].listPrimitives()[0],n=()=>pr.getIndices().getCount()/3;console.log('triangles',n());
await doc.transform(prune({keepAttributes:true}),weld());
for(const e of[.0005,.002,.01,.05]){if(n()>want*1.1)await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:want/n(),error:e}));console.log(e,n(),pr.getAttribute('POSITION').getCount());}
await new NodeIO().write(process.argv[3],doc);
