/* ---------- health, buffs and debuffs, potions, bandages, adrenaline ----------
   Health: profile.hp, 0..hpMax() (100, more with armour and buffs). Anything that hurts you calls hurt(damage, {big}); heal(n) gives some back.
   After a hit nothing can hurt you for half a second; ten seconds without one and it slowly comes back by itself (not while hungry).
   At 0 you're knocked out (hpDown): he falls, the picture closes in a circle like an old cartoon, and you wake up at the landing spot. In the
   Red Monster's hall that's bossKO (13i).
   Buffs: BUFFS says what each one does; profile.buffs {id: seconds left} are the ones on a clock (it only runs while you're playing), and buffList()
   adds the ones that last while something is so: hungry, smelly, tired, uncomfortable, armour you wear (armorBuff, 12s4). They're shown top left, and
   with a description over your character in the inventory (12q8). buffMul('speed'|'dmg'|'take'|'jump'|'notice'|'loot') is what the rest of the game
   asks. Adrenaline: while it lasts breath never runs out and every debuff is ignored.
   Things to use: useItem(id), by a click with it in your hand or a right click on it in the bag. VIT.use = what he's busy with {k,t,dur} (12s5 draws it) */
var VIT_BASE=100,VIT_LOW=.3;
var VIT={inv:0,wait:0,ghost:null,down:null,save:0,hud:0,sig:'',use:null,shake:0,said:0};
var BUFFS={
  adrenaline:{n:'Adrenaline',good:1,t:60,speed:1.2,d:'Running and swinging cost nothing, debuffs are ignored, and you move 20% faster'},
  vigor:{n:'Extra health',good:1,t:180,hp:50,d:'50 more health while it lasts'},
  swift:{n:'Swift feet',good:1,t:120,speed:1.25,d:'You move 25% faster'},
  might:{n:'Might',good:1,t:120,dmg:2,d:'You hit twice as hard'},
  stoneskin:{n:'Stone skin',good:1,t:120,take:.5,d:'You take half the damage'},
  moonlegs:{n:'Moon legs',good:1,t:120,jump:1.3,d:'You jump much higher'},
  lucky:{n:'Lucky',good:1,t:180,loot:2,d:'Chests and bosses give twice as much'},
  lead:{n:'Lead feet',good:0,t:90,speed:.75,d:'You move 25% slower'},
  weak:{n:'Weak arms',good:0,t:90,dmg:.5,d:'You do half the damage'},
  brittle:{n:'Brittle',good:0,t:90,take:1.5,d:'You take half as much damage again'},
  loud:{n:'Loud steps',good:0,t:90,notice:1.8,d:'Enemies notice you from much further away'},
  owl:{n:'Night owl',good:1,t:86400,d:'Your energy doesn\'t drop'},/* its clock: 12q7b */
  marmotb:{n:'Marmot at your side',good:1,until:'while he follows you',d:'20% more stamina'},
  alienb:{n:'Alien shield',good:1,until:'until something hits you',d:'The next hit does nothing'},
  alienc:{n:'Alien shield recharging',good:1,t:300,d:'Ready again when this runs out'},
  samey:{n:()=>'Same food again '+['','I','II','III','IV','V'][foodLv()],good:0,until:'until you eat something else',d:()=>`${foodNm(profile.ate.id).replace(/^./,c=>c.toUpperCase())} fills you ${Math.round(100-100*Math.pow(.75,foodLv()))}% less`},
  hungry:{n:'Hungry',good:0,until:'until you eat',d:'Your breath comes back half as fast, and you don\'t heal by yourself'},
  smelly:{n:'Smelly',good:0,until:'until you wash',d:'Enemies notice you from further away'},
  tired:{n:'Tired',good:0,until:'until you sleep',d:'Your stamina bar is shorter'},
  sore:{n:'Uncomfortable',good:0,until:'until you sit or sleep',d:'You trip and fall every minute or two'}};
/* ---- what's on you right now: [{id, left: seconds or Infinity, until}] ---- */
function buffTimed(){return profile.buffs||(profile.buffs={});}
const buffName=id=>{const n=BUFFS[id].n;return typeof n==="function"?n():n;};
function buffOn(id){return(buffTimed()[id]||0)>0;}
function buffAdd(id,secs){const B=BUFFS[id];if(!B)return;const T=buffTimed(),was=hpMax();T[id]=Math.max(T[id]||0,(secs||B.t));if(B.hp){profile.hp=Math.min(hpMax(),hpNow()+Math.max(0,hpMax()-was));}saveProfile();VIT.sig='';}
/* the same food over and over (the user's rule): every 5 in a row fill you 25% less than the last lot, up to level 5 (.75^5 = 24%); anything else to eat clears it.
   Everything he eats goes through foodFill(id, how much it fills); profile.ate {id, n in a row} */
