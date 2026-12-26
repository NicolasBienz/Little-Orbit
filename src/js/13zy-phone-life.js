/* ---------- on the telephone: what happens while he talks (the call itself, its movements and both views: 13zy-phone-use) ----------
   PHL.start(X) once he picks up · PHL.tick(X,dt,still) every frame → X.L, plain numbers both views read:
     dl 0..1 bent over the keys · off 0..1 the receiver held away from his ear (somebody shouts) · pit yaw roll his head · sway -1..1 which foot he stands on · tap a foot tapping · back leaning back (laughing) · sh shaking with laughter
     mo a mouth (LITTLE_MOUTHS) or null · buzz the receiver trembles
   PHL.hand(X,dt,loc,first) → {p,f,n,v,w}: where his free (left) hand wants to be: middle of the hand, fingers, palm, the fingers' pose, how much 0..1. loc(p) and loc(d,1) turn a place / a direction of the world into the view's own space
     (third person: T.mov, metres; first person: the camera). Acts of that hand are rows in LH: third person place, fingers, palm, pose, then the same for first person (null: not seen there), seconds [least, most], what else it does.
   A call: dial tone → (standing at the keys) he taps 3 to 7 of them, it rings, somebody answers · walking off before that: the tone gives up, crackle, then somebody's there. After that turns: they talk, he nods or answers, both laugh, now and then they shout.
   All sound goes through one line per call (X.A): the far end through a telephone's narrow band. PHL.stop(X) lets it fade. Nothing here is saved. */
var PHL={};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)],to=(a,b,k)=>a+(b-a)*k;
/* ---- fingers ---- */
let PZ=null;const poses=()=>{if(PZ)return PZ;const O=HANDS.open,F=HANDS.fist,mix=f=>{const o=new Float32Array(O.length);for(let i=0;i<o.length;i++)o[i]=O[i]+(F[i]-O[i])*f(i<4?0:i<8?1:i<12?2:3,i);return o;};
 /* one finger out: which of the three rows is the first finger is told by the kit's names (a, b, c) */const row=n=>HN.findIndex(x=>x[0]===n),A=row('a');
 PZ={open:mix(()=>.10),loose:mix(()=>.30),half:mix(()=>.55),fist:mix(()=>.9),point:mix((g,i)=>i>=A&&i<A+4?.04:i>15?.5:.92)};return PZ;};
const LH={/* place, fingers, palm, pose | first person | seconds | how it moves (t, p, f) */
 hip:[[.192,-.150,.01],[-.10,-.35,.92],[-1,-.1,-.05],'half',null,[4,9]],
 tell:[[.33,.06,.33],[.30,.18,.92],[-.10,1,-.12],'open',[[-.23,-.215,-.42],[.22,.45,-.85],[.25,.75,.45]],[2,4.5],(t,p,f)=>{p.x+=.035*Math.sin(t*4.1);p.y+=.032*Math.sin(t*5.3+1);p.z+=.03*Math.cos(t*4.1);f.x+=.22*Math.sin(t*4.1+.5);}],
 wag:[[.27,.22,.30],[.02,1,.18],[-.25,-.1,1],'point',[[-.20,-.20,-.44],[.05,1,-.10],[.1,0,-1]],[1.4,2.4],(t,p,f)=>{const a=Math.sin(t*11);f.x+=.38*a;p.x+=.018*a;}],
 nails:[[.15,.13,.35],[-.10,.95,.25],[-.05,.25,-1],'half',[[-.15,-.19,-.38],[.15,.95,-.25],[.1,.3,.95]],[2.2,3.6],(t,p,f)=>{f.x+=.18*Math.sin(t*1.9);f.z+=.10*Math.sin(t*2.7);}],
 head:[[.180,.620,-.04],[-.76,.64,.06],[-.62,-.78,0],'half',null,[1.6,2.8],(t,p,f)=>{p.x+=.016*Math.sin(t*17);p.y+=.010*Math.cos(t*17);}],
 belly:[[.075,-.035,.235],[-.97,-.12,.10],[-.10,.10,-1],'open',null,[1.8,2.4]],
 nah:[[.33,.16,.28],[.15,.95,.25],[-.1,-.2,1],'open',[[-.25,-.22,-.43],[-.05,.95,-.25],[.05,-.2,-1]],[1.2,2.0],(t,p,f)=>{const a=Math.sin(t*8.5);f.x+=.50*a;p.x+=.03*a;}],
 cord:[[.085,.035,.315],[-.62,.50,.45],[-.45,-.25,-.85],'point',[[-.02,-.235,-.40],[.35,.62,-.60],[.2,-.3,-.9]],[3.5,7],(t,p,f)=>{p.x+=.026*Math.cos(t*6.2);p.y+=.026*Math.sin(t*6.2);f.x+=.20*Math.cos(t*6.2);f.y+=.20*Math.sin(t*6.2);}],
 dial:[[0,0,0],[0,0,-1],[0,-1,0],'point',null,[9,9]],drop:null};
