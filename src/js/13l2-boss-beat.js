/* ---------- the boss IS the beat (13l2) ----------
   The user's wish: every beat you hear in the boss song is the boss smashing one of his hands on the floor. BSCORE (13k9, written by
   tools/music/boss_rock.py) says when each slap sounds in the file, with which hand, how strong. Everything here reads one clock:
   - BEAT.t = seconds of the song you're HEARING now, counted on through the loops (never jumps back at the seam), below 0 while he raises his hands.
     While the song plays it comes from the audio clock (start time, minus the output latency), carried smoothly from frame to frame by the computer's; with no audio, or the song
     not decoded yet, from the computer's clock, and the song then joins in at the right place (beatJoin). beatT/beatH/beatK(i) = slap number i.
     A test sets BEAT.test=seconds and has the clock in its hands.
   - beatTick(dt) once a frame, before the boss moves: starts it when a fight starts (bossFight, 13l), ends it when the fight ends, tells
     BEAT.on slaps to the fight's drummer (DRUMMERS[id].hit(i,late)) and schedules the slaps' own sounds BEAT_AHEAD s before, on the audio clock:
     a thump close by, or, with the music off, the whole slap as an enemy sound. So they are never late, whatever the frame rate.
   - Every slap of the Red Monster is another of his floating hands (bhPlan, 13i2): its place comes from the time left to the slap, so contact is exact at any frame rate; his attacks land on main
     beats (beatMain).
   - The Spartan Champion (spBeat, from 13f) does it with spear butt and shield; the guitar's entry sets him loose. ---------- */
var BEAT={on:0,id:null,t:0,off:0,p0:0,src:0,i:0,j:0,test:null,end:0,lastA:-9,kA:0},BEAT_AHEAD=.16,DRUMMERS={},BEAT_LEAD={maze:2.1,sparta:1.3};
var BSC=(()=>{const f=s=>{const L=s.split(' ').map(q=>/^([\d.]+)([LRB])(\d)$/.exec(q));return{T:L.map(m=>+m[1]),h:L.map(m=>m[2]==='L'?-1:m[2]==='R'?1:0),k:L.map(m=>+m[3]),n:L.length};},
  S=f(BSCORE.s);S.P=BSCORE.loop[1]-BSCORE.loop[0];S.l=S.T.findIndex(t=>t>=BSCORE.loop[0]-.001);S.m=S.n-S.l;S.E=f(BSCORE.end);return S;})();
/* slap number i, counted on through the loops (or of the last chord, once he's beaten) */
function beatIx(i){return i<BSC.n?i:BSC.l+(i-BSC.n)%BSC.m;}
function beatT(i){if(BEAT.end)return i<BSC.E.n?BSC.E.T[i]:1e9;return i<BSC.n?BSC.T[i]:BSC.T[beatIx(i)]+BSC.P*(1+Math.floor((i-BSC.n)/BSC.m));}
function beatH(i){return BEAT.end?BSC.E.h[Math.min(i,BSC.E.n-1)]:BSC.h[beatIx(i)];}
function beatK(i){return BEAT.end?3:BSC.k[beatIx(i)];}
/* the first slap after time t */
function beatSeek(t){if(BEAT.end){let i=0;while(i<BSC.E.n&&BSC.E.T[i]<=t)i++;return i;}let i=0;if(t>=BSCORE.loop[1])i=BSC.n+BSC.m*Math.floor((t-BSCORE.loop[1])/BSC.P);while(beatT(i)<=t)i++;return i;}
/* the first main beat at or after t */
function beatMain(t){return BSCORE.b0+Math.max(0,Math.ceil((t-BSCORE.b0)/BSCORE.beat-1e-6))*BSCORE.beat;}
function beatLat(A){const l=A.outputLatency||A.baseLatency||0;return l>0&&l<.6?l:0;}
/* where in the song file the time t is */
function beatFile(t){return t<BSCORE.loop[1]?t:BSCORE.loop[0]+(t-BSCORE.loop[0])%BSC.P;}
/* a decoder may put a little silence before an mp3: where a recording's first hit really is, in seconds */
function beatHit(buf){if(buf._hit!==undefined)return buf._hit;const n=Math.min(buf.length,Math.floor(.3*buf.sampleRate)),L=[];for(let c=0;c<buf.numberOfChannels;c++)L.push(buf.getChannelData(c));let m=0;for(const d of L)for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m)m=v;}
  let k=0;for(let i=0;i<n;i++){let v=0;for(const d of L)v=Math.max(v,Math.abs(d[i]));if(v>=m*.3){k=i;break;}}return buf._hit=k/buf.sampleRate;}
