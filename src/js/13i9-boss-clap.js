/* ---------- the Red Monster claps you (13i9) ----------
   The user's wish: two hands that try to squash you between them, like a clap.
   Two hands of one size fly to either side of you and stand on edge a little ahead of you (BHC.AHEAD), so that you see both, palms in, spreading wider and wider and following you until bhLock(half width) seconds before the clap (the bigger, the sooner: a sprint, 5.9 m/s and .8 m behind him when they stop, must get him out); then they stay where they are, shake,
   and slam together on a main beat. You get away along the gap between them, out of the ends, or over them with a super jump. Up on the hands smaller ones come. BH_DMG (20). Both share one a.pr {x,z,ty,yaw}.
   bhClap(me,anger) starts one (from bhRound), bhClapPose(h,a,K,o) is where they are, as 13i3's bhBeatPose. When it catches you Little is squeezed thin for a moment (BHC.sq). No marks on the floor (the user's rule). ---------- */
var BHC={LOCK:.34,LEAD:1.75,AHEAD:6.2,next:9,sq:0,pow:null};
function bhLock(hf){return Math.max(BHC.LOCK,(.88*hf-.1)/5.9+.05);}
function bhClap(me,A){const B=BOSS,S=BHST;if(B.t<(S.clapT||0)&&S.clapT-B.t<20||B.hands.some(h=>h.a&&h.a.k==='clap'&&bhHis(h.a)))return false;const up=me.y>1.5;if(Math.random()>(up?.30:.42)+.25*A)return false;const gone=bhGone();
  for(const z of up?[2,1]:[4,3,2]){const C=B.hands.filter(h=>h.z===z&&bhSafe(h,gone)&&bhGap(h.L,me)>3.5).sort((a,b)=>bhGap(a.L,me)-bhGap(b.L,me));if(C.length<2)continue;let a=C[0],b=C.slice(1).find(h=>h.mir!==a.mir)||C[1];const g=gone.slice();g[a.i]=1;if(!bhReachAll(B.hands,g,b.i))continue;
    const ld=BHC.LEAD*bhTempo()*(up?1.1:1),Tb=BEAT.on?beatMain(BEAT.t+ld):BEAT.t+ld;/* not with another blow: there must always be a way out */if(B.hands.some(h=>h.a&&h.a.k!=='beat'&&h.a.Tb>Tb-.6&&bhHis(h.a)))return false;const /* one left and one right of where you look, so you see them both */vx=fp.f.dot(B.X),vz=fp.f.dot(B.F),yaw=Math.atan2(-vz,vx);
    /* which one goes left: the nearer way for both */const o=(a.L.x-me.x)*Math.sin(yaw)+(a.L.z-me.z)*Math.cos(yaw),q=(b.L.x-me.x)*Math.sin(yaw)+(b.L.z-me.z)*Math.cos(yaw);if(o<q)[a,b]=[b,a];
    const pr={x:me.x,z:me.z,ty:up?me.y:0,yaw,done:0,up:up?1:0};[a,b].forEach((h,i)=>bhStart(h,{k:'clap',Tb,lead:Tb-BEAT.t,x:me.x,z:me.z,ty:pr.ty,dr:.12*(1-.25*A),H:0,yaw,sd:i?-1:1,pr,hold:.42*(1-.4*A),n:1,rad:bhHalf(z)*.75,len:0,up:pr.up}));
    S.clapT=B.t+(8-3*A)*(.8+.5*Math.random());bossSnd('wind');try{busIn('foe',()=>sample('whoosh-medium-hard',{g:.6,rate:.55}));}catch(e){}return true;}
  return false;}
