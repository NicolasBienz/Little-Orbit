/* ---------- the super jump (the Red Monster's hall) ----------
   The user's wish: a special, cartoonish jump, different from the normal one; after a grab he can't do it for 10 seconds.
   In the hall he wears a coil spring under each shoe (SJ.k 0..1.. how far they are out). fp.sj (13i3) = a super jump is running; what is seen of it is all here:
   st.sj = {k springs out, m 'up'|'land'|'fail'|null, t seconds in it, v speed up / take-off speed, l spring length} goes to littleAnim, so another player's avatar only needs that.
   'up': shot out long like rubber, arms thrown up, shoes trailing on stretched springs, pedalling at the top, arms windmilling on the way down. 'land': a wide squash that wobbles out.
   While BOSS.noSJ runs the springs are gone (they fly off at the crash and roll away); a jump then = 'fail': he winds up, hops a hand's breadth, a sad boing, his head hangs.
   The springs are drawn by Little's own shader (aPart 1/2 = right, left shoe), so they stay on his soles in every pose. sjTick runs once a frame, from updateCamera. */
var SJ={k:0,kv:0,m:null,t:0,v:0,l:.03,on:0,fov:0,vy:0,loose:[],had:1,V0:9.2,lt:0,cam:0};
const SJ_LAND=.62,SJ_FAIL=1.4,SJ_N=3.2;
/* one coil, wire and plate; aSp = how far down the spring (0 sole .. 1 floor); ink = the outline shell. side: 1 right shoe, 2 left, 0 loose (on its own, 1 long) */
function sjGeo(side,ink){const P=[],N=[],I=[],A=[],C=[],w=(ink?.0150:.0112),r=.044,n=74,m=7,c0=new THREE.Color('#c9d6e2'),c1=new THREE.Color('#e0483a'),v=new THREE.Vector3(),q=new THREE.Vector3();
  const box=sjSole(side),ring=(a,rr,y,s,ww,col)=>{const b=P.length/3;for(let j=0;j<=m;j++){const f=j/m*6.2832,x=Math.cos(f),yy=Math.sin(f);v.set(Math.cos(a),0,Math.sin(a));P.push(box.x+v.x*(rr+x*ww),box.y+y+yy*ww,box.z+v.z*(rr+x*ww)*1.12);N.push(v.x*x,yy,v.z*x);A.push(s);C.push(col.r,col.g,col.b);}return b;};
  const tie=(a,b)=>{for(let j=0;j<m;j++)I.push(a+j,a+j+1,b+j,b+j,a+j+1,b+j+1);};
  let p=null;for(let i=0;i<=n;i++){const u=i/n,b=ring(u*SJ_N*6.2832+(side===2?Math.PI:0),r*(.86+.24*Math.sin(u*Math.PI)),0,u,w,c0);if(p!=null)tie(p,b);p=b;}
  /* the red foot plate below, the small cup on the sole */
  for(const[s,rr,h]of[[1,.052,.010],[0,.046,.007]]){const g=new THREE.CylinderGeometry(rr+(ink?.0045:0),rr+(ink?.0045:0),h+(ink?.009:0),22),b=P.length/3,gp=g.attributes.position,gn=g.attributes.normal;for(let i=0;i<gp.count;i++){P.push(box.x+gp.getX(i),box.y+gp.getY(i),box.z+gp.getZ(i)*1.12);N.push(gn.getX(i),gn.getY(i),gn.getZ(i));A.push(s);C.push(c1.r,c1.g,c1.b);}for(const i of g.index.array)I.push(b+i);g.dispose();}
  const g=new THREE.BufferGeometry(),nv=A.length;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aSp',new THREE.Float32BufferAttribute(A,1));
  g.setAttribute('aPart',new THREE.Float32BufferAttribute(new Float32Array(nv).fill(side),1));g.setAttribute('aSide',new THREE.Float32BufferAttribute(new Float32Array(nv).fill(side===2?1:-1),1));g.setIndex(I);return g;}
