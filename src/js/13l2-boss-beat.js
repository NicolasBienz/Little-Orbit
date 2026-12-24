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
   - His two drumming hands (DRM): the user's 'open' glove, one mirrored, apart from the hands you climb. drmPose(h) works out the pose from the time to the slap before
     and to the next one, so contact is exact at any frame rate. 'L' is the hand on the left when you look at him, as in the stereo picture. The red mark is
     where it hurts, like a slam. The fingers' lag is a bend in the vertex shader (uBend 0 = the user's glove as it is).
   - His aimed attacks land on a main beat: beatAim picks it (never sooner than the old time), beatAtk paces grow and aim to get there.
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
function beatWon(){Object.assign(BEAT,{end:1,src:0,t:-.17,off:99,i:0,j:0,p0:performance.now()/1000+.17});if(BMUS.src)bmusStop(.07);const A=actx,f=A&&A.state==='running'?SMP.buf['music-boss-end']:null;
  if(f){const s=A.createBufferSource(),g=A.createGain();s.buffer=f;g.gain.value=BMUS_VOL*1.05;s.connect(g).connect(musGain);BMUS.t0=A.currentTime+.17;s.start(BMUS.t0);BMUS.end=s;s.onended=()=>{BMUS.end=null;};BEAT.src=2;}}
function beatNow(){const A=actx;if(BEAT.test!=null)return BEAT.test;if((BMUS.src&&BEAT.src===1||BEAT.src===2)&&A&&A.state==='running')return A.currentTime-beatLat(A)-BMUS.t0;return performance.now()/1000-BEAT.p0;}
function beatTick(dt){const B=BEAT,F=bossFight();if(!F){if(B.on)beatEnd();return;}
  if(F.won){if(B.on&&!B.end&&B.id===F.id)beatWon();if(!B.on)return;}else if(!B.on||B.id!==F.id||B.end)beatBegin(F.id);
  /* the audio clock moves in steps (up to some 25 ms), so what it says is always a little old: the computer's clock carries it, set by the freshest
     reading seen (off = the largest difference, let down very slowly). A real jump (the sound held up, a hidden tab) is taken at once */
  const now=performance.now()/1000,r=beatNow(),was=B.t,o=r-now;if(!(o<=B.off&&o>B.off-.06))B.off=o;else B.off-=dt*.002;const t=B.test!=null?r:now+B.off;B.t=t;if(B.src)B.p0=now-t;   /* if the sound stops, the other clock goes on from here */
  if(t<was-.2||t>was+1.5){B.i=beatSeek(t);B.j=Math.max(B.i,0);}
  const D=DRUMMERS[B.id];
  while(beatT(B.i)<=t){const i=B.i++,late=t-beatT(i);if(beatK(i)===3){B.lastA=beatT(i);B.kA=1;}if(late<.25){if(D)D.hit(i,late);}}
  if(B.j<B.i)B.j=B.i;const ah=t+BEAT_AHEAD+(actx?beatLat(actx):0);while(beatT(B.j)<=ah){const i=B.j++;if(D)try{beatSound(D,i,beatT(i)-t);}catch(e){}}}
/* how hard the last slap or beat still rings: 1 at the hit, dying away in a third of a second. For heads that nod */
function beatPulse(){if(!BEAT.on||BEAT.t<0)return 0;const a=BEAT.i>0?BEAT.t-beatT(BEAT.i-1):9,k=BEAT.i>0?beatK(BEAT.i-1):0;return Math.max((k===3?1:k===2?.5:.3)*Math.exp(-a*8),Math.exp(-(BEAT.t-BEAT.lastA)*7));}
/* a recording with its hit landing `at` seconds from now, whatever silence it starts with */
function beatPlay(n,at,rate,g){const b=smpLoad(n);if(!b)return;const w=at-beatHit(b)/rate;if(w>=0)sample(n,{at:w,rate,g});else sample(n,{off:-w*rate,rate,g});}
/* the slaps' own sounds: with the song playing only a thump under it, near him; without it the whole slap */
function beatSound(D,i,at){const A=actx;if(!A||A.state!=='running'||!SET.vol)return;const quiet=!(BMUS.src||BEAT.src===2)||!SET.music||!musGain.gain.value,k=beatK(i),h=beatH(i),d=D.dist(h),q=k===3?1:k===2?.65:.4;at=Math.max(0,at-beatLat(A));   /* BEAT.t is what you hear, a device's delay behind what is sent */
  busIn('foe',()=>{if(quiet){const g=q*Math.max(0,1-d/D.reach);if(g<=.02)return;beatPlay('impact-deep-hard',at,.86+.05*h,.95*g);beatPlay('impact-heavy-soft',at,.62+.04*h,.8*g);if(k>1)noise(.22,1500,.7,.16*g,'bandpass',at);}
    else if(k>1&&!BEAT.end){const g=q*Math.pow(Math.max(0,1-d/26),1.6);if(g>.04)beatPlay('impact-deep-hard',at,.7+.04*h,.5*g);}});}

