/* ---------- the rocket engine's sound: a real roar from the fire, not a beep ----------
   Made from noise, the way a rocket's exhaust sounds: a deep rumbling roar (brown noise through a low-pass filter that
   opens as the throttle goes up, with a little overdrive for grit), a rushing hiss of gas, the crackle of the flame
   (sparse sharp pops) and a sub-bass you feel more than hear. All in stereo, each ear its own noise, so it's wide.
   The flame flickers: its loudness wobbles at a few uneven rates.
   rengIgnite() is the ignition: a deep whump and a burst of crackle. rengSet(level 0..1, seconds) moves the throttle
   smoothly; rengStop(seconds) fades it out and lets it go. Used by the flight between worlds (loud at lift-off, quieter
   cruising, a landing burn), the engine test after feeding it, and the main menu's take-off */
var RENG={n:null,lvl:0,stopT:null},RENG_VOL=.28;/* how loud the engine is at full throttle (was .15, the user asked for it stronger; originally .5) */
function rengBuild(){const A=audio();if(!A||!SET.vol)return null;if(RENG.n)return RENG.n;
  const sr=A.sampleRate,len=Math.floor(sr*2.7),mk=fn=>{const b=A.createBuffer(2,len,sr);for(let c=0;c<2;c++)fn(b.getChannelData(c));return b;};
  const brown=mk(d=>{let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}}),
    white=mk(d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}),
    crack=mk(d=>{let i=0;while(i<d.length){i+=(30+Math.random()*sr*.014)|0;const a=(.25+Math.random()*.75)*(Math.random()<.5?-1:1),L=(10+Math.random()*60)|0;
      for(let j=0;j<L&&i+j<d.length;j++)d[i+j]+=a*Math.exp(-j*4/L)*(Math.random()*2-1);}});
  const src=b=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=.92+Math.random()*.16;return s;},
    filt=(type,f,q)=>{const x=A.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x;},gain=v=>{const g=A.createGain();g.gain.value=v;return g;};
  const out=gain(0),flick=gain(1);flick.connect(out);out.connect(rckGain);
  /* the roar, with soft clipping for grit */
  const sh=A.createWaveShaper(),curve=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;curve[i]=Math.tanh(x*2.2)/Math.tanh(2.2);}sh.curve=curve;
  const roar=src(brown),roarF=filt('lowpass',380,.6),roarG=gain(.9);roar.connect(roarF).connect(sh).connect(roarG).connect(flick);
  /* the rush of gas */
  const hiss=src(white),hissF=filt('bandpass',900,.55),hissF2=filt('lowpass',2600,.5),hissG=gain(.12);hiss.connect(hissF).connect(hissF2).connect(hissG).connect(flick);
  /* the crackle of the flame */
  const cr=src(crack),crF=filt('highpass',500,.7),crF2=filt('lowpass',5000,.5),crG=gain(.35);cr.connect(crF).connect(crF2).connect(crG).connect(out);
  /* the sub-bass */
  const sub=src(brown),subF=filt('lowpass',75,.9),subG=gain(1.3);sub.connect(subF).connect(subG).connect(out);
  /* the flame's flicker: loudness wobbling at uneven rates */
  const lfos=[[6.3,.08],[11.7,.05],[2.1,.07]].map(([f,d])=>{const o=A.createOscillator(),g=gain(d);o.frequency.value=f;o.connect(g).connect(flick.gain);return o;});
  const all=[roar,hiss,cr,sub,...lfos];all.forEach(s=>s.start());
  RENG.n={out,roarF,roarG,hissG,hissF,crG,subG,all};RENG.lvl=0;return RENG.n;}
