/* ---------- clothes: tops ----------
   Everything worn right on his chest except the T-shirt (kit: 13zy-cl-0kit, -1tailor; manual: notes/clothes.md).
   He has no neck: his trunk ends flat under the ball of his head. NECK gives a top shoulders that close up to a ring right under the head; collars, stands and ribs sit on that ring and reach the ball, so no skin shows.
   Shared: shirt() = body, sleeves, hem · cuff · collar · front (placket with buttons) · yoke · edge (a dark line beside a piece, so white on white can be read) · btn (a light button) */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,hyp=Math.hypot,{torR,TX,TZ,ss,mix,cl}=CLO.m,num=v=>typeof v==='function'?v:()=>v;
const RX=-.036,RZ=-.060,ring=(a,r)=>{/* from the middle of his trunk at angle a to a ring of radius r round (RX,RZ) */const x=RX-TX,z=RZ-TZ,d=x*S(a)+z*C(a);return d+Math.sqrt(mx(1e-5,r*r-(x*x+z*z)+d*d));};
const NECK=(e,o={})=>{const r=o.r??.080,lo=o.lo??.535,hi=o.hi??.606,q=num(e);return(y,a)=>{const b=q(mn(y,.56),a);if(y<=lo)return b;const t=cl((y-lo)/(hi-lo)),A=torR(lo,a)+q(lo,a),E=ring(a,r),k=mix(t,t*t*(1.6-.6*t),ss(.02,.06,A-E));return mix(torR(y,a)+b,mix(A,E,k),ss(0,.25,t))-torR(y,a);};};
/* a dark line along a piece laid on the cloth */
const line=(K,L,s,c,h=.0010,w=.0011)=>K.band(L,[[s+w,h],[s-w,h]],K.fab('stitch',c,{s:1000,cr:0}),{ink:0,cr:80,uv:(x,y)=>[500,y/w-1]}),edge=(K,L,s,f,h,w)=>line(K,L,s,K.shade(f.c??f,-.42),h,w);
/* a button with four holes and its thread, a fifth of the corners of K.button */
const btn=(K,s,o={})=>{const r=o.r??.0084,f=o.f||K.fab(o.kind||'smooth',o.c||'#f4ecd8',{cr:0}),th=o.th??r*.42,h=o.h??.0012;K.on(s,()=>{K.along([0,0,0],[0,0,1],()=>K.lathe(o.dome?[[r,0],[r,th*.5],[r*.72,th*1.05]]:[[r,0],[r,th*.8],[r*.84,th],[r*.68,th*.62]],o.seg||9,f,{cr:34,dome:o.dome?.35:.01,ink:o.ink}));if(!o.dome&&o.holes!==0){const V=[],F=[],W=[],G=[],z=th*.66,q=r*.115;for(const[x,y]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const n=V.length,cx=x*r*.27,cy=y*r*.27;V.push([cx-q,cy-q,z],[cx+q,cy-q,z],[cx+q,cy+q,z],[cx-q,cy+q,z]);F.push([n,n+1,n+2,n+3]);}for(const y of[1,-1]){const n=W.length,k=r*.055;W.push([-r*.27,y*r*.27-k,z+.0005],[r*.27,y*r*.27-k,z+.0005],[r*.27,y*r*.27+k,z+.0005],[-r*.27,y*r*.27+k,z+.0005]);G.push([n,n+1,n+2,n+3]);}K.raw(V,F,K.fab('seam','#2a1d16',{cr:0}),{ink:0});K.raw(W,G,K.fab('seam',o.tc??K.stc??'#f2e6c8',{cr:0}),{ink:0});}},h);};
/* a flat shape too big for CLO.flat.fan: rings from its middle out, so it follows the round of his back. P its outline */
const blob=(K,q,P,f,h,nr=3)=>{const n=P.length,V=[K.laid(q,0,0,h).p],U=[[0,0]],F=[];let cx=0,cy=0;for(const p of P){cx+=p[0]/n;cy+=p[1]/n;}V[0]=K.laid(q,cx,cy,h).p;U[0]=[cx,cy];for(let j=1;j<=nr;j++)for(const p of P){const x=mix(cx,p[0],j/nr),y=mix(cy,p[1],j/nr);V.push(K.laid(q,x,y,h).p);U.push([x,y]);}let A=0;P.forEach((a,i)=>{const b=P[(i+1)%n];A+=a[0]*b[1]-a[1]*b[0];});for(let i=0;i<n;i++){const k=(i+1)%n;F.push([0,1+i,1+k]);for(let j=1;j<nr;j++){const a=1+(j-1)*n,b=a+n;F.push([a+i,b+i,b+k,a+k]);}}if(A<0)for(const t of F)t.reverse();K.raw(V,F,f,{cr:60,ink:0,uv:(p,i)=>U[i]});};
/* a spot whose measures are k times as big, turned by g */const big=(q,k,g=0)=>({...q,e1:q.e1.map((v,i)=>(v*C(g)-q.e2[i]*S(g))*k),e2:q.e2.map((v,i)=>(v*C(g)+q.e1[i]*S(g))*k)});
const round=(x,y,r,n=18)=>[...Array(n)].map((_,i)=>[x+S(i/n*TAU)*r,y+C(i/n*TAU)*r]);
/* a collar on that ring. It stands (st high), turns over and lies down on the shoulders. w how far it falls, pt how much further at the two points, pw how wide those are (part of the length), sp how far the points are pulled apart; gap half the opening at the throat (angle), roll how thick the fold is, h how high it lies; u goes 0..1 from his left of the opening round behind to his right */
const collar=(K,f,o={})=>{const r0=o.r??.0815,st=o.st??.018,yb=o.y??.600,gp=o.gap??.05,W=o.w??.040,pt=o.pt??.036,sp=o.sp??.26,pw=o.pw??.11,h=o.h??.0085,ro=o.roll??.0050,nu=o.nu||30,nv=o.nv||8,vs=.25,vr=.50,dip=o.dip??.004,le=o.lean||0,pf=o.pf||(u=>ss(pw,0,mn(u,1-u))),us=u=>{const t=u*2-1,k=ab(t);return .5+.5*Math.sign(t)*mix(k,1-Math.pow(1-k,1.7),.75);},wd=u=>num(o.wf||1)(u)*W+pt*pf(u);
 const P=(u,v,k=0)=>{const e=mn(u,1-u),sg=u<.5?1:-1,a0=gp+(TAU-2*gp)*u,Y=yb-dip*C(a0)+(o.bk||0)*(1-C(a0))/2+st;
  if(v<=vs){const t=v/vs,r=r0+le*t;return[RX+S(a0)*r,mix(yb-dip*C(a0)-.004,Y,t),RZ+C(a0)*r];}
  if(v<vr){/* the fold */const t=(v-vs)/(vr-vs)*PI,r=r0+le+ro*(1-C(t));return[RX+S(a0)*r,Y+S(t)*ro*1.15,RZ+C(a0)*r];}
  /* down over the cloth: along the slope of the shoulder, at least h above it */const t=(v-vr)/(1-vr),r1=r0+le+2*ro,s=t*wd(u),a=a0+sg*sp*pf(u)*t;const q=[RX+S(a)*(r1+s*.62),Y-s*.62-.002*t,RZ+C(a)*(r1+s*.62)];
  const g=K.proj(q,0,3),d=(q[0]-g.p[0])*g.n[0]+(q[1]-g.p[1])*g.n[1]+(q[2]-g.p[2])*g.n[2],want=h+k+(o.lift||0)*S(PI*mn(1,t*1.1))*.6,z=mix(mx(d,want),want,ss(0,.55,t));return g.p.map((x,i)=>x+g.n[i]*z);};
 const th=o.th??.0042;K.sheet(P,nu,nv,f,{us,th,from:q=>[RX,q[1]-.02,RZ],cr:55,lin:o.lin,rim:o.rim||K.fab(o.rk||'cotton',K.shade(f.c,o.rs??-.30),{cr:0}),uvs:(u,v)=>[(us(u)-.5)*.50,-v*.075],...o.d});
 /* what closes it at the throat, with the top button */if(o.tab!==0){const q=(u,v)=>{const a=(u-.5)*.30,r=r0-.0034;return[RX+S(a)*r,yb-dip-.012+(st+.012)*v,RZ+C(a)*r];};K.sheet(q,4,2,o.tf||f,{th:.002,from:p=>[RX,p[1],RZ],inn:0,sh:()=>.80,ink:0});}
 if(o.stc!==undefined)for(let k=0;k<(o.sn||1);k++){const L=[],ei=(o.ei??.0048)+k*.0045,n=40,vk=.012+k*.009;for(let i=0;i<=n;i++){const u=mix(vk,1-vk,us(i/n));L.push(P(u,1-(1-vr)*ei/wd(u),.0006));}const e0=[],e1=[];for(let i=0;i<4;i++){const v=mix(vr+.10,.88,i/3);e0.push(P(vk,v,.0006));e1.push(P(1-vk,v,.0006));}K.thread([...e0,...L,...e1.reverse()],{c:o.stc,d:o.sd});}
 return P;};
/* a spot on a collar for K.on / btn: P = what collar() gave back */
const colSpot=(P,u,v)=>{const e=.012,a=P(u-e,v),b=P(u+e,v),c=P(u,v-.03),d=P(u,v+.03),nz=x=>{const l=hyp(...x)||1;return x.map(q=>q/l);},e2=nz(c.map((q,i)=>q-d[i]));let e1=nz(b.map((q,i)=>q-a[i])),n=nz([e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]);e1=[e2[1]*n[2]-e2[2]*n[1],e2[2]*n[0]-e2[0]*n[2],e2[0]*n[1]-e2[1]*n[0]];return{p:P(u,v),n,e1,e2};};
/* a stand-up band on the ring: h high, gap (angle), wing: the front corners turned down */
const stand=(K,f,o={})=>{const h=o.h??.024,g=o.gap??.05,r=o.r??.0815,yb=o.y??.597,le=o.lean??.003,rc=o.rc??.10,P=(u,v,k=0)=>{const a=g+(TAU-2*g)*u,e=mn(u,1-u),H=h*(rc?1-.45*Math.pow(ss(rc,0,e),2):1),R=r+k+le*v+.0016*S(PI*v);return[RX+S(a)*R,yb-.004*C(a)+H*v,RZ+C(a)*R];};K.sheet(P,o.nu||30,o.nv||3,f,{th:.0048,from:q=>[RX,q[1],RZ],lin:o.lin,rim:o.rim||K.fab('cotton',K.shade(f.c,-.30),{cr:0}),uvs:(u,v)=>[(u-.5)*.5,v*h],closed:o.closed});if(o.stc!==undefined)for(const v of o.sv||[.16,.84])K.thread([...Array(37)].map((_,i)=>P(mix(.008,.992,i/36),v,.0008)),{c:o.stc});return P;};
/* a band of another fabric round both sleeves from t0 to t1 (clean at the armpit: only what is near the arm) */
const slBand=(K,f,t0,t1,off=.0012)=>{const A=CLO.m.toArm;K.panel(f,[(x,y,z)=>(A(x,y,z)[0]-t0)*K.AL,(x,y,z)=>{const q=A(x,y,z);return hyp(q[1],q[2])>.072?-.01:(t1-q[0])*K.AL;}],{off,edge:0,ink:0,sleeve:1});};
/* a knitted ring round the neck: h high, th thick, roll>0: a rolled collar that falls that far over itself */
const neckRib=(K,f,o={})=>{const h=o.h??.021,t=o.th??.0062,r=o.r??.0800,y0=o.y??.594,rl=o.roll||0,le=o.lean||0,pf=rl?[[-t*.4,-.004],[-t*.3,h],[t*.5,h+t*.95],[t*1.9,h+t*.75],[t*2.7,h-t*.6],[t*2.9,h-rl*.5],[t*2.7,h-rl+t*.4],[t*2.0,h-rl-t*.2],[t*1.2,h-rl+t*.3]]:[[t*1.05,-.003],[t*1.15,h*.45],[t*.95,h*.86],[t*.35,h*1.04],[-t*.45,h*.98],[-t*.7,h*.7],[-t*.6,-.002]],m=pf.length-1;
 K.sheet((u,v)=>{const a=u*TAU-PI,k=v*m,j=mn(m-1,k|0),q=k-j,R=mix(pf[j][0],pf[j+1][0],q),Y=mix(pf[j][1],pf[j+1][1],q),w=o.wob?o.wob*S(a*3+1)*S(a*5):0;return[RX+S(a)*(r+R+le*Y/h+w),y0-.0035*C(a)+Y+w,RZ+C(a)*(r+R+le*Y/h+w)];},o.nu||34,m,f,{closed:1,inn:0,th:.0006,from:q=>{const a=Math.atan2(q[0]-RX,q[2]-RZ),d=r+t*(rl?1.2:.2);return[RX+S(a)*d,y0+h*(rl?.5:.4),RZ+C(a)*d];},cr:80,uvs:(u,v)=>[u*TAU*.088,v*(rl?h+rl+.01:h*2)],...o.d});};
/* ribbed ends for knitwear: w wide, tighter than the cloth above it */
const ribEnd=(K,L,f,o={})=>{const w=o.w??.022,h=o.h??.0030,g=o.g??.003;for(const l of L)K.band(l,[[g+.001,-.006],[-w*.5,-.0066],[-w+.001,-.0056],[-w-.0006,-.0012],[-w+.002,h*.5],[-w*.5,h],[-.0005,h*.7],[g,-.0008]],f,{uv:(x,y)=>[x,y],cr:70,bend:o.bend??-2});};
/* a cuff laid round the end of a sleeve: w wide, b buttons, opening at q (0 outside, + forward) */
const cuff=(K,l,sd,t1,f,o={})=>{const w=o.w??.034,h=o.h??.0040,q=o.q??.75,nb=o.b??1;K.band(l,[[.005,-.0062],[-.0024,-.0045],[-.0022,h*.8],[w-.002,h+.0005],[w+.0008,-.0006]],f,{cr:60});edge(K,l,w+.0018,f);if(o.stc!==null)for(const s of[.0035,w-.0050])K.stitch(l,{s,h:h+.0011,c:o.stc});
 const T=w/K.AL;if(o.slit!==0){const a=K.armline(sd,q,t1-T-.115,t1-T+.01);K.band(a,[[.0052,.0002],[.0046,.0026],[-.0046,.0026],[-.0052,.0002]],o.sf||f,{ink:0});for(const s of[-1,1])edge(K,a,s*.0058,o.sf||f);}
 edge(K,K.armline(sd,q-.24,t1-.008,t1-T+.004),0,f,h+.0010);for(let i=0;i<nb;i++){const s=K.armSpot(sd,t1-T*(nb>1?.26+.48*i:.52),q+.02);o.link?o.link(s,h):btn(K,s,{r:.0074,h:h+.0005,c:o.bc,...o.btn});}};
/* the button strip down the front with its buttons. w half its width */
const front=(K,y0,y1,f,o={})=>{const w=o.w??.0130,h=o.h??.0032,p=K.placket(y0,y1,f,{w,h,n:o.n??6,x:o.x,stc:o.stc,holes:0,btn:0,k0:o.k0??.09,k1:o.k1??.955});for(const s of[-1,1])edge(K,p.L,s*(w+.0007),f);for(const q of p.at){if(o.hole!==0)K.on(q,()=>{const V=[[-.0009,-.0125,0],[.0009,-.0125,0],[.0009,.0125,0],[-.0009,.0125,0]];K.raw(V,[[0,1,2,3]],K.fab('seam',K.shade(f.c,-.45),{cr:0}),{ink:0});},h+.0007);o.btn?.f0?o.btn.f0(q,h):btn(K,q,{h,c:o.bc,...o.btn});}return p;};
/* the yoke: a piece laid over the shoulders behind, down to y, with a box pleat and a loop in the middle */
const yoke=(K,f,o={})=>{const y=o.y??.537,a=o.a??.80,L=K.hline(q=>y+(o.pt||0)*ab(q-PI)-.0,PI-a,PI+a);edge(K,L,0,f);K.stitch(L,{s:.0036,c:o.stc,h:.0008});K.stitch(L,{s:-.0036,c:o.stc,h:.0008});if(o.pleat!==0){for(const x of[-1,1]){const l=K.vline(PI+x*.105,y-.004,y-.105);edge(K,l,0,f);}K.band(K.line(K.spot(y,PI),[[-.007,0],[.007,0]],{step:.004}),[[.0032,.0004],[.0028,.0034],[-.0028,.0034],[-.0032,.0004]],o.lf||f,{ink:0});}};
const pocket=(K,q,w,h,f,o={})=>{K.pocket(q,w,h,f,{stc:K.stc,...o});const p=(o.pt??.18)*w*.5,x=w/2+.0006,y=h/2;edge(K,K.line(q,[[-x,y],[-x,-y],[0,-y-p-.0006],[x,-y],[x,y],[-x,y]],{step:.007}),0,f,.0006);};
/* the front of a shirt that shows in an open neck: drawn before the garment over it. y0 how far down, w half as wide as it is (angle) */
const inner=(K,f,o={})=>{const y0=o.y0??.40,w=o.w??1.05;K.cloth({top:{ease:NECK(o.ease??.0075,{r:.0775})},folds:0,y0,y1:.612,h:.0150});K.panel(f,[(x,y,z)=>y-y0,(x,y,z)=>.606-y,(x,y,z)=>w-ab(Math.atan2(x-TX,z-TZ))],{sh:(x,y,z)=>1-.35*ss(.02,.10,ab(x-TX))});if(o.n!==0)front(K,y0+.004,.592,f,{n:o.n??4,w:.0115,stc:o.stc,btn:o.btn,hole:o.hole,k0:.42});};
/* a necktie on that shirt: knot and blade, down to y0 */
const tie=(K,f,o={})=>{const y1=.585,y0=o.y0??.44,q=K.spot((y0+y1)/2,.01),H=(y1-y0)/2;K.patch(q,v=>[-(.0225-.0125*v),.0225-.0125*v,-H+2*H*v],f,{nu:4,nv:9,th:.0036,off:.0044,puff:.0028});K.at(RX+.004,.594,RZ+.0885,()=>K.raw([[-.0145,.013,.002],[.0145,.013,.002],[.0085,-.0155,.004],[-.0085,-.0155,.004],[-.0125,.012,.011],[.0125,.012,.011],[.0070,-.0135,.012],[-.0070,-.0135,.012]],[[4,7,6,5],[0,1,5,4],[1,2,6,5].reverse(),[2,3,7,6].reverse(),[3,0,4,7].reverse()].map(t=>[...t].reverse()),f,{cr:60,uv:p=>[p[0]*.7+p[1]*.7,p[1]*.7-p[0]*.7]}),-.10);};
/* a turned hem with fewer corners than K.hem */
const hem=(K,L,f,o={})=>{const w=o.w??.010,h=o.h??.0016;for(const l of L){K.band(l,[[w*.8,-.0050],[-.0014,-.0034],[-.0010,h],[w*.97,h],[w+.0005,-.0006]],f,{cr:60});if(o.st!==0)K.stitch(l,{s:w*.72,h:h+.0004,c:o.stc,n:o.n});}};
/* a shirt's body with its sleeves. o: f, sf (sleeves), t1 where they end, sw, y0 hem, ease, nk (NECK options), lk/lp kind and pattern inside */
/* how much each corner goes with the arm. The kit's own answer tears body and sleeve at the armpits when the arms go up: here a sleeve follows its arm from the shoulder on, the body gives a little round the seam and stays where it is below. Whatever is laid on them belongs to the nearer one */
const calm=K=>{if(K.calm)return;K.calm=1;const P=K.panel,B=K.band,D=K.done,R=[],LN=new Map(),{toArm,X0}=CLO.m,far=(x,y,z)=>hyp(x-TX,z-TZ)-torR(mx(.3,y),Math.atan2(x-TX,z-TZ)),near=(x,y,z,r)=>far(x,y,z)-(r-.031)>-.004;K.panel=(f,c,o)=>{const a=K.count()[0],r=P(f,c,o),v=o&&o.sleeve?1:0;R.push([a,K.count()[0],v]);for(const q of r||[])for(const l of q||[])LN.set(l,v);return r;};
 /* hems, stitches, cords: all of one line goes with sleeve or body */K.band=(l,...q)=>{const a=K.count()[0],r=B(l,...q);let v=LN.get(l);if(v===undefined){v=0;for(const{p:[x,y,z]}of l){const g=toArm(x,y,z);v+=g[0]>0&&near(x,y,z,hyp(g[1],g[2]))?1:-1;}v=v>0?1:0;}R.push([a,K.count()[0],v]);return r;};
 K.done=()=>{const g=D(),A=g.g.attributes,p=A.position.array,w=A.aCf,pt=A.aPart.array,n=pt.length,k=new Int8Array(n).fill(-1);for(const[a,b,s]of R)k.fill(s,a,b);
  for(let i=0;i<n;i++){if(pt[i])continue;const x=p[i*3],y=p[i*3+1],z=p[i*3+2],q=toArm(x,y,z),t=q[0],r=hyp(q[1],q[2]);if(t<=0||r>.17||t>1.7){w.setW(i,0);continue;}let s=k[i];const e=ss(.021,.050,far(x,y,z));if(s<0)s=near(x,y,z,r)?1:0;
   w.setW(i,ss(0,.26,t)*ss(.060,.082,ab(x-X0))*(s?mix(e,1,ss(.22,.46,t)):e*ss(.30,.20,t)*ss(.11,.06,r)));}return g;};};
