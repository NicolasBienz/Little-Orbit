/* ---------- crop DNA, seeds and the Lab (the user's rules) ----------
   Every crop has 8 values, each a grade F D C- C+ B- B+ A- A+ S+ worth 0..8; what it sells for when it's grown is their sum (0..64), whatever crop it is.
   rec.dna = 8 digits 0..8, always best first (so two seeds with the same values are the same seed and stack). A crop without any gets its own at random
   (dnaOf). Your crosshair on a crop shows its line. E on one that's still growing pulls it up and gives its seed: profile.res['sd_<crop>_<dna>'], made known
   to the bag by seedReg. Click with a seed in hand plants it (seedSpot, seedPlant). Taken away in build mode a crop goes to storage with its DNA (state.stDna).
   The Lab ('dnalab', E: labOpen): two seeds become one with 4 random values of each (it's the first one's kind; both are used up), or copy a seed for ₵100. */
const DNA_G=['F','D','C-','C+','B-','B+','A-','A+','S+'],DNA_ODDS=[14,18,19,17,13,9,6,3,1],LAB_COPY=100;
var SEED_T={wheat:['Wheat','#e8b93c'],sunflower:['Sunflower','#f59a1c'],carrot:['Carrot','#f0702a'],corn:['Corn','#7cc04a'],pumpkin:['Pumpkin','#d9582b'],potato:['Potato','#b98a4e'],strawberry:['Strawberry','#f0405a'],tomato:['Tomato','#e8452c'],pepper:['Pepper','#c9202a'],lettuce:['Lettuce','#a4d65e'],onion:['Onion','#a8386e'],apple:['Apple tree','#d8323a'],banana:['Banana tree','#ffd83a'],cocoa:['Cocoa tree','#8a4a26']};
const dnaSort=s=>[...s].sort((a,b)=>b-a).join(''),dnaSum=s=>{let n=0;for(const c of s)n+=+c;return n;},dnaOk=s=>typeof s==='string'&&/^[0-8]{8}$/.test(s);
function dnaRoll(){let s='';for(let i=0;i<8;i++){let r=Math.random()*100,k=0;while(k<8&&(r-=DNA_ODDS[k])>=0)k++;s+=k;}return dnaSort(s);}
function dnaOf(rec){if(!dnaOk(rec.dna))rec.dna=dnaRoll();return rec.dna;}
/* what one harvest of this thing pays */
function cropPays(rec,d){return SEED_T[rec.type]?dnaSum(dnaOf(rec)):d.value;}
const dnaHTML=(s,on)=>`<span class="dna" aria-label="DNA ${[...s].map(c=>DNA_G[c]).join(' ')}">${[...s].map((c,i)=>`<i class="g${c}${on?(on.includes(i)?' in':' out'):''}">${DNA_G[c].replace('-','−')}</i>`).join('')}</span>`;
/* ---- seeds in the bag ---- */
const seedKey=(type,dna)=>'sd_'+type+'_'+dnaSort(dna),isSeed=k=>typeof k==='string'&&k.startsWith('sd_');
function seedOf(k){const m=/^sd_([a-z]+)_([0-8]{8})$/.exec(k||'');return m&&SEED_T[m[1]]?{k,type:m[1],dna:m[2],n:profile.res[k]||0,worth:dnaSum(m[2])}:null;}
const SEED_KNOWN=new Set();
function seedReg(k){if(SEED_KNOWN.has(k))return;const s=seedOf(k);if(!s)return;SEED_KNOWN.add(k);const[n,c]=SEED_T[s.type],nm=n+' seed · '+[...s.dna].map(x=>DNA_G[x]).join(' ');INV.push([k,nm]);RESN[k]=n.toLowerCase()+' seeds';ITEM_WORTH[k]=s.worth;
  ICON[k]=IVI(`<path d="M7 5.5h18v22H7z" fill="#fff3d6"/><path d="M7 5.5h18v6H7z" fill="${c}"/><path d="M10 5.5v2.5M14 5.5v2.5M18 5.5v2.5M22 5.5v2.5" stroke-width="1.4"/>`).replace('</g></svg>',`</g><text x="16" y="23.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="11" fill="#14112b">${s.worth}</text></svg>`);}
