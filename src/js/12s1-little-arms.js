/* ---------- Little's arms ----------
   One set of maths for every pose, from the outside in like a real arm: the shoulder turns the upper arm, the elbow (half way down, not at the glove)
   only ever folds the forearm forward, the wrist trails a little behind. Bones never change length; the shader draws a rubber hose through
   shoulder, elbow and wrist (uAg: shoulder, two points that shape the curve, wrist; uAq: the glove's turn), rounded at the elbow.
   Two ways to say where an arm goes:
   - angles (laAng): raised to the side (uAbR; left uAbR+uAbX), swung forward (uPiR/uPiL), the elbow (T.arm[i].el + uElb), turned in across the chest (tw), wrist (wr).
     Everything on land: walking and running (laWalk), jumping, tools, eating, carrying
   - a place for the hand and a side for the elbow to point (laReach): the swimming strokes (laSwim) and wall riding (12s3)
   Then his body carries them: chest twist (uTw), the lean back of the walk, the spine (uUb) */
var LA={L:new V3(-.135,.548,-.095).distanceTo(new V3(-.222,.395,-.143))/2,a0:new V3(-.087,-.153,-.048).normalize(),X:new V3(1,0,0),Y:new V3(0,1,0),Z:new V3(0,0,1)};
const _laQ=()=>new THREE.Quaternion();
function laNew(){return{S:new V3(),E:new V3(),W:new V3(),Q:_laQ(),el:0,tw:0,wr:0};}
/* from angles. i 0 = his right arm (the -x side), 1 = left: worked out as a right arm and mirrored */
function laAng(o,i,ab,pi,el,tw,wr){const s=i?1:-1,a0=LA.a0.clone(),S=LWA.S.clone();if(i){a0.x*=-1;S.x=2*LITTLE_X0-S.x;}
  const R=_laQ().setFromAxisAngle(LA.X,-pi).multiply(_laQ().setFromAxisAngle(LA.Z,s*ab)),k=new V3(Math.cos(tw),0,s*Math.sin(tw)),F=R.clone().multiply(_laQ().setFromAxisAngle(k,-el));
  /* an arm raised high lifts its shoulder a little */S.y+=.018*Math.max(0,a0.clone().applyQuaternion(R).y+.2);
  o.S.copy(S);o.E.copy(S).addScaledVector(a0.clone().applyQuaternion(R),LA.L);o.W.copy(o.E).addScaledVector(a0.clone().applyQuaternion(F),LA.L);/* bending the elbow, the forearm rolls in too: thumb up, palm to the middle, not palm up */o.Q.copy(F).multiply(_laQ().setFromAxisAngle(a0,s*.95*Math.min(1,Math.max(0,el-.1)/1.1))).multiply(_laQ().setFromAxisAngle(k,wr));return o;}
/* the hand at W (his own space), the elbow out towards `pole`; Q: the glove's turn, or worked out from the forearm with the palm facing `palm` */
function laReach(o,i,W,pole,palm,Q,dir){const s=i?1:-1,S=o.S,d=W.clone().sub(S),l=Math.max(1e-4,d.length()),L=LA.L*Math.max(1,l/(2*LA.L*.985));d.multiplyScalar(1/l);const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),h=Math.sqrt(Math.max(0,L*L-l*l/4));
  o.W.copy(W);o.E.copy(S).addScaledVector(d,l/2).addScaledVector(p,h);
  if(Q)o.Q.copy(Q);else{const f=dir?dir.clone().normalize():W.clone().sub(o.E).normalize(),a0=LA.a0.clone();if(i)a0.x*=-1;const B=(f,n)=>{n=n.clone().addScaledVector(f,-n.dot(f)).normalize();return _laQ().setFromRotationMatrix(new THREE.Matrix4().makeBasis(n,f,new V3().crossVectors(n,f)));};o.Q.copy(B(f,palm)).multiply(B(a0,new V3(-s,0,0)).invert());}return o;}
