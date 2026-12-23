/* ---------- beds you can make bigger, and how comfortable they are ----------
   The user's rules: a bed is 1 to 3 squares wide (rec.bw, 1 when missing) and 3 or 4 long (rec.bl, 3 when missing), two pillows from 2 wide on.
   COMFORT is what an hour's sleep gives back (of 100); the basic bed 10. A sofa or chair gives SIT_COMFORT a real minute (12q6).
   The head end stays where it is when the bed gets longer (its own frame is the same for every size, so the bedtime scenes of 12q61 fit);
   when it gets wider it grows to the side you pull. In a wide bed he lies on the side he got in from: hsFrame (12q61) hands the scenes a frame
   moved over to that pillow (`px`), with `ex` = how much nearer the bed's edge is there than in a single.
   The wood is the one Blender model, stretched part by part (`bedModel`): posts, knobs and pegs only move, rails get longer between their ends, spindles are added */
var COMFORT={bed:10,pod:20},SIT_COMFORT=10;
var BED_DX=[0,0,.12,.45],BED_DZ=2/3,BED_COST={w:120,l:90};
const bedComfort=rec=>COMFORT[rec&&rec.type]||0;
function bedDim(rec){const w=cl(Math.round(rec?.bw||1),1,3),l=cl(Math.round(rec?.bl||3),3,4),dx=BED_DX[w];return{w,l,dx,dz:(l-3)*BED_DZ,px:w>1?(.45+dx)/2:0};}
const bedKeep=rec=>rec&&rec.type==='bed'&&(rec.bw||rec.bl)?{bw:rec.bw,bl:rec.bl}:null;
const bedExtra=rec=>{const D=bedDim(rec);return(D.w-1)*BED_COST.w+(D.l-3)*BED_COST.l;};
ITEM_BY.bed.bedsz=1;
/* the parts of a mesh: which corners hang together (same place = same corner) → [[vertex numbers]] */
function meshParts(g){const p=g.attributes.position,X=g.index,n=p.count,par=[...Array(n).keys()],f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},K=new Map();
  for(let i=0;i<n;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>q.toFixed(4)).join();if(K.has(k))par[f(i)]=f(K.get(k));else K.set(k,i);}
  const at=i=>X?X.getX(i):i,m=X?X.count:n;for(let i=0;i<m;i+=3){par[f(at(i))]=f(at(i+1));par[f(at(i+1))]=f(at(i+2));}
  const G=new Map();for(let i=0;i<n;i++){const r=f(i);let a=G.get(r);if(!a)G.set(r,a=[]);a.push(i);}return[...G.values()];}
/* a wider or longer bed, kept as a model of its own in MODEL → its name */
function bedModel(D){const id=`bed_${D.w}_${D.l}`;if(D.w===1&&D.l===3)return'bed';if(MODEL[id]||!MODEL.bed)return id;const{dx,dz}=D,sc=new THREE.Group();
  /* the ends of a long part keep their shape, the middle takes the stretch */
  const cut=(v,e,d)=>v>e?v+d:v<-e?v-d:v*(1+d/e),far=(v,a,b,d)=>v<=a?v:v>=b?v+d:v+d*(v-a)/(b-a);
  MODEL.bed.traverse(o=>{if(!o.isMesh||(o.name!=='BedWood'&&o.name!=='Pillow'))return;const g=o.geometry.clone(),p=g.attributes.position;
    if(o.name==='Pillow'){if(D.w>1){const s=D.w===2?.9:1,c=new THREE.Vector3();g.computeBoundingBox();g.boundingBox.getCenter(c);const mk=k=>{const q=g.clone(),a=new THREE.Matrix4().makeTranslation(k*D.px,c.y,c.z).multiply(new THREE.Matrix4().makeRotationY(k*.035)).multiply(new THREE.Matrix4().makeScale(s,1,1)).multiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z));return q.applyMatrix4(a);};
        const m=new THREE.Mesh(mergeGeometries([mk(-1),mk(1)]),o.material);m.name='Pillow';sc.add(m);return;}}
    else{const P=meshParts(g),spin=[];
      for(const L of P){let x0=9,x1=-9,z0=9,z1=-9;for(const i of L){const x=p.getX(i),z=p.getZ(i);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}const cx=(x0+x1)/2,cz=(z0+z1)/2;
        if(x1-x0<.12&&Math.abs(cx)<.4&&z1-z0<.12){spin.push({L,cx});continue;}
        const mx=x1-x0>.5?null:Math.sign(cx)*dx,mz=z1-z0>.8?null:cz>.3?dz:0;
        for(const i of L)p.setXYZ(i,mx==null?cut(p.getX(i),.40,dx):p.getX(i)+mx,p.getY(i),mz==null?far(p.getZ(i),-.7,.7,dz):p.getZ(i)+mz);}
      /* the spindles: as many as keep about the same gaps */
      if(spin.length){spin.sort((a,b)=>a.cx-b.cx);const n=dx>.3?8:4,gap=(.8+2*dx)/n,all=[],X=g.index;
        const part=s=>{const map=new Map(),I=[];s.L.forEach((v,k)=>map.set(v,k));for(let i=0;i<X.count;i+=3)if(map.has(X.getX(i)))I.push(map.get(X.getX(i)),map.get(X.getX(i+1)),map.get(X.getX(i+2)));const q=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],b=new a.array.constructor(s.L.length*a.itemSize);s.L.forEach((v,j)=>{for(let c=0;c<a.itemSize;c++)b[j*a.itemSize+c]=a.array[v*a.itemSize+c];});q.setAttribute(k,new THREE.BufferAttribute(b,a.itemSize,a.normalized));}q.setIndex(I);return q;};
        const shapes=spin.map(part),of=new Set(spin.flatMap(s=>s.L)),I=[];for(let k=0;k<n;k++){const s=k%spin.length;all.push(shapes[s].clone().translate((k-(n-1)/2)*gap-spin[s].cx,0,0));}
        for(let i=0;i<X.count;i+=3)if(!of.has(X.getX(i)))I.push(X.getX(i),X.getX(i+1),X.getX(i+2));g.setIndex(I);const m=new THREE.Mesh(mergeGeometries([g,...all]),o.material);m.name='BedWood';sc.add(m);return;}}
    const m=new THREE.Mesh(g,o.material);m.name=o.name;sc.add(m);});
  MODEL[id]=sc;return id;}
