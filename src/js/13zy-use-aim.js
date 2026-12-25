/* ---------- the thing you look at is the thing that answers ----------
   Some things answer to standing beside them (jukebox, first-aid kit, telephone, weapon rack, car...). When the crosshair (or the pointer, in the raised view) is on another
   thing that can be used, or on a door, that one wins: `useAim()` = {key,type,door} of what is looked at within 3.3 m and can be used, or null. A new thing that answers to being near:
   put its function in the list below. The signs of things that had none are here too: seats and the jukebox (end of the file). */
var useAim,useSmall;
{/* how near those have to be */const RN={jukebox:1.8,swisskit:2.6,lucauld:1.9,mdrillbox:2,phone:1.8},_uP=new THREE.Vector3(),_uQ=new THREE.Vector3();let at=-9,last=null;const usable=(r,k)=>{const d=ITEM_BY[r.type];if(!d||r.bp)return false;
  return!!(NEED_USE[r.type]||typeof opnHas==='function'&&opnHas(k)||stySeat(r)||r.type==='chair'||r.type==='sofa2'||(LAMP_AUTO.has(r.type)&&ROOM.lamps.has(k))||FR_BOX[r.type]||kcOfType(r.type)||['phone','jukebox','swisskit','lucauld','beetle','gcabinet','telescope','wreck','dnalab','mdrillbox','wpnrack','wpnstand','dtrophy','dglobe','dmobile'].includes(r.type)||d.grow&&growP(r,d.grow)>=1);};
 useAim=(fresh=0)=>{const n=useAim.f;if(!fresh&&n-at<5)return last;at=n;last=null;if(!fp||fp.inRocket)return null;const f0=ray.far;ray.far=Math.min(f0,LOTCAM.on?9:8);
  try{aimCenter();const o=pickObj([groups.walls,groups.items],3.3);if(o){if(o.userData.kind==='doors')last={key:o.userData.key,door:1};else{const k=o.userData.key,r=o.userData.kind==='walls'?null:state.items[k];if(r&&usable(r,k)&&!(RN[r.type]&&o.getWorldPosition(_uP).distanceTo(_uQ.copy(fp.p).multiplyScalar(R+(fp.y||0)))>RN[r.type]))last={key:k,type:r.type};}}}finally{ray.far=f0;}return last;};
 useAim.f=0;/* counts frames (pokeTick) */
 /* f: a function that finds the nearest one (its key) */
 const give=f=>function(...a){if(fp&&fp.sit)return null;/* sitting: a right click gets him up, whatever stands beside him */const k=f.apply(this,a);if(!k||!fp||fp.inRocket)return k;const A=useAim(),key=typeof k==='string'?k:k.key;if(!A||A.key===key)return k;return typeof k==='string'&&!A.door&&state.items[k]?.type===A.type?A.key:null;};
 jbNear=give(jbNear);swissNear=give(swissNear);drillBoxNear=give(drillBoxNear);boardNear=give(boardNear);cauldNear=give(cauldNear);phuNear=give(phuNear);carNear=give(carNear);{const f0=facNear;facNear=function(){return fp&&fp.sit?null:f0();};}
 /* these keep what is near in a variable of their own */
 const hold=fn=>{const A=fp&&!fp.inRocket&&(GHM.near||WPH.near)?useAim(1):null,g=GHM.near,w=WPH.near;if(A){if(g&&A.key!==g)GHM.near=null;if(w&&A.key!==w.k)WPH.near=null;}try{return fn();}finally{if(A){if(g&&!GHM.near)GHM.near=g;if(w&&!WPH.near)WPH.near=w;}}};
 /* the small panels of things (fridge, lab, kit...): the other menus don't open on top of them, Tab goes round their buttons, Esc always closes the brew book (it lost Esc when a button in it was redrawn) */
 const SMALL=['frPan','labPan','swissKit','facPanel','brew','sleepBox'],up=id=>{const e=$(id);return!!e&&!e.hidden&&getComputedStyle(e).display!=='none';};useSmall=()=>!!scope||SMALL.some(up);
 addEventListener('keydown',e=>{const c=e.code;if(!/^(Tab|Escape|Key[IKJMPFBE])$/.test(c)||!fp||!useSmall())return;if(c==='Escape'||c==='KeyE'){if(up('brew')){e.preventDefault();e.stopImmediatePropagation();brewClose();}return;}if(!$('pins').hidden||!$('inv').hidden)return;if(scope&&c==='Tab')e.preventDefault();e.stopImmediatePropagation();},true);
 /* Space gets him up from a seat too */addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||!fp||!fp.sit||fp.hs||fp.inRocket||dlg||mousePanel()||fp.sit.bed||fp.sit.bath||fp.sit.wc||!fp.sit.key||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;e.preventDefault();e.stopImmediatePropagation();fpInteract('key');},true);
 const f0=fpInteract;fpInteract=function(how){if(how==='click')return f0(how);at=-9;return hold(()=>f0(how));};
 const rc=t=>`<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${t}</span></div>`,name=k=>{const r=state.items[k],d=ITEM_BY[r.type],S=r.lk&&d.sty?.by[r.lk.s];return esc((S||d).name);};
 const seat=()=>{if(fp.sit||fp.hs||fp.board||fp.swim||fp.inRocket||dlg)return null;const A=useAim(),r=A&&A.type&&state.items[A.key];return r&&(stySeat(r)||r.type==='chair'||r.type==='sofa2')&&sofaSeatAt()?A.key:null;};
 const u0=updateBpTip0;let was='';updateBpTip0=function(el){return hold(()=>{u0(el);if(el.classList.contains('on')){was='';return;}
  const free=!fp.sit&&!fp.hs&&!fp.inRocket&&!fp.board&&!mousePanel()&&!dlg,s=free&&seat(),j=free&&!s&&jbNear(),w=free&&!s&&!j&&swissNear(),d=free&&!s&&!j&&!w&&drillBoxNear(),h=s?`<b>${name(s)}</b>`+rc('Sit'):j?`<b>${name(j)}</b>`+rc('Next song'):w?`<b>${name(w)}</b>`+rc('Open'):d&&!drillBoxTaken()?`<b>${name(d)}</b>`+rc('Open'):'';
  if(h){if(was!==h||!el.querySelector('kbd')){el.innerHTML=h;was=h;}el.classList.add('on');}else was='';});};}
