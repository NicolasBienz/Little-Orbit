/* ---------- where the tools show, choosing a look, their pictures (13zx-tools.js is the kit) ----------
   Data: profile.toolLook {axe:'viking', hoverboard:'surf', ...}: the look you chose for a tool; nothing there (or an unknown one) = the first look, stone. A look with `from` opens once you've been to that planet (`been`, 13zz).
   tkLook(tool) the look you wear · tkSet(tool,id) puts one on · tkOpen(D) may you · tkLooksRow() the row of pictures under the turning model in the inventory (12z5's #invItem) · tkPic(tool,id) one of those pictures.
   Everything that shows a tool asks here: your hands (AXE.vm, PICK.vm, toolVM, spearVM: only the model inside is swapped, never the gloves, poses or swings), lhMake (Little's hand, the inventory), the profile page
   (published as `tl`), the Diary (tkDiary), the crafting film (tkCraft: every tool is made as the stone one, rope and all, then turns into the look you wear) and ICON. tkTick runs every frame from spearUpdate. */
{
const TOOLS=['axe','pickaxe','hammer','hoe','spear'],LOOKS=window.TK_LOOKS=[...TOOLS,'hoverboard']/* and the melee weapons: 13zx-weapons-l0 */;
/* where the middle of the joint is on each handle: the crafting film looks at y .36 */
const JOINT={axe:.36,pickaxe:.36,hammer:.348,hoe:.555,spear:.60};
window.tkOpen=D=>D.open?!!D.open():!D.from||been(D.from);const whereOf=D=>D.why||worldName(D.from);
window.tkValid=(t,id)=>!!(TGL.T[t]&&LOOKS.includes(t)&&TGL.T[t].some(d=>d.id===id));
window.tkLook=t=>{const id=profile&&profile.toolLook&&profile.toolLook[t],D=tkOf(t,id);return D?(tkOpen(D)?D.id:TGL.T[t][0].id):null;};

/* ---- first person: one group per tool, the model inside swapped when the look changes ---- */
/* its own copy of the material: the hands' scene has other lamps than the world, one material in both would be worked out twice a frame */
let fpM=null;const fpMat=()=>{if(!fpM){const m=tkMat(0);fpM=m.clone();fpM.onBeforeCompile=m.onBeforeCompile;fpM.customProgramCacheKey=m.customProgramCacheKey;}return fpM;};
const HOLD={};   /* tool → {box: the group the model goes in, id, vm: whose glove child wants the handle's colour} */
const slot=(t,box,vm)=>{HOLD[t]={box,id:null,vm};};
const vmModel=(t,id)=>{const m=tkModel(t,id,0);m.children[0].material=fpMat();m.children[0].castShadow=false;return m;};
const fill=t=>{const H=HOLD[t];if(!H)return;const id=tkLook(t);if(H.id===id){/* the gloves arrive later than the tool: their colour between the fingers */if(H.vm&&!H.dyed)dye(t,H);return;}
  if(H.m)H.box.remove(H.m);H.m=vmModel(t,id);H.box.add(H.m);H.id=id;H.dyed=0;dye(t,H);/* the axe and the pickaxe bend like rubber in a swing (12c) */if(H.vm)H.vm.userData.bend=toolBend(H.m,H.vm.userData.bend);
  if(t==='axe'||t==='pickaxe'){const o=t==='axe'?AXE.tp:PICK.tp;if(o){o.clear();o.add(tkModel(t,id,1));}}};
/* the gloves' model still has its own plain stick in it (12m), painted the handle's colour. Between the fingers that's right; past the hands it covered the real handle: left out there */
const bare=(m,g)=>{if(m.userData.tkBare||!m.fragmentShader.includes('void main(){'))return;m.userData.tkBare=1;const R=m.uniforms.uR.value,p0=m.uniforms.uP0.value,d=m.uniforms.uD.value,e=UH.s1/UH.R,P=g.attributes.position,ix=g.index,v=new V3(),L=[];
  const past=i=>{v.fromBufferAttribute(P,i).sub(p0);const a=v.dot(d);return a>e*R&&v.addScaledVector(d,-a).length()<R*1.15;};
  if(ix){for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);if(!(past(a)&&past(b)&&past(c)))L.push(a,b,c);}g.setIndex(L);}
  m.fragmentShader=m.fragmentShader.replace('void main(){','void main(){if(uR>0.&&stickR(vP)<uR*1.15&&dot(vP-uP0,uD)>uR*'+e.toFixed(3)+')discard;');m.needsUpdate=true;};
