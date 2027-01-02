/* ---------- basketball: how a player moves ----------
   One player A = BALP.make(): x z where he is in the space S (13zy-ball-0core), y how high he's jumped, vx vz vy, yaw the way he faces, hand 0 right 1 left, has = the ball B he holds or null, act = what he's doing {k, t, …}, look = [x,y,z] what he looks at.
   BALP.pose(A,S,dt) works his body out afresh every frame → A.P for carFig (13zy-car-cabin): each shoe is planted on a spot of the floor and stays there until its next step (no sliding), hands go where the ball is, everything else is carried on springs, so one move runs into the next.
   BALP.ballAt(A) is where the ball is while he has it; while he dribbles it leaves the hand, hits the floor and comes back into the hand (A.db 0..1 once round: 0 into the hand, .30 out of it, .65 on the floor).
   A move = a row in BALP.ACT: {T how long, f(A,a,u,dt,K)} : u 0..1; K = what it wants: {drop, lean, roll, ub, yaw (more turn), hd, h:[right,left] hands, w how wide he stands, ball: [left,up,ahead] or null = he goes on dribbling, two: both hands on it}.
   Left, up and ahead are his own (L,U,F), in metres from the floor under him. */
var BALP={ACT:{}};
{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mx=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},ez=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt)),nrm=a=>a-2*PI*Math.round(a/(2*PI)),r=BAL.r;
BALP.ss=ss;BALP.nrm=nrm;BALP.ez=ez;BALP.cl=cl;BALP.mx=mx;
const hnd=i=>({p:V(i?.3:-.3,.55,0),n:V(i?-1:1,0,0),d:V(0,-1,.2),v:null,P:{p:V(),u:V(1,0,0),f:V(0,0,1),v:HANDS.open,pole:V(),w:1}});
BALP.make=()=>({x:0,z:0,y:0,vx:0,vz:0,vy:0,yaw:0,hand:0,has:null,act:null,look:null,db:.5,dv:1,ph:0,guard:0,low:0,st:1,drop:.03,dropV:0,lean:0,roll:0,ub:[0,0,0],hd:[0,0],w:.11,bl:[-.34,.6,.2],air:0,land:0,px:0,pz:0,ax:0,az:0,ry:0,
 ft:[0,1].map(i=>({x:i?.11:-.11,z:.05,y:0,yw:0,x0:0,z0:0,yw0:0,sw:0,u:0,th:0})),hn:[hnd(0),hnd(1)],P:{hip:[0,.42,0],yaw:0,lean:0,roll:0,sy:1,free:1,ub:[0,0,0],head:[0,0],mouth:null,own:false,hands:null,feet:[0,1].map(()=>({b:V(),n:V(0,1,0),t:V(0,0,1),out:.16,ku:.25,kz:1,bend:.09}))},ev:null});
