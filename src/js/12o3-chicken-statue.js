/* ---------- the user's own chicken that crosses the road (blender/chicken), a style of the Statue ----------
   Style 'chicken' of 'statue' (13zx-ornaments2). Their model had 1 million triangles and 45 MB; blender/chicken took the wall behind it away, gave the road its second foot and the chicken a real beak,
   and made it 42k triangles with one picture (models/deco/chicken.glb, fetched in the background when the first one is drawn). Texture: its own colours, or the marble of the other statues. */
var CKN={g:null,m:null,job:null,wait:[],at:-1e9};
function ckLoad(){return CKN.job||(CKN.job=hlrParse('chicken').then(m=>{const g=floatGeo(m.geometry);g.applyMatrix4(m.matrixWorld);g.computeVertexNormals();smoothSeamNormals(g);g.computeBoundingBox();g.computeBoundingSphere();
  CKN.m=m.material;CKN.m.metalness=0;CKN.m.roughness=.78;if(CKN.m.map)CKN.m.map.anisotropy=8;CKN.g=g;SHAPES.clear();CKN.wait.splice(0).forEach(f=>f());}).catch(e=>{CKN.job=null;console.warn('chicken statue',e);}));}
/* is the model here? If not it's asked for, again after 5 s when that failed */
function ckHere(){if(!CKN.g&&!CKN.job&&performance.now()-CKN.at>5000){CKN.at=performance.now();ckLoad();}return!!CKN.g;}
/* the statue at size 1 into g; G = the whole thing (what you bump into is measured again once the model is there) */
function ckBody(g,stone,bare,G){
  if(!bare){bx(g,1.72,.17,.88,STATUE_BASE_M,0,.085,0);bx(g,1.62,.05,.78,STATUE_M,0,.195,0);}
  const P=new THREE.Group();P.scale.setScalar(1.5);P.position.y=bare?0:.22;g.add(P);
  const box=new THREE.Mesh(BOX,HLR_NO);box.userData.room=1;box.scale.set(1,.575,.46);box.position.y=.29;P.add(box);
  const put=()=>{P.remove(box);const m=new THREE.Mesh(CKN.g,stone?STATUE_M:CKN.m);m.castShadow=m.receiveShadow=true;P.add(m);G.userData.hk='chicken';};
  if(CKN.g)put();else{CKN.wait.push(put);ckLoad();}}
