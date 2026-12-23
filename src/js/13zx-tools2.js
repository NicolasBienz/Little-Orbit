/* ---------- axes and pickaxes in eight looks each (13zx-tools.js is the kit) ----------
   The first look of each is what everybody has: stone, split handle, rope. Handles are .02 thick where the hands go (y -.13 … .12, straight, on the axis): the gloves are modelled round exactly that (12m), and D.haft is its colour between
   the fingers. An axe's edge is at x .135, y .3 … .42; a pickaxe's point at x .2, y .36: the swings (12c) are aimed with that. */
{
const P=tkP,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},lin=(L,s)=>{let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const[a,b]=[L[i],L[i+1]],t=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t;},
  smo=(L,s)=>{let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)],h=c[0]-b[0],t=Math.max(0,Math.min(1,(s-b[0])/h)),m0=i?(c[1]-a[1])/(c[0]-a[0])*h:0,m1=i<L.length-2?(d[1]-b[1])/(d[0]-b[0])*h:0,q=t*t,r=q*t;return b[1]*(2*r-3*q+1)+m0*(r-2*q+t)+c[1]*(3*q-2*r)+m1*(r-q);};
/* a forged blade between x0 and x1: lines for its top, bottom and thickness; cuts = where the paint changes, the last piece is the ground edge */
const blade=(K,o)=>{const cs=o.cuts||[0,.86,1],N=o.N||[10,3];for(let c=0;c<cs.length-1;c++){const a=cs[c],b=cs[c+1];
  K.sheet((s,t,sd)=>{const z=a+(b-a)*s,v=2*t-1,x=o.x0+(o.x1-o.x0)*z-(o.bulge||0)*Math.pow(z,o.bp||3)*v*v,y0=smo(o.bot,z),y1=smo(o.top,z),h=lin(o.th,z)*(1-(o.rnd??.30)*Math.pow(Math.abs(v),5));return[x,y0+(y1-y0)*t,Math.max(.00035,h),o.z||0];},N[c]||4,o.nt||12,o.mats[c],{fw:o.fw?.[c],cr:o.cr??20});}};
const HK='#a9713c',ASH='#c79a5e',OAK='#7c4f2a',DARK='#4a2c1a',ROPE='#c2a05c',IRON='#5d6066',STEEL='#8e949c',LEA='#6d3d20',BRZ='#a8692c',GOLD='#d59a2c';
TGL.kit={blade,smo,lin,ss,HK,ASH,OAK,DARK,ROPE,IRON,STEEL,LEA,BRZ,GOLD};
/* crossed lashing over a head stuck through a handle: two bundles of turns, one leaning each way, so they cross in front and behind */
const lash=(K,yc,A,rx,rz,r,m,n=3,o={})=>{for(const s of[1,-1])for(let i=0;i<n;i++){const off=(i-(n-1)/2)*r*2.05,p=[],N=26;for(let k=0;k<N;k++){const a=k/N*6.2832,c=Math.cos(a),q=s>0?r*.9:r*2.5;p.push([(o.x||0)+c*(rx+r*.8+(1-Math.abs(c))*0),yc+s*A*c+off*(1-.25*Math.abs(c)),(o.z||0)+Math.sin(a)*(rz+q*Math.abs(Math.sin(a))+r*.2)]);}K.tube(p,r,8,m,{loop:1,n:N,ink:0,cap:0});}};
TGL.kit.lash=lash;
/* the split branch every stone tool is made with: bark, a peeled and worn grip, two prongs at the top holding the stone. y0..y1 whole, up to y2 split, gap half-width g */
const branch=(K,y0,y1,y2,o={})=>{const bk=P('bark',o.c||'#6b4a30',0,.2),k=[[y0,.0225,.021,0,0],[y0+.10,.0195,.0195],[0,.020,.020],[.12,.0205,.0200],[.20,.021,.0205,.001,0],[y1,.0225,.0215,.001,0],[y2,.0225,.021,.0015,0]];
  K.haft(k,bk,{seg:20,n:34,wob:.028,cap:0,bump:(y,a)=>.035*Math.sin(a*3+y*40)+.02*Math.sin(a*7-y*90)});K.H=k;
  /* lower end, cut with a stone: a facetted, pale point */{const h=K.hAt(y0);K.loft([0,1,2].map(i=>[...Array(20)].map((_,q)=>{const a=-q/20*6.2832,r=[1,.86,.40][i]*(1+(i?.05*Math.cos(a*5):0));return[h.x+Math.cos(a)*h.rx*r,y0-[0,.006,.013][i],h.z+Math.sin(a)*h.rz*r];})).reverse(),P('endwood',o.w||'#c99a62'),{cr:22,dome:.05,uv:p=>[p[0]/.022,p[2]/.022]});}
  return k;};
const prongs=(K,y1,y2,g,o={})=>{for(const s of[1,-1]){const R=[],n=9;for(let i=0;i<=n;i++){const u=i/n,y=y1-.012+(y2-y1+.012)*u,h=K.hAt(y),w=1-.10*u,r=[];const M=9;for(let k=0;k<=M;k++){const a=k/M*Math.PI;r.push([h.x+Math.cos(a)*h.rx*w,y+(i===n?.004*Math.sin(k*2.1):0),s*(g*Math.min(1,u*3)+Math.sin(a)*(h.rz*w-g*.55))]);}if(s<0)r.reverse();r.reverse();R.push(r);}
   K.loft(R,P('bark',o.c||'#6b4a30',0,.5),{cr:35,capM:P('endwood',o.w||'#c99a62',0,.3),dome:.1});}};
TGL.kit.branch=branch;TGL.kit.prongs=prongs;
const flakesFor=(K,o)=>{const L=[[],[]];for(const s of[0,1]){for(let i=0;i<o.n;i++){const t=(i+.5)/o.n+K.rnd(-.03,.03);const e=o.edge(t);const r=K.rnd(o.r[0],o.r[1]);L[s].push([e[0]+K.rnd(-.004,.004),e[1]+K.rnd(-.004,.004),r,K.rnd(o.d[0],o.d[1])]);}for(let i=0;i<(o.m||0);i++){const t=(i+.5)/o.m+K.rnd(-.01,.01),e=o.edge(t),r=K.rnd(.008,.014);L[s].push([e[0],e[1],r,K.rnd(.002,.0035)]);}}for(const s of[0,1])for(const q of o.mid||[])L[s].push([q[0]+K.rnd(-.008,.008),q[1]+K.rnd(-.008,.008),q[2],q[3]]);return L.map(l=>K.flakes(l));};
TGL.kit.flakesFor=flakesFor;
const eyeWedge=(K,y,rx,rz,x=0,c=ASH)=>{/* the end of a handle in its eye: end grain, a wooden wedge across, a steel one crossways */K.at(x,y,0,()=>{K.lathe([[1,-.01],[1,.006],[.92,.010]],18,P('wood',c,.2),{sx:rx,sz:rz,capM:P('endwood',c),dome:.004});K.box(rx*1.7,.004,rz*.20,P('wood',DARK),{ink:0,ch:.0004});K.lathe([[.006,.008],[.006,.0115]],12,P('steel',STEEL,.6),{ink:0});});};
TGL.kit.eyeWedge=eyeWedge;

