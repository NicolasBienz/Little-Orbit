/* ---------- the Red Monster's upright hands: you wall-ride them (13i8) ----------
   The user's wish: hands held out flat like a wall, that you have to ride along and leap off to reach the next hand.
   - No hand floats with its top between BHW.LO and BHW.HI metres (13i2 fits), more than a super jump with a double jump makes, so an upright hand is the only way up. BHW.N of them round the hall (bhWallLinks, called from
     bhTry): A, a hand you jump from; W, the upright one, its fingers pointing on and up by BHW.UP; B, where you land. All on one line: hold forward, jump off A's edge beside the hand, and you run up along it.
     A.nb holds B and A.via[B] the upright hand, so bhReachAll and the bot know the way. They never strike, leave or grab (h.wl), and they're yellow-orange, brighter while you ride (h.lit).
   - The ride is 11b's: bhWallGroups gives it the hand as a wall, its face read off the hand's own shape at the height you run (bhFace); running takes you up the slope (g.sl); at the end he's flung on (bhWallOff).
   - h.wl {x z y its middle (floor coordinates), e u n (his group's frame): along, up, out of the side you ride}. bhWallPen: you can't walk through one. ---------- */
var BHW={LO:7,HI:12.5,N:4,UP:.5,G0:.7,G1:4.3,RISE:6.0};
const _bwA=new THREE.Vector3(),_bwB=new THREE.Vector3(),_bwM=new THREE.Matrix4();
/* half its length along the floor */
const bhWallLen=()=>bhHalf(5)*Math.cos(BHW.UP);
/* the face at s metres along and dy over its middle: {t: how far out it is, o: how far outside its outline (0: on it)} */
function bhFace(h,s,dy){const K=bhShapes()[h.pose],S=K.sol||(K.sol=bhSolid(K)),c=Math.cos(BHW.UP),q=Math.sin(BHW.UP),x=(s*c+dy*q)/h.S,z=(-s*q+dy*c)*h.wl.zs/h.S*(h.mir?-1:1),i=Math.floor((x-S.x0)/S.d),j=Math.floor((z-S.z0)/S.d);if(i<0||j<0||i>=S.N||j>=S.N)return{t:0,o:9};const k=i*S.N+j;return{t:S.t[k]*h.S,o:S.o[k]*h.S};}
function bhWallFrame(h){const w=h.wl;bhP(w.x,w.y,w.z,h.P);const u=w.u=h.P.clone();u.y+=R;u.normalize();w.e.addScaledVector(u,-w.e.dot(u)).normalize();w.n.addScaledVector(u,-w.n.dot(u)).addScaledVector(w.e,-w.n.dot(w.e)).normalize();
  const X=w.e.clone().multiplyScalar(Math.cos(BHW.UP)).addScaledVector(u,Math.sin(BHW.UP)),Z=new THREE.Vector3().crossVectors(X,w.n);w.zs=Z.dot(u)>0?1:-1;h.Q.setFromRotationMatrix(_bwM.makeBasis(X,w.n,Z));h.Pp.copy(h.P);h.Qp.copy(h.Q);w.done=1;}
/* is a place (a hand of half width r, top at y) in the way of an upright hand, or of the run along it? */
function bhWallHit(H,x,z,y,r){const T=Math.tan(BHW.UP),L=bhWallLen();for(const h of H){const w=h.wl;if(!w)continue;const dx=x-w.x,dz=z-w.z,s=dx*w.e.x+dz*w.e.z,d=dx*w.n.x+dz*w.n.z,m=w.y+Math.max(-L,Math.min(L,s))*T;
    if(Math.abs(s)<L+.4+r&&Math.abs(d)<1.3+r&&y>m-4.6&&y<m+3.6+r)return true;if(s>-L-2.6-r&&s<L+3.8+r&&d>.6-r&&d<2.8+r&&y>m-2.4&&y<m+2.6+r)return true;}return false;}
