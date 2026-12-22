/* ---------- boss fights: the health bar up top and the fight song ----------
   Both read one thing, bossFight(): who you're fighting right now (the Red Monster in the Maze, the Spartan Champion in the War Zone), or null.
   Song: sounds/music-boss.mp3 (tools/music/boss_rock.py: 4 bars of intro, then a 36-bar loop between the BMUS_LOOP times) and
   music-boss-end.mp3, its last chord, for when you win. It starts the moment the fight does, goes through the music volume (musGain), sounds
   muffled while the Esc menu is open, fades if you get away. Decoded only on those two worlds (it's big), and let go again when you leave ---------- */
const BMUS_LOOP=[8.33546,65.17757],BMUS_VOL=.62;
var BMUS={src:null,g:null,lp:null,id:null,end:null},BBAR={el:null,id:null,hp:-1,max:0,hearts:-1,out:0};
function bossFight(){try{if(!state||!fp||flight)return null;
  if(state.maze&&BOSS.live&&!BOSS.gone){const left=BOSS.eyes.filter(e=>!e.shut).length;if(BOSS.dead)return{id:'maze',won:1};if(BOSS.mode==='fight'||bossInRoom()&&!BOSS.koT)return{id:'maze',name:'The Red Monster',sub:`${left} of ${BOSS.eyes.length} eyes open`,hp:left,max:BOSS.eyes.length,seg:1,you:BOSS.hp,youMax:BOSS_HP};return null;}
  if(state.sparta&&SP.live&&SP.boss){const B=SP.boss;if(B.dead)return SP.fight?{id:'sparta',won:1}:null;if(SP.fight)return{id:'sparta',name:'The Spartan Champion',sub:'Hit him with your water shot or swing at him',hp:Math.max(0,B.hp),max:B.maxHp};}
  }catch(e){}return null;}
/* the War Zone's fight: on once he comes after you or you hit him, off when you've been far away (or on the safe spot) for a while */
function spFightTick(dt,me,out,ign){const B=SP.boss;if(!B)return;if(B.dead){if(SP.fight&&(SP.wonT=(SP.wonT||0)+dt)>3){SP.fight=0;SP.wonT=0;}return;}if(!me){SP.fight=0;return;}const d=B.p.angleTo(me)*R;
  if(!SP.fight){SP.away=0;if(out&&(B.hp<B.maxHp&&d<45&&B.flash>0||!ign&&d<27)){SP.fight=1;toast('⚔️ The Spartan Champion has seen you!');}}
  else{SP.away=(d>60||!out)?(SP.away||0)+dt:0;if(SP.away>5)SP.fight=0;}}