const shirt=(K,o)=>{calm(K);const t1=o.t1??.91,lng=t1>.7,cw=(o.cw??.034)/K.AL,sw=o.sw||(lng?t=>.0125+.0105*ss(.10,.40,t)-.0135*ss(t1-cw-.17,t1-cw+.02,t):t=>.017+.010*ss(.05,t1,t)),y0=o.y0||(a=>.268+.026*Math.pow(S(a),2)-.004*ss(.2,-1,C(a))),n0=K.C.neck;if(!o.nlin)K.C.neck=q=>K.seamCut(n0(q));
 const ao=(x,y,z)=>{const d=hyp(x-RX,z-RZ);return 1-(o.ao??.30)*ss(.150,.100,d)*ss(.545,.570,y);};
 const R=K.top({fab:o.f,sfab:o.sf,ease:NECK(o.ease||((y,a)=>.0145+.006*ss(.42,.29,y)+.003*C(a)*ss(.50,.36,y)),o.nk),y0,neck:o.neck||{f:.596,b:.606},t1,sw,arm:o.arm??.12,lining:o.lf||K.fab(o.lk||'cotton',K.shade(o.f.c,-.14),{...o.lp,cr:0}),lind:.022,folds:o.folds||{pit:1.2,waist:.7,elbow:lng?1.4:0,all:.8,wy:.285},open:o.open,sh:o.sh?(x,y,z)=>ao(x,y,z)*o.sh(x,y,z):ao,h:o.h||.0138,clip:o.clip,sclip:o.sclip,seam:false});
 for(const l of R.arm){edge(K,l,.0003,o.f);if(o.stc!==null)K.stitch(l,{s:.0042,c:o.stc,h:.0008});}
 if(o.hem!==0)hem(K,R.hem,o.f,{w:o.hw,stc:o.stc});
 return R;};
const SC={arm:.90,y0:.300,y1:.617};/* what a shirt covers */
/* ================= button-up shirt ================= */
CLO.add({id:'shirt',n:'Button-up shirt',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'white',n:'White',c:['#f5f2ea','#cfc3a8'],tuck:1,cover:{y0:.302}},
  {id:'oxford',n:'Oxford',c:['#a3bfe0','#f8f5ec']},
  {id:'banker',n:'Pinstripe',c:['#e3ecf4','#31507f','#fbf9f3','#d9b45a'],tuck:1,cover:{y0:.302}},
  {id:'denim',n:'Denim',c:['#5b7ba6','#e0a04a','#c9803f']},
  {id:'linen',n:'Stand-up collar',c:['#e3d2ab','#7a5230']},
  {id:'check',n:'Checked',c:['#f6efdd','#b7322c','#f6efdd','#8a5a34']},
  {id:'dress',n:'Dress shirt',c:['#fbf9f4','#1d1c22'],tuck:1,cover:{y0:.302}}],
 draw(K,s,c){const id=s.id,k={denim:'denim',linen:'canvas',oxford:'canvas'}[id]||'cotton',pt=id==='banker'?{pat:'pin',s:.0135,k:1.1,c2:c[1]}:id==='check'?{pat:'gingham',s:.0225,c2:c[1]}:{},f=K.fab(k,c[0],{cr:id==='linen'?.75:.45,sc:id==='denim'?.75:id==='oxford'?.5:.72,w:id==='denim'?.35:0,...pt}),wh=id==='banker'?K.fab('cotton',c[2],{cr:.2,sc:.72}):f,pl=id==='check'?K.fab('cotton',c[0],{cr:.2,...pt,a:PI/4}):f;
  K.stc=id==='denim'?c[1]:id==='dress'?K.shade(c[0],-.16):id==='check'?'#fff8e8':K.shade(c[0],-.28);
  const gold=id==='banker'||id==='denim'?K.fab('metal',id==='denim'?c[2]:c[3],{cr:0}):null,stud=id==='dress'?{f:K.fab('patent',c[1],{cr:0}),dome:1,r:.0074}:null,bo=id==='denim'?{f:gold,dome:1,r:.0078}:id==='linen'?{kind:'wood',c:c[1],r:.0096}:stud||{c:id==='check'||id==='banker'?c[2]:c[1]},P={};
  const R=shirt(K,{f,lk:k,lp:pt,y0:s.tuck?.288:null}),link=(q,h)=>K.on(q,()=>{K.along([0,0,0],[0,0,1],()=>K.lathe([[.0085,0],[.0092,.0018],[.0078,.0036],[.0060,.0028]],12,id==='dress'?stud.f:gold,{dome:.2}));},h);
  R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.91,wh,{sf:f,btn:bo,b:id==='white'||id==='check'?2:1,w:id==='banker'||id==='dress'?.041:.034,...(id==='banker'||id==='dress'?{link}:{})}));
  if(id==='linen'){front(K,.418,.592,f,{n:4,w:.0165,stc:K.stc,btn:bo,k0:.14,k1:.92});/* the end of the half placket: a square with a cross */const q=K.spot(.424,0);K.stitch(K.line(q,[[-.012,-.004],[.012,.012]]),{h:.0046});K.stitch(K.line(q,[[-.012,.012],[.012,-.004]]),{h:.0046});}
  else if(id==='dress'){/* a stiff front in narrow pleats, studs down its middle */const pf=K.fab('cotton',K.shade(c[0],.0),{cr:0,sc:.6});for(const m of[-1,1])for(let i=0;i<5;i++){const x=.0125+i*.0098,L=K.line(K.spot(.466,0),[[m*x,-.112+.022*Math.pow(i/4,2)],[m*x,.112-.004*i]],{step:.012});K.band(L,[[-.0052*m,.0006],[-.0046*m,.0050-i*.0003],[.0052*m,.0022]],pf,{ink:0,cr:20,ends:0});line(K,L,-.0054*m,K.shade(c[0],-.30),.0012,.0008);}
   front(K,.292,.592,f,{n:5,w:.0105,h:.0050,stc:undefined,btn:{...stud},k0:.30,k1:.90,hole:0});}
  else front(K,s.tuck?.292:.276,.592,pl,{n:s.tuck?6:7,stc:K.stc,btn:bo});
  if(id==='linen')stand(K,f,{stc:K.stc,h:.027});
  else if(id==='dress'){stand(K,f,{h:.026,gap:.09,rc:0});for(const m of[-1,1]){/* its two wings */const q=(u,v)=>{const a=m*(.10+.62*u),y=.6165-.021*v*(1-u),r=.0855+.003+.012*v*(1-u);return[RX+S(a)*r,y,RZ+C(a)*r];};K.sheet(q,6,3,f,{th:.0030,from:p=>[RX,p[1],RZ],rim:K.fab('cotton',K.shade(c[0],-.3),{cr:0})});}bow(K,K.fab('satin',c[1],{cr:.2}),{});}
  else{const g=collar(K,id==='banker'?wh:f,{stc:K.stc,...(id==='oxford'?{lift:.012,sp:.08,pt:.038}:id==='banker'?{sp:.52,pt:.026,w:.042}:id==='denim'?{sn:2,pt:.038,w:.043}:{})});if(id==='oxford')for(const u of[.030,.970])btn(K,colSpot(g,u,.86),{r:.0058,c:c[1],h:.0008});}
  yoke(K,f,{pt:id==='denim'?.022:0,pleat:id==='denim'||id==='dress'?0:1});
  if(id==='denim')for(const m of[-1,1])pocket(K,K.spot(.468,m*.66),.046,.050,f,{flap:{btn:0}}),btn(K,K.spot(.476,m*.66),{f:gold,dome:1,r:.0058,h:.0072});
  else if(id==='check'){pocket(K,K.spot(.462,.62),.048,.048,pl);const lt=K.fab('suede',c[3],{cr:.3});for(const sd of[-1,1]){const q=K.armSpot(sd,.60,-2.1),n=9;K.patch(q,v=>{const w=.021*Math.sqrt(mx(.02,1-Math.pow(v*2-1,2)*.96));return[-w,w,-.030+.060*v];},lt,{nu:5,nv:n,th:.0026,off:.0004,stc:K.shade(c[3],.45),top:1});}}
  else if(id==='linen'){for(const m of[-1,1])pocket(K,K.spot(.345,m*.80),.052,.052,f);}
  else if(id==='white'||id==='oxford')pocket(K,K.spot(.462,.62),.046,.046,f);
 }});
/* a bow tie on the ring's front */
function bow(K,f,o){const y=o.y??.597,z=RZ+(o.r??.0815)+.010,w=o.w??.052,hh=o.h??.021,x0=RX+.004;K.at(x0,y,z,()=>{for(const m of[-1,1])K.sheet((u,v)=>{const b=v*TAU,t=u,H=mix(.0075,hh,ss(.05,.85,t))*(1-.10*ss(.85,1,t)),T=.0065+.0055*S(PI*mn(1,t*1.05));return[m*(.004+w*t-.005*ss(.8,1,t)*C(b*2)),S(b)*H+.0016*S(b*3)*(1-t)*1,C(b)*T-.020*t*t+.0012*C(b*5)*(1-t)];},8,14,f,{th:.001,inn:0,from:q=>[q[0],0,-.020*Math.pow((ab(q[0])-.004)/w,2)],cr:70,uvs:(u,v)=>[u*.06,v*.08]});K.raw(...CLO.ball(.0100,12,8,()=>1),f,{cr:70});for(const m of[-1,1])K.at(m*.0036,0,.0095,()=>K.box(.0008,.012,.0008,K.fab('seam',K.shade(f.c,-.5),{cr:0}),{ink:0,ch:0}));},-.12);}
/* ================= short-sleeved shirt ================= */
CLO.add({id:'camp',n:'Short-sleeved shirt',slot:'top',cat:'tops',cover:{arm:.47,y0:.300,y1:.617},
 styles:[{id:'plain',n:'Plain',c:['#e9c9a4','#f7efe0']},
  {id:'palms',n:'Palm leaves',c:['#1f5d63','#e9a23c','#8fc7a4','#f3ead2']},
  {id:'flowers',n:'Big flowers',c:['#c8382f','#fbf1dc','#f0b63c','#f6ead0']},
  {id:'bowling',n:'Bowling',c:['#f3ead6','#23324f','#c23a34','#e8b43c']},
  {id:'plaid',n:'Plaid',c:['#e8ddc0','#4f8a7c','#c8503a','#f6f0e0']},
  {id:'waves',n:'Waves and sun',c:['#f6e9cf','#2f7fa0','#e8743c','#f0b63c']},
  {id:'lace',n:'Embroidered',c:['#fbf6ea','#2f5a8c','#c8382f','#5a8a4a']}],
 draw(K,s,c){const id=s.id,pt={palms:{pat:'palms',s:.082,c2:c[2],c3:c[1]},flowers:{pat:'flowers',s:.080,k:.62,c2:c[1],c3:c[2]},plaid:{pat:'tartan',s:.058,c2:c[1],c3:c[2]}}[id]||{},f=K.fab(id==='palms'||id==='flowers'?'satin':id==='lace'||id==='plain'?'canvas':'cotton',c[0],{cr:.55,sc:id==='plain'||id==='lace'?.6:.72,...pt}),bow2=id==='bowling',co=bow2?K.fab('cotton',c[1],{cr:.2,sc:.72}):f,P9=mx;
  K.stc=bow2?K.shade(c[0],-.3):id==='plain'||id==='lace'||id==='waves'?K.shade(c[0],-.26):K.shade(c[0],id==='plaid'?-.35:.35);
  const R=shirt(K,{f,t1:.54,lk:'cotton',y0:a=>.276+.004*C(2*a),ease:(y,a)=>.018+.010*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:t=>.019+.015*ss(.05,.54,t),folds:{pit:1.2,waist:.5,elbow:0,all:1,wy:.29}});
  /* wide turned-up sleeve ends */for(const l of R.cuffs){K.band(l,[[.006,-.0060],[-.0022,-.0042],[-.0024,.0030],[.0190,.0046],[.0212,-.0006]],co,{cr:60});edge(K,l,.0222,f);if(!bow2)K.stitch(l,{s:.0168,h:.0054});}
  const bs=id==='palms'?{kind:'wood',c:'#a8713c'}:id==='flowers'?{c:c[3]}:{c:bow2?c[2]:id==='plaid'?c[3]:id==='waves'?c[2]:c[1]};
  front(K,.284,.553,bow2?co:f,{n:5,w:bow2?.0190:.0125,stc:bow2?undefined:K.stc,btn:bs,k0:.10,k1:.94});
  campCollar(K,co,{stc:bow2?K.shade(c[1],.35):K.stc,ff:f,seam:f});
  yoke(K,f,{pleat:0});
  if(id==='plain'||id==='palms'||id==='plaid')pocket(K,K.spot(.446,.55),.046,.048,f);
  if(id==='palms'||id==='flowers')edge(K,K.vline(PI,.531,.292),0,f);
  if(id==='plain'){/* two rows of small tucks down his chest */for(const m of[-1,1])for(let i=0;i<3;i++){const L=K.line(K.spot(.43,0),[[m*(.030+i*.0068),-.142],[m*(.030+i*.0068),.092-i*.004]],{step:.014});K.band(L,[[-.0028,.0004],[-.0016,.0030],[.0028,.0004]],f,{ink:0,cr:20,ends:0});line(K,L,m*.0032,K.shade(c[0],-.34),.0009,.0007);}}
  if(bow2){/* side panels, a ball and pins on his chest, stars behind */const pin=K.fab('felt',c[0],{cr:0}),rd=K.fab('felt',c[2],{cr:0}),dk=K.fab('felt',c[1],{cr:0}),ye=K.fab('felt',c[3],{cr:0}),q=K.spot(.470,.66),b=K.spot(.432,PI);
   const pn=(q,x,y,k,h,r=0)=>{const P=[];for(const m of[1,-1]){const T=[[0,-1],[.20,-1],[.30,-.62],[.33,-.30],[.24,.05],[.13,.30],[.12,.42],[.19,.62],[.17,.84],[.06,.97]];(m>0?T:[...T].reverse()).forEach(([a,b])=>{if(m<0&&(b===-1&&a===0))return;const X=a*m*k,Y=b*k;P.push([x+X*C(r)-Y*S(r),y+X*S(r)+Y*C(r)]);});}CLO.flat.fan(K,q,P,pin,h);/* its red rings */for(const v of[.36,.46])line(K,K.line(q,[[x+(-.13*k)*C(r)-v*k*S(r),y+(-.13*k)*S(r)+v*k*C(r)],[x+.13*k*C(r)-v*k*S(r),y+.13*k*S(r)+v*k*C(r)]],{step:.004}),0,c[2],h+.0007,k*.030);},
   disc=(q,x,y,r,f,h,n=14)=>(r>.02?blob:CLO.flat.fan)(K,q,round(x,y,r,n),f,h);
   disc(b,0,0,.062,dk,.0018,24);disc(b,0,0,.054,ye,.0032,24);pn(b,-.022,.008,.040,.0050,.30);pn(b,.022,.008,.040,.0050,-.30);pn(b,0,.010,.046,.0062);disc(b,.004,-.024,.024,rd,.0080,18);for(const[x,y]of[[-.004,-.015],[.004,-.013],[.002,-.021]])disc(b,x+.002,y,.0026,dk,.0090,6);
   disc(q,0,0,.020,rd,.0020);for(const[x,y]of[[-.005,.008],[.003,.010],[.000,.002]])disc(q,x,y,.0026,dk,.0030,6);
   for(const m of[-1,1]){const L=K.line(K.spot(.43,m*.0),[[m*.047,-.146],[m*.047,.070]],{step:.013});K.band(L,[[.0062,.0004],[.0056,.0022],[-.0056,.0022],[-.0062,.0004]],K.fab('cotton',c[2],{cr:.1,sc:.72}),{ink:0});}}
  if(id==='waves'){/* waves round the hem, a sun rising out of them on his back and front */const fl=(q,P,f,h)=>CLO.flat.fan(K,q,P,f,h),su=K.fab('cotton',c[3],{cr:0}),or=K.fab('cotton',c[2],{cr:0});
   for(const[a,r]of[[PI,.050],[-.72,.030]]){const q=K.spot(a===PI?.420:.385,a);for(let i=0;i<14;i++){const b=i/14*TAU,w=.12,r0=r*1.14,r1=r*(i&1?1.42:1.60);fl(q,[[S(b-w)*r0,C(b-w)*r0],[S(b)*r1,C(b)*r1],[S(b+w)*r0,C(b+w)*r0]],or,.0014);}blob(K,q,round(0,0,r,22),su,.0018,a===PI?4:3);}
   const top=(j,a)=>.345-j*.026+.0085*S(a*9+j*2.1)+.006*S(a*18+j*4.2+.8);['a','b'].forEach((_,j)=>{const w=K.fab('cotton',j?K.mix(c[1],c[0],.45):c[1],{cr:.2,sc:.72});K.panel(w,[(x,y,z)=>top(j,Math.atan2(x-TX,z-TZ))-y,(x,y,z)=>y-(j<1?top(j+1,Math.atan2(x-TX,z-TZ))-.006:.279)],{off:.0010+j*.0010,edge:0,ink:0,uvr:0});});/* foam on the crests */for(let j=0;j<2;j++)line(K,K.hline(a=>top(j,a)-.0045,-PI,PI),0,c[0],.0024+j*.001,.0016);}
  if(id==='lace'){/* bands of cross-stitched flowers down both sides of the front, on the sleeves */const sat=i=>K.fab('satin',c[i],{cr:0}),dia=(q,x,y,r,f,h)=>blob(K,q,[[x,y+r],[x+r*.8,y],[x,y-r],[x-r*.8,y]],f,h,1);
   for(const m of[-1,1]){const q=K.spot(.43,m*.42),L=K.line(q,[[0,-.140],[0,.080]],{step:.012});for(const e of[-.0165,.0165]){line(K,L,e,c[1],.0010,.0013);line(K,L,e*1.24,c[2],.0010,.0009);}for(let i=0;i<7;i++){const y=-.124+i*.0325;for(const[a,b]of[[0,.0062],[.0062,0],[0,-.0062],[-.0062,0]])dia(q,a,y+b,.0058,sat(i&1?1:2),.0014);dia(q,0,y,.0030,K.fab('satin',c[0],{cr:0}),.0026);if(i<6)for(const e of[-1,1])dia(q,e*.0062,y+.0162,.0040,sat(3),.0014);}}
   for(const l of R.cuffs){K.stitch(l,{s:.0055,h:.0056,c:c[1],w:.0018,d:.009});K.stitch(l,{s:.0110,h:.0060,c:c[2],w:.0014,d:.006});}}
 }});
