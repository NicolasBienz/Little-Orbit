/* ---------- main menu soundtrack: a waltz for solo flute, harp, strings and glockenspiel (sounds/music-menu-flute.mp3, rendered by
   tools/music/menu_flute.py from the CC0 VSCO 2 orchestral samples). Plays, looped, while the title menu is up (its sub-screens too),
   fades in and out, goes through the music volume (musGain). Browsers only allow sound after a click or key press, so it starts then. ---------- */
var MMUS={src:null,g:null,on:false};const MMUS_LOOP=36*3*60/84,MMUS_VOL=.55;
function mmusWant(){return !!(typeof intro!=='undefined'&&intro&&intro.menu&&SET.vol);}
function mmusTick(){const want=mmusWant();const A=actx;if(!A||A.state!=='running'){if(want&&!A)return;if(!A)return;}
  if(want&&!MMUS.on){const b=mmusGet();if(!b)return;/* still decoding */
    const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=true;s.loopStart=0;s.loopEnd=Math.min(MMUS_LOOP,b.duration);g.gain.value=0;s.connect(g).connect(musGain);
    const t=A.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(MMUS_VOL,t+2.5);s.start(t);MMUS.src=s;MMUS.g=g;MMUS.on=true;}
  else if(!want&&MMUS.on){const t=A.currentTime,s=MMUS.src,g=MMUS.g;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+2.2);try{s.stop(t+2.3);}catch(e){}MMUS.on=false;MMUS.src=MMUS.g=null;MMUS.end=t+20;}
  /* 30 MB unpacked: let go once he plays */else if(!want&&MMUS.end&&A.currentTime>MMUS.end){MMUS.end=0;delete SMP.buf['music-menu-flute'];delete SMP.wait['music-menu-flute'];}}
setInterval(()=>{try{mmusTick();}catch(e){}},200);
/* the first click or key press on the title creates the audio context, so the music can begin right away */
/* its file (1.2 MB) lets the models go first that Play waits for (02): on a slow line it starts a few seconds later instead of holding you up */
var mmusOk=false;function mmusGet(){if(!mmusOk){if(window.modelsPending||typeof PLAY_M==='undefined'||!PLAY_M.every(n=>MODEL[n]))return null;mmusOk=true;}return smpLoad('music-menu-flute');}
addEventListener('pointerdown',()=>{if(mmusWant()){try{audio();actx&&actx.resume&&actx.resume();mmusGet();}catch(e){}}},{capture:true});
addEventListener('keydown',()=>{if(mmusWant()){try{audio();actx&&actx.resume&&actx.resume();mmusGet();}catch(e){}}},{capture:true});
/* the menu rocket's engine, quiet, under the music: a low background rumble while it cruises on the title screen, a little
   stronger while it comes down to land after Play; it dies away once you're on the ground. Take-off keeps its own (12) */
var MENG={on:false};
function mengTick(){const I=typeof intro!=='undefined'?intro:null,A=actx;if(!A||A.state!=='running'||!SET.vol)return;
  const lvl=I&&!I.takeoff&&(I.menu?.22:I.land?(I.pw>.03?.2+.6*I.pw:0)/* off while it turns, 12j2 */:I.flame&&I.flame.visible?.4:0);
  if(lvl){rengSet(lvl,MENG.on?.6:2.5);MENG.on=true;}else if(MENG.on){MENG.on=false;if(!(I&&I.takeoff))rengStop(1.6);}}
setInterval(()=>{try{mengTick();}catch(e){}},250);
