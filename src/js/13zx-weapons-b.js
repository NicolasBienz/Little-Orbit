/* ---------- heavy and cartoon weapons (W2): their models ----------
   Mace, heavy battle hammer, boxing gloves, brass knuckles, cartoon bat, pencil. How they strike: 13zx-weapons-b2.js; the engine WPN: 13zx-weapons-0.js; the drawing kit K: 13zx-tools.js.
   WPB.d[id] = {parts:[names], d(K,near,part), haft: colour between his fingers}. One mesh and one ink shell a part, shared by every copy (wpbModel).
   Mace, hammer, bat, pencil: grip at the origin, +y along the handle to the head, +x the way it strikes. Gloves and knuckles: the middle of his fist at the origin, +y the way the knuckles look, +x his thumb; for the left hand the same, mirrored in z.
   Parts: the bat has a face: 'eyes' (open, looking at you) and 'ouch' (squeezed shut), only one of them shows. The glove has 'spring' (1 long, along +y, drawn out by its scale). */
var WPB={d:{},geo:new Map()};
{
const P=tkP,PI=Math.PI,C=Math.cos,S=Math.sin,{blade,smo,lin,ss,HK,ASH,OAK,DARK,ROPE,IRON,STEEL,LEA,BRZ,GOLD}=TGL.kit;
const def=(id,haft,d,parts=['body'])=>{WPB.d[id]={haft,d,parts};for(const k of[...WPB.geo.keys()])if(k.startsWith(id+':'))WPB.geo.delete(k);};
const star=(r,q,n=5,a0=PI/2)=>[...Array(n*2)].map((_,k)=>{const a=a0+k*PI/n,z=k%2?q:r;return[C(a)*z,S(a)*z];});
const hexAt=(x,h,z,c)=>[[1,c],[c,1],[-c,1],[-1,c],[-1,-c],[-c,-1],[c,-1],[1,-c]].map(([a,b])=>[x,a*h,b*z]);

/* a flat shape laid on a curved skin: on(x,y,out) → a point. The outline (seen from c, its middle) is cut fine enough to follow the curve */
const V3s=(a,b)=>new V3(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const patch=(K,pts,on,dep,m,o={})=>{const c=o.c||pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]),L=[],st=o.st||.011;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/st));for(let k=0;k<n;k++)L.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n]);});
  const R=Math.max(...L.map(p=>Math.hypot(p[0]-c[0],p[1]-c[1]))),nr=Math.max(1,Math.ceil(R/st)),P=[],F=[],n=L.length,b=o.out||0;for(const p of L)P.push(on(p[0],p[1],b-.0015));for(let j=0;j<nr;j++){const f=1-j/nr;for(const p of L)P.push(on(c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f,b+dep));}P.push(on(c[0],c[1],b+dep));
  for(let j=0;j<nr;j++)for(let i=0;i<n;i++){const k=(i+1)%n,x=j*n;F.push([x+i,x+k,x+n+k,x+n+i]);}for(let i=0;i<n;i++)F.push([nr*n+i,nr*n+(i+1)%n,(nr+1)*n]);
  /* the outside is out, whichever way it was drawn: all of it together, thin corners tell nothing */{let t=0;for(let i=0;i<n;i++){const f=F[F.length-1-i],e=P[f[2]],w=V3s(P[f[0]],e).cross(V3s(P[f[1]],e)),h=on(c[0],c[1],b+.02);t+=w.x*(h[0]-e[0])+w.y*(h[1]-e[1])+w.z*(h[2]-e[2]);}if(t<0)for(const g of F)g.reverse();}
  K.raw(P,F,m,{ink:0,cr:50,...o});};

