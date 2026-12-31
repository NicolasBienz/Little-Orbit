/* ---------- climbers, swimmers and what flies about in the new enclosures (13zx-biz-zoo-2live) ----------
   Sea lions (brain of ZOX.A.sealion): laps round the tank, now and then a leap, out onto the deck, back in; a meal: each on its place, one fish after the other flies to it. q.tank = {y the water's top, lap [cx,cz,rx,rz], dy the deck's height, deck [[x,z,a],...] places on it, drum [x,z,h,a] where one plays with the ball}.
   Capuchins (brain of ZOX.A.monkey): q.perch = [[x,y,z,k], ...]: k 0 they sit there, 1 a bar they hang from (y = the bar); q.beam = [[i,j], ...] they walk along; else they jump to what is near. q.eat, q.sleep = perches for the meal and the night.
   ZOX.fx = water, dust, crumbs, voices. LIV (11c): every one of them is solid, its shape hangs on its bones (ZOX.A[k].limbs). */
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),ang=a=>Math.atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},_v=new V3(),_w=new V3();
cues({/*cues*/
/* ---- the zoo's voices ---- */
zoTrump:'zo-trump .42 ~.05',
zoRoar:'atl-roar .34 r.86 ~.04 + atl-roar2 .22 r.70 @.10',
zoSeal:'drg-bark .30 r.74 ~.05 + drg-bark .26 r.70 ~.06 @.34 + drg-bark .28 r.76 ~.05 @.70',
zoSheep:'zo-sheep .30 ~.06',
zoGoat:'zo-sheep .28 r1.32 ~.07',
zoMonkey:'bol-monkey .26 ~.08',
zoFlam:'bol-squawk2 .16 r.62 ~.08 + bol-squawk .10 r.70 ~.08 @.16',
zoSplash:'props-splash .42 r.92 ~.08',
zoDrip:'props-splash .16 r1.5 d.35 ~.1',
zoSpray:'props-splash .30 r1.25 ~.03 + props-splash .22 r1.5 @.28 + props-splash .22 r1.4 @.62',
zoMunch:'kn-footstep-grass-000|kn-footstep-grass-002|kn-footstep-grass-003 .13 r1.5 ~.1',
zoClap:'impact-light-soft .22 r1.3 ~.08 + impact-light-soft .20 r1.35 @.17 + impact-light-soft .20 r1.3 @.34 + impact-light-soft .20 r1.38 @.51',
/*end*/});
const say=(Z,n,k=1)=>{if(Z.wp)EAR.cue(n,Z.wp,24,{g:k});};
/* ================= sea lions ================= */
const seats=Z=>Z.dk||(Z.dk=new Map()),free=(Z,A)=>{const D=Z.q.tank.deck,S=seats(Z);let b=-1,bd=1e9;D.forEach((d,i)=>{const w=S.get(i);if(w&&w!==A)return;const e=(d[0]-A.x)**2+(d[1]-A.z)**2+Math.random();if(e<bd){bd=e;b=i;}});return b;},
 give=(Z,A)=>{const S=seats(Z);for(const[i,w]of S)if(w===A)S.delete(i);},
 spray=(Z,x,z,y,n,k=1)=>{const D=Z.drops(0xe4f6fc);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.4,1.3)*k;D.add(x+cos(a)*.18,y,z+sin(a)*.18,cos(a)*v,rnd(1.4,3.2)*k,sin(a)*v,rnd(.010,.030),rnd(.5,.9));}},
 F0=(Z,W)=>{const t=Z.q.tank,L=t.lap;return[L[0]+cos(W.th)*(L[2]+W.off),L[1]+sin(W.th)*(L[3]+W.off)];};