function bhWallLinks(H,mk,fits,take,rnd,g0){const out=[],rr=(a,b)=>a+(b-a)*rnd(),T=Math.tan(BHW.UP),L=bhWallLen(),K=bhShapes().open,S=K.sol||(K.sol=bhSolid(K)),Sc=bhHalf(5)/K.half,face=S.t[Math.floor(-S.x0/S.d)*S.N+Math.floor(-S.z0/S.d)]*Sc;
  const free=(x,z,y,e,n)=>{for(let k=-3;k<=3;k++){const s=k/3*(L+.6),px=x+e.x*s,pz=z+e.z*s,m=y+s*T,r=Math.hypot(px,pz);if(r+1.8>BOSS_ROOM-3.5||m+3.8>BOSS_WALL-3)return false;if(m-3.2<BOSS_HC-1&&r<BOSS_CLOUD_R+4.4)return false;if(bhInQueue(px,pz,m-2,1.9)||bhInQueue(px+n.x*2,pz+n.z*2,m-2,1.2))return false;
        const p=bhP(px,m,pz,_bhA);if(bossHeadIn(p.x,p.z,2.2,p.y-3.4,p.y+3.4))return false;const q=bhP(px+n.x*1.8,m,pz+n.z*1.8,_bhA);if(bossHeadIn(q.x,q.z,1,q.y-2,q.y+2.4))return false;
        for(const h of H){if(h.wl)continue;for(const o of[0,1.8]){const d=Math.hypot(h.home.x-px-n.x*o,h.home.z-pz-n.z*o);if(d<bhHalf(h.z)+1.6&&Math.abs(h.home.y-m)<(o?2.8:3.6)+bhHalf(h.z)*.5)return false;}}}
      return!bhWallHit(H,x,z,y,3);};
  for(let k=0;k<BHW.N;k++){let zb=3;for(let q=0;q<700;q++){if(q===350)zb=2;/* none before his face as you see it from the front door (+z) */const a=.785+(k+rr(-.32,.32))*6.283/BHW.N,ra=rr(15,31),x=Math.sin(a)*ra,z=Math.cos(a)*ra,y=rr(6.0,BHW.LO-.1),g=rr(0,6.283),e=new THREE.Vector3(Math.sin(g),0,Math.cos(g)),s1=bhHalf(2)*.8+BHW.G0+L,D=s1+L+BHW.G1,bx=x+e.x*D,bz=z+e.z*D,rb=Math.hypot(bx,bz);if(rb>21||rb<9)continue;const by=y+BHW.RISE;if(by<BHW.HI)continue;
      if(!fits(2,x,z,y,.12)||!fits(zb,bx,bz,by,.12))continue;const sd=rnd()<.5?1:-1,n=new THREE.Vector3(e.z*sd,0,-e.x*sd),wx=x+e.x*s1-n.x*(face+.3),wz=z+e.z*s1-n.z*(face+.3),wy=y+2.0+.7+L*T;if(wz>-2&&Math.abs(wx)<6.5+bhWallLen()*Math.abs(e.x)||!free(wx,wz,wy,e,n))continue;
      take(o=>o===2);take(o=>o===zb);const p=()=>rnd()<.5?'open':'spread',A=mk(2,x,z,y,{ax:.12,ay:.08,pose:p()}),B=mk(zb,bx,bz,by,{ax:.12,ay:.08,pose:p()}),W=mk(5,wx,wz,wy,{ax:0,ay:0,pose:'open'});A.home.yaw=B.home.yaw=g-Math.PI/2;A.sp=B.sp=0;A.stay=B.stay=1;
      W.wl={x:wx,z:wz,y:wy,e,n};W.lit=0;W.home.y=wy;out.push({A,B,W});break;}}
  return out;}