function bhClapPose(h,a,K,o){const sm=bossSm,bt=BEAT.t,N=a.Tb-bt,s0=a.s0,p=a.pr,Kp=K.open,Sc=h.S*K[h.own].half/Kp.half,hf=bhHalf(h.z),u=Math.max(0,Math.min(1,1-(N-a.dr)/Math.max(.01,a.L-a.dr))),e=sm(0,.55,u),me=bhTo(a,bhMe());
  /* they go where you go, a little behind, and then no more */if(a.sd>0&&N>bhLock(hf)&&me&&p.t!==bt){const dt=Math.min(.1,Math.max(0,bt-(p.t??bt))),k=1-Math.exp(-dt*7);p.t=bt;p.x+=(me.x-p.x)*k;p.z+=(me.z-p.z)*k;if(p.up&&me.y>1.2)p.ty+=(me.y-p.ty)*k;
      const r=Math.hypot(p.x,p.z)||1,r0=BOSS_CLOUD_R+1.5,r1=Math.max(BOSS_ROOM-5,Math.min(BOSS_ROOM-3,Math.hypot(me.x,me.z)-.4));if(!p.up){const f=r<r0?r0/r:r>r1?r1/r:1;p.x*=f;p.z*=f;}}
  a.x=p.x;a.z=p.z;a.ty=p.ty;let fw=N>a.dr?1:N>0?Math.pow(N/a.dr,1.5):0;fw*=BHC.AHEAD*(p.up?.7:1);const nx=Math.sin(p.yaw)*a.sd,nz=Math.cos(p.yaw)*a.sd,touch=Kp.bot*Sc*.9,wide=hf*1.15+1.7,pull=sm(.5,1,u);let off,sq=1,b=0,w=0,ti;
  if(N>a.dr){off=touch+wide*(.75+.45*pull);ti=.10-.34*pull;b=-.30*pull;w=.30*pull;off+=.05*Math.sin(bt*46+h.i)*pull;}
  else if(N>0){const f=1-N/a.dr;off=touch+wide*1.2*(1-f*f);ti=-.24*(1-f);b=.35*Math.sin(f*Math.PI);w=.25*(1-f);if(!a.rush){a.rush=1;if(a.sd>0)bossSnd('rush');}}
  else{const t=-N;off=touch*(1+.25*Math.exp(-t*12)*Math.cos(t*30))+sm(a.hold-.12,a.hold,t)*1.2;sq=1-.30*Math.exp(-t*13)*Math.cos(t*24);ti=0;b=.10*Math.sin(Math.min(1,t/.09)*Math.PI);if(!a.done){a.done=1;if(!p.done){p.done=1;bhClapHit(h,a,t);}}if(t>a.hold)h.end=1;}
  const mid=p.ty+Kp.ez*Sc*.92+(p.up?-.9*hf*.5:0),x1=p.x+nx*off+Math.cos(p.yaw)*fw,z1=p.z+nz*off-Math.sin(p.yaw)*fw,S0=s0.top-K[h.own].top*h.S;bhVia(s0.x,s0.z,x1,z1,e,o);
  o.mid=S0+(mid-S0)*e+Math.sin(Math.PI*e)*(1+.06*Math.hypot(x1-s0.x,z1-s0.z));o.yaw=bhLerpA(s0.yaw,p.yaw,sm(0,.5,u));o.ti=s0.ti*(1-e)+ti*e;o.ro=pM2(s0.ro,a.sd*Math.PI/2*1.0,sm(.05,.5,u));o.b=b*e;o.w=w*e;o.sq=sq;o.pose=u>.1||N<0?'open':h.own;}
const bossLocalToWorld=v=>BOSS.X.clone().multiplyScalar(v.x).addScaledVector(BOSS.C,v.y+R).addScaledVector(BOSS.F,v.z);
function bhClapHit(h,a,late){const B=BOSS,p=a.pr,me=bhMe(),hf=bhHalf(h.z),k=h.z,ign=typeof playerIgnored==='function'&&playerIgnored(),far=me?Math.hypot(me.x-p.x,me.z-p.z):99;
  try{busIn('foe',()=>{const g=Math.max(.15,1-far/40);sample('impact-heavy-soft',{g:g,rate:.95});sample('impact-deep-hard',{g:.8*g,rate:1.25});noise(.16,2100,.6,.30*g,'bandpass');noise(.05,5200,.8,.16*g,'highpass');});}catch(e){}
  B.shake=Math.max(B.shake,.3+.12*k);/* the air pressed out: dust all round, and out of both ends */bhDust(p.x,p.z,hf*1.1,6+k,.35+.07*k,late,p.ty+.25);bossPow(bossLocalToWorld(bhP(p.x,p.ty+hf*1.9,p.z,_bhA)));if(!p.up){bhWave(p.x,p.z,.5,hf*2.4,.34,0,late);bossSquash(p,hf*.7);}
  if(!me||ign||B.dead)return;if(!p.up&&far>hf*.6)bhOpenMiss(h,a,Math.max(.01,far-hf*1.15));const dx=me.x-p.x,dz=me.z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw),u=dx*c-dz*s,v=dx*s+dz*c,yy=me.y-p.ty;
  if(Math.abs(u)<hf*.88&&Math.abs(v)<hf*1.0+.4&&yy>-1.5&&yy<Math.min(2.7,hf*1.25)&&B.standOn!==h){const was=profile.hp;bhHurt(a,p.x-c*2*(Math.sign(u)||1),p.z+s*2*(Math.sign(u)||1),BH_DMG,p.up?3.5:7,p.up?3:4.5);if(profile.hp<was||CREATIVE)BHC.sq=1;}}
/* squeezed thin between two palms, and back like rubber */
{const t0=bossTick;bossTick=function(dt){t0(dt);const Q=BHC;if(Q.sq<=0)return;Q.sq=Math.max(0,Q.sq-dt/1.25);const T=TOON.av,r=T&&T.root;if(!r)return;const u=1-Q.sq,k=Math.exp(-u*5)*Math.cos(Math.max(0,u-.12)*22);if(Q.sq<=0){r.scale.set(1,1,1);return;}r.scale.set(1-.62*k,1+.42*k,1+.25*k);};}
