/* PPS(def, poses, cols, w, h, o): a sheet of poses. pose: [name, fn(T,P), camera yaw, frames, dist] */
(()=>{window.PPS=(key,poses,cols=4,w=430,h=560,o={})=>{const def=typeof key==='string'?(FOLK[key]||(typeof FOES!=='undefined'&&FOES[key])):key;SHEET(cols,Math.ceil(poses.length/cols),w,h);const base=o.at||[0,-9.5],site=o.site||'villa';
 for(const[name,f,yaw=0,n=60,dist=null,up=null,ey=null]of poses){const P=new Pup(def,{k:o.k||1,seed:3,...(o.o||{})});const d=magP(site,...base),F=magFrame(site).z.clone().multiplyScalar(-1);P.place(d,magH(d)+(up||0),F);scene.add(P.g);for(let i=0;i<n;i++){P.rest(P.T);if(def.idle)def.idle(P,P.t);if(f)f(P.T,P,P.t);P.step(1/30);}
  const D=(dist||def.h*2.1)*(o.k||1),uu=d.clone(),z=F.clone().addScaledVector(uu,-F.dot(uu)).normalize(),x=new V3().crossVectors(uu,z);const c=P.g.position.clone().addScaledVector(uu,(ey??def.h*.52)*(o.k||1)),e=c.clone().addScaledVector(z,Math.cos(yaw)*D).addScaledVector(x,Math.sin(yaw)*D).addScaledVector(uu,D*.10);
  PUTC(W3(e,c,w,h,34),name);scene.remove(P.g);}
 return SOUT();};return 'pps';})()
