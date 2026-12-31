/* ---------- the same for those with a brain of their own: capuchins and sea lions; every pen's tick (13zx-biz-zoo-3alive2) ----------
   Capuchins (MON): for what he holds they come to the perch nearest to him and jump on top of the fence, take it out of his raised hand, eat, jump back. Two of them on one floor (q.duo = [[i,j],...] perches with a floor between them; without it the ones on the ground): one grooms the other, they wrestle; in the rain and after thunder they sit close, arms round each other (q.hud = such pairs under a roof, taken first). Heat: flat on the belly.
   Sea lions (seal): those on the deck sit up and bark at the fish in his hand, the swimmers come to the wall under him and stand up in the water (W.m 'spy', W.hi how far out 0..1), 'back' = on their way to their lap again. A thrown fish: A.fs. Two neighbours on the deck: noses, chest against chest.
   ZOX.tick: where he is, frights with their delay, now and then two of them do something. ZOX.after: the piece in trunk, mouth, hand; water from a trunk, drops from a wet coat, horns; what flies (Z.air).
   Thunder and shots are heard through `sample`: the more often in one storm, the fewer still jump. */
{
const V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,max=Math.max,min=Math.min,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),ang=a=>Math.atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},K=ZOX.K,_a=new V3(),_b=new V3(),_c=new V3();
const{you,hand,eats,giver,line,top,wet,say,set,face,rest,look,eat,toss,troop,fright,together,MOVE}=ZOX.w;
/* ================= capuchins ================= */
const PE=(Z,i)=>Z.q.perch[i],occ=(Z,i,A)=>{const O=Z.oc,o=O&&O.get(i);return!!o&&o!==A;};
const DUO=Z=>{const q=Z.q;if(q.d2)return q.d2;const P=q.perch,L=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){if(P[i][3]===1||P[j][3]===1)continue;const d=hyp(P[i][0]-P[j][0],P[i][2]-P[j][2]);if(abs(P[i][1])<.01&&abs(P[j][1])<.01&&d<1.5&&d>.35)L.push([i,j]);}return q.d2=[...(q.duo||[]),...L];};
/* on its feet over a floor to x, z */
const flo=(A,x,z,dt,sp=.9)=>{const dx=x-A.x,dz=z-A.z,d=hyp(dx,dz);if(d<.03)return true;const e=d>.12?ang(Math.atan2(dx,dz)-A.a):0,m=min(d,dt*sp*max(.05,1-abs(e)/1.3));A.x+=dx/d*m;A.z+=dz/d*m;A.a=ang(A.a+cl(e*9,-7,7)*dt);A.S.in.walk=1;A.v=.95;return false;};
/* a jump from where it is: M.J = {a, b, T, h, u, w} */
const jump=(Z,A,M,b,dt)=>{let J=M.J;if(!J){const d=hyp(b[0]-A.x,b[1]-A.y,b[2]-A.z);J=M.J={a:[A.x,A.y,A.z],b,T:.31+.17*d,h:.18+.12*d+max(0,b[1]-A.y)*.32,u:0,w:.2,f:Math.atan2(b[0]-A.x,b[2]-A.z)};}
 A.v=0;if(J.w>0){J.w-=dt;Z.turn(A,J.f,dt,2.6);return false;}const u=J.u=min(1,J.u+dt/J.T);A.x=mix(J.a[0],J.b[0],u);A.z=mix(J.a[2],J.b[2],u);A.y=mix(J.a[1],J.b[1],u)+4*J.h*u*(1-u);A.a=ang(A.a+cl(ang(J.f-A.a)*12,-10,10)*dt);A.S.in.fly=u<.9?1:0;A.v=1;if(u>=1){M.J=null;return true;}return false;};
