/* LOOKAT([gi,gj],[gi,gj,y]): Little stands on the test lot (lot.js) at the first point, in first person, his crosshair on the second */
window.LOOKAT=(a,b,l=0)=>{const F=LF.get('tst'),p=lp(F,a[0],a[1],0),t=lp(F,b[0],b[1],b[2]||0),u=p.clone().normalize();fp.p.copy(u);fp.y=null;fp.lp=null;fp.vy=0;fp.tp=false;if(l)fp.l=l;const d=t.clone().sub(p);fp.f.copy(d.addScaledVector(u,-d.dot(u)).normalize());
  STEP(3,.03);for(let i=0;i<4;i++){const e=camera.position,v=t.clone().sub(e),U=e.clone().normalize(),h=v.dot(U),w=v.clone().addScaledVector(U,-h);fp.f.copy(w.clone().normalize());fp.pitch=Math.atan2(h,w.length());STEP(2,.03);}aimCenter();const x=labCropAt();return x&&x.rec?x.rec.type:null;};
"LOOKAT"
