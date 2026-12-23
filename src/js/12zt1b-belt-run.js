/* ---------- what runs on the belts, and the machines on the line ----------
   Everything that carries is made of lanes: {p, c, L (12zt1's laneOf, in the thing's own frame), items [{t what, d metres along}] front one first, v speed, to: where its end leads}. A belt or a lift has one, a splitter one in and
   one for each way out, a merger one for each way in and one out. facIndex (when something was built, else every 2 s) finds what meets what by where the ends really are, not by squares:
   l.to = {lane} the next belt · {lane, at} into the side of a belt · {node} a machine · {node|lane, at, fall} from above: it drops in (the user's wish: anything ending over a loader falls into it).
   Machines: loader (from your bag, or what a belt brings it), sell, store (into your bag), buf (Container: keeps 200, hands on), fab, comb, drill. A belt that starts at a machine's side is fed by it.
   Cargo is saved in profile.facCargo[world][item key] (never in the item: undo can't copy it); when a piece goes, what was on it goes back to your bag.
   A ramp and a lift go up or down by themselves, whichever way they're fed (rec.dn); a lift has rec.rh (metres it climbs) and rec.td (the side it opens on at the other end, quarter turns). */
Object.assign(FAC,{rt:new Map(),fall:[],eat:[],lanes:[],world:null,re:0,ports:[]});
const FAC_GAPL=.36;/* room between things in a lift */
const facBeltish=k=>k==='line'||k==='s'||k==='l'||k==='r'||k==='u'||k==='d',facHubs={s2:1,s3:1,smart:1,merge:1,meter:1};
const SMART_F=[['any','Anything'],['rest','What nothing else takes'],['over','Only when the others are full'],['none','Nothing']];
/* ================= the machines' looks ================= */
const FH=1/3;
/* a two-way splitter's ways out: left and right, or ahead and one of them (rec.wy) */
const S2W={'':[[1,0],[-1,0]],a:[[1,0],[0,1]],b:[[0,1],[-1,0]]};
function hubLanes(kind,b,wy){const Y=FAC_Y+b,O=[0,Y,0],E=(x,z)=>[x*FH,Y,z*FH],i=(x,z)=>laneOf([E(x,z),[x*FH*.5,Y,z*FH*.5],O]),o=(x,z)=>laneOf([O,[x*FH*.5,Y,z*FH*.5],E(x,z)]);
  return kind==='merge'?{in:[i(0,-1),i(1,0),i(-1,0)],out:[o(0,1)]}:kind==='meter'?{in:[laneOf([E(0,-1),O,E(0,1)])],out:[]}:{in:[i(0,-1)],out:kind==='s2'?(S2W[wy||'']||S2W['']).map(q=>o(...q)):[o(1,0),o(0,1),o(-1,0)]};}
function hubModel(g,rec,kind){const b=beltBase(rec),HL=hubLanes(kind,b,rec.wy),G=new BeltGeo(),Y=FAC_Y+b,C={s2:0xd98a2e,s3:0xd98a2e,smart:0x2fa89c,merge:0x3f8fd0,meter:0x8f6fd0}[kind],F={o:[0,Y,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]},open=new Set(),P={arr:[]};
  const strip=[];for(const l of[...HL.in,...HL.out]){const e=l.p[0],q=l.p[l.p.length-1],end=Math.hypot(e[0],e[2])>.1?e:q;if(kind==='meter'){beltRails(G,l,C);open.add('0,1');open.add('0,-1');}else{open.add(Math.sign(Math.round(end[0]*3))+','+Math.sign(Math.round(end[2]*3)));const inn=l.p[0]===end||end===e;beltRails(G,l,C,inn?0:.21,inn?l.L-.21:l.L);}strip.push(beltStrip(l,.23,-.0015*strip.length));
    const dr=beltFrame(l,end===e?.05:l.L-.05);G.cyl(dr,.042,.468,BC.l,0,-.044,0,'x',14,0);for(const s of[-1,1]){G.cyl(dr,.030,.020,BC.d,s*.302,-.044,0,'x',10);G.cyl(dr,.012,.012,BC.h,s*.316,-.044,0,'x',8,0);}}
  /* legs, tray */for(const x of[-1,1])for(const z of[-1,1]){const y0=-Y;G.box(F,.050,Y+.30,.050,BC.g,x*.262,(.30+y0)/2,z*.262);G.box(F,.110,.016,.110,BC.r,x*.262,y0+.008,z*.262);G.box(F,.072,.034,.072,BC.d,x*.262,y0+.032,z*.262);if(Y>.25)G.box(F,.054,.028,.054,BC.h,x*.262,y0+Math.min(.18,Y*.5),z*.262,0);}
  if(b>.5)for(const s of[-1,1]){G.bar([s*.262,.10,-.262],[s*.262,Y-.12,.262],.020,.026,BC.s,0);G.bar([-.262,.10,s*.262],[.262,Y-.12,s*.262],.020,.026,BC.s,0);}
  G.box(F,.50,.030,.50,BC.d,0,-.075,0);
  if(kind!=='meter'){/* walls on the closed sides, with slots; a roof on the posts */for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){if(open.has(x+','+z))continue;G.box(F,x?.030:.48,.20,x?.48:.030,BC.g,x*.262,.045,z*.262);for(let i=-2;i<=2;i++)G.box(F,x?.012:.040,.110,x?.040:.012,BC.d,x*.280+(x?0:i*.075),.045,z*.280+(x?i*.075:0),0);}
    G.box(F,.60,.045,.60,C,0,.300,0);G.box(F,.62,.014,.62,BC.w,0,.280,0);G.box(F,.50,.028,.50,BC.g,0,.334,0);for(const x of[-1,1])for(const z of[-1,1])G.cyl(F,.016,.018,BC.w,x*.262,.330,z*.262,'y',6,0);
    for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])if(open.has(x+','+z))for(let i=0;i<5;i++)G.box(F,x?.008:.052,.030,x?.052:.008,i%2?BC.k:BC.h,x*.304+(x?0:-.21+i*.105),.300,z*.304+(x?-.21+i*.105:0),0);
    G.box(F,.10,.055,.075,BC.d,-.17,.372,-.17);G.cyl(F,.022,.034,0xff9a2a,-.17,.415,-.17,'y',12);}
  else{/* an arch with an eye that counts, and a number on both sides */for(const s of[-1,1]){G.box(F,.055,.42,.12,BC.g,s*.335,.13,0);G.box(F,.062,.028,.13,C,s*.335,.20,0);G.cyl(F,.020,.016,0xff5a4a,s*.303,.11,0,'x',10,0);}G.box(F,.74,.22,.15,C,0,.44,0);G.box(F,.76,.020,.17,BC.w,0,.33,0);G.box(F,.76,.020,.17,BC.w,0,.552,0);for(const z of[-1,1])G.box(F,.60,.155,.010,BC.k,0,.44,z*.077);G.cyl(F,.008,.12,BC.l,.28,.62,0,'y',8,0);G.cyl(F,.018,.020,0x7dff7a,.28,.685,0,'y',10,0);}
  G.into(g);for(const s of strip){const m=new THREE.Mesh(s,beltRubber('fbelt'));m.receiveShadow=true;m.userData.own=1;g.add(m);}
  /* arrows on the roof: they light up as things go that way */const way=kind==='merge'?[[0,-1],[1,0],[-1,0]]:kind==='s2'?S2W[rec.wy||'']||S2W['']:kind==='meter'?[]:[[1,0],[0,1],[-1,0]];
  way.forEach(([x,z],i)=>{const A=new BeltGeo(),f={o:[x*.135,Y+.3495,z*.135],x:[z,0,-x],y:[0,1,0],z:kind==='merge'?[-x,0,-z]:[x,0,z]};f.x=[f.z[2],0,-f.z[0]];A.chev(f,0,0,-.02,1.35,0xffffff,1);const m=new THREE.Mesh(A.geo(),new THREE.MeshBasicMaterial({color:0x222326,toneMapped:false,side:THREE.DoubleSide}));m.userData.own=1;g.add(m);P.arr.push(m);});
  if(kind==='meter'){const c=document.createElement('canvas');c.width=256;c.height=64;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;P.cv=c;P.tx=t;for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.58,.145),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(0,Y+.44,s*.0835);if(s<0)m.rotation.y=Math.PI;m.userData.own=1;g.add(m);}meterDraw(P,0);}
  return P;}