/* every frame: it stands still; its fingers drum while nobody's near, and it lights up under you */
function bhWallPose(h,dt){const w=h.wl,B=BOSS;if(!w.done)bhWallFrame(h);const on=fp&&fp.wr&&fp.wr.F.near.g.hand===h?1:0;h.lit+=(on-h.lit)*Math.min(1,dt*(on?14:4));h.Pp.copy(h.P);h.Qp.copy(h.Q);bhP(w.x,w.y,w.z,h.P);h.a=h.ret=null;
  const D=h.drop;if(B.dead&&D){if((D.wait-=dt)<0){D.vy-=12*dt;D.dy=Math.max(-(w.y-1.2),(D.dy||0)+D.vy*dt);}h.P.addScaledVector(w.u,D.dy||0);h.k=Math.max(.001,1-bossSm(4,6.4,B.dead));}else h.k=1;
  h.pose=h.own;h.Sc=h.S*h.k;h.sq=1;h.hot=0;h.L.x=w.x;h.L.z=w.z;h.L.y=w.y;h.L.top=h.top=w.y+3.4;h.yaw=0;h.ti=0;h.ro=0;h.aH[0]=0;h.aH[1]=on?0:.25*(.5+.5*Math.sin(B.t*.6+h.ph));h.aH[2]=B.t*5;h.aH[3]=0;
  if(!BHST.toldW&&B.standOn&&B.standOn.via&&B.mode==='fight'){BHST.toldW=1;toast('Orange hands are walls: jump beside one and keep running up along it',true);}}
/* the hands as walls for 11b */
function bhWallGroups(G,P){const B=BOSS;if(!B.live||!B.g||B.gone||B.dead||!B.hands||!state.maze)return;const q=bossToLocal(P,_bwA);for(const h of B.hands){const w=h.wl;if(!w||!w.done)continue;const r=_bwB.copy(q).sub(h.P);if(r.lengthSq()>120)continue;const dy=r.dot(w.u),d=r.dot(w.n),L=bhWallLen()+.5,N=16,pts=[],ups=[],ok=[],bot=bhShapes()[h.pose].bot*h.S;let any=false;
    const at=i=>(i/N*2-1)*L,F=[];for(let i=0;i<=N;i++){const f=bhFace(h,at(i),dy+.75);F.push(d<0?-bot+.25:f.o<.4?f.t-.25:null);const k=f.o<.12;ok.push(k);if(k)any=true;}if(!any)continue;
    /* smooth from end to end, so that he doesn't bump along its knuckles */for(let i=1;i<=N;i++)if(F[i]==null)F[i]=F[i-1];for(let i=N-1;i>=0;i--)if(F[i]==null)F[i]=F[i+1];for(let q=0;q<4;q++){const G0=F.slice();for(let i=0;i<=N;i++)F[i]=(G0[Math.max(0,i-1)]+2*G0[i]+G0[Math.min(N,i+1)])/4;}
    for(let i=0;i<=N;i++){const v=h.P.clone().addScaledVector(w.e,at(i)).addScaledVector(w.u,dy).addScaledVector(w.n,F[i]);v.y+=R;const W=B.X.clone().multiplyScalar(v.x).addScaledVector(B.C,v.y).addScaledVector(B.F,v.z);pts.push(W);ups.push(W.clone().normalize());}
    /* the gaps between his fingers count as wall */for(let i=ok.indexOf(true),j=ok.lastIndexOf(true);i>=0&&i<j;i++)ok[i]=true;
    G.push({pts,ups,ok,half:.25,hand:h,sl:Math.tan(BHW.UP),ax:B.X.clone().multiplyScalar(w.e.x).addScaledVector(B.C,w.e.y).addScaledVector(B.F,w.e.z)});}}
/* still at the end where the ride began: his wrist isn't a straight edge */
function bhWallIn(F,dir){const n=F.near;return!!n.g.hand&&(dir.dot(n.g.ax)>0?n.at<.5:n.at>.5);}
/* off the end he's flung on and up; jumping off it is a spring too */
function bhWallOff(W,why){if(why==='end')fp.vy=Math.max(fp.vy,6.2);else if(why==='jump')fp.vy=Math.max(fp.vy,7.4);else return;try{sfx('jump');}catch(e){}}
function bhWallPen(L){const B=BOSS;let pen=0;if(B.dead||!B.hands)return 0;for(const h of B.hands){const w=h.wl;if(!w||!w.done)continue;const r=_bwB.copy(L).sub(h.P);if(r.lengthSq()>50)continue;const d=r.dot(w.n);if(Math.abs(d)>2.2)continue;const f=bhFace(h,r.dot(w.e),r.dot(w.u)+.75);if(f.o>0)continue;const b=bhShapes()[h.pose].bot*h.S;if(d<f.t+.12&&d>-b-.12)pen=Math.max(pen,Math.min(f.t+.12-d,d+b+.12));}return pen;}