BALP.put=(A,x,z,yaw)=>{A.x=A.px=x;A.z=A.pz=z;A.yaw=yaw;A.vx=A.vz=A.vy=A.y=0;A.ry=0;const c=Math.cos(yaw),s=Math.sin(yaw);A.ft.forEach((f,i)=>{const l=i?.11:-.11;f.x=x+l*c+.05*s;f.z=z-l*s+.05*c;f.yw=yaw;f.sw=0;f.y=0;});};
/* his own left, up, ahead → the space */
const toS=(A,yw,q,o)=>{const c=Math.cos(yw),s=Math.sin(yw);return o.set(A.x+q[0]*c+q[2]*s,q[1]+A.y,A.z-q[0]*s+q[2]*c);};
BALP.toS=(A,q,o=V())=>toS(A,A.yaw+A.ry,q,o);
/* once round of the dribble → how high the ball's middle is over the floor; h = where the hand lets it go, a = how much it rides up in the hand */
const dribY=(u,h)=>{const a=.064*(h-r)*1.35;if(u<.30){const x=u/.30;return h+4*a*x*(1-x);}const s=Math.abs(u-.65)/.35,q=1-s;return r+(h-r)*(1-(.62*q+.38*q*q));};
/* a player's hand against the ball: n from the palm into the ball, d where the fingers point */
const HB=()=>BALP.hb||(BALP.hb=carMixV(HANDS.open,HANDS.palm,.9)),HR=()=>BALP.hr||(BALP.hr=carMixV(HANDS.open,HANDS.fist,.42)),HO=()=>HANDS.open;
const onBall=(b,n,d,rr=r)=>({p:[b[0]-n[0]*rr,b[1]-n[1]*rr,b[2]-n[2]*rr],n,d,v:HB(),lock:1});
BALP.onBall=onBall;BALP.shapes=()=>[HB(),HR(),HO(),HANDS.fist];
const TOP=i=>{const s=i?1:-1;return[[s*-.16,-1,-.14],[s*-.10,-.16,1]];};/* palm down on it, fingers ahead */
/* ================= what he does when nothing special goes on ================= */
const basic=(A,S,dt,K)=>{const v=Math.hypot(A.vx,A.vz),/* the right arm is in front when the right foot is behind */s=-Math.cos((A.ph+.12)*2*PI),run=ss(2.2,4.6,v),wk=ss(.2,1.2,v),t=A.t;
 K.drop=.028-.050*wk+.012*Math.sin(t*2.1)*(1-wk);K.w=mx(.105,.085,run);const g=A.guard,lo=A.low;
 /* his arms: running they swing from the shoulder, elbows bent; standing they hang */
 for(const i of[0,1]){const q=i?-s:s,sd=i?1:-1;const walkA=[sd*.285,.50+.02*Math.abs(q)*wk,.05+.14*q*wk],runA=[sd*(.27-.05*Math.max(0,q)),.66+.15*q,.10+.24*q];K.h[i]={p:walkA.map((a,n)=>mx(a,runA[n],run)),n:[-sd*1,.0,.1],d:run>.4?[-sd*.2,.35+.4*q,1]:[-sd*.12,-1,.25+.35*q*wk],v:HR()};}
 K.ub=[.05*run,-.16*s*wk,0];K.tw=0;
 /* in front of somebody with the ball: low and wide, hands out */
 if(g>.01){K.drop=mx(K.drop,.10+.010*Math.sin(t*6),g);K.w=mx(K.w,.20,g);K.lean+=.16*g;for(const i of[0,1]){const sd=i?1:-1,o=.03*Math.sin(t*(3.1+i)+i*2),up=A.hup||0,G={p:[sd*mx(.44,.30,up),mx(.72,1.38,up)+o,mx(.20,.34,up)],n:[sd*-.15,.1,1],d:[sd*mx(.75,.2,up),1,.1],v:HO()};K.h[i]=blend(K.h[i],G,g);}}
 if(A.has){const i=A.hand,sd=i?1:-1;if(A.hold){/* stands with the ball in both hands */K.ball=[sd*.07,.60+.01*Math.sin(t*2),.27];K.two=1;K.drop+=.03;}
  else{const h=mx(mx(.60,.66,run),.36,lo);K.dh=h;K.ball=null;/* the ball goes down beside him, ahead of him when he runs */const pr=A.prot||0;K.at=[sd*mx(.335,.30,run)*(1-.0*pr),0,mx(.17,.40,run)-.30*pr*(1-run)];K.drop+=.018*(1-.7*run)+.065*lo;K.w+=.05*lo;K.lean+=.08*(1-run)+.10*lo;K.ub[1]+=sd*(.10-.22*pr);K.roll+=sd*-.03;
   /* the other arm: loose at his side, a little out for the balance, giving with every bounce; only when he shields the ball or somebody is right there does the forearm come up */
   const j=1-i,e=-sd,nr=A.near||0,bo=Math.sin(A.db*2*PI),L={p:[e*(.355+.03*lo),.545+.018*bo+.05*lo,.085+.02*bo+.07*lo],n:[-e*.95,-.12,-.18],d:[e*.16,-.82,.42+.25*lo],v:HR()},G={p:[e*mx(.37,.33,run),.74+.02*s,.27],n:[e*.30,-.25,.9],d:[e*-.35,.50,.62],v:HO()};K.h[j]=blend(blend(K.h[j],L,1-run),G,Math.max(pr,.62*nr*(1-run*.5)));}}};