/* ================= the Red Monster's drumming hands ================= */
var DRM={g:null,hands:[],peb:null,S:3.4,X:8,Z:15.8,rad:3.5};
const _dA=new THREE.Vector3(),_dB=new THREE.Vector3(),_dQ=new THREE.Quaternion(),_dQ2=new THREE.Quaternion(),_dE=new THREE.Euler(),_dM=new THREE.Matrix4(),_dS=new THREE.Vector3(),_dC=new THREE.Color();
const DRM_BEND='uniform float uBend;vec3 drmB(vec3 p){float d=max(0.,p.x-.015);p.y+=uBend*d*d*4.;return p;}vec3 drmN(vec3 n,vec3 p){float d=max(0.,p.x-.015);return normalize(vec3(n.x-uBend*d*8.*n.y,n.y,n.z));}\n';
/* cracks in the paving round a shallow dent, drawn once */
var DRM_CR=null;
function drmCrack(){if(DRM_CR)return DRM_CR;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;x.translate(256,256);
  const g=x.createRadialGradient(0,0,60,0,0,170);g.addColorStop(0,'rgba(20,12,18,.5)');g.addColorStop(.75,'rgba(20,12,18,.34)');g.addColorStop(1,'rgba(20,12,18,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,172,0,7);x.fill();
  x.lineCap='round';x.lineJoin='round';const arm=(a,r0,len,w)=>{let px=Math.cos(a)*r0,py=Math.sin(a)*r0;const P=[[px,py]];const n=6;for(let i=0;i<n;i++){a+=(r()-.5)*.75;px+=Math.cos(a)*len/n;py+=Math.sin(a)*len/n;P.push([px,py]);if(w>5&&r()<.6)arm(a+(r()<.5?-1:1)*(.5+r()*.5),Math.hypot(px,py),len*.28,w*.5);}
      /* a crack that thins out: a filled sliver, dark, with a light lip on one side */
      for(const[o,col]of[[2.5,'rgba(255,236,205,.35)'],[0,'#140c12']]){x.fillStyle=col;x.beginPath();P.forEach(([u,v],i)=>{const k=w*(1-i/(P.length-1))*.5;x.lineTo(u-Math.sin(a)*k+o,v+Math.cos(a)*k+o);});for(let i=P.length-1;i>=0;i--){const k=w*(1-i/(P.length-1))*.5;x.lineTo(P[i][0]+Math.sin(a)*k+o,P[i][1]-Math.cos(a)*k+o);}x.closePath();x.fill();}};
  for(let i=0;i<11;i++)arm(i/11*Math.PI*2+r()*.35,40+r()*50,110+r()*75,7+r()*5);
  DRM_CR=new THREE.CanvasTexture(c);DRM_CR.colorSpace=THREE.SRGBColorSpace;DRM_CR.anisotropy=8;return DRM_CR;}
function drmBuild(){const B=BOSS,t=B.tpl.hands.find(h=>h.pose==='open')||B.tpl.hands[0],D=DRM;D.g=B.g;D.s=D.S/Math.max(t.ext[0],t.ext[2]);D.bot=-t.bot*D.s;D.hands=[];
  for(const sd of[-1,1]){const bend={value:0},skin=new THREE.MeshToonMaterial({color:new THREE.Color('#c72a1d'),gradientMap:toonGrad}),ink=bossInk(false);
    skin.onBeforeCompile=sh=>{sh.uniforms.uBend=bend;sh.vertexShader=DRM_BEND+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=drmN(objectNormal,position);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=drmB(transformed);');};skin.customProgramCacheKey=()=>'drmhand';
    ink.uniforms.uBend=bend;ink.vertexShader=DRM_BEND+ink.vertexShader.replace('n=normal;','n=drmN(normal,position);p=drmB(p);');
    const grp=new THREE.Group(),m=new THREE.Mesh(t.g,skin),k=new THREE.Mesh(t.g,ink);m.frustumCulled=k.frustumCulled=false;k.userData.ink=1;k.raycast=()=>{};m.add(k);grp.add(m);B.g.add(grp);
    const gy=new THREE.Object3D();bossFrame(gy,sd*D.X,0,D.Z);
    /* the mark on the floor: cracks (they come with the first slaps), and the red ring that says keep off */
    const cg=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),cp=cg.attributes.position;for(let i=0;i<cp.count;i++)cp.setY(i,-(cp.getX(i)**2+cp.getZ(i)**2)*6.4*6.4/(2*R)/6.4);
    const cr=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({map:drmCrack(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));bossFrame(cr,sd*D.X,.05,D.Z);cr.rotateY(sd);cr.scale.setScalar(6.4);cr.renderOrder=3;cr.visible=false;B.g.add(cr);
    const M=bossFxMats(),rg=new THREE.Mesh(M.ring,new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));bossFrame(rg,sd*D.X,.09,D.Z);rg.scale.setScalar(D.rad);rg.renderOrder=4;rg.visible=false;B.g.add(rg);
    const wv=new THREE.Mesh(M.wave,new THREE.MeshBasicMaterial({color:0xfff4e0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));bossFrame(wv,sd*D.X,.12,D.Z);wv.renderOrder=4;wv.visible=false;B.g.add(wv);
    D.hands.push({sd,grp,bend,q:gy.quaternion.clone(),up:new THREE.Vector3(0,1,0).applyQuaternion(gy.quaternion),o:gy.position.clone(),y:0,p:0,cr,rg,wv,hitT:-9,hitK:0,crack:0,sq:1,low:0});}
  /* loose stones round each spot, hopping with every slap, and puffs of dust rolling out: each one draw (and one of ink) */
  const N=36,sg=new THREE.DodecahedronGeometry(1,0),sm=new THREE.MeshToonMaterial({color:0x9a8fa0,gradientMap:toonGrad}),CM=bossCloudMats(),P=[];let sd=9;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){const s=i%2?1:-1,a=r()*6.283,q=3.9+r()*3.2;P.push({x:s*D.X+Math.cos(a)*q,z:D.Z+Math.sin(a)*q,s:.09+r()*r()*.26,y:0,v:0,a:r()*6,w:0,ax:r()*6});}
  const im=(g,m,n,ink)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;if(ink){o.userData.ink=1;o.userData.noShadow=1;}B.g.add(o);return o;};
  const sk=new THREE.MeshBasicMaterial({color:0x140c12,side:THREE.BackSide});sk.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=1.22;');};sk.customProgramCacheKey=()=>'drmpeb';
  D.peb={P,b:im(sg,sm,N),k:im(sg,sk,N,1)};D.dust={P:Array.from({length:32},()=>({t:9,x:0,z:0,dx:0,dz:0,k:0})),n:0,b:im(CM.geos[0],bossFxMats().dust,32),k:im(CM.geos[0],CM.ink,32,1),live:1};D.dust.b.userData.noShadow=1;}