/* how his arms go as he walks, runs and jumps: into the angles, before anything that wants a hand for itself takes over */
function laWalk(T,dt,st,walk){const U=T.U,s=Math.sin(T.ph),c=Math.cos(T.ph),A=T.arm||(T.arm=[laNew(),laNew()]),land=(1-T.air)*(1-T.sit),run=T.run,ww=Math.min(1,walk*1.5)*(1-run)*land,rw=Math.min(1,walk*1.3)*run*land;
  const J=T.air,jr=Math.max(0,T.jv||0),jf=Math.max(0,-(T.jv||0));U.uAbR.value=U.uPiR.value=U.uPiL.value=0;
  for(let i=0;i<2;i++){const S=i?-s:s,C=i?-c:c,f=.5+.5*S,/* the elbow follows the shoulder a moment later */fl=.5+.5*(S*.88-C*.47);
    /* walking: a loose swing from the shoulder, further forward than back, the elbow giving as it comes forward, the hand trailing.
       running: elbows held at a right angle, driving back past his ribs and up in front of his chest, turned in a little */
    const pi=ww*(.10+(S>0?.72:.58)*S)+rw*(-.14+.80*S)+J*(.42+.62*jr+.10*jf),el=.16*(1-J)*(1-ww)*(1-rw)+ww*(.26+.42*fl)+rw*(1.40+.38*fl)+J*(.62-.15*jf),tw=ww*.12+rw*(.16+.16*f)+J*.15,wr=ww*.26*C+rw*.16*C-J*.12*jf;
    A[i].el=el+T.sit*.45;A[i].tw=tw;A[i].wr=wr;U[i?'uPiL':'uPiR'].value=pi+T.sit*.28;}
  U.uAbR.value=-.10*ww-.10*rw+J*(.10+.16*jf)-.12*T.sit;U.uTw.value=.15*ww*s+.20*rw*s;}
/* something else wants his hands (k 0..1): the walk's elbow, turn-in and wrist give way to these. which: 0 right only, 1 left only */
function laCalm(T,k,el=0,tw=0,which){for(const i of which==null?[0,1]:[which]){const a=T.arm&&T.arm[i];if(!a)continue;a.el+=(el-a.el)*k;a.tw+=(tw-a.tw)*k;a.wr*=1-k;}}
/* swimming strokes: where the hand goes through one stroke (x out from the shoulder, y the way he's swimming, z down in front of him), in arm lengths */
var LA_CRAWL=[[.48,1.0,.50],[.36,.72,.80],[.0,.14,.86],[.05,-.50,.62],[.25,-.86,.12],[.66,-.52,-.34],[.78,.14,-.42],[.66,.74,-.02]],
  LA_BREAST=[[.0,.86,.92],[.30,.82,.72],[.80,.52,.42],[.70,.06,.55],[.06,-.06,.74],[-.24,.12,.72],[-.24,.46,.84],[-.10,.76,.94]];
function laLoop(K,u,i){const n=K.length,x=((u%1)+1)%1*n,a=Math.floor(x),t=x-a,P=k=>K[(a+k+n)%n],r=new V3();r.fromArray([0,1,2].map(j=>{const p=P(-1)[j],q=P(0)[j],v=P(1)[j],w=P(2)[j];return .5*(2*q+(v-p)*t+(2*p-5*q+4*v-w)*t*t+(3*q-p-3*v+w)*t*t*t);}));r.multiplyScalar(LA.L*2);if(!i)r.x*=-1;return r;}
function laSwim(T,i){const w=T.sw,u=w.ph%1,s=i?1:-1,n=Math.max(1e-3,w.br+w.tr+w.cr),b=w.br/n,t=w.tr/n,c=w.cr/n,o=laNew();o.S.copy(lwMir(LWA.S,!i));
  const q=Math.sin(u*Math.PI*2),q2=Math.cos(u*Math.PI*2),W=laLoop(LA_CRAWL,u+(i?.5:0),i).multiplyScalar(c).addScaledVector(laLoop(LA_BREAST,u,i),b).addScaledVector(new V3(s*(.38+.30*q),-.16+.07*q2,.70-.10*q).multiplyScalar(LA.L*2),t);
  const pole=new V3(s*.65,.05,-.8).multiplyScalar(c).addScaledVector(new V3(s*.9,-.55,-.25),b).addScaledVector(new V3(s*.8,-.8,-.3),t),palm=new V3(0,-.75,.65).multiplyScalar(c).addScaledVector(new V3(s*.35*q,-.7,.6),b).addScaledVector(new V3(s*-.25*q2,-1,.25),t);
  return laReach(o,i,W.add(o.S),pole,palm);}
