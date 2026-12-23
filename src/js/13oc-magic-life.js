/* ---------- what goes on on Lumbra from frame to frame (13oc) ---------- */
var CIN={on:false};
function magLife(dt,t){const cp=camera.position;for(const o of MAG.prop){const v=o.position.distanceTo(cp)<(o.userData.far||60);if(o.visible!==v)o.visible=v;}for(const f of MAG.anim)f(t,dt);magWildTick(dt);magPlatTick(t,dt);magTowTick(t,dt);magActTick(dt,t);magFoeTick(dt,t);}
/* sounds, until they're made (13ob) */
function magSnd(n,o){}
