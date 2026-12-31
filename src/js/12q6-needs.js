/* ---------- needs: hunger, hygiene, energy, comfort; and stamina ----------
   Four bars at the bottom left, 0..100, kept in profile.needs {food,wash,rest,cozy}. They only go down while you're walking about in
   the world (not in menus, the build mode or while the game is closed).
   - Hunger: click with food in your hand to eat; the first-aid kit's cheese and chocolate count too. Hungry: stamina comes back half as fast
   - Hygiene: E at a bathtub (a bath) or a washstand (a quick wash), or a swim. Dirty: enemies notice you from further away (needNotice),
     and people will like talking to you less (needSocial, for the social interactions still to come); flies circle you
   - Energy: E at a bed to sleep, which rests you and is comfortable too. The less energy, the smaller the stamina bar
   - Comfort: sitting and sleeping. Uncomfortable: every one to two minutes you trip and fall flat for a second
   Being hit costs comfort and hygiene, and so does killing (needHurt, needKill: called by the enemies in 12-13 files).
   Stamina: running (Shift) uses it, and so does every swing of an axe or pickaxe; empty, you walk till you've got your breath back */
var NEED_DEF=[['food','Hunger','#ff9a3c'],['wash','Hygiene','#4fc8ff'],['rest','Energy','#ffd84a'],['cozy','Comfort','#c48bff']],NEED_LOW=25;
/* how long a full bar lasts, in seconds of play */
var NEED_LAST={food:7500,wash:13500,rest:10000,cozy:10500};/* seconds from full to empty (5 times slower than at first: the user's rule) */
var NEED={st:null,wait:0,tired:false,trip:null,tripIn:0,eat:null,said:{},save:0,hud:0,run:false,use:null};
function needs(){const n=profile.needs||(profile.needs={});for(const[k]of NEED_DEF)if(!isFinite(n[k]))n[k]=100;return n;}
function needAdd(k,v){const n=needs();n[k]=Math.max(0,Math.min(100,n[k]+v));}
/* how much further away enemies notice you: ×1 while you're clean enough, up to ×1.8 filthy */
function needNotice(){return(buffOn('adrenaline')?1:1+.8*Math.max(0,1-needs().wash/50))*buffMul('notice');}
/* for the social interactions to come: how well people take to you, 1 (clean) down to .4 (filthy) */
function needSocial(){return .4+.6*Math.min(1,needs().wash/50);}
/* d = the hearts it took: a scratch costs little (a camp full of soldiers emptied both bars in one fight) */
function needHurt(big,d=20){const k=big?1:Math.min(1,d/20);needAdd('cozy',big?-12:-6*k);needAdd('wash',big?-9:-5*k);needPop(['cozy','wash']);}
function needKill(big,k=1){needAdd('cozy',(big?-12:-3)*k);needAdd('wash',(big?-15:-4)*k);needPop(['cozy','wash']);}
/* ---- stamina ---- */
const staMax=()=>(buffOn('adrenaline')?100:35+65*needs().rest/100)*(compWith('marmot')?1.2:1);/* the marmot at your side: 20% more (12q5b) */
/* everything that costs stamina goes through here; it lasts three times as long as it first did (the user's rule) */
function staUse(v){v/=3;if(buffOn('adrenaline')){NEED.st=staMax();NEED.tired=false;return;}if(NEED.st==null)NEED.st=staMax();NEED.st=Math.max(0,NEED.st-v);NEED.wait=.7;if(NEED.st<=0)NEED.tired=true;}
/* one swing of a melee weapon; false when he's too worn out */
function needSwing(){if(NEED.st==null)NEED.st=staMax();if(NEED.st<(skillHas('m2')?8*SKX.swing:8)/3){NEED.wait=Math.max(NEED.wait,.3);staShake();const t=performance.now();if(t-(NEED.saidT||0)>2500){NEED.saidT=t;toast('Out of breath · wait a moment');}return false;}staUse(skillHas('m2')?8*SKX.swing:8);return true;}
function needRunOK(){return(!NEED.tired||buffOn('adrenaline'))&&!NEED.trip;}
function staShake(){const e=$('stam');if(e){e.classList.remove('no');void e.offsetWidth;e.classList.add('no');}}
/* ---- eating ---- */
function needEat(){const r=profile.res;if(!((r.food||0)>0)||NEED.eat)return false;if(needs().food>=99){toast('You\'re full',true);return true;}
  r.food--;NEED.eat={t:0};foodFill('food',14);saveProfile();hotSig='';renderHot();for(const a of[0,.17,.34])cue('bite',{at:a});needPop(['food']);return true;}