/* start the song so that you hear it where BEAT.t is (called by 13l): from its first slap, or joining in if it wasn't ready in time */
function beatJoin(A,s,g,buf,vol){let k=beatHit(buf)-BSCORE.on;if(Math.abs(k)>.08)k=0;const t0=A.currentTime-beatLat(A)-BEAT.t,w=A.currentTime+.02;
  s.loop=true;s.loopStart=BSCORE.loop[0]+k;s.loopEnd=Math.min(BSCORE.loop[1]+k,buf.duration-.001);
  if(t0-k>=w){s.start(t0-k,0);g.gain.value=vol;}
  else{g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(vol,w+.12);s.start(w,Math.max(0,beatFile(w-t0)+k));}
  BMUS.t0=t0;BEAT.src=1;}
function beatEnd(){if(BMUS.src&&!BEAT.end)bmusStop(1.8);BEAT.on=0;BEAT.id=null;BEAT.end=0;BEAT.src=0;}
function beatBegin(id){if(BMUS.src)bmusStop(.12);if(BMUS.end){try{BMUS.end.stop();}catch(e){}}   /* every fight has its own song, from the first slap */
  Object.assign(BEAT,{on:1,id,end:0,src:0,t:-BEAT_LEAD[id],off:99,i:0,j:0,lastA:-9,kA:0,p0:performance.now()/1000+BEAT_LEAD[id]});const D=DRUMMERS[id];if(D&&D.begin)D.begin();try{bmusTick();}catch(e){}}
/* he's beaten: the last chord's own slaps; it starts a moment later, so his hands can come down on it */
function beatWon(){const T=COMR.g?COMR.beat()??-.17:-.17,at=Math.max(0,-T);Object.assign(BEAT,{end:1,src:0,t:T,off:99,i:0,j:0,p0:performance.now()/1000-T});if(BMUS.src)bmusStop(.07);const A=actx,f=A&&A.state==='running'&&!(COMR.on&&COMR.quiet())?SMP.buf['music-boss-end']:null;
  if(f){const s=A.createBufferSource(),g=A.createGain();s.buffer=f;g.gain.value=BMUS_VOL*1.05;s.connect(g).connect(musGain);BMUS.t0=A.currentTime-T;s.start(A.currentTime+at,Math.max(0,T));BMUS.end=s;s.onended=()=>{BMUS.end=null;};BEAT.src=2;}}
function beatNow(){const A=actx;if(BEAT.test!=null)return BEAT.test;if(COMR.g){const t=COMR.beat();/* the host's song: 9out-7red */if(t!=null)return t;}if((BMUS.src&&BEAT.src===1||BEAT.src===2)&&A&&A.state==='running')return A.currentTime-beatLat(A)-BMUS.t0;return performance.now()/1000-BEAT.p0;}
function beatTick(dt){const B=BEAT,F=bossFight();if(!F){if(B.on)beatEnd();return;}
  if(F.won){if(B.on&&!B.end&&B.id===F.id)beatWon();if(!B.on)return;}else if(!B.on||B.id!==F.id||B.end)beatBegin(F.id);
  /* the audio clock moves in steps (up to some 25 ms), so what it says is always a little old: the computer's clock carries it, set by the freshest
     reading seen (off = the largest difference, let down very slowly). A real jump (the sound held up, a hidden tab) is taken at once */
  const now=performance.now()/1000,r=beatNow(),was=B.t,o=r-now;if(!(o<=B.off&&o>B.off-.06))B.off=o;else B.off-=dt*(COMR.g?Math.min(.05,B.off-o):.002);const t=B.test!=null?r:now+B.off;B.t=t;if(B.src)B.p0=now-t;   /* if the sound stops, the other clock goes on from here */
  if(t<was-.2||t>was+1.5){if(B.lastA>t)B.lastA=-9;B.i=beatSeek(t);B.j=Math.max(B.i,0);}
  const D=DRUMMERS[B.id];
  while(beatT(B.i)<=t){const i=B.i++,late=t-beatT(i);if(beatK(i)===3){B.lastA=beatT(i);B.kA=1;}if(late<.25){if(D)D.hit(i,late);}}
  if(B.j<B.i)B.j=B.i;const ah=t+BEAT_AHEAD+(actx?beatLat(actx):0);while(beatT(B.j)<=ah){const i=B.j++;if(D)try{beatSound(D,i,beatT(i)-t);}catch(e){}}}