/* one hand between the slap before (A seconds ago) and the next (in N seconds, strength k): height, tilt, bend, squash */
const drmH={1:1.7,2:4.2,3:8};
function drmPose(h,A,N,k,both){const G=A+N,sm=bossSm,hold=Math.min(.075,Math.max(.052,.2*G)),dr=Math.min(.16,.38*G),H=Math.min(drmH[k]*(both&&k===3?1.12:1),A>50?9:1.1+7.6*G);let y,p,b,z=0;
  const top=Math.min(.62,.075*H);
  if(A<hold){y=0;p=0;b=.22*Math.sin(A/hold*Math.PI);}
  else if(N<=dr){const f=1-N/dr;y=H*(1-f*f);p=top*(1-f*f*f);b=.35+.75*Math.sin(Math.min(1,f*1.05)*Math.PI*.96);b*=Math.min(1,N/.03);z=(1-f)*-.13*H;}
  else{const u=(A-hold)/Math.max(.001,G-dr-hold);
    /* a long wait: a springy hover first, then the wind-up in the last half second */
    if(A<50&&G>1.05){const hv=Math.min(2.4,H),a=sm(0,.4,A-hold),w=sm(0,1,1-(N-dr)/.5);y=hv*a+(H-hv)*w;p=-.16*Math.sin(Math.min(1,(A-hold)/.4)*Math.PI)+top*w;b=-.7*(1-a)+.35*w+.12*Math.sin(A*5);z=-.13*H*w;}
    else{const f=1-Math.pow(1-u,2.4);y=H*f;p=top*sm(.35,1,u)-.24*Math.sin(Math.min(1,u*2)*Math.PI)*Math.min(1,H/3);b=-.8*Math.sin(Math.min(1,u*1.6)*Math.PI)*Math.min(1,H/3)+.35*sm(.6,1,u);z=-.13*H*sm(.2,1,u);}}
  /* drooping fingers never go into the floor */
  const dn=1.65*Math.max(0,-b)+3.3*Math.max(0,-p);if(dn>y*.9+.02){const c=(y*.9+.02)/dn;if(b<0)b*=c;if(p<0)p*=c;}
  h.y=y;h.p=p;h.b=b;h.z=z;
  /* squash as it lands, springing back; a little stretched on the way down */
  h.sq=A<.3?1-.34*Math.exp(-A*13)*Math.cos(A*24):1;if(N<dr&&A>=hold)h.sq*=1+.13*(1-N/dr);}