/* ---- axes ---- */
const stoneAxeHead=K=>{const T=[[0,.396],[.25,.402],[.5,.404],[.8,.418],[1,.428]],B=[[0,.336],[.25,.322],[.5,.316],[.8,.294],[1,.282]],ed=t=>{const v=2*t-1;return[.142-.030*v*v,.355+v*.070];},
   per=u=>{/* round the outline: edge, top, poll, bottom */if(u<.40)return ed(u/.40);if(u<.68){const s=1-(u-.40)/.28;return[-.056+.19*s,smo(T,s)];}if(u<.74){return[-.056,.396-(u-.68)*1];}const s=(u-.74)/.26;return[-.056+.19*s,smo(B,s)];};
   const F=flakesFor(K,{edge:per,n:19,m:40,r:[.030,.052],d:[.0085,.0150],mid:[[.045,.345,.034,.0075],[.082,.378,.036,.0085],[.088,.335,.034,.0080],[-.030,.365,.030,.0060]]});let rid=0;const W=[];
   K.sheet((s,t,sd)=>{const v=2*t-1,x=-.056+.198*s-.030*Math.pow(s,3)*v*v,y=smo(B,s)+(smo(T,s)-smo(B,s))*t,h=.0175*(1-.25*s)*Math.pow(Math.max(0,1-Math.pow(Math.abs(v),3.2)),.45)*Math.pow(Math.max(0,1-Math.pow(s,7)),.6)*Math.min(1,.55+s*5);const fl=F[sd>0?0:1],z=h-fl(x,y);W.push(.55*(1-ss(0,.0011,fl.rid))*(fl.rid>0?1:0));return[x,y,Math.max(.0008,z)];},64,38,P('stone','#66707a',0,.3),{cr:15,vw:(p,i)=>{const s=Math.floor((i%(65*39))/39)/64,t=i%39/38;return Math.max(W[i],.8*ss(.90,1,s),.35*ss(.86,1,Math.abs(2*t-1)));}});};
const stoneRope=(K,y0,y1)=>{const m=P('rope',ROPE,0,.4),r=.0046;K.wind(.232,y0,r,m,{seg:8,cap:0});lash(K,(y0+y1)/2,(y1-y0)/2-.004,.0225,.027,r,m,3);K.wind(y1,.462,r,m,{seg:8,a0:2,cap:0});/* the loose end */K.tube([[.018,.238,.018],[.026,.224,.022],[.024,.205,.027],[.029,.190,.025]],r*.92,8,m,{n:9,ink:0});K.at(.029,.189,.025,()=>K.ball(r*1.45,m,{seg:8,lat:5,ink:0}));};
TGL.stoneParts={axe:{haft:K=>{branch(K,-.13,.31,.492);prongs(K,.31,.492,.0085);K.at(-.016,.150,.004,()=>K.tube([[0,0,0],[-.010,.014,0],[-.013,.022,.001]],u=>.0068-.0015*u,8,P('bark','#6b4a30'),{capM:P('endwood','#c99a62'),n:4}));},stone:stoneAxeHead,rope:K=>{K.H=TGL.stoneH;stoneRope(K,.292,.424);}}};
const stoneAll=(K,k)=>{const S=TGL.stoneParts[k];S.haft(K);TGL.stoneH=K.H;S.stone(K);S.rope(K);};
TGL.stoneAll=stoneAll;
tkDef('axe','stone','Stone axe',null,'#5a3f2a',K=>stoneAll(K,'axe'));

tkDef('axe','felling','Felling axe',null,'#8a5a2f',K=>{
  K.haft([[-.145,.030,.0205,.022,0],[-.128,.028,.0195,.014],[-.100,.0215,.0185,.003],[-.05,.0198,.0185],[.04,.0205,.0185],[.14,.0215,.0175,.004],[.24,.022,.0165,.004],[.32,.0205,.0148,0],[.42,.019,.0140,0]],P('wood',HK,.55,.3),{seg:20,n:36,sq:2.35,dome:.10});
  const T=[[0,.392],[.22,.395],[.42,.390],[.72,.408],[1,.432]],B=[[0,.322],[.22,.318],[.42,.326],[.72,.306],[1,.278]];
  blade(K,{x0:-.060,x1:.150,bulge:.022,top:T,bot:B,th:[[0,.0165],[.05,.0195],[.28,.0240],[.42,.0190],[.70,.0100],[.90,.0062],[1,.0003]],cuts:[0,.70,.90,1],N:[14,4,2],nt:14,mats:[P('enamel','#b5281f',.52,.2),P('steel',STEEL,.55,.2),P('steel','#c3c9d0',1,.2)],fw:[(s,t)=>.30+.55*Math.pow(Math.abs(2*t-1),6)+.5*(s<.04)]});
  /* the lugs under and over the eye */for(const y of[.311,.399])K.at(-.002,y,0,()=>K.lathe([[.0225,-.007],[.0255,-.003],[.0255,.003],[.0225,.007]],18,P('enamel','#b5281f',.6,.4),{sz:.80,dome:0}));
  eyeWedge(K,.408,.0205,.0148,-.001,ASH);
  /* maker's mark: a little pine pressed in each cheek */for(const s of[1,-1])K.at(.052,.350,s*.0176,()=>{for(let i=0;i<3;i++)K.at(0,.006-.0085*i,0,()=>K.cut([[-.007-.002*i,-.006],[.007+.002*i,-.006],[0,.006]],.0022,P('gold',GOLD,.4),{ink:0}));K.box(.003,.006,.002,P('gold',GOLD),{ink:0});},0,s>0?.095:Math.PI-.095,0);
  /* painted end of the handle, as in the shop */K.H&&K.at(0,0,0,()=>{K.wind(.205,.232,.0024,P('cloth','#efe6d2'),{seg:6,turns:7});});});

tkDef('axe','viking','Bearded axe',null,'#4b2c18',K=>{
  K.haft([[-.130,.0225,.021],[-.10,.0195,.019],[0,.0195,.0190],[.12,.0200,.0185],[.26,.0195,.0175],[.45,.0180,.0165]],P('wood',OAK,.35,.7),{seg:18,n:30,dome:.2,wob:.008});
  K.strap(-.115,.150,.021,.0021,P('leather',LEA,.35,.1));for(const y of[-.118,.156])K.at(0,y,0,()=>K.lathe([[.0215,-.005],[.0245,-.003],[.0245,.003],[.0215,.005]],16,P('steel',IRON,.3),{dome:0}));
  const T=[[0,.420],[.16,.416],[.34,.410],[.62,.426],[1,.450]],B=[[0,.318],[.16,.322],[.30,.330],[.46,.300],[.66,.236],[1,.212]];
  blade(K,{x0:-.028,x1:.146,bulge:.012,bp:2,top:T,bot:B,th:[[0,.0165],[.06,.0215],[.24,.0215],[.36,.0110],[.60,.0066],[.885,.0052],[1,.0003]],cuts:[0,.885,1],N:[24,2],nt:20,rnd:.12,mats:[P('steel','#5b5f66',.12,.6),P('steel','#c6ccd4',1,.2)],fw:[(s,t)=>.10+.5*Math.pow(Math.abs(2*t-1),9)]});
  /* knotwork hammered in with silver: two strands plaited along the edge, a border */const thk=x=>lin([[.036,.0112],[.076,.0068],[.128,.0054]],x);
  for(const s of[1,-1]){const S=P('gold','#d8c48c',.6),q=(x,y,o=0)=>[x,y,s*(thk(x)+.0002+o)];const n=30;for(const ph of[0,1]){const p=[];for(let i=0;i<=n;i++){const u=i/n,y=.246+.176*u,xc=.098-.030*Math.pow(u*2-1,2)*.5,a=u*Math.PI*4+ph*Math.PI;p.push(q(xc+.0115*Math.sin(a),y,.0009*Math.cos(a)*(ph?1:1)));}K.tube(p,.00175,6,S,{n:n*2,ink:0});}
    K.tube([[.118,.236],[.1235,.29],[.1255,.34],[.1235,.39],[.114,.436]].map(([x,y])=>q(x,y)),.0012,5,S,{ink:0,n:14});K.tube([[.072,.258],[.070,.29],[.069,.34],[.070,.39],[.076,.420]].map(([x,y])=>q(x,y)),.0012,5,S,{ink:0,n:14});
    K.at(.030,.368,s*.0165,()=>{K.ring(.0095,.0014,S,{ink:0,n:18,seg:5});K.ring(.0050,.0012,S,{ink:0,n:14,seg:5});},Math.PI/2,0,0);}
  /* cheek straps down the handle, riveted through */for(const s of[1,-1]){K.at(0,.277,s*.0180,()=>K.box(.016,.092,.0036,P('steel','#5b5f66',.15),{ch:.0012}));for(const y of[.246,.292])K.at(0,y,s*.0196,()=>K.rivet(.0040,P('steel','#9aa0a8',.7)),s*Math.PI/2);}
  K.at(0,.452,0,()=>{K.lathe([[.0188,-.004],[.0195,.004],[.0150,.012],[.0080,.022],[.0018,.028]],14,P('steel',IRON,.3),{});});});