/* the middle of a shoe's sole, read off his model */
function sjSole(side){if(!side)return{x:0,y:0,z:0};const K=sjSole.c||(sjSole.c={});if(K[side])return K[side];let b=null;TOON.tplLittle.traverse(o=>{const a=o.isMesh&&o.geometry.attributes.aPart;if(!a)return;const p=o.geometry.attributes.position;b=b||[1e9,-1e9,1e9,-1e9,1e9];for(let i=0;i<a.count;i++)if(a.getX(i)===side){b[0]=Math.min(b[0],p.getX(i));b[1]=Math.max(b[1],p.getX(i));b[2]=Math.min(b[2],p.getZ(i));b[3]=Math.max(b[3],p.getZ(i));b[4]=Math.min(b[4],p.getY(i));}});
  if(!b||b[1]<b[0])return{x:side===1?-.09:.035,y:0,z:0};return K[side]={x:(b[0]+b[1])/2,y:b[4]+.004,z:(b[2]+b[3])/2};}
const SJ_VS='attribute float aSp;uniform float uSpL,uSpK;uniform vec2 uSpB;\n',SJ_BV=c=>`#include <begin_vertex>
{vec3 sC=vec3(${c.x.toFixed(4)},${c.y.toFixed(4)},${c.z.toFixed(4)});transformed=sC+(transformed-sC)*uSpK;transformed.y-=aSp*uSpL;transformed.xz+=uSpB*aSp*aSp;}
`;
function sjMat(U,X,side,ink){const m=ink?new THREE.MeshBasicMaterial({color:0x14100e,side:THREE.BackSide}):new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad,side:THREE.DoubleSide});if(ink)m.defines={FLAT_SHADED:''};const c=sjSole(side);
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U||{},X);sh.vertexShader=SJ_VS+(U?LITTLE_UNI:'')+(U?sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {'):sh.vertexShader).replace('#include <begin_vertex>',SJ_BV(c)+(U?LITTLE_GLSL:''));};m.customProgramCacheKey=()=>'sj1'+side+(ink?'i':'')+(U?'u':'');return m;}
const sjUni=()=>({uSpL:{value:.03},uSpK:{value:0},uSpB:{value:new THREE.Vector2()}});
/* on his shoes: made once an avatar */
function sjSprings(T){if(T.sjM)return T.sjM;if(!TOON.tplLittle)return null;const X=sjUni(),M=[];for(const side of[1,2])for(const ink of[1,0]){const o=new THREE.Mesh(sjGeo(side,ink),sjMat(T.U,X,side,ink));o.scale.setScalar(LITTLE.S);o.position.y=-.5*LITTLE.S;o.frustumCulled=false;o.visible=false;o.userData.noShadow=1;if(ink)o.userData.ink=1;const b=T.mov.children.find(c=>c.isMesh);if(b)o.layers.mask=b.layers.mask;T.mov.add(o);M.push(o);}return T.sjM={M,X};}
/* ---- what he does ---- */
const sjUp=new THREE.Vector3(),SJ_POLE=new THREE.Vector3(.8,-.1,-.6);
/* a hand at angle a round his shoulder (0 straight up, + forward), r arm lengths out, o sideways */
function sjHand(i,a,r,o){const s=i?1:-1;return new THREE.Vector3(-.0255+s*(.11+o),.548+Math.cos(a)*r,-.095+Math.sin(a)*r);}
function sjPose(T,dt,Q,st){const U=T.U,S=LITTLE.S,s=dvS,t=Q.t,v=Q.v,busy=!!(T.lhq||T.swC&&T.swC.k>0||T.gun&&T.gun.visible||T.useR);let k=1,sy=1,an=0,kick=0,flut=0,spr=.03,pit=0,yaw=0,ub=[0,0,0],arm=1,mouth=null,lift=0;const H=[null,null],up=new THREE.Vector3(0,.4,1);
  if(Q.m==='up'){const go=1-s(0,.09,t),rise=s(.02,.10,t)*s(.18,.75,v),top=s(.5,.18,Math.abs(v+.02)),fall=s(-.12,-.5,v),f=T.sjf=(T.sjf||0)+dt*(11+9*top);
    /* a frame or two of squash as he goes off, then long like rubber */sy=(1-.42*go)*(1+.55*rise)*(1-.10*top)*(1+.12*fall);an=.5*s(.03,.25,t);
    kick=-.42*rise+.42*top+.30*fall;flut=1.05*top*Math.sin(f)+.12*fall*Math.sin(f*.7);spr=.03+.02*top+.10*fall;pit=.62*rise+.1*top-.45*fall;ub=[-.16*rise+.10*top+.12*fall,.16*top*Math.sin(f*.5),.05*Math.sin(f*.8)*top];mouth=v>.25?2:v>-.35?1:5;
    for(const i of[0,1]){const w=f*(1-.0)+(i?Math.PI:0),a=(1-Math.max(top,fall))*(-.05)+top*(.5+.7*Math.sin(w*.8))+fall*0,r=.215+.085*rise;const p=sjHand(i,a,r,.05+.04*top);
      if(fall>0){const c=sjHand(i,-(f*1.15+(i?2.2:0)),.215,.055);p.lerp(c,fall);}if(go>0)p.lerp(sjHand(i,2.9,.17,.04),go);H[i]=p;}}
  else if(Q.m==='land'){const e=Math.exp(-t*6.2),q=Math.cos(t*19),w=e*q;/* wide and flat, over, and still */sy=1-.50*w*(1-s(.45,SJ_LAND,t));if(sy<.5)sy=.5;k=1-s(.40,SJ_LAND,t);kick=.55*Math.max(0,w);spr=.03+.13*Math.max(0,w);pit=-.35*w;ub=[.30*Math.max(0,w),0,0];mouth=t<.16?5:1;for(const i of[0,1])H[i]=sjHand(i,1.55-.5*w+1.45*s(.14,.36,t),.19,.05+.09*Math.max(0,w));}
  else if(Q.m==='fail'){/* winds up big, a hop of nothing, looks at his soles, head hangs */const w=s(0,.10,t)*(1-s(.10,.17,t)),h=t>.12&&t<.64?Math.sin((t-.12)/.52*Math.PI):0,d=s(.60,.82,t)*(1-s(1.15,SJ_FAIL,t)),wob=Math.exp(-Math.max(0,t-.64)*7)*Math.sin(Math.max(0,t-.64)*26)*(t>.64?1:0);
    k=s(0,.05,t)*(1-s(1.18,SJ_FAIL,t));sy=1-.34*w+.10*h-.14*wob-.05*d;kick=.5*w+.10*h;flut=.5*h*Math.sin(t*50);spr=.03+.05*w;pit=-.85*d+.3*h;yaw=.35*d*Math.sin((t-.7)*9);ub=[.35*w+.30*d,0,0];mouth=t<.40?1:6;const sh=s(.74,.9,t)*(1-s(1.08,1.2,t));
    for(const i of[0,1]){H[i]=sjHand(i,2.7-2.3*h*(1-d)-.1*d,.18+.02*h,.03+.04*w).lerp(sjHand(i,1.75,.17,.09),sh*.8);}}
  else return false;
  const set=(n,x)=>{U[n].value+=(x-U[n].value)*k;};set('uKick',kick);set('uFlut',flut);set('uSpread',spr);set('uYaw',yaw);set('uPit',pit);U.uJump.value*=1-k;U.uAmp.value*=1-k;U.uRun.value*=1-k;U.uTw.value*=1-k;
  U.uWl.value=.001;U.uUb.value.set(ub[0]*k,ub[1]*k,ub[2]*k);T.sjOn=1;
  sy=1+(sy-1)*k*(busy?.55:1);const sx=1/Math.sqrt(sy);
  if(!busy){T.mov.scale.set(sx,sy,sx);T.mov.position.set(0,.5*S+(an-.5)*S*(1-sy),0);T.mov.rotation.set(0,0,0);}else{T.mov.scale.x*=sx;T.mov.scale.z*=sx;T.mov.scale.y*=sy;T.mov.position.y+=(an-.5)*S*(1-sy);}
  dvHead(T);
  if(!busy&&T.arm){for(const i of[0,1])if(H[i])laHand(T.arm[i],k,H[i],SJ_POLE.clone().multiply(sjUp.set(i?1:-1,1,1)),up,H[i].clone().sub(sjUp.set((i?1:-1)*.11-.0255,.548,-.095)).normalize());
    const o=T.held&&T.held.o;if(o&&o.visible&&typeof lhSwing==='function'){littleHandR(T,o.position,_lh.q);o.quaternion.copy(_lh.q.multiply(LH_REST));}}
  if(T.sjMo==null)T.sjMo=U.uMouth.value;U.uMouth.value=k>.5&&mouth!=null?mouth:T.sjMo;return true;}
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);const Q=st.sj,U=T.U,M=T.sjM;if(!Q){if(M)for(const o of M.M)o.visible=false;if(T.sjOn){T.sjOn=0;U.uWl.value=0;U.uUb.value.set(0,0,0);}if(T.sjMo!=null){U.uMouth.value=T.sjMo;T.sjMo=null;}return;}
  const on=!st.dv&&!st.zen&&st.trip==null&&sjPose(T,dt,Q,st);if(!on){if(T.sjOn&&!st.dv){T.sjOn=0;U.uWl.value=0;U.uUb.value.set(0,0,0);}if(T.sjMo!=null){U.uMouth.value=T.sjMo;T.sjMo=null;}}
  const X=sjSprings(T);if(!X)return;const vis=Q.k>.01;for(const o of X.M)o.visible=vis;if(!vis)return;X.X.uSpK.value=Math.max(.01,Q.k);X.X.uSpL.value=Q.l;
  /* running: the tips lag behind his feet a little; in the air they swing */const w=Q.m==='up'?.05*Math.sin(T.t*23)*Math.min(1,Q.l/.12):0;X.X.uSpB.value.set(w,Q.m==='up'?-.03*Q.v:0);
  if(Q.m!=='up')T.mov.position.y+=Q.l*LITTLE.S*Math.min(1,Q.k);};}