/* ---- beds, baths and washstands: E ---- */
const NEED_USE={bed:'Sleep',bathtub:'Have a bath',sink:'Wash'};
function needThing(maxD=3){if(!fp||fp.inRocket||fp.sit||fp.swim||fp.board)return null;aimCenter();const o=pickObj([groups.items],maxD),it=o&&state.items[o.userData.key];if(it)return !it.bp&&NEED_USE[it.type]?{o,it,key:o.userData.key}:null;
  /* looking between the bars of the headboard, or just past the washstand: whatever is close by and nearly in the middle of the view counts too */
  const e=fp.p.clone().multiplyScalar(R+fp.y+1.45),d=ray.ray.direction,v=new V3();let b=null;for(const[key,rec]of kindOf('needs',r=>NEED_REACH[r.type])){const w=NEED_REACH[rec.type];if(!w||rec.bp)continue;const q=objs.items.get(key);if(!q||q.position.distanceTo(e)>4)continue;
    for(let k=0;k<5;k++){v.set(k===1?w[0]:k===2?-w[0]:0,.55,k===3?w[1]:k===4?-w[1]:0);q.localToWorld(v).sub(e);const l=v.length(),a=v.angleTo(d);if(l<maxD+.2&&a<.42&&(!b||a<b.a))b={a,o:q,it:rec,key};}}
  return b&&{o:b.o,it:b.it,key:b.key};}
/* half its length across and along, for finding it (above) */
var NEED_REACH={bed:[.35,.65],pod:[.35,.65],bathtub:[.6,.25],toilet:[0,.2],sink:[.3,0],shower:[.3,.3]};
function needUse(){const T=needThing();if(!T)return false;const{o,it,key}=T;
  if(it.type==='sink'){if(NEED.use)return true;NEED.use={k:'sink',t:0};needAdd('wash',35);needPop(['wash']);cue('wash');toast('Fresh again',true);saveProfile();return true;}
  /* lie down in the middle of the bed, feet to its foot end, or sit in the tub with your back to its end */
  const bed=it.type==='bed',P=o.localToWorld(bed?new V3(0,.53,.02):new V3(.26,.10,0)),f=new V3(bed?0:-1,0,bed?1:0).transformDirection(o.matrixWorld),d=P.clone().normalize();
  NEED.back={p:fp.p.clone(),y:fp.y};fp.p.copy(d);fp.y=P.length()-R;fp.vy=0;fp.jy=0;f.addScaledVector(d,-f.dot(d)).normalize();fp.f.copy(f);fp.pitch=bed?.35:0;
  fp.sit={key,f:f.clone(),hy:fp.y,x:0,zo:0,[bed?'bed':'bath']:1};NEED.use={k:bed?'bed':'bath',t:0};
  toast(bed?'Good night · right click or walk to get up':'Ahh… · right click or walk to get out',true);if(!bed)cue('splash',{rate:.85});return true;}
/* up again: back to where you stood before */
var needGetUp;
/* ---- tripping ---- */
const TRIP_T=1;
function needTrip(){if(!fp||NEED.trip)return;NEED.trip={t:0,dir:fp.f.clone(),v:Math.min(6,(WRA.hv?WRA.hv.length():3)),thud:false};cue('trip');}
function needTripTick(dt){const X=NEED.trip;X.t+=dt;if(X.hold&&VIT.down&&X.t>X.hold)X.t=X.hold;/* knocked out: he stays down (12q7) */if(!fp||fp.swim||fp.inRocket||fp.board||flight){NEED.trip=null;return;}
  if(X.t<.3){const d=X.dir.addScaledVector(fp.p,-X.dir.dot(fp.p)).normalize();fpNudge(d.clone().multiplyScalar(X.v*(1-X.t/.3)*.6*dt));}
  if(!X.thud&&X.t>.27){X.thud=true;cue('fallDown');const up=fp.p,g=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(X.dir,.55);for(let i=0;i<3;i++)lwPuff(g.clone().add(new V3().randomDirection().multiplyScalar(.25)),up,X.dir,.09);}
  if(X.t>=TRIP_T)NEED.trip=null;}