/* ---- mace: eight flanges on a gilded core, a wire-bound leather grip ---- */
def('mace','#4a2618',(K,near)=>{
  const T=P('steel','#8d96a3',.7,.3),D=P('steel','#4b525d',.2,.6),G=P('gold','#e2a93a',.6,.2),L=P('leather','#5b2a1a',.4,.3),sg=near?20:7;
  K.haft([[-.185,.0165,.0165],[-.10,.0190,.0190],[0,.0185,.0185],[.09,.0170,.0170],[.30,.0165,.0165]],D,{seg:near?16:7,n:near?16:4});
  if(near){K.strap(-.125,.075,.022,.0022,L,{st:12});K.wind(-.120,.072,.0017,G,{turns:9,st:12});}else K.H&&K.lathe([[.0205,-.125],[.0205,.075]],7,L);
  /* guard ring, shaft collars */for(const[y,r]of[[.088,.030],[-.140,.026]])K.at(0,y,0,()=>K.lathe([[.017,-.012],[r,-.007],[r+.002,0],[r,.007],[.017,.012]],sg,G,{dome:0}));
  if(near)for(const y of[.128,.165,.202])K.at(0,y,0,()=>K.lathe([[.0165,-.005],[.0205,-.002],[.0205,.002],[.0165,.005]],sg,T,{dome:0,ink:0}));
  /* pommel: a small flanged pear with a red stone */K.at(0,-.182,0,()=>{K.lathe([[.006,-.034],[.020,-.026],[.027,-.008],[.022,.012],[.0165,.022]],sg,T);if(near){K.round(6,()=>K.at(.0235,-.006,0,()=>K.box(.007,.030,.0055,G,{ch:.002,ink:0})));K.at(0,-.032,0,()=>K.ball(.0095,P('crystal','#ff4a3c',.7),{seg:9,lat:6}));}});
  /* the thong on the pommel */if(near)K.tube([[.018,-.150,.012],[.045,-.185,.030],[.040,-.245,.036],[.012,-.262,.030],[-.004,-.225,.026],[.004,-.165,.020]],[.0040],6,L,{n:22,ink:0});
  /* the head */K.at(0,.395,0,()=>{K.lathe([[.018,-.105],[.034,-.096],[.030,-.080],[.036,-.050],[.043,0],[.036,.050],[.028,.076],[.034,.086],[.022,.098]],sg,D,{dome:.05});
    const f=near?[[.022,-.086],[.048,-.080],[.062,-.050],[.076,-.030],[.098,-.006],[.103,.006],[.098,.018],[.078,.034],[.064,.054],[.046,.076],[.022,.080]]:[[.022,-.086],[.060,-.050],[.103,.006],[.060,.056],[.022,.080]];
    K.round(near?8:5,()=>{K.cut(f,.0145,T,{bev:.0052,bs:.006,holes:near?[[[.044,-.026],[.058,-.010],[.064,.006],[.056,.022],[.044,.036],[.040,.006]]]:[],vw:p=>ss(.070,.100,p[0])*.7+.3});
      if(near)K.at(.0905,.006,0,()=>K.box(.010,.020,.0185,G,{ch:.003,ink:0}));});
    if(near)K.round(8,()=>K.at(.0440,.002,0,()=>K.ball(.0085,G,{seg:8,lat:5,ink:0})),PI/8);
    for(const y of[-.090,.082])K.at(0,y,0,()=>K.ring(.0335,.0055,G,{n:near?22:8,seg:near?7:4,ink:0}));
    K.at(0,.096,0,()=>{K.lathe([[.018,-.004],[.024,.006],[.015,.018],[.019,.026],[.0004,.082]],near?8:5,T,{cr:18});});},0,0,0,[1.28,1.12,1.28]);});

