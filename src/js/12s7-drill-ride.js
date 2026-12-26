/* ---------- Little and his drill (the drill itself: 12f2) ----------
   Carried: he holds it by both side handles in front of his belly, the chisel pointing ahead and down, trembling a little with the engine.
   Drilling: he swings it upright, hops on, his shoes on the pegs and his fists on the handles, and rides it: every blow throws the body up off
   its spring and him after it, a moment later (squashed as it lands, stretched as he's thrown), the whole thing swaying about; then he hops off.
   In: st.held 'drill' and st.swing {kind:'drill',t,dur,face} (yours: `drillSwing()`, dur null = no end yet; other players' avatars can pass theirs).
   Out: T.drC (both arms, blended in by laNow, 12s1), the shader's legs (uWl, uLg, uLq as on a wall, 12s3), T.mov, the drill's own matrix. */
var DRR={ds:.78,z:.175,lift:.185};   /* the drill's size in his heights, how far in front of him the chisel stands, how high his shoes' floor is lifted */
function drrSwing(){return fp&&fp.tp?drillSwing():null;}
/* his gloves shut round the grips are the user's fist (lhFists, 12s2), his own open ones hidden (uGun 2): undone at the start of every frame, so nothing else he takes finds them */
function drrOpen(T){if(!T.drF)return;T.drF=0;if(T.fists)for(const x of T.fists)x.visible=false;if(T.U.uGun.value===2)T.U.uGun.value=0;}
function drrOff(T){if(T.drC)T.drC.k=0;if(T.drLeg){T.drLeg=0;if(!T.wl)T.U.uWl.value=0;}if(T.drMo!=null){T.U.uMouth.value=T.drMo;T.drMo=null;}if(T.drFace){T.drFace=0;T.root.rotation.y=0;}if(T===TOON.av)T.drTip=null;}
{const h0=littleHeld;littleHeld=function(T,dt,st){drrOpen(T);const own=T===TOON.av,sw=st.swing!==undefined?st.swing:own?drrSwing():null,mine=sw&&sw.kind==='drill';
  h0(T,dt,mine?{...st,swing:null}:st);const o=T.held&&T.held.k==='drill'&&T.held.o;
  if(!o||!o.visible||st.dv||T.wl||T.useR){if(T.drC)drrOff(T);return;}
  const U=T.U,S=LITTLE.S,Q4=()=>new THREE.Quaternion(),E=(x,y,z)=>Q4().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),C=T.drC||(T.drC={k:0,arm:[laNew(),laNew()]}),K=drillBeat(mine?sw.t:null,mine?sw.dur:0),t=T.t,r=K.ride,on=K.on,sc=DRR.ds*S,x0=LITTLE_X0*S;
  C.k=Math.min(1,C.k+dt*6);
  /* ---- where the drill is ---- (his root's space, metres) carried: hung from his hands, it goes with his body and swings with his step */
  const w=Math.min(1,U.uAmp.value),s1=Math.sin(T.ph),put=(1-on)*Math.sin(t*44)*.006,hy=.785*sc;T.mov.updateMatrix();
  const cq=E(-1.13+.05*w*Math.cos(2*T.ph)-.12*T.air,.10*w*s1,put+.05*w*s1),cp=new V3(0,DRILL_AT.y,DRILL_AT.z).multiplyScalar(sc).applyQuaternion(cq).negate().add(new V3(x0,(.405-.5+.012*w*Math.cos(2*T.ph))*S+put*.3,.235*S));
  cp.applyMatrix4(T.mov.matrix);cq.premultiply(T.mov.quaternion);
  /* ridden: the tip in the rock, the body thrown up by each blow, swaying and twisting round the tip */
  const j=()=>(Math.random()-.5)*2*on,lift=K.b*on*.095,rq=E(.05*Math.sin(t*6.1)*on+j()*.012,.16*Math.sin(t*4.3)*on+j()*.02,.075*Math.sin(t*5.2+1)*on+j()*.012),up1=new V3(0,1,0).applyQuaternion(rq);
  const rp=new V3(x0,-.035*S*on,DRR.z*S).addScaledVector(up1,lift*sc);
  const dq=cq.clone().slerp(rq,r),dp=cp.clone().lerp(rp,r);dp.y+=.10*S*K.hop*(1-on);
  /* ---- his body ---- he goes where the pegs go, a beat behind the drill: up after it, squashed when it comes down */
  if(r>.001){const late=Math.pow(Math.abs(Math.sin(Math.PI*(K.p-.16))),.8)*on,M=T.mov,base=new V3(0,DRR.lift*S+late*.085*S,0);
    /* leaning with the drill, round its foot */const lean=E(0,0,0).slerp(rq,.8*on);const p=M.position.clone().add(base);p.x-=x0;p.z-=DRR.z*S;p.applyQuaternion(lean);p.x+=x0;p.z+=DRR.z*S;
    M.position.lerp(p,r);M.position.y+=.16*S*K.hop*(1-on);M.quaternion.slerp(lean.clone().multiply(E(-.07-.05*late,0,0)).multiply(M.quaternion),r);
    const sq=on*(.11*late-.075)+.10*K.hop*(1-on);M.scale.y*=1+sq*r;M.scale.x*=1-.5*sq*r;M.scale.z*=1-.5*sq*r;M.position.y+=.5*S*sq*r*.6;
    T.drFace=1;T.root.rotation.y=(sw.face||0)*Math.min(1,sw.t/.2)*(sw.dur&&sw.t>sw.dur-.2?Math.max(0,(sw.dur-sw.t)/.2):1);}
  else if(T.drFace){T.drFace=0;T.root.rotation.y=0;}
  T.mov.updateMatrix();const Mi=T.mov.matrix.clone().invert(),Bq=T.mov.quaternion.clone().invert(),D=new THREE.Matrix4().compose(dp,dq,new V3(sc,sc,sc)),
    toM=p=>{const q=p.applyMatrix4(Mi);q.y+=.5*S;return q.multiplyScalar(1/S);},dirM=v=>v.applyQuaternion(Bq).normalize();
  o.matrixAutoUpdate=false;o.matrix.multiplyMatrices(Mi,D);o.matrixWorldNeedsUpdate=true;drillPose(o.userData.d,lift,Math.max(on,.3*r),on);
  if(own){T.root.updateWorldMatrix(true,false);T.drTip=new V3(0,.05-lift,0).applyMatrix4(D).applyMatrix4(T.root.matrixWorld);}
  /* ---- the arms ---- fists closed round the grips, knuckles ahead, elbows out */
  const F=C.k>.6?lhFists(T):null;if(F){T.drF=1;U.uGun.value=2;}
  for(let i=0;i<2;i++){const s=i?1:-1,G=i?new V3(-LWA.G.x,LWA.G.y,LWA.G.z):LWA.G.clone(),ax=dirM(new V3(s,-.14,0).applyQuaternion(dq)),fw=dirM(new V3(s*-.10,-.55+.25*r,.80).applyQuaternion(T.mov.quaternion));
    /* the glove hangs fingers down (-y), palm to his leg (x, inwards): the palm goes down onto the grip, the fingers ahead over it, the thumb inwards */
    const f=fw.addScaledVector(ax,-fw.dot(ax)).normalize(),pl=new V3().crossVectors(f,ax).multiplyScalar(s);if(pl.dot(dirM(new V3(0,1,0)))>0)pl.negate();
    const B=(a,b)=>Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,new V3().crossVectors(a,b))),q=B(pl,f).multiply(B(new V3(-s,0,0),new V3(0,-1,0)).invert());
    const at=new V3(s*DRILL_AT.hand,DRILL_AT.y,DRILL_AT.z).applyMatrix4(D),a=C.arm[i];let W;
    if(F){const x=F[i],H=i?new V3().crossVectors(pl,f):new V3().crossVectors(f,pl);x.position.copy(at).applyMatrix4(Mi);x.quaternion.copy(B(H,f));x.visible=true;W=LH_CUFF.clone();if(i)W.z*=-1;W.applyQuaternion(x.quaternion).multiplyScalar(1/S).add(toM(at));}
    else W=toM(at).addScaledVector(pl,-.030).sub(G.applyQuaternion(q));a.S.copy(lwMir(LWA.S,!i));laReach(a,i,W,new V3(s*.9,-.35+.5*r,-.45),null,q);}
  /* ---- the legs ---- shoes on the pegs, knees out; a big blow shakes a shoe loose for a moment */
  if(r>.001){T.drLeg=1;U.uWl.value=r;U.uUb.value.set(0,0,0);U.uHr.value=0;
    for(let li=0;li<2;li++){const s=li?1:-1,H=LW.hip[li],loose=on*Math.max(0,Math.sin(t*7.3+li*2.6)-.35)*1.2,b=Math.pow(Math.abs(Math.sin(Math.PI*(K.p-.24))),.8)*on;
      const N=dirM(new V3(s*(.10+.45*loose),1,.12).normalize().applyQuaternion(dq)),Tb=dirM(new V3(s*.42,0,1).applyQuaternion(dq));Tb.addScaledVector(N,-Tb.dot(N)).normalize();
      const ball=toM(new V3(s*(DRILL_AT.peg.x+.10*loose),DRILL_AT.peg.y+.10*loose+.03*b,DRILL_AT.peg.z+.05+.05*loose).applyMatrix4(D)),A=ball.addScaledVector(N,.105).addScaledVector(Tb,-LW.BALL),HA=A.clone().sub(H),l=HA.length(),dir=HA.clone().multiplyScalar(1/Math.max(l,1e-4)),kn=new V3(s*1.1,.35,.75);
      kn.addScaledVector(dir,-kn.dot(dir)).normalize();const bend=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+.03,l3=Math.max(l/3,.05);
      U.uLg.value[li*3].copy(A);U.uLg.value[li*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bend*1.2);U.uLg.value[li*3+2].copy(A).addScaledVector(N,l3).addScaledVector(kn,bend*.6);
      const q=lwTurn(LW.toe[li],N,Tb);U.uLq.value[li].set(q.x,q.y,q.z,q.w);}
    /* his jaw rattles: an open mouth, now and then clenched */if(T.drMo==null&&on>.2)T.drMo=U.uMouth.value;if(on>.2)U.uMouth.value=Math.sin(t*3.1)>-.3?2:5;}
  else if(T.drLeg){T.drLeg=0;U.uWl.value=0;}
  if(on<=.2&&T.drMo!=null){U.uMouth.value=T.drMo;T.drMo=null;}};}