const over=(Z,A,t)=>{A.md=null;A.gl=null;A.gd=0;ZOX.mvEnd(A,null);if(A.w){A.w.R=null;A.w.t=t??rnd(1,4);}};
const goal=(A,i)=>{if(A.gl!==i){A.gl=i;A.gd=0;A.w.R=null;A.w.t=0;}};
const still=(A,dt)=>{A.S.in.fly=0;A.S.in.walk=0;A.S.in.hang=0;A.v=0;A.px=(A.px||0)*Math.exp(-dt*8);},ease=(A,dt,hp=0,hy=0)=>{A.hp+=(hp-A.hp)*min(1,dt*5);A.hy+=(hy-A.hy)*min(1,dt*3);};
const MON=(Z,A,W,dt)=>{const Q=K.monkey,t=Z.at,busy=!!Z.m||Z.dark||!!(Z.show&&Z.show.A===A);let M=A.md;
 if(!M){if((A.mt=(A.mt||0)-dt)<0){A.mt=rnd(.25,.4);if(busy||W.m!=='sit')return false;const g=!(A.full>t)&&giver(Z,A);
   if(g&&g.d<2.4&&g.d>-.2){let n=0,u=0;for(const q of Z.A)if(q.md&&q.md.k==='beg'){n++;u|=1<<q.md.i;}if(n<Q.n)M=A.md={k:'beg',g,t:0,st:0,i:u&1?1:0};if(M)M.d=M.i?-1:1;}
   else if(ZLV.W.hot>.3&&Math.random()<.006&&PE(Z,W.at)[3]!==1)M=A.md={k:'flat',t:0,T:rnd(14,34),d:Math.random()<.5?1:-1};}if(!M)return false;}
 M.t+=dt;
 if(M.k==='flat'){if(busy||M.t>M.T||W.m!=='sit'||giver(Z,A)&&!(A.full>t)){over(Z,A);return false;}W.t=max(W.t,1);still(A,dt);ease(A,dt);ZOX.mv(A,'sprawl',{d:M.d});return true;}
 if(M.k==='duo')return duo(Z,A,W,M,dt,busy);
 /* on the fence for his food */
 const g=M.g,h=line(Z),y0=top(Z)-(Z.D.y||.125),want=g.on&&!!g.hand&&eats(Z,'monkey',g.hand)&&g.d<3.2&&!busy&&!(A.full>t),lat=()=>cl((g.nx?g.H.z:g.H.x)+(M.i?.66:0)*((g.nx?g.H.z:g.H.x)>0?-1:1),-(h-.3),h-.3);
 if(M.st===0){if(!want||M.t>14){over(Z,A,.5);return false;}if(A.gl==null){const l=lat(),fx=g.nx?g.nx*h:l,fz=g.nz?g.nz*h:l;let b=-1,bd=1e9;Z.q.perch.forEach((p,i)=>{if(p[3]===1||occ(Z,i,A))return;const d=hyp(p[0]-fx,p[2]-fz)+.35*abs(p[1]-y0);if(d<bd){bd=d;b=i;}});if(b<0){over(Z,A);return false;}goal(A,b);}
  if(A.gd===-1){A.mt=2;over(Z,A);return false;}if(A.gd===1&&W.m==='sit'&&W.at===A.gl){M.st=1;M.t=0;const l=lat();M.F=[g.nx?g.nx*h:l,y0,g.nz?g.nz*h:l];}return false;}
 if(M.st===1){still(A,dt);if(jump(Z,A,M,M.F,dt)){M.st=2;M.t=0;if(Math.random()<.6)say(Z,'zoMonkey');}ease(A,dt);return true;}
 if(M.st===2){still(A,dt);const H=hand(Z,g,Q,_b);H.y=max(H.y,top(Z)+.16);A.y+=(y0-A.y)*min(1,dt*12);const l=lat(),cur=g.nx?A.z:A.x,same=g.nx?abs(A.x-g.nx*h)<.05:abs(A.z-g.nz*h)<.05;
  if(M.eat){if(!A.mv||!A.mv.includes(M.eat)||M.eat.off)M.eat=null;}
  else if(!want||!same){if((M.lo=(M.lo||0)+dt)>(busy?0:.9)||!same){M.st=3;M.at=0;ZOX.mvEnd(A,null);}}
  else{M.lo=0;if(abs(l-cur)>(M.at?.34:.04)){M.at=0;ZOX.mvEnd(A,'beg');flo(A,g.nx?A.x:l,g.nx?l:A.z,dt,1.1);}else{M.at=Z.turn(A,Math.atan2(H.x-A.x,H.z-A.z),dt,1.5)||M.at?1:0;}}
  if(M.at){Z.turn(A,Math.atan2(H.x-A.x,H.z-A.z),dt,.6);if(!M.eat){const m=ZOX.mv(A,'beg',{d:M.d});if(m){if(!m.H)m.H=H.clone();else m.H.lerp(H,min(1,dt*7));}if(Math.random()<dt*.22)say(Z,'zoMonkey',.7);}}ease(A,dt);return true;}
 still(A,dt);const p=PE(Z,W.at);if(jump(Z,A,M,[p[0],p[1],p[2]],dt)){over(Z,A,.4);W.m='sit';}ease(A,dt);return true;};
