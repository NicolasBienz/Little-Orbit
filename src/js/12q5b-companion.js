/* ---------- your companion ----------
   One of the mascots follows you wherever you go, other planets too: the marmot (12q4) or the alien helper (08). Picked on the Companion page of the Tab menu
   (profile.comp 'marmot' | 'alien'). The user's rules: Cool Ass Monkey can't be one, he won't follow anybody; each one gives you a buff while he's with you:
   the alien takes one hit for you, whole, then needs COMP_CD (5 minutes; profile.compT = when he's ready again); the marmot gives 20% more stamina (staMax, 12q6).
   N (12q5) tells him to wait where he is: no buff until he follows again. The alien still builds what you order on his own planet, then comes back to you.
   COMP.M / COMP.A = each one's walk: p, y, f (which way), v (speed now), on. compStep walks either: at your side, round what's in the way (feelers), and if
   he's left far behind or stuck he pops up beside you. The marmot waits at the shore while you swim; the alien floats, so he comes along over the water. */
var COMP_CD=300000,COMP={M:{y:0,v:0,on:0,st:0},A:{y:0,v:0,on:0,st:0,air:1},pic:{}};
const compIs=k=>profile.comp===k&&compHave(k),compHave=k=>{try{return k==='marmot'?!!profile.marmot:k==='alien'?!alienShy()&&(!!profile.alienSaved||!profile.homeBoom&&(here()==='home'||!!profile.compA)):false;}catch(e){return false;}};
const compWaits=k=>k==='marmot'?!!(profile.marmot&&profile.marmot.stay):!!(state.alien&&state.alien.stay);
/* told to wait on a planet that isn't his: he stands there until you call him, or leave (then he comes along) */
const compAbroad=()=>!alienHere()&&compIs('alien')&&compWaits('alien')&&compShown();
/* is he with you (and his buff on)? */
function compWith(k){return!!profile&&profile.comp===k&&!!state&&compHave(k)&&!compWaits(k);}
/* nobody to see him: you're in the rocket, flying, deep under water, or a film is on */
function compShown(){return!!fp&&!fp.inRocket&&!flight&&!intro&&!fp.dive&&!(ATL.on&&ATL.under)&&!CIN.on;}
const compDry=(d,y)=>waterDist(d)>.3||fpGround(d,y+.1)>.05;
/* a free spot by you: behind you to one side, else further round */
function compSpot(air){if(!fp)return new V3(0,1,0);const f=fp.f.clone().addScaledVector(fp.p,-fp.f.dot(fp.p));if(f.lengthSq()<1e-8)f.copy(basisAt(fp.p)[0]);f.normalize();const y0=fpFloorY();/* you may stand on a table: he's on the floor beside it, not in it */
  for(const a of[1.9,-1.9,2.5,-2.5,3.14,1.7,-1.7,.9,-.9,0]){const d=fp.p.clone().applyAxisAngle(new V3().crossVectors(fp.p,f.clone().applyAxisAngle(fp.p,a)).normalize(),1.15/R).normalize();if(!fpCross(fp.p,d,fp.y)&&fpBlocked(d,fp.y)<=0&&(air||compDry(d,y0))&&Math.abs(fpGround(d,y0+.2)-y0)<1&&(y0===fp.y||fpBlocked(d,y0)<=0))return d;}
  /* nothing dry beside you (you're wading): null */return air||compDry(fp.p,fp.y)?fp.p.clone():null;}
function compShore(){const[a,b]=basisAt(fp.p);for(let r=2;r<=16;r+=1.5)for(let k=0;k<12;k++){const w=k/12*Math.PI*2+r,d=fp.p.clone().addScaledVector(a,Math.cos(w)*r/R).addScaledVector(b,Math.sin(w)*r/R).normalize();if(waterDist(d)>.3&&fpBlocked(d,groundH(d))<=0)return d;}return fp.p.clone();}
function compPop(C){const q=compSpot(C.air);if(!q&&C.p){/* he waits on the shore while you wade */C.st=0;return;}C.p=q||compShore();C.y=fpGround(C.p,fpFloorY()+.2);C.st=0;C.v=0;C.pop=0;C.f=fp.p.clone().sub(C.p);C.f.addScaledVector(C.p,-C.f.dot(C.p));if(C.f.lengthSq()<1e-10)C.f=basisAt(C.p)[0].clone();C.f.normalize();
  try{dvPuff(C.p.clone().multiplyScalar(R+C.y+.25),5);sample('pop-large-in',{rate:1.35,g:.22});}catch(e){}}
