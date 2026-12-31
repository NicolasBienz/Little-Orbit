/* ---------- the kitchen: worktop, oven and microwave ----------
   The user's rule: every dish (PLATES, 12v4) is made at a kitchen worktop, an oven or a microwave, by hand and acted out (12v8 the stage and its verbs, 12v9 one script a dish).
   KC_ST: the three stations {n name, ty the item types that are one, art its icon}; KC_OF: dish → station. kcNear(station) → the nearest one within KC_REACH m you can use {rec, key, o, d}, or null; kcWhy(dish) → why not (words), '' when
   it can be cooked right here. The ingredients (flour, butter, cheese, chocolate) are still made anywhere.
   Things: 'kcounter' (2 small squares wide) and 'kcounter1' (1, only fills a corner or a gap: nobody cooks on it), 'stove' (the old Wood stove's id, so everyone who had one has this now: wood fire, no electricity) all fill their squares exactly and are KC_H high, so they stand in a
   row without gaps; 'microwave' (needs 1 electricity) goes on a worktop, a table or on a little trolley of its own. How they look, in styles: 13zx-kitchen2.
   Moving parts: o.userData.kit = S {door, drw, light, fire0, fire1, knob, plate, dial, btn, tray ...; S.t = where they're going}, eased by userData.anim.
   Right click on a station opens the crafting menu's Food section with only that station's dishes (KCF). Look: z-cook.css */
var KC_H=.80,KC_REACH=3.4,KCF=null;
var KC_ST={
  counter:{n:'Worktop',ty:['kcounter'],art:'<path d="M3 11h22v4H3Z"/><path d="M5 15h18v9H5Z"/><path d="M14 15v9M8.500 18.500h2M17.500 18.500h2" fill="none"/><path d="M8 8.500h9.500c2 0 2.500 2.500 0 2.500H8Z"/><path d="M8 9.700H4.500" fill="none" stroke-width="3"/>'},
  oven:{n:'Oven',ty:['stove'],art:'<path d="M4 8h20v16H4Z"/><path d="M7.500 14h13v7h-13Z" fill="#ffb347"/><path d="M7.500 11h.1M11.500 11h.1M20.500 11h.1" stroke-width="3" fill="none"/><path d="M8 5.500h4M16 5.500h4" fill="none"/>'},
  micro:{n:'Microwave',ty:['microwave'],art:'<path d="M3 7h22v15H3Z"/><path d="M6 10h11v9H6Z" fill="#ffe08a"/><circle cx="21" cy="12" r="1.500"/><path d="M20 17h2M8 14.500c1.200-1.500 2.200 1.500 3.500 0s2.200 1.500 3.500 0" fill="none"/>'}};
var KC_OF={f_salad:'counter',f_sushi:'counter',f_ceviche:'counter',f_bsplit:'counter',f_popcorn:'micro',f_burrito:'micro',f_psoup:'micro',
  f_pizza:'oven',f_lasagna:'oven',f_applepie:'oven',f_carrotcake:'oven',f_roast:'oven',f_bolon:'oven',f_ramen:'oven',f_omelette:'oven',f_pancakes:'oven',f_burger:'oven',f_fishchips:'oven',f_spaghetti:'oven',f_fondue:'oven',f_kebab:'oven',f_churros:'oven'};
Object.assign(KC_OF,FOOD2.st);
PWR_USE.microwave=1;
TOP_H.kcounter=TOP_H.kcounter1=KC_H;
RAD.kcounter=.75;RAD.kcounter1=.48;RAD.stove=.75;RAD.microwave=.42;
/* what may stand on a table or a worktop */
function onTopOk(type,sz){return type==='microwave'||type==='mlampt'||type==='fttable'||STATUES.has(type)&&sz<=ON_TOP_MAX||PLN.top.has(type)&&sz<=(SIZE_OPT[type]?.max||9);}


/* ================= shapes the kit lacks ================= */
/* a rounded oblong */
const kcRR=(P,w,h,r,x=0,y=0)=>{const a=w/2,b=h/2;P.moveTo(x-a+r,y-b);P.lineTo(x+a-r,y-b);P.quadraticCurveTo(x+a,y-b,x+a,y-b+r);P.lineTo(x+a,y+b-r);P.quadraticCurveTo(x+a,y+b,x+a-r,y+b);P.lineTo(x-a+r,y+b);P.quadraticCurveTo(x-a,y+b,x-a,y+b-r);P.lineTo(x-a,y-b+r);P.quadraticCurveTo(x-a,y-b,x-a+r,y-b);return P;};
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
const KC_WD=0xd9a05c,KC_WL=0xecc083,KC_WK=0x9a6432,KC_BR=0xf0c04a;
var KC_PAL=[0x5fae9b,0xd9584a,0xfff0d0,0x5b86c4,0x8a5a32,0x3a3d47];
/* the oven: his left two rings over the oven door, his right a chopping block over the fire box */
const OV={x:-.235,y:.385,w:.70,h:.46,cw:.60,ch:.38,y0:.195,zf:.300};/* the door's middle and size, the space inside, its floor, the front */
var KC_RING=[[-.105,.045],[-.455,.045]];
/* the microwave: door on his left, a dial and buttons on the right, a pull-out board under it */
const MW_={x:-.075,w:.36,h:.235,y0:.088,d:.34};
{const add=it=>{ITEMS.push(it);ITEM_BY[it.id]=it;};
 add({id:'kcounter',name:'Kitchen worktop',cat:'home',th:'earth',price:120,colors:KC_PAL,make:LATER});
 add({id:'kcounter1',name:'Corner cupboard',cat:'home',th:'earth',price:70,colors:KC_PAL,make:LATER});
 Object.assign(ITEM_BY.stove,{name:'Oven with hob',price:220,colors:[0x5b616e,...KC_PAL.filter(q=>q!==0x3a3d47&&q!==0x8a5a32),0x2f3138],make:LATER});
 add({id:'microwave',name:'Microwave',cat:'home',th:'earth',price:180,colors:[0xf3d8b0,0x8fd0c0,0xe8806e,0x9fb8e0,0x44474f],make:LATER});}