function meterDraw(P,n){if(P.n===n||!P.cv)return;P.n=n;const x=P.cv.getContext('2d');x.fillStyle='#0b1512';x.fillRect(0,0,256,64);x.fillStyle='#7dffb0';x.font='600 44px Fredoka,sans-serif';x.textBaseline='middle';x.textAlign='right';x.fillText(n,132,35);x.textAlign='left';x.font='500 27px Fredoka,sans-serif';x.fillStyle='#4fbf86';x.fillText('/ min',142,37);P.tx.needsUpdate=true;}
/* ---- the lift ---- */
const LIFT_MIN=.7,LIFT_MAX=15,liftH=rec=>Math.max(LIFT_MIN,Math.min(LIFT_MAX,rec.rh||1.4)),FTD=[[0,1],[1,0],[0,-1],[-1,0]];
function liftLane(rec){const b=beltBase(rec),y0=FAC_Y+b,y1=y0+liftH(rec),d=FTD[(rec.td||0)%4],p=[[0,y0,-FH],[0,y0,-.12]],q=.12;for(let k=1;k<=5;k++){const a=k/5*Math.PI/2;p.push([0,y0+q-Math.cos(a)*q,-q+Math.sin(a)*q]);}const n=Math.max(2,Math.round((y1-y0-2*q)/.3));for(let k=1;k<n;k++)p.push([0,y0+q+(y1-y0-2*q)*k/n,0]);
  for(let k=0;k<=5;k++){const a=k/5*Math.PI/2;p.push([d[0]*q*(1-Math.cos(a)),y1-q+Math.sin(a)*q,d[1]*q*(1-Math.cos(a))]);}p.push([d[0]*FH,y1,d[1]*FH]);if(rec.dn)p.reverse();return laneOf(p);}
function liftModel(g,rec,ctx){const b=beltBase(rec),y0=FAC_Y+b,H=liftH(rec),y1=y0+H,d=FTD[(rec.td||0)%4],G=new BeltGeo(),C=0xd98a2e,F=BW0,top=y1+.42,X=.268;
  /* posts, feet, a head */for(const x of[-1,1])for(const z of[-1,1]){G.box(F,.056,top,.056,BC.g,x*X,top/2,z*X);G.box(F,.120,.016,.120,BC.r,x*X,.008,z*X);G.box(F,.080,.036,.080,BC.d,x*X,.034,z*X);G.box(F,.060,.030,.060,BC.h,x*X,.17,z*X,0);}
  G.box(F,.66,.060,.66,C,0,top,0);G.box(F,.68,.016,.68,BC.w,0,top-.036,0);G.box(F,.34,.13,.24,BC.g,0,top+.090,0);for(let i=0;i<6;i++)G.box(F,.35,.014,.012,BC.d,0,top+.045+i*.018,.121,0);G.cyl(F,.060,.10,BC.l,.215,top+.085,0,'x',16);G.cyl(F,.024,.115,BC.d,.215,top+.085,0,'x',10,0);G.cyl(F,.026,.040,0xff9a2a,-.24,top+.050,.24,'y',12);
  /* sides: rungs and crosses, open where things come in and go out */const Q=[[1,0],[-1,0],[0,1],[0,-1]],n=Math.max(1,Math.round((top-.10)/.78));
  for(const[x,z]of Q)for(let i=0;i<=n;i++){const y=.06+(top-.16)*i/n,yb=.06+(top-.16)*(i+1)/n,s=x||z,at=(e,yy)=>x?[x*(X+.004),yy,e*X]:[e*X,yy,z*(X+.004)],free=(a,c)=>(z===-1&&a<y0+.40&&c>y0-.12)||(x===d[0]&&z===d[1]&&a<y1+.38&&c>y1-.12);
    if(!free(y-.02,y+.02))G.box(F,x?.030:.50,.036,x?.50:.030,BC.r,x*X,y,z*X);if(i<n&&!free(y,yb)){if(i%2)G.bar(at(-1,y),at(1,yb),.018,.030,BC.s,0);else G.bar(at(1,y),at(-1,yb),.018,.030,BC.s,0);}}
  /* the mouths */const mouth=(y,x,z)=>{const l=laneOf([[x*.10,y,z*.10],[x*.2,y,z*.2],[x*FH,y,z*FH]]);beltRails(G,l,C,.08,l.L);const f=beltFrame(l,l.L-.05);G.cyl(f,.042,.468,BC.l,0,-.044,0,'x',14,0);for(const s of[-1,1]){G.cyl(f,.030,.020,BC.d,s*.302,-.044,0,'x',10);G.cyl(f,.012,.012,BC.h,s*.316,-.044,0,'x',8,0);}
    const M={o:[x*.300,y+.37,z*.300],x:[z,0,-x],y:[0,1,0],z:[x,0,z]};G.box(M,.60,.050,.035,C);for(let i=0;i<5;i++)G.box(M,.056,.034,.008,i%2?BC.k:BC.h,-.22+i*.11,0,.020,0);return l;};
  const m0=mouth(y0,0,-1),m1=mouth(y1,...d);
  /* where it goes through a floor */for(const y of ctx?.floors||[])if(y>.4&&y<top-.3){G.box(F,.80,.085,.80,BC.d,0,y-.02,0);for(const[x,z]of Q)for(let i=0;i<7;i++)G.box(F,x?.010:.056,.030,x?.056:.010,i%2?BC.k:BC.h,x*.402+(x?0:-.33+i*.11),y+.006,z*.402+(x?-.33+i*.11:0),0);}
  G.into(g);const add=geo=>{const m=new THREE.Mesh(geo,beltRubber('fbelt'));m.userData.own=1;m.receiveShadow=true;g.add(m);};for(const l of[m0,m1]){/* the rubber runs the right way: in at one, out at the other */const out=(l===m1)!==!!rec.dn;add(beltStrip(out?l:laneOf(l.p.slice().reverse())));}
  /* the two running chains */{const P=[],U=[],N=[],I=[];for(const s of[-1,1]){const k=P.length/3,a=y0-.05,c=y1+.30;for(const[y,z]of[[a,-.09],[a,.09],[c,.09],[c,-.09]]){P.push(s*.238,y,z);N.push(-s,0,0);U.push(z<0?.2:.8,(rec.dn?-1:1)*(y-a)/BELT_REP);}I.push(k,k+1,k+2,k,k+2,k+3);}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);add(q);}}
/* ---- the container ---- */
function bufModel(g){const G=new BeltGeo(),F=BW0,C=0x3f7fb0,C2=0x356c98,W=1.86,H=1.42;G.box(F,W+.06,.10,W+.06,BC.g,0,.05,0);G.box(F,W-.10,H-.16,W-.10,BC.d,0,H/2+.04,0,0);
  for(const x of[-1,1])for(const z of[-1,1]){G.box(F,.13,H,.13,BC.r,x*(W/2-.05),H/2+.04,z*(W/2-.05));for(const y of[.10,H])G.box(F,.17,.12,.17,BC.d,x*(W/2-.05),y,z*(W/2-.05));}
  for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){const B={o:[x*(W/2-.06),0,z*(W/2-.06)],x:[z,0,-x],y:[0,1,0],z:[x,0,z]};/* ribbed walls round the mouth */for(let i=0;i<13;i++){const u=-.78+i*.13,mid=Math.abs(u)<.36;const y0=mid?.72:.12,y1=H-.02;G.box(B,.085,y1-y0,.075,i%2?C:C2,u,(y0+y1)/2,0,i%2);}
    G.box(B,W-.10,.09,.11,BC.r,0,H+.01,0);G.box(B,.76,.055,.12,BC.h,0,.71,.02);for(const s of[-1,1])G.box(B,.055,.62,.12,BC.h,s*.36,.42,.02);G.box(B,.66,.54,.02,0x141519,0,.40,-.02,0);for(let i=0;i<7;i++)G.box(B,.086,.24,.012,i%2?0x3a3c43:0x2f3137,-.27+i*.09,.57,.02,0);G.box(B,.60,.035,.16,BC.l,0,.235,.03);for(let i=0;i<6;i++)G.box(B,.056,.030,.010,i%2?BC.k:BC.h,-.27+i*.108,.71,.083,0);}
  G.box(F,W-.04,.06,W-.04,C,0,H+.05,0);for(let i=0;i<9;i++)G.box(F,W-.16,.035,.09,C2,0,H+.09,-.76+i*.19);G.box(F,.9,.05,.9,BC.g,0,H+.115,0);G.box(F,.74,.02,.74,0x17181c,0,H+.135,0,0);for(let i=-2;i<=2;i++)G.box(F,.03,.03,.74,BC.r,i*.148,H+.14,0,0);/* the grid you drop things through */
  G.into(g,.013);const L=[];/* how full: eight lights by the mouth, on every side */for(let i=0;i<8;i++){const K=new BeltGeo();for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])K.box({o:[x*(W/2-.012),0,z*(W/2-.012)],x:[z,0,-x],y:[0,1,0],z:[x,0,z]},.095,.075,.02,0xffffff,.60,.30+i*.115,0,0);const m=new THREE.Mesh(K.geo(),new THREE.MeshBasicMaterial({color:0x222326,toneMapped:false}));m.userData.own=1;g.add(m);L.push(m);}return{full:L};}
