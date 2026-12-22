/* ---------- Little riding a wall (the ride itself: 11b) ----------
   Made for him from scratch, and worked out afresh every frame from where he and the wall really are, so nothing in it can jump:
   - body: his feet are on the wall and his body leans out from it, more in an inside corner, less swinging round an outside one. It dips as a
     foot takes his weight, is pushed up and out as it leaves, hips and shoulders twisting against each other with every stride
   - feet: each is planted at a spot on the wall in the world and stays exactly there while his body passes over it (heel first, then
     flat, then rolling off the toes); then it kicks up behind him, the knee comes through, and it reaches for its next spot
   - hands (the user's rule): the one next to the wall lies flat on it, a little ahead of him, and stays exactly there, always touching; the other arm
     is held out for balance, still. His spine and hips turn only a little, so neither hand is dragged about
   - head: kept closer to upright than his body, looking where the path goes a moment before he gets there, with a glance out now and then
   - not running (forward let go): both feet and a hand on the wall, knees bent, sliding down with dust at his shoes, looking about
   - springs and blends bring all of it in from the jump and back out of it; kicking off, the planted foot stays on the wall and
     his leg stretches like rubber until it lets go
   In: st.wr, the ride ({sg, F, D, v, cl, turn, ...}; w.spot(a,h) if it has its own way to find the wall, else 11b's wrSpot).
   Out: T.mov, and the shader's uWl (0..1), uLg/uLq (legs), uAg/uAq (arms: curves from shoulder to wrist, the glove's turn), uUb, uHr (12s) */
var LW={RHO:.72,SOLE:.05,BALL:.10,Lmax:.45,
  toe:[140.7,63.3].map(a=>new V3(Math.cos(a*Math.PI/180),0,Math.sin(a*Math.PI/180))),   /* which way each shoe points in the model: right, left */
  hip:[-1,1].map(s=>new V3(-.0295+s*.0965,.3,-.0615+s*.0335)),C:new V3(-.0255,.38,-.07)};
/* the shader's bend of the spine (uUb), for things that sit on his head or in his hands */
function littleUbQ(U,q=new THREE.Quaternion()){const u=U.uUb.value;return q.setFromAxisAngle(new V3(0,0,1),u.z).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),u.x)).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),u.y));}
function littleUb(U,v){return v.sub(LW.C).applyQuaternion(littleUbQ(U)).add(LW.C);}
/* a turn that takes the shoe (or anything) from its place in the model (up = y, pointing along t0) to up N, pointing along T */
function lwTurn(t0,N,T,q=new THREE.Quaternion()){const B=(n,t)=>{const x=new V3().crossVectors(n,t).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,n,new V3().crossVectors(x,n)));};
  return q.copy(B(N,T)).multiply(B(new V3(0,1,0),t0).invert());}
/* his arms as modelled (right; the left is its mirror): shoulder, wrist, the glove's middle from the wrist (it hangs fingers down, palm to his leg) */
var LWA={S:new V3(-.135,.548,-.095),W:new V3(-.222,.395,-.143),G:new V3(-.022,-.100,0)};
function lwMir(v,right){const q=v.clone();if(!right)q.x=2*LITTLE_X0-q.x;return q;}
/* little puffs of dust where his shoes push off (your own avatar) */
var LWP={g:null,p:[]};
function lwPuff(p,n,t,s){if(!LWP.g){LWP.g=new THREE.Group();scene.add(LWP.g);}
  for(let i=0;i<2;i++){let o=LWP.p.find(q=>q.a>=1);if(!o){if(LWP.p.length>=14)return;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({color:0xf4efe4,transparent:true,depthWrite:false}));m.frustumCulled=false;LWP.g.add(m);o={m,v:new V3()};LWP.p.push(o);}
    o.a=0;o.s=s*(.7+.6*Math.random());o.m.position.copy(p).addScaledVector(n,.04);o.v.copy(n).multiplyScalar(.5+.5*Math.random()).addScaledVector(t,-.5-.7*Math.random()).add(new V3().randomDirection().multiplyScalar(.25));o.m.visible=true;}}