/* how hard the last slap or beat still rings: 1 at the hit, dying away in a third of a second. For heads that nod */
function beatPulse(){if(!BEAT.on||BEAT.t<0)return 0;const a=BEAT.i>0?BEAT.t-beatT(BEAT.i-1):9,k=BEAT.i>0?beatK(BEAT.i-1):0;return Math.max((k===3?1:k===2?.5:.3)*Math.exp(-a*8),Math.exp(-Math.max(0,BEAT.t-BEAT.lastA)*7));}
/* a recording with its hit landing `at` seconds from now, whatever silence it starts with */
function beatPlay(n,at,rate,g){const b=smpLoad(n);if(!b)return;const w=at-beatHit(b)/rate;if(w>=0)sample(n,{at:w,rate,g});else sample(n,{off:-w*rate,rate,g});}
/* the slaps' own sounds: with the song playing only a thump under it, near him; without it the whole slap */
function beatSound(D,i,at){const A=actx;if(!A||A.state!=='running'||!SET.vol)return;const quiet=!(BMUS.src||BEAT.src===2)||!SET.music||!musGain.gain.value,k=beatK(i),h=beatH(i),d=D.dist(h,i),q=k===3?1:k===2?.65:.4;at=Math.max(0,at-beatLat(A));   /* BEAT.t is what you hear, a device's delay behind what is sent */
  busIn('foe',()=>{if(quiet){const g=q*Math.max(0,1-d/D.reach);if(g<=.02)return;beatPlay('impact-deep-hard',at,.86+.05*h,.95*g);beatPlay('impact-heavy-soft',at,.62+.04*h,.8*g);if(k>1)noise(.22,1500,.7,.16*g,'bandpass',at);}
    else if(k>1&&!BEAT.end){const g=q*Math.pow(Math.max(0,1-d/26),1.6);if(g>.04)beatPlay('impact-deep-hard',at,.7+.04*h,.5*g);}});}

