/* He and his echo: what this player sends comes back to him late and with holes, as another player who stands 2 m beside him (13zy-co-4people).
   In the test browser (tools/items/README.md), once a page:  r.sh file tools/headless/vclock.js · plock.js · pt.js · tools/worlds/go.js · tools/items/lot.js · then this file.
     ECHO.on({lag:70,jit:40,loss:.08,side:2})   starts it (ms, ms, share, metres)      ECHO.off()
     ECHO.film(what,[t0,t1,...],{ang,up,dist,at,fov,w,h,dt,tail})   what() starts something (keys, functions); at those seconds a picture of him and, when the echo shows the same moment, one of the echo → {me:[canvas],it:[canvas]}
     ECHO.sheet([[label,film],...],{cols}) → jpeg (data URL): left he, right his echo      ECHO.st = {...}  is laid over what his own figure is animated with (poses that take long to get to)
     ECHO.info() bytes a row, rows a second, worst, how far the echo is off      ECHO.diff(film) → how different the pairs are (0 = the same)
   tools/friends/poses.py goes through all the poses and makes the sheets. */
(()=>{const V=THREE.Vector3,Q=THREE.Quaternion;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
const M=window.ECHO={o:{lag:70,jit:40,loss:.08,side:2,id:'1'},q:[],sz:[],n:0,lost:0,t0:0,st:null,ax:null,big:0,bigs:''};
/* the whole of him turned about the planet's middle: `side` metres to a fixed side */
M.rot=()=>new Q().setFromAxisAngle(M.ax,M.o.side/R);
M.turn=r=>{if(r.length<9)return r;const q=M.rot(),d=new V(r[1],r[2],r[3]).applyQuaternion(q),k=new Q(r[5],r[6],r[7],r[8]).premultiply(q);/* the ground there may be higher */const h=v=>groundH(v.clone().normalize());return[r[0],...[d.x,d.y,d.z].map(Math.round),r[4]+Math.round((h(d)-h(new V(r[1],r[2],r[3])))*1e3),...[k.x,k.y,k.z,k.w].map(Math.round),...r.slice(9)];};
M.on=(o={})=>{Object.assign(M.o,o);M.side();M.q=[];M.sz=[];M.n=M.lost=M.big=0;M.t0=performance.now();sd=7;COP.now=()=>performance.now();COP.on(false);COP.on(true);M.on1=1;M.look();COP.out=r=>{const s=JSON.stringify(r);M.n++;M.sz.push(s.length);if(s.length>M.big){M.big=s.length;M.bigs=s;}M.last=s;if(rnd()<M.o.loss){M.lost++;return;}M.q.push({at:performance.now()+M.o.lag+rnd()*M.o.jit,s});};return'the echo is on';};
/* which side: to the right of where he looks now */
M.side=()=>{const r=new V().crossVectors(fp.f,fp.p).normalize();M.ax=new V().crossVectors(fp.p,r).normalize();};
M.look=()=>{const l=JSON.parse(JSON.stringify(COP.myLook()));M.lk=l;COP.look(M.o.id,l);COP.name(M.o.id,'Echo');};
M.off=()=>{M.on1=0;COP.on(false);COP.out=null;return'off';};
/* a changed look goes by itself, as CO.looked() does it */M.lt=0;M.pump=()=>{const t=performance.now();if(t-M.lt>500&&M.on1){M.lt=t;const j=JSON.stringify(COP.myLook());if(j!==M.lj){M.lj=j;M.look();}}M.q.sort((a,b)=>a.at-b.at);while(M.q.length&&M.q[0].at<=t)COP.take(M.o.id,M.turn(JSON.parse(M.q.shift().s)));};
{const z=zenSt;zenSt=function(st){const r=z.apply(this,arguments);if(M.st)Object.assign(r,typeof M.st==='function'?M.st(r):M.st);return r;};}
{const s=STEP;window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){M.pump();if(typeof CO==='undefined'||!CO.role)safe(COP.tick,dt);s(1,dt);}};}
M.x=()=>COP.P.get(M.o.id);
/* a picture of one of them from the same side: ang from his front (0) to his left (1.57), up m, dist m, at m */
const shot=(p,q,o,hide)=>{const W=o.w||230,H=o.h||300,u=p.clone().normalize(),f=new V(0,0,1).applyQuaternion(q);f.addScaledVector(u,-f.dot(u)).normalize();const r=new V().crossVectors(u,f),a=o.ang??.6,e=p.clone().addScaledVector(f,Math.cos(a)*(o.dist||3)).addScaledVector(r,Math.sin(a)*(o.dist||3)).addScaledVector(u,o.up??1.3),t=p.clone().addScaledVector(u,o.at??.85);
  const C=camera,vo=C.view?{...C.view}:null;if(vo)C.clearViewOffset();/* the bag slides the picture aside */const k={p:C.position.clone(),q:C.quaternion.clone(),u:C.up.clone(),f:C.fov,a:C.aspect,n:C.near};C.position.copy(e);C.up.copy(u);C.lookAt(t);C.fov=o.fov||38;C.aspect=W/H;C.near=.05;C.updateProjectionMatrix();C.updateMatrixWorld(true);const hv=hide.map(g=>g.visible);hide.forEach(g=>g.visible=false);
  /* every time: a frame puts the window's own size back for a moment */renderer.setPixelRatio(1);renderer.setSize(W,H,false);composer.setPixelRatio(1);composer.setSize(W,H);const vm=vmCam.children.map(g=>g.visible);vmCam.children.forEach(g=>g.visible=false);composer.render();vmCam.children.forEach((g,i)=>g.visible=vm[i]);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(renderer.domElement,0,0,W,H);hide.forEach((g,i)=>g.visible=hv[i]);C.position.copy(k.p);C.quaternion.copy(k.q);C.up.copy(k.u);C.fov=k.f;C.aspect=k.a;C.near=k.n;C.view=vo;C.updateProjectionMatrix();C.updateMatrixWorld(true);return cv;};
