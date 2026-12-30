/* ---------- what he does with his bag (13zy-bag-2-acts) ----------
   IBG.film.open / rest / close / hold: the frame of it all. IBG.acts: {name: {T secs, w how often, f(P,t,S) writes the pose at t, ev:[[t, S=>…]] things that happen once, m where it can be played ('s' standing, 'x' also sitting and swimming), big:1 at most now and then}}.
   IBG.step(T,S,want,dt,o) runs them (the director): S.ph '' away · 'open' · 'rest' · 'act' · 'hold' (you point at something) · 'close' · 'draw' (the tool comes out from behind him). A change of film starts from the pose he has at that moment (S.A) and takes S.bl secs.
   o = {mode 's' stands | 'sit' | 'swim' | 'low', go walking 0..1, key what you point at, own, belt a thing just put in the hotbar}. Poses and names: -1-body. */
{
const K=IBG.kit,{V,mix,cl,ss,PI}=K,{pt,hand,ball}=IBG,sin=Math.sin,R_=Math.random;
/* values along a line: kf(t, t0,v0, t1,v1, …), eased between; back: a bit too far and back again */
const kf=(t,...a)=>{if(t<=a[0])return a[1];for(let i=2;i<a.length;i+=2)if(t<a[i])return mix(a[i-1],a[i+1],ss(a[i-2],a[i],t));return a[a.length-1];};
const back=(u,k=1.7)=>{u=cl(u)-1;return 1+(k+1)*u*u*u+k*u*u;},hit=(t,t0,d=.35,f=5)=>t<t0?0:Math.exp(-(t-t0)/d*3)*Math.cos((t-t0)*f*2*PI);
IBG.kf=kf;const M={grin:0,smile:1,open:2,tongue:3,smirk:4,oh:5};
/* ================= how he stands at it ================= */
const stand=(P,l=.5)=>{P.k=1;P.yaw=1;P.fk=1;P.drop=.035+.055*l;P.z=.00+.05*l;P.an=.06+.20*l;P.ux=.12+.34*l;P.pit=-.08+.14*l;P.hy=.46;P.fax=-.15;P.faz=.08;P.fbx=.15;P.fbz=-.10;P.fat=0;P.fbt=.25*l;P.fbo=.5;P.fao=.35;P.op=1;P.k0=P.k1=1;P.tp=1;return P;};
/* the camera's hand on the rim, holding it open; the far one down in it */
const rim=(P,n='b',u=-.10,o={})=>{const c=n==='b'?1:-1;hand(P,n,pt(P,u,o.h||P.H||.56,c*(o.w||.150)),[c*.15,-1,.15],[-c,-.1,0],o.cu==null?.45:o.cu);};
const inn=(P,n,u=.05,h=.40,w=0,cu=.3)=>hand(P,n,pt(P,u,h,w),[0,-1,.12],[n==='a'?1:-1,0,0],cu);
const lift=(P,n,x,y,z,cu=.15,d=[0,1,.2],q=null)=>hand(P,n,V(x,y,z),d,q||[n==='a'?1:-1,0,.2],cu);
/* the bag knocked: S.rock is a spring that every blow pushes */
const knock=(S,v)=>{S.rock.v+=v;S.jog.v+=Math.abs(v)*.35;S.wag.v+=v*1.4;};
IBG.film={
/* ---- out of nowhere behind his back, over the shoulder, down in front ---- */
open:{T:.92,ev:[[.03,S=>S.say('ibgGrab')],[.20,S=>S.say('ibgSwing')],[.49,S=>{S.say('ibgLand');S.puff(1);S.jog.v+=.9;}],[.60,S=>{S.say('ibgBuckle');S.wag.v+=1;}],[.67,S=>{S.say('ibgBuckle',1.12);}],[.74,S=>S.say('ibgFlap')]],
 f(P,t,S){stand(P,.35);const a=kf(t,0,0,.16,1),sw=cl((t-.15)/.34),e=sw*sw*(1.9-.9*sw),ld=t>=.49?1:0,H=S.B.H,L=t-.49;
  P.k=kf(t,0,0,.07,1);P.yaw=kf(t,.12,0,.46,1);P.sc=back(t/.13,2.2);
  /* he crouches into it, stretches as it goes over, is pulled down by the weight, bounces */
  P.drop=t<.49?kf(t,0,0,.13,.10,.30,-.03,.49,.06):.06+.07*Math.exp(-L*9)*Math.cos(L*17);P.sy=t<.49?kf(t,0,1,.13,.88,.30,1.12,.49,.96):1-.10*Math.exp(-L*9)*Math.cos(L*22);
  P.an=kf(t,0,0,.13,-.16,.32,.05,.49,.42,.72,.16);P.ux=kf(t,0,0,.13,-.28,.30,-.05,.49,.50,.75,.22);P.uz=kf(t,0,0,.13,.22,.32,-.10,.5,0);P.pit=kf(t,0,0,.13,-.15,.32,-.25,.50,.35,.80,.06);P.z=kf(t,.13,0,.30,.02,.49,.04);
  P.hy=kf(t,0,0,.12,.45,.30,.1,.5,.1,.8,.3);P.fbz=kf(t,0,0,.12,.02,.40,-.12);P.fby=t<.40&&t>.16?.05*sin((t-.16)/.24*PI):0;P.faz=kf(t,0,0,.30,.02,.46,.09);P.fay=t>.30&&t<.47?.07*sin((t-.30)/.17*PI):0;P.fat=t>.30&&t<.47?-.4*sin((t-.30)/.17*PI):0;
  /* the hand that swings it, and the bag round that hand: a whole turn, bottom outwards */
  const hx=kf(t,0,.10,.12,.15,.30,.27,.49,.05),hy=t<.15?kf(t,0,.62,.10,.90,.15,.86):sw<1?mix(.86,H+.09,sw)+.62*sin(sw*PI):H+.09,hz=t<.15?kf(t,0,.02,.10,-.17,.15,-.20):mix(-.20,P.bz-.04,ss(0,1,sw))+.10*sin(sw*PI);
  const th=t<.15?kf(t,0,0,.15,-.30):sw<1?mix(-.30,2*PI,Math.pow(e,.92)):2*PI,dz=P.bz;
  P.rx=th;P.by_=kf(t,.16,PI/2,.46,0);P.bx=t<.49?hx-.04*(1-sw):0;const up=H+.03;P.by=t<.49?hy-Math.cos(th)*up:0;P.bz=t<.49?hz-sin(th)*up:dz;if(t<.12){P.by=.40;P.bz=-.27;P.bx=.0;P.rx=0;}else if(t<.17){const q=ss(.12,.17,t);P.by=mix(.40,P.by,q);P.bz=mix(-.27,P.bz,q);P.bx=mix(0,P.bx,q);}
  if(ld){P.rx=0;P.by=Math.max(0,.05*sin(cl(L/.14)*PI)*(L<.14?1:0));P.sq=1-.40*Math.exp(-L*11)*Math.cos(L*24);P.cr=1.2*Math.exp(-L*9);P.rl_=.05*hit(t,.49,.4,4);}else{P.sq=sw>0?1+.16*sin(sw*PI):1;P.shz=0;}
  hand(P,'b',V(hx,hy,hz),t<.15?[0,.3,-1]:[0,sw<.6?1:-.4,sw<.6?.1:.6],[-1,0,.2],t<.09?.2:.95);
  lift(P,'a',-.20-.10*sin(sw*PI),kf(t,0,.40,.13,.30,.32,.78,.49,.55),kf(t,0,.02,.13,.10,.30,-.12,.49,.28),.25,[-.2,-.6,.8]);
  /* the buckles, then the flap */
  P.op=t<.70?.0:1.12*back((t-.70)/.17,1.4)-.12*ss(.86,.92,t);P.k0=ss(.585,.64,t);P.k1=ss(.655,.71,t);P.tp=ss(.72,.88,t)*(1+.25*sin(cl((t-.74)/.18)*PI));
  if(t>.50){const f=pt(P,-.02+.0,H*.62,.215),g=pt(P,-.02,H+.09,.12),k=ss(.50,.565,t),q=ss(.68,.76,t);const c=t<.655?pt(P,-.13,H*.62,.215):pt(P,.13,H*.62,.215);c.lerp(g,q);const j=V(P.bx_,P.by1,P.bz_).lerp(c,k);hand(P,'b',j,[-.55,.2-.4*(1-k),.5],[-1,0,-.2],.55);if(q>0){const u=ss(.72,.86,t);P.by1+=.16*sin(u*PI);P.bz_+=.05*u;}rim(P,'a',-.14,{w:.14});P.aw=1;}
  S.mo=t>.24&&t<.60?M.open:null;}},
/* ---- between two things: he leans over it, breathes, pokes about a little ---- */
rest:{T:9,f(P,t,S){const b=sin(t*2.1);stand(P,.55+.05*b);P.sy=1+.008*b;rim(P,'b');const q=S.sd+t*2.3;inn(P,'a',.05+.04*sin(q),.42+.05*sin(q*1.7),.03*sin(q*.9));ball(P,0,.03+.05*sin(q),.34+.05*sin(q*1.7),-.02,.06);P.hy=.30+.22*sin(t*1.1+S.sd);P.uz=.04*sin(q*.5);S.mo=null;}},
/* ---- everything in, flap, buckles, a pat, over the shoulder ---- */
close:{T:.60,ev:[[.02,S=>S.say('ibgStuff')],[.17,S=>S.say('ibgFlap',.92)],[.235,S=>S.say('ibgBuckle',.95)],[.285,S=>S.say('ibgBuckle',1.05)],[.335,S=>S.say('ibgPat')],[.40,S=>S.say('ibgSwing',1.1)]],
 f(P,t,S){stand(P,.6);const H=S.B.H;P.tp=1-ss(.0,.12,t);P.op=1-ss(.12,.235,t)*1.0;P.k0=1-ss(.20,.255,t);P.k1=1-ss(.25,.305,t);
  P.sq=1-.20*sin(cl(t/.13)*PI)-.22*Math.max(0,sin(cl((t-.31)/.10)*PI))+.10*Math.max(0,sin(cl((t-.40)/.16)*PI));P.an+=.10*sin(cl(t/.13)*PI);
  const y=t<.14?H+.10-.16*sin(cl(t/.14)*PI*.9):t<.24?H+.05+.18*sin((t-.14)/.10*PI):t<.31?H*.62:H+(S.B.d.top||.13)+.13*sin(cl((t-.30)/.05)*PI);
  hand(P,'a',pt(P,-.09,y,t>.2&&t<.31?.19:-.03),[0,-.7,.6],[.3,-1,0],.15);hand(P,'b',pt(P,.08,y,t>.2&&t<.31?.21:.05),[-.2,-.7,.6],[-.3,-1,0],.15);
  const u=cl((t-.385)/.19);if(u>0){const e=u*u*(3-2*u),th=2*PI*e;/* back the way it came, quicker */const hx=mix(.05,.12,e)+.16*sin(u*PI),hy=mix(H+.09,.84,e)+.60*sin(u*PI),hz=mix(P.bz,-.20,e),up=H+.03;P.rx=-th;P.bx=hx-.03;P.by=hy-Math.cos(th)*up*mix(1,.7,e);P.bz=hz+sin(th)*up;P.by_=PI/2*e;P.sc=1-ss(.72,1,u);hand(P,'b',V(hx,hy,hz),[0,1,-.3],[-1,0,.2],.95);lift(P,'a',-.22,.45+.2*sin(u*PI),.10,.2,[-.2,-.8,.4]);
   P.yaw=1-ss(.35,1,u);P.drop=mix(P.drop,0,e)-.04*sin(u*PI);P.an=mix(P.an,0,e)-.12*sin(u*PI);P.ux=mix(P.ux,0,e)-.15*sin(u*PI);P.pit=mix(P.pit,0,e);P.sy=1+.08*sin(u*PI);P.fbt=0;P.faz=mix(P.faz,0,e);P.fbz=mix(P.fbz,0,e);}
  P.k=1-ss(.555,.60,t);S.mo=null;}}};
/* ================= the thing you point at: he pulls out just that one ================= */
IBG.film.hold={T:1e9,f(P,t,S){stand(P,.10);rim(P,'a',-.14,{w:.13});const H=S.B.H,I=S.it,u=I?I.u:0,w=sin(t*2.4)*.02;/* u: 0 down in the bag … 1 held up; a belt: into it */
  P.tp=1;P.wd=.10*(1-u);const d=pt(P,.03,H*.68,.02),e=V(.17+w*.5,1.02+w,.47),k=back(u,2.0),y=mix(d.y,e.y,k);const p=V(mix(d.x,e.x,ss(.2,1,u)),y,mix(d.z,e.z,ss(.35,1,u)));
  if(I&&I.belt!=null){const q=ss(0,.22,I.belt);p.lerp(V(.21,.50,-.02),q);p.x+=.14*sin(q*PI);P.pit=.35*q;P.hy=.5*q;P.uy=-.25*q;P.sq=1;if(I.belt>.22)p.y+=.03*Math.abs(sin((I.belt-.22)*22));}
  hand(P,'b',p,u<.35?[0,-1,.1]:[0,1,.15],[-1,0,0],.95);if(!(I&&I.belt!=null)){P.pit=mix(.45,-.12,u);P.hy=.16*u;P.an-=.10*u;P.ux-=.12*u;}
  P.fbt=.0;ball(P,0,-.02,H*.6,.02,.10*(1-u));S.mo=u>.6?M.open:null;}};
/* ================= the acts ================= */
const A=IBG.acts={};
/* 1. right in to the shoulder, feeling about, his eyes at the sky */
A.feel={T:3.3,w:1.3,m:'x',ev:[[.12,S=>{S.say('ibgCloth');knock(S,-.5);}],[.85,S=>S.say('ibgRummage')],[1.75,S=>{S.say('ibgClat');knock(S,.7);}],[2.62,S=>{S.say('ibgZip');knock(S,-.9);}]],f(P,t,S){const d=kf(t,0,0,.16,-.35,.42,1.08,.6,1,2.45,1,2.62,1.12,2.80,-.1,3.0,0),g=t>.5&&t<2.5?1:0,q=t*5.2,rx=(.10*sin(q)+.04*sin(q*2.3))*g,rh=.05*sin(q*1.31)*g;stand(P,.55+.45*cl(d));P.z+=.09*cl(d);P.an+=.12*cl(d);P.drop+=.03*cl(d);
  P.uz=-.10*cl(d);P.rl=-.05*cl(d);P.pit=mix(.15,-1.15,ss(.45,.8,t)*(1-ss(2.45,2.65,t)));P.hy=kf(t,.5,0,.9,.85,1.45,.6,1.75,.1,2.1,.8,2.5,.3)*cl(d);P.lid=.35*g;const deep=mix(.52,.15,cl(d));
  rim(P,'a',-.12,{w:.14});hand(P,'b',pt(P,.05+rx*.7,mix(.68,.33,cl(d))+rh*.6-Math.min(0,d)*.25,-.02+.03*sin(q*.8)*g),[0,-1,.1],[-1,0,0],.25+.2*sin(q*1.7)*g);
  ball(P,0,.02+rx*1.25,.17+rh,.05+.05*sin(q*.8),.135*cl(d)*ss(.3,.5,t));ball(P,1,.01+rx*.4,.38,.03,.075*cl(d));P.shz=.05*sin(q)*g;P.rl_=.03*sin(q*.5)*g;P.rx=.06*sin(q)*g;P.drop+=.02*sin(q*.5)*g;S.mo=g?M.tongue:null;P.tp=1;}};
/* 2. like a dog in the sand: left, right, left, right, and things fly over his shoulder */
A.dig={T:2.7,w:1.4,m:'x',ev:[.42,.70,.98,1.26,1.54,1.82].map((t,i)=>[t,S=>{knock(S,i%2?.5:-.5);if(i%2===0)S.say('ibgRummage',1+.04*i);const h=S.P,n=['sock','map','apple','bottle','duck','spoon'][(i+S.n)%6];S.fling(n,V(-.02,.80,.35),[-.25+.5*R_()+(i%2?.35:-.35),2.9+.7*R_(),-1.9-.6*R_()]);if(i===2||i===5)S.say('ibgClat',1.1);}]),f(P,t,S){const g=ss(.18,.34,t)*(1-ss(1.95,2.15,t)),w=(t-.28)/.28,p=sin(w*PI);stand(P,kf(t,0,.5,.18,.1,.34,.85,1.95,.85,2.2,.2,2.7,.5));
  const h=(n,s)=>{const c=.5+.5*s*p,up=Math.pow(c,1.4);hand(P,n,pt(P,mix(.09,-.20,up),mix(.36,.74,up),(n==='a'?-1:1)*mix(.02,.11,up)),[0,mix(-1,.2,up),mix(.2,-1,up)],[n==='a'?.7:-.7,.4,-.4],.35);};
  if(g>.02){h('a',1);h('b',-1);}else{rim(P,'b');rim(P,'a');}P.uy=.16*p*g;P.uz=.10*p*g;P.drop+=.025*Math.abs(p)*g;P.pit+=.10*g;ball(P,0,.05+.06*p,.18,.04*p,.11*g);ball(P,1,-.02-.05*p,.32,-.03*p,.09*g);P.shz=.07*p*g;P.rl_=.05*p*g;P.sq=1+.03*Math.cos(w*2*PI)*g;P.lid=.25*g;P.fbt=.35;P.hy=kf(t,2.0,0,2.2,.6,2.5,.6,2.7,0);S.mo=g>.5?M.grin:t>2.05?M.oh:null;}};
/* 3. one of his things half out: no, not that one */
A.pull={T:3.5,w:1.3,m:'x',ev:[[.0,S=>S.own()],[.62,S=>{S.say('ibgZip');knock(S,-.8);}],[2.55,S=>{S.say('ibgStuff');knock(S,.9);}],[2.8,S=>S.say('ibgStuff',1.08)]],f(P,t,S){const u=kf(t,.12,0,.45,.0,.60,.12,.72,.0,.95,1.12,1.10,1,2.32,1,2.58,-.1,2.72,.22,2.86,-.12,3.1,0),o=cl(u),H=S.B.H;stand(P,mix(.75,.18,o));const p=pt(P,mix(.05,-.02,cl(u)),mix(H*.66,H+.27,u),.02);
  hand(P,'b',p,[0,1,.1],[-1,0,0],.95);rim(P,'a',-.13,{w:.14});const no=t>1.55&&t<2.3?sin((t-1.55)*17)*(1-ss(2.1,2.3,t)):0;P.pit=mix(.18,.06,o);P.hy=.2+no*.42+kf(t,1.1,0,1.3,.30,1.5,.0)*o;P.rl=.07*kf(t,1.1,0,1.3,1,1.5,-.4,1.7,0);P.lid=t>1.55&&t<2.4?.45:t>1.2&&t<1.5?.2:0;P.ux+=-.08*o;
  P.sq=1-.12*Math.max(0,-u)*8;P.wd=.10*sin(cl(u)*PI);ball(P,0,-.01,H*.5,.02,.10*(1-o));if(S.it){S.it.k=cl(u*3+.0)*(t<3.0?1:0);S.it.off=[0,.0,0];}S.mo=t>.95&&t<1.5?M.open:t>1.55&&t<2.5?M.smirk:null;P.k0=1;}};
/* 4. head first: only his seat and two kicking shoes */
A.dive={T:4.1,w:.7,m:'s',big:1,ev:[[.40,S=>S.say('ibgSwing',1.15)],[.62,S=>{S.say('ibgLand',1.1);S.say('ibgCloth');S.jog.v+=1;}],[1.3,S=>S.say('ibgRummage')],[1.9,S=>{S.say('ibgClat');}],[2.4,S=>S.say('ibgRummage',1.1)],[2.95,S=>S.say('ibgZip',1.1)],[3.06,S=>{S.say('ibgPop');S.puff(.5);}]],f(P,t,S){const H=S.B.H,i=ss(.36,.62,t)*(1-ss(2.92,3.16,t)),q=t*9.5,g=i>.99?1:0;stand(P,kf(t,0,.5,.30,.95,.36,.95,3.2,.0,3.6,.35,4.1,.5));
  /* wind up: a crouch, arms back; then up and in */const w=ss(.05,.30,t)*(1-ss(.36,.46,t));P.drop=mix(P.drop+.10*w,-.03-.02*sin(q*.5)*g,i)-.34*sin(i*PI)*(t<1?1:.75);P.sy=1-.12*w+.12*sin(i*PI);P.an=mix(P.an-.35*w,3.10+.07*sin(q*.5)*g,i);P.z=mix(P.z-.05*w,P.bz-.21+.02*sin(q*.31)*g,i);P.ux=mix(P.ux,.12*sin(q*.5)*g,i);P.pit=mix(P.pit,0,i);P.rl=.10*sin(q*.27)*i*g;
  /* his legs: kick in turn, once they stop, a foot scratches the other */
  if(i>.02){const st=t>1.75&&t<2.25?1-ss(1.75,1.85,t)*(1-ss(2.15,2.25,t)):1,L=(n,c)=>{const k=sin(q*1.35+(c>0?PI:0))*st*g;P['f'+n+'x']=mix(P['f'+n+'x'],c*.10,i);P['f'+n+'y']=mix(P['f'+n+'y'],1.30+.13*k,i)+.10*sin(i*PI);P['f'+n+'z']=mix(P['f'+n+'z'],P.bz-.02+.17*k,i);P['f'+n+'t']=mix(P['f'+n+'t'],2.7+.5*k,i);P['f'+n+'o']=.3;};L('a',-1);L('b',1);}
  /* the bag: swallows his head, bulges about, rocks under him */P.wd=.12*i;P.op=1;P.hd=i;ball(P,0,-.0+.05*sin(q*.5)*g,.30+.03*sin(q*.8)*g,.02*sin(q*.6)*g,.318*i);ball(P,1,.10*sin(q*.9)*g,.14+.05*sin(q*1.2)*g,.06*sin(q*.7)*g,.12*i*g);P.sq=1-.16*sin(cl((t-.58)/.22)*PI)+.02*sin(q)*g;P.rl_=.05*sin(q*.5)*g;P.rx=.05*sin(q*.4)*g;P.tp=1-i;
  hand(P,'b',i>.3?pt(P,-.17,H+.03,.12):V(.24,.45+.2*w,.05-.35*w),[0,-1,.2],[-1,0,.2],.4);hand(P,'a',i>.3?pt(P,-.17,H+.03,-.12):V(-.24,.45+.2*w,.05-.35*w),[0,-1,.2],[1,0,.2],.4);
  /* out again, dizzy */if(t>3.1){const z=1-ss(3.75,4.05,t);P.hy=.45*sin((t-3.1)*15)*z;P.rl+=.10*sin((t-3.1)*7.5)*z;P.lid=.45*z;P.pit=.05;}S.mo=t<.4?M.open:t>3.1&&t<3.9?M.oh:null;}};
/* 5. in at the top, out of the side pocket: somebody waves */
A.pocket={T:4.0,w:1,m:'s',ev:[[.15,S=>S.say('ibgCloth')],[.95,S=>{S.say('ibgPop');knock(S,-.4);S.wv.v+=3;}],[2.75,S=>S.say('ibgPop',.9)]],f(P,t,S){const d=kf(t,.05,0,.18,-.25,.45,1,3.05,1,3.25,0),H=S.B.H,w=t>1.05&&t<2.7;stand(P,.5+.35*cl(d));rim(P,'a',-.13,{w:.14});
  const x=kf(t,.45,.03,.80,.10,3.0,.10,3.2,0);hand(P,'b',pt(P,x,mix(H+.12,.36,cl(d))-Math.min(0,d)*.3,.02),[0,-1,.3],[-1,0,0],.3);ball(P,0,x,.26,.04,.10*cl(d));ball(P,1,.17,.30,.0,.09*kf(t,.6,0,.9,1,2.8,1,3.0,0));
  /* he looks in, sees nothing, then the other hand: a long look, a look at us, a wave back */
  P.pit=kf(t,.45,.18,1.25,.18,1.42,.16,2.9,.16,3.2,.1);P.hy=kf(t,1.2,0,1.42,-.10,1.95,-.10,2.10,.95,2.55,.95,2.72,0);P.ux-=.12*ss(1.3,1.45,t);P.sy=1+.08*sin(cl((t-1.3)/.25)*PI);P.lid=t>2.6&&t<2.74?1:0;
  S.wvk=kf(t,.88,0,1.02,1.15,1.12,1,2.68,1,2.80,0);S.wvr=w?.55*sin((t-1.05)*13):0;S.mo=t>1.35&&t<2.7?M.oh:null;P.tp=1;}};
/* 6. it bites: shut round his arm. A tug, a tug, a big one */
A.snap={T:3.7,w:.9,m:'s',ev:[[.10,S=>S.say('ibgCloth')],[.62,S=>{S.say('ibgSnap');knock(S,.6);S.wag.v-=3;}],[1.10,S=>S.say('ibgZip',.8)],[1.55,S=>S.say('ibgZip',.85)],[2.25,S=>S.say('ibgZip',.75)],[2.52,S=>{S.say('ibgPop');S.puff(.5);knock(S,1.2);}]],f(P,t,S){const H=S.B.H,on=t>.60&&t<2.5?1:0,d=kf(t,.05,0,.36,1),tg=t<2.5?.55*Math.max(0,sin(cl((t-1.0)/.32)*PI))+.65*Math.max(0,sin(cl((t-1.45)/.34)*PI))+1.15*ss(1.95,2.45,t):0,off=ss(2.5,2.62,t);stand(P,kf(t,0,.5,.36,.9,.60,.9,.72,.35));
  P.op=on?.10+.30*Math.exp(-(t-.6)*8)*Math.abs(Math.cos((t-.6)*24)):t<.6?1:kf(t,2.5,.1,2.66,1.15,2.8,1);P.gt=on?.40:0;P.k0=P.k1=1;P.tp=on?0:t<.6?1-ss(.5,.6,t):ss(2.55,2.8,t);
  /* he pulls with his whole weight, the bag gets long and leans after him */P.an=mix(P.an,-.30,cl(tg))*(1-off)-.34*off*(1-ss(2.7,3.1,t))+.14*ss(2.8,3.2,t);P.z-=.13*tg*(1-off)+.17*off*(1-ss(2.85,3.2,t));P.drop+=.07*tg*(1-off);P.shx=0;P.shz=.10*tg*on;P.sq=1+.20*tg*on-.22*sin(cl((t-2.5)/.25)*PI);P.rx=-.10*tg*on+.12*hit(t,2.5,.5,3);
  hand(P,'b',on||t<.6?pt(P,.04-.07*tg*on,mix(H+.12,H*.64,d)+(on?.06:0)+.05*tg*on,-.03):V(.22,mix(.80,.93,ss(2.6,2.9,t)),mix(.42,.30,off)),on||t<.6?[0,-1,.3]:[.1,1,.4],[-1,0,0],on?.7:t>2.6?.1:.3);ball(P,0,.03,H*.72,-.02,.13*(on||d)*(t<2.5?1:0));
  /* the other hand pushes against it; afterwards the sore one is shaken and blown on */
  if(t<2.5)hand(P,'a',on?pt(P,-.21,H*.80,-.03):pt(P,-.12,H+.02,-.14),[0,.3,1],[0,-.2,1],.1);else lift(P,'a',-.22,.45,.10,.2,[-.2,-.7,.4]);if(t>2.75){P.bx_=.17+.09*sin(t*34)*(1-ss(3.05,3.15,t));P.pit=.20;P.hy=.18;}else P.pit=on?mix(.15,-.2,cl(tg)):.15;P.lid=on&&tg>.3?.75:0;P.hy+=t>.66&&t<1.0?.75*ss(.66,.78,t)*(1-ss(.9,1.0,t)):0;P.fat=-.35*tg*on;P.faz=.08+.06*tg*on;S.mo=t>.62&&t<1.0?M.oh:on?M.grin:t>2.5&&t<3.4?M.oh:null;}};
/* 7. upside down and shaken: one button */
A.shake={T:4.0,w:.7,m:'s',big:1,ev:[[.12,S=>S.say('ibgCloth')],[.40,S=>S.say('ibgSwing',.95)],[.85,S=>S.say('ibgShake')],[1.20,S=>S.say('ibgShake',1.06)],[1.55,S=>S.say('ibgShake',.96)],[2.12,S=>{S.fling('button',V(0,.42,S.P.bz),[.12,-.2,-.10],{T:1.5,r:.012,hit:f=>{S.say('ibgTick',1+.1*R_());},w:14,s:1.4});}],[3.35,S=>{S.say('ibgLand',1.1);S.puff(.6);S.jog.v+=.6;}]],f(P,t,S){const H=S.B.H,u=kf(t,.12,0,.55,1,2.95,1,3.33,0),q=t*17.5,g=kf(t,.62,0,.75,1,1.75,1,1.92,0);stand(P,.45*(1-u));const th=PI*u*(t<2?1:1);P.tp=1-ss(0,.14,t)+ss(3.5,3.75,t);if(t>3.4)P.tp*=1;P.op=t<.5?1:t<3.3?.86:1;
  /* he heaves it up, over, and shakes with his whole body */const cy=mix(0,.98+.07*sin(q)*g,u)+.12*sin(u*PI)*(t<1?1:.6);P.rx=t<2?th:-0+PI*u;P.by=cy+(1-Math.cos(P.rx))*0+(u>0?mix(0,.0,u):0);P.bz=.61-.06*u+(sin(P.rx)*-.25);P.sq=1+.10*sin(q+.7)*g;P.cr=.8*g;P.drop=mix(P.drop,-.02+.05*Math.max(0,-sin(q))*g,u);P.sy=1+.05*sin(q)*g*u;P.an=mix(P.an,-.10,u);P.ux=mix(P.ux,-.10+.06*sin(q)*g,u);
  const bot=.05,hb=(n,c)=>hand(P,n,pt(P,-.12,bot,c*.16),[0,.4,1],[-c,0,0],.55);hb('a',-1);hb('b',1);if(t<.14){rim(P,'a');rim(P,'b');}
  /* nothing. a look under it. plink */P.pit=kf(t,.5,.3,.75,-.05,1.80,-.05,1.98,.55,2.12,.45,2.3,.75,2.9,.75,3.3,.4);P.hy=kf(t,1.95,0,2.7,0,2.78,.8,3.0,.8,3.1,0);P.lid=g>.5?.6:t>2.78&&t<3.05?.4:0;P.sq*=t>3.33?1-.28*Math.exp(-(t-3.33)*11)*Math.cos((t-3.33)*24):1;S.mo=g>.5?M.grin:t>2.15&&t<3.0?M.oh:null;}};
/* 8. where did I put it… */
A.think={T:3.1,w:1,m:'x',ev:[[.35,S=>S.say('ibgCloth',1.1)],[2.05,S=>S.say('ibgWipe')],[2.38,S=>S.drop3()]],f(P,t,S){stand(P,kf(t,0,.5,.3,.0,2.7,.05,3.1,.5));rim(P,'a',-.12,{w:.14});const q=t*13,s1=t<1.7,k=ss(.12,.36,t),y=1.30,H=S.B.H;/* scratches the back of his head, then wipes his brow and flicks it away */
  const w=ss(1.72,2.0,t),f=ss(2.22,2.38,t);let p=V(.24+.012*sin(q),1.28+.028*sin(q),-.10),d=[-.55,.55,-.3],n=[-.9,0,.1];if(!s1){const c=V(mix(.10,.30,ss(1.95,2.22,t)),1.24-.03*ss(1.95,2.2,t),mix(.30,.14,ss(1.95,2.22,t)));p.lerp(c,w).lerp(V(.44,.86,.16),f);d=[-.9+1.6*f,.35-.9*f,0];n=[0,-.1,-1];}
  const b=pt(P,-.10,H+.02,.15);p=b.lerp(p,k*(1-ss(2.72,2.98,t)));hand(P,'b',p,d,n,s1?.35:.1);P.hy=kf(t,.3,0,.6,-.35,1.1,-.35,1.3,.45,1.68,.45,1.9,.1,2.3,.3,2.8,0);P.pit=kf(t,.2,.3,.6,-.38,1.68,-.30,1.95,.08,2.6,.10,3.0,.45);P.rl=.06*kf(t,.3,0,.6,1,1.2,-1,1.9,0);P.ux-=.05;P.lid=t>1.95&&t<2.35?.9:sin(t*2.9)>.985?1:0;S.mo=t<1.75?M.smirk:t<2.6?M.oh:null;P.uz=.05*sin(q)*(s1?k:0);P.sy=1-.05*sin(cl((t-2.35)/.5)*PI);}};
/* 9. a moth: the only one who lived in there */
A.moth={T:3.9,w:.8,m:'x',ev:[[.30,S=>{S.say('ibgPuff');S.moth0();S.puff(.35,1);}]],f(P,t,S){const g=ss(.25,.45,t)*(1-ss(3.3,3.6,t));stand(P,mix(.75,.08,g));rim(P,'a',-.13,{w:.14});rim(P,'b',-.06);const m=S.mo_||V(0,1,.5),dx=m.x*S.s,dy=m.y-1.15,dz=m.z-.05;const ya=Math.atan2(dx,Math.max(.05,dz)),pi=-Math.atan2(dy,Math.hypot(dx,dz)+.15);P.pit=mix(.15,cl(pi,-.75,.6),g);P.hy=mix(0,cl(ya,-1.0,1.25),g);P.ux-=.12*g;P.uy=.12*P.hy;P.sy=1+.07*sin(cl((t-.28)/.22)*PI);
  if(t>2.75&&t<3.5){const u=ss(2.75,2.95,t)*(1-ss(3.3,3.5,t)),w=.35*sin((t-2.9)*15);const p=pt(P,-.06,S.B.H+.02,.15).lerp(V(.36,1.02,.18),u);hand(P,'b',p,[.3+w,1,.1],[-.2,0,1],.05);}S.mo=g>.3&&t<2.6?M.oh:null;P.lid=sin(t*3.1)>.99?1:0;}};
/* 10. it won't all go in: stamped down with the foot */
A.stamp={T:3.0,w:.9,m:'s',ev:[[.62,S=>{S.say('ibgStamp');knock(S,.4);S.jog.v+=.7;}],[1.02,S=>{S.say('ibgStamp',1.05);S.jog.v+=.7;}],[1.42,S=>{S.say('ibgStamp',.95);S.say('ibgClat');S.jog.v+=.9;}]],f(P,t,S){const H=S.B.H,k=ss(.08,.38,t)*(1-ss(1.75,2.1,t)),q=(t-.42)/.40,b=t>.42&&t<1.66?Math.pow(Math.abs(Math.cos(q*PI)),1.5):t<=.42?1:.5;stand(P,.45*(1-k));P.drop=mix(P.drop,-.02+.05*(1-b),k);P.z=mix(P.z,.10,k);P.an=mix(P.an,-.10+.10*(1-b),k);P.ux=mix(P.ux,.20,k);P.pit=mix(P.pit,.34,k);P.sy=1+.05*b*k-.05*(1-b)*k;
  P.fbx=mix(P.fbx,.05,k);P.fby=mix(P.fby,H-.10+.24*b,k)+.10*sin(k*PI);P.fbz=mix(P.fbz,P.bz-.03,k);P.fbt=mix(P.fbt,-.10+.3*b,k);P.fbo=mix(P.fbo,.05,k);P.faz=mix(P.faz,.10,k);P.fax=-.10;P.sq=1-.24*(1-b)*k;P.wd=.14*(1-b)*k;P.tp=1-.75*(1-b)*k;ball(P,0,.0,.20,0,.13*(1-b)*k);P.rx=.05*(1-b)*k;
  /* arms out for balance, then he dusts off his gloves */lift(P,'a',-.38,.80+.08*sin(t*9),.02,.1,[-1,.25,0],[0,-1,0]);lift(P,'b',.38,.80-.08*sin(t*9),-.04,.1,[1,.25,0],[0,-1,0]);if(t>2.0){const w=ss(2.0,2.2,t),c=.055*sin((t-2.1)*21),n=1-ss(2.7,2.95,t);P.ax=mix(P.ax,-.045,w);P.ay=mix(P.ay,.70+c,w);P.az=mix(P.az,.36,w);P.bx_=mix(P.bx_,.045,w);P.by1=mix(P.by1,.70-c,w);P.bz_=mix(P.bz_,.36,w);for(const[a,v]of[['adx',0],['ady',.35],['adz',1],['bdx',0],['bdy',.35],['bdz',1],['apx',1],['apy',0],['bpx',-1],['bpy',0]])P[a]=mix(P[a],v,w);P.pit=.35;S.mo=M.smile;}else S.mo=k>.5?M.grin:null;}};
/* 11. a handkerchief, and another, and another */
A.hanky={T:4.2,w:.9,m:'x',ev:[[.35,S=>S.say('ibgSilk')],[.75,S=>S.say('ibgSilk',1.05)],[1.15,S=>S.say('ibgSilk',1.1)],[1.55,S=>S.say('ibgSilk',1.15)],[1.95,S=>S.say('ibgSilk',1.2)],[2.35,S=>S.say('ibgSilk',1.25)],[3.35,S=>S.say('ibgStuff')]],f(P,t,S){const H=S.B.H,g=ss(.10,.35,t)*(1-ss(2.7,2.9,t)),r=mix(.40,.30,cl(t/2.5)),q=(t-.15)/.40,st=ss(3.0,3.35,t);stand(P,mix(.5,.10,g));S.ch=kf(t,.15,0,.4,.25,2.7,1,3.05,1,3.42,0);
  /* hand over hand: one pulls up and back while the other goes down for the next bit */const h=(n,o)=>{const u=((q+o)%2+2)%2,c=n==='a'?-1:1,dn=u>1,v=dn?u-1:u,y=dn?mix(1.02,H+.06,ss(0,1,v)):mix(H+.06,1.02,ss(0,1,v)),z=dn?mix(.24,.60,ss(0,1,v))+.10*sin(v*PI):mix(.60,.24,ss(0,1,v));const p=V(c*(.05+(dn?.10*sin(v*PI):0)),y,z);if(g<1)p.lerp(pt(P,-.10,H+.02,c*.15),1-g);hand(P,n,p,[0,dn?-.6:.6,.8],[-c,0,.2],dn?.25:.95);return[v,dn];};
  h('a',0);h('b',1);P.uz=.07*sin(q*PI)*g;P.uy=.10*sin(q*PI)*g;P.pit=mix(P.pit,.18+.10*sin(q*PI),g);P.sq=1+.04*sin(q*2*PI)*g;P.rx=-.03*g;P.hy=.0;
  if(t>2.7){/* he looks at the heap, at us, then all of it goes back in */P.pit=kf(t,2.7,.2,2.85,.55,3.0,.4);P.hy=kf(t,2.7,0,2.84,.9,3.08,.9,3.2,0);P.lid=t>2.86&&t<3.1?.5:0;const p=V(.10,mix(.62,H+.04,st),mix(.26,.62,st)+.0);p.y+=.20*sin(st*PI);const k=ss(2.75,2.95,t)*(1-ss(3.75,4.0,t)),pb=pt(P,-.10,H+.02,.15).lerp(p,k),pa=pt(P,-.12,H+.02,-.15).lerp(V(-.10,p.y,p.z),k);hand(P,'b',pb,[-.2,-.5,.8],[-.6,-.6,0],.3);hand(P,'a',pa,[.2,-.5,.8],[.6,-.6,0],.3);P.drop+=.06*sin(st*PI);P.sq=1-.18*sin(cl((t-3.32)/.3)*PI);}
  S.mo=g>.5?M.open:t>2.75&&t<3.1?M.oh:null;}};
/* 12. something in there moves by itself */
A.alive={T:4.0,w:.8,m:'s',ev:[[.35,S=>S.say('ibgCloth')],[.80,S=>{S.say('ibgRummage',1.1);knock(S,.6);}],[1.70,S=>S.say('ibgCloth',1.2)],[2.12,S=>{S.say('ibgRummage',.9);knock(S,-1.2);S.jog.v+=1.4;}],[2.18,S=>S.say('ibgPop',.8)],[3.15,S=>S.say('ibgPat')]],f(P,t,S){const H=S.B.H,a=ss(.25,.4,t)*(1-ss(1.15,1.3,t)),b=ss(2.08,2.16,t)*(1-ss(2.7,2.9,t)),q=t*15,m=(a*.6+b);const jp=t>2.12?Math.exp(-(t-2.12)*2.2):0;stand(P,kf(t,0,.5,.3,.45,.45,-.1,1.35,-.1,1.7,.55,2.10,.6,2.2,-.45,2.9,-.3,3.2,.3));
  /* the lump runs round in it, the bag hops */ball(P,0,.15*sin(q*.62),.26+.10*sin(q*.41),.10*Math.cos(q*.62),.145*cl(m));ball(P,1,-.12*sin(q*.5),.14,.07*Math.cos(q*.7),.12*cl(b));P.by=.07*Math.abs(sin(q*.55))*b;P.rl_=.10*sin(q*.7)*m;P.rx=.09*sin(q*.9)*m;P.shz=.09*sin(q)*m;P.sq=1+.10*sin(q*1.1)*m;P.op=1-.10*b*Math.abs(sin(q*.5));P.tp=1-.7*b;
  /* he lets go, bends down again, one finger out: a poke, and he's off his feet */const poke=ss(1.35,1.65,t)*(1-ss(2.10,2.2,t)),hp=t>2.12&&t<2.52?sin((t-2.12)/.40*PI):0;P.z-=.10*ss(.35,.5,t)*(1-ss(1.35,1.6,t))+.15*ss(2.12,2.4,t)*(1-ss(3.0,3.3,t));P.drop-=.13*hp;P.fay+=.18*hp;P.fby+=.22*hp;const zf=.14*ss(2.14,2.45,t)*(1-ss(2.95,3.25,t));P.faz-=zf;P.fbz-=zf;P.sy=1+.16*hp-.08*sin(cl((t-2.5)/.2)*PI);
  if(t<.4){rim(P,'a',-.12);rim(P,'b');}else{const k=ss(.4,.55,t);lift(P,'a',mix(-.14,-.27,k),.72+.25*hp,mix(.45,.20,k),.1,[-.4,.9,.3],[.2,0,1]);lift(P,'b',.27,.72+.28*hp,.20,.1,[.4,.9,.3],[-.2,0,1]);if(poke>0){const p=pt(P,-.24+.02*sin(t*9),H*.62,.06);hand(P,'b',V(P.bx_,P.by1,P.bz_).lerp(p,poke),[0,-.1,1],[-.2,-1,0],.45);}}
  /* it's quiet: a pat on it */if(t>2.95){const k=ss(2.95,3.12,t),y=H+.05+.09*Math.abs(sin((t-3.12)*11))*(1-ss(3.6,3.7,t));hand(P,'b',V(P.bx_,P.by1,P.bz_).lerp(pt(P,-.10,y,.08),k),[0,-.3,1],[0,-1,-.2],.1);rim(P,'a',-.13,{w:.14});}P.pit=mix(P.pit,.35,poke);P.lid=poke*.4;P.hy=t>2.5&&t<2.9?.8*sin(cl((t-2.5)/.4)*PI):0;S.mo=t>.4&&t<1.3||jp>.35?M.oh:null;}};
/* 13. only a good look: the rim pulled wide, his head goes round it (the pause between the loud ones) */
A.look={T:2.0,w:1,m:'x',ev:[[.2,S=>S.say('ibgCloth',.95)]],f(P,t,S){const k=ss(.05,.35,t)*(1-ss(1.6,1.95,t)),q=t*4.2;stand(P,.5+.5*k);P.wd=.16*k;P.pit=.12+.10*k;P.hy=.25+.5*sin(q)*k;P.rl=.09*sin(q)*k;P.uy=.10*sin(q)*k;P.op=1+.05*k;rim(P,'a',-.02,{w:.165});rim(P,'b',-.02,{w:.165});P.lid=sin(q*.5+2)>.97?1:.0;S.mo=k>.4?M.oh:null;ball(P,0,0,.3,0,0);}};
IBG.kfl=kf;
/* ================= the director ================= */
const pick=(S,o)=>{const x=o.mode!=='s',L=[];let s=0;for(const k in A){const a=A[k];if(S.last.includes(k)||x&&a.m!=='x'||a.big&&S.since<4||S.B.d.no&&S.B.d.no.includes(k))continue;s+=a.w;L.push([k,s]);}const r=R_()*s;const g=L.find(q=>r<q[1]);return g?g[0]:'feel';};
IBG.go=(S,ph,act,bl)=>{for(const k of IBG.KEYS)S.A[k]=S.P[k];S.A.rx=((S.A.rx+PI)%(2*PI)+2*PI)%(2*PI)-PI;S.ph=ph;S.act=act||'';S.t=0;S.e=0;S.bl=bl;S.f=ph==='act'?A[act]:IBG.film[ph];if(ph!=='act'&&ph!=='hold'){if(S.it&&ph!=='close')IBG.drop(S);}S.ch=0;S.wvk=0;if(ph==='act'){S.n++;S.since=A[act].big?0:S.since+1;S.last.push(act);if(S.last.length>3)S.last.shift();}};
IBG.state=(T,id)=>{const S={B:IBG.make(id),P:IBG.pose(),A:IBG.pose(),Q:IBG.pose(),s:1,yaw:0,ph:'',act:'',t:0,e:0,bl:0,n:Math.floor(R_()*6),since:2,last:[],sd:R_()*9,fly:[],it:null,rock:{x:0,v:0},jog:{x:0,v:0},wag:{x:0,v:0},wv:{x:0,v:0},ch:0,wvk:0,wvr:0,wait:0,k:0,mo:null,say(){},puff(){},own(){},fling(){},moth0(){},drop3(){}};return S;};
/* → true while there is something to pose */
IBG.step=(T,S,want,dt,o)=>{dt=Math.min(dt,.05);const P=S.P;
  if(want){if(!S.ph||S.ph==='draw'){IBG.copy(P,IBG.D0);P.k=0;P.sc=0;P.yaw=0;IBG.go(S,'open','',0);S.since=2;S.last=[];}else if(S.ph==='close'){if(S.t>.36){IBG.go(S,'open','',.10);S.t=.13;while(S.f.ev[S.e]&&S.f.ev[S.e][0]<S.t)S.e++;}else{IBG.go(S,'rest','',.22);S.wait=.3;}}}
  else if(S.ph&&S.ph!=='close'&&S.ph!=='draw'){/* hardly begun: it goes back where it came from */const e=S.ph==='open'&&S.t<.42;if(S.it)S.it.away=1;IBG.go(S,'close','',e?.06:.12);if(e){S.t=.40;S.e=5;S.say('ibgSwing',1.1);}for(const f of S.fly)f.t=Math.max(f.t,f.T-.25);}
  if(!S.ph)return false;
  const fast=S.ph==='close'&&o.go>.2?1.7:1;S.t+=dt*fast;
  /* what comes next */
  if(S.ph==='open'&&S.t>=S.f.T){IBG.go(S,'rest','',.10);S.wait=.12+.2*R_();}
  if((S.ph==='rest'||S.ph==='act')&&o.key){S.nk=o.key;IBG.go(S,'hold','',.14);}
  if(S.ph==='hold')holdStep(T,S,dt,o);
  else if(S.ph==='rest'&&S.t>S.wait&&!o.still)IBG.go(S,'act',S.cue1||pick(S,o),.20),S.cue1=null;
  else if(S.ph==='act'&&S.t>=S.f.T){IBG.go(S,'rest','',.24);S.wait=R_()<.3?1.0+R_():.3+.5*R_();}
  else if(S.ph==='close'&&S.t>=S.f.T){IBG.drop(S);IBG.go(S,'draw','',0);S.B.g.visible=false;S.mo=null;}
  if(S.ph==='draw'){S.k=1-S.t/.26;if(S.k<=0){S.ph='';S.k=0;}return S.ph==='draw';}
  /* events that fell in this frame */const E=S.f.ev;if(E)while(S.e<E.length&&S.t>=E[S.e][0]){try{E[S.e][1](S);}catch(e){console.warn('bag',S.act||S.ph,e);}S.e++;}
  const spr=IBG.spr;spr(S.rock,0,2.6,.22,dt);spr(S.jog,0,3.4,.22,dt);spr(S.wag,0,2.8,.2,dt);
  /* the pose now, from the one before */const Q=IBG.copy(S.Q,IBG.D0);S.mo=null;Q.H=S.B.H+.025;S.f.f(Q,S.t,S);
  /* knocks rock it on its foot */Q.rx+=cl(S.rock.x,-.3,.3)*.55;Q.shx+=0;Q.shz+=cl(S.rock.x,-.4,.4)*.18;
  if(o.mode!=='s')IBG.place2(Q,S,o);
  if(o.go>0){Q.yaw*=1-o.go;}
  const b=S.bl>0?ss(0,S.bl,S.t):1;if(b<1){IBG.copy(P,S.A);IBG.lerp(P,Q,b);}else IBG.copy(P,Q);S.k=P.k;if(S.it&&S.it.away)S.it.k=Math.max(0,S.it.k-dt*9);return true;};
/* he holds up what you point at: down for it, up with it; another one: down first */
const holdStep=(T,S,dt,o)=>{let I=S.it;if(I&&I.belt!=null){I.belt+=dt;I.k=1-ss(.18,.30,I.belt);if(I.belt>.55){IBG.drop(S);IBG.go(S,'rest','',.2);S.wait=.4;}return;}
  if(o.belt&&I&&I.key===o.belt&&I.o){I.belt=0;S.say('ibgTuck');return;}
  if(!I||I.key!==o.key){if(I&&I.u>.02){I.u=Math.max(0,I.u-dt*7);I.k=cl(I.u*4);if(!o.key&&I.u<=.02)S.say('ibgStuff',1.1);return;}if(!o.key){IBG.drop(S);IBG.go(S,'rest','',.2);S.wait=.5;return;}S.own(o.key);I=S.it;if(!I||!I.o){S.none=(S.none||0)+dt;I=S.it=I||{key:o.key,o:null};I.u=0;I.k=0;I.key=o.key;}else{I.key=o.key;I.u=0;I.k=0;S.say('ibgZip',1.1);}}
  if(!I.o){/* still being fetched: he goes on feeling for it */const o2=IBG.heldOf(I.key);if(!o2){I.u=.06+.05*sin(S.t*9);I.k=0;return;}I.o=o2;I.u=.05;T.root.add(o2);S.say('ibgZip',1.1);}
  I.u=Math.min(1,(I.u||0)+dt*4.2);I.k=cl(I.u*4);};
/* sitting: on his lap · in the water: it floats before him · crouched: lower */
IBG.place2=(P,S,o)=>{const m=o.mode;if(m==='low'){P.drop=Math.max(P.drop,.13);return;}
  const y0=m==='sit'?o.y||.42:o.y||.46,k=m==='sit'?.66:.80,z0=m==='sit'?.36:.55,bz=P.bz,by=P.by,mv=(x,n)=>x;/* what was at the bag goes with it */
  const near=(z)=>ss(.22,.5,z);for(const n of[['ax','ay','az'],['bx_','by1','bz_']]){const q=near(P[n[2]]);P[n[2]]=mix(P[n[2]],(P[n[2]]-.61)*k+z0,q);P[n[1]]=mix(P[n[1]],P[n[1]]*k+y0,q);P[n[0]]*=mix(1,k,q);}
  P.bz=(bz-.61)*k+z0;P.by=by*k+y0+(m==='swim'?.025*sin(S.t*2.6+S.sd):0);P.sc*=k;if(m==='swim'){P.rl_+=.06*sin(S.t*1.9);P.rx+=.05*sin(S.t*2.3);const q=S.sw=(S.sw||0)+(S.dt||.016)*5.2;P.fax=-.12-.04*Math.cos(q);P.fbx=.12-.04*Math.cos(q);P.fay=.11+.08*sin(q);P.fby=.11-.08*sin(q);P.faz=-.04+.15*Math.cos(q);P.fbz=-.04-.15*Math.cos(q);P.fat=.45+.3*sin(q);P.fbt=.45-.3*sin(q);P.fk=1;}
  P.drop=0;P.z=0;P.an*=.35;P.x=0;P.sy=mix(1,P.sy,.4);};
}