function seedRegAll(){fishRegAll();for(const I of[profile.res,profile.rinv])if(I)for(const k in I)if(k.charCodeAt(0)===115&&isSeed(k)&&!SEED_KNOWN.has(k)){if(!(I[k]>0)&&I===profile.res){delete I[k];continue;}seedReg(k);}}
{const f=bagSync;bagSync=function(){seedRegAll();return f();};}{const f=hotSync;hotSync=function(){seedRegAll();return f();};}seedRegAll();
const seedList=()=>Object.keys(profile.res).filter(k=>isSeed(k)&&profile.res[k]>0).map(seedOf).filter(Boolean).sort((a,b)=>b.worth-a.worth||(a.k<b.k?-1:1));
function seedRoom(k){return(profile.res[k]||0)>0||bagHasRoom()||profile.hot.includes(null);}
function seedAdd(k,n){seedReg(k);profile.res[k]=Math.min(STACK_MAX,(profile.res[k]||0)+n);if(!(profile.res[k]>0))delete profile.res[k];}
/* seeds live in your bag, not in the world, so a step back in build mode must not bring a pulled-up crop back as well */
function dnaNoUndo(){undoStack.length=0;redoStack.length=0;}
/* ---- in storage a crop keeps its DNA ---- */
function cropStash(rec){if(rec&&SEED_T[rec.type]&&dnaOk(rec.dna)){const S={...(state.stDna||{})};S[rec.type]=[...(S[rec.type]||[]),rec.dna].slice(-200);state.stDna=S;}}
function cropUnstash(rec,had){const L=state.stDna&&state.stDna[rec.type];if(!L||!L.length)return;const K=L.slice(-Math.max(0,had));if(K.length)rec.dna=K.pop();state.stDna={...state.stDna,[rec.type]:K};}
/* ---- on foot ---- */
const dnaMine=()=>!state.visit||state.visit==='nhome';
/* nothing is opened through a wall that stands clearly in front of it (first person: in third person the camera itself may look through one) */
const thruWall=o=>{if(!fp||fp.tp||!state.items[o.userData.key].lot)return false;const h=ray.intersectObject(o,true)[0];return!!h&&h.distance>.7&&!!pickObj([groups.walls],h.distance-.35);};
function labCropAt(){const o=pickObj([groups.items],4.5),rec=o&&state.items[o.userData.key];return rec&&!rec.bp&&!thruWall(o)?{rec,key:o.userData.key,def:ITEM_BY[rec.type]}:null;}
function seedPick(x){const k=seedKey(x.rec.type,dnaOf(x.rec));if(!dnaMine()||farmTheirs(x.key))return toast('This crop isn\'t yours to pick');if(!seedRoom(k))return toast('Your bag is full · make room for the seed');
  dnaNoUndo();try{if(typeof cropHarvest==='function'&&growP(x.rec,x.def.grow)>.4)cropHarvest(x.key,false);}catch(e){}delete state.items[x.key];removeObj('items',x.key);seedAdd(k,1);commit();saveProfile();renderInv();hotSig='';renderHot();
  sample('foley-fabric-slide',{rate:1.6,g:.45,dur:.35});sample('pop-large-out',{at:.12,rate:1.3,g:.4});toast(`${SEED_T[x.rec.type][0]} seed · worth ₵${dnaSum(x.rec.dna)}`,true);}
/* where the seed in your hand would go: {ok, why, rec, put(o)} */
function seedSpot(type){const f0=ray.far;ray.far=5.5;try{if(!dnaMine())return{ok:false,why:'Seeds only grow on your own planets'};
  const P=pickLot();if(P){const full={lot:P.lot,l:lvl,type,rot:0},c=snapOrigin(full,P.gi,P.gj,0,P.F),[i,j]=tileOf(P.F,c),rec={lot:P.lot,i,j,l:lvl,gx:c[0],gy:c[1],type,rot:0},fit=lotFits(P.F,rec);
    return{ok:fit.ok&&!state.items[itemKeyFor(rec)],why:fit.why==='edge'?'It has to fit on the lot':fit.why?`No room · ${fit.why} is in the way`:'That spot is taken',rec,put:o=>frameOnLot(o,P.F,c[0],c[1],lotY(rec)+.05,0)};}
  const h=ray.intersectObject(planet,false)[0];if(!h)return null;const d=h.point.clone().normalize(),f=fFor(d),ok=freeOk(d,radOf(type));
  return{ok,why:waterDist(d)<radOf(type)*.6?'Too wet to plant here':'Too close to something else',rec:{type,p:d.toArray(),f:f.toArray()},put:o=>freeFrame(o,d,f,.06)};}finally{ray.far=f0;}}
