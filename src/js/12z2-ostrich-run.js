/* ---------- the engine ostrich running (the engine test after feeding, 07's engineUpdate) ----------
   Made in Web Audio, mixed like a recording: everything goes through a light compressor and a small metal-room reverb (the
   engine box inside the rocket), each sound panned a little. As it starts: a startled honk and a scramble of claws slipping on
   the wheel's steel tread before they bite. Running: every footfall is layered (a low thump of weight, a dull body knock, two
   claw clicks on the tread and a faint ring of the wheel), varied a little each time and placed left/right by foot; under them
   the wheel itself, a rolling rumble with a pulse at its turning rate, a bearing whine and the odd creak, all rising with speed.
   OSR.set(run) each frame, OSR.step(level, side) per footfall, OSR.stop() fades it all. */
var OSR={on:false};
function osrBus(){const A=audio();if(!A||!SET.vol)return null;if(OSR.bus&&OSR.ctx===A)return OSR.bus;OSR.ctx=A;
  const comp=A.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=12;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.18;
  const out=A.createGain();out.gain.value=1.1;comp.connect(out);out.connect(sfxGain);
  /* the room: a short, bright, metallic decay (two channels of noise falling away, the top end dying first) */
  const len=Math.round(A.sampleRate*.42),ir=A.createBuffer(2,len,A.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/len,w=Math.random()*2-1;lp+=(w-lp)*(.55-.4*t);d[i]=lp*Math.pow(1-t,2.6)*(i<A.sampleRate*.004?i/(A.sampleRate*.004):1);}}
  const rev=A.createConvolver();rev.buffer=ir;const wet=A.createGain();wet.gain.value=.32;rev.connect(wet);wet.connect(comp);
  const dry=A.createGain();dry.connect(comp);
  /* one second of white noise, read from random places by every short burst */
  const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  OSR.bus={dry,rev,nb,comp,out};return OSR.bus;}
/* a sound source → filter → envelope → pan → dry and reverb sends */
function osrVoice(src,{at,flt,f,q=1,g,atk=.002,dec,pan=0,send=.6}){const A=OSR.ctx,B=OSR.bus,t=A.currentTime+at;let n=src;
  if(flt){const F=A.createBiquadFilter();F.type=flt;F.frequency.value=f;F.Q.value=q;n.connect(F);n=F;}
  const v=A.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+atk);v.gain.exponentialRampToValueAtTime(.0005,t+atk+dec);n.connect(v);
  const p=A.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(B.dry);const s=A.createGain();s.gain.value=send;p.connect(s);s.connect(B.rev);
  if(src.start)src.start(t,src.buffer?Math.random()*.9:undefined);if(src.stop)src.stop(t+atk+dec+.05);return v;}
const osrNoise=()=>{const s=OSR.ctx.createBufferSource();s.buffer=OSR.bus.nb;return s;};
const osrSine=(f0,f1,at,dur,type='sine')=>{const A=OSR.ctx,o=A.createOscillator(),t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);return o;};
/* one footfall: lv 0..1 (how hard), side -1/1 (which foot) */
function osrStep(lv,side,at=0){if(!osrBus())return;const r=()=>.88+Math.random()*.24,pan=side*.28;
  osrVoice(osrSine(118*r(),52,at,.09),{at,g:.55*lv,dec:.11,pan,send:.25});                          // the weight landing
  osrVoice(osrNoise(),{at,flt:'bandpass',f:380*r(),q:1.4,g:.38*lv,dec:.06,pan,send:.5});             // body of the step
  for(const[d,k]of[[0,1],[.016+Math.random()*.01,.7]])osrVoice(osrNoise(),{at:at+d,flt:'highpass',f:4200*r(),q:.7,g:.16*lv*k,atk:.0008,dec:.014,pan:pan*1.4,send:.7}); // claws on steel
  for(const f of[1730,2610,3940])osrVoice(osrSine(f*(.8+Math.random()*.4),f*.99,at,.2),{at,g:.0055*lv,atk:.001,dec:.16+Math.random()*.08,pan,send:.9});}  // the tread rings