function foodLv(){const a=profile.ate;return a?Math.min(5,Math.floor(a.n/5)):0;}
function foodNm(id){return id==='food'?'This food':id==='bolbit'?'The planet':id==='swissC'?'Swiss cheese':id==='swissH'?'Swiss chocolate':typeof RESN!=='undefined'&&RESN[id]||'This food';}
function foodFill(id,v){if(profile)profile.qAte=1;const a=profile.ate&&profile.ate.id===id?profile.ate:(profile.ate={id,n:0}),l0=foodLv();needAdd('food',v*(skillHas('c2')?SKX.food:1)*(buffOn('adrenaline')?1:Math.pow(.75,l0)));a.n=Math.min(25,a.n+1);const l=foodLv();VIT.sig='';
  const n=a.n,nm=foodNm(id).replace(/^./,c=>c.toUpperCase());if(l>l0)setTimeout(()=>toast(`${nm} ${n} times in a row · it fills you ${Math.round(100-100*Math.pow(.75,l))}% less until you eat something else`),900);}
function buffList(){const L=[],T=buffTimed(),n=needs();if(foodLv())L.push({id:'samey',left:Infinity,tag:'×'+foodLv()});for(const id in T)if(T[id]>0&&BUFFS[id])L.push({id,left:T[id]});
  if(compWith('marmot'))L.push({id:'marmotb',left:Infinity});if(compWith('alien')){const c=compCool();L.push(c>0?{id:'alienc',left:c}:{id:'alienb',left:Infinity});}
  if(typeof armorBuff==='function'){const a=armorBuff();if(a)L.push(a);}
  for(const[k,id]of[['food','hungry'],['wash','smelly'],['rest','tired'],['cozy','sore']])if(n[k]<(id==='smelly'?50:NEED_LOW)&&(id!=='smelly'||n[k]<NEED_LOW))L.push({id,left:Infinity});
  return L.sort((a,b)=>(BUFFS[b.id].good-BUFFS[a.id].good)||a.left-b.left);}
/* what they all come to, multiplied together. Under adrenaline the bad ones don't count */
function buffMul(k){let m=1;const ad=buffOn('adrenaline'),T=buffTimed();for(const id in T){const B=BUFFS[id];if(T[id]>0&&B&&B[k]&&(B.good||!ad))m*=B[k];}return m;}
/* ---- health ---- */
function hpMax(){let m=VIT_BASE;const T=buffTimed();for(const id in T)if(T[id]>0&&BUFFS[id]&&BUFFS[id].hp)m+=BUFFS[id].hp;if(typeof armorHp==='function')m+=armorHp();return m;}
function hpNow(){const m=hpMax();if(!isFinite(profile.hp)||profile.hp==null)profile.hp=m;return Math.min(profile.hp,m);}
function heal(n){const a=hpNow();profile.hp=Math.min(hpMax(),a+n);const g=Math.round(profile.hp-a);if(g>0)hpPop('+'+g,true);VIT.sig='';saveProfile();return g;}
/* something hits you. Returns whether it did (not while you're down, in the rocket, or just hit) */
function hurt(dmg,o={}){if(!fp||VIT.down||VIT.inv>0||flight||fp.inRocket||intro)return false;
  if(compShield())return false;/* the alien at your side takes it (12q5b) */
  const d=Math.max(1,Math.round(dmg*buffMul('take')));profile.hp=Math.max(0,hpNow()-d);VIT.inv=o.inv||.55;VIT.wait=10;VIT.shake=Math.min(1,.35+d/40);VIT.sig='';const mi=o.mild||(MZRD&&MZRD.on?.2:0);needHurt(o.big&&!mi,mi?d*mi:d);/* mild: where blows come by the dozen (the War Zone, the Depths) they dirty you less */hpPop('-'+d,false);
  const v=$('hurtV');if(v){v.classList.remove('on');void v.offsetWidth;v.style.setProperty('--h',Math.min(.9,.35+d/60));v.classList.add('on');}
  try{tone(230-Math.min(90,d*2),110,.16,'sawtooth',.09);noise(.12,420,.9,.35,'lowpass');sample('impact-medium-soft',{g:.7,rate:1.05+Math.random()*.2});}catch(e){}
  if(profile.hp<=0){saveProfile();if(typeof bossMe==='function'&&state.maze&&BOSS.live&&bossInRoom())bossKO();else hpDown();}
  else if(profile.hp<hpMax()*VIT_LOW&&performance.now()-VIT.said>40000){VIT.said=performance.now();toast('You\'re badly hurt · a potion or a bandage would help');}
  return true;}
/* ---- knocked out ---- he goes down, the picture closes in a circle round him, and he comes to at the landing spot */
function hpDown(){if(VIT.down)return;VIT.down={t:0,moved:0};VIT.use=null;NEED.trip={t:0,dir:fp.f.clone(),v:1.5,thud:false,hold:.5};if(fp.board)try{boardOff();}catch(e){}if(fp.wr)wrEnd('drop');
  try{[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.22,'triangle',.11,.12+i*.17));tone(98,96,.5,'triangle',.12,.85);}catch(e){}}
