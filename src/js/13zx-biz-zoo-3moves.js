/* ---------- what the nine new zoo animals do besides their habits (13zx-biz-zoo-3moves) ---------- out of his hand, with each other, in rain, thunder, heat. When they do it: 13zx-biz-zoo-3alive.
   · ZOX.MV[kind][move] = {T seconds, i/o seconds to get into it and out of it, loop 1 = until ZOX.mvEnd(A,move), f(u seconds into it, T the animal's own clock, p 0..1)}: added on top of the pose it has at that moment (13zx-biz-zoo-1animals), its feet stay where the pose has put them.
   · In f: r(bone,x,y,z) turns, t moves, to turns it towards that angle and away from the pose, ft(leg,dz,dy,dx,pitch) moves a foot, fk(leg,how much,hip,knee,out) hangs a leg from its hip, aim(joints,bone,point,target,k) bends a chain until that point of it is at the target, pc(bone,point,size) where the piece of food is (null = in his hand still), ky(u,t0,v0,t1,v1,...) keys.
     M = the move: d side ±1, H what it reaches for (the pen's own space, metres), q the other one, v 0..1 this time's own; A, S, B, Z the animal, its pose's state, its bones, its pen.
   · ZOX.mv(A,name,{d,H,q,T}) starts one, ZOX.mvIs(A,name) runs it, ZOX.mvPose(Z,A,S,B,dt) adds them all (Pen.run).   Look at them: tools/biz/zoo_moves.js */
ZOX.MV={};
{
const V3=THREE.Vector3,sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,abs=Math.abs,max=Math.max,min=Math.min,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},ang=a=>Math.atan2(sin(a),cos(a)),MV=ZOX.MV,_a=new V3(),_b=new V3(),_h=new V3();
const ky=function(p){const a=arguments,n=a.length;if(p<=a[1])return a[2];for(let i=3;i<n;i+=2)if(p<a[i]){const u=(p-a[i-2])/(a[i]-a[i-2]);return a[i-1]+(a[i+1]-a[i-1])*u*u*(3-2*u);}return a[n-1];};
/* ---- the body being posed ---- */
let Z=null,A=null,S=null,B=null,M=null,E=0;const AR=[],FT=new Float32Array(16),FK=new Float32Array(16),G0=new Float32Array(20),Q=new Float32Array(36);
const r=(n,x,y=0,z=0)=>{const i=B.ix[n];if(i==null)return;const R=B.R;R[i*3]+=x*E;R[i*3+1]+=y*E;R[i*3+2]+=z*E;},
 t=(n,x,y,z)=>{const i=B.ix[n];if(i==null)return;const R=B.T;R[i*3]+=x*E;R[i*3+1]+=y*E;R[i*3+2]+=z*E;},
 to=(n,x,y=0,z=0,k=1)=>{const i=B.ix[n];if(i==null)return;const R=B.R,e=E*k;R[i*3]+=(x-R[i*3])*e;R[i*3+1]+=(y-R[i*3+1])*e;R[i*3+2]+=(z-R[i*3+2])*e;},
 sz=(n,s)=>B.s(n,max(.001,s*E)),blk=v=>{S.blk=max(S.blk||0,v*E);},
 ft=(i,dz,dy=0,dx=0,p=0)=>{FT[i*4]+=dz*E;FT[i*4+1]+=dy*E;FT[i*4+2]+=dx*E;FT[i*4+3]+=p*E;},
 fk=(i,k,h,q,z=0)=>{const o=i*4;if(k*E>FK[o]){FK[o]=k*E;FK[o+1]=h;FK[o+2]=q;FK[o+3]=z;}},
 /* what is done when the legs are where they belong (a front leg that reaches for something) */late=f=>{AR.push([E,M,f]);},
 ears=(x,y=0,z=0)=>{r('EarL',x,y,z);r('EarR',x,-y,-z);},
 pc=(b,p,s=1)=>{M.pc=b==null?null:[b,p,s];}/* '' = it is gone, null = still in his hand */,
 /* up on its hind legs: the whole body turned back by a about its hips, those lifted by y and moved by z */rear=(a,y=0,z=0)=>{const l=B.K.legs[1],i=B.ix.Body*3,py=B.p[i+1]-l.h[1],pz=B.p[i+2]-l.h[2],e=-a*E;B.R[i]+=e;B.T[i+1]+=py*cos(e)-pz*sin(e)-py+y*E;B.T[i+2]+=py*sin(e)+pz*cos(e)-pz+z*E;};
/* a place of the pen in the animal's own space */
const own=(X,v=_h)=>{const x=X.x-A.x,z=X.z-A.z,c=cos(A.a),s=sin(A.a);return v.set((x*c-z*s)/A.sc,(X.y-A.y-(Z.D.y||.125))/A.sc,(x*s+z*c)/A.sc);};
/* where a bone's own hinge is now */
const hin=(i,v)=>{const m=i*12,q=B.M,p=B.p,x=p[i*3],y=p[i*3+1],z=p[i*3+2];return v.set(q[m]*x+q[m+1]*y+q[m+2]*z+q[m+3],q[m+4]*x+q[m+5]*y+q[m+6]*z+q[m+7],q[m+8]*x+q[m+9]*y+q[m+10]*z+q[m+11]);};
/* J = [[bone, how willingly, least, most], ...] from the root on; the point p of bone n is brought to X (own space); yw: how far the first one turns sideways */
const aim=(J,n,p,X,k=1,yw=.9,N=4)=>{k*=E;if(k<.004)return;const R=B.R,ti=B.ix[n],I=J.map(j=>B.ix[j[0]]),O=[];for(const i of I)O.push(R[i*3],R[i*3+1]);
 for(let it=0;it<N;it++){B.upTo(ti);ZOX.at(B,n,p,_a);const f=I[0];hin(f,_b);const a2=Math.atan2(X.x-_b.x,X.z-_b.z);if(yw)R[f*3+1]=cl(R[f*3+1]+ang(a2-Math.atan2(_a.x-_b.x,_a.z-_b.z))*.85,-yw,yw);const sa=sin(a2),ca=cos(a2);
  for(let a=J.length;a--;){const i=I[a],j=J[a];B.upTo(ti);ZOX.at(B,n,p,_a);hin(i,_b);R[i*3]=cl(R[i*3]+ang(Math.atan2(_a.y-_b.y,(_a.x-_b.x)*sa+(_a.z-_b.z)*ca)-Math.atan2(X.y-_b.y,(X.x-_b.x)*sa+(X.z-_b.z)*ca))*j[1],j[2],j[3]);}}
 I.forEach((i,a)=>{R[i*3]=mix(O[a*2],R[i*3],k);R[i*3+1]=mix(O[a*2+1],R[i*3+1],k);});};
/* ---- the moves an animal is in the middle of ---- */
ZOX.mv=(A,n,o={})=>{const D=MV[A.k]&&MV[A.k][n];if(!D)return null;const L=A.mv||(A.mv=[]);let m=L.find(m=>m.n===n&&!m.off);if(m&&(D.loop||!o.new)){Object.assign(m,o);return m;}m={n,D,t:0,T:D.T||3,d:1,v:Math.random(),off:0,pc:null,...o};L.push(m);return m;};
ZOX.mvIs=(A,n)=>!!A.mv&&A.mv.find(m=>(n?m.n===n:1)&&!m.off)||null;
ZOX.mvEnd=(A,n,keep)=>{if(A.mv)for(const m of A.mv)if((n?m.n===n:m.n!==keep)&&!m.off)m.off=Math.max(m.t,.001);};
ZOX.mvPose=(Z0,A0,S0,B0,dt)=>{const L=A0.mv;if(!L||!L.length)return;Z=Z0;A=A0;S=S0;B=B0;
 /* the habits wait */S.nx=max(S.nx||0,1.5);if(S.ac)S.al=min(S.al,S.at+.6);S.rn=max(S.rn||0,2);
 const K=B.K.legs,nl=min(4,K.length),R=B.R,G=B.LG;if(nl&&G){G0.set(G);for(let i=0;i<nl;i++){const l=K[i],q=i*9,o=i*5;for(let j=0;j<3;j++){Q[q+j]=R[l.a*3+j];Q[q+3+j]=R[l.b*3+j];Q[q+6+j]=R[l.c*3+j];}B.leg(i,G0[o],G0[o+1],G0[o+2],G0[o+3],G0[o+4]);for(let j=0;j<3;j++){Q[q+j]-=R[l.a*3+j];Q[q+3+j]-=R[l.b*3+j];Q[q+6+j]-=R[l.c*3+j];}}}
 FT.fill(0);FK.fill(0);AR.length=0;
 let left=1;/* the newest first: what it takes the older ones lose */for(let k=L.length;k--;){const m=L[k],D=m.D;m.t+=dt;const i=D.i||.5,o=D.o||.5;if(m.off?m.t>m.off+o:!D.loop&&m.t>m.T){L.splice(k,1);if(m.end)m.end(m);continue;}M=m;E=m.k=ss(0,i,m.off?min(m.t,m.off):m.t)*(m.off?ss(m.off+o,m.off,m.t):D.loop?1:ss(m.T,m.T-o,m.t))*(m.w??1);E=m.k=min(E,left);left-=E;if(E>.001)D.f(m.t,S.T,m.t/m.T);}
 if(nl&&G){for(let i=0;i<nl;i++){const l=K[i],q=i*9,o=i*5,f=i*4,w=FK[f];B.leg(i,G0[o]+FT[f],G0[o+1]+FT[f+1],G0[o+2]+FT[f+2],G0[o+3]+FT[f+3],G0[o+4]);for(let j=0;j<3;j++){R[l.a*3+j]+=Q[q+j];R[l.b*3+j]+=Q[q+3+j];R[l.c*3+j]+=Q[q+6+j];}
  if(w>.001){const s=i<2?1:-1;for(const[b,x,z]of[[l.a,FK[f+1],s*FK[f+3]],[l.b,FK[f+2],0],[l.c,-.25,0]]){R[b*3]=mix(R[b*3],x,w);R[b*3+1]*=1-w;R[b*3+2]=mix(R[b*3+2],z,w);}}}G.set(G0);}
 for(const[e,m,f]of AR){E=e;M=m;f();}M=null;};