const blend=(a,b,k)=>({p:a.p.map((x,n)=>mx(x,b.p[n],k)),n:a.n.map((x,n)=>mx(x,b.n[n],k)),d:a.d.map((x,n)=>mx(x,b.d[n],k)),v:k>.5?b.v:a.v,lock:0});
/* ================= the ball in the hand ================= */
BALP.ballAt=(A,o=V())=>toS(A,A.yaw+A.ry,A.bl,o);
/* ================= steps ================= */
/* double steps a second at v metres a second */
BALP.cyc=v=>{const q=Math.min(v,5.3);return .62+.80*q-.075*q*q+.10*(v-q);};
const gait=(A,S,dt,K)=>{const v=Math.hypot(A.vx,A.vz),yw=A.yaw+A.ry*(K.feetTurn??1),c=Math.cos(yw),s=Math.sin(yw),ev=A.ev;
 if(A.y>.015||K.air){/* in the air: knees and toes as the jump wants them, out of where they were */A.air+=dt;A.ft.forEach((f,i)=>{const q=K.ft?K.ft[i]:[(i?1:-1)*.10,.02+.05*Math.min(1,A.air*6),i?-.06:.02,.35],x=A.x+q[0]*c+q[2]*s,z=A.z-q[0]*s+q[2]*c,k=1-Math.exp(-dt*(A.air<.06?30:16));f.x=mx(f.x+A.vx*dt,x,k);f.z=mx(f.z+A.vz*dt,z,k);f.y=mx(f.y,Math.max(0,A.y+q[1]),k);f.th=mx(f.th,q[3]||0,k);f.yw+=nrm(yw-f.yw)*k;f.sw=0;f.fly=1;});return;}
 if(A.air>0){A.air=0;/* down again: both shoes flat where they came down */A.ft.forEach((f,i)=>{f.y=0;f.fly=0;f.sw=0;});if(ev)ev('land',A);}
 /* walking and running: a shoe is on the floor only while it is more or less under him (from a little ahead to a little behind), so his short legs never have to make lunges; the faster he is, the longer both are in the air.
    Lifted off, the heel comes up behind him, the knee swings through to the front, the shoe reaches out and is already on its way back when it lands: heel first when he walks, flat when he runs */
 const moving=v>.22;if(moving){const cyc=BALP.cyc(v),rn=ss(1.9,3.9,v),du=Math.min(.62,mx(.40,.43,rn)*cyc/v),fw=cl((A.vx*s+A.vz*c)/v,0,1),lo=A.low||0;A.ph=(A.ph+cyc*dt)%1;A.du=du;A.rn=rn;
  A.ft.forEach((f,i)=>{const p=(A.ph+i*.5)%1,sd=i?1:-1;if(p<du){const q=p/du;if(f.sw){/* set down */f.sw=0;f.y=0;f.x=f.tx;f.z=f.tz;f.thd=f.th;if(ev)ev('step',A,v);}f.th=(f.thd||0)*(1-ss(0,.22,q))+ss(.50,1,q)*mx(.55,.80,rn)*mx(.4,1,fw)*ss(.3,1.4,v);/* rolls off over the toes */}
   else{const u=(p-du)/(1-du);if(!f.sw){f.sw=1;f.x0=f.x;f.z0=f.z;f.yw0=f.yw;f.th0=f.th;}const left=(1-u)*(1-du)/cyc+du*mx(.5,.46,rn)/cyc,w=K.w*mx(1,.60,ss(2,5,v)*fw),lx=(sd*w)*c+(.05+.055*fw)*s,lz=-(sd*w)*s+(.05+.055*fw)*c;/* where it will stand: under him in the middle of its time on the floor */f.tx=A.x+A.vx*left+lx;f.tz=A.z+A.vz*left+lz;const e=ss(0,1,u);f.x=mx(f.x0,f.tx,e);f.z=mx(f.z0,f.tz,e);
    const up=mx(.030+.018*v,.125,rn)*(1-.45*lo)*mx(.6,1,fw),kick=mx(.35,1.0,rn)*fw;f.y=up*Math.sin(PI*Math.pow(u,.72))*(1+.5*(K.lift||0));f.yw=f.yw0+nrm(yw-f.yw0)*e;/* toes down and back behind him, then up in front */f.th=mx(mx(f.th0||0,kick,ss(0,.30,u)),mx(-.26,-.10,rn)*fw*ss(.4,1.2,v),ss(.34,.88,u));}});}
 else{/* standing: a shoe that is too far from where it should be takes one small step, one after the other */const on=A.ft.find(f=>f.sw);A.ft.forEach((f,i)=>{const sd=i?1:-1,o=K.stag?K.stag[i]:0,gx=A.x+sd*K.w*c+(.05+o)*s,gz=A.z-sd*K.w*s+(.05+o)*c;if(f.sw){f.tx=gx;f.tz=gz;/* he may start to run in the middle of it */f.u=Math.min(1,(f.u||0)+dt/.17);const e=ss(0,1,f.u);f.x=mx(f.x0,gx,e);f.z=mx(f.z0,gz,e);f.y=.05*Math.sin(PI*f.u);f.yw=f.yw0+nrm(yw-f.yw0)*e;f.th=.2*Math.sin(PI*f.u);if(f.u>=1){f.sw=0;f.y=0;f.u=0;if(ev)ev('step',A,.5);}}
   else{f.y=0;f.th=mx(f.th,K.toes||0,1-Math.exp(-dt*14));const d=Math.hypot(gx-f.x,gz-f.z);if(!on&&(d>.085||Math.abs(nrm(yw-f.yw))>.5)&&!(i&&A.ft[0].sw)){f.sw=1;f.u=0;f.x0=f.x;f.z0=f.z;f.yw0=f.yw;}}});A.ph=A.ft[0].sw?.7:A.ph;}};
