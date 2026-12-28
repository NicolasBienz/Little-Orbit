/* ---------- idle life 3: everybody else (13zy-idle-2others) ---------- the same brain (13zy-idle-0brain) for other bodies. Each has a table of its own; a gesture is a pose of the kind that body already knows, put in place of 'stand' while it lasts:
   robots of Mecharis (13r7c: MCRP.i_*, helpers MCRP.H) · the moles (13g8: MCPOS.i_*) · puppets that ask for it, P.idl = {eye, m()} (13o8: Pip and the Maze's folk, nobody on Lumbra) · the other players in the city, Little's body (13cp2: st.npl {k:'i', g}) · the marmot (12q4). */
var IDLT={rob:{},dog:{},mole:{},pup:{},toon:{},marm:{}};
{const V=THREE.Vector3,_p=new V(),_f=new V(),_q=new V(),S_=Math.sin,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},hold=(u,T,a=.3,b=.35)=>sm(0,a,u)*(1-sm(T-b,T,u)),far=d=>IDL.off||!(d<IDL.FAR+4);
/* ================= robots ================= */
{const H=MCRP.H,{body,head,eyes,mouth,put,hs,hc,foot,fist,rel}=H,B=()=>MCRP.stand(H.a),D=()=>H.N().D,DN=[0,-1,0],BK=[0,0,-1],FW=[0,0,1];
 const def=(k,T,w,m,h,f,o={})=>{IDLT.rob[k]={T,w,m,h,...o};MCRP['i_'+k]=(a,u)=>{H.a=a;f(a,u,H.N(),H.D());};};
 const T3=H.T;
 def('nut',4.2,1,'s','b',(a,u,N,D)=>{/* tightens a nut on his own arm */B();const c=(u*.9)%1,w=c<.6?sm(0,.6,c):1-sm(.6,1,c);hs(1,.05,-.42,.62,[-.75,.1,.6],[0,1,.1]);hc(-1,.10+.05*w,-.10-.06*w,.30,[.55,-.4+.5*w,.6],DN);head(.35,.20,.10);eyes(.2,.5,-.5);N.hl=2;N.hr=2;N.item=MCI.wrench;mouth(w>.5?MCMOU.grin:MCMOU.flat,-.1);});
 def('knock',2.3,1,'s','r',(a,u,N,D)=>{/* something rattles in his head: a knock, listens */B();const c=(u*2.6)%1,k=u<1.3&&c<.4?S_(c/.4*Math.PI):0;put(-1,-(.16+.10*k),D.neck[0]+D.hh+.04,D.neck[1]+.02,[.75,.55,.1],[.8,0,.2]);N.hr=2;head(0,.03,.10+.09*(1-k)*(u<1.3?1:0)+(u>1.4?.10*S_(u*3):0));eyes(k>.3?.9:.08,u>1.4?.6:0,.3);mouth(u>1.4?MCMOU.o:MCMOU.flat);});
 def('spin',1.9,.6,'sc','',(a,u,N,D)=>{/* the head once round */B();const k=sm(.25,1.45,u);head(k>=1?0:k*6.28319,-.05*S_(k*Math.PI),0);eyes(.08+.4*S_(k*Math.PI));mouth(MCMOU.smile);body(-.012-.02*S_(k*Math.PI),0,0,0,1-.03*S_(k*Math.PI));},{if:S=>!S.N.D.nk});
 def('boing',2.2,.9,'s','',(a,u,N,D)=>{/* tries his springs */B();const e=Math.exp(-u*1.5),w=S_(u*12.5)*e;body(.05*w,0,.02*w,0,1+.11*w);head(0,-.06*w,.04*w);eyes(.1);mouth(w>0?MCMOU.grin:MCMOU.o);});
 def('buff',3,1,'s','r',(a,u,N)=>{/* polishes his front */B();const w=u*8;hc(-1,-.02+.07*Math.cos(w),-.16+.06*S_(w),.055,[.8,.2,.1],BK);hc(1,.17,-.22,.0,[.3,-.8,.2],BK);head(-.08,.24,.05);eyes(.25,-.2,-.7);mouth(MCMOU.smile);body(-.012,-.03,.02*S_(w*.5),.03*S_(w));});
 def('scan',3.6,1,'s','',(a,u)=>{/* looks the place over, one stop at a time */B();const s=[-.7,-.15,.45,.8,.2][Math.min(4,Math.floor(u/.7))];head(s,-.06,0);eyes(.02,s,.1);mouth(MCMOU.flat);});
 def('creak',3.2,.9,'s','b',(a,u)=>{/* a long stretch */B();const k=sm(.2,1.1,u)*(1-sm(2.2,2.9,u)),j=.012*S_(u*41)*k;body(.03*k+j,-.10*k,.04*S_(u*1.7)*k,0,1+.10*k);for(const s of[1,-1])hs(s,.30,-.6+1.45*k,.10,[s*.2,1,-.1],FW);fist(1,1);head(0,-.25*k,.05);eyes(.95*k);mouth(k>.4?MCMOU.o:MCMOU.smile,.4*k);});
 def('hic',1.7,.5,'sc','',(a,u,N)=>{/* a hiccup of the engine */const c=u%.8,k=c<.18?S_(c/.18*Math.PI):0;B();body(.05*k,-.06*k,0,.05*k,1+.07*k);head(0,-.12*k,.06*k);eyes(k>.2?0:.35);mouth(k>.1?MCMOU.o:MCMOU.flat);});
 def('fing',3.4,.7,'s','r',(a,u,N)=>{/* counts his fingers, starts again */B();hc(-1,.10,-.02,.24,[-.1,.9,.2],BK);N.hr=(u*1.6)%1<.5?1:3;head(-.12,.12,.12);eyes(.15,-.2,-.35);mouth((u*1.6)%1<.5?MCMOU.o:MCMOU.flat);});
 def('hips',[4,8],1,'s','b',a=>MCRP.hips(a));def('think',[3,5],.8,'s','b',a=>MCRP.think(a));def('cross',[5,9],.8,'s','b',a=>MCRP.cross(a));def('shrug',1.8,.4,'s','b',a=>MCRP.shrug(a));
 def('groove',[4,8],0,'s','b',(a,u)=>{B();const b=u*6.6,h=Math.max(0,S_(b));body(.03*h-.02,0,.07*S_(b/2),.12*S_(b/2),1+.05*h);head(.1*S_(b/2),.10*h,-.10*S_(b/2));for(const s of[1,-1])hs(s,.18,-.55+.12*s*S_(b/2),.42,[0,.2,1],[-s,0,0]);fist();mouth(MCMOU.smile);});
 def('nod',1.1,0,'sc','',(a,u)=>{B();head(0,.24*Math.abs(S_(u*5.7)),0);mouth(MCMOU.smile);});def('wave',1.8,0,'s','r',a=>MCRP.wave(a));def('hat',1.6,0,'s','r',(a,u)=>MCRP.salute(a,u));
 def('flinch',.95,0,'s','b',(a,u)=>{MCRP.startled(a,u);});def('start',.8,0,'sc','',(a,u)=>{B();const k=1-sm(.1,.7,u);body(.05*k,-.08*k,0,0,1+.10*k);head(0,-.1*k,0);eyes(0);mouth(MCMOU.o,.2);});
 def('cover',2.4,0,'s','b',a=>MCRP.cower(a));def('fist',2.2,0,'s','r',(a,u,N)=>{B();const w=S_(u*17);hs(-1,.30,.42+.06*w,.35+.06*w,[-.1,1,.2],[-1,0,.3]);N.hr=2;body(.005*w,.08,0,.06);head(.02*w,0,0);eyes(.35);mouth(w>0?MCMOU.frown:MCMOU.o);});
 def('phew',2,0,'s','r',(a,u,N,D)=>{B();const x=sm(.4,1.5,u);put(-1,-.02-.16*x,D.neck[0]+D.hh+.10,D.neck[1]+.16,[.8,.3,-.1],BK);head(0,-.05,.06);eyes(.8);mouth(MCMOU.o);});def('behind',2.6,0,'s','',(a,u)=>{B();const k=hold(u,2.6);T3()[5]+=.4*k;head(.8*k,-.03,0);});
 Object.assign(IDLT.dog,{sniff:{T:[2,4],w:1.2,m:'s',h:''},beg:{T:[1.6,2.6],w:.5,m:'s',h:''},bark:{T:1.1,w:.4,m:'s',h:''},shake:{T:1.2,w:.6,m:'s',h:''},start:{T:.7,w:0,m:'sc',h:''},behind:{T:.6,w:0,m:'s',h:''}});
 MCRP.i_sniff=a=>MCRP.dogsniff(a);MCRP.i_beg=a=>MCRP.dogbeg(a);MCRP.i_bark=a=>MCRP.dogbark(a);MCRP.i_shake=(a,u)=>{const w=S_(u*38)*hold(u,1.2,.2,.4);body(-.01,-.05,.16*w,.10*w);head(-.25*w,.1,.35*w);eyes(.9);mouth(0,.1);H.N().wag=1.5;};
 const TI={},own=N=>N.D.base==='paws';let r0=mcrPose;
 mcrPose=function(N,dt,t){if(far(N.d))return r0(N,dt,t);const S=N.il||(N.il=(q=>{q.N=N;return q;})(idlNew(N.seed*7.3))),dog=own(N),tab=dog?IDLT.dog:IDLT.rob,P0=N.pose,L0=N.look,go=N.v>.08&&!N.sit,two=MCR2H.has(N.item),free=!go&&!two&&(!P0||P0==='stand'||dog&&P0==='dogsit')&&!N.re&&!(t<(N.talk||0));
  const eye=dog?.35*N.sc:(N.D.hip+N.D.neck[0]+N.D.hh)*N.sc;_f.copy(N.f);const g0=S.g;
  if(free&&!S.g&&!dog&&IDL.hear(N.p)&&S.n<1&&Math.random()<dt*.6)idlGo(S,tab,'groove','s',!N.item,true);
  idlStep(S,tab,N.p,_f,eye,dt,free?(N.sit?'c':'s'):'x',!N.item,true,N.d);if(S.g==='flinch'&&g0!=='flinch'&&Math.random()<.4)mcrBub(N,'!');
  if(S.g&&free&&S.u<S.T-.28)N.pose=TI[S.g]||(TI[S.g]='i_'+S.g);if(S.w>.45&&!L0){if(S.lk>0)N.look=S.lp;else if(IDL.on)N.look=IDL.me;}
  r0(N,dt,t);N.pose=P0;N.look=L0;};}