/* ---- the bar: slams in and fills up when the fight starts; a hit knocks a piece off (a pale trail shows how much) and shakes it ---- */
function bossBar(F){const B=BBAR;if(!B.el){const e=document.createElement('div');e.id='bossBar';e.setAttribute('aria-live','polite');e.hidden=true;
    e.innerHTML='<div class="bbName"></div><div class="bbRow"><svg class="bbSk" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 22 4 6l16 8M54 22l6-16-16 8" fill="#fff4dc" stroke="#15100d" stroke-width="4" stroke-linejoin="round"/><path d="M32 8c15 0 24 9 24 22 0 8-4 12-8 15v9H16v-9c-4-3-8-7-8-15C8 17 17 8 32 8Z" fill="#fff4dc" stroke="#15100d" stroke-width="4" stroke-linejoin="round"/><ellipse cx="22" cy="32" rx="7" ry="8" fill="#15100d"/><ellipse cx="42" cy="32" rx="7" ry="8" fill="#15100d"/><circle cx="23.5" cy="33" r="2.6" fill="#ff3b2a"/><circle cx="40.500" cy="33" r="2.6" fill="#ff3b2a"/><path d="m32 39-3.500 6h7Z" fill="#15100d"/><path d="M25 48v6M32 48v6M39 48v6" stroke="#15100d" stroke-width="3"/></svg><div class="bbTrack"><i class="bbGhost"></i><i class="bbFill"></i><span class="bbSeg"></span></div></div><div class="bbSub"></div><div class="bbYou"></div>';
    document.body.appendChild(e);B.el=e;}
  const el=B.el,q=c=>el.querySelector(c);
  if(!F||F.won){if(B.id){const won=!!(F&&F.won)&&B.id===F.id;if(won&&B.hp>0){B.hp=0;q('.bbFill').style.width=q('.bbGhost').style.width='0%';}B.id=null;B.hp=-1;el.classList.remove('in','hit');el.classList.add(won?'dead':'gone');document.body.classList.remove('bossOn');const k=++B.out;setTimeout(()=>{if(B.out===k&&!B.id){el.hidden=true;el.classList.remove('dead','gone');}},won?1500:450);}return;}
  if(B.id!==F.id){B.id=F.id;B.out++;B.hp=F.hp;B.max=F.max;B.hearts=-1;el.classList.remove('dead','gone','hit');el.hidden=false;el.dataset.boss=F.id;q('.bbName').textContent=F.name;
    q('.bbSeg').style.backgroundImage=F.seg&&F.max>1?`repeating-linear-gradient(90deg,transparent 0 calc(${100/F.max}% - 3px),#15100d calc(${100/F.max}% - 3px) ${100/F.max}%)`:'';q('.bbFill').style.width=q('.bbGhost').style.width=100*F.hp/F.max+'%';
    void el.offsetWidth;el.classList.add('in');document.body.classList.add('bossOn');}
  if(F.hp!==B.hp){const down=F.hp<B.hp;B.hp=F.hp;const w=100*F.hp/F.max+'%';q('.bbFill').style.width=w;q('.bbGhost').style.width=w;if(down){el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');}el.classList.toggle('low',F.hp/F.max<=.3);}
  if(B.sub!==F.sub)q('.bbSub').textContent=B.sub=F.sub||'';
  if(F.you!=null){if(B.hearts!==F.you){B.hearts=F.you;q('.bbYou').innerHTML='You '+Array.from({length:F.youMax},(_,i)=>`<svg viewBox="0 0 24 22" class="${i<F.you?'':'off'}"><path d="M12 20C4 14 2 10 2 7a5 5 0 0 1 10-1.500A5 5 0 0 1 22 7c0 3-2 7-10 13Z"/></svg>`).join('');}}else if(B.hearts!==-1||q('.bbYou').firstChild){B.hearts=-1;q('.bbYou').textContent='';}}
/* ---- the song ---- */
function bmusStop(secs){const M=BMUS;if(!M.src)return;const A=actx,t=A.currentTime,s=M.src,g=M.g;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+secs);try{s.stop(t+secs+.05);}catch(e){}M.src=M.g=M.lp=M.id=null;}
function bmusTick(){const F=bossFight(),A=actx,near=!!(state&&(state.maze||state.sparta));
  if(!near){if(BMUS.src)bmusStop(1.2);if(SMP.buf['music-boss']&&!BMUS.end){for(const n of['music-boss','music-boss-end']){delete SMP.buf[n];delete SMP.wait[n];}}return;}
  if(!A||A.state!=='running')return;const buf=smpLoad('music-boss'),fin=smpLoad('music-boss-end');
  if(F&&F.won){if(BMUS.src){bmusStop(.07);if(fin){const s=A.createBufferSource(),g=A.createGain();s.buffer=fin;g.gain.value=BMUS_VOL*1.05;s.connect(g).connect(musGain);s.start(A.currentTime+.02);BMUS.end=s;s.onended=()=>{BMUS.end=null;};}}return;}
  if(!F){if(BMUS.src)bmusStop(1.8);return;}
  if(!BMUS.src&&buf){const s=A.createBufferSource(),g=A.createGain(),lp=A.createBiquadFilter();s.buffer=buf;s.loop=true;s.loopStart=BMUS_LOOP[0];s.loopEnd=Math.min(BMUS_LOOP[1],buf.duration-.005);lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.5;g.gain.value=BMUS_VOL;s.connect(lp).connect(g).connect(musGain);s.start(A.currentTime+.02);Object.assign(BMUS,{src:s,g,lp,id:F.id});}
  if(BMUS.lp){const m=!$('menuWrap').hidden;if(m!==BMUS.muf){BMUS.muf=m;BMUS.lp.frequency.setTargetAtTime(m?620:20000,A.currentTime,m?.09:.16);BMUS.g.gain.setTargetAtTime(m?BMUS_VOL*.6:BMUS_VOL,A.currentTime,.12);}}else BMUS.muf=false;}
setInterval(()=>{try{bossBar(bossFight());}catch(e){if(!window._bbErr){window._bbErr=1;console.error(e);}}try{bmusTick();}catch(e){if(!window._bmErr){window._bmErr=1;console.error(e);}}},100);