/* ================= the pieces ================= */
function beltItem(id,name,price,kind,o={}){return{id,name,cat:'home',th:'earth',price,skill:'f6',fac:kind,quarter:1,...o,make(rec){const g=new THREE.Group(),r=rec&&rec.type?rec:{...(rec||{}),type:id};let P=null;const build=()=>{for(const c of[...g.children]){g.remove(c);c.traverse(m=>{if(m.isMesh&&m.userData.own){m.geometry.dispose();if(m.material.map&&m.material.map===P?.tx)m.material.map.dispose();}});}
      let ctx=null;try{ctx=beltCtx(r);}catch(e){}g.userData.csig=ctx?.sig||'';P=null;if(facHubs[kind])P=hubModel(g,r,kind);else if(kind==='lift')liftModel(g,r,ctx);else if(kind==='buf')P=bufModel(g);else beltRunModel(g,r,ctx);g.userData.hull=null;g.userData.hullSig=null;};
    build();g.userData.build=build;g.userData.facG=1;if(rec)FAC_OBJ.set(rec,g);
    if(P||facHubs[kind]||kind==='buf')g.userData.anim=t=>{const R=rec&&FAC_RT_BY.get(rec);if(!P)return;if(P.arr)P.arr.forEach((m,i)=>{const k=Math.max(0,Math.min(1,(R?.lit?.[i]||0)/.4));m.material.color.setRGB(.10+k*.18,.105+k*1.1,.12+k*.25);});
      if(P.full){const n=R?Math.ceil((R.q||[]).length/FAC_BUF*8):0;P.full.forEach((m,i)=>m.material.color.setHex(i<n?(n===8?0xff6a4a:i>5?0xffc23a:0x6dff8a):0x26282d));}if(P.cv&&R)meterDraw(P,R.rate||0);};
    return g;}};}
const FAC_BUF=200;
{const L=[beltItem('fbelt','Conveyor belt',20,'line',{line:1,over:1}),beltItem('fbelt2','Fast belt',40,'line',{line:1,over:1}),beltItem('fbelt3','Express belt',80,'line',{line:1,over:1}),
   beltItem('fturnl','Belt turn (left)',25,'l',{hide:1,over:1}),beltItem('fturnr','Belt turn (right)',25,'r',{hide:1,over:1}),beltItem('frampu','Belt ramp',60,'u'),beltItem('frampd','Belt ramp',60,'d',{hide:1}),
   beltItem('flift','Belt lift',250,'lift'),beltItem('fsplit2','Splitter (2 ways)',60,'s2'),beltItem('fsplit3','Splitter (3 ways)',80,'s3'),beltItem('fsmart','Smart splitter',260,'smart'),beltItem('fmerge','Merger',80,'merge'),
   beltItem('fmeter','Belt counter',120,'meter'),beltItem('fbuffer','Container',400,'buf')];
 for(const x of L){const o=ITEM_BY[x.id];if(o){if(o.model)delete o.model;Object.assign(o,x);}else{ITEMS.push(x);ITEM_BY[x.id]=x;}}
 const all=['fbelt','fbelt2','fbelt3','frampu','flift','fsplit2','fsplit3','fsmart','fmerge','fmeter','floader','fbuffer','fsell','fstore'],N=SKILL_BY.f6;N.items=all;N.desc='Belts in three speeds, ramps and lifts, splitters, mergers, a counter, a Loader, a Container, a Sell box and a Storage box';
 const B=BROOMS.factory.find(b=>b[0]==='flogi');if(B){B[1]='Belts';B[2]=all.slice(0,10);BROOMS.factory.splice(BROOMS.factory.indexOf(B)+1,0,['fmach','Machines on belts',['floader','fbuffer','fsell','fstore','ffab','fcomb']]);}
 for(const k of['fbelt','fbelt2','fbelt3','fturnl','fturnr','frampu','frampd'])HULL_NO.add(k);
 setTimeout(()=>{for(const x of L)try{iconFor(ITEM_BY[x.id]);}catch(e){}try{renderTray();}catch(e){}},0);}

/* ================= where things are ================= */
/* a point of the thing's own frame in its lot: [x, y in metres along the lot, height over the lot's plane] */
const facBaseY=rec=>lotY(rec);
function facLot(rec,x,y,z,c=itemC(rec),b=facBaseY(rec)){const r=(rec.rot||0)*Math.PI/2,cs=Math.cos(r),sn=Math.sin(r);return[c[0]*T+x*cs+z*sn,c[1]*T+z*cs-x*sn,b+y];}
function facDir(rec,x,z){const r=(rec.rot||0)*Math.PI/2,cs=Math.cos(r),sn=Math.sin(r);return[x*cs+z*sn,z*cs-x*sn];}
/* how tall a thing is (from its model, once per kind, size and style) */
var FAC_TOPS={};function facTall(rec){const d=ITEM_BY[rec.type];if(!d)return 1;if(d.stairs)return 3;if(d.fac==='lift')return beltBase(rec)+liftH(rec)+.9;const ls=rec.lk&&rec.lk.s||'',k=rec.type+(rec.sz||1)+ls;if(FAC_TOPS[k])return FAC_TOPS[k];let o=null;for(const[q,r]of Object.entries(state.items))if(r.type===rec.type&&(r.sz||1)===(rec.sz||1)&&(r.lk&&r.lk.s||'')===ls&&objs.items.get(q)){o=objs.items.get(q);break;}
  let own=false;if(!o){try{o=d.make({type:rec.type,sz:rec.sz,lk:rec.lk});own=true;}catch(e){return 1;}}o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),B=new THREE.Box3(),Q=new THREE.Box3(),M=new THREE.Matrix4();let any=false;o.traverse(m=>{if(!m.isMesh||m.userData.ink||!m.geometry||!m.visible)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();B.union(Q.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv,m.matrixWorld)));any=true;});
  if(!any)return 1;const h=B.max.y;if(h>.05)FAC_TOPS[k]=h;return h;}
