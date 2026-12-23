/* ---------- the kitchen: worktop, oven and microwave ----------
   The user's rule: every dish (PLATES, 12v4) is made at a kitchen worktop, an oven or a microwave, by hand and acted out (12v8 the stage and its verbs, 12v9 one script a dish).
   KC_ST: the three stations {n name, ty the item types that are one, art its icon}; KC_OF: dish → station. kcNear(station) → the nearest one within KC_REACH m you can use {rec, key, o, d}, or null; kcWhy(dish) → why not (words), '' when
   it can be cooked right here. The ingredients (flour, butter, cheese, chocolate) are still made anywhere.
   Things: 'kcounter' (2 small squares wide) and 'kcounter1' (1, only fills a corner or a gap: nobody cooks on it), 'stove' (the old Wood stove's id, so everyone who had one has this now: wood fire, no electricity) all fill their squares exactly and are KC_H high, so they stand in a
   row without gaps; 'microwave' (needs 1 electricity) goes on a worktop, a table or on a little trolley of its own. All drawn with the SupKit (12zt2); no files.
   Moving parts: o.userData.kit = S {door, drw, light, fire0, fire1, knob, plate, dial, btn, tray ...; S.t = where they're going}, eased by userData.anim.
   Right click on a station opens the crafting menu's Food section with only that station's dishes (KCF). Look: z-cook.css */
var KC_H=.80,KC_REACH=3.4,KCF=null;
var KC_ST={
  counter:{n:'Worktop',ty:['kcounter'],art:'<path d="M3 11h22v4H3Z"/><path d="M5 15h18v9H5Z"/><path d="M14 15v9M8.500 18.500h2M17.500 18.500h2" fill="none"/><path d="M8 8.500h9.500c2 0 2.500 2.500 0 2.500H8Z"/><path d="M8 9.700H4.500" fill="none" stroke-width="3"/>'},
  oven:{n:'Oven',ty:['stove'],art:'<path d="M4 8h20v16H4Z"/><path d="M7.500 14h13v7h-13Z" fill="#ffb347"/><path d="M7.500 11h.1M11.500 11h.1M20.500 11h.1" stroke-width="3" fill="none"/><path d="M8 5.500h4M16 5.500h4" fill="none"/>'},
  micro:{n:'Microwave',ty:['microwave'],art:'<path d="M3 7h22v15H3Z"/><path d="M6 10h11v9H6Z" fill="#ffe08a"/><circle cx="21" cy="12" r="1.500"/><path d="M20 17h2M8 14.500c1.200-1.500 2.200 1.500 3.500 0s2.200 1.500 3.500 0" fill="none"/>'}};
var KC_OF={f_salad:'counter',f_sushi:'counter',f_ceviche:'counter',f_bsplit:'counter',f_popcorn:'micro',f_burrito:'micro',f_psoup:'micro',
  f_pizza:'oven',f_lasagna:'oven',f_applepie:'oven',f_carrotcake:'oven',f_roast:'oven',f_bolon:'oven',f_ramen:'oven',f_omelette:'oven',f_pancakes:'oven',f_burger:'oven',f_fishchips:'oven',f_spaghetti:'oven',f_fondue:'oven',f_kebab:'oven',f_churros:'oven'};
PWR_USE.microwave=1;
TOP_H.kcounter=TOP_H.kcounter1=KC_H;
RAD.kcounter=.75;RAD.kcounter1=.48;RAD.stove=.75;RAD.microwave=.42;
/* what may stand on a table or a worktop */
function onTopOk(type,sz){return type==='microwave'||type==='statue'&&sz<=ON_TOP_MAX;}

/* a worktop that's moved takes along what stands on it */
function kcCarry(from,key,rec){if(rec.type!=='kcounter'&&rec.type!=='kcounter1'||from===key)return;const t=state.items[from+'|t'];if(!t||!rec.lot)return;delete state.items[from+'|t'];removeObj('items',from+'|t');const m={...t};for(const f of['lot','l','i','j','gx','gy'])if(rec[f]!=null)m[f]=rec[f];else delete m[f];m.rot=rec.rot||0;state.items[key+'|t']=m;addObj('items',key+'|t',m);}

