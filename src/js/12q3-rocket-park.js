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
ITEMS.push({id:'rkpark',name:'Rocket parking lot',cat:'home',th:'earth',price:300,onePerPlanet:1,freeOnly:1});ITEM_BY.rkpark=ITEMS[ITEMS.length-1];RAD.rkpark=rkparkRad({pk:RKP.DEF});
BROOMS.house.splice(5,0,['rockets','Rockets',['rkpark']]);STAND.rkpark=.06;   /* you walk across it */
function rkparkIn(st){for(const[k,it]of Object.entries(st?.items||{}))if(it.type==='rkpark'&&!it.bp)return[k,it];return null;}
/* the first free bay on a planet (its state st): {d: direction, f: facing, i}; null with no lot or every bay taken */
function rkparkBay(st){const P=rkparkIn(st);if(!P)return null;const rec=P[1],n=rkpBays(rec),Rr=(st.size||20)/2,up=new V3(...rec.p).normalize(),Z=new V3(...rec.f);Z.addScaledVector(up,-Z.dot(up)).normalize();const X=new V3().crossVectors(up,Z);
  const rockets=Object.values(st.items).filter(it=>it.p&&!it.lot&&it.rocketOf).map(it=>new V3(...it.p).normalize());
  for(let i=0;i<n;i++){const[x,z]=rkpBayXZ(i,rec),d=up.clone().addScaledVector(X,x/Rr).addScaledVector(Z,z/Rr).normalize();if(rockets.some(p=>p.angleTo(d)*Rr<1.6))continue;return{d,f:Z.clone(),i};}
  return null;}
/* the user's rule: your rocket always comes down in the parking lot when a bay is free, however you arrive (a flight, Play from the
   menu, back from the debris). rkparkMine moves a state's own rocket (the 'wreck' item, once it flies) into its bay; true if it moved */
function rkparkMine(st){if(!st||st.sparta||st.maze||st.atlV||st.bolV||st.magV||st.mecV||st.trpV)return false;const w=Object.entries(st.items||{}).find(([,x])=>x.type==='wreck');if(!w||!(w[1].land||w[1].float)||!(profile.level>=1))return false;const b=rkparkBay(st);if(!b)return false;
  const p=new V3(...w[1].p).normalize();if(p.angleTo(b.d)*(st.size||20)/2<.05&&!w[1].float)return false;Object.assign(w[1],{p:b.d.toArray(),f:b.f.toArray(),land:1});delete w[1].float;return true;}
/* the size slider in its menu (05's popup calls this): the same sizes as the mouse wheel */
function rkparkPop(sel,rec){const k=rkpPk(rec);return`<label class="szl" style="display:block;margin:0 0 6px;font-size:13px;color:var(--mut)">Size <b id="rkpN">${rkpName(rec)} · ${rkpBays(rec)} spaces</b><input id="rkpS" type="range" min="0" max="${RKP_SIZES.length-1}" step="1" value="${k}" style="width:100%"></label>`;}
function rkparkPopWire(sel,rec){const sl=$('rkpS');if(!sl)return;sl.oninput=()=>{let v=+sl.value;const d=new V3(...rec.p).normalize(),f=new V3(...rec.f);
    /* growing over water or into something built stops at the biggest size that still fits */
    let why='';while(v>rkpPk(rec)&&(why=rkpFits(d,f,{pk:v},sel.key)))v--;if(v!==+sl.value){sl.value=v;if(!rec._fullT||Date.now()-rec._fullT>1500){rec._fullT=Date.now();toast(why==='water'?'It can\'t grow over water':`No room to grow · ${why} is in the way`);}}
    rec.pk=v;delete rec.bays;$('rkpN').textContent=`${rkpName(rec)} · ${rkpBays(rec)} spaces`;removeObj('items',sel.key);addObj('items',sel.key,rec);};
  sl.onchange=()=>{delete rec._fullT;const n=rkpClearNature(new V3(...rec.p).normalize(),new V3(...rec.f),rec);if(n)toast(`Cleared ${n} plant${n>1?'s':''}, tree${n>1?'s':''} and rock${n>1?'s':''} under it`,true);changed();commit();};}