/* down in the water again: on in the way it looks; beside its lap it swims back to it ('back', 13zx-biz-zoo-3alive2) */const lands=(W,A,L)=>{W.m='swim';W.yy=-.72;W.yt=1.5;W.off=0;W.sp=Math.max(1.5,W.sp||0);W.th=Math.atan2((A.z-L[1])/L[3],(A.x-L[0])/L[2]);W.d=cos(A.a)*cos(W.th)*L[3]-sin(A.a)*sin(W.th)*L[2]>0?1:-1;if(Math.abs(Math.hypot((A.x-L[0])/L[2],(A.z-L[1])/L[3])-1)>.03){W.m='back';W.b=0;}};
const arc=(W,A,to,h,T,then,o={})=>{W.m='arc';W.arc={a:[A.x,A.y,A.z],b:to,h,T,t:0,then,...o};};
ZOX.late.push(()=>{ZOX.A.sealion.brain=(Z,A,dt)=>{const t=Z.q.tank,I=A.S.in,s=Z.show,mine=s&&s.A===A,L=t.lap,TT=A.S.T||0;let W=A.w;
 if(!W){W=A.w={m:'swim',th:rnd(0,TAU)+A.i*2.1,d:A.i%2?1:-1,off:rnd(-.15,.15),sp:1.3,yy:-.66,t:rnd(5,16),lp:rnd(3,10),yt:0,tn:0};A.y=t.y-.66;if(A.i%3===1||A.bb){const i=free(Z,A);if(i>=0){seats(Z).set(i,A);W.m='deck';W.s=i;const d=t.deck[i];A.x=d[0];A.z=d[1];A.a=d[2]||0;A.y=t.dy;}}}
 A.v=0;A.hy*=Math.exp(-dt*3);I.leap=0;I.turn=0;I.roll=0;let hp=0;A.down=0;const want=Z.dark||Z.m||mine;
 if(W.m==='swim'){I.swim=1;const inn=W.lk>0;W.lk=(W.lk||0)-dt;W.t-=dt;W.lp-=dt;W.sp+=((want?2.0:1.15+.5*sin(TT*.31+A.i))-W.sp)*Math.min(1,dt);W.off+=((.16*sin(TT*.17+A.i*2.3))-W.off)*Math.min(1,dt*.7);
  /* not into the one in front */for(const q of Z.A)if(q!==A&&q.w&&q.w.m==='swim'&&(q.x-A.x)**2+(q.z-A.z)**2<1.3){const e=ang(q.w.th-W.th)*W.d;if(e>0)W.sp=Math.max(.6,W.sp-dt*1.8);}
  const p=F0(Z,W),r=Math.hypot(L[2]*sin(W.th),L[3]*cos(W.th))+.05;W.th+=W.d*W.sp*dt/r;const n=F0(Z,W),a=Math.atan2(n[0]-p[0],n[1]-p[1]),e=ang(a-A.a);A.a=ang(A.a+e*Math.min(1,dt*7));A.x=n[0];A.z=n[1];W.tn+=(cl(e/Math.max(dt,.004)*.16,-1,1)-W.tn)*Math.min(1,dt*3);I.turn=W.tn;
  if((W.yt-=dt)<0){W.yt=rnd(1.6,4.5);W.yy=Math.random()<.25?-.38:rnd(-(t.y-.06),-.60);W.rl=Math.random()<.22?1:0;}
  /* a leap: down, a push, out of the water and in again head first */if(W.lp<0&&!want&&Z.eye.lengthSq()<1600&&(t.hoop==null||Math.abs(ang(W.th+W.d*1.86/r-t.hoop))<.06)){W.lp=rnd(6,20);W.jv=4.0+Math.random()*(t.hoop==null?.45:.2);W.jy=0;W.m='leap';W.jt=0;W.jo=0;}
  const y0=A.y,yy=t.y+W.yy;A.y+=(yy-A.y)*Math.min(1,dt*1.6);A.px=(A.px||0)+(-Math.atan2((A.y-y0)/Math.max(dt,.004),W.sp)*.9-(A.px||0))*Math.min(1,dt*5);I.roll=W.rl?(W.ra=(W.ra||0)+dt*2.2,W.ra>TAU?(W.ra=0,W.rl=0,0):W.ra):0;A.v=W.sp*.8;
  if(A.y>t.y-.45&&Math.random()<dt*2)Z.drops(0xe4f6fc).add(A.x,t.y+.02,A.z,rnd(-.3,.3),rnd(.4,.9),rnd(-.3,.3),.026,.4);
  if((W.t<0||want)&&!(mine&&s.on)){const i=mine&&t.drum?-2:W.s!=null&&W.s>=0&&W.go?W.s:free(Z,A);if(i===-1)W.t=rnd(3,8);else{const d=i===-2?t.drum:t.deck[i];if(i>=0){seats(Z).set(i,A);W.s=i;}W.go=1;/* from the lap's nearest point */if((d[0]-A.x)**2+(d[1]-A.z)**2<(t.out||2.4)**2||(W.w=(W.w||0)+dt)>7){W.go=0;W.w=0;const y=i===-2?d[2]:t.dy;spray(Z,A.x,A.z,t.y,12);say(Z,'zoDrip');arc(W,A,[d[0],y,d[1]],Math.max(.35,y-A.y+.30),.85,'deck',{i,out:1});}}}
 }else if(W.m==='leap'){I.swim=1;W.jt+=dt;if(W.jt<.35)A.y+=(t.y-.84-A.y)*Math.min(1,dt*8),A.px=mix(A.px||0,.25,Math.min(1,dt*8));else{if(!W.jy){W.jy=W.jv;}W.jy-=7.2*dt;const o=A.y>t.y-.30;A.y+=W.jy*dt;const n=A.y>t.y-.30;if(o!==n){spray(Z,A.x,A.z,t.y,n?14:22,n?.9:1.2);say(Z,n?'zoDrip':'zoSplash',.8);}A.px=-Math.atan2(W.jy,W.sp*1.15);I.leap=ss(-.35,.05,A.y-t.y);if(W.jy<0&&A.y<t.y-.72){W.jy=0;lands(W,A,L);}}
  W.sp+=(2.2-W.sp)*Math.min(1,dt*7);if(W.jy<0){/* past the top it flies straight on */A.x+=sin(A.a)*W.sp*dt;A.z+=cos(A.a)*W.sp*dt;}else if(W.m==='leap'){W.th+=W.d*W.sp*dt/(Math.hypot(L[2]*sin(W.th),L[3]*cos(W.th))+.05);const n=F0(Z,W);A.a=ang(A.a+ang(Math.atan2(n[0]-A.x,n[1]-A.z)-A.a)*Math.min(1,dt*9));A.x=n[0];A.z=n[1];}A.v=1;
 }else if(W.m==='arc'){const C=W.arc,u=Math.min(1,(C.t+=dt)/C.T),x0=A.x,y0=A.y,z0=A.z;A.x=mix(C.a[0],C.b[0],u);A.z=mix(C.a[2],C.b[2],u);A.y=mix(C.a[1],C.b[1],u)+4*C.h*u*(1-u)*.5;const d=Math.hypot(A.x-x0,A.z-z0);if(d>1e-4)veer(A,Math.atan2(A.x-x0,A.z-z0),dt,9,8);I.swim=C.out?u<.62?1:0:u>.12?1:0;A.px=(A.px||0)+((u>.8&&C.out?0:-Math.atan2(A.y-y0,Math.max(d,.01))*.8)-(A.px||0))*Math.min(1,dt*9);
  if(!C.out&&!C.in&&A.y<t.y-.25&&u>.4){C.in=1;spray(Z,A.x,A.z,t.y,20,1.1);say(Z,'zoSplash');}
  if(u>=1){A.px=0;W.m=C.then;W.t=C.out?rnd(12,34):rnd(9,26);if(C.out){W.s=C.i;W.tm=0;if(!Z.dr||!Z.dr.x)spray(Z,A.x,A.z,A.y+.1,6,.5);}else{W.lp=rnd(3,9);lands(W,A,L);}}
 }else{/* on the deck, or on the drum */I.swim=0;A.px=(A.px||0)*Math.exp(-dt*6);W.t-=dt;const d=W.s===-2?t.drum:t.deck[W.s]||[A.x,A.z,0],D3=W.s===-2?d[3]||0:d[2]||0;A.y+=((W.s===-2?d[2]:t.dy)-A.y)*Math.min(1,dt*10);
  if(mine&&s.on){A.ball=1;Z.turn(A,Math.atan2(s.p.x-A.x,s.p.z-A.z),dt,.8);if(s.t>s.T-.7)A.ball=0;}
  else if(mine){s.w+=dt;if(!t.drum||W.s===-2){A.ball=0;if(Z.turn(A,Math.atan2(s.p.x-A.x,s.p.z-A.z),dt)||s.w>10){s.on=1;s.t=0;A.do={n:s.n,t:0,T:s.T,p:s.p};}}else{give(Z,A);const m=[A.x,A.y,A.z];arc(W,A,[t.drum[0],t.drum[2],t.drum[1]],.35+Math.max(0,t.drum[2]-A.y),.7,'deck',{i:-2,out:1});}}
  else if(Z.m){A.ball=0;hp=1;const m=Z.m;Z.turn(A,Math.atan2(m.x-A.x,m.z-A.z),dt,1.4);/* a fish for each in turn, right into the mouth */W.fc=(W.fc==null?-.35-A.i*.27:W.fc)+dt/2.9;if(W.fc>=1)W.fc-=1;I.fish=Math.max(0,W.fc);if(W.fc>=0&&W.fc<.10&&!W.ft){W.ft=1;if(Z.eye.lengthSq()<900){const M=BZH.mesh('fish'),a=Z.g.localToWorld(new V3(m.x,(m.y||1)+.3,m.z)),b=Z.g.localToWorld(Z.spot(A,'Head',[0,.93,.78],new V3()));BZH.fly(M,a,b,{T:.27*2.9-.05,h:.75,s0:.34,s1:.34,spin:5});}}if(W.fc>.5)W.ft=0;}
  else{A.ball=0;W.fc=null;W.ft=0;I.fish=null;if(Z.dark)A.down=1;else{const q=Z.see;let a=D3;if(q){const e=ang(Math.atan2(q.x-A.x,q.z-A.z)-D3);if(Math.abs(e)<1.2)a=D3+e*.5;if(Math.abs(e)<1.35)A.hy+=(cl(ang(Math.atan2(q.x-A.x,q.z-A.z)-A.a),-1.1,1.1)-A.hy)*Math.min(1,dt*2.5);}Z.turn(A,a,dt,.5);
    if(W.t<0&&!A.do&&!(A.S.ac&&A.S.e>.05&&A.S.ac!=='look')){/* slides in */give(Z,A);const x=A.x+(L[0]-A.x)*.35,z=L[1]-L[3]*.55;W.s=null;arc(W,A,[x,t.y-.74,z],.46,.95,'swim');}}}
 }
 if(Z.m&&W.m==='swim')I.fish=0;A.hp+=(hp-A.hp)*Math.min(1,dt*6);};});
