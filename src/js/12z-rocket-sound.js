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
/* ---------- cartoon squeeze sounds: getting in and out of the rocket through its porthole ----------
   Low and rubbery, no beeps: filtered noise swept up or down (rubber rubbing, squelches, whooshes), low growly voices
   for the grunts, and the plop: a round "pomp" whose pitch drops fast, with a puff of air and a thump underneath */
function nsweep(dur,f0,f1,q,g,at=0,type='bandpass'){const A=audio();if(!A||!SET.vol)return;const t=A.currentTime+at,n=A.createBufferSource(),b=A.createBuffer(1,Math.ceil(A.sampleRate*dur),A.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const f=A.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  const v=A.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(.03,dur*.2));v.gain.setValueAtTime(g,t+dur*.6);v.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f).connect(v).connect(sfxGain);n.start(t);}
var PSND={
  plop:(at=0,f=1)=>{ctone([[0,520*f],[.09,135*f]],{type:'sine',g:.34,at,atk:.004});noise(.06,700,.8,.2,'lowpass',at);ctone([[0,95],[.14,45]],{type:'sine',g:.3,at,atk:.003});},  // "POMP!"
  suck:(at=0)=>{ctone([[0,110],[.12,330],[.2,150]],{type:'sine',g:.26,at,atk:.01});nsweep(.2,300,900,2,.1,at);ctone([[0,80],[.16,45]],{type:'sine',g:.22,at:at+.17,atk:.003});}, // "shloop" (sucked in)
  squelch:(at=0,f=1)=>{nsweep(.15,900*f,320*f,5,.14,at);ctone([[0,190*f],[.11,115*f]],{type:'sine',g:.1,at,atk:.005});},             // rubbery squish against the rim
  stretch:(at=0)=>{nsweep(.4,240,620,8,.11,at);ctone([[0,95],[.4,140]],{type:'sawtooth',g:.05,at,am:[30,.8],flt:['bandpass',420,4]});}, // rubber pulled taut
  creak:(at=0)=>ctone([[0,85],[.2,108],[.36,92]],{type:'sawtooth',g:.08,at,am:[22,.85],flt:['bandpass',380,4]}),                     // the window's hinge
  grunt:(at=0,f=120)=>ctone([[0,f],[.12,f*1.2],[.3,f*.88]],{type:'sawtooth',g:.08,at,vib:[9,6],flt:['bandpass',420,3],atk:.04}),     // "hnnf"
  strain:(at=0)=>ctone([[0,115],[.42,230]],{type:'sawtooth',g:.07,at,vib:[9,8],flt:['bandpass',520,2.5],atk:.05}),                    // "nnnnGH"
  whoosh:(at=0,up=true)=>nsweep(.42,up?280:850,up?850:260,1.3,.11,at),                                                              // flying through the air
  boing:(at=0)=>{ctone([[0,150],[.42,92]],{type:'triangle',g:.12,at,vib:[16,26]});ctone([[0,90],[.12,48]],{type:'sine',g:.28,at,atk:.003});noise(.1,320,1,.16,'lowpass',at);}, // landing on rubber legs
  thunk:(at=0)=>{noise(.12,380,1,.2,'lowpass',at);ctone([[0,110],[.14,58]],{type:'sine',g:.22,at,atk:.003});}                       // a bump against metal
};