/* a collar that lies open: the front falls back in two lapels from the first button, the collar runs on round behind */
function campCollar(K,f,o){const y0=o.y0??.556,g=K.fab(o.tk||'cotton',K.shade((o.seam||f).c,-.42),{cr:0});
 /* a V of shade and his skin's place under it: the inner side of the shirt */const vf=K.fab('cotton',K.shade((o.ff||f).c,-.42),{cr:0,sc:.72}),V=(u,v)=>{const w=.046*mn(1,v*1.25),x=(u*2-1)*w,y=mix(y0-.004,.6175,v);if(v>.7){const a=x/.080;return[RX+S(a)*.0788,y,RZ+C(a)*.0788];}return K.proj([TX+.004+x,y,TZ+ring(x/.07,.080)+.02],.0009,4).p;};K.sheet(V,6,5,o.vf||vf,{th:.0006,inn:0,ink:0,from:p=>[RX,p[1],RZ]});
 collar(K,f,{gap:.50,w:.046,pt:.024,sp:.02,pw:.09,st:.015,lean:.004,h:.0100,stc:o.stc,tab:0,...o.c});
 for(const m of[-1,1]){/* lapel: from the ring's front down to the button, folded outwards */const A=[.0405,.6055],B=[.0060,y0-.002];const P=(u,v)=>{const e=v,x=mix(A[0],B[0],u),y=mix(A[1],B[1],u),wd=.040*Math.pow(S(PI*mn(1,.16+.84*(1-u))*.5+.0),1.0)*(1-u*.92),q=K.proj([TX+.004+m*(x+wd*v*.96),y-wd*v*.42*(1-u*.3)-.004*v,TZ+ring(m*(x+wd*v)/.075,.080)+.02],0,4),h=.0030+.0065*S(PI*mn(1,v*1.05+.06))*(1-u*.75)+.0012*(1-u);return q.p.map((c,i)=>c+q.n[i]*h);};
  K.sheet(P,9,5,o.lf||f,{th:.0036,from:p=>{const r=K.proj(p,-.02,2);return r.p;},rim:g,cr:55,uvs:(u,v)=>[v*.04,-u*.06]});if(o.stc!==undefined){const L=[];for(let i=0;i<=12;i++)L.push(P(i/13,.88).map((c,j)=>c));K.thread(L,{h:.0006,c:o.stc});}}}
/* ================= jumper ================= */
CLO.add({id:'jumper',n:'Jumper',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Plain',c:['#7d8f6a']},
  {id:'cable',n:'Cable knit',c:['#efe5cd']},
  {id:'fairisle',n:'Fair Isle',c:['#2f4a5e','#f2e6c8','#c8503a','#d9a441']},
  {id:'stripes',n:'Striped',c:['#d8a13a','#7a3428']},
  {id:'planet',n:'Ringed planet',c:['#25304f','#e8a24a','#f4ead2','#c85a4a']},
  {id:'snow',n:'Snowflakes',c:['#a8322f','#fbf4e6','#2f4a3e']},
  {id:'patch',n:'Elbow patches',c:['#8a8f98','#6b4630','#c9ccd2']}],
 draw(K,s,c){const id=s.id,pt=id==='stripes'?{pat:'stripes',s:.044,k:.5,c2:c[1]}:id==='fairisle'?{pat:'none'}:{},kd=id==='cable'?'cable':id==='patch'?'tweed':'knit',f=K.fab(kd,c[0],{cr:0,sc:id==='cable'?1.05:id==='patch'?1.2:.82,...pt}),rbc=id==='stripes'||id==='planet'?c[id==='planet'?3:1]:id==='snow'?c[2]:id==='patch'?c[2]:c[0],rb=K.fab('rib',id==='cable'?K.shade(c[0],-.04):rbc,{sc:id==='cable'?1:.78,cr:.1}),th=id==='cable'?.006:0;
  const R=shirt(K,{f,t1:.86,lk:'knit',stc:null,hem:0,arm:id==='fairisle'?.03:.12,y0:a=>.306-.003*C(a),ease:(y,a)=>.020+th+.012*ss(.315,.36,y)*ss(.50,.40,y)+.003*C(a),sw:t=>.0165+th+.013*ss(.08,.40,t)*ss(.90,.66,t),folds:{pit:1.1,waist:.9,elbow:1.2,all:.9,wy:.31},nk:{r:.083},ao:.22,h:id==='cable'?.0142:null});
  ribEnd(K,R.hem,rb,{w:.030,h:.0042,bend:-1});ribEnd(K,R.cuffs,rb,{w:.024,h:.0036});neckRib(K,rb,{h:.023,th:id==='cable'?.0080:.0068});
  const stone=K.shade(f.c,-.4),at=(y,a)=>K.spot(y,a);
  if(id==='cable'){/* thick braids down the front and back, a honeycomb of crossings between them */const g=K.fab('cord',K.shade(c[0],.02),{cr:0,sc:1.15});for(const[a,n]of[[0,1],[.62,0],[-.62,0],[PI,1],[PI-.62,0],[PI+.62,0]]){const y0=.330,y1=ab(C(a))>.9?.575:.525,H=y1-y0,w=n?.0105:.0085,tw=n?4.5:6;for(const m of n?[0,TAU/3,2*TAU/3]:[0,PI]){const L=[],ns=n?30:26;for(let i=0;i<=ns;i++){const t=i/ns,p=t*tw*PI+m,x=n?S(p)*w:S(p)*w*.8,z=n?C(2*p)*.0030:C(p)*.0030,q=K.laid(K.spot(y0+H*t,a),x,0,.0024+z);L.push(q.p);}K.tube(L,n?.0056:.0052,5,g,{n:ns,ink:0});}
    for(const e of[-1,1])line(K,K.vline(a+e*(n?.170:.135),y0,y1),0,stone,.0012,.0011);}}
  if(id==='fairisle'){/* bands of pattern round the shoulders, one more above the hem and on the cuffs */const bd=(g,o)=>K.panel(g,o.cl,{off:.0011,edge:0,ink:0,sleeve:o.sl,...(o.sl?{}:{uvr:0})}),F2=K.fab('knit',c[0],{cr:.2,sc:.82,pat:'fairisle',s:.072,c2:c[1],c3:c[2]}),F3=K.fab('knit',c[1],{cr:.2,sc:.82,pat:'fairisle',s:.060,c2:c[2],c3:c[3]});
   const near=(x,y,z)=>.62-y;bd(F2,{cl:[(x,y,z)=>y-.488,(x,y,z)=>.603-y,K.C.noarm(.03)]});bd(F2,{sl:1,cl:[K.C.isarm(.03),(x,y,z)=>y-.488,(x,y,z)=>.603-y]});bd(F3,{cl:[(x,y,z)=>y-.322,(x,y,z)=>.366-y,K.C.noarm(.12)]});for(const[y,q]of[[.488,1],[.322,0],[.366,0]]){const L=K.hline(y,-PI,PI);if(!q)line(K,L,0,c[3],.0022,.0014);}
   slBand(K,F3,.60,.79);}
  if(id==='planet'){/* a planet with its ring, knitted in, and stars round it */const kn=i=>K.fab('knit',c[i],{cr:.1,sc:.82}),q=at(.448,0),r=.043,tl=.36,rt=(x,y)=>[x*C(tl)-y*S(tl),x*S(tl)+y*C(tl)],arc=(a0,a1,A,B,n)=>[...Array(n+1)].map((_,i)=>{const a=mix(a0,a1,i/n);return rt(C(a)*A,S(a)*B);});
   blob(K,q,round(0,0,r,20),kn(1),.0016,3);/* its bands */for(const[y,h]of[[.018,.0055],[-.016,.0070]]){const P=[],x=v=>Math.sqrt(mx(0,r*r*.985-v*v));for(let i=0;i<=6;i++){const u=i/6*2-1;P.push(rt(u*x(y+h),y+h));}for(let i=6;i>=0;i--){const u=i/6*2-1;P.push(rt(u*x(y-h),y-h));}const L=P.slice(0,7).map((p,i)=>[(p[0]+P[13-i][0])/2,(p[1]+P[13-i][1])/2]);K.band(K.line(q,L,{step:.010}),[[h*.8,.0030],[-h*.8,.0030]],kn(3),{ink:0});}
   /* the ring: behind above, before the planet below */const RG=(a0,a1,h,n)=>K.band(K.line(q,arc(a0,a1,.075,.0175,n),{step:.008}),[[.0055,h],[-.0055,h]],kn(2),{ink:0});RG(PI+.0,TAU,.0046,18);RG(-.03,.96,.0040,8);RG(PI-.96,PI+.03,.0040,8);
   for(const[y,a,rr]of[[.520,.42,.013],[.535,-.30,.010],[.372,.62,.012],[.395,-.78,.013],[.355,-.25,.009],[.490,-.80,.009],[.45,PI,.030],[.52,PI-.45,.012],[.39,PI+.5,.014],[.36,PI-.35,.010]])CLO.flat.star(K,at(y,a),rr,kn(2),.0018);}
  if(id==='snow'){const w=K.fab('knit',c[1],{cr:.1,sc:.82}),fl=(q,r,n=6)=>{for(let i=0;i<n/2;i++){const a=i/n*TAU,d=[S(a),C(a)],L=K.line(q,[[-d[0]*r,-d[1]*r],[d[0]*r,d[1]*r]],{step:.012});K.band(L,[[r*.062,.0022],[-r*.062,.0022]],w,{ink:0});for(const e of[-1,1])for(const k of[.50,.78]){const b=[d[0]*e*r*k,d[1]*e*r*k];for(const m of[-1,1]){const g=a+(e<0?PI:0)+m*.95,l=r*(k>.6?.26:.32);K.band(K.line(q,[b,[b[0]+S(g)*l,b[1]+C(g)*l]],{step:.012}),[[r*.050,.0022],[-r*.050,.0022]],w,{ink:0});}}}blob(K,q,round(0,0,r*.17,6),w,.0030,1);};
   fl(at(.442,0),.054);fl(at(.442,PI),.054);for(const a of[.98,-.98])fl(at(.385,a),.026);
   /* bands of little trees and dots */const g=K.fab('knit',c[2],{cr:.1,sc:.82}),B=(y,h,f,o=.0012)=>K.band(K.hline(y,-PI,PI),[[h,o],[-h,o]],f,{ink:0});B(.343,.0090,w);B(.343,.0052,g,.0024);const n=22;for(let i=0;i<n;i++){const a=i/n*TAU;blob(K,at(.343,a),[[0,.0035],[.0035,0],[0,-.0035],[-.0035,0]],w,.0034,1);}
   slBand(K,w,.63,.75,.0012);slBand(K,g,.66,.72,.0024);for(let i=0;i<n;i+=1)blob(K,at(.530,i/n*TAU).p[1]>0?at(.532+.0,i/n*TAU):at(.53,0),[[0,.0040],[.0040,0],[0,-.0040],[-.0040,0]],w,.0016,1);}
  if(id==='patch'){const lt=K.fab('suede',c[1],{cr:.3});for(const sd of[-1,1]){const q=K.armSpot(sd,.60,-1.9);K.patch(q,v=>{const w=.023*Math.sqrt(mx(.02,1-Math.pow(v*2-1,2)*.96));return[-w,w,-.032+.064*v];},lt,{nu:5,nv:8,th:.0026,off:.0004,stc:K.shade(c[1],.45),top:1});}
   /* a leather-edged pocket on his chest */pocket(K,K.spot(.455,.56),.050,.050,f);K.band(K.line(K.spot(.455,.56),[[-.026,.0205],[.026,.0205]]),[[.0062,.0040],[.0056,.0062],[-.0056,.0062],[-.0062,.0040]],lt,{ink:0});K.stitch(K.line(K.spot(.455,.56),[[-.024,.0170],[.024,.0170]]),{h:.0070,c:K.shade(c[1],.45)});}
 }});
/* ================= turtleneck ================= */
CLO.add({id:'turtle',n:'Turtleneck',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'fine',n:'Fine knit',c:['#3b3d47'],tuck:1,cover:{y0:.302}},
  {id:'chunky',n:'Chunky',c:['#e9dcc0']},
  {id:'ribbed',n:'Ribbed',c:['#a65a3a'],tuck:1,cover:{y0:.302}},
  {id:'stripes',n:'Striped',c:['#f2ead8','#2c3a5c','#c23f36']},
  {id:'zip',n:'Half zip',c:['#5a6f86','#38475a','#d0d4d9']},
  {id:'argyle',n:'Diamonds',c:['#6b7a4e','#e8d9b0','#a8452f']},
  {id:'ombre',n:'Faded',c:['#e9a07a','#6b4a86']}],
 draw(K,s,c){const id=s.id,ch=id==='chunky',fn=id==='fine'||id==='ribbed',pt={stripes:{pat:'bands',s:.056,c2:c[1],c3:c[2]},ombre:{pat:'fade',s:.24,q:1.45,k:.4,c2:c[1]}}[id]||{},f=K.fab(id==='ribbed'?'rib':ch?'cable':id==='fine'?'jersey':'knit',c[0],{cr:0,sc:ch?1.15:id==='ribbed'?.95:id==='fine'?.8:.82,...(id==='ombre'?{pat:'fade',s:.22,q:1.62,k:.5,c2:c[1]}:pt)}),rb=K.fab('rib',id==='zip'?c[1]:id==='stripes'?c[1]:id==='ombre'?c[1]:c[0],{sc:ch?1.15:fn?.6:.78,cr:.1}),rh=id==='ombre'?K.fab('rib',c[0],{sc:.78,cr:.1}):rb;
  const R=shirt(K,{f,t1:fn?.83:.88,lk:fn?'jersey':'knit',stc:null,hem:0,y0:fn?.290:a=>.306-.003*C(a),ease:fn?(y,a)=>.0105+.004*ss(.44,.30,y):(y,a)=>.020+(ch?.006:0)+.012*ss(.315,.36,y)*ss(.50,.40,y),sw:fn?t=>.0125+.002*ss(.9,.5,t):t=>.0165+(ch?.006:0)+.012*ss(.08,.40,t)*ss(.92,.68,t),folds:{pit:fn?.9:1.1,waist:fn?.7:.9,elbow:1.2,all:.8,wy:.31},ao:.35});
  if(fn){hem(K,R.hem,f,{stc:K.shade(c[0],.25)});ribEnd(K,R.cuffs,rb,{w:.018,h:.0022});}else{ribEnd(K,R.hem,rh,{w:.030,h:.0042,bend:-1});ribEnd(K,R.cuffs,rh,{w:.022,h:.0036});}
  if(id==='zip'){/* the collar stands open at the front, a zip runs down his chest */const g=.10,H=.034;K.sheet((u,v)=>{const a=g+(TAU-2*g)*u,r=.0815+.005*v+.003*S(PI*v);return[RX+S(a)*r,.594+H*v*(1-.30*ss(.10,0,mn(u,1-u)))-.004*C(a),RZ+C(a)*r];},32,4,rb,{th:.0068,from:q=>[RX,q[1],RZ],lin:K.fab('fleece',c[2],{cr:0}),uvs:(u,v)=>[u*.52,v*.04]});const L=K.line(K.spot(.515,0),[[0,-.075],[0,.086]]);K.zip(L,{c:c[2],tc:c[1],w:.0105,h:.0024,at:.80});for(const e of[-1,1])edge(K,L,e*.0118,f);
   for(const m of[-1,1]){const l=K.hline(a=>.540-.018*ab(a),m*.16,m*1.15);edge(K,l,0,f);K.stitch(l,{s:.0032,c:c[2],h:.0012});}}
  else neckRib(K,ch?K.fab('cable',c[0],{cr:.1,sc:1}):rb,ch?{h:.030,roll:.034,th:.0100,wob:.003,nu:40}:id==='fine'?{h:.027,roll:.021,th:.0050}:{h:.029,roll:.027,th:.0066});
  if(id==='argyle'){/* a column of big diamonds with crossing threads */const A=K.fab('knit',c[1],{cr:0,sc:.82}),B=K.fab('knit',c[2],{cr:0,sc:.82});for(const a0 of[0,PI]){const q=K.spot(.44,a0),w=.034,h=.044,D=(x,y,f)=>blob(K,q,[[x,y+h],[x+w/2,y+h/2],[x+w,y],[x+w/2,y-h/2],[x,y-h],[x-w/2,y-h/2],[x-w,y],[x-w/2,y+h/2]],f,.0014,3);D(0,h,A);D(0,-h,A);D(-w,0,B);D(w,0,B);for(const m of[-1,1])for(const x of[-w,0,w])K.stitch(K.line(q,[[x-m*w*(x*m>0?.0:1),(x*m>0?0:-h)],[x+m*w*(x*m<0?.0:1),(x*m<0?0:h)]].map(([a,b])=>[a,b]),{step:.010}),{h:.0024,c:c[1],w:.0014,d:.006});}}
 }});