/* the pose, 0..1 through the fall: {a: how far over (rad), y: lift of his middle, arms, legs} (12s littleAnim, and the view in 05) */
function tripPose(t){const s=wrSS,down=s(.10,.29,t)**1.4,up=s(.64,.98,t),bn=t>.29&&t<.5?Math.sin((t-.29)/.21*Math.PI)*.10:0,stum=Math.sin(Math.min(1,t/.12)*Math.PI*.5)*.32*(1-down);
  return{a:(stum+down*1.62-bn)*(1-up),down:down*(1-up),up,hop:bn,kick:t>.27&&t<.62?Math.sin((t-.27)/.35*Math.PI):0,fl:1-s(.24,.34,t)};}
/* ---- every frame ---- */
function needBusy(){return!fp||flight||scope||intro||dlg||ALS||!$('menuWrap').hidden||!$('inv').hidden||!$('diary').hidden||!$('pins').hidden||(!!$('skills')&&!$('skills').hidden);}
function needTick(dt){needHud(dt);needFlies(dt);needZ(dt);if(!state||!profile)return;const n=needs(),mx=staMax();if(NEED.st==null)NEED.st=mx;
  if(NEED.eat){NEED.eat.t+=dt;if(NEED.eat.t>.62)NEED.eat=null;}
  if(NEED.trip)needTripTick(dt);
  /* breath: comes back after a moment, slower when hungry */
  if(NEED.run&&fp&&!NEED.trip){staUse(9.5*dt);}else if(NEED.wait>0)NEED.wait-=dt;else NEED.st=Math.min(mx,NEED.st+dt*mx*.22*(n.food<NEED_LOW?.5:1));
  NEED.ran=NEED.run;/* what this frame was: for whoever asks after this */NEED.run=false;NEED.st=Math.min(NEED.st,mx);if(NEED.tired&&NEED.st>mx*.28)NEED.tired=false;
  if(needBusy())return;
  const S=fp.sit;
  for(const[k]of NEED_DEF)if(!(S&&(k==='cozy'||(k==='rest'&&S.bed)||(k==='wash'&&S.bath))))needAdd(k,-100/NEED_LAST[k]*dt*(k==='cozy'&&skillHas('c1')?SKX.comfy:1));
  if(S){if(S.bed){if(!fp.hs){needAdd('rest',9*dt);needAdd('cozy',bedComfort(state.items[S.key])*.63*dt);if(n.rest>=99.9&&NEED.use&&NEED.use.t>1.5){needGetUp();toast('☀️ Rested and ready',true);return;}}}
    else if(S.bath){needAdd('wash',13*dt);needAdd('cozy',4*dt);}else needAdd('cozy',SIT_COMFORT/60*dt);/* a sofa or chair: 10 a real minute (the user's rule) */}
  if(fp.swim)needAdd('wash',5*dt);
  if(NEED.use){NEED.use.t+=dt;if(NEED.use.k==='sink'&&NEED.use.t>1)NEED.use=null;else if(!S&&NEED.use&&NEED.use.k!=='sink')NEED.use=null;}
  /* uncomfortable: a trip every one to two minutes, on foot and moving */
  if(n.cozy<NEED_LOW&&!buffOn('adrenaline')){if(!(NEED.tripIn>0))NEED.tripIn=60+60*Math.random();NEED.tripIn-=dt;
    if(NEED.tripIn<=0){const mv=WRA.hv&&WRA.hv.length()>1;if(mv&&!fp.jy&&!S&&!fp.swim&&!fp.board&&!fp.inRocket&&!fp.dive&&!fp.wr&&!fp.roll){needTrip();NEED.tripIn=0;}else NEED.tripIn=.2;}}else NEED.tripIn=0;
  /* a word the first time each one runs low (and again after it has been fine) */
  const say={food:'You\'re hungry · right click food in your bag (I) · stamina comes back slowly',wash:'You smell · swim, wash or have a bath · enemies notice you from further away',rest:'You\'re tired · sleep in a bed · your stamina bar is shrinking',cozy:'You\'re uncomfortable · sit down or sleep · you\'ll start tripping over your own feet'};
  for(const[k]of NEED_DEF){if(n[k]<NEED_LOW&&!NEED.said[k]){if(bossFight())break;/* not in the middle of a boss fight */NEED.said[k]=1;toast(say[k]);break;}if(n[k]>50)NEED.said[k]=0;}
  NEED.save+=dt;if(NEED.save>12){NEED.save=0;saveProfile();}}
