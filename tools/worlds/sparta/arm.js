/* pictures of the Armory: ARP([x,y,z] eye,[x,y,z] looking at,fov) in the place's own metres (header of 13f9d) → data url; ASTAND(x,z,yaw degrees, 0 = looks at -z) puts the player there */
window.ARP=(e,t,f=60,w=1100,h=620)=>{const v=q=>wzAt(ARM.P.d,ARM.P.h,-q[0],q[2]).multiplyScalar(R+q[1]);return VW(ARM.P.d,v(e),v(t),f,w,h);};
window.ASTAND=(x,z,yaw=0,pitch=0)=>{const P=ARM.P,u=wzAt(P.d,P.h,-x,z),f=P.h.clone().addScaledVector(u,-P.h.dot(u)).normalize().applyAxisAngle(u,Math.PI+yaw*Math.PI/180);TPME(u);fp.f.copy(f);fp.pitch=pitch;camera.position.copy(u).multiplyScalar(R+1.6);camera.up.copy(u);STEP(6,.03);return[x,z,camera.position.x];};
window.nr=f=>{const r=renderer.render;renderer.render=()=>camera.updateMatrixWorld();try{return f();}finally{renderer.render=r;}};
'ARP ASTAND nr';