/* ================= V-neck jumper ================= */
CLO.add({id:'vjumper',n:'V-neck jumper',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Over a shirt',c:['#4a5f86','#f4f0e4']},
  {id:'cricket',n:'Cricket',c:['#f3ead2','#23365e','#a8322f','#fbf8ef'],cb:1},
  {id:'argyle',n:'Argyle',c:['#8c3a34','#2f4560','#e8d29a','#f4f0e4'],tie:1},
  {id:'vest',n:'Sleeveless',c:['#a8783f','#e6eef4','#5a3a22','#3f6b5a'],vest:1,tie:1},
  {id:'fair',n:'Fair Isle vest',c:['#6e5a44','#f0e2c0','#4a7a6a','#f6f1e4','#a8452f'],vest:1},
  {id:'school',n:'School',c:['#5b616b','#2f6a52','#efe0b4','#f6f3ea'],tie:1}],
 draw(K,s,c){const id=s.id,sh=id==='plain'?c[1]:id==='vest'?c[1]:c[3],V=s.vest,sf=K.fab('cotton',sh,{cr:.35,sc:.72}),bs={c:'#f6f0e0',r:.0070},vy=.455,pt=id==='argyle'?{pat:'argyle',s:.0530,c2:c[1],c3:c[2]}:id==='fair'?{pat:'fairisle',s:.078,c2:c[1],c3:c[2]}:{},f=K.fab(id==='cricket'?'cable':'knit',c[0],{cr:0,sc:id==='cricket'?1.05:.82,...pt}),rc=id==='fair'?c[4]:id==='vest'?c[2]:c[0],rb=K.fab('rib',rc,{sc:.78,cr:0});const st0=K.shade(sh,-.28);K.stc=st0;
  inner(K,sf,{y0:.425,n:s.tie?0:3,stc:st0,btn:bs});if(s.tie)tie(K,K.fab(id==='vest'?'tweed':'satin',id==='argyle'?c[1]:id==='vest'?c[3]:c[1],id==='school'?{pat:'stripes',s:.020,k:.30,a:.7,c2:c[2],cr:0}:id==='argyle'?{pat:'dots',s:.012,k:.45,c2:c[2],cr:0}:{cr:.1}),{y0:.43});
  const nk={f:vy,b:.606,w:.052,s:.607,shape:'v'},R=shirt(K,{f,sf:V?sf:null,t1:V?.95:.86,arm:V?.10:.12,lk:'knit',stc:null,hem:0,neck:nk,nk:{r:.0835},y0:a=>.306-.003*C(a),ease:(y,a)=>.0195+.010*ss(.315,.36,y)*ss(.50,.40,y),sw:V?t=>.0125+.0105*ss(.12,.40,t)-.0135*ss(.60,.80,t):t=>.0165+.013*ss(.08,.40,t)*ss(.90,.66,t),folds:{pit:1,waist:.9,elbow:1.2,all:.8,wy:.31},ao:0});
  ribEnd(K,R.hem,rb,{w:.030,h:.0042,bend:-1});
  if(V){R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.91,sf,{btn:bs}));for(const l of R.arm)K.band(l,[[.010,-.0004],[.010,.0030],[.004,.0046],[-.004,.0052],[-.0065,.0020],[-.005,-.0010]],rb,{uv:(x,y)=>[x,y],cr:70});}
  else ribEnd(K,R.cuffs,rb,{w:.024,h:.0036});
  /* the ribbed edge of the V */for(const l of R.neck)K.band(l,[[.0070,-.0006],[.0066,.0030],[.001,.0046],[-.0055,.0036],[-.0070,.0008],[-.0060,-.0050]],rb,{uv:(x,y)=>[x,y],cr:70});
  if(id==='cricket'||id==='school'){/* two stripes along the V, round the hem and the cuffs */for(const l of R.neck){line(K,l,.0135,c[1],.0020,.0030);line(K,l,.0215,c[2],.0020,.0022);}for(const l of R.hem){line(K,l,.0100,c[1],.0020,.0034);line(K,l,.0190,c[2],.0020,.0024);}for(const l of R.cuffs){line(K,l,.0080,c[1],.0020,.0030);line(K,l,.0155,c[2],.0020,.0022);}}
  collar(K,sf,{stc:st0,w:.036,pt:.030,sp:.30,h:.0110,gap:s.tie?.10:.05,...(s.cb?{}:{})});
 }});
/* ================= cardigan ================= */
CLO.add({id:'cardigan',n:'Cardigan',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Leather buttons',c:['#8a5a3c','#f4eee0','#4a2a1a']},
  {id:'shawl',n:'Shawl collar',c:['#e6dabd','#7a3a34','#5a3a24'],shawl:1},
  {id:'golf',n:'Two-tone',c:['#f0e4c4','#3a6a62','#d9a441','#f8f4ea']},
  {id:'stripes',n:'Striped edge',c:['#2b3350','#f6f2e6','#d8d2c0','#c23f36']},
  {id:'zigzag',n:'Zigzag',c:['#d8863a','#f3e6c6','#7a3428','#f6f1e4']},
  {id:'flowers',n:'Embroidered',c:['#c9d6c0','#f8f4ea','#d8607a','#f0b63c','#4f7a4a']}],
 draw(K,s,c){const id=s.id,sh=id==='golf'||id==='zigzag'?c[3]:c[1],sf=K.fab(id==='shawl'?'jersey':'cotton',sh,{cr:.3,sc:.72,...(id==='stripes'?{pat:'stripes',s:.022,k:.42,c2:c[0]}:{})}),vy=id==='shawl'?.440:.462,f=K.fab(id==='shawl'?'cable':'knit',c[0],{cr:0,sc:id==='shawl'?1.1:.9,...(id==='zigzag'?{pat:'zigzag',s:.052,k:.46,c2:c[1]}:{})}),f2=id==='golf'?K.fab('knit',c[1],{cr:0,sc:.9}):f,rb=K.fab('rib',id==='golf'?c[1]:id==='zigzag'?c[2]:id==='flowers'?K.shade(c[0],-.10):c[0],{sc:.82,cr:0}),tee=id==='stripes'||id==='shawl';const st0=K.shade(sh,-.28);K.stc=st0;
  inner(K,sf,{y0:.405,n:tee?0:3,stc:st0,btn:{c:'#f6f0e0',r:.0070}});
  const R=shirt(K,{f,sf:f2,t1:.86,lk:'knit',stc:null,hem:0,neck:{f:vy,b:.606,w:.058,s:.607,shape:'v'},nk:{r:.0835},y0:a=>.304-.003*C(a),ease:(y,a)=>.0215+(id==='shawl'?.004:0)+.010*ss(.315,.36,y)*ss(.50,.40,y),sw:t=>.0175+(id==='shawl'?.004:0)+.013*ss(.08,.40,t)*ss(.90,.66,t),folds:{pit:1,waist:.9,elbow:1.2,all:.8,wy:.31},ao:0});
  ribEnd(K,R.hem,rb,{w:.030,h:.0042,bend:-1});ribEnd(K,R.cuffs,rb,{w:.024,h:.0036});
  /* the button band down the front, on into the edge of the neck */const w=.0135,P=[.274,vy+.004],q=K.spot((P[0]+P[1])/2,0),H=(P[1]-P[0])/2,L=K.line(q,[[0,-H+.0],[0,H]]);K.band(L,[[w,-.001],[w,.0036],[w*.6,.0062],[-w*.6,.0062],[-w,.0036],[-w,-.001]],rb,{uv:(x,y)=>[x,y],cr:70});edge(K,L,w+.0006,f,.0012);const hs={h:.0060};
  const leather={f:K.fab('leather',c[2],{cr:0}),dome:1,r:.0112,th:.0050};for(let i=0;i<4;i++){const s2={...K.spot(mix(.296,vy-.016,i/3),0)};K.on(s2,()=>K.raw([[-.0010,-.0150,0],[.0010,-.0150,0],[.0010,.0150,0],[-.0010,.0150,0]],[[0,1,2,3]],K.fab('seam',K.shade(rb.c,-.45),{cr:0}),{ink:0}),.0068);if(id==='plain'||id==='shawl'){btn(K,s2,{...leather,h:.0060});/* the plaited cross of a leather button */K.on(s2,()=>{for(const z of[-1,1])K.at(0,0,.0052,()=>K.box(.0014,.0170,.0008,K.fab('seam',K.shade(c[2],-.5),{cr:0}),{ink:0,ch:0}),0,0,z*PI/4);},.0060);}else btn(K,s2,{r:.0098,h:.0060,c:id==='golf'?c[2]:id==='stripes'?c[2]:id==='zigzag'?c[1]:c[3]});}
  if(id==='shawl'){for(const l0 of R.neck){const l=K.openAt(l0,0,.004);K.flap(l,u=>.030+.024*S(PI*mn(1,mx(0,mn(u,1-u)*2.6))),K.fab('rib',c[0],{sc:1,cr:0}),{up:.012,h:.0065,puff:.006,th:.0070,nu:34,nv:6});}}
  else{for(const l of R.neck)K.band(l,[[.0110,-.0006],[.0104,.0040],[.003,.0060],[-.0045,.0052],[-.0070,.0012],[-.0060,-.0050]],rb,{uv:(x,y)=>[x,y],cr:70});}
  if(!tee)collar(K,sf,{stc:st0,w:.036,pt:.030,sp:.34,h:.0125});else neckRib(K,K.fab('rib',sh,{sc:.6,cr:0}),{h:.020,th:.0048,r:.0755});
  if(id==='stripes')for(const l of[...R.neck])line(K,l,.0170,c[3],.0020,.0026);if(id==='stripes'){for(const l of R.hem){line(K,l,.0095,c[2],.0022,.0036);line(K,l,.0185,c[3],.0022,.0024);}for(const l of R.cuffs){line(K,l,.0080,c[2],.0022,.0032);line(K,l,.0160,c[3],.0022,.0022);}/* stripes on one arm */for(const t of[.50,.58])slBand(K,K.fab('knit',c[2],{cr:0,sc:.9}),t,t+.045);}
  if(id!=='zigzag')for(const m of[-1,1]){const g=K.spot(.352,m*.74);pocket(K,g,.054,.046,f2,{pt:.05});K.band(K.line(g,[[-.027,.019],[.027,.019]]),[[.0070,.0036],[.0064,.0062],[-.0064,.0062],[-.0070,.0036]],rb,{ink:0,uv:(x,y)=>[x,y]});}
  if(id==='flowers'){const sa=i=>K.fab('satin',c[i],{cr:0}),fl=(q,x,y,r,i)=>{const P=[];for(let k=0;k<15;k++){const b=k/15*TAU,g=r*(.70+.30*C(b*5));P.push([x+S(b)*g,y+C(b)*g]);}blob(K,q,P,sa(i),.0018,2);blob(K,q,round(x,y,r*.30,7),sa(i===3?2:3),.0034,1);},lf=(q,x,y,a,r)=>blob(K,q,[[0,0],[.32,.5],[0,1],[-.32,.5]].map(([u,v])=>[x+(u*C(a)+v*S(a))*r,y+(v*C(a)-u*S(a))*r]),sa(4),.0014,1);
   for(const[m,B]of[[1,K.spot(.452,.56)],[-1,K.spot(.452,-.56)]]){K.stitch(K.line(B,[[m*-.004,-.040],[m*.006,-.012],[m*-.004,.018],[m*.004,.044]]),{h:.0012,c:c[4],w:.0013,d:.5});fl(B,m*-.004,-.040,.0165,2);fl(B,m*.010,-.004,.0130,3);fl(B,m*-.006,.026,.0110,2);fl(B,m*.006,.048,.0080,3);lf(B,m*.008,-.030,m*1.2,.020);lf(B,m*-.004,-.012,-m*1.3,.018);lf(B,m*.002,.014,m*1.1,.017);lf(B,m*0,.036,-m*1.2,.014);}
   for(const a of[PI-.34,PI,PI+.34])fl(K.spot(.53-.02*C((a-PI)*4),a),0,0,a===PI?.0165:.0125,a===PI?2:3);}
 }});
/* ================= hoodie ================= */
CLO.add({id:'hoodie',n:'Hoodie',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Plain',c:['#9aa0a8','#f2efe6','#d4d8dd']},
  {id:'zip',n:'Zip-up',c:['#3f6b5a','#f2e6c8','#d4d8dd','#f4eee0']},
  {id:'up',n:'Hood up',c:['#c9803a','#f6ead0','#d4d8dd'],up:1,hide:['hat']},
  {id:'varsity',n:'Two-tone',c:['#f1e8d2','#8c2f3a','#d9b45a']},
  {id:'dye',n:'Tie-dye',c:['#f3ead8','#7a5ab0','#3fa0a8','#d4d8dd']},
  {id:'bear',n:'Bear ears',c:['#8a6244','#e8cfa8','#5a3c28'],up:1,ears:1,hide:['hat']},
  {id:'comet',n:'Comet',c:['#2b2f4a','#f0b63c','#f4ead2','#d2603c']}],
 draw(K,s,c){const id=s.id,pt=id==='dye'?{pat:'tiedye',s:.085,c2:c[1],c3:c[2]}:{},f=K.fab(id==='bear'?'terry':'jersey',c[0],{cr:.12,sc:1,...pt}),two=id==='varsity',sf=two?K.fab('jersey',c[1],{cr:.12}):f,lin=K.fab(id==='bear'?'fleece':'jersey',id==='bear'||id==='zip'||id==='up'?c[1]:two?c[1]:id==='comet'?c[3]:K.shade(c[0],-.18),{cr:0}),rb=K.fab('rib',two?c[1]:id==='comet'?c[3]:id==='bear'?c[2]:c[0],{sc:.62,cr:.05}),me=K.fab('metal',id==='bear'||id==='varsity'?'#d9b45a':id==='comet'?'#d4d8dd':c[id==='zip'||id==='plain'||id==='up'?2:3],{cr:0}),co=K.fab('cord',id==='comet'?c[2]:id==='dye'?c[1]:c[1],{cr:0,sc:.8});K.stc=id==='dye'?K.shade(c[1],.2):K.shade(c[0],id==='comet'||id==='zip'?.30:-.30);
  const zp=id==='zip',R=shirt(K,{f,sf,t1:.86,lf:lin,y0:a=>.304-.003*C(a),ease:(y,a)=>.0225+.012*ss(.315,.36,y)*ss(.50,.40,y)+.003*C(a),sw:t=>.0185+.014*ss(.08,.40,t)*ss(.92,.68,t),folds:{pit:1.3,waist:1.1,elbow:1.5,all:1,wy:.31},hem:0,nk:{r:.086},ao:.25});
  ribEnd(K,R.hem,rb,{w:.030,h:.0042,bend:-1});ribEnd(K,R.cuffs,rb,{w:.026,h:.0036});
  /* the pouch: one pocket with slanted openings (two halves beside a zip) */const pf=two?sf:f,PK=(x0,x1)=>{const q=K.spot(.366,0),w=.062,hh=.032,top=.036,X=(v,x)=>v<.62?x:mix(x,x*.60,(v-.62)/.38);K.patch(q,v=>[X(v,x0),X(v,x1),-hh+(hh*2)*v],pf,{nu:x0<0&&x1>0?9:5,nv:7,th:.0042,puff:.0030,stc:K.stc,top:1});
    const P=[[x0,-hh],[x0,-hh+.62*hh*2],[X(1,x0),hh],[X(1,x1),hh],[x1,-hh+.62*hh*2],[x1,-hh]];edge(K,K.line(q,[...P,P[0]],{step:.007}),-.0007,f,.0012);for(const e of[x0,x1])if(ab(e)>.03)K.stitch(K.line(q,[[e-Math.sign(e)*.0065,-hh+.004],[e-Math.sign(e)*.0065,-hh+.60*hh*2],[X(1,e)-Math.sign(e)*.0065,hh-.004]]),{h:.0070,c:K.stc});};
  if(zp){PK(-.062,-.0135);PK(.0135,.062);}else PK(-.062,.062);
  const FY=zp?[.277,.585]:0;if(zp){const L=K.line(K.spot(.430,0),[[0,-.153],[0,.153]]);K.zip(L,{c:c[2],tc:K.shade(c[0],-.40),w:.0095,h:.0026,at:.80});for(const e of[-1,1]){edge(K,L,e*.0108,f);K.stitch(L,{s:e*.0165,h:.0012,c:K.stc});}}
  if(s.up)hoodUp(K,f,lin,{ears:s.ears,c,stc:K.stc});else hoodDown(K,f,lin,{stc:K.stc,x:zp});
  /* cords with metal ends, out of eyelets */K.sway(p=>ss(.555,.47,p[1])*.5,()=>{for(const m of[-1,1]){const x=.023,y=.560,q=K.laid(K.spot(y,0),m*x,0,0);K.on({...K.spot(y,0),...q},()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0052,.0016,me,{n:10,seg:4,ink:0})),.0018);const L=[],n=7,len=id==='varsity'||id==='comet'?(m>0?.056:.050):m>0?.088:.078;for(let i=0;i<=n;i++){const t=i/n,g=K.laid(K.spot(y,0),m*(x+.004*S(t*4)),-len*t,.0006+.0052*ss(0,.15,t));L.push(g.p);}K.tube(L,.0032,6,co,{n:12});const e=L[n],d=L[n-1],dv=d.map((v,i)=>v-e[i]);K.along(e,dv,()=>K.lathe([[.0026,-.017],[.0041,-.0155],[.0044,-.001],[.0036,.002]],8,me,{dome:.2}));}});
  if(two){/* a big felt star, stitched on */const q=K.spot(.438,0);CLO.flat.star(K,q,.046,K.fab('felt',c[1],{cr:.1}),.0024);CLO.flat.star(K,q,.033,K.fab('felt',c[2],{cr:.1}),.0044);}
  if(id==='comet'){/* a comet with a tail in three colours across his chest */const q=big(K.spot(.442,0),1.25),T=(w0,dy,f,h)=>{const P=[];for(let i=0;i<=8;i++){const t=i/8;P.push([-.066+.095*t,-.022+dy+.050*t*t*.9+w0*t*.5]);}for(let i=8;i>=0;i--){const t=i/8;P.push([-.066+.095*t,-.022+dy+.050*t*t*.9-w0*t*.5]);}const L=P.slice(0,9).map((p,i)=>[(p[0]+P[17-i][0])/2,(p[1]+P[17-i][1])/2]);K.band(K.line(q,L,{step:.009}),[[w0*.5,h],[-w0*.5,h]],f,{ink:0,f:u=>.15+.85*u,fs:1});};const F=i=>K.fab('felt',c[i],{cr:0});T(.040,0,F(3),.0014);T(.025,0,F(2),.0028);CLO.flat.star(K,{...q,...K.laid(q,.034,.022)},.038,F(1),.0052);for(const[x,y]of[[-.052,.034],[-.024,.045],[.056,-.016]])CLO.flat.star(K,{...q,...K.laid(q,x,y)},.009,F(2),.0016);}
 }});