const dye=(t,H)=>{if(!H.vm)return;const h=H.vm.children[0].children.find(c=>c.userData.fpHand);if(!h)return;const c=tkOf(t,H.id).haft;h.traverse(o=>{const u=o.material&&o.material.uniforms;if(u&&u.uHaft&&u.uR.value>0)bare(o.material,o.geometry);if(u&&u.uHaft)u.uHaft.value.set(c).convertLinearToSRGB();/* that shader puts its colour on the screen as it is */});H.dyed=1;};

/* ---- the crafting film: the stone tool in three pieces (handle, stone, rope), cut out of the same model by what each face is made of ---- */
const parts={};
const split=t=>{if(parts[t])return parts[t];const G=tkGeo(t,TGL.T[t][0].id).g,ix=G.index.array,tm=G.attributes.aTm.array,L=[[],[],[]];for(let i=0;i<ix.length;i+=3){const k=tm[ix[i]*4];L[k===TM.stone?1:k===TM.rope?2:0].push(ix[i],ix[i+1],ix[i+2]);}
  return parts[t]=L.map(l=>{const g=new THREE.BufferGeometry();for(const n in G.attributes)g.setAttribute(n,G.attributes[n]);g.setIndex(l);g.boundingSphere=G.boundingSphere;return g;});};
let feedM=null;window.tkRopeM=()=>feedM||(feedM=new THREE.MeshStandardMaterial({color:'#c2a05c',roughness:.9}));
const tpl=t=>{const P=split(t),o=new THREE.Group(),g=new THREE.Group(),piv=new THREE.Group(),me=(q,n,p)=>{const m=new THREE.Mesh(q,tkMat());m.name=n;m.frustumCulled=false;m.castShadow=true;p.add(m);return m;};
  o.add(g);me(P[0],'Handle',g);me(P[1],'StoneHead',g);piv.name='RopePivot';g.add(piv);me(P[2],'Rope',piv);const s=.36/JOINT[t];g.scale.setScalar(Math.min(1.03,s));g.position.y=.36-JOINT[t]*g.scale.x;return o;};
window.tkCraft=t=>TOOLS.includes(t)?TGL['tpl_'+t]||(TGL['tpl_'+t]=tpl(t)):null;
/* the tool lands: it takes the look you wear (the stone one simply stays) */
window.tkCraftLand=(a,t)=>{const id=tkLook(t);if(id===TGL.T[t][0].id)return;const g=a.children[0];for(const c of g.children)c.visible=false;g.add(tkModel(t,id,.7));};

/* ---- everything set up: filled in the empty slots of 08 ---- */
const setup=(A,t)=>{const g=toolVM[t];Object.defineProperty(A,'tpl',{configurable:true,get:()=>tkCraft(t)});g.scale.setScalar(1);g.rotation.set(0,0,0);const a=new THREE.Group();a.scale.setScalar(.6);g.add(a);A.vm=g;A.tp=new THREE.Group();A.tp.scale.setScalar(1.05);A.tp.visible=false;slot(t,a,g);};
setup(AXE,'axe');setup(PICK,'pickaxe');
/* the hammer, hoe and spear are held like the axe, with the same hands (13zx-toolswing) */
for(const t of['hammer','hoe','spear']){const g=t==='spear'?spearVM:toolVM[t],b=new THREE.Group();g.clear();g.scale.setScalar(1);b.scale.setScalar(.6);g.add(b);slot(t,b,g);}
/* the ink round it (toolOutlinePass, 12c) for the three that had none */
window.tkVMShown=()=>toolVM.hammer.visible?toolVM.hammer:toolVM.hoe.visible?toolVM.hoe:spearVM.visible?spearVM:null;
window.tkTick=dt=>{TGL.U.uGT.value=(TGL.U.uGT.value+dt)%3600;for(const t in HOLD){const n=!HOLD[t].id;fill(t);if(n)break;}/* the first time one a frame, behind the title: making them is work */if(TGL.q&&TGL.q.length&&!document.hidden)tkPump();};
{const s0=spearUpdate;spearUpdate=function(dt){tkTick(dt);return s0(dt);};}

/* ---- third person and the inventory ---- */
let force=null;   /* {tool: look} while something asks for a look that isn't yours */
const SC={axe:LH_SC,pickaxe:LH_SC,hammer:1.5,hoe:1.25,spear:1.1};
{const l0=lhMake;lhMake=function(k){const g=new THREE.Group();
  if(SC[k]){const id=force&&force[k]||tkLook(k);const m=tkModel(k,id,1);g.add(m);g.scale.setScalar(SC[k]);g.userData.bend=toolBend(m);g.userData.tkT=k;g.userData.tkL=id;return g;}
  if(k==='hoverboard'){const id=force&&force[k]||tkLook(k),b=tkBoard({},id).userData.board;b.position.set(.06,-.02,0);b.rotation.set(1.45,0,Math.PI/2);b.scale.setScalar(.8);/* switched off while you carry it */b.traverse(o=>{if(o.material&&o.material.transparent)o.visible=false;});g.add(b);g.userData.tkT=k;g.userData.tkL=id;return g;}
  if(TK_GOODS.includes(k)){g.add(tkModel('gear',k,1));g.scale.setScalar(1.6);return g;}
  return l0(k);};}