PHL.LH=LH;
/* ================= the line ================= */
const lineOpen=X=>{const A=audio();if(!A||!SET.vol)return null;const g=A.createGain(),hp=A.createBiquadFilter(),lp=A.createBiquadFilter(),pk=A.createBiquadFilter(),sh=A.createWaveShaper(),i=A.createGain(),c=new Float32Array(257);for(let k=0;k<257;k++)c[k]=Math.tanh((k/128-1)*2.2)/Math.tanh(2.2);sh.curve=c;
 hp.type='highpass';hp.frequency.value=430;lp.type='lowpass';lp.frequency.value=2900;pk.type='peaking';pk.frequency.value=1600;pk.Q.value=.9;pk.gain.value=6;i.connect(hp);hp.connect(sh);sh.connect(pk);pk.connect(lp);lp.connect(g);let o=g;if(A.createStereoPanner){o=A.createStereoPanner();o.pan.value=.35;g.connect(o);}o.connect(npcGain);g.gain.value=0;return{A,g,i,o,n:[]};};
const lineVol=(L,v,s=.05)=>{if(L)L.g.gain.setTargetAtTime(v,L.A.currentTime,s);};
/* pure tones, soft in and out: what a telephone really sends */
const tones=(L,fs,at,dur,g)=>{if(!L)return null;const t=L.A.currentTime+at,e=L.A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.012);e.gain.setValueAtTime(g,t+dur-.02);e.gain.linearRampToValueAtTime(0,t+dur);e.connect(L.i);const os=fs.map(f=>{const o=L.A.createOscillator();o.frequency.value=f;o.connect(e);o.start(t);o.stop(t+dur+.03);return o;});L.n.push(...os);
 return{stop(){const n=L.A.currentTime;e.gain.cancelScheduledValues(n);e.gain.setTargetAtTime(0,n,.012);for(const o of os)try{o.stop(n+.1);}catch(x){}}};};
const hiss=L=>{const b=L&&smpLoad('lum-hiss');if(!b)return;const s=L.A.createBufferSource(),e=L.A.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=Math.max(.3,b.duration-.1);s.playbackRate.value=.7;e.gain.value=.035;s.connect(e);e.connect(L.i);s.start();L.n.push(s);};
const click=(L,n,g,r,at=0)=>{const b=L&&smpLoad(n);if(!b)return;const s=L.A.createBufferSource(),e=L.A.createGain();s.buffer=b;s.playbackRate.value=r;e.gain.value=g;s.connect(e);e.connect(L.i);s.start(L.A.currentTime+at);L.n.push(s);};
/* syllables of a real voice (sounds/lum-voice, like magVoice in 13oh). me: he himself, not through the line. Gives when each syllable falls, for mouth and nods */
const speak=(X,me,secs,{r=1,sp=.115,g=.4,v=.18,up=0,ha=0}={})=>{const L=X.A,out=[];let t=0,w=3+Math.floor(Math.random()*4);const pk=Math.random()*6,b=L&&smpLoad('lum-voice'),dl=b?mShift(b):0;let bus=null;if(b&&me){const f=L.A.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;f.connect(npcGain);bus=f;}
 while(t<secs){if(!ha&&--w<0){t+=sp*rnd(1.2,2.4);w=3+Math.floor(Math.random()*5);continue;}const u=t/secs;out.push(t);
  if(b){const k=ha?1.22-.34*u+.06*Math.sin(out.length*9):1.06-.13*u+up*u+v*(.5*Math.sin(pk+out.length*.9)+.6*(Math.random()-.5)),q=Math.max(.45,r*k),s=L.A.createBufferSource(),e=L.A.createGain(),D=Math.min(.17/q,sp*1.12)*(ha?.7:1),T=L.A.currentTime+.04+t,G=g*rnd(.75,1.1)*(ha?1-.5*u:1);s.buffer=b;s.playbackRate.value=q;e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(G,T+.012);e.gain.setTargetAtTime(0,T+D*.72,D*.12);s.connect(e);e.connect(bus||L.i);s.start(T,.35+dl+(ha?pick([0,1]):Math.floor(Math.random()*10))*.20,.17);s.stop(T+D+.2);L.n.push(s);}
  t+=ha?.155+.03*u:sp*rnd(.85,1.15);}return out;};
