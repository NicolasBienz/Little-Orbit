/* ---------- clothes: whole outfits (slot full) ----------
   Suits and evening dress. Kit and manual: 13zy-cl-0kit, notes/clothes.md. What several outfits share stands first (CLO.of): fronts with two edges of their own, lapels, a shirt with collar, tie or bow, trousers with a crease. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,{TX,TZ,X0,torR,legAt}=CLO.m,num=v=>typeof v==='function'?v:()=>v;
const O=CLO.of={};
/* what is drawn in f goes less and less with the arms the lower it is: a jacket's side doesn't fly up at its hem when he lifts them */
O.calm=(K,f,y0=.35,y1=.50)=>{if(!K.calm){K.calm=[];const d=K.done;K.done=()=>{const r=d(),p=r.g.attributes.position.array,w=r.g.attributes.aCf.array;for(const[a,b,u,v]of K.calm)for(let i=a;i<b;i++)w[i*4+3]*=K.ss(u,v,p[i*3+1]);return r;};}const a=K.count()[0],r=f();K.calm.push([a,K.count()[0],y0,y1]);return r;};
/* a top whose body is calm and whose sleeves are not */
O.top=(K,o)=>{const p=K.panel;K.panel=(f,c,q={})=>q.sleeve?p(f,c,q):O.calm(K,()=>p(f,c,q));try{return K.top(o);}finally{K.panel=p;}};
O.belt=(K,...a)=>O.calm(K,()=>K.belt(...a));O.lowband=(K,...a)=>O.calm(K,()=>K.band(...a));
/* a line the other way round · from low to high · the part between two heights */
O.rev=L=>{const R=[...L].reverse().map(q=>({...q,d:q.d.map(v=>-v)}));R.loop=L.loop;R.len=L.len;return R;};
O.up=L=>L[0].p[1]>L[L.length-1].p[1]?O.rev(L):L;
O.seg=(L,y0,y1=9)=>{const R=L.filter(q=>q.p[1]>=y0&&q.p[1]<=y1);R.loop=false;R.len=L.len*(R.length-1)/mx(1,L.length-1);return R;};
/* an open front: his left edge at l(y), his right one at r(y) beside the middle */
O.front=(l,r)=>(x,y,z)=>z<TZ?.05:mx(x-TX-l(y),r(y)-(x-TX));
/* the two edges [his right, his left], from the hem up */
O.edges=E=>{let L=E.filter(l=>l.some(q=>q.p[1]>.5));if(L.length===1){/* closed below: one V, taken apart at its lowest spot */const l=L[0];let k=0;l.forEach((q,i)=>{if(q.p[1]<l[k].p[1])k=i;});L=[l.slice(0,k+1),l.slice(k)].map(r=>{r.loop=false;r.len=l.len*(r.length-1)/(l.length-1);return r;});}return O.side(L.slice(0,2).map(O.up));};
O.side=L=>L.sort((a,b)=>a.reduce((s,q)=>s+q.p[0],0)/a.length-b.reduce((s,q)=>s+q.p[0],0)/b.length);
/* a line drawn round a flat piece */O.out=(K,q,P,h,f,t)=>O.pipe(K,P.map(p=>K.laid(q,p[0],p[1],h).p),.0009,O.ink(K,f,t));
/* a thin line through points in space (an edge drawn in ink, piping) */
O.pipe=(K,P,r,f,seg=4)=>K.tube(P,r,seg,f,{n:P.length-1,ink:0});
O.ink=(K,f,t=-.42)=>K.fab('seam',K.shade(f.c,t),{cr:0});
/* the edge of a flap P(u,v), drawn */
O.edge=(K,P,f,o={})=>{const n=o.n||18,L=[],e=o.e??1.0;if(o.end)L.push(P(0,.62));for(let i=0;i<=n;i++)L.push(P(i/n,e));if(o.end)L.push(P(1,.62));O.pipe(K,L,o.r||.0011,o.f||O.ink(K,f,o.t));};
O.seam=(K,l,f,t=-.30)=>K.band(l,[[.0007,.0004],[-.0007,.0004]],O.ink(K,f,t),{ink:0});
/* a button that costs a third of K.button: a rim, a hollow, a cross of thread */
O.btn=(K,q,o={})=>{const r=o.r??.0072,f=o.f||K.fab('smooth',o.c||'#f4ecd8',{cr:0}),n=o.n||9,V=[],F=[],pf=[[1,0],[1,.36],[.72,.36],[.58,.20]];pf.forEach(([a,h])=>{for(let i=0;i<n;i++)V.push([S(i/n*TAU)*a*r,C(i/n*TAU)*a*r,h*r]);});V.push([0,0,.20*r]);for(let j=0;j<3;j++)for(let i=0;i<n;i++){const k=(i+1)%n;F.push([j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k]);}for(let i=0;i<n;i++)F.push([3*n+i,4*n,3*n+(i+1)%n]);
  K.on(q,()=>{K.raw(V,F,f,{ink:0,cr:o.cr??40});if(o.x!==0){const t=K.fab('smooth',o.xc||'#2a1d16',{cr:0}),a=r*.34,b=r*.10,W=[],G=[];for(const[x,y]of[[1,1],[-1,1]]){const k=W.length,u=x*.7,v=y*.7;W.push([-a*u-b*v,-a*v+b*u,r*.26],[a*u-b*v,a*v+b*u,r*.26],[a*u+b*v,a*v-b*u,r*.26],[-a*u+b*v,-a*v-b*u,r*.26]);G.push([k+3,k+2,k+1,k]);}K.raw(W,G,t,{ink:0});}},o.h??.0012);};