function hpWake(){/* where: the safe landing spot of the War Zone and the Maze, else by your rocket */
  let d=null;if(state.sparta||state.maze)d=new V3(...state.landing).normalize();else{const w=Object.values(state.items).find(i=>i.type==='wreck'&&!i.float);d=w?new V3(...w.p).normalize():fp.p.clone();const[e1]=basisAt(d);if(w)d.applyAxisAngle(e1,1.8/R).normalize();}
  fp.p.copy(d);fp.up=d.clone();fp.y=null;fp.vy=0;fp.lp=null;fp.kick=null;fp.f.addScaledVector(d,-fp.f.dot(d)).normalize();profile.buffs={};profile.hp=Math.round(hpMax()*.6);VIT.inv=3;VIT.wait=6;VIT.sig='';saveProfile();}
function hpDownTick(dt){const D=VIT.down;D.t+=dt;const el=$('iris'),t=D.t;el.hidden=false;const k=t<1.0?1:t<1.85?1-wrSS(1.0,1.85,t):t<2.7?0:wrSS(2.7,3.5,t);el.style.setProperty('--r',(k>=.999?140:k*78)+'vmax');
  if(t>2.2&&!D.moved){D.moved=1;hpWake();NEED.trip={t:.52,dir:fp.f.clone(),v:0,thud:true,hold:t<2.9?.5:0};}
  if(t>2.9&&NEED.trip&&NEED.trip.hold)NEED.trip.hold=0;
  if(t>3.5){el.hidden=true;VIT.down=null;toast(state.sparta||state.maze?'You woke up at the landing spot':'You woke up beside your rocket');}}
{const p0=playerIgnored;playerIgnored=function(){return p0()||!!VIT.down||VIT.inv>1.2||VIT.calm>0;};/* VIT.calm = seconds in which nobody comes after you: just woken up somewhere dangerous */}
/* ---- using things ---- */
var USE={potion:{dur:1.25,at:.5,n:'Healing potion'},vigor:{dur:1.25,at:.5,n:'Extra health potion'},adrenaline:{dur:1.15,at:.45,n:'Adrenaline'},bandage:{dur:10,at:9.8,n:'Bandage'}},POTION_HP=60,BANDAGE_HP=45;
/* the potions of level 2 and 3 (skills gp2, gp3): each gives a buff. c the drink's colour, c2 its skin; bottles in 13zx-tools5, pictures images/ic_<id>.webp */
var VPOT={powl:{n:'Night Owl potion',skill:'gp',buff:'owl'/* 24 hours of real time, 12q7b */,c:'#4a2fa8',c2:'#ffd86a',need:{tberry:8,leaves:6,crystal:1},worth:140},pswift:{n:'Swift potion',skill:'gp2',buff:'swift',c:'#28c4ee',c2:'#c8f6ff',need:{leaves:6,copper:2,crystal:1},worth:180},pmoon:{n:'Moon potion',skill:'gp2',buff:'moonlegs',c:'#8f86f0',c2:'#e4e0ff',need:{leaves:6,crystal:2},worth:200},
  pmight:{n:'Might potion',skill:'gp3',buff:'might',c:'#f0641e',c2:'#ffd0a0',need:{food:4,iron:3,crystal:2},worth:320},pstone:{n:'Stone potion',skill:'gp3',buff:'stoneskin',c:'#8c98a4',c2:'#dfe6ec',need:{stone:12,iron:2,crystal:2},worth:320},pluck:{n:'Lucky potion',skill:'gp3',buff:'lucky',c:'#3fc25a',c2:'#d2ffb8',need:{gold:3,crystal:3},worth:420}};
for(const k in VPOT)USE[k]={dur:1.25,at:.5,n:VPOT[k].n};
function useItem(k){if(!fp||fp.inRocket||flight||VIT.down||NEED.trip)return false;if(k==='food')return needEat();if(typeof ARMORS!=='undefined'&&ARMORS[k]){armorWear(k);return true;}
  const U=USE[k];if(!U||!((profile.res[k]||0)>0))return false;if(VIT.use)return true;
  if((k==='potion'||k==='bandage')&&hpNow()>=hpMax()){toast('You\'re already at full health',true);return true;}
  if(k==='bandage'&&(useSprint()||fp.swim||fp.wr)){toast(fp.swim?'You can\'t put on a bandage in the water':'You can\'t put on a bandage while sprinting');return true;}
  VIT.use={k,t:0,dur:U.dur,done:0,s:{}};if(k==='bandage')toast('Wrapping your arm · 10 seconds · walking is fine, sprinting isn\'t',true);
  else try{if(k==='adrenaline')sample('impact-light-soft',{at:.38,rate:1.5,g:.5});else{tone(520,340,.1,'sine',.12,.05);for(const a of[.38,.52,.66])tone(300,190,.09,'sine',.16,a);}}catch(e){}return true;}
