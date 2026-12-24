/* ---------- in and out of the rocket's window ----------
   fp.dive (07: enterRocket, startClimbOut) is played here a frame at a time. He walks up and pulls the window open, hops back, takes a run and
   dives: his middle flies a real arc, his body turning to follow it; he gets stuck at the hips (kicks, gives up, two big shoves with both legs)
   and plops in. Coming out: his head pops through and looks about, the shoulders squeeze out, he braces both hands on the hull and
   heaves, then shoots out, tumbles over once and lands. The squash that keeps him inside the hull is in 12k (SQZ).
   st.dv poses Little on top of everything else (littleHeld is the last thing before his arms are drawn): kick/flut/spread legs, pi/ab/el arms swung,
   raised, bent, ub spine [forward, twist, sideways], yaw/pit head, sy stretch along his body about height `an`, hands [right, left]: {w, p (world) or m (his space), pole, palm, dir (where the fingers point; else they follow the forearm)} */
{const h0=littleHeld;littleHeld=function(T,dt,st){const V=st.dv,U=T.U;if(!V){if(T.dvOn){T.dvOn=0;U.uWl.value=0;U.uUb.value.set(0,0,0);}return h0(T,dt,st);}
  h0(T,dt,{...st,held:null,swing:null,gun:null,inv:0,use:null});T.dvOn=1;const S=LITTLE.S,add=(n,v)=>{if(v!=null)U[n].value=v;};
  add('uKick',V.kick);add('uFlut',V.flut);add('uSpread',V.spread);add('uYaw',V.yaw);add('uPit',V.pit);add('uAbR',V.ab);add('uTw',V.tw);
  if(V.pi!=null){U.uPiR.value=V.pi+(V.pid||0);U.uPiL.value=V.pi-(V.pid||0);}if(V.el!=null)laCalm(T,1,V.el,.1);
  if(V.ub){U.uWl.value=.001;U.uUb.value.set(...V.ub);}else{U.uWl.value=0;U.uUb.value.set(0,0,0);}
  dvHead(T);const sy=V.sy||1,sx=1/Math.sqrt(sy),an=V.an==null?0:V.an;T.mov.scale.set(sx,sy,sx);T.mov.position.set(0,.5*S+(an-.5)*S*(1-sy),0);T.mov.rotation.set(0,0,0);
  if(V.hands){T.mov.updateWorldMatrix(true,false);V.hands.forEach((H,i)=>{if(!H||!H.w)return;const s=i?1:-1,p=H.m?H.m.clone():T.mov.worldToLocal(H.p.clone()).multiplyScalar(1/S).add(new V3(0,.5,0));laHand(T.arm[i],H.w,p,(H.pole||new V3(.9,-.3,-.4)).clone().multiply(new V3(s,1,1)),(H.palm||new V3(-.6,0,.6)).clone().multiply(new V3(s,1,1)),H.dir?H.dir.clone().multiply(new V3(s,1,1)):null);});}};}
/* his head as the shader has it now, for what sits on it (hat, glasses): the pose above changed it after littleAnim had put them there */
function dvHead(T){const U=T.U,S=LITTLE.S,W=U.uAmp.value*(1-U.uSit.value),s=Math.sin(U.uPh.value),h=U.uYaw.value+.05*s*W,rl=.07*s*W+U.uHr.value,pt=-U.uPit.value*.45-.2*W,lb=-.13*W;
  const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),v=new V3(-.046,.8,-.077),about=(ax,a,y)=>{v.y-=y;v.applyAxisAngle(ax,a);v.y+=y;};about(Y,h,0);about(Z,rl,.62);about(X,pt,.62);about(X,lb,.42);
  T.head.rotation.set(pt+lb,h,rl,'YXZ');T.head.quaternion.setFromAxisAngle(X,pt+lb).multiply(new THREE.Quaternion().setFromAxisAngle(Z,rl)).multiply(new THREE.Quaternion().setFromAxisAngle(Y,h));
  if(U.uWl.value>0){littleUb(U,v);T.head.quaternion.premultiply(littleUbQ(U));}
  T.head.position.copy(v).multiplyScalar(S).add(new V3(0,-.27*T.head.scale.y,0).applyQuaternion(T.head.quaternion));}