/* ---- the piece he gives: what he holds, as big as it is in his hand (size metres), or a fruit until its model is there ---- */
const BX=new THREE.Box3();ZOX.piece=(key,size=.2)=>{let m=null;try{m=lhMake(key);}catch(e){}if(!m)m=BZH.mesh(isFish(key)||key==='ffish'?'fish':/beef|pork|turkey/.test(key)?'meat':/lett|wheat|leaf|straw/.test(key)?'greens':'fruit');const g=new THREE.Group();m.position.set(0,0,0);m.updateMatrixWorld(true);BX.setFromObject(m);const w=BX.getSize(_a),c=BX.getCenter(_b),k=size/Math.max(.001,w.x,w.y,w.z),q=new THREE.Group();q.add(m);m.position.sub(c);q.scale.setScalar(k);g.add(q);g.traverse(o=>{o.raycast=()=>{};o.frustumCulled=false;});return g;};
/* chewing */const chew=(k,s,T,z=.05)=>r('Jaw',.055*k*(1+sin(T*s)),0,z*k*cos(T*s));
/* ================= the elephant ================= the trunk: seven joints, the finger at its tip = TIP */
const TIP=[0,.255,1.505],TJ=[['T0',.55,-1.9,1.2],['T1',.45,-1.2,.9],['T2',.42,-1.0,.9],['T3',.42,-1.0,1.0],['T4',.36,-1.0,1.1],['T5',.26,-1.0,1.2]],MOU=[-.42,-.10,.62,.86,.80,.62,.40],OUT=[-.85,-.30,-.05,.10,.05,-.20,-.42];
const trunk=(X,k=1,sh=OUT)=>{for(let i=0;i<7;i++)to('T'+i,sh[i],0,0,k);aim(TJ,'T6',TIP,X,k,1.1);};
MV.elephant={
 /* the trunk held out to his hand, sniffing at it */
 beg:{i:.9,o:.8,loop:1,f(u,T){t('Body',0,0,.05);r('Body',.02,0,.012*sin(T*.9));r('NeckA',-.05);r('Head',-.08+.02*sin(T*1.3),0,.03*sin(T*.7));ears(0,-.30-.10*sin(T*1.5));const X=own(M.H),q=u*2.1;X.x+=.05*sin(q);X.y+=.05*sin(q*1.7)+.04;X.z-=.07+.05*sin(q*.9);trunk(X,.96);r('T6',.10*sin(T*5),0,.10*sin(T*3.1));r('Jaw',.10+.04*sin(T*2));}},
 /* takes it with the finger of its trunk, swings it under and into its mouth, chews with its eyes half shut */
 take:{T:5.4,i:.22,o:.8,f(u,T){const g=1-ss(.72,1.45,u),inn=ss(.74,1.62,u),of=ss(2.75,2.10,u),cw=ss(2.1,2.5,u)*ss(5.2,4.7,u),X=own(M.H);t('Body',0,0,.05*g);r('NeckA',-.05-.06*inn*of);r('Head',-.08*g-.16*inn*of+.06*cw*sin(u*4.2),0,.05*cw*sin(u*2.1));X.y+=.22*inn;trunk(X,of);r('T6',.55*ss(.45,.66,u)*g);r('T5',.25*ss(.45,.66,u)*g);if(inn>.001)for(let i=0;i<7;i++)to('T'+i,MOU[i],0,0,inn*of);
   if(cw>0)for(let i=0;i<7;i++)r('T'+i,(i>3?-.10:.02)*cw,0,cw*.05*sin(T*1.7-i*.6));r('Jaw',ky(u,1.05,0,1.45,.36,2.0,.32,2.25,.02));chew(1.3*cw,6.4,T);ears(0,-.22*g-.30*inn*of-cw*(.18+.24*sin(T*4)));blk(.55*cw);r('Tail',0,.5*cw*sin(T*5));pc(u<.58?null:u<2.02?'T6':'',TIP,1-.55*ss(1.7,2.02,u));}},
 /* who stands there quietly gets sniffed at from top to toe */
 sniff:{T:7,i:1.1,o:1,f(u,T){t('Body',0,0,.06);r('NeckA',-.04);r('Head',-.06,0,.05*sin(u*1.1));ears(0,-.45-.08*sin(T*2));const X=own(M.H);X.y+=.42*sin(u*1.05-.5);X.x+=.10*sin(u*1.9);X.z-=.10-.05*sin(u*3.3);trunk(X,.95);r('T6',.16*sin(T*7));}},
 /* thunder, a shot: ears out, trunk up, half a step back */
 start:{T:1.9,i:.12,o:.8,f(u){const h=ky(u,0,0,.16,1,.9,.75,1.7,0);t('Body',0,.02*h,-.10*h);r('Body',-.05*h);r('NeckA',-.16*h);r('Head',-.24*h);ears(0,-.95*h);for(let i=0;i<7;i++)to('T'+i,[-.75,-.45,.15,.45,.35,.2,0][i],0,0,h);r('Jaw',.25*h);ft(0,-.04*h,.14*h*ss(.6,.2,u));r('Tail',.9*h);}},
 /* rain: catches it with its mouth open and its trunk up, treads from one foot to the other */
 joy:{T:10,i:1,o:1,f(u,T){const w=sin(u*2.3);t('Body',.03*w,0,0);r('Body',-.05,0,-.025*w);r('NeckA',-.20,.10*sin(u*.8));r('Head',-.26,.14*sin(u*.8),.09*w);r('Jaw',.34+.06*sin(T*3));for(let i=0;i<7;i++)to('T'+i,[-1.05,-.62,-.42,-.30,-.10,.20,.35][i]-.05*sin(T*2.2-i*.7),0,.16*sin(T*1.9-i*.75));ears(0,-.45-.40*sin(T*3.4));ft(0,0,.13*max(0,w));ft(3,0,.10*max(0,w));ft(2,0,.13*max(0,-w));ft(1,0,.10*max(0,-w));blk(.35);r('Tail',.2,.5*sin(T*4));}},
 /* heat: great slow fans */
 fan:{T:9,i:.9,o:.9,f(u,T){const q=sin(T*2.7);ears(0,-.42-.44*q,.05*q);r('Head',.03*q);r('NeckA',.04);blk(.35);}},
 /* at the water: a trunkful over its own back, twice */
 shower:{T:9,i:.7,o:.9,f(u,T){const c=u%4.4,lo=ky(c,0,0,.6,1,1.5,1,2.0,0),hi=ky(c,1.7,0,2.35,1,3.5,1,4.2,0);for(let i=0;i<7;i++){to('T'+i,[.10,.13,.13,.12,-.22,-.26,-.30][i]+.03*sin(T*14-i)*lo,0,0,lo);to('T'+i,[-1.55,-.85,-.55,-.35,-.10,.05,.10][i]-.03*sin(T*24-i),.10*sin(u*1.4),.06*sin(u*1.4),hi);}r('NeckA',.14*lo-.10*hi);r('Head',.10*lo-.14*hi);ears(0,-.2-.45*hi*(1+sin(T*8))*.5);blk(.7*hi);r('Body',.03*lo,0,.02*hi*sin(T*5));M.jet=c>2.45&&c<3.45;}},
 /* two of them, heads together: the trunks wind round each other */
 trunks:{T:10,i:1.1,o:1.1,f(u,T){const a=u*1.15,X=_h.set(.13*sin(a),1.62+.24*sin(u*.62),1.36+.05*sin(u*.9));t('Body',0,0,.04*sin(u*1.1));r('NeckA',-.08,.05*sin(u*.7));r('Head',-.10+.03*sin(u*1.3),.08*sin(u*.8),.05*sin(u*.9));for(let i=0;i<7;i++)to('T'+i,[-.80,-.42,-.12,.10,.05,-.25,-.45][i],0,0);aim(TJ,'T6',TIP,X,1,.8);for(let i=1;i<7;i++)r('T'+i,0,0,[0,.34,.05,-.42,-.30,.25,.40][i]*sin(a+.6));ears(0,-.35-.15*sin(T*1.8));blk(.35);r('Tail',.05,.4*sin(T*3));}},
 /* foreheads together, whoever is stronger */
 push:{T:9,i:.9,o:.9,f(u,T){const d=M.d,q=sin(u*1.55)*.7+.3*sin(u*3.7),w=d*q;t('Body',0,-.05,.13*w);r('Body',.05+.03*w);r('NeckA',.20,0,.05*sin(u*2.1));r('Head',.40,.05*sin(u*1.7),.08*d*sin(u*2.1));for(let i=0;i<7;i++)to('T'+i,[.10,.25,.45,.62,.70,.60,.40][i],0,0);ears(0,-.55-.12*sin(T*6));ft(0,.16,0,.05);ft(2,-.04,0,-.05);ft(1,-.14);ft(3,-.02);blk(.5);r('Tail',.8);}},
 /* side by side, rubbing shoulders, the trunk over the other one's neck */
 lean:{T:11,i:1.2,o:1.1,f(u,T){const d=M.d,s=sin(u*1.5);t('Body',d*(.05+.03*s),0,.05*s);r('Body',0,0,-d*(.05+.018*s));r('NeckA',-.06,d*.30);r('Head',-.10,d*.40,-d*.12+.04*s);for(let i=0;i<7;i++)to('T'+i,[-.95,-.35,.05,.35,.45,.45,.30][i],i?0:d*.5,d*(i<3?-.14:.10)+.05*sin(T*1.6-i*.5));ears(0,-.12*sin(T*2)-.1);blk(.75);}},
 /* the calf: its trunk round its mother's tail */
 hold:{i:.6,o:.6,loop:1,f(u,T){if(!M.H)return;const X=own(M.H);r('NeckA',-.04);r('Head',-.10);for(let i=0;i<7;i++)to('T'+i,[-.95,-.35,-.05,.05,0,.1,.4][i],0,0);aim(TJ,'T6',TIP,X,1,.9);r('T6',.5);ears(0,-.2-.15*sin(T*3));}},
 /* the calf runs about, ears out, trunk swinging */
 romp:{i:.4,o:.5,loop:1,f(u,T){ears(0,-.55-.35*sin(T*7));r('Head',-.10,0,.12*sin(T*6));for(let i=0;i<7;i++)r('T'+i,-.12,0,.24*sin(T*6-i*.6));r('Tail',1.1,.3*sin(T*7));}}
};
/* ---- what several of the four-legged do ---- */
const shake=(b='Body')=>({T:1.7,i:.25,o:.35,f(u,T){const q=sin(T*29);r(b,0,0,.09*q);r('NeckA',0,.06*q,.16*sin(T*29-.6));r('Head',0,0,.34*sin(T*29-1.3));ears(0,0,.4*sin(T*29-1.6));r('Tail',0,.3*q);blk(1);M.wet=1;}}),
 /* a gallop: the hind legs together, then the front ones, the back bends */run=(L,H,b=.10)=>({i:.18,o:.3,loop:1,f(u,T){const g=S.ph*TAU*.62;for(let i=0;i<4;i++){const a=g+(i%2?0:2.3)+(i<2?0:.55),G=B.LG,o=i*5;FT[i*4]+=(-cos(a)*L-(G0[o]||0))*E;FT[i*4+1]+=(max(0,sin(a))*H-(G0[o+1]||0))*E;FT[i*4+3]+=max(0,sin(a))*(i%2?.5:.9)*E;}t('Body',0,H*.32*sin(g*1+1.1),0);r('Body',b*sin(g+.4));r('NeckA',-b*.9*sin(g+.2));r('Head',-b*.4*sin(g-.3));r('Tail',-.35-.2*sin(g));ears(-.35);}});
