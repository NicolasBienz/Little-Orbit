/* ---------- the user's own rifle statue (blender/hlrifle), House → Decorations ----------
   Two things to build, to compare: 'hlrifle' (the light copy: 45k triangles) and 'hlriflehd' (the user's file at full size: 5 million triangles, 4096 pictures).
   Each has two looks, picked in its menu: rec.skin none = the user's own texture, 'stone' = carved marble (one picture, it fits both).
   Files in models/deco: hlrifle_lite (shape + colour, normals as seen from the object, roughness/metal), hlrifle_stone, hlrifle_full.
   The full one is only fetched when one stands within HLR_NEAR m of you on the world you're on; until then, and in menus, on far copies and while placing, the light one stands in.
   It never gets ray tests or shadows of its own (5 million triangles): the light shape does both. claude.ai's version has no room for the full file (64 MiB in all): there 'hlriflehd' is hidden. */
var HLR={M:{},job:{},lite:null,full:null,wait:[]},HLR_NEAR=30,STATUES=new Set(['statue','hlrifle','hlriflehd']);
function hlrParse(k){return ASSET.load('deco/'+k).then(b=>new Promise((ok,no)=>{ASSET.free('deco/'+k);const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{let m=null;gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(o.isMesh&&!m)m=o;});ok(m);},no);}));}
function hlrOnce(k,f){return HLR.job[k]||(HLR.job[k]=f().catch(e=>{delete HLR.job[k];console.warn('rifle statue',k,e);throw e;}));}
var HLR_TEX=t=>{t.anisotropy=8;return t;};
function hlrLite(){return hlrOnce('lite',async()=>{const m=await hlrParse('hlrifle_lite'),g=floatGeo(m.geometry);g.applyMatrix4(m.matrixWorld);g.computeVertexNormals();smoothSeamNormals(g);g.computeBoundingBox();g.computeBoundingSphere();
  /* its normal picture holds directions as seen from the object, not from the surface: nothing to work out, no seams */const M=m.material;if(M.normalMap){M.normalMapType=THREE.ObjectSpaceNormalMap;M.normalScale.set(1,1);}for(const t of[M.map,M.normalMap,M.roughnessMap])if(t)HLR_TEX(t);M.needsUpdate=true;HLR.M.lite=M;HLR.lite=g;HLR.wait.splice(0).forEach(f=>f());});}
function hlrFull(){return hlrOnce('full',async()=>{const m=await hlrParse('hlrifle_full');m.geometry.applyMatrix4(m.matrixWorld);m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();const M=m.material;for(const t of[M.map,M.normalMap,M.roughnessMap])if(t)HLR_TEX(t);HLR.M.full=M;HLR.full=m.geometry;});}
/* the marble: the same shape pictures, its own colour (veins, dirt in the folds, wear on the edges are painted in) and one dry roughness */
function hlrStone(full){const k=full?'fullS':'liteS';if(HLR.M[k])return HLR.M[k];const from=HLR.M[full?'full':'lite'];
  const M=HLR.M[k]=new THREE.MeshStandardMaterial({color:0xefebe3,roughness:.72,metalness:0,normalMap:from.normalMap,normalMapType:from.normalMapType});M.normalScale.copy(from.normalScale);
  hlrOnce('stone',async()=>{const b=await ASSET.load('deco/hlrifle_stone');ASSET.free('deco/hlrifle_stone');const t=new THREE.Texture(await createImageBitmap(new Blob([b],{type:'image/webp'}),{colorSpaceConversion:'none'}));t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;HLR_TEX(t);t.needsUpdate=true;return t;})
    .then(t=>{M.map=t;M.color.set(0xffffff);M.needsUpdate=true;}).catch(()=>{});return M;}
var HLR_HIT=null;
function hlrMake(rec,hd){const G=new THREE.Group(),g=new THREE.Group();G.add(g);g.scale.setScalar(rec?.sz||1);const stone=rec?.skin==='stone';
  bx(g,.84,.22,.98,STATUE_BASE_M,0,.11,0);bx(g,.74,.06,.88,STATUE_M,0,.25,0);
  const P=new THREE.Group();P.scale.setScalar(1.3);P.position.y=.275;g.add(P);
  /* its room, until the model is here (menus measure things when they make them) */const box=new THREE.Mesh(BOX,HLR_NO);box.scale.set(.45,1,.57);box.position.y=.5;P.add(box);
  let low=null;const put=()=>{P.remove(box);low=new THREE.Mesh(HLR.lite,stone?hlrStone(false):HLR.M.lite);low.castShadow=low.receiveShadow=true;P.add(low);G.userData.lsw=0;};
  if(HLR.lite)put();else{HLR.wait.push(put);hlrLite().catch(()=>{});}
  if(hd&&ASSET.has('deco/hlrifle_full')){let on=0,at=0;G.userData.anim=t=>{if(on||!low||t<at)return;at=t+.5;/* only the real thing, on the world you're on */if(G.parent!==groups.items||G.getWorldPosition(_hlrP).distanceTo(camera.position)>HLR_NEAR)return;
      if(!HLR.full){hlrFull().catch(()=>{at=t+30;});return;}on=1;
      const m=new THREE.Mesh(HLR.full,stone?hlrStone(true):HLR.M.full);m.userData.noShadow=m.userData.recvShadow=1;m.receiveShadow=true;m.raycast=function(R,out){const H=HLR_HIT||(HLR_HIT=new THREE.Mesh(HLR.lite,HLR.M.lite)),n=out.length;H.matrixWorld.copy(this.matrixWorld);H.raycast(R,out);for(let i=n;i<out.length;i++)out[i].object=this;};P.add(m);
      /* the light one stays for the sun's shadow only (layer 2, see 13e) */low.layers.set(2);low.receiveShadow=false;};}
  return G;}
var HLR_NO=new THREE.MeshBasicMaterial({visible:false}),_hlrP=new THREE.Vector3();
for(const[id,name,hd]of[['hlrifle','Rifle statue (light)',0],['hlriflehd','Rifle statue (full size)',1]]){
  const it={id,name,cat:'home',th:'earth',price:600,skins:[['','Original'],['stone','Statue']],make(rec){return hlrMake(rec,hd);}};if(hd&&!ASSET.has('deco/hlrifle_full'))it.hide=1;
  ITEMS.push(it);ITEM_BY[id]=it;RAD[id]=.6;SIZE_OPT[id]={min:.1,max:2.22,h:1.575};}
/* the two looks in its menu (openPop, 05) */
function skinPop(rec,def){return`<div class="dfr"><b>Texture</b></div><div class="dfb">${def.skins.map(([k,n])=>`<button data-skin="${k}" class="${(rec.skin||'')===k?'on':''}" aria-pressed="${(rec.skin||'')===k}">${n}</button>`).join('')}</div>`;}
function skinPopClick(sel,b){const rec=state.items[sel.key];if(!rec||(rec.skin||'')===b.dataset.skin)return;begin();changed();if(b.dataset.skin)rec.skin=b.dataset.skin;else delete rec.skin;removeObj('items',sel.key);addObj('items',sel.key,rec);commit();
  for(const x of $('popB').querySelectorAll('[data-skin]')){const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);}}