function rengSet(level,secs=.25){const A=audio(),N=rengBuild();if(!N)return;if(RENG.stopT){clearTimeout(RENG.stopT);RENG.stopT=null;}
  const t=A.currentTime,tau=Math.max(.02,secs/3),L=Math.max(0,Math.min(1,level));RENG.lvl=L;
  N.out.gain.setTargetAtTime(RENG_VOL*Math.pow(L,.8),t,tau);N.roarF.frequency.setTargetAtTime(220+L*L*900,t,tau);N.hissG.gain.setTargetAtTime(.04+.14*L,t,tau);
  N.hissF.frequency.setTargetAtTime(650+L*700,t,tau);N.crG.gain.setTargetAtTime(.12+.4*L*L,t,tau);N.subG.gain.setTargetAtTime(.6+.9*L,t,tau);}
function rengStop(secs=.8){const N=RENG.n,A=audio();if(!N||!A)return;N.out.gain.setTargetAtTime(0,A.currentTime,Math.max(.02,secs/4));RENG.lvl=0;
  if(RENG.stopT)clearTimeout(RENG.stopT);RENG.stopT=setTimeout(()=>{RENG.stopT=null;if(RENG.n!==N)return;N.all.forEach(s=>{try{s.stop();}catch(e){}});N.out.disconnect();RENG.n=null;},secs*1000+300);}
/* ignition: a deep whump and a burst of crackle as the fire catches */
function rengIgnite(){try{ctone([[0,70],[.5,32]],{type:'sine',g:.12,atk:.02});noise(.6,240,.8,.15,'lowpass');noise(.35,1800,.6,.04,'bandpass',.05);}catch(e){}}
/* ---------- recorded sound effects (sounds/*.mp3, CC0 from SFX Kit by Wyzowl, fetched by src/loader.js) ----------
   sample(name,{at,rate,g,off,dur}) plays one: rate changes speed and pitch together (lower = deeper and slower), off/dur
   play only part of it, with a short fade at the end. They're decoded once, the first time sound is allowed */
var SMP={buf:{},wait:{}};
function smpLoad(name,back=0){const A=audio();if(!A)return null;if(SMP.buf[name])return SMP.buf[name];if(SMP.wait[name])return null;if(!ASSET.has('snd/'+name))return null;
  /* decoding uses the bytes up, so it gets a copy: the boss song is decoded again each time. If the file didn't come, it may be asked for again after a while */
  SMP.wait[name]=ASSET.load('snd/'+name,back).then(b=>A.decodeAudioData(b.slice(0))).then(b=>{SMP.buf[name]=b;}).catch(e=>{console.warn('sound',name,e);setTimeout(()=>{delete SMP.wait[name];},15000);});return null;}
/* Which sounds are got ready when: smpAll = everything any place may need, once sound is allowed: a few at a time, behind what the player waits for (models, pictures). The big ones and those of one planet wait:
   the boss song (13l), the iceberg's (13c2c), the instruments (13zx-music-0) and the menu's tune (12z3) ask for themselves; SMP.W = by planet, got while you fly there or are there, let go once you have landed elsewhere (a minute of sound is 11 MB when unpacked) */
SMP.W=[[/^pm-/,['maze','sparta','mining']],[/^rm-/,['maze','sparta','mining']],[/^sub-/,['atlantis']],[/^lum-notes$/,['maze','magic','atlantis','mecharis','noir','inkwell']]];
function smpAll(){const L=ASSET.names('snd').filter(n=>!/^(music-|ins-|yodel-|fp-fire)/.test(n)&&!SMP.W.some(w=>w[0].test(n)));let i=0;
  const next=()=>{while(i<L.length){const n=L[i++];if(SMP.buf[n]||SMP.wait[n])continue;smpLoad(n,2);if(SMP.wait[n]){SMP.wait[n].then(next);return;}}};for(let k=0;k<4;k++)next();}
SMP.at=()=>{if(!actx||!fp&&!flight)return;const h=here()||'home',to=flight&&flight.dest||h;if(SMP.now===h+to)return;SMP.now=h+to;
  for(const[r,W]of SMP.W){const on=W.includes(h)||W.includes(to);for(const n of ASSET.names('snd'))if(r.test(n)){if(on)smpLoad(n,1);else if(SMP.buf[n]){delete SMP.buf[n];delete SMP.wait[n];}}}};
