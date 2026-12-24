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
/* which side of tile (i,j) on level l has a wall behind it: try the turn asked for first, then the others; -1 if none */
const _paintT=new THREE.Object3D();
function paintingSide(lot,i,j,l,want){const F=LF.get(lot);if(!F)return -1;const Y=(l||0)*WALL_H;
  for(let k=0;k<4;k++){const r=(want+k)%4;frameOnLot(_paintT,F,i+.5,j+.5,Y,r);_paintT.updateMatrixWorld(true);const back=_paintT.localToWorld(new V3(0,1,-1));
    for(const w of Object.values(state.walls)){if(w.lot!==lot||(w.l||0)!==(l||0))continue;const[e0,e1]=edgeEnds(w),m=lp(F,(e0[0]+e1[0])/2,(e0[1]+e1[1])/2,Y+1);if(m.distanceTo(back)<.4)return r;}}
  return -1;}
