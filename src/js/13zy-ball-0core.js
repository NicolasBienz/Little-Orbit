/* ---------- basketball: the ball, the hoop's ring and net, the room it is played in ----------
   Files: -0core (here) · -1things (ball, hoops, courts in the build menu) · -2body (how a player moves) · -3play (he plays: keys, camera, shooting) · -4moves (dunks) · -5match (computer players, rules, score) · 13zy-co-ball (friends).
   Everything is reckoned in the metres of the thing it is played at (S, a "space"): x across, y up from its floor, z along; flat on a lot, bent round the planet for a hoop in the open.
     BAL.space(o, rec) → S {o, rec, flat, W(x,y,z,out) → the world, F(x,z,Object3D) a frame standing there, L(world) → [x,y,z], hoops:[{x,y,z,f the way its board faces (+1 = +z), net, bend}], K a court's measures or null, floor its height}
   A ball B: {p, v, w spin, q, held, last who touched it}. BAL.fly(S,B,dt,ev) moves a free one: floor, ring, board, post, net; ev(name, strength, hoop) for 'floor' 'rim' 'board' 'net' 'in'.
   BAL.aim(from, hoop, angle) → the speed that drops it through the middle. Measures are real ones times .74 (Little is 1.4 m tall). */
var BAL={G:9.2,r:.122,RR:.235,RT:.013,H:2.26,BW:1.32,BH:.78,/* the board's lower edge under the ring, its face behind the ring's middle */BD:.115,BZ:.268,S:new Map(),err:null,
 C:{hw:5.64,hl:10.6,rim:1.165,r3:5.36,c3:4.96,ft:4.29,key:1.805,cr:1.35,ra:.90}};
cues({ballFloor:'impact-medium-soft .34 r1.05 ~.05 d.20 + impact-heavy-soft .22 r1.9 d.12',ballWood:'impact-medium-soft .34 r1.15 ~.05 d.20 + kn-impact-plank-medium-000 .20 r.62 d.16',ballHand:'kn-impact-soft-medium-000 .09 r1.5 ~.08 d.10',ballCatch:'kn-impact-soft-medium-000 .22 r1.25 ~.06 d.14 + click-clap-medium .05 r.8',
 ballRim:'kn-impact-metal-medium-000|kn-impact-metal-medium-003 .26 r.82 ~.05 d.5 + kn-impact-bell-heavy-001 .05 r1.3 d.5',ballBoard:'kn-impact-plank-medium-000 .34 r.78 ~.05 d.3 + impact-medium-soft .22 r1.2 d.15',ballGlass:'kn-impact-glass-heavy-001 .07 r.6 d.25 + impact-medium-soft .34 r.9 d.2',ballSteel:'kn-impact-plate-medium-001 .30 r.7 ~.05 d.35',
 ballNet:'swish-soft .50 r1.25 ~.05 + foley-fabric-slide .22 r1.5 d.25',ballChain:'gd-links .30 r1.5 d.35 + kn-impact-metal-light-003 .14 r1.4',ballSqueak:'car-squeal .035 r2.5 ~.12 d.09 o.1|.25|.4',ballStep:'impact-light-soft .10 r.9 ~.1 d.12',ballDunk:'kn-impact-metal-heavy-001 .42 r.78 d.7 + impact-heavy-firm .40 + sub-creak1 .10 r1.5 d.5 @.06',ballGreen:'notification-success-pluck .20 r1.12',ballWhoosh:'whoosh-medium-soft .16 r1.3 ~.06',ballLand:'impact-medium-soft .24 r.8 ~.06 d.18'});
{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),_a=V(),_b=V(),_c=V(),_d=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4();
/* ================= the room ================= */
BAL.space=(o,rec)=>{o.updateMatrixWorld(true);const Q=o.getWorldQuaternion(new THREE.Quaternion()),O=o.getWorldPosition(V()),X=V(1,0,0).applyQuaternion(Q),Y=V(0,1,0).applyQuaternion(Q),Z=V(0,0,1).applyQuaternion(Q),flat=!!rec.lot,K=BAL.kind(rec),r0=O.length(),iq=Q.clone().invert(),up=O.clone().normalize();
 const S={o,rec,flat,K,O,Q,X,Y,Z,floor:K?.020:0,hoops:K?K.hoops.map(h=>({...h})):[{x:0,z:.62,f:1}]};
 /* in the open: straight on over the round ground from the hoop's foot */
 S.W=flat?(x,y,z,w=V())=>w.copy(O).addScaledVector(X,x).addScaledVector(Y,y+S.floor).addScaledVector(Z,z):(x,y,z,w=V())=>{const d=Math.hypot(x,z);if(d<1e-5)return w.copy(up).multiplyScalar(r0+y);const a=d/r0;w.copy(X).multiplyScalar(x/d).addScaledVector(Z,z/d);w.addScaledVector(up,-w.dot(up)).normalize();return w.multiplyScalar(Math.sin(a)).addScaledVector(up,Math.cos(a)).multiplyScalar(r0+y);};
 S.L=flat?w=>{_a.copy(w).sub(O).applyQuaternion(iq);return[_a.x,_a.y-S.floor,_a.z];}:w=>{const l=w.length(),c=cl(w.dot(up)/l,-1,1),a=Math.acos(c);_a.copy(w).addScaledVector(up,-w.dot(up));if(_a.lengthSq()<1e-10)return[0,l-r0,0];_a.normalize();return[_a.dot(X)*a*r0,l-r0,_a.dot(Z)*a*r0];};
 S.F=(x,z,f=new THREE.Object3D())=>{S.W(x,0,z,f.position);if(flat)f.quaternion.copy(Q);else{_b.copy(f.position).normalize();_q.setFromUnitVectors(up,_b);f.quaternion.copy(_q).multiply(Q);}return f;};
 S.up=(x,z,w=V())=>flat?w.copy(Y):S.W(x,0,z,w).normalize();
 for(const h of S.hoops){h.y=BAL.H-(K?S.floor:0);h.bend=0;h.bv=0;h.net=null;}return S;};