/* ================= the giraffe ================= */
const GN=[['NeckA',.55,-.4,1.85],['NeckB',.55,-.6,1.45]],GT=[0,3.60,1.73],GM=[0,3.66,1.50],
 /* the neck down (or anywhere): the mouth's point p at X, the head turned by h from the level */neck=(X,h,k,n='Head',p=GM)=>{if(k*E<.004)return;for(let q=0;q<3;q++){const e=E*k;B.R[B.ix.Head*3]=mix(B.R[B.ix.Head*3],h-B.R[B.ix.NeckA*3]-B.R[B.ix.NeckB*3]-B.R[B.ix.Body*3],e);aim(GN,n,p,X,k,.8,2);}};
MV.giraffe={
 beg:{i:1.5,o:1.4,loop:1,f(u,T){const X=own(M.H),c=u%3.1/3.1,tg=ss(.35,.45,c)*ss(.75,.60,c);X.y+=.10+.03*sin(T*1.7);X.z-=.24;X.x+=.05*sin(T*1.1);to('NeckA',.95,0,0,1);to('NeckB',.75,0,0,1);neck(X,.30,1);sz('Tongue',tg);r('Tongue',.1+.5*sin(u*6)*tg,.35*sin(u*4.4)*tg);r('Tongue2',.5*sin(u*6-.8)*tg,.3*sin(u*4.4-.8)*tg);r('Jaw',.10*tg);ears(0,-.35,.10);ft(0,.10,0,.07);ft(2,-.06,0,-.07);}},
 /* the tongue round it, in, the head goes up, it chews round and round */
 take:{T:6.4,i:.3,o:1.2,f(u,T){const g=ss(2.6,1.05,u),tg=ss(0,.35,u)*ss(1.25,.85,u),X=own(M.H),cw=ss(1.3,1.8,u)*ss(6.2,5.6,u),lk=ss(4.7,5.0,u)*ss(5.9,5.5,u);sz('Tongue',max(tg,lk));r('Tongue',-.10+.35*ss(.3,.6,u)*tg-1.0*lk,.15*sin(u*9)*tg+.45*cos(u*6)*lk);r('Tongue2',.9*ss(.30,.62,u)*tg-1.2*lk);to('NeckA',.95,0,0,g);to('NeckB',.75,0,0,g);X.z-=mix(0,.16,ss(.75,1.2,u));neck(X,.26-.35*ss(.7,1.2,u),g,u<.95?'Tongue2':'Head',u<.95?GT:GM);r('Jaw',.16*tg+.18*lk);chew(1.35*cw,6,T,.09);r('NeckA',-.05*cw);r('Head',.05*sin(u*3)*cw);ears(0,-.35*g+.12*sin(T*1.5)*cw);blk(.55*cw);pc(u<.5?null:u<.98?'Tongue2':u<1.6?'Head':'',u<.98?GT:[0,3.655,1.46],1-.7*ss(1.1,1.6,u));}},
 /* bows and looks who that is, nose to nose; a lick now and then */
 sniff:{T:8,i:1.6,o:1.5,f(u,T){const X=own(M.H),lk=ss(4.3,4.6,u)*ss(6.2,5.8,u);X.y+=.30+.10*sin(u*.9);X.z-=.22;X.x+=.16*sin(u*.75);to('NeckA',.9,0,0,1);to('NeckB',.7,0,0,1);neck(X,.38,1);r('Head',.05*sin(T*8)*(1-lk),0,.22*sin(u*.8));ears(0,-.45,.15*sin(u*2));sz('Tongue',lk);r('Tongue',-.5*lk+.7*sin(u*5)*lk);r('Tongue2',.7*sin(u*5-.7)*lk);r('Jaw',.16*lk);ft(0,.10,0,.09);ft(2,-.06,0,-.09);}},
 start:{T:2.2,i:.12,o:.8,f(u){const h=ky(u,0,0,.2,1,1.1,.75,2,0),j=ss(0,.18,u)*ss(.55,.3,u);t('Body',0,.05*j,-.08*h);r('Body',-.05*h);r('NeckA',-.24*h);r('NeckB',-.12*h);r('Head',.10*h);ears(0,-.7*h);ft(0,.04*j,.30*j,0,.6*j);ft(2,0,.18*j,0,.4*j);r('Tail',1.0*h);}},
 /* rain: stands with its tail to the wind, head low, ears hanging */
 rain:{i:1.6,o:1.4,loop:1,f(u,T){r('NeckA',.34+.02*sin(T*.7));r('NeckB',.20);r('Head',-.10+.03*sin(T*.5));ears(.2,.3,-.45);r('Tail',-.12);ft(0,-.05);ft(2,-.05);blk(.62);}},
 /* necks swung at each other, each blow in turn */
 necking:{T:12,i:1,o:1.1,f(u,T){const d=M.d,c=u%3.4/3.4,me=Math.floor(u/3.4)%2===(d>0?0:1),hit=ky(c,0,0,.30,-.62,.44,1,.62,.35,1,0),ow=ky(c,.42,0,.50,1,.80,.15,1,0);if(me){r('NeckA',.42*max(0,hit)+.05,0,-d*.62*hit);r('NeckB',.20*max(0,hit),d*.2*hit,-d*.55*hit);r('Head',0,0,-d*.45*hit);r('Body',0,d*.06*hit,-d*.05*hit);t('Body',d*.07*hit,0,.03*hit);}else{r('NeckA',-.05*ow,0,d*(.30*ow-.10));r('NeckB',0,0,d*(.26*ow-.10));r('Head',-.10*ow,0,d*.30*ow);t('Body',-d*.06*ow,0,0);r('Body',0,0,d*.03*ow);}ft(0,.03,0,.10);ft(1,-.05,0,.06);ft(2,.03,0,-.10);ft(3,-.05,0,-.06);ears(0,.15);r('Tail',.35*abs(hit));}},
 /* one lays its neck over the other's, rubs its cheek there */
 lay:{T:13,i:1.6,o:1.5,f(u,T){const d=M.d,s=sin(u*1.3);if(M.a){r('NeckA',.46+.03*s,d*.50);r('NeckB',.30+.05*s,d*.62,-d*.20);r('Head',.16+.10*s,d*.35,d*.30*s);}else{r('NeckA',.14,-d*.05,-d*.06);r('NeckB',.06,d*.25,-d*.10);r('Head',.06,d*.45,-d*(.18+.08*s));}ears(0,.05+.10*sin(T*2),-.1);blk(.8);r('Tail',0,.35*sin(T*2));}},
 /* the calf drinks: its head under its mother's belly, a push now and then */
 nurse:{i:1.3,o:1.1,loop:1,f(u,T){if(!M.H)return;const X=own(M.H),b=u%2.9/2.9,p=ss(0,.06,b)*ss(.20,.10,b);X.y+=.05*p;neck(X,-.62,1);r('Head',-.10*p);t('Body',0,0,.06*p);chew(.9,8.5,T,0);ears(0,.2);r('Tail',.35,.7*sin(T*11));blk(.7);ft(0,-.08,0,.05);ft(2,.10,0,-.05);}},
 shake:shake()
};
/* ================= the lion ================= */
MV.lion={
 /* it has seen the meat: up, stares, its paws tread, the tip of the tail beats */
 beg:{i:.8,o:.8,loop:1,f(u,T){const c=u%4.2/4.2,lk=ss(.40,.50,c)*ss(.74,.64,c);t('Body',0,-.035,.02);r('NeckA',.10+.03*sin(T*1.2));r('Head',-.14+.03*sin(T*1.2)-.10*lk);r('Jaw',.05+.20*lk+.04*sin(T*9)*lk);sz('Tongue',lk);r('Tongue',-.55*lk,.45*sin(u*7)*lk);r('Tail',.30);r('Tail2',-.15,.30*sin(T*2.6));r('Tail3',-.45,.75*sin(T*2.6-.8));ears(-.10,-.15);const k=sin(u*2.9);ft(0,0,.045*max(0,k),0,.25*max(0,k));ft(2,0,.045*max(0,-k),0,.25*max(0,-k));t('Body',.012*k,0,0);}},
 /* low, along the fence, never takes its eyes off him */
 stalk:{i:.7,o:.6,loop:1,f(u,T){const g=S.ph*TAU;t('Body',0,-.105,.02);r('Body',.03);r('Chest',0,0,.05*sin(g));r('NeckA',.42);r('Head',-.32);ears(-.15,.10,-.25);r('Tail',.22);r('Tail3',-.3,.4*sin(T*3));}},
 crouch:{T:1.0,i:.35,o:.2,f(u,T){const w=sin(u*22)*ss(.3,.5,u);t('Body',.012*w,-.17,-.06);r('Body',.10,.05*w);r('NeckA',.40);r('Head',-.42);ears(-.1,.1,-.2);r('Tail',.25,.4*sin(T*9));}},
 /* the leap itself: Pen.land carries it */
 pounce:{T:.75,i:.10,o:.16,f(u){const c=cl(u/.62),h=sin(c*PI);t('Body',0,.34*h,0);r('Body',-.50*cos(c*PI)*(1-c*.3));for(let i=0;i<4;i++)ft(i,(i%2?-.24:.26)*h,.36*h+(i%2?0:.05),0,i%2?.7*h:-.2*h);r('NeckA',.25*cos(c*PI));r('Head',.1);r('Jaw',.45*h);ears(-.35);r('Tail',-.5*h);}},
 /* cheek against cheek, up and down */
 rub:{T:8,i:.9,o:.9,f(u,T){const d=M.d,q=sin(u*1.75+(M.a?0:.5)),c=cos(u*1.75);t('Body',d*.03,0,.05*c);r('Body',0,0,-d*.03);r('NeckA',.10+.16*q,d*.34);r('Head',-.06+.10*c,d*.28,-d*(.42+.26*q));ears(-.2,.15);blk(.95);r('Tail',-.75,.3*sin(T*2));r('Tail2',-.5);r('Tail3',-.5,.4*sin(T*2-.7));}},
 /* licks the one that lies there */
 lick:{T:11,i:1,o:.9,f(u,T){const c=u%1.15/1.15,s=ss(0,.5,c)*ss(1,.6,c),d=M.d;t('Body',0,-.05,0);r('Body',.08);r('NeckA',.86-.10*s,d*.10);r('Head',-.10-.40*s,d*.10*sin(u*.7),d*.2);r('Jaw',.10+.10*s);sz('Tongue',.45+.75*s);r('Tongue',.45-1.1*s);blk(.75);ears(-.1,.1);r('Tail',0,.25*sin(T*1.4));}},
 licked:{T:11,i:1,o:.9,f(u,T){const d=M.d;r('NeckA',-.34+.04*sin(u*5.4),d*.12);r('Head',-.24,d*.1,d*(.30+.06*sin(u*5.4)));blk(1);ears(-.15,.2);}},
 /* up on their hind legs, boxing with soft paws */
 spar:{T:6,i:.5,o:.6,f(u,T){const d=M.d,w=ky(u,.1,0,.9,1,4.6,1,5.6,0),q=sin(u*6.2+d),k=sin(u*1.8)*d;rear(.92*w,.06*w,-.02*w+.07*k*w);ft(1,-.02);ft(3,.10);r('NeckA',.30*w+.12*k,.15*sin(u*3.1));r('Head',.35*w,.2*sin(u*3.1),.25*d*sin(u*2.6));r('Jaw',.42+.18*sin(u*7));ears(-.4,.2);r('Tail',.3,.4*sin(T*4));fk(0,w,-1.05+.55*q,.55-.30*q,.10);fk(2,w,-1.05-.55*q,.55+.30*q,.10);}},
 start:{T:1.9,i:.10,o:.7,f(u,T){const h=ky(u,0,0,.14,1,1.1,.8,1.8,0);t('Body',0,-.08*h,-.09*h);r('NeckA',.22*h);r('Head',-.30*h,0,.06*sin(T*17)*h);r('Jaw',.62*h);ears(-.55*h,.25*h,-.3*h);r('Tail',.1*h,.8*sin(T*9)*h);r('Chest',0,0,.03*sin(T*31)*h);}},
 /* heat: mouth open, quick breath */
 pant:{i:1,o:1,loop:1,f(u,T){const q=sin(T*15);r('Jaw',.30+.07*q);sz('Tongue',.9);r('Tongue',.55+.10*q);r('Chest',.012*q);r('NeckA',-.12);r('Head',-.10+.012*q);blk(.55);}},
 yawn:{T:3.6,i:.5,o:.6,f(u){const k=ky(u,.3,0,1.2,1,2.1,1,2.9,0);r('NeckA',-.24*k);r('Head',-.42*k,0,.10*k);r('Jaw',1.05*k);sz('Tongue',.8*k);r('Tongue',.2*k);ears(-.35*k,.2*k);blk(k);}},
 /* lying, head up: awake */
 awake:{i:1,o:1,loop:1,f(u,T){r('NeckA',-.10+.02*sin(T*.8),.20*sin(u*.33));r('Head',0,.25*sin(u*.33-.4));r('Tail3',0,.7*ss(.3,.9,sin(T*.9)));}},
 shake:shake(),gallop:run(.34,.20,.16)
};
/* ================= the red panda ================= its front legs are its arms */
const PA=[[['LegFL1',.7,-2.6,.6],['LegFL2',.7,-1.9,.3]],[['LegFR1',.7,-2.6,.6],['LegFR2',.7,-1.9,.3]]],PP=[[.095,.020,.175],[-.095,.020,.175]],
 paw=(i,X,k=1,cu=.3)=>{X=X.clone();late(()=>{const L=i?'R':'L';to('LegF'+L+'1',-1.3,0,(i?-1:1)*.12,k);to('LegF'+L+'2',-.8,0,0,k);to('LegF'+L+'3',cu,0,0,k);aim(PA[i],'LegF'+L+'3',PP[i],X,k,.9,4);});},_x=new V3(),_y=new V3();
