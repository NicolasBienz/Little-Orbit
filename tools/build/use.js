/* walk up to a placed thing and right click it (after start.sh PORT: go.js, lot.js, sun.js, fast.js, bm.js).
   UDO('sofa',{s:'farm',v:1|2|3})  v 1 first person, 2 third person, 3 third person with the raised view on the lot → what the sign says, what happened, how he got away
   USEALL(['bed','chair'],{v,sty:1}) every style; one line each. UBRK(id,{v}) while it's running: Esc, jump, inventory, Tab, crafting, and always free again after */
(()=>{const W=window;let D0={};W.snd=[];
if(!W.USND){W.USND=1;const s0=sample;sample=function(n,o){W.snd.push(n);return s0(n,o);};}
const key=(c,t='keydown')=>(document.body||W).dispatchEvent(new KeyboardEvent(t,{code:c,key:c.replace(/^Key/,'').toLowerCase(),bubbles:true,cancelable:true}));
const tap=c=>{key(c);STEP(2,.05);key(c,'keyup');};
const open=()=>[...document.querySelectorAll('body>*[id],#ui>*[id]')].concat([...document.querySelectorAll('.brew,#brew')]).filter(e=>!e.hidden&&/^(brew|inv|bprints|swissKit|diary|pins|craft|rocket|rinv|menuWrap|friends|skills|facPanel|mshop|buyLot|profView|sleepBox|brewBox|brewPan|psPick|bigScr|scanScr|worlds|custom|rkCust|pw.*|frPan|labPan|.*Pan|dlg|.*Box|.*Scr)$/.test(e.id)&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity>.05).map(e=>e.id);
const flat=o=>JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(2):v);
const st=()=>({sit:fp?.sit?'sit':'',hs:fp?.hs?fp.hs.k:'',board:fp?.board?'board':'',car:CAR.on?'car':'',phone:PHU.X?'phone':'',scope:scope?'scope':'',rocket:fp?.inRocket?'rocket':'',pan:open().join('+'),dlg:dlg?'talk':'',nofp:fp?'':'NOT WALKING'});
const busy=()=>Object.entries(st()).filter(q=>q[1]).map(q=>q[1]);
const pro=()=>{const o={};for(const k in profile)if(!/needs|skyT|play|stat|xp|t$|psUsed|card|^pw$|^bag$|^mag$|hotSeen|^res$|^fridges$|fresh|quest|dlog/.test(k))o[k]=flat(profile[k]);return o;};
const tip=()=>{const e=$('bpTip');return e.classList.contains('on')?e.textContent.replace(/\s+/g,' ').trim():'';};
W.UCLEAN=()=>{try{brewEl().hidden=true;}catch(e){}for(const id of open()){const e=$(id);if(e)e.hidden=true;}if(dlg)try{closeDlg();}catch(e){dlg=null;}document.body.classList.remove('invopen','craftonly');if(fp){fp.sit=null;fp.hs=null;}keys.clear();state.walls={};for(const k in state.floors)delete state.floors[k];if(!fp)enterFP(L_(5,9,0),L_(5,5,0));BMR0();};
const BMR0=()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];state.storage={};rebuild();commit();};
const hits=k=>{const f=ray.far;ray.far=12;let ok=false;for(const h of ray.intersectObjects(groups.items.children,true)){let a=h.object;while(a&&!a.userData.key)a=a.parent;if(a&&a.visible){ok=a.userData.key===k;if(ok)W.UHIT=h.point.clone();break;}}ray.far=f;return ok;};
/* turn his eyes until the crosshair is really on it, as somebody would */
const aimAt=(k,g,b,T)=>{const c=b.getCenter(new V3()),s=b.getSize(new V3()),L=[T];for(const y of[0,.25,-.25,.42,-.42])for(const x of[0,.25,-.25,.45,-.45])for(const z of[.45,0])L.push(g.localToWorld(new V3(c.x+x*s.x,c.y+y*s.y,c.z+z*s.z)));
 for(const P of L){for(let n=0;n<4;n++){STEP(1,.03);aimCenter();const o=ray.ray.origin,d=ray.ray.direction,w=P.clone().sub(o).normalize(),u=fp.p,az=v=>{const h=v.clone().addScaledVector(u,-v.dot(u)).normalize();return h;};const A=az(d),B=az(w),yaw=Math.atan2(new V3().crossVectors(A,B).dot(u),A.dot(B));fp.f.applyAxisAngle(u,yaw).normalize();fp.pitch=Math.max(-1.3,Math.min(1.3,fp.pitch+Math.asin(w.dot(u))-Math.asin(d.dot(u))));}
  STEP(1,.03);aimCenter();if(hits(k)){STEP(14,.07);return true;}}W.UMISS=1;return false;};
