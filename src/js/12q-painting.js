/* ---------- paintings: the player's pictures in a slim black wooden frame, hung on a wall ----------
   Placed on a floor tile like furniture, but it turns to face away from a wall on that tile and hangs flat against it
   at eye height. It takes no floor space: its key is the tile's plus '|w' and the side, so a sofa can stand beneath it
   and each side of a tile can have its own. Pictures come from blender/painting (carrier.py packs one into a .glb); the
   pixel art is drawn with sharp pixels */
const PAINT_PICS={painting1:null};
loadModel('painting1','painting1.json',sc=>{sc.traverse(o=>{if(o.isMesh&&o.material.map){const t=o.material.map;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;PAINT_PICS.painting1=t;}});});
/* size: the picture .96 m square inside a white mat (.08 m) and a black wooden frame (.06 m wide, .05 deep); its middle
   1.55 m up, its back just off the wall face (the tile's edge is 1 m behind the tile's middle, the wall is .16 thick) */
const PAINT={pic:.96,mat:.08,fw:.06,fd:.05,h:1.55,back:-1+.08+.005};