tkDef('axe','double','Double axe',null,'#6b4123',K=>{
  K.haft([[-.135,.0265,.0225],[-.115,.0235,.0205],[-.08,.0195,.0185],[.0,.0200,.0185],[.14,.0205,.0180],[.30,.0195,.0160],[.45,.0180,.0148]],P('wood','#8d5b30',.45,.5),{seg:18,n:30,dome:.12});
  const T=[[0,.388],[.20,.392],[.42,.398],[.72,.432],[1,.462]],B=[[0,.330],[.20,.326],[.42,.320],[.72,.286],[1,.256]];
  for(const s of[0,1])K.at(0,0,0,()=>blade(K,{x0:0,x1:.146,bulge:.034,top:T,bot:B,th:[[0,.0235],[.14,.0232],[.24,.0180],[.55,.0088],[.865,.0056],[1,.0003]],cuts:[0,.62,.865,1],N:[12,5,2],nt:16,mats:[P('steel','#4c5158',.1,.4),P('steel','#7d848d',.35,.4),P('steel','#ccd2d9',1,.4)],fw:[(q,t)=>.08+.5*Math.pow(Math.abs(2*t-1),8)]}),0,s*Math.PI,0);
  /* a raised rib from the eye to each blade, and a sun wheel over the eye */for(const s of[1,-1]){for(const d of[1,-1])K.tube([[d*.020,.359,s*.0232],[d*.045,.359,s*.0170],[d*.080,.359,s*.0092],[d*.094,.359,s*.0068]],u=>.0040*(1-.6*u),6,P('steel','#6a7078',.4),{ink:0,n:10});
    K.at(0,.359,s*.0240,()=>{K.lathe([[.0150,-.002],[.0150,.0014],[.0126,.0030],[.0108,.0014]],20,P('gold',GOLD,.5),{ink:0,dome:0});K.round(6,()=>K.at(.0055,.002,0,()=>K.box(.0085,.0016,.0020,P('gold',GOLD,.6),{ink:0,ch:.0003})));K.at(0,.0012,0,()=>K.ball(.0034,P('gold',GOLD,.8),{ink:0,seg:10,lat:5}));},s*Math.PI/2,0,0);}
  for(const y of[.316,.402])K.at(0,y,0,()=>K.lathe([[.0200,-.005],[.0232,-.002],[.0232,.004],[.0195,.008]],18,P('steel','#4c5158',.3),{sz:.93,dome:0}));
  eyeWedge(K,.450,.0182,.0150,0,'#b98a55');
  K.strap(-.092,.040,.019,.0020,P('leather','#54301c',.4,.4));K.wind(-.100,-.090,.0026,P('rope','#d8c7a0'),{});K.wind(.040,.050,.0026,P('rope','#d8c7a0'),{});
  /* thong from the end of the grip */K.tube([[.0,-.128,.022],[.012,-.150,.030],[.004,-.176,.034],[-.012,-.166,.030],[-.010,-.142,.024]],.0026,6,P('leather','#54301c'),{n:16,ink:0});});

tkDef('axe','fire','Fire axe',null,'#d9a516',K=>{
  const YE='#e3ae17';K.haft([[-.150,.031,.0215,.020,0],[-.130,.0285,.0205,.012],[-.10,.0215,.0195,.002],[0,.0200,.0190],[.10,.0205,.0185],[.20,.0210,.0170],[.33,.0200,.0155],[.45,.0190,.0150]],P('paint',YE),{seg:20,n:36,sq:2.7,capM:P('rubber','#201d1c')});
  /* black rubber grip with rings, reflecting bands */K.H=[[-.152,.0325,.0235,.020,0],[-.130,.0300,.0225,.012],[-.10,.0228,.0212,.002],[0,.0212,.0205],[.06,.0215,.0200]];
  K.haft(K.H,P('rubber','#262322',0,.2),{seg:20,n:54,sq:2.7,capM:P('rubber','#262322'),bump:(y,a)=>.045*Math.pow(.5+.5*Math.sin(y*420),3)});
  K.H=[[.05,.0205,.0190],[.20,.0210,.0170],[.33,.0200,.0155],[.45,.0190,.0150]];for(const y of[.098,.214])K.at(0,y,0,()=>K.lathe([[.0208,-.013],[.0219,-.011],[.0219,.011],[.0208,.013]],20,P('steel','#d6dde2',.8),{sz:.87,sq:2.7,dome:0,ink:0}));for(const y of[.128])K.at(0,y,0,()=>K.lathe([[.0209,-.008],[.0217,-.007],[.0217,.007],[.0209,.008]],20,P('paint','#c4231c'),{sz:.87,sq:2.7,dome:0,ink:0}));
  const T=[[0,.394],[.20,.396],[.50,.398],[1,.436]],B=[[0,.322],[.20,.320],[.50,.314],[1,.266]];
  blade(K,{x0:-.030,x1:.154,bulge:.013,bp:2,top:T,bot:B,th:[[0,.0200],[.12,.0226],[.32,.0210],[.44,.0135],[.72,.0078],[.90,.0052],[1,.0003]],cuts:[0,.72,.90,1],N:[14,4,2],nt:14,mats:[P('enamel','#c81f17',.42,.7),P('steel',STEEL,.7,.2),P('steel','#d0d6dd',1,.2)],fw:[(s,t)=>.20+.6*Math.pow(Math.abs(2*t-1),7)]});
  /* the pike on the other side, square in section, drooping */const R=[],n=9;for(let i=0;i<=n;i++){const u=i/n,x=-.026-.118*u,y=.360-.004*u-.030*u*u,h=.026*Math.pow(1-u,.85)+.0006,z=.0175*Math.pow(1-u,.9)+.0006,r=[];for(const[a,b]of[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]])r.push([x,y+a*h,b*z]);R.push(r);}
  K.loft(R.slice(0,7),P('enamel','#c81f17',.45,.3),{cr:24,cap:0});K.loft(R.slice(6),P('steel','#b9c0c8',.9,.3),{cr:24,dome:.02});
  for(const s of[1,-1]){/* the brigade's shield on the cheek */K.at(.040,.357,s*.0182,()=>{K.cut([[-.013,.012],[0,.015],[.013,.012],[.012,-.004],[0,-.016],[-.012,-.004]],.0040,P('gold',GOLD,.5),{ink:0,bev:.001});K.at(0,-.001,.0024,()=>K.cut([[0,.010],[.0055,.002],[.0038,-.007],[-.0038,-.007],[-.0055,.002],[-.0015,.003]],.0016,P('paint','#a81812'),{ink:0}));},0,s>0?.13:Math.PI-.13);}
  for(const y of[.313,.402])K.at(0,y,0,()=>K.lathe([[.0212,-.004],[.0240,-.002],[.0240,.004],[.0205,.007]],20,P('rubber','#262322'),{sz:.86,dome:0}));eyeWedge(K,.440,.0185,.0145,0,YE);});

