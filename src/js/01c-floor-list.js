/* ---------- the floors: a row each in FL [id, name, section, ₵ a tile, metres its picture covers, how metal it is, whose style (cyber, noir; none = everybody's)] ----------
   Oak boards (free, 01) and the Metal tread plate (01) are the only two still drawn in code. The others are pictures made by tools/floors/make_floors.py: fl_<id>.webp (colour), _n (red, green = which
   way the surface leans, 2.5 times steeper than it is; blue = how rough) and for a few _g (what glows by itself). They are fetched the first time a floor is drawn near you (flLoad); until then, and in
   far copies, it has its average colour (FL_AVG, 01b, made by the same script with --icons, like the little pictures fl_icons.webp for the menus, which are in the order of this list).
   The pictures cover more than one tile: a floor's uv are lot tiles (12w9 sees to that), each picture repeats every S metres, so it runs on from tile to tile.
   A new floor: a function in make_floors.py, a row here, run make_floors.py <id> and then --icons. Never rename an id: it's in saves. Paying for them: 12w9 */
const FLOOR_SETS=[['wood','Wood'],['parq','Parquet'],['stone','Stone and marble'],['terr','Terrazzo'],['mod','Modern tiles'],['geo','Shaped and geometric tiles'],['old','Vintage tiles'],['soft','Carpets and mats'],['odd','Metal, neon and odd'],['ink','Ink and paper']];
const FL=[
 ['fpine','Knotty pine','wood',8,4],
 ['fwide','Wide oak planks','wood',14,4],
 ['fmaple','Maple strips','wood',12,4],
 ['fash','Ash boards','wood',14,4],
 ['fcherry','Cherry boards','wood',18,4],
 ['fwalnut','Walnut boards','wood',22,4],
 ['febony','Ebony strips','wood',34,4],
 ['fteak','Teak ship\'s deck','wood',24,4],
 ['fbamboo','Bamboo','wood',14,4],
 ['fgrey','Weathered grey boards','wood',12,4],
 ['freclaim','Reclaimed barn boards','wood',16,4],
 ['fpaintw','White painted boards','wood',12,4],
 ['fpaintb','Blue painted boards','wood',12,4],
 ['fpaintg','Green painted boards','wood',12,4],
 ['fcork','Cork','wood',9,4],
 ['fherr','Oak herringbone','parq',22,3],
 ['fherrw','Walnut herringbone','parq',28,3],
 ['fherrg','Grey herringbone','parq',22,3],
 ['fchev','Oak chevron','parq',24,3],
 ['fchevm','Three-wood chevron','parq',30,3],
 ['fbasket','Basket weave parquet','parq',20,3],
 ['ffinger','Finger parquet','parq',16,3],
 ['fversa','Versailles parquet','parq',45,2],
 ['fcubes','Tumbling block parquet','parq',48,2.4],
 ['fstarwood','Star marquetry','parq',60,2],
 ['cobble','Cobblestone','stone',12,3],
 ['fflag','Flagstone','stone',14,4],
 ['fbrick','Brick herringbone','stone',12,3],
 ['fpebble','Swirled pebbles','stone',18,2],
 ['fslate','Slate','stone',18,4],
 ['flime','Limestone','stone',18,4],
 ['ftrav','Travertine','stone',24,4],
 ['fcarr','Carrara marble','stone',35,4],
 ['fnero','Nero Marquina marble','stone',40,4],
 ['fverde','Green marble','stone',40,4],
 ['fonyx','Honey onyx','stone',55,4],
 ['fcala','Calacatta and brass','stone',60,4],
 ['fmcheck','Marble checkerboard','stone',38,4],
 ['dirt','Packed dirt','stone',5,4],
 ['fterw','White terrazzo','terr',22,2],
 ['fterb','Black terrazzo','terr',24,2],
 ['fterp','Pink terrazzo','terr',24,2],
 ['fterg','Sage terrazzo','terr',24,2],
 ['fterc','Confetti terrazzo','terr',26,2],
 ['fterm','Brass-lined terrazzo','terr',34,2],
 ['fporc','Stone-look porcelain','mod',18,4],
 ['fporcw','White gloss porcelain','mod',18,4],
 ['fporcb','Charcoal porcelain','mod',18,4],
 ['fplank','Wood-look porcelain','mod',18,4],
 ['fconc','Polished concrete','mod',14,4],
 ['fresin','Teal resin','mod',30,4],
 ['fresing','Grey resin','mod',24,4],
 ['fblack','Matte black tiles','mod',20,3],
 ['fhexw','White hexagons','mod',16,2.42],
 ['fhexb','Black and gold hexagons','mod',28,2.42],
 ['fhexm','Mixed hexagons','mod',20,2.42],
 ['fkit','Sage kit-kat tiles','mod',24,1.92],
 ['fkitp','Blush kit-kat tiles','mod',24,1.92],
 ['fsubw','Blue metro blocks','mod',18,2.4],
 ['fpicket','Picket tiles','mod',22,2.4],
 ['fwave','Wave tiles','mod',24,2.4],
 ['fsteel','Brushed steel tiles','mod',28,3,.85],
 ['fglass','Backlit glass','mod',50,2],
 ['ftriang','Two-tone triangles','geo',20,2.4],
 ['fcube3','Cube illusion','geo',22,2.4],
 ['farcs','Rolling arcs','geo',24,2.4],
 ['fbauh','Bold shapes','geo',28,2.4],
 ['fscal','Fish scales','geo',26,2],
 ['fcross','Star and cross','geo',24,2.4],
 ['fpenny','Penny rounds','geo',18,1.386],
 ['fpennyc','Coral penny rounds','geo',20,1.386],
 ['fzelg','Emerald zellige','geo',28,2],
 ['fzelb','Cobalt zellige','geo',28,2],
 ['fzelw','Pearl zellige','geo',26,2],
 ['fmoroc','Lantern tiles','geo',30,2],
 ['terra','Terracotta','old',14,3],
 ['fcheck','Diner checkerboard','old',14,3],
 ['fcheckg','Mint checkerboard','old',14,3],
 ['fvict','Octagon and dot','old',18,2.4],
 ['fencst','Star cement tiles','old',26,2],
 ['fencfl','Flower cement tiles','old',26,2],
 ['fazul','Azulejo','old',30,2],
 ['fdeco','Fan tiles','old',36,2],
 ['fsunb','Sunburst tiles','old',36,2],
 ['fgreek','Wave mosaic','old',38,2.4],
 ['fcarpg','Grey loop carpet','soft',10,2],
 ['fcarps','Striped carpet','soft',12,2],
 ['fplush','Red plush carpet','soft',16,4],
 ['fshag','Cream shag carpet','soft',18,2],
 ['fherrc','Herringbone wool','soft',16,2],
 ['ftartan','Tartan carpet','soft',16,2],
 ['fpersia','Persian carpet','soft',40,2],
 ['ftatami','Tatami mats','soft',18,3.6],
 ['fsisal','Sisal weave','soft',10,2],
 ['ffloor','Factory floor','odd',16,4],
 ['grate','Steel grate','odd',15,2,.6,'cyber'],
 ['neon','Neon tile','odd',15,2,.2,'cyber'],
 ['hex','Hex plate','odd',15,2.42,.5,'cyber'],
 ['deck','Synth deck','odd',15,4,0,'cyber'],
 ['fngrid','Neon grid','odd',45,4],
 ['fgold','Hammered gold','odd',90,2,.85],
 ['fice','Ice','odd',24,4],
 ['fwax','Candle wax','odd',18,4],
 ['fplan','Fried plantain','odd',16,3],
 ['fmoon','Moon dust','odd',10,4],
 ['ncheck','Ink checkerboard','ink',14,2,0,'noir'],
 ['nboard','Inked boards','ink',12,4,0,'noir'],
 ['ncarpet','Diamond carpet','ink',14,2,0,'noir'],
 ['ncobble','Ink cobbles','ink',12,3,0,'noir']];