/* sprinting: Shift and moving, on your own feet */
function useSprint(){return!!(fp&&!fp.board&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>keys.has(k))&&needRunOK());}
function useTick(dt){const X=VIT.use;if(!X)return;if(!fp||fp.inRocket||flight||VIT.down){VIT.use=null;return;}
  if(X.k==='bandage'&&!X.done){if(useSprint()||fp.swim||fp.wr||NEED.trip){VIT.use=null;toast('The bandage came loose · you can\'t sprint while you put one on');return;}
    const q=Math.floor(X.t/.9);if(q!==X.s.q){X.s.q=q;try{noise(.22,2600,1.2,.05,'bandpass');}catch(e){}}}
  X.t+=dt;const U=USE[X.k];if(!X.done&&X.t>=U.at){X.done=1;profile.res[X.k]=Math.max(0,(profile.res[X.k]||0)-1);
    if(X.k==='potion'){heal(POTION_HP);usePuff('#ff6a7a');}else if(X.k==='vigor'){buffAdd('vigor');usePuff('#ffd24a');toast('+50 health for 3 minutes',true);}
    else if(VPOT[X.k]){const V=VPOT[X.k],B=BUFFS[V.buff];buffAdd(V.buff);usePuff(V.c);toast(`${B.n} · ${buffStat(V.buff)[0]}`,true);}
    else if(X.k==='bandage'){heal(BANDAGE_HP);profile.bandT=120;toast('All wrapped up',true);}
    else if(X.k==='adrenaline'){buffAdd('adrenaline');NEED.st=staMax();NEED.tired=false;usePuff('#ffe14a');toast('⚡ Adrenaline! For one minute nothing slows you down',true);try{for(let i=0;i<5;i++){tone(66,48,.12,'sine',.3,.1+i*.42);tone(60,44,.12,'sine',.24,.24+i*.42);}}catch(e){}const v=$('adrV');if(v){v.classList.remove('on');void v.offsetWidth;v.classList.add('on');}}
    try{if(X.k!=='bandage')[660,880,1320].forEach((f,i)=>tone(f,f,.12,'triangle',.07,i*.06));}catch(e){}saveProfile();hotSig='';renderHot();try{renderInv();}catch(e){}}
  if(X.t>=X.dur)VIT.use=null;}
/* a burst of little sparkles round him */
var UPF={g:null,p:[]};
function usePuff(col){if(!UPF.g){UPF.g=new THREE.Group();scene.add(UPF.g);}const c=new THREE.Color(col),b=fp.p.clone().multiplyScalar(R+fp.y);for(let i=0;i<16;i++){let o=UPF.p.find(q=>q.a>=1);if(!o){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.frustumCulled=false;UPF.g.add(m);o={m,v:new V3()};UPF.p.push(o);}
    o.a=0;o.w=.6+.5*Math.random();const[e1,e2]=basisAt(fp.p),t=Math.random()*6.283,r=.28+.25*Math.random();o.m.material.color.copy(c);o.m.position.copy(b).addScaledVector(e1,Math.cos(t)*r).addScaledVector(e2,Math.sin(t)*r).addScaledVector(fp.p,.2+Math.random()*.9);o.v.copy(fp.p).multiplyScalar(.7+.8*Math.random());o.m.visible=true;}}
function usePuffs(dt){for(const o of UPF.p){if(o.a>=1)continue;o.a+=dt/o.w;if(o.a>=1){o.m.visible=false;continue;}o.m.position.addScaledVector(o.v,dt);o.m.rotation.y+=dt*4;o.m.scale.setScalar(.045*Math.sin(Math.min(1,o.a*1.15)*Math.PI)+.004);o.m.material.opacity=1-o.a*.6;}}
/* ---- every frame ---- */
function hpTick(dt){if(!profile||!state)return;if(profile.crf)craftDue();questTick(dt);ivBuffs(dt);if(VIT.down)hpDownTick(dt);usePuffs(dt);hpHud(dt);VIT.inv=Math.max(0,VIT.inv-dt);if(VIT.calm>0)VIT.calm-=dt;VIT.shake=Math.max(0,VIT.shake-dt*3.2);if(!fp)return;useTick(dt);if(needBusy())return;
  const T=buffTimed();let ch=false;for(const id in T){if(!(T[id]>0)){delete T[id];continue;}T[id]-=dt;if(T[id]<=0){delete T[id];ch=true;if(BUFFS[id])toast(`${BUFFS[id].n} wore off`,!BUFFS[id].good);if(BUFFS[id]&&BUFFS[id].hp)profile.hp=Math.min(profile.hp,hpMax());}}
  if(profile.bandT>0)profile.bandT=Math.max(0,profile.bandT-dt);
  if(VIT.wait>0)VIT.wait-=dt;else if(!VIT.down&&hpNow()<hpMax()&&needs().food>=NEED_LOW)profile.hp=Math.min(hpMax(),hpNow()+dt*.7);
  VIT.save+=dt;if(ch||VIT.save>15){VIT.save=0;saveProfile();}}