tkDef('axe','bronze','Bronze axe','sparta','#5a2f1c',K=>{
  K.haft([[-.130,.0215,.021],[-.09,.0195,.0190],[0,.0198,.0195],[.12,.0200,.0195],[.28,.0195,.0190],[.44,.0185,.0180]],P('wood',DARK,.6,.3),{seg:18,n:24,dome:.1});
  const Z=P('bronze',BRZ,.55,.2),Zp=P('bronze','#c98a3e',1,.6);
  /* end cap with a ring, red grip with a pale cord crossing over it */K.at(0,-.128,0,()=>{K.lathe([[.006,-.026],[.014,-.022],[.0165,-.012],[.0150,-.004],[.0235,-.001],[.0235,.006],[.0205,.012]],18,Z,{});K.at(0,-.038,0,()=>K.ring(.012,.0030,Z,{n:18}),Math.PI/2);});
  K.strap(-.108,.115,.022,.0019,P('leather','#8e2219',.3,.6));for(const d of[1,-1])K.wind(-.104,.112,.0019,P('rope','#e6d3a4'),{turns:5.5,dir:d,seg:6,st:22,out:.0026});for(const y of[-.110,.120])K.at(0,y,0,()=>K.lathe([[.0205,-.005],[.0238,-.003],[.0222,0],[.0238,.003],[.0205,.005]],18,Z,{dome:0}));
  /* the socket, turned with ribs and a pine cone on top */K.lathe([[.0200,.250],[.0235,.254],[.0215,.260],[.0208,.270],[.0208,.290],[.0240,.296],[.0208,.302],[.0212,.352],[.0208,.412],[.0240,.418],[.0208,.424],[.0205,.436],[.0240,.442],[.0205,.450],[.012,.455]],20,Z,{dome:0});
  K.at(0,.456,0,()=>{K.lathe([[.009,-.004],[.0135,.004],[.0150,.013],[.0115,.026],[.0035,.036]],12,Z);for(let i=0;i<30;i++){const y=.003+i*.00100,a=i*2.4,r=lin([[0,.0118],[.012,.0148],[.024,.0115],[.034,.004]],y);K.at(Math.cos(a)*r,y,Math.sin(a)*r,()=>K.ball(.0034*(1-y*9),Z,{seg:6,lat:4,ink:0}));}});
  /* the blade: a half moon on three arms */const C=[.036,.356],arc=(r,a)=>[C[0]+Math.cos(a)*r*.98,C[1]+Math.sin(a)*r*1.02];const A=1.42;
  const th=u=>lin([[0,.0055],[.25,.0082],[.80,.0050],[1,.0003]],u);for(const[a,b,m,n]of[[0,.80,Z,7],[.80,1,Zp,2]])K.sheet((s,t,sd)=>{const u=a+(b-a)*s,q=(2*t-1)*A,w=1-.55*Math.pow(Math.abs(2*t-1),3),r=.106-(.106-.060)*(1-u)*w,p=arc(r,q);return[p[0],p[1],Math.max(.0003,th(u)*(1-.25*Math.pow(Math.abs(2*t-1),6)))];},n,30,m,{cr:20});
  for(const q of[-.98,0,.98]){const p=arc(.064,q),y0=C[1]+(p[1]-C[1])*.86;K.tube([[.016,y0,0],[(.016+p[0])/2,y0+(p[1]-y0)*.35,0],[p[0]+.004,p[1],0]],u=>[.0070+.0018*Math.pow(2*u-1,2),.0066],10,Z,{ref:[0,1,0],n:8,cap:0});}
  /* studs along the moon, and a lambda on the socket */for(const s of[1,-1]){for(let i=0;i<7;i++){const p=arc(.073,(i-3)*.33);K.at(p[0],p[1],s*.0078,()=>K.rivet(.0032,Zp),s*Math.PI/2);}K.at(0,.352,s*.0212,()=>{for(const d of[1,-1])K.at(d*.0052,0,0,()=>K.box(.0040,.026,.0026,Zp,{ink:0,ch:.0006}),0,0,d*.40);});}});

tkDef('axe','crystal','Crystal axe','magic','#4a3350',K=>{
  const W=P('wood','#6a4a68',.35,.6),X=(c,t)=>P('crystal',c,.2,t);
  K.haft([[-.130,.020,.019],[-.08,.0185,.0185],[.0,.0190,.0190],[.12,.0190,.0190],[.24,.0165,.0165],[.30,.012,.012]],W,{seg:14,n:26,wob:.05});
  /* three roots plaited up the handle that open at the top and hold the stone */for(let i=0;i<3;i++){const p=[];for(let k=0;k<=26;k++){const u=k/26,y=-.135+.455*u,a=i*2.094+u*7.2,r=.0130+.0035*Math.sin(u*9+i)+(u>.86?(u-.86)*.09:0);p.push([Math.cos(a)*r,y,Math.sin(a)*r]);}const e=p[p.length-1],a=Math.atan2(e[2],e[0]);
    p.push([Math.cos(a)*.034,.348,Math.sin(a)*.028],[Math.cos(a)*.040,.386,Math.sin(a)*.030],[Math.cos(a)*.026,.424,Math.sin(a)*.022],[Math.cos(a)*.008+.004,.440,Math.sin(a)*.010]);K.tube(p,u=>.0092*(1-.60*Math.pow(u,4)),9,W,{n:58,dome:.4});}
  /* the blade: shards fanned out like a wing, the middle one longest */const F=[[-1.02,.092,.018,0],[-.70,.128,.026,.3],[-.36,.148,.031,.6],[.02,.156,.033,.1],[.38,.146,.030,.8],[.72,.122,.025,.4],[1.04,.088,.018,.9]];
  for(const[a,h,r,t]of F)K.at(.004,.372,0,()=>K.gem(r,h,X(['#b45cf0','#8a5cf4','#d45ce8'][Math.floor(t*10)%3],t),{tip:.46,b:.62}),0,0,-Math.PI/2+a,[1,1,.62]);
  for(const[a,h,r,t]of[[2.45,.066,.016,.2],[3.05,.086,.020,.7],[3.65,.060,.015,.5]])K.at(-.006,.372,0,()=>K.gem(r,h,X('#48b8ff',t),{tip:.4}),0,0,-Math.PI/2+a,[1,1,.7]);
  K.at(0,.374,0,()=>K.gem(.020,.040,X('#6fd8ff',.3),{n:6,tip:.5}),0,.3,0);K.at(0,.376,0,()=>K.gem(.020,.040,X('#6fd8ff',.3),{n:6,tip:.5}),Math.PI,.3,0);
  /* mushrooms and moss-lights on the roots */for(const[y,a,s]of[[.205,.6,1],[.226,1.1,.7],[.176,3.6,.85],[-.105,2.2,.8]])K.at(Math.cos(a)*.020,y,Math.sin(a)*.020,()=>{K.tube([[0,0,0],[.004,.004,0],[.007,.011,0]],.0022,6,P('bone','#e8dcc8',1),{ink:0,n:4});K.at(.007,.011,0,()=>K.lathe([[.0085,0],[.0088,.0015],[.0062,.0058],[.0010,.0082]],12,P('glow','#5ff0d8',.8,.2,.4),{ink:0}));},0,-a,0,s);
  for(const y of[.140,-.092])K.at(0,y,0,()=>K.ring(.0225,.0030,P('gold',GOLD,.4),{n:20}));});