/* ================= the Red Monster drums with all his hands (13i2) ================= */
const _dA=new THREE.Vector3(),_dB=new THREE.Vector3(),_dQ=new THREE.Quaternion(),_dM=new THREE.Matrix4(),_dS=new THREE.Vector3();
/* cracks in the paving round a shallow dent, drawn once */
var DRM_CR=null;
function drmCrack(){if(DRM_CR)return DRM_CR;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;x.translate(256,256);
  const g=x.createRadialGradient(0,0,60,0,0,170);g.addColorStop(0,'rgba(20,12,18,.5)');g.addColorStop(.75,'rgba(20,12,18,.34)');g.addColorStop(1,'rgba(20,12,18,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,172,0,7);x.fill();
  x.lineCap='round';x.lineJoin='round';const arm=(a,r0,len,w)=>{let px=Math.cos(a)*r0,py=Math.sin(a)*r0;const P=[[px,py]];const n=6;for(let i=0;i<n;i++){a+=(r()-.5)*.75;px+=Math.cos(a)*len/n;py+=Math.sin(a)*len/n;P.push([px,py]);if(w>5&&r()<.6)arm(a+(r()<.5?-1:1)*(.5+r()*.5),Math.hypot(px,py),len*.28,w*.5);}
      /* a crack that thins out: a filled sliver, dark, with a light lip on one side */
      for(const[o,col]of[[2.5,'rgba(255,236,205,.35)'],[0,'#140c12']]){x.fillStyle=col;x.beginPath();P.forEach(([u,v],i)=>{const k=w*(1-i/(P.length-1))*.5;x.lineTo(u-Math.sin(a)*k+o,v+Math.cos(a)*k+o);});for(let i=P.length-1;i>=0;i--){const k=w*(1-i/(P.length-1))*.5;x.lineTo(P[i][0]+Math.sin(a)*k+o,P[i][1]-Math.cos(a)*k+o);}x.closePath();x.fill();}};
  for(let i=0;i<11;i++)arm(i/11*Math.PI*2+r()*.35,40+r()*50,110+r()*75,7+r()*5);
  DRM_CR=new THREE.CanvasTexture(c);DRM_CR.colorSpace=THREE.SRGBColorSpace;DRM_CR.anisotropy=8;return DRM_CR;}
/* how far from you slap i comes down */
function drmDist(h,i){let m=60;if(!BOSS.g)return 99;for(const q of BOSS.hands||[])if(q.a&&q.a.k==='beat'&&q.a.i===i){bossWorld(q.a.x,1,q.a.z,_dA);m=Math.min(m,_dA.distanceTo(camera.position));}return m;}
DRUMMERS.maze={reach:75,dist:drmDist,
  begin(){BHST.plan=0;BHST.last=[];BEAT.said=0;},
  hit(i,late){for(const h of BOSS.hands){const a=h.a;if(!a||a.k!=='beat'||a.i!==i||a.done)continue;a.done=1;a.now=1;/* every slap is seen on the floor for a frame, however slow the frames */bhImpact(h,a,late);}}};
/* he starts with a roar; another carries the guitar in */
{const bt0=bossTick;bossTick=function(dt){try{beatTick(dt);}catch(e){if(!window._btErr){window._btErr=1;console.error(e);}}bt0(dt);
  if(BEAT.on&&BEAT.id==='maze'&&!BEAT.end&&!BOSS.dead&&!BEAT.said&&BEAT.t>BSCORE.guitar-.55){BEAT.said=1;if(BEAT.t<BSCORE.guitar){BOSS.roar={t:0,d:1.9,k:.9};bossSnd('roar',.7);BOSS.roarT=Math.max(BOSS.roarT,8);}}
  for(const h of BOSS.hands){const A=h.a;if(A&&A.k!=='beat'&&A.set&&!A.up&&!A.heard&&BEAT.on&&!BOSS.dead&&A.Tb-BEAT.t<.13+(actx?beatLat(actx):0)){A.heard=1;const at=Math.max(0,A.Tb-BEAT.t-(actx?beatLat(actx):0));const z=A.k;beatPlay('impact-deep-hard',at,[1.7,1.35,1.12,1,.85,.66][z],[.4,.6,.8,1,1,1][z]);if(z>1)noise(.3+.08*z,180,.7,.12+.05*z,'lowpass',at);}}};}
/* his head goes with it: up a touch before an accent, down on it, the jaw and the lids jolted */
{const bp0=bossPose;bossPose=function(dt){bp0(dt);const B=BOSS;if(!BEAT.on||BEAT.id!=='maze'||B.dead)return;const p=beatPulse();let a=0;for(let i=BEAT.i;i<BEAT.i+4;i++)if(beatK(i)===3){const n=beatT(i)-BEAT.t;a=n<.24?Math.sin((1-n/.24)*Math.PI*.5):0;break;}
  const n=p-a*.35*(1-p);B.piv.position.y-=.5*n;B.piv.rotation.x+=.055*n;B.jaw.value+=.11*Math.max(0,p-.35);B.piv.updateMatrixWorld(true);};}
{const be0=bossEyes;bossEyes=function(dt){if(BEAT.on&&BEAT.id==='maze'&&!BOSS.dead){const p=beatPulse();if(p>.75)for(const e of BOSS.eyes)if(!e.shut)e.cl=Math.max(e.cl,.42*p);}be0(dt);};}
/* ================= the Spartan Champion ================= */
/* For the slaps alone he crouches and pounds the ground with the shield's rim and the spear in turn; when the
   guitar comes in he gets up and comes for you, walking in step with the song. While he pounds he stays put, but
   his accents reach further than his arm does later (SPB.reach), so standing next to him is no safer than it was */
var SPB={puff:null,jolt:0,reach:3.4};
function spHold(E){return!!(E.boss&&BEAT.on&&BEAT.id==='sparta'&&!BEAT.end&&BEAT.t<BSCORE.guitar);}
/* 0 on the ground .. 1 up, for one side: from the slap before and the one to come */
function spArm(sd,lift){let N=99,A=99,k=2,i=BEAT.i;const t=BEAT.t;for(let c=0;c<14;c++,i++){const q=beatH(i);if(q===0||q===sd){N=beatT(i)-t;k=beatK(i);break;}}
  i=BEAT.i-1;for(let c=0;c<14&&i>=0;c++,i--){const q=beatH(i);if(q===0||q===sd){A=t-beatT(i);break;}}
  const G=Math.min(A,2)+N,dr=Math.min(.13,.36*G),h=Math.min(lift[k],.25+1.5*G);if(N<=dr){const f=1-N/dr;return h*(1-f*f);}if(A>50)return h*bossSm(-1.3,-.35,t);const u=Math.min(1,Math.max(0,(A-.05)/Math.max(.01,G-dr-.05)));return h*(1-Math.pow(1-u,2.2));}
const SPB_L={1:.25,2:.55,3:1};
/* what the song does to his body (spbAct, 13zx-sparta, asks before it poses him; T = the pose, P his puppet): while he drums he crouches and the shield's rim (side 1) and the spear (side -1) come down in turn, each on its
   own slap (.14 s ahead: his arms trail behind what they're told). Afterwards he walks in step with it and nods */
function spbDrum(E,P,T,dt,speed){const on=!E.dead&&BEAT.on&&BEAT.id==='sparta'&&!BEAT.end&&E.mode==='chase';P.dw=Math.max(0,Math.min(1,(P.dw||0)+(on&&spHold(E)?4:-4)*dt));P.fast=0;if(!on)return;
  const w=bossSm(0,1,P.dw),m=P.r.m,mx=(a,b)=>a+(b-a)*w,hit=beatPulse();if(speed>0&&speed<4&&BEAT.t>0)P.ph=.5*((BEAT.t-BSCORE.b0)/BSCORE.beat)-.1;if(w<=0){if(!E.wind){T.hx+=.10*hit;T.by-=.03*hit;}return;}
  const t=BEAT.t;BEAT.t+=.14;const r=Math.max(0,spArm(1,SPB_L)),l=Math.max(0,spArm(-1,SPB_L));BEAT.t=t;const lo=Math.min(r,l),hi=Math.max(r,l);
  for(const[k,v]of[['by',-.32+.05*lo],['lx',.72-.40*hi],['tw',.35*(l-r)],['lz',.10*(r-l)],['hx',-.55+.18*hit],['fz',.34],['gz',-.30],['fx',m.hw*1.7],['gx',-m.hw*1.7],['mo',.35+.6*hi],['sq',-.05*hit]])T[k]=mx(T[k],v);
  for(const[s,k,q]of[[1,r,'r'],[-1,l,'q']]){const a=[T[q+'x'],T[q+'y'],T[q+'z']];P.H(T,s,.30+.25*k,-1.05+2*k,.72-.45*k);['x','y','z'].forEach((c,i)=>{T[q+c]=mx(a[i],T[q+c]);});}
  [[P.sT,[-1.5,1.5,Math.PI]],[P.wT,[-.1,1.3,1.5]]].forEach(([A,B])=>B.forEach((v,i)=>{A[i]=mx(A[i],v);}));P.fast=1;}
/* against somebody who only walks backwards and shoots: every few seconds he stops, roars (SPB_W seconds) and storms straight at where you stood; step aside and he has to get his breath back, harmless for a moment.
   → his speed, or null: as always. E.wind > 0 = he announces or runs, E.puffed = seconds out of breath */
const SPB_W=.85,SPB_R=1.15,SPB_V=10.5;
function spbRush(E,dt,dme){if(!E.boss||spHold(E)||!BEAT.on||BEAT.end){E.wind=0;E.puffed=0;E.cT=2.2;return null;}
  if(E.puffed>0){E.puffed-=dt;return 0;}
  if(E.wind>0){E.wind+=dt;if(E.wind<SPB_W)return 0;if(E.wind<SPB_W+SPB_R&&E.hitAt===SP.hitT)return SPB_V;E.puffed=E.hitAt!==SP.hitT?.5:1.3;E.wind=0;E.cT=4+Math.random()*2;if(E.P)E.P.stag=.55;return 0;}
  E.cT=(E.cT??2.2)-dt;if(E.cT<=0&&dme>5&&dme<24){E.wind=.001;E.hitAt=SP.hitT;if(E.P)E.P.alarm=1.3;spbRoar(E);return 0;}return null;}
function spbDist(){const E=SP.boss;return E?_dA.copy(E.p).multiplyScalar(R+1).distanceTo(camera.position):99;}
DRUMMERS.sparta={reach:60,dist:spbDist,hit(i,late){const E=SP.boss;if(!E||E.dead)return;const k=beatK(i),h=beatH(i),hold=spHold(E);
  SPB.jolt=Math.max(SPB.jolt,(k===3?.05:k===2?.025:.012)*(hold?1:.5)*Math.max(0,1-spbDist()/30));
  if(!SPB.puff||SPB.g!==SP.g){const CM=bossCloudMats(),b=new THREE.InstancedMesh(CM.geos[0],bossFxMats().dust,16),q=new THREE.InstancedMesh(CM.geos[0],CM.ink,16);b.frustumCulled=q.frustumCulled=false;b.userData.noShadow=q.userData.noShadow=q.userData.ink=1;SP.g.add(q,b);SPB.g=SP.g;SPB.puff={b,q,n:0,live:1,P:Array.from({length:16},()=>({t:9,p:new THREE.Vector3(),d:new THREE.Vector3(),k:0}))};}
  const U=SPB.puff,x=_dA.crossVectors(E.p,E.h).normalize(),n=k===3?4:2;for(let c=0;c<n;c++){const p=U.P[U.n=(U.n+1)%16],a=c/n*6.283+i;p.t=late;p.k=(hold?.55:.32)*(k===3?1:.7);p.d.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(E.h,Math.sin(a));p.p.copy(E.p).multiplyScalar(R+.1).addScaledVector(E.h,hold?1.5:.9).addScaledVector(x,h*.76).addScaledVector(p.d,.3);}U.live=1;
  if(hold&&k===3&&fp&&!fp.inRocket){const me=_dB.copy(fp.p).normalize(),now=performance.now()/1000;if(E.p.angleTo(me)*R<SPB.reach&&(fp.y||0)<2&&now-SP.hitT>.8&&!playerIgnored()&&me.angleTo(spDir())*R>=SP_SAFE_R){SP.hitT=now;spBonk(E,me.clone());}}}};
{const st0=spartaTick;spartaTick=function(dt){if(SP.live||BEAT.on&&BEAT.id==='sparta')try{beatTick(dt);}catch(e){if(!window._btErr){window._btErr=1;console.error(e);}}st0(dt);
  const U=SPB.puff;if(U&&U.live&&SPB.g===SP.g){let l=0;U.P.forEach((p,i)=>{p.t+=dt;const k=Math.min(1,p.t/.55);if(k<1){l=1;p.p.addScaledVector(p.d,dt*3.4*(1-k));}_dM.compose(p.p,_dQ.setFromAxisAngle(_bY,i),_dS.setScalar(Math.max(.0001,(.4+.9*k)*(1-k*k)*p.k)));U.b.setMatrixAt(i,_dM);U.q.setMatrixAt(i,_dM);});U.live=l;U.b.instanceMatrix.needsUpdate=U.q.instanceMatrix.needsUpdate=true;}};}
{const uc2=updateCamera;updateCamera=function(dt){uc2(dt);if(SPB.jolt>.001&&fp&&!fp.inRocket){camera.position.addScaledVector(_dA.copy(fp.p).normalize(),-SPB.jolt*Math.cos(BEAT.t*60));SPB.jolt*=Math.exp(-dt*11);}};}
/* the skull on the health bar nods along */
{const uc1=updateCamera;let was=0;updateCamera=function(dt){uc1(dt);const el=BBAR.el;if(!el)return;const p=BBAR.id&&BEAT.on?beatPulse():0;if(p<.01&&!was)return;was=p>=.01;const s=BBAR.sk||(BBAR.sk=el.querySelector('.bbSk'));s.style.transform=was?`translateY(${(p*4).toFixed(1)}px) rotate(${(p*5*(BEAT.i%2?1:-1)).toFixed(1)}deg) scale(${(1+p*.09).toFixed(3)})`:'';};}
