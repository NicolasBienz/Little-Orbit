/* ---------- water gear ----------
   Everything you make at the sea remote on Atlantis' island (13m8c) and wear or use in the water, on every world with water. This file: what there is (OGD),
   what it does (OGV, the numbers the panel shows are these), wearing it, and its place in the bag. How it looks on him: 13m8b.
   OGD[key] = {n name, sl slot (worn: one of each kind), m models (models/food/dive_*.glb, made by blender/dive), sec section of the panel, need, s stats, d one sentence for the Diary, t more words to find it by, col colours, use, tool}
   profile.dive = {slot: key} what he wears, profile.dvCol = {key: colour}. Worn things aren't in the bag (bagSync), they're in the row over his portrait (13m8c).
   Rules: a helmet takes off mask and snorkel, and the other way round (OG_OFF). Armour and water gear are never worn together: armour on = the gear is put away, not
   lost (ogAct says no), and comes back when the armour comes off; putting gear on takes the armour off. Other players' avatars: st.dive {slots, col}.
   New thing: a row in OGD (and its model), its picture images/ic_<key>.webp (tools/headless/dvicons.js), its effect below or in 13m8b */
var OGV={fin1:1.25,fin2:1.55,swim:1.10,suit:1.20,suitTake:.65,brassTake:.75,air1:45,air2:105,air3:255,airBub:30,airBrass:60,quiet:.6,snork:1.5,sight:1.6,boots:.7,dive:2.2,vest:9.5,vestT:120,net:2,lamp:13,
  scoot:8.5,harp:6,harpT:1.2,harpR:24,bottle:30,spray:60,find:60,max:11.5};
var OG_COL={dvswim:[['Red and cream','#d8342c','#fff1d2','#f5c33b'],['Navy and white','#22407e','#ffffff','#e8453a'],['Black and yellow','#2b2733','#ffd23f','#ffffff'],['Green and cream','#2f8f6b','#fff1d2','#ff8a3d'],['Pink and plum','#ff8fb3','#7a2f6b','#fff1d2'],['Sky and orange','#58bfe8','#ff8a2e','#fff7e2']],
  dvsuit:[['Orange','#2c3442','#ff8a2e','#ffd23f'],['Yellow','#2a3040','#ffd12e','#3bc4e8'],['Blue','#1f2b48','#3fa7f0','#ffd23f'],['Green','#22383a','#4fc98a','#ffe9a8'],['Red','#352a35','#ee4a3c','#ffe9a8'],['Violet','#2b2745','#a67cf0','#7af0d8']]};
