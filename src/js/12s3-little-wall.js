/* ---------- Little riding a wall (the ride itself: 11b) ----------
   Made for him from scratch, and worked out afresh every frame from where he and the wall really are, so nothing in it can jump:
   - body: his feet are on the wall and his body leans out from it, more in an inside corner, less swinging round an outside one. It dips as a
     foot takes his weight, is pushed up and out as it leaves, hips and shoulders twisting against each other with every stride
   - feet: each is planted at a spot on the wall in the world and stays exactly there while his body passes over it (heel first, then
     flat, then rolling off the toes); then it kicks up behind him, the knee comes through, and it reaches for its next spot
   - the hand next to the wall reaches ahead, lays its palm on it, lets it slide past and lifts off again; the other arm paddles out wide for balance,
     elbow and wrist trailing a beat behind
   - head: kept closer to upright than his body, looking where the path goes a moment before he gets there, with a glance out now and then
   - not running (forward let go): both feet and a hand on the wall, knees bent, slipping down, looking about
   - springs and blends bring all of it in from the jump and back out of it; kicking off, the planted foot stays on the wall and
     his leg stretches like rubber until it lets go
   In: st.wr, the ride ({sg, F, D, v, cl, turn, ...}; w.spot(a,h) if it has its own way to find the wall, else 11b's wrSpot).
   Out: T.mov, and the shader's uWl (0..1), uLg/uLq (legs), uElb, uWrs, uUb, uHr (12s) */
var LW={RHO:.60,SOLE:.05,BALL:.10,Lmax:.45,
  toe:[140.7,63.3].map(a=>new V3(Math.cos(a*Math.PI/180),0,Math.sin(a*Math.PI/180))),   /* which way each shoe points in the model: right, left */
  hip:[-1,1].map(s=>new V3(-.0295+s*.0965,.3,-.0615+s*.0335)),C:new V3(-.0255,.38,-.07)};
/* the shader's bend of the spine (uUb), for things that sit on his head or in his hands */
function littleUbQ(U,q=new THREE.Quaternion()){const u=U.uUb.value;return q.setFromAxisAngle(new V3(0,0,1),u.z).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),u.x)).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),u.y));}
function littleUb(U,v){return v.sub(LW.C).applyQuaternion(littleUbQ(U)).add(LW.C);}
/* a turn that takes the shoe (or anything) from its place in the model (up = y, pointing along t0) to up N, pointing along T */
function lwTurn(t0,N,T,q=new THREE.Quaternion()){const B=(n,t)=>{const x=new V3().crossVectors(n,t).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,n,new V3().crossVectors(x,n)));};
  return q.copy(B(N,T)).multiply(B(new V3(0,1,0),t0).invert());}