function lwPuffs(dt){for(const o of LWP.p){if(o.a>=1)continue;o.a+=dt/.42;if(o.a>=1){o.m.visible=false;continue;}o.v.multiplyScalar(Math.pow(.05,dt));o.m.position.addScaledVector(o.v,dt);o.m.scale.setScalar(o.s*(.35+.65*Math.sqrt(o.a)));o.m.material.opacity=.8*(1-o.a)*(1-o.a);}}
function littleWall(T,dt,st){const own=T===TOON.av,U=T.U,S=LITTLE.S,w=st.wr||null;if(own)lwPuffs(dt);
  const go=!!w&&(st.flip==null||st.flip>.72)&&!st.swim&&!(st.zen>0);let A=T.wl;
  if(!A){if(!go)return null;A=T.wl={k:0,b:0,x:0,y:0,rho:0,pt:0,yw:0,ph:0,cl:0,tn:0,t:0,on:false,side:1,f:[{},{}],h:{},gl:{t:3,k:0},lk:0};}
  if(!go&&A.k<.004&&Math.abs(A.rho)<.004&&Math.abs(A.x)<.004){if(U.uWl.value){U.uWl.value=0;U.uHr.value=0;U.uUb.value.set(0,0,0);U.uElb.value.set(0,0);U.uWrs.value.set(0,0);T.wlX=0;}T.wl=null;return null;}
  A.t+=dt;const PI2=Math.PI*2,cos=Math.cos,sin=Math.sin,bump=(x,a,b)=>x<=a||x>=b?0:sin((x-a)/(b-a)*Math.PI)**2;
  T.root.updateWorldMatrix(true,false);const M=T.root.matrixWorld,Mi=M.clone().invert();
  if(go&&!A.on){A.on=true;A.side=w.sg;A.off=null;A.t0=0;A.ph=.76;A.f.forEach(f=>{f.m='air';f.lu=null;});A.h.m='air';A.cl=0;}
  if(!go&&A.on){A.on=false;A.t0=0;A.off=own&&typeof WRA!=='undefined'?WRA.off:'drop';}
  A.t0+=dt;const sd=A.side,v=go?w.v:A.v||0;A.v=v;
  A.cl+=((go?w.cl:0)-A.cl)*Math.min(1,dt*9);A.tn+=((go?w.turn*1:0)-A.tn)*Math.min(1,dt*10);const cl=A.cl,run=1-cl;
  /* how much of him the ride has: his limbs come in quickly (the first foot is on the wall within a tenth of a second); kicking off, they hold on a moment longer */
  const hold=A.off==='jump'?.075:A.off==='end'?.05:0;wrSpring(A,'k',go||A.t0<hold?1:0,go?24:A.off==='land'?15:12,1,dt);A.k=Math.max(0,Math.min(1,A.k));const k=A.k;
  /* the stride: long quick steps, longer the faster he goes. A.ph 0 = the foot next to the wall comes down, .5 = the other one */
  const f=1.2+.32*v,Ls=v/f,beta=Math.max(.29,Math.min(.6,.29+.2*(1-v/4)));if(go||A.t0<.1)A.ph=(A.ph+dt*f*run)%1;if(A.cl>.5)A.held=true;else if(A.held){A.held=false;A.ph=.02;}/* running on after holding still: the back foot goes first */const ph=A.ph,s2=(ph*2)%1,c1=cos(PI2*ph),s1=sin(PI2*ph),mid=beta;
  /* ---- the body ---- its middle hangs from the wall by his legs: soles on the face, leaning out by rho */
  const df=go?Math.max(.12,w.F.near.d):.3,rho=(LW.RHO-.17*cl-.30*A.tn)*(1+.03*s1),bobN=run*.028*-cos(PI2*(s2-mid)),bobU=run*.026*cos(PI2*(s2-mid-.42)),br=cl*.012*sin(A.t*2.4);
  const R0=Math.max(.3,Math.min(.95,rho)),len=.70+bobN-.05*cl+br;
  wrSpring(A,'rho',go?sd*R0:0,go?13:8.5,go?.68:.55,dt);wrSpring(A,'x',go?sd*(df-len*sin(R0)):0,go?14:9,go?.8:.75,dt);wrSpring(A,'y',go?LW.SOLE+len*cos(R0)+bobU-.70:0,go?14:9,go?.8:.8,dt);
  wrSpring(A,'pt',go?run*(.17+.05*sin(PI2*(s2-.1)))+.06*cl:0,15,.9,dt);wrSpring(A,'yw',go?-sd*.06*run*cos(PI2*(ph-.03))+sd*.10*cl:0,18,.9,dt);
  const Qr=new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),A.rho).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),A.pt)).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),A.yw));
  T.mov.quaternion.premultiply(Qr);T.mov.position.x+=A.x;T.mov.position.y+=A.y;
  T.mov.updateMatrix();const B=T.mov.matrix.clone(),Bi=B.clone().invert(),Bq=T.mov.quaternion.clone().invert(),Mq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(Mi));
  const toM=p=>{const q=p.clone().applyMatrix4(Mi).applyMatrix4(Bi);q.y+=.5*S;return q.multiplyScalar(1/S);},dirM=d=>d.clone().applyQuaternion(Mq).applyQuaternion(Bq).normalize(),
    toW=p=>{const q=p.clone().multiplyScalar(S);q.y-=.5*S;return q.applyMatrix4(B).applyMatrix4(M);},dirW=d=>d.clone().applyQuaternion(T.mov.quaternion).transformDirection(M);
  const spot=(a,h)=>w.spot?w.spot(a,h):wrSpot(w,a,h),ub=dirW(new V3(0,1,0)),vy=go&&own&&fp?fp.vy:0;
  /* ---- the spine ---- twisting against the hips, curving back towards upright; and his head, more so */
  const tw=go?sd*run*.06*cos(PI2*(ph-.03)):0,E=A.E||(A.E={x:0,y:0,z:0,hr:0,hy:0,hp:0});
  wrSpring(E,'x',go?.10*run+.015*run*sin(PI2*(s2-.22))+.12*cl:0,14,.8,dt);wrSpring(E,'y',tw-(go?sd*.22*cl:0),20,.85,dt);wrSpring(E,'z',go?-sd*(.13*run+.06*cl+.10*Math.abs(A.tn))+run*.015*sin(PI2*(ph-.12)):0,12,.75,dt);
  U.uUb.value.set(E.x,E.y,E.z);
  /* a glance out from the wall every few seconds; hanging on, he looks about: down, out, back up the wall */
  if(go){A.lk-=dt;if(A.lk<=0){A.glance=A.glance?0:1;A.lk=A.glance?.55+.5*Math.random():2.2+2.8*Math.random();A.ga=(.45+.35*Math.random());}}
  const up=A.rho+E.z,see=go?(A.glance&&run>.5?-sd*A.ga:0)+sd*.75*A.tn+cl*(-sd*(.55+.35*sin(A.t*.9))+.3*sin(A.t*.47)):0;
  wrSpring(E,'hr',go?-up*.62+run*.05*sin(PI2*(ph-.2)):0,10,.7,dt);wrSpring(E,'hy',go?see-(A.yw+E.y)*.8:0,A.glance?9:12,.85,dt);wrSpring(E,'hp',go?.9*(A.pt+E.x)/.45+run*.10*sin(PI2*(s2-.3))-cl*.35*(.5+.5*sin(A.t*.7)):0,11,.75,dt);
  U.uHr.value=E.hr;U.uYaw.value+=E.hy;U.uPit.value+=E.hp;
  /* ---- the feet ---- */
  for(let i=0;i<2;i++){const F=A.f[i],s=i?-sd:sd,li=s<0?0:1,H=LW.hip[li],off=i?.5:0,u=(ph+off)%1,hgt=i?.0:.075;
    if(go){const reach=beta*Ls*.5+.05;let th,lift=0,mixN=0,tgt=null;
      const plant=(a,h)=>{const q=spot(a,h),Tt=q.t.clone().multiplyScalar(cos(.2)).addScaledVector(q.up,sin(.2)).normalize();return{Q:q.p,N:q.n.clone().addScaledVector(q.up,.22).normalize(),T:Tt,solid:q.solid,n:q.n,t:q.t};};
      if(cl>.5){/* holding on: a step to a resting place, then it stays under him and slips down with him */
        const P=plant(i?-.17:.15,i?-.04:.13);if(F.m!=='cl'){F.m='cl';F.c=i?-.35:0;F.from=F.Q?{Q:F.Q.clone(),N:F.N.clone(),T:F.T.clone()}:P;}
        F.c=Math.min(1,F.c+dt/.24);const e=wrSS(0,1,Math.max(0,F.c));F.Q=F.from.Q.clone().lerp(P.Q,e).addScaledVector(ub,.10*sin(Math.PI*e));F.N=F.from.N.clone().lerp(P.N,e).normalize();F.T=F.from.T.clone().lerp(P.T,e).normalize();F.th=(F.th||0)*(1-e)+(i?.35:.05)*e;}
      else{if(F.m==='air'){/* catching the wall: from wherever the foot is in the jump */F.m='sw';F.u0=Math.min(u,.999);const p=toW(new V3().copy(H).setY(.02).addScaledVector(LW.toe[li],LW.BALL));F.from={Q:p,N:ub.clone(),T:dirW(new V3(0,0,1))};F.th0=.3;}
        if(F.m==='cl'){F.lu=u;if(u<beta)F.m='st';else{F.m='sw';F.u0=u;F.from={Q:F.Q.clone(),N:F.N.clone(),T:F.T.clone()};F.th0=F.th;}}
        const L=F.A?F.A.distanceTo(H):0;
        if(F.m==='sw'&&F.lu!=null&&u<F.lu-.3){/* down */const P=plant(reach-u*Ls,hgt);F.m='st';F.Q=P.Q;F.N=P.N;F.T=P.T;F.n=P.n;F.t=P.t;F.solid=P.solid;}
        else if(F.m==='st'&&(u>=beta||L>LW.Lmax)){F.m='sw';F.u0=u;F.from={Q:F.Q.clone(),N:F.N.clone(),T:F.T.clone()};F.th0=F.th||0;if(own&&F.solid&&F.t)lwPuff(F.Q,F.n,F.t,.055);}
        F.lu=u;if(F.m==='st'){const x=u/beta;F.th=-.16*(1-wrSS(0,.28,x))+.72*wrSS(.52,1,x);}
        else{const g=Math.max(0,Math.min(1,(u-F.u0)/(1-F.u0))),P=plant((1-u)/f*v+reach,hgt+vy*(1-u)/f*.7),e=wrSS(.0,1,g);
          F.Q=F.from.Q.clone().lerp(P.Q,e).addScaledVector(ub,.17*Math.pow(sin(Math.PI*Math.pow(g,.82)),1.7)*Math.min(1,.35+v/4)).addScaledVector(P.n,.05*sin(Math.PI*g));
          mixN=.9*sin(Math.PI*g);F.N=F.from.N.clone().lerp(P.N,e).normalize().lerp(ub,mixN).normalize();F.T=F.from.T.clone().lerp(P.T,e).normalize();
          F.th=F.th0*(1-wrSS(.2,.78,g))+.55*bump(g,0,.62)-.16*wrSS(.62,1,g);if(!P.solid&&g>.8)F.Q.addScaledVector(P.n,.06*wrSS(.8,1,g));}}}
    /* leaving the wall: a planted foot stays where it is until the leg can't reach, then fades into the jump with the rest of him */
    if(!go&&F.Q){if((F.m==='st'||F.m==='cl')&&A.off!=='land'&&A.t0<.12&&F.A.distanceTo(H)<.46)F.th=Math.min(1.0,(F.th||0)+dt*7);else F.m='gone';}
    if(!F.Q)continue;
    if(F.m!=='gone'){let Nb=dirM(F.N),Tb=dirM(F.T);Tb.addScaledVector(Nb,-Tb.dot(Nb)).normalize();const X=new V3().crossVectors(Nb,Tb),th=F.th;
      Nb.applyAxisAngle(X,th);Tb.applyAxisAngle(X,th);const Qm=toM(F.Q);if(th<0)Qm.addScaledVector(Nb,sin(-th)*.17);
      const An=Qm.addScaledVector(Nb,.11).addScaledVector(Tb,-LW.BALL),v3=An.clone().sub(H),l=v3.length();if(l>.5)An.copy(H).addScaledVector(v3,.5/l);F.A=An;F.Nb=Nb;F.Tb=Tb;}
    const HA=F.A.clone().sub(H),l=HA.length(),dir=HA.clone().multiplyScalar(1/Math.max(l,1e-4)),kn=new V3(s*.12,.12,1);kn.addScaledVector(dir,-kn.dot(dir)).normalize();
    const bend=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+.018,l3=Math.max(l/3,.055);
    U.uLg.value[li*3].copy(F.A);U.uLg.value[li*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bend*1.25).add(new V3(0,-.02,0));U.uLg.value[li*3+2].copy(F.A).addScaledVector(F.Nb,l3).addScaledVector(kn,bend*.55);
    const q=lwTurn(LW.toe[li],F.Nb,F.Tb);U.uLq.value[li].set(q.x,q.y,q.z,q.w);}
  U.uWl.value=k;
  /* sliding: dust from under his shoes */
  if(own&&go&&cl>.6&&vy<-1.1){A.pf=(A.pf||0)-dt;if(A.pf<=0){A.pf=.075;const F=A.f[Math.random()<.5?0:1];if(F.Q&&w.n)lwPuff(F.Q,w.n,ub.clone().negate(),.05);}}
  /* ---- the arms ---- hoses along a curve from the shoulder to the glove. One lies on the wall and stays there, the other is held out, still */
  {const X=new V3(1,0,0),set=(right,wr,Q,p1,p2)=>{const i=right?0:4,Sh=littleUb(U,lwMir(LWA.S,right));U.uAg.value[i].copy(Sh);U.uAg.value[i+1].copy(p1(Sh));U.uAg.value[i+2].copy(p2);U.uAg.value[i+3].copy(wr);U.uAq.value[right?0:1].set(Q.x,Q.y,Q.z,Q.w);};
    const right=sd<0,D=A.h,s=right?-1:1,G=right?LWA.G.clone():new V3(-LWA.G.x,LWA.G.y,LWA.G.z),cuff=lwMir(LWA.S,right).sub(lwMir(LWA.W,right)).normalize();
    if(go){/* the glove's middle: a palm's thickness off the wall, a little ahead of his shoulder; there .15 s after he catches the wall, and it doesn't leave */
      const q=spot(.31,.93),P=q.p.clone().addScaledVector(q.n,.088),N=q.n.clone(),F=q.t.clone().multiplyScalar(.62).addScaledVector(q.up,.78).normalize();if(D.m!=='on'){D.m='on';D.c=0;D.from=toW(lwMir(LWA.W,right).add(G));}
      D.c=Math.min(1,D.c+dt/.15);const e=wrSS(0,1,D.c);D.Q=e<1?D.from.clone().lerp(P,e).addScaledVector(q.n,.05*sin(Math.PI*e)):P;D.N=N;D.F=F;D.e=e;}
    if(D.Q){/* palm (its x side) to the wall, fingers up and ahead */const n=dirM(D.N),f=dirM(D.F);f.addScaledVector(n,-f.dot(n)).normalize();
      const B=(palm,fing)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(palm,fing,new V3().crossVectors(palm,fing))),Q=B(n.clone().negate(),f).multiply(B(new V3(-s,0,0),new V3(0,-1,0)).invert()),gm=toM(D.Q),W=gm.clone().sub(G.clone().applyQuaternion(Q)),up2=cuff.clone().applyQuaternion(Q);
      set(right,W,Q,Sh=>Sh.clone().add(new V3(s*.075,-.035,.02)),W.clone().addScaledVector(up2,.075));}
    /* the other arm: out to the side and a little down, hand level, palm down. It hangs on his shoulder and moves only with it */
    {const o=!right,t=-s,Sh=littleUb(U,lwMir(LWA.S,o)),W=Sh.clone().add(new V3(t*.150,-.070,.015)),Q=new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),t*1.12).multiply(new THREE.Quaternion().setFromAxisAngle(X,.12)),cf=lwMir(LWA.S,o).sub(lwMir(LWA.W,o)).normalize().applyQuaternion(Q);
      set(o,W,Q,S2=>S2.clone().add(new V3(t*.062,-.012,0)),W.clone().addScaledVector(cf,.055));}}
  return{pit:E.hp,k};}
