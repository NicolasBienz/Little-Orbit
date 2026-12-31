/* ---------- friends: the host's window is covered or minimized ----------
   A window nobody sees gets no frames. His planet would stand still for everybody who is on it: no door would open, the diner's guests would freeze in the middle of a step.
   So while guests are there and he is at home, a worker's clock calls the frame (13-loop) instead: 20 a second, .05 s each, without drawing. The next one is only asked for when the last one is done, with a pause of 15 ms:
   a slow computer makes fewer, the planet is slower then, but nothing piles up.
   Nobody plays his body meanwhile: needs, stamina, breath and health stay as they are (needTick, oxPause, hurt).
   HID.on: such a frame runs right now. HID.n, HID.ms (tests): how many there were, what they took. Out with his friends in the War Zone, and on the flight there, it goes on the same way; on any other planet nothing runs, as before. */
var HID={on:0,n:0,ms:0,w:null};
{const D=.05,want=()=>{if(CO.role!=='host'||!document.hidden||!(CO.home1()||/* out together (13zy-co-9out), and on the way there */COT.T&&COT.T.ph!=='ask'&&!intro&&(flight||COT.in())))return false;for(const p of CO.P.values())if(p.in)return true;return false;};
 const SRC='let t=0;onmessage=()=>{const n=performance.now();t=Math.max(n+15,t+50);setTimeout(()=>postMessage(0),t-n);}';
 const none=()=>{};
 const go=()=>{const r0=renderer.render,t0=performance.now();HID.on=1;clock.getDelta=()=>{clock.elapsedTime+=D;return D;};renderer.render=none;
  try{frameGo();scene.updateMatrixWorld();HID.n++;}catch(e){if(!HID.err){HID.err=1;console.error('covered window',e);}}
  finally{delete clock.getDelta;const e=clock.elapsedTime;clock.getDelta();clock.elapsedTime=e;renderer.render=r0;HID.on=0;HID.ms+=performance.now()-t0;}};
 const stop=()=>{if(HID.w){HID.w.terminate();HID.w=null;}};
 const look=()=>{if(!want())return stop();if(HID.w)return;try{const u=URL.createObjectURL(new Blob([SRC],{type:'text/javascript'})),w=HID.w=new Worker(u);w.onmessage=()=>{if(HID.w!==w)return;if(!want())return stop();go();w.postMessage(0);};w.onerror=()=>{if(HID.w===w)HID.w=null;};w.postMessage(0);setTimeout(()=>URL.revokeObjectURL(u),4000);}catch(e){HID.w=null;}};
 CO.pulse.push(look);document.addEventListener('visibilitychange',look);CO.when('end',stop);
 const n0=needTick;needTick=function(dt){if(!HID.on)return n0(dt);};
 const x0=oxPause;oxPause=function(){return HID.on?true:x0.apply(this,arguments);};
 const h0=hurt;hurt=function(){return HID.on?false:h0.apply(this,arguments);};}