/* ================= capuchins ================= */
const veer=(A,to,dt,k,m)=>{A.a=ang(A.a+cl(ang(to-A.a)*Math.min(1,dt*k),-m*dt,m*dt));};
const net=q=>{if(q.lk)return q.lk;const P=q.perch,n=P.length,B=new Set((q.beam||[]).flatMap(([a,b])=>[a+'|'+b,b+'|'+a])),L=[];for(let i=0;i<n;i++){const e=[];for(let j=0;j<n;j++){if(i===j)continue;const d=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1],P[i][2]-P[j][2]);if(B.has(i+'|'+j))e.push([j,1]);else if(d<(q.jump||2.25)&&Math.abs(P[i][1]-P[j][1])<1.45)e.push([j,0]);}L.push(e);}return q.lk=L;},
 way=(Z,a,ok,A)=>{const L=net(Z.q),O=Z.oc||(Z.oc=new Map()),F=new Map([[a,-1]]),q=[a];for(let h=0;h<q.length;h++){const c=q[h];if(c!==a&&ok(c)&&(!O.has(c)||O.get(c)===A)){const R=[];for(let k=c;k!==a;k=F.get(k))R.unshift(k);return R;}for(const[j]of L[c].slice().sort(()=>Math.random()-.5))if(!F.has(j)&&(!O.has(j)||O.get(j)===A)){F.set(j,c);q.push(j);}}return null;};