/* ---- battle hammer: a block of iron with bronze faces, chained and engraved ---- */
def('bhammer','#3a2417',(K,near)=>{
  const I=P('steel','#59606c',.25,.4),B=P('bronze','#b9782f',.7,.2),E=P('bronze','#e0a350',1,.6),W=P('wood',DARK,.6,.3),L=P('leather','#7c2018',.4,.5),sg=near?16:7;
  K.haft([[-.36,.0225,.0225],[-.30,.0215,.0215],[-.10,.0230,.0215],[.10,.0220,.0210],[.36,.0225,.0215],[.60,.0225,.0215]],W,{seg:near?18:7,n:near?28:4,wob:near?.012:0});
  if(near){K.strap(-.285,.060,.029,.0026,L,{st:11});for(const y of[-.290,.066,.30])K.wind(y-.005,y+.008,.0032,P('rope','#c9a765'),{st:12});}
  /* iron bands and the butt with its ring */for(const y of near?[-.325,.105,.265]:[-.325])K.at(0,y,0,()=>K.lathe([[.0225,-.013],[.0275,-.009],[.0275,.009],[.0225,.013]],sg,I,{dome:0,ink:near?1:0}));
  K.at(0,-.372,0,()=>{K.lathe([[.008,-.026],[.026,-.016],[.032,0],[.026,.014]],sg,B);if(near)K.at(0,-.043,0,()=>K.ring(.0225,.0052,I,{n:20,seg:7}),PI/2);});
  /* long straps of iron up the handle into the head */if(near)for(const s of[1,-1])K.at(0,.360,s*.0235,()=>{K.cut([[-.012,.080],[.012,.080],[.012,-.070],[0,-.092],[-.012,-.070]],.0060,I,{});for(const y of[-.055,-.012,.031])K.at(0,y,s*.003,()=>K.rivet(.0052,E),s*PI/2);});
  K.at(0,.540,0,()=>{/* the block: waist in the middle, a collar at each end */
    const q=(x,h,z)=>hexAt(x,h,z,.62);K.loft([q(-.135,.092,.092),q(-.125,.098,.098),q(-.070,.098,.098),q(-.058,.086,.086),q(.058,.086,.086),q(.070,.098,.098),q(.125,.098,.098),q(.135,.092,.092)],I,{cr:24,cap:0});
    for(const s of[1,-1]){/* faces: bronze, a rim, a boss of nine points */K.loft([q(s*.128,.100,.100),q(s*.134,.106,.106),q(s*.158,.106,.106),q(s*.170,.094,.094)],B,{cr:24,cap:0});K.loft([q(s*.1695,.094,.094),q(s*.1690,.078,.078),q(s*.164,.076,.076)],P('bronze','#8a5520',.55),{cr:20,dome:0});
      if(near){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)K.along([s*.163,i*.044,j*.044],[s,0,0],()=>K.lathe([[.0215,0],[.0195,.006],[.0010,.024]],4,E,{a0:PI/4,cr:10}));
        for(let i=0;i<8;i++){const a=i*PI/4+PI/8,r=.106*1.0*(i%2?1:1);K.at(s*.146,S(a)*r*1.02,C(a)*r*1.02,()=>K.ball(.0062,E,{seg:7,lat:4,ink:0}));}}}
    if(near)for(const s of[1,-1]){/* on each cheek a cracked sun, let in in gold; runes round it */K.at(0,0,s*.0855,()=>{K.lathe([[.050,-.002],[.050,.0035],[.044,.0055]],26,B,{ink:0,dome:0});K.at(0,.0055,0,()=>{K.lathe([[.0205,-.001],[.0205,.004],[.015,.007]],18,P('gold','#f0b94a',.9),{ink:0,dome:.2});for(let i=0;i<10;i++){const a=i*PI/5;K.at(C(a)*.0325,.0015,S(a)*.0325,()=>K.cut([[0,i%2?.0095:.0065],[.0042,-.0065],[-.0042,-.0065]],.0030,P('gold','#f0b94a',.9),{ink:0,map:p=>[p[1],p[2],-p[0]]}),0,-a);}});},s*PI/2);}
    /* a wedge and a ring on top, straps over the block */K.at(0,.088,0,()=>{K.lathe([[.034,-.006],[.034,.010],[.024,.018]],sg,B,{dome:.1});if(near)K.box(.030,.050,.007,P('steel','#aab2bd',.8),{ch:.002,ink:0});});
    if(near)for(const x of[-.040,.040])K.loft([...Array(9)].map((_,k)=>{const o=hexAt(x,.0885,.0885,.62),p=o[k%8];const r=[];for(const[d,e]of[[-.0075,0],[-.0055,.0042],[.0055,.0042],[.0075,0]])r.push([x+d,p[1]*(1+e/.0885),p[2]*(1+e/.0885)]);return r;}).slice(0,9),B,{cr:24,cap:0,ink:0});
    /* dents of a long life */if(near)for(const[x,y,z,r]of[[.095,.070,.0985,.011],[-.098,-.050,.0985,.009],[.099,-.04,-.0985,.010]])K.at(x,y,z,()=>K.ball(r,P('steel','#363b44',0),{seg:9,lat:4,sy:.16,ink:0}),PI/2);});
  /* a torn red pennon under the head */if(near)for(const[a,l,k]of[[.5,.150,0],[1.1,.118,1]]){K.sheet((s,t)=>{const y=.432-s*l,w=.030*(1-.25*s),x=.026+.020*s+.010*S(s*7+k);const jag=s>.96?(t>.5?.014:0):0;return[C(a)*x-S(a)*(t-.5)*w*2,y+jag,.0012,S(a)*x+C(a)*(t-.5)*w*2];},9,3,P('cloth',k?'#8d1f18':'#c0281e',0,k*.5),{ink:1});}});