function drmHands(dt){const B=BOSS,D=DRM;if(D.g!==B.g)drmBuild();const on=BEAT.on&&BEAT.id==='maze'&&!B.koT,t=BEAT.t;
  for(const h of D.hands){let N=99,A=99,k=3,both=0;
    if(on){let i=BEAT.i;for(let c=0;c<14;c++,i++){const q=beatH(i);if(beatT(i)>1e8)break;if(q===0||q===h.sd){N=beatT(i)-t;k=beatK(i);both=q===0;break;}}
      i=BEAT.i-1;for(let c=0;c<14&&i>=0;c++,i--){const q=beatH(i);if(q===0||q===h.sd){A=t-beatT(i);break;}}}
    if(h.now){h.now=0;A=Math.min(A,.03);}   /* every slap is seen on the floor for a frame, however slow the frames */
    if(on&&N<90&&!(BEAT.end&&A>90&&N>.2)){
      if(A>90){/* the first one: pressed down, then thrown up as he roars, trembling at the top until it's time */const H=9,s=t+BEAT_LEAD.maze,dr=.17;
        if(N<=dr){drmPose(h,99,N,3,both);if(BEAT.end){const f=Math.max(0,1-N/dr);h.y=Math.max(0,h.y0*(1-f*f));}}
        else{const f=bossSm(.25,1.15,s);h.y=H*f;h.p=.62*f;h.b=-.9*Math.sin(bossSm(.2,1.1,s)*Math.PI)+.35*f;h.z=-.13*H*f;h.sq=1-.2*Math.sin(Math.min(1,s/.3)*Math.PI);h.y+=.12*Math.sin(t*38+h.sd)*f;}}
      else drmPose(h,A,N,k,both);
      h.y0=h.y;}
    else{/* asleep, or the fight's off: the hand sinks down flat and rests there, breathing */const f=Math.min(1,dt*3.2);h.y+=(0-h.y)*f;h.p+=(0-h.p)*f;h.b=(h.b||0)*(1-f);h.z=(h.z||0)*(1-f);h.sq=1+.025*Math.sin(B.t*1.1+h.sd);h.y0=h.y;}
    const out=B.dead?Math.max(.001,1-bossSm(4,6.5,B.dead)):1,s=D.s*out,w=1+(1-h.sq)*.45;
    h.bend.value=h.b;h.grp.position.copy(h.o).addScaledVector(h.up,h.y+D.bot*h.sq*out);h.grp.position.z+=h.z;
    _dE.set(0,-Math.PI/2+h.sd*.16,0);h.grp.quaternion.copy(h.q).multiply(_dQ.setFromEuler(_dE)).multiply(_dQ2.setFromAxisAngle(_dS.set(0,0,1),h.p));h.grp.scale.set(s*w,s*h.sq,s*w*(h.sd<0?1:-1));
    /* the marks */
    const near=on&&N<.5?1-N/.5:0;h.rg.visible=!!on&&!BEAT.end;h.rg.material.opacity=.22+.68*near;h.rg.scale.setScalar(D.rad*(1.06-.06*near));
    h.crack+=((h.crackTo||0)-h.crack)*Math.min(1,dt*18);h.cr.visible=h.crack>.02&&out>.01;h.cr.scale.setScalar(6.4*h.crack);
    h.hitT+=dt;const q=h.hitT/(.3+.1*h.hitK);h.wv.visible=q<1;if(q<1){h.wv.scale.setScalar(D.rad*(.75+q*(.5+.45*h.hitK)));h.wv.material.opacity=.7*(1-q)*(h.hitK>1?1:.5);}}
  drmBits(dt);}