/* what is played on: a court's hoops and lines (-1things), null = one hoop by itself */
BAL.kind=rec=>BAL.COURT&&BAL.COURT[rec.type]||null;
/* ================= a ball ================= */
BAL.ball=()=>({p:V(),v:V(),w:V(),q:new THREE.Quaternion(),held:null,last:null,still:0,t:0,thru:null});
const hitN=(B,n,depth,e,mu)=>{/* off a surface with normal n: bounce e, grip mu (spin and slide trade) */B.p.addScaledVector(n,depth);const vn=B.v.dot(n);if(vn>=0)return 0;const r=BAL.r;/* how the ball's skin slides over it */_c.copy(B.w).cross(_d.copy(n).multiplyScalar(-r)).add(B.v);_c.addScaledVector(n,-_c.dot(n));B.v.addScaledVector(n,-(1+e)*vn);const sl=_c.length();if(sl>1e-4){const j=Math.min(mu*(1+e)*-vn,sl*.4);_c.multiplyScalar(-j/sl);B.v.add(_c);/* a hollow ball: I = 2/3 m r² */B.w.add(_d.copy(n).multiplyScalar(-r).cross(_c).multiplyScalar(1.5/(r*r)));}return-vn;};
BAL.fly=(S,B,dt,ev=()=>{})=>{const r=BAL.r,n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,RR=BAL.RR,rt=r+BAL.RT;B.t+=dt;
 for(let i=0;i<n;i++){B.v.y-=BAL.G*h;B.v.multiplyScalar(1-.05*h);const py=B.p.y;B.p.addScaledVector(B.v,h);
  if(B.p.y<r){const v=hitN(B,_a.set(0,1,0),r-B.p.y,-B.v.y<.55?0:.76,.5);if(v>.5)ev('floor',v);/* rolling */else{const k=Math.exp(-.55*h);B.v.x*=k;B.v.z*=k;B.w.set(B.v.z/r,B.w.y*k,-B.v.x/r);}}
  for(const H of S.hoops){const dx=B.p.x-H.x,dz=B.p.z-H.z,dy=B.p.y-H.y;if(dx*dx+dz*dz>4||dy>1.6)continue;
   /* the ring: the nearest point of the circle */const d=Math.hypot(dx,dz);if(Math.abs(dy)<rt+.02&&d>1e-4){const ux=dx/d,uz=dz/d;_b.set(B.p.x-H.x-ux*RR,dy,B.p.z-H.z-uz*RR);const l=_b.length();if(l<rt&&l>1e-5){const v=hitN(B,_b.multiplyScalar(1/l),rt-l,.52,.35);if(v>.25){ev('rim',v,H);H.bv+=v*.10*cl((dz*H.f)/RR+.4,0,1);}}}
   /* the board: a thin box */const bz=H.z-H.f*BAL.BZ,x=cl(B.p.x,H.x-BAL.BW/2,H.x+BAL.BW/2),y=cl(B.p.y,H.y-BAL.BD,H.y-BAL.BD+BAL.BH),z=H.f>0?cl(B.p.z,bz-.045,bz):cl(B.p.z,bz,bz+.045);_b.set(B.p.x-x,B.p.y-y,B.p.z-z);const l=_b.length();if(l<r&&l>1e-5){const v=hitN(B,_b.multiplyScalar(1/l),r-l,.62,.3);if(v>.25)ev('board',v,H);}
   /* the piece that holds the ring */if(Math.abs(dx)<.05+r&&Math.abs(dy)<.02+r&&-dz*H.f>RR&&-dz*H.f<BAL.BZ+.02){const v=hitN(B,_a.set(Math.sign(dx)*.3||.3,1,0).normalize(),.004,.4,.3);if(v>.3)ev('rim',v,H);}
   /* the post behind it */if(H.pole!=null){const pz=H.z-H.f*H.pole,ex=B.p.x-H.x,ez=B.p.z-pz,e=Math.hypot(ex,ez),pr=(H.pr||.06)+r;if(e<pr&&e>1e-4&&B.p.y<H.y+.3){const v=hitN(B,_a.set(ex/e,0,ez/e),pr-e,.55,.3);if(v>.4)ev('rim',v*.6,H);}}
   /* through it, from above */if(d<RR&&py>H.y&&B.p.y<=H.y&&B.v.y<0){B.thru=H;B.thrT=0;ev('in',-B.v.y,H);}
   /* the net holds it a little and guides it to its middle */if(B.thru===H&&dy<0){if(dy>-.40&&d<RR+.05){const k=dy/-.40,m=RR-.02-.085*k-r*.62;B.v.y*=1-3.2*h;B.v.x*=1-4*h;B.v.z*=1-4*h;if(d>m){B.v.x-=dx/d*30*(d-m)*h*4;B.v.z-=dz/d*30*(d-m)*h*4;}}else B.thru=null;}
   else if(dy<-.02&&dy>-.34&&d<RR+.02&&d>.06){/* from outside against the net */const k=14*h;B.v.x+=dx/d*k*.6;B.v.z+=dz/d*k*.6;if(H.net)H.net.poke=1;}}}
 _a.copy(B.w);const s=_a.length();if(s>.01)B.q.premultiply(_q.setFromAxisAngle(_a.multiplyScalar(1/s),Math.min(s,40)*dt)).normalize();B.still=B.v.lengthSq()<.02&&B.p.y<r+.01?B.still+dt:0;};