/* ---- your own: when what starts and ends ---- */
function sjHall(){const B=BOSS;return!!(fp&&!fp.inRocket&&B&&B.live&&B.g&&!B.gone&&!B.dead&&bossInRoom());}
function sjGo(m){const S=SJ;S.m=m;S.t=0;}
function sjDust(r,n,k){const m=bhMe();if(m)bhDust(m.x,m.z,r,n,k,0,Math.max(.12,m.y+.08));}
function sjFail(){if(SJ.m==='fail'&&SJ.t<.5)return;sjGo('fail');sample('move-spring',{rate:.46,g:.6,dur:.75});sample('move-spring',{rate:.33,g:.35,at:.64,dur:.5});sample('pop-large-out',{rate:.55,g:.22,at:.62});}
function sjTick(dt){const S=SJ,hall=sjHall(),B=BOSS,no=hall&&(B.noSJ||0)>0,sj=hall&&fp.sj?fp.sj:null;S.t+=dt;
  /* the springs: out with a wobble, gone at once when they're lost */
  const want=hall&&!no&&!fp.swim?1:0;if(!want&&S.k>0&&no&&hall){if(S.k>.4)sjLoose();S.k=0;S.kv=0;}else if(!want){S.k=Math.max(0,S.k-dt*6);S.kv=0;}else{if(S.k===0&&S.lost){S.lost=0;sample('move-spring',{rate:1.5,g:.45,dur:.4});sample('pop-large-in',{rate:1.3,g:.3});S.l=.10;}S.kv+=((1-S.k)*260-S.kv*15)*dt;S.k=Math.max(0,S.k+S.kv*dt);}if(no)S.lost=1;
  const vy=fp?fp.vy||0:0;
  if(sj&&!S.on){S.on=1;S.V0=Math.max(4,vy);sjGo('up');sample('move-spring',{rate:1.12,g:.95});sample('whoosh-fast-soft',{rate:1.05,g:.55,at:.03});sjDust(.5,9,.55);const m=bhMe();if(m)bhWave(m.x,m.z,.4,2.4,.32,0);S.cam=1;}
  if(S.on&&!sj){S.on=0;if(hall&&!B.grab&&!fp.wr&&S.m==='up'){sjGo('land');const f=Math.min(1,Math.abs(S.vy)/9);sample('impact-medium-soft',{rate:1.05,g:.35+.4*f});sample('move-spring',{rate:1.6,g:.35,dur:.45});sjDust(.45,12,.5+.35*f);const m=bhMe();if(m)bhWave(m.x,m.z,.4,2.2+f,.36,0);S.lt=f;}else S.m=null;}
  /* he tries without them */
  if(no&&!sj&&S.vy<=.5&&vy>3&&!fp.wr&&!fp.dj&&!B.grab)sjFail();
  if(S.m==='up'){S.v=Math.max(-1.2,Math.min(1.1,vy/S.V0));const top=1-Math.min(1,Math.abs(S.v)*2.2),L=S.t<.05?.25:.10+.16*Math.max(0,S.v)-.03*top;S.l+=(L-S.l)*Math.min(1,dt*22);}
  else{const L=S.m==='land'?.03+.045*Math.max(0,-Math.cos(S.t*19))*Math.exp(-S.t*6):.03;S.l+=(L-S.l)*Math.min(1,dt*(S.m==='land'?60:14));}
  if(S.m==='land'&&S.t>SJ_LAND||S.m==='fail'&&S.t>SJ_FAIL||!hall&&S.m)S.m=null;
  S.vy=vy;sjLooseTick(dt);}
{const z0=zenSt;zenSt=function(st){const r=z0(st),S=SJ;if(sjHall()&&(S.k>0||S.m)&&!r.swim&&!r.dv)r.sj={k:S.k,m:S.m,t:S.t,v:S.v,l:S.l};return r;};}
/* ---- the lost springs: two of them hop away over the floor and lie still, then shrink ---- */
function sjLoose(){const m=bhMe();if(!m||!SJ.lm)return;SJ.lm.forEach((g,i)=>{const a=Math.random()*1.2+(i?.3:3.4);Object.assign(g.userData,{t:0,x:m.x,z:m.z,y:m.y+.2,vx:Math.cos(a)*1.7,vz:Math.sin(a)*1.7,vy:3.4+i*.6,ro:0,w:7+i*3,ph:i*2});g.visible=true;});for(const[at,r]of[[.02,1.1],[.75,1.35],[1.15,1.6],[1.4,1.8]])sample('kn-impact-metal-light-003',{at,rate:r*.85,g:.45-at*.2});sample('move-spring',{rate:1.9,g:.5,dur:.5});}
function sjLooseTick(dt){if(!SJ.lm||!BOSS.g)return;for(const g of SJ.lm){const D=g.userData;if(!g.visible)continue;D.t+=dt;D.vy-=14*dt;D.x+=D.vx*dt;D.z+=D.vz*dt;D.y+=D.vy*dt;const p=sjUp,fl=.07;
    if(D.y<fl){D.y=fl;if(D.vy<-1.2){D.vy*=-.55;D.hit=1;}else D.vy=0;D.vx*=.62;D.vz*=.62;D.w*=.6;}
    D.ro+=D.w*dt;D.hit=Math.max(0,(D.hit||0)-dt*5);bhP(D.x,D.y,D.z,g.position);g.quaternion.setFromUnitVectors(LA.Y,p.set(g.position.x,g.position.y+R,g.position.z).normalize());g.rotateY(D.ph);g.rotateZ(1.45+D.ro);const k=(1-dvS(2.6,3.1,D.t))*LITTLE.S;g.scale.setScalar(Math.max(.001,k));SJ.lx.uSpL.value=.10+.05*Math.sin(D.t*30)*Math.exp(-D.t*2);if(D.t>3.1)g.visible=false;}}