/* ================= the moles ================= */
{const def=(k,T,w,m,h,f,o={})=>{IDLT.mole[k]={T,w,m,h,...o};MCPOS['i_'+k]=(B,N,u,t)=>{const v=N.il?N.il.u:u,TT=N.il?N.il.T:3;if(N.sit!=null){mcSit(B,N.sit,t);B.r('Chest',.04+.015*S_(t*2+N.i),0,.03*S_(t*.8+N.i));mcArm(B,'L',.13,.44,.20,1,-.2,-.5);mcArm(B,'R',-.13,.44,.20,-1,-.2,-.5);}else MCPOS.stand(B,N,v,t);f(B,N,v,t,TT,N.sit!=null);};};
 const R_=(B,x,y,z,h,e)=>mcArm(B,'R',x,y,z,-1,-.3,-.4,h,e),L_=(B,x,y,z,h,e)=>mcArm(B,'L',x,y,z,1,-.3,-.4,h,e);
 def('yawn',3,1.1,'sc','r',(B,N,u,t,T)=>{const k=hold(u,T,.6,.7);R_(B,-.07,.80,.30);B.r('Chest',-.12*k,0,0);N.hp0=-.32*k;N.jw=1.1*k;N.shut=.95*k;},{k:()=>IDL.night?3:1});
 def('stretch',3.2,.9,'s','b',(B,N,u,t,T)=>{const k=hold(u,T,.8,.8);L_(B,.24+.02*S_(u*9)*k,.55+.50*k,.03);R_(B,-.24,.55+.50*k,.03);B.t('Body',0,.035*k,0);B.r('Chest',-.14*k,0,.05*S_(u*1.6)*k);B.leg(0,0,0,0,.35*k);B.leg(1,.01,0,0,.35*k);N.hp0=-.25*k;N.shut=.9*k;N.jw=.5*k;});
 def('sniff',2.8,1.3,'sc','',(B,N,u,t,T)=>{/* something smells: worms? */const k=hold(u,T);N.hp0=-.28*k+.035*S_(u*22)*k;N.hz0=.12*S_(u*2.2)*k;B.r('Chest',-.05*k,.10*S_(u*1.4)*k,0);});
 def('scratch',2.6,1.1,'sc','r',(B,N,u,t,T)=>{const w=S_(u*21);R_(B,-.20,.97+.018*w,.05+.012*w);N.hz0=-.16;N.hp0=.04;B.r('Chest',.02,.04,-.03);});
 def('belly',2.8,1,'sc','r',(B,N,u,t,T)=>{const p=Math.abs(S_(u*4.2));R_(B,-.03,.47+.02*S_(u*2.1),.27+.035*p);B.r('Chest',-.06,0,0);N.shut=.35;N.jw=.12;},);
 def('brow',2.6,.9,'sc','r',(B,N,u,t,T)=>{const x=sm(.5,1.7,u);R_(B,-.02-.15*x,.965,.22-.06*x);N.shut=.8;N.hp0=-.06;N.hz0=-.08;});
 def('hat',2,.3,'sc','r',(B,N,u,t,T)=>{const k=hold(u,T,.35,.4);R_(B,-.15,.98+.07*k,.10);N.hat=.075*k;N.hp0=.10*k;N.jw=.15;},{if:S=>['Helmet','Chef','Bowler','Cap'].some(h=>S.N.has[h])});
 def('tap',[2.6,4.5],1,'s','',(B,N,u,t)=>{const h=Math.max(0,S_(u*9.2));B.leg(1,.03,.01*h,-.01,-.42*h);N.hz0=.06;B.r('Chest',.02,.04,-.02);});
 def('hips',[4,8],1.1,'s','b',(B,N,u,t)=>{const w=.012*S_(t*1.3+N.i);L_(B,.21,.42+w,.07);R_(B,-.21,.42+w,.07);B.r('Chest',-.06,.05*S_(u*.7),.02);});
 def('cross',[5,9],1,'s','b',(B,N,u,t)=>{const w=.008*S_(t*1.9);R_(B,.07,.60+w,.245);L_(B,-.07,.56+w,.275);B.r('Chest',-.05,.04,.02*S_(u*.8));B.leg(1,.05,0,-.03,-.35*Math.max(0,S_(u*8))*(S_(u*.9)>0?1:0));});
 def('dig',2.2,.6,'s','',(B,N,u,t,T)=>{/* tries the ground with his foot: good earth? */const w=S_(u*8)*hold(u,T);B.leg(0,.05+.05*w,.01,.02,.25*w);N.hp0=.30;B.r('Chest',.10,0,.04);});
 def('look',3,.9,'s','r',(B,N,u,t,T)=>{/* the sun is bright: hand over his eyes */const w=S_(u*1.3);R_(B,-.10,.965,.21);B.r('Chest',.03,.22*w,0);N.shut=.35;N.hp0=-.05;},{k:()=>IDL.night?.1:1});
 def('dust',2.4,.8,'sc','b',(B,N,u,t,T)=>{const w=Math.abs(S_(u*8));R_(B,.12+.05*w,.62-.10*w,.25);N.hp0=.18;N.hz0=.08;B.r('Chest',.03,.08,0);});
 def('rub',2.4,.6,'sc','b',(B,N,u,t,T)=>{const w=S_(u*14)*.03;R_(B,-.02,.58,.27+w);L_(B,.02,.58,.27-w);N.jw=.15;B.r('Chest',.05,0,0);},{k:()=>IDL.cold>.2?5:1});
 def('nod',1.1,0,'sc','',(B,N,u)=>{N.hp0=.22*Math.abs(S_(u*5.7));N.jw=.12;});def('wave',1.9,0,'sc','r',(B,N,u,t,T)=>{const k=hold(u,T,.25,.3),s=S_(u*12);R_(B,-.27-.05*s*k,.45+.55*k,.10);N.jw=.3*k;B.r('Chest',0,0,.05*k);});
 def('flinch',.95,0,'sc','b',(B,N,u,t,T,c)=>{const k=1-sm(.35,.95,u),h=S_(Math.min(1,u/.3)*Math.PI);if(!c)B.t('Body',0,.10*h,0);L_(B,.16,.74,.24);R_(B,-.16,.74,.24);B.r('Chest',-.12*k,0,0);N.jw=.8*k;N.hp0=-.08*k;});
 def('start',.8,0,'sc','',(B,N,u,t,T,c)=>{const k=1-sm(.3,.8,u);if(!c)B.t('Body',0,.05*S_(Math.min(1,u/.3)*Math.PI),0);N.jw=.6*k;N.hp0=-.10*k;});
 def('cover',2.4,0,'sc','b',(B,N,u)=>{L_(B,.19,.93,.08);R_(B,-.19,.93,.08);B.r('Chest',.24,0,.01*S_(u*37));N.shut=1;N.hp0=.10;});def('phew',2,0,'sc','r',(B,N,u,t,T)=>MCPOS.i_brow(B,N,u,t));def('behind',2.6,0,'s','',(B,N,u,t,T)=>{const k=hold(u,T);B.r('Chest',0,.5*k,0);});
 def('fist',2.2,0,'sc','r',(B,N,u)=>{const w=S_(u*16);R_(B,-.24,.86+.03*w,.20);N.jw=.3+.3*w;B.r('Chest',.08,0,0);});
 const TI={},HR=MCM_ON.HandR,HL=MCM_ON.HandL,lk=[0,0],m0=mcPose;
 mcPose=function(N,dt,t){const d=N.p?camera.position.distanceTo(N.p):99;if(far(d)||N.gone)return m0(N,dt,t);const S=N.il||(N.il=(q=>{q.N=N;return q;})(idlNew(N.i*3.1+5))),A0=N.act,U0=N.u,L0=N.look,LD=N.ld,sit=A0==='sit',free=(A0==='stand'||sit||!A0)&&!N.tk&&!N.re;let hr=true,hl=true;for(const h of HR)if(N.has[h])hr=false;for(const h of HL)if(N.has[h])hl=false;
  mcP(N.x,N.z,_p);mcP(N.x+S_(N.a)*.4,N.z+Math.cos(N.a)*.4,_f).sub(_p);_f.addScaledVector(_p,-_f.dot(_p)).normalize();_p.multiplyScalar(MINE_R+N.y);
  idlStep(S,IDLT.mole,_p,_f,.86*N.sc,dt,free?(sit||N.sit!=null?'c':'s'):N.v>.05?'x':'x',hr,hl,d);
  if(S.g&&free&&S.u<S.T-.2){N.act=TI[S.g]||(TI[S.g]='i_'+S.g);}
  /* he looks at you now and then, not all the time (whoever talks with you does) */if(!N.tk&&!N.re&&(L0||S.lk>0)&&S.w<.99||S.lk>0){if(S.w>.25){const a=N.a+S.y;lk[0]=N.x+S_(a);lk[1]=N.z+Math.cos(a);N.look=lk;N.ld=S.lk>0?9:LD;}else if(!N.tk&&!N.re)N.look=null;}
  m0(N,dt,t);N.act=A0;N.u=U0;N.look=L0;N.ld=LD;};}