/* ---- on screen ---- the health bar beside your level, the buffs under it */
const HEART='<path d="M14 23.500C6.800 18.300 4 14.900 4 11.200A5.300 5.300 0 0 1 14 8.700a5.300 5.300 0 0 1 10 2.500c0 3.700-2.800 7.100-10 12.300Z"/>';
function hpBuild(){let el=$('hpB');if(el)return el;el=document.createElement('div');el.id='hpB';el.setAttribute('role','meter');el.setAttribute('aria-label','Health');el.innerHTML=`<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#ff4b5c" stroke="#14112b" stroke-width="2.600" stroke-linejoin="round">${HEART}</g><path d="M8.200 10.400a2.600 2.600 0 0 1 2.300-2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".85"/></svg><div class="b"><u></u><i></i><span></span></div>`;document.body.appendChild(el);
  for(const[id]of[['buffs'],['hurtV'],['adrV'],['iris'],['hpPops']]){const e=document.createElement('div');e.id=id;if(id!=='buffs')e.setAttribute('aria-hidden','true');if(id==='iris')e.hidden=true;document.body.appendChild(e);}$('buffs').setAttribute('aria-label','Buffs and debuffs');return el;}
function hpPop(t,good){const H=$('hpPops');if(!H)return;const s=document.createElement('b');s.textContent=t;s.className=good?'g':'r';H.appendChild(s);setTimeout(()=>s.remove(),900);}
function hpHud(dt){const el=hpBuild();VIT.hud-=dt;const mx=hpMax(),v=hpNow();if(VIT.ghost==null||VIT.ghost<v)VIT.ghost=v;else if(VIT.inv<=0)VIT.ghost=Math.max(v,VIT.ghost-mx*.5*dt);
  const sg=[Math.round(v),mx,Math.round(VIT.ghost)].join();if(sg!==VIT.sigB){VIT.sigB=sg;const b=el.lastChild;b.querySelector('i').style.width=100*v/mx+'%';b.querySelector('u').style.width=100*VIT.ghost/mx+'%';b.querySelector('span').textContent=`${Math.ceil(v)} / ${mx}`;b.style.setProperty('--w',Math.min(1.7,.72+.28*mx/100));el.classList.toggle('low',v<mx*VIT_LOW);el.setAttribute('aria-valuenow',Math.ceil(v));el.setAttribute('aria-valuemax',mx);}
  if(VIT.hud>0)return;VIT.hud=.25;const L=buffList(),B=$('buffs'),ad=buffOn('adrenaline'),sig=L.map(b=>b.id).join()+ad;
  if(sig!==VIT.sig){VIT.sig=sig;B.innerHTML=L.map(b=>`<div class="bf${BUFFS[b.id].good?' good':' bad'}${!BUFFS[b.id].good&&ad?' mute':''}" data-b="${b.id}" title="${esc(buffName(b.id))}">${buffSvg(b.id)}<small></small></div>`).join('');}
  for(const b of L){const e=B.querySelector(`[data-b="${b.id}"]`);if(!e)continue;const B2=BUFFS[b.id];e.style.setProperty('--p',b.left===Infinity?1:Math.min(1,b.left/(B2.t||60)));e.lastChild.textContent=b.tag?b.tag:b.left===Infinity?'∞':buffTime(b.left);e.classList.toggle('end',b.left<8);}}