function drmBits(dt){const D=DRM,Pb=D.peb;let any=0;
  for(const p of Pb.P)if(p.y>0||p.v>0){any=1;p.v-=17*dt;p.y+=p.v*dt;p.a+=p.w*dt;if(p.y<=0){p.y=0;p.v=p.v<-2.2?-p.v*.32:0;}}
  if(any||!Pb.set){Pb.set=1;Pb.P.forEach((p,i)=>{bossWorld(p.x,p.y+p.s*.55,p.z,_dA);bossToLocal(_dA,_dB);_dE.set(p.ax+p.a,p.a*.7,0);_dM.compose(_dB,_dQ.setFromEuler(_dE),_dS.set(p.s,p.s*.8,p.s*1.1));Pb.b.setMatrixAt(i,_dM);Pb.k.setMatrixAt(i,_dM);});Pb.b.instanceMatrix.needsUpdate=Pb.k.instanceMatrix.needsUpdate=true;}
  const U=D.dust;let live=0;for(const p of U.P)if(p.t<p.life)live=1;if(live||U.live){U.live=live;U.P.forEach((p,i)=>{p.t+=dt;const k=p.t/p.life;let s=0;if(k<1){p.x+=p.dx*dt*(1-k);p.z+=p.dz*dt*(1-k);s=(.3+.75*k)*(1-k*k)*p.k;}
      bossWorld(p.x,.25+.5*Math.min(1,k),p.z,_dA);bossToLocal(_dA,_dB);_dM.compose(_dB,_dQ.setFromAxisAngle(_bY,i),_dS.setScalar(Math.max(.0001,s)));U.b.setMatrixAt(i,_dM);U.k.setMatrixAt(i,_dM);});U.b.instanceMatrix.needsUpdate=U.k.instanceMatrix.needsUpdate=true;}}
function drmDist(h){const d=DRM.hands;if(!d.length||!BOSS.g)return 99;let m=1e9;for(const q of d)if(h===0||q.sd===h){bossWorld(q.sd*DRM.X,1,DRM.Z,_dA);m=Math.min(m,_dA.distanceTo(camera.position));}return m;}
DRUMMERS.maze={reach:75,dist:drmDist,
  begin(){for(const h of DRM.hands)h.crackTo=0;BEAT.said=0;},
  hit(i,late){const B=BOSS,h0=beatH(i),k=beatK(i),me=bossMe(),ign=typeof playerIgnored==='function'&&playerIgnored();
    for(const h of DRM.hands){if(h0!==0&&h.sd!==h0)continue;h.now=1;h.hitT=late;h.hitK=k;h.crackTo=Math.min(1,Math.max(h.crackTo||0,.55)+.06*k);if(k===3)h.crack=Math.min(h.crack,.93*h.crackTo);
      const x=h.sd*DRM.X,z=DRM.Z;
      for(const p of DRM.peb.P){const d=Math.hypot(p.x-x,p.z-z);if(d<9){const f=(1-d/11)*(k===3?1:k===2?.62:.35);p.v=Math.max(p.v,(3.2+(p.ax%1)*3.2)*f);p.y=Math.max(p.y,.01);p.w=(p.ax-3)*2.4*f;}}
      const n=k===3?8:k===2?5:2,U=DRM.dust;for(let c=0;c<n;c++){const a=c/n*6.283+i,p=U.P[U.n=(U.n+1)%32];p.t=late;p.life=k===3?.62:.45;p.k=k===3?1:.68;p.x=x+Math.cos(a)*3;p.z=z+Math.sin(a)*3.2;p.dx=Math.cos(a)*(4+k);p.dz=Math.sin(a)*(4+k);}U.live=1;
      /* under it: like a slam */
      if(me&&!B.dead&&!B.koT&&!ign&&B.inv<=0&&Math.hypot(me.x-x,me.z-z)<DRM.rad&&me.y<2.2){B.inv=1.4;B.shake=1;const a=new THREE.Vector3(me.x-x,0,me.z-z);if(a.lengthSq()<1e-4)a.set(0,0,1);bossFling(a.normalize(),9,5);hurt(BOSS_SLAM,{big:true,inv:1.2});}}
    /* a small jolt, less the further you are */
    if(B.mode==='fight'){const f=Math.max(0,1-drmDist(h0)/42);B.shake=Math.max(B.shake,(k===3?.4:k===2?.24:.13)*(h0===0?1.2:1)*f);}}};