function seedPlant(k){const s=seedOf(k);if(!s||!s.n)return;const S=seedSpot(s.type);if(!S)return toast('Aim at the ground in front of you to plant it');if(!S.ok)return toast(S.why);
  const rec={...S.rec,t0:Date.now(),dna:s.dna};if(cropTree(s.type))rec.yt=1;const key=rec.lot?itemKeyFor(rec):'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  dnaNoUndo();state.items[key]=rec;addObj('items',key,rec);seedAdd(k,-1);commit();saveProfile();renderInv();hotSig='';renderHot();spearThrust=.35;sample('impact-light-soft',{rate:1.1,g:.45});sample('foley-fabric-slide',{at:.05,rate:1.3,g:.35,dur:.3});}
{const f0=fpInteract;fpInteract=function(how){if(fp&&!dlg&&!fp.hs&&!fp.inRocket&&!fp.dive&&!fp.sit&&!fp.board&&!NEED.trip&&!VIT.down&&!(PET&&PET.carry)&&(how==='key'||how==='click')){const hk=heldItem();if(how==='key'||isSeed(hk)){aimCenter();const x=labCropAt();
    if(x&&how==='key'&&x.rec.type==='dnalab'){labOpen();return;}
    if(x&&SEED_T[x.rec.type]){if(growP(x.rec,x.def.grow)>=1)return f0(how);if(how==='key'){seedPick(x);return;}}
    if(how==='click'&&isSeed(hk)&&!(x&&x.rec.type==='wreck')){seedPlant(hk);return;}}}
  return f0(how);};}
/* the line under your crosshair, and the ring where a seed would go */
let seedRing=null,dnaTip='';
function seedRingShow(S,type){if(!S||!S.put){if(seedRing)seedRing.visible=false;return;}if(!seedRing){const g=new THREE.RingGeometry(.86,1,40);g.rotateX(-Math.PI/2);seedRing=new THREE.Group();const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));m.raycast=()=>{};m.userData.noShadow=1;seedRing.add(m);scene.add(seedRing);}
  S.put(seedRing);seedRing.scale.setScalar(radOf(type));seedRing.children[0].material.color.set(S.ok?0x7cff8a:0xff4a5c);seedRing.visible=true;}