tkDef('axe','neon','Neon axe','store','#1d1f27',K=>{
  const C=P('carbon','#31343d',0,.2),S=P('steel','#aab4c4',.7,.3),N=P('paint','#20222b'),CY='#22e6ff',MG='#ff2fa8';
  K.haft([[-.130,.0225,.0205],[-.10,.0205,.0195],[0,.0200,.0195],[.12,.0200,.0190],[.26,.0190,.0170]],C,{seg:16,n:20,sq:3,capM:P('glow',MG,.5)});
  for(let i=0;i<6;i++)K.at(0,-.086+i*.028,0,()=>K.lathe([[.0205,-.010],[.0226,-.008],[.0226,.008],[.0205,.010]],16,P('rubber','#16171d',0,i/6),{sq:3,sz:.96,dome:0,ink:0}));for(const y of[.098,.250])K.at(0,y,0,()=>K.lathe([[.0208,-.006],[.0242,-.003],[.0242,.003],[.0208,.006]],16,S,{sq:3,sz:.94,dome:0}));
  for(const s of[1,-1])K.tube([[s*.0208,.106,0],[s*.0212,.17,0],[s*.0205,.242,0]],.0022,6,P('glow',MG,.2,0,.5),{ink:0,n:6});
  /* the body: a machine on the end of the handle, with a cell in it, fins, a window */K.at(0,.352,0,()=>{K.box(.062,.176,.044,N,{ch:.008});for(const s of[1,-1]){K.at(0,.010,s*.0222,()=>K.box(.044,.098,.0036,S,{ch:.0014,ink:0}));K.at(0,.022,s*.0246,()=>K.box(.028,.054,.0022,P('screen',CY,0,.4),{ch:.0006,ink:0,uv:p=>[p[0]/.028+.5,p[1]/.054+.5]}));for(let i=0;i<4;i++)K.at(0,-.062-.0085*i,s*.0225,()=>K.box(.036-.004*i,.0040,.0040,S,{ch:.0008,ink:0}));for(const y of[-.032,.052])for(const x of[-.017,.017])K.at(x,y,s*.0240,()=>K.screw(.0026,S),s*Math.PI/2);}
    for(let i=0;i<5;i++)K.at(-.034,-.048+i*.024,0,()=>K.box(.014,.0085,.036-.002*i,S,{ch:.0022}));K.at(0,.092,0,()=>K.lathe([[.016,-.004],[.016,.004],[.009,.010]],14,S));K.at(0,.104,0,()=>K.ball(.0062,P('glow',MG,.3,0,1),{seg:10,lat:6,ink:0}));});
  /* two jaws that hold a blade made of light */const J=s=>[[.020,s*.030],[.026,s*.076],[.060,s*.098],[.104,s*.106],[.128,s*.098],[.120,s*.086],[.084,s*.080],[.058,s*.062],[.048,s*.030]];for(const s of[1,-1])K.at(0,.352,0,()=>{K.cut(s>0?J(1).reverse():J(-1),.026,S,{bev:.004});K.at(.112,s*.099,0,()=>K.box(.012,.012,.031,N,{ch:.002}));for(const z of[1,-1])K.at(.050,s*.074,z*.0135,()=>K.rivet(.0042,N),z*Math.PI/2);});
  K.sheet((s,t)=>{const v=2*t-1,x0=.034+.030*v*v,x1=.146-.022*v*v;return[x0+(x1-x0)*s,.352+v*(.030+.056*Math.pow(s,.6)),Math.max(.0008,.0070*(1-s)*(1-Math.pow(Math.abs(v),6)))];},8,14,P('crystal','#08b4e6',.35,.1),{cr:40,ink:0});
  K.tube([...Array(11)].map((_,i)=>{const v=i/5-1;return[.147-.022*v*v,.352+v*.087,0];}),.0044,10,P('glow',CY,0,0,.35),{n:24});});

/* ---- pickaxes ---- */
const pickHead=K=>{const T=[[0,.391],[.25,.393],[.55,.385],[.80,.363],[1,.331]],B=[[0,.334],[.25,.331],[.55,.333],[.80,.332],[1,.326]],X=s=>-.064+.264*s,ed=u=>{if(u<.47){const s=u/.47;return[X(s),smo(T,s)];}if(u<.53)return[X(1),.33];const s=1-(u-.53)/.47;return[X(s),smo(B,s)];};
   const F=flakesFor(K,{edge:ed,n:20,m:44,r:[.022,.036],d:[.0080,.0130]}),W=[];
   K.sheet((s,t,sd)=>{const v=2*t-1,x=X(s),y=smo(B,s)+(smo(T,s)-smo(B,s))*t,h=.0205*(1-.62*s)*Math.pow(Math.max(0,1-Math.pow(Math.abs(v),2.6)),.5)*Math.min(1,.6+s*6),fl=F[sd>0?0:1],z=h-fl(x,y)*(1-.55*s);W.push(.55*(1-ss(0,.0011,fl.rid))*(fl.rid>0?1:0));return[x,y,Math.max(.0008,z)];},72,24,P('stone','#6f6a64',0,.8),{cr:15,vw:(p,i)=>{const s=Math.floor((i%(73*25))/25)/72;return Math.max(W[i],.8*ss(.86,1,s));}});};
TGL.stoneParts.pickaxe={haft:TGL.stoneParts.axe.haft,stone:pickHead,rope:K=>{K.H=TGL.stoneH;stoneRope(K,.306,.418);}};
tkDef('pickaxe','stone','Stone pickaxe',null,'#5a3f2a',K=>stoneAll(K,'pickaxe'));
/* a bar bent over a handle: from x0 to x1, y(x), half height and half depth, eight corners */
const bar=(K,x0,x1,yf,hf,zf,m,o={})=>{const n=o.n||18,R=[],c=o.ch??.55;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=yf(x),d=(yf(x+.001)-yf(x-.001))/.002,l=Math.hypot(1,d),h=hf(x),z=zf(x);R.push([[1,c],[c,1],[-c,1],[-1,c],[-1,-c],[-c,-1],[c,-1],[1,-c]].map(([a,b])=>[x-d/l*a*h,y+a*h/l,b*z]));}K.loft(R,m,{cr:24,dome:o.dome??.02,cap:o.cap});};
TGL.kit.bar=bar;

tkDef('pickaxe','miner','Miner\'s pickaxe','mining','#8a5a2f',K=>{
  K.haft([[-.135,.0235,.0205],[-.10,.0205,.0190],[0,.0200,.0190],[.12,.0205,.0190],[.27,.0225,.0190],[.37,.0275,.0210],[.415,.0300,.0225]],P('wood',HK,.5,.6),{seg:20,n:30,sq:2.3,dome:.08});
  const y=x=>.384-1.75*x*x+(x<0?-.5*x*x:0),M=P('steel','#4d5259',.15,.3),E=P('steel','#c3c9d0',1,.4);
  bar(K,-.118,.152,y,x=>lin([[-.118,.0085],[-.05,.0165],[0,.0215],[.06,.0165],[.152,.0085]],x),x=>lin([[-.118,.0165],[-.05,.0150],[0,.0190],[.06,.0135],[.152,.0075]],x),M,{n:22,cap:0});
  bar(K,.151,.203,y,x=>.0086*(1-(x-.151)/.0535),x=>.0076*(1-(x-.151)/.0535),E,{n:5});/* the other end is a chisel */bar(K,-.150,-.117,y,x=>lin([[-.150,.0006],[-.117,.0086]],x),x=>lin([[-.150,.0205],[-.117,.0166]],x),E,{n:4});
  K.at(0,.372,0,()=>K.lathe([[.0330,-.030],[.0365,-.024],[.0365,.020],[.0330,.026]],20,M,{sz:.78,sq:2.5,dome:0}));K.at(0,.372,0,()=>{K.lathe([[.0310,.024],[.0310,.034],[.029,.037]],20,P('wood',HK,.2),{sz:.74,sq:2.4,capM:P('endwood',ASH),dome:.03});K.at(0,.037,0,()=>K.box(.040,.003,.0045,P('steel',STEEL,.6),{ink:0,ch:.0004}));});
  /* warning stripes and a number plate from the pit */for(let i=0;i<5;i++)K.at(0,.232+i*.0105,0,()=>K.lathe([[.0222,-.0052],[.0226,-.005],[.0226,.005],[.0222,.0052]],20,P('paint',i%2?'#23201d':'#f0b21c'),{sz:.86,sq:2.3,dome:0,ink:0}));
  for(const s of[1,-1])K.at(0,.374,s*.0290,()=>{K.lathe([[.0150,-.002],[.0150,.0010],[.0138,.0022]],18,P('gold',GOLD,.4),{ink:0,dome:0});K.at(0,.0024,0,()=>{K.box(.0030,.0014,.0170,P('paint','#3a2412'),{ink:0,ch:.0002});K.at(0,0,-.0062,()=>K.box(.0130,.0014,.0036,P('paint','#3a2412'),{ink:0,ch:.0002}));});},s*Math.PI/2);
  K.strap(-.098,.060,.022,.0018,P('cloth','#cfc4ae',0,.3),{});});