/* ================= shapes the kit lacks ================= */
/* a rounded oblong; frame(): one with a rounded window in it, d thick, its back at z 0 */
const kcRR=(P,w,h,r,x=0,y=0)=>{const a=w/2,b=h/2;P.moveTo(x-a+r,y-b);P.lineTo(x+a-r,y-b);P.quadraticCurveTo(x+a,y-b,x+a,y-b+r);P.lineTo(x+a,y+b-r);P.quadraticCurveTo(x+a,y+b,x+a-r,y+b);P.lineTo(x-a+r,y+b);P.quadraticCurveTo(x-a,y+b,x-a,y+b-r);P.lineTo(x-a,y-b+r);P.quadraticCurveTo(x-a,y-b,x-a+r,y-b);return P;};
function kcFrame(w,h,r,iw,ih,ir,ix,iy,d,bv=.008){const s=kcRR(new THREE.Shape(),w-2*bv,h-2*bv,r);if(iw)s.holes.push(kcRR(new THREE.Path(),iw+2*bv,ih+2*bv,ir,ix,iy));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*bv),bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelSegments:2,curveSegments:6});g.translate(0,0,bv);return g;}
const kcLathe=(P,n=28)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(Math.max(p[0],1e-4),p[1])),n);
var KCG={};
function kcGlass(){return KCG.g||(KCG.g=new THREE.MeshBasicMaterial({color:0xd8f2ff,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));}
function kcShine(){return KCG.s||(KCG.s=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}));}
/* a pane with two slanted cartoon glints */
function kcPane(g,w,h,x,y,z){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),kcGlass());p.position.set(x,y,z);p.renderOrder=3;g.add(p);const s=new THREE.Shape(),q=(a,b)=>{const t=h*.36,x0=-w/2+a*w;s.moveTo(x0,-h*.40);s.lineTo(x0+b*w,-h*.40);s.lineTo(x0+b*w+t,h*.40);s.lineTo(x0+t,h*.40);};q(.12,.09);q(.27,.035);const k=new THREE.Mesh(new THREE.ShapeGeometry(s),kcShine());k.position.set(x,y,z+.003);k.renderOrder=4;g.add(k);for(const o of[p,k]){o.raycast=()=>{};o.castShadow=false;o.userData.noShadow=1;}return p;}
/* what the lamp inside lights up: the same toon, glowing by itself */
function kcLit(k){if(!KCG.lit){KCG.lit=machMats().toon.clone();KCG.lit.emissive.set(0xffffff);}KCG.lit.emissive.setRGB(.42*k,.27*k,.10*k);return KCG.lit;}
/* S eases to S.t */
function kcLive(g,S,parts,rates={}){g.userData.kit=S;S.t=S.t||{};let l=null;g.userData.anim=t=>{const dt=l==null?0:Math.max(0,Math.min(.1,t-l));l=t;for(const k in S.t)S[k]+=(S.t[k]-S[k])*Math.min(1,dt*(rates[k]||9));for(const f of parts)f(S,t,dt);};g.userData.anim(0);l=null;}
/* a ring of gas flames; k 0..1 */
function kcFlames(g,r,n=14){const G=new THREE.Group(),a=new THREE.ConeGeometry(.016,.055,8).translate(0,.022,0),mo=addM(0xff9a2a,1.5),mb=addM(0x4aa8ff,1.4),L=[];for(let i=0;i<n;i++){const q=i/n*6.283,o=new THREE.Mesh(a,i%2?mo:mb);o.position.set(r*Math.cos(q),0,r*Math.sin(q));o.rotation.set(0,-q,-.45,'YXZ');o.castShadow=false;o.raycast=()=>{};G.add(o);L.push(o);}G.visible=false;g.add(G);
  return(k,t)=>{G.visible=k>.02;if(!G.visible)return;L.forEach((o,i)=>{const s=k*(.8+.35*Math.sin(t*23+i*2.3)+.2*Math.sin(t*37+i*4.1));o.scale.set(.8+.3*k,Math.max(.05,s),.8+.3*k);});};}