function buffTime(s){s=Math.max(0,Math.ceil(s));return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:s+'s';}
/* the drawings: one white shape on a coloured disc, ink outlined, like the needs' badges */
var BUFF_ART={
  marmotb:'<circle cx="8.500" cy="8.500" r="3"/><circle cx="19.500" cy="8.500" r="3"/><path d="M14 6.500c5 0 7.800 3.700 7.800 8.300S18.500 23 14 23s-7.800-3.600-7.800-8.200S9 6.500 14 6.500Z"/><path d="M12.700 17.500h2.600v3.200h-2.600Z" fill="#2f9e4a"/>',
  alienb:'<path d="M14 4.200 23 7v6.600c0 5-3.600 8.500-9 10.600-5.400-2.100-9-5.600-9-10.600V7Z"/><ellipse cx="10.700" cy="13" rx="1.700" ry="2.800" transform="rotate(-18 10.700 13)" fill="#14112b"/><ellipse cx="17.300" cy="13" rx="1.700" ry="2.800" transform="rotate(18 17.300 13)" fill="#14112b"/>',
  alienc:'<path d="M14 4.200 23 7v6.600c0 5-3.600 8.500-9 10.600-5.400-2.100-9-5.600-9-10.600V7Z" fill="none" stroke-width="2.400"/><path d="M14 9v5.500l3.600 2.200" fill="none" stroke-width="2.600"/>',
  samey:'<path d="M6 14a8 8 0 0 1 13.600-5.700M22 14A8 8 0 0 1 8.400 19.700" fill="none" stroke-width="2.600"/><path d="M20.800 4.500v5.600h-5.600ZM7.200 23.500v-5.600h5.600Z"/><circle cx="14" cy="14" r="3"/>',
  adrenaline:'<path d="M15.800 3.600 7.600 15.400h5.300l-1.700 9 8.900-12.500h-5.300Z"/>',vigor:'<path d="M14 23C7.400 18.200 5 15.200 5 11.700A4.800 4.800 0 0 1 14 9.200a4.800 4.800 0 0 1 9 2.500c0 3.500-2.400 6.500-9 11.300Z"/><path d="M14 11.500v7M10.500 15h7" stroke="#2f9e4a" stroke-width="2.600"/>',
  swift:'<path d="M5.500 7.500 11.500 14l-6 6.500h4.700L16 14l-5.800-6.500ZM13 7.500l6 6.500-6 6.500h4.700l5.800-6.500-5.800-6.500Z"/>',might:'<path d="M20.500 4.500h3v3L13.700 17.300l1.800 1.800-1.700 1.700-2.500-2.500-3.900 4.200-2.100-2.100 4.200-3.900L7 14l1.700-1.700 1.800 1.800Z"/>',
  stoneskin:'<path d="M14 4.200 23 7v6.600c0 5-3.600 8.500-9 10.600-5.400-2.100-9-5.600-9-10.600V7Z"/><path d="M11 9.500v5l3 2.500 3-2.500v-5" fill="none"/>',moonlegs:'<path d="M14 3.800 20.500 11h-3.900v3.500h-5.200V11H7.500Z"/><path d="M8.500 18h11M10.500 22h7" fill="none" stroke-width="2.600"/>',
  lucky:'<path d="m14 3.800 3 6.700 7.300.8-5.400 4.900 1.500 7.200L14 19.700l-6.400 3.700 1.500-7.200-5.400-4.900 7.300-.8Z"/>',lead:'<path d="M9.500 10.500h9l4 12.500h-17Z"/><circle cx="14" cy="8" r="3" fill="none" stroke-width="2.400"/>',
  weak:'<path d="M20.500 4.500h3v3L17 14l-3-3ZM11 14l3 3-.4.500 1.900 1.600-1.700 1.700-2.500-2.500-3.900 4.200-2.100-2.100 4.200-3.900L7 14l1.700-1.700 1.900 1.900Z"/><path d="m11.500 10 1.500 2.500M17 15.500l-1.500 1.500" fill="none"/>',brittle:'<path d="M14 4.200 23 7v6.600c0 5-3.600 8.500-9 10.600-5.400-2.100-9-5.600-9-10.600V7Z"/><path d="m15 4.500-3 6 4 2.500-4.500 4 2.500 6.500" fill="none" stroke-width="2.200"/>',
  loud:'<path d="M5 11h4l6-5v16l-6-5H5Z"/><path d="M18 10.500a5 5 0 0 1 0 7M20.800 7.800a9 9 0 0 1 0 12.400" fill="none" stroke-width="2.200" stroke="#fff"/>'};
function buffSvg(id){const B=BUFFS[id],a=BUFF_ART[id]||(id==='hungry'?NEED_SVG.food:id==='smelly'?NEED_SVG.wash:id==='tired'?'<path d="M6.500 6.500H15L9.800 13H15v3H5.500l5.300-6.500H6.500ZM17 13.500h6l-3.500 4.700H23V21h-7l3.600-4.800H17Z"/>':id==='sore'?NEED_SVG.cozy:'<circle cx="14" cy="14" r="5"/>');
  return`<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12.400" fill="${B.col||(B.good?'#3fb765':'#d8465a')}" stroke="#14112b" stroke-width="2.400"/><g fill="#fff" stroke="#14112b" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round">${a}</g></svg>`;}
