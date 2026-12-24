(()=>{/* FAST(1): frames without drawing, but with everything in its place, so the mouse finds things; FAST(0): draws again */
window.FAST=on=>{if(on&&!window.__rr){window.__rr=renderer.render;renderer.render=(s,c)=>{s.updateMatrixWorld();if(c&&!c.parent)c.updateMatrixWorld();};}else if(!on&&window.__rr){renderer.render=window.__rr;window.__rr=null;}return 'fast '+!!window.__rr;};
window.PPX=(d,h=0)=>{const v=d.clone().normalize().multiplyScalar(R+h).project(camera);return[Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)];};
return FAST(1);})()