/* a strip up the front (over the middle at x) with stitches and buttons */
O.placket=(K,y0,y1,f,o={})=>{const w=o.w??.0085,h=o.h??.0022,L=K.line(K.spot((y0+y1)/2,0),[[o.x||0,-(y1-y0)/2],[o.x||0,(y1-y0)/2]],{step:.016});K.band(L,[[w,.0002],[w,h],[-w,h],[-w,.0002]],f,{ink:0,cr:30});if(o.stc!==undefined)for(const s of[-1,1])K.stitch(L,{s:s*(w-.0022),h:h+.0005,c:o.stc});const n=o.n||5;for(let i=0;i<n;i++)O.btn(K,K.spot(K.mixn(y0,y1,n>1?.06+.88*i/(n-1):.5),(o.x||0)/.125),{h,...o.btn});};
/* a flat shape from its outline on the cloth, bent a little out in the middle: ties, tongues, badges */
O.tie=(K,f,o={})=>{const y1=o.y1??.566,y0=o.y0??.345,w=o.w??.021,k=o.k||0,off=o.off??.001;
  const q=K.spot((y0+y1)/2,0),H=(y1-y0)/2;K.sway(p=>.10*K.ss(y1-.03,y0,p[1]),()=>K.patch(q,v=>v<.001?[-.0015,.0015,-H]:[-w*mn(1,v*4.5)*(1-.52*K.ss(.12,.95,v)),w*mn(1,v*4.5)*(1-.52*K.ss(.12,.95,v)),-H+(2*H-.012)*v],f,{th:.0032,nu:4,nv:14,off,puff:.0022}));
  /* the knot, with its dimple */const n=K.spot(y1-.010,0);K.patch(n,v=>[-.0112-.0062*v,.0112+.0062*v,-.020+.036*v],o.kf||f,{th:.0060,nu:6,nv:5,off:off+.0045,puff:.0060});if(o.bar)K.on(K.spot(o.bar,0),()=>K.box(.030,.0042,.003,o.m,{ch:.0008,ink:0}),off+.0062);};
O.bow=(K,f,o={})=>{const y=o.y??.566,k=o.s||1,q=K.spot(y,0);K.on(q,()=>{for(const m of[-1,1]){K.sheet((u,v)=>{const t=S(PI*mn(1,.10+v*.55));return[m*(.003+.037*v)*k,(u-.5)*(.013+.032*Math.pow(v,.8)-(v>.86?.006*(v-.86)/.14:0))*k,(.003+.0100*t+.0030*C((u-.5)*3*PI)*(1-v))*k-.024*v*v*k];},6,6,f,{from:[0,0,-.06],th:.0045,cr:60,sh:(u,v)=>.72+.28*K.ss(0,.35,v)+.0*u});if(o.back!==0)K.sheet((u,v)=>[m*(.004+.034*v)*k,(u-.5)*(.012+.024*v)*k-.006*v,(-.002-.026*v*v)*k],4,4,f,{from:[0,0,-.06],th:.003,ink:0});}
   K.raw(...CLO.ball(.0092*k,12,8,(a,b)=>1+.08*C(a*4)),o.kf||f,{cr:70});},o.h??.008);};
/* shirt: only what is to be seen of it (between the lapels), with a collar that reaches his chin and buttons. w(y) half as wide as it's drawn */
O.shirt=(K,f,o={})=>{const nk=K.neck(o.neck||{f:.570,b:.606}),y0=o.y0??.33,w=num(o.w??.075),ea=o.ease??.012;K.cloth({top:{ease:(y,a)=>ea-(ea-.007)*K.ss(.545,.590,y)},folds:K.folds({all:.25}),y0:y0-.01,y1:.612,h:.0145,arm:null});const cl2=[K.C.neck(nk),(x,y,z)=>mx(mn(z-TZ+.03,w(y)-ab(x-TX)),y-(o.yk??.545)),K.C.y0(y0)];const R=K.panel(f,cl2,{lining:f,lind:.02});
  if(o.pl!==0)O.placket(K,y0+.004,(o.neck?.f??.570)-.010,f,{n:o.n||6,stc:o.stc,btn:{r:.0050,n:7,...(o.btn||{})}});
  if(o.collar!==0)for(const l of R[0])O.collar(K,l,o.cf||f,{w:o.cw,stc:o.stc,...o.co});return R;};