/* ---- on screen ---- cartoon badges with one flat colour and an ink outline, like the menu buttons */
const NEED_SVG={food:'<path d="M13.5 5.2c4-1.6 8.2 1.4 8.2 5.8 0 3.8-3 6.3-6.3 6.3-1.3 0-2.2.5-3 1.3l-2.6 2.6c.5 1.3 0 2.7-1.2 3.2-1 .4-2 0-2.4-.8-.9-.4-1.3-1.5-.8-2.4.5-1.2 1.9-1.7 3.1-1.2l2.4-2.5c.8-.8 1.2-1.8 1.1-3C11.7 11 10.300 6.500 13.500 5.200Z" fill="#fff"/>',
  wash:'<path d="M14 4.500c4 5 6.500 8.300 6.500 11.700a6.500 6.500 0 0 1-13 0C7.500 12.800 10 9.500 14 4.500Z" fill="#fff"/>',rest:'<path d="M16.500 3.800 7.800 15.500h5.200l-1.700 8.700 8.900-12.200h-5.300Z" fill="#fff"/>',
  cozy:'<path d="M8.200 13V9.800A3.800 3.800 0 0 1 12 6h4a3.800 3.800 0 0 1 3.800 3.800V13M6 12.500a2.300 2.300 0 0 1 2.300 2.300V16h11.400v-1.200a2.300 2.300 0 1 1 3.300 2V20a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 5 20v-3.200a2.300 2.300 0 0 1 1-4.300Z" fill="#fff"/>'};
function needBuild(){let el=$('needs');if(el)return el;el=document.createElement('div');el.id='needs';el.setAttribute('aria-label','Your needs');
  el.innerHTML=NEED_DEF.map(([k,n,c])=>`<div class="nd" data-k="${k}" style="--c:${c}" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12.400" fill="var(--c)" stroke="#14112b" stroke-width="2.600"/><g stroke="#14112b" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${NEED_SVG[k]}</g></svg><div class="b"><i></i><span>${n}</span></div></div>`).join('');document.body.appendChild(el);
  const s=document.createElement('div');s.id='stam';s.setAttribute('aria-hidden','true');s.innerHTML='<i></i>';document.body.appendChild(s);const z=document.createElement('div');z.id='sleepV';z.setAttribute('aria-hidden','true');document.body.appendChild(z);return el;}
function needPop(ks){const el=needBuild();for(const k of ks){const r=el.querySelector(`[data-k=${k}]`);if(!r)continue;r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop');}/* the bars are away while the bag is open: they look in when something fills them (z-needs.css: .npop) */if(document.body.classList.contains('invopen')){document.body.classList.add('npop');clearTimeout(needPop.t);needPop.t=setTimeout(()=>document.body.classList.remove('npop'),2800);}}
function needHud(dt){NEED.hud-=dt;const el=needBuild(),s=$('stam'),n=needs(),mx=staMax();s.style.width=(mx/100*100).toFixed(1)+'%';s.style.width=`calc(var(--stw) * ${(mx/100).toFixed(3)})`;s.firstChild.style.width=(100*(NEED.st??mx)/mx).toFixed(1)+'%';
  s.classList.toggle('on',!!fp&&!fp.inRocket&&(NEED.st??mx)<mx-.5);s.classList.toggle('out',NEED.tired);$('sleepV').classList.toggle('on',!!(fp&&fp.sit&&fp.sit.bed&&!fp.hs));if(NEED.hud>0)return;NEED.hud=.2;
  for(const r of el.children){const v=n[r.dataset.k];r.querySelector('i').style.width=v.toFixed(1)+'%';r.classList.toggle('low',v<NEED_LOW);r.setAttribute('aria-valuenow',Math.round(v));}}
/* flies round him when he's filthy (seen from outside) */
var NFLY=null;/* a friend's figure has flies and Zs of its own from the same makers (13zy-co-4people) */
function needFlies(dt){const T=TOON.av,on=!!(T&&T.little&&avatar.visible&&fp&&!fp.inRocket&&needs().wash<NEED_LOW);if(!on){if(NFLY)NFLY.visible=false;return;}
  if(!NFLY)scene.add(NFLY=nflyMake());NFLY.visible=true;nflyPose(NFLY,avatar.position,avatar.quaternion);}
function nflyMake(){const G=new THREE.Group(),b=new THREE.MeshBasicMaterial({color:0x15121a}),w=new THREE.MeshBasicMaterial({color:0xe8f2ff,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}),bg=new THREE.SphereGeometry(.018,8,6),wg=new THREE.CircleGeometry(.022,8);
    for(let i=0;i<5;i++){const f=new THREE.Group();f.add(new THREE.Mesh(bg,b));for(const s of[-1,1]){const m=new THREE.Mesh(wg,w);m.position.set(s*.018,.012,0);m.rotation.x=-1.2;f.add(m);}f.userData.p=[Math.random()*9,1.6+Math.random()*1.3,.34+Math.random()*.2];G.add(f);}G.traverse(o=>o.frustumCulled=false);return G;}
function nflyPose(G,p,qt){const t=performance.now()/1000;G.position.copy(p);G.quaternion.copy(qt);
  G.children.forEach((f,i)=>{const[a,w,r]=f.userData.p,q=t*w+a;f.position.set(Math.cos(q)*r+.05*Math.sin(t*9+a),1.12+.22*Math.sin(q*1.7+a)+.03*Math.sin(t*13+a),Math.sin(q)*r+.05*Math.cos(t*11+a));for(let k=1;k<3;k++)f.children[k].rotation.y=(k===1?-1:1)*(.5+.5*Math.sin(t*70+k));});}
/* asleep: letters drifting up from his head, and a sleeping mask */
var NZZ=null;
function needZ(dt){const T=TOON.av,on=!!(T&&T.little&&avatar.visible&&fp&&fp.sit&&fp.sit.bed&&(!fp.hs||fp.hs.zz));if(T&&T.little)needMask(T,on);if(!on){if(NZZ)NZZ.visible=false;return;}
  if(!NZZ)scene.add(NZZ=nzzMake());NZZ.visible=true;nzzPose(NZZ,T,fp.p,new V3().crossVectors(fp.p,fp.sit.f).normalize());}
function nzzMake(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='700 52px Fredoka,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=10;x.strokeStyle='#14112b';x.strokeText('Z',32,35);x.fillStyle='#fff';x.fillText('Z',32,35);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const G=new THREE.Group();
    for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));s.userData.o=i/3;G.add(s);}return G;}