const orq=(X)=>X.g.quaternion;M.shot=shot;
/* `what` runs, he is photographed at the given seconds and the echo when its clock has come to the same moments (steps of dt) */
M.film=(what,ts,o={})=>{const dt=o.dt||1/40,me=[],it=[],rn=renderer.render;const T0=performance.now();if(what)what();const end=ts[ts.length-1]+(o.tail??.9);let i=0,j=0,n=0;const err=[];M.pos=[];
  while(n++<end/dt&&(i<ts.length||j<ts.length)){renderer.render=()=>{};try{if(o.each)o.each((performance.now()-T0)/1e3);STEP(1,dt);}finally{renderer.render=rn;}const X=M.x(),now=performance.now(),tm=now-T0;if(X&&X.g)M.pos.push([+(tm).toFixed(0),X.t==null?null:+(X.t-T0).toFixed(0)]);
    /* a row made at the start of a frame shows what the frame before drew */if(i<ts.length&&tm>=ts[i]*1e3-dt*500){me[i]=shot(avatar.position,avatar.quaternion,o,X?[X.g]:[]);i++;}
    if(j<ts.length&&X&&X.t!=null&&X.t-T0>=ts[j]*1e3+dt*500){it[j]=X.T?shot(X.g.position,X.g.quaternion,o,[avatar]):null;j++;}}
  return{me,it,err};};
M.sheet=(L,o={})=>{const W=o.w||230,H=o.h||300,cols=o.cols||3,C=[];for(const[l,f]of L)f.me.forEach((m,i)=>C.push([l+(f.me.length>1?' '+(i+1):''),m,f.it[i]]));const rows=Math.ceil(C.length/cols),cv=document.createElement('canvas');cv.width=cols*(2*W+10);cv.height=rows*(H+22);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.font='14px sans-serif';
  C.forEach(([l,a,b],i)=>{const X=(i%cols)*(2*W+10),Y=Math.floor(i/cols)*(H+22);x.fillStyle='#000';x.fillText(l+'   he | the other',X+4,Y+15);if(a)x.drawImage(a,X,Y+20,W,H);if(b)x.drawImage(b,X+W+2,Y+20,W,H);else{x.fillStyle='#c00';x.fillText('nobody',X+W+20,Y+H/2);}});return cv.toDataURL('image/jpeg',.88);};
/* 0 = the same picture; about .02 to .05 = the ground differs, more: look at it */
M.diff=f=>f.me.map((a,i)=>{const b=f.it[i];if(!a||!b)return null;const w=a.width,h=a.height,A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;let s=0;for(let k=0;k<A.length;k+=4)s+=Math.abs(A[k]-B[k])+Math.abs(A[k+1]-B[k+1])+Math.abs(A[k+2]-B[k+2]);return+(s/(A.length/4*765)).toFixed(4);});
M.info=()=>{const s=[...M.sz].sort((a,b)=>a-b),X=M.x();return JSON.stringify({rows:M.n,lost:M.lost,perSec:+(M.n/((performance.now()-M.t0)/1e3)).toFixed(1),median:s[s.length>>1],p95:s[Math.floor(s.length*.95)],max:M.big,dl:X&&+X.dl.toFixed(0),late:X&&+X.late.toFixed(0),buf:X&&X.buf.length});};
return'ECHO on off film sheet diff info';})()