/* ---- through his own eyes: both gloves are thrown up into the picture, a kick in the view, the floor drops away; a dip when he lands ---- */
function sjGloves(){if(SJ.gl||!INVH.geo.open)return SJ.gl;const white=drawnMat('#fffdf3',.14),ink=penMat(.0055),hv=drawnMat(fpArmRgb()),hi=penMat(.0050),q=INVH_POSE.open;SJ.hv=hv;
  return SJ.gl=[0,1].map(i=>{const G=new THREE.Group(),A=new THREE.Group(),M=new THREE.Group();G.userData.fpHand=1;M.rotation.y=Math.PI;A.rotation.order='ZXY';A.rotation.set(q.p*D2R,0,q.r*D2R);M.add(new THREE.Mesh(INVH.geo.open,ink),new THREE.Mesh(INVH.geo.open,white));A.add(M);const H=new THREE.Group();H.scale.x=i?-1:1;H.add(A);G.add(H);
    const arm=new THREE.Mesh(invhHose(),hv),ak=new THREE.Mesh(arm.geometry,hi);arm.add(ak);const g=new THREE.Group();g.userData.fpHand=1;g.add(G,arm);g.traverse(o=>o.frustumCulled=false);g.visible=false;vmCam.add(g);return{g,G,arm};});}
