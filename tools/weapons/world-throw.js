/* A stroke filmed in the world you're on, with the enemies there (after go.js and dummy.js)
   WFILM(id,kind,{m:3,cols:8,to:1.6,side:1,dist:4.5,fp:0,ch:1,n:2,air:0})   puts the nearest enemies in front of you (m metres off, n of them side by side), plays the stroke for real, `cols` moments of it seen from the side (or fp:1 through his eyes) */
window.WFILM=async(id,kind,o={})=>{const cols=o.cols||8,w=o.w||340,h=o.h||250,cv=document.createElement('canvas'),rows=Math.ceil(cols/4);cv.width=w*4;cv.height=h*rows;const x=cv.getContext('2d');
 const off=f=>{const r=renderer.render;renderer.render=()=>{};try{return f();}finally{renderer.render=r;}},st=(dt=1/60)=>{NEED.st=staMax();profile.hp=hpMax();STEP(1,dt);};
 HOLD(id);SWH.on=false;WPN.A=null;fp.tp=!o.fp;off(()=>{for(let i=0;i<25;i++)st(.03);});
 const up=fp.p.clone().normalize(),f=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=f.clone().cross(up);
 const L=ENEMIES.map(E=>E.E||E.grp||E).filter((E,i,a)=>a.indexOf(E)===i&&E.p&&!E.dead).slice(0,o.n||2);const place=()=>L.forEach((E,i)=>{E.p.copy(up).addScaledVector(f,((o.m||3)+i*.5)/R).addScaledVector(rt,(i-(L.length-1)/2)*1.4/R).normalize();if(E.h)E.h.copy(f).negate();});place();
 off(()=>{for(let i=0;i<4;i++){st(.016);place();}});if(o.air){fp.vy=4.5;off(()=>{for(let i=0;i<12;i++)st();});}
 WPN.start(kind,{ch:o.ch??1});const A=WPN.A;if(!A)return'no stroke';const T=o.to||1,t0=performance.now();let t=0;
 for(let i=0;i<cols;i++){const to=T*i/(cols-1);off(()=>{while(t<to-1e-4){st(1/60);t+=1/60;}});const c=WPN.chest().clone();if(!o.fp){const e=c.clone().addScaledVector(f,(o.fw??1.6)).addScaledVector(rt,(o.side||1)*(o.dist||4.5)).addScaledVector(up,o.y??.9),q=c.clone().addScaledVector(f,(o.fw??1.6));camera.position.copy(e);camera.up.copy(up);camera.lookAt(q);camera.updateMatrixWorld(true);if(WPN.zapAgain)WPN.zapAgain();window.VWME=1;const u=await VW(null,e,q,o.fov||50,w,h);window.VWME=0;const im=new Image();im.src=u;await im.decode();x.drawImage(im,(i%4)*w,Math.floor(i/4)*h,w,h);}
   else{const u=await VME(o.fov||75);const im=new Image();im.src=u;await im.decode();x.drawImage(im,(i%4)*w,Math.floor(i/4)*h,w,h);}x.fillStyle='#fff';x.font='bold 14px sans-serif';x.fillText(to.toFixed(2)+(L.length?' hp '+L.map(E=>(+E.hp).toFixed(1)):''),(i%4)*w+6,Math.floor(i/4)*h+16);}
 return cv.toDataURL('image/jpeg',.9);};
'WFILM'