/* ================= the call ================= */
const DT={1:[697,1209],2:[697,1336],3:[697,1477],4:[770,1209],5:[770,1336],6:[770,1477],7:[852,1209],8:[852,1336],9:[852,1477],'*':[941,1209],0:[941,1336],'#':[941,1477]};
PHL.start=X=>{X.L={dl:0,off:0,pit:0,yaw:0,roll:0,sway:0,tap:0,back:0,sh:0,mo:null,buzz:0,s:'ring0',t:0,H:{w:0,p:V(),f:V(0,-1,0),n:V(0,0,1),v:null,id:null},act:null,at:0,ad:0,wait:1.2,sw:Math.random()<.5?1:-1,swt:rnd(2,5),nod:null,lk:[0,0],lkt:1,calls:0,sinceShout:0,sinceLaugh:0,
 who:pick([{r:.80,sp:.150,g:.50,v:.14},{r:1.02,sp:.120,g:.46,v:.20},{r:1.30,sp:.105,g:.40,v:.26},{r:1.75,sp:.092,g:.36,v:.22},{r:.66,sp:.19,g:.55,v:.10}])};X.A=null;};
PHL.stop=(X,quick)=>{const L=X.A;if(!L)return;X.A=null;L.g.gain.cancelScheduledValues(L.A.currentTime);L.g.gain.setTargetAtTime(0,L.A.currentTime,quick?.02:.06);setTimeout(()=>{for(const n of L.n)try{n.stop();}catch(e){}try{L.g.disconnect();L.o.disconnect();}catch(e){}},500);};
const go=(L,s)=>{L.s=s;L.t=0;L.ev=0;};
const nod=(L,k='yes',n=2)=>{L.nod={k,n,t:0};};
const act=(L,id,d)=>{const r=LH[id];L.act=id;L.at=0;L.ad=d||rnd(...r[5]);};
const kp=V(),kn=V();
const keysNear=X=>{const C=X.C;if(X.side<0||!C.kg&&!PHN.M)return false;C.keyAt(4,kp);const me=fp.p.clone().multiplyScalar(R+fp.y+.75),d=kp.distanceTo(me),h=me.sub(kp);C.keyN(kn);return d<1.25&&h.normalize().dot(kn)>.15&&-h.dot(fp.f)>.25;};
PHL.tick=(X,dt,still)=>{const L=X.L;if(!L)return;const hold=X.k==='hold',first=!fp.tp,ear=hold||X.k==='take'&&X.t>1.12;if(ear&&!X.A&&!X.Ax){X.Ax=1;X.A=lineOpen(X);lineVol(X.A,first?.17:.12,.03);if(!X.inc)/* (he called; 13n5fa: somebody calls him) */L.tn=tones(X.A,[350,440],.05,7,.055);hiss(X.A);}
 if(X.A&&hold)lineVol(X.A,(first?.17:.12)*(1+.5*L.off),.08);
 L.t+=dt;L.at+=dt;const t=L.t,k=x=>1-Math.exp(-dt*x);let dl=0,off=0,back=0,mo=null,pit=0,yaw=0,roll=0,buzz=0,sh=0;
 if(hold)switch(L.s){
  case'ring0':/* the dial tone */if(X.t<.5)break;if(still&&keysNear(X)){L.num=Array.from({length:3+Math.floor(Math.random()*5)},()=>Math.floor(Math.random()*12));L.ki=0;L.kt=-.55;act(L,'dial',99);go(L,'dial');}else if(!still||t>3.2){if(t>2.6){L.tn&&L.tn.stop();click(X.A,'mechanical-switch-heavy',.5,1.6);go(L,'wait');L.wa=rnd(1.2,2);}}break;
  case'dial':{dl=1;const i=L.num[L.ki];if(!still||!keysNear(X)){if(L.kd!=null){X.C.key(L.kd,0);L.kd=null;}L.act=null;L.tn&&L.tn.stop();go(L,'wait');L.wa=1.6;break;}L.kt+=dt;const q=L.kt,P=.20,E=.36;/* 0 on its way, P it goes down, E next */const pr=ss(P-.03,P+.03,q)*(1-ss(P+.08,P+.13,q));if(q>P-.03){X.C.key(i,pr);L.kd=pr>0?i:null;}
   if(q>=P&&!L.kb){L.kb=1;L.tn&&(L.tn.stop(),L.tn=null);tones(X.A,DT[PHN.keys[i]],0,.12,.058);try{busIn('npc',()=>sample('mechanical-latch-light',{g:.16,rate:1.9}));}catch(e){}}
   if(q>=E){X.C.key(i,0);L.kd=null;L.kb=0;L.kt=rnd(-.06,.02);L.ki++;if(L.ki>=L.num.length){L.act=null;L.wait=2.5;go(L,'call');L.rg=1+Math.floor(Math.random()*2);}}break;}
  case'call':/* it rings at the other end */if(!(L.ev&1)&&t>.7){L.ev|=1;for(let i=0;i<L.rg;i++)tones(X.A,[440,480],i*1.7,1.0,.052);}if(t>.7+L.rg*1.7-.35)hello(X);break;
  case'wait':if(t>L.wa)hello(X);break;
  case'far':{/* they talk */const sy=L.sy,u=L.sec;let a=0;for(const s of sy)if(t>=s&&t<s+.10)a=1;buzz=a*(L.shout?1:.18);if(L.shout){off=ss(.12,.26,t)*(1-ss(u-.1,u+.25,t));mo=t<u?5:null;}else if(L.ha){back=ss(.25,.6,t)*(1-ss(u,u+.5,t));mo=t>.3?2:null;sh=back;}
   if(!L.shout&&!L.ha&&!L.nod&&t>L.nx){nod(L,Math.random()<.85?'yes':'tilt',1+Math.floor(Math.random()*2));L.nx=t+rnd(1.1,2.4);}if(t>u+(L.shout?.45:.12))answer(X);break;}
  case'me':{let a=-1;for(let i=0;i<L.sy.length;i++)if(t>=L.sy[i]&&t<L.sy[i]+.13)a=i;if(L.hum)mo=4;else mo=a<0?1:[2,5,2,1][(a*7+3)%4];if(t>L.sec+.1)go(L,'gap'),L.wa=rnd(.25,1.1);break;}
  case'gap':if(t>L.wa)far(X);break;}
 /* head: nods, a tilt, a shake; and it looks about by itself */
 if(L.nod){const N=L.nod;N.t+=dt;const d=N.n*.36,e=ss(0,.10,N.t)*(1-ss(d-.10,d+.12,N.t)),w=N.t/.36*2*Math.PI;if(N.k==='yes')pit=-.17*e*(.5-.5*Math.cos(w));else if(N.k==='no')yaw=.26*e*Math.sin(w*.9);else roll=.20*ss(0,.25,N.t)*(1-ss(d+.3,d+.7,N.t));if(N.t>d+(N.k==='tilt'?.8:.15))L.nod=null;}
 L.lkt-=dt;if(L.lkt<0){L.lkt=rnd(1.1,3.6);const q=Math.random();L.lk=q<.3?[0,0]:q<.45?[rnd(-.2,.5),.24]:[rnd(-.35,.60),rnd(-.16,.10)];if(L.act==='nails')L.lk=[.12,-.30];if(L.act==='cord')L.lk=[-.1,-.26];}
 const f=k(5);L.y0=to(L.y0||0,hold&&!dl?L.lk[0]:0,f);L.p0=to(L.p0||0,hold&&!dl?L.lk[1]:0,f);
 L.dl=to(L.dl,dl,k(9));L.off=to(L.off,off,k(16));L.back=to(L.back,back,k(9));L.sh=to(L.sh,sh,k(9));L.pit=to(L.pit,pit,k(30))+0;L.yaw=to(L.yaw,yaw,k(30));L.roll=to(L.roll,roll,k(14));L.buzz=to(L.buzz,buzz,k(30));L.mo=hold?mo:null;
 /* weight from one foot to the other, a foot that taps */L.swt-=dt;if(L.swt<0){L.sw=-L.sw*rnd(.6,1);L.sw=Math.sign(L.sw)*Math.max(.55,Math.abs(L.sw));L.swt=rnd(3,7);L.tp=Math.random()<.4?rnd(1.5,3):0;}L.sway=to(L.sway,hold&&still&&!dl?L.sw:0,k(2.6));L.tp=Math.max(0,(L.tp||0)-dt);L.tc=(L.tc||0)+dt;L.tap=to(L.tap,L.tp>.2&&still&&hold&&!dl?Math.max(0,Math.sin(L.tc*11)):0,k(25));
 /* the free hand */if(L.act&&L.at>=L.ad&&L.act!=='dial'){L.act=null;L.wait=rnd(.5,3);}if(!hold)L.act=null;else if(!L.act&&L.s!=='ring0'&&L.s!=='dial'&&L.s!=='call'){L.wait-=dt;if(L.wait<0){const me=L.s==='me'&&!L.hum;let q=me?pick(['tell','tell','wag','nah']):pick(['hip','hip','cord','cord','nails','head','tell']);if(q===L.last)q=me?'tell':pick(['hip','cord','nails','head']);if(!still&&(q==='cord'||q==='hip'))q='tell';act(L,L.last=q);}}};