/* ---- the things themselves: names, drawings, recipes ---- */
const IVI=(d)=>`<svg class="ivi" viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const flask=(c,m)=>`<path d="M13 6v6.300a8.900 8.900 0 1 0 6 0V6Z" fill="#eaf6ff"/><path d="M8.100 18.500c2.600-1.400 5.200 1.400 7.900 0s5.300-1.400 7.900 0a8 8 0 1 1-15.800 0Z" fill="${c}" stroke="none"/><path d="M13 6v6.300a8.900 8.900 0 1 0 6 0V6Z" fill="none"/><rect x="12" y="2.300" width="8" height="4.600" rx="1.500" fill="#c08648"/>${m}<path d="M10.300 17.300a6 6 0 0 1 2.300-2.800" fill="none" stroke="#fff" stroke-width="1.800"/>`;
Object.assign(ICON,{potion:IVI(flask('#ff4a5e','<path d="M16 25.700c-3.400-2.200-4.500-3.600-4.500-5.200a2.300 2.300 0 0 1 4.500-.7 2.300 2.300 0 0 1 4.500.7c0 1.600-1.100 3-4.500 5.200Z" fill="#fff" stroke="none"/>')),
  vigor:IVI(flask('#ffc02e','<path d="M16 17.800v7M12.500 21.300h7" stroke="#fff" stroke-width="2.800"/>')),
  bandage:IVI('<path d="M22 17.500c4 .5 6.500 3 7.500 8l-5 2.500c-.8-3-2.300-4.500-5-4.500Z" fill="#fff3e2"/><path d="M5 12v9c0 2.900 3.900 5.200 8.700 5.200s8.700-2.300 8.700-5.200v-9Z" fill="#fff8ee"/><ellipse cx="13.700" cy="12" rx="8.700" ry="5.200" fill="#fffdf8"/><ellipse cx="13.700" cy="12" rx="3.300" ry="1.900" fill="#e3c9a8"/><path d="M13.700 18.500v5M11.200 21h5" stroke="#ff4a5e" stroke-width="2.600"/>'),
  adrenaline:IVI('<g transform="rotate(42 16 16)"><path d="M16 23.500V31" stroke-width="1.800"/><rect x="11.500" y="7.500" width="9" height="15" rx="1.500" fill="#eaf6ff"/><rect x="12.500" y="12.500" width="7" height="9" fill="#ffd62e" stroke="none"/><rect x="11.500" y="7.500" width="9" height="15" rx="1.500" fill="none"/><path d="M12.500 15h2.500M12.500 18h2.500" stroke-width="1.400"/><rect x="14.700" y="1.500" width="2.600" height="6" fill="#aab6c4"/><rect x="10" y="6.300" width="12" height="2.600" rx="1.200" fill="#ff5a4a"/><rect x="11.500" y="0" width="9" height="2.600" rx="1.200" fill="#ff5a4a"/></g>'),
  starmetal:IVI('<path d="m16 2.500 3.900 8.400 9.200 1.100-6.800 6.300 1.800 9.100L16 22.900l-8.100 4.500 1.800-9.100L2.900 12l9.200-1.100Z" fill="#7be9ff"/><path d="m16 2.500 3.900 8.400L16 16ZM29.100 12l-6.800 6.300L16 16Z" fill="#c9f8ff" stroke="none"/><path d="m16 2.500 3.900 8.400 9.200 1.100-6.800 6.300 1.800 9.100L16 22.900l-8.100 4.500 1.800-9.100L2.900 12l9.200-1.100Z" fill="none"/>')});
for(const[k,n]of[['potion','Healing potion'],['vigor','Extra health potion'],['bandage','Bandage'],['adrenaline','Adrenaline'],['starmetal','Star metal']]){if(!INV.find(x=>x[0]===k))INV.push([k,n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;}
Object.assign(ITEM_WORTH,{potion:120,vigor:220,bandage:30,adrenaline:260,starmetal:900});Object.assign(RESN,{potion:'healing potion',vigor:'extra health potion',bandage:'bandage',adrenaline:'adrenaline',starmetal:'star metal'});
RECIPES.push({id:'bandage',name:'Bandages (2)',n:2,quick:1,need:{leaves:4,rope:1},note:'Heals 45 health. Takes 10 seconds to wrap: standing, walking or on your hoverboard, not while sprinting'},
  {id:'adrenaline',name:'Adrenaline',quick:1,need:{iron:1,crystal:1,food:2},note:'For 1 minute: running and swinging cost nothing, debuffs are ignored, and you move 20% faster'},
  {id:'potion',name:'Healing potion',quick:1,skill:'gp',need:{leaves:4,food:3,crystal:1},note:'Heals 60 health at once'},
  {id:'vigor',name:'Extra health potion',quick:1,skill:'gp',need:{food:6,crystal:2,gold:1},note:'50 more health for 3 minutes'});
for(const k in VPOT){const V=VPOT[k];ICON[k]=IVI(flask(V.c,''));if(!INV.find(x=>x[0]===k))INV.push([k,V.n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;ITEM_WORTH[k]=V.worth;RESN[k]=V.n.toLowerCase();RECIPES.push({id:k,name:V.n,quick:1,skill:V.skill,need:V.need,note:BUFFS[V.buff].d});}
/* the four suits of armour (12s4) */
Object.assign(ICON,{arstone:IVI('<path d="M7 12c0-5 4-8.500 9-8.500s9 3.500 9 8.500v5l-3 1.500-1.500-3-1.500 3-1.500-3-1.500 3-1.500-3-1.500 3-1.500-3L10 18.500 7 17Z" fill="#efe4c8"/><path d="M7 11C3 10 1.500 6.500 2.500 2.500 4 6 6.500 7 9 7.500ZM25 11c4-1 5.500-4.500 4.500-8.500C28 6 25.500 7 23 7.500Z" fill="#c4ae80"/><circle cx="12" cy="11" r="1.900" fill="#14112b" stroke="none"/><circle cx="20" cy="11" r="1.900" fill="#14112b" stroke="none"/><path d="M8 22h16l1.500 7H6.500Z" fill="#d98a3a"/>'),
  arcartoon:IVI('<path d="M5 12h20v5c0 4-4 6-10 6S5 21 5 17Z" fill="#d9803f" transform="translate(0 -4)"/><path d="M25 9.500h6" stroke-width="4"/><path d="M4 8.500h22" stroke-width="3.500" stroke="#a85a26"/><path d="M8.500 21h15l1.500 4.500-1.500 4.500h-15L7 25.500Z" fill="#b77a42"/><path d="M7.200 25.500h17.600"/>'),
  arknight:IVI('<path d="M16 3c6 0 9 4 9 10v10l-4.500 5V15h-9v13L7 23V13C7 7 10 3 16 3Z" fill="#c9d2dc"/><path d="M16 5.500V1.500c5-1.500 9 1 11.500 5.500-3-1.500-6-2-8.500-1Z" fill="#c8323c"/><path d="M7.500 12h17" stroke="#e8b83a"/>'),
  arrobot:IVI('<path d="M6.500 9.500C6.500 5.500 10 3 16 3s9.500 2.500 9.500 6.500V21c0 3-3 5-9.500 5s-9.500-2-9.500-5Z" fill="#eef2f6"/><rect x="8.500" y="11" width="15" height="6.500" rx="3" fill="#2fe6ff"/><rect x="2.500" y="11" width="4.500" height="8" rx="2" fill="#3a4252"/><rect x="25" y="11" width="4.500" height="8" rx="2" fill="#3a4252"/><path d="M12 22h8"/>')});
Object.assign(ITEM_WORTH,{arstone:400,arcartoon:700,arknight:1600,arrobot:6000});for(const k in ARMORS){RESN[k]=ARMORS[k].n;if(!INV.find(x=>x[0]===k))INV.push([k,ARMORS[k].n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;}
RECIPES.push({id:'arstone',name:'Stone Age armour',need:{stone:6,leaves:8,rope:4},note:'+30 health while you wear it. Click it in your hand, or right click it in the bag, to put it on or take it off'},
  {id:'arcartoon',name:'Cartoon armour',need:{wood:10,copper:6,iron:4},note:'+50 health while you wear it. A barrel, two dustbin lids and a saucepan'},
  {id:'arknight',name:'Knight\'s armour',need:{iron:16,gold:4,rope:4},note:'+75 health while you wear it. Full plate with a plume'},
  {id:'arrobot',name:'Robotic armour',need:{iron:20,crystal:10,chips:2,starmetal:3},note:'+120 health while you wear it. Star metal comes from bosses and alien chests'});
BUFFS.armor={n:()=>ARMORS[profile.armor]?.n||'Armour',good:1,d:()=>`+${armorHp()} health`,until:'while you wear it',col:'#5b7fd6'};BUFF_ART.armor='<path d="M14 4.500 22.500 7v6.500c0 5-3.500 8-8.500 10-5-2-8.500-5-8.500-10V7Z"/>';
/* they work from the hand (click) and from the bag (right click) */
$('invBag').addEventListener('contextmenu',e=>{const b=e.target.closest('.bs');if(!b)return;e.preventDefault();const k=slotGet('G',+b.dataset.i);if(k&&(USE[k]||k==='food'||(typeof ARMORS!=='undefined'&&ARMORS[k]))&&useItem(k))renderBag();});
/* ---- loot: what you've just won, on a card ---- */
function lootGive(o){const r=profile.res;for(const k in o){if(k==='credits'){state.credits=(state.credits||0)+o[k];continue;}r[k]=(r[k]||0)+o[k];}saveProfile();try{commit();}catch(e){}try{renderInv();hotSig='';renderHot();}catch(e){}}
function lootCard(title,o,xp){let el=$('lootC');if(!el){el=document.createElement('div');el.id='lootC';el.setAttribute('role','status');document.body.appendChild(el);}
  el.innerHTML=`<b>${esc(title)}</b><div>${Object.entries(o).map(([k,n],i)=>`<span style="--i:${i}"><i>${k==='credits'?'₵':ICON[k]||'•'}</i>${k==='credits'?fmt(n):'×'+n}<small>${k==='credits'?'Credits':esc(nameOf(k))}</small></span>`).join('')}${xp?`<span class="xp" style="--i:${Object.keys(o).length}"><i>XP</i>+${xp}<small>Experience</small></span>`:''}</div>`;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(lootCard.t);lootCard.t=setTimeout(()=>el.classList.remove('on'),5200);try{[523,659,784,1046].forEach((f,i)=>tone(f,f,.15,'triangle',.07,i*.09));}catch(e){}}
/* being hurt is heard as a sound effect, also when an enemy's turn caused it */
{const h0=hurt;hurt=function(d,o){return busIn('sfx',()=>h0(d,o));};}