setInterval(()=>{try{SMP.at();}catch(e){}},700);
setTimeout(()=>{try{cuesReady();}catch(e){}},2500);/* the small sounds (10c) first, before the first click */
addEventListener('pointerdown',()=>setTimeout(smpAll,50),{once:true,capture:true});addEventListener('keydown',()=>setTimeout(smpAll,50),{once:true,capture:true});
function sample(name,{at=0,rate=1,g=1,off=0,dur=0}={}){const A=audio();if(!A||!SET.vol)return;const b=smpLoad(name);if(!b){/* not here yet: a moment late is better than not at all */const w=SMP.wait[name],T=performance.now(),to=AUB;if(w&&!dur)w.then(()=>{if(!SMP.buf[name]||performance.now()-T>400)return;const o=AUB;AUB=to;try{sample(name,{at,rate,g,off});}finally{AUB=o;}});return;}
  const t=A.currentTime+at,s=A.createBufferSource(),v=A.createGain();s.buffer=b;s.playbackRate.value=rate;g*=1.5;v.gain.value=g;s.connect(v).connect(AUB||sfxGain);
  if(dur>0){const end=t+dur/rate;v.gain.setValueAtTime(g,Math.max(t,end-.05));v.gain.linearRampToValueAtTime(0,end);s.start(t,off,dur+.02);}else s.start(t,off);return{s,v,g};}
/* how well you hear something at p (a point in the world): 1 beside it, faint further off, nothing past `reach` metres. For every creature's noises */
function hearK(p,reach=14){const e=fp&&!fp.inRocket&&!flight?fp.p.clone().multiplyScalar(R+(fp.y||0)+1.2):null;if(!e)return 0;const d=e.distanceTo(p);if(d>=reach)return 0;return Math.pow(1-Math.max(0,d-1.2)/(reach-1.2),2.2);}
/* ---------- cartoon squeeze sounds: getting in and out of the rocket through its porthole ----------
   Recorded sounds, pitched and cut to fit: rubber stretching and squeaking against the rim as he wriggles, soft bumps,
   a big round pop with a puff of air as he plops out (a low pop sinking away with air drawn in as he's sucked in),
   whooshes, a spring's boing and a soft thud as he lands, the window's latch */
var PSND={
  plop:(at=0)=>{sample('pop-large-in',{at,rate:.8,g:1});sample('pop-large-bubble',{at:at+.03,rate:.75,g:.7});sample('impact-light-soft',{at:at+.02,rate:.8,g:.6});},
  suck:(at=0)=>{sample('reverse-whoosh-short-soft',{at,g:.8});sample('pop-large-out',{at:at+.3,rate:.8,g:1});sample('impact-medium-soft',{at:at+.36,rate:.9,g:.5});},
  squelch:(at=0,f=1)=>sample('transform-stretch',{at,rate:.75+.35*Math.max(0,Math.min(1.4,f))*Math.random()+.15,g:.6,off:Math.random()*.3,dur:.2}),
  stretch:(at=0)=>sample('transform-stretch',{at,rate:.9,g:.75}),
  creak:(at=0)=>sample('mechanical-latch-heavy',{at,rate:.85,g:.9}),
  grunt:()=>{},
  strain:(at=0)=>sample('transform-stretch',{at,rate:.7,g:.85}),
  whoosh:(at=0,up=true)=>sample(up?'whoosh-fast-soft':'whoosh-medium-soft',{at,g:.7}),
  boing:(at=0)=>{sample('move-spring',{at,rate:.85,g:.85});sample('impact-light-soft',{at,g:.7});},
  thunk:(at=0)=>sample('impact-medium-soft',{at,rate:.9,g:.8}),
  latch:(at=0)=>sample('mechanical-latch-light',{at,g:.8}),
  rub:(at=0)=>sample('writing-eraser',{at,rate:.7,g:.5,off:Math.random()*.3,dur:.3})
};