/* ---- boxing glove: fat, stitched, laced, with a star ---- */
const G0=.045,G1=.150,gloveR=v=>{/* width (x) and depth (z) of the mitt at height v */if(v<G0)return[smo([[-.115,.056],[-.080,.054],[-.050,.066],[0,.088],[G0,.097]],v),smo([[-.115,.050],[-.080,.048],[-.050,.058],[0,.072],[G0,.082]],v)];const q=Math.min(1,(v-G0)/(G1-G0)),k=Math.pow(1-Math.pow(q,2.3),1/2.3);return[.097*k,.082*k];};
def('glove','#c1251b',(K,near,part)=>{
  const R=P('enamel','#d42a1e',0,.2),RD=P('leather','#9c1a14',.4,.3),W=P('leather','#f3ead6',.5,.2),G=P('gold','#f0b93f',.8);
  if(part==='spring'){/* a flat coil, 1 long */const n=near?290:60,T=near?18:8,p=[];for(let i=0;i<=n;i++){const u=i/n,a=u*T*2*PI,r=.052;p.push([C(a)*r,u,S(a)*r]);}K.tube(p,.0085,near?5:4,P('steel','#c7cfd8',.8,.2),{raw:1,n,ink:1});return;}
  const sg=near?30:10,rows=near?20:7,rg=[];for(let i=0;i<=rows;i++){const u=i/rows,v=u<.45?-.075+(G0+.075)*u/.45:G0+(G1-G0)*S((u-.45)/.55*1.54),[w,d]=gloveR(v),q=[];for(let k=0;k<sg;k++){const a=-k/sg*2*PI,c=C(a),s=S(a);/* knuckle side fuller, a crease where the fingers fold into the palm (-z) */const pl=s<0?1-.20*Math.exp(-Math.pow((v-.030)/.017,2))-.10*ss(.05,-.03,v):1+.06*Math.exp(-Math.pow((v-.06)/.05,2));q.push([c*w,v,s*d*pl+.006]);}rg.push(q);}
  K.loft(rg,R,{cr:70,dome:.5,capCr:80,cap:1});
  /* the thumb, along the side, sewn on */const th=[[.066,-.052,-.018],[.094,-.022,-.030],[.103,.018,-.034],[.092,.058,-.034],[.076,.074,-.034]];K.tube(th,u=>{const r=smo([[0,.024],[.3,.034],[.65,.035],[.9,.027],[1,.012]],u);return[r,r*.95];},near?16:7,R,{n:near?18:6,cr:75,dome:.6,capCr:80});
  if(near){/* stitches */const seam=[];for(let i=0;i<=26;i++){const v=-.060+.182*i/26,[w,d]=gloveR(v);seam.push([-(w+.0008),v,.006]);}for(let i=0;i<26;i++){const a=seam[i],b=seam[i+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,.006];K.along(m,[b[0]-a[0],b[1]-a[1],0],()=>K.box(.0040,.0046,.0030,W,{ch:.0010,ink:0}));}
    K.tube([[.074,-.052,.000],[.098,-.020,-.002],[.107,.018,-.002],[.098,.052,-.004],[.086,.068,-.006]],.0026,5,RD,{n:16,ink:0});
    /* a star on the back of the hand */patch(K,star(.044,.0195),(x,y,q)=>{const v=y+.030,[w,d]=gloveR(v);return[x,v,(d+q)*Math.sqrt(Math.max(0,1-x*x/(w*w)))+.006+q*.4];},.0035,G);
    /* laces up the palm side */for(let i=0;i<4;i++){const y=-.108+i*.022,[,d]=gloveR(y),z=-(d+.0060);for(const s of[1,-1])K.tube([[s*.018,y,z+.001],[0,y+.011,z-.005],[-s*.018,y+.022,z+.001]],.0028,5,W,{n:6,ink:0});for(const s of[1,-1])K.at(s*.020,y,z+.003,()=>K.ring(.0036,.0014,G,{n:9,seg:4,ink:0}),PI/2);}
    for(const s of[1,-1]){K.tube([[0,-.112,-.058],[s*.022,-.100,-.074],[s*.032,-.120,-.072],[s*.006,-.116,-.060]],.0026,5,W,{n:12,ink:0});K.tube([[0,-.112,-.060],[s*.012,-.136,-.070],[s*.016,-.160,-.064]],.0026,5,W,{n:7,ink:0});}}
  /* cuff: a rolled white band, red stripe, dark mouth */K.lathe([[.052,-.148],[.059,-.150],[.063,-.143],[.062,-.120],[.060,-.092],[.064,-.084],[.060,-.074],[.050,-.070]],near?26:10,W,{sz:.92,cap:0,cr:50});K.lathe([[.0628,-.130],[.0645,-.128],[.0637,-.110],[.0618,-.108]],near?26:10,RD,{sz:.92,cap:0,ink:0});K.lathe([[.0525,-.147],[.0500,-.120]],near?20:8,P('cloth','#3a0f0c'),{sz:.92,ink:0,inw:1,cap:0});K.lathe([[.050,-.122],[.050,-.119]],near?16:8,P('cloth','#3a0f0c'),{sz:.92,ink:0,dome:0});},['body','spring']);