const HANG=.80;/* from the hands to the feet of one that hangs, at size 1 */
const low=(p,A)=>p[3]===1?p[1]-HANG*A.sc:p[1];
ZOX.late.push(()=>{ZOX.A.monkey.brain=(Z,A,dt)=>{const q=Z.q,P=q.perch,O=Z.oc||(Z.oc=new Map()),I=A.S.in,s=Z.show,mine=s&&s.A===A;let W=A.w;A.v=0;I.fly=0;I.walk=0;I.hang=0;let hp=0,hy=0;A.down=0;
 /* the little one rides on its mother's back */if(A.bb){const M=Z.A[0];if(M&&M.w&&M.B&&M.B.M){const p=Z.spot(M,'Body',[0,.27,-.13],_v);A.x=p.x;A.y=p.y-(Z.D.y||.125)-.10*A.sc;A.z=p.z;A.a=M.a;A.px=.12;I.hold=1;}return;}
 if(!W){let i=A.i*3%P.length;while(O.has(i))i=(i+1)%P.length;W=A.w={at:i,t:rnd(.5,5),m:'sit',R:null};O.set(i,A);A.x=P[i][0];A.y=low(P[i],A);A.z=P[i][2];A.a=rnd(0,TAU);}
 const hop=()=>{const j=W.R.shift(),a=P[W.at],b=P[j],e=net(q)[W.at].find(e=>e[0]===j),d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);O.set(j,A);W.fr=W.at;W.to=j;W.u=0;W.m=e&&e[1]?'walk':'jump';W.T=W.m==='walk'?d/(.95*A.sc):.30+.17*d;W.h=.16+.13*d+Math.max(0,b[1]-a[1])*.22;W.a=[A.x,A.y,A.z];W.b=[b[0]+rnd(-.03,.03),low(b,A),b[2]+rnd(-.03,.03)];W.w=W.m==='jump'?.16:0;W.fa=Math.atan2(b[0]-a[0],b[2]-a[2]);};
 if(W.m==='jump'){if(W.w>0){W.w-=dt;Z.turn(A,W.fa,dt,2.4);A.px=0;}else{const u=W.u=Math.min(1,W.u+dt/W.T);A.x=mix(W.a[0],W.b[0],u);A.z=mix(W.a[2],W.b[2],u);A.y=mix(W.a[1],W.b[1],u)+4*W.h*u*(1-u);veer(A,W.fa,dt,12,9);I.fly=u<.9?1:0;A.v=1;if(u>=1){O.delete(W.fr);W.at=W.to;W.m='sit';W.t=W.R&&W.R.length?rnd(.08,.45):rnd(2.5,9);}}}
 else if(W.m==='walk'){/* turns first, then goes */const u=W.u=Math.min(1,W.u+(Math.abs(ang(W.fa-A.a))>.8?0:dt/W.T));veer(A,W.fa,dt,9,7);A.x=mix(W.a[0],W.b[0],u);A.y=mix(W.a[1],W.b[1],u);A.z=mix(W.a[2],W.b[2],u);I.walk=1;A.v=.95;if(u>=1){O.delete(W.fr);W.at=W.to;W.m='sit';W.t=W.R&&W.R.length?rnd(.05,.3):rnd(2.5,8);}}
 else{const p=P[W.at],go=ok=>{if(ok(W.at))return true;if(!W.R||!W.R.length||!ok(W.R[W.R.length-1]))W.R=way(Z,W.at,ok,A);if(W.R&&W.R.length&&(W.t-=dt)<0)hop();return false;};I.hang=p[3]===1?1:0;
  if(mine){if(!s.on){s.w+=dt;if(!s.g){let b=0,bd=1e9;P.forEach((e,i)=>{if(e[3]===1||O.has(i)&&O.get(i)!==A)return;const d=(e[0]-s.p.x)**2+(e[2]-s.p.z)**2;if(d<bd){bd=d;b=i;}});s.g=b+1;W.t=0;W.R=null;}if(W.t>.3)W.t=.1;if(go(i=>i===s.g-1)||s.w>8){if(Z.turn(A,Math.atan2(s.p.x-A.x,s.p.z-A.z),dt,1.5)||s.w>9){s.on=1;s.t=0;A.do={n:s.n,t:0,T:s.T,p:s.p};}}}}
  else if(Z.m){if(W.t>.4)W.t=rnd(0,.4);const E=q.eat||[];if(go(i=>E.includes(i))||!W.R){hp=p[3]===1?0:1;Z.turn(A,Math.atan2(Z.m.x-A.x,Z.m.z-A.z),dt,.8);}}
  /* a place it was told to go to (13zx-biz-zoo-3alive): gd 1 there, -1 no way */else if(A.gl!=null&&P[A.gl]){if(W.t>.25)W.t=.1;A.gd=go(i=>i===A.gl)?1:W.R?0:-1;}
  else if(Z.dark){const E=q.sleep||[];if(W.t>1)W.t=rnd(.2,1);if(go(i=>E.includes(i))||!W.R)A.down=p[3]===1?0:1;}
  else{if((W.t-=dt)<0&&!A.do&&!(A.S.ac&&A.S.e>.05&&A.S.ac!=='look')){if(!W.R||!W.R.length){const g=Math.random()*P.length|0;W.R=g===W.at?null:way(Z,W.at,i=>i===g,A);W.t=W.R?0:rnd(.5,2);}if(W.R&&W.R.length)hop();}
   /* looks about, mostly at who is standing there */const c=Z.see;if(c&&p[3]!==1){const e=ang(Math.atan2(c.x-A.x,c.z-A.z)-A.a);if(Math.abs(e)>1&&W.t>1.5)Z.turn(A,A.a+e,dt,.35);hy=cl(e,-1.1,1.1);}else if(p[3]===1)Z.turn(A,(p[4]??0),dt,.5);}}
 A.hp+=(hp-A.hp)*Math.min(1,dt*5);A.hy+=(hy-A.hy)*Math.min(1,dt*3);if(W.m!=='jump')A.px=(A.px||0)*Math.exp(-dt*8);};});