function compStep(C,dt){const S=C;if(!S.p||S.w!==here()||!S.on){S.w=here();S.on=1;S.p=null;compPop(S);}
  C.pop=Math.min(1,(C.pop||0)+dt/.28);const me=fp.p,far=S.p.angleTo(me)*R,grounded=!fp.swim&&fp.y<=(fp.gnd??fpGround(me,fp.y+.1))+.12,ok=C.air||!fp.swim;
  if(ok&&(far>17||S.st>1.5&&far>2.6||Math.abs(S.y-fpFloorY())>2.2&&far<6&&(S.lv=(S.lv||0)+dt)>1.2)&&(grounded||C.air&&fp.swim)){S.lv=0;compPop(S);return 0;}if(Math.abs(S.y-fpFloorY())<2.2)S.lv=0;
  /* where he wants to be: at your right side, a little behind, where you see him from behind too; he only sets off once you've got a few steps away, and stops before he runs into you */
  const f=fp.f.clone().addScaledVector(me,-fp.f.dot(me)).normalize(),rt=new V3().crossVectors(f,me),to=me.clone().addScaledVector(f,-.3/R).addScaledVector(rt,1.1/R).normalize(),d=S.p.angleTo(to)*R;
  if(!S.go&&far>2.3)S.go=1;if(S.go&&(d<.3||far<.95))S.go=0;
  let want=S.go&&(ok||far>2.6)?Math.min(10,Math.max(1.1,d*2.3)):0;S.v+=(want-S.v)*Math.min(1,dt*(want>S.v?5:9));let moved=0;
  const look=S.v>.15?to:me,w=look.clone().sub(S.p);w.addScaledVector(S.p,-w.dot(S.p));
  if(S.v>.05&&d>.05){const st=Math.min(d,S.v*dt)/R,dir=w.clone().normalize();let q=null;
    /* feelers: straight on, else the nearest way round */for(const a of S.side<0?[0,-.6,.6,-1.15,1.15,-1.7]:[0,.6,-.6,1.15,-1.15,1.7]){const g=dir.clone().applyAxisAngle(S.p,a),n=S.p.clone().addScaledVector(g,st).normalize(),ah=S.p.clone().addScaledVector(g,Math.max(st,.22/R)).normalize();
      const y1=fpGround(ah,S.y+.35);if(fpCross(S.p,ah,S.y)||fpBlocked(ah,S.y)>0&&fpBlocked(ah,S.y)>=fpBlocked(S.p,S.y)-1e-4||!C.air&&!compDry(ah,S.y)&&!(waterDist(ah)>waterDist(S.p)&&!compDry(S.p,S.y))||S.y-y1>1.6)continue;q=n;w.copy(g);if(a)S.side=Math.sign(a);break;}
    if(q){moved=S.p.angleTo(q)*R/Math.max(dt,1e-4);S.p.copy(q);S.st=Math.max(0,S.st-dt);}else{S.st+=dt;S.v*=.6;}}
  if(!S.f)S.f=basisAt(S.p)[0].clone();S.f.addScaledVector(S.p,-S.f.dot(S.p)).normalize();if(w.lengthSq()>1e-12){w.normalize();const an=Math.atan2(new V3().crossVectors(S.f,w).dot(S.p),S.f.dot(w));if(moved>.1||Math.abs(an)>.5)S.f.applyAxisAngle(S.p,Math.sign(an)*Math.min(Math.abs(an),dt*9));}
  const g=C.air?Math.max(-.3,fpGround(S.p,S.y+.4)):fpGround(S.p,S.y+.4);S.y+=(g-S.y)*Math.min(1,dt*12);return moved;}
/* the marmot, instead of his own potterings (marmotTick) */
function compMarmot(dt){const M=profile.marmot,C=COMP.M;marmotLips(dt);if(!compShown()){if(MARMOT.g)MARMOT.g.visible=false;C.on=0;return;}
  if(!MARMOT.g||!MARMOT.g.parent){MARMOT.g=marmotModel();scene.add(MARMOT.g);}
  const v=compStep(C,dt),g=MARMOT.g,up=C.p;g.visible=true;MARMOT.p=C.p.clone();MARMOT.f=C.f.clone();MARMOT.y=MARMOT.vy=C.y;MARMOT.home=C.p.clone();MARMOT.goal=null;MARMOT.yt-=dt;
  MARMOT.walk=v>.1?Math.min(2.4,.6+v/2.4):0;const b=v>2.6?Math.abs(Math.sin(performance.now()/1000*13))*.05:0;
  g.position.copy(up).multiplyScalar(R+C.y+b);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,C.f),up,C.f));const s=C.pop,e=s<1?1+1.6*Math.pow(s-1,3)+.6*Math.pow(s-1,2):1;g.scale.setScalar(Math.max(.05,e));
  if(!MARMOT.walk&&MARMOT.yt<=0&&!MARMOT.sing){MARMOT.yt=60+Math.random()*60;swissYodel(1);}
  marmotPose(g.userData.P,dt,{sing:!!MARMOT.sing,mouth:MARMOT.mouth,walk:MARMOT.walk,look:.5*Math.sin(performance.now()/1700)*Math.sin(performance.now()/610),t:performance.now()/1000});
  if(M.w!==here()||(MARMOT.save+=dt)>20){MARMOT.save=0;if(!M.base&&M.w!==here())M.base={w:M.w,p:M.home||M.p,h:M.h};M.w=here();M.p=M.home=C.p.toArray();M.h=C.y;saveProfile();}}
