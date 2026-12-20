/* ---------- the rocket engine's sound: a real roar from the fire, not a beep ----------
   Made from noise, the way a rocket's exhaust sounds: a deep rumbling roar (brown noise through a low-pass filter that
   opens as the throttle goes up, with a little overdrive for grit), a rushing hiss of gas, the crackle of the flame
   (sparse sharp pops) and a sub-bass you feel more than hear. All in stereo, each ear its own noise, so it's wide.
   The flame flickers: its loudness wobbles at a few uneven rates.
   rengIgnite() is the ignition: a deep whump and a burst of crackle. rengSet(level 0..1, seconds) moves the throttle
   smoothly; rengStop(seconds) fades it out and lets it go. Used by the flight between worlds (loud at lift-off, quieter
   cruising, a landing burn), the engine test after feeding it, and the main menu's take-off */
var RENG={n:null,lvl:0,stopT:null};
function rengBuild(){const A=audio();if(!A||!SET.vol)return null;if(RENG.n)return RENG.n;
  const sr=A.sampleRate,len=Math.floor(sr*2.7),mk=fn=>{const b=A.createBuffer(2,len,sr);for(let c=0;c<2;c++)fn(b.getChannelData(c));return b;};
  const brown=mk(d=>{let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}}),
    white=mk(d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}),
    crack=mk(d=>{let i=0;while(i<d.length){i+=(30+Math.random()*sr*.014)|0;const a=(.25+Math.random()*.75)*(Math.random()<.5?-1:1),L=(10+Math.random()*60)|0;
      for(let j=0;j<L&&i+j<d.length;j++)d[i+j]+=a*Math.exp(-j*4/L)*(Math.random()*2-1);}});
  const src=b=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=.92+Math.random()*.16;return s;},
    filt=(type,f,q)=>{const x=A.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x;},gain=v=>{const g=A.createGain();g.gain.value=v;return g;};
  const out=gain(0),flick=gain(1);flick.connect(out);out.connect(sfxGain);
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
  N.out.gain.setTargetAtTime(.5*Math.pow(L,.8),t,tau);N.roarF.frequency.setTargetAtTime(220+L*L*900,t,tau);N.hissG.gain.setTargetAtTime(.04+.14*L,t,tau);
  N.hissF.frequency.setTargetAtTime(650+L*700,t,tau);N.crG.gain.setTargetAtTime(.12+.4*L*L,t,tau);N.subG.gain.setTargetAtTime(.6+.9*L,t,tau);}
function rengStop(secs=.8){const N=RENG.n,A=audio();if(!N||!A)return;N.out.gain.setTargetAtTime(0,A.currentTime,Math.max(.02,secs/4));RENG.lvl=0;
  if(RENG.stopT)clearTimeout(RENG.stopT);RENG.stopT=setTimeout(()=>{RENG.stopT=null;if(RENG.n!==N)return;N.all.forEach(s=>{try{s.stop();}catch(e){}});N.out.disconnect();RENG.n=null;},secs*1000+300);}
/* ignition: a deep whump and a burst of crackle as the fire catches */
function rengIgnite(){try{ctone([[0,70],[.5,32]],{type:'sine',g:.35,atk:.02});noise(.6,240,.8,.45,'lowpass');noise(.35,1800,.6,.12,'bandpass',.05);}catch(e){}}
