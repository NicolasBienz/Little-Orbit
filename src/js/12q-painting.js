/* ---------- paintings: the player's pictures in a slim modern frame, hung on a wall ----------
   Placed on a floor tile like furniture, but it turns to face away from a wall on that tile and hangs flat against it
   at eye height. It takes no floor space: its key is the tile's plus '|w' and the side, so a sofa can stand beneath it
   and each side of a tile can have its own. Pictures come from blender/painting (carrier.py packs one into a .glb); the
   pixel art is drawn with sharp pixels */
const PAINT_PICS={painting1:null};
loadModel('painting1','painting1.json',sc=>{sc.traverse(o=>{if(o.isMesh&&o.material.map){const t=o.material.map;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;PAINT_PICS.painting1=t;}});});
const PAINT_FRAME_M=new THREE.MeshStandardMaterial({color:0x1b1b1d,roughness:.55,metalness:.35}),PAINT_MAT_M=new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.9});
/* size: the picture .96 m square inside a white mat (.08 m) and a slim black frame (.035 m wide, .045 deep); its middle
   1.55 m up, its back just off the wall face (the tile's edge is 1 m behind the tile's middle, the wall is .16 thick) */
const PAINT={pic:.96,mat:.08,fw:.035,fd:.045,h:1.55,back:-1+.08+.005};
function makePainting(rec,pic='painting1'){const g=new THREE.Group(),P=PAINT,W=P.pic+2*P.mat,O=W+2*P.fw,z=P.back;
  /* frame: four bars with mitred-looking ends (simple boxes overlapping at the corners), then the mat, then the picture */
  for(const[sx,sy,x,y]of[[O,P.fw,0,(W+P.fw)/2],[O,P.fw,0,-(W+P.fw)/2],[P.fw,W,(W+P.fw)/2,0],[P.fw,W,-(W+P.fw)/2,0]]){const m=new THREE.Mesh(BOX,PAINT_FRAME_M);m.scale.set(sx,sy,P.fd);m.position.set(x,P.h+y,z+P.fd/2);g.add(m);}
  const mat=new THREE.Mesh(BOX,PAINT_MAT_M);mat.scale.set(W,W,.012);mat.position.set(0,P.h,z+.006);g.add(mat);
  const picM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8});const pg=new THREE.PlaneGeometry(P.pic,P.pic),uv=pg.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,1-uv.getY(k));/* glTF pictures come the other way up */const pm=new THREE.Mesh(pg,picM);pm.position.set(0,P.h,z+.0125);g.add(pm);
  const set=()=>{if(PAINT_PICS[pic]){picM.map=PAINT_PICS[pic];picM.needsUpdate=true;}};set();if(!PAINT_PICS[pic])useModel(pic,set);
  g.traverse(o=>{if(o.isMesh)o.castShadow=false;});return g;}
/* which side of tile (i,j) on level l has a wall behind it: try the turn asked for first, then the others; -1 if none */
const _paintT=new THREE.Object3D();
function paintingSide(lot,i,j,l,want){const F=LF.get(lot);if(!F)return -1;const Y=(l||0)*WALL_H;
  for(let k=0;k<4;k++){const r=(want+k)%4;frameOnLot(_paintT,F,i+.5,j+.5,Y,r);_paintT.updateMatrixWorld(true);const back=_paintT.localToWorld(new V3(0,1,-1));
    for(const w of Object.values(state.walls)){if(w.lot!==lot||(w.l||0)!==(l||0))continue;const[e0,e1]=edgeEnds(w),m=lp(F,(e0[0]+e1[0])/2,(e0[1]+e1[1])/2,Y+1);if(m.distanceTo(back)<.4)return r;}}
  return -1;}