/* ================= the things ================= */
const KC_WD=0xd9a05c,KC_WL=0xecc083,KC_WK=0x9a6432,KC_BR=0xf0c04a,KC_IR=0x3b3e48,KC_CR=0xfff3dc;
var KC_PAL=[0x5fae9b,0xd9584a,0xfff0d0,0x5b86c4,0x8a5a32,0x3a3d47];
const kcDark=(c,k=.72)=>new THREE.Color(c).multiplyScalar(k).getHex();
/* butcher's block: strips of two woods, w wide, its front edge rounded */
function kcBlock(K,w,x=0,y=KC_H,d=.6667){const n=Math.max(2,Math.round(w/.11)),s=w/n;K.b(w,.030,d,KC_WK,x,y-.040,0,0,0,0,.004);for(let i=0;i<n;i++)K.b(s-.0016,.030,d,[KC_WD,KC_WL,0xe2ae6c][i%3],x-w/2+s*(i+.5),y-.015,0,0,0,0,.006);}
const kcGrain=(g,nm,w,x=0,d=.6667)=>supMesh(g,nm,K=>{const n=Math.round(w*16);for(let i=0;i<n;i++)K.b(.0022,.0008,.07+.09*((i*37)%5)/5,0xb9813f,x-w/2+w*((i*.618)%1)*.96+.01,KC_H+.0003,-d*.38+d*.70*((i*.37)%1),0,.02,0,.0002);},{ink:false});
/* a panelled front with a moulded edge and a brass cup handle or knob */
function kcFront(K,w,h,c,x,y,z,hd){K.add(kcFrame(w,h,.018,0,0,0,0,0,.022,.006),c,x,y,z);K.add(kcFrame(w-.055,h-.055,.012,w-.085,h-.085,.010,0,0,.009,.003),kcDark(c,.80),x,y,z+.020);if(hd==='cup'){K.add(new THREE.SphereGeometry(.036,16,8,0,6.284,0,1.571),KC_BR,x,y-.006,z+.024,0,0,0,1.35,.72,.62);}else if(hd)K.s(.0165,KC_BR,x+hd,y+h*.22,z+.034).c(.007,.02,KC_BR,x+hd,y+h*.22,z+.022,Math.PI/2);}
function kcCounter(w){return rec=>{const g=new THREE.Group(),c=col(rec,KC_PAL),n=w>1?2:1,cw=w/n,W=w-.0004,nm='kcnt'+n+c;supMesh(g,nm,K=>{K.b(W,.09,.52,0x2c2a33,0,.045,-.045,0,0,0,.004);K.b(W,KC_H-.055-.09,.585,c,0,.09+(KC_H-.145)/2,-.028,0,0,0,.006);kcBlock(K,W);
     /* a rail under the top, feet of the doors, the two doors of each cupboard */for(let i=0;i<n;i++){const x=-w/2+cw*(i+.5);for(const s of[-1,1])kcFront(K,cw/2-.026,.405,c,x+s*(cw/4-.004),.315,.263,s*-(cw/4-.055));}
     if(n===2)K.b(.014,.62,.008,kcDark(c,.62),0,.41,.264,0,0,0,.002);});kcGrain(g,'kcgr'+n,W);
   const D=[];for(let i=0;i<n;i++){const d=new THREE.Group();d.position.set(-w/2+cw*(i+.5),.632,.263);g.add(d);supMesh(d,'kdrw'+c,K=>{kcFront(K,.667-.034,.165,c,0,0,0,'cup');K.b(.55,.095,.40,0xc98a4c,0,-.02,-.20,0,0,0,.006);K.b(.52,.02,.37,0x7a4a24,0,.029,-.20,0,0,0,.003);
       /* what lies in it */K.c(.008,.20,KC_BR,-.14,.045,-.18,1.5,.2,0);K.b(.03,.012,.20,0xdfe6ee,-.05,.046,-.19,0,.1,0,.004);K.c(.012,.17,0x9a6432,.05,.048,-.18,1.5,-.12,0);K.s(.030,0xdfe6ee,.13,.045,-.10,1,.4,1.3);K.c(.007,.15,0xdfe6ee,.13,.045,-.20,1.5,0,0);});D.push(d);}
   kcLive(g,{drw:0,t:{drw:0}},[S=>{D.forEach((d,i)=>{d.position.z=.263+.26*S.drw*(i===D.length-1?1:0);});}],{drw:12});return g;};}