var BEDMG={};
function bedMattress(G,D){const id=D.w+'|'+D.l;if(id==='1|3')return G;if(BEDMG[id])return BEDMG[id];const g=G.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,Math.abs(x)>.3?x+Math.sign(x)*D.dx:x*(1+D.dx/.3),p.getY(i),z<=-.55?z:z>=.55?z+D.dz:z+D.dz*(z+.55)/1.1);}return BEDMG[id]=g;}
/* the bed `o` made bw wide and bl long: where it goes and whether it fits there. side: the edge that moves (1 or -1; 0 = whichever has room) → {rec, key, why} */
function bedFit(key,rec,bw,bl,side,o){const D0=bedDim(rec),D1=bedDim({bw,bl});let first=null;
  for(const s of side?[side]:[1,-1]){const n={...rec,bw:D1.w,bl:D1.l},sh=s*(D1.dx-D0.dx);let r;
    if(rec.lot){const F=LF.get(rec.lot);if(!F)return null;const c0=itemC(rec),th=(rec.rot||0)*Math.PI/2,c=[c0[0]+sh*Math.cos(th)/T,c0[1]-sh*Math.sin(th)/T],f=footRect(n,c),q=fitNear(F,n,key,c[0]+f.dx,c[1]+f.dy,rec.rot||0);
      r={rec:q.m,key:itemKeyFor(q.m),why:q.fit.ok?'':q.fit.why==='edge'?'It would go off the lot':`${q.fit.why[0].toUpperCase()+q.fit.why.slice(1)} is in the way`};
      if(!r.why&&r.key!==key&&state.items[r.key])r.why='Something is in the way';}
    else{const p=o.localToWorld(new V3(sh,0,0)).normalize();n.p=p.toArray();const f=new V3(...rec.f);n.f=f.addScaledVector(p,-f.dot(p)).normalize().toArray();const ok=freeOk(p,radRec(n),key);r={rec:n,key,why:ok?'':freeWhy?`${freeWhy[0].toUpperCase()+freeWhy.slice(1)} is in the way`:'No room there'};}
    if(!r.why)return r;first=first||r;}
  return first;}
function bedPut(k0,k1,rec){removeObj('items',k0);delete state.items[k0];state.items[k1]=rec;addObj('items',k1,rec);}
/* for good, paid for → the bed's (new) key, or null */
function bedResize(key,bw,bl,side=0){const rec=state.items[key],o=objs.items.get(key);if(!rec||!o)return null;o.updateMatrixWorld(true);
  const q=bedFit(key,rec,bw,bl,side,o);if(!q)return null;if(q.why){toast('No room for that · '+q.why);return null;}
  const cost=bedExtra(q.rec)-bedExtra(rec);if(cost>0&&state.credits<cost){toast(`Not enough credits · a bed that size costs ₵${fmt(cost)} more`);return null;}
  begin();changed();state.credits-=cost;bedPut(key,q.key,q.rec);commit();sfx('pick');const D=bedDim(q.rec);toast(`Bed · ${D.w} × ${D.l} squares${cost>0?` · ₵${fmt(cost)}`:cost<0?` · +₵${fmt(-cost)} back`:''}`,true);return q.key;}
/* ---- its menu ---- */
function bedPop(rec){const D=bedDim(rec),row=(t,k,L,cur)=>`<div class="bdR"><span>${t}</span>${L.map(v=>`<button data-bd="${k}:${v}" class="${v===cur?'on':''}" aria-pressed="${v===cur}" aria-label="${t} ${v} squares">${v}</button>`).join('')}</div>`;
  return`<div class="bdS"><b>${bedComfort(rec)}</b> comfort an hour</div>`+(rec.type==='bed'?row('Wide','w',[1,2,3],D.w)+row('Long','l',[3,4],D.l):'');}
