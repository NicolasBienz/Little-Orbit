/* ---------- the jukebox (the user's model, blender/jukebox: cleaned texture, closed back, a 'Screen' quad) ----------
   Its screen is a song-select card drawn on a canvas (jbDraw): six songs in two columns, the chosen one lit, and what's
   playing. Walk up and press E (jbNear in fpInteract): it picks the next song and plays it, a little tune on a synth
   (lead, bass and a soft drum through the jukebox's own warm filter), the screen showing it as playing. rec.song saves the pick.
   Its neon tubes glow (a shader mask on the pastel, bright texels). */
var JB_SONGS=[
  {t:'Moon Hop Shuffle',a:'The Orbiteers',bpm:132,k:0,n:'0 4 7 12 7 4 0 4 5 9 12 9 7 . 7 .'},
  {t:'Rocket Sock Hop',a:'Little & the Comets',bpm:150,k:2,n:'0 0 7 7 9 9 7 . 5 5 4 4 2 2 0 .'},
  {t:'Stardust Swing',a:'Pip Quartet',bpm:116,k:-3,n:'0 3 7 10 12 10 7 3 5 8 12 15 14 . 12 .'},
  {t:'Roadrunner Boogie',a:'Ostrich Express',bpm:144,k:5,n:'0 . 0 3 5 . 5 7 10 7 5 3 0 . -2 .'},
  {t:'Ink & Moonlight',a:'Inkwell Strings',bpm:96,k:-5,n:'7 . 5 4 2 . 0 . 4 5 7 . 9 7 4 .'},
  {t:'Neon City Twist',a:'Corner Store Cats',bpm:160,k:1,n:'0 12 0 10 0 7 0 5 3 5 7 10 12 . 12 .'}];
var JB={cv:new Map(),play:null};
function jbScreen(rec){let c=JB.cv.get(rec);if(!c){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.flipY=false;   /* glTF texture coordinates run top down */
    c={cv,t,m:new THREE.MeshBasicMaterial({map:t,toneMapped:false})};c.m.color.setScalar(1.15);JB.cv.set(rec,c);}jbDraw(rec,c);return c;}
function jbDraw(rec,c){const x=c.cv.getContext('2d'),W=512,H=256,sel=rec.song|0,pl=JB.play&&JB.play.rec===rec,ph=performance.now()/1000;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d1037');g.addColorStop(1,'#0a0716');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalAlpha=.07;x.fillStyle='#fff';for(let y=0;y<H;y+=4)x.fillRect(0,y,W,1);x.globalAlpha=1;
  /* header */x.fillStyle='#ffcf4a';x.font='700 24px Fredoka,system-ui';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff9a1a';x.shadowBlur=10;x.fillText('♪  SELECT A SONG  ♪',W/2,24);x.shadowBlur=0;
  x.strokeStyle='#ff5aa8';x.lineWidth=2;x.beginPath();x.moveTo(20,44);x.lineTo(W-20,44);x.stroke();
  /* the title strips: two columns of three, like the cards in a real jukebox */
  JB_SONGS.forEach((s,i)=>{const col=i%2,row=i/2|0,X=16+col*244,Y=54+row*52,on=i===sel;
    x.fillStyle=on?'#ffcf4a':'#f4ead2';x.beginPath();x.roundRect(X,Y,236,44,7);x.fill();x.strokeStyle=on?'#ff5aa8':'#8a2a2a';x.lineWidth=on?3:2;x.stroke();
    x.fillStyle=on?'#c2185b':'#a32424';x.beginPath();x.roundRect(X+6,Y+8,34,28,5);x.fill();x.fillStyle='#fff';x.font='700 15px Fredoka,system-ui';x.textAlign='center';x.fillText((col?'B':'A')+(row+1),X+23,Y+23);
    x.textAlign='left';x.fillStyle='#1a1222';x.font='600 16px Fredoka,system-ui';x.fillText(s.t,X+48,Y+16);x.fillStyle='#5a4a5a';x.font='500 12px Fredoka,system-ui';x.fillText(s.a,X+48,Y+33);
    if(on&&pl){const b=x.createLinearGradient(X+196,0,X+230,0);for(let k=0;k<4;k++){const h=6+10*Math.abs(Math.sin(ph*6+k*1.7));x.fillStyle='#c2185b';x.fillRect(X+200+k*7,Y+30-h,5,h);}}});
  /* now playing / press E */x.textAlign='center';x.font='600 15px Fredoka,system-ui';
  if(pl){x.fillStyle='#7af0ff';x.shadowColor='#19f0ff';x.shadowBlur=8;x.fillText(`▶  NOW PLAYING · ${JB_SONGS[sel].t.toUpperCase()}`,W/2,H-16);x.shadowBlur=0;}
  else{x.fillStyle='#d6c9ef';x.fillText('Right click to pick the next song and play it',W/2,H-16);}
  c.t.needsUpdate=true;}
