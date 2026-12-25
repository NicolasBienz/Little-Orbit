(()=>{window.LAIR=k=>{MZRM.go(k);NODRAW(60,.05);const B=MBS.live.filter(b=>b.id===k).sort((a,b)=>a.dist()-b.dist())[0];window.BB=B;return B?[B.id,!!B.B,B.st,B.dist().toFixed(1)].join(' '):'none';};
window.TB=k=>{const K=MBS.kind(k);const t=[];while(!K.ok){const a=performance.now();MBS.work(k,5);t.push(performance.now()-a);}return JSON.stringify({n:t.length,max:Math.max(...t).toFixed(1),sum:t.reduce((a,b)=>a+b,0).toFixed(0),v:K.g.attributes.position.count,t:K.g.index.count/3,b:K.n});};
/* a picture of B from ang round him, dist, height */
window.BP=(a=20,d=8,h=2.4,t=2.1,f=45,w=640,hh=560)=>{const B=BB;B.place();const m=(x,y,z)=>B.wp(x,y,z);a*=Math.PI/180;return VW(B.p,m(Math.sin(a)*d,h,Math.cos(a)*d),m(0,t,0),f,w,hh);};
window.BRUN=(t,dt=1/30)=>{const r=renderer.render;renderer.render=()=>{};try{for(let i=0;i<t/dt;i++)STEP(1,dt);}finally{renderer.render=r;}return BB.st+' '+BB.an+' '+BB.at;};return 'ok';})()
;(()=>{/* film strip: act f, pictures at the times ts */
window.FS=(f,ts,o={})=>{const r=renderer.render;const T=[];f&&f();let t=0;const cv=document.createElement('canvas'),w=o.w||320,h=o.h||300,cols=o.cols||6;cv.width=w*cols;cv.height=h*Math.ceil(ts.length/cols);const c=cv.getContext('2d'),dt=1/60;const a=(o.a??35)*Math.PI/180;let d0=null;
 ts.forEach((q,i)=>{renderer.render=()=>{};while(t<q-1e-6){STEP(1,dt);t+=dt;}renderer.render=r;const B=BB;B.place();const bp=B.p.clone(),bh=B.h.clone();if(!d0||o.follow)d0={p:bp,h:bh,m:B.mw.clone()};const m=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(d0.m);const D=o.d||9;
  VW(d0.p,m(Math.sin(a)*D,o.ey||2.6,Math.cos(a)*D+(o.z||0)),m(0,o.ty||2,o.z||0),o.f||50,w,h);c.drawImage(renderer.domElement,0,0,w,h,(i%cols)*w,Math.floor(i/cols)*h,w,h);c.fillStyle='#fff';c.font='16px sans-serif';c.fillText(q.toFixed(2)+' '+(B.an||'')+' '+B.st+' hp'+Math.round(profile.hp),(i%cols)*w+6,Math.floor(i/cols)*h+18);});return cv.toDataURL('image/jpeg',.88);};
})()
;(()=>{window.ATK_=d=>{const B=BB;B.jp=null;B.y=0;B.mv=null;B.sit=0;B.p.copy(B.c).addScaledVector(B.f0,-3/R).normalize();B.h.copy(B.f0).addScaledVector(B.p,-B.f0.dot(B.p)).normalize();for(const F of B.F.concat(B.H))F.w=null,F.t=1;if(B.lm)B.lm.b=[0,0];B.st='fight';B.A=null;B.cd=99;B.P.set(B.D.base(B));fp.p.copy(B.p).addScaledVector(B.h,d/R).normalize();TPME(fp.p,{at:B.mid()});profile.hp=hpMax();for(let i=0;i<20;i++)B.tick(.03);};
window.SEQ=(a,b,n)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)).toFixed(3));})()
;(()=>{MBS.king.stun=B=>B.stun(3);MBS.king.die=B=>{B.hp=0;B.fall(B.h.clone().negate());};MBS.king.flinch=B=>B.D.flinch(B,B.h);MBS.king.walk=B=>{B.cd=99;};})()