/* ---- brass knuckles: his glove has three fingers and a thumb, so three rings, a palm bar, studs like little pyramids ---- */
def('knuckles','#d8a23a',(K,near)=>{
  const B=P('gold','#dca53c',.7,.2),E=P('gold','#f7cf6e',1,.5),R=.0205,n=near?20:8,
  /* measured on his closed fist: the middle of each finger (x), its height there */F=[[-.047,.026],[-.016,.040],[.015,.050]];
  F.forEach(([x,y],i)=>K.at(x,y,.010,()=>{K.ring(1,.0082,B,{sx:R*.93,sz:R*1.25,n,seg:near?10:5,a0:0});/* round the finger */
  },PI/2-.1,0,0));
  /* the plate over the knuckles, one piece, stepped with them */
  const L=[[-.068,.036],[-.047,.049],[-.031,.055],[-.016,.063],[0,.067],[.015,.073],[.034,.066]];
  K.loft(L.map(([x,y],i)=>{const h=i===0||i===L.length-1?.0065:.0100,w=(i%2?.0190:.0150)*(i===0||i===6?.8:1);return[[1,.55],[.6,1],[-.6,1],[-1,.55],[-1,-.55],[-.6,-1],[.6,-1],[1,-.55]].map(([a,b])=>[x-(a*h)*.25,y+a*h,.014+b*w]);}),B,{cr:30,dome:.3});
  F.forEach(([x],i)=>{const y=[.0565,.0705,.0805][i];K.at(x,y,.014,()=>{K.lathe([[.0185,-.004],[.0165,.003],[.0010,.0225]],near?4:3,E,{a0:PI/4,cr:10});},0,0,-.18);
    if(near){K.at(x,y-.0085,.0335,()=>K.ball(.0045,E,{seg:8,lat:4,ink:0,half:1}),PI/2);}});
  if(near)for(const[x,y]of[[-.0315,.0665],[-.0005,.0785]])K.at(x,y-.001,.014,()=>K.ball(.0058,E,{seg:9,lat:5,ink:0}));
  /* the palm bar behind the fingers */K.tube([[-.066,.030,.012],[-.072,.006,.014],[-.060,-.012,.020],[-.020,-.012,.024],[.022,.006,.020],[.036,.034,.014],[.034,.060,.014]],[.0085,.0095],near?11:5,B,{n:near?26:8,sq:2.5});});