/* ================= puppets that ask for it ================= g(T, P, u, seconds of it) on a body at rest, or sitting (c) */
{const G={},I=IDLT.pup,def=(k,T,w,m,h,f,o={})=>{G[k]=f;I[k]={T,w,m,h,...o};};
 def('yawn',3,1,'sc','r',(T,P,u)=>{P.H(T,1,-.14,.26,.36);T.rf=T.ri=.2;const k=sm(.2,.9,u)*(1-sm(2.1,2.8,u));T.mo=1*k;T.lid=.95*k;T.hx=-.26*k;T.cx=-.12*k;T.br=.8;},{k:()=>IDL.night?3:1});
 def('stretch',3.2,.9,'s','b',(T,P,u)=>{const w=.03*S_(u*8);P.H(T,1,.34+w,.88,-.04);P.H(T,-1,.34-w,.88,-.04);T.rf=T.ri=T.qf=T.qi=.9;T.by=.03;T.cx=-.14;T.hx=-.22;T.lid=.95;T.mo=.5;T.lz=.05*S_(u*1.6);});
 def('scratch',2.5,1.1,'sc','r',(T,P,u)=>{P.H(T,1,.10,.80+.03*S_(u*20),.02);T.rby=-1;T.rf=T.ri=.6;T.hz=-.16;T.hy=.1;T.ex=.4;T.ey=.6;T.sm=-.1;T.br=.4;});
 def('neck',2.8,.7,'sc','r',(T,P,u)=>{P.H(T,1,-.16,.26,-.24);T.rby=-1;T.rf=.6;T.hz=.18+.06*S_(u*4);T.hx=.10;T.lid=.6;});
 def('hips',[4,8],1.1,'s','b',(T,P,u)=>{P.H(T,1,.14,-.54,-.02);P.H(T,-1,.14,-.54,-.02);T.rf=T.ri=T.qf=T.qi=.8;T.rbx=T.qbx=1;T.rbz=T.qbz=-.4;T.bx=.02*S_(u*.9);T.hy=.25*S_(u*.7);T.lz=.03*S_(u*.9);});
 def('tap',[3,5],1,'s','',(T,P,u)=>{T.fa=-.40*Math.max(0,S_(u*9.3));T.hy=.2*S_(u*.9);T.hz=.05;T.sm=0;});
 def('cross',[5,9],.9,'s','b',(T,P,u)=>{P.H(T,1,-.52,-.14,.36);P.H(T,-1,-.48,-.24,.42);T.rf=T.qf=.7;T.rbx=T.qbx=1;T.rbz=T.qbz=-.2;T.lx=-.05;T.hy=.15*S_(u*.6);});
 def('dust',2.4,.8,'s','r',(T,P,u)=>{const w=Math.abs(S_(u*8));P.H(T,1,-.40-.14*w,.06-.30*w,.34);T.rf=.1;T.hy=-.35;T.hx=.22;T.ey=-.4;});
 def('kick',2.8,.7,'s','',(T,P,u)=>{const w=sm(.3,.8,u)*(1-sm(1.4,1.9,u)),f=S_(Math.max(0,Math.min(1,(u-1.8)/.5))*Math.PI);T.fz=.05*w*S_(u*7)+.14*f;T.fy=.03*w+.06*f;T.fa=.35*w-.3*f;T.hx=.28*(1-f);T.ey=-.4;});
 def('think',[3,5],.8,'s','b',(T,P,u)=>ACT.think(T,P,u));def('sigh',2.4,.8,'sc','',(T,P,u)=>{const q=sm(.1,1,u)*(1-sm(1.1,1.6,u));T.by+=.02*q;T.cx=-.08*q;T.hx=-.08*q+.12*sm(1.2,1.8,u);T.mo=u>1.1&&u<1.9?.35:0;T.lid=.4;});
 def('far',3.2,.8,'s','r',(T,P,u)=>{P.H(T,1,-.14,.62,.38);T.rby=-1;T.rf=T.ri=.05;T.ra=-1.3;T.hy=.45*S_(u*1.3);T.tw=.12*S_(u*1.3);T.lid=.3;},{k:()=>IDL.night?.1:1});
 def('nod',1.1,0,'sc','',(T,P,u)=>{T.hx=.24*Math.abs(S_(u*5.7));T.sm=.9;});def('wave',1.9,0,'sc','r',(T,P,u)=>ACT.wave(T,P,u));def('hat',1.7,0,'sc','r',(T,P,u)=>{P.H(T,1,-.06,.72,.26);T.rby=-1;T.rf=T.ri=.7;T.hx=.12;T.sm=.9;});
 def('flinch',.95,0,'sc','b',(T,P,u)=>{P.H(T,1,.12,.20,.44);P.H(T,-1,.12,.20,.44);T.rf=T.ri=T.qf=T.qi=0;T.by+=.10*S_(Math.min(1,u/.3)*Math.PI);T.cx=-.10;T.mo=.7;T.br=1;T.sm=-.3;T.lid=-.05;});
 def('start',.8,0,'sc','',(T,P,u)=>{T.by+=.05*S_(Math.min(1,u/.3)*Math.PI);T.mo=.5;T.br=1;});def('cover',2.4,0,'sc','b',(T,P,u)=>{P.H(T,1,.06,.58,.06);P.H(T,-1,.06,.58,.06);T.rby=T.qby=-1;T.lx=.22;T.hx=.25;T.lid=1.02;T.sm=-1;T.ba=-.8;T.bx+=.01*S_(u*36);});
 def('phew',2.6,0,'sc','l',(T,P,u)=>{const x=sm(.4,1.6,u);P.H(T,-1,-.30+.34*x,.60,.36-.10*x);T.qby=-1;T.lid=.8;T.hx=-.08;T.mo=.3;T.lx=-.04;});def('fist',2.2,0,'sc','r',(T,P,u)=>{P.H(T,1,.30,.40+.06*S_(u*17),.36);T.rf=T.ri=T.rt=1;T.ba=1;T.sm=-1;T.lx=.08;});def('behind',2.6,0,'s','',(T,P,u)=>{const k=hold(u,2.6);T.tw=.4*k;T.hy=.7*k;});
 /* an arm across his back when the work gets long: only for those at work (Pip) */def('rest',3.4,0,'s','l',(T,P,u)=>{const k=hold(u,3.4,.6,.6);P.H(T,-1,-.10,-.42,-.34);T.lx=-.20*k;T.hx=-.12*k;T.lid=.8*k;T.mo=.25*k;});
 const s0=Pup.prototype.step;Pup.prototype.step=function(dt){const o=this.idl;if(!o||IDL.off)return s0.call(this,dt);const g=this.g,d=g.position.distanceTo(camera.position);if(d>IDL.FAR+4)return s0.call(this,dt);const S=o.S||(o.S=(q=>{q.N=this;return q;})(idlNew(++IDL.pn*17.7))),T=this.T,m=o.m(this),c=m==='c',hr=m!=='j',w=m==='j';
  _f.set(0,0,1).applyQuaternion(g.quaternion);if(w){/* at work with a tool in his right hand: now and then a breather */if(!S.g&&(o.w=(o.w??iR(12,25))-dt)<0){o.w=iR(18,40);idlGo(S,I,Math.random()<.5?'phew':'rest','s',false,true);}}
  idlStep(S,I,g.position,_f,1.0*this.k,dt,w?(S.g?'s':'x'):m,hr,true,d);if(S.lk>0)this.look=S.lp;else if(o.ls&&this.look===S.lp)this.look=null;o.ls=S.lk>0;
  if(S.g&&G[S.g]&&S.u<S.T-.18){const by=T.by,fz=T.fz,gz=T.gz,fy=T.fy,gy=T.gy;this.rest(T);T.sm=.5;if(c){T.by=by;T.fz=fz;T.gz=gz;T.fy=fy;T.gy=gy;this.H(T,1,-.05,-.55,.55);this.H(T,-1,-.05,-.55,.55);}else if(w){this.H(T,1,.18,-.58,.28);T.ri=T.rf=T.rt=1;}G[S.g](T,this,S.u,S.T);}
  if(S.sm>0)T.sm=Math.max(T.sm,.95);return s0.call(this,dt);};IDL.pn=0;
 /* the Maze's folk, and Pip */const z0=MZC;MZC=globalThis.MZC=function(){const P=z0.apply(this,arguments);P.idl={m:P=>P.say||P.cheer>0||(P.spd||0)>.05||P.pose1&&P.pose1!=='sit'?'x':P.pose1==='sit'?'c':'s'};return P;};
 const JOB=new Set(['water','hoe','pick','feed','hammer','paint']),SITP=new Set(['fire','fish']);const e0=pipMove;pipMove=function(dt,t){const P=PIPY.P;if(P&&!P.idl)P.idl={m:()=>PIPY.say>0||PIPY.spd>.05?'x':JOB.has(PIPY.act)?'j':PIPY.act==='idle'?'s':PIPY.act==='fire'?'c':'x'};return e0(dt,t);};}