/* ================= which station, and is one here? ================= */
function kcNear(st,any=false){if(!fp||fp.inRocket||fp.board)return null;const T=KC_ST[st],me=fp.p.clone().multiplyScalar(R+(fp.y||0)),v=new V3();let b=null;for(const[k,r]of Object.entries(state.items)){if(!T.ty.includes(r.type)||r.bp)continue;const o=objs.items.get(k);if(!o)continue;o.getWorldPosition(v);const d=v.distanceTo(me)-(KCF&&KCF.key===k?1.5:0);if(d>KC_REACH||b&&d>=b.d)continue;if(!any&&PWR_USE[r.type]&&!powerAt(r).on)continue;b={rec:r,key:k,o,d};}return b;}
/* '' = can be made right here */
function kcWhy(id){const s=KC_OF[id];if(!s||kcNear(s))return'';if(s==='micro'&&kcNear(s,true))return'No energy';return kcNames[s];}
const kcNames={counter:'Needs a kitchen worktop',oven:'Needs an oven',micro:'Needs a microwave'},kcSvg=(s,c='')=>`<svg class="kcI ${c}" viewBox="0 0 28 28" aria-hidden="true"><g fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${KC_ST[s].art}</g></svg>`;
/* the crafting menu: the station on every dish, greyed when none is near; from a station only its dishes */
{const b0=craftBtn;craftBtn=function(c){const s=KC_OF[c.id],h=b0(c);if(!s)return h;const w=kcWhy(c.id);return h.replace('class="cIcon','class="cIcon kcD'+(w?' kcNo':'')).replace('</button>',kcSvg(s)+'</button>').replace(/title="([^"]*)"/,(m,t)=>`title="${t} · ${w||KC_ST[s].n}"`);};
 const s0=craftSections;craftSections=function(L){if(KCF&&(CSEC!=='food'||CSR.q))KCF=null;const S=KCF&&KCF.st;if(!S)return s0(L);const h=s0(L.filter(c=>KC_OF[c.id]===S));return h.replace(/<h4>[\s\S]*?<\/h4>/,`<h4>${kcSvg(S)}${KC_ST[S].n}</h4>`);};
 const f0=craftFill;craftFill=function(c){f0(c);const s=c&&KC_OF[c.id];if(!s)return;const w=kcWhy(c.id),tx=$('invItemTxt'),b=$('invItemCraft');tx.hidden=false;tx.insertAdjacentHTML('afterbegin',`<b class="kcS${w?' no':''}">${kcSvg(s)}${KC_ST[s].n}</b>`);if(w&&!craftLocked(c)){b.disabled=true;b.textContent=w;b.title=w==='No energy'?PWR_NONE:'';}};
 const d0=craftDo;craftDo=function(c){if(c&&KC_OF[c.id]){if(!craftLocked(c)&&have(c.need))kcCook(c.id);return;}return d0(c);};
 const c0=closeInv;closeInv=function(){if(KCF){KCF=null;CSEC=null;}return c0();};
 const f1=fpInteract;fpInteract=function(how){if(how==='key'&&frFree()){aimCenter();const x=labCropAt(),s=x&&kcOfType(x.rec.type);if(s){kcOpen(s,x.key);return;}}return f1(how);};
 const t0=frTip;frTip=function(){if(frFree()){aimCenter();const x=labCropAt(),t=x&&x.rec.type,s=x&&kcOfType(t);if(s){const P=PWR_USE[t]?powerAt(x.rec):null;return`<b>${esc(x.def.name)}</b>${P?`<small class="${P.on?'pwOn':'pwOff'}">${BOLT_SVG}${powerTxt(P,t)}</small>`:''}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Cook</span></div>`;}}return t0();};}
const kcOfType=t=>{for(const s in KC_ST)if(KC_ST[s].ty.includes(t))return s;return null;};
function kcOpen(s,key){if(!$('inv').hidden)closeInv();KCF={st:s,key};CSEC='food';const L=RECIPES.filter(c=>KC_OF[c.id]===s),c=L.find(c=>!craftLocked(c)&&have(c.need))||L.find(c=>!craftLocked(c))||L[0];IVP.k=c?c.id:null;openCraft();if(c)craftShow(c.id);}