/* ---- cartoon bat: a fat barrel, a plaster, and a face that would rather not ---- */
const BR=[[-.150,.0300],[-.138,.0345],[-.124,.0330],[-.108,.0215],[-.06,.0185],[.04,.0190],[.13,.0235],[.24,.0370],[.36,.0565],[.48,.0690],[.56,.0715],[.61,.0660],[.640,.0480],[.652,.0200]];
def('cbat','#c0322a',(K,near,part)=>{
  const bt=y=>smo(BR,y),INKC=P('paint','#17120f'),W=P('wood','#e3b069',.35,.2);
  /* flat shape in (across, up) wrapped on the barrel at height y on the -x side */const wrap=(pts,y,a,dep,m,o={})=>patch(K,pts,(u,w,q)=>{const Y=y+w,r=bt(Y)+q,A=a+u/bt(y);return[C(A)*r,Y,S(A)*r];},dep,m,near?o:{st:.032,...o});
  const oval=(rx,ry,n=near?18:10,cx=0,cy=0)=>[...Array(n)].map((_,k)=>{const a=k/n*2*PI;return[cx+C(a)*rx,cy+S(a)*ry];});
  if(part==='eyes'){for(const s of[1,-1]){wrap(oval(.0215,.036,near?20:8,s*.0235,0),.500,PI,.0070,INKC,{out:.0005});wrap(oval(.0180,.0325,near?20:8,s*.0235,0),.500,PI,.0070,P('paint','#fffaf0'),{out:.0022});
      /* pie-cut pupils looking up at whoever is about to swing */const p=[];const np=near?12:5;for(let k=0;k<=np;k++){const a=.62+k/np*(2*PI-.75);p.push([s*.0200+C(a)*.0100,-.006+S(a)*.0170]);}p.push([s*.0200,-.006]);wrap(p,.500,PI,.0040,INKC,{out:.0075,c:[s*.0200,-.006]});}
    for(const s of[1,-1])wrap([[s*.004,.047],[s*.040,.040],[s*.041,.046],[s*.006,.056]],.500,PI,.0050,INKC,{out:.001});wrap([...oval(.0085,.0120,near?12:6,0,-.060)],.500,PI,.0050,INKC,{out:.0005});return;}
  if(part==='ouch'){for(const s of[1,-1]){wrap([[s*.044,.024],[s*.050,.014],[s*.020,.002],[s*.050,-.012],[s*.044,-.022],[s*.004,.002]],.500,PI,.0060,INKC,{out:.001,c:[s*.012,.002]});}
    /* gritted teeth */wrap(oval(.030,.0165,near?18:8,0,-.060),.500,PI,.0050,INKC,{out:.0005});wrap(oval(.0265,.0130,near?18:8,0,-.060),.500,PI,.0050,P('paint','#fffaf0'),{out:.0020});if(near)for(let i=-2;i<=2;i++)wrap([[i*.0095-.0009,-.071+Math.abs(i)*.0025],[i*.0095+.0009,-.071+Math.abs(i)*.0025],[i*.0095+.0009,-.049-Math.abs(i)*.0025],[i*.0095-.0009,-.049-Math.abs(i)*.0025]],.500,PI,.0040,INKC,{out:.0060});wrap([[-.0262,-.0608],[.0262,-.0608],[.0262,-.0590],[-.0262,-.0590]],.500,PI,.0040,INKC,{out:.0060});return;}
  const pf=[],n=near?34:9;for(let i=0;i<=n;i++){const u=i/n,y=-.150+.802*(near?1-Math.pow(1-u,1.25):1-Math.pow(1-u,1.4));pf.push([bt(y),y]);}K.lathe(pf,near?26:9,W,{cr:60,dome:.3,capM:P('endwood','#edc27e')});K.H=BR.map(([y,r])=>[y,r,r]);
  /* red tape on the grip, stripes, a burnt star, the grain's knots */if(near){K.strap(-.100,.118,.021,.0024,P('cloth','#c8342b',0,.3),{st:14});K.wind(.112,.122,.0026,P('rope','#f2e4c4'),{st:12});}else K.lathe([[.0235,-.10],[.0250,.12]],8,P('cloth','#c8342b'),{ink:0,cap:0});
  const band=(y,h,c)=>K.lathe([[bt(y-h)-.001,y-h],[bt(y-h)+.0016,y-h+.001],[bt(y+h)+.0016,y+h-.001],[bt(y+h)-.001,y+h]],near?26:9,P('paint',c),{ink:0,cap:0,cr:60});band(.270,.0105,'#c8342b');band(.298,.0050,'#1f3f7a');band(.590,.0085,'#c8342b');
  if(near){wrap(star(.034,.0145),.420,0,.0040,P('paint','#7a4216'),{out:-.0005});wrap(star(.026,.0110),.420,0,.0040,P('wood','#e3b069',.35,.2),{out:.0008});
    for(const[y,a,r]of[[.372,1.25,.009],[.545,-1.05,.011],[.345,-1.6,.007]]){wrap(oval(r*1.3,r*2,12),y,a,.0020,P('paint','#a86a2c'),{});wrap(oval(r*.7,r*1.2,10),y,a,.0020,P('paint','#6d3d15'),{out:.0010});}
    /* two crossed plasters, a crack beside them */for(const z of[.62,-.62]){const c=C(z),s=S(z),rr=[[-.036,-.009],[-.032,-.0105],[.032,-.0105],[.036,-.009],[.036,.009],[.032,.0105],[-.032,.0105],[-.036,.009]].map(([x,y])=>[x*c-y*s,x*s+y*c]);wrap(rr,.560,1.55,.0044,P('gauze','#f0cfa4'),{out:z>0?.0005:.0026});}
    wrap([[-.010,-.010],[.010,-.010],[.010,.010],[-.010,.010]],.560,1.55,.0030,P('gauze','#fbe9cf'),{out:.0062});
    wrap([[0,.050],[.006,.030],[-.002,.016],[.007,-.004],[.0,-.026],[.003,-.003],[-.007,.016],[.002,.031]],.455,1.45,.0030,P('paint','#4a2408'),{out:-.0008});}
  /* rosy cheeks */if(near)for(const s of[1,-1])wrap(oval(.0120,.0085,14,s*.050,-.036),.500,PI,.0020,P('paint','#ef8a6b'),{});},['body','eyes','ouch']);