/* what a run has to know about where it stands: floors under its legs, walls it goes through */
function beltCtx(rec){const F=rec.lot&&LF.get(rec.lot);if(!F||rec.gx==null)return null;const def=ITEM_BY[rec.type],l=rec.l||0,b=lotY(rec),c=itemC(rec);
  if(def.fac==='lift'){const L=[],b0=b+beltBase(rec);for(let k=l+1;k<=l+6;k++){const y=k*WALL_H+.04-b;if(y<liftH(rec)+1&&state.floors[fk(rec.lot,Math.floor(c[0]),Math.floor(c[1]),k)])L.push(y);}return{floors:L,sig:L.join(',')+(rec.dn?'d':'')};}
  const S=beltShape(rec);if(!S.p.length)return{sig:'',under:()=>0};const W=[],P=S.p.map(p=>facLot(rec,p[0],p[1],p[2],c,b));
  for(const[k,w]of Object.entries(state.walls)){if(w.lot!==rec.lot||w.bp||isFence(w)&&0)continue;for(let i=0;i+2<P.length;i+=2){const A=P[i],B=P[i+2],y=(A[2]+B[2])/2;if(y<(w.l||0)*WALL_H||y>wallTop(w))continue;const[u0,s0]=wallLocal(w,A[0]/T,A[1]/T),[u1,s1]=wallLocal(w,B[0]/T,B[1]/T);if(s0*s1>0||s0===s1)continue;const t=s0/(s0-s1),u=u0+(u1-u0)*t;if(u<-.001||u>1.001||doorGap(k,u,T*wallLen(w),.2)&&y-(w.l||0)*WALL_H<1.7)continue;
      const D=WALL_DIR[w.d],n=wallLen(w),wx=D[0]/n,wy=D[1]/n,q=facDir({rot:-(rec.rot||0)},wx,wy),a=laneAt(S.lane,S.lane.c[i+1],{}),h=Math.hypot(a.tx,a.tz)||1,fx=a.tz/h,fz=-a.tx/h;/* turn the frame so it lies in the wall */let an=Math.atan2(q[0]*a.tx/h+q[1]*a.tz/h,q[0]*fx+q[1]*fz);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;W.push([S.lane.c[i]+(S.lane.c[i+2]-S.lane.c[i])*t,an]);break;}}
  const others=[];for(const[k,r]of Object.entries(state.items)){if(r===rec||r.lot!==rec.lot||(r.l||0)!==l||r.y)continue;const d=ITEM_BY[r.type];if(!d||d.pipe||d.wall)continue;if(d.line||facBeltish(d.fac)){if(r.bid&&r.bid===rec.bid)continue;const bb=lotY(r),cc=itemC(r);others.push({P:beltShape(r).p.filter((_,i)=>i%3===0).map(p=>facLot(r,p[0],p[1],p[2],cc,bb))});}else if(!d.over)others.push({f:footRect(r),y:lotY(r)});}
  let sg='';const under=(x,z,y)=>{const q=facLot(rec,x,y,z,c,b);let r=0;for(const o of others){if(o.P){for(const p of o.P)if(p[2]<q[2]-.2&&Math.abs(p[0]-q[0])<.5&&Math.abs(p[1]-q[1])<.5&&Math.hypot(p[0]-q[0],p[1]-q[1])<.52)return null;}else if(q[0]>o.f.x0*T-.12&&q[0]<o.f.x1*T+.12&&q[1]>o.f.y0*T-.12&&q[1]<o.f.y1*T+.12)return null;}
    const i=cl(Math.floor(q[0]/T),0,F.w-1),j=cl(Math.floor(q[1]/T),0,F.h-1);r=lotY({lot:rec.lot,l,i,j,type:rec.type})-b;return r;};
  /* a short name for all of it: when it changes, the run is drawn again */const n=Math.max(1,Math.ceil(S.L/.67));for(let i=0;i<=n;i++){const p=laneAt(S.lane,S.L*i/n,{}),u=under(p.x,p.z,p.y);sg+=u==null?'x':Math.round(u*20);}
  const N=FAC_RT_BY.get(rec)?.N,to=N&&N.rec===rec&&N.belt&&N.lanes[0]?.to,lip=!!(to&&to.at!=null&&!to.fall);
  return{under,walls:W,lip,sig:W.map(w=>w.map(v=>v.toFixed(2))).join(';')+'|'+sg+(rec.dn?'d':'')+(lip?'l':'')};}

/* ================= the map of it all ================= */
function facMake(k,rec,kind){const f=footRect(rec),R0=FAC.rt.get(k),R=R0||{items:[],inv:{},q:[],busy:0,out:0,cool:0,emit:0,rr:0,pend:{},hist:[]};R.rec=rec;FAC.rt.set(k,R);FAC_RT_BY.set(rec,R);FAC.eat=FAC.eat.filter(f=>f.k!==k);
  const N={k,rec,kind,lot:rec.lot,l:rec.l||0,R,b:lotY(rec),c:itemC(rec),r:((Math.round(rec.rot||0)%4)+4)%4,rect:[f.x0*T,f.y0*T,f.x1*T,f.y1*T],lanes:[],ins:[],outs:[],outB:[],fed:0};
  const lane=(l,v=.85,gap=FAC_GAP)=>{const q={p:l.p,c:l.c,L:l.L,N,v,gap,items:[],to:null,i:N.lanes.length,G:null};N.lanes.push(q);return q;},port=(l,end)=>{const s=end?l.L:0,a=laneAt(l,s,{}),p=facLot(rec,a.x,a.y,a.z,N.c,N.b),h=Math.hypot(a.tx,a.tz)||1,d=facDir(rec,a.tx/h,a.tz/h);return{l,N,x:p[0],y:p[1],h:p[2],dx:d[0],dy:d[1],end};};
  if(facBeltish(kind)){const S=beltShape(rec);if(S.lane&&S.L>.05){N.belt=1;const l=lane(S.lane,(BELT_T[rec.type]||BELT_T.fbelt).v);N.ins.push(port(l,0));N.outs.push(port(l,1));}}
  else if(kind==='lift'){N.lift=1;const l=lane(liftLane(rec),.95,FAC_GAPL);l.up=1;N.ins.push(port(l,0));N.outs.push(port(l,1));}
  else if(facHubs[kind]){N.hub=1;const H=hubLanes(kind,beltBase(rec),rec.wy);N.inL=H.in.map(l=>lane(l,1.7));N.outL=H.out.map(l=>lane(l,1.7));for(const l of N.inL)N.ins.push(port(l,0));for(const l of kind==='meter'?N.inL:N.outL)N.outs.push(port(l,1));}
  else{N.mach=1;N.top=facTall(rec);if(kind==='comb'){const m=[1,3].map(q=>FAC_D[(N.r+q)%4]),cx=N.c[0]*T,cy=N.c[1]*T;N.mouth=m.map(d=>[cx+d[0]*(N.rect[2]-N.rect[0])/2,cy+d[1]*(N.rect[3]-N.rect[1])/2]);}}
  R.N=N;return N;}