/* the alien, from alienUpdate */
function compAlien(dt){const C=COMP.A;if(!C.on&&alienP&&alienHere()){C.p=alienP.clone();C.y=Math.max(groundH(alienP),-.3);C.f=alienFace?alienFace.clone():null;C.w=here();C.on=1;C.pop=1;C.st=0;}
  const v=compStep(C,dt);alienP=C.p.clone();alienF=C.f.clone();SQ.anchor=C.p.clone();SQ.dart=null;if(v>.1){SQ.mode='freeze';SQ.t=.6;}else squirrelIdle(dt);}
/* standing by you: he looks about, nibbles, sits up tall, but doesn't dart off */
function squirrelIdle(dt){SQ.t-=dt;if(SQ.t>0&&SQ.mode!=='dart')return;const r=Math.random();SQ.mode=r<.5?'freeze':r<.75?'groom':'stand';SQ.t=.6+Math.random()*1.2;}
/* picking one, or none */
function compSet(k){const old=profile.comp;if(old===k&&compWaits(k)){/* waiting somewhere: call him back */if(k==='marmot')delete profile.marmot.stay;else{delete state.alien.stay;try{save();}catch(e){}}COMP.M.on=COMP.A.on=0;saveProfile();VIT.sig='';PET.html='';try{if(k==='alien')sfx('alien');else swissYodel(1);}catch(e){}toast(`${k==='marmot'?'The marmot':'The alien'} follows you again`,true);return;}if(old===k)k=null;
  if(old==='marmot'&&profile.marmot){const M=profile.marmot,B=M.base;delete M.base;if(B&&here()!=='home'&&here()!=='nhome'){Object.assign(M,{w:B.w,p:B.p,home:B.p,h:B.h});}if(MARMOT.g){scene.remove(MARMOT.g);MARMOT.g=null;}}
  if(old==='alien'){if(alienHere()&&alienP&&COMP.A.on){alienQ();Object.assign(state.alien,{at:alienP.toArray(),h:COMP.A.y});}}
  COMP.M.on=COMP.A.on=0;profile.comp=k;if(k==='marmot')delete profile.marmot.stay;if(k==='alien'){profile.compA=1;if(state.alien)delete state.alien.stay;}
  if(old==='marmot'&&k!=='marmot'&&profile.marmot.w===here())marmotSpawn();
  saveProfile();VIT.sig='';try{sample('pop-large-in',{g:.5});if(k==='alien')sfx('alien');if(k==='marmot')swissYodel(1);}catch(e){}toast(k?`${k==='marmot'?'The marmot':'The alien helper'} is your companion now`:'You go on alone',true);}
/* ---- the alien's shield ---- */
function compCool(){return Math.max(0,((profile.compT||0)-Date.now())/1000);}
function compShield(){if(!compWith('alien')||compCool()>0)return false;profile.compT=Date.now()+COMP_CD;saveProfile();VIT.inv=1.2;VIT.sig='';hpPop('Blocked',true);
  const e=document.createElement('div');e.className='compSh';document.body.appendChild(e);setTimeout(()=>e.remove(),750);
  try{aliSay('Hurt');sample('impact-light-soft',{g:.8,rate:.7});if(alien.visible&&alienP)dvPuff(alienP.clone().multiplyScalar(R+COMP.A.y+.8),8);}catch(x){}toast('👽 The alien took that hit for you · ready again in 5 minutes',true);return true;}
/* ---- the Companion page of the Tab menu ---- */
{const b=document.createElement('button');b.setAttribute('role','tab');b.dataset.p='comp';b.setAttribute('aria-selected','false');b.textContent='🐾 Companion';$('pinTabs').querySelector('[data-p=char]').after(b);b.onclick=()=>pinTab('comp');
 const f0=pinTab;pinTab=function(p){const r=f0.apply(this,arguments);let el=$('coBox');if(p==='comp'){if(!el){el=document.createElement('div');el.id='coBox';$('pinMain').before(el);el.addEventListener('click',e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(k){compSet(k);coRender();}});}coRender();}if(el)el.hidden=p!=='comp';return r;};}
function coRender(){const C=[['marmot','Marmot','20% more stamina',()=>marmotModel()],['alien','Alien helper','Blocks one hit completely · 5 minutes to recharge',()=>alien],['cam','Cool Ass Monkey','He won\'t follow you',()=>MONKEY.m]],el=$('coBox');
  el.innerHTML=C.map(([k,n,d])=>{const has=k!=='cam'&&compHave(k),on=profile.comp===k&&has,wt=on&&compWaits(k);return`<article class="${on?'on':''}${!has&&k!=='cam'?' no':''}" data-k="${k}"><canvas width="256" height="256" aria-hidden="true"></canvas><b>${n}</b><span>${d}</span><button ${k==='cam'||!has?'disabled':`data-c="${k}"`}>${k==='cam'?'Too cool':!has?'Not met yet':wt?'Waiting · call him back':on?'With you · let him go':'Choose'}</button></article>`;}).join('');
  for(const[k,,,mk]of C){try{const p=COMP.pic[k]||(COMP.pic[k]=diaryShot(mk(),{}));if(p)el.querySelector(`[data-k=${k}] canvas`).getContext('2d').drawImage(p,0,0);}catch(e){console.warn('companion picture',k,e);}}}