const FL_NEAR=90,flDot=(c)=>{const t=new THREE.CanvasTexture(cv(1,1,x=>{x.fillStyle=c;x.fillRect(0,0,1,1);}));t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;},FL_FLAT=flDot('rgb(128,128,150)'),FL_DARK=flDot('#000');
/* a floor's own material: the roughness and the lean come out of one picture */
function flMat(q){const[id,,,,S,metal=0]=q,av='#'+(FL_AVG[id]??0x888888).toString(16).padStart(6,'0'),map=flDot(av),glow=ASSET.has('img/fl_'+id+'_g');map.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.MeshStandardMaterial({map,normalMap:FL_FLAT,roughness:1,metalness:metal,side:THREE.DoubleSide,color:new THREE.Color(.72,.72,.72)/* or the light ones burn out in the noon sun */,...(glow?{emissiveMap:FL_DARK,emissive:0xffffff,emissiveIntensity:1.5}:{})});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','vec4 flT=texture2D(normalMap,vNormalMapUv);float roughnessFactor=roughness*flT.b;')
    .replace('#include <normal_fragment_maps>','{vec2 q=flT.rg*2.-1.;normal=normalize(tbn*vec3(q/sqrt(max(.05,1.-dot(q,q)))*.4*normalScale,1.));}');};
  m.customProgramCacheKey=()=>'floor';let st=0;const P=new THREE.Vector3();
  m.onBeforeRender=(r,sc,cam,geo,o)=>{if(st)return;if(!geo.boundingSphere)geo.computeBoundingSphere();const b=geo.boundingSphere;if(P.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(FL_EYE.setFromMatrixPosition(cam.matrixWorld))-b.radius>FL_NEAR)return;st=1;
    flLoad(id,m,2/S,glow).catch(e=>{console.warn('floor',id,e.message);setTimeout(()=>{st=0;},8000);});};
  return m;}
