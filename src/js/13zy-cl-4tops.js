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
const btn=(K,s,o={})=>{const r=o.r??.0084,f=o.f||K.fab(o.kind||'smooth',o.c||'#f4ecd8',{cr:0}),th=o.th??r*.42,h=o.h??.0012;K.on(s,()=>{K.along([0,0,0],[0,0,1],()=>K.lathe(o.dome?[[r,0],[r,th*.5],[r*.72,th*1.05]]:[[r,0],[r,th*.8],[r*.84,th],[r*.68,th*.62]],o.seg||11,f,{cr:34,dome:o.dome?.35:.01,ink:o.ink}));if(!o.dome&&o.holes!==0){const V=[],F=[],W=[],G=[],z=th*.66,q=r*.115;for(const[x,y]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const n=V.length,cx=x*r*.27,cy=y*r*.27;V.push([cx-q,cy-q,z],[cx+q,cy-q,z],[cx+q,cy+q,z],[cx-q,cy+q,z]);F.push([n,n+1,n+2,n+3]);}for(const y of[1,-1]){const n=W.length,k=r*.055;W.push([-r*.27,y*r*.27-k,z+.0005],[r*.27,y*r*.27-k,z+.0005],[r*.27,y*r*.27+k,z+.0005],[-r*.27,y*r*.27+k,z+.0005]);G.push([n,n+1,n+2,n+3]);}K.raw(V,F,K.fab('seam','#2a1d16',{cr:0}),{ink:0});K.raw(W,G,K.fab('seam',o.tc??K.stc??'#f2e6c8',{cr:0}),{ink:0});}},h);};
/* a flat shape too big for CLO.flat.fan: rings from its middle out, so it follows the round of his back. P its outline */
const blob=(K,q,P,f,h,nr=3)=>{const n=P.length,V=[K.laid(q,0,0,h).p],U=[[0,0]],F=[];let cx=0,cy=0;for(const p of P){cx+=p[0]/n;cy+=p[1]/n;}V[0]=K.laid(q,cx,cy,h).p;U[0]=[cx,cy];for(let j=1;j<=nr;j++)for(const p of P){const x=mix(cx,p[0],j/nr),y=mix(cy,p[1],j/nr);V.push(K.laid(q,x,y,h).p);U.push([x,y]);}let A=0;P.forEach((a,i)=>{const b=P[(i+1)%n];A+=a[0]*b[1]-a[1]*b[0];});for(let i=0;i<n;i++){const k=(i+1)%n;F.push([0,1+i,1+k]);for(let j=1;j<nr;j++){const a=1+(j-1)*n,b=a+n;F.push([a+i,b+i,b+k,a+k]);}}if(A<0)for(const t of F)t.reverse();K.raw(V,F,f,{cr:60,ink:0,uv:(p,i)=>U[i]});};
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
const shirt=(K,o)=>{const t1=o.t1??.95,lng=t1>.7,cw=(o.cw??.034)/K.AL,sw=o.sw||(lng?t=>.0125+.0105*ss(.10,.40,t)-.0135*ss(t1-cw-.17,t1-cw+.02,t):t=>.017+.010*ss(.05,t1,t)),y0=o.y0||(a=>.268+.026*Math.pow(S(a),2)-.004*ss(.2,-1,C(a))),n0=K.C.neck;if(!o.nlin)K.C.neck=q=>K.seamCut(n0(q));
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
  R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.95,wh,{sf:f,btn:bo,b:id==='white'||id==='check'?2:1,w:id==='banker'||id==='dress'?.041:.034,...(id==='banker'||id==='dress'?{link}:{})}));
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
  if(V){R.cuffs.forEach((l,i)=>cuff(K,l,i?1:-1,.95,sf,{btn:bs}));for(const l of R.arm)K.band(l,[[.010,-.0004],[.010,.0030],[.004,.0046],[-.004,.0052],[-.0065,.0020],[-.005,-.0010]],rb,{uv:(x,y)=>[x,y],cr:70});}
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
}