/* two on one floor */
const DM={groom:[.31,'groomed',0],wrestle:[.37,'wrestle',PI],huddle:[.27,'huddle',0]};
const duo=(Z,A,W,M,dt,busy)=>{const B=M.q,N=B&&B.md,E=M.mv==='huddle',stop=busy&&!Z.dark||!N||N.q!==A||!E&&wet()>.4||E&&M.t>3&&(M.T?M.t>M.T:wet()<.12)||giver(Z,A)&&!(A.full>Z.at);
 if(M.st===0){if(stop||M.t>15){over(Z,A,.5);return false;}goal(A,M.i);if(A.gd===-1){over(Z,A,.5);return false;}if(A.gd===1&&W.m==='sit'&&N.st>0||A.gd===1&&W.m==='sit'&&B.gd===1&&B.w.m==='sit'){M.st=1;const p=PE(Z,M.i),q=PE(Z,N.i),d=hyp(q[0]-p[0],q[2]-p[2])||1,ux=(q[0]-p[0])/d,uz=(q[2]-p[2])/d,D=DM[M.mv]||DM.huddle,o=D[0]*(E?1:1);M.x=(p[0]+q[0])/2-ux*o;M.z=(p[2]+q[2])/2-uz*o;const lead=M.ld;let a=Math.atan2(ux,uz);if(E){/* side by side, to where people stand */a=Math.atan2(uz,-ux);if(cos(a)<0)a+=PI;const l=ux*cos(a)-uz*sin(a);M.d=l>0?1:-1;}else if(M.mv==='wrestle')M.d=lead?1:-1;else if(!lead)a+=PI;M.a=a;M.n=E?'huddle':lead?M.mv:D[1];}return false;}
 still(A,dt);if(M.st===1){if(stop){M.st=3;return true;}if(flo(A,M.x,M.z,dt)&&Z.turn(A,M.a,dt,1.6))M.at=1;if(M.at&&N.at){M.st=2;const T=E?0:rnd(.75,1)*(ZOX.MV.monkey[M.n].T||8);ZOX.mv(A,M.n,{new:1,d:M.d,q:B,wk:0,...(T?{T}:{})});if(M.mv==='wrestle'&&M.ld)say(Z,'zoMonkey');}ease(A,dt);return true;}
 if(M.st===2){if(stop||!E&&!ZOX.mvIs(A,M.n)){ZOX.mvEnd(A,null);M.st=3;}else if(E)ZOX.mv(A,'huddle',{d:M.d});ease(A,dt);return true;}
 const p=PE(Z,W.at);if(flo(A,p[0],p[2],dt)){over(Z,A,rnd(.4,3));W.m='sit';}ease(A,dt);return true;};