/* ================= all of him ================= */
const KN=()=>({drop:0,lean:0,roll:0,ub:[0,0,0],hd:null,h:[null,null],w:.11,ball:null,two:0,at:null,dh:.6,sy:1,mouth:null,yaw:0});
BALP.pose=(A,S,dt)=>{dt=Math.min(dt,.05);A.t=(A.t||0)+dt;const K=KN(),P=A.P,v=Math.hypot(A.vx,A.vz);basic(A,S,dt,K);const a=A.act;let hard=0;if(a){const D=BALP.ACT[a.k];a.t+=dt;if(D){D.f(A,a,a.t/(a.T||D.T),dt,K,S);hard=D.hard||0;if(a.t>=(a.T||D.T)&&!a.stay){if(A.act===a)A.act=null;A.ry=0;if(D.end)D.end(A,a);}}else A.act=null;}
 const ry=A.ry;gait(A,S,dt,K);const yw=A.yaw+A.ry,c=Math.cos(yw),s=Math.sin(yw);
 /* which way he speeds up: he leans into it */const ax=cl((A.vx-A.px)/Math.max(dt,.004),-22,22),az=cl((A.vz-A.pz)/Math.max(dt,.004),-22,22);A.px=A.vx;A.pz=A.vz;A.ax=ez(A.ax,ax,9,dt);A.az=ez(A.az,az,9,dt);const vf=A.vx*s+A.vz*c,vl=A.vx*c-A.vz*s,af=A.ax*s+A.az*c,al=A.ax*c-A.az*s;
 const air=A.y>.015,lean=K.lean+(air?0:.035*vf+.016*af),roll=K.roll+(air?0:.026*vl+.016*al),R=hard?30:13;
 A.lean=ez(A.lean,cl(lean,-.6,.75),R,dt);A.roll=ez(A.roll,cl(roll,-.5,.5),R,dt);for(const i of[0,1,2])A.ub[i]=ez(A.ub[i],K.ub[i],R,dt);A.sy=ez(A.sy||1,K.sy,18,dt);
 /* his knees: a spring that takes the landing */{const n=Math.max(1,Math.ceil(dt/.01)),h=dt/n;for(let i=0;i<n;i++){A.dropV+=((K.drop-A.drop)*(hard?620:330)-A.dropV*(hard?42:27))*h;A.drop+=A.dropV*h;}A.drop=cl(A.drop,-.05,.19);}
 /* walking he's highest as the legs pass each other; running he sinks a little onto the foot and is up between two steps */const bob=v>.3&&!air?Math.cos((A.ph-(A.du||.5)/2)*4*PI)*mx(.011*ss(.3,1.2,v),-.032,A.rn||0):0;
 /* the middle between his shoes carries him a little when he stands */P.hip[0]=0;P.hip[2]=0;P.hip[1]=.425+A.y-A.drop+bob;P.yaw=yw;P.lean=A.lean;P.roll=A.roll;P.sy=A.sy;P.ub[0]=A.ub[0];P.ub[1]=A.ub[1];P.ub[2]=A.ub[2];P.mouth=K.mouth;
 {/* leaning goes about his hips: they give way the other way */const q=A.lean*.10;P.hip[0]-=s*q;P.hip[2]-=c*q;}
 /* his head: to what he looks at, his body's turn and lean taken off */let hy=0,hp=.05;/* THE USER (2 Jan 2027): with the ball he looks straight ahead, never down at it or round after it; his head stays where his chest turns away. Only a shot is aimed with the eyes */const ak=A.act&&A.act.k;if(A.has&&!(ak==='shot'||ak==='lay'||ak==='dunk'||ak==='fake')){hy=cl(-A.ub[1],-.5,.5);hp=.02-(A.lean+A.ub[0]*.6)*.75;}else if(K.hd){hy=K.hd[0];hp=K.hd[1];}else if(A.look){const dx=A.look[0]-A.x,dz=A.look[2]-A.z,d=Math.hypot(dx,dz),q=nrm(Math.atan2(dx,dz)-yw);/* a neck turns so far and no further: what is behind him he lets go, he looks ahead; he takes it up again only when it's well in front (else his head would flick from one shoulder to the other) */const aq=Math.abs(q);if(A.hb?aq<1.75:aq<2.05)A.hb=0;else A.hb=1;const k=(A.hb?0:1-ss(1.45,2.05,aq))*ss(.25,.8,d);
  hy=cl(q-A.ub[1],-.78,.78)*k;hp=mx(.04,cl(-Math.atan2(A.look[1]-A.y-1.05,Math.max(.9,d)),-.42,.38),k)-(A.lean+A.ub[0]*.6)*.75;}
 /* it follows like a head, with weight: no jerks, never faster than a neck */{const go=(n,to,lim,w)=>{const h=A.hv||(A.hv=[0,0]),m=Math.max(1,Math.ceil(dt/.012)),e=dt/m;for(let z=0;z<m;z++){h[n]+=((to-A.hd[n])*w*w-h[n]*1.9*w)*e;h[n]=cl(h[n],-lim,lim);A.hd[n]+=h[n]*e;}};go(0,cl(hy,-.85,.85),6.5,11);go(1,cl(hp,-.48,.45),5,11);}P.head[0]=A.hd[0];P.head[1]=-A.hd[1];/* the rig's + is up */
 /* shoes */A.ft.forEach((f,i)=>{const F=P.feet[i],cy=Math.cos(f.yw+(i?.24:-.24)),sy=Math.sin(f.yw+(i?.24:-.24)),t=f.th||0;F.b.set(f.x-A.x,f.y+(t<0&&!f.fly?-Math.sin(t)*.13:0)/* on its heel */,f.z-A.z);/* never further than the leg goes */const hx=(i?.12:-.12)*c,hz=-(i?.12:-.12)*s,dx=F.b.x-hx,dz=F.b.z-hz,dd=Math.hypot(dx,dz),m=.50;if(dd>m){F.b.x=hx+dx/dd*m;F.b.z=hz+dz/dd*m;F.b.y=Math.max(F.b.y,(dd-m)*.35);}F.t.set(sy*Math.cos(t),-Math.sin(t),cy*Math.cos(t));F.bend=.09-.085*ss(.3,1.3,v)*(f.fly?0:1);F.n.set(sy*Math.sin(t),Math.cos(t),cy*Math.sin(t));});
 /* ---- the ball and both hands ---- */
 const B=A.has;if(B){const i=A.hand,sd=i?1:-1;if(K.ball){/* held, carried */const q=K.ball,k=a&&a.snap?1:1-Math.exp(-dt*(K.rate||24));for(const n of[0,1,2])A.bl[n]=mx(A.bl[n],q[n],k);A.held=1;
   const bb=A.bl;if(K.two){const sh=K.sh||0;/* 0 both at its sides .. 1 the right one under and behind it, the other beside it */K.h[i]=onBall(bb,nz([mx(-sd,-sd*.10,sh),mx(.05,.72,sh),mx(.20,.62,sh)]),nz([sd*mx(.1,.05,sh),mx(.45,1,sh),mx(1,-.55,sh)]));K.h[1-i]=onBall(bb,nz([sd*mx(1,.95,sh),mx(.05,-.05,sh),mx(.20,.15,sh)]),nz([-sd*.05,mx(.45,1,sh),mx(1,.15,sh)]));}
   else if(K.n)K.h[i]=onBall(bb,nz(K.n),nz(K.d||[0,.3,1]));}
  else{/* dribbling */const was=A.held||A.skip;A.held=0;A.skip=0;const o0=A.bl.slice();const u0=A.db,T=K.T||mx(mx(.60,.50,ss(1,4.5,v)),.37,A.low);let u1=u0+dt/T*A.dv;if(A.ev){if(u0<.65&&u1>=.65)A.ev('floor',A,K.dh*(1+.4*A.low));if(u1>=1)A.ev('touch',A);}if(u1>=1){u1-=1;A.laps=(A.laps||0)+1;}A.db=u1;const at=K.at,k=1-Math.exp(-dt*12);A.da=A.da||at.slice();for(const n of[0,2])A.da[n]=mx(A.da[n],at[n],k);A.dhh=ez(A.dhh||K.dh,K.dh,10,dt);
   const y=dribY(u1,A.dhh)-A.y,X=K.path?K.path(u1,y):null,bx=X?X[0]:A.da[0],bz=X?X[1]:A.da[2];/* it starts where the hand lets it go and comes back a hand further out */const ou=.05*Math.sin(PI*cl((u1-.3)/.7,0,1));A.bl[0]=bx+(X?0:sd*ou);A.bl[1]=y;A.bl[2]=bz+(X?0:ou*.6);/* out of both hands, or a move begun while it was on the floor: it glides over, it doesn't jump */if(was){A.sk=[0,1,2].map(n=>o0[n]-A.bl[n]);}if(A.sk){const q=Math.exp(-dt*(was?0:26));for(const n of[0,1,2]){A.sk[n]*=q;A.bl[n]+=A.sk[n];}if(Math.hypot(...A.sk)<.004)A.sk=null;}
   const ih=X&&X[2]!=null?X[2]:i,[n,d]=TOP(ih),top=A.dhh-A.y;let hyy;if(u1<.30)hyy=y;else{const q=(u1-.3)/.7;/* the hand follows through, waits and goes to meet it */hyy=top-.055*Math.sin(PI*Math.min(1,q*2.2))*(q<.45?1:0)+.035*Math.sin(PI*cl((q-.45)/.55,0,1));}
   const hx=X?X[3]??bx:A.bl[0],hz=X?X[4]??bz:A.bl[2];K.h[ih]=onBall(u1<.30?A.bl:[hx,hyy,hz],nz(n),nz(d));A.arm=ih;}}
 P.hands=[0,1].map(i=>{const H=A.hn[i],G=K.h[i],lock=G.lock&&B,kk=1-Math.exp(-dt*(lock?(H.lk?60:26):hard?22:15));if(lock&&!H.lk){H.lt=(H.lt||0)+dt;if(H.lt>.09)H.lk=1;}else if(!lock){H.lk=0;H.lt=0;}
  H.p.x=mx(H.p.x,G.p[0],kk);H.p.y=mx(H.p.y,G.p[1],kk);H.p.z=mx(H.p.z,G.p[2],kk);const k2=1-Math.exp(-dt*(lock?30:14));H.n.x=mx(H.n.x,G.n[0],k2);H.n.y=mx(H.n.y,G.n[1],k2);H.n.z=mx(H.n.z,G.n[2],k2);H.d.x=mx(H.d.x,G.d[0],k2);H.d.y=mx(H.d.y,G.d[1],k2);H.d.z=mx(H.d.z,G.d[2],k2);
  const q=H.P;rot(H.p,c,s,q.p);q.p.y+=A.y;rot(H.d,c,s,q.f).normalize();const N=rot(H.n,c,s,_n);N.addScaledVector(q.f,-N.dot(q.f));if(N.lengthSq()<1e-4)N.set(0,-1,0);N.normalize();/* palm n, fingers f → the thumb's side */if(i)q.u.crossVectors(N,q.f);else q.u.crossVectors(q.f,N);q.u.normalize();q.v=G.v||HO();{const up=ss(.85,1.2,G.p[1]),sd=i?1:-1,o=H.pl||(H.pl=V(sd*.8,-.55,-.6)),k=1-Math.exp(-dt*16);/* lifted: the elbow goes out in front of his big head, not through it */o.x=mx(o.x,sd*mx(.62,1,up),k);o.y=mx(o.y,mx(-.45,-.35,up),k);o.z=mx(o.z,mx(-.85,.75,up),k);rot(o,c,s,q.pole);};return q;});
 return P;};