/* ================= water, dust, crumbs, voices ================= */
const CR={elephant:0xc8b858,goat:0xc8b858,sheep:0xc8b858,lion:0x9a2a22,redpanda:0x7aa03a,giraffe:0x5a8a34,monkey:0xf0d070,flamingo:0xf0a088},MO={elephant:['Jaw',[0,1.30,1.02]],goat:['Jaw',[0,.83,.60]],sheep:['Jaw',[0,.73,.60]],lion:['Jaw',[0,.79,.78]],redpanda:['Jaw',[0,.375,.36]],giraffe:['Jaw',[0,3.70,1.45]],monkey:['Head',[0,.44,.16]],flamingo:['Head',[0,1.18,.34]]},VO={bleat:A=>A.k==='goat'?'zoGoat':'zoSheep',trump:()=>'zoTrump',bark:()=>'zoSeal',clap:()=>'zoClap',chatter:()=>'zoMonkey',call:()=>'zoFlam'};
/* for 13zx-biz-zoo-3alive */Object.assign(ZOX,{say,spray,arc,seats});
ZOX.fx=(Z,dt)=>{const near=Z.eye.lengthSq()<400;if(!near)return;for(const A of Z.A){const S=A.S,D=A.do;
  /* a voice when it calls, once each time */const c=S.ac==='chatter'||S.ac==='bleat'||S.ac==='trump'||S.ac==='bark'||S.ac==='clap'?S.ac:S.rk==='call'?'call':null;if(c!==A.vo){A.vo=c;if(c&&VO[c]&&Math.random()<.7)say(Z,VO[c](A),A.bb?.5:.8);}
  if(D&&D.t!=null){const t=D.t,o=D.o||0;D.o=t;const now=a=>o<=a&&t>a;
   if(D.n==='spray'){if(now(1.85)){say(Z,'zoTrump');say(Z,'zoSpray');}if(t>1.95&&t<4.0){/* an arch of water that comes down where they stand; as much of it on a slow machine */const Q=Z.drops(0xbfe8fb,190),p=Z.spot(A,'T6',[0,.25,1.50],_v),tx=D.p.x-p.x,tz=D.p.z-p.z,g=7.5,h=Math.max(.4,p.y-(D.p.y||0)-.3);for(let i=Math.floor(dt*150+Math.random());i>0;i--){const b=rnd(1.5,2.7),T=(b+Math.sqrt(b*b+2*g*h))/g,s=rnd(.72,1.14)/T,e=rnd(0,dt),a=tx*s+rnd(-.28,.28),c=tz*s+rnd(-.28,.28);Q.add(p.x+a*e,p.y+b*e,p.z+c*e,a,b,c,rnd(.026,.060),T+.05,g);}}}
   else if(D.n==='roar'){if(now(1.05))say(Z,'zoRoar',1.3);}else if(D.n==='ape'){if(now(.5)||now(3.4))say(Z,'zoMonkey',1.1);}else if(D.n==='ball'){if(now(1)||now(4))say(Z,'zoClap');}else if(D.n==='dance'){if(A===(Z.show&&Z.show.A)&&(now(.5)||now(2.8)||now(5)))say(Z,'zoFlam',1.2);if(A.wet&&Math.random()<dt*7)Z.drops(0xe4f6fc).add(A.x+rnd(-.1,.1),.05,A.z+rnd(-.1,.1),rnd(-.4,.4),rnd(.7,1.4),rnd(-.4,.4),.02,.4);}else if((D.n==='pet'||D.n==='pet2')&&now(1.2))say(Z,A.k==='goat'?'zoGoat':'zoSheep',.8);}
  /* dust over its own back */if(A.k==='elephant'&&S.ac==='dust'&&S.e>.6){const c=((S.at||0)*.55)%1;if(c>.52&&c<.66&&Math.random()<dt*40){const p=Z.spot(A,'T6',[0,.25,1.50],_v),b=-1;Z.drops(0xc8a06a).add(p.x,p.y,p.z,b*sin(A.a)*rnd(1.2,2.2)+rnd(-.4,.4),rnd(.3,1),b*cos(A.a)*rnd(1.2,2.2)+rnd(-.4,.4),rnd(.015,.04),.9,3.4);}}
  /* crumbs fall from a full mouth */if(A.hp>.6&&!A.sip&&!A.do&&CR[A.k]&&Math.random()<dt*(A.k==='lion'?1:2.4)){const m=MO[A.k],p=Z.spot(A,m[0],m[1],_v);Z.drops(CR[A.k]).add(p.x+rnd(-.03,.03),p.y-.02,p.z+rnd(-.03,.03),rnd(-.15,.15),rnd(-.1,.3),rnd(-.15,.15),rnd(.007,.015)*(.6+A.sc*.5),.8,5);if(Math.random()<.25)say(Z,'zoMunch',.8);}
  if(A.wet&&A.v>.12&&Math.random()<dt*6)Z.drops(0xe4f6fc).add(A.x+rnd(-.2,.2)*A.sc,.06,A.z+rnd(-.2,.2)*A.sc,rnd(-.4,.4),rnd(.5,1.2),rnd(-.4,.4),rnd(.014,.03),.45);
  if(S.splash&&Math.random()<dt*26){const p=Z.spot(A,'Head',[0,1.2,.2],_v),a=rnd(0,TAU);Z.drops(0xe4f6fc).add(p.x,Math.max(.08,p.y),p.z,cos(a)*.7,rnd(.7,1.6),sin(a)*.7,rnd(.012,.026),.6);}}};