ZOX.duo=(Z,n,A,B)=>{const L=Z.A.filter(q=>!q.bb&&q.w&&!q.md&&q.w.m!=='jump');if(!A){if(L.length<2)return false;A=L[Math.random()*L.length|0];B=L.filter(q=>q!==A).sort((a,b)=>hyp(a.x-A.x,a.y-A.y,a.z-A.z)-hyp(b.x-A.x,b.y-A.y,b.z-A.z))[0];}const fr=L=>L.filter(([i,j])=>[i,j].every(k=>{const o=Z.oc&&Z.oc.get(k);return!o||o===A||o===B;})&&!Z.A.some(q=>q.md&&q.md.k==='duo'&&(q.md.i===i||q.md.i===j||hyp(PE(Z,q.md.i)[0]-PE(Z,i)[0],PE(Z,q.md.i)[1]-PE(Z,i)[1],PE(Z,q.md.i)[2]-PE(Z,i)[2])<.8)));let D=n==='huddle'&&Z.q.hud?fr(Z.q.hud):[];if(!D.length)D=fr(DUO(Z));if(!D.length)return false;const d=D[Math.random()*D.length|0];A.md={k:'duo',mv:n,i:d[0],ld:1,st:0,t:0,q:B};B.md={k:'duo',mv:n,i:d[1],ld:0,st:0,t:0,q:A};A.gl=B.gl=null;return true;};
/* ================= sea lions ================= */
const wall=(Z,g)=>{const x=cl(g.H.x,-2.55,2.55),z=cl(g.H.z,-.35,2.6);return g.nz>0?[x,2.72]:g.nx?[g.nx*2.92,z]:null;},
 lapAt=(L,x,z)=>Math.atan2((z-L[1])/L[3],(x-L[0])/L[2]);
