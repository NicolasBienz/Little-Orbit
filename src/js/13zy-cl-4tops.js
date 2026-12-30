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
/* a cuff laid round the end of a sleeve: w wide, b buttons, opening at q (0 outside, + forward) */
const cuff=(K,l,sd,t1,f,o={})=>{const w=o.w??.034,h=o.h??.0040,q=o.q??.75,nb=o.b??1;K.band(l,[[.005,-.0062],[-.0024,-.0045],[-.0022,h*.6],[-.0004,h+.0005],[w-.003,h+.0005],[w,h-.0006],[w+.0008,-.0006]],f,{cr:44});edge(K,l,w+.0018,f);if(o.stc!==null)for(const s of[.0035,w-.0050])K.stitch(l,{s,h:h+.0011,c:o.stc});
 const T=w/K.AL;if(o.slit!==0){const a=K.armline(sd,q,t1-T-.115,t1-T+.01);K.band(a,[[.0052,.0002],[.0046,.0026],[-.0046,.0026],[-.0052,.0002]],o.sf||f,{ink:0});for(const s of[-1,1])edge(K,a,s*.0058,o.sf||f);}
 edge(K,K.armline(sd,q-.24,t1-.008,t1-T+.004),0,f,h+.0010);for(let i=0;i<nb;i++){const s=K.armSpot(sd,t1-T*(nb>1?.26+.48*i:.52),q+.02);o.link?o.link(s,h):btn(K,s,{r:.0074,h:h+.0005,c:o.bc,...o.btn});}};
/* the button strip down the front with its buttons. w half its width */
const front=(K,y0,y1,f,o={})=>{const w=o.w??.0130,h=o.h??.0032,p=K.placket(y0,y1,f,{w,h,n:o.n??6,x:o.x,stc:o.stc,holes:0,btn:0,k0:o.k0??.09,k1:o.k1??.955});for(const s of[-1,1])edge(K,p.L,s*(w+.0007),f);for(const q of p.at){if(o.hole!==0)K.on(q,()=>{const V=[[-.0009,-.0125,0],[.0009,-.0125,0],[.0009,.0125,0],[-.0009,.0125,0]];K.raw(V,[[0,1,2,3]],K.fab('seam',K.shade(f.c,-.45),{cr:0}),{ink:0});},h+.0007);o.btn?.f0?o.btn.f0(q,h):btn(K,q,{h,c:o.bc,...o.btn});}return p;};
/* the yoke: a piece laid over the shoulders behind, down to y, with a box pleat and a loop in the middle */
const yoke=(K,f,o={})=>{const y=o.y??.537,a=o.a??.80,L=K.hline(q=>y+(o.pt||0)*ab(q-PI)-.0,PI-a,PI+a);edge(K,L,0,f);K.stitch(L,{s:.0036,c:o.stc,h:.0008});K.stitch(L,{s:-.0036,c:o.stc,h:.0008});if(o.pleat!==0){for(const x of[-1,1]){const l=K.vline(PI+x*.105,y-.004,y-.105);edge(K,l,0,f);}K.band(K.line(K.spot(y,PI),[[-.007,0],[.007,0]],{step:.004}),[[.0032,.0004],[.0028,.0034],[-.0028,.0034],[-.0032,.0004]],o.lf||f,{ink:0});}};
const pocket=(K,q,w,h,f,o={})=>{K.pocket(q,w,h,f,{stc:K.stc,...o});const p=(o.pt??.18)*w*.5,x=w/2+.0006,y=h/2;edge(K,K.line(q,[[-x,y],[-x,-y],[0,-y-p-.0006],[x,-y],[x,y],[-x,y]],{step:.007}),0,f,.0006);};
/* a shirt's body with its sleeves. o: f, sf (sleeves), t1 where they end, sw, y0 hem, ease, nk (NECK options), lk/lp kind and pattern inside */
const shirt=(K,o)=>{const t1=o.t1??.95,lng=t1>.7,cw=(o.cw??.034)/K.AL,sw=o.sw||(lng?t=>.0125+.0105*ss(.10,.40,t)-.0135*ss(t1-cw-.17,t1-cw+.02,t):t=>.017+.010*ss(.05,t1,t)),y0=o.y0||(a=>.268+.026*Math.pow(S(a),2)-.004*ss(.2,-1,C(a))),n0=K.C.neck;if(!o.nlin)K.C.neck=q=>K.seamCut(n0(q));
 const ao=(x,y,z)=>{const d=hyp(x-RX,z-RZ);return 1-(o.ao??.30)*ss(.150,.100,d)*ss(.545,.570,y);};
 const R=K.top({fab:o.f,sfab:o.sf,ease:NECK(o.ease||((y,a)=>.0145+.006*ss(.42,.29,y)+.003*C(a)*ss(.50,.36,y)),o.nk),y0,neck:o.neck||{f:.596,b:.606},t1,sw,arm:o.arm??.12,lining:o.lf||K.fab(o.lk||'cotton',K.shade(o.f.c,-.14),{...o.lp,cr:0}),lind:.022,folds:o.folds||{pit:1.2,waist:.7,elbow:lng?1.4:0,all:.8,wy:.285},open:o.open,sh:o.sh?(x,y,z)=>ao(x,y,z)*o.sh(x,y,z):ao,h:o.h||.0130,clip:o.clip,sclip:o.sclip,seam:false});
 for(const l of R.arm){edge(K,l,.0003,o.f);if(o.stc!==null)K.stitch(l,{s:.0042,c:o.stc,h:.0008});}
 if(o.hem!==0)K.hem(R.hem,o.f,{w:.010,h:.0016,stc:o.stc});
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
}