const dvE=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},dvS=(a,b,x)=>dvE((x-a)/(b-a)),dvBack=x=>{x=Math.max(0,Math.min(1,x))-1;return 1+2.7*x*x*x+1.7*x*x;},
  dvQ=(yb,zb)=>{const y=yb.clone().normalize(),z=zb.clone().addScaledVector(y,-zb.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));},
  dvX=(q,a,ax)=>q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ax||new V3(1,0,0),a));
/* put him with the point at height h (0 feet, 1 top) at P */
function dvPut(q,h,P){avatar.quaternion.copy(q);avatar.position.copy(P).addScaledVector(new V3(0,1,0).applyQuaternion(q),-h*LITTLE.S);}
/* the middle line of his body at height h (model units: his head and hips lie behind and to the right of his origin): this line, not his origin, goes through the
   window's middle, or he hangs in the top of the hole with a gap under him */
function dvMid(h){const k=dvS(.60,.76,h);return[-.034+(-.046+.034)*k,-.050+(-.077+.050)*k];}
/* going through: how deep his head is (d, body heights out of the window) decides which part of him is in the ring; way -1: coming out */
function dvThru(D,q,d,on=1,way=1){const h=Math.max(.05,Math.min(1,.8+d*way)),m=dvMid(h),S=LITTLE.S;dvPut(q,.8,D.W.clone().addScaledVector(D.N,d*S).addScaledVector(new V3(1,0,0).applyQuaternion(q),-m[0]*S*on).addScaledVector(new V3(0,0,1).applyQuaternion(q),-m[1]*S*on));}
function dvInit(D,T){D.init=1;sqzPatch(T);cabinDeep(D.mdl,true);D.s=D.mdl.localToWorld(new V3(0,1,0)).sub(D.mdl.localToWorld(new V3())).length();SQZ.uSqR.value=GLASS_R*.84*D.s;SQZ.uSqH.value=.42*D.s;D.side=new V3().crossVectors(D.U,D.N).normalize();D.rz=D.mdl.rotation.z;}
/* where the window is now: a rocket in the water bobs and rolls all the time (and rocks with every heave), so it's asked every frame, or he slides off the middle of the hole */
function dvWin(D){const m=D.mdl;m.updateWorldMatrix(true,false);const o=m.localToWorld(new V3());m.localToWorld(D.W.copy(GLASS_C));D.N.set(0,0,1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).normalize();m.localToWorld(D.U.set(0,1,0)).sub(o).normalize();if(D.side)D.side.crossVectors(D.U,D.N).normalize();}
/* a cushion of his own skin just behind the ring while he's stuck: whatever pose he's in, the hole is never open beside him. Bent round the hull like the ring */
function dvPlug(D,k){let g=D.plug;if(k<.02){if(g)g.visible=false;return;}
  if(!g){const N=28,M=9,r0=GLASS_R*.84*1.03,P=[],I=[];for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const r=r0*j/M,a=i/N*6.2832,x=r*Math.cos(a),y=r*Math.sin(a),q=j/M;P.push(x,y,Math.sqrt(.1764-x*x)-.42-.034+.030*(1-q*q));if(j<M){const b=j*N+i,c=j*N+(i+1)%N;I.push(b,b+N,c,c,b+N,c+N);}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();
    g=D.plug=new THREE.Mesh(G,dvPlug.m||(dvPlug.m=new THREE.MeshStandardMaterial({roughness:.6,envMapIntensity:.3})));g.name='dvPlug';g.position.set(0,GLASS_C.y,.42);D.mdl.add(g);heroWear(g);}
  g.material.color.set(TOON.cfg.lskin||'#1c1a1c');g.visible=true;g.scale.set(k,k,1);}