/* ================= they are solid (11c) ================= points of the model at rest, the body first */
const lg=(x,yt,f,b,r)=>S2.flatMap(([s,k])=>[['LegF'+k+'3',[s*x,r+.02,f],'LegF'+k+'1',[s*x,yt,f],r],['LegB'+k+'3',[s*x,r+.02,b],'LegB'+k+'1',[s*x,yt,b],r]]),S2=[[1,'L'],[-1,'R']],LB={
 elephant:[['Body',[0,1.33,.30],'Body',[0,1.29,-.44],.53],['Head',[0,1.74,.74],'Head',[0,1.58,1.00],.31],['T0',[0,1.46,1.14],'T3',[0,.94,1.32],.13],['T3',[0,.90,1.32],'T6',[0,.34,1.44],.08],...lg(.29,1.0,.42,-.52,.17)],
 lion:[['Body',[0,.64,-.34],'Chest',[0,.66,.26],.20],['NeckA',[0,.76,.40],'Head',[0,.87,.72],.17],['Tail',[0,.62,-.52],'Tail2',[0,.44,-.92],.05],...lg(.135,.50,.30,-.38,.07)],
 sealion:[['Body',[0,.31,-.42],'Chest',[0,.46,.24],.21],['NeckA',[0,.60,.38],'Head',[0,.97,.60],.13],['Hip',[0,.24,-.50],'Tail',[0,.15,-.95],.11]],
 redpanda:[['Body',[0,.30,-.17],'Chest',[0,.305,.10],.14],['Head',[0,.42,.24],'Head',[0,.42,.32],.12],['Tail',[0,.31,-.30],'Tail3',[0,.30,-.72],.08]],
 goat:[['Body',[0,.57,.16],'Body',[0,.57,-.20],.18],['NeckA',[0,.68,.27],'Head',[0,.88,.47],.09],...lg(.108,.42,.20,-.26,.05)],
 sheep:[['Body',[0,.56,.16],'Body',[0,.56,-.20],.22],['NeckA',[0,.64,.27],'Head',[0,.78,.47],.11],...lg(.118,.38,.20,-.25,.05)],
 giraffe:[['Body',[0,2.0,.36],'Body',[0,1.92,-.44],.36],['NeckA',[0,2.18,.56],'NeckA',[0,2.88,.83],.19],['NeckB',[0,2.94,.85],'NeckB',[0,3.58,1.06],.13],['Head',[0,3.80,1.10],'Head',[0,3.72,1.44],.11],...lg(.20,1.60,.53,-.55,.09)],
 flamingo:[['Body',[0,.80,.10],'Body',[0,.78,-.18],.13],['NeckA',[0,.92,.14],'Head',[0,1.22,.22],.05]],
 monkey:[['Body',[0,.16,-.02],'Chest',[0,.34,.02],.11],['Head',[0,.46,.06],'Head',[0,.47,.08],.11]]};