const FL_EYE=new THREE.Vector3();
async function flLoad(id,m,k,glow){const low=GFX.q==='low',get=async(n,srgb)=>{const b=await ASSET.load('img/'+n),im=await createImageBitmap(new Blob([b],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none',...(low?{resizeWidth:512,resizeHeight:512,resizeQuality:'high'}:{})});ASSET.free('img/'+n);
    const t=new THREE.Texture(im);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(k,k);t.anisotropy=Math.min(low?4:8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;};
  const[c,n,g]=await Promise.all([get('fl_'+id,1),get('fl_'+id+'_n'),glow?get('fl_'+id+'_g',1):null]);m.map=c;m.normalMap=n;if(g)m.emissiveMap=g;}
for(const q of FL){const[id,name,set,price,,,th='earth']=q;FMATS[id]=flMat(q);FLOORS.push({id,name,set,price,th,icon:FMATS[id].map.image.toDataURL()});}
Object.assign(FLOOR_BY,Object.fromEntries(FLOORS.map(x=>[x.id,x])));
/* the split-log floor is gone (the user's wish): what was laid with it is knotty pine now */FMATS.logf=FMATS.fpine;
/* the little pictures for the menus come out of one sheet */
{const im=new Image(),s=96;im.onload=()=>FL.forEach((q,i)=>{const F=FLOOR_BY[q[0]];Object.defineProperty(F,'icon',{configurable:true,enumerable:true,get(){const v=cv(s,s,c=>c.drawImage(im,i%10*s,Math.floor(i/10)*s,s,s,0,0,s,s)).toDataURL('image/webp',.9);Object.defineProperty(F,'icon',{value:v,writable:true,configurable:true,enumerable:true});return v;},set(v){Object.defineProperty(F,'icon',{value:v,writable:true,configurable:true,enumerable:true});}});/* cut out when a menu first shows it */});const u=ASSET.uri('fl_icons');if(u)im.src=u;}
/* oak and the tread plate: floors count their uv in lot tiles (12w9), so their pictures have to repeat too */
for(const id of['oak','fmetal'])for(const k of['map','normalMap']){const t=FMATS[id][k];if(t)t.wrapS=t.wrapT=THREE.RepeatWrapping;}