/* the rocket rocks a little with every heave */
function dvRock(D,a){D.rk=(D.rk||0)+(a-(D.rk||0))*.4;D.mdl.rotation.z=D.rz+D.rk;}
function dvGround(p){const d=p.clone().normalize();return d.multiplyScalar(R+Math.max(groundH(d),-.35));}
function dvPuff(p,n_=6){try{for(let i=0;i<n_;i++){const n=p.clone().normalize(),[a,b]=basisAt(n),w=i/n_*6.283,o=a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b,Math.sin(w));lwPuff(p.clone().addScaledVector(o,.12),n,o,.13);}}catch(e){}}
function dvCam(D,dt,cp,look,k=3.5){D.cp=D.cp?D.cp.lerp(cp,Math.min(1,dt*k)):cp.clone();D.lk=D.lk?D.lk.lerp(look,Math.min(1,dt*k*1.4)):look.clone();camera.position.copy(D.cp);camera.up.copy(D.wet?D.up:D.U)/* afloat the rocket lies on its side */;camera.lookAt(D.lk);}
function dvEnd(D){sqzSet(0);SQZ.uSqG.value=SQZ.uSqX.value=SQZ.uSqF.value=0;SQZ.uSqA.value.set(0,0,0);if(D.plug){D.plug.removeFromParent();D.plug.geometry.dispose();D.plug=null;}cabinDeep(D.mdl,false);hingeTo(D.mdl,0);D.mdl.rotation.z=D.rz;document.body.classList.remove('diving','wetout');const T=TOON.av;if(T&&T.U){T.dvOn=0;T.U.uWl.value=0;T.U.uUb.value.set(0,0,0);}}
/* ---- in ---- */
function diveUpdate(dt){const D=fp.dive;dvWin(D);if(D.out)return climbOutUpdate(dt);dt*=D.fast?1.8:1;const t=(D.t+=dt),T=TOON.av||hsAv(),S=LITTLE.S,once=(k,f)=>{if(!D.snd[k]){D.snd[k]=1;try{f();}catch(e){}}};avatar.visible=true;
  if(!D.init){dvInit(D,T);
    /* where he stands to open it (a little to the knob's side, clear of the swinging pane), and how far back he goes for his run */
    const at=(n,s,free)=>{const p=D.W.clone().addScaledVector(D.N,n).addScaledVector(D.side,s),d=p.clone().normalize();if(waterDist(d)<.2)return null;const g=dvGround(p);try{if(free&&fpBlocked(d,g.length()-R)>.05)return null;}catch(e){}return g;};
    D.Sw=at(.78,-.16)||dvGround(D.S);D.Sr=at(2.25,0,1)||at(1.9,0,1)||at(1.6,0,1)||at(1.35,0)||D.Sw.clone();D.St=at(1.25,0)||D.Sw.clone();D.upW=D.Sw.clone().normalize();D.walk=Math.min(1.4,Math.max(.25,D.S.distanceTo(D.Sw)/2.4));}
  const flat=v=>v.clone().addScaledVector(D.upW,-v.dot(D.upW)).normalize(),fw=flat(D.W.clone().sub(D.Sr.distanceTo(D.W)>.1?D.Sr:D.S)),qS=dvQ(D.upW,fw),qD=dvQ(D.N.clone().negate(),D.U.clone().negate()),
    A=D.walk,B=A+.85,C=B+.42,E=C+.42,F=E+.40,G=F+.15,H=G+2.62,I=H+.26,J=I+.34;
  let st={speed:0,air:false,vy:0,swim:false},dv={},sq=0,wave=[0,0,0],bulge=0,rock=0,fill=0,over=0,puffy=0;
  if(t<A){/* walks up to the window */const k=t/A,e=dvE(k),toS=D.Sw.clone().sub(D.S),f0=toS.lengthSq()>1e-4?flat(toS):fw,f1=flat(D.W.clone().sub(D.Sw));dvPut(dvQ(D.upW,f0.lerp(f1,e*e)),0,D.S.clone().lerp(D.Sw,e));st.speed=A>.3?1.6*Math.sin(Math.PI*k):0;dv=null;}
  else if(t<B){/* takes the knob and swings the window open, leaning back with it */const k=(t-A)/.85,w=dvS(0,.25,k)*(1-dvS(.62,.85,k)),ln=dvS(.28,.5,k)*(1-dvS(.65,.95,k));if(k>.3)once('open',()=>hingeTo(D.mdl,WIN_OPEN));
    dvPut(dvQ(D.upW,flat(D.W.clone().sub(D.Sw))),0,D.Sw);dv={hands:[{w,p:knobWorld(D.mdl),pole:new V3(1,-.5,-.2),palm:new V3(0,-.2,1)},null],ub:[-.28*ln+.18*dvS(.7,.95,k)*(1-dvS(.95,1,k)),.35*w,.10*ln],pit:.35*w,yaw:-.3*w,sy:1-.05*ln};}
  else if(t<C){/* two quick hops back, eyes on the hole */const k=(t-B)/.42,h=Math.abs(Math.sin(k*Math.PI*2));dvPut(dvX(qS,.10),0,D.Sw.clone().lerp(D.Sr,dvE(k)).addScaledVector(D.upW,.13*h));dv={kick:.35*h,flut:.3*Math.sin(k*12.6),pi:.5+.3*h,pid:.25*Math.sin(k*12.6),el:1.2,ab:.2,ub:[.15,0,0],pit:.15,sy:.94+.10*h};once('back',()=>PSND.squelch(0,1.5));}
  else if(t<E){/* the run-up: two bounding steps, arms winding back, then down for the spring */const k=(t-C)/.42,cr=dvS(.66,1,k);dvPut(dvX(qS,.16+.30*cr),0,D.Sr.clone().lerp(D.St,Math.pow(k,1.25)));st.speed=5*(1-cr);st.run=1;
    dv=k>.55?{pi:-1.25*dvS(.55,.95,k),el:.35,ab:.25*cr,kick:.55*cr,ub:[.42*cr,0,0],pit:-.4*cr+.0,sy:1-.26*cr}:null;if(cr>.4)once('coil',()=>PSND.stretch(0));}
  else if(t<F){/* the dive: his middle flies an arc over to the window, arms thrown forward, body turning head first behind them, and he stretches */const k=(t-E)/.40,c0=D.St.clone().addScaledVector(D.upW,.40*S),mc=dvMid(.8),c1=D.W.clone().addScaledVector(D.N,.36*S).addScaledVector(D.U,mc[1]*S).addScaledVector(D.side,-mc[0]*S),e=dvE(Math.min(1,k*1.12));/* the arc ends with his head dead centre in front of the hole */
    const P=c0.lerp(c1,k).addScaledVector(D.upW,4*.20*k*(1-k)*(1+.4*(1-k)));dvPut(dvX(qS,.46).slerp(qD,e),.5,P);const thr=dvS(0,.35,k);
    dv={hands:[0,1].map(i=>({w:thr,m:new V3(i?.15:-.20,.98,.07),pole:new V3(1,0,.1),palm:new V3(-.5,0,.8)})),pi:-1.25*(1-thr),el:.3,kick:.55*(1-dvS(0,.2,k))-.45*Math.sin(Math.PI*Math.min(1,k*1.1)),flut:.18*Math.sin(k*9),ub:[.35*(1-thr)-.22*Math.sin(Math.PI*k),0,0],pit:1.2*thr,sy:.78+.42*dvS(0,.3,k)-.12*dvS(.7,1,k),an:.5};
    st.air=false;sq=dvS(.55,.9,k);once('whee',()=>{PSND.whoosh(0,true);dvPuff(D.St);});}
  else if(t<I){/* inside from here on: in goes the head, and his bottom jams in the ring like a cork. d: how deep his head is, in body heights.
      The beats of being stuck: jolt (im) - legs kicking away (fl) - they give up and droop (dr) - a big shove (w1 wind up, p1) - a bigger one (w2, p2) - a long strain, swelling and trembling (tr) - pop */
    const u=t-G,JM=-.425;let d;fill=dvS(F+.03,G+.02,t);D.rl=0;
    if(t<G){d=JM*dvBack((t-F)/.15);dv={kick:-.5,flut:0,sy:1.1-.22*((t-F)/.15),an:.3};over=.6*dvS(F+.06,G,t);once('slap',()=>{PSND.squelch(0,.9);});}
    else{once('thunk',()=>{PSND.thunk(0);PSND.squelch(.03,.7);dvPuff(D.W.clone().addScaledVector(D.N,.2),4);});
      if(t<H){const im=Math.exp(-u*5.5)*Math.cos(u*24),fl=dvS(.12,.24,u)*(1-dvS(.86,.98,u)),dr=dvS(.92,1.08,u)*(1-dvS(1.30,1.38,u)),w1=dvS(1.34,1.50,u)*(1-dvS(1.52,1.59,u)),p1=dvS(1.52,1.59,u)*(1-dvS(1.68,1.80,u)),w2=dvS(1.72,1.90,u)*(1-dvS(1.92,1.99,u)),p2=dvS(1.92,1.99,u)*(1-dvS(2.10,2.22,u)),tr=dvS(2.16,2.40,u),wr=dvS(1.62,1.74,u)*(1-dvS(1.8,1.9,u));
        const f=u*25,sq1=Math.max(0,Math.sin(u*15));d=JM+.040*im+.012*fl*Math.sin(f*.7)+.018*dr+.040*w1-.030*p1+.045*w2-.040*p2-.030*tr+.008*tr*Math.sin(u*90);
        dv={kick:-.75*im*(1-fl)+.12*fl*Math.sin(f*.5)+.80*dr+1.35*(w1+w2)-.40*(p1+p2)-.30*tr,flut:.92*fl*Math.sin(f)+.14*dr*Math.sin(u*6)+.12*tr*Math.sin(u*80)+.5*wr*Math.sin(u*30),spread:.05*fl+.09*(w1+w2)-.015*(p1+p2)+.02*tr,sy:1+.10*im+.05*fl*Math.sin(f*2)-.10*(w1+w2)+.15*(p1+p2)+.12*tr+.02*tr*Math.sin(u*85),an:.3};
        wave=[.075*fl+.02*dr+.015*tr,.05*fl+.02*tr,u*15+tr*u*30];bulge=.06+.06*fl*sq1;rock=.022*fl*Math.sin(f*.7)-.035*(p1+p2)+.02*(w1+w2)+.035*im-.02*tr+.012*tr*Math.sin(u*70);
        /* how far his cheeks roll out over the rim: out with every wind-up, sucked nearly flat with a shove, and swelling as he strains */
        over=.052+.030*im+.012*fl*Math.sin(f*2)+.014*dr+.022*(w1+w2)-.020*(p1+p2)+.030*tr+.005*tr*Math.sin(u*85);puffy=.050+.030*im+.010*dr+.030*(w1+w2)-.030*(p1+p2)+.035*tr;
        D.rl=.20*fl*Math.sin(u*10)+.16*wr*Math.sin(u*22)+.06*tr*Math.sin(u*60);
        if(fl>.5)once('g'+Math.floor(u*7),()=>{PSND.squelch(0,.8+Math.random()*.6);PSND.rub(.04);});if(dr>.4)once('sigh',()=>PSND.grunt(0,95));if(w1>.5)once('w1',()=>PSND.stretch(0));if(p1>.5)once('p1',()=>PSND.thunk(0));if(wr>.4)once('wr',()=>PSND.rub(0));if(w2>.5)once('w2',()=>PSND.stretch(0));if(p2>.5)once('p2',()=>{PSND.thunk(0);PSND.squelch(.05,1.2);});if(tr>.3)once('tr',()=>{PSND.stretch(0);PSND.grunt(.05,140);});}
      else{/* pop: the cheeks go in with a jerk, the legs whip after them */const k=(t-H)/.26,e=k*k*(1.6-.6*k);d=JM-.030-.88*e;fill=1-dvS(.12,.34,k);over=.05*(1-dvS(0,.12,k));puffy=.05*(1-dvS(0,.15,k));dv={kick:-.42*(1-k)+.35*k,flut:.6*Math.sin(k*20)*(1-k),spread:-.03*k,sy:1.12+.24*Math.sin(Math.PI*k),an:.3};rock=-.07*Math.sin(Math.PI*Math.min(1,k*1.2));once('pop',()=>{PSND.suck(0);OUTSND.pop(.02);});}}
    dv.ab=0;dv.pi=2.4;dv.el=.4;dv.pit=0;dv.ub=[0,0,0];sq=1;dvThru(D,dvX(qD,D.rl||0,new V3(0,1,0)),d,dvS(F-.02,F+.05,t));}
  else{/* he's gone: a puff, and the rocket wobbles after him */const u=t-I;sq=1;avatar.visible=false;rock=.055*Math.exp(-u*7)*Math.cos(u*24+.6);once('gone',()=>{PSND.thunk(.03);dvPuff(D.W.clone().addScaledVector(D.N,.16),6);});
    if(t>J){fp.dive=null;dvEnd(D);if(D.then)D.then();else enterRocketNow();return;}}
  sqzSet(sq,D.W,D.N,D.U);SQZ.uSqG.value=bulge*sq;SQZ.uSqX.value=0;SQZ.uSqF.value=fill;SQZ.uSqB.value.set(over,1,puffy);SQZ.uSqA.value.set(...wave);dvRock(D,rock);dvPlug(D,fill);if(dv)st.dv=dv;toonAnim(T,dt,st);if(T&&(D.arm!==T.armK||D.av!==T)){D.arm=T.armK;D.av=T;sqzPatch(T);}/* armour is put on by the first toonAnim; a new look makes a new figure */sqzHead(T);
  const near=dvS(E-.1,G,t);dvCam(D,dt,D.W.clone().addScaledVector(D.N,2.75-1.05*near).addScaledVector(D.side,2.4-.75*near).addScaledVector(D.U,.65-.15*near),D.W.clone().addScaledVector(D.N,.95-.55*near).addScaledVector(D.U,-.30+.22*near));}