/* ================= the other players ================= */
{const G={},I=IDLT.toon,def=(k,T,w,m,h,f,o={})=>{G[k]=f;I[k]={T,w,m,h,...o};};let T_,k_;
 const H=(i,x,y,z,pole,palm,dir)=>{const s=i?1:-1;laHand(T_.arm[i],k_,new V(LITTLE_X0+s*x,y,z),new V(s*pole[0],pole[1],pole[2]),new V(s*palm[0],palm[1],palm[2]),new V(s*dir[0],dir[1],dir[2]));},OUT=[1,-.5,-.3];
 def('scratch',2.5,1.1,'sc','r',u=>{H(1,.17,.93+.012*S_(u*21),.03,[1,.2,-.4],[-1,-.3,0],[-.5,.8,0]);});
 def('yawn',3,1,'sc','r',u=>{H(1,.03,.685,.19,[1,-.5,0],[0,0,-1],[-.7,.7,0]);T_.U.uPit.value-=.10*k_;},{k:()=>IDL.night?3:1});
 def('stretch',3.2,.9,'s','b',u=>{const w=.02*S_(u*8);H(0,.20+w,.97,.0,[1,-.1,-.1],[0,0,1],[.1,1,0]);H(1,.20-w,.97,.0,[1,-.1,-.1],[0,0,1],[.1,1,0]);T_.U.uPit.value-=.08*k_;});
 def('hips',[4,8],1.2,'s','b',u=>{for(const i of[0,1])H(i,.155,.36,.05,[1,.1,-.5],[-.3,0,-1],[-.6,-.6,.3]);});
 def('cross',[5,9],1.1,'s','b',u=>{H(0,-.06,.50+.005*S_(u*2),.20,[1,-.4,-.2],[0,0,-1],[-1,.1,0]);H(1,-.06,.465+.005*S_(u*2),.225,[1,-.4,-.2],[0,0,-1],[-1,.1,0]);});
 def('watch',3.2,.8,'sc','r',u=>{H(1,.04,.52,.22,[1,-.4,-.4],[0,.8,-.6],[-.8,.2,.5]);T_.U.uPit.value+=.10*k_;});
 def('belly',2.8,.7,'sc','r',u=>{const p=Math.abs(S_(u*4));H(1,.02,.38,.19+.03*p,[1,-.3,-.3],[0,0,-1],[-1,0,.1]);});
 def('rub',2.4,.8,'sc','b',u=>{const w=S_(u*15)*.025;H(0,.005,.48,.22+w,OUT,[-1,0,0],[-.2,.4,.9]);H(1,.005,.48,.22-w,OUT,[-1,0,0],[-.2,.4,.9]);},{k:()=>IDL.cold>.2?4:1});
 def('dust',2.4,.8,'s','r',u=>{const w=Math.abs(S_(u*8));H(1,-.12-.03*w,.58-.10*w,.15,[1,-.3,.2],[-.6,-.2,-.6],[-.8,.2,.2]);});
 def('hum',[4,7],0,'s','b',u=>{const b=S_(u*6.6);H(0,.20,.50+.05*Math.max(0,b),.18,OUT,[-1,0,0],[0,.5,1]);H(1,.20,.50+.05*Math.max(0,-b),.18,OUT,[-1,0,0],[0,.5,1]);T_.U.uPit.value+=.05*b*k_;});
 def('nod',1.1,0,'sc','',u=>{T_.U.uPit.value+=.10*Math.abs(S_(u*5.7))*k_;});
 def('flinch',.95,0,'sc','b',u=>{for(const i of[0,1])H(i,.16,.68,.22,[1,-.4,-.2],[0,0,1],[.1,1,.1]);T_.U.uPit.value-=.12*k_;});
 def('cover',2.3,0,'sc','b',u=>{for(const i of[0,1])H(i,.17,.80,.05,[1,.3,-.3],[-1,0,0],[-.3,.9,0]);T_.U.uPit.value+=.18*k_;});
 def('phew',2.2,0,'sc','r',u=>{const x=sm(.4,1.5,u);H(1,.02+.13*x,.86,.17-.05*x,[1,.1,-.2],[0,0,-1],[-1,.2,0]);});
 def('fist',2.2,0,'sc','r',u=>{const w=S_(u*17);H(1,.21,.72+.03*w,.18,[1,-.4,-.3],[-1,0,.2],[0,1,.2]);T_.U.uPit.value+=.06*k_;});
 const h0=littleHeld;littleHeld=function(T,dt,st){const r=h0.apply(this,arguments),P=st.npl;if(P&&P.k==='i'&&T.arm&&G[P.g]){T_=T;k_=P.e;if(k_>.01){laCalm(T,k_,0,0,I[P.g].h==='r'?1:I[P.g].h===''?-1:null);G[P.g](P.t);}}return r;};
 const o={k:'i',g:'',t:0,T:0,e:0};
 /* from 13cp2, before the body moves: what he does while he only stands or sits there */
 NPL.idle=(N,g,dt,st,busy)=>{const d=g.position.distanceTo(camera.position);if(far(d))return null;const S=N.il||(N.il=(q=>{q.N=N;return q;})(idlNew(N.p.nm.length*31.7+N.p.lv*7.1)));_f.set(0,0,1).applyQuaternion(g.quaternion);const sit=N.act==='sit',free=!busy&&!st.emote&&(N.act==='stand'||N.act==='till'||sit&&!st.use&&!N.hold);
  if(free&&!S.g&&IDL.hear(g.position)&&S.n<1&&Math.random()<dt*.6)idlGo(S,I,'hum',sit?'c':'s',!st.held,true);
  idlStep(S,I,g.position,_f,1.1,dt,free?(sit?'c':'s'):'x',!st.held,!st.held,d);if(S.lk>0&&S.w>.1){st.headYaw=(st.headYaw||0)*(1-S.w)+Math.max(-1.1,Math.min(1.1,S.y))*S.w;}
  if(!S.g||!free)return null;o.g=S.g;o.t=S.u;o.T=S.T;o.e=S.e;return o;};}