tkDef('pickaxe','ice','Ice axe',null,'#1f2328',K=>{
  const A=P('steel','#2f7fd0',.55,.3),S=P('steel','#b4bcc6',.75,.2);
  K.haft([[-.14,.0215,.0170],[-.10,.0205,.0185],[0,.0200,.0185],[.12,.0200,.0180],[.24,.0200,.0150],[.38,.0190,.0140]],A,{seg:18,n:24,sq:2.6,cap:0});K.H=[[-.13,.0232,.0205],[-.08,.0212,.0200],[-.02,.0222,.0205],[.05,.0212,.0200],[.12,.0222,.0200]];
  K.haft([...K.H],P('rubber','#22262b'),{seg:20,n:60,sq:2.5,capM:P('rubber','#22262b'),bump:(y,a)=>.05*Math.pow(.5+.5*Math.sin(y*300+2*Math.sin(a*2)),2)});
  /* the point at the bottom, the webbing loop */K.at(0,-.13,0,()=>{K.lathe([[.0008,-.060],[.0085,-.030],[.0165,-.012],[.0195,.004]],14,S,{sz:.8});});K.tube([[0,-.118,.022],[.020,-.150,.036],[.012,-.196,.044],[-.018,-.190,.040],[-.018,-.140,.030]],()=>[.0016,.0062],8,P('cloth','#e2542a'),{n:20,ink:0});
  /* the head: one plate, toothed underneath, a hole to clip into, an adze behind */const N=[];const top=[[-.030,.392],[.02,.398],[.07,.392],[.12,.374],[.165,.343],[.200,.303]];for(const p of top)N.push(p);const n=13;for(let i=0;i<=n;i++){const u=i/n,x=.194-.150*u,y=.301+.052*Math.pow(u,.62)+(.004)*u;N.push([x+.0025,y+.0075]);if(i<n)N.push([x-.0040,y-.0008]);}N.push([.026,.345],[-.030,.345]);
  K.cut(N.reverse(),.0090,S,{bev:.0018,holes:[[[.040,.372],[.058,.370],[.064,.377],[.056,.385],[.040,.386]]]});
  K.at(0,.367,0,()=>{K.box(.058,.056,.034,S,{ch:.007});for(const s of[1,-1]){for(const x of[-.014,.014])K.at(x,0,s*.0172,()=>K.rivet(.0052,P('steel','#6a7078',.4)),s*Math.PI/2);}});
  K.at(-.018,.386,0,()=>K.sheet((s,t)=>{const v=2*t-1;return[v*(.0150+.024*Math.pow(s,.8)),.100*s-.006*v*v*s,Math.max(.0004,.0056*(1-.93*Math.pow(s,3))),.022*s*s-.006*v*v*s];},14,10,S,{cr:26,fw:s=>.5+.5*ss(.8,1,s)}),Math.PI/2,-Math.PI/2,.10);
  for(const s of[1,-1])for(let i=0;i<3;i++)K.at(0,.175+i*.045,s*.0165,()=>K.lathe([[.0075,-.0030],[.0075,.0004],[.0052,.0004]],14,P('paint',i%2?'#10151c':'#10151c'),{ink:0,dome:-.02}),s*Math.PI/2);
  K.at(0,.320,0,()=>K.lathe([[.0206,-.008],[.0218,-.006],[.0218,.006],[.0206,.008]],18,P('paint','#f4f0e6'),{sz:.74,sq:2.6,dome:0,ink:0}));});

tkDef('pickaxe','antler','Antler pickaxe',null,'#b99a72',K=>{
  const B=P('bone','#d9c39c',.5,.3),D=P('bone','#c0a276',.2,.7);
  K.haft([[-.125,.0205,.0200],[-.10,.0190,.0185],[0,.0200,.0195],[.12,.0205,.0195],[.24,.0220,.0205],[.33,.0240,.0215],[.40,.0200,.0180,-.006],[.47,.0150,.0140,-.022],[.505,.0110,.0110,-.034]],D,{seg:18,n:44,capM:P('bone','#efe2c4',1),bump:(y,a)=>.055*Math.sin(a*5+y*22)*Math.sin(y*31+a*2)+(y>.42?0:.03*Math.sin(a*9))});
  /* the long tine is the point, a sawn one behind, a small one above */K.tube([[.004,.335,0],[.050,.372,.002],[.105,.385,0],[.160,.368,-.001],[.203,.326,0]],u=>.0205*Math.pow(1-u,.62)+.0012,14,B,{n:26,ref:[0,1,0],vw:p=>ss(.12,.20,p[0]),dome:.3});
  K.tube([[-.004,.340,0],[-.034,.362,.004],[-.060,.372,.004]],u=>.0165-.004*u,12,B,{n:8,ref:[0,1,0],capM:P('bone','#f3e8cf',1),dome:.02});K.tube([[-.018,.445,0],[.008,.472,.008],[.022,.505,.010]],u=>.0110*(1-u*.93),10,B,{n:10});
  /* the burr where it left the deer: a rough crown at the bottom */K.at(0,-.122,0,()=>{K.ring(.0225,.0058,D,{n:28,seg:8});for(let i=0;i<13;i++){const a=i/13*6.283;K.at(Math.cos(a)*.0265,K.rnd(-.002,.002),Math.sin(a)*.0265,()=>K.ball(.0056*K.rnd(.8,1.2),D,{seg:7,lat:5,ink:0}));}});
  K.strap(-.095,.070,.024,.0021,P('leather','#7a4a28',.2,.2));/* sinew at the fork, a thong with beads and two feathers */K.wind(.262,.300,.0030,P('rope','#e6d3ac'),{});
  K.tube([[.021,.262,.012],[.030,.235,.022],[.027,.205,.026]],.0022,6,P('leather','#5a3218'),{n:6,ink:0});for(const[i,c]of[[0,'#2fa39a'],[1,'#d8472f'],[2,'#efe0bc']])K.at(.0285-.0007*i,.226-i*.0105,.0235+.001*i,()=>K.ball(.0056,P('paint',c),{seg:10,lat:6,ink:0}));
  for(const[d,c]of[[-.25,'#f2ead8'],[.30,'#c5522e']])K.at(.027,.202,.026,()=>{K.sheet((s,t)=>{const v=2*t-1;return[v*.0110*Math.sin(Math.PI*Math.pow(s,.7))*(1+.10*Math.sin(s*60)),-.062*s,.0008,.004*v*v];},16,4,P('cloth',c),{ink:0,fc:(s,t)=>s>.68?'#2b2320':null});K.tube([[0,.004,0],[0,-.060,0]],.0009,5,P('bone','#efe2c4'),{ink:0});},0,d,d);});