/* carry over what was on it (after building, undo, or from the save) */
function facCargoIn(N,C){for(const[i,t,d]of C.i||[]){const l=N.lanes[i];if(l&&d<=l.L+.01&&FAC_GOODS[t])l.items.push({t,d});else facBack(t,1);}for(const l of N.lanes)l.items.sort((a,b)=>b.d-a.d);N.R.inv={...(C.v||{})};N.R.q=[...(C.q||[])];N.R.out=C.o||0;N.R.made=C.m;}
function facCargoOut(N){const c={i:[]};for(const l of N.lanes)for(const x of l.items)c.i.push([l.i,x.t,Math.round(x.d*100)/100]);if(!c.i.length)delete c.i;const R=N.R;if(Object.values(R.inv||{}).some(v=>v))c.v=R.inv;if(R.q&&R.q.length)c.q=R.q;if(R.out){c.o=R.out;c.m=R.made;}return Object.keys(c).length?c:null;}
function facBack(t,n){if(!t||!n||!FAC_GOODS[t]||!profile)return;profile.res[t]=Math.min(STACK_MAX,(profile.res[t]||0)+n);FAC.dirtyProf=1;}
function facBackAll(C){if(!C)return;for(const[,t]of C.i||[])facBack(t,1);for(const[t,n]of Object.entries(C.v||{}))facBack(t,n);for(const t of C.q||[])facBack(t,1);if(C.o)facBack(C.m,C.o);}
function facSave(){if(FAC.world==null||!profile)return;const A=profile.facCargo||(profile.facCargo={}),D={};for(const f of FAC.fall)facBack(f.t,1);FAC.fall.length=0;for(const N of FAC.nodes.values()){N.R.pend={};const c=facCargoOut(N);if(c)D[N.k]=c;}if(Object.keys(D).length)A[FAC.world]=D;else delete A[FAC.world];}
function facIndex(){if(!state||!state.items||!profile)return;const w=here();let from=null;
  if(FAC.prof&&FAC.prof!==profile){/* another save was put in: what's on the belts comes from there */FAC.nodes.clear();FAC.rt.clear();FAC.fall.length=0;FAC.world=null;}FAC.prof=profile;
  if(FAC.world!==w){/* another world: its own cargo comes out, the old one's is put away */if(FAC.world!=null&&FAC.nodes.size)facSave();FAC.nodes.clear();FAC.rt.clear();FAC.world=w;from=(profile.facCargo||{})[w]||{};}
  const old=FAC.nodes,had=new Map();if(!from)for(const N of old.values())had.set(N.k,facCargoOut(N));FAC.nodes=new Map();FAC.lanes=[];const lots=new Map();
  for(const[k,rec]of Object.entries(state.items)){const d=ITEM_BY[rec.type];if(!d||rec.bp||!rec.lot||rec.y||!LF.get(rec.lot))continue;const kind=d.fac||(d.id==='mdrill'||d.id==='mexcav'?'drill':null);if(!kind)continue;
    const N=facMake(k,rec,kind);FAC.nodes.set(k,N);N.R.inv={};N.R.q=[];N.R.out=0;const C=from?from[k]:had.get(k);if(C)facCargoIn(N,C);had.delete(k);if(from)delete from[k];if(!lots.has(rec.lot))lots.set(rec.lot,[]);lots.get(rec.lot).push(N);}
  for(const C of had.values())facBackAll(C);if(from)for(const k in from)facBackAll(from[k]);for(const k of[...FAC.rt.keys()])if(!FAC.nodes.has(k))FAC.rt.delete(k);
  for(const f of FAC.fall){f.N=f.N&&FAC.nodes.get(f.N.k);if(f.l){const n=FAC.nodes.get(f.l.N.k);f.l=n&&n.lanes[f.l.i];}}
  /* ramps and lifts turn to the way they're fed */for(let pass=0;pass<4;pass++){let ch=false;for(const Ns of lots.values())for(const N of Ns){if(N.kind!=='u'&&N.kind!=='lift')continue;const I=N.ins[0],O=N.outs[0];if(!I||!O)continue;
      const meets=(p,q,rev)=>Math.hypot(p.x-q.x,p.y-q.y)<.24&&Math.abs(p.h-q.h)<.2,score=(p,want)=>{let s=0;for(const M of Ns){if(M===N)continue;for(const q of M.outs)if(meets(p,q)){const f=M.kind!=='u'&&M.kind!=='lift';s+=want==='in'?(f?2:1):-(f?2:1);}for(const q of M.ins)if(meets(p,q)){const f=M.kind!=='u'&&M.kind!=='lift';s+=want==='out'?(f?2:1):-(f?2:1);}}return s;};
      if(score(I,'in')+score(O,'out')<0){if(N.rec.dn)delete N.rec.dn;else N.rec.dn=1;const c=facCargoOut(N),M=facMake(N.k,N.rec,N.kind);Object.assign(N,{lanes:M.lanes,ins:M.ins,outs:M.outs});for(const l of N.lanes)l.N=N;for(const p of[...N.ins,...N.outs])p.N=N;if(c){for(const x of c.i||[])x[2]=Math.max(0,N.lanes[0].L-x[2]);facCargoIn(N,c);}ch=true;}}if(!ch)break;}
  /* what each end leads to */FAC.fed=new Set();FAC.ports=[];for(const[lot,Ns]of lots){const cell=new Map(),ck=(x,y)=>Math.round(x*2)+','+Math.round(y*2);for(const N of Ns)for(const p of N.ins){p.from=null;const k=ck(p.x,p.y);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(p);}const mach=Ns.filter(N=>N.mach),run=Ns.filter(N=>N.belt);
    for(const N of Ns){for(const l of N.lanes)FAC.lanes.push(l);for(const p of N.outs){p.lot=lot;const l=p.l;l.to=null;let best=null,bd=.22;const cx=Math.round(p.x*2),cy=Math.round(p.y*2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cell.get((cx+a)+','+(cy+b))||[]){if(Math.abs(q.h-p.h)>.2||q.dx*p.dx+q.dy*p.dy<-.3||q.from)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q;}}
        if(best){best.from=l;l.to={lane:best.l};p.on=1;continue;}
        const X=p.x+p.dx*.15,Y=p.y+p.dy*.15,X2=p.x-p.dx*.12,Y2=p.y-p.dy*.12;for(const M of mach){if(M.l!==N.l&&M.b>p.h)continue;const r=M.rect,inn=(x,y)=>x>r[0]-.04&&x<r[2]+.04&&y>r[1]-.04&&y<r[3]+.04;if(!inn(X,Y)&&!inn(X2,Y2))continue;const h=p.h-FAC_Y-M.b;if(M.kind==='drill')continue;
          if(Math.abs(h)<.3){if(M.kind==='comb'&&!M.mouth.some(m=>Math.hypot(m[0]-p.x,m[1]-p.y)<.36))continue;l.to={node:M};M.fed=1;p.on=1;break;}
          if(h>0&&p.h-.1>M.b+(facMakes(M.kind)?M.top-.35:Math.min(M.top-.35,.5))){const g=l.to&&l.to.node?l.to.node:null;if(g&&g.b+g.top>M.b+M.top)continue;/* the nearest one below */l.to={node:M,fall:p.h-Math.min(p.h-.15,M.b+M.top*.82)};M.fed=1;p.on=1;}}
        if(l.to)continue;
        /* into the side of a belt, or down onto one */let sd=1e9;for(const M of run){if(M===N&&N.lanes[0].L<1.5)continue;const q=M.lanes[0];for(let i=0;i<q.p.length;i+=2){const a=facLot(M.rec,...q.p[i],M.c,M.b),dh=p.h-a[2],d=Math.hypot(a[0]-p.x,a[1]-p.y);if(M===N&&q.c[i]>q.L-1.2)continue;const side=Math.abs(dh)<.2&&d<.40,drop=dh>.3&&d<.26;if(!side&&!drop)continue;const s=drop?d+dh*3+1:d;if(s<sd){sd=s;l.to=drop?{lane:q,at:q.c[i],fall:dh}:{lane:q,at:q.c[i]};p.on=1;}}}
      }}
    for(const N of Ns)for(const p of N.ins){p.lot=lot;if(p.from){p.on=1;continue;}/* fed by the machine it starts at */const X=p.x-p.dx*.15,Y=p.y-p.dy*.15;for(const M of mach){const r=M.rect;if(X>r[0]-.04&&X<r[2]+.04&&Y>r[1]-.04&&Y<r[3]+.04&&Math.abs(p.h-FAC_Y-M.b)<.3&&(facMakes(M.kind)||M.kind==='loader'||M.kind==='buf'||M.kind==='drill')){M.outB.push(p.l);p.on=1;p.src=M;if(M.kind==='drill')FAC.fed.add(M.k);break;}}}
    for(const N of Ns)for(const p of[...N.ins,...N.outs])FAC.ports.push(p);}
  /* downstream first, so a full line moves as one */const seen=new Set(),out=[];const go=l=>{const st=[[l,0]];while(st.length){const q=st[st.length-1];if(q[1]===0){if(seen.has(q[0])){st.pop();continue;}seen.add(q[0]);q[1]=1;const n=q[0].to&&q[0].to.lane?[q[0].to.lane]:q[0].N.hub&&q[0].N.outL.length&&q[0].N.inL.includes(q[0])?q[0].N.outL:[];for(const m of n)if(!seen.has(m))st.push([m,0]);}else{out.push(q[0]);st.pop();}}};for(const l of FAC.lanes)go(l);FAC.lanes=out;
  /* runs whose legs or wall frames changed are drawn again */for(const N of FAC.nodes.values()){if(!N.belt&&!N.lift)continue;const o=objs.items.get(N.k);if(!o||!o.userData.build||o.userData.csig==null)continue;let s='';try{s=beltCtx(N.rec)?.sig||'';}catch(e){}if(s!==o.userData.csig)o.userData.build();}}