/* ---- pencil: six-sided, sharpened, chewed, with its rubber ---- */
def('pencil','#e9a91c',(K,near)=>{
  const Y=P('enamel','#f3b41f',0,.2),R=.043,ap=R*C(PI/6),TIP=.690,sl=.200/.0500,sg=near?48:12;/* cone: radius at y */const cone=y=>(TIP-y)/sl;
  const hx=a=>{const q=(((a+PI/6)%(PI/3))+PI/3)%(PI/3)-PI/6;return Math.min(ap/C(q),R*.985);},an=k=>-k/sg*2*PI,ring=(f)=>[...Array(sg)].map((_,k)=>{const a=an(k),[r,y]=f(hx(a),a,k);return[C(a)*r,y,S(a)*r];});
  const cut=(h)=>TIP-h*sl;/* where the knife's cone meets the painted side: scallops come by themselves */
  const col=near?{vc:p=>null}:{};K.loft([ring(h=>[h,-.205]),...(near?[-.12,-.04,.05,.16,.28,.40].map(y=>ring(h=>[h,y])):[]),ring(h=>[h,cut(h)])],Y,{cr:22,cap:0,...col});
  const wd=P('wood','#efcf9c',.15,.5),gr=.0125;K.loft([ring(h=>[h,cut(h)]),...(near?[.62,.30]:[.5]).map(q=>ring(h=>{const r=gr+(h-gr)*q;return[r,TIP-r*sl];})),ring(()=>[gr,TIP-gr*sl])],wd,{cr:60,cap:0});
  const lead=P('steel','#3b3d45',.35,.2);K.loft([ring(()=>[gr,TIP-gr*sl]),ring(()=>[.0065,TIP-.0065*sl]),ring(()=>[.0022,TIP-.004])],lead,{cr:60,dome:.6});
  if(near){/* a stamped star and its name */
    const f=(y,g)=>K.at(ap+.0002,y,0,()=>K.at(0,0,0,g,0,PI/2,0));/* flat side towards +x */
    f(.215,()=>K.cut(star(.0125,.0054),.0022,P('gold','#fff0b8',.8),{ink:0}));
    const FT={O:[7,5,5,5,7],R:[7,5,6,5,5],B:[6,5,6,5,6],I:[7,2,2,2,7],T:[7,2,2,2,2],2:[7,1,7,4,7]};let yy=.185;for(const ch of'ORBIT 2B'){if(ch!==' ')FT[ch].forEach((b,row)=>{for(let c=0;c<3;c++)if(b>>(2-c)&1)f(yy-c*.0052,()=>K.at((2-row)*.0052,0,0,()=>K.box(.0054,.0054,.0014,P('gold','#6e3d08',.3),{ch:0,ink:0})));});yy-=.0052*(ch===' '?2.4:4.1);}
    /* bitten: he thinks hard */for(let i=0;i<9;i++){const a=K.rnd(0,6.28),y=-.185+K.rnd(0,.07),h=hx(a);K.along([C(a)*(h+.0002),y,S(a)*(h+.0002)],[C(a),0,S(a)],()=>K.ball(.0052,P('wood','#c98a3e',0,.6),{seg:7,lat:3,sy:.25,ink:0,sx:1.7}));}}
  K.at(0,0,0,()=>{  /* the ferrule: beaded, crimped */const F=P('steel','#c3cad3',.8,.3);K.lathe([[.0335,-.204],[.0360,-.208],[.0360,-.216],[.0335,-.220],[.0335,-.228],[.0360,-.232],[.0360,-.240],[.0335,-.244],[.0335,-.268],[.0355,-.272],[.0355,-.279],[.0325,-.283]].map(([r,y])=>[r,y]),near?26:8,F,{cap:0,cr:30});if(near){K.at(0,-.256,0,()=>K.round(16,()=>K.at(.0338,0,0,()=>K.box(.003,.018,.0050,P('steel','#7f8792',.3),{ch:.001,ink:0}))));K.at(0,-.224,0,()=>K.ring(.0345,.0022,P('paint','#c8342b'),{n:24,seg:5,ink:0}));}
  /* rubber, worn down on one side */const Q=P('rubber','#ef8f95'),rr=near?22:8;K.loft([[.0325,-.280],[.0335,-.300],[.0335,-.326],[.0290,-.340],[.0180,-.347]].map(([r,y],i)=>[...Array(rr)].map((_,k)=>{const a=-k/rr*2*PI;return[C(a)*r,y+(i>1?.010*C(a):0),S(a)*r];})),Q,{cr:50,dome:.25,vc:p=>p[1]<-.332&&p[0]>.004?'#b9757c':null});},0,0,0,[1.265,1,1.265]);});

/* the model of a part: one mesh, one ink shell. fp: no shell (the hands' scene draws its own line) */
window.wpbGeo=(id,near,part)=>{const k=id+':'+(near?1:0)+':'+part;let G=WPB.geo.get(k);if(!G){const K=tkKit(id.length*71+id.charCodeAt(0));WPB.d[id].d(K,!!near,part);G=K.done();WPB.geo.set(k,G);}return G;};
window.wpbModel=(id,near=true,ink=1,only=null)=>{const g=new THREE.Group();for(const p of WPB.d[id].parts){if(only&&!only.includes(p))continue;const G=wpbGeo(id,near,p),q=new THREE.Group(),m=new THREE.Mesh(G.g,tkMat(0));m.castShadow=p==='body';m.frustumCulled=false;m.name='Tool';q.add(m);if(ink&&G.k.index.count){const k=new THREE.Mesh(G.k,ink===1?tkInk():tkInkW(ink));k.userData.ink=1;k.frustumCulled=false;q.add(k);}q.name=p;if(p==='ouch'||p==='spring')q.visible=false;g.add(q);g.userData[p]=q;}return g;};
}