/* a throw from p that falls through the ring's middle: th = how steep it leaves (radians) */
BAL.aim=(p,c,th,out=V())=>{const dx=c.x-p.x,dz=c.z-p.z,d=Math.max(.02,Math.hypot(dx,dz)),dy=c.y-p.y,g=BAL.G;let q=d*Math.tan(th)-dy;while(q<.08&&th<1.5){th+=.03;q=d*Math.tan(th)-dy;}const v=Math.sqrt(g*d*d/(2*Math.cos(th)**2*q));return out.set(dx/d*Math.cos(th)*v,Math.sin(th)*v,dz/d*Math.cos(th)*v);};
/* air takes a little: how much faster so it still arrives (found by trying) */
BAL.shot=(p,c,th)=>{const v=BAL.aim(p,c,th),w=V(),q=V();let k=1;for(let it=0;it<4;it++){q.copy(p);w.copy(v).multiplyScalar(k);let t=0;while(t<4&&!(w.y<0&&q.y<=c.y)){w.y-=BAL.G*.004;w.multiplyScalar(1-.05*.004);q.addScaledVector(w,.004);t+=.004;}const d=Math.hypot(c.x-p.x,c.z-p.z),g=Math.hypot(q.x-p.x,q.z-p.z);if(d<.05)break;k*=1+(d-g)/d*.5;}return v.multiplyScalar(k);};
/* ================= the net ================= cords as a picture on a skin of 12 x 6 points, each on a spring, the lower ones trailing the upper ones */
const NU=12,NR=6,NL=.37,netTex={};const netPic=k=>netTex[k]||(netTex[k]=(()=>{const c=cv(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineCap='round';const n=12,m=5,dx=w/n,dy=h/m,ln=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();};const C=k==='chain'?['#20242c','#c9d2dc']:k==='red'?['#1a120c','#d8432f']:['#1a120c','#fffaf0'];
  for(const[wd,col]of[[17,C[0]],[9,C[1]]]){x.strokeStyle=col;x.lineWidth=wd;if(k==='chain')x.setLineDash(wd===17?[]:[11,9]);for(let j=0;j<m;j++)for(let i=-1;i<=n;i++){const o=(j%2)*.5;ln((i+o)*dx,j*dy,(i+o+.5)*dx,(j+1)*dy);ln((i+o+1)*dx,j*dy,(i+o+.5)*dx,(j+1)*dy);}x.setLineDash([]);if(k!=='chain')for(let i=0;i<=n;i++){x.beginPath();x.arc((i+.5)*dx,h-8,wd*.55,0,7);x.fillStyle=col;x.fill();}}});
  const t=tex(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return new THREE.MeshToonMaterial({map:t,gradientMap:toonGrad,transparent:false,alphaTest:.42,side:THREE.DoubleSide});})());