function nzzPose(G,T,up,rt){const h=T.head.getWorldPosition(new V3()),t=performance.now()/1000;
  for(const s of G.children){const k=(t*.38+s.userData.o)%1;s.position.copy(h).addScaledVector(up,.45+k*.75).addScaledVector(rt,.1+.16*Math.sin(k*7+s.userData.o*5)+k*.2);s.scale.setScalar(.10+.16*k);s.material.opacity=Math.min(1,k*5)*(1-k*k);}}
function needMask(T,on){if(!T.mask){if(!on)return;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#7a4fd0';x.fillRect(0,0,256,128);x.fillStyle='#6a41bd';for(let i=0;i<9;i++)x.fillRect(i*32,0,12,128);
    x.strokeStyle='#14112b';x.lineWidth=7;x.lineCap='round';for(const cx of[86,170]){x.beginPath();x.arc(cx,52,24,.25,Math.PI-.25);x.stroke();for(const a of[.6,1.1,1.57,2.04,2.54]){x.beginPath();x.moveTo(cx+Math.cos(a)*25,52+Math.sin(a)*25);x.lineTo(cx+Math.cos(a)*37,52+Math.sin(a)*37);x.stroke();}}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Group(),R0=.212,a0=1.25,h0=.42,geo=(r,a,h)=>new THREE.SphereGeometry(r,40,12,Math.PI/2-a,2*a,Math.PI/2-.12-h,2*h).scale(-1,1,1),m=new THREE.Mesh(geo(R0,a0,h0*.8),new THREE.MeshStandardMaterial({map:tx,roughness:.8,side:THREE.DoubleSide})),
      k=new THREE.Mesh(geo(R0-.001,a0+.03,h0*.8+.035),new THREE.MeshBasicMaterial({color:0x14112b,side:THREE.DoubleSide})),st=new THREE.Mesh(new THREE.TorusGeometry(R0-.004,.008,8,48).rotateX(Math.PI/2).translate(0,.02,0),new THREE.MeshBasicMaterial({color:0x14112b}));g.add(k,m,st);
    const s=LITTLE.S/T.head.scale.x;g.scale.setScalar(s);g.position.set(0,(.8*LITTLE.S-.81*LITTLE.S)/T.head.scale.x+.27,0);g.traverse(o=>o.frustumCulled=false);T.head.add(g);T.mask=g;}
  T.mask.visible=on;}
