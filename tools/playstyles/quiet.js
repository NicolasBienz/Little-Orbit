/* quiet.js: BL(1) draws nothing, QUIET(1) takes the page's blurs, films and the picture itself out of the way: with several test browsers on one machine a step is then about 100 times faster (the browser put the page together in software for every step).
   Clicks still land. BL(0);QUIET(0) before a picture. */
window.RR=window.RR||renderer.render;window.CR=window.CR||composer.render;window.BL=on=>{renderer.render=on?()=>camera.updateMatrixWorld():RR;composer.render=on?()=>{}:CR;BL.on=on;return on;};
/* the belt of the build menu has a renderer of its own; drawn in software it held up everything for minutes */if(!BL.t)BL.t=setInterval(()=>{const r=typeof BELT!=='undefined'&&BELT&&BELT.G&&(BELT.G.r||BELT.G.ren);if(!r||r.isObject3D)return;r._r=r._r||r.render;r.render=BL.on?(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();}:r._r;},300);

window.QUIET=on=>{let s=document.getElementById('qst');if(!s){s=document.createElement('style');s.id='qst';document.head.appendChild(s);}s.textContent=on?'*,*::before,*::after{animation:none!important;transition:none!important;backdrop-filter:none!important;filter:none!important}canvas{opacity:0!important}':'';return on;};BL(1);QUIET(1);'quiet'
