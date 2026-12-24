/* ---------- the user's own rifle statue (blender/hlrifle), House → Decorations ----------
   'hlrifle': 45k triangles, cut down from the user's 5 million (they compared the two in the game and chose this one). Two looks, picked in its menu: rec.skin none = the user's own
   texture, 'stone' = carved marble. Files in models/deco, fetched in the background: hlrifle_lite (shape + colour, normals as seen from the object, roughness/metal), hlrifle_stone. */
var HLR={M:{},job:{},lite:null,wait:[]},STATUES=new Set(['statue','hlrifle']);
function hlrParse(k){return ASSET.load('deco/'+k).then(b=>new Promise((ok,no)=>{ASSET.free('deco/'+k);const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{let m=null;gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(o.isMesh&&!m)m=o;});ok(m);},no);}));}
function hlrOnce(k,f){return HLR.job[k]||(HLR.job[k]=f().catch(e=>{delete HLR.job[k];console.warn('rifle statue',k,e);throw e;}));}
var HLR_TEX=t=>{t.anisotropy=8;return t;};
function hlrLite(){return hlrOnce('lite',async()=>{const m=await hlrParse('hlrifle_lite'),g=floatGeo(m.geometry);g.applyMatrix4(m.matrixWorld);g.computeVertexNormals();smoothSeamNormals(g);g.computeBoundingBox();g.computeBoundingSphere();
  /* its normal picture holds directions as seen from the object, not from the surface: nothing to work out, no seams */const M=m.material;if(M.normalMap){M.normalMapType=THREE.ObjectSpaceNormalMap;M.normalScale.set(1,1);}for(const t of[M.map,M.normalMap,M.roughnessMap])if(t)HLR_TEX(t);M.needsUpdate=true;HLR.M.lite=M;HLR.lite=g;HLR.wait.splice(0).forEach(f=>f());});}
/* the marble: the same shape pictures, its own colour (veins, dirt in the folds, wear on the edges are painted in) and one dry roughness */
function hlrStone(){if(HLR.M.stone)return HLR.M.stone;const from=HLR.M.lite;
  const M=HLR.M.stone=new THREE.MeshStandardMaterial({color:0xefebe3,roughness:.72,metalness:0,normalMap:from.normalMap,normalMapType:from.normalMapType});M.normalScale.copy(from.normalScale);
  hlrOnce('stone',async()=>{const b=await ASSET.load('deco/hlrifle_stone');ASSET.free('deco/hlrifle_stone');const t=new THREE.Texture(await createImageBitmap(new Blob([b],{type:'image/webp'}),{colorSpaceConversion:'none'}));t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;HLR_TEX(t);t.needsUpdate=true;return t;})
    .then(t=>{M.map=t;M.color.set(0xffffff);M.needsUpdate=true;}).catch(()=>{});return M;}
function hlrMake(rec){const G=new THREE.Group(),g=new THREE.Group();G.add(g);g.scale.setScalar(rec?.sz||1);const stone=rec?.skin==='stone';
  bx(g,.84,.22,.98,STATUE_BASE_M,0,.11,0);bx(g,.74,.06,.88,STATUE_M,0,.25,0);
  const P=new THREE.Group();P.scale.setScalar(1.3);P.position.y=.275;g.add(P);
  /* its room, until the model is here (menus measure things when they make them) */const box=new THREE.Mesh(BOX,HLR_NO);box.scale.set(.45,1,.57);box.position.y=.5;P.add(box);
  const put=()=>{P.remove(box);const m=new THREE.Mesh(HLR.lite,stone?hlrStone():HLR.M.lite);m.castShadow=m.receiveShadow=true;P.add(m);};
  if(HLR.lite)put();else{HLR.wait.push(put);hlrLite().catch(()=>{});}
  return G;}
var HLR_NO=new THREE.MeshBasicMaterial({visible:false});
{const it={id:'hlrifle',name:'Rifle statue',cat:'home',th:'earth',price:600,skins:[['','Original'],['stone','Statue']],make:hlrMake};ITEMS.push(it);ITEM_BY.hlrifle=it;RAD.hlrifle=.6;SIZE_OPT.hlrifle={min:.1,max:2.22,h:1.575};
 /* the full-size one of the comparison: a save that has it shows this one */ITEM_BY.hlriflehd={...it,id:'hlriflehd',hide:1};RAD.hlriflehd=.6;SIZE_OPT.hlriflehd=SIZE_OPT.hlrifle;STATUES.add('hlriflehd');}
/* the two looks in its menu while customizing (openPop, 05; hidden otherwise like every look: #pop.plain) */
function skinPop(rec,def){return`<div class="dfr"><b>Texture</b></div><div class="dfb skr">${def.skins.map(([k,n])=>`<button data-skin="${k}" class="${(rec.skin||'')===k?'on':''}" aria-pressed="${(rec.skin||'')===k}">${n}</button>`).join('')}</div>`;}
function skinPopClick(sel,b){const rec=state.items[sel.key];if(!rec||(rec.skin||'')===b.dataset.skin)return;begin();changed();if(b.dataset.skin)rec.skin=b.dataset.skin;else delete rec.skin;removeObj('items',sel.key);addObj('items',sel.key,rec);commit();
  for(const x of $('popB').querySelectorAll('[data-skin]')){const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);}}