for(const k in LB)if(ZOX.A[k])ZOX.A[k].limbs=LB[k];
/* one place that says where every one of them is: all pens near him, animal by animal */
const L=[];let lt=-1;const list=()=>{const t=performance.now()/1000;if(t-lt>.3||t<lt){lt=t;L.length=0;for(const Z of ZOX.pens){/* not drawn for a while (built anew, sold, another world): its herds go off the graphics card, run() makes them again */if(t-(Z.at??(Z.at=t))>20){ZOX.pens.delete(Z);Z.off();continue;}if(Z.at!=null&&t-Z.at<1.2)for(const A of Z.A)if(A.B&&A.H)L.push([Z,A]);}}return L;};ZOX.list=list;
if(typeof LIV!=='undefined'){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new V3(),p=new V3();LIV.add({k:'zoox',types:[],n:()=>list().length,big:3,
 pos(i,v){const E=L[i];if(!E||!E[0].wp)return false;E[0].g.localToWorld(v.set(E[1].x,E[1].y+(E[0].D.y||.125),E[1].z));},
 at(i,B){const E=L[i];if(!E)return false;const[Z,A]=E;if(!A.B||!A.H||performance.now()/1000-Z.at>1.2)return false;B.A=A;q.setFromEuler(e.set(A.px||0,A.a,A.pz||0,'YXZ'));m.compose(p.set(A.x,A.y+(Z.D.y||.125),A.z),q,sc.setScalar(A.sc));(B.mx||(B.mx=new THREE.Matrix4())).multiplyMatrices(Z.g.matrixWorld,m);const M=B.mx.elements;B.p.set(M[12],M[13],M[14]);B.f.set(M[8],M[9],M[10]);B.s=B.f.length();B.rig=A.B;return true;},
 limbs:(i,B)=>B.A.o.limbs,
 /* touched by a tool or a shot: a start, a shout, off it goes */hit(i){const E=L[i];if(!E)return;const[Z,A]=E;if(!(Z.show&&Z.show.A===A))ZOX.hurt(Z,A);}});}
}