const hello=X=>{const L=X.L;click(X.A,'mechanical-latch-heavy',.6,1.5);go(L,'far');L.shout=L.ha=0;L.sec=.75;L.nx=.6;L.sy=speak(X,false,.45,{...L.who,up:.35});L.calls=1;L.wait=Math.min(L.wait,1.2);};
const far=X=>{const L=X.L,q=Math.random();go(L,'far');L.calls++;L.shout=L.ha=0;L.sinceShout++;L.sinceLaugh++;L.nx=rnd(.5,1.2);
 if(L.sinceShout>6&&q<.22){L.shout=1;L.sinceShout=0;L.sec=rnd(1.2,1.9);L.act=null;L.wait=.8;L.sy=speak(X,false,L.sec,{...L.who,r:L.who.r*1.25,g:L.who.g*1.6,sp:L.who.sp*.8});}
 else if(L.sinceLaugh>4&&q<.45){L.ha=1;L.sinceLaugh=0;L.sec=rnd(1.4,2.1);act(L,'belly',L.sec+.4);L.sy=speak(X,false,L.sec*.8,{...L.who,ha:1});speak(X,true,.01);laugh(X);}
 else{L.sec=rnd(1.1,3.4);L.sy=speak(X,false,L.sec-.15,L.who);}};