const _n=V(),rot=(v,c,s,o)=>o.set(v.x*c+v.z*s,v.y,-v.x*s+v.z*c),nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};BALP.nz=nz;
/* his body into the world: T the avatar, g its group */
BALP.draw=(A,S,T,g,dt)=>{S.F(A.x,A.z,FR);carFig(T,dt,A.P);carSeat(g,FR,A.P);g.scale.setScalar(1);};const FR=new THREE.Object3D();
/* straight up and down */
BALP.jump=(A,h)=>{A.vy=Math.sqrt(2*BAL.G*h);A.y=.02;};
/* ================= the moves ================= */
const ACT=BALP.ACT;
/* shooting. a: {TR when it should leave his hand, go (the key is up), rel when it left, far 0..1, fade [x,z] speed away} */
ACT.shot={T:9,hard:1,f(A,a,u,dt,K){const t=a.t,TR=a.TR,sd=A.hand?1:-1,g=ss(0,.16,t),up=ss(.15,TR-.02,t),fa=a.fd||0;K.yaw=0;K.w=.125;
  if(!a.rel){K.two=1;K.sh=ss(.08,TR*.72,t);const p0=[sd*.05,.56,.30],p1=[sd*.13,1.16,.42],p2=[sd*.19,1.50,.43],m=ss(.13,TR*.72,t),n=ss(TR*.66,TR+.02,t);K.ball=[0,1,2].map(i=>mx(mx(p0[i],p1[i],m),p2[i],n));K.rate=a.t<.14?22:60;K.drop=.03+.105*g*(1-ss(.20,TR-.16,t));K.lean=.10*g*(1-up)-.22*fa*up;K.ub=[.08*g*(1-up)-.06*up,sd*-.10*up,0];K.sy=1+.05*up;}
  else{/* the hand stays up, the wrist bent over, until he is down */const q=t-a.rel,d=1-ss(.45,.75,q);K.h[A.hand]={p:[sd*.22,1.50-.05*ss(0,.1,q),.50],n:[sd*-.05,-.86*ss(0,.08,q),.5],d:[sd*-.05,-.35*ss(0,.1,q)+.3,1],v:HB()};K.h[1-A.hand]={p:[-sd*.22,1.24-.25*ss(.1,.5,q),.45],n:[sd,0,.2],d:[0,1,.2],v:HO()};if(d<1){const b=[{p:[-.29,.56,.10],n:[1,0,0],d:[0,-1,.4]},{p:[.29,.56,.10],n:[-1,0,0],d:[0,-1,.4]}];for(const i of[0,1])K.h[i]=blend(K.h[i],{...b[i],v:HR()},1-d);}K.lean=-.18*fa*d;K.sy=1+.03*d;K.toes=.0;if(A.y<=0&&(q>.72||q>.30&&A.want&&Math.hypot(A.want.x,A.want.z)>.1))A.act=null;/* back on his feet he may run at once */}
  K.toes=.55*ss(TR-.24,TR-.14,t)*(A.y<.02&&!a.rel?1:0);K.ft=[[-.10,.00,.02,.55],[.11,.02,-.03,.62]];K.mouth=null;}};