var OGD={
  dvflippers:{n:'Flippers',sl:'feet',m:['flippers'],sec:'swim',need:{seaweed:6,seashell:2},w:120,s:()=>[`+${ogPc(OGV.fin1)} swim speed`],d:'Rubber fins for your feet: you swim a quarter faster',t:'fins feet faster'},
  dvracers:{n:'Racing fins',sl:'feet',m:['racers'],sec:'swim',need:{seasponge:4,seaweed:8,iron:2},w:420,s:()=>[`+${ogPc(OGV.fin2)} swim speed`],d:'Long fins with a spring in them: you swim half as fast again, and then some',t:'fins feet faster long'},
  dvboots:{n:'Lead boots',sl:'feet',m:['boots'],sec:'swim',need:{iron:6,stone:10,rope:2},w:380,s:()=>['walk on the sea floor',`−${ogPc(2-OGV.boots)} speed on land`],d:'Boots full of lead: you walk on the sea floor instead of swimming over it',t:'sink walk bottom feet heavy'},
  dvswim:{n:'Swimming suit',sl:'body',m:['swim'],sec:'swim',need:{seaweed:8,seasponge:2},col:6,w:160,s:()=>[`+${ogPc(OGV.swim)} swim speed`,'6 colours'],d:'A swimming suit in six colours: you swim a little faster',t:'swimsuit bathing body'},
  dvsuit:{n:'Diving suit',sl:'body',m:['suit'],sec:'swim',need:{seasponge:6,seaweed:10,rope:3,iron:2},col:6,w:640,s:()=>[`+${ogPc(OGV.suit)} swim speed`,`−${ogPc(2-OGV.suitTake)} damage under water`,'6 colours'],d:'A thick rubber suit: you swim faster and bites hurt less',t:'wetsuit body protection'},
  dvweights:{n:'Weight belt',sl:'belt',m:['weights'],sec:'swim',need:{stone:6,iron:2,seaweed:4},w:210,s:()=>[`×${OGV.dive} diving speed`],d:'A belt of lead: you dive twice as fast',t:'lead sink down fast'},
  dvscooter:{n:'Sea scooter',tool:'two',m:['scooter'],sec:'swim',need:{iron:6,copper:5,crystal:2,pearl:1},w:1900,s:()=>[`${OGV.scoot}m/s`,'no stamina'],d:'Hold on with both hands and it pulls you along, without tiring you',t:'propeller jet ride fast hold'},
  dvsnorkel:{n:'Snorkel',sl:'mouth',m:['snorkel'],sec:'air',need:{seashell:2,seaweed:2},w:70,s:()=>[`air down to ${OGV.snork}m`],d:'Breathe while you swim just under the surface',t:'breathe surface tube'},
  dvtank1:{n:'Oxygen tank',sl:'back',m:['tank1'],sec:'air',need:{seashell:5,seacoral:3,seasponge:2},w:260,s:()=>[`+${OGV.air1}s air`],d:'A tank of air on your back: 45 seconds more under water',t:'o2 bottle back breathe'},
  dvtank2:{n:'Twin oxygen tanks',sl:'back',m:['tank2'],sec:'air',need:{iron:5,copper:3,seacoral:5},w:900,s:()=>[`+${OGV.air2}s air`],d:'Two big tanks of air: nearly two minutes more under water',t:'o2 bottles back breathe'},
  dvrebreather:{n:'Rebreather',sl:'back',m:['rebreather'],sec:'air',need:{iron:6,copper:4,gold:2,pearl:1,seasponge:6},w:2600,s:()=>[`+${OGV.air3}s air`,'no bubbles',`−${ogPc(2-OGV.quiet)} enemy sight`],d:'Cleans the air you breathe out: more than four minutes more under water, without a bubble',t:'o2 back breathe silent'},
  dvbubble:{n:'Glass helmet',sl:'head',m:['bubble'],sec:'air',need:{crystal:4,copper:2,seashell:4},w:1100,s:()=>[`+${OGV.airBub}s air`,`+${ogPc(OGV.sight)} sight`],d:'A bowl of glass over your head: some air and a clear view',t:'bubble head breathe see'},
  dvbrass:{n:'Brass helmet',sl:'head',m:['brass'],sec:'air',need:{copper:8,iron:4,crystal:3,gold:1},w:1700,s:()=>[`+${OGV.airBrass}s air`,`+${ogPc(OGV.sight)} sight`,`−${ogPc(2-OGV.brassTake)} damage under water`],d:'The helmet of an old diver: air, a clear view and a thick skull',t:'diver old copper head breathe see'},
  dvvest:{n:'Lift vest',sl:'chest',m:['vest'],sec:'air',need:{seasponge:4,seaweed:6,rope:2,iron:1},w:340,s:()=>[`up at ${OGV.vest}m/s`,'by itself at 0s',`again after ${OGV.vestT/60} min`],d:'Fills with air and shoots you up to the surface, by itself when your air runs out',t:'surface emergency life jacket inflate'},
  dvbottle:{n:'Pocket air',use:{dur:1.25,at:.5},m:['bottle'],sec:'air',c:2,need:{seacoral:2,seashell:2,iron:1},w:60,s:()=>[`+${OGV.bottle}s air`],d:'A small bottle with 30 seconds of air, for when it gets tight',t:'o2 small bottle breathe'},
  dvtent:{n:'Air tent',tool:'put',m:['tent'],sec:'air',need:{seasponge:5,seaweed:12,rope:4,iron:3},w:700,s:()=>['endless air inside'],d:'Put it up on the sea floor and breathe inside it for as long as you like',t:'dome camp breathe bubble place'},
  dvmask:{n:'Diving mask',sl:'face',m:['mask'],sec:'see',need:{crystal:1,seaweed:3,seasponge:2},w:240,s:()=>[`+${ogPc(OGV.sight)} sight`],d:'You see a lot further under water',t:'goggles clear view'},
  dvlamp:{n:'Head lamp',sl:'lamp',m:['lamp'],sec:'see',need:{iron:2,copper:1,crystal:1,seaweed:2},w:300,s:()=>[`light up to ${OGV.lamp}m`],d:'Lights up the deep and the night',t:'torch dark night'},
  dvfinder:{n:'Treasure finder',tool:'one',m:['finder'],sec:'see',need:{copper:4,crystal:2,gold:1,pearl:1},w:1300,s:()=>[`chests, pearls and air within ${OGV.find}m`],d:'Shows the chests, pearls and air near you, on its screen and on your map',t:'sonar radar map'},
  dvcamera:{n:'Sea camera',tool:'two',m:['camera'],sec:'see',need:{crystal:2,copper:2,iron:2,seashell:4},w:600,s:()=>['₵60 to ₵900 for each new kind of creature'],d:'Takes pictures of the creatures of the sea: every new kind is worth money',t:'photo picture waterproof'},
  dvshell:{n:'Shell telephone',tool:'one',m:['shellphone'],sec:'kit',need:{seashell:12,copper:4,seacoral:6,crystal:1},w:700,s:()=>['contracts from anywhere on Atlantis','40 % less pay','rank 3'],d:'Take contracts wherever you are on Atlantis',t:'phone conch call commodore'},
  dvharpoon:{n:'Harpoon gun',tool:'two',m:['harpoon'],sec:'kit',need:{wood:4,iron:4,rope:3,seacoral:4},w:900,s:()=>[`${OGV.harp} damage`,`${OGV.harpR}m`,`a shot every ${OGV.harpT}s`],d:'Shoots a harpoon at what wants to eat you',t:'weapon spear shark hunt'},
  dvspray:{n:'Shark spray',tool:'one',m:['spray'],sec:'kit',c:2,need:{seaweed:3,seacoral:3,seashell:1},w:70,s:()=>[`hunters leave you alone for ${OGV.spray}s`],d:"A cloud that hunters can't stand: they leave you alone for a minute",t:'repellent safe'},
  dvnetbag:{n:'Net bag',sl:'belt',m:['netbag'],sec:'kit',need:{rope:3,seaweed:4,seashell:2},w:130,s:()=>[`×${OGV.net} sea finds`],d:'Twice as much of everything you pick up in the sea',t:'collect shells pearls'}};