/* ---- out ---- */
function climbOutUpdate(dt){const D=fp.dive,t=(D.t+=dt),T=TOON.av||hsAv(),S=LITTLE.S,once=(k,f)=>{if(!D.snd[k]){D.snd[k]=1;try{f();}catch(e){}}};avatar.visible=true;if(!D.init){dvInit(D,T);hingeTo(D.mdl,0);}
  const fwd=D.N.clone().addScaledVector(D.up,-D.N.dot(D.up)).normalize(),qO=dvQ(D.N,D.U.clone().negate()),qS=dvQ(D.up,fwd),A=.38,B=A+.24,C=B+.72,E=C+.30,F=E+1.20,G=F+.70,H=G+.38,I=H+.55;
  let st={speed:0,air:false,vy:0,swim:false},dv={},sq=1,ax=0,bulge=.12,rock=0,wave=[0,0,0],fill=0,over=0,puffy=0;
  if(t<F){let d,rl=0;const j=.0;
    if(t<A){d=-.62;if(t>.10)once('open',()=>{hingeTo(D.mdl,WIN_OPEN);OUTSND.creak(0);});dv={sy:1};}
    else if(t<B){/* pop: his head */const k=(t-A)/.24;d=-.62+.93*dvBack(k);once('head',()=>PSND.squelch(0,1.25));dv={sy:1.12-.12*k,an:.6,pit:2.2*k};}
    else if(t<C){/* a look to one side, then the other */const u=(t-B)/.72,y=1.05*dvS(.02,.22,u)*(1-dvS(.42,.60,u))-1.05*dvS(.42,.60,u)*(1-dvS(.86,1,u));d=.31+.015*Math.sin(u*9)-.05*dvS(.88,1,u);dv={yaw:y,pit:2.2-.25*Math.abs(y),an:.6,sy:1+.02*Math.sin(u*12)};if(u>.05)once('l1',()=>PSND.rub(0));if(u>.45)once('l2',()=>PSND.rub(0));rock=-.012*y;}
    else if(t<E){/* the shoulders: squeezed out one after the other, arms springing loose */const u=(t-C)/.30;d=.26+.20*dvBack(u);rl=.35*Math.sin(u*Math.PI*2)*(1-u*.4);ax=dvS(.45,.7,u);dv={pit:2.0,sy:1.15-.12*u,an:.6,yaw:.3*Math.sin(u*9)};once('sh',()=>{PSND.squelch(0,.8);PSND.squelch(.14,1.0);});bulge=.3;}
    else{/* hands flat on the hull either side, two heaves, a tremble, and... */const u=t-E,p1=dvS(.12,.26,u)*(1-dvS(.36,.50,u)),p2=dvS(.52,.66,u)*(1-dvS(.74,.86,u)),p3=dvS(.88,1.05,u),p=p1+p2+p3,sh=.02*(p1+p2)*Math.sin(u*70)+.03*p3*Math.sin(u*85);d=.46+.045*(p1+p2)+.075*p3+.02*dvS(.3,.8,u);ax=1;rl=.10*Math.sin(u*11)*(1-p3)+sh;
      dv={sy:1+.10*(p1+p2)+.20*p3-.05*(1-p),an:.32,pit:2.0+.5*p-.9*(1-p)*dvS(.1,.3,u),yaw:.45*Math.sin(u*14)*(1-p)+sh*3,ub:[-.18*p+.12*(1-p),.10*Math.sin(u*11)*(1-p),0]};bulge=.10+.10*p;rock=-.018*p+.5*sh;/* his waist fills the hole just like his bottom does going in */fill=dvS(0,.14,u);over=.040+.016*(1-p)-.014*(p1+p2)+.022*p3+.4*sh;puffy=.030+.02*p3;
      if(u>.1)once('h1',()=>{OUTSND.grunt(0,150);OUTSND.stretch(.02);});if(u>.5)once('h2',()=>{OUTSND.grunt(0,170);OUTSND.squeak(.03,900);});if(u>.88)once('h3',()=>OUTSND.strain(0));}
    if(ax>0){const w=ax*(t<E?.35:1),M=D.mdl;dv.hands=[0,1].map(i=>{/* face down, head out: his right hand goes to the window's own -x side. The other one goes under the glass, which hangs open on that side */const a=(i?1:-1)*(i?.66:.52)*-1;return{w:w*dvS(E-.12,E+.10,t),p:M.localToWorld(new V3(Math.sin(a)*.475,GLASS_C.y+(i?-.02:-.27),Math.cos(a)*.475)),pole:new V3(1,.75,.1),palm:new V3(0,-1,.1)};});dv.ab=.5+.8*Math.sin(Math.min(1,(t-C)/.45)*Math.PI);dv.pi=.3;dv.el=.5;}
    else{dv.ab=-.1;dv.pi=.15;dv.el=.3;}
    dvThru(D,dvX(qO,rl,new V3(0,1,0)),d,1,-1);dv.kick=.0;dv.flut=0;}
  else if(t<G){/* out like a cork: over he goes, tucked in the middle, opening for the ground. Quickly away from the hull first, so nothing brushes it */const k=(t-F)/.70,m0=dvMid(.34),c0=D.W.clone().addScaledVector(D.N,.255*S).addScaledVector(D.U,m0[1]*S).addScaledVector(D.side,m0[0]*S),c1=D.S.clone().addScaledVector(D.up,.5*S),P=c0.lerp(c1,1-Math.pow(1-k,1.6)).addScaledVector(D.up,4*.62*k*(1-k)),kr=Math.max(0,(k-.12)/.86),e=Math.min(1,kr*.5+.5*dvE(kr)),tk=dvS(.10,.35,k)*(1-dvS(.66,.90,k)),op=dvS(.7,.95,k);
    sq=1-dvS(.14,.32,k);ax=1;dvPut(dvX(qS,Math.PI*(.5+1.5*e)),.5,P);dv={kick:1.35*tk+.35*op,spread:.05*op,pi:1.0*tk+.5*op,ab:.4+.9*op*1.0-.3*tk,el:1.1*tk+.2,ub:[.45*tk-.2*op,0,0],pit:-.6*tk,sy:1.28-.28*dvS(0,.3,k)-.12*tk+.10*op,an:.5};
    wave=[.05*(1-k),0,k*20];fill=1-dvS(0,.10,k);over=.04*fill;once('pop',()=>{OUTSND.pop(0);OUTSND.whistle(.04);dvPuff(D.W.clone().addScaledVector(D.N,.2),4);});rock=.035*Math.exp(-k*5)*Math.cos(k*20);}
  else if(D.wet){/* the sea: under he goes, up he bobs, and swims, facing the shore; the camera comes round behind him */const u=t-G;if(u>2.3){fp.dive=null;dvEnd(D);fp.p.copy(D.up);fp.y=null;fp.f.copy(fwd);lockPointer();if(fp.tpAfter!=null){fp.tp=fp.tpAfter;fp.tpAfter=null;}camBlendFrom(camera.position,camera.quaternion,1.1,D.S.clone().addScaledVector(D.up,.9).addScaledVector(fwd,6),true);if(D.then)D.then();return;}
    sq=0;once('wet',()=>{sample('props-splash',{g:.9,rate:1.1});dvPuff(D.S.clone().addScaledVector(D.up,.6),9);});const y=-1.0*dvS(0,.32,u)-.75*Math.sin(Math.PI*Math.min(1,u/.95))*Math.exp(-u*.6);/* ends as deep as he treads water */dvPut(qS,0,D.S.clone().addScaledVector(D.up,y+.03*Math.sin(u*3)));st.swim=true;st.under=u<.5;dv=null;}
  else if(t<H){/* lands: folds right down, springs back, arms out for balance */const u=t-G,b=Math.exp(-u*7)*Math.cos(u*17),lo=Math.exp(-u*8);sq=0;dvPut(qS,0,D.S);dv={sy:1-.36*b,ub:[.35*lo,0,.12*Math.sin(u*14)*lo],ab:1.15*lo+.05,pi:.55*lo,el:.25+.5*lo,kick:0,flut:0,spread:.05*lo,pit:.3*lo};once('land',()=>{OUTSND.boing(0);dvPuff(D.S,8);});}
  else if(t<I){/* turns back to the rocket (its window swings shut), so the camera can slip in behind his head */const k=(t-H)/.55,e=dvE(k);sq=0;once('shut',()=>{hingeTo(D.mdl,0);PSND.latch(.25);});dvPut(dvX(qS,Math.PI*e,new V3(0,1,0)),0,D.S);st.speed=1.1*Math.sin(Math.PI*k);dv=null;}
  else{fp.dive=null;dvEnd(D);fp.f.copy(fwd).negate();lockPointer();if(fp.tpAfter!=null){fp.tp=fp.tpAfter;fp.tpAfter=null;}camBlendFrom(camera.position,camera.quaternion,1.1,D.S.clone().addScaledVector(D.up,1.1).addScaledVector(fp.f,6),true);return;}
  sqzSet(sq,D.W,D.N,D.U);SQZ.uSqG.value=bulge*sq;SQZ.uSqX.value=ax;SQZ.uSqF.value=fill;SQZ.uSqB.value.set(over,0,puffy);SQZ.uSqA.value.set(...wave);dvRock(D,rock);dvPlug(D,fill);if(dv)st.dv=dv;toonAnim(T,dt,st);if(T&&(D.arm!==T.armK||D.av!==T)){D.arm=T.armK;D.av=T;sqzPatch(T);}/* armour is put on by the first toonAnim; a new look makes a new figure */sqzHead(T);
  const fe=dvS(F,F+.7,t);let cp=D.W.clone().addScaledVector(D.N,2.0+1.9*fe).addScaledVector(D.side,1.6+1.25*fe).addScaledVector(D.U,.35+.45*fe),look=D.W.clone().addScaledVector(D.N,.5).addScaledVector(D.U,-.05).lerp(D.S.clone().addScaledVector(D.up,.9),fe);
  if(D.wet){const sd=new V3().crossVectors(D.up,fwd);cp.copy(D.W).addScaledVector(fwd,2.0+1.5*fe).addScaledVector(sd,1.9+.9*fe).addScaledVector(D.up,.9+.4*fe);}
  if(D.wet&&t>G){const e=dvS(G+.5,G+2.2,t);cp.lerp(D.S.clone().addScaledVector(D.up,2.1).addScaledVector(fwd,-3.2),e);look.lerp(D.S.clone().addScaledVector(D.up,.35).addScaledVector(fwd,1),e);}
  else if(t>H){const e=dvS(H,I,t);cp.lerp(D.S.clone().addScaledVector(D.up,1.75).addScaledVector(fwd,2.3).addScaledVector(D.side,.5),e);look.lerp(D.S.clone().addScaledVector(D.up,1.2).addScaledVector(fwd,-4),e);}
  dvCam(D,dt,cp,look,t>H?6:4);}