/* the camera feels it (Settings → camera shake) */
{const v0=vitKick;vitKick=function(cam){v0(cam);const D=DRILL.on;if(!D||!fp||SET.shake===false)return;const K=drillBeat(D.t,D.dur),a=K.on*(fp.tp?.0016:.0034),t=performance.now()/1000;if(a<1e-4)return;cam.rotateX(a*(K.b*1.6-.8)+a*.6*Math.sin(t*83));cam.rotateZ(a*Math.sin(t*61));};}
/* its picture in the bag and on the hotbar */
ICON.drill=IVI('<path d="M3 12.500h26" stroke-width="5.400"/><path d="M3 12.500h26" stroke="#c3cad2" stroke-width="2.200"/><path d="M2.800 12.500h4M25.200 12.500h4" stroke="#e23c2c" stroke-width="3"/><path d="M14 20h4v6h-4Z" fill="#e23c2c"/><path d="m16 31.200 4.400-5.700h-8.800Z" fill="#dfe5ec" stroke-width="1.700"/><path d="M8 6.500c0-1.200.8-2 2-2h12c1.200 0 2 .8 2 2 0 5.500-1.300 10.200-4 13.800-.6.900-1.300 1.200-2.200 1.200h-3.600c-.9 0-1.600-.3-2.200-1.200C9.300 16.700 8 12 8 6.500Z" fill="#ffcf1c"/><path d="M9.800 15.500h12.400l-1 3H10.800Z" fill="#14112b" stroke="none"/><path d="m12 18.500 1.600-3h2.200l-1.600 3ZM16.600 18.500l1.600-3h2.200l-1.600 3Z" fill="#ffe15a" stroke="none"/><path d="M12.500 8h7M12.500 11h7" stroke-width="1.700"/><path d="M10 4.500V2.200H7.800" fill="none" stroke-width="2.400"/>');
