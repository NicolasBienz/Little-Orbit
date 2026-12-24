/* ---------- paintings: the player's pictures in a slim black wooden frame, hung on a wall ----------
   Placed on a floor tile like furniture, but it turns to face away from a wall on that tile and hangs flat against it
   at eye height. It takes no floor space: its key is the tile's plus '|w' and the side, so a sofa can stand beneath it
   and each side of a tile can have its own. Every painting is square (the user's rule).
   The first ('painting', pixel art with sharp pixels) comes from blender/painting (carrier.py packs it into a .glb). All the others are the pictures in paintings/ on GitHub: build.py cuts each to a square and makes it
   images/pn_<name>.webp, and here it becomes a thing of its own (type pn_<name>) in the build menu's room Paintings, with the same size, price and frames (13zx-ornaments) as the first */
const PAINT_PICS={painting1:null};
loadModel('painting1','painting1.json',sc=>{sc.traverse(o=>{if(o.isMesh&&o.material.map){const t=o.material.map;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;PAINT_PICS.painting1=t;}});});
/* size: the picture .96 m square inside a white mat (.08 m) and a black wooden frame (.06 m wide, .05 deep); its middle
   1.55 m up, its back just off the wall face (the tile's edge is 1 m behind the tile's middle, the wall is .16 thick) */
const PAINT={pic:.96,mat:.08,fw:.06,fd:.05,h:1.55,back:-1+.08+.005};
var PNT={ids:ASSET.names('img').filter(n=>n.startsWith('pn_')),m:new Map(),up:new Set(),name:k=>{const s=k.slice(3).replace(/_/g,' ');return s[0].toUpperCase()+s.slice(1);},
  /* its material: one a picture, plain canvas until the file is there */
  mat(k){let m=PNT.m.get(k);if(m)return m;const e=new THREE.DataTexture(new Uint8Array([214,204,184,255]),1,1);e.colorSpace=THREE.SRGBColorSpace;e.needsUpdate=true;PNT.m.set(k,m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,map:e}));m.name='zl_pic';
    ASSET.load('img/'+k).then(b=>createImageBitmap(new Blob([b],{type:'image/webp'}))).then(im=>{const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;m.map=t;PNT.up.add(k);},e=>{PNT.up.add(k);console.warn('painting '+k,e);});return m;}};
for(const k of PNT.ids){const it={...ITEM_BY.painting,id:k,name:PNT.name(k)};ITEMS.push(it);ITEM_BY[k]=it;}
{const i=BROOMS.house.findIndex(r=>r[0]==='living');BROOMS.house.splice(i+1,0,['paintings','Paintings',['painting',...PNT.ids]]);}
