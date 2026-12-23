/* ---------- the rocket parking lot (build mode, Rockets room) ----------
   One per planet, on open ground (not on a lot). Its size is one of RKP_SIZES (1×1 … 6×6 spaces, rec.pk), picked with the
   mouse wheel while placing it or the slider in its menu. It can go over trees, rocks, plants and bushes (they're cleared), never water. A rocket flying in to a planet that has one lands in the first free bay
   (rkparkBay, used by startFlight in 14); with every bay taken it lands somewhere open as before. A bay counts as taken
   when a rocket other than yours stands in it (any item with a rocket model: 'wreck' items, or ones with rec.rocketOf,
   which other players' rockets will carry).
   The deck is bent to the planet's curve off a lot (each vertex dropped by x²/2R), so even a big lot hugs a small planet:
   dark asphalt with painted bays, landing rings and P-numbers on one canvas, a kerb all round, a light post at each corner
   and a sign at the front. Toon colours, ink outline. */
var RKP={BW:3.6,BD:4.4,M:1.4,DEF:5,pk:5};
/* the sizes, in spaces across × rows, smallest first (the user's list: 1×1 … 6×6). rec.pk is the index; old saves had rec.bays */
const RKP_SIZES=[[1,1],[2,1],[3,1],[2,2],[4,1],[3,2],[5,1],[4,2],[3,3],[6,1],[5,2],[4,3],[6,2],[5,3],[4,4],[6,3],[5,4],[6,4],[5,5],[6,5],[6,6]];
function rkpPk(rec){if(rec&&rec.pk!=null)return Math.max(0,Math.min(RKP_SIZES.length-1,rec.pk|0));if(rec&&rec.bays){const i=RKP_SIZES.findIndex(([c,r])=>c*r>=rec.bays);return i<0?RKP_SIZES.length-1:i;}return RKP.DEF;}
function rkpSize(rec){return RKP_SIZES[rkpPk(rec)];}
function rkpName(rec){const[c,r]=rkpSize(rec);return`${Math.min(c,r)}×${Math.max(c,r)}`;}
function rkpBays(rec){const[c,r]=rkpSize(rec);return c*r;}
function rkpDims(rec){const[cols,rows]=rkpSize(rec);return{cols,rows,n:cols*rows,W:cols*RKP.BW+RKP.M*2,D:rows*RKP.BD+RKP.M*2};}
/* bay i's centre on the deck (x right, z forward, metres from the middle) */
function rkpBayXZ(i,rec){const{cols,rows}=rkpDims(rec),c=i%cols,r=Math.floor(i/cols);return[(c-(cols-1)/2)*RKP.BW,((rows-1)/2-r)*RKP.BD];}
function rkparkRad(rec){const{W,D}=rkpDims(rec);return Math.hypot(W,D)/2*.92;}
/* points on the deck (unit directions) for the water test and for clearing nature: a grid every ~1.5 m, edges included */
function rkpDeckPts(dir,f,rec){const{W,D}=rkpDims(rec),up=dir.clone().normalize(),Z=f.clone().addScaledVector(up,-f.dot(up)).normalize(),X=new V3().crossVectors(up,Z),o=[],nx=Math.ceil(W/1.5),nz=Math.ceil(D/1.5);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=(i/nx-.5)*W,z=(j/nz-.5)*D;o.push(up.clone().addScaledVector(X,x/R).addScaledVector(Z,z/R).normalize());}return o;}
/* is a thing (direction d, its radius rr) on the deck? */
function rkpOnDeck(dir,f,rec,d,rr){const{W,D}=rkpDims(rec),up=dir.clone().normalize(),Z=f.clone().addScaledVector(up,-f.dot(up)).normalize(),X=new V3().crossVectors(up,Z),v=d.clone().normalize();
  if(v.dot(up)<.5)return false;const x=v.dot(X)*R,z=v.dot(Z)*R;return Math.abs(x)<W/2+rr*.6&&Math.abs(z)<D/2+rr*.6;}
/* placing: it may go over trees, rocks, plants and bushes (they're cleared), never over water or anything someone built */
function rkpFits(dir,f,rec,skip){if(rkpDeckPts(dir,f,rec).some(p=>waterDist(p)<.05))return'water';
  for(const[k,it]of Object.entries(state.items)){if(it.lot||it.y||k===skip||ITEM_BY[it.type]?.over||isWild(it))continue;if(dir.distanceTo(new V3(...it.p))*R<rkparkRad(rec)+radRec(it)-.05&&(it.type==='wreck'||rkpOnDeck(dir,f,rec,new V3(...it.p),radRec(it))))return ITEM_BY[it.type]?.name||'something';}
  return'';}