/* the hood lying on his back: a thick roll round the neck that opens into a bag behind; x: open at a zip */
function hoodDown(K,f,lin,o={}){const at=(a,b)=>{/* a round him (0 front), b round the roll: 0 inside top .. 1 lying on the cloth outside */const bk=ss(.25,-1,C(a)),fr=ss(.5,1,C(a)),t=.0115+.013*bk,r0=.0835,y0=.606-.006*C(a)-.004*fr,p=b*PI*1.12-.10,R=r0+t*(1-C(p))*(1+.75*bk),Y=y0+S(p)*t*1.05-(b>.5?(b-.5)*2*(.016+.050*bk*bk):0);return[R,Y];};const nu=40,nv=8,P=(u,v)=>{const a=u*TAU,[R,Y]=at(a,v),w=.0016*S(a*7+v*5)*ss(.2,.6,v);let q=[RX+S(a)*(R+w),Y,RZ+C(a)*(R+w)];if(v>.45){const g=K.proj(q,0,2),d=(q[0]-g.p[0])*g.n[0]+(q[1]-g.p[1])*g.n[1]+(q[2]-g.p[2])*g.n[2],h=.006+.024*ss(.2,-1,C(a))*S(PI*mn(1,(1-v)*1.6));if(d<h||v>.8)q=g.p.map((c,i)=>c+g.n[i]*(v>.8?mix(mx(d,h),.0025,(v-.8)/.2):h));}return q;};
 K.sheet(P,nu,nv,f,{closed:1,th:.001,inn:0,from:q=>{const a=Math.atan2(q[0]-RX,q[2]-RZ);return[RX+S(a)*.098,q[1]-.012,RZ+C(a)*.098];},cr:75,uvs:(u,v)=>[(u-.5)*.62,-v*.09]});
 /* the inside, seen from behind and above: the opening of the bag */K.sheet((u,v)=>{const a=PI+(u-.5)*2.5,k=S(PI*u);return[RX+S(a)*(.094+.020*v*k),.612+.0095*k+.004*v-.0*v,RZ+C(a)*(.094+.020*v*k)];},14,2,lin,{th:.002,from:q=>[q[0],q[1]-.02,q[2]],ink:0});
 /* seam over the back of the bag, stitched edge */const L=[];for(let i=0;i<=8;i++)L.push(P(.5,mix(.36,.96,i/8)));K.thread(L,{h:.0012,c:o.stc,n:()=>[0,.45,-.89]});const E=[];for(let i=0;i<=40;i++)E.push(P(i/40,.46));K.thread(E,{h:.0011,c:o.stc,n:q=>{const x=q[0]-RX,z=q[2]-RZ,l=hyp(x,z);return[x/l*.75,.66,z/l*.75];}});}
/* the hood over his head: a shell round the ball, open at the face */
function hoodUp(K,f,lin,o={}){K.head(()=>{const r=(az,el)=>.2145+.016*ss(.3,-1,C(az))*ss(1.35,.2,el)+.010*Math.pow(mx(0,S(el)),3)+.0022*S(az*5+el*6)*ss(.6,-.4,C(az));
  /* the edge round his face: th 0 top .. PI chin; a point of the shell = angle from the back pole (v) and round it (u) */const EA=u=>{const c=C(u*TAU);return 1.02-.10*c+.10*C(u*TAU*2);};const dir=(u,v)=>{const g=u*TAU,m=PI-EA(u),t=v*m,s=S(t);return[S(g)*s,C(g)*s,-C(t)];},P=(u,v,k=0)=>{const d=dir(u,v),el=Math.asin(cl(d[1],-1,1)),az=Math.atan2(d[0],d[2]);let q=r(az,el)+k;q+=.0045*ss(.86,1,v);const p=d.map(x=>x*q);/* below it runs down to the shoulders */const lo=ss(-.45,-.92,d[1]);if(lo>0){const R=hyp(p[0],p[2]);const w=mx(R,.088);p[0]*=mix(1,w/mx(R,.01),lo);p[2]*=mix(1,w/mx(R,.01),lo);p[1]=mx(p[1],-.200);}return p;};
  {/* closed at the pole behind */const V=[P(0,0)],F9=[],n=20;for(let i=0;i<n;i++)V.push(P(i/n,.045));for(let i=0;i<n;i++)F9.push([0,1+i,1+(i+1)%n]);const a=V[1],b=V[2],c0=V[0],zz=(b[0]-a[0])*(c0[1]-a[1])-(b[1]-a[1])*(c0[0]-a[0]);if(zz>0)F9.forEach(t=>t.reverse());K.raw(V,F9,f,{cr:80,uv:p=>[p[0]*.8,p[1]]});}
  K.sheet((u,v)=>P(u,mix(.03,1,v)),40,15,f,{closed:1,th:.0055,from:[0,0,0],lin,cr:70,uvs:(u,v)=>{const p=dir(u,v);return[Math.atan2(p[0],-p[2])*.17,p[1]*.2];}});
  /* the hem with the cord in it */const E=[...Array(44)].map((_,i)=>P(i/44,.995));K.tube(E,.0072,7,f,{loop:1,n:44});const T=[];for(let i=0;i<=44;i++)T.push(P(i/44,.930,.0012));K.thread(T,{c:o.stc,n:q=>{const l=hyp(...q);return q.map(v=>v/l);}});
  /* the seam over the crown */const M=[];for(let i=0;i<=16;i++)M.push(P(0,mix(.02,.92,i/16),.0010));K.thread(M,{c:o.stc,n:q=>{const l=hyp(...q);return q.map(v=>v/l);}});
  if(o.ears)for(const m of[-1,1]){const d=[m*.60,.76,-.05],l=hyp(...d),n=d.map(v=>v/l);K.at(...n.map(v=>v*.222),()=>{K.raw(...CLO.ball(.052,16,9,()=>1),f,{cr:80,uv:p=>[p[0],p[1]]});},0,0,-m*.62,[1,.95,.42]);K.at(n[0]*.226,n[1]*.226,n[2]*.226+.013,()=>K.raw(...CLO.ball(.034,14,7,()=>1),lin,{cr:80,ink:0,uv:p=>[p[0],p[1]]}),0,0,-m*.62,[1,.95,.42]);}});
 /* what joins it to the shoulders */K.sheet((u,v)=>{const a=u*TAU,R=mix(.0835,.094,S(PI*v*.9))+.004*ss(.2,-1,C(a));return[RX+S(a)*R-.004*v,.596+.034*v-.004*C(a),RZ+C(a)*R-.010*v];},36,4,f,{closed:1,th:.001,inn:0,from:q=>[RX,q[1],RZ],cr:70,uvs:(u,v)=>[u*.55,v*.04]});}
/* ================= sweatshirt ================= */
CLO.add({id:'sweat',n:'Sweatshirt',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Plain',c:['#b9bcc2']},
  {id:'raglan',n:'Raglan sleeves',c:['#efe6d2','#3a5a78']},
  {id:'rocket',n:'Rocket',c:['#e2b23c','#f6efdc','#c8403a','#2f4a6a']},
  {id:'panels',n:'Three panels',c:['#d8573c','#f2e6cc','#2f4a62']},
  {id:'moon',n:'Moon and stars',c:['#4a4468','#f4e6b0']},
  {id:'patch',n:'Smile',c:['#7fae9a','#f0c23a','#2a2320']}],
 draw(K,s,c){const id=s.id,f=K.fab('jersey',c[0],{cr:.12}),F=(i,k='felt')=>K.fab(k,c[i],{cr:0}),sf=id==='raglan'?K.fab('jersey',c[1],{cr:.12}):f,rb=K.fab('rib',id==='raglan'||id==='rocket'?c[id==='rocket'?3:1]:id==='panels'?c[2]:c[0],{sc:.62,cr:0});K.stc=K.shade(c[0],id==='moon'?.3:-.28);
  const R=shirt(K,{f,sf,arm:id==='raglan'?.07:.12,t1:.86,lk:'fleece',y0:a=>.304-.003*C(a),ease:(y,a)=>.0205+.012*ss(.315,.36,y)*ss(.50,.40,y)+.003*C(a),sw:t=>.0175+.014*ss(.08,.40,t)*ss(.92,.68,t),folds:{pit:1.3,waist:1,elbow:1.4,all:1,wy:.31},hem:0,nk:{r:.083},ao:.2});
  ribEnd(K,R.hem,rb,{w:.030,h:.0040,bend:-1});ribEnd(K,R.cuffs,rb,{w:.026,h:.0034});neckRib(K,rb,{h:.022,th:.0056});
  /* the little triangle under the collar */{const q=K.spot(.572,0),P=[[-.021,.018],[0,-.020],[.021,.018]];if(id!=='panels'){blob(K,q,[[-.021,.018],[-.0105,-.001],[0,-.020],[.0105,-.001],[.021,.018],[0,.0185]],rb,.0010,2);K.stitch(K.line(q,P),{h:.0020});K.stitch(K.line(q,P),{s:.0036,h:.0020});}}
  if(id==='panels'){/* a band round his chest and a dark one below, over the sleeves too */const A=K.fab('jersey',c[1],{cr:.12}),B=K.fab('jersey',c[2],{cr:.12});K.panel(A,[(x,y,z)=>y-.425,(x,y,z)=>.500-y,K.C.noarm(.12)],{off:.0010,edge:0,ink:0,uvr:0});K.panel(B,[(x,y,z)=>.425-y,(x,y,z)=>y-.302,K.C.noarm(.12)],{off:.0010,edge:0,ink:0,uvr:0});slBand(K,A,.34,.58);slBand(K,B,.58,.88);for(const y of[.425,.500]){for(const a of[0,PI])edge(K,K.hline(y,a-.92,a+.92),0,f,.0018);}}
  if(id==='rocket'){/* a rocket sewn on in felt, with its flame */const q0=big(K.spot(.440,.0),1.35),q=big(q0,1,.42),m=(P)=>[...P,...P.slice().reverse().filter(p=>p[0]>1e-6).map(p=>[-p[0],p[1]])];blob(K,q,m([[0,-.074],[.010,-.052],[.014,-.034]].reverse().concat([]).reverse()),F(2),.0014,2);blob(K,q,m([[0,-.062],[.006,-.048],[.008,-.034]]),F(1),.0030,1);
   for(const e of[-1,1])blob(K,q,[[e*.012,-.006],[e*.034,-.030],[e*.035,-.045],[e*.014,-.030]],F(2),.0016,2);blob(K,q,m([[0,.058],[.011,.040],[.019,.016],[.021,-.008],[.017,-.036]]),F(1),.0034,3);blob(K,q,m([[0,.0585],[.0112,.0400],[.0165,.026]]),F(2),.0050,2);blob(K,q,round(0,.004,.0115,14),F(3),.0052,2);blob(K,q,round(0,.004,.0072,12),K.fab('satin','#a9d3e0',{cr:0}),.0068,1);K.stitch(K.line(q,m([[0,.054],[.0095,.038],[.016,.016],[.018,-.008],[.0145,-.033]]),{loop:1,step:.007}),{h:.0060,c:c[3],d:.006});for(const[x,y,r]of[[-.044,.034,.010],[.046,.012,.008],[.040,-.036,.007]])CLO.flat.star(K,{...q0,...K.laid(q0,x,y)},r*1.3,F(1),.0016);}
  if(id==='moon'){const g=F(1),q=K.spot(.450,0),P=[],r=.044;for(let i=0;i<=16;i++){const a=-2.25+4.5*i/16;P.push([.004-C(a)*r,S(a)*r]);}const A=P[0],hy=ab(A[1]),cx=.030,r2=hyp(cx-A[0],hy),h2=Math.atan2(hy,cx-A[0]);for(let i=0;i<16;i++){const a=-h2+2*h2*i/16,b=-h2+2*h2*(i+1)/16;blob(K,q,[P[i],P[i+1],[cx-C(b)*r2,S(b)*r2],[cx-C(a)*r2,S(a)*r2]].filter((p,k,l)=>hyp(p[0]-l[(k+1)%l.length][0],p[1]-l[(k+1)%l.length][1])>1e-5),g,.0016,2);}
   for(const[y,a,k]of[[.462,.22,.018],[.500,.44,.010],[.414,.46,.012],[.520,-.55,.011],[.370,-.55,.013],[.365,.35,.009],[.40,-.98,.012],[.48,PI,.026],[.42,PI-.42,.014],[.38,PI+.30,.017],[.53,PI+.5,.012],[.54,PI-.38,.009]])CLO.flat.star(K,K.spot(y,a),k,g,.0016);}
  if(id==='patch'){/* a round patch with a smile */const q=big(K.spot(.442,0),1.35);blob(K,q,round(0,0,.043,22),F(1),.0016,4);K.stitch(K.line(q,round(0,0,.0400,22),{loop:1,step:.007}),{h:.0026,c:c[2],d:.007});for(const m of[-1,1])blob(K,q,round(0,0,1,12).map(([x,y])=>[m*.0135+x*.0052,.0125+y*.0098]),F(2),.0032,1);const L=[...Array(13)].map((_,i)=>{const a=-1.15+2.3*i/12;return[S(a)*.0265,.004-C(a)*.0265];});K.band(K.line(q,L,{step:.006}),[[.0026,.0034],[-.0026,.0034]],F(2),{ink:0});}
 }});
/* ================= polo shirt ================= */
CLO.add({id:'polo',n:'Polo shirt',slot:'top',cat:'tops',cover:{arm:.40,y0:.300,y1:.617},
 styles:[{id:'plain',n:'Plain',c:['#3f7a63','#f6f0de']},
  {id:'tipped',n:'Striped edges',c:['#f5efe0','#25406e','#c23a34']},
  {id:'rugby',n:'Rugby',c:['#23395e','#e8c25a','#f7f2e4'],l:1,cover:{arm:.82}},
  {id:'panel',n:'Knitted front',c:['#e6d6b2','#7a3a2a','#c98a3e']},
  {id:'half',n:'Halves',c:['#c8453a','#f4ead2','#2b3148','#f4ead2']},
  {id:'fine',n:'Fine stripes',c:['#dfe8ea','#4a7f94','#ffffff']}],
 draw(K,s,c){const id=s.id,L=s.l,wk=id==='panel'?'knit':'mesh',pq=id==='panel'?'knit':'jersey',pt=id==='rugby'?{pat:'stripes',s:.088,k:.5,c2:c[1]}:id==='fine'?{pat:'stripes',s:.0150,k:.34,c2:c[1]}:{},f=K.fab(pq,c[0],{cr:.1,sc:id==='panel'?.62:1,...pt}),cc=id==='plain'?c[0]:id==='tipped'?c[0]:id==='rugby'?c[2]:id==='panel'?c[1]:id==='half'?c[2]:c[2],cf=K.fab(id==='rugby'?'twill':'rib',cc,{sc:.42,cr:0}),half=id==='half',B=half?K.fab(pq,c[1],{cr:.1}):null;K.stc=K.shade(c[0],id==='plain'||id==='rugby'?.3:-.28);
  const R=shirt(K,{f,t1:L?.87:.54,cw:L?.030:0,lk:'jersey',arm:.12,y0:L?.284:a=>.284-.004*C(a),ease:(y,a)=>.0165+.008*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:L?null:t=>.0165+.011*ss(.05,.50,t),folds:{pit:1.1,waist:.6,elbow:L?1.3:0,all:.8,wy:.29},hem:1});
  if(L)R.cuffs.forEach(l=>ribEnd(K,[l],cf,{w:.014,h:.0030}));else{ribEnd(K,R.cuffs,cf,{w:.0135,h:.0028,bend:0});if(id==='tipped')for(const l of R.cuffs)for(const[e,i]of[[-.0035,1],[-.0085,2]])line(K,l,e,c[i],.0036,.0016);}
  if(half){/* one half in the other colour, sleeve too */K.panel(B,[(x,y,z)=>TX+.0008-x,K.C.y0(.285),(x,y,z)=>.603-y,K.C.noarm(.12)],{off:.0010,edge:0,ink:0,uvr:0});const A=CLO.m.toArm;K.panel(B,[K.C.isarm(.12),(x,y,z)=>TX-x,(x,y,z)=>(.50-A(x,y,z)[0])*K.AL],{off:.0010,edge:0,ink:0,sleeve:1});}
  if(id==='panel'){/* two broad knitted bands from the shoulders down to the hem */for(const m of[-1,1]){const w=K.fab('cable',c[1],{sc:.62,cr:0}),q=x=>m*(x-TX);for(const l of K.panel(w,[(x,y,z)=>.0150-ab(m*(x-TX)-.048),(x,y,z)=>z-TZ,(x,y,z)=>y-.286,(x,y,z)=>.592-y,K.C.noarm(.12)],{off:.0014,ink:0,uvr:0})[0])line(K,l,0,c[2],.0030,.0015);}}
  /* a short button front: a strip with a square end */const pf=half?K.fab('twill',c[2],{cr:0,sc:.6}):id==='tipped'||id==='plain'||id==='fine'?f:id==='panel'?K.fab('twill',c[1],{cr:0,sc:.6}):K.fab('twill',c[2],{cr:0,sc:.6}),y0=.488;
  front(K,y0,.592,pf,{n:id==='rugby'?2:3,w:.0140,stc:K.stc,k0:.24,k1:.88,btn:{c:id==='rugby'?c[0]:id==='panel'?c[2]:id==='half'?c[3]:id==='tipped'?c[1]:id==='fine'?c[1]:c[1],r:.0082}});{const q=K.spot(y0+.007,0);K.stitch(K.line(q,[[-.011,-.0045],[.011,-.0045],[.011,.0055],[-.011,.0055]],{loop:1,step:.005}),{h:.0048});edge(K,K.line(q,[[-.0145,-.0078],[.0145,-.0078]]),0,f);}
  const P=collar(K,cf,{w:.034,pt:.024,sp:.20,h:.0098,st:.0165,roll:.0045,stc:id==='rugby'?K.shade(c[2],-.25):undefined,...(id==='rugby'?{}:{})});if(id==='tipped'||id==='half')for(const[e,i]of id==='half'?[[.0055,3]]:[[.0050,1],[.0100,2]]){const l=[];for(let k=0;k<=40;k++){const u=mix(.012,.988,k/40);l.push(P(u,1-e*9.5*(1-.42*ss(.11,0,mn(u,1-u))),.0008));}K.thread(l,{c:c[i],w:.0013,d:1000});}
  if(id==='plain')CLO.flat.star(K,K.spot(.470,.50),.0125,K.fab('satin',c[1],{cr:0}),.0016);
  if(id==='rugby'){/* a round badge with a ball */const q=big(K.spot(.458,.56),1.35);blob(K,q,round(0,0,.0215,18),K.fab('felt',c[2],{cr:0}),.0016,2);blob(K,q,round(0,0,.0185,18),K.fab('felt',c[0],{cr:0}),.0030,2);const b=big(q,1,.7);blob(K,b,round(0,0,1,16).map(([x,y])=>[x*.0135,y*.0085]),K.fab('leather',c[1],{cr:0}),.0044,2);line(K,K.line(b,[[-.007,0],[.007,0]],{step:.004}),0,c[2],.0058,.0006);for(const x of[-.0045,-.0015,.0015,.0045])line(K,K.line(b,[[x,-.0024],[x,.0024]],{step:.003}),0,c[2],.0060,.0005);}
 }});