const netR=k=>BAL.RR-.006-.088*Math.pow(k,.62)+.014*Math.max(0,k-.75)*4*.5;
BAL.net=kind=>{const g=new THREE.BufferGeometry(),n=(NU*2+1)*(NR+1),P=new Float32Array(n*3),U=new Float32Array(n*2),I=[],W=NU*2+1,N={g,P0:null,off:new Float32Array(n*3),vel:new Float32Array(n*3),on:0,poke:0};
 for(let j=0;j<=NR;j++)for(let i=0;i<W;i++){const a=i/(W-1)*PI*2,k=j/NR,r=netR(k),o=(j*W+i)*3;P[o]=Math.cos(a)*r;P[o+1]=-k*NL;P[o+2]=Math.sin(a)*r;U[(j*W+i)*2]=i/(W-1);U[(j*W+i)*2+1]=1-k;if(j<NR&&i<W-1){const q=j*W+i;I.push(q,q+1,q+W,q+1,q+W+1,q+W);}}
 N.P0=P.slice();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=N.m=new THREE.Mesh(g,netPic(kind||'rope'));m.castShadow=true;m.userData.soft=1;m.userData.noInk=1;
 /* bp: the ball's middle from the ring's, or null */
 N.tick=(dt,bp)=>{const near=bp&&bp.y<.16&&bp.y>-NL-.3&&Math.hypot(bp.x,bp.z)<BAL.RR+.2;if(near||N.poke)N.on=1.6;N.poke=0;if(N.on<=0)return;N.on-=dt;const A=g.attributes.position.array,O=N.off,S=N.vel,st=Math.max(1,Math.ceil(dt/.008)),h=dt/st,rb=BAL.r+.012;
  for(let s=0;s<st;s++)for(let j=1;j<=NR;j++)for(let i=0;i<W-1;i++){const o=(j*W+i)*3,u=((j-1)*W+i)*3;for(let c=0;c<3;c++){const pull=O[u+c]*.94-O[o+c];S[o+c]+=(pull*420-O[o+c]*(c===1?95:60)-S[o+c]*7.5)*h;O[o+c]+=S[o+c]*h;}
   if(near){const x=N.P0[o]+O[o]-bp.x,y=N.P0[o+1]+O[o+1]-bp.y,z=N.P0[o+2]+O[o+2]-bp.z,d=Math.hypot(x,y,z);if(d<rb&&d>1e-4){const e=(rb-d)/d;O[o]+=x*e;O[o+1]+=y*e*.6;O[o+2]+=z*e;S[o]*=.8;S[o+2]*=.8;S[o+1]+=(bp.vy||0)*h*9;}}}
  const dead=N.on<=0;for(let j=0;j<=NR;j++)for(let i=0;i<W;i++){const o=(j*W+i)*3,q=(j*W+(i%(W-1)))*3;for(let c=0;c<3;c++){if(dead)O[q+c]=S[q+c]=0;A[o+c]=N.P0[o+c]+O[q+c];}}g.attributes.position.needsUpdate=true;};
 /* the flick as the ball is out of it: its end jumps up */N.flick=v=>{N.on=1.8;for(let j=2;j<=NR;j++)for(let i=0;i<W-1;i++)N.vel[(j*W+i)*3+1]+=v*(j/NR)*(1+.3*Math.sin(i));};return N;};