function rkpClearNature(dir,f,rec){let n=0;for(const[k,it]of Object.entries(state.items))if(!it.lot&&isWild(it)&&rkpOnDeck(dir,f,rec,new V3(...it.p),radOf(it.type)||.6)){delete state.items[k];removeObj('items',k);n++;}return n;}
/* the mouse wheel while placing one (or moving it) steps through the sizes */
function rkpWheel(dy){const m=typeof moving!=='undefined'&&moving&&moving.rec.type==='rkpark'?moving.rec:null,cur=m?rkpPk(m):RKP.pk,nx=Math.max(0,Math.min(RKP_SIZES.length-1,cur+(dy>0?-1:1)));
  if(nx===cur)return;if(m){m.pk=nx;delete m.bays;}else RKP.pk=nx;hoverKey='';const sz={pk:nx};setHint(`Rocket parking lot ${rkpName(sz)} · ${rkpBays(sz)} space${rkpBays(sz)>1?'s':''} · scroll to resize`);try{sfx('pick');}catch(e){}}
/* the painted deck */
function rkpTex(rec){const{cols,rows,W,D,n}=rkpDims(rec),ppm=Math.min(40,1400/Math.max(W,D)),c=document.createElement('canvas');c.width=Math.ceil(W*ppm);c.height=Math.ceil(D*ppm);
  const x=c.getContext('2d'),P=v=>v*ppm;x.fillStyle='#3b3d45';x.fillRect(0,0,c.width,c.height);
  /* asphalt grain and a few patches */
  for(let i=0;i<c.width*c.height/14;i++){const g=50+Math.random()*30;x.fillStyle=`rgba(${g},${g+2},${g+8},.5)`;x.fillRect(Math.random()*c.width,Math.random()*c.height,1.5,1.5);}
  for(let i=0;i<n/2+2;i++){x.fillStyle='rgba(30,31,36,.35)';x.beginPath();x.ellipse(Math.random()*c.width,Math.random()*c.height,P(.6+Math.random()),P(.4+Math.random()*.6),Math.random()*3,0,7);x.fill();}
  /* a yellow edge band with black hazard stripes */
  x.save();x.lineWidth=P(.35);x.strokeStyle='#f2c230';x.strokeRect(P(.35),P(.35),c.width-P(.7),c.height-P(.7));x.restore();
  for(let i=0;i<n;i++){const[bx,bz]=rkpBayXZ(i,rec),cx=P(bx+W/2),cz=P(D/2-bz);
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
function rkparkMake(rec){const{cols,rows,W,D,n}=rkpDims(rec),g=new THREE.Group(),Rr=R||10,curved=!(rec&&rec.lot),drop=(x,z)=>curved?-(x*x+z*z)/(2*Rr):0;
  const tk=cols+'x'+rows;let tx=RKP_TEX.get(tk);if(!tx){tx=rkpTex(rec);RKP_TEX.set(tk,tx);}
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
  for(let i=0;i<n;i++){const[bx,bz]=rkpBayXZ(i,rec);for(const[dx,dz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=bx+dx*(RKP.BW/2-.12),z=bz+dz*(RKP.BD/2-.12),m=new THREE.Mesh(BG,BL);m.position.set(x,drop(x,z)+.09,z);m.userData.ink=1;g.add(m);}}
  /* the sign at the front: two posts and a board with a rocket and the name */
  {const sgn=new THREE.Group(),zf=D/2+.6;sgn.position.set(0,drop(0,zf),zf);g.add(sgn);for(const x of[-1.1,1.1]){const o=new THREE.Mesh(new THREE.BoxGeometry(.12,2,.12),PM);o.position.set(x,1,0);sgn.add(o);}
    const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');x.fillStyle='#1f5fbf';x.beginPath();x.roundRect(6,6,500,180,26);x.fill();x.lineWidth=10;x.strokeStyle='#f4f1e6';x.stroke();
    x.fillStyle='#f4f1e6';x.font='900 110px Fredoka,system-ui';x.textAlign='left';x.textBaseline='middle';x.fillText('P',40,100);x.font='800 40px Fredoka,system-ui';x.fillText('ROCKET',150,70);x.fillText(`PARKING · ${n}`,150,128);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const board=new THREE.Mesh(new THREE.BoxGeometry(2.6,.98,.1),[PM,PM,PM,PM,new THREE.MeshBasicMaterial({map:t}),PM]);board.position.y=2.05;sgn.add(board);}
  inkOut(g);return g;}
ITEMS.push({id:'rkpark',name:'Rocket parking lot',cat:'home',th:'earth',price:300,onePerPlanet:1,freeOnly:1,make:rkparkMake});ITEM_BY.rkpark=ITEMS[ITEMS.length-1];RAD.rkpark=rkparkRad({pk:RKP.DEF});
BROOMS.house.splice(5,0,['rockets','Rockets',['rkpark']]);STAND.rkpark=.06;   /* you walk across it */
function rkparkIn(st){for(const[k,it]of Object.entries(st?.items||{}))if(it.type==='rkpark'&&!it.bp)return[k,it];return null;}
/* the first free bay on a planet (its state st): {d: direction, f: facing, i}; null with no lot or every bay taken */
function rkparkBay(st){const P=rkparkIn(st);if(!P)return null;const rec=P[1],n=rkpBays(rec),Rr=(st.size||20)/2,up=new V3(...rec.p).normalize(),Z=new V3(...rec.f);Z.addScaledVector(up,-Z.dot(up)).normalize();const X=new V3().crossVectors(up,Z);
  const rockets=Object.values(st.items).filter(it=>it.p&&!it.lot&&it.rocketOf).map(it=>new V3(...it.p).normalize());
  for(let i=0;i<n;i++){const[x,z]=rkpBayXZ(i,rec),d=up.clone().addScaledVector(X,x/Rr).addScaledVector(Z,z/Rr).normalize();if(rockets.some(p=>p.angleTo(d)*Rr<1.6))continue;return{d,f:Z.clone(),i};}
  return null;}
/* the user's rule: your rocket always comes down in the parking lot when a bay is free, however you arrive (a flight, Play from the
   menu, back from the debris). rkparkMine moves a state's own rocket (the 'wreck' item, once it flies) into its bay; true if it moved */
function rkparkMine(st){if(!st||st.sparta||st.maze||st.atlV||st.bolV||st.magV)return false;const w=Object.entries(st.items||{}).find(([,x])=>x.type==='wreck');if(!w||!(w[1].land||w[1].float)||!(profile.level>=1))return false;const b=rkparkBay(st);if(!b)return false;
  const p=new V3(...w[1].p).normalize();if(p.angleTo(b.d)*(st.size||20)/2<.05&&!w[1].float)return false;Object.assign(w[1],{p:b.d.toArray(),f:b.f.toArray(),land:1});delete w[1].float;return true;}
/* the size slider in its menu (05's popup calls this): the same sizes as the mouse wheel */
function rkparkPop(sel,rec){const k=rkpPk(rec);return`<label class="szl" style="display:block;margin:0 0 6px;font-size:13px;color:var(--mut)">Size <b id="rkpN">${rkpName(rec)} · ${rkpBays(rec)} spaces</b><input id="rkpS" type="range" min="0" max="${RKP_SIZES.length-1}" step="1" value="${k}" style="width:100%"></label>`;}
function rkparkPopWire(sel,rec){const sl=$('rkpS');if(!sl)return;sl.oninput=()=>{let v=+sl.value;const d=new V3(...rec.p).normalize(),f=new V3(...rec.f);
    /* growing over water or into something built stops at the biggest size that still fits */
    let why='';while(v>rkpPk(rec)&&(why=rkpFits(d,f,{pk:v},sel.key)))v--;if(v!==+sl.value){sl.value=v;if(!rec._fullT||Date.now()-rec._fullT>1500){rec._fullT=Date.now();toast(why==='water'?'It can\'t grow over water':`No room to grow · ${why} is in the way`);}}
    rec.pk=v;delete rec.bays;$('rkpN').textContent=`${rkpName(rec)} · ${rkpBays(rec)} spaces`;removeObj('items',sel.key);addObj('items',sel.key,rec);};
  sl.onchange=()=>{delete rec._fullT;const n=rkpClearNature(new V3(...rec.p).normalize(),new V3(...rec.f),rec);if(n)toast(`Cleared ${n} plant${n>1?'s':''}, tree${n>1?'s':''} and rock${n>1?'s':''} under it`,true);changed();commit();};}