const ME={r:1.48,sp:.105,g:.10,v:.20};
const laugh=X=>{const L=X.A;if(!L)return;setTimeout(()=>{if(X.A===L&&X.k==='hold')speak(X,true,.95,{...ME,ha:1});},430);};
const answer=X=>{const L=X.L,q=Math.random();go(L,'me');L.hum=0;if(L.shout){nod(L,'yes',3);L.shout=0;L.sec=.8;L.sy=speak(X,true,.6,ME);}else if(L.ha){L.ha=0;L.sec=.3;L.sy=[];go(L,'gap');L.wa=.6;}else if(q<.45){/* mm-hm */L.hum=1;L.sec=.42;L.sy=speak(X,true,.24,{...ME,r:1.25,sp:.16,g:.09,up:.3});nod(L,'yes',2);}else if(q<.6){go(L,'gap');L.wa=.8;nod(L,pick(['yes','no','tilt']),2);}else{L.sec=rnd(.7,2.2);L.sy=speak(X,true,L.sec-.1,ME);if(L.act!=='tell'&&L.act!=='wag'&&Math.random()<.75){act(L,pick(['tell','tell','wag','nah']),L.sec+rnd(.1,.6));}}};
/* tests: PHL.do(X,act or 'shout','ha','me','far','yes','no','tilt') */PHL.do=(X,k)=>{const L=X.L;if(L.s==='ring0'||L.s==='dial'||L.s==='call')go(L,'gap'),L.wa=99,L.act=null;L.wait=99;if(LH[k]&&k!=='dial')act(L,k,3);else if(k==='shout'){go(L,'far');L.shout=1;L.ha=0;L.sec=1.6;L.sy=speak(X,false,1.6,{...L.who,g:L.who.g*1.6});}else if(k==='ha'){go(L,'far');L.shout=0;L.ha=1;L.sec=1.8;L.sy=speak(X,false,1.5,{...L.who,ha:1});act(L,'belly',2.2);laugh(X);}else if(k==='me')L.ha=L.shout=0,answer(X);else if(k==='far')far(X);else nod(L,k,2);};
/* ================= his free hand ================= */
const hw=V(),uu=V(),tp=V();
PHL.hand=(X,dt,loc,first,tipOf,hs)=>{const L=X.L,H=L.H,P=poses(),id=L.act,r=id&&LH[id];let g=null;if(H.first!==first){H.first=first;H.w=0;H.id=null;}
 if(id==='dial'){const C=X.C,i=L.num[Math.min(L.ki,L.num.length-1)],q=L.kt;C.keyAt(i,kp);C.keyN(kn);uu.copy(fp.p);const f=kn.clone().negate(),n=uu.clone().addScaledVector(f,-uu.dot(f)).normalize().negate(),lift=(.030+.016*(1-ss(.06,.17,q)))*(1-ss(.10,.20,q))+(.034)*ss(.27,.35,q),sz=X.sz||1;/* a finger leaning a little, so he sees the key */f.addScaledVector(n,-.35).addScaledVector(hw.crossVectors(fp.f,fp.p),first?.95:.45).normalize();n.addScaledVector(f,-n.dot(f)).normalize();
  g={p:loc(kp.clone().addScaledVector(kn,(lift-.0042*2*ss(.17,.23,q)*(1-ss(.28,.33,q)))*sz)),f:loc(f,1),n:loc(n,1),v:P.point,tip:1,sp:30};}
 else if(r&&(!first||r[4])){const a=first?r[4]:r;g={p:V(...a[0]),f:V(...a[1]),n:V(...a[2]),v:P[r[3]],sp:11};if(r[6])r[6](L.at,g.p,g.f);}
 const want=g?1:0,rate=want?2.9:2.6;H.w=cl(H.w+cl(want-H.w,-dt*rate,dt*rate),0,1);if(g){g.f.normalize();if(g.tip){/* the fingertip on the key, not the middle of the hand */const s=tipOf(g.v,g.f,g.n);g.p.addScaledVector(s,-hs);}const fresh=H.w<.06||!H.v,q=fresh?1:1-Math.exp(-dt*g.sp);H.p.lerp(g.p,q);H.f.lerp(g.f,q).normalize();H.n.lerp(g.n,q).normalize();if(!H.v)H.v=Float32Array.from(g.v);const qv=fresh?1:1-Math.exp(-dt*14);for(let i=0;i<H.v.length;i++)H.v[i]+=(g.v[i]-H.v[i])*qv;}
 H.e=H.w*H.w*(3-2*H.w);H.loose=P.loose;return H;};
}