/* he starts with a roar; another carries the guitar in */
{const bt0=bossTick;bossTick=function(dt){try{beatTick(dt);}catch(e){if(!window._btErr){window._btErr=1;console.error(e);}}bt0(dt);
  if(BEAT.on&&BEAT.id==='maze'&&!BEAT.end&&!BOSS.dead&&!BEAT.said&&BEAT.t>BSCORE.guitar-.55){BEAT.said=1;if(BEAT.t<BSCORE.guitar){BOSS.roar={t:0,d:1.9,k:.9};bossSnd('roar',.7);BOSS.roarT=Math.max(BOSS.roarT,8);}}
  for(const h of BOSS.hands){const A=h.atk;if(A&&A.Tb!=null&&!A.heard&&BEAT.on&&!BOSS.dead&&A.Tb-BEAT.t<.13+(actx?beatLat(actx):0)){A.heard=1;const at=Math.max(0,A.Tb-BEAT.t-(actx?beatLat(actx):0));beatPlay('impact-deep-hard',at,1,1);noise(.5,180,.7,.35,'lowpass',at);}}};}
{const bh0=bossHands;bossHands=function(dt){bh0(dt);drmHands(dt);};}
/* his head goes with it: up a touch before an accent, down on it, the jaw and the lids jolted */
{const bp0=bossPose;bossPose=function(dt){bp0(dt);const B=BOSS;if(!BEAT.on||BEAT.id!=='maze'||B.dead)return;const p=beatPulse();let a=0;for(let i=BEAT.i;i<BEAT.i+4;i++)if(beatK(i)===3){const n=beatT(i)-BEAT.t;a=n<.24?Math.sin((1-n/.24)*Math.PI*.5):0;break;}
  const n=p-a*.35*(1-p);B.piv.position.y-=.5*n;B.piv.rotation.x+=.055*n;B.jaw.value+=.11*Math.max(0,p-.35);B.piv.updateMatrixWorld(true);};}
{const be0=bossEyes;bossEyes=function(dt){if(BEAT.on&&BEAT.id==='maze'&&!BOSS.dead){const p=beatPulse();if(p>.75)for(const e of BOSS.eyes)if(!e.shut)e.cl=Math.max(e.cl,.42*p);}be0(dt);};}
/* ---- his aimed attacks (hooks in 13i): on a main beat, never sooner than the 1.46 s they always took ---- */
var BEAT_ATK=1.46,BEAT_FALL=.16;
function beatAim(A){if(BEAT.on&&BEAT.id==='maze'&&!BEAT.end){A.T0=BEAT.t;A.Tb=beatMain(Math.max(BEAT.t+BEAT_ATK,BSCORE.b0));A.v=0;}}
function beatAtk(A,dt){if(A.Tb==null||!BEAT.on||BEAT.end){A.Tb=null;return dt;}const u=BEAT.t-A.T0,D=A.Tb-A.T0-BEAT_FALL,g=BEAT_ATK-BEAT_FALL,v=u<D?u/D*g:g+u-D,d=Math.max(0,v-A.v);A.v=Math.max(A.v,v);return d;}
/* not on top of a drumming hand's own spot */
function beatClear(x,z){for(const s of[-1,1]){const dx=x-s*DRM.X,dz=z-DRM.Z,d=Math.hypot(dx,dz)||.01;if(d<6.4){x=s*DRM.X+dx/d*6.4;z=DRM.Z+dz/d*6.4;const r=Math.hypot(x,z);if(r>BOSS_ROOM-5){x*=(BOSS_ROOM-5)/r;z*=(BOSS_ROOM-5)/r;}}}return[x,z];}