const _sj=[...Array(5)].map(()=>new THREE.Vector3());
/* how far the gloves are in the picture (0..1), and how far what he holds drops out of it meanwhile */
function sjFp(){const S=SJ;if(!fp||fp.tp||S.m!=='up'||BOSS.grab)return 0;const w=typeof invhHeld==='function'&&S.sw;return w?0:dvS(0,.10,S.t)*(1-dvS(.42,.62,S.t));}
function sjGloveTick(){const L=SJ.gl;if(!L)return;const k=sjFp(),S=SJ,t=S.t;L.forEach((h,i)=>{h.g.visible=k>.01;if(!h.g.visible)return;if(SJ.hv)SJ.hv.uniforms.uCol.value.copy(fpArmRgb());const s=i?-1:1,[p,w,b,c,e]=_sj,wv=Math.sin(t*30+i*1.7);
    p.set(s*(.23+.03*wv*k),-.52+.60*k+.03*Math.sin(t*24+i*2),-.50+.05*(1-k));const z=1.0+.10*(1-dvS(.05,.2,t)),wd=.92/Math.sqrt(z);h.G.position.copy(p);h.G.scale.set(wd,.92*z,wd);const a=-s*(.16+.14*wv);h.G.rotation.z=a;
    const W=INVH.wrist.open||(sjWrist());w.set(W.x*s*wd,W.y*.92*z,W.z*wd).applyAxisAngle(LA.Z,a).add(p);e.set(s*.24,-.62,-.36);const l=w.distanceTo(e);b.copy(w).add(c.set(Math.sin(a),-Math.cos(a),0).multiplyScalar(l*.35));c.copy(e);c.y+=l*.3;w.addScaledVector(_sj[4].clone().sub(w).normalize(),.012);w.z-=.012;invhHoseSet(h.arm.geometry,w,b,c,e,.034,.046);});}