MV.redpanda={
 /* up on its hind legs at the fence, both paws out */
 beg:{i:.7,o:.6,loop:1,f(u,T){const X=own(M.H),b=.02*sin(T*3.4);rear(1.12,.055+b,.02);t('Body',.012*sin(T*1.7),0,0);r('NeckA',.46);r('Head',.40+.04*sin(T*2.1),.10*sin(T*1.3),.12*sin(T*1.9));r('Tail',.75);ears(0,0,.08*sin(T*5));const q=sin(T*4.2)*.03;paw(0,_x.set(X.x*.5+.075,min(X.y-.02,.86)+q,min(X.z-.02,.50)));paw(1,_y.set(X.x*.5-.075,min(X.y-.02,.86)-q,min(X.z-.02,.50)));r('Jaw',.10+.08*sin(T*2.6));}},
 /* both paws take it; it sits down and eats out of its hands */
 take:{T:7.2,i:.18,o:.9,f(u,T){const g=ss(.85,.45,u),si=ss(.55,1.15,u)*ss(7,6.3,u),X=own(M.H),c=u%1.25/1.25,bt=ss(.0,.2,c)*ss(.55,.35,c)*ss(1.2,1.5,u);rear(mix(.86,1.12,g),mix(-.055,.055,g),mix(-.05,.02,g));r('NeckA',mix(.30,.46,g)+.10*bt);r('Head',mix(.36,.40,g)+.16*bt,.12*sin(u*.9)*si,.14*sin(u*1.3)*si);r('Jaw',.20*bt+.13*(1+sin(T*13))*.5*si*(1-bt));r('Tail',mix(.55,.75,g));
   B.upTo(B.ix.Head);const m=ZOX.at(B,'Head',[0,.372,.462],_x);m.y-=.03*(1-bt);m.z+=.030*(1-bt);X.z=min(X.z,.52);const a=_y.copy(X).lerp(m,ss(.42,1.0,u));for(const i of[0,1])paw(i,_x.set(a.x+(i?-.052:.052),a.y-.012,a.z-.01).clone(),1,.55);ears(0,0,.05*sin(T*4));blk(.5*si*(sin(u*1.1)>.2?1:0));
   pc(u<.38?null:u<6.1?'LegFL3':'',[.045,.022,.215],1-.85*ky(u,1.4,0,6.1,1));}},
 sniff:{T:5,i:.8,o:.7,f(u,T){const X=own(M.H);t('Body',0,0,.05);r('NeckA',-.30+.05*sin(u*1.7),cl(X.x*.8,-.4,.4));r('Head',-.18+.05*sin(T*13),0,.16*sin(u*1.1));ears(0,0,.1);r('Tail',.35);ft(0,.03,.07*max(0,sin(u*.9)),0,.4);}},
 /* thunder: up, its arms in the air, as big as it can make itself */
 start:{T:3.2,i:.16,o:.6,f(u,T){rear(1.24,.075+.012*sin(T*6),.02);r('NeckA',.42);r('Head',.42,.18*sin(u*3.4));r('Jaw',.34);r('Tail',.9);late(()=>{for(const[s,k]of[[1,'L'],[-1,'R']]){to('LegF'+k+'1',-2.45+.10*sin(T*7+s),0,s*.42);to('LegF'+k+'2',-.28);to('LegF'+k+'3',.5);}});}},
 /* two of them upright, arms up, pushing each other over */
 box:{T:7.5,i:.6,o:.7,f(u,T){const d=M.d,c=u%3.7,lose=Math.floor(u/3.7)%2===(d>0?1:0),fall=lose?ky(c,1.35,0,1.85,1,2.6,1,3.35,0):0,psh=ky(c,.7,0,1.3,1,1.7,.6,2.3,0),up=1-fall;rear(1.14*up+2.80*fall,.06*up-.115*fall,.28*up+.10*fall+(lose?0:.06*psh));ft(1,.27);ft(3,.27);r('Body',0,0,d*.22*fall+.05*sin(T*4)*up);r('NeckA',.42-.30*fall);r('Head',.36+.06*sin(T*3)+.25*fall,0,.14*sin(T*2.3+d));r('Jaw',.25+.10*sin(T*7));r('Tail',.8*up-.42*fall);ears(-.1);late(()=>{for(const[s,k]of[[1,'L'],[-1,'R']]){const q=sin(T*6+s*1.5+d);to('LegF'+k+'1',mix(-2.05+.35*q,-1.45,psh)+.4*fall*q,0,s*.25);to('LegF'+k+'2',mix(-.45,-.15,psh)-.5*fall);to('LegF'+k+'3',.4);}});for(const i of[1,3])if(fall>.02)fk(i,fall,-1.0+.5*sin(T*7+i),.8+.3*sin(T*7+i+1),.25);}},
 /* noses together */
 noses:{T:5,i:.7,o:.7,f(u,T){const q=sin(u*1.6+M.d);t('Body',0,0,.03);r('NeckA',-.14+.05*q);r('Head',-.05+.04*sin(T*12),0,M.d*.16*q);ears(0,0,.06);r('Tail',.3,.25*sin(T*2.2));blk(.3);}},
 /* heat: flat on its belly, all four hanging */
 loll:{i:1.1,o:.9,loop:1,f(u,T){t('Body',0,-.140,0);r('NeckA',.16);r('Head',.05,.35*M.d);for(let i=0;i<4;i++)fk(i,1,i%2?.95:-1.15+.04*sin(T*.7+i),i%2?.25:.55,.55);r('Tail',-.35,.1*sin(T*.8));r('Jaw',.12+.03*sin(T*7));blk(.8);}},
 shake:shake(),gallop:run(.13,.075,.16)
};
/* ================= goats and sheep ================= */
const HN=(sh)=>sh?[0,.72,.625]:[0,.83,.625],GS=sh=>({
 /* the goats with their front feet on the rail, the sheep stretch over it; the lips are there first */
 beg:{i:.6,o:.6,loop:1,f(u,T){const X=own(M.H),q=sin(T*2.6+S.i);if(!sh){rear(.60,.03,.02);ft(0,.10,.56+.02*sin(T*2.2),0,-.55);ft(2,.10,.56-.02*sin(T*2.2),0,-.55);}else{t('Body',0,-.02,.07);r('Body',.05);ft(0,.06);ft(2,.02);}r('NeckA',(sh?.10:.34),0,.04*q);for(let i=0;i<2;i++){aim([['NeckA',.8,-1.1,1.4]],'Head',HN(sh),X,.95,.8,3);to('Head',(sh?-.05:.10)+.10*sin(T*3.1)-B.R[B.ix.NeckA*3]*.55,.08*q,.12*q,.9);}r('Jaw',.10+.12*(1+sin(T*17))*.5*ss(.2,.8,sin(T*1.1+S.i)));ears(0,-.30,.10*sin(T*4));r('Tail',.35,.7*sin(T*15)*ss(-.2,.4,sin(T*1.3)));}},
 take:{T:4.6,i:.16,o:.6,f(u,T){const X=own(M.H),g=ss(1.5,.7,u),cw=ss(.8,1.1,u);if(!sh){rear(.60*g,.03*g,.02);ft(0,.10*g,.56*g,0,-.55*g);ft(2,.10*g,.56*g,0,-.55*g);}else t('Body',0,-.02*g,.07*g);r('NeckA',(sh?.10:.34)*g);for(let i=0;i<2;i++){aim([['NeckA',.8,-1.1,1.4]],'Head',HN(sh),X,g,.8,3);to('Head',(sh?-.05:.10)-B.R[B.ix.NeckA*3]*.55,0,0,.9*g);}const tg=ky(u,.40,0,.55,1,.75,-.3,.9,0);r('Head',-.20*tg-.10*cw+.05*sin(T*3)*cw,0,.14*tg);r('NeckA',-.12*cw);r('Jaw',.30*ss(.1,.3,u)*ss(.55,.4,u));chew(1.6*cw*ss(4.6,4.2,u),11,T,.10);ears(0,-.2,.12*sin(T*5));r('Tail',.45,.9*sin(T*17));blk(.6*cw*(sin(u*1.7)>0?1:0));pc(u<.42?null:u<3.5?'Jaw':'',[HN(sh)[0]+.02,HN(sh)[1]-.02,HN(sh)[2]-.02],1-.85*ky(u,.8,0,3.5,1));}},
 sniff:{T:5,i:.7,o:.7,f(u,T){const X=own(M.H);X.y-=.10-.10*sin(u*1.3);t('Body',0,0,.05);aim([['NeckA',.8,-.8,1.3]],'Head',HN(sh),X,.9,.8,3);r('Head',.06*sin(T*14),0,.10*sin(u*1.7));r('Jaw',.06*(1+sin(T*14)));ears(0,-.35);}},
 start:{T:1.3,i:.07,o:.5,f(u){const h=sin(PI*ss(.02,.62,u)),q=ss(.55,.68,u)*ss(1.1,.8,u);t('Body',0,.24*h-.06*q,-.03*h);r('Body',-.10*h);for(let i=0;i<4;i++)ft(i,(i%2?-.05:.05)*h,.24*h,(i<2?.03:-.03)*(h+q),.4*h);r('NeckA',-.30*h+.05*q);r('Head',.10*h);r('Jaw',.30*h);ears(-.2,-.3);r('Tail',.9*h);}},
 /* lying, head up, chewing the cud */
 awake:{i:1,o:1,loop:1,f(u,T){r('NeckA',-.30,-B.R[B.ix.NeckA*3+1]*.9+.15*sin(u*.3));r('Head',-.35,-B.R[B.ix.Head*3+1]*.9+.2*sin(u*.3-.5));chew(1.2,6,T,.12);ears(0,.1*sin(T*3));}},
 /* out of the rain under a roof: hunched, dripping */
 wet:{i:.8,o:.7,loop:1,f(u,T){t('Body',0,-.02,0);r('NeckA',.34);r('Head',-.10+.02*sin(T*.9));ears(0,.1,-.4);r('Tail',-.25);ft(0,-.04);ft(2,-.04);ft(1,.05);ft(3,.05);blk(.45);}},
 /* the young one drinks: on its knees, a push from below, the tail goes round */
 nurse:{i:.7,o:.6,loop:1,f(u,T){if(!M.H)return;const X=own(M.H),b=u%2.3/2.3,p=ss(0,.07,b)*ss(.24,.12,b);t('Body',0,-.05,.05*p);r('Body',.16);fk(0,.85,.55,-1.5,0);aim([['NeckA',.7,-.9,1.2]],'Head',HN(sh),X,.9,.7,3);r('Head',-.35-.20*p);chew(.8,9,T,0);ears(0,.1,-.1);r('Tail',.7,1.1*sin(T*19));blk(.7);}},
 /* stiff legs, all four at once, a twist in the air */
 pronk:{i:.25,o:.3,loop:1,f(u,T){const c=u*2.1%1,h=sin(PI*ss(.10,.92,c)),q=ss(.14,0,c)+ss(.9,1,c),w=sin(Math.floor(u*2.1)*2.4);t('Body',0,.27*h-.05*q,0);r('Body',.16*cos(PI*c)*h,.35*w*h,.16*w*h);for(let i=0;i<4;i++)ft(i,(i%2?-.06:.05)*h,.27*h,0,.3*h);r('NeckA',-.12*h+.10*q,.3*w*h);r('Head',0,.2*w*h,.25*w*h);r('Tail',.9);ears(0,-.2,.35*h);}},
 shake:shake(),gallop:run(.20,.12,.12)});
