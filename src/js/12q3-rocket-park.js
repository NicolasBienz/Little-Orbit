/* ---------- the rocket parking lot (build mode, Rockets room) ----------
   One per planet, on open ground (not on a lot). You choose how many spaces it has, 1 to 32 (rec.bays), with the slider
   in its menu; it grows in rows of up to 8. A rocket flying in to a planet that has one lands in the first free bay
   (rkparkBay, used by startFlight in 14); with every bay taken it lands somewhere open as before. A bay counts as taken
   when a rocket other than yours stands in it (any item with a rocket model: 'wreck' items, or ones with rec.rocketOf,
   which other players' rockets will carry).
   The deck is bent to the planet's curve off a lot (each vertex dropped by x²/2R), so even a big lot hugs a small planet:
   dark asphalt with painted bays, landing rings and P-numbers on one canvas, a kerb all round, a light post at each corner
   and a sign at the front. Toon colours, ink outline. */
var RKP={COLS:8,BW:3.6,BD:4.4,M:1.4,MAX:32,DEF:6};
function rkpBays(rec){return Math.max(1,Math.min(RKP.MAX,Math.round(rec?.bays||RKP.DEF)));}
function rkpDims(n){const rows=Math.ceil(n/RKP.COLS),cols=Math.ceil(n/rows);return{cols,rows,W:cols*RKP.BW+RKP.M*2,D:rows*RKP.BD+RKP.M*2};}
/* bay i's centre on the deck (x right, z forward, metres from the middle) */
function rkpBayXZ(i,n){const{cols,rows}=rkpDims(n),c=i%cols,r=Math.floor(i/cols);return[(c-(cols-1)/2)*RKP.BW,((rows-1)/2-r)*RKP.BD];}
function rkparkRad(rec){const{W,D}=rkpDims(rkpBays(rec));return Math.hypot(W,D)/2*.92;}
/* the painted deck */
function rkpTex(n){const{cols,rows,W,D}=rkpDims(n),ppm=Math.min(40,1400/Math.max(W,D)),c=document.createElement('canvas');c.width=Math.ceil(W*ppm);c.height=Math.ceil(D*ppm);
  const x=c.getContext('2d'),P=v=>v*ppm;x.fillStyle='#3b3d45';x.fillRect(0,0,c.width,c.height);
  /* asphalt grain and a few patches */
  for(let i=0;i<c.width*c.height/14;i++){const g=50+Math.random()*30;x.fillStyle=`rgba(${g},${g+2},${g+8},.5)`;x.fillRect(Math.random()*c.width,Math.random()*c.height,1.5,1.5);}
  for(let i=0;i<n/2+2;i++){x.fillStyle='rgba(30,31,36,.35)';x.beginPath();x.ellipse(Math.random()*c.width,Math.random()*c.height,P(.6+Math.random()),P(.4+Math.random()*.6),Math.random()*3,0,7);x.fill();}
  /* a yellow edge band with black hazard stripes */
  x.save();x.lineWidth=P(.35);x.strokeStyle='#f2c230';x.strokeRect(P(.35),P(.35),c.width-P(.7),c.height-P(.7));x.restore();
  for(let i=0;i<n;i++){const[bx,bz]=rkpBayXZ(i,n),cx=P(bx+W/2),cz=P(D/2-bz);
    /* bay lines */
    x.strokeStyle='#f4f1e6';x.lineWidth=P(.09);x.strokeRect(cx-P(RKP.BW/2-.12),cz-P(RKP.BD/2-.12),P(RKP.BW-.24),P(RKP.BD-.24));
    /* the landing ring: a fat orange ring with a white inner ring and tick marks */
    x.strokeStyle='#ff8a2a';x.lineWidth=P(.22);x.beginPath();x.arc(cx,cz,P(1.25),0,7);x.stroke();
    x.strokeStyle='#f4f1e6';x.lineWidth=P(.07);x.beginPath();x.arc(cx,cz,P(.95),0,7);x.stroke();
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2;x.beginPath();x.moveTo(cx+Math.cos(a)*P(1.42),cz+Math.sin(a)*P(1.42));x.lineTo(cx+Math.cos(a)*P(1.6),cz+Math.sin(a)*P(1.6));x.stroke();}
    /* the bay number at the front of the bay */
    x.fillStyle='#f4f1e6';x.font=`900 ${P(.62)|0}px Fredoka,system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('P'+(i+1),cx,cz+P(RKP.BD/2-.55));}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
var RKP_TEX=new Map();
function rkparkMake(rec){const n=rkpBays(rec),{cols,rows,W,D}=rkpDims(n),g=new THREE.Group(),Rr=R||10,curved=!(rec&&rec.lot),drop=(x,z)=>curved?-(x*x+z*z)/(2*Rr):0;
  let tx=RKP_TEX.get(n);if(!tx){tx=rkpTex(n);RKP_TEX.set(n,tx);}
  /* the deck: a grid bent to the planet */
  const sx=Math.max(2,Math.ceil(W/1.2)),sz=Math.max(2,Math.ceil(D/1.2)),geo=new THREE.PlaneGeometry(W,D,sx,sz);geo.rotateX(-Math.PI/2);
  {const P=geo.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,.05+drop(x,z));}geo.computeVertexNormals();}
  const deck=new THREE.Mesh(geo,new THREE.MeshToonMaterial({map:tx,gradientMap:toonGrad}));deck.userData.own=1;deck.receiveShadow=true;deck.userData.ink=1;g.add(deck);
  /* the kerb: short blocks round the edge, each set on the curve */
  const KM=toonMat('#c9c3b6'),KD=toonMat('#f2c230'),kerb=(x,z,len,ry,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(len,.16,.22),m);o.userData.own=1;o.position.set(x,drop(x,z)+.08,z);o.rotation.y=ry;g.add(o);};
  const seg=1.5;let k=0;for(const[z0,ry]of[[D/2,0],[-D/2,0]])for(let x=-W/2+seg/2;x<W/2;x+=seg)kerb(x,z0,seg-.08,ry,(k++)%2?KM:KD);
  for(const x0 of[-W/2,W/2])for(let z=-D/2+seg/2;z<D/2;z+=seg)kerb(x0,z,seg-.08,Math.PI/2,(k++)%2?KM:KD);
  /* a light post at each corner: pole, arm, lamp head with a glowing lens */
  const PM=toonMat('#4a4f5a'),LG=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.93,.7).multiplyScalar(1.5),toneMapped:false});
  for(const[cx,cz]of[[-W/2,-D/2],[W/2,-D/2],[-W/2,D/2],[W/2,D/2]]){const p=new THREE.Group();p.position.set(cx,drop(cx,cz),cz);p.rotation.y=Math.atan2(-cx,-cz);g.add(p);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,3.6,10),PM);pole.position.y=1.8;p.add(pole);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,.22,12),PM);base.position.y=.11;p.add(base);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.9),PM);arm.position.set(0,3.55,.4);p.add(arm);
    const head=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,.2,14),toonMat('#2c2f36'));head.position.set(0,3.5,.85);p.add(head);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(.24,14),LG);lens.rotation.x=Math.PI/2;lens.position.set(0,3.39,.85);lens.userData.ink=1;p.add(lens);}
  /* small blue landing lights at the corners of every bay */
  const BL=new THREE.MeshBasicMaterial({color:new THREE.Color(.35,.75,1).multiplyScalar(1.6),toneMapped:false}),BG=new THREE.CylinderGeometry(.07,.09,.08,8);
  for(let i=0;i<n;i++){const[bx,bz]=rkpBayXZ(i,n);for(const[dx,dz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=bx+dx*(RKP.BW/2-.12),z=bz+dz*(RKP.BD/2-.12),m=new THREE.Mesh(BG,BL);m.position.set(x,drop(x,z)+.09,z);m.userData.ink=1;g.add(m);}}
  /* the sign at the front: two posts and a board with a rocket and the name */
  {const sgn=new THREE.Group(),zf=D/2+.6;sgn.position.set(0,drop(0,zf),zf);g.add(sgn);for(const x of[-1.1,1.1]){const o=new THREE.Mesh(new THREE.BoxGeometry(.12,2,.12),PM);o.position.set(x,1,0);sgn.add(o);}
    const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');x.fillStyle='#1f5fbf';x.beginPath();x.roundRect(6,6,500,180,26);x.fill();x.lineWidth=10;x.strokeStyle='#f4f1e6';x.stroke();
    x.fillStyle='#f4f1e6';x.font='900 110px Fredoka,system-ui';x.textAlign='left';x.textBaseline='middle';x.fillText('P',40,100);x.font='800 40px Fredoka,system-ui';x.fillText('ROCKET',150,70);x.fillText(`PARKING · ${n}`,150,128);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const board=new THREE.Mesh(new THREE.BoxGeometry(2.6,.98,.1),[PM,PM,PM,PM,new THREE.MeshBasicMaterial({map:t}),PM]);board.position.y=2.05;sgn.add(board);}
  inkOut(g);return g;}
ITEMS.push({id:'rkpark',name:'Rocket parking lot',cat:'home',th:'earth',price:300,onePerPlanet:1,freeOnly:1,make:rkparkMake});ITEM_BY.rkpark=ITEMS[ITEMS.length-1];RAD.rkpark=rkparkRad({bays:RKP.DEF});
BROOMS.house.splice(5,0,['rockets','Rockets',['rkpark']]);STAND.rkpark=.06;   /* you walk across it */
function rkparkIn(st){for(const[k,it]of Object.entries(st?.items||{}))if(it.type==='rkpark'&&!it.bp)return[k,it];return null;}
/* the first free bay on a planet (its state st): {d: direction, f: facing, i}; null with no lot or every bay taken */
function rkparkBay(st){const P=rkparkIn(st);if(!P)return null;const rec=P[1],n=rkpBays(rec),Rr=(st.size||20)/2,up=new V3(...rec.p).normalize(),Z=new V3(...rec.f);Z.addScaledVector(up,-Z.dot(up)).normalize();const X=new V3().crossVectors(up,Z);
  const rockets=Object.values(st.items).filter(it=>it.p&&!it.lot&&it.rocketOf).map(it=>new V3(...it.p).normalize());
  for(let i=0;i<n;i++){const[x,z]=rkpBayXZ(i,n),d=up.clone().addScaledVector(X,x/Rr).addScaledVector(Z,z/Rr).normalize();if(rockets.some(p=>p.angleTo(d)*Rr<1.6))continue;return{d,f:Z.clone(),i};}
  return null;}
/* the bay-count slider in its menu (05's popup calls this) */
function rkparkPop(sel,rec){const n=rkpBays(rec);return`<label class="szl" style="display:block;margin:0 0 6px;font-size:13px;color:var(--mut)">Parking spaces <b id="rkpN">${n}</b><input id="rkpS" type="range" min="1" max="${RKP.MAX}" step="1" value="${n}" style="width:100%"></label>`;}
function rkparkPopWire(sel,rec){const sl=$('rkpS');if(!sl)return;sl.oninput=()=>{let v=+sl.value;const d=new V3(...rec.p).normalize();
    /* growing into something stops at the most spaces that still fit */
    while(v>rkpBays(rec)&&!freeOk(d,rkparkRad({bays:v}),sel.key))v--;if(v!==+sl.value){sl.value=v;if(!rec._fullT||Date.now()-rec._fullT>1500){rec._fullT=Date.now();toast('No room for more spaces here · something is in the way');}}
    rec.bays=v;$('rkpN').textContent=v;removeObj('items',sel.key);addObj('items',sel.key,rec);};
  sl.onchange=()=>{delete rec._fullT;changed();commit();};}
