/* ---------- wet, and drying off ---------- (the rails: 13zx-home-4bath)
   DRY.wet: seconds he stays wet after a swim, a shower or a bath: drops fall off him. A bath mat under him makes it go three times as fast.
   DRY.on = {key,n part of the rail that hangs the towel, c its colour, t seconds, w was he wet}: right click on a towel rail, or by itself when he comes out of the shower or the bath with a rail within DRY.NEAR m. He takes the towel, rubs his head, pulls it to and fro behind his back and hangs it up again (T seconds).
   Third person: cloth() is a strip between his gloves, over his head or behind him. First person: the same towel before the camera. A friend's game gets st.dry = {c,t} (13zy-co-4people, row K).
   Only when wet it does him good (cosy). */
var DRY={wet:0,on:null,NEAR:4,T:4.3,at:rec=>DRY.on&&DRY.on.rec===rec?DRY.on:null};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const TA=.55,TB=2.15,TC=3.60,T=DRY.T;/* takes it · head · back · hangs it up */
/* ================= the towel: a strip along four to five points, w wide, its width towards `up` ================= */
const NX=22,NY=4;
const cloth=()=>{const n=(NX+1)*(NY+1),g=new THREE.BufferGeometry(),I=[],C=new Float32Array(n*3);for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const a=i*(NY+1)+j,b=a+NY+1;I.push(a,b,a+1,a+1,b,b+1);}g.setIndex(I);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),q=new THREE.Mesh(g,m);q.frustumCulled=false;q.raycast=()=>{};q.castShadow=true;let was=null;
  /* in a group: a mesh that hangs on his figure directly is taken for a piece of clothing and moved */const G=new THREE.Group();G.add(q);return{g:G,set(pts,w,side,c){if(c!==was){was=c;const a=new THREE.Color(c[0]),b=new THREE.Color(c[1]);for(let i=0;i<=NX;i++){const s=i===1||i===2||i===NX-1||i===NX-2;for(let j=0;j<=NY;j++)(s?b:a).toArray(C,(i*(NY+1)+j)*3);}g.attributes.color.needsUpdate=true;}
   const P=g.attributes.position,cu=new THREE.CatmullRomCurve3(pts,false,'centripetal');for(let i=0;i<=NX;i++){const u=i/NX,o=cu.getPoint(u),t=cu.getTangent(u),sd=typeof side==='function'?side(u):side,b=sd.clone().addScaledVector(t,-sd.dot(t)).normalize(),n_=V().crossVectors(t,b),e=w*(.55+.45*Math.sin(PI*u)**.5);for(let j=0;j<=NY;j++){const v=j/NY-.5;const q=o.clone().addScaledVector(b,v*e).addScaledVector(n_,-.10*e*(v*v*4)+.03*w*Math.sin(u*21+j*2.1));P.setXYZ(i*(NY+1)+j,q.x,q.y,q.z);}}P.needsUpdate=true;g.computeVertexNormals();}};};
/* where he is in it: take 0..1, head, back (each 0..1 how much), a the rubbing */
const ph=t=>({up:ss(TA-.15,TA+.30,t)*(1-ss(T-.55,T-.15,t)),bk:ss(TB-.12,TB+.28,t)*(1-ss(TC-.10,TC+.30,t)),a:t*15,r:ss(TA+.1,TA+.4,t)*(1-ss(TC-.2,TC,t))});
/* ================= seen from outside ================= */
{const h0=littleHeld;littleHeld=function(Q,dt,st){const own=Q===TOON.av,X=st.dry!==undefined?st.dry:own?DRY.on:null,go=X&&X.t>TA-.2&&X.t<T-.1&&!st.dv&&!st.wr&&!st.lie&&!st.swim&&Q.arm;h0(Q,dt,go?{...st,held:null,swing:null,gun:null}:st);if(!go){if(Q.hdry)Q.hdry.g.visible=false;return;}
  const S=LITTLE.S,A=ph(X.t),B=Q.hdry||(Q.hdry=cloth()),c=Math.cos(A.a)*A.r,k=A.bk,e=A.up;if(B.g.parent!==Q.mov)Q.mov.add(B.g);B.g.visible=e>.02;
  /* his own measures here (times S: metres): feet at 0, shoulders .59, the middle of his head .82 (round, .20), his back at z -.09; a hand's place is its wrist, the palm is .09 further. Hands: in front, at his ears, one up one down behind his back */
  const F=i=>V(i?.13:-.13,.40,.22),H=i=>V(i?.235:-.235,.735+(i?c:-c)*.040,.05+.01*Math.sin(A.a*.5)),K=i=>i?V(.185+.012*c,.585+.030*c,-.045):V(-.215+.012*c,.385+.030*c,-.065),P=i=>F(i).lerp(H(i),e).lerp(K(i),k);
  const pr=P(0),pl=P(1);laHand(Q.arm[0],e,pr,V(-1,-.1-.4*k,-.35),V(.75,.1,-.1),V(.15,1-2*k,-.15));laHand(Q.arm[1],e,pl,V(1,.5-.4*k,-.35),V(-.75,.1,-.1),V(-.15,1,-.15));
  /* over his head, or round his back */const top=V(.02*c,1.055,-.01).lerp(V(0,.460,-.135),k),w=.25-.09*k,mid=s=>V(s*.168,.985,.01).lerp(V(s*.115,.46+(s>0?.100:-.085),-.120),k),down=s=>V(s*.006,-.12,.01).lerp(V(s*.020,s>0?.055:-.055,.01),k),hr=pr.clone().add(V(.02,.09-.18*k,0)),hl=pl.clone().add(V(-.02,.09,-.01*k));
  const L=[hr.clone().add(down(-1)),hr,mid(-1),top,mid(1),hl,hl.clone().add(down(1))].map(v=>v.multiplyScalar(S).add(V(0,-.5*S,0)));B.set(L,w*S,V(0,0,1).lerp(V(0,1,.15),k),X.c);
  Q.U.uPit.value+=(.16*(1-k)+.05*Math.sin(A.a*2)*A.r)*e;Q.U.uYaw&&(Q.U.uYaw.value+=.16*c*(1-k)*e);};}