/* the oven: his left two rings over the oven door, his right a chopping block over the fire box */
const OV={x:-.235,y:.385,w:.70,h:.46,cw:.60,ch:.38,y0:.195,zf:.300};/* the door's middle and size, the space inside, its floor, the front */
var KC_RING=[[-.105,.045],[-.455,.045]];
function kcOven(rec){const g=new THREE.Group(),c=col(rec,[0x5b616e,...KC_PAL.filter(q=>q!==0x3a3d47&&q!==0x8a5a32),0x2f3138]),dk=kcDark(c,.66),W=1.333,I=KC_IR;
  const body=supMesh(g,'kov'+c,K=>{/* the carcass round the oven's space */K.b(W-.02,.10,.50,0x24252c,0,.05,-.05,0,0,0,.006);K.b(W-.004,.05,.60,c,0,.135,-.033,0,0,0,.012);K.b(W-.004,.125,.60,c,0,.690,-.033,0,0,0,.012);K.b(W-.004,.50,.03,dk,0,.39,-.318,0,0,0,.004);for(const x of[-.6515,.6515])K.b(.03,.50,.60,c,x,.39,-.033,0,0,0,.010);K.b(.045,.50,.60,c,.122,.39,-.033,0,0,0,.006);K.b(.07,.50,.05,c,-.612,.39,.242,0,0,0,.006);
     /* brass lines, and claw feet */for(const y of[.157,.632])K.c(.006,W-.03,KC_BR,0,y,.270,0,0,Math.PI/2);for(const x of[-.60,.60]){K.s(.045,KC_BR,x,.075,.225,1,.8,1);K.s(.030,KC_BR,x,.028,.250,1.1,.8,1.2);}
     /* the fire box beside it */K.b(.50,.46,.50,0x1d1a1c,.392,.39,-.05,0,0,0,.004);K.add(kcFrame(.500,.475,.03,.30,.150,.03,0,.075,.022,.006),dk,.392,.392,.247);
     /* the hob: a steel plate, two rings with their grids; beside it the block */K.b(.800,.030,.6667,0x2e3038,-.266,KC_H-.026,0,0,0,0,.010);K.b(.770,.012,.62,0x4a4e59,-.266,KC_H-.008,0,0,0,0,.004);
     KC_RING.forEach(([x,z],i)=>{K.c(.135,.006,0x23242b,x,KC_H,z);K.c(.050,.022,0x8a8f9b,x,KC_H+.012,z,0,0,0,.042,18);K.c(.030,.012,I,x,KC_H+.028,z,0,0,0,.030,16);K.t(.128,.009,I,x,KC_H+.036,z,Math.PI/2,0,0,6.284,30);for(let q=0;q<4;q++){const a=q*1.571+.785;K.b(.095,.012,.014,I,x+.100*Math.cos(a),KC_H+.036,z+.100*Math.sin(a),0,-a,0,.003);K.c(.007,.036,I,x+.128*Math.cos(a),KC_H+.018,z+.128*Math.sin(a));}});
     K.b(.555,.055,.62,c,.386,.735,-.01,0,0,0,.006);kcBlock(K,.533,.4000);});kcGrain(g,'kovgr',.52,.40);
  const inn=supMesh(g,'kovin',K=>{const z0=-.29,D=.56;K.b(OV.cw,.012,D,0x6a625e,OV.x,OV.y0-.012,z0+D/2);K.b(OV.cw,.012,D,0x57504d,OV.x,OV.y0+OV.ch+.03,z0+D/2);K.b(OV.cw,OV.ch+.04,.012,0x7d736c,OV.x,OV.y0+OV.ch/2,z0);for(const s of[-1,1])K.b(.012,OV.ch+.04,D,0x6f6660,OV.x+s*OV.cw/2,OV.y0+OV.ch/2,z0+D/2);for(let i=0;i<9;i++)K.c(.004,OV.cw,0xc9ced8,OV.x,OV.y0+.045,-.24+.058*i,0,0,Math.PI/2);for(const s of[-1,1])K.c(.006,.50,0xc9ced8,OV.x+s*.285,OV.y0+.045,-.01,Math.PI/2);},{ink:.004});
  /* the door swings down about its lower edge */const dr=new THREE.Group();dr.position.set(OV.x,OV.y-OV.h/2,.268);g.add(dr);supMesh(dr,'kovd'+c,K=>{K.add(kcFrame(OV.w,OV.h,.035,.47,.245,.045,0,-.005,.045,.010),c,0,OV.h/2,0);K.add(kcFrame(.525,.300,.05,.468,.243,.045,0,0,.012,.004),KC_BR,0,OV.h/2-.005,.043);for(const s of[-1,1]){K.c(.010,.035,KC_BR,s*.24,OV.h-.045,.058,Math.PI/2);K.s(.017,KC_BR,s*.24,OV.h-.045,.078);}K.c(.0125,.52,0xb9764a,0,OV.h-.045,.080,0,0,Math.PI/2);
     /* a little thermometer in its middle */K.c(.026,.008,KC_CR,0,.052,.048,Math.PI/2);K.t(.026,.005,KC_BR,0,.052,.052);K.b(.004,.020,.003,0xd8403a,.004,.058,.055,0,0,-.5,.001);});kcPane(dr,.475,.25,0,OV.h/2-.005,.028);
  /* the fire box's own door, its embers and the log drawer */const em=new THREE.Mesh(new THREE.PlaneGeometry(.32,.17),addM(0xff6a1c,1.3));em.position.set(.392,.467,.214);em.castShadow=false;g.add(em);supMesh(g,'kovf',K=>{for(let i=0;i<5;i++)K.c(.007,.16,I,.392-.10+.05*i,.467,.262);K.b(.32,.115,.025,dk,.392,.245,.262,0,0,0,.008);K.t(.030,.007,KC_BR,.392,.238,.283,.3);for(const[x,y]of[[-.10,.42],[.02,.415],[.10,.425]])K.c(.028,.16,0x7a4a24,.392+x,y,.18,Math.PI/2,.3,0);});
  const kn=[];for(let i=0;i<4;i++){const q=new THREE.Group();q.position.set(-.52+.19*i,.690,.268);g.add(q);supMesh(q,'kovk',K=>{K.c(.034,.012,KC_BR,0,0,.006,Math.PI/2);K.c(.026,.030,KC_CR,0,0,.022,Math.PI/2,0,0,.024);K.b(.008,.044,.010,0xd8403a,0,.002,.040,0,0,0,.003);});kn.push(q);}
  const F=KC_RING.map(([x,z])=>{const q=new THREE.Group();q.position.set(x,KC_H+.022,z);g.add(q);return kcFlames(q,.058);});let lit=null;
  kcLive(g,{door:0,light:0,fire0:0,fire1:0,emb:.35,t:{door:0,light:0,fire0:0,fire1:0,emb:.35}},[(S,t)=>{dr.rotation.x=1.50*S.door;F[0](S.fire0,t);F[1](S.fire1,t);kn[2].rotation.z=-1.9*S.fire0;kn[1].rotation.z=-1.9*S.fire1;kn[3].rotation.z=-2.3*S.light;const e=S.emb*(1+.18*Math.sin(t*9)+.1*Math.sin(t*23));em.material=KCG.em||(KCG.em=em.material.clone());em.material.color.setRGB(1.5*e+.12,.42*e+.03,.05*e);
     const L=S.light>.03,m=L?kcLit(S.light*(1+.06*Math.sin(t*17))):machMats().toon;if(L!==lit){lit=L;inn.traverse(o=>{if(o.isMesh&&!o.userData.ink)o.material=m;});}}],{door:8,light:5,fire0:7,fire1:7,emb:2});return g;}

