/* ---------- the purple monsters' voices (13h1c) ----------
   A wet alien screech over a lion's chest, our own: recordings and how they were made: tools/monsters/voices.py (sounds/pm-*.mp3).
   purpleVoice(kind,m,{g loudness, r higher (1), size, far metres, at seconds from now, force:1 past the pauses}) → how many seconds it lasts, 0 if nothing is heard (so a jaw can follow it: open it only for that long).
   kind: roar screech growl snarl sniff hiss click step scrape (claws down a wall) yawn hurt legoff death breath. m: a purple monster, a mini boss (MBS), a mimic, or a place (Vector3, world).
   What it does by itself: never the same take twice in a row; small ones higher, big ones deeper and slower (mini bosses by their D.pitch), each a little different (m.vk); from its side, quieter and duller with distance,
   dull behind a wall and behind your back; one throat each: something more important cuts off what it was saying, something less waits (PV.K: rank, pause before the same one says it again, pause for everybody); at most PV.MAX voices at once. Volume: Settings, enemies.
   Loudness, measured (28 Dec, tools/monsters/loud.py): the loudest .4 s of each kind on its way out, roar -13.9, screech -15.6, snarl -17.7 LUFS; the game's other sounds have their middle at -33, the loudest tenth over -21.6. Keep a new kind under -13.
   PV.life: what they say without being asked (a cry when they see you, growls while they hunt, sniffs and clicks while they wander). A creature with m.mute says nothing of its own. Test: PV.rec=[] keeps a list of what was played */
var PV={MAX:7,on:[],last:{},gate:{},n:{roar:4,screech:4,growl:4,snarl:4,sniff:3,hiss:3,click:3,step:5,scrape:3,yawn:2,hurt:4,legoff:2,death:2,breath:3},rec:null,
 /* loudness, heard how far (m), rank, seconds before the same one may again, seconds before anybody may */
 K:{roar:[.68,62,5,5,.9],screech:[.52,46,4,2.6,.5],growl:[.52,26,2,2.6,.45],snarl:[.48,28,4,.7,.16],sniff:[.42,13,1,4,1.9],hiss:[.46,18,2,1.4,.3],click:[.50,19,1,1.1,.35],step:[.20,15,0,0,.036],scrape:[.45,17,1,.28,.1],yawn:[.55,17,2,6,1],hurt:[.52,32,5,.24,.07],legoff:[.58,36,6,.3,.1],death:[.60,42,7,9,.12],breath:[.42,10,0,2.2,.5]}};
/* how big its throat is: 1 = the monster as it is */
function pvSize(m){return m.D&&m.D.pitch?Math.pow(1/m.D.pitch,1.15)*1.25:m.wp&&m.L?(m.big?1.7:.95):m.sc||1;}
var _pvcA=new THREE.Vector3(),_pvcB=new THREE.Vector3();
function pvPlace(m,o){if(m.isVector3)return o.copy(m);if(m.mid)return o.copy(m.mid());if(m.wp)return o.copy(m.wp(0,.6,0));const w=mzWorld(m);return o.copy(w).setLength(w.length()+.9*(m.sc||1));}
function purpleVoice(kind,m,o={}){const K=PV.K[kind];if(!K||!m||!fp||fp.inRocket||!SET.vol||!SET.foe)return 0;const A=audio();if(!A||A.state!=='running')return 0;const t=A.currentTime;
  const P=pvPlace(m,_pvcA),e=_pvcB.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.2),d=e.distanceTo(P),sz=o.size||pvSize(m),far=(o.far||K[1])*Math.min(1.6,Math.max(.8,Math.sqrt(sz)));if(d>=far)return 0;
  const step=kind==='step',V=m.vox||(m.isVector3?{}:m.vox={}),at=o.at||0;
  if(!o.force&&(t<(PV.gate[kind]||0)||t<(V[kind]||0)))return 0;
  if(!step&&!at){if(V.cur&&t<V.end&&!o.force&&V.rank>=K[2]&&!(V.rank===K[2]&&kind!=='roar'&&t>V.end-.5*V.len))return 0;}
  let k=Math.pow(1-Math.max(0,d-1.5)/(far-1.5),1.7);/* a wall between: asked at most four times a second for each */let wall=0;if(MZ.on&&d>2.5&&!m.isVector3){if(!(t<V.wt)){V.wt=t+.25;V.wall=m.p&&m.p.lengthSq()<4?(mzLine(fp.p,m.p)?0:1):0;}wall=V.wall;}
  if(wall)k*=.55;if(k<.02)return 0;
  /* too many at once: the least important, faintest one makes room, or this one stays quiet */
  const L=PV.on;for(let i=L.length-1;i>=0;i--)if(t>L[i].end)L.splice(i,1);if(!step&&L.length>=PV.MAX){let w=0;for(let i=1;i<L.length;i++)if(L[i].v<L[w].v)w=i;if(L[w].v>=K[2]+k)return 0;pvStop(L[w],t);L.splice(w,1);}
  let n=1+Math.floor(Math.random()*PV.n[kind]);if(n===PV.last[kind]||n===V['l'+kind])n=1+n%PV.n[kind];if(n===PV.last[kind])n=1+n%PV.n[kind];
  const vk=m.vk||(m.isVector3?1:m.vk=.95+.11*Math.random()),rate=Math.max(.36,Math.min(2.1,Math.pow(sz,-.7)*vk*(o.r||1)*(.965+.07*Math.random())));
  const M=camera.matrixWorldInverse.elements,x=M[0]*P.x+M[4]*P.y+M[8]*P.z+M[12],z=M[2]*P.x+M[6]*P.y+M[10]*P.z+M[14],h=Math.hypot(x,z)||1,near=Math.min(1,d/3),back=z>0?z/h:0;
  let S=null;try{S=busIn('foe',()=>{const b=AUB,F=A.createBiquadFilter(),N=A.createStereoPanner();F.type='lowpass';F.Q.value=.4;F.frequency.value=wall?760:Math.max(1700,15000*Math.pow(1-.75*d/far,1.5)*(1-.45*back*near));N.pan.value=Math.max(-.8,Math.min(.8,.8*x/h*near));F.connect(N);N.connect(b);AUB=F;let s=null;
    try{s=sample('pm-'+kind+n,{g:Math.min(1,K[0]*k*(o.g||1)),rate,at});}finally{AUB=b;}if(!s){N.disconnect();return null;}
    if(sz>1.5&&(kind==='roar'||kind==='death')){AUB=N;try{sample('bass-rumble-short',{g:.4*k,rate:.8,at:at+.12*sz});}finally{AUB=b;}}
    setTimeout(()=>{try{F.disconnect();N.disconnect();}catch(e){}},(at+s.s.buffer.duration/rate+1.5)*1000);return s;});}catch(e){return 0;}
  if(!S)return 0;const len=S.s.buffer.duration/rate;PV.last[kind]=V['l'+kind]=n;PV.gate[kind]=t+K[4];V[kind]=t+at+K[3];
  if(!step){if(V.cur&&!at&&t<V.end)pvStop(V.cur,t);const c={S,end:t+at+len,v:K[2]+k};L.push(c);if(!at||!(t<V.end)){V.cur=c;V.end=c.end;V.len=len;V.rank=K[2];V.kind=kind;}}
  if(PV.rec)PV.rec.push({t:+performance.now().toFixed(0),kind,n,rate:+rate.toFixed(2),g:+(K[0]*k*(o.g||1)).toFixed(3),d:+d.toFixed(1),pan:+(x/h).toFixed(2),wall,len:+len.toFixed(2),mode:m.mode||m.st||''});
  return at+len;}