MV.goat={...GS(0),
 /* they rear, hang there a moment, and come down horns first */
 butt:{T:9.6,i:.5,o:.6,f(u,T){const c=u%3.2/3.2,up=ky(c,.04,0,.24,1,.33,1,.44,0),hit=ky(c,.30,0,.42,1,.52,.9,.70,.75,.86,0),kn=ss(.41,.44,c)*ss(.60,.46,c),ps=hit*sin(u*5.3)*M.d;rear(.88*up,.06*up,-.10*up+.13*hit-.07*kn+.035*ps*ss(.5,.56,c));r('Body',.10*hit);r('NeckA',.42*up+.50*hit);r('Head',.55*up+.78*hit-.12*kn);ears(-.2,.15);fk(0,up,-.75,1.35,0);fk(2,up,-.95,1.55,0);ft(0,.06*hit);ft(2,.02*hit);ft(1,-.10*hit);ft(3,-.05*hit);r('Tail',.8,.3*sin(T*9));blk(hit);M.hit=c>.405&&c<.47;}},
 king:{i:.6,o:.6,loop:1,f(u,T){r('NeckA',-.16);r('Head',.05+.05*sin(T*1.1),.3*sin(u*.5));ears(0,-.2);t('Body',0,.01,0);r('Tail',.7,.3*sin(T*8));}}
};
MV.sheep={...GS(1),
 /* the chin laid on the other one's back */
 chin:{T:11,i:1,o:.9,f(u,T){const d=M.d;if(M.a){r('NeckA',-.34+.02*sin(u*1.1),d*.95);r('Head',.22,d*.55,-d*.10+.10*sin(u*1.4));}else{r('NeckA',.10,-d*.1);r('Head',.05,-d*.15);}blk(.9);ears(0,.1*sin(T*2),-.15);r('Tail',0,.4*sin(T*5)*ss(.3,.8,sin(T*.7)));}},
 /* flank against flank */
 rub:{T:7,i:.8,o:.8,f(u,T){const d=M.d,s=sin(u*2.1);t('Body',d*.035,0,.055*s);r('Body',0,0,-d*(.06+.015*s));r('NeckA',.05,d*.30+.05*s);r('Head',.05,d*.35,-d*.22);blk(.9);ears(0,.1);}}
};
/* ================= the flamingo ================= */
const FN=[['NeckA',.45,-.7,2.1],['NeckB',.45,-.6,1.7],['NeckC',.45,-1.2,1.5]],FB=[0,1.525,.455];
const bill=(X,h,k=1)=>{for(let q=0;q<3;q++){const R=B.R,I=B.ix;R[I.Head*3]=mix(R[I.Head*3],h-R[I.NeckA*3]-R[I.NeckB*3]-R[I.NeckC*3]-R[I.Body*3],E*k);aim(FN,'Head',FB,X,k,.8,2);}};
MV.flamingo={
 beg:{i:.8,o:.7,loop:1,f(u,T){const X=own(M.H),q=sin(T*2.2);X.y+=.07;X.z-=.12;X.x+=.05*sin(T*1.2);r('Body',.10);to('NeckA',.5);to('NeckB',.3);to('NeckC',.3);bill(X,.55);r('Head',.06*sin(T*9),0,.10*q);r('Jaw',.05*(1+sin(T*11)));}},
 /* the bill upside down in his palm, sifting; then up, and down the long neck */
 take:{T:4.8,i:.2,o:.7,f(u,T){const X=own(M.H),g=ss(1.75,1.15,u),dn=ss(.1,.4,u),up=ss(1.3,2.0,u)*ss(4.5,3.8,u);X.y+=.02;r('Body',.12*g);to('NeckA',.5,0,0,g);to('NeckB',.3,0,0,g);to('NeckC',.3,0,0,g);bill(X,mix(.55,1.75,dn),g);r('Head',.10*sin(T*24)*dn*g);r('Jaw',.10*(1+sin(T*24))*dn*g);r('NeckA',-.25*up);r('NeckB',-.12*up);r('Head',-.55*up*ss(3.4,2.6,u));const gu=ss(2.0,3.4,u);for(const[n,a]of[['NeckC',.25],['NeckB',.5],['NeckA',.78]]){const k=max(0,1-abs(gu-a)*4.5)*ss(2.0,2.1,u);B.s(n,1+.12*k,1,1+.16*k);}r('Tail',0,.5*sin(T*14)*up);blk(.7*up);pc(u<.55?null:u<2.1?'Head':'',FB,1-.6*ss(1.2,2.1,u));}},
 sniff:{T:4,i:.6,o:.6,f(u,T){r('NeckA',-.45);r('NeckB',.70);r('NeckC',-.42);r('Head',.17,.5*sin(u*2.4),.25*sin(u*2.4));}},
 start:{T:1.8,i:.10,o:.5,f(u){const h=ky(u,0,0,.14,1,.9,.7,1.7,0);t('Body',0,.05*h*ss(.5,.2,u),0);r('Body',-.10*h);r('NeckA',-.62*h);r('NeckB',.95*h);r('NeckC',-.56*h);r('Head',.23*h);r('Jaw',.30*h);}},
 /* all of them on the march, necks up, heads left and right */
 flag:{i:.7,o:.7,loop:1,f(u,T){const q=sin(u*4.6+M.v*.4),s=q>0?1:-1,k=1-Math.pow(1-abs(q),3);r('NeckA',-.64);r('NeckB',1.0);r('NeckC',-.60);r('Head',.24,s*k*.95);r('Jaw',.10*(1+sin(T*13)));t('Body',0,.025,0);}},
 /* two of them, necks stretched, bill against bill */
 fence:{T:6.5,i:.6,o:.6,f(u,T){const d=M.d,c=u%1.3/1.3,j=ss(.0,.16,c)*ss(.42,.24,c)*(Math.floor(u/1.3)%2===(d>0?0:1)?1:-.6),q=sin(T*2.4+d);t('Body',0,.02,.05*j);r('Body',.06);r('NeckA',.10+.24*j);r('NeckB',-.25+.10*j);r('NeckC',.20-.05*j);r('Head',.05-.10*j,.30*q,.20*q);r('Jaw',.24+.16*sin(T*11));r('Tail',-.3);}},
 rain:{i:1,o:1,loop:1,f(u,T){r('NeckA',.92+.02*sin(T*.9));r('NeckB',-1.24);r('NeckC',1.13);r('Head',-.70);blk(.7);r('Tail',0,.25*sin(T*9)*ss(.6,.9,sin(T*.8)));}},
 shake:{T:1.6,i:.2,o:.3,f(u,T){const q=sin(T*27);r('Body',0,0,.09*q);r('NeckA',0,.10*q);r('NeckB',0,.14*sin(T*27-.8));r('Head',0,0,.4*sin(T*27-1.6));r('Tail',0,.7*q);blk(1);M.wet=1;}}
};
/* ================= the capuchin ================= hands: L = 0, R = 1 */
const MA=[[['ArmL1',.85,-2.9,1.2],['ArmL2',.85,-2.2,.52]],[['ArmR1',.85,-2.9,1.2],['ArmR2',.85,-2.2,.52]]],MH=[[.170,.200,.070],[-.170,.200,.070]],
 hand=(i,X,k=1,w=.3)=>{const L=i?'R':'L',s=i?-1:1;to('Arm'+L+'1',-1.1,0,s*w,k);to('Arm'+L+'2',-.9,0,0,k);to('Arm'+L+'3',-.2,0,0,k);aim(MA[i],'Arm'+L+'3',MH[i],X,k,1.3,4);},
 mou=v=>{B.upTo(B.ix.Head);return ZOX.at(B,'Head',[0,.615,.175],v);},
 /* sits upright, whatever it did before */sit=(k=1)=>{r('Body',0,0,0);};