/* does the drill (or excavator) at key send its stone down a belt? autoHarvest then leaves its stone out of your inventory */
function facFed(k){return!!FAC.fed&&FAC.fed.has(k);}

/* ================= running ================= */
const facRoom=(l,d=0)=>{const q=l.items[l.items.length-1];return!q||q.d-d>=l.gap-.002;};
/* room beside a belt at s metres: the one ahead has gone by, the one behind can wait */
const facRoomAt=(l,s)=>l.items.every(q=>q.d>=s?q.d-s>=l.gap*.92:s-q.d>=l.gap*.5);
/* a place on a lane in the world */
const _fo=new V3(),_fo2=new V3();function facAt(l,s,v){const o=objs.items.get(l.N.k),a=laneAt(l,s);v.set(a.x,a.y,a.z);return o?v.applyMatrix4(o.matrixWorld):v;}
/* x has just come onto lane m: it was drawn at world point p, and slides over from there (T s, with a little hop of h m) */
const FHOP=.3;function facHop(x,m,p,T=FHOP,h=0){const q=facAt(m,x.d,_fo2);if(p.distanceToSquared(q)<1.6)x.o={x:p.x-q.x,y:p.y-q.y,z:p.z-q.z,t:0,T,h};return x;}
/* the machine M swallows t: it slides in from the end of lane l */
function facEat(l,t){const e=laneAt(l,l.L,{});FAC.eat.push({t,k:l.N.k,e:[e.x,e.y,e.z],d:[e.tx,e.ty,e.tz],v:Math.max(.6,Math.min(2,l.v)),a:0,T:.42/Math.max(.6,Math.min(2,l.v))});}
function facPut(l,t,d){const x={t,d};let i=l.items.length;while(i&&l.items[i-1].d<d)i--;l.items.splice(i,0,x);return x;}
/* would machine M take one of t? do: it does */
function facTake(M,t,does,f=1){const R=M.R,p=R.pend[t]||0;let all=0;for(const k in R.pend)all+=R.pend[k];if(does&&!f){/* it was promised a place when it began to fall */R.pend[t]=Math.max(0,p-1);}
  if(facMakes(M.kind)){const n=facRec(M.kind,M.rec).need[t];if(does&&!f){R.inv[t]=(R.inv[t]||0)+1;return true;}if(!n||(R.inv[t]||0)+p>=n*3)return false;if(does)R.inv[t]=(R.inv[t]||0)+1;return true;}
  if(M.kind==='sell'){if(does){const v=FAC_GOODS[t]?.w||itemWorth(t);state.credits+=v;FAC.gain.set(M.k,(FAC.gain.get(M.k)||0)+v);FAC.dirtySave=1;}return true;}
  if(M.kind==='store'||M.kind==='loader'&&!M.outB.length){if(does){facBack(t,1);R.blink=.25;}return true;}
  if(M.kind==='buf'||M.kind==='loader'){if(!f&&does||R.q.length+all<(M.kind==='buf'?FAC_BUF:16)){if(does){R.q.push(t);R.blink=.25;}return true;}return false;}
  return false;}
/* a smart splitter's choice for t: the ways it may go now, best first */
function facWays(N,t){const L=N.outL,live=L.map((l,i)=>i).filter(i=>L[i].to),A=live.length?live:L.map((_,i)=>i);if(N.kind!=='smart')return[A];const f=i=>(N.rec.fl||[])[i]||'any',own=A.filter(i=>f(i)===t),any=A.filter(i=>f(i)==='any');const a=own.length?[...own,...any]:[...any,...A.filter(i=>f(i)==='rest')];return[a,A.filter(i=>f(i)==='over')];}
function facHand(l,x,over){/* x stands at the end of l: true if it went on */const N=l.N;
  if(N.hub&&N.inL.includes(l)&&N.outL.length){if(N.kind==='merge'){/* in turn, or the chosen side first */const o=N.outL[0];if(!facRoom(o,over))return false;const w=N.inL.filter(q=>q.items[0]&&q.items[0].d>=q.L-.03),pr=N.rec.pr;if(w.length>1){let best;if(pr!=null&&w.includes(N.inL[pr]))best=N.inL[pr];else best=w.reduce((a,b)=>(a.G||0)<=(b.G||0)?a:b);if(best!==l)return false;}l.G=++N.R.rr;(N.R.lit||(N.R.lit=[0,0,0]))[l.i]=.6;facPut(o,x.t,over);return true;}
    for(const W of facWays(N,x.t)){const n=W.length;for(let k=0;k<n;k++){const i=W[(N.R.rr+k)%n],o=N.outL[i];if(facRoom(o,over)){N.R.rr=(N.R.rr+k+1)%n;facPut(o,x.t,over);(N.R.lit||(N.R.lit=[0,0,0]))[i]=.8;return true;}}}return false;}
  const to=l.to;if(!to)return false;if(N.kind==='meter')N.cnt=1;
  if(to.fall){if(to.node?!facTake(to.node,x.t,false):!facRoomAt(to.lane,to.at)||FAC.fall.some(f=>f.l===to.lane&&Math.abs(f.at-to.at)<.4))return false;if(to.node)to.node.R.pend[x.t]=(to.node.R.pend[x.t]||0)+1;const e=laneAt(l,l.L,{});FAC.fall.push({t:x.t,N:to.node,l:to.lane,at:to.at,h:to.fall,T:Math.sqrt(2*to.fall/7),a:0,from:N.k,e:[e.x,e.y,e.z],d:[e.tx,e.tz],v:Math.min(1.1,l.v*.6)});return true;}
  if(to.node){if(!facTake(to.node,x.t,true))return false;facEat(l,x.t);return true;}
  if(to.at!=null){if(!facRoomAt(to.lane,to.at))return false;const p=facAt(l,l.L,_fo);facHop(facPut(to.lane,x.t,to.at),to.lane,p,FHOP,.075);return true;}
  if(!facRoom(to.lane,over))return false;{const y=facPut(to.lane,x.t,over);if(x.o){y.o=x.o;}else if(N.lift||to.lane.N.lift||N.mach);else{const p=facAt(l,l.L,_fo);if(p.distanceToSquared(facAt(to.lane,0,_fo2))>.0009)facHop(y,to.lane,p,.2);}}return true;}