/* ================= henley ================= */
CLO.add({id:'henley',n:'Henley',slot:'top',cat:'tops',cover:{...SC,arm:.82},
 styles:[{id:'plain',n:'Plain',c:['#e8dcc2','#7a5636']},
  {id:'raglan',n:'Two-tone',c:['#d9d4c6','#8a3f34','#f1ead8']},
  {id:'waffle',n:'Waffle',c:['#6f7f5a','#e6dcc0']},
  {id:'rolled',n:'Rolled sleeves',c:['#5a6c86','#d9b45a','#e8e2d2'],r:1,cover:{arm:.54}},
  {id:'stripes',n:'Striped',c:['#f0e8d4','#3c4f6a','#c8553f']},
  {id:'washed',n:'Washed',c:['#a8563f','#3a2a22']}],
 draw(K,s,c){const id=s.id,r=s.r,f=K.fab(id==='waffle'?'canvas':'jersey',c[0],{cr:id==='washed'?.3:.08,sc:id==='waffle'?1.5:.9,w:id==='washed'?.55:0,...(id==='stripes'?{pat:'stripes',s:.030,k:.22,c2:c[1]}:{})}),rg=id==='raglan',sf=rg?K.fab('jersey',c[1],{cr:.08,sc:.9}):f,rb=K.fab('rib',id==='raglan'||id==='stripes'?c[1]:c[0],{sc:.5,cr:0}),pf=K.fab('twill',id==='rolled'||id==='waffle'||id==='washed'||id==='plain'?K.shade(c[0],-.10):id==='raglan'?c[1]:c[2],{sc:.6,cr:0});K.stc=K.shade(c[0],id==='waffle'||id==='rolled'?.35:-.30);
  const R=shirt(K,{f,sf,arm:rg?.07:.12,t1:r?.62:.87,cw:.02,lk:'jersey',y0:a=>.278+.014*Math.pow(S(a),2),ease:(y,a)=>.0140+.006*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:r?t=>.0135+.008*ss(.10,.40,t):t=>.0125+.007*ss(.10,.40,t)*ss(.90,.72,t),folds:{pit:1.2,waist:.7,elbow:r?.4:1.4,all:.8,wy:.29}});
  if(r){/* rolled up twice, held by a tab with a button */const inn=K.fab('jersey',c[2],{cr:0});for(const l of R.cuffs){K.band(l,[[.004,-.0055],[-.004,-.0040],[-.0055,.0020],[-.0030,.0066],[.0150,.0088],[.0195,.0060],[.0200,-.0004]],inn,{cr:60});K.band(l,[[.0190,.0050],[.0200,.0072],[.0290,.0064],[.0312,.0034],[.0314,-.0004]],f,{cr:60});K.stitch(l,{s:.0030,h:.0086,c:K.shade(c[2],-.35)});}for(const sd of[-1,1]){const T=K.armline(sd,.35,.36,.60);K.band(T,[[.0068,.0040],[.0062,.0105],[-.0062,.0105],[-.0068,.0040]],pf,{cr:36});for(const e of[-.0045,.0045])K.stitch(T,{s:e,h:.0112});btn(K,K.armSpot(sd,.395,.35),{c:c[1],h:.0106,r:.0070});}}
  else ribEnd(K,R.cuffs,rb,{w:.016,h:.0022});
  if(id==='washed'){/* a pocket put on with thick thread, a darned elbow */pocket(K,K.spot(.455,.55),.046,.048,K.fab('jersey',K.shade(c[0],-.18),{cr:0,w:.3}),{stc:c[1]});for(const sd of[1]){const q=K.armSpot(sd,.56,.45);K.patch(q,v=>[-.017,.017,-.019+.038*v],K.fab('cotton',K.shade(c[0],-.35),{pat:'checker',s:.009,c2:c[0],cr:0}),{nu:4,nv:4,th:.0024,stc:c[1],top:1});}}
  else if(id==='plain'||id==='waffle')pocket(K,K.spot(.458,.55),.044,.044,f);
  if(rg)for(const l of R.arm)K.stitch(l,{s:.0078,c:c[1],h:.0010});
  neckRib(K,rb,{h:.0185,th:.0042,r:.0800});const y0=.470;front(K,y0,.598,pf,{n:4,w:.0130,stc:K.stc,k0:.16,k1:.95,btn:{c:c[id==='raglan'?2:1],r:.0082,kind:id==='rolled'?'metal':id==='plain'?'wood':'smooth',holes:id==='rolled'?0:1}});const q=K.spot(y0+.004,0);edge(K,K.line(q,[[-.0135,-.0048],[.0135,-.0048]]),0,f);K.stitch(K.line(q,[[-.0125,.0020],[.0125,.0020]]),{h:.0046});
 }});
/* ================= waistcoat ================= */
CLO.add({id:'waistcoat',n:'Waistcoat',slot:'top',cat:'tops',cover:{arm:.90,y0:.316,y1:.617},
 styles:[{id:'plain',n:'Tweed',c:['#7d6a4e','#f5f1e6','#3a2a1e','#d9b45a','#7a3a34']},
  {id:'velvet',n:'Velvet',c:['#6a2438','#f8f4ea','#d9b45a','#d9b45a','#1d1b22'],db:1},
  {id:'stripes',n:'Barber',c:['#f3ead6','#dfe8f0','#b8352f','#c9ccd2','#23344f']},
  {id:'leather',n:'Leather',c:['#7a4a2c','#d8c8a4','#d0a24a','#c9ccd2','#8c2f2a']},
  {id:'brocade',n:'Paisley',c:['#2c4a52','#f6f0e0','#d8a84a','#d9b45a','#d8a84a']},
  {id:'denim',n:'Denim',c:['#4a6488','#f3ede0','#c98a44','#c98a44','#b83a34']}],
 draw(K,s,c){const id=s.id,k={plain:'tweed',velvet:'velvet',stripes:'cotton',leather:'suede',brocade:'satin',denim:'denim'}[id],pt=id==='plain'?{pat:'pane',s:.046,k:.18,c2:c[4]}:id==='stripes'?{pat:'stripes',s:.0215,k:.44,a:PI/2,c2:c[2]}:id==='brocade'?{pat:'paisley',s:.050,c2:c[2],c3:K.shade(c[2],.4)}:{},f=K.fab(k,c[0],{cr:.12,w:id==='denim'?.3:0,sc:id==='denim'?.75:1,...pt}),bk=K.fab(id==='leather'||id==='denim'?k:'satin',id==='stripes'?c[4]:id==='plain'?c[2]:id==='brocade'?K.shade(c[0],-.25):K.shade(c[0],-.12),{cr:.08}),sf=K.fab(id==='leather'?'flannel':'cotton',c[1],{cr:.4,sc:.72,...(id==='leather'?{pat:'tartan',s:.040,c2:c[4],c3:K.shade(c[4],-.5)}:id==='denim'?{pat:'gingham',s:.018,c2:c[4]}:{})}),st0=K.shade(c[1],-.28),db=s.db,vy=db?.470:.452;K.stc=st0;
  inner(K,sf,{y0:.415,n:id==='leather'||id==='denim'?3:0,stc:st0,btn:{c:'#f6f0e0',r:.0070}});if(id==='stripes'||id==='plain'||id==='brocade')tie(K,K.fab(id==='plain'?'knit':'satin',c[4],{cr:0,sc:.7,...(id==='brocade'?{pat:'dots',s:.012,k:.4,c2:c[1]}:{})}),{y0:.43});
  const y0=a=>{const x=ab(a);return a===undefined?.31:.322+.004*S(a)*S(a)-(db?.012:.030)*Math.max(0,1-ab(x-.26)/.42)*(x<1.2?1:0)-(db?0:.0)-(x<.10&&!db?-.016*(1-x/.10):0);},R=shirt(K,{f:bk,sf,arm:.09,t1:.91,lk:'satin',stc:null,hem:0,y0,neck:{f:vy,b:.606,w:db?.046:.050,s:.607,shape:'v'},nk:{r:.0835},ease:(y,a)=>.0185+.006*ss(.44,.33,y),sw:t=>.0125+.0105*ss(.12,.40,t)-.0135*ss(.60,.80,t),folds:{pit:.8,waist:.5,elbow:1.4,all:.5,wy:.33},ao:0});
  R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.91,sf,{btn:{c:'#f6f0e0'}}));
  /* the front in its own fabric, over the back's */const ed=K.fab(id==='leather'?'leather':id==='stripes'?'cotton':k==='denim'?'denim':'satin',id==='stripes'?c[2]:K.shade(c[0],-.3),{cr:0});K.panel(f,[(x,y,z)=>1.50-ab(Math.atan2(x-TX,z-TZ)),K.C.y0(y0),(x,y,z)=>K.C.neck(R.nk)(x,y,z),K.C.noarm(.09)],{off:.0012,edge:0,uvr:0,ink:0});for(const a of[-1.50,1.50])edge(K,K.vline(a,.330,.44),0,f,.0020);
  for(const l of[...R.hem,...R.neck])K.band(l,[[.0062,-.0004],[.0056,.0028],[-.0018,.0030],[-.0012,-.0044]],ed,{cr:60});for(const l of R.arm)K.band(l,[[.0070,-.0004],[.0066,.0028],[-.002,.0036],[-.0036,.0008]],ed,{cr:60});
  const th=id==='denim'?c[2]:K.shade(c[0],id==='stripes'?-.3:.3);for(const l of[...R.hem,...R.neck])K.stitch(l,{s:.0100,h:.0026,c:th});
  /* front edge and buttons */const x0=db?-.024:.0,L=K.line(K.spot((vy+.330)/2,0),[[x0-.011,-(vy-.330)/2],[x0-.011+(db?.012:0),(vy-.330)/2]],{step:.010});edge(K,L,0,f,.0024,.0013);K.stitch(L,{s:-.0042,h:.0026,c:th});
  const bt=(y,x)=>{const q=K.spot(y,0),e=K.laid(q,x,0),u={...q,...e};btn(K,u,id==='plain'?{f:K.fab('leather',c[2],{cr:0}),dome:1,r:.0092,h:.0024}:id==='stripes'?{c:c[4],r:.0086,h:.0024}:{f:K.fab('metal',c[2],{cr:0}),dome:1,r:.0092,h:.0024});};if(db)for(let i=0;i<3;i++)for(const m of[-1,1])bt(.352+.036*i,m*(.0245+.002*i));else for(let i=0;i<5;i++)bt(mix(.342,vy-.012,i/4),0);
  if(db){/* a shawl collar in satin */for(const l0 of R.neck){const l=K.openAt(l0,0,.004);K.flap(l,u=>.012+.026*S(PI*mn(1,mx(0,mn(u,1-u)*2.7))),K.fab('satin',c[4],{cr:.1}),{up:.004,h:.0050,puff:.004,th:.0044,nu:24,nv:4});}}
  /* welt pockets, two or four */for(const m of[-1,1]){for(const[y,a,w]of id==='leather'||id==='denim'?[[.372,.70,.022]]:[[.368,.70,.022],[.436,.62,.017]]){if(y>.4&&(m<0&&id==='stripes'||db))continue;const l=K.line(K.spot(y,m*a),[[-w*m,-.0035],[w*m,.0035]],{step:.008});K.band(l,[[.0052,.0008],[.0048,.0040],[-.0048,.0040],[-.0052,.0008]],id==='stripes'||id==='velvet'?ed:f,{cr:36});edge(K,l,.0058*(1),f,.0020);K.stitch(l,{s:-.0030,h:.0048,c:th});}}
  /* the watch chain, from a buttonhole to the pocket */if(id!=='denim'&&id!=='stripes'){const me=K.fab('metal',c[3],{cr:0}),q=K.spot(.392,0),A=[db?.026:0,db?-.004:.004],B=[.066,-.020],n=12,lk=[];for(let i=0;i<=n;i++){const t=i/n,x=mix(A[0],B[0],t),y=mix(A[1],B[1],t)-.030*S(PI*t)*(1-.2*t);lk.push(K.laid(q,x,y,.0052));}K.sway(.10,()=>{for(let i=0;i<n;i++){const a=lk[i],b=lk[i+1],m=a.p.map((v,j)=>(v+b.p[j])/2),d=b.p.map((v,j)=>v-a.p[j]);K.along(m,i%2?a.n:[d[0]*.2+a.n[0]*.6,d[1]*.2+a.n[1]*.6+.4,a.n[2]*.6],()=>K.ring(.0040,.0012,me,{n:8,seg:4,ink:0}));}
    const g=lk[6],o=K.spot(.39,0);K.on({...o,...g,p:g.p.map((v,j)=>v+(j===1?-.010:0))},()=>{K.along([0,0,.001],[0,0,1],()=>K.lathe([[.0050,0],[.0056,.0010],[.0050,.0022]],10,me,{dome:.15}));});});}
  /* behind: a strap with a buckle */{const y=.385,l=K.hline(y,PI-.52,PI+.52);K.band(l,[[.0068,.0004],[.0062,.0030],[-.0062,.0030],[-.0068,.0004]],bk,{cr:36});edge(K,l,.0074,bk);edge(K,l,-.0074,bk);const q=K.spot(y,PI),me=K.fab('metal',c[3],{cr:0});K.on(q,()=>{for(const[a,b,w,h]of[[0,.0098,.020,.0026],[0,-.0098,.020,.0026],[.0092,0,.0026,.021],[-.0092,0,.0026,.021],[0,0,.0018,.021]])K.at(a,b,0,()=>K.box(w,h,.0022,me,{ch:0,ink:0}));},.0046);edge(K,K.vline(PI,.400,.592),0,bk);}
  if(id==='velvet'){stand(K,sf,{h:.026,gap:.09,rc:0,r:.0790});bow(K,K.fab('satin',c[4],{cr:.1}),{});}else collar(K,sf,{stc:st0,w:.036,pt:.030,sp:.30,h:.0110,gap:id==='leather'||id==='denim'?.05:.10});
 }});
/* ================= tank top ================= */
CLO.add({id:'tank',n:'Tank top',slot:'top',cat:'tops',cover:{y0:.300,y1:.474},
 styles:[{id:'plain',n:'Ribbed',c:['#f4f1e8']},
  {id:'gym',n:'Crossed back',c:['#d8d5cc','#b8352f','#23344f']},
  {id:'number',n:'Basketball',c:['#e2632f','#f7f0de','#2a2c3a']},
  {id:'stripes',n:'Striped',c:['#f3ecd9','#2f7f86']},
  {id:'sunset',n:'Sunset',c:['#f0a24a','#8a3f7a','#f7e6b8']},
  {id:'pocket',n:'Pocket',c:['#5d7a8a','#f0c25a','#d8573c']}],
 draw(K,s,c){K.still();const id=s.id,g=id==='number',f=K.fab(id==='plain'?'rib':g?'mesh':'jersey',c[0],{cr:.08,sc:id==='plain'?.62:.9,...(id==='stripes'?{pat:'stripes',s:.034,k:.5,c2:c[1]}:id==='sunset'?{pat:'fade',s:.21,q:1.45,k:.4,c2:c[1]}:{})}),f0=g?K.fab('jersey',c[0],{cr:.08,sc:.8}):f,rb=K.fab('rib',id==='gym'||id==='stripes'?c[1]:g?c[1]:id==='sunset'?c[2]:id==='pocket'?K.shade(c[0],-.12):c[0],{sc:.5,cr:0});K.stc=K.shade(c[0],-.28);
  /* straps over his shoulders: a U cut out for the neck, one for each arm (narrow behind: crossed back) */const rc=id==='gym',w0=.037,
   U=(x,y,z)=>{const u=ab(x-TX-.002),fr=z>TZ,yb=fr?(g?.512:.520):rc?.545:.548,w=w0+(rc&&!fr?-.012:0),r=w,d=y-(yb+r);return d<0?hyp(u,d)-r:u-w;},
   A=(x,y,z)=>{const fr=ss(-.02,.02,z-TZ),aw=(rc?mix(.034+.35*mx(0,y-.55),.067,fr):.067),yb=rc?mix(.470,.492,fr):.492,r=.040,u=aw+r-ab(x-TX),v=yb+r-y;return u>0&&v>0?hyp(u,v)-r:mx(u-r,v-r);};
  const y0=a=>.282-.004*C(a);K.cloth({top:{ease:(y,a)=>.0125+.008*ss(.44,.29,y)+.003*C(a)-.0025*ss(.50,.56,y)},folds:K.folds({waist:.6,all:.8,wy:.29}),y0:.276,y1:.612,h:.0128});
  const B=K.panel(f0,[K.C.y0(y0),U,A],{lining:K.fab('jersey',K.shade(c[0],-.2),{cr:0}),lind:.03,th:.004}),R={hem:B[0],neck:B[1],arm:B[2]};
  hem(K,R.hem,f0,{w:.011});for(const l of[...R.neck,...R.arm])K.band(l,[[.0070,-.0008],[.0064,.0024],[-.0010,.0030],[-.0036,.0010],[-.0024,-.0040]],rb,{uv:(x,y)=>[x,y],cr:70});
  if(g||id==='gym')for(const l of[...R.neck,...R.arm])line(K,l,.0100,c[2],.0014,.0017);
  if(g){for(const[a,k]of[[0,1.75],[PI,1.95]]){const q=big(K.spot(a?.425:.430,a),k);num2(K,q,'7',-.0165,.034,K.fab('felt',c[1],{cr:0}),c[2]);num2(K,q,'3',.0165,.034,K.fab('felt',c[1],{cr:0}),c[2]);}for(const m of[-1,1]){const l=K.vline(m*PI/2,.290,.470);K.band(l,[[.0145,.0014],[-.0145,.0014]],K.fab('jersey',c[2],{cr:0,sc:.8}),{ink:0});K.band(l,[[.0080,.0026],[-.0080,.0026]],K.fab('jersey',c[1],{cr:0,sc:.8}),{ink:0});}}
  if(id==='sunset'){const q=big(K.spot(.410,0),1.5),su=K.fab('cotton',c[2],{cr:0}),r=.040;for(let i=0;i<5;i++){const y0=r-i*.0165,y1=y0-.0165+.0022*(i+1)*.7,X=y=>Math.sqrt(mx(0,r*r-y*y)),P=[];for(let j=0;j<=6;j++){const y=mix(mn(r,y0),y1,j/6);P.push([X(y),y]);}for(let j=6;j>=0;j--){const y=mix(mn(r,y0),y1,j/6);P.push([-X(y),y]);}blob(K,q,P.filter((p,k,l)=>hyp(p[0]-l[(k+1)%l.length][0],p[1]-l[(k+1)%l.length][1])>1e-5),su,.0016,2);}const pl=K.fab('cotton',K.shade(c[1],-.45),{cr:0});/* a palm before it */const t=[[.046,-.052],[.040,-.020],[.034,.008],[.030,.026]];K.band(K.line(q,t,{step:.010}),[[.0036,.0030],[-.0036,.0030]],pl,{ink:0});for(let i=0;i<7;i++){const a=-1.9+i*.63,P=[];for(let k=0;k<=4;k++){const u=k/4;P.push([.030+S(a)*.030*u,.026+C(a)*.018*u-.020*u*u+.004]);}K.band(K.line(q,P,{step:.008}),[[.0045,.0032],[-.0045,.0032]],pl,{ink:0,f:u=>.25+1.1*S(PI*mn(1,.15+u*.85)),fs:1});}}
  if(id==='pocket'){pocket(K,K.spot(.430,.52),.050,.050,K.fab('cotton',c[1],{pat:'palms',s:.036,c2:c[2],c3:K.shade(c[0],-.4),cr:0}),{stc:K.shade(c[1],-.4)});}
 }});