MV.monkey={
 beg:{i:.5,o:.5,loop:1,f(u,T){const X=own(M.H),b=max(0,sin(T*5.2))*ss(.2,.7,sin(T*.9)),i=M.d>0?0:1;t('Body',0,.05*b,0);r('Body',.10);r('Chest',.12);r('Head',-.05+.05*sin(T*3),0,.18*sin(T*1.7));const l=X.length();X.z=min(X.z,.52);hand(i,X,1,.2);r('Arm'+(i?'R':'L')+'3',.35*sin(T*6));r('Jaw',.10+.16*max(0,sin(T*13))*ss(.3,.6,sin(T*1.3)));r('T3',0,.2*sin(T*2));}},
 /* snatches it, has a look round, eats with both hands */
 take:{T:7,i:.10,o:.6,f(u,T){const X=own(M.H),i=M.d>0?0:1,g=ss(.55,.32,u),c=(u-1)%1.15/1.15,b=ss(1.2,1.5,u)*ss(6.6,6.1,u)*ss(.0,.18,c)*ss(.62,.42,c),lk=ss(.5,.8,u)*ss(1.5,1.2,u);r('Body',.12*g);r('Chest',.12*g+.10*(1-g));r('Head',.10*(1-g)+.12*b,.75*lk*sin(u*6),.10*sin(u*1.1));const m=mou(_x);m.y-=.075;m.z+=.015;const q=_y.set(0,.40,.21).lerp(m,mix(.35,1,b));X.z=min(X.z,.55);const a=_b.set(0,0,0).copy(X).lerp(q,ss(.28,.62,u)).clone();hand(i,a,1,.2);hand(1-i,_x.copy(q).add(_h.set(i?.05:-.05,-.015,0)).clone(),ss(.6,.95,u),.2);r('Jaw',.30*b+.16*(1+sin(T*15))*.5*ss(1.4,1.7,u)*(1-b));blk(.0);pc(u<.30?null:u<6.2?(i?'ArmR3':'ArmL3'):'',[i?-.165:.165,.205,.098],1-.85*ky(u,1.4,0,6.2,1));}},
 sniff:{T:4,i:.4,o:.5,f(u,T){r('Chest',.16);r('Head',-.12,.0,.38*sin(u*2.2));r('Jaw',.12*max(0,sin(T*13)));}},
 start:{T:1.4,i:.06,o:.4,f(u,T){const h=sin(PI*ss(0,.5,u));t('Body',0,.16*h,-.02*h);r('Head',-.18);r('Jaw',.55*ss(1.3,.6,u));for(const[s,k]of[[1,'L'],[-1,'R']]){to('Arm'+k+'1',-2.2,0,s*.6,.9*ss(1.3,.7,u));to('Arm'+k+'2',-.6,0,0,.9*ss(1.3,.7,u));}}},
 /* goes through the other one's coat with both hands, eats what it finds */
 groom:{T:12,i:.6,o:.6,f(u,T){const q=M.q;if(!q)return;const c=u%3.4/3.4,e=ss(.72,.80,c)*ss(1,.92,c),X=own(Z.spot(q,'Chest',[0,.47,-.04],new V3()),new V3());r('Body',.12);r('Chest',.16);r('Head',.26+.05*sin(T*4),0,.15*sin(u*1.1));const w=.045*sin(T*9),v=.035*sin(u*1.3),m=mou(_x).clone(),A1=new V3(X.x+.045+v,X.y+.03+w,X.z-.02),A2=new V3(X.x-.045+v,X.y+.03-w,X.z-.02);hand(1,A2,1,.15);hand(0,A1.lerp(m,e),1,.15);r('Jaw',.14*(1+sin(T*17))*ss(.86,.92,c)+.14*(1+sin(T*17))*ss(.22,.1,c));}},
 groomed:{T:12,i:.7,o:.6,f(u,T){r('Body',-.10,0,.12*sin(u*.5));r('Chest',.10);r('Head',.30,0,.32*sin(u*.5));const k=ss(3,3.8,u)*ss(9,8.2,u);to('ArmL1',-2.75,0,.35,k);to('ArmL2',-.35,0,0,k);blk(.95);}},
 /* close together, arms round each other: rain, thunder, the night */
 huddle:{i:.7,o:.6,loop:1,f(u,T){const d=M.d,b=.012*sin(T*1.5);r('Body',.14,0,-d*.10);r('Chest',.24+b,d*.10);r('Head',.34,d*.30,-d*.10);const i=d>0?0:1,L=i?'R':'L',s=i?-1:1;to('Arm'+L+'1',-1.05,0,s*1.05,.95);to('Arm'+L+'2',-.55,0,0,.95);const K=i?'L':'R';to('Arm'+K+'1',-.95,0,s*.45,.95);to('Arm'+K+'2',-1.5,0,0,.95);blk(M.wk?0:.9);r('T3',0,d*.3);}},
 wrestle:{T:6,i:.4,o:.5,f(u,T){const d=M.d,q=sin(u*3.3),w=sin(u*2.1)*d;r('Body',.20,0,.38*w);t('Body',.05*w,.015*abs(q),.03*q*d);r('Chest',.18);r('Head',-.10,.3*sin(u*4.1),.3*w);r('Jaw',.34+.18*sin(T*8));for(const[s,k]of[[1,'L'],[-1,'R']]){to('Arm'+k+'1',-1.55+.45*sin(u*7+s*1.3+d),0,s*.30);to('Arm'+k+'2',-.65+.35*sin(u*6+s));}}},
 /* heat: flat along the bar, everything hangs */
 sprawl:{i:.9,o:.7,loop:1,f(u,T){r('Body',1.28);t('Body',0,-.14,-.04);r('Chest',.14);r('Head',-.72,.5*M.d,.1);for(const[s,k]of[[1,'L'],[-1,'R']]){to('Arm'+k+'1',-1.35+.06*sin(T*1.1+s),0,s*.35);to('Arm'+k+'2',-.10);to('Arm'+k+'3',.2);}fk(0,1,-1.15,.25,.35);fk(1,1,-1.15,.25,.35);blk(.85);r('T0',.6);}},
 shake:{T:1.5,i:.2,o:.3,f(u,T){const q=sin(T*31);r('Body',0,.10*q);r('Chest',0,.12*q);r('Head',0,.25*q,.22*q);blk(1);M.wet=1;}}
};
/* ================= the sea lion ================= */
const SPY=(u,T)=>{to('Body',-1.12+.04*sin(T*1.7),0,.06*sin(T*1.1));to('Chest',.05);to('NeckA',.52,.5*sin(u*.8));to('NeckB',.22);to('Head',.34+.04*sin(T*2),.45*sin(u*.8-.3));/* the pool is not deep: it stands on its hind part, which lies along the floor */to('Hip',.62+.05*sin(T*2.2));to('Tail',.58+.06*sin(T*2.2-.9));for(const[s,k]of[[1,'L'],[-1,'R']]){to('Fl'+k+'1',-.4+.25*sin(T*2.6),0,s*(.75+.25*sin(T*2.6)));}};
MV.sealion={
 /* sits up as tall as it can, mouth open, a flipper goes */
 beg:{i:.5,o:.5,loop:1,f(u,T){const b=ss(.2,.7,sin(T*1.6)),q=max(0,sin(T*10))*b;r('Body',-.18);r('Chest',-.14);r('NeckA',-.24,.10*sin(T*1.3));r('NeckB',-.14);r('Head',-.10-.22*q,.10*sin(T*1.3),.10*sin(T*2.1));r('Jaw',.12+.42*q);r('FlL1',-1.0*b,0,.55*b+.2*sin(T*9)*b);r('FlL2',-.2,0,.4*sin(T*9-.6)*b);r('Hip',.10);M.bark=q>.5;}},
 /* nose to nose, whiskers forward, the heads weave */
 noses:{T:8,i:.8,o:.8,f(u,T){const d=M.d,q=sin(u*1.7),c=cos(u*1.25);r('Chest',.05,0,0);r('NeckA',-.05+.10*c,.10*q);r('NeckB',.10,.10*q);r('Head',.12-.08*c+.02*sin(T*12),-.12*q,.32*q*d);blk(.35);}},
 /* two bulls, chest against chest, necks swinging, both barking */
 chest:{T:9,i:.7,o:.7,f(u,T){const d=M.d,w=sin(u*2.3)*d,b=max(0,sin(T*9.5+d))*ss(-.1,.3,sin(u*1.4+d));t('Body',0,.02,.07*w);r('Body',-.24-.05*w);r('Chest',-.18);r('NeckA',-.22+.14*w,.26*sin(u*2.0));r('NeckB',-.12+.10*w,.20*sin(u*2.0-.4));r('Head',-.10-.18*b,-.2*sin(u*2.0-.8),.25*sin(u*2.7));r('Jaw',.26+.40*b);r('FlL1',.1*w,0,.15);r('FlR1',.1*w,0,-.15);M.bark=b>.5;}},
 /* straight up in the water, the head out: who is that? */
 spy:{i:.6,o:.6,loop:1,f(u,T){SPY(u,T);r('Jaw',.05);}},
 /* there, and a fish comes flying (M.fl seconds): snaps it, throws its head back, gulps it down */
 snap:{T:3.0,i:.2,o:.5,f(u,T){SPY(u*.4,T);const a=M.fl||.9,o=ss(a-.45,a-.10,u)*ss(a+.12,a+.02,u),g=ss(a+.10,a+.40,u)*ss(a+1.5,a+1.1,u);r('NeckA',-.16*g);r('Head',-.16*o-.52*g+.10*sin(T*15)*g);r('Jaw',.85*o+.22*g*(1+sin(T*15))*.5);r('NeckB',.05*sin(T*15-1)*g);blk(.6*g);}},
 start:{T:1.4,i:.08,o:.5,f(u,T){const h=ky(u,0,0,.12,1,.8,.7,1.3,0);r('Body',-.16*h);r('NeckA',-.35*h);r('NeckB',-.2*h);r('Head',.10*h);r('Jaw',.45*h);t('Body',0,.03*h,-.04*h);}},
 shake:{T:1.4,i:.2,o:.3,f(u,T){const q=sin(T*29);r('Body',0,0,.07*q);r('NeckA',0,.12*q);r('Head',0,0,.4*sin(T*29-.9));blk(1);M.wet=1;}}
};
/* ================= in the feeding show ================= (when: 13zx-biz-zoo-7acts; M.fl: the second in which what flies to it is there) */
Object.assign(MV.elephant,{
 /* gathers itself, up on its hind legs, the trunk as high as it goes; down again with a thud (M.thud) */
 tall:{T:4.9,i:.15,o:.4,f(u,T){const k=ky(u,.40,0,1.35,1,3.3,1,4.15,0),q=ky(u,0,0,.38,1,.80,0),e=ky(u,4.05,0,4.25,1,4.9,0);t('Body',0,-.09*(q+e),-.07*q);r('Body',.05*q);rear(.80*k,.03*k,.05*k);r('NeckA',.22*k);r('Head',.12*k-.12*q,.08*sin(T*1.7)*k);for(let i=0;i<7;i++)to('T'+i,[-1.0,-.70,-.50,-.35,-.10,.20,.35][i]-.05*sin(T*2.4-i*.7),0,.10*sin(T*2.1-i*.7),max(k,.5*q));ears(0,-.95*k-.12*sin(T*6)*k-.3*q);r('Jaw',.40*k);fk(0,k,-1.0+.16*sin(T*3.1),1.30,.06);fk(2,k,-1.25-.16*sin(T*3.1),1.50,.06);r('Tail',.8*k,.4*sin(T*5)*k);M.thud=u>4.1;}},
 /* one knee bent, the other leg out before it, the trunk rolled up against its forehead */
 bow:{T:3.6,i:.7,o:.8,f(u,T){t('Body',0,-.24,-.05);r('Body',.19);ft(0,.44,0,.04);fk(2,1,-.75,1.75,0);r('NeckA',.10);r('Head',.10+.03*sin(T*2));for(let i=0;i<7;i++)to('T'+i,[-.95,-.55,-.10,.55,.85,.80,.60][i],0,0);ears(0,-.55-.20*sin(T*3));blk(.6);r('Tail',0,.5*sin(T*4));}}
});
Object.assign(MV.giraffe,{
 /* front feet wide apart, the long neck down to the ground */
 bow:{T:4.8,i:1.2,o:1.2,f(u,T){ft(0,.12,0,.44);ft(2,.12,0,-.44);t('Body',0,-.30,0);r('Body',.17);to('NeckA',1.3,0,0,1);to('NeckB',.4,0,0,1);neck(_h.set(0,.62+.05*sin(u*2.4),2.15),.85,1);ears(0,-.30,.25*sin(u*3.1));blk(.5);r('Tail',0,.5*sin(T*3));}}
});
Object.assign(MV.lion,{
 /* down, up on its hind legs and off the ground, both paws and the open mouth to what comes flying: has it at .80 s, lands at 1.2 (Pen.land lifts it) */
 catch:{T:1.95,i:.08,o:.25,f(u,T){const q=ky(u,0,0,.28,1,.42,0),k=ky(u,.32,0,.72,1,.92,1,1.20,0),e=ky(u,1.12,0,1.30,1,1.95,0),j=ky(u,.40,0,.72,1,.79,1,.86,.20,1.95,.20);t('Body',0,-.20*q-.13*e,-.10*q);r('Body',.12*q+.12*e);rear(1.12*k,.05*k,.02*k);r('NeckA',.24*q+.20*k);r('Head',-.40*q-.02*k);r('Jaw',.90*j);for(const i of[0,2])fk(i,k,-2.05+(i?.30:0),.12,.12);ft(1,-.14*k,0,.03*k);ft(3,-.05*k,0,-.03*k);ears(-.30*k-.2*q);r('Tail',-.7*k+.3*q);r('Tail2',-.3*k);}},
 /* sits it out: head low, one paw forward */
 bow:{T:3.4,i:.6,o:.7,f(u,T){t('Body',0,-.10,-.10);r('Body',.26);ft(0,.30);ft(2,.26);r('NeckA',.20);r('Head',.05);r('Jaw',.10);ears(-.2,.1);r('Tail',-.6,.4*sin(T*2.6));r('Tail3',-.5,.6*sin(T*2.6-.8));blk(.4);}}
});
Object.assign(MV.redpanda,{
 /* upright, both arms high, swaying from side to side */
 wave:{i:.35,o:.5,loop:1,f(u,T){const w=sin(u*3.7);rear(1.22,.075+.014*abs(w),.02);t('Body',.035*w,0,0);r('Body',0,0,-.10*w);r('NeckA',.42,0,.06*w);r('Head',.40,.10*w,.14*w);r('Jaw',.28);r('Tail',.85,.35*w);late(()=>{for(const[s,k]of[[1,'L'],[-1,'R']]){to('LegF'+k+'1',-2.50,0,s*.30+.34*w);to('LegF'+k+'2',-.22);to('LegF'+k+'3',.35+.25*w);}});}}
});
Object.assign(MV.monkey,{
 /* both hands up to what comes flying, then it eats: as after `take` */
 catch:{T:7.8,i:.10,o:.6,f(u,T){const a=M.fl||.9;if(u<a){const X=own(M.H),w=ss(a-.60,a-.12,u);t('Body',0,.05*w,0);r('Chest',-.05*w);r('Head',-.42+.08*w,.10*sin(u*5)*(1-w));for(const i of[0,1])hand(i,_x.set(X.x+(i?-.055:.055),X.y,X.z).clone(),.25+.75*w,.35);r('Jaw',.30*w);}else MV.monkey.take.f(u-a+.31,T);}}
});
Object.assign(MV.sealion,{
 /* in the middle of a leap: has the fish at M.fl */
 gulp:{T:1.7,i:.10,o:.35,f(u,T){const a=M.fl||.6,o=ss(a-.40,a-.10,u)*ss(a+.09,a+.01,u),g=ss(a+.06,a+.25,u)*ss(a+1.0,a+.7,u);r('NeckA',-.20*o-.06*g);r('Head',-.24*o-.10*g);r('Jaw',.95*o+.16*g*(1+sin(T*17))*.5);}},
 /* up on its front flippers, one of them waves */
 wave:{T:3.6,i:.5,o:.5,f(u,T){const d=M.d>0?'L':'R',s=M.d>0?1:-1;r('Body',-.16,0,-s*.05);r('Chest',-.12);r('NeckA',-.10,s*.12);r('Head',-.04,s*.10,s*.12*sin(T*3));to('Fl'+d+'1',-.55,0,s*(1.25+.30*sin(u*8.5)),1);to('Fl'+d+'2',-.10,0,s*(.25+.45*sin(u*8.5-.7)),1);r('Jaw',.18+.10*sin(T*5));r('Tail',0,.3*sin(T*4));}}
});
/* over something: stretched out, front feet tucked, hind feet last (Pen.land carries it) */
MV.goat.over=MV.sheep.over={T:.95,i:.08,o:.18,f(u){const c=cl(u/.80),h=sin(c*PI);r('Body',-.46*cos(c*PI)*(1-c*.15));for(let i=0;i<4;i++)ft(i,(i%2?-.24:.18)*h,(i%2?.16:.24)*h,0,i%2?.9*h:.5*h);r('NeckA',-.18*h+.25*cos(c*PI));r('Head',.08*h);ears(0,-.35*h,.25*h);r('Tail',.9);}};
Object.assign(MV.flamingo,{
 /* the long neck forward and down, the bill to the ground, up again */
 bow:{T:3.4,i:.7,o:.8,f(u,T){r('Body',.16);to('NeckA',.9,0,0);to('NeckB',.5,0,0);to('NeckC',.4,0,0);bill(_h.set(0,.34+.04*sin(u*3),.86),1.15);r('Tail',0,.5*sin(T*11));blk(.6);}}
});
}