function facStep(dt){
  for(const l of FAC.lanes){const it=l.items,v=l.v*dt;for(let i=0;i<it.length;i++){const x=it[i];
      if(i){x.d=Math.max(x.d,Math.min(x.d+v,it[i-1].d-l.gap));continue;}
      let lim=l.to||l.N.hub&&l.N.outL.length&&l.N.inL.includes(l)?l.L+v:l.L-.10;const n=l.to&&l.to.lane&&l.to.at==null&&l.to.lane.items;if(n&&n.length)lim=Math.min(lim,l.L+n[n.length-1].d-Math.max(l.gap,l.to.lane.gap));
      const d=x.d+v;x.d=Math.max(x.d,Math.min(d,lim));if(x.d>=l.L-1e-6){if(l.N.kind==='meter')l.N.pass=x.t;if(facHand(l,x,Math.min(x.d-l.L,.3))){it.shift();i--;if(l.N.kind==='meter')l.N.R.hist.push(FAC.clock);}else x.d=Math.min(x.d,l.L);}}}
  for(const N of FAC.nodes.values()){const R=N.R;if(R.lit)for(let i=0;i<3;i++)R.lit[i]=Math.max(0,(R.lit[i]||0)-dt);if(R.blink>0)R.blink-=dt;if(N.kind==='meter'){while(R.hist.length&&FAC.clock-R.hist[0]>20)R.hist.shift();const s=Math.min(20,Math.max(4,FAC.clock-(R.t0??(R.t0=FAC.clock))));R.rate=Math.round(R.hist.length*60/s);continue;}if(!N.mach)continue;
    const give=t=>{const n=N.outB.length;for(let k=0;k<n;k++){const l=N.outB[(R.rr+k)%n];if(facRoom(l)){R.rr=(R.rr+k+1)%n;const x=facPut(l,t,0),a=laneAt(l,0,{}),o=objs.items.get(l.N.k);if(o){_fo.set(a.x-a.tx*.36,a.y-a.ty*.36,a.z-a.tz*.36).applyMatrix4(o.matrixWorld);facHop(x,l,_fo,.36/l.v);}return l;}}return null;};
    if(facMakes(N.kind)){const rc=facRec(N.kind,N.rec);if(R.busy>0){R.busy-=dt;if(R.busy<=0){R.busy=0;R.out+=rc.n;R.made=rc.id;}}else if((!R.out||R.made===rc.id)&&R.out+rc.n<=FAC_OUT_MAX&&Object.entries(rc.need).every(([k,v])=>(R.inv[k]||0)>=v)){for(const[k,v]of Object.entries(rc.need))R.inv[k]-=v;R.busy=rc.time;}
      R.cool-=dt;if(R.out>0&&R.cool<=0&&give(R.made||rc.id)){R.out--;R.cool=.35;}continue;}
    if(N.kind==='buf'){R.emit-=dt;if(R.q.length&&R.emit<=0&&N.outB.length){if(give(R.q[0]))R.q.shift();R.emit=.02;}continue;}
    if(N.kind==='drill'||N.kind==='loader'){R.emit-=dt;if(R.emit>0||!N.outB.length)continue;
      if(N.kind==='drill'){if(give('stone'))R.emit=N.rec.type==='mexcav'?2:4;}
      else if(R.q.length||N.fed){if(R.q.length&&give(R.q[0])){R.q.shift();R.blink=.25;}}
      else{const res=N.rec.res||'stone';if((profile.res[res]||0)>=1){const l=give(res);if(l){profile.res[res]--;FAC.dirtyProf=1;R.blink=.25;R.emit=.85/l.v;}}else R.emit=1;}}}
  for(const l of FAC.lanes)for(const x of l.items)if(x.o&&(x.o.t+=dt)>=x.o.T)x.o=null;for(let i=FAC.eat.length-1;i>=0;i--)if((FAC.eat[i].a+=dt)>=FAC.eat[i].T)FAC.eat.splice(i,1);
  for(let i=FAC.fall.length-1;i>=0;i--){const f=FAC.fall[i];f.a+=dt;if(f.a<f.T)continue;FAC.fall.splice(i,1);if(f.N){facTake(f.N,f.t,true,0);facThunk(f);}else if(f.l){if(f.l.items.every(q=>Math.abs(q.d-f.at)>.02)){const o=objs.items.get(f.from),x=facPut(f.l,f.t,f.at);if(o)facHop(x,f.l,_fo.set(f.e[0]+f.d[0]*f.v*f.T,f.e[1]-3.5*f.T*f.T,f.e[2]+f.d[1]*f.v*f.T).applyMatrix4(o.matrixWorld),.22,.05);}else facBack(f.t,1);facThunk(f);}else facBack(f.t,1);}}
var FTH=0;function facThunk(f){const o=objs.items.get(f.N?f.N.k:f.l.N.k);if(!o||FAC.clock-FTH<.09)return;const k=hearK(o.getWorldPosition(new V3()),9);if(k>.03){FTH=FAC.clock;try{sample('impact-light-soft',{g:.30*k,rate:.9+.4*Math.random()});}catch(e){}}}
FAC.clock=0;
function facTick(dt){if(!state||!profile)return;FAC.clock+=dt;FAC.idx-=dt;if(FAC.dirty||FAC.idx<=0||FAC.st!==state||FAC.world!==here()){FAC.dirty=false;FAC.idx=2;FAC.st=state;try{facIndex();}catch(e){console.warn('facIndex',e);}}
  if(!FAC.nodes.size)return facDraw(0);/* small steps, so fast belts never jump over each other */for(let t=dt;t>1e-5;t-=.05)facStep(Math.min(t,.05));
  FAC.saveT-=dt;if(FAC.saveT<=0){FAC.saveT=2;for(const[k,v]of FAC.gain){const o=objs.items.get(k);if(o&&v)moneyPop(o,v);}if(FAC.gain.size){FAC.gain.clear();try{sfx('pick');}catch(e){}}
    if(FAC.dirtySave){FAC.dirtySave=0;try{commit();}catch(e){}}if(FAC.dirtyProf){FAC.dirtyProf=0;facKeep();saveProfile();try{renderInv();}catch(e){}}}
  facDraw(dt);beltRide(dt);beltHum(dt);}
{const t0=facTick;facTick=function(dt){t0(dt);beltArrows(FAC.clock);};}
/* the save's copy of what's on the belts, without touching what's falling */
function facKeep(){if(FAC.world==null)return;const A=profile.facCargo||(profile.facCargo={}),D={};for(const N of FAC.nodes.values()){const c=facCargoOut(N);if(c)D[N.k]=c;}for(const f of FAC.fall)if(f.N){const c=D[f.N.k]||(D[f.N.k]={});if(facMakes(f.N.kind))c.v={...(c.v||{}),[f.t]:((c.v||{})[f.t]||0)+1};else c.q=[...(c.q||[]),f.t];}if(Object.keys(D).length)A[FAC.world]=D;else delete A[FAC.world];}
{const a0=addObj,r0=removeObj;addObj=function(kind,...a){if(kind==='items'||kind==='walls')FAC.dirty=true;return a0(kind,...a);};removeObj=function(kind,...a){if(kind==='items'||kind==='walls')FAC.dirty=true;return r0(kind,...a);};const b0=rebuild;rebuild=function(...a){FAC.dirty=true;return b0(...a);};}