/* a turned-down collar that stands up to his chin first; pt = how far the points reach, gap at the throat */
O.collar=(K,l0,f,o={})=>{const l=l0.loop?K.openAt(l0,0,o.gap??.012):l0,W=o.w??.036,e=u=>mn(u,1-u),pt=o.pt??.020,q=K.flap(l,u=>W+pt*K.ss(.15,.015,e(u)),f,{up:u=>(o.up??.026)*(1-(o.dip??.25)*K.ss(.16,0,e(u))),sk:u=>(u<.5?-1:1)*(o.sk??-.016)*K.ss(.16,0,e(u)),h:o.h??.0046,nv:6,nu:o.nu||22,stc:o.stc,sti:.0045,lin:o.lin,d:{uvs:(u,v)=>[u*l.len,-v*W*1.6]}});if(o.line!==0)O.edge(K,q,f,{end:1,n:22,t:o.t??-.40});return q;};
/* lapels on the two edges from height yb up: w how wide, pk > 0 a peak, < 0 a notch */
O.lapels=(K,E,yb,f,o={})=>{for(const e of E){const q=O.seg(e,yb,o.y1||9);if(q.length<4)continue;const W=o.w??.040;const P=K.flap(q,o.shawl?u=>W*(.10+.90*K.ss(0,.55,u))*(1-.10*K.ss(.8,1,u)):u=>W*mx(.04,Math.pow(K.ss(0,.88,u),.85)),f,{h:.0052,puff:.0034,nv:5,nu:16,sk:u=>(o.pk??-.010)*K.ss(.62,1,u),stc:o.stc,th:.0038,lin:o.lin,d:{uvs:(u,v)=>[v*W,u*q.len]}});O.edge(K,P,f,{t:o.t,f:o.ef});const T=[];for(let i=1;i<=5;i++)T.push(P(1,i/5));O.pipe(K,T,.0011,o.ef||O.ink(K,f,o.t));}};
/* trousers with a crease, hem on the shoe; side: a satin stripe */
O.trousers=(K,f,o={})=>{const fl=o.flare||0,y0=o.y0??.098,ro=o.w??.0105;const R=K.pants({fab:f,ease:o.ease??.010,y1:o.y1??.345,w:(y,q)=>ro+(fl?fl*Math.pow(K.ss(.235,.075,y),1.2):.013*K.ss(.19,.115,y))+.005*K.ss(.17,.115,y)*C(q)+.0025*Math.pow(mx(0,C(q)),12)*K.ss(.112,.15,y),y0:(sd,q)=>y0+(o.slope??.010)*C(q),folds:{knee:o.kn??.55,ankle:fl?0:.7,all:.2},lining:o.lin||f,lind:fl?.05:.025,h:o.h||.0112,sh:o.sh});
  if(o.cuff){for(const l of R.legs)K.band(l,[[.004,-.004],[-.004,-.003],[-.005,.001],[-.002,.0056],[.018,.0064],[.0205,.0048],[.0205,.001]],o.cuff===1?f:o.cuff,{cr:40});}else K.hem(R.legs,f,{w:.011,h:.0020,st:o.st});
  for(const sd of[-1,1]){if(o.crease!==0)K.band(K.legline(sd,0,y0+(o.cuff?.030:.020),.268),[[.0022,.0001],[0,.0030],[-.0022,.0001]],f,{ink:0,cr:25});if(o.side)K.band(K.legline(sd,sd*PI/2,y0+.014,.300),[[.0066,.0003],[.006,.0018],[-.006,.0018],[-.0066,.0003]],o.side,{cr:30,ink:0});else O.seam(K,K.legline(sd,sd*PI/2,y0+.022,.262),f);}return R;};
/* a rounded front corner at the hem */O.rnd=(y,r=.034,y0=.268)=>{const t=mx(0,mn(1,(y0+r-y)/r));return r*.85*(1-Math.sqrt(1-t*t));};
/* a jacket pocket with its flap */
O.flapPocket=(K,...a)=>O.calm(K,()=>O.flapPocket1(K,...a));O.flapPocket1=(K,y,a,w,h,f,o={})=>{const q=K.spot(y,a),r=o.r||0;K.patch(q,v=>[-w/2,w/2,u=>-h/2+(o.pt||0)*(1-ab(2*u-1))*-1*(1-v)+h*v+r*(u-.5)*2],f,{th:.0034,nu:5,nv:3,off:.0006,stc:o.stc,puff:.001});K.band(K.line(q,[[-w/2-.001,h/2+.0012-r],[w/2+.001,h/2+.0012+r]]),[[.0024,.0003],[.0021,.0036],[-.0021,.0036],[-.0024,.0003]],f,{ink:0});const m=o.pt||0;O.out(K,q,[[-w/2,h/2-r],[-w/2,-h/2-r],[0,-h/2-m],[w/2,-h/2+r],[w/2,h/2+r]],.0030,f);};
/* the breast pocket with a folded cloth */
O.square=(K,f,sq,a=.62,y=.474,kind=0)=>{const q=K.spot(y,a);if(sq)K.on(q,()=>{for(const[x,h,r]of kind?[[-.008,.014,.35],[.001,.019,.05],[.010,.013,-.35]]:[[0,.009,0]])K.at(x,kind?0:.0045,0,()=>kind?K.cut([[-.0085,-.004],[.0085,-.004],[.0065,h*.55],[0,h],[-.0065,h*.55]],.0026,sq,{ink:0}):K.box(.027,h*1.5,.0026,sq,{ch:.0005,ink:0}),0,0,r);},.0026);K.band(K.line(q,[[-.0165,-.002],[.0165,.001]]),[[.0052,.0003],[.0048,.0046],[-.0048,.0046],[-.0052,.0003]],f,{cr:36});};
/* the white of the shirt under the sleeves */
O.cuffs=(K,cuffs,f,o={})=>{const e=o.e??.013;for(const l of cuffs)K.band(l,[[.012,-.0100],[-e,-.0100],[-e-.0012,-.0085],[-e,-.0062],[.012,-.0052]],f,{cr:40});if(o.m)for(const sd of[-1,1]){}};
/* the whole jacket. o: f, lap (lapels), lin, y0, l, r (the edges by height), yb (where the lapels begin), btn [[y,x],..], cols: cf collar cloth ... → its lines */
O.jacket=(K,o)=>{const f=o.f,e=o.ease??.030,R=O.top(K,{fab:f,sfab:o.sf,ease:o.ef||((y,a)=>e+.011*K.ss(.37,.268,y)-.007*K.ss(.085,.0,ab(y-.395))*K.ss(.4,1.1,ab(a))-(e-.0185)*K.ss(.545,.592,y)*K.ss(.2,.7,ab(a))-.004*C(a)*K.ss(.42,.34,y)),y0:o.y0??.268,neck:o.neck||{f:.560,b:.602},t1:o.t1??.88,sw:o.sw||((t,q)=>.024+.006*K.ss(.10,.30,t)*K.ss(.9,.5,t)),arm:.11,lining:o.lin,slining:o.slin||o.lin,lind:o.lind??.05,folds:o.folds||{pit:.40,waist:.16,elbow:.95,all:.12,wy:.285},rad:.20,armw:.03,h:o.h||.0140,clip:[O.front(o.l,o.r)],stc:o.stc});
  R.edges=O.edges(R.more[0]);for(const l of R.cuffs)K.hem(l,f,{w:.010,h:.0018,st:o.st});O.calm(K,()=>{for(const l of R.hem)K.hem(l,f,{w:.010,h:.0018,st:o.st});});for(const l of R.more[0])K.hem(l,f,{w:.009,h:.0018,st:o.st});/* closed: his left side lies over the right one */if(o.lap)K.band(K.line(K.spot(.34,0),[[o.lap,o.lap0??-.050],[o.lap,o.yb-.342]]),[[.0085,.0002],[.0080,.0020],[-.0010,.0022],[-.0018,.0002]].map(q=>[q[0]*(o.ls||1),q[1]]),f,{cr:30});return R;};