/* looks like a shot, isn't */
ACT.fake={T:.46,hard:1,f(A,a,u,dt,K){const sd=A.hand?1:-1,k=Math.sin(PI*Math.min(1,u*1.02));K.two=1;K.sh=.7*k;K.ball=[sd*.07,.60+.62*k,.28];K.rate=40;K.drop=.085-.07*k;K.toes=.25*k;K.ub=[-.05*k,0,0];},end(A){A.hold=0;A.db=.1;}};
/* the two steps to the basket and up off one leg. a: {TR, X0 Z0 → X1 Z1 where he jumps to, h, kind 'lay'|'float'} */
ACT.lay={T:9,hard:1,f(A,a,u,dt,K){const t=a.t,TR=a.TR,sd=A.hand?1:-1,tk=a.tk;K.hd=null;const up=ss(tk-.08,TR,t);if(!a.rel){const c=ss(0,.14,t),s=t<tk?Math.sin(t/tk*PI)*.16:0;/* rocks it from hip to hip, then lifts it on one hand */K.two=t<tk+.10?1:0;K.sh=0;const p0=[sd*(.14-.9*s),.58,.24],p1=a.kind==='float'?[sd*.24,1.46,.42]:[sd*.27,1.56,.38];K.ball=[0,1,2].map(i=>mx(p0[i],p1[i],up));K.rate=t<.12?22:50;if(!K.two){K.n=[0,1,.25];K.d=[sd*.15,.35,1];K.h[1-A.hand]={p:[-sd*.33,.95,.20],n:[sd*-.2,-.3,1],d:[-sd*.6,.7,.4],v:HO()};}K.drop=.05+.04*c*(1-up);K.lean=.16*(1-up)-.05*up;K.sy=1+.06*up;}
  else{const q=t-a.rel,d=ss(.12,.4,q);K.h[A.hand]={p:[sd*.28,1.54-.9*d,.44-.24*d],n:[0,.6*(1-d),.5],d:[sd*.1,1-1.4*d,.8],v:HO()};K.drop=.03;if(A.y<=0&&q>.1)A.act=null;}
  /* one knee up, the other leg trails */const j=1-A.hand;const F=[[-.10,.02,-.14,.75],[.10,.02,-.14,.75]];const d=ss(TR,TR+.3,t);F[A.hand]=[sd*.10,.20*(1-d)+.02,.22*(1-d),.15];K.ft=F;}};