const ogPc=k=>Math.round(Math.abs(k-1)*100)+'%';
/* what the sea gives: name, one of them, worth, where from */
var OGS={seaweed:['Seaweed','seaweed',4,'kelp and sea grass'],seashell:['Seashells','seashell',9,'on the beach and the sea floor'],seacoral:['Coral','coral',12,'the reef'],seasponge:['Sea sponges','sea sponge',14,'the reef'],pearl:['Pearls','pearl',500,'giant clams']};
const OG_SL={feet:'Feet',body:'Body',back:'Back',chest:'Chest',belt:'Belt',face:'Face',mouth:'Mouth',head:'Head',lamp:'Lamp'};
const OG_OFF={head:['face','mouth'],face:['head'],mouth:['head']};
var OG={un:false,sight:0,lead:0,spc:0,vt:0,vcd:0,sc:0,fw:0,hz:false,T:0,ver:0};
/* ---- in the bag, on the hotbar, in the lists ---- */
const ogPic=k=>`<img class="ogI" src="${imgUri('ic_'+k)}" alt="" draggable="false">`;
{const add=(k,n,one,w)=>{ICON[k]=ogPic(k);INV.push([k,n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;RESN[k]=n.toLowerCase();if(one)RES1[k]=one;ITEM_WORTH[k]=w;};
 for(const k in OGS){const[n,o,w,f]=OGS[k];add(k,n,o,w);FOOD_SRC[k]=f;}
 for(const k in OGD){const D=OGD[k];add(k,D.n,null,D.w);if(D.tool)HOT_TOOLS.add(k);if(D.use)USE[k]={dur:D.use.dur,at:D.use.at,n:D.n};
  RECIPES.push({id:k,name:D.n+(D.c?` (${D.c})`:''),n:D.c||1,quick:1,one:D.c?0:1,at:'sea',sec:D.sec,need:D.need,note:D.d});CRAFT_STAT[k]=D.s;}}
/* ---- wearing it ---- */
function ogSet(){let W=profile.dive;if(!W||typeof W!=='object')W=profile.dive={};if(OG.W!==W){OG.W=W;/* an old or odd save: only what he owns, each in its own place */for(const s in W)if(!OGD[W[s]]||OGD[W[s]].sl!==s||!((profile.res[W[s]]||0)>0))delete W[s];}return W;}
const ogWorn=k=>{const D=OGD[k];return!!(D&&D.sl&&ogSet()[D.sl]===k);};
const ogAct=k=>!profile.armor&&ogWorn(k);
function ogCol(k){const c=profile.dvCol&&profile.dvCol[k]|0;return OG_COL[k]?OG_COL[k][c]||OG_COL[k][0]:null;}
function ogPaint(k,i){(profile.dvCol=profile.dvCol||{})[k]=i;OG.ver++;saveProfile();try{sample('writing-eraser',{g:.5,rate:1.4});}catch(e){}}
function ogWear(k,on){const D=OGD[k];if(!D||!D.sl)return false;const W=ogSet();if(on==null)on=W[D.sl]!==k;if(on===(W[D.sl]===k)&&!profile.armor)return true;
  if(on){if(!((profile.res[k]||0)>0))return false;if(profile.armor)armorWear(profile.armor);for(const s of OG_OFF[D.sl]||[])delete W[s];W[D.sl]=k;const i=profile.hot.indexOf(k);if(i>=0){profile.hot[i]=null;profile.hotSeen=HOT_ORDER.filter(q=>(profile.res[q]||0)>0);}OG.pop={k,t:0};}
  else delete W[D.sl];
  OG.ver++;saveProfile();ogSnd(D.sl,on);const st=D.s();toast(on?`${D.n} on · ${st[0]}`:`${D.n} off`,true);hotSig='';try{renderHot();if(!$('inv').hidden)renderBag();}catch(e){}if(typeof ogRow==='function')ogRow(1);return true;}
function ogSnd(sl,on){const r=on?1:.85;try{if(sl==='feet'){sample('foley-plastic-slide',{g:.5,rate:1.2*r});sample('impact-medium-soft',{at:.22,g:.35,rate:1.5*r});}else if(sl==='back'||sl==='belt'){sample('foley-fabric-slide',{g:.5,rate:1.1*r});sample('mechanical-latch-heavy',{at:.2,g:.4,rate:1.3*r});}else if(sl==='head'){sample('pop-large-in',{g:.5,rate:.9*r});sample('mechanical-ratchet-heavy',{at:.16,g:.35,rate:1.4*r});}
  else if(sl==='face'||sl==='mouth'){sample('foley-plastic-slide',{g:.45,rate:1.5*r});sample('pop-large-in',{at:.14,g:.35,rate:1.4*r});}else if(sl==='lamp')sample('mechanical-latch-light',{g:.5,rate:1.2*r});else{sample('foley-fabric-slide',{g:.6,rate:.95*r});sample('foley-fabric-slide',{at:.18,g:.45,rate:1.3*r});}}catch(e){}}
/* armour goes over nothing: with it on, the gear is put away (ogAct); taking it off brings the gear back */
{const w0=armorWear;armorWear=function(k){const had=profile.armor;w0(k);if(Object.keys(ogSet()).length){OG.ver++;if(!had&&profile.armor)setTimeout(()=>toast('Your water gear is put away while you wear armour'),900);if(typeof ogRow==='function')ogRow(1);}};}
/* the bag doesn't show what he's wearing */
{const b0=bagSync;bagSync=function(){const r=profile.res,W=ogSet(),kp=[];for(const s in W){kp.push([W[s],r[W[s]]]);r[W[s]]=(r[W[s]]||0)-1;}try{b0();}finally{for(const[k,v]of kp)r[k]=v;}};}
{const u0=useItem;useItem=function(k){const D=OGD[k];if(D&&D.sl){if(!fp||VIT.down||flight)return false;return ogWear(k);}if(k==='dvbottle'&&OX.l>OX_LUNG-6&&OX.t>=OX.cap-1){toast('Your lungs are full already',true);return true;}return u0(k);};
 const t0=useTick;useTick=function(dt){const X=VIT.use,was=X&&X.done;t0(dt);if(X&&!was&&X.done&&X.k==='dvbottle'){oxAdd(OGV.bottle);try{sample('lum-hiss',{g:.5,rate:1.1});}catch(e){}oxBub(oxMouth(),{n:16,sp:.12,s:.03,j:.8});toast(`+${OGV.bottle} seconds of air`,true);}};}
$('invBag').addEventListener('contextmenu',e=>{const b=e.target.closest('.bs');if(!b)return;const k=slotGet('G',+b.dataset.i);if(OGD[k]&&OGD[k].sl&&useItem(k))renderBag();});
/* ---- the left button with gear in hand: worn things are put on, tools do their work (13m8b, 13m8c) ---- */
{const f0=fpInteract;fpInteract=function(how){if(how==='click'&&fp&&!dlg&&!fp.inRocket&&!fp.hs&&!fp.sit&&!VIT.down&&!VIT.use&&!NEED.trip){const D=OGD[heldItem()];if(D&&D.sl){ogWear(heldItem());return;}if(D&&D.tool){ogTool(heldItem());return;}}return f0(how);};}
/* ================= what it does ================= */
/* ---- air ---- */
oxTankCap=function(){if(profile.armor)return 0;const W=ogSet();return({dvtank1:OGV.air1,dvtank2:OGV.air2,dvrebreather:OGV.air3}[W.back]||0)+({dvbubble:OGV.airBub,dvbrass:OGV.airBrass}[W.head]||0);};
oxMode=function(){return OX.t>0?ogAct('dvrebreather')?'reb':'tank':'lungs';};
/* the snorkel's end is out of the water */
oxBreathe=function(){return ogAct('dvsnorkel')&&!!fp&&!ATL.ride&&oxSurf(fp.p)-(fp.y+1.6)<OGV.snork;};
/* nothing left: the vest blows itself up */
oxEmpty=function(){return ogVest(1);};
/* ---- the lift vest ---- O, or by itself with no air left */
function ogVest(auto){if(!fp||!ogAct('dvvest')||OG.vt>0||!OG.un)return OG.vt>0;if(OG.vcd>0){if(!auto)toast(`The vest is filling up again · ${Math.ceil(OG.vcd)}s`);return false;}
  OG.vt=.01;OG.vcd=OGV.vestT;if(ATL.ride)atlLetGo();fp.vy=Math.max(fp.vy,2);try{sample('transform-fill',{g:.8,rate:1.1});sample('lum-hiss',{g:.6,rate:.9});sample('pop-large-out',{at:.25,g:.7,rate:.7});}catch(e){}oxBub(oxMouth(),{n:18,sp:.25,s:.045,j:1.4});if(auto)toast('The lift vest takes you up',true);return true;}
function ogVestTick(dt){OG.vcd=Math.max(0,OG.vcd-dt);if(!(OG.vt>0))return;OG.vt+=dt;const up=OG.un||fp.swim&&fp.under;if(up&&OG.vt<30){fp.vy+=(OGV.vest-fp.vy)*Math.min(1,dt*7);OG.vb=(OG.vb||0)-dt;if(OG.vb<0){OG.vb=.045;oxBub(_ogA.copy(fp.p).multiplyScalar(R+fp.y+.5+Math.random()*.6),{n:2,sp:.28,s:.05,up:.5});}}
  else if(OG.vt>.4){OG.vt=0;fp.vy=Math.max(fp.vy,4.6);/* he pops out of the water like a cork */try{sample('props-splash',{g:.8,rate:.9});sample('transform-empty',{at:.5,g:.5,rate:1.2});}catch(e){}}}
const _ogA=new THREE.Vector3(),_ogB=new THREE.Vector3(),_ogC=new THREE.Vector3(),_ogD=new THREE.Vector3();
KB_ACTIONS.splice(KB_ACTIONS.findIndex(a=>a[0]==='inv'),0,['vest','walk','Lift vest: up to the surface',['KeyO']]);
addEventListener('keydown',e=>{if(e.code!=='KeyO'||e.repeat||!fp||dlg||mousePanel()||VIT.down||e.target&&e.target.closest&&e.target.closest('input,textarea'))return;if(ogAct('dvvest')){if(OG.un)ogVest(0);else toast('The lift vest works under water');}});
/* ---- speed ---- fins and suits; the weight belt only when he goes down; the scooter pulls him along without costing stamina. OG.hz = asked for by fpStep (along), else by updateCamera (up and down) */
function ogScooting(){return!!fp&&!!fp.swim&&heldItem()==='dvscooter'&&!ZEN.k&&!NEED.trip&&!VIT.use;}
{const f0=fpStep;fpStep=function(dt,fw,st){OG.fw=fw;OG.hz=true;try{return f0(dt,fw,st);}finally{OG.hz=false;}};
 const s0=swimV;swimV=function(){const e1=skillHas('e1')?SKX.swim:1,fw=OG.hz?OG.fw>0:keys.has('KeyW')||keys.has('ArrowUp');
  let v=s0();const W=ogSet(),ar=!!profile.armor;if(OG.sc>.01&&fw){/* never slower than he'd be by himself, fins and all */const own=ar?v:v*(W.feet==='dvflippers'?OGV.fin1:W.feet==='dvracers'?OGV.fin2:1)*(W.body==='dvswim'?OGV.swim:W.body==='dvsuit'?OGV.suit:1),q=Math.max(OGV.scoot/1.7/(OG.hz?e1/(e1>1?1.12:1):1),Math.min(own*1.05,OG.hz?OGV.max/(1.7*e1):9)),b=1.75/(OG.hz?e1:1);return b+(q-b)*OG.sc;}
  if(ar)return v;v*=W.feet==='dvflippers'?OGV.fin1:W.feet==='dvracers'?OGV.fin2:1;v*=W.body==='dvswim'?OGV.swim:W.body==='dvsuit'?OGV.suit:1;
  if(OG.hz)return Math.min(v,Math.max(5.2,OGV.max/(1.7*e1*buffMul('speed'))));
  if(W.belt==='dvweights'&&(keys.has('ControlLeft')||keys.has('ControlRight')||fw&&fp&&fp.pitch<-.25))v*=OGV.dive;return v;};
 const b0=buffMul;buffMul=function(k){let v=b0(k);if(k==='take'&&OG.un&&!profile.armor){const W=ogSet();if(W.body==='dvsuit')v*=OGV.suitTake;if(W.head==='dvbrass')v*=OGV.brassTake;}else if(k==='speed'&&fp&&fp.lead)v*=OG.un?.9:OGV.boots;return v;};
 const n0=needNotice;needNotice=function(){return n0()*(OG.un&&ogAct('dvrebreather')?OGV.quiet:1);};}
/* ---- lead boots ---- fp.lead: he isn't lifted off the ground (updateCamera), he walks on the sand and on the city's stones; holding Space kicks them off */
function ogTop(d,y,h=.95,len=2.2){/* the first solid of the city under a point h over height y; null = none within len */if(!ATL.on||y>-1)return null;const l=d.length();const p=_ogA.copy(d).multiplyScalar((R+y+h)/l),L=atlHere(p);let t=0;for(let i=0;i<40&&t<len;i++){_ogB.copy(d).multiplyScalar((R+y+h-t)/l);const D=atlDist(_ogB,L,2);if(D<.018)return t<.02?null:y+h-t;t+=Math.max(.02,D);}return null;}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const g=g0(d,y,tol);if(!fp||!fp.lead||!isFinite(y))return g;const t=ogTop(d,y);return t!=null&&t>g&&t<=y+Math.max(tol,.55)?t:g;};
 const c0=cavePen;cavePen=function(d,y){if(!fp||!fp.lead||!ATL.on||y==null||y<-1e8)return c0(d,y);const l=d.length();let pen=0;for(const h of[.86,1.4]){_ogC.copy(d).multiplyScalar((R+y+h)/l);const q=.26-atlDist(_ogC,atlHere(_ogC),.6);if(q>pen)pen=q;}return pen;};}