/* the cuff's middle, as 12z4 works it out (its own canvas may not be there yet) */
function sjWrist(){if(sjWrist.v)return sjWrist.v;const q=INVH_POSE.open,P=new THREE.Object3D();P.rotation.order='ZXY';P.rotation.set(q.p*D2R,0,q.r*D2R);P.updateMatrix();const m=P.matrix.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)),A=INVH.geo.open.attributes.position,L=[];let lo=1e9;for(let i=0;i<A.count;i++){const v=new THREE.Vector3().fromBufferAttribute(A,i).applyMatrix4(m);L.push(v);lo=Math.min(lo,v.y);}const w=L.filter(p=>p.y<lo+.03);return sjWrist.v=w.reduce((a,p)=>a.add(p),new THREE.Vector3()).divideScalar(w.length).add(new THREE.Vector3(0,.012,0));}
{const v0=vmRenderPass;vmRenderPass=function(mask){const k=sjFp();if(!(k>.01)||!SJ.gl)return v0(mask);const M=[];for(const g of vmCam.children){if(!g.visible||SJ.gl.some(h=>h.g===g))continue;M.push([g,g.position.y]);g.position.y-=.55*k;}try{v0(mask);}finally{for(const[g,y]of M)g.position.y=y;}};}
{const u0=updateCamera;updateCamera=function(dt){const S=SJ;if(S.fov){camera.fov-=S.fov;S.fov=0;camera.updateProjectionMatrix();}u0(dt);const d=Math.min(dt,.05);
    S.sw=!!(fp&&(typeof AXE!=='undefined'&&AXE.chop||typeof PICK!=='undefined'&&PICK.mine||typeof spearThrust!=='undefined'&&spearThrust>0));sjTick(d);if(!fp)return;sjGloveTick();
    if(BOSS.grab||!S.m)return;const t=S.t,tp=fp.tp;let f=0,pi=0,y=0,ro=0;
    if(S.m==='up'){const u=dvS(0,.08,t)*Math.exp(-Math.max(0,t-.08)*2.6);f=(tp?6:13)*u;if(!tp){/* looks down for a blink as the floor falls away */pi=-.17*dvS(0,.07,t)*(1-dvS(.14,.5,t));y=-.16*(1-dvS(0,.07,t));ro=.012*Math.sin(t*40)*u;}}
    else if(S.m==='land'){const w=Math.exp(-t*7)*Math.sin(Math.min(1,t/.05)*Math.PI/2)*Math.cos(t*17)*(1-dvS(.45,SJ_LAND,t))*S.lt;y=-(tp?.05:.34)*w;if(!tp)pi=-.055*w;}
    else if(S.m==='fail'&&!tp){const w=dvS(0,.08,t)*(1-dvS(.10,.16,t)),h=Math.exp(-Math.max(0,t-.64)*6)*Math.sin(Math.max(0,t-.64)*22),dn=dvS(.42,.60,t)*(1-dvS(.85,SJ_FAIL,t));y=-.13*w-.07*h-.05*dn;pi=-.30*dn;ro=.05*dn*Math.sin((t-.6)*9);}
    if(y)camera.position.addScaledVector(fp.p,y);if(pi)camera.rotateX(pi);if(ro)camera.rotateZ(ro);if(f){S.fov=f;camera.fov+=f;camera.updateProjectionMatrix();}};}
/* everything is made when his hall is set up, so nothing is built in the middle of a fight */
{const s0=bossSetup;bossSetup=function(...a){const r=s0.apply(this,a);if(BOSS.live)try{const S=SJ;S.k=0;S.m=null;S.on=0;S.lost=0;if(TOON.av)sjSprings(TOON.av);sjGloves();if(TOON.tplLittle){S.lx=sjUni();S.lx.uSpK.value=1;S.lx.uSpL.value=.10;if(!S.lg)S.lg=[1,0].map(ink=>sjGeo(0,ink));const M=[1,0].map(ink=>sjMat(null,S.lx,0,ink));S.lm=[0,1].map(()=>{const g=new THREE.Group();[0,1].forEach(j=>{const o=new THREE.Mesh(S.lg[j],M[j]);o.frustumCulled=false;o.userData.noShadow=1;if(!j)o.userData.ink=1;g.add(o);});g.visible=false;BOSS.g.add(g);return g;});}}catch(e){console.error('sj',e);}return r;};}