/* throwing it to somebody. a: {to [x,y,z], k 'chest'|'over'|'bounce'} */
ACT.pass={T:.40,hard:1,f(A,a,u,dt,K){const t=a.t;if(!a.out){K.two=1;K.sh=0;const k=ss(0,.10,t),o=ss(.09,.16,t);K.ball=a.kind==='over'?[0,1.34+.08*k,.36+.12*o]:[0,.78,.24-.04*k+.30*o];K.rate=46;K.lean=.06+.12*o;K.drop=.05;}else{const q=ss(.0,.22,t-.16);for(const i of[0,1]){const s=i?1:-1;K.h[i]={p:[s*(.10+.10*q),(a.kind==='over'?1.20:.80)-.15*q,.52-.25*q],n:[s*.35,-.4,.7],d:[s*.25,.1,1],v:HO()};}K.lean=.14*(1-q);}}};
/* both hands out for a ball that comes; short */
ACT.catch={T:.26,hard:1,soft:1,f(A,a,u,dt,K){K.two=1;K.sh=0;K.ball=[0,mx(.86,.62,ss(0,1,u)),mx(.36,.26,u)];K.rate=60;K.drop=.05;},end(A){A.db=.12;}};
ACT.pick={T:.34,hard:1,soft:1,f(A,a,u,dt,K){const k=Math.sin(PI*Math.min(1,u*1.1));K.two=1;K.sh=0;K.drop=.06+.11*k;K.lean=.42*k;K.ub=[.3*k,0,0];K.ball=[0,mx(a.y0??.14,.58,ss(.25,1,u)),.34];K.rate=u<.3?20:30;},end(A){A.db=.12;}};
/* happy, and not */
ACT.yes={T:1.1,f(A,a,u,dt,K){const k=ss(0,.12,u)*(1-ss(.82,1,u)),b=Math.abs(Math.sin(u*PI*3));if(!A.has)for(const i of a.both?[0,1]:[A.hand]){const s=i?1:-1;K.h[i]=blend(K.h[i],{p:[s*.40,1.16+.14*b,.20],n:[-s*.3,0,1],d:[0,1,.1],v:HANDS.fist},k);}K.ub=[-.10*k,0,0];K.mouth=k>.4?2:null;K.drop=.02+.05*(1-b)*k;}};
ACT.no={T:1.0,f(A,a,u,dt,K){const k=ss(0,.15,u)*(1-ss(.8,1,u));K.hd=[.25*Math.sin(u*14)*k,.45*k];K.ub=[.14*k,0,0];if(!A.has)for(const i of[0,1]){const s=i?1:-1;K.h[i]=blend(K.h[i],{p:[s*.33,1.06,.14],n:[-s,0,0],d:[-s*.3,1,0],v:HO()},k*.8);}}};
/* hands up in front of a shot; jumping for the ball */
ACT.block={T:.62,hard:1,f(A,a,u,dt,K){const k=ss(0,.16,u)*(1-ss(.72,1,u)),i=a.hand??A.hand,s=i?1:-1;K.h[i]=blend(K.h[i],{p:[s*.24,1.58,.40],n:[0,-.2,1],d:[0,1,.35],v:HO()},k);K.h[1-i]=blend(K.h[1-i],{p:[-s*.32,a.two?1.52:1.10,.34],n:[0,0,1],d:[-s*.3,1,.2],v:HO()},k);K.sy=1+.07*k;K.ft=[[-.12,0,-.08,.7],[.12,.05,-.04,.5]];}};
ACT.steal={T:.36,hard:1,f(A,a,u,dt,K){const k=Math.sin(PI*Math.min(1,u*1.05)),i=a.hand??A.hand,s=i?1:-1;K.h[i]=blend(K.h[i],{p:[s*.06-s*.14*u,.56,.62],n:[-s*.9,-.2,.3],d:[-s*.2,-.1,1],v:HO()},k);K.lean=.34*k;K.ub=[.12*k,-s*.35*k,0];K.drop+=.05*k;}};
ACT.stumble={T:.9,f(A,a,u,dt,K){const k=ss(0,.15,u)*(1-ss(.6,1,u)),w=Math.sin(u*16);K.lean=-.34*k;K.roll=.16*w*k;for(const i of[0,1]){const s=i?1:-1;K.h[i]=blend(K.h[i],{p:[s*.46,.95+.16*w*s,.05],n:[0,-1,.2],d:[s,.2,.2],v:HO()},k);}K.w=.2;K.mouth=k>.3?3:null;}};
}