/* the microwave: door on his left, a dial and buttons on the right, a pull-out board under it */
const MW_={x:-.075,w:.36,h:.235,y0:.088,d:.34};
function kcMicro(rec){const g=new THREE.Group(),own=!(rec&&rec.y),B=new THREE.Group(),c=col(rec,[0xf3d8b0,0x8fd0c0,0xe8806e,0x9fb8e0,0x44474f]),dk=kcDark(c,.76);B.position.y=own?KC_H:0;B.scale.setScalar(1.15);g.add(B);
  if(own)supMesh(g,'kmwt',K=>{kcBlock(K,.66,0,KC_H,.60);for(const x of[-1,1])for(const z of[-1,1]){K.b(.05,.70,.05,KC_WK,x*.29,.395,z*.255,0,0,0,.010);K.c(.028,.030,0x2c2a33,x*.29,.030,z*.255,0,0,Math.PI/2);}for(const y of[.20,.46]){K.b(.60,.026,.53,KC_WL,0,y,0,0,0,0,.008);}for(const x of[-1,1])K.c(.010,.44,KC_BR,x*.315,.60,0,Math.PI/2);
     /* pots and a cook book on its shelves */K.c(.085,.10,0xd9584a,-.13,.265,0);K.c(.090,.014,0xb8443a,-.13,.322,0);K.s(.016,KC_BR,-.13,.340,0);K.b(.10,.15,.12,0x5b86c4,.10,.290,0,0,.2,0);K.b(.03,.15,.13,0xf0c04a,.19,.290,.01,0,.1,0);K.c(.060,.10,KC_CR,.12,.525,0,0,0,0,.05);K.t(.032,.009,KC_CR,.185,.525,0);K.c(.075,.05,0x8fd0c0,-.12,.500,0,0,0,0,.05);});
  supMesh(B,'kmwb'+c,K=>{K.b(.56,.012,.40,dk,0,.040,0,0,0,0,.004);for(const s of[-1,1])K.b(.018,.036,.40,dk,s*.27,.020,0,0,0,0,.004);K.b(.56,.036,.018,dk,0,.020,-.19,0,0,0,.004);
     /* a shell of rounded pieces round the inside */K.b(.56,.044,.40,c,0,.066,0,0,0,0,.016);K.b(.56,.052,.40,c,0,.350,0,0,0,0,.022);K.b(.045,.29,.40,c,-.2575,.208,0,0,0,0,.018);K.b(.175,.29,.40,c,.1925,.208,0,0,0,0,.018);K.b(.40,.26,.03,dk,-.07,.208,-.180);for(let i=0;i<5;i++)K.b(.006,.014,.20,dk,-.12+.06*i,.378,0,0,0,0,.002);
     /* the panel: a face plate, a grille of dots */K.add(kcFrame(.135,.265,.02,0,0,0,0,0,.008,.003),KC_CR,.200,.212,.198);K.t(.040,.005,KC_BR,.200,.265,.208);for(let i=0;i<10;i++){const a=-2.4+i*.53;K.b(.003,.009,.002,0x3b3e48,.200+.050*Math.sin(a),.265+.050*Math.cos(a),.207,0,0,-a,.0005);}});
  const inn=supMesh(B,'kmwi',K=>{K.b(.37,.008,.33,0xc9ced8,MW_.x,.086,.005);K.b(.37,.008,.33,0xb6bcc8,MW_.x,.328,.005);K.b(.37,.25,.008,0xd6dbe4,MW_.x,.207,-.162);for(const s of[-1,1])K.b(.008,.25,.33,0xc4cad5,MW_.x+s*.186,.207,.005);},{ink:.003});
  const pl=new THREE.Group();pl.position.set(MW_.x,.096,.005);B.add(pl);const plw=supMesh(pl,'kmwp',K=>{K.c(.145,.008,0xeaf6ff,0,.004,0,0,0,0,.150,30);K.t(.140,.006,0xbfe4f5,0,.010,0,Math.PI/2,0,0,6.284,30);K.b(.10,.003,.012,0x9fd0ea,0,.010,0,0,.6);},{ink:.003});
  const dr=new THREE.Group();dr.position.set(-.278,.208,.199);B.add(dr);supMesh(dr,'kmwd'+c,K=>{K.add(kcFrame(.405,.300,.035,.285,.185,.035,-.012,0,.030,.008),c,.2025,0,0);K.add(kcFrame(.325,.225,.045,.283,.183,.035,0,0,.010,.003),KC_CR,.1905,0,.028);K.b(.018,.17,.022,KC_BR,.378,0,.052,0,0,0,.008);for(const s of[-1,1])K.c(.006,.026,KC_BR,.378,s*.068,.036,Math.PI/2);});kcPane(dr,.29,.19,.1905,0,.020);
  const dial=new THREE.Group();dial.position.set(.200,.265,.204);B.add(dial);supMesh(dial,'kmwk',K=>{K.c(.031,.020,0xd9584a,0,0,.010,Math.PI/2,0,0,.028);K.b(.007,.040,.010,KC_CR,0,.006,.022,0,0,0,.002);},{ink:.004});
  const bt=[];for(let i=0;i<4;i++){const q=new THREE.Group();q.position.set(.178+.044*(i%2),.170-.040*(i>>1),.205);B.add(q);supMesh(q,'kmwn'+i,K=>K.b(.034,.028,.014,[0x5fae9b,0xf0c04a,0x5b86c4,0xd9584a][i],0,0,.005,0,0,0,.005),{ink:.003});bt.push(q);}
  /* the board that slides out in front */const tr=new THREE.Group();tr.position.set(0,.018,0);B.add(tr);supMesh(tr,'kmwtr',K=>{K.b(.50,.022,.37,KC_WL,0,0,0,0,0,0,.008);for(let i=0;i<4;i++)K.b(.0016,.001,.34,KC_WK,-.18+.12*i,.0115,0,0,0,0,.0003);K.s(.014,KC_BR,0,0,.190);});let lit=null;
  kcLive(g,{door:0,light:0,spin:0,dial:0,btn:0,bi:0,tray:0,shake:0,a:0,t:{door:0,light:0,spin:0,dial:0,btn:0,tray:0,shake:0}},[(S,t,dt)=>{dr.rotation.y=-2.05*S.door;S.a+=dt*S.spin*1.5;pl.rotation.y=S.a;dial.rotation.z=-4.6*S.dial;bt.forEach((q,i)=>{q.position.z=.205-(i===S.bi?.008*S.btn:0);});tr.position.z=.335*S.tray;tr.visible=true;B.rotation.z=.020*S.shake*Math.sin(t*47);B.position.x=.006*S.shake*Math.sin(t*61);
     const L=S.light>.03,m=L?kcLit(S.light):machMats().toon;if(L!==lit){lit=L;for(const w of[inn,plw])w.traverse(o=>{if(o.isMesh&&!o.userData.ink)o.material=m;});}}],{door:9,light:14,spin:4,dial:14,btn:22,tray:9,shake:9});g.userData.kit.B=B;g.userData.kit.pl=pl;return g;}
{const add=it=>{ITEMS.push(it);ITEM_BY[it.id]=it;};
 add({id:'kcounter',name:'Kitchen worktop',cat:'home',th:'earth',price:120,colors:KC_PAL,make:kcCounter(1.3333)});
 add({id:'kcounter1',name:'Corner cupboard',cat:'home',th:'earth',price:70,colors:KC_PAL,make:kcCounter(.6667)});
 Object.assign(ITEM_BY.stove,{name:'Oven with hob',price:220,colors:[0x5b616e,...KC_PAL.filter(q=>q!==0x3a3d47&&q!==0x8a5a32),0x2f3138],make:kcOven});
 add({id:'microwave',name:'Microwave',cat:'home',th:'earth',price:180,colors:[0xf3d8b0,0x8fd0c0,0xe8806e,0x9fb8e0,0x44474f],make:kcMicro});}