tkDef('pickaxe','geo','Rock hammer',null,'#9a5a30',K=>{
  const S=P('steel','#a9b1bb',.6,.4),E=P('steel','#d3d9df',1,.3);
  K.haft([[-.130,.0200,.0150],[.10,.0170,.0120],[.20,.0135,.0085],[.33,.0150,.0105],[.372,.018,.014]],S,{seg:16,n:20,sq:3,cap:0});
  /* the grip: rings of leather stacked on the tang, lacquered and worn */const C=['#a35c2c','#8c4a22','#b56d36','#7c3f1e'];K.H=[[-.13,.0240,.0215],[-.10,.0205,.0200],[-.03,.0200,.0195],[.05,.0212,.0200],[.13,.0195,.0180]];for(let i=0;i<22;i++){const y=-.122+i*.0113,h=K.hAt(y);K.at(0,y,0,()=>K.lathe([[.96,-.0056],[1,-.0040],[1,.0040],[.96,.0056]],18,P('leather',C[(i*7)%4],.7,i/22),{sx:h.rx,sz:h.rz,dome:0,ink:i%3?0:1}));}
  for(const[y,r]of[[-.133,.0245],[.133,.0205]])K.at(0,y,0,()=>K.lathe([[r*.8,-.008],[r,-.005],[r,.005],[r*.8,.008]],18,P('steel','#8a929b',.7),{sz:.92,dome:.05}));
  /* square face behind, a long chisel beak in front, all in one with the shank */bar(K,-.030,.170,x=>.383-1.15*x*x,x=>lin([[-.03,.0235],[.02,.0215],[.09,.0135],[.170,.0056]],x),x=>lin([[-.03,.0190],[.02,.0170],[.09,.0125],[.170,.0125]],x),S,{n:18,cap:0});bar(K,.169,.200,x=>.383-1.15*x*x,x=>.0057*(1-(x-.169)/.0325)+.0003,x=>.0125+.05*(x-.169),E,{n:3});
  K.at(-.040,.383,0,()=>{K.box(.024,.034,.034,S,{ch:.006});K.at(-.026,0,0,()=>K.box(.030,.050,.050,S,{ch:.0065}));K.at(-.0425,0,0,()=>K.box(.007,.044,.044,E,{ch:.0025}));});
  /* a ruler along the shank for the size of a fossil */for(const s of[1,-1])for(let i=0;i<13;i++)K.at(0,.155+i*.0125,s*.0104,()=>K.box(i%4?.007:.013,.0014,.0018,P('paint','#1d1f22'),{ink:0,ch:0}));for(const s of[1,-1])K.at(.035,.381,s*.0170,()=>{/* a pressed ammonite */const p=[];for(let i=0;i<=26;i++){const a=i*.62,r=.0020+.00036*i;p.push([Math.cos(a)*r,Math.sin(a)*r,0]);}K.tube(p,u=>.0009+.0011*u,6,P('gold',GOLD,.4),{raw:1,n:26,ink:0});},0,s>0?.02:Math.PI,0);});

tkDef('pickaxe','anchor','Anchor pickaxe','atlantis','#3d4a48',K=>{
  const Z=P('bronze','#8f6a3a',.1,.4),R=P('rust','#7a4a30',.2,.2);
  K.haft([[-.130,.0190,.019],[0,.0175,.0175],[.20,.0185,.0180],[.32,.0195,.0185],[.42,.0215,.0200]],Z,{seg:14,n:20,sq:2.8});K.H=[[-.13,.0168,.0168],[.15,.0168,.0168]];K.wind(-.118,.128,.0042,P('rope','#8d7a58',0,.5),{st:15});K.H=[[-.13,.019,.019],[.45,.0195,.019]];K.wind(.128,.150,.0046,P('rope','#d3bd8a',0,.2),{});
  /* the ring at the bottom, a link of chain */K.at(0,-.142,0,()=>{K.ball(.0195,Z,{seg:12});K.at(0,-.026,0,()=>K.ring(.0205,.0046,Z,{n:22}),Math.PI/2);});
  /* arms: a bow over the top, each ending in a fluke */const y=x=>.432-2.7*x*x;bar(K,-.128,.176,y,x=>lin([[-.128,.0085],[0,.0225],[.176,.0085]],x),x=>lin([[-.128,.0100],[0,.0195],[.176,.0100]],x),Z,{n:26,ch:.62});K.at(0,.446,0,()=>K.ball(.017,Z,{sy:.8}));
  for(const[x,s,k,rz]of[[.166,1,1,-2.31],[-.120,-1,.80,2.42]])K.at(x,y(x),0,()=>K.at(0,0,0,()=>K.sheet((u,t)=>{const v=2*t-1;return[v*.0360*k*Math.pow(1-u,.75)*(1+.3*u),-.050*k+.110*k*u,Math.max(.0006,.0062*(1-u*.7)*(1-.55*Math.abs(v))),0];},10,8,Z,{cr:22,fw:u=>.8*ss(.6,1,u)}),0,Math.PI/2,0),0,0,rz);
  /* what the sea left on it: barnacles, coral, a starfish */for(let i=0;i<16;i++){const x=K.rnd(-.10,.12),a=K.rnd(-.9,.9),s=K.rnd(.5,1.15),sd=K.rnd()<.5?1:-1;K.at(x,y(x)+Math.sin(a)*.012,sd*(.0175-Math.abs(x)*.05),()=>K.lathe([[.0072,0],[.0050,.0060],[.0030,.0058],[.0026,.0030]],9,P('bone','#d9d2c0',.3,s),{ink:0,dome:-.05}),sd*(Math.PI/2-a*.4),0,0,s);}
  K.at(-.018,.446,.006,()=>{for(const[a,b,h]of[[-.5,.1,.044],[.15,-.3,.056],[.6,.3,.038]]){K.tube([[0,0,0],[Math.sin(a)*h*.5,h*.5,b*h*.4],[Math.sin(a)*h*.9,h,b*h]],u=>.0050*(1-.45*u),8,P('coral','#e8553f',0,.2),{n:6,dome:.8});K.tube([[Math.sin(a)*h*.45,h*.45,b*h*.36],[Math.sin(a)*h*.6+.012,h*.66,b*h*.4]],u=>.0036*(1-.4*u),7,P('coral','#e8553f',0,.2),{n:4,dome:.8});}});
  K.at(.030,.405,.0205,()=>{const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5+.3,r=i%2?.0062:.0190;p.push([Math.cos(a)*r,Math.sin(a)*r]);}K.cut(p,.0070,P('coral','#f0a03c'),{bev:.0030,bs:.0024,ink:1});});
  /* weed hanging from the bow */for(const[x,z,l]of[[-.055,.014,.10],[-.040,-.016,.075]])K.at(x,y(x)-.012,z,()=>K.sheet((s,t)=>{const v=2*t-1;return[v*.0068*Math.sin(Math.PI*Math.min(1,s*.86+.12))+.010*Math.sin(s*7),-l*s,.0007,.006*Math.sin(s*9)];},14,3,P('skin','#2f7a4a'),{ink:0}));});