/* the model: a real jukebox is about 1.55 m tall; its texture with glowing tubes, its screen our canvas, an ink outline */
var JB_MAT=null;
function jbMat(src){if(JB_MAT)return JB_MAT;const m=new THREE.MeshStandardMaterial({map:src.map,roughness:.42,metalness:.15});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
     /* the neon tubes: bright pastel colours (not the white chrome, not the deep red trim or wood) */
     float tube=smoothstep(.45,.62,mx)*smoothstep(.12,.22,mx-mn)*smoothstep(.12,.22,mn);totalEmissiveRadiance+=c*tube*.45;}`);};
  m.customProgramCacheKey=()=>'jukebox';JB_MAT=m;return m;}
function jbMake(rec){const G=new THREE.Group(),g=new THREE.Group();g.scale.setScalar(1.55);G.add(g);
  useModel('jukebox',M=>{const c=M.clone(true);c.traverse(o=>{if(!o.isMesh)return;if(/Screen/.test(o.name)||/Screen/.test(o.material?.name||''))o.material=rec?jbScreen(rec).m:jbScreen({song:0}).m;else o.material=jbMat(o.material);});
    g.add(c);inkOut(c);c.traverse(o=>{if(o.isMesh&&/Screen/.test(o.name))o.children.forEach(k=>k.visible=false);});});   /* the screen gets no outline */
  return G;}
function jbNear(){if(!fp||!state)return null;const me=fp.p.clone().multiplyScalar(R+fp.y);let best=null,bd=1.8;
  for(const[k,rec]of kindOf('jukebox'))if(rec.type==='jukebox'&&!rec.bp){const o=objs.items.get(k);if(!o)continue;const d=o.getWorldPosition(new V3()).distanceTo(me);if(d<bd){bd=d;best=k;}}return best;}
/* E: the next song, and play it. The music: square-wave lead with a little vibrato, a triangle bass on the beat, a soft noise
   snare on the off-beats, all through a low-pass (an old speaker cabinet) and a short room echo; two times round the tune */
function jbPick(k){const rec=state.items[k];if(!rec)return;rec.song=((rec.song|0)+1)%JB_SONGS.length;try{changed();}catch(e){}jbPlay(rec);
  toast(`🎵 ${JB_SONGS[rec.song].t} · ${JB_SONGS[rec.song].a}`);}
function jbStop(){const P=JB.play;if(!P)return;JB.play=null;try{const t=P.A.currentTime;P.out.gain.setTargetAtTime(0,t,.08);setTimeout(()=>{try{P.out.disconnect();}catch(e){}},600);}catch(e){}if(JB.cv.get(P.rec))jbDraw(P.rec,JB.cv.get(P.rec));}
/* JB.skip = seconds of it that are over already (13zy-co-5use) · a song's notes into `lp`, reps times over; gives back when it's over. The car's radio (13zy-car-sound) plays them too */
function jbNotes(A,s,lp,reps){const beat=60/s.bpm/2,notes=s.n.split(' '),t0=A.currentTime+.12-(JB.skip||0);
  const hz=n=>261.63*Math.pow(2,(n+s.k)/12),len=notes.length*beat;
  const voice=(type,f,t,d,g,vib)=>{const o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.value=f;if(vib){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=5.5;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05);}
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.setTargetAtTime(g*.6,t+.03,.08);v.gain.setTargetAtTime(0,t+d*.9,.03);o.connect(v);v.connect(lp);o.start(t);o.stop(t+d+.2);};
  const nb=A.createBuffer(1,A.sampleRate*.2,A.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*Math.pow(1-i/nd.length,3);
  for(let r=0;r<reps;r++)notes.forEach((n,i)=>{const t=t0+r*len+i*beat;if(t<A.currentTime)return;
    if(n!=='.'){let d=beat;for(let j=i+1;j<notes.length&&notes[j]==='.';j++)d+=beat;voice('square',hz(+n),t,d*.95,.07,true);voice('triangle',hz(+n)*2,t,d*.5,.025);}
    if(i%2===0)voice('triangle',hz(i%4===0?0:7)/2,t,beat*1.6,.16);
    if(i%4===2){const b=A.createBufferSource();b.buffer=nb;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=.8;const v=A.createGain();v.gain.value=.12;b.connect(f);f.connect(v);v.connect(lp);b.start(t);}});
  return t0+reps*len+.3;}
function jbPlay(rec){jbStop();const A=audio();if(!A||!SET.vol)return;
  const out=A.createGain();out.gain.value=.9;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.7;lp.connect(out);out.connect(musGain);
  const dl=A.createDelay();dl.delayTime.value=.11;const fb=A.createGain();fb.gain.value=.22;lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
  const end=jbNotes(A,JB_SONGS[rec.song|0],lp,2);
  JB.play={rec,A,out,end,t0:end-.3-2*JB_SONGS[rec.song|0].n.split(' ').length*30/JB_SONGS[rec.song|0].bpm/* when its first note sounds (13zx-led) */};const c=JB.cv.get(rec);if(c)jbDraw(rec,c);}
/* keep the playing screen's little level bars moving; end of the song */
function jbTick(){const P=JB.play;if(!P)return;if(P.A.currentTime>P.end){jbStop();return;}const c=JB.cv.get(P.rec);if(c&&(JB.f=(JB.f||0)+1)%3===0)jbDraw(P.rec,c);
  /* walk away and it fades */if(fp&&state){const k=Object.keys(state.items).find(kk=>state.items[kk]===P.rec),o=k&&objs.items.get(k);if(!o){jbStop();return;}
    const d=o.getWorldPosition(new V3()).distanceTo(fp.p.clone().multiplyScalar(R+fp.y));P.out.gain.setTargetAtTime(Math.max(0,Math.min(.9,.9*(1-(d-3)/14))),P.A.currentTime,.1);}}