/* ================= drawing the cargo: one instanced mesh per kind of thing ================= */
const FAC_MAXI=900,_fz=new V3(),_fxx=new V3(),_fyy=new V3(),_fw=new V3();
function facInst(t){let M=FAC.inst[t];if(!M){const G=FAC_GOODS[t]||FAC_GOODS.stone,g=facGoodGeo(G.sh);g.computeBoundingBox();M=FAC.inst[t]=new THREE.InstancedMesh(g,new THREE.MeshToonMaterial({color:G.c}),FAC_MAXI);M.userData.lift=-g.boundingBox.min.y;M.frustumCulled=false;M.castShadow=true;M.count=0;const k=new THREE.InstancedMesh(facInkGeo(g),facInkMat(),FAC_MAXI);k.instanceMatrix=M.instanceMatrix;k.frustumCulled=false;k.count=0;k.userData.ink=1;k.raycast=()=>{};M.raycast=()=>{};M.userData.k=k;scene.add(M,k);}return M;}
/* an ink line round the things too */
function facInkGeo(g){const q=g.clone();for(const n in q.attributes)if(n!=='position'&&n!=='normal')q.deleteAttribute(n);smoothSeamNormals(q);return q;}
var FINK=null;function facInkMat(){return FINK||(FINK=new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'void main(){vec4 p=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);p.xyz+=n*.0065;gl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.012,.010,.016,1.);}'}));}
function facTrayMesh(){if(FAC.tray)return FAC.tray;const G=new BeltGeo(),F=BW0;G.box(F,.44,.022,.34,BC.l,0,-.012,0);G.box(F,.40,.008,.30,BC.d,0,.002,0,0);for(const s of[-1,1])G.box(F,.030,.060,.12,BC.h,s*.232,-.010,0);const m=FAC.tray=new THREE.InstancedMesh(G.geo(),machMetal(),400);m.frustumCulled=false;m.count=0;m.raycast=()=>{};scene.add(m);return m;}
function facDraw(dt){for(const k in BELT_M)BELT_M[k].map.offset.y=(BELT_M[k].map.offset.y-BELT_T[k].v*dt/BELT_REP)%1;
  const cnt={};let nt=0;const put=(t,p,z,y,lift)=>{const M=facInst(t),n=cnt[t]||0;if(n>=FAC_MAXI)return;cnt[t]=n+1;_fxx.crossVectors(y,z).normalize();_fyy.crossVectors(z,_fxx);_fm.makeBasis(_fxx,_fyy,z);_fp.copy(p).addScaledVector(_fyy,M.userData.lift+.004+(lift||0));_fm.setPosition(_fp);M.setMatrixAt(n,_fm);};
  const cp=camera.getWorldPosition(_fs.set(0,0,0));
  for(const N of FAC.nodes.values()){if(!N.lanes.length)continue;const o=objs.items.get(N.k);if(!o||!o.visible)continue;let any=false;for(const l of N.lanes)if(l.items.length){any=true;break;}if(!any)continue;const e=o.matrixWorld.elements,W=(x,y,z,v)=>v.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]),up=new V3(e[4],e[5],e[6]).normalize();if(o.matrixWorld.getMaxScaleOnAxis()>0&&new V3(e[12],e[13],e[14]).distanceTo(cp)>90)continue;
    for(const l of N.lanes)for(const x of l.items){const a=laneAt(l,Math.min(l.L,x.d));W(a.x,a.y,a.z,_fw);if(x.o){const q=x.o,k=Math.min(1,q.t/q.T),r=1-k*k*(3-2*k),j=q.h*Math.sin(Math.PI*k);_fw.x+=q.x*r+up.x*j;_fw.y+=q.y*r+up.y*j;_fw.z+=q.z*r+up.z*j;}if(l.up){/* upright on a tray */const d=N.rec.td||0,q=FTD[d%4],k=Math.min(1,Math.max(0,(a.y-FAC_Y-beltBase(N.rec))/liftH(N.rec)));let hx=q[0]*k*k,hz=(1-k)*(1-k)+q[1]*k*k;if(Math.hypot(hx,hz)<.2){hx=.7;hz=.7;}_fz.set(e[0]*hx+e[8]*hz,e[1]*hx+e[9]*hz,e[2]*hx+e[10]*hz).normalize();const in_=Math.hypot(a.x,a.z)<.16;if(in_){const M=facTrayMesh();if(nt<400){_fxx.crossVectors(up,_fz).normalize();_fm.makeBasis(_fxx,up,_fz);_fm.setPosition(_fw);M.setMatrixAt(nt++,_fm);}}put(x.t,_fw,_fz,up,in_?.006:0);}
        else{_fz.set(e[0]*a.tx+e[4]*a.ty+e[8]*a.tz,e[1]*a.tx+e[5]*a.ty+e[9]*a.tz,e[2]*a.tx+e[6]*a.ty+e[10]*a.tz).normalize();put(x.t,_fw,_fz,up,0);}}}
  for(const f of FAC.eat){const o=objs.items.get(f.k);if(!o||!o.visible)continue;const e=o.matrixWorld.elements,s=f.v*f.a,D=f.d;_fw.set(f.e[0]+D[0]*s,f.e[1]+D[1]*s,f.e[2]+D[2]*s).applyMatrix4(o.matrixWorld);_fz.set(e[0]*D[0]+e[4]*D[1]+e[8]*D[2],e[1]*D[0]+e[5]*D[1]+e[9]*D[2],e[2]*D[0]+e[6]*D[1]+e[10]*D[2]).normalize();put(f.t,_fw,_fz,new V3(e[4],e[5],e[6]).normalize(),0);}
  for(const f of FAC.fall){const o=objs.items.get(f.from);if(!o||!o.visible)continue;const k=f.a,e=o.matrixWorld.elements;_fw.set(f.e[0]+f.d[0]*f.v*k,f.e[1]-3.5*k*k,f.e[2]+f.d[1]*f.v*k).applyMatrix4(o.matrixWorld);const an=k*6;const up=new V3(e[4],e[5],e[6]),z=new V3(e[0]*f.d[0]+e[8]*f.d[1],e[1]*f.d[0]+e[9]*f.d[1],e[2]*f.d[0]+e[10]*f.d[1]).normalize();const z2=z.clone().multiplyScalar(Math.cos(an)).addScaledVector(up,-Math.sin(an)),u2=up.clone().multiplyScalar(Math.cos(an)).addScaledVector(z,Math.sin(an));put(f.t,_fw,z2,u2,0);}
  for(const[t,M]of Object.entries(FAC.inst)){M.count=M.userData.k.count=cnt[t]||0;if(M.count||M.userData.was)M.instanceMatrix.needsUpdate=true;M.userData.was=M.count;M.visible=M.userData.k.visible=M.count>0;}if(FAC.tray){FAC.tray.count=nt;FAC.tray.visible=nt>0;if(nt)FAC.tray.instanceMatrix.needsUpdate=true;}}

/* ================= you and the belts: stand on them and they carry you ================= */
function beltAt(F,id,d,y0,y1){/* the belts over this spot of a lot: f(node, metres along, height, sideways) */const out=[];for(const N of FAC.nodes.values()){if(!N.belt||N.lot!==id)continue;const l=N.lanes[0];if(!l)continue;if(!N.box){let a=1e9,b=-1e9,c=1e9,e=-1e9;N.Q=l.p.map(p=>{const q=facLot(N.rec,p[0],p[1],p[2],N.c,N.b);a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);e=Math.max(e,q[1]);return q;});N.box=[a-.6,b+.6,c-.6,e+.6];}
    const g=lotPlaneAt(F,d,N.b+FAC_Y);if(!g)continue;const x=g.gi*T,y=g.gj*T;if(x<N.box[0]||x>N.box[1]||y<N.box[2]||y>N.box[3])continue;let bi=-1,bd=.55;for(let i=0;i<N.Q.length;i++){const q=N.Q[i],k=Math.hypot(q[0]-x,q[1]-y);if(k<bd){bd=k;bi=i;}}if(bi>=0)out.push({N,l,s:l.c[bi],h:N.Q[bi][2],w:bd});}return out;}
function beltTops(F,id,d,out){for(const b of beltAt(F,id,d))if(b.w<.34){const g=lotPlaneAt(F,d,b.h);if(g)out.push({h:g.h,stair:false});}}
{const s0=lotSurfaces;lotSurfaces=function(d){const out=s0(d);if(FAC.nodes.size)for(const[id,F]of LF)if(insideLot(F,d,.3))beltTops(F,id,d,out);return out;};
 /* one up high at the height of your body is in your way; lower ones you step onto, higher ones you walk under */
 const b0=fpBlocked;fpBlocked=function(d,y=-1e9){const p=b0(d,y);if(p>0||y<-1e8||!FAC.nodes.size)return p;for(const[id,F]of LF){if(!insideLot(F,d,.5))continue;const A=lotAt(F,d,y);for(const b of beltAt(F,id,d))if(b.h-.09<A.H+1.62&&b.h>A.H+.44&&b.w<.5)return .505-b.w;}return p;};}
function beltRide(dt){if(!fp||!FAC.nodes.size||fp.inRocket||fp.sit||fp.swim||fp.fly||flight||fp.hs)return;const gh=fpGround(fp.p,fp.y,.2);if(fp.y>gh+.12)return;for(const[id,F]of LF){if(!insideLot(F,fp.p,.2))continue;const A=lotAt(F,fp.p,fp.y);for(const b of beltAt(F,id,fp.p))if(b.w<.34&&Math.abs(b.h-A.H)<.14){const a=laneAt(b.l,b.s,{}),h=Math.hypot(a.tx,a.tz)||1,q=facDir(b.N.rec,a.tx/h,a.tz/h),v=F.ex.clone().multiplyScalar(q[0]).addScaledVector(F.ez,q[1]);v.addScaledVector(fp.p,-v.dot(fp.p)).normalize().multiplyScalar(b.l.v*dt);const f=fp.f.clone();fpNudge(v);return;}}}
/* a soft rattle when you stand by a running belt */
var BHUM=0;function beltHum(dt){BHUM-=dt;if(BHUM>0||!fp||!FAC.nodes.size)return;BHUM=.42+Math.random()*.25;let best=0;for(const N of FAC.nodes.values()){if(!N.belt||!N.lanes[0]?.items.length)continue;const o=objs.items.get(N.k);if(!o)continue;const a=laneAt(N.lanes[0],Math.random()*N.lanes[0].L,{}),k=hearK(o.localToWorld(new V3(a.x,a.y,a.z)),5);if(k>best)best=k;}if(best>.05)try{sample('mechanical-latch-light',{g:.045*best,rate:.55+Math.random()*.3});}catch(e){}}
/* called every frame by 13-loop */let facErr=0;function facFrame(dt){try{facTick(dt);}catch(e){if(!facErr){facErr=1;console.error(e);}}}