/* ================= first person ================= */
let FV=null;const off=()=>{if(FV)FV.g.visible=false;};
const eyes=X=>{if(!FV){const g=new THREE.Group();FV={g,B:cloth(),H:[gunHand(false,1),gunHand(true,1)],A:[0,1].map(()=>{const m=new THREE.MeshStandardMaterial({color:0x2b221d,roughness:.7,envMapIntensity:.3}),a=new THREE.Mesh(invhHose(),m),k=new THREE.Mesh(a.geometry,INK_ARM);a.add(k);a.frustumCulled=k.frustumCulled=false;a.raycast=k.raycast=()=>{};return a;})};g.add(FV.B.g,...FV.H.map(h=>h.g),...FV.A);g.traverse(o=>{o.castShadow=false;});snwOff(g);scene.add(g);CLO.fpAdd(g);}
  const g=FV.g,A=ph(X.t),c=Math.cos(A.a)*A.r,e=A.up,k=A.bk,kx=cl(camera.aspect/1.6,.62,1.1),on=e>.01;g.visible=on;if(!on)return;g.position.copy(camera.position);g.quaternion.copy(camera.quaternion);/* it comes up before his eyes, goes over his head (its hem hangs in above), then down behind him */
  const up=e*(1-k),hand=i=>V((i?-1:1)*(.15+.11*e)*kx,-.42+.50*up+.10*e*k+(i?c:-c)*.030,-.40+.03*k);const r=hand(0),l=hand(1);
  const mid=V(.02*c,-.34+.60*up+(1-k)*.02-.30*k,-.36+.10*up),q=x=>mid.clone().add(V(x*kx,-.02*up,0)),pts=[r.clone().add(V(.03,-.15,.02)),r,r.clone().lerp(mid,.55).add(V(.03,.045*up,0)),q(.075),q(-.075),l.clone().lerp(mid,.55).add(V(-.03,.045*up,0)),l,l.clone().add(V(-.03,-.15,.02))];FV.B.g.visible=k<.6;FV.B.set(pts,.165,V(0,.8,.6),X.c);
  FV.H.forEach((h,i)=>{const s=i?-1:1,p=hand(i),u=V(-s*.45,.85,-.1).normalize(),f=V(-s*.5,-.1,-.85);h.set(HANDS.pinch);h.g.scale.setScalar(1.12);handAt(h,p,u,f,HANDS.pinch);h.g.updateMatrix();const w=V(0,HAND_CUFF+.004,-.002).applyMatrix4(h.g.matrix),d=V(0,-1,0).applyQuaternion(h.g.quaternion),sh=V(s*.42*kx,-.58,-.05),L=Math.max(.05,w.distanceTo(sh)*.42),a=FV.A[i];a.material.color.set(fpArmCol());invhHoseSet(a.geometry,w,w.clone().addScaledVector(d,L),sh.clone().setY(sh.y+L*.3),sh,.0235,.032);});};