tkDef('pickaxe','moon','Moon pickaxe','magic','#e9dcc0',K=>{
  const W=P('paint','#efe3c8',0,.3),G=P('gold','#e0a836',.4,.2);
  /* a candle for a handle, the wax run down it */K.haft([[-.130,.0205,.0205],[0,.0200,.0200],[.12,.0200,.0200],[.30,.0205,.0205],[.372,.0200,.0200]],W,{seg:20,n:20,capM:P('paint','#efe3c8')});for(let i=0;i<9;i++){const a=i*.698+K.rnd(-.15,.15),h=K.rnd(.05,.17);K.tube([[Math.cos(a)*.0195,.350,Math.sin(a)*.0195],[Math.cos(a)*.0212,.350-h*.5,Math.sin(a)*.0212],[Math.cos(a)*.0208,.350-h,Math.sin(a)*.0208]],u=>.0040+.0022*Math.pow(u,3),8,W,{n:8,dome:.8,ink:0});}
  for(const y of[-.120,.145])K.at(0,y,0,()=>{K.lathe([[.0210,-.010],[.0245,-.006],[.0225,0],[.0245,.006],[.0210,.010]],20,G,{dome:0});});K.at(0,-.128,0,()=>K.lathe([[.002,-.030],[.0085,-.020],[.0060,-.012],[.0190,-.004],[.0215,.002]],16,G));
  K.wind(-.105,.130,.0016,P('gold','#e0a836',.6),{turns:5,ink:0});
  /* the moon: a crescent lying on its back over the handle, one horn long and set with a crystal */const A0=-.42,A1=3.72,C=[.034,.300],n=34,R=[];for(let i=0;i<=n;i++){const u=i/n,a=A0+(A1-A0)*u,w=.034*Math.pow(Math.sin(Math.PI*Math.pow(u,.88)),.72)+.0016,r=.118-.010*u,cx=C[0]+Math.cos(a)*r*1.18-.030,cy=C[1]+Math.sin(a)*r*.98,nx=Math.cos(a),ny=Math.sin(a),h=.0125*Math.pow(Math.sin(Math.PI*u),.5)+.0012,q=[];for(const[e,z]of[[1,0],[.62,.78],[0,1],[-.70,.62],[-1,0],[-.70,-.62],[0,-1],[.62,-.78]])q.push([cx+nx*e*w*.5,cy+ny*e*w*.5,z*h]);R.push(q);}
  const cen=r=>[0,1,2].map(d=>r.reduce((a,p)=>a+p[d],0)/r.length),h0=cen(R[3]),h1=cen(R[4]),dr=[h0[0]-h1[0],h0[1]-h1[1],0];K.loft(R.slice(3),G,{cr:30});K.along(h0,dr,()=>{K.lathe([[.0100,-.014],[.0150,-.008],[.0165,.004],[.0140,.012],[.0155,.016]],14,G,{sz:.9});K.at(0,.010,0,()=>K.gem(.0135,.066,P('crystal','#58c8ff',.4,.4),{tip:.66,b:.9}));});
  /* the brass cup and fork it stands in */K.at(0,.366,0,()=>K.lathe([[.0195,-.012],[.0235,-.004],[.0240,.006],[.0170,.012],[.0085,.018]],18,G,{}));K.tube([[0,.376,0],[.002,.392,0],[.004,.412,0]],.0068,10,G,{n:5});K.at(.003,.394,0,()=>K.ball(.0105,G,{seg:12,ink:0}));
  /* its face, asleep */for(const s of[1,-1]){const z=s*.0122;K.tube([[-.012,.412,z],[-.004,.407,z*1.03],[.006,.411,z]],.0018,6,P('paint','#4a2c10'),{ink:0,n:8});K.tube([[-.020,.394,z],[-.010,.388,z],[-.002,.391,z*.97]],.0015,6,P('paint','#4a2c10'),{ink:0,n:8});}
  /* stars on threads */for(const[x,l]of[[-.072,.060],[-.045,.095]]){K.tube([[x,.392-Math.abs(x+.05)*.9,0],[x,.392-l,0]],.0010,5,G,{ink:0});K.at(x,.386-l,0,()=>{const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.0050:.0115;p.push([Math.cos(a)*r,Math.sin(a)*r]);}K.cut(p,.0060,P('glow','#ffd45a',.6,0,.3),{bev:.0022,bs:.0018});});}});

tkDef('pickaxe','laser','Laser pickaxe','store','#23252c',K=>{
  const C=P('paint','#262a33'),S=P('steel','#b2bac6',.7,.5),O=P('glow','#ff6a10',.85,0,.45),Y=P('enamel','#f2b21a',.3,.4);
  K.haft([[-.130,.0225,.0205],[-.09,.0205,.0195],[0,.0200,.0195],[.12,.0205,.0195],[.24,.0190,.0180],[.31,.018,.017]],C,{seg:16,n:20,sq:3.2,capM:S});for(let i=0;i<14;i++)K.at(0,-.098+i*.0150,0,()=>K.lathe([[.0205,-.0052],[.0221,-.0030],[.0221,.0030],[.0205,.0052]],16,P('rubber','#15161a'),{sq:3.2,sz:.95,dome:0,ink:0}));
  /* battery pack on the shaft with its lights, cable up to the head */K.at(-.026,.225,0,()=>{K.box(.026,.088,.034,Y,{ch:.005});for(let i=0;i<4;i++)K.at(-.0135,-.026+i*.0175,0,()=>K.box(.0022,.0100,.0200,P('glow',i<3?'#5cff8a':'#2a5a3a',.3),{ink:0,ch:.0006}));});K.tube([[-.026,.270,.010],[-.052,.298,.016],[-.050,.338,.012],[-.030,.358,.004]],.0048,8,P('rubber','#d8412c'),{n:14,ink:0});
  /* the head: a barrel of coils pointing forward and a little down, cooling ribs behind */K.at(.002,.366,0,()=>{K.lathe([[.0150,-.070],[.0230,-.062],[.0245,-.040],[.0255,-.030],[.0275,.0],[.0275,.030],[.0225,.044],[.0190,.060]],18,C,{});for(let i=0;i<4;i++)K.at(0,-.058+i*.0110,0,()=>K.lathe([[.0235,-.0032],[.0315,-.0024],[.0315,.0024],[.0235,.0032]],18,S,{dome:0,ink:0}));for(let i=0;i<3;i++)K.at(0,.052+i*.017,0,()=>K.ring(.0195-.0028*i,.0052,P('gold','#c87838',.4),{n:20,ink:0}));
     K.lathe([[.0165,.044],[.0140,.092],[.0100,.106]],14,S,{ink:0});for(let i=0;i<3;i++)K.at(0,0,0,()=>{K.tube([[.0215,.046,0],[.0235,.080,0],[.0120,.118,0]],u=>[.0036,.0060],8,S,{n:10});},0,i*2.094+.5,0);
     K.lathe([[.0098,.104],[.0088,.130],[.0055,.172],[.0006,.206]],12,O,{ink:0});},0,0,-Math.PI/2-.20);
  K.at(0,.332,0,()=>K.box(.040,.040,.036,S,{ch:.006}));for(const s of[1,-1]){K.at(.004,.366,s*.0265,()=>{K.lathe([[.0140,-.002],[.0140,.0020],[.0112,.0036]],18,S,{ink:0,dome:0});K.at(0,.0030,0,()=>K.ball(.0098,O,{half:1,sy:.45,ink:0}));},s*Math.PI/2);K.at(-.002,.398,s*.012,()=>K.box(.030,.0040,.0060,Y,{ink:0}));}
  /* a sight on top */K.at(-.004,.402,0,()=>{K.box(.034,.012,.014,C,{ch:.003});K.at(.022,.002,0,()=>K.lathe([[.0062,-.006],[.0062,.004]],12,P('glass','#5a1420'),{ink:0}),0,0,-Math.PI/2);});});

}