const seal=(Z,A,W,dt)=>{const Q=K.sealion,t=Z.at,q=Z.q.tank,L=q.lap,I=A.S.in,busy=!!Z.m||Z.dark||!!(Z.show&&Z.show.A===A),g=!busy&&!(A.full>t)?giver(Z,A):null;if(wet()>.4&&W.m==='swim')W.lp-=dt*1.6;/* rain is fun */
 if(A.fs&&(A.fs.c+=dt/2.9)>.27&&!A.fs.g){A.fs.g=1;say(Z,'zoGulp');}
 if(W.m==='deck'&&W.s!==-2&&W.s!=null&&!busy&&(g||A.fs||A.md)){I.swim=0;I.leap=0;I.turn=0;I.roll=0;A.ball=0;A.v=0;A.down=0;A.px=(A.px||0)*Math.exp(-dt*6);A.y+=(q.dy-A.y)*min(1,dt*10);W.t=max(W.t,rnd(2,5));A.hp*=Math.exp(-dt*6);
  if(A.md){const M=A.md,B=M.q,N=B&&B.md;M.t+=dt;if(!N||N.q!==A||g||A.fs||B.w.m!=='deck'){A.md=null;ZOX.mvEnd(A,null);return true;}const d=q.deck[W.s];
   if(!M.on){const x=M.x-A.x,z=M.z-A.z,e=hyp(x,z);if(e>.01){const m=min(e,dt*.35);A.x+=x/e*m;A.z+=z/e*m;A.v=.35;}if(Z.turn(A,M.a,dt,.9)&&e<.03)M.at=1;if(M.at&&N.at){M.on=N.on=1;const T=MOVE(A,M.mv)*rnd(.8,1);ZOX.mv(A,M.mv,{new:1,d:1,T});ZOX.mv(B,M.mv,{new:1,d:-1,T});}else if(M.t>9){A.md=null;return true;}}
   else if(!ZOX.mvIs(A,M.mv)){const x=d[0]-A.x,z=d[1]-A.z,e=hyp(x,z);if(e>.02){const m=min(e,dt*.35);A.x+=x/e*m;A.z+=z/e*m;A.v=.35;}else{A.md=null;}}else bark(Z,A,dt);A.hy*=Math.exp(-dt*3);return true;}
  /* back onto its own place if it had moved off */const d=q.deck[W.s],e=hyp(d[0]-A.x,d[1]-A.z);if(e>.02){const m=min(e,dt*.3);A.x+=(d[0]-A.x)/e*m;A.z+=(d[1]-A.z)/e*m;}
  const Y=g||Z.yo;if(Y&&Y.on)Z.turn(A,Math.atan2(Y.H.x-A.x,Y.H.z-A.z),dt,1.1);A.hy*=Math.exp(-dt*3);if(A.fs){ZOX.mvEnd(A,'beg');I.fish=max(0,A.fs.c);if(A.fs.c>=1){A.fs=null;I.fish=null;}}else{I.fish=null;ZOX.mv(A,'beg');bark(Z,A,dt);}return true;}
 if(W.m==='deck'&&!A.md&&A.mv&&A.mv.length&&ZOX.mvIs(A,'beg'))ZOX.mvEnd(A,'beg');
 if(W.m==='swim'&&g&&g.d<2.4&&wall(Z,g)&&(W.nt=(W.nt||0)-dt)<0){W.nt=.4;let n=0;for(const c of Z.A)if(c.w&&c.w.m==='spy')n++;if(n<2){W.m='spy';W.hi=0;W.g=g;W.o=n?(Z.A.find(c=>c.w&&c.w.m==='spy'&&c!==A).w.o>0?-.54:.54):(Math.random()<.5?.54:-.54);W.lo=0;}}
 if(W.m==='spy'){const G=W.g,s=G.on&&wall(Z,G);let T=s||W.S;if(s){const l=.9*W.o;T=G.nz>0?[cl(s[0]+l,-2.6,2.6),s[1]]:[s[0],cl(s[1]+l,-.4,2.65)];W.S=T;}const gone=!A.fs&&(busy||!g||!s);I.swim=1;I.leap=0;I.turn=0;I.roll=0;I.fish=null;A.down=0;A.v=0;
  const x=T[0]-A.x,z=T[1]-A.z,d=hyp(x,z),y1=q.y-.70*A.sc/1.16;if(gone?(W.lo+=dt)>.8:(W.lo=0)){W.hi=max(0,W.hi-dt*2);ZOX.mvEnd(A,null);A.y+=(q.y-.62-A.y)*min(1,dt*3);if(W.hi<=0){W.m='back';W.b=0;}return true;}
  if(d>.10&&!(W.hi>.3&&d<.35)){W.hi=max(0,W.hi-dt*2);if(d>.5)ZOX.mvEnd(A,'spy');const v=min(1.9,.35+d*1.7),m=min(d,v*dt);A.x+=x/d*m;A.z+=z/d*m;if(d>.3)A.a=ang(A.a+ang(Math.atan2(x,z)-A.a)*min(1,dt*6));A.v=v*.8;A.y+=(q.y-.55-A.y)*min(1,dt*2);A.px=(A.px||0)*Math.exp(-dt*5);if(d<.7&&!W.spl){W.spl=1;ZOX.spray(Z,A.x,A.z,q.y,6,.6);}}
  else{W.spl=0;W.hi=min(1,W.hi+dt*1.5);A.px=(A.px||0)*Math.exp(-dt*6);Z.turn(A,Math.atan2(G.H.x-A.x,G.H.z-A.z),dt,1.4);A.y+=(y1+.03*sin((A.S.T||0)*1.9)-A.y)*min(1,dt*3.4);}
  if(W.hi>.05&&!ZOX.mvIs(A,'snap'))ZOX.mv(A,'spy');if(A.fs&&A.fs.c>=.9){A.fs=null;}if(W.hi>.6&&Math.random()<dt*2)Z.drops(0xe4f6fc).add(A.x+rnd(-.25,.25),q.y+.02,A.z+rnd(-.2,.2),rnd(-.2,.2),rnd(.3,.8),rnd(-.2,.2),.02,.4);A.hp*=Math.exp(-dt*5);A.hy*=Math.exp(-dt*3);return true;}
 if(W.m==='back'){I.swim=1;I.leap=0;A.px=(A.px||0)*Math.exp(-dt*5);I.turn=0;I.roll=0;I.fish=null;const th=lapAt(L,A.x,A.z)+W.d*.35,x=L[0]+cos(th)*L[2]-A.x,z=L[1]+sin(th)*L[3]-A.z,d=hyp(x,z);W.b+=dt;const v=1.5,m=min(d,v*dt);A.x+=x/d*m;A.z+=z/d*m;A.a=ang(A.a+ang(Math.atan2(x,z)-A.a)*min(1,dt*5));A.v=1.1;A.y+=(q.y-.66-A.y)*min(1,dt*2);const r=hyp((A.x-L[0])/L[2],(A.z-L[1])/L[3]);if(abs(r-1)<.035||W.b>4){W.m='swim';W.th=lapAt(L,A.x,A.z);W.off=(r-1)*L[2]*.8;W.yy=-.66;W.t=rnd(9,22);W.sp=1.3;W.go=0;}return true;}
 return false;};