const dnaSecs=s=>s>=5400?Math.round(s/360)/10+' h':s>=90?Math.ceil(s/60)+' min':Math.max(1,Math.ceil(s))+' s';
function dnaTipHTML(){if(fp.hs||fp.inRocket||fp.dive||fp.sit||dlg)return'';aimCenter();const x=labCropAt(),hk=heldItem(),s=isSeed(hk)&&seedOf(hk);let ring=null,out='';
  if(x&&x.rec.type==='dnalab')out=`<b>The Lab</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Work with your seeds</span></div>`;
  else if(x&&SEED_T[x.rec.type]){const p=growP(x.rec,x.def.grow),d=dnaOf(x.rec);out=`<b>${esc(x.def.name)}</b> · ${p>=1?'ready':`${Math.floor(p*100)}% grown · ${dnaSecs((1-p)*x.def.grow)} left`}${dnaHTML(d)}${farmTheirs(x.key)?'':`<small>${x.rec.inv?`Inventory · ${x.rec.type==='sunflower'?'seeds and oil':'food'} in your bag when it's grown`:`Autosell · ₵${dnaSum(d)} when it's grown`}</small>`}${dnaMine()?`<div class="keys"><span><kbd>${kbName(kbBind('crop'))}</kbd>${x.rec.inv?'Set to autosell':'Set to inventory'}</span>${p<1?'<span><kbd class="rc" aria-label="Right click"></kbd>Pick it now for its seed</span>':''}</div>`:''}`;}
  else if(s){ring=seedSpot(s.type);out=`<b>${SEED_T[s.type][0]} seed</b>${dnaHTML(s.dna)}${ring?ring.ok?`<div class="keys"><span>${LMB_ICON}Plant it here</span></div>`:`<small>${ring.why}</small>`:'<small>Aim at the ground to plant it</small>'}`;}
  seedRingShow(ring,s&&s.type);return out;}
{const f0=updateBpTip0;updateBpTip0=function(el){const h=dnaTipHTML();if(h){if(dnaTip!==h||!el.querySelector('.dna,kbd')){el.innerHTML=h;dnaTip=h;}el.classList.add('on','dnaT');return;}dnaTip='';el.classList.remove('dnaT');return f0(el);};}
{const f0=updateBpTip;updateBpTip=function(dt){if(!fp&&seedRing)seedRing.visible=false;return f0(dt);};}
/* ---- the Lab ---- */
loadModel('m_lab','m_lab.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
{const it={id:'dnalab',name:'The Lab',cat:'farm',th:'earth',price:500,make(){const g=new THREE.Group(),P=machineModel('m_lab',g);let a=0,l=0,b=0;g.userData.anim=t=>{const dt=Math.min(.1,Math.max(0,t-l));l=t;const w=t<LAB.till?1:0;b+=(w-b)*Math.min(1,dt*4);a+=dt*(.7+9*b);
    machSpin(P.Helix,a);machSpin(P.Gear,a*.8);machSpin(P.SeedA,t*.9);machSpin(P.SeedB,-t*.9);for(const[X,k]of[[P.SeedA,0],[P.SeedB,2]])machSlide(X,.03*Math.sin(t*2+k)*(1+2*b));machGlow(P.Glow,.85+.15*Math.sin(t*3)+b*.7*Math.abs(Math.sin(t*14)));};return g;}};ITEMS.push(it);ITEM_BY[it.id]=it;}
var LAB={a:null,b:null,res:null,till:0};
MOUSE_PANELS.push('labPan');
function labSeedCard(s){const on=LAB.a===s.k||LAB.b===s.k,used=(LAB.a===s.k?1:0)+(LAB.b===s.k?1:0);return`<div class="lbS${on?' on':''}"><button class="lbP" data-pick="${s.k}" ${used>=s.n?'data-full="1"':''} aria-pressed="${on}"><span class="lbI">${ICON[s.k]}${s.n>1?`<b>×${stackTxt(s.n)}</b>`:''}</span><span class="lbT"><b>${SEED_T[s.type][0]}</b><small>worth ₵${s.worth}</small>${dnaHTML(s.dna)}</span></button><button class="lbC" data-copy="${s.k}" ${state.credits<LAB_COPY?'disabled':''} title="Make another one just like it">Copy<small>₵${LAB_COPY}</small></button></div>`;}
function labSlot(w,k,on){const s=k&&seedOf(k);return`<button class="lbSl${s?'':' none'}" data-slot="${w}" aria-label="${s?'Take this seed out':'Empty'}">${s?`<span class="lbI">${ICON[k]}</span><b>${SEED_T[s.type][0]}</b>${dnaHTML(s.dna,on)}`:`<em>${w==='a'?'First seed':'Second seed'}</em><small>Pick one from your seeds</small>`}</button>`;}
function labRender(){const el=$('labPan');if(!el||el.hidden)return;for(const w of['a','b'])if(LAB[w]&&!((profile.res[LAB[w]]||0)>0))LAB[w]=null;if(LAB.a&&LAB.a===LAB.b&&(profile.res[LAB.a]||0)<2)LAB.b=null;
  const L=seedList(),r=LAB.res,sc=el.querySelector('.lbL')?.scrollTop||0,A=r?r.a:LAB.a,B=r?r.b:LAB.b,ok=LAB.a&&LAB.b&&!r;
  el.innerHTML=`<div class="lbBox" role="dialog" aria-label="The Lab"><header><h2>The Lab</h2><span class="lbM">₵ ${crFree()?'∞':fmt(state.credits)}</span><button class="lbX" data-x="1" aria-label="Close">✕</button></header>
   <div class="lbB"><section class="lbL" aria-label="Your seeds"><h3>Your seeds</h3>${L.length?L.map(labSeedCard).join(''):'<p>No seeds yet. Aim at a crop that\'s still growing and right click: you get its seed, with its DNA.</p>'}</section>
   <section class="lbR"><div class="lbTwo">${labSlot('a',A,r&&r.ia)}<i class="lbPlus">+</i>${labSlot('b',B,r&&r.ib)}</div>
    ${r?`<div class="lbNew"><span class="lbI">${ICON[r.k]}</span><div><b>New ${SEED_T[seedOf(r.k).type][0].toLowerCase()} seed</b><small>worth ₵${seedOf(r.k).worth}</small></div>${dnaHTML(seedOf(r.k).dna)}</div><button class="pri" data-again="1">Combine more</button>`
     :`<p class="lbN">${LAB.a&&LAB.b?`4 random values from each make a new ${SEED_T[seedOf(LAB.a).type][0].toLowerCase()} seed. Both seeds are used up.`:'Pick two seeds. The new one gets 4 random values from each.'}</p><button class="pri" data-mix="1" ${ok?'':'disabled'}>Combine</button>`}</section></div></div>`;
  const l=el.querySelector('.lbL');if(l)l.scrollTop=sc;}
function labOpen(){let el=$('labPan');if(!el){el=document.createElement('div');el.id='labPan';document.body.appendChild(el);el.addEventListener('click',e=>{const q=s=>e.target.closest('['+s+']');let b;
      if(e.target===el||q('data-x'))labClose();else if(b=q('data-copy'))labCopy(b.dataset.copy);else if(b=q('data-pick'))labPick(b.dataset.pick);else if(q('data-mix'))labMix();else if(q('data-again')){LAB.res=null;labRender();}
      else if((b=q('data-slot'))&&!LAB.res&&LAB[b.dataset.slot]){LAB[b.dataset.slot]=null;cue('take');labRender();}});}
  LAB.res=null;el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}labRender();}