W.LOOKTO=P=>{for(let n=0;n<4;n++){STEP(1,.03);aimCenter();const w=P.clone().sub(ray.ray.origin).normalize(),d=ray.ray.direction,u=fp.p,az=v=>v.clone().addScaledVector(u,-v.dot(u)).normalize(),A=az(d),B=az(w);fp.f.applyAxisAngle(u,Math.atan2(new V3().crossVectors(A,B).dot(u),A.dot(B))).normalize();fp.pitch+=Math.asin(w.dot(u))-Math.asin(d.dot(u));}};
/* put it down, stand before it */
W.USET=(id,o={})=>{const x=ITEM_BY[id],v=o.v||1;UCLEAN();const lk=o.s?{lk:{s:o.s}}:{},wall=!!x.wall;let k;
 if(wall){for(let i=3;i<8;i++)state.walls[wk('tst',i,5,0,0)]={lot:'tst',i,j:5,d:0,l:0,style:'wbrik'};const r={type:id,lot:'tst',l:0,i:5,j:5,rot:0,...lk,...o.rec};k=itemKeyFor(r);state.items[k]=r;}
 else k=PUT(id,5.5,5.5,0,{...lk,...(x.grow?{t0:Date.now()-(o.ripe?1e10:0)}:{}),...o.rec});
 rebuild();commit();for(let i=0;i<4;i++)try{finRun(1e9);}catch(e){}tap('Digit6');STEP(3,.05);
 const g=objs.items.get(k);if(!g)return null;g.updateMatrixWorld(true);const b=new THREE.Box3();g.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry){m.geometry.computeBoundingBox();const q=m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().copy(g.matrixWorld).invert().multiply(m.matrixWorld));if(isFinite(q.min.x))b.union(q);}});
 if(b.isEmpty())return null;/* nothing of its own to measure (stick, pebble: drawn many at once): he'd be put at NaN */
 const c=b.getCenter(new V3()),dist=(o.d??.75),a=(o.a||0)*Math.PI/180;
 const hy=Math.min(b.max.y,Math.max(b.min.y,o.h??Math.min(1.1,(b.min.y+b.max.y)/2)));
 let e=new V3(c.x+Math.sin(a)*(b.max.x-c.x+dist),0,c.z+Math.cos(a)*(b.max.z-c.z+dist));
 const S=g.localToWorld(e.clone()),T=g.localToWorld(new V3(c.x,hy,c.z));
 fp.tp=v>1;fp.front=false;SET.lotcam=v===3;TPME(S.normalize(),{at:T});STEP(v===3?14:4,v===3?.3:.05);if(v===3){STEP(14,.1);camera.updateMatrixWorld();const w=T.clone().project(camera);LOTCAM.mx=(w.x+1)/2*innerWidth;LOTCAM.my=(1-w.y)/2*innerHeight;const X0=LOTCAM.mx,Y0=LOTCAM.my;find:for(let r=0;r<110;r+=11)for(let q=0;q<(r?10:1);q++){W.UL=k;LOTCAM.mx=X0+r*Math.cos(q*.628);LOTCAM.my=Y0+r*Math.sin(q*.628);aimCenter();if(hits(k))break find;}STEP(14,.05);}else{fp.p.copy(S.normalize());aimAt(k,g,b,T);}
 return{k,T,b,v};};