const bark=(Z,A,dt)=>{const m=A.mv&&A.mv.find(m=>m.bark);if(m&&!A.bk){A.bk=1;if(Math.random()<.5&&Z.at-(Z.bkT||-9)>1.4){Z.bkT=Z.at;say(Z,'zoSeal',.7);}}else if(!m)A.bk=0;};
ZOX.fish=(Z,A,h,from)=>{const W=A.w,up=W.m==='spy',T=.95;Z.g.worldToLocal(Z.g.localToWorld(Z.spot(A,'Head',up?[0,.99,.80]:[0,.93,.78],_a)));const b=_a.clone();if(up){b.y+=.05;}A.fs={c:-(T-.78)/2.9};const P=toss(Z,A,h,b,{T,h:.55,low:1,from,f:{gone:1}});if(up)ZOX.mv(A,'snap',{new:1,fl:T});A.fed=(Z.at-(A.fT||0)>70?0:A.fed||0)+1;A.fT=Z.at;if(A.fed>=K.sealion.full){A.fed=0;A.full=Z.at+rnd(45,80)+3;}return P;};
const pairs=Z=>{const D=Z.q.tank.deck,L=Z.A.filter(A=>A.w&&A.w.m==='deck'&&A.w.s>=0&&!A.md&&!A.do&&!A.fs&&!A.bb);for(const A of L)for(const B of L){if(A===B)continue;const a=D[A.w.s],b=D[B.w.s],d=hyp(a[0]-b[0],a[1]-b[1]);if(d>1.85)continue;const n=Math.random()<.5?'noses':'chest',s=(n==='noses'?1.40:.93)*(A.sc+B.sc)/2,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d,f=Math.atan2(ux,uz);A.md={k:'pal',mv:n,q:B,t:0,x:mx-ux*s/2,z:mz-uz*s/2,a:f};B.md={k:'pal',mv:n,q:A,t:0,x:mx+ux*s/2,z:mz+uz*s/2,a:f+PI};return true;}return false;};ZOX.sealPair=pairs;
/* the brains, wrapped */
ZOX.late.push(()=>{const m0=ZOX.A.monkey.brain,s0=ZOX.A.sealion.brain;ZOX.A.monkey.brain=(Z,A,dt)=>{if(!A.bb&&A.w&&MON(Z,A,A.w,dt))return;m0(Z,A,dt);};ZOX.A.sealion.brain=(Z,A,dt)=>{if(A.w&&seal(Z,A,A.w,dt))return;s0(Z,A,dt);};});
/* after a bang: the capuchins to their place, close together; the sea lions into the water */
const scare=(Z,A)=>{const W=A.w;if(!W)return;if(A.k==='sealion'){if(W.m==='deck'&&!Z.dark&&!Z.m){ZOX.mv(A,'start',{new:1});W.t=min(W.t,rnd(.5,1.4));}else if(W.m==='swim'){W.yy=-.86;W.yt=4;W.sp=2.3;}}
 else if(!A.bb&&!Z.dark&&W.m==='sit'&&!(A.md&&A.md.k==='beg'&&A.md.eat)){ZOX.mv(A,'start',{new:1});if(!A.md&&!Z.A.some(q=>q.md&&q.md.k==='duo'&&q.md.T)&&!Z.m&&!Z.show){ZOX.duo(Z,'huddle');for(const q of Z.A)if(q.md&&q.md.k==='duo'&&q.md.mv==='huddle')q.md.T=q.md.T||14;}}};