/* the arm as it is now: {S,E,W,Q} in the model's own space (units: his height) */
function laNow(T,i){const U=T.U,A=T.arm||(T.arm=[laNew(),laNew()]),a=A[i],pi=(i?U.uPiL:U.uPiR).value,o=laAng(laNew(),i,U.uAbR.value+(i?U.uAbX.value:0),pi,a.el+.35*Math.max(0,pi)*(1-Math.min(1,a.el))+(i?U.uElb.value.y:U.uElb.value.x),a.tw,a.wr);
  const k=T.swK||0;if(k>.001){const w=laSwim(T,i);o.E.lerp(w.E,k);o.W.lerp(w.W,k);o.Q.slerp(w.Q,k);}
  if(a.hq)o.Q.slerp(a.hq,a.hk);   /* a hand turned by what it holds (12s2) */
  laBody(U,o);const w=T.wl&&T.wl.arm&&T.wl.arm[i],wk=U.uWl.value;if(w&&wk>0){o.S.lerp(w.S,wk);o.E.lerp(w.E,wk);o.W.lerp(w.W,wk);o.Q.slerp(w.Q,wk);}
  const c=T.drC;if(c&&c.k>0){const a=c.arm[i];for(const n of['S','E','W'])o[n].lerp(a[n],c.k);o.Q.slerp(a.Q,c.k);}/* both hands on the drill (12s7) */if(T.djP)ljArm(T,i,o);/* the spin and the star (12s8) */return o;}
/* chest twist and the walk's lean back (the same as the shader does to his chest), and the spine riding a wall */
function laBodyQ(U){const walk=U.uAmp.value*(1-U.uSit.value);return _laQ().setFromAxisAngle(LA.X,-.13*walk).multiply(_laQ().setFromAxisAngle(LA.Y,U.uTw.value));}
function laBody(U,o){const q=laBodyQ(U),c=new V3(-.0255,.42,-.05),b=new V3(0,.42,0),qt=_laQ().setFromAxisAngle(LA.Y,U.uTw.value),ql=_laQ().setFromAxisAngle(LA.X,-.13*U.uAmp.value*(1-U.uSit.value));
  for(const k of['S','E','W']){o[k].sub(c).applyQuaternion(qt).add(c).sub(b).applyQuaternion(ql).add(b);if(U.uWl.value>0)littleUb(U,o[k]);}o.Q.premultiply(q);if(U.uWl.value>0)o.Q.premultiply(littleUbQ(U));return o;}
/* hand both arms to the shader (the last thing littleAnim does) */
function laPut(T){const U=T.U;for(let i=0;i<2;i++){const o=laNow(T,i),j=i*4,A=U.uAg.value,d=o.E.clone().sub(o.S).normalize().dot(o.W.clone().sub(o.E).normalize()),k=2/3+.24*Math.min(1,(1-d)*1.4);
  A[j].copy(o.S);A[j+1].copy(o.S).lerp(o.E,k);A[j+2].copy(o.W).lerp(o.E,k);A[j+3].copy(o.W);U.uAq.value[i].set(o.Q.x,o.Q.y,o.Q.z,o.Q.w);}}