/* ================= the Spartan Champion ================= */
/* The model has no elbows or knees, so for the slaps alone he drops into a deep lunge and pounds the ground, shield rim (L) and fist (R) in turn; when the
   guitar comes in he gets up and comes for you, walking in step with the song, and the spear's butt and his foot carry on. While he pounds he stays put, but
   his accents reach further than his arm does later (SPB.reach), so standing next to him is no safer than it was */
var SPB={w:0,puff:null,jolt:0,reach:3.4};
function spHold(E){return!!(E.boss&&BEAT.on&&BEAT.id==='sparta'&&!BEAT.end&&BEAT.t<BSCORE.guitar);}
/* 0 on the ground .. 1 up, for one side: from the slap before and the one to come */
function spArm(sd,lift){let N=99,A=99,k=2,i=BEAT.i;const t=BEAT.t;for(let c=0;c<14;c++,i++){const q=beatH(i);if(q===0||q===sd){N=beatT(i)-t;k=beatK(i);break;}}
  i=BEAT.i-1;for(let c=0;c<14&&i>=0;c++,i--){const q=beatH(i);if(q===0||q===sd){A=t-beatT(i);break;}}
  const G=Math.min(A,2)+N,dr=Math.min(.13,.36*G),h=Math.min(lift[k],.25+1.5*G);if(N<=dr){const f=1-N/dr;return h*(1-f*f);}if(A>50)return h*bossSm(-1.3,-.35,t);const u=Math.min(1,Math.max(0,(A-.05)/Math.max(.01,G-dr-.05)));return h*(1-Math.pow(1-u,2.2));}
const SPB_L={1:.25,2:.55,3:1},SPB_S={1:.15,2:.45,3:.8};
{const sp0=spPose;spPose=function(E,dt,speed){const on=E.boss&&!E.dead&&BEAT.on&&BEAT.id==='sparta'&&!BEAT.end;
  if(on&&speed>0&&BEAT.t>0)E.ph=Math.PI*((BEAT.t-BSCORE.b0)/BSCORE.beat+.5);   /* a footfall on every beat */
  sp0(E,dt,speed);if(!E.boss)return;const U=E.m.userData,b=U.body;if(!on){SPB.w=0;U.spear.rotation.set(-.25,0,0);U.legs.forEach(l=>{l.rotation.z=0;});if(!E.dead){b.position.z=0;}return;}
  const up=spHold(E)?1:0;SPB.w+=Math.max(-dt*4.5,Math.min(dt*3.2,up-SPB.w));const w=bossSm(0,1,SPB.w),nod=beatPulse(),lx=U.legs[0].rotation.x,rx=U.legs[1].rotation.x,ax=U.arms[0].rotation.x,sx=b.rotation.x,py=b.position.y;
  /* standing and walking: the spear's butt on the ground on his right hand's slaps; standing still, his left foot stamps too */
  const s=spArm(1,SPB_S),th=1.02+s*.75,f=speed>0?0:spArm(-1,SPB_S);let L0=lx-f*1.05,A1=-th,S1=th-sx,F=sx+nod*.07,H=.72+py-nod*.02;
  /* the lunge */
  if(w>0){const l=spArm(-1,SPB_L),r=spArm(1,SPB_L),lo=l<r?1.05:1.32,m=Math.min(l,r),ph=lo-.62*Math.min(1,m*1.6),mix=(a,c)=>a+(c-a)*w;
    H=mix(H,.42+.05*m);F=mix(F,ph);L0=mix(L0,-1);b.rotation.x=F;U.legs[1].rotation.x=mix(rx,1)-F;U.arms[0].rotation.x=mix(ax,-2.7*l-F);U.arms[1].rotation.x=mix(A1,-2.7*r-F);U.spear.rotation.set(S1*(1-w),0,w*1.57);}
  else{b.rotation.x=F;U.legs[1].rotation.x=rx-(F-sx);U.arms[1].rotation.x=A1-F;U.spear.rotation.set(th,0,0);}
  U.legs[0].rotation.x=L0-(w>0?F:F-sx);b.position.y=H-.72*Math.cos(F);b.position.z=-.72*Math.sin(F)+.72*Math.sin(sx)*(1-w);};}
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
