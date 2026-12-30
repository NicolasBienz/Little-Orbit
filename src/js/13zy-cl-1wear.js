/* ---------- clothes: whose, when, and kept ---------- (13zy-cl-1wear; notes/clothes.md, "Wearing")
   TOON.cfg.wear = {slot:[id,style,[colours]]} or null: saved with his look (saveLook), sent with it (profLook), and from others only what CLO.clean lets through (profClean).
   · CLO.me = his own cfg. An avatar made from it (T.own) always wears what he wears now; one made from another cfg wears that cfg's own `wear`, and nothing when it has none (whoever copies his cfg to change the skin doesn't get his clothes).
   · CLO.wearNow(T,st) = what is on him this moment: nothing in the bath and shower (a folded heap lies beside it), the outfit "Night" in bed, no top and trousers under a diving suit, no hat under a helmet (T.head.userData.own holds a mark that everybody who puts something on his head hides, as they did with the old hats).
   · Outfits: STORE 'neon-orbit-outfits' [{n, w, t}], at most CLO.OUTN; the one with t 'night' is worn in bed.
   · Today's hats (09, dressHat) go on as garments with `old`: they hang in his head as before, propeller and all. A look saved before (hat, hatCol, hatDes) is turned into wear.hat; both are saved, so an older game still shows the hat.
   · Others' clothes are cut one a frame at most (CLO.wait), so a crowd coming in never stalls. */
{
const HEX=/^#[0-9a-f]{6}$/i,ID=/^[a-z0-9_-]{1,24}$/i;
CLO.me=TOON.cfg;CLO.OUTN=10;
/* only what is a look: known slots, ids, colours. `strict`: only pieces this game has, in the slot they belong to */
CLO.clean=(w,strict)=>{if(!w||typeof w!=='object'||Array.isArray(w))return null;const o={};let n=0;for(const sl of CLO.SLOTS){if(!Object.prototype.hasOwnProperty.call(w,sl))continue;const q=w[sl];if(!Array.isArray(q)||typeof q[0]!=='string'||!ID.test(q[0]))continue;const st=typeof q[1]==='string'&&ID.test(q[1])?q[1]:'';if(strict&&(!Object.prototype.hasOwnProperty.call(CLO.L,q[0])||CLO.L[q[0]].slot!==sl))continue;const G=CLO.L[q[0]],s=G&&(G.styles.find(x=>x.id===st)||(strict?G.styles[0]:null)),m=s?s.c.length:8;const c=(Array.isArray(q[2])?q[2]:[]).slice(0,m).map(v=>typeof v==='string'&&HEX.test(v)?v.toLowerCase():null);while(c.length&&!c[c.length-1])c.pop();o[sl]=[q[0],strict?s.id:st,c];n++;}return n?o:null;};
CLO.same=(a,b)=>JSON.stringify(a||null)===JSON.stringify(b||null);
/* ---- today's hats ---- */
const OLD={cap:'Cap',beanie:'Bobble hat',tophat:'Top hat',straw:'Straw hat'},DES={plain:'Plain',twotone:'Two-tone',stripes:'Stripes',panels:'Panels',propeller:'Propeller'};
for(const k in OLD)CLO.add({id:'old'+k,n:OLD[k],slot:'hat',cat:'hats',old:k,styles:Object.entries(DES).map(([id,n])=>({id,n,c:['#3a7bd5']})),draw(){}});
CLO.oldOf=w=>{const q=w&&w.hat,G=q&&CLO.L[q[0]];return G&&G.old?{hat:G.old,hatDes:DES[q[1]]?q[1]:'plain',hatCol:q[2]&&q[2][0]||'#3a7bd5'}:null;};
{const p0=CLO.put;CLO.put=(T,w)=>{const k=JSON.stringify(w&&w.hat||0),was=T.clK;p0(T,w);if(T.clK===was&&T.clHk===k||!T.head)return;if(T.clHk===k)return;T.clHk=k;if(T.clH){T.clH.traverse(o=>{if(o.isMesh)o.geometry.dispose();});T.clH.removeFromParent();T.clH=null;}
  const O=CLO.oldOf(w);if(!O)return;const g=T.clH=new THREE.Group();dressToon(new THREE.Group(),g,{...O,top:'none',cloth:O.hatCol,hatUp:T.hatUp});try{heroWear(g);}catch(e){}g.traverse(o=>{o.frustumCulled=false;});const b=T.mov&&T.mov.children.find(c=>c.isMesh);if(b)g.traverse(o=>{o.layers.mask=b.layers.mask;});T.head.add(g);if(T.clM)g.visible=T.clM.visible;};}
/* ---- his own look, kept ---- */
{const C=TOON.cfg;let w=C.wear;if(w!==undefined)w=CLO.clean(w);else if(C.hat&&C.hat!=='none'&&OLD[C.hat])w={hat:['old'+C.hat,DES[C.hatDes]?C.hatDes:'plain',[HEX.test(C.hatCol||'')?C.hatCol:'#3a7bd5']]};C.wear=w||null;C.hat='none';}
{const s0=saveLook;saveLook=function(){const r=s0.apply(this,arguments);try{const l=STORE.get('neon-orbit-look');if(l){l.wear=CLO.me.wear||null;Object.assign(l,CLO.oldOf(l.wear)||{hat:'none'});STORE.set('neon-orbit-look',l);}}catch(e){}return r;};
 const p0=profLook;profLook=function(){const o=p0.apply(this,arguments);if(TOON.cfg.wear){o.wear=JSON.parse(JSON.stringify(TOON.cfg.wear));Object.assign(o,CLO.oldOf(o.wear)||{});}return o;};
 const c0=profClean;profClean=function(d,id){const r=c0.apply(this,arguments);if(r&&r.look){const L=d&&d.look,w=L&&CLO.clean(L.wear,1);if(w){r.look.wear=w;r.look.hat='none';}else if(!r.look.hat)r.look.hat='none';}return r;};
 const n0=newLittle;newLittle=function(C){const T=n0.apply(this,arguments);if(!T)return T;T.own=C===CLO.me;T.wear=C&&C.wear&&C.wear!==CLO.me.wear?C.wear:null;T.hatUp=!!(C&&C.hatUp);/* the mark that stands for his hat */const m=T.clM=new THREE.Object3D();T.head.add(m);(T.head.userData.own=T.head.userData.own||[]).push(m);return T;};}
/* ---- outfits ---- */
CLO.outfits=()=>{if(!CLO.OUT){let a=null;try{a=STORE.get('neon-orbit-outfits');}catch(e){}CLO.OUT=(Array.isArray(a)?a:[]).filter(q=>q&&typeof q==='object').slice(0,CLO.OUTN).map(q=>({n:String(q.n||'Outfit').slice(0,20),w:CLO.clean(q.w)||{},t:q.t==='night'?'night':''}));}return CLO.OUT;};
CLO.outSave=()=>{try{STORE.set('neon-orbit-outfits',CLO.outfits());}catch(e){}};
CLO.night=()=>CLO.outfits().find(q=>q.t==='night'&&Object.keys(q.w).length)||null;
/* ---- this moment ---- */
const DIV={feet:['shoes','socks'],body:['top','coat','full','bottom','neck','socks','wrist','gloves'],back:['back'],head:['hat','face'],face:['face'],mouth:['face'],eyes:['face','hat'],belt:[]};
CLO.gone=(T,st)=>{let g='';const D=typeof OGD!=='undefined'&&T.og&&(st.dive!==undefined?st.dive:T.own?{slots:ogSet()}:null),S=D&&D.slots;if(S)for(const k in S)if(S[k]){const q=OGD[S[k]];if(q&&DIV[q.sl])g+=DIV[q.sl].join()+',';}if(T.clM&&!T.clM.visible)g+='hat,';return g;};
/* what the scenes at home do to his clothes: 1 off, 2 night */
CLO.home=()=>{if(typeof fp==='undefined'||!fp)return 0;const H=fp.hs,S=fp.sit;if(H){const t=H.t-H.walk;if(H.k==='bath')return H.ph==='in'?t>1.2:H.ph==='out'?H.t<2.05:1;if(H.k==='shower')return t>.2&&t<6.45?1:0;if(H.k==='bed')return CLO.night()&&(H.ph==='in'?t>.1:H.ph==='out'?H.t<2.7:1)?2:0;return 0;}return S?S.bath?1:S.bed&&CLO.night()?2:0:0;};
CLO.wearNow=(T,st)=>{let w=st.wear!==undefined?st.wear:T.own?CLO.me.wear:T.wear;const h=T.own&&T===TOON.av?+CLO.home():0;if(T===TOON.av)CLO.heapTick(h===1?w:null);if(h===1)w=null;else if(h===2)w=CLO.night().w;if(!w)return null;const g=CLO.gone(T,st);if(!g)return w;const m=T.clMm;if(m&&m.w===w&&m.g===g)return m.r;const r={},L=new Set(g.split(','));for(const sl in w)if(!L.has(sl))r[sl]=w[sl];T.clMm={w,g,r};return r;};
CLO.wearOf=CLO.wearNow;
/* are all its pieces cut? one that isn't is cut now, when nobody else had his turn this frame */
let fr=-1;CLO.ready=w=>{for(const sl in w||{}){const q=w[sl],f=q&&CLO.find(q[0],q[1]);if(!f||f[0].slot!==sl||f[0].old||CLO.G.has(f[0].id+':'+f[1].id))continue;const n=renderer.info.render.frame;if(fr===n)return false;fr=n;CLO.geo(f[0].id,f[1].id);return CLO.ready(w);}return true;};
/* far away the ink line round the cloth is thinner than a pixel and its shadow is that of his body: half the corners gone in a crowd */
const vF=new V3(),far=(T,dt)=>{if((T.clFt=(T.clFt||0)-dt)>0||!T.clO?.length)return;T.clFt=.4+Math.random()*.2;const f=!T.own&&T.root.parent?T.root.getWorldPosition(vF).distanceTo(camera.position)>(T.clFa?13:15):false;if(f===!!T.clFa&&T.clFo===T.clO)return;T.clFa=f;T.clFo=T.clO;for(const o of T.clO)if(o.userData.ink)o.visible=!f;else o.castShadow=!f;};
CLO.wearTick=(T,dt,st)=>{if(!T.U||!T.mov)return;far(T,dt);const w=CLO.wearNow(T,st);if(T.clH&&T.clM)T.clH.visible=T.clM.visible&&!T.armK;if(!w&&!T.clK)return;if(T.clW!==w||T.clAr!==T.armK){if(!T.own&&!T.armK&&w&&!CLO.ready(w)){CLO.tick(T,dt,st);return;}const h=T.clW!==undefined&&T===TOON.av&&(T.clHm|0)!==(+CLO.home()|0);T.clW=w;T.clAr=T.armK;CLO.put(T,T.armK?null:w);if(h&&fp&&fp.hs){const o=T.root.getWorldPosition(new V3());dvPuff(o,8);try{sample('foley-fabric-slide',{g:.4,rate:1.1});}catch(e){}}}if(T===TOON.av)T.clHm=+CLO.home();CLO.tick(T,dt,st);};
/* ---- the heap beside the bath ---- his things folded, in their colours, shoes on the floor beside */
let HP=null;const cOf=(w,sl)=>{const q=w[sl],f=q&&CLO.find(q[0],q[1]);return f?(q[2]&&q[2][0])||f[1].c[0]:null;};
const fold=(x,y,z,c,py,ry)=>{const r=.03,s=new THREE.Shape(),a=x/2-r,b=z/2-r;s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.absarc(a,-b,r,-Math.PI/2,0);s.lineTo(a+r,b);s.absarc(a,b,r,0,Math.PI/2);s.lineTo(-a,b+r);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.lineTo(-a-r,-b);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);const g=new THREE.Group();for(let i=0;i<2;i++){const h=y/2,e=new THREE.ExtrudeGeometry(s,{depth:h-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.007,bevelSegments:3,curveSegments:5}).rotateX(-Math.PI/2);const m=inked(e,i?c:new THREE.Color(c).multiplyScalar(.86).getStyle(),1);m.position.set(i*.006,i*h+.006,0);g.add(m);}g.position.y=py;g.rotation.y=ry;return g;};
CLO.heapTick=w=>{const H=fp&&fp.hs,k=w&&JSON.stringify(w);if(!w){if(HP&&!HP.out){HP.out=1;HP.g.removeFromParent();HP.g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});HP=null;}return;}
 if(HP&&HP.k===k){return;}if(!H||!H.o)return;if(HP){HP.g.removeFromParent();HP=null;}const g=new THREE.Group();let y=0,i=0;for(const sl of['coat','bottom','full','top','neck']){const c=cOf(w,sl);if(!c)continue;const t=sl==='neck'?.04:.065;g.add(fold(.30-.02*i,t,.23-.015*i,c,y,(i%2?-.16:.12)));y+=t;i++;}
 const sh=cOf(w,'shoes');if(sh)for(const s of[-1,1]){const q=inked(new THREE.SphereGeometry(1,20,14),sh,1);q.scale.set(.055,.045,.095);q.position.set(.24+.065*s,.040,.02*s);q.rotation.y=.15*s;g.add(q);const e=inked(new THREE.TorusGeometry(.034,.012,8,18).rotateX(Math.PI/2),sh,1);e.position.set(.24+.065*s,.078,.02*s-.035);g.add(e);}
 if(!g.children.length)return;const P=H.Sp.clone(),U=H.U,sd=hsD(H.o,H.k==='bath'?1:-1,0,0);P.addScaledVector(sd,.55);const F=hsD(H.o,0,0,1);g.position.copy(P).addScaledVector(U,.004);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(U,F).normalize(),U,F));g.traverse(o=>{if(o.isMesh)o.castShadow=true;o.raycast=()=>{};});scene.add(g);HP={k,g};};
/* ---- where others asked for his old hat ---- */
CLO.hat=()=>{const w=CLO.me.wear;return w&&w.hat&&CLO.find(w.hat[0],w.hat[1])||null;};
}