/* ---- hunters ---- the boots' walker is prey like a swimmer (the spray: 13zx-spray) */
BUFFS.repel={n:'Shark spray',good:1,t:OGV.spray,d:'Sharks leave you alone'};BUFF_ART.repel='<path d="M4 17c4-6 9-7 13-5l5-4-1.500 6 2 5-5.500-2.500c-4 3-9 3-13 .5Z"/><path d="M5 5l18 18" stroke-width="3"/>';
{const g0=gntMe;gntMe=function(){if(!fp||!fp.lead||fp.swim)return g0();fp.swim=true;try{return g0();}finally{fp.swim=false;}};}
/* ---- sight ---- a mask or a helmet: the water is clearer, you see further into it */
{const a0=atlLook;atlLook=function(){a0();const F=farBlur.uniforms;if(OG.sight>.002&&ATL.on&&F.uUw.value.w>0)F.uUw.value.w/=1+(OGV.sight-1)*OG.sight;};}
/* the free helmet and its breath are gone: air, bubbles and helmets come from the oxygen (12q9b) and from here */
atlHelmet=function(T){if(T&&T.atlH)T.atlH.visible=false;};
/* ---- light ---- where it's dark: night, deep water, caves. ATLA.dive (13m3a) was free too */
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!(OG.lamp>.04)||!fp)return;const o=OG.L||(OG.L={w:new THREE.Vector3(),d:0,L:[0xffefc4,6,OGV.lamp,0],k:'og-lamp'});o.w.copy(fp.p).multiplyScalar(R+fp.y+1.62).addScaledVector(fp.tp?fp.f:camera.getWorldDirection(_ogD),1.2);o.L[1]=6.2*OG.lamp;list.push(o);};}
/* ---- every frame ---- after updateCamera and the oxygen */
function ogTick(dt){OG.T+=dt;if(ATL.on){ATL.brT=9;if(ATLA.dive)ATLA.dive.k=0;}
  if(!fp){OG.un=false;OG.sc=0;OG.lamp=0;OG.sight=0;return;}
  OG.un=oxUnder();const W=ogSet(),any=!profile.armor;
  const lead=any&&W.feet==='dvboots'&&!(OG.vt>0)&&!fp.board&&!ATL.ride&&!fp.inRocket;if(lead!==!!fp.lead){fp.lead=lead;if(lead&&fp.swim){fp.swim=false;fp.under=false;document.body.classList.remove('swim','under');}}
  if(lead&&fp.y!=null){const wet=fp.y<oxSurf(fp.p)-.3;if(wet&&fp.vy<-6)fp.vy=-6;if(OG.un&&!OG.saidB){OG.saidB=1;toast('Walking on the sea floor · hold Space to kick the boots off',true,5000);}if(OG.un&&keys.has('Space')&&!mousePanel()){OG.spc+=dt;if(OG.spc>1.1){OG.spc=0;ogWear('dvboots',false);oxBub(_ogA.copy(fp.p).multiplyScalar(R+fp.y+.2),{n:14,sp:.25,s:.04,j:1});}}else OG.spc=0;
    if(wet&&!oxPause()){OG.stp=(OG.stp||0)-dt;if(fp.vy===0&&['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k))){if(OG.stp<=0){OG.stp=keys.has('ShiftLeft')?.34:.52;try{sample('impact-deep-hard',{g:.10,rate:1.5+.2*Math.random()});}catch(e){}oxBub(_ogA.copy(fp.p).multiplyScalar(R+fp.y+.08),{n:2,sp:.18,s:.02});}}}}
  ogVestTick(dt);
  const pull=ogScooting()&&(keys.has('KeyW')||keys.has('ArrowUp'))&&!oxPause();OG.sc+=((pull?1:0)-OG.sc)*Math.min(1,dt*(pull?2.2:4));if(OG.sc<.01&&!pull)OG.sc=0;
  const see=any&&OG.un&&(W.face==='dvmask'||W.head==='dvbubble'||W.head==='dvbrass');OG.sight+=((see?1:0)-OG.sight)*Math.min(1,dt*2.5);if(see!==OG.see){OG.see=see;document.body.classList.toggle('dvsee',!!see);}
  const lamp=any&&W.lamp==='dvlamp';let dark=0;if(lamp)dark=Math.max(1-LIT.dayK*1.4,MW.on?MW.deep||0:0,ATL.on&&OG.un?Math.min(1,(-fp.y-30)/26):0,0);OG.lamp=(OG.lamp||0)+(Math.min(1,dark)-(OG.lamp||0))*Math.min(1,dt*2);
  if(OG.pop){OG.pop.t+=dt;if(OG.pop.t>.9)OG.pop=null;}}
{const h0=hpTick;hpTick=function(dt){h0(dt);if(profile&&state)ogTick(dt);};const e0=exitFP;exitFP=function(){if(fp)fp.lead=false;OG.vt=0;document.body.classList.remove('dvsee');OG.see=false;return e0.apply(this,arguments);};}
/* ================= the models ================= read once from their files: matt, metal, glowing and glass parts (names <finish>_<ride>), each with creased normals
   for the paint and a closed smooth skin for the ink. Moving parts carry their pivot and axis */
var OGM={};
function ogGet(n,then){let X=OGM[n];if(X&&X.st===2){if(then)then(X.P);return X.P;}const now=performance.now();if(!X)X=OGM[n]={st:0,w:[],at:0};if(then)X.w.push(then);if(X.st===1||now<X.at)return null;X.st=1;const F='food/dive_'+n,bad=e=>{X.st=0;X.at=performance.now()+15000;console.warn('dive_'+n,e&&e.message);};
  ASSET.load(F).then(b=>{ASSET.free(F);const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',async gl=>{try{X.P=await ogRead(gl.scene);}catch(e){bad(e);return;}X.st=2;X.w.splice(0).forEach(q=>{try{q(X.P);}catch(e){console.error(e);}});},bad);}).catch(bad);return null;}
/* a few pieces at a time, or it's .2 s in one go in the middle of the flight there */async function ogRead(sc){const P={};sc.updateMatrixWorld(true);const pal=sc.userData.pal||'',lin=new Float32Array(pal.length/2);for(let i=0;i<lin.length;i++)lin[i]=Math.pow(parseInt(pal.substr(i*2,2),16)/255,2.2);
  const all=[];let t0=performance.now();sc.traverse(o=>{if(o.isMesh)all.push(o);});for(const o of all){if(performance.now()-t0>4){await new Promise(r=>setTimeout(r,12));t0=performance.now();}const X=ogCrease(o.geometry,lin,o.matrixWorld,o.userData.pivot);X.n=o.name;if(o.userData.pivot){X.pv=new THREE.Vector3(...o.userData.pivot);X.ax=new THREE.Vector3(...(o.userData.axis||[0,0,1]));}P[o.name]=X;}return P;}
function ogCrease(geo,lin,M,pv,cos=.70){const p=geo.attributes.position,c=geo.attributes._c||geo.attributes._C,ix=geo.index.array,n=p.count,nt=ix.length/3,v=new THREE.Vector3(),pos=new Float32Array(n*3),wid=new Int32Array(n),key=new Map(),wp=[];let nw=0;
  for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(x+32768)+(y+32768)*65536+(z+32768)*4294967296;v.set(x,y,z).applyMatrix4(M);if(pv)v.set(v.x-pv[0],v.y-pv[1],v.z-pv[2]);v.toArray(pos,i*3);let w=key.get(k);if(w===undefined){w=nw++;key.set(k,w);wp.push(v.x,v.y,v.z);}wid[i]=w;}
  /* faces: area-weighted normals, and who touches whom */const fn=new Float32Array(nt*3),un=new Float32Array(nt*3),cnt=new Int32Array(nw+1);for(let f=0;f<nt;f++){const a=ix[f*3]*3,b=ix[f*3+1]*3,d=ix[f*3+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],wx=pos[d]-pos[a],wy=pos[d+1]-pos[a+1],wz=pos[d+2]-pos[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz)||1;fn[f*3]=nx;fn[f*3+1]=ny;fn[f*3+2]=nz;un[f*3]=nx/l;un[f*3+1]=ny/l;un[f*3+2]=nz/l;for(let k=0;k<3;k++)cnt[wid[ix[f*3+k]]+1]++;}
  for(let i=0;i<nw;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(),adj=new Int32Array(nt*3);for(let f=0;f<nt;f++)for(let k=0;k<3;k++)adj[at[wid[ix[f*3+k]]]++]=f;
  const oP=[],oN=[],oC=[],oI=new Uint32Array(nt*3),head=new Int32Array(n).fill(-1),nxt=[];let m=0;
  for(let f=0;f<nt;f++){const fx=un[f*3],fy=un[f*3+1],fz=un[f*3+2];for(let k=0;k<3;k++){const i=ix[f*3+k],w=wid[i];let nx=0,ny=0,nz=0;for(let q=cnt[w];q<cnt[w+1];q++){const g=adj[q]*3;if(un[g]*fx+un[g+1]*fy+un[g+2]*fz>cos){nx+=fn[g];ny+=fn[g+1];nz+=fn[g+2];}}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      let j=head[i];while(j>=0&&oN[j*3]*nx+oN[j*3+1]*ny+oN[j*3+2]*nz<.9995)j=nxt[j];if(j<0){j=m++;nxt.push(head[i]);head[i]=j;oP.push(pos[i*3],pos[i*3+1],pos[i*3+2]);oN.push(nx,ny,nz);const q=c?c.getX(i)*3:0;oC.push(lin[q]||0,lin[q+1]||0,lin[q+2]||0);}oI[f*3+k]=j;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(oP,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(oN,3));g.setAttribute('color',new THREE.Float32BufferAttribute(oC,3));g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(oI):oI,1));g.computeBoundingBox();g.computeBoundingSphere();
  /* the ink's skin */const wn=new Float32Array(nw*3),iI=[];for(let f=0;f<nt;f++){const a=wid[ix[f*3]],b=wid[ix[f*3+1]],d=wid[ix[f*3+2]];if(a===b||b===d||a===d)continue;iI.push(a,b,d);for(const q of[a,b,d]){wn[q*3]+=un[f*3];wn[q*3+1]+=un[f*3+1];wn[q*3+2]+=un[f*3+2];}}
  for(let i=0;i<nw;i++){const l=Math.hypot(wn[i*3],wn[i*3+1],wn[i*3+2])||1;wn[i*3]/=l;wn[i*3+1]/=l;wn[i*3+2]/=l;}const k=new THREE.BufferGeometry();k.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));k.setAttribute('normal',new THREE.BufferAttribute(wn,3));k.setIndex(iI);k.boundingSphere=g.boundingSphere;return{g,i:k};}
/* ---- as things that stand or are held: one mesh per finish plus its ink ---- */
var OG_M=null;
function ogMats(){if(OG_M)return OG_M;const M=machMats(),me=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:M.toon.gradientMap});me.onBeforeCompile=sh=>{sh.fragmentShader=ogShiny(sh.fragmentShader);};me.customProgramCacheKey=()=>'ogshiny';return OG_M={m:M.toon,s:me,g:M.glow,v:M.toon,x:ogGlass(),ink:{}};}
/* metal the cartoon way: as if a bright sky over a dark floor stood in it, with a white glint. The same by day, at night and under water: it's his light times this */
const OG_SHINE=`{vec3 gV=normalize(vViewPosition),gN=normalize(normal),gR=reflect(-gV,gN);float gL=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.3333))/max(.03,dot(diffuseColor.rgb,vec3(.3333))),gH=gR.y*.5+.5,gE=mix(.40,1.32,smoothstep(.40,.55,gH));gE=mix(gE,.88,smoothstep(.70,.92,gH));gE+=.16*smoothstep(.30,.10,gH);
  outgoingLight=diffuseColor.rgb*gL*gE+vec3(1.,.98,.92)*gL*(smoothstep(.93,.975,dot(gR,normalize(vec3(-.42,.70,.58))))*.75);}
`;
const ogShiny=s=>s.replace('#include <opaque_fragment>',OG_SHINE+'#include <opaque_fragment>');
function ogInk(w){const M=ogMats().ink,k=w.toFixed(4);if(!M[k]){M[k]=TOOL_INK.clone();M[k].uniforms.uW.value=w;}return M[k];}
function ogGlass(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{uL:{value:1}},vertexShader:'varying vec3 vN,vV,vC;void main(){vC=color;vec4 v=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-v.xyz;gl_Position=projectionMatrix*v;}',fragmentShader:OG_GLASS_FS});}
var OG_GLASS_FS='uniform float uL;varying vec3 vN,vV,vC;void main(){vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;float f=pow(1.-max(dot(N,V),0.),2.4);vec3 r=reflect(-V,N);float hi=smoothstep(.90,.965,dot(r,normalize(vec3(-.45,.72,.55))))*.80+smoothstep(.965,.99,dot(r,normalize(vec3(.55,.30,.6))))*.35;vec3 c=mix(vC,vec3(.72,.95,1.),.55)*(.30+.70*uL);gl_FragColor=vec4(c*(f*.85+.10)+hi*uL,f*.55+.10+hi);}';
/* names: which meshes (all when left out). Each part is a child by its name; o.userData.P[name] */
function ogMake(P,ink=.008,names){const M=ogMats(),G=new THREE.Group(),D=G.userData.P={};for(const n in P){if(names?!names.includes(n):/_reg$/.test(n))continue;const X=P[n],f=/^([msgvx])_/.exec(n)?n[0]:X.f||'m',o=new THREE.Mesh(X.g,M[f]);o.name=n;o.castShadow=f!=='x'&&f!=='g';o.receiveShadow=f==='m'||f==='s';if(f==='x'){o.renderOrder=4;o.userData.noShadow=1;}if(X.pv)o.position.copy(X.pv);if(f!=='g'&&f!=='x'&&ink){const k=new THREE.Mesh(X.i,ogInk(ink));k.userData.ink=1;k.raycast=()=>{};o.add(k);}G.add(o);D[n]=o;}G.traverse(o=>{o.raycast=()=>{};});return G;}
/* the held or shown model of a thing: null while its file is on its way (then: called when it has come) */
function ogModel(k,then){const D=OGD[k],n=D&&D.m[0];if(!n)return null;const P=ogGet(n,then);if(!P)return null;return P;}