/* a watch chain from pocket to pocket */
O.chain=(K,f,y,x0,x1,dip=.016)=>{const n=11;for(let i=0;i<=n;i++){const t=i/n,q=K.spot(y-dip*4*t*(1-t),K.mixn(x0,x1,t)/.125);K.on(q,()=>K.along([0,0,0],i&1?[0,0,1]:[0,1,.6],()=>K.ring(.0044,.0012,f,{n:6,seg:3,ink:0})),.0050,.3);}};
/* ================= suit ================= */
CLO.add({id:'suit',n:'Suit',slot:'full',cat:'outfits',cover:{arm:.84,y0:.262,y1:.556,leg:.104,top:.106},
 styles:[{id:'classic',n:'Classic',c:['#2c3a57','#f6f3ea','#a8322e','#8c98b4'],k:'flannel'},
  {id:'three',n:'Three-piece',c:['#3a3d46','#f6f3ea','#7d2438','#d9b45a','#a9adb8'],k:'flannel',pat:{pat:'pin',s:.017,k:.30},vest:1,open:1},
  {id:'double',n:'Double-breasted',c:['#23252d','#e9e2d0','#c9a240','#8f929c'],k:'twill',pat:{pat:'pin',s:.024,k:.42},dbl:1,pk:.016,w:.054},
  {id:'tweed',n:'Tweed',c:['#8a6a44','#efe6cf','#3f6048','#5a3a24','#c98a3c'],k:'tweed',pat:{pat:'pane',s:.040,k:.32},vest:1,open:1,bow:1,patch:1},
  {id:'summer',n:'Summer',c:['#efe6d0','#9cc3d6','#c9b48a','#b0713a'],k:'canvas',open:1,camp:1,cuff:1},
  {id:'checks',n:'Loud checks',c:['#d9a53a','#f7f1df','#2f6f6a','#9c3a24','#f4e6bc'],k:'flannel',pat:{pat:'tartan',s:.046},vest:1,open:1,bow:1.35,cuff:1},
  {id:'disco',n:'Disco',c:['#f4efe4','#e2592c','#f4efe4','#e0b24a'],k:'satin',open:1,flare:.050,big:1,w:.054,cover:{leg:.100}}],
 draw(K,s,c){const id=s.id,cc=q=>c[q]||c[0],pt=s.pat?{...s.pat,c2:id==='tweed'?c[4]:id==='checks'?c[3]:c[c.length-1],c3:id==='checks'?c[4]:cc(3)}:{},f=K.fab(s.k,c[0],{cr:.12,...pt,sc:s.k==='canvas'?.6:1}),lin=K.fab('satin',id==='classic'||id==='double'?c[2]:id==='three'?c[2]:id==='summer'?c[1]:id==='disco'?c[1]:c[2],{cr:.2}),wh=K.fab('cotton',c[1],{cr:.25,...(id==='summer'?{pat:'stripes',s:.010,k:.4,a:PI/2,c2:'#f4f6f4'}:{})}),
   bt=K.fab(id==='tweed'?'leather':'smooth',id==='tweed'?c[3]:id==='disco'?c[3]:id==='checks'?c[3]:K.shade(c[0],id==='summer'?-.45:-.55),{cr:0}),au=K.fab('metal',c[3]&&(id==='three'||id==='disco')?c[3]:'#d9b45a',{cr:0});K.stc=id==='summer'?c[2]:K.shade(c[0],id==='disco'?-.18:.22);
  /* trousers with belt or braces hidden */O.trousers(K,f,{y1:s.open?.345:.300,flare:s.flare,cuff:s.cuff?1:0,y0:s.flare?.072:.098,slope:s.flare?-.004:.010,st:0,lin:K.fab('cotton',K.shade(c[0],-.2),{cr:0})});
  if(s.open&&!s.vest)O.belt(K,.340,.020,K.fab('leather',id==='disco'?'#f4efe4':c[3],{cr:.1}),{mc:'#d9b45a',buckle:s.big?'ring':'bar'});
  /* shirt */const V=s.open?.085:.060;O.shirt(K,wh,{y0:s.vest?.44:s.open?.345:.385,w:V,ease:.013,cw:s.big?.056:.036,neck:s.camp||s.big?{shape:'v',f:s.big?.500:.530,w:.055,b:.598}:null,pl:s.vest&&!s.open?0:1,n:s.vest?3:5,co:s.big?{up:.012,gap:.003,pt:.034,sk:-.02}:s.camp?{up:.012,gap:.004,pt:.016}:{},stc:K.shade(c[1],-.18)});
  if(!s.camp&&!s.big){const t=id==='classic'?K.fab('satin',c[2],{pat:'stripes',s:.022,k:.32,a:.7,c2:'#f0dcae',cr:.1}):id==='double'?K.fab('satin',c[2],{cr:.1,pat:'dots',s:.013,k:.3,c2:'#fff4d0'}):id==='three'?K.fab('satin',c[2],{pat:'dots',s:.011,k:.34,c2:'#f6e8d0',cr:.1}):id==='tweed'?K.fab('knit',c[2],{sc:.6,cr:.1}):K.fab('satin',c[2],{pat:'dots',s:.019,k:.55,c2:c[1],cr:.1});if(s.bow)O.bow(K,t,{s:s.bow,y:.574});else O.tie(K,t,{y1:.580,y0:s.vest?.43:.355,off:.0035,w:.020,bar:s.vest?0:.470,m:au});}
  if(s.vest){/* waistcoat: a deep V, two points below, buttons */const vf=id==='tweed'?K.fab('tweed',c[2],{cr:.3}):id==='checks'?K.fab('satin',c[2],{cr:.2}):f,yv=.468,E2=y=>.0035+.050*K.ss(yv,.585,y)+.028*K.ss(.322,.290,y);
    K.cloth({top:{ease:(y,a)=>.021+.002*C(a)},folds:K.folds({waist:.3,all:.2,wy:.31}),y0:.285,y1:.60,h:.0145});const r=K.panel(vf,[(x,y,z)=>mn(z-TZ+.035,.108-ab(x-TX)),K.C.y0(a=>.300-.012*K.ss(.42,.12,ab(ab(a)-.16))*1.0),(x,y,z)=>.572-y,O.front(y=>mx(.0035,E2(y)),y=>-E2(y)+.007*K.ss(yv+.02,yv,y)*K.ss(.300,.322,y))],{lining:lin,lind:.03});
    for(const l of O.edges(r[3]))K.hem(l,vf,{w:.0075,h:.0016,st:id==='tweed'?1:0});K.hem(r[1],vf,{w:.0085,h:.0016,st:0});for(let i=0;i<5;i++)O.btn(K,K.spot(.338+i*.029,-.0005/.12),{h:.0022,r:.0058,f:id==='three'?K.fab('smooth',K.shade(c[0],-.4),{cr:0}):bt,n:8});
    for(const sd of[-1,1])K.band(K.line(K.spot(.372,sd*.235),[[-.010,-.001*sd],[.010,.001*sd]]),[[.0036,.0003],[.0033,.0030],[-.0033,.0030],[-.0036,.0003]],vf,{cr:36});O.chain(K,au,.374,-.040,.040,id==='checks'?.022:.018);if(id==='checks')K.on(K.spot(.346,0),()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0095,0],[.010,.0015],[.0080,.003]],14,au,{dome:.1})),.004);}
  /* jacket */const yb=s.open?.395:s.dbl?.405:.415,W=s.w||.043,ox=s.dbl?-.036:0,op=s.open?.040:0,vw=.047,L=s.dbl?y=>K.mixn(ox-.002,vw,K.ss(yb-.004,.575,y)):y=>(op?op+.014*K.ss(yb,.57,y)+.018*K.ss(.34,.27,y):-.007+(vw+.008)*K.ss(yb-.002,.575,y))+(op?0:O.rnd(y)),
    Rr=s.dbl?y=>K.mixn(ox,-vw,K.ss(yb+.028,.575,y)):y=>op?-L(y):-.006-(vw-.006)*K.ss(yb,.575,y)-O.rnd(y);
  const J=O.jacket(K,{f,lin,l:L,r:Rr,yb,ease:.031,y0:s.dbl?.264:.266,lap:op?0:s.dbl?-.036:-.006,lap0:s.dbl?-.072:-.044,st:id==='summer'||id==='tweed'?1:0,lind:s.open?.06:.03});
  O.lapels(K,J.edges,yb,f,{w:W,pk:s.pk||-.012,stc:id==='tweed'||id==='summer'||id==='disco'?K.stc:undefined});
  if(s.big){/* the shirt's great collar lies over the lapels */}for(const l of J.neck)O.collar(K,l,f,{w:s.big?.032:.034,up:.013,dip:.4,pt:.002,sk:s.pk?-.004:.010,h:.0062,stc:id==='tweed'||id==='summer'||id==='disco'?K.stc:undefined});
  O.cuffs(K,J.cuffs,wh);
  /* buttons, pockets, a vent behind */if(s.dbl){for(const y of[.405,.358,.311])for(const x of[-.018,.036])O.btn(K,K.spot(y,x/.135),{h:.0024,r:.0076,f:bt});for(const x of[-.034,.052])O.btn(K,K.spot(.452,x*1.15/.135),{h:.0024,r:.0076,f:bt});}
  else for(const y of s.open?[.385,.338]:[.408,.355]){if(s.open){O.btn(K,K.spot(y,-(L(y)+.008)/.135),{h:.0030,r:.0078,f:bt});K.stitch(K.line(K.spot(y,(L(y)+.010)/.135),[[-.007,0],[.007,0]]),{h:.0028,w:.0018,c:K.shade(c[0],-.4)});}else O.btn(K,K.spot(y,-.001),{h:.0030,r:.0080,f:bt});}
  for(const sd of[-1,1]){O.flapPocket(K,.322,sd*.86,.046,.018,f,{r:sd*-.0022,stc:id==='tweed'||id==='summer'?K.stc:undefined});for(let i=0;i<3;i++)O.btn(K,K.armSpot(sd,.845-i*.072,-2.3),{h:.0014,r:.0046,f:bt,n:7,x:0});if(s.patch)K.patch(K.armSpot(sd,.52,-1.65),v=>{const e=Math.sqrt(mx(.02,1-Math.pow(2*v-1,2)));return[-.019*e,.019*e,-.030+.060*v];},K.fab('suede',c[3],{cr:.2}),{th:.0024,nu:5,nv:7,stc:c[4]});}
  O.square(K,f,id==='double'?K.fab('satin',c[1],{cr:.2}):id==='summer'||id==='disco'?K.fab('satin',c[1],{cr:0}):id==='tweed'?K.fab('cotton',c[4],{pat:'dots',s:.009,c2:c[1],cr:0}):id==='three'?lin:id==='checks'?lin:wh,s.w?.80:.70,.470,id==='classic'?0:1);
  O.seam(K,K.vline(PI,.272,.560),f);for(const sd of[-1,1])O.seam(K,K.vline(sd*1.22,.275,.455),f,-.2);
  if(id==='tweed'||id==='checks'){/* a half belt behind */K.band(K.hline(.372,PI-.62,PI+.62),[[.011,.0004],[.0102,.0034],[-.0102,.0034],[-.011,.0004]],f,{cr:36});for(const a of[-.5,.5])O.btn(K,K.spot(.372,PI+a),{h:.0036,r:.0072,f:bt});}
  if(id==='double'||id==='checks'){/* a flower in the buttonhole */const q=K.spot(.522,.66),pe=K.fab('satin',id==='double'?'#c8322c':c[1],{cr:.3});K.on(q,()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.0032+.0009*i;K.at(S(a)*r,C(a)*r,.004-.0002*i,()=>K.lathe([[.0058,0],[.0062,.0016],[.0030,.0030]],7,pe,{ink:0,dome:.2}),-.5*C(a),.5*S(a),0);}K.at(-.002,-.013,0,()=>K.cut([[-.0025,.008],[.0025,.008],[.0014,-.009],[-.0014,-.009]],.002,K.fab('smooth','#4f8a4a',{cr:0}),{ink:0}));},.0095);}
 }});
