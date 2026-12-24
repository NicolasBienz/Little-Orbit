/* the bot climbs for secs seconds; every k'th frame a picture from behind and above the player; the sheet is in window.BSH */
(()=>{window.BCLIMB=(secs=20,k=30,o={})=>{BGO();$('menuWrap').hidden=true;BFIGHT(o.t||10);const w=o.w||400,h=o.h||260;window.BLOG=[];
 const shot=()=>{const m=bhMe(),f=fp.f.clone();const fx=f.dot(BOSS.X),fz=f.dot(BOSS.F),l=Math.hypot(fx,fz)||1;const d=o.fp?0:o.d||6.5;const e=[m.x-fx/l*d,m.z-fz/l*d,m.y+(o.fp?1.7:3.2)],t=[m.x+fx/l*(o.fp?6:2),m.z+fz/l*(o.fp?6:2),m.y+(o.fp?1.9:1.1)];return BPIC(e,t,o.f||66,w,h,1);};
 const r=BBOT(secs,{god:1,film:k,shot,dt:1/30});window.BN=window.BT.length;return r;};window.BGET=i=>window.BT[i];return'ok';})()