/* ================= its look ================= six balls; the same picture for the thing in the build menu and the one in play */
const BL={};BAL.LOOK={classic:['Classic','#e07a2c','#1c1310'],leather:['Old leather','#9a5a2c','#3a2012'],street:['Street','#d8432f','#fff2da'],two:['Two colours','#3f74d8','#fff2da'],gold:['Golden','#e9b033','#5a3510'],night:['Midnight','#2a2a38','#ffd23f']};
/* seams worked out on the ball itself: two rings and the two curves between them */
BAL.pic=k=>BL[k]||(BL[k]=(()=>{const[,c,s]=BAL.LOOK[k]||BAL.LOOK.classic,W=768,H=384,o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d'),I=x.createImageData(W,H),hx=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=hx(c),Z=hx(s),B=k==='two'?hx('#f6c95a'):A;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const t=(j+.5)/H*PI,f=(i+.5)/W*2*PI,X=Math.sin(t)*Math.cos(f),Y=Math.cos(t),K=Math.sin(t)*Math.sin(f);let d=Math.min(Math.abs(Y),Math.abs(X));/* the curved seam: a wide oval on each side */const e=Math.acos(Math.min(1,Math.abs(K)))-.78+.24*(Y*Y-X*X)/(Y*Y+X*X+1e-6);d=Math.min(d,Math.abs(e)*.95);const pan=e<0||(X*Y>0),m=d<.030?1:d<.040?1-(d-.030)/.010:0,g=1+.05*((Math.sin(f*92)*Math.sin(t*92))>.2?1:-1)*(Math.sin(t)>.25?1:0),q=(j*W+i)*4;
  const P=pan?A:B;for(let n=0;n<3;n++)I.data[q+n]=Math.min(255,(P[n]*(1-m)+Z[n]*m)*(m>.5?1:g));I.data[q+3]=255;}x.putImageData(I,0,0);const t=tex(o);t.anisotropy=8;return t;})());
const BG=()=>BAL.geo||(BAL.geo=new THREE.SphereGeometry(BAL.r,36,24));
BAL.mesh=look=>{const g=new THREE.Group(),m=new THREE.Mesh(BG(),new THREE.MeshToonMaterial({map:BAL.pic(look),gradientMap:toonGrad}));m.castShadow=true;g.add(m);const i=new THREE.Mesh(BG(),INK_THIN);i.userData.ink=1;g.add(i);g.userData.m=m;return g;};
BAL.show=(S,B,g)=>{S.W(B.p.x,B.p.y,B.p.z,g.position);S.F(B.p.x,B.p.z,fr);g.quaternion.copy(fr.quaternion).multiply(B.q);};const fr=new THREE.Object3D();
/* ================= its sounds ================= quieter with the distance from the eye */
BAL.say=(S,n,p,g=1,rate=1)=>{S.W(p.x,p.y,p.z,_d);const d=_d.distanceTo(camera.position),k=g/(1+Math.max(0,d-2.5)*.14);if(k>.03)try{cue(n,{g:k,rate});}catch(e){}};
}