/* ================= evening dress: dinner jackets and tails ================= */
/* a waistcoat's front: deep V down to yv, ends in points at y0. Lines of its edges come back */
O.vest=(K,f,o={})=>{const yv=o.yv??.468,y0=o.y0??.300,W=o.w??.108,E2=y=>.050*K.ss(yv,.585,y)*(o.v||1)+.028*K.ss(y0+.022,y0-.010,y);K.cloth({top:{ease:(y,a)=>(o.ease??.021)+.002*C(a)},folds:K.folds({waist:.3,all:.2,wy:.31}),y0:y0-.015,y1:.60,h:.0145});
  const r=K.panel(f,[(x,y,z)=>mn(z-TZ+.035,W-ab(x-TX)),K.C.y0(a=>y0-.012*K.ss(.42,.12,ab(ab(a)-.16))+(o.side??.034)*K.ss(.38,.62,ab(a))),(x,y,z)=>.572-y,O.front(y=>mx(.0035,E2(y)),y=>-E2(y)+.007*K.ss(yv+.02,yv,y)*K.ss(y0,y0+.022,y))],{lining:o.lin,lind:.03});for(const l of O.edges(r[3]))K.hem(l,f,{w:.0075,h:.0016,st:o.st});K.hem(r[1],f,{w:.0085,h:.0016,st:0});const n=o.n||4;for(let i=0;i<n;i++)O.btn(K,K.spot(y0+.036+i*(yv-.022-y0-.036)/(n-1),0),{h:.0022,r:.0058,...o.btn});return r;};