/* a felt figure: strokes of a digit in a box 0..1 x 0..1, h high; behind it a rim in another colour */
function num2(K,q,d,x,h,f,rim){const S7={'0':[[[.5,1],[.9,.8],[.9,.2],[.5,0],[.1,.2],[.1,.8],[.5,1]]],'1':[[[.2,.78],[.55,1],[.55,0]],[[.2,0],[.9,0]]],'2':[[[.1,.78],[.32,1],[.72,1],[.9,.76],[.82,.52],[.1,0],[.92,0]]],'3':[[[.1,.9],[.4,1],[.8,.92],[.84,.66],[.45,.53],[.88,.38],[.84,.10],[.4,0],[.08,.12]]],'4':[[[.70,0],[.70,1],[.05,.32],[.95,.32]]],'5':[[[.85,1],[.2,1],[.15,.56],[.55,.62],[.88,.42],[.80,.10],[.4,0],[.08,.12]]],'6':[[[.80,.95],[.35,.78],[.12,.34],[.36,.02],[.76,.06],[.86,.34],[.6,.54],[.16,.42]]],'7':[[[.05,1],[.92,1],[.40,0]]],'8':[[[.5,.53],[.86,.74],[.5,1],[.14,.74],[.5,.53],[.92,.26],[.5,0],[.08,.26],[.5,.53]]],'9':[[[.2,.05],[.65,.22],[.88,.66],[.64,.98],[.24,.94],[.14,.66],[.4,.46],[.84,.58]]]}[d],w=h*.62;for(const[e,g,z]of[[.0072,K.fab('felt',rim,{cr:0}),.0020],[.0046,f,.0040]])for(const P of S7){const l=K.line(q,P.map(([a,b])=>[x+(a-.5)*w,(b-.5)*h*1.0]),{step:.0055});const k=hyp(...q.e1);K.band(l,[[e*k*.95,z],[-e*k*.95,z]],g,{ink:0,cr:80});for(const i of[0,l.length-1])blob(K,{...q,p:l[i].p,n:l[i].n},round(0,0,e*.95,8),g,z,1);}}
/* ================= football shirt ================= */
/* a raised cord along lines of cloth */
const cordOn=(K,L,f,w=.0026,h=.0036,s=0)=>{for(const l of L)if(l.length>1)K.band(l,[[s+w,.0008],[s+w*.62,h],[s-w*.62,h],[s-w,.0008]],f,{ink:0,cr:80,ends:0});};
/* strips of leather or yarn hanging from a line (they lie on the cloth and swing). len may be a function of u */
const fringe=(K,L,f,o={})=>{const w=o.w??.0040,ln=num(o.len??.030),st=o.step??.0062,ns=o.ns||2,V=[],F=[],U=[];let run=st/2,n=0;for(let i=1;i<L.length;i++){const a=L[i-1].p,b=L[i].p,d=hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]);while(run<d){const t=run/d,p=a.map((v,j)=>mix(v,b[j],t)),u=(i-1+t)/(L.length-1),g0=K.proj(p,0,3),l=ln(u)*(1+.10*S(n*2.4)),e=[-g0.n[2],0,g0.n[0]],q=hyp(...e)||1,c0=V.length;for(let k=0;k<=ns;k++){const y=-l*k/ns,s=K.proj([p[0],p[1]+y,p[2]],0,3),h=(o.h??.0030)+(k?.0030*(n&1)+.0035*k/ns:0),x=.0014*S(n*1.7+k*2);for(const m of[1,-1]){V.push(s.p.map((v,j)=>v+s.n[j]*h+e[j]/q*(m*w*.5*(k===ns?.8:1)+x*k/ns)));U.push([m*w,y]);}if(k)F.push([c0+k*2-2,c0+k*2-1,c0+k*2+1,c0+k*2]);}n++;run+=st;}run-=d;}
 if(F.length){const[a,b,c]=F[0].map(i=>V[i]),q=K.proj(a,0,1).n,z=(b[0]-a[0])*((c[1]-a[1])*q[2]-(c[2]-a[2])*q[1])-(b[1]-a[1])*((c[0]-a[0])*q[2]-(c[2]-a[2])*q[0])+(b[2]-a[2])*((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0]);if(z<0)F.forEach(t=>t.reverse());K.sway(o.sway??.25,()=>K.raw(V,F,f,{ink:0,cr:30,uv:(p,i)=>U[i]}));}};
/* long tight sleeves that come out of short ones: drawn before the shirt */
const under=(K,f,rb,t1=.86)=>{K.cloth({top:{ease:.010},arm:{w:t=>.0095+.0045*ss(.2,.45,t)*ss(.86,.68,t)},folds:K.folds({pit:0,waist:0,elbow:1.2,all:.6,wy:.3}),y0:.42,y1:.60,t1,at:.36,h:.0135});calm(K);const R=K.panel(f,[K.C.isarm(.36),K.C.arm(t1)],{sleeve:1,lining:f,lind:.02});ribEnd(K,R[1],rb||f,{w:.014,h:.0020});};
/* a V in front of the closed neck */
const vee=(K,f,rb,o={})=>{const q=K.spot(.570,0),w=o.w??.034,d=o.d??.036,y=.030;blob(K,q,[[-w,y],[-w*.5,y-d*.75],[0,y-d*1.5],[w*.5,y-d*.75],[w,y],[0,y+.002]],f,.0012,3);const L=K.line(q,[[-w,y],[0,y-d*1.5],[w,y]],{step:.007});K.band(L,[[.0050,.0006],[.0042,.0044],[-.0042,.0044],[-.0050,.0006]],rb,{cr:50,ink:0});for(const e of[-.0054,.0054])edge(K,L,e,rb,.0016);};
CLO.add({id:'football',n:'Football shirt',slot:'top',cat:'tops',cover:{arm:.40,y0:.300,y1:.617},
 styles:[{id:'plain',n:'Plain',c:['#c8352f','#f7f2e4'],d:'9'},
  {id:'stripes',n:'Striped',c:['#f4efe2','#3a8576','#d8a83c','#1d3a38'],d:'10'},
  {id:'sash',n:'Sash',c:['#f5f1e6','#7a4a9a','#2a2340'],d:'7'},
  {id:'hoops',n:'Hoops',c:['#e08636','#f4efe2','#2b3a5c'],d:'5'},
  {id:'retro',n:'Laced neck',c:['#8a2f2c','#efe2c2','#5a3a24'],d:'4',l:1,cover:{arm:.82}},
  {id:'keeper',n:'Goalkeeper',c:['#e8c63a','#2a3a5c','#d8573c'],d:'1',l:1,cover:{arm:.82}},
  {id:'chevron',n:'Chevron',c:['#2a3050','#f2ead6','#e0642f'],d:'11'}],
 draw(K,s,c){const id=s.id,L=s.l,old=id==='retro',J=(i,o={})=>K.fab(old?'twill':'jersey',c[i],{cr:.08,sc:old?.7:.8,...o}),f=J(0,id==='stripes'?{pat:'stripes',s:.062,k:.5,a:PI/2,c2:c[1]}:id==='hoops'?{pat:'stripes',s:.102,k:.5,c2:c[1]}:{}),tr=id==='chevron'?c[2]:id==='sash'?c[2]:id==='hoops'?c[2]:id==='stripes'?c[3]:c[1],rb=K.fab('rib',tr,{sc:.5,cr:0}),FT=(q)=>K.fab('felt',q,{cr:0});K.stc=K.shade(c[0],id==='stripes'||id==='sash'||id==='keeper'?-.28:.30);
  const R=shirt(K,{f,arm:.12,t1:L?.87:.55,cw:0,lk:'jersey',y0:a=>.282-.004*C(a),ease:(y,a)=>.0165+.009*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:L?null:t=>.0180+.013*ss(.05,.50,t),folds:{pit:1.1,waist:.8,elbow:L?1.3:0,all:.8,wy:.29}});
  ribEnd(K,R.cuffs,rb,{w:L?.018:.0125,h:.0028,bend:L?-2:0});
  const body=[K.C.y0(.284),(x,y,z)=>.603-y,K.C.noarm(.12)],lay=(g,cl,h=.0010)=>K.panel(g,[cl,...body],{off:h,edge:0,ink:0,uvr:0})[0];
  if(id==='sash'){const l=lay(J(1),(x,y,z)=>.030-ab((x-TX)*.77+(y-.445)*.64));for(const q of l)line(K,q,0,c[2],.0022,.0016);}
  if(id==='chevron'){lay(J(1),(x,y,z)=>.019-ab(y-.462-ab(x-TX)*.55)*.88,.0012);const o=FT(c[2]);for(const a of[0,PI]){const l=K.hline(v=>.4255+.060*ab(S(v)),a-1.05,a+1.05);K.band(l,[[.0052,.0012],[-.0052,.0012]],o,{ink:0});}}
  if(id==='keeper'){/* a broad zigzag band, padded elbows and shoulders */const z=K.fab('jersey',c[1],{pat:'zigzag',s:.034,k:.5,c2:c[2],cr:.05});for(const l of lay(z,(x,y)=>.047-ab(y-.452)))line(K,l,0,c[1],.0022,.0024);const qf=K.fab('quilt',c[1],{cr:0,sc:.6});for(const sd of[-1,1])K.patch(K.armSpot(sd,.55,-1.5),v=>{const w=.024*Math.sqrt(mx(.02,1-Math.pow(v*2-1,2)*.92));return[-w,w,-.036+.072*v];},qf,{nu:5,nv:7,th:.0046,puff:.003,off:.0004,stc:K.shade(c[1],.3),top:1});}
  if(id==='plain'||id==='hoops')for(const m of[-1,1])for(const e of id==='plain'?[-.0045,.0045]:[0]){const l=K.vline(m*1.62,.296,.470);line(K,l,e,id==='plain'?c[1]:c[2],.0012,id==='plain'?.0016:.0030);}
  /* the neck */if(old){const cf=K.fab('twill',c[1],{cr:.1,sc:.7});const q=K.spot(.548,0);blob(K,q,[[-.0055,.050],[-.0060,.010],[0,-.040],[.0060,.010],[.0055,.050]],K.fab('seam',K.shade(c[0],-.5),{cr:0}),.0010,2);for(const m of[-1,1]){const l=K.line(q,[[m*.0100,.046],[m*.0095,-.042]],{step:.010});K.band(l,[[.0052,.0004],[.0046,.0030],[-.0046,.0030],[-.0052,.0004]],cf,{ink:0});edge(K,l,m>0?-.0058:.0058,cf);}
   collar(K,cf,{w:.036,pt:.026,sp:.22,h:.0100,gap:.11,tab:0,stc:K.shade(c[1],-.3)});/* a leather lace, crossed */const lc=K.fab('leather',c[2],{cr:0}),P=(x,y,h)=>{const g=K.laid(q,x,y,h);return g.p;};for(let i=0;i<4;i++)for(const m of[-1,1])K.tube([P(-m*.0092,.030-i*.018,.0040),P(0,.021-i*.018,.0062+(m>0?.0012:0)),P(m*.0092,.012-i*.018,.0040)],.0016,5,lc,{n:4});K.sway(.4,()=>{for(const m of[-1,1])K.tube([0,1,2,3,4].map(i=>P(m*(.0092+.004*S(i*.9)),-.042-i*.0105,.0045+.001*i)),.0016,5,lc,{n:6});});}
  else if(id==='stripes'||id==='chevron'){vee(K,J(1),rb);neckRib(K,rb,{h:.020,th:.0046});}else neckRib(K,rb,{h:.022,th:.0050});
  /* figures: a big one behind, a small one on his chest */const fg=id==='stripes'?c[3]:id==='sash'?c[2]:id==='chevron'?c[2]:id==='hoops'?c[2]:id==='keeper'?c[1]:c[1],rm=id==='stripes'?c[0]:id==='sash'?c[0]:id==='hoops'?c[1]:id==='chevron'?c[1]:id==='keeper'?c[2]:K.shade(c[0],-.45),D=s.d,put=(q,k)=>{q=big(q,k);const w=.0165;[...D].forEach((d,i)=>num2(K,q,d,(i-(D.length-1)/2)*w*2,.034,FT(fg),rm));};
  if(old){const q=K.spot(.430,PI);K.patch(q,v=>[-.040,.040,-.045+.090*v],K.fab('twill',c[1],{cr:.1,sc:.7}),{nu:6,nv:7,th:.0016,stc:K.shade(c[1],-.35),top:1});num2(K,big({...q,p:q.p.map((v,i)=>v+q.n[i]*.0016)},2.0),D,0,.034,FT(c[0]),K.shade(c[0],-.35));}else put(K.spot(.425,PI),D.length>1?2.1:2.4);
  if(id==='plain'||id==='hoops')put(K.spot(.450,-.52),1.3);if(id==='sash')put(K.spot(.385,-.60),1.25);
  /* a badge: a shield with a ball */{const q=big(K.spot(old?.462:id==='keeper'?.525:id==='sash'?.500:.462,id==='chevron'||id==='keeper'?0:.52),id==='keeper'?.62:id==='chevron'?.0001:1.0);if(id!=='chevron'){const Sd=k=>[[-.0165,.018],[-.0080,.0150],[0,.0195],[.0080,.0150],[.0165,.018],[.0165,.000],[.0110,-.0130],[0,-.0215],[-.0110,-.0130],[-.0165,.000]].map(p=>p.map(v=>v*k));blob(K,q,Sd(1.08),FT(id==='sash'?c[1]:id==='plain'?c[1]:fg),.0014,2);blob(K,q,Sd(.86),FT(c[0]),.0028,2);CLO.flat.star(K,{...q,...K.laid(q,0,.0005)},.0098,FT(id==='stripes'?c[2]:id==='sash'?c[2]:c[1]),.0042);}}
 }});