/* ================= the marmot ================= small things while he sits by you */
{const I=IDLT.marm,G={},def=(k,T,w,f)=>{G[k]=f;I[k]={T,w,m:'s',h:''};},rot=(X,x,y=0,z=0)=>{if(X){const r=X.w.rotation;r.x+=x;r.y+=y;r.z+=z;}};
 def('groom',[2.5,4],1.3,(P,u,e)=>{const w=S_(u*13)*.16;rot(P.ArmR,(-1.75+w)*e,0,.34*e);rot(P.ArmL,(-1.75-w)*e,0,-.34*e);rot(P.Head,(.22+.05*S_(u*13))*e,0,.10*S_(u*3)*e);});
 def('scratch',2.2,1.1,(P,u,e)=>{rot(P.LegR,(-.75+.28*S_(u*34))*e,0,-.15*e);rot(P.Body,0,0,.13*e);rot(P.Head,.05*e,0,.24*e);});
 def('tall',[2.5,4],1.2,(P,u,e)=>{/* sits up: is that an eagle? */if(P.Body)P.Body.w.scale.y*=1+.09*e;if(P.Head)P.Head.w.position.y+=.035*e;rot(P.Head,-.10*e,(Math.floor(u/.7)%3-1)*.6*e,0);rot(P.ArmR,-.5*e,0,.1*e);rot(P.ArmL,-.5*e,0,-.1*e);});
 def('sniff',2.4,1.1,(P,u,e)=>{rot(P.Head,(-.16+.035*S_(u*24))*e,.25*S_(u*1.8)*e,0);});
 def('yawn',2.6,.8,(P,u,e)=>{rot(P.Head,-.30*e,0,0);if(P.Mouth)P.Mouth.w.scale.multiplyScalar(1+2.4*e);rot(P.ArmR,-1.1*e,0,.5*e);rot(P.ArmL,-1.1*e,0,-.5*e);if(P.Body)P.Body.w.scale.y*=1+.05*e;});
 def('shake',1.1,.7,(P,u,e)=>{const w=S_(u*40)*e;rot(P.Body,0,.10*w,.08*w);rot(P.Head,0,.25*w,.18*w);});
 def('nod',1,0,(P,u,e)=>{rot(P.Head,.22*Math.abs(S_(u*6))*e,0,0);});def('wave',1.8,0,(P,u,e)=>{rot(P.ArmR,-2.5*e,0,(.2+.3*S_(u*13))*e);});def('start',.8,0,(P,u,e)=>{const h=S_(Math.min(1,u/.35)*Math.PI);if(P.Body)P.Body.w.scale.y*=1+.10*h;rot(P.ArmR,-1.4*e);rot(P.ArmL,-1.4*e);rot(P.Head,-.15*e);});
 let S=null;const p0=marmotPose;marmotPose=function(P,dt,st){const g=MARMOT.g;if(!g||g.userData.P!==P||far(g.position.distanceTo(camera.position)))return p0(P,dt,st);S=S||(S=(q=>{q.N={};return q;})(idlNew(4.2)));_f.set(0,0,1).applyQuaternion(g.quaternion);idlStep(S,I,g.position,_f,.5,dt,st.sing||st.walk||st.held||st.jump?'x':'s',true,true,g.position.distanceTo(camera.position));
  if(S.w>.02)st.look=(st.look||0)*(1-S.w)+Math.max(-1,Math.min(1,S.y))*S.w;p0(P,dt,st);if(S.g&&G[S.g]&&S.e>.01&&P.Body&&!st.sing&&!st.walk)G[S.g](P,S.u,S.e);};}
}