function pvStop(c,t){try{const g=c.S.v.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.07);c.S.s.stop(t+.09);}catch(e){}}
/* is it saying something right now? 0..1 = how far it is with it, -1 = no */
function pvBusy(m){const V=m&&m.vox;if(!V||!V.cur||!actx)return -1;const k=1-(V.end-actx.currentTime)/V.len;return k>=0&&k<1?k:-1;}
/* ---- what they say of their own accord ---- eight times a second, only those near you */
PV.life=dt=>{if((PV.lt=(PV.lt||0)-dt)>0)return;PV.lt=.125;const now=performance.now()/1000;for(const E of MZ.mons){if(E.dead||E.mute)continue;const m0=E.vm,m=E.mode;E.vm=m;if(E.near>34)continue;const hunt=m==='chase'||m==='attack'||m==='jump'||m==='sting';
   if(hunt){if(m0==='wander'||m0==='idle'||m0==='drop'||m0==='fall'){/* it has seen you: the first of a pack roars (13zx-maze, E.zr) or screeches, the others answer with less */E.vt=now+2.5+2.5*Math.random();if(!E.zr&&!purpleVoice('screech',E))purpleVoice(Math.random()<.5?'hiss':'click',E);}
     else if(m==='attack'&&m0!=='attack')purpleVoice('snarl',E);
     else if(m==='chase'&&now>(E.vt||0)){E.vt=now+2.8+3.6*Math.random();const r=Math.random();purpleVoice(E.near>11&&r<.35?'screech':r<.62?'growl':r<.82?'hiss':'click',E,{g:.9});}}
   else if(E.near<20&&now>(E.vt||0)){if(E.vt==null){E.vt=now+4*Math.random();continue;}E.vt=now+4.5+6*Math.random();if(!E.za&&!E.den&&(!E.role||E.role==='prowl')){const r=Math.random();purpleVoice(r<.34?'sniff':r<.66?'click':r<.86?'breath':'growl',E,{g:.8});}}}};
{const t0=mazeTick;mazeTick=function(dt){t0(dt);if(MZ.on&&fp&&MZ.mons.length)safe(PV.life,dt);};}
/* ---- mini bosses (13h10*) ---- MBS.cry(B,kind,g,r): g as loud as .7, r higher or lower; now:1 whatever it was saying. A function, not a const: 13h10* stand before this file */
function pvCry(B,k,g=.7,r=1,now){return purpleVoice(k,B,{g:g/.7,r:Math.pow(r,.6),force:now,far:Math.max(42,PV.K[k][1]*1.3)});}
/* ---- the Red Monster (13i) ---- his own voice, rm-*: a mountain; k roar hurt yawn laugh. Heard all over his hall */
function redVoice(k,g=1){const n=k==='hurt'?3:k==='roar'?2:1,V=redVoice,i=V[k]=n<2?1:1+((V[k]||0)+Math.floor(Math.random()*(n-1)))%n,t=performance.now();if(V.s&&V.till>t&&k!=='laugh')try{pvStop({S:V.s},actx.currentTime);}catch(e){}
  try{const s=busIn('foe',()=>sample('rm-'+k+i,{g:.76*g,rate:.94+.10*Math.random()}));if(k==='roar')busIn('foe',()=>sample('bass-rumble-short',{g:.7*g}));if(s&&k!=='laugh'){V.s=s;V.till=t+s.s.buffer.duration*1000;}}catch(e){}}