/* an avatar already holding one changes with your choice (yours), or shows its owner's (T.toolLook: the profile page) */
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);const o=T.held&&T.held.o,t=o&&o.userData.tkT;if(!t)return;const L=st.toolLook||T.toolLook,w=T===TOON.av||!L?tkLook(t):tkValid(t,L[t])?L[t]:TGL.T[t][0].id;if(o.userData.tkL===w)return;
  force={[t]:w};let n;try{n=snwOff(lhMake(t));}finally{force=null;}o.clear();for(const c of[...n.children])o.add(c);o.userData.tkL=w;o.userData.bend=n.userData.bend;};}
/* a suit in the crafting panel stands on its dummy, upright (the panel leans what it's given by -.7) */
{const i0=ivpModel;let on=0;const l1=lhMake;lhMake=function(k){if(on&&ARMORS[k]){const g=new THREE.Group(),m=armorModel(k);if(!m)return null;m.rotation.z=.7;g.add(m);return g;}return l1(k);};ivpModel=function(id){on=1;try{i0(id);}finally{on=0;}};}
{const v0=vitModel;vitModel=function(k){return tkVit(k)||v0(k);};}
boardMake=function(rec){return tkBoard(rec,force&&force.hoverboard||tkLook('hoverboard'));};

/* ---- pictures: drawn from the model by the Diary's little camera (12t), kept as long as the page is open ---- */
const PIC={},CLOSE={spear:.60,hoe:.80},VIEW={axe:[.45,-.72],pickaxe:[.35,-.52],hammer:[.50,-.72],hoe:[.75,-.72],spear:[.30,-.80],hoverboard:[.72,0,.62],gear:[.55,0,.42]};
const posed=(t,id)=>WPN.W[t]?WPL.pic(t,id):t==='hoverboard'?tkModel(t,id,(tkOf(t,id).inkW||2.3)*1.2):tkModel(t,id,t==='spear'?2.4:1.7);
const snap=(t,id,src=posed(t,id))=>{const[yaw,roll,pitch]=VIEW[t]||[.35,-.72,.10];const cv=diaryShot(src,{yaw,roll,pitch:pitch??.14});if(!cv)return null;const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),k=240*(CLOSE[t]||1);x.imageSmoothingQuality='high';/* long thin ones come closer: the end of the handle runs out of the picture */x.drawImage(cv,248-k,8,k,k,0,0,160,160);return c;};
window.tkSnap=snap;
window.tkPic=(t,id)=>{const k=t+':'+id;if(PIC[k]==null){let c=null;try{c=snap(t,id);}catch(e){console.warn('tool picture',k,e);}PIC[k]=c?c.toDataURL('image/webp',.9):'';}return PIC[k];};
/* the ones asked for by `want`, a step a frame, each filling in its <img data-tk>: its shape, its shaders (nothing waits for the driver), the picture, packing it. A crafting film has that canvas to itself */
let W=null;/* {k, o the model, p its picture} */
window.tkPump=()=>{if(!$('craft').hidden)return;const k=TGL.q[0],[t,id]=k.split(':');
  if(PIC[k]==null)try{if(!W||W.k!==k){W={k,o:posed(t,id)};return;}
    if(W.o){const D=diaryRen();if(!W.a){W.a=performance.now();cfrShader(D.r,W.o,D.cam,D.sc);return;}if(!cfrBuilt(D.r)&&performance.now()-W.a<8000)return;W.p=snap(t,id,W.o);W.o=null;return;}
    PIC[k]=W.p?W.p.toDataURL('image/webp',.9):'';}catch(e){console.warn('tool picture',k,e);PIC[k]='';}
  W=null;TGL.q.shift();for(const im of document.querySelectorAll('img[data-tk]'))if(im.dataset.tk===k)im.src=PIC[k];};
const NOPIC='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const want=(t,id)=>{const k=t+':'+id;if(PIC[k]!=null)return PIC[k];TGL.q=TGL.q||[];if(!TGL.q.includes(k))TGL.q.push(k);return NOPIC;};
/* the icon everywhere a tool is listed: the stone one is a file (images/ic_*), another look is drawn when it's first wanted */
window.tkIcon=(t,id)=>{id=tkValid(t,id)?id:tkLook(t);const first=id===TGL.T[t][0].id;return`<img class="icf" ${first?'':`data-tk="${t}:${id}" `}src="${first?imgUri('ic_'+t):want(t,id)}" alt="" draggable="false">`;};
for(const t of LOOKS)Object.defineProperty(ICON,t,{configurable:true,enumerable:true,get:()=>tkIcon(t),set(){}});
Object.defineProperty(ITEM_BY.hoverboard,'icon',{configurable:true,enumerable:true,get(){const id=tkLook('hoverboard');return id===TGL.T.hoverboard[0].id?imgUri('ic_hoverboard'):tkPic('hoverboard',id);},set(){}});