/* ================= what happens ================= */
const free=()=>!!fp&&!!state&&!fp.sit&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.board&&!fp.swim&&!fp.wr&&!fp.roll&&!flight&&!scope&&!dlg&&!NEED.trip&&!VIT.down&&!VIT.use&&!CAR.on&&!CIN.on&&!PHU.X&&!(HRD&&HRD.on)&&!(RSL&&RSL.carry);
const col=rec=>{const L=styLook(ITEM_BY.towelrail,rec);return n=>[RUG.C(n==='t1'?L.d:L.c),RUG.C(L.e)];};
DRY.cols=(rec,n)=>{try{return col(rec)(n);}catch(e){return['#eee6d7','#2c3d5c'];}};
DRY.go=q=>{if(DRY.on||!free())return false;const P=q.o.userData.parts,n=Math.random()<.5&&!DRY.at(q.r)?'t0':'t1',w=q.o.localToWorld(V(0,.9,.06));useHand(q.o,w,.6);DRY.on={key:q.k,rec:q.r,n,c:DRY.cols(q.r,n),t:0,w:DRY.wet>0,s:-1,v:state.visit};cue('cloth',{at:.3,g:.7});};
DRY.stop=()=>{DRY.on=null;off();};
/* the nearest rail he could reach from where he comes out */
const rail=()=>{const me=V().copy(fp.p).multiplyScalar(R+(fp.y||0));let b=null,d=DRY.NEAR;for(const k in state.items){const r=state.items[k];if(r.type!=='towelrail'||r.bp)continue;const o=objs.items.get(k),e=o?o.position.distanceTo(me):9;if(e<d){d=e;b={o,k,r};}}return b;};
let was=null,sw=false;const mats=()=>{if(!state)return false;const me=V().copy(fp.p).multiplyScalar(R+(fp.y||0));for(const k in state.items){const r=state.items[k];if(r.type==='bathmat'&&!r.bp){const o=objs.items.get(k);if(o&&o.position.distanceTo(me)<.55*(r.sz||1))return true;}}return false;};
const tick=dt=>{dt=Math.min(dt,.05);if(!fp){DRY.wet=0;if(DRY.on)DRY.stop();was=null;sw=false;return;}
  /* out of the water, out of the shower or the bath */const h=fp.hs;if(h)was=h.k;else if(was){if(!fp.sit){if(was==='shower'||was==='bath'){DRY.wet=30;const q=rail();if(q)DRY.auto=.35;else DRY.auto=0;}was=null;}}
  if(fp.swim)sw=true;else if(sw){sw=false;DRY.wet=Math.max(DRY.wet,45);}
  if(DRY.auto>0&&free()){DRY.auto-=dt;if(DRY.auto<=0){const q=rail();if(q)DRY.go(q);}}
  if(DRY.wet>0&&!fp.swim&&!h){const a=DRY.wet;DRY.wet-=dt*(a%1<.5&&mats()?3:1);if(Math.random()<dt*(1.5+DRY.wet*.14)){const U=fp.p,p=V().copy(U).multiplyScalar(R+(fp.y||0)+.15+Math.random()*.6);p.add(V().randomDirection().multiplyScalar(.20));if(fp.tp||p.distanceTo(camera.position)>.45)hsDrops(p,U,1,.25,.1,.013);}if(DRY.wet<=0)DRY.wet=0;}
  const X=DRY.on;if(!X)return;if(!free()||X.v!==state.visit||!objs.items.get(X.key)){DRY.stop();return;}X.t+=dt;const A=ph(X.t),n=Math.floor(A.a/PI);if(A.r>.5&&n!==X.s){X.s=n;cue('towel',{g:.55,rate:.94+.12*Math.random()});}
  if(X.w&&X.t>TC&&!X.ok){X.ok=1;DRY.wet=0;needAdd('cozy',6);needPop(['cozy']);}if(X.t>T-.35&&!X.back){X.back=1;const o=objs.items.get(X.key),w=o.localToWorld(V(0,.9,.06));if(w.distanceTo(camera.position)<2.4)useHand(o,w,.5);cue('cloth',{at:.1,g:.6});}if(X.t>=T)DRY.stop();};
{const a0=avatarUpdate;avatarUpdate=function(dt){safe(tick,dt);a0(dt);const X=DRY.on;if(X&&fp&&!fp.tp&&!LOTCAM.on&&!(ZEN&&ZEN.k>0))safe(eyes,X);else off();};}
cues({/*cues*/
towel:'foley-fabric-slide .4 ~.08 d.24',                       /* rubbing with a towel */
cloth:'foley-fabric-touch .5 + foley-fabric-slide .3 r.9 @.04', /* a towel taken or hung up */
/*end*/});
POKE.towelrail=['Dry off','',[],q=>DRY.go(q)];
}