/* touched by a tool or a shot: a start, a shout, off it goes, and it doesn't trust him for a while */
const CRY={elephant:'zoTrump',lion:'zoSnarl',goat:'zoGoat',sheep:'zoSheep',flamingo:'zoFlam',monkey:'zoMonkey',sealion:'zoSeal'};
ZOX.hurt=(Z,A)=>{if(CRY[A.k])say(Z,CRY[A.k],.9);A.sip=0;A.full=Math.max(A.full||0,Z.at+25);if(A.w){if(!Z.dark)scare(Z,A);if(A.w.m==='sit')A.w.t=min(A.w.t,.5);return;}if(Z.dark){ZOX.mv(A,'awake',{});A.wk=6;return;}ZOX.mv(A,'start',{new:1});if(!A.up&&Z.yo)set(Z,A,'flee');};
/* ================= every pen, every frame ================= */
ZOX.tick=(Z,dt)=>{you(Z);if(Z.mr)troop(Z,dt);for(const A of Z.A){if(A.bt!=null&&(A.bt-=dt)<0){A.bt=null;if(A.w)scare(Z,A);fright(Z,A);}if(A.wk>0&&(A.wk-=dt)<=0)ZOX.mvEnd(A,'awake');}
 if(Z.dark||Z.m||Z.show||Z.eye.lengthSq()>1700)return;if((Z.pt=(Z.pt??rnd(3,10))-dt)<0){Z.pt=rnd(8,20);if(wet()<.3){const o=Z.q.perch?ZOX.duo(Z,Math.random()<.6?'groom':'wrestle'):Z.q.tank?pairs(Z):together(Z);if(!o)Z.pt=rnd(2,5);}else{Z.bun=null;if(Z.q.perch){ZOX.duo(Z,'huddle');Z.pt=2;}}}};