/* ================= baseball shirt ================= */
CLO.add({id:'baseball',n:'Baseball shirt',slot:'top',cat:'tops',cover:{arm:.60,y0:.300,y1:.617},
 styles:[{id:'plain',n:'Raglan sleeves',c:['#f4efe4','#2c4468'],d:'27',cover:{arm:.66}},
  {id:'piped',n:'Piped',c:['#f1e8d0','#b8322e','#f7f2e2'],b:1,d:'5',cover:{arm:.40}},
  {id:'pin',n:'Pinstripe',c:['#f5f3ea','#2f6a4c','#2f6a4c','#d9a53c'],b:1,un:1,d:'34',cover:{arm:.80}},
  {id:'road',n:'Grey with stripes',c:['#b4b6b4','#9a2f36','#1f2a40'],d:'8',cover:{arm:.40}},
  {id:'sunny',n:'Coloured bands',c:['#f3ead2','#2f7f86','#6ab39c','#f0c24a','#20394a'],d:'16',cover:{arm:.40}},
  {id:'stars',n:'Stars',c:['#24283a','#f3ead2','#d8a43a','#c23c34'],b:1,un:1,d:'21',cover:{arm:.80}}],
 draw(K,s,c){const id=s.id,rg=id==='plain',J=(q,o={})=>K.fab(rg?'jersey':'canvas',q,{cr:.08,sc:rg?.9:.55,...o}),f=J(c[0],id==='pin'?{pat:'pin',s:.0190,k:1.2,c2:c[1]}:{}),tr=id==='road'?c[2]:id==='sunny'?c[4]:c[1],tf=K.fab('rib',tr,{sc:.5,cr:0}),cord=K.fab('satin',tr,{cr:0}),FT=q=>K.fab('felt',q,{cr:0});K.stc=K.shade(c[0],id==='stars'?.35:-.28);
  if(s.un)under(K,K.fab('jersey',id==='stars'?c[3]:c[2],{cr:.08}));
  const t1=rg?.72:.54,R=shirt(K,{f,sf:rg?J(c[1]):f,arm:rg?.05:.12,t1,cw:0,lk:'jersey',y0:a=>.274+.024*Math.pow(S(a),2),ease:(y,a)=>(s.un?.0190:.0165)+.008*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:rg?t=>.0140+.010*ss(.05,.30,t)*ss(.75,.5,t):t=>.0200+.015*ss(.05,.50,t),folds:{pit:1.1,waist:.7,elbow:rg?1:0,all:.8,wy:.29}});
  if(rg){ribEnd(K,R.cuffs,K.fab('rib',c[1],{sc:.5,cr:0}),{w:.014,h:.0024});neckRib(K,tf,{h:.0205,th:.0046});}
  else{hem(K,R.cuffs,f,{w:.010});if(id==='piped'||id==='pin'||id==='stars')cordOn(K,R.cuffs,cord,.0024,.0040,.0145);}
  if(s.b){/* buttons all the way down, a cord on either side that runs round the neck */front(K,.286,.592,f,{n:6,w:.0125,stc:K.stc,btn:{c:id==='stars'?c[2]:c[1],r:.0082}});for(const m of[-1,1]){const l=K.line(K.spot(.44,0),[[m*.0205,-.150],[m*.0205,.128]],{step:.013});cordOn(K,[l],cord);}neckRib(K,K.fab('rib',c[0],{sc:.5,cr:0}),{h:.0165,th:.0044});const N=[];for(let i=0;i<=30;i++){const a=.22+(TAU-.44)*i/30,q=K.proj([RX+S(a)*.0915,.5975-.0035*C(a),RZ+C(a)*.0915],0,4);N.push({p:q.p,n:q.n});}cordOn(K,[K.smooth(N.map(q=>q.p),false,null,.010)],cord);}
  if(id==='road'||id==='sunny'){/* a V with two buttons under it */vee(K,K.fab('jersey',id==='road'?c[2]:c[0],{cr:0}),tf,{w:.030,d:.030});neckRib(K,tf,{h:.0165,th:.0044});}
  const ring=(t0,t1,q)=>slBand(K,J(q),t0,t1);
  if(id==='road')for(const[a,b,i]of[[.385,.425,1],[.440,.480,2]])ring(a,b,c[i]);
  if(id==='sunny'){/* bands round belly and sleeves */[[.330,.355,1],[.355,.380,2],[.380,.405,3]].forEach(([a,b,i])=>K.panel(J(c[i]),[(x,y)=>y-a,(x,y)=>b-y,K.C.noarm(.12)],{off:.0010,edge:0,ink:0,uvr:0}));[[.34,.385,3],[.385,.43,2],[.43,.475,1]].forEach(([a,b,i])=>ring(a,b,c[i]));}
  /* figures and shapes of felt */const q0=big(K.spot(rg?.450:.478,0),rg?2.0:1.45),fg=id==='sunny'?c[4]:id==='road'?c[1]:id==='stars'?c[1]:c[1],rm=id==='piped'||id==='pin'?(id==='pin'?c[3]:K.shade(c[1],-.5)):id==='road'?c[2]:id==='stars'?c[3]:id==='sunny'?c[2]:K.shade(c[1],-.45),D=s.d,put=(q,w=.0165)=>[...D].forEach((d,i)=>num2(K,q,d,(i-(D.length-1)/2)*w*2,.034,FT(fg),rm));
  if(rg){put(q0);}else{put(big(K.spot(id==='sunny'?.480:.430,PI),id==='sunny'?1.7:2.2));if(id==='road'||id==='sunny')put(big(K.spot(.455,id==='road'?-.50:.50),1.05));else if(id!=='stars')put(big(K.spot(.400,-.62),.95));}
  if(id==='piped'||id==='pin'){/* two bats crossed over a ball */const q=big(K.spot(.468,.62),1.55);for(const m of[-1,1]){const l=K.line(big(q,1,m*.72),[[0,-.024],[0,.026]],{step:.007});K.band(l,[[.0040,.0026+.0012*(m>0?1:0)],[-.0040,.0026+.0012*(m>0?1:0)]],FT(id==='pin'?c[3]:c[1]),{ink:0,f:u=>.42+.75*ss(.35,.9,u),fs:1});}blob(K,q,round(0,.002,.0140,14),FT(K.shade(c[1],-.45)),.0052,1);blob(K,q,round(0,.002,.0122,14),FT('#fbf7ea'),.0066,1);for(const m of[-1,1])K.stitch(K.line(q,[-.8,-.4,0,.4,.8].map(a=>[m*(.0150-.0095*C(a)),.002+S(a)*.0105])),{h:.0080,c:id==='pin'?'#b8322e':c[1],d:.0042});}
  if(id==='stars'){CLO.flat.star(K,K.spot(.455,.60),.027,FT(c[2]),.0020);CLO.flat.star(K,K.spot(.455,-.60),.027,FT(c[2]),.0020);for(const sd of[-1,1])for(const u of[-.9,0,.9])CLO.flat.star(K,K.armSpot(sd,.34,u),.0135,FT(c[1]),.0016);}
 }});
/* ================= flannel shirt ================= */
CLO.add({id:'flannel',n:'Flannel shirt',slot:'top',cat:'tops',cover:{arm:.52,y0:.300,y1:.617},
 styles:[{id:'plain',n:'Plaid',c:['#a8322c','#22304a','#f0dfb8','#f2e8cf']},
  {id:'big',n:'Big checks',c:['#c23a30','#241d20','#d8c49a']},
  {id:'open',n:'Worn open',c:['#3f6e5c','#e8d8a8','#243a34','#f5f1e6']},
  {id:'hood',n:'With a hood',c:['#d09a3e','#4a3626','#f1e3c0','#a9abae']},
  {id:'cut',n:'Cut off',c:['#4a6a90','#ece0c4','#b8433a','#f1ead6'],cover:{arm:.10}},
  {id:'work',n:'Work shirt',c:['#6f7a4a','#2f3a2c','#e6d6a4','#8a5a34'],l:1,cover:{arm:.82}},
  {id:'dusk',n:'Shaded',c:['#7a4a72','#e8b070','#2c2a48','#f0e2c8']}],
 draw(K,s,c){const id=s.id,L=s.l,cut=id==='cut',op=id==='open',big2=id==='big',pt=big2?{pat:'gingham',s:.062,c2:c[1]}:{pat:'tartan',s:id==='work'?.040:id==='dusk'?.084:.058,k:.5,c2:c[1],c3:c[2]},f=K.fab('flannel',c[0],{cr:.35,...pt}),fb=K.fab('flannel',c[0],{cr:.2,...pt,a:PI/4}),inn=K.fab('flannel',K.shade(c[0],.32),{cr:0});K.stc=K.shade(c[big2?2:0],big2?0:id==='dusk'||id==='plain'?-.4:-.35);
  if(op){const w=K.fab('jersey',c[3],{cr:.1});inner(K,w,{y0:.284,n:0,w:.95,ease:(y,a)=>.0085+.0065*ss(.42,.34,y)});neckRib(K,K.fab('rib',c[3],{sc:.5,cr:0}),{h:.018,th:.0034,r:.0770});}
  const t1=cut?.20:L?.87:.60,OW=y=>.030+.030*ss(.50,.29,y)-.004*ss(.52,.60,y),R=shirt(K,{f,t1,cw:L?.034:0,lf:inn,open:op?OW:null,y0:a=>.264+.032*Math.pow(S(a),2),ease:(y,a)=>(op?.0225:.0175)+(op?.005:.009)*ss(.44,.29,y)+.003*C(a)*ss(.50,.36,y),sw:cut?()=>.020:L?null:t=>.0165+.012*ss(.08,.40,t),folds:{pit:1.3,waist:.9,elbow:L?1.4:.5,all:1,wy:.29},...(op?{neck:{f:.590,b:.606}}:{})});
  if(cut){/* no sleeves: a frayed edge */const th=K.fab('cotton',K.shade(c[1],.1),{cr:0});for(const l of R.cuffs){K.band(l,[[.010,-.003],[.002,.0026],[-.003,.0018],[-.005,-.001]],inn,{cr:60});const q=l.concat([l[0]]);fringe(K,q,th,{w:.0017,len:.0115,step:.0046,ns:1,h:.0010,sway:.05});}}
  else if(L)R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,t1,fb,{sf:f,b:2,btn:{c:c[2]}}));
  else{/* rolled up: the pale inside shows */for(const l of R.cuffs){K.band(l,[[.004,-.0060],[-.004,-.0046],[-.0060,.0020],[-.0034,.0075],[.0090,.0100],[.0175,.0088],[.0195,.0050],[.0196,-.0004]],inn,{cr:55});K.band(l,[[.0180,.0062],[.0195,.0092],[.0320,.0080],[.0350,.0040],[.0352,-.0004]],f,{cr:55});K.stitch(l,{s:.0040,h:.0098,c:K.stc});}}
  if(op){for(const l of R.front){K.band(l,[[.0190,-.0004],[.0180,.0030],[-.0010,.0038],[-.0030,.0010],[-.0014,-.0050],[.0160,-.0050]],fb,{cr:55});K.stitch(l,{s:.0045,h:.0046});K.stitch(l,{s:.0150,h:.0038});}for(let i=0;i<5;i++){const y=mix(.310,.530,i/4),q=K.spot(y,0),x=OW(y)+.0085;btn(K,{...q,...K.laid(q,x,0)},{c:c[1],h:.0036,r:.0078});}}
  else front(K,.272,.592,big2?fb:f,{n:7,stc:K.stc,btn:{c:id==='hood'?c[2]:id==='cut'?c[3]:id==='dusk'||id==='plain'?c[3]:c[2],r:.0086}});
  if(id==='hood'){const j=K.fab('jersey',c[3],{cr:.1});hoodDown(K,j,K.fab('jersey',K.shade(c[3],-.2),{cr:0}),{stc:K.shade(c[3],-.35)});const co=K.fab('cord',c[2],{cr:0,sc:.8}),me=K.fab('metal','#d4d8dd',{cr:0});K.sway(p=>ss(.555,.47,p[1])*.5,()=>{for(const m of[-1,1]){const l=[];for(let i=0;i<=6;i++)l.push(K.laid(K.spot(.560,0),m*(.026+.004*S(i*.7)),-.072*i/6,.0010+.0058*ss(0,1,i)).p);K.tube(l,.0032,6,co,{n:11});K.tube([l[6],l[6].map((v,i)=>v-(i===1?.014:0))],.0042,7,me,{n:2});}});}
  else collar(K,cut||big2?f:fb,{stc:K.stc,w:.042,pt:.034,sp:.24,...(op?{gap:.40,tab:0,h:.0095}:{})});
  yoke(K,id==='work'?K.fab('quilt',c[1],{cr:0,sc:.7}):f,{pleat:id==='plain'||op?1:0,pt:id==='work'?.018:0});
  if(id==='work'){/* a quilted yoke, leather elbows */const qf=K.fab('quilt',c[1],{cr:0,sc:.7}),e=K.panel(qf,[(x,y,z)=>y-(z>TZ?.532:.537)-(z>TZ?0:.018*0),(x,y,z)=>.602-y,K.C.noarm(.12),(x,y,z)=>z>TZ?ab(x-TX)-.0145:.05],{off:.0016,edge:0,ink:0,uvr:0});for(const l of e[0]){edge(K,l,-.0004,f,.0030);K.stitch(l,{s:.0045,h:.0030,c:c[2]});}for(const sd of[-1,1])K.patch(K.armSpot(sd,.58,-2.0),v=>{const w=.022*Math.sqrt(mx(.02,1-Math.pow(v*2-1,2)*.96));return[-w,w,-.031+.062*v];},K.fab('suede',c[3],{cr:.3}),{nu:5,nv:8,th:.0026,off:.0004,stc:K.shade(c[3],.45),top:1});}
  if(op){edge(K,K.vline(PI,.500,.292),0,f);}
  const bp={c:c[id==='cut'||id==='dusk'||id==='plain'?3:2]};
  if(id==='plain'||id==='work'||id==='dusk')for(const m of[-1,1]){pocket(K,K.spot(.462,m*.66),.046,.050,id==='plain'?fb:f,{flap:{btn:0}});btn(K,K.spot(.470,m*.66),{...bp,r:.0066,h:.0072});}
  else if(!op&&id!=='hood')pocket(K,K.spot(.462,.64),.048,.050,fb);
  if(cut){/* a patch, sewn on in haste */K.patch(big(K.spot(.350,-.62),1,.22),v=>[-.021,.021,-.021+.042*v],K.fab('denim',c[2],{cr:.1}),{nu:5,nv:5,th:.0026,stc:c[1],top:1});}
 }});
/* ================= western shirt ================= */
CLO.add({id:'western',n:'Western shirt',slot:'top',cat:'tops',cover:SC,
 styles:[{id:'plain',n:'Plain',c:['#7f9cbc','#f4ecd8'],tuck:1,cover:{y0:.302}},
  {id:'roses',n:'Roses',c:['#23212a','#c8303a','#5f8a4a','#f3ead6'],tuck:1,cover:{y0:.302}},
  {id:'fringe',n:'Fringed',c:['#d8b88a','#8a5630','#f2e4c4']},
  {id:'two',n:'Two-tone',c:['#f2e8d2','#2f7f86','#c8503a'],tuck:1,cover:{y0:.302}},
  {id:'check',n:'Checked',c:['#f3ecd9','#7a2f3a','#f3ecd9','#d9b45a']},
  {id:'stars',n:'Stars and a cord tie',c:['#9c2b34','#f3e6c4','#d9a93e','#241d22'],tuck:1,cover:{y0:.302}}],
 draw(K,s,c){const id=s.id,ck=id==='check',f=K.fab(id==='stars'?'satin':id==='plain'?'denim':'cotton',c[0],{cr:id==='stars'?.15:.4,sc:.72,...(ck?{pat:'gingham',s:.018,c2:c[1]}:{})}),yf=id==='fringe'?K.fab('suede',c[1],{cr:.25}):id==='two'||ck?K.fab('cotton',c[1],{cr:.3,sc:.72}):f,pc=id==='plain'||id==='stars'||id==='roses'?c[id==='roses'?3:1]:id==='two'?c[2]:c[2],pf=K.fab('felt',pc,{cr:0}),me=K.fab('metal',id==='check'?c[3]:id==='stars'?c[2]:'#d4d2cc',{cr:0}),pearl=K.fab('patent',id==='two'?c[2]:'#f8f3ea',{cr:0});K.stc=K.shade(c[0],id==='roses'?.35:-.30);
  const R=shirt(K,{f,y0:s.tuck?.288:null}),snap=(q,h=.0032)=>K.on(q,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[.0082,0],[.0084,.0016],[.0066,.0030],[.0060,.0024]],10,me,{cr:40});K.lathe([[.0062,.0022],[.0052,.0044]],9,pearl,{dome:.3,ink:0});}),h),B={f0:(q,h)=>snap(q,h)};
  const cf=id==='two'||ck||id==='fringe'?yf:f;R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.91,cf,{sf:cf,b:2,w:.042,link:snap}));
  const pl=id==='two'||ck?yf:f;front(K,s.tuck?.292:.276,.592,pl,{n:s.tuck?6:7,w:.0140,stc:K.stc,btn:B});
  /* yokes: two points in front, one deep one behind, with a cord along them */const Yf=x=>{const u=ab(x-TX);return .512-.034*mx(0,1-ab(u-.050)/.046);},Yb=x=>.528-.046*mx(0,1-ab(x-TX)/.082)+.010*S(PI*mn(1,ab(x-TX)/.082)),yk=K.panel(yf,[(x,y,z)=>(y-(z>TZ?Yf(x):Yb(x)))*.8,(x,y,z)=>z>TZ?ab(x-TX)-.0150:.05,(x,y,z)=>.603-y,K.C.noarm(.12)],{off:.0014,edge:0,ink:0,uvr:0});
  if(id==='fringe')for(const l of yk[0])fringe(K,l,yf,{len:.046,step:.0066,w:.0050,h:.0020});cordOn(K,yk[0],pf);for(const l of yk[0])edge(K,l,-.0032,f,.0010);
  collar(K,id==='two'||ck?yf:f,{stc:K.stc,w:.043,pt:.044,sp:.30,pw:.13,h:.0108});
  /* pockets like a smile, an arrow at each end */const smile=(q,w,g=f)=>{const P=[];for(let i=0;i<=8;i++){const u=i/4-1;P.push([u*w,-.0095*(1-u*u)]);}const l=K.line(q,P,{step:.006});cordOn(K,[l],pf,.0030,.0036);edge(K,l,.0038,g,.0012);edge(K,l,-.0038,g,.0012);for(const m of[-1,1]){const x=m*w;blob(K,q,[[x-m*.004,.0085],[x+m*.0105,.0010],[x-m*.0010,-.0085]],pf,.0030,1);}};for(const m of[-1,1])smile(big(K.spot(.436,m*.62),1.25),.024);
  if(id==='roses'){/* a rose with leaves on either side, buds behind */const rose=(q,k)=>{q=big(q,k);const e=k>1.5?1.7:1,r=i=>K.fab('satin',i?K.shade(c[1],i*.22):c[1],{cr:0}),gr=K.fab('satin',c[2],{cr:0});for(const a of[.6,2.5,4.3]){const b=big(q,1,a);blob(K,b,[[0,.008],[.0060,.016],[.0030,.0255],[0,.029],[-.0045,.022],[-.0055,.014]],gr,.0016,2);line(K,K.line(b,[[0,.012],[0,.026]],{step:.006}),0,K.shade(c[2],-.4),.0022,.0006);}blob(K,q,round(0,0,1,15).map(([x,y],i)=>[x*(i%3?.0155:.0128),y*(i%3?.0155:.0128)]),r(0),.0028*e,2);blob(K,q,round(.0008,.0006,.0104,10),r(1),.0042*e,e>1?2:1);blob(K,q,round(0,.0012,.0066,8),r(0),.0054*e,1);blob(K,q,round(.0004,.0014,.0030,6),r(-1.6),.0066*e,1);};for(const m of[-1,1]){rose(big(K.spot(.532,m*.80),1,m*.5),1.05);rose(K.spot(.350,m*.85),.95);rose(K.spot(.545,PI+m*.62),1.05);}rose(K.spot(.400,PI),1.9);}
  if(id==='stars'){const g=K.fab('satin',c[2],{cr:0}),w=K.fab('satin',c[1],{cr:0});for(const m of[-1,1]){CLO.flat.star(K,K.spot(.530,m*.74),.0150,g,.0030);CLO.flat.star(K,K.spot(.535,PI+m*.70),.0150,g,.0030);for(const[y,a,k]of[[.372,.52,.010],[.350,.95,.013],[.390,1.05,.008]])CLO.flat.star(K,K.spot(y,m*a),k,w,.0014);}CLO.flat.star(K,K.spot(.415,PI),.046,w,.0014);CLO.flat.star(K,K.spot(.415,PI),.034,g,.0030);
   /* two leather cords through a silver clasp */const lc=K.fab('cord',c[3],{cr:0,sc:.7}),q=K.spot(.535,0),P=(x,y,h)=>K.laid(q,x,y,h).p;K.sway(p=>ss(.52,.44,p[1])*.4,()=>{for(const m of[-1,1]){const l=[P(m*.012,.058,.010),P(m*.006,.030,.0092)];for(let i=0;i<=6;i++)l.push(P(m*(.0036+.006*i/6),.018-.100*i/6,.0074));K.tube(l,.0026,6,lc,{n:14});K.tube([l[8],l[8].map((v,i)=>v-(i===1?.015:0))],.0038,7,me,{n:2});}});blob(K,q,round(0,.022,1,14).map(([x,y])=>[x*.0150,.022+(y-.022)*.0125]),me,.0120,1);CLO.flat.star(K,{...q,...K.laid(q,0,.022)},.0088,K.fab('patent',c[0],{cr:0}),.0134);}
  if(id==='check'){edge(K,K.vline(PI,.478,.292),0,f);}
 }});
}