W.UGO=()=>{useSend('keydown');STEP(2,.05);useSend('keyup');};
/* free: can he walk away? */
const away=()=>{const p=fp.p.clone();let m=0;for(const c of['KeyS','KeyA','KeyD','KeyW']){key(c);STEP(10,.06);key(c,'keyup');m=Math.max(m,fp?fp.p.angleTo(p)*R:0);if(m>.7)break;}return+m.toFixed(2);};
const leave=()=>{const L=[];for(let n=0;n<6;n++){for(let i=0;i<120&&fp&&fp.hs&&!open().length&&!dlg;i++)STEP(1,.1);const b=busy();if(!b.length)break;const w=b.join('+');
  if(/sit|board|car|phone|cook/.test(w)&&!/Pan|Box|inv/.test(w)&&n<2){UGO();L.push('use');}else{tap('Escape');L.push('esc');}
  for(let i=0;i<80&&busy().length;i++){STEP(5,.1);if(busy().join('+')!==w)break;}}
 const b=busy();if(b.length)L.push('STUCK in '+b.join('+'));return L.join(',');};
W.USTATE=()=>busy().join('+');W.ULEAVE=leave;W.UAWAY=away;W.UTIP=tip;
W.UDO=(id,o={})=>{try{W.UMISS=0;const Q=USET(id,o);if(!Q)return id+' not drawn';const t=tip();TL.length=0;W.snd=[];const p0=pro(),i0=flat(state.items[Q.k]),c0=state.credits,y0=fp.y;
 UGO();STEP(8,.08);const b=busy(),R1=[];if(b.length)R1.push(b.join('+'));const i1=state.items[Q.k]?flat(state.items[Q.k]):'GONE';if(i1!==i0)R1.push('rec '+(i1==='GONE'?i1:Object.keys(state.items[Q.k]).filter(z=>flat(state.items[Q.k][z])!==flat(JSON.parse(i0)[z])).join(',')));
 const p1=pro(),dk=Object.keys(p1).filter(z=>p1[z]!==p0[z]);if(dk.length)R1.push('profile '+dk.join(','));if(state.credits!==c0)R1.push('money '+(state.credits-c0));if(TL.length)R1.push('"'+TL.splice(0).join(' | ')+'"');
 let l='';if(b.length){l=leave();}const m=fp?away():-1;const bad=[];if(UMISS)bad.push('could not aim at it');if(m<.5)bad.push('CANT WALK '+m);if(/STUCK/.test(l))bad.push(l);const did=R1.length||W.snd.length;if(t&&!did)bad.push('SIGN BUT NOTHING');if(!t&&R1.length)bad.push('NO SIGN');
 return`${id}${o.s?'/'+o.s:''} v${o.v||1} | ${t||'-'} | ${R1.join('; ')||'-'}${W.snd.length?' ~'+[...new Set(W.snd)].slice(0,4).join(','):''} | ${l||''}${bad.length?' !! '+bad.join('; '):''}`;}catch(e){return`${id}${o.s?'/'+o.s:''} v${o.v||1} ERROR ${e.message} ${(e.stack||'').split('\n')[1]||''}`;}};
W.USEALL=(L,o={})=>{const out=[];for(const id of L){const S=o.sty&&ITEM_BY[id].sty?ITEM_BY[id].sty.styles.map(s=>s.id):[null];for(const s of S)out.push(UDO(id,{...o,s}));}return out.join('\n');};
/* interruptions while it runs */
W.UBRK=(id,o={})=>{const out=[];for(const[n,f]of[['esc',()=>tap('Escape')],['jump',()=>tap('Space')],['inv',()=>tap('KeyI')],['tab',()=>tap('Tab')],['craft',()=>tap('KeyE')],['skills',()=>tap('KeyK')],['view',()=>tap('KeyV')],['shoot',()=>leftUse()],['use2',()=>UGO()]])for(const w of[.15,1.6]){try{const Q=USET(id,o);UGO();STEP(Math.ceil(w/.05),.05);const b=busy().join('+');f();STEP(20,.06);const c=busy().join('+');const l=leave(),m=fp?away():-1;out.push(`${n}@${w}: ${b||'-'}→${c||'-'} ${l}${m<.5?' CANT WALK '+m:''}`);}catch(e){out.push(`${n}@${w} ERROR ${e.message} ${(e.stack||'').split('\n')[1]}`);}}return id+(o.s?'/'+o.s:'')+' v'+(o.v||1)+'\n  '+out.join('\n  ');};
return'UDO ready';})()