/* the piece, the water, the horns, what flies */
ZOX.after=(Z,dt)=>{const near=Z.eye.lengthSq()<500;for(const A of Z.A){const p=A.pcs;if(p){const m=p.m,c=m.pc;p.t+=dt;if(!A.mv||!A.mv.includes(m)||m.off){p.g.removeFromParent();A.pcs=null;}
   else if(!c){const u=p.a?ss(0,.2,p.t):1;p.g.position.copy(m.H);if(u<1)p.g.position.lerp(p.a,1-u);p.g.rotation.y=A.a;}
   else if(!c[0]){if(p.g.visible){p.g.visible=false;if(near&&A.k!=='monkey')say(Z,'zoGulp',A.k==='flamingo'?.5:.8);}}
   else{Z.spot(A,c[0],c[1],_a);p.g.position.copy(_a);p.g.rotation.y=A.a;const s=max(.001,c[2]);if(near&&p.s&&p.s-s>.10){p.s=s;const k=CRUMB[A.k]||0xe8b870,D=Z.drops(k);for(let i=0;i<2;i++)D.add(_a.x+rnd(-.03,.03),_a.y-.02,_a.z+rnd(-.03,.03),rnd(-.2,.2),rnd(0,.4),rnd(-.2,.2),rnd(.007,.014),.8,5);say(Z,'zoMunch',.8);}else if(!p.s)p.s=s;p.g.scale.setScalar(s);}}
  if(A.mv&&A.mv.length&&near)for(const m of A.mv){const k=m.k||0;if(m.jet&&k>.5&&A.B){Z.spot(A,'T6',[0,.25,1.50],_a);const D=Z.drops(0xbfe8fb,190),s=sin(A.a),c=cos(A.a);for(let i=Math.floor(dt*130+Math.random());i>0;i--)D.add(_a.x,_a.y,_a.z,-s*rnd(.8,2.4)+rnd(-.5,.5),rnd(.8,2.4),-c*rnd(.8,2.4)+rnd(-.5,.5),rnd(.016,.036),.9,6);if(!m.s1){m.s1=1;say(Z,'zoSpray',.8);}}else if(!m.jet)m.s1=0;
    if(m.hit&&!m.h1&&k>.5){m.h1=1;if(m.d>0)say(Z,'zoHorns');}else if(!m.hit)m.h1=0;
    if(m.wet&&k>.4&&(A.wr>.08||A.k==='sealion')&&A.B&&Math.random()<dt*46){const a=rnd(0,TAU),r=A.r*.7,D=Z.drops(0xe4f6fc);D.add(A.x+cos(a)*r,A.y+.12+(A.o.mouth||.6)*A.sc*rnd(.4,.9),A.z+sin(a)*r,cos(a)*rnd(.8,1.9),rnd(.4,1.6),sin(a)*rnd(.8,1.9),rnd(.010,.022),.5);A.wr=max(0,A.wr-dt*.5);}}
  A.wr=cl((A.wr||0)+dt*(wet()>.3&&!(A.up&&A.up.r.dry)?.06:-.02),0,1);}
 const F=Z.air;if(F)for(let i=F.length;i--;){const P=F[i],u=min(1,(P.t+=dt)/P.T);P.g.position.set(mix(P.a.x,P.b.x,u),mix(P.a.y,P.b.y,u)+4*P.h*u*(1-u),mix(P.a.z,P.b.z,u));P.g.rotation.set(u*7,u*3,u*4);if(u>=1){P.dn=1;F.splice(i,1);if(P.gone)P.g.removeFromParent();else if(!P.held){P.g.rotation.set(0,rnd(0,TAU),0);say(Z,'zoLand');}}}};
const CRUMB={elephant:0xe8b45a,giraffe:0x7aa83a,redpanda:0xd86a4a,monkey:0xf0dc90,flamingo:0xf0a088,goat:0xe0c070,sheep:0xe0c070};
/* thunder and shots: they start, one after the other; in a long storm they get used to it */
{const RX=/^(wx-thunder|gc-(blun|boom|crack|huge|snipe|flint|thump)|gd-boom|bol-boom|cinematic-slam)/,s0=sample;sample=function(n,o){if(ZOX.pens.size&&n.length>6&&RX.test(n)&&!(o&&o.g<.12)){const th=n[0]==='w',t=performance.now()/1000;if(!(t-(ZOX.bang||-9)<.7&&t>=ZOX.bang)){const long=t-(ZOX.bang||-999)>100;ZOX.bang=t;ZOX.bn=long?0:(ZOX.bn||0)+1;const p=max(.10,.95*Math.pow(.62,ZOX.bn));for(const Z of ZOX.pens)if(Z.at!=null&&t-Z.at<1&&Z.eye.lengthSq()<(th?1600:300))for(const A of Z.A)if(Math.random()<p)ZOX.bolt(Z,A,rnd(.05,.6)+A.i*.06);}}return s0(n,o);};}
}