/* the computer and the fabricator were emojis too */
for(const k of['computer','fabricator'])ICON[k]=`<img class="icf" src="${imgUri('ic_'+k)}" alt="" draggable="false">`;

/* ---- choosing ---- */
window.tkSet=(t,id)=>{const D=tkValid(t,id)&&tkOf(t,id);if(!D||!tkOpen(D)||tkLook(t)===id)return false;(profile.toolLook=profile.toolLook&&typeof profile.toolLook==='object'?profile.toolLook:{})[t]=id;saveProfile();
  if(DY.pics)for(const k in DY.pics)if(k.endsWith(':'+t))delete DY.pics[k];
  if(t==='hoverboard')for(const[k,r]of Object.entries(state.items))if(r.type==='hoverboard'&&objs.items.get(k)){removeObj('items',k);addObj('items',k,r);if(BOARD.ride&&BOARD.ride.key===k)BOARD.ride.o=objs.items.get(k);}
  hotSig='';renderHot();try{profPushSoon();}catch(e){}return true;};
$('invItemCraft').insertAdjacentHTML('beforebegin','<div id="tkRow" role="radiogroup" aria-label="Style" hidden></div>');
const row=$('tkRow'),owned=t=>(profile.res[t]||0)>0||t==='hoverboard'&&!!BOARD.ride;
window.tkLooksRow=()=>{const t=IVP.k,on=!!t&&LOOKS.includes(t)&&owned(t);row.hidden=!on;$('invItem').classList.toggle('tkOn',on);if(!on){row.innerHTML='';return;}const w=tkLook(t);row.style.setProperty('--n',Math.ceil(TGL.T[t].length/2));
  row.innerHTML=TGL.T[t].map(D=>{const o=tkOpen(D),k=t+':'+D.id;return`<button role="radio" data-look="${D.id}" aria-checked="${D.id===w}" class="${o?'':'no'}" ${o?'':'aria-disabled="true"'} title="${esc(D.name)}${o?'':' · '+esc(whereOf(D))}" aria-label="${esc(D.name)}${o?'':' ('+esc(whereOf(D))+')'}"><img data-tk="${k}" src="${want(t,D.id)}" alt="" draggable="false">${o?'':`<small>${esc(whereOf(D).replace('Intergalactic ',''))}</small>`}</button>`;}).join('');};
row.addEventListener('click',e=>{const b=e.target.closest('[data-look]'),t=IVP.k;if(!b||!t||b.classList.contains('no'))return;if(!tkSet(t,b.dataset.look))return;cue('swap');row.querySelectorAll('button').forEach(q=>q.setAttribute('aria-checked',String(q===b)));renderInv();ivpModel(t);});
{const f0=craftFill;craftFill=function(c){f0(c);const s=c?c.id+owned(c.id)+tkSig():'';if(row.dataset.s!==s||!c){row.dataset.s=s;tkLooksRow();}};}
const tkSig=()=>IVP.k&&LOOKS.includes(IVP.k)?tkLook(IVP.k)+TGL.T[IVP.k].filter(tkOpen).length:'';

/* ---- the Diary, the profile page (others see your look: `tl`) ---- */
/* how each lies for its picture in the Diary */const DV={hoverboard:{yaw:.7,pitch:.55},drill:{yaw:.5,pitch:.1},suit:{yaw:.45,pitch:.06},vit:{yaw:.5,roll:-.28,pitch:.12}};
window.tkDiary=t=>{const v=(g,d)=>{if(g)g.userData.dv=d;return g;};return TOOLS.includes(t)?tkModel(t,tkLook(t),1.7):t==='hoverboard'?v(tkModel(t,tkLook(t)),DV.hoverboard):ARMORS[t]?v(armorModel(t),DV.suit):USE[t]?v(tkVit(t),DV.vit):t==='drill'?v(lhMake('drill'),DV.drill):null;};
{const p0=profPublic;profPublic=function(){const d=p0();if(d.tool&&LOOKS.includes(d.tool))d.tl=tkLook(d.tool);return d;};
 const c0=profClean;profClean=function(d,id){const P=c0(d,id);if(P&&P.tool&&tkValid(P.tool,d.tl))P.tl=d.tl;return P;};
 const s0=pfrSet;pfrSet=function(P){s0(P);if(PFR.toon)PFR.toon.toolLook=P.tool?{[P.tool]:P.tl}:{};};}
}