/* the glove's middle from the shoulder (model units, right arm hanging) with the wrist bent back by a and the elbow by e, as in the shader */
function lwHand(e,a){let x=-.019,y=-.097,z=0;const c=Math.cos(-a),s=Math.sin(-a);[x,y]=[-.225+x*c-y*s,.392+x*s+y*c];z=-.143;const ey=y-.415,ez=z+.143,C=Math.cos(-e),S=Math.sin(-e);return[x+.15,.415+ey*C-ez*S-.56,-.143+ey*S+ez*C];}
/* the arm that puts the glove's middle at w (from the shoulder, right arm): {e elbow, th raise to the side, ph swing forward} */
function lwArm(w,a){const L=Math.hypot(...w);let lo=0,hi=2.1;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(Math.hypot(...lwHand(m,a))>L)lo=m;else hi=m;}const e=(lo+hi)/2,h=lwHand(e,a),l=Math.hypot(...h),k=l/Math.max(L,1e-4),[wx,wy,wz]=w.map(v=>v*k);
  const r=Math.hypot(wy,wz),g=Math.atan2(wy,wz),c=Math.acos(Math.max(-1,Math.min(1,h[2]/Math.max(r,1e-4))));let best=null;
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  /* two ways to get there: always the one with the upper arm raised (his hand is on the wall above his shoulder), so it can't flip over */
  for(const ph of[g+c,g-c]){const y=wy*Math.cos(ph)-wz*Math.sin(ph);if(!best||y>best[1])best=[ph,y];}
  const ph=wrap(best[0]);return{e,ph,th:-Math.atan2(Math.sin(Math.atan2(best[1],wx)-Math.atan2(h[1],h[0])),Math.cos(Math.atan2(best[1],wx)-Math.atan2(h[1],h[0]))),miss:Math.abs(L-l)};}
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
  if(go&&!A.on){A.on=true;A.side=w.sg;A.off=null;A.t0=0;A.ph=.76;A.f.forEach(f=>{f.m='air';f.lu=null;});A.h.m='air';A.h.lu=null;A.cl=0;}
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
  wrSpring(A,'pt',go?run*(.17+.05*sin(PI2*(s2-.1)))+.06*cl:0,15,.9,dt);wrSpring(A,'yw',go?-sd*.17*run*cos(PI2*(ph-.03))+sd*.10*cl:0,18,.9,dt);
  const Qr=new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),A.rho).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),A.pt)).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),A.yw));
  T.mov.quaternion.premultiply(Qr);T.mov.position.x+=A.x;T.mov.position.y+=A.y;
  T.mov.updateMatrix();const B=T.mov.matrix.clone(),Bi=B.clone().invert(),Bq=T.mov.quaternion.clone().invert(),Mq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(Mi));
  const toM=p=>{const q=p.clone().applyMatrix4(Mi).applyMatrix4(Bi);q.y+=.5*S;return q.multiplyScalar(1/S);},dirM=d=>d.clone().applyQuaternion(Mq).applyQuaternion(Bq).normalize(),
    toW=p=>{const q=p.clone().multiplyScalar(S);q.y-=.5*S;return q.applyMatrix4(B).applyMatrix4(M);},dirW=d=>d.clone().applyQuaternion(T.mov.quaternion).transformDirection(M);
  const spot=(a,h)=>w.spot?w.spot(a,h):wrSpot(w,a,h),ub=dirW(new V3(0,1,0)),vy=go&&own&&fp?fp.vy:0;
  /* ---- the spine ---- twisting against the hips, curving back towards upright; and his head, more so */
  const tw=go?sd*run*(.17*cos(PI2*(ph-.03))+.26*cos(PI2*(ph-.07))):0,E=A.E||(A.E={x:0,y:0,z:0,hr:0,hy:0,hp:0});
  wrSpring(E,'x',go?.10*run+.05*run*sin(PI2*(s2-.22))+.12*cl:0,14,.8,dt);wrSpring(E,'y',tw-(go?sd*.22*cl:0),20,.85,dt);wrSpring(E,'z',go?-sd*(.24*run+.10*cl+.10*Math.abs(A.tn))+run*.05*sin(PI2*(ph-.12)):0,12,.75,dt);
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
  /* ---- the arms ---- angles for the shader: raised to the side th, swung forward ph, elbow e, wrist */
  const arm=(right,o)=>{const e=o.e-.35*Math.max(0,o.ph);if(right){U.uAbR.value+=(o.th-U.uAbR.value)*k;U.uPiR.value+=(o.ph-U.uPiR.value)*k;U.uElb.value.x=e*k;U.uWrs.value.x=o.w*k;}else{T.wlTL=o.th;U.uPiL.value+=(o.ph-U.uPiL.value)*k;U.uElb.value.y=e*k;U.uWrs.value.y=o.w*k;}};
  const oth={th:1.62+run*.30*sin(PI2*(ph+.02))+cl*(.10*sin(A.t*1.7)-.55),ph:run*(.10+.72*cos(PI2*(ph-.05)))+cl*(.18*sin(A.t*1.3)),e:run*(.62+.42*cos(PI2*(ph-.17)))+.35*cl,w:run*(.10+.42*sin(PI2*(ph-.28)))+cl*.25*sin(A.t*1.3-.6)};
  {const D=A.h,right=sd<0,px=right?-.15:2*LITTLE_X0+.15,Rb=littleUbQ(U).invert(),win=.24,uh=(ph-.42+1)%1,hh=1.0;
    /* where the glove's middle goes: on the wall (a palm's thickness off it), or through the air to its next place there */
    if(go){const at=(a)=>{const q=spot(a,hh-.06*cl);return{Q:q.p.addScaledVector(q.n,.085),n:q.n,solid:q.solid};},r=win*Ls+.06;
      if(D.m==='air'){D.m='sw';D.u0=uh;D.from=toW(new V3(right?-.27:.22,.42,.02));}
      if(cl>.5){const P=at(.33);if(D.m!=='cl'){D.m='cl';D.c=0;D.from=D.Q?D.Q.clone():P.Q;}D.c=Math.min(1,D.c+dt/.25);const e=wrSS(0,1,D.c);D.Q=D.from.clone().lerp(P.Q,e).addScaledVector(P.n,.08*sin(Math.PI*e));D.w=e;}
      else{if(D.m==='cl'){D.m='sw';D.u0=uh;D.from=D.Q.clone();}
        if(D.m==='sw'&&D.lu!=null&&uh<D.lu-.3){D.m='st';D.Q=at(r-uh*Ls).Q;}else if(D.m==='st'&&uh>=win){D.m='sw';D.u0=uh;D.from=D.Q.clone();}
        if(D.m==='sw'){const g=Math.max(0,Math.min(1,(uh-D.u0)/(1-D.u0))),P=at((1-uh)/f*v+r);D.Q=D.from.clone().lerp(P.Q,wrSS(0,1,g)).addScaledVector(P.n,.13*sin(Math.PI*g)).addScaledVector(ub,-.05*sin(Math.PI*g));D.w=1-.6*sin(Math.PI*g);}else D.w=1;}
      D.lu=uh;}
    if(D.Q&&go){const q=toM(D.Q).sub(LW.C).applyQuaternion(Rb).add(LW.C),wv=[right?q.x-px:-(q.x-px),q.y-.56,q.z],a=.95*(D.w??1),lift=Math.max(0,.075-wv[1]);wv[1]+=lift;const o=lwArm(wv,a),O=D.o;
      /* the arm turns no faster than an arm can: he may start with it anywhere */
      if(!O)D.o={e:.3,th:.9,ph:.2,w:0};const c=D.o,sm=1-Math.pow(1e-9,dt*2),lim=13*dt,to=(k,v)=>{c[k]+=Math.max(-lim,Math.min(lim,(v-c[k])*sm));};to('e',o.e);to('th',o.th);to('ph',o.ph);to('w',a);D.miss=o.miss;}
    if(D.o)arm(right,D.o);arm(!right,oth);}
  {const L=T.wlTL||0;T.wlX=(L-U.uAbR.value)*k;}
  return{pit:E.hp,k};}