function bedWire(sel,def){$('popB').onclick=e=>{const b=e.target.closest('[data-bd]'),rec=state.items[sel.key];if(!b||!rec||rec.type!=='bed')return;const[k,v]=b.dataset.bd.split(':'),D=bedDim(rec);if(+v===D[k])return;
  const nk=bedResize(sel.key,k==='w'?+v:D.w,k==='l'?+v:D.l);if(!nk)return;sel.key=nk;sofaSelect(nk);$('popB').innerHTML=bedPop(state.items[nk]);objIcons(sel,def,state.items[nk]);};}
/* ---- arrows at its sides and foot, the sofa's machinery (12o): SOFA.sel, SOFA.h, drag type 'sofa' ---- */
{const show0=sofaShowHandles,start0=sofaDragStart,move0=sofaDragMove,end0=sofaDragEnd,isBed=k=>state.items[k]?.type==='bed';
 sofaShowHandles=function(){const key=SOFA.sel,rec=key&&state.items[key],o=key&&objs.items.get(key);if(!isBed(key)||!o)return show0();SOFA.h.clear();o.updateMatrixWorld(true);const D=bedDim(rec);
   for(const s of[1,-1,2]){const g=new THREE.Group();if(s===2){g.position.set(0,.12,.92+D.dz+.38);g.rotation.y=-Math.PI/2;}else{g.position.set(s*(.58+D.dx+.38),.12,D.dz/2);if(s<0)g.rotation.y=Math.PI;}
     bx(g,.42,.08,.2,arrowMat,-.1,0,0);const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.18,.32,.18);c.rotation.z=-Math.PI/2;c.position.x=.24;g.add(c);const pad=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({visible:false}));pad.scale.set(.8,.5,.7);g.add(pad);
     g.userData.sofaSide=s;g.traverse(m=>{m.renderOrder=5;});const w=new THREE.Group();w.matrixAutoUpdate=false;w.matrix.copy(o.matrixWorld);w.add(g);SOFA.h.add(w);}};
 sofaDragStart=function(side){const key=SOFA.sel;if(!isBed(key))return start0(side);const rec=state.items[key],o=objs.items.get(key);if(!o)return null;o.updateMatrixWorld(true);
   return{type:'sofa',bed:1,side,key,k0:key,r0:{...rec},o,M:o.matrixWorld.clone(),I:o.matrixWorld.clone().invert(),D:bedDim(rec),at:null};};
 sofaDragMove=function(d){if(!d.bed)return move0(d);const up=new V3().setFromMatrixColumn(d.M,1).normalize(),pos=new V3().setFromMatrixPosition(d.M),hit=new V3();if(!ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(up,pos),hit))return;hit.applyMatrix4(d.I);
   const g=d.side===2?hit.z:d.side*hit.x;if(d.at==null)d.at=g;const by=g-d.at;let w=d.D.w,l=d.D.l;
   if(d.side===2)l=d.D.dz+by>BED_DZ/2?4:3;else{const want=2*d.D.dx+by;w=[1,2,3].reduce((a,b)=>Math.abs(2*BED_DX[b]-want)<Math.abs(2*BED_DX[a]-want)?b:a);}
   const now=bedDim(state.items[d.key]);if(now.w===w&&now.l===l)return;d.o.matrixWorld.copy(d.M);
   const cur=state.items[d.key],q=(()=>{/* measured from where it stood at first, with itself out of the way */delete state.items[d.key];state.items[d.k0]=d.r0;const q=bedFit(d.k0,d.r0,w,l,d.side===2?1:d.side,d.o);delete state.items[d.k0];state.items[d.key]=cur;return q;})();
   if(!q||q.why){if(!d.blockT||performance.now()-d.blockT>1500){d.blockT=performance.now();toast('No room for that'+(q?' · '+q.why:''));}return;}
   bedPut(d.key,q.key,q.rec);d.key=q.key;SOFA.sel=q.key;sofaShowHandles();const c=bedExtra(q.rec)-bedExtra(d.r0);toast(`Bed · ${w} × ${l} squares${c>0?` · ₵${fmt(c)}`:c<0?` · +₵${fmt(-c)} back`:''}`);};
 sofaDragEnd=function(d){if(!d.bed)return end0(d);const rec=state.items[d.key];if(!rec)return;const cost=bedExtra(rec)-bedExtra(d.r0),k1=d.key;if(bedDim(rec).w===d.D.w&&bedDim(rec).l===d.D.l){if(k1!==d.k0)bedPut(k1,d.k0,d.r0);SOFA.sel=d.k0;return sofaShowHandles();}
   bedPut(k1,d.k0,d.r0);SOFA.sel=d.k0;if(cost>0&&state.credits<cost){sofaShowHandles();return toast(`Not enough credits · a bed that size costs ₵${fmt(cost)} more`);}
   begin();changed();state.credits-=cost;bedPut(d.k0,k1,rec);SOFA.sel=k1;commit();sofaShowHandles();const D=bedDim(rec);toast(`Bed · ${D.w} × ${D.l} squares${cost>0?` · ₵${fmt(cost)}`:cost<0?` · +₵${fmt(-cost)} back`:''}`,true);};}