/* the scramble before the claws bite: quick slipping scrapes, louder and closer together, a skid of grit */
function osrScramble(at=0){if(!osrBus())return;let t=at;for(let i=0;i<9;i++){const side=i%2?1:-1;
    osrVoice(osrNoise(),{at:t,flt:'bandpass',f:2600+Math.random()*1800,q:2.2,g:.14+.02*i,atk:.004,dec:.05+Math.random()*.04,pan:side*.3,send:.7});
    if(i>3)osrStep(.35+.07*i,side,t+.01);t+=.085-.005*i+Math.random()*.02;}
  osrVoice(osrNoise(),{at,flt:'bandpass',f:1600,q:.8,g:.09,atk:.03,dec:.45,send:.6});}
/* a startled ostrich: a short nasal honk dropping into a hiss (two saw voices through mouth resonances, breath noise) */
function osrHonk(at=0){if(!osrBus())return;const A=OSR.ctx;
  for(const[f,g]of[[310,.16],[316,.12]]){const o=A.createOscillator(),t=A.currentTime+at;o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.45,t+.05);o.frequency.exponentialRampToValueAtTime(f*.82,t+.26);
    const f1=A.createBiquadFilter();f1.type='bandpass';f1.frequency.value=900;f1.Q.value=3;o.connect(f1);const f2=A.createBiquadFilter();f2.type='peaking';f2.frequency.value=1500;f2.gain.value=8;f2.Q.value=2;f1.connect(f2);
    osrVoice(f2,{at,g,atk:.012,dec:.28,pan:-.1,send:.5});o.start(t);o.stop(t+.36);}
  osrVoice(osrNoise(),{at:at+.2,flt:'bandpass',f:5200,q:.9,g:.06,atk:.03,dec:.3,send:.4});}
/* the wheel: rumble pulsing at its turning rate, bearing whine, creaks */
function osrStart(){const B=osrBus();if(!B||OSR.on)return;const A=OSR.ctx;OSR.on=true;
  const brown=A.createBufferSource(),len=A.sampleRate*2,bb=A.createBuffer(1,len,A.sampleRate),d=bb.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2;}
  brown.buffer=bb;brown.loop=true;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;brown.connect(lp);
  const am=A.createGain();am.gain.value=.5;const lfo=A.createOscillator();lfo.frequency.value=2;const lg=A.createGain();lg.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);lp.connect(am);
  const rum=A.createGain();rum.gain.value=0;am.connect(rum);rum.connect(B.dry);const rs=A.createGain();rs.gain.value=.3;rum.connect(rs);rs.connect(B.rev);
  const wh=A.createOscillator();wh.type='triangle';wh.frequency.value=220;const wf=A.createBiquadFilter();wf.type='bandpass';wf.frequency.value=900;wf.Q.value=6;wh.connect(wf);
  const wg=A.createGain();wg.gain.value=0;wf.connect(wg);wg.connect(B.dry);const ws=A.createGain();ws.gain.value=.5;wg.connect(ws);ws.connect(B.rev);
  brown.start();lfo.start();wh.start();OSR.w={brown,lfo,wh,rum,wg,wf,lp};OSR.creakT=A.currentTime+.6;}
function osrSet(run){if(!OSR.on||!OSR.w)return;const A=OSR.ctx,t=A.currentTime,W=OSR.w,k=Math.max(0,Math.min(1,run));
  W.rum.gain.setTargetAtTime(.34*k,t,.12);W.lfo.frequency.setTargetAtTime(1.2+7*k,t,.2);W.lp.frequency.setTargetAtTime(140+260*k,t,.2);
  W.wh.frequency.setTargetAtTime(160+520*k,t,.25);W.wf.frequency.setTargetAtTime(700+1600*k,t,.25);W.wg.gain.setTargetAtTime(.022*k*k,t,.2);
  if(k>.2&&t>OSR.creakT){OSR.creakT=t+.5+Math.random()*1.2;const f=480+Math.random()*260;osrVoice(osrSine(f,f*.82,0,.18,'sawtooth'),{at:0,flt:'bandpass',f:f*2.2,q:5,g:.025,atk:.02,dec:.16,pan:(Math.random()-.5)*.6,send:.7});}}
function osrStop(fade=.6){if(!OSR.on||!OSR.w)return;const A=OSR.ctx,t=A.currentTime,W=OSR.w;OSR.on=false;OSR.w=null;
  W.rum.gain.setTargetAtTime(0,t,fade/3);W.wg.gain.setTargetAtTime(0,t,fade/4);for(const n of[W.brown,W.lfo,W.wh])try{n.stop(t+fade*2);}catch(e){}}