function labClose(){const el=$('labPan');if(el)el.hidden=true;LAB.a=LAB.b=LAB.res=null;canvas.focus();try{if(fp)lockPointer();}catch(e){}}
function labPick(k){if(LAB.res){LAB.res=null;}const n=profile.res[k]||0,used=(LAB.a===k?1:0)+(LAB.b===k?1:0);if(used>=n){if(LAB.b===k)LAB.b=null;else LAB.a=null;}else if(!LAB.a)LAB.a=k;else LAB.b=k;cue('put');labRender();}
function labCopy(k){if(!((profile.res[k]||0)>0))return;if(state.credits<LAB_COPY)return toast(`You need ₵${LAB_COPY} to copy a seed`);state.credits-=LAB_COPY;seedAdd(k,1);dnaNoUndo();commit();saveProfile();hotSig='';renderHot();LAB.till=WU.uTime.value+1;sample('pop-large-bubble',{rate:1.4,g:.4});sample('pop-large-bubble',{at:.09,rate:1.7,g:.35});labRender();}
const four=()=>{const a=[0,1,2,3,4,5,6,7];for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,4);};
function labMix(){const{a,b}=LAB,A=seedOf(a),B=seedOf(b);if(!A||!B||LAB.res||A.n<(a===b?2:1)||B.n<1)return;const ia=four(),ib=four(),k=seedKey(A.type,ia.map(i=>A.dna[i]).join('')+ib.map(i=>B.dna[i]).join(''));
  seedAdd(a,-1);seedAdd(b,-1);seedAdd(k,1);dnaNoUndo();saveProfile();hotSig='';renderHot();LAB.res={a,b,ia,ib,k};LAB.a=LAB.b=null;LAB.till=WU.uTime.value+1.8;for(let i=0;i<8;i++)sample('pop-large-bubble',{at:.12+i*.09,rate:1+i*.1,g:.26});cue('labDone',{at:.85});labRender();}
addEventListener('keydown',e=>{const el=$('labPan');if(el&&!el.hidden&&(e.code==='Escape'||e.code==='KeyE'||e.code==='Use')){e.preventDefault();e.stopImmediatePropagation();labClose();}},true);
/* a seed in Little's hand: its paper packet */
{const f0=lhMake;lhMake=function(k){const s=seedOf(k);if(!s)return f0(k);const g=new THREE.Group(),add=(geo,c,x,y,z)=>{const o=new THREE.Mesh(geo,toonMat(c));o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  add(new THREE.BoxGeometry(.12,.15,.022),'#fff3d6',0,.05,0);add(new THREE.BoxGeometry(.124,.045,.026),SEED_T[s.type][1],0,.108,0);const d=add(new THREE.SphereGeometry(.026,12,8),SEED_T[s.type][1],0,.035,.012);d.scale.set(.8,1.25,.4);lhInk(g);g.scale.setScalar(1.5);return g;};}