/* ================= which station, and is one here? ================= */
function kcNear(st,any=false){if(!fp||fp.inRocket||fp.board)return null;const T=KC_ST[st],me=fp.p.clone().multiplyScalar(R+(fp.y||0)),v=new V3();let b=null;for(const[k,r]of Object.entries(state.items)){if(!T.ty.includes(r.type)||r.bp)continue;const o=objs.items.get(k);if(!o)continue;o.getWorldPosition(v);const d=v.distanceTo(me)-(KCF&&KCF.key===k?1.5:0);if(d>KC_REACH||b&&d>=b.d)continue;if(!any&&PWR_USE[r.type]&&!powerAt(r).on)continue;b={rec:r,key:k,o,d};}return b;}
/* '' = can be made right here */
function kcWhy(id){const s=KC_OF[id];if(!s||kcNear(s))return'';if(s==='micro'&&kcNear(s,true))return'No electricity';return kcNames[s];}
const kcNames={counter:'Needs a kitchen worktop',oven:'Needs an oven',micro:'Needs a microwave'},kcSvg=(s,c='')=>`<svg class="kcI ${c}" viewBox="0 0 28 28" aria-hidden="true"><g fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${KC_ST[s].art}</g></svg>`;
/* the crafting menu: the station on every dish, greyed when none is near; from a station only its dishes */
{const b0=craftBtn;craftBtn=function(c){const s=KC_OF[c.id],h=b0(c);if(!s)return h;const w=kcWhy(c.id);return h.replace('class="cIcon','class="cIcon kcD'+(w?' kcNo':'')).replace('</button>',kcSvg(s)+'</button>').replace(/title="([^"]*)"/,(m,t)=>`title="${t} · ${w||KC_ST[s].n}"`);};
 const s0=craftSections;craftSections=function(L){if(KCF&&(CSEC!=='food'||CSR.q))KCF=null;const S=KCF&&KCF.st;if(!S)return s0(L);const h=s0(L.filter(c=>KC_OF[c.id]===S));return h.replace(/<h4>[\s\S]*?<\/h4>/,`<h4>${kcSvg(S)}${KC_ST[S].n}</h4>`);};
 const f0=craftFill;craftFill=function(c){f0(c);const s=c&&KC_OF[c.id];if(!s)return;const w=kcWhy(c.id),tx=$('invItemTxt'),b=$('invItemCraft');tx.hidden=false;tx.insertAdjacentHTML('afterbegin',`<b class="kcS${w?' no':''}">${kcSvg(s)}${KC_ST[s].n}</b>`);if(w&&!craftLocked(c)){b.disabled=true;b.textContent=w;b.title=w==='No electricity'?PWR_NONE:'';}};
 const d0=craftDo;craftDo=function(c){if(c&&KC_OF[c.id]){if(!craftLocked(c)&&have(c.need))kcCook(c.id);return;}return d0(c);};
 const c0=closeInv;closeInv=function(){if(KCF){KCF=null;CSEC=null;}return c0();};
 const f1=fpInteract;fpInteract=function(how){if(how==='key'&&frFree()){aimCenter();const x=labCropAt(),s=x&&kcOfType(x.rec.type);if(s){kcOpen(s,x.key);return;}}return f1(how);};
 const t0=frTip;frTip=function(){if(frFree()){aimCenter();const x=labCropAt(),t=x&&x.rec.type,s=x&&kcOfType(t);if(s){const P=PWR_USE[t]?powerAt(x.rec):null;return`<b>${esc(x.def.name)}</b>${P?`<small class="${P.on?'pwOn':'pwOff'}">${BOLT_SVG}${powerTxt(P)}</small>`:''}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Cook</span></div>`;}}return t0();};}
const kcOfType=t=>{for(const s in KC_ST)if(KC_ST[s].ty.includes(t))return s;return null;};
function kcOpen(s,key){if(!$('inv').hidden)closeInv();KCF={st:s,key};CSEC='food';const L=RECIPES.filter(c=>KC_OF[c.id]===s),c=L.find(c=>!craftLocked(c)&&have(c.need))||L.find(c=>!craftLocked(c))||L[0];IVP.k=c?c.id:null;openCraft();if(c)craftShow(c.id);}