/* coat tails behind: from his waist to y0, a0 half the angle they start at, gap between them */
O.tails=(K,f,lin,o={})=>{const R=[];for(const m of[-1,1]){const a=o.a0??1.25,g=o.gap??.02;R.push(K.skirt(f,{y1:o.y1??.352,y0:q=>{const d=ab(Math.atan2(S(q-PI),C(q-PI)))/a;return(o.y0??.132)+(o.up??.10)*Math.pow(mx(0,d-.22)/.78,1.5)+.010*K.ss(.14,0,d);},r1:o.r1??.026,fl:o.fl??.030,a0:m>0?PI-a:PI+g,a1:m>0?PI-g:PI+a,nu:9,nv:8,lining:lin,sw:o.sw??.85,wave:.002,hem:0,th:.0045}));}return R;};
/* a gold epaulette with fringes on each shoulder */
O.epaulettes=(K,f,o={})=>{for(const sd of[-1,1]){const q=K.armSpot(sd,o.t??.035,.10);K.on(q,()=>{K.at(0,0,0,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.031,-.004],[.034,.001],[.033,.0055],[.026,.0085],[.0,.0095]],16,f,{cr:40})),0,0,0,[1,1.12,1]);for(let i=0;i<13;i++){const a=PI+(i/12-.5)*3.5,x=S(a)*.0315,y=C(a)*.0353;K.tube([[x,y,.0015],[x*1.13,y*1.13,-.0035],[x*1.17,y*1.17-.004,-.021]],.0030,5,f,{n:3,ink:i%3?0:1});}},.004);}};
CLO.add({id:'evening',n:'Evening dress',slot:'full',cat:'outfits',cover:{arm:.84,y0:.262,y1:.556,leg:.104,top:.106},
 styles:[{id:'tuxedo',n:'Tuxedo',c:['#1f2026','#f8f6f0','#1f2026','#0f1014'],shawl:1,sash:1,sq:1},
  {id:'white',n:'White jacket',c:['#f3ecda','#f8f6f0','#8c1f2e','#1d1e24'],shawl:1,sash:1,sq:1,tr:3},
  {id:'tails',n:'Tailcoat',c:['#1c1d23','#f8f6f0','#f8f6f0','#0f1014'],tails:1,vest:1},
  {id:'ring',n:'Ringmaster',c:['#c0242c','#f8f6f0','#e0b040','#17181d','#f3ead2'],tails:1,vest:1,gold:1,tr:3,k:'felt'},
  {id:'magic',n:'Magician',c:['#2a2450','#f8f6f0','#7a3fb0','#e8c04a','#15131f'],tails:1,vest:1,stars:1,tr:4,k:'velvet'},
  {id:'show',n:'Showman',c:['#d8a93a','#f8f6f0','#17181d','#17181d'],shawl:1,sash:1,k:'sequin',tr:3},
  {id:'morning',n:'Morning coat',c:['#5d626e','#f8f6f0','#d9b8a0','#3a3d47','#b9bcc6'],tails:2,vest:1,sq:1,tie:1,tr:3}],
 draw(K,s,c){const id=s.id,k=s.k||'flannel',f=K.fab(k,c[0],{cr:.12}),wh=K.fab('cotton',c[1],{cr:.15}),pl=K.fab('cotton',c[1],{cr:.05,pat:'pin',s:.0085,k:.7,c2:K.shade(c[1],-.16)}),
   lp=K.fab('satin',id==='magic'?c[2]:id==='ring'||id==='show'?c[3]:id==='morning'?c[0]:id==='white'?c[0]:c[3],{cr:.1}),lin=K.fab('satin',id==='magic'?c[2]:id==='ring'?c[2]:id==='white'||id==='morning'?c[2]:id==='tails'?K.shade(c[1],-.1):'#8c1f2e',id==='magic'?{pat:'stars',s:.034,k:.35,c2:c[3],cr:.1}:{cr:.1}),gd=K.fab('metal',id==='ring'?c[2]:c[3],{cr:0}),tc=c[s.tr??0],tr=id==='morning'?K.fab('flannel',c[3],{pat:'pin',s:.011,k:.5,c2:c[4],cr:.1}):K.fab('flannel',tc,{cr:.12});K.stc=K.shade(c[0],.2);const op=s.tails?.034:.026;
  O.trousers(K,tr,{y1:.345,st:0,side:id==='morning'||id==='show'?null:id==='ring'?gd:K.fab('satin',K.shade(tc,id==='white'?.12:.10),{cr:0}),lin:K.fab('cotton',K.shade(tc,-.2),{cr:0})});
  if(s.sash){const sa=K.fab('satin',c[2],{cr:.1}),L=K.hline(.352,-1.0,1.0),pf=[[.026,.0004]];for(let i=0;i<5;i++)pf.push([.024-i*.0100,.0072],[.0160-i*.0100,.0040]);pf.push([-.026,.0004]);K.band(L,pf,sa,{cr:24});}
  O.shirt(K,pl,{y0:s.vest?.42:.365,w:.066,ease:.013,cf:wh,n:s.vest?2:4,stc:K.shade(c[1],-.15),cw:.034,btn:{f:K.fab('patent',id==='show'||id==='tuxedo'?'#15161a':id==='white'?'#15161a':'#e9e4d6',{cr:0}),r:.0052,x:0}});
  if(s.tie){O.tie(K,K.fab('satin',c[2],{pat:'dots',s:.012,k:.3,c2:c[1],cr:.1}),{y1:.580,y0:.42,off:.0035,w:.024});}else O.bow(K,K.fab('satin',id==='tails'?c[1]:id==='ring'?c[3]:c[2],{cr:.1}),{s:id==='magic'||id==='show'?1.25:1.08,y:.574});
  if(s.vest){const vf=K.fab('satin',id==='tails'?c[1]:id==='ring'?c[4]:id==='magic'?c[2]:c[4],id==='magic'?{pat:'stars',s:.034,k:.35,c2:c[3],cr:.1}:{cr:.1,...(id==='tails'?{pat:'checker',s:.006,c2:K.shade(c[1],-.07)}:{})});O.vest(K,vf,{yv:.455,y0:.318,lin,st:0,n:4,btn:{f:id==='tails'?K.fab('patent','#e9e4d6',{cr:0}):gd,x:0}});if(id==='morning')O.chain(K,K.fab('metal','#d9b45a',{cr:0}),.385,-.036,.036,.012);}
  const T2=s.tails,yb=T2?.40:.388,L=y=>op+(T2?.016:.018)*K.ss(yb,.57,y)+(T2?.040*Math.pow(K.ss(.42,.325,y),1.4):0)+(T2?0:.022*K.ss(.35,.268,y)),R1=y=>-L(y);
  let tl=null;if(T2){tl=O.tails(K,f,lin,T2===2?{y1:.354,y0:.150,up:.15,a0:2.15,fl:.034,gap:.012}:{});if(id==='ring'||id==='magic')for(let i=0;i<2;i++)for(const v of[.985]){const q=tl[i],P2=[];for(let j=0;j<=12;j++){const p=q.pt(K.mixn(q.a0,q.a1,j/12),v,.002);P2.push(p);}K.ride(9,()=>K.sway(.8,()=>O.pipe(K,P2,.0022,gd)));}}
  const J=O.jacket(K,{f,lin,l:L,r:R1,yb,ease:.031,y0:T2?a=>.338-.010*K.ss(.9,.3,ab(a))+(T2===2?.004:0):.268,st:0,lind:.06});if(T2)O.calm(K,()=>{for(const l of J.hem)O.seam(K,l,f);});
  O.lapels(K,J.edges,yb,lp,{w:s.shawl?.036:.044,shawl:s.shawl,pk:.016,ef:id==='ring'||id==='magic'?gd:undefined});for(const l of J.neck)O.collar(K,l,s.shawl||id==='ring'||id==='magic'?lp:f,{w:.032,up:.013,dip:.4,pt:.002,sk:s.shawl?0:-.004,h:s.shawl?.0056:.0062});
  O.cuffs(K,J.cuffs,wh);const stud=K.fab('metal',id==='tuxedo'||id==='white'?'#d9dde2':c[3]&&id!=='tails'&&id!=='morning'?(id==='ring'?c[2]:id==='show'?'#e8c04a':c[3]):'#d9b45a',{cr:0}),bt=T2&&id!=='tails'&&id!=='morning'?gd:K.fab('satin',id==='white'?K.shade(c[0],-.1):id==='show'?c[3]:K.shade(c[0],-.35),{cr:0});
  for(const sd of[-1,1]){for(let i=0;i<3;i++)O.btn(K,K.armSpot(sd,.845-i*.072,-2.3),{h:.0014,r:.0046,f:bt,n:7,x:0});K.on(K.armSpot(sd,.915,.35),()=>K.ball(.0042,stud,{seg:7,lat:4,ink:0}),-.006);
   if(T2&&T2!==2){/* two rows of buttons that close nothing */for(const[y,x]of[[.455,.058],[.415,.053],[.375,.054]])if(id!=='ring')O.btn(K,K.spot(y,sd*x/.130),{h:.0024,r:.0076,f:bt,x:0});}else if(!T2){if(sd<0)O.btn(K,K.spot(.375,-(L(.375)+.008)/.135),{h:.0030,r:.0078,f:bt,x:0});K.band(K.line(K.spot(.325,sd*.90),[[-.022,0],[.022,0]]),[[.0042,.0002],[.0038,.0034],[-.0038,.0034],[-.0042,.0002]],lp,{cr:36});}else if(sd<0)O.btn(K,K.spot(.392,-(L(.392)+.008)/.135),{h:.0030,r:.0078,f:bt,x:0});
   if(T2)O.btn(K,K.spot(.352,PI+sd*.30),{h:.0020,r:.0072,f:bt,x:0});
   if(id==='ring'){/* gold braid across, ending in loops */for(const y of[.355,.395,.435]){const x0=L(y)+.012,q=K.spot(y,0),w=.046;const P2=[[x0,.0],[x0+w*.55,.004],[x0+w,.010],[x0+w+.009,.004],[x0+w+.004,-.006],[x0+w*.55,-.0045],[x0,-.0]];K.tube(P2.map(p=>K.laid(q,sd*p[0],p[1],.0030).p),.0025,5,gd,{n:14,ink:0});O.btn(K,K.spot(y,sd*(x0+.004)/.132),{h:.0050,r:.0078,f:gd,x:0});}}}
  if(id==='ring'){O.epaulettes(K,gd);for(const l of J.cuffs){K.band(l,[[.024,.0004],[.0235,.0024],[.0195,.0024],[.019,.0004]],gd,{ink:0});K.band(l,[[.016,.0004],[.0155,.0024],[.002,.0024],[.0015,.0004]],K.fab('felt',c[3],{cr:0}),{ink:0});}}
  if(s.sq)O.square(K,f,id==='morning'||id==='white'?K.fab('satin',c[2],{cr:.1}):wh,.72,.470,id==='tuxedo'?0:1);
  if(id==='tails'){O.square(K,f,wh,.74,.478,1);}
  if(id==='magic'){/* three playing cards in his breast pocket */const q=K.spot(.478,.74),cd=K.fab('smooth','#fbf7ec',{cr:0});K.on(q,()=>{for(const[x,r,z,red]of[[-.010,.32,0,1],[.001,.02,.0022,0],[.011,-.30,.0044,1]])K.at(x,.008,z,()=>{K.box(.019,.030,.0014,cd,{ch:.0004,ink:0});K.at(0,.006,.0012,()=>K.cut(red?[[0,-.0062],[.0046,0],[0,.0062],[-.0046,0]]:[[-.0052,-.0036],[.0052,-.0036],[0,.0062]],.0006,K.fab('smooth',red?'#c8242c':'#17181d',{cr:0}),{ink:0}));},0,0,r);},.0036);O.square(K,f,null,.74,.474);}
  O.seam(K,K.vline(PI,T2?.345:.272,.560),f);
 }});
}


