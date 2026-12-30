/* ---------- clothes: hats ----------  (the kit's manual: notes/clothes.md; face, neck, wrist, back: 13zy-cl-6extrasb.js)
   HATK = the hatter's shared parts, all in K.hat's space (0 = the middle of his head, skin .2, +y crown, +z face):
   crown(K,f,rows,{mod}) a turned shape from [r,y] rows (a third value 1 = a sharp edge), bent by mod(point,az,v) → its own point p(u,v) with p.at(az,y,h) = on its wall at height y, h above it
   brim · ribbon · bow · feather · edge (a bound rim) · tape (a flat strip along any free line).
   A hat sits in the plane SIT: tilted back, over his eyes in front (they reach up to y .116) and lower behind. */
var HATK={};
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,hyp=Math.hypot,{ss,mix,cl}=CLO.m;
const Y0=.088,R0=.183,SIT={rx:-.20};
const wa=a=>Math.atan2(S(a),C(a));/* an angle in -PI..PI */
/* rows [r,y,sharp] → many, smooth between the sharp ones */
const rows=(P,k=3)=>{const o=[],n=P.length;for(let i=0;i<n-1;i++){const b=P[i],c=P[i+1],a=b[2]||!i?[2*b[0]-c[0],2*b[1]-c[1]]:P[i-1],d=c[2]||i===n-2?[2*c[0]-b[0],2*c[1]-b[1]]:P[i+2];const m=ab(b[0]-c[0])+ab(b[1]-c[1])<.008?1:k;for(let j=0;j<m;j++){const t=j/m;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)));}}o.push([P[n-1][0],P[n-1][1]]);return o.map(q=>[mx(.0001,q[0]),q[1]]);};
const crown=(K,f,P,o={})=>{const R=rows(P,o.k),n=R.length-1,sz=o.sz??1.04,L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+hyp(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]));
 const p=(u,v)=>{const k=cl(v)*n,i=mn(n-1,k|0),t=k-i,az=u*TAU-PI,r=mix(R[i][0],R[i+1][0],t),y=mix(R[i][1],R[i+1][1],t),q=[S(az)*r,y,C(az)*r*sz];return o.mod?o.mod(q,az,v,r):q;};
 if(f)K.sheet(p,o.nu||48,n,f,{closed:1,th:o.th??.004,from:o.from||[0,mix(P[0][1],P[P.length-1][1],.4),0],inn:o.lin?1:0,lin:o.lin,cr:o.cr??44,uvs:(u,v)=>{const k=v*n,i=mn(n-1,k|0);return[(u*TAU-PI)*(o.ur??.185),mix(L[i],L[i+1],k-i)];},...o.d});
 p.at=(az,y,h=0)=>{const u=az/TAU+.5;let a=0,b=1;for(let i=1;i<=n;i++)if(p(u,i/n)[1]>=y){a=(i-1)/n;b=i/n;break;}for(let i=0;i<9;i++){const m=(a+b)/2;p(u,m)[1]<y?a=m:b=m;}const q=p(u,b),l=hyp(q[0],q[2])||1;return[q[0]+q[0]/l*h,q[1],q[2]+q[2]/l*h];};
 /* a spot on it for K.on */p.spot=(az,y,h=0)=>{const q=p.at(az,y,h),a=p.at(az-.03,y),b=p.at(az+.03,y),d=p.at(az,y+.006),e=p.at(az,y-.006),n1=v=>{const l=hyp(...v)||1;return v.map(x=>x/l);},X=n1(b.map((v,i)=>v-a[i])),Y1=n1(d.map((v,i)=>v-e[i])),N=n1([X[1]*Y1[2]-X[2]*Y1[1],X[2]*Y1[0]-X[0]*Y1[2],X[0]*Y1[1]-X[1]*Y1[0]]);return{p:q,n:N,e1:X,e2:[N[1]*X[2]-N[2]*X[1],N[2]*X[0]-N[0]*X[2],N[0]*X[1]-N[1]*X[0]]};};
 return p;};
/* a brim: w(az) wide, y(az,t) how much higher it is t (0..1) of the way out. returns its point p(az,t,h) */
const brim=(K,f,o={})=>{const w=typeof o.w==='function'?o.w:()=>o.w,r0=o.r??R0-.004,y0=o.y0??Y0,sz=o.sz??1.04,nv=o.nv||6,p=(az,t,h=0)=>{const r=r0+w(az)*t*(o.in?o.in(az,t):1);return[S(az)*r,y0+(o.y?o.y(az,t):0)+h,C(az)*r*sz];};
 K.sheet((u,v)=>p(u*TAU-PI,v),o.nu||56,nv,f,{closed:1,th:o.th??.005,lin:o.lin,rim:o.rim,from:q=>[q[0],q[1]-.1,q[2]],cr:50,uvs:o.uvs||((u,v)=>[(u*TAU-PI)*(r0+.03),v*.07]),...o.d});return p;};
/* a bound edge along the brim's rim */
const edge=(K,f,p,o={})=>K.tube([...Array(o.n||56)].map((_,i)=>p(i/(o.n||56)*TAU-PI,o.t??1,-(o.d??.0025))),o.r||[.0036,.0052],6,f,{loop:1,n:o.n||56,ref:[0,1,0],...o.x});
/* a ribbon round the crown between two heights (numbers or of az) */
const ribbon=(K,f,p,y0,y1,o={})=>{const a=typeof y0==='function'?y0:()=>y0,b=typeof y1==='function'?y1:()=>y1,h=o.h??.0028,nv=o.nv||3;K.sheet((u,v)=>{const az=u*TAU-PI;return p.at(az,mix(a(az),b(az),v),h);},o.nu||48,nv,f,{closed:1,th:.0024,inn:0,from:[0,mix(a(0),b(0),.5),0],cr:50,uvs:(u,v)=>[(u*TAU-PI)*.185,mix(a(0),b(0),v)],...o.d});};
/* a bow, +z outwards: w one loop long, h high, d how full (0 pressed flat), tails [length, spread] */
const bow=(K,f,o={})=>{const w=o.w??.030,h=o.h??.022,d=o.d??.012,pt=(m,u,v)=>{const t=u*TAU,x=(1-C(t))/2,H=h*(.34+.66*ss(0,.75,x))*(1+.10*ss(.8,1,x));return[m*(.003+w*x),(v-.5)*H+(o.up||0)*x*x,(o.z||.002)+d*S(t)*Math.pow(x,.55)*(1-.35*ab(2*v-1))+.0016*S(v*17)*(1-x)];};
 for(const m of[-1,1]){K.sheet((u,v)=>pt(m,u,v),14,4,f,{th:.0016,from:[m*w*.62,(o.up||0)*.4,(o.z||.002)],lin:o.lin,uvs:(u,v)=>[u*w*2,(v-.5)*h]});if(o.tails){const[l,s]=o.tails;K.sway(o.sw??.35,()=>K.sheet((u,v)=>[m*(.002+s*v)+(u-.5)*h*(.45+.5*v),-l*v*(1-(o.cut??.16)*(1-ab(2*u-1))*(v>.99?1:0)),-.002+.004*S(v*5+m)+.001*S(u*6)],4,7,f,{from:[0,-l*.5,-.1],th:.0016,uvs:(u,v)=>[(u-.5)*h,-v*l]}));}}
 K.at(0,0,(o.z||.002)+.001,()=>K.lathe([[.001,-h*.31],[h*.17,-h*.27],[h*.20,0],[h*.17,h*.27],[.001,h*.31]],10,o.knot||f,{sz:.75,cap:0}));};
/* the flat pressed bow of a man's hat: a ribbon folded twice and a band round its middle */
const flatbow=(K,f,w,h)=>{for(const[l,z,k]of[[1,.0016,1],[.76,.0042,.92]])K.box(w*2*l,h*k,.0028,f,{ch:.0011});K.at(0,0,.0056,()=>K.box(w*.36,h*1.02,.0036,f,{ch:.0012}));};
/* a feather from 0 along +y, l long, w wide at its middle, bent by b towards +x; +z out */
const feather=(K,f,l,w,o={})=>{const b=o.b??.25,q=o.quill||K.fab('smooth',K.shade(f.c,.55),{cr:0}),X=t=>b*l*t*t,Z=t=>(o.z||0)*l*t*t;K.sheet((u,v)=>{const s=u*2-1,W=w*.5*Math.pow(S(PI*mn(1,.10+v*.90)),.75)*(1+.05*S(v*31+s))*(s<0?.8:1.1);return[X(v)+s*W,l*(.10+.90*v)-ab(s)*W*.5,Z(v)-.12*W*s*s];},6,o.nv||12,f,{from:[0,l*.5,-1],th:.0016,uvs:(u,v)=>[(u-.5)*w,v*l],...o.d});K.tube([0,.25,.5,.75,.97].map(t=>[X(mx(0,(t-.1)/.9)),t*l,Z(mx(0,(t-.1)/.9))+.0012]),t=>.0017*(1.15-t),5,q,{n:8,ink:0});};
/* a flat strip along a free line of points [p, normal]: w wide, h thick */
const tape=(K,f,pts,w,h=.0024,o={})=>K.tube(pts,typeof w==='function'?t=>[w(t)/2,h/2]:[w/2,h/2],o.seg||6,f,{sq:3,n:o.n||pts.length*2,...o});
/* a petal or small leaf: one layer, facing +z, no ink */
const petal=(K,p,nu,nv,f)=>{const P=[],F=[],m=nv+1,U=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(p(i/nu,j/nv));U.push([i/nu*.02,j/nv*.02]);}const a=P[0],b=P[nu*m],d=P[nu*m+nv],w=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1];F.push(w?q:q.reverse());}K.raw(P,F,f,{ink:0,cr:70,uv:(q,i)=>U[i]});};
Object.assign(HATK,{petal,rows,crown,brim,edge,ribbon,bow,flatbow,feather,tape,wa,Y0,R0,SIT});
const gros=(K,c,o)=>K.fab('rib',c,{sc:.34,cr:0,...o});

/* ================= bowler ================= */
CLO.add({id:'bowler',n:'Bowler',slot:'hat',cat:'hats',
 styles:[{id:'black',n:'Classic',c:['#26242a','#3b3841']},
  {id:'brown',n:'Two-tone',c:['#8a5a34','#3e2718','#d8b98a'],duo:1},
  {id:'tweed',n:'Tweed',c:['#8b7a58','#4a3b2a','#c8563a'],k:'tweed',pat:{pat:'herring',s:.017},fea:1},
  {id:'pin',n:'Pinstripe',c:['#39435c','#d9d2bf','#b8322f'],k:'flannel',pat:{pat:'pin',s:.017,k:.5},flower:1},
  {id:'tramp',n:'Patched',c:['#5b5348','#2f2a26','#a8483a','#4f7a8a'],worn:1},
  {id:'velvet',n:'Velvet',c:['#6a2348','#e0b85a','#2a1420'],k:'velvet',chain:1}],
 draw(K,s,c){const id=s.id,f=K.fab(s.k||'felt',c[0],{cr:s.worn?.9:.25,w:s.worn?.16:0,c2:c[1],...(s.pat||{})}),b2=s.duo?K.fab('felt',c[1],{cr:.2}):f,rb=gros(K,id==='tweed'||id==='pin'?c[2]:s.duo?c[2]:s.worn?c[1]:c[1]),lin=K.fab('satin',s.chain?c[1]:K.shade(c[0],-.35),{cr:.1});
  K.hat(()=>{const p=crown(K,f,[[.182,.086],[.186,.120],[.188,.168],[.180,.215],[.155,.258],[.110,.286],[.055,.299],[0,.302]],{k:2,mod:s.worn?(q,az)=>{const d=hyp(q[0]-.075,q[1]-.27,q[2]-.09);const e=.030*ss(.10,.02,d);return[q[0]-e*.6,q[1]-e*.9+.003*S(az*3+q[1]*20),q[2]-e*.5];}:null});
   const br=brim(K,b2,{w:az=>.050+.004*C(az*2),y:(az,t)=>{const e=S(az)*S(az);return(.034*e+.006)*Math.pow(t,2.1)-.004*C(az)*C(az)*t+(s.worn?.006*S(az*5)*t:0);},in:(az,t)=>1-.16*t*t*S(az)*S(az),lin:s.duo?f:null});
   edge(K,s.duo?K.fab('felt',c[0],{cr:0}):s.chain?K.fab('cord',c[1],{cr:0}):rb,br,s.chain?{r:.0040}:{});
   if(s.chain){/* a gold cord round the crown with two acorns */for(const y of[.122,.131])K.tube([...Array(40)].map((_,i)=>p.at(i/40*TAU,y+.003*S(i/40*TAU*2),.004)),.0045,6,K.fab('cord',c[1],{cr:0}),{loop:1,n:52});
    K.on(p.spot(.85,.176,.004),()=>{const g=K.fab('cord',c[1],{cr:0});K.ball(.009,g,{seg:10,lat:6});K.sway(.4,()=>{for(const m of[0,1]){const x=.006-.017*m,y=-.022-.014*m;K.tube([[0,0,.003],[x*1.4,y*.5,.007],[x,y,.006]],.0022,5,g,{n:6,ink:0});K.at(x,y-.008,.006,()=>K.lathe([[.001,-.012],[.006,-.006],[.0068,.001],[.0060,.004],[.0076,.005],[.0066,.010],[.002,.013]],10,g,{cap:0}));}});});}
   else{const Yb=.139;ribbon(K,rb,p,.090,Yb);if(!s.flower)K.on(p.spot(PI/2,.117,.0036),()=>flatbow(K,rb,.024,.040));}
   if(s.fea)K.on(p.spot(1.15,.118,.007),()=>{feather(K,K.fab('feather','#3f6f5c',{cr:0}),.165,.038,{b:-.30});K.at(.004,0,.003,()=>feather(K,K.fab('feather','#d8a24a',{cr:0}),.115,.030,{b:-.42}));K.at(-.002,-.002,.006,()=>feather(K,K.fab('feather',c[2],{cr:0}),.070,.024,{b:-.1}));},0,-.42);
   if(s.flower)K.on(p.spot(1.0,.140,.004),()=>rose(K,c[2],.031));
   if(s.worn){/* patches with big stitches, a daisy that never wilts */K.stc='#e8dcc0';for(const[a,y,w,cc,r]of[[-.75,.205,.030,c[2],.2],[2.4,.190,.026,c[3],-.3]]){const N=6,g=K.fab('tweed',cc,{cr:.3}),P=(u,v)=>p.at(a+(u-.5)*w*2/.18+(v-.5)*r*.3,y+(v-.5)*w*1.7+(u-.5)*r*w*1.2,.0036);K.sheet(P,N,5,g,{th:.003,from:[0,.15,0],uvs:(u,v)=>[u*w*2,v*w*2]});for(let i=0;i<14;i++){const e=i/14*4,k=e|0,t=e-k,[u,v]=[[t,0],[1,t],[1-t,1],[0,1-t]][k],[u2,v2]=[u+(u-.5)*.22,v+(v-.5)*.22],A=P(mix(u,.5,.14),mix(v,.5,.14)),B=P(u2,v2);const o1=q=>{const l=hyp(...q);return q.map(x=>x*(1+.0022/l));};K.tube([o1(A),o1(B)],.0013,4,K.fab('cord','#e8dcc0',{cr:0}),{ink:0,n:1});}}
    K.on(p.spot(.85,.128,.004),()=>{K.tube([[0,-.012,.002],[.002,.03,.006],[.010,.062,.010]],.0021,5,K.fab('smooth','#5f8a3a',{cr:0}),{n:6});K.at(.010,.064,.012,()=>daisy(K,.026));},0,-.25);}
  },{...SIT,rz:s.worn?-.09:0});}});
/* a rose of felt (+z out), r its half width; a daisy */
function rose(K,col,r,o={}){const f=K.fab('felt',col,{cr:.2}),g=K.fab('felt',K.shade(col,-.22),{cr:.2}),lf=K.fab('felt',o.leaf||'#4d7a45',{cr:.2});for(const a of[.5,2.5,4.4])K.at(0,0,0,()=>K.sheet((u,v)=>{const w=r*.42*S(PI*mn(1,v*.94+.06));return[(u-.5)*2*w,r*(.55+1.0*v),.002+.004*S(PI*v)-ab(u-.5)*.006];},2,5,lf,{from:[0,r,-1],th:.0016,inn:0}),0,0,a);
 for(const[n,R,z,op,ff,a0]of[[5,1,.004,.95,f,0],[4,.70,.007,.70,g,.5],[3,.42,.010,.42,f,.2]])for(let i=0;i<n;i++)K.at(0,0,z,()=>(R===1?(p,a,b,g)=>K.sheet(p,a,b,g,{from:[0,r*.3,-.2],th:.0015,inn:0}):(p,a,b,g)=>petal(K,p,a,b,g))((u,v)=>{const a=(u-.5)*TAU/n*1.35,q=r*R*(.12+.88*v)*(1-.10*Math.pow(ab(2*u-1),3));return[S(a)*q,C(a)*q,r*(1-op)*.95*v+.10*r*S(PI*v*.9)+.0012*(i%2)];},R===1?4:5,3,ff),0,0,a0+i/n*TAU);
 K.at(0,0,.010+r*.32,()=>K.ball(r*.20,g,{seg:8,lat:5,ink:0}));}
function daisy(K,r,c1='#fbf7ea',c2='#f0b83a',n=9,o={}){const f=K.fab('felt',c1,{cr:0});for(let i=0;i<n;i++)K.at(0,0,(i%2)*.0010,()=>(o.ink===0?(p,a,b,g)=>petal(K,p,a,b,g):(p,a,b,g)=>K.sheet(p,a,b,g,{from:[0,r*.5,-1],th:.0014,inn:0}))((u,v)=>{const w=r*(o.w||2.6)/n*(.45+.75*S(PI*mn(1,.15+v*.72)))*(v>.94?.72:1);return[(u-.5)*w,r*(.18+.82*v),.0012+r*.16*S(v*2.6)-ab(u-.5)*r*.10];},2,4,f),0,0,i/n*TAU);K.at(0,0,.002,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[r*.30,0],[r*.30,r*.08],[r*.2,r*.17]],12,K.fab('fleece',c2,{cr:0,sc:.6}),{dome:.2,ink:o.ink})));}
/* goggles round a crown (or his head): f strap line p.at(az,y,h), glasses at ±x; +z out */
const goggles=(K,o)=>{const{p,y,st,me,gl,r=.030,dx=.23}=o;ribbon(K,st,p,y-.008,y+.008,{h:o.h||.006,nv:2});for(const m of[-1,1])K.on(p.spot(m*dx,y,(o.h||.006)+.001),()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[r*1.10,-.004],[r*1.14,.004],[r,.014],[r*.98,.022],[r*.80,.024],[r*.78,.017]],16,me,{cap:0,cr:34});K.lathe([[r*1.18,-.003],[r*1.24,.002],[r*1.12,.006]],14,K.fab('leather','#3a2418',{cr:0}),{cap:0,ink:0});K.lathe([[r*.8,.016],[r*.79,.0175]],14,gl,{dome:.22,ink:0});}));K.on(p.spot(0,y,(o.h||.006)+.010),()=>K.box(r*.9,.0065,.006,me,{ch:.002}));};
/* a cog wheel lying in x,y */
const cog=(K,r,n,f,h=.005)=>{const P=[];for(let i=0;i<n;i++)for(const[a,q]of[[0,.80],[.2,1],[.55,1],[.75,.80]]){const b=(i+a)/n*TAU;P.push([S(b)*r*q,C(b)*r*q]);}const H=[];for(let k=0;k<3;k++){const a=k*TAU/3,L=[];for(const[b,q]of[[-.7,.30],[.7,.30],[.8,.60],[-.8,.60]])L.push([S(a+b)*r*q,C(a+b)*r*q]);H.push(L);}K.cut(P,h,f,{holes:H,bev:0});K.at(0,0,h*.6,()=>K.ball(r*.16,f,{seg:8,lat:4,ink:0}));};
/* ================= silk top hat ================= */
CLO.add({id:'silkhat',n:'Silk top hat',slot:'hat',cat:'hats',
 styles:[{id:'silk',n:'Evening',c:['#1d1c22','#2f2d36']},
  {id:'stove',n:'Stovepipe',c:['#3a3a3e','#17161a','#d9b45a'],k:'felt',H:.40,buckle:1},
  {id:'coach',n:'Coachman',c:['#c9a878','#5a2f22','#7a2f34'],k:'felt',H:.285,fl:.016,ros:1},
  {id:'magic',n:'Magician',c:['#201c2c','#c8323a','#f6f1e6'],rabbit:1},
  {id:'gear',n:'Inventor',c:['#6d4428','#33211a','#c9983e'],k:'leather',gear:1},
  {id:'snow',n:'Snowman',c:['#47413c','#a8302c','#f0e6cc'],k:'felt',worn:1}],
 draw(K,s,c){const f=K.fab(s.k||'satin',c[0],{cr:s.worn?.9:.15}),rb=s.id==='snow'?K.fab('flannel',c[1],{pat:'tartan',s:.040,c2:K.shade(c[1],-.6),c3:c[2],cr:.2}):s.buckle||s.gear?K.fab('leather',c[1],{cr:.1}):gros(K,c[1]),lin=K.fab('satin',s.rabbit?c[1]:K.shade(c[0],-.3),{cr:.1}),me=K.fab('metal',c[2],{cr:0}),H=s.H||.335,fl=s.fl||.010;
  K.hat(()=>{const top=s.rabbit?[[.177+fl,H,1],[.172+fl,H+.004],[.164+fl,H-.002],[.158,H-.05],[.02,H-.055]]:[[.176+fl,H,1],[.170+fl,H+.006],[.120,H+.007],[0,H+.007]],w0=s.H>.37?.178:.173;
   const p=crown(K,f,[[.182,.086],[w0+.002,mix(.086,H,.35)],[w0+.003,mix(.086,H,.68)],...top],{k:3,cr:40,lin:null,mod:s.worn?(q,az)=>{const k=ss(.12,.34,q[1]);return[q[0]+.030*k*k+.004*S(az*2)*k,q[1]+.010*S(az*2+1)*k*hyp(q[0],q[2])/.18-.012*S(PI*k)*S(az)*hyp(q[0],q[2])/.18,q[2]-.010*k];}:null}),
    br=brim(K,f,{w:az=>.050+.006*C(az*2),y:(az,t)=>{const e=S(az)*S(az);return(.030*e+.002)*Math.pow(t,1.9)-.010*(1-e)*t*t+(s.worn?.007*S(az*4+1)*t:0);},lin:s.rabbit?lin:null});
   edge(K,s.gear?K.fab('leather',c[1],{cr:0}):s.worn?f:gros(K,c[1]),br,{r:s.worn?[.003,.004]:undefined});
   const y1=s.H>.37?.142:s.gear?.128:.146;ribbon(K,rb,p,.090,y1);
   if(s.gear){K.stc='#d8a860';for(const y of[.0945,.1235])K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,y,.0036)),.0008,3,K.fab('stitch','#e0b070',{s:.007,cr:0}),{loop:1,n:44,ink:0});goggles(K,{p,y:.172,st:K.fab('leather',c[1],{cr:.1}),me,gl:K.fab('glass','#4f8f86',{cr:1}),h:.004});
    for(const[a,y,r,n,z]of[[1.10,.218,.036,9,.004],[1.37,.264,.024,7,.007]])K.on(p.spot(a,y,z),()=>cog(K,r,n,r<.03?K.fab('metal','#b8bcc0',{cr:0}):me),0,a*3);}
   else if(s.buckle)K.on(p.spot(0,.116,.004),()=>{for(const[x,y,a,b]of[[0,.024,.056,.007],[0,-.024,.056,.007],[.0245,0,.007,.054],[-.0245,0,.007,.054]])K.at(x,y,0,()=>K.box(a,b,.006,me,{ch:.0016}));K.at(.004,0,.002,()=>K.box(.044,.0045,.004,me,{ch:.001,ink:0}));});
   else if(s.id!=='snow')K.on(p.spot(PI/2,.118,.0036),()=>flatbow(K,rb,.026,.042));
   if(s.ros)K.on(p.spot(1.05,.150,.004),()=>{/* a pleated rosette with two ribbon ends */const a=K.fab('satin',c[2],{cr:.1}),b=K.fab('satin','#f0e2c0',{cr:.1});for(const m of[-1,1])K.at(m*.010,-.018,.001,()=>K.cut([[-.008,0],[.008,0],[.010,-.050],[0,-.040],[-.010,-.050]],.002,m>0?a:b,{bev:.0004}),0,0,m*.22);for(const[R,z,g]of[[.034,.002,a],[.023,.006,b]])K.sheet((u,v)=>{const t=u*TAU,q=mix(.004,R,v);return[S(t)*q,C(t)*q,z+.0028*S(t*12)*v+.003*(1-v)];},48,1,g,{closed:1,th:.0012,from:[0,0,-1],inn:0});K.at(0,0,.009,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0115,0],[.0118,.002],[.009,.0044]],16,K.fab('metal','#d9b45a',{cr:0}),{dome:.12})));});
   if(s.id==='snow'){/* holly: three leaves and berries, a robin's feather of straw in the band */K.on(p.spot(.70,.128,.004),()=>{const g=K.fab('felt','#3f7a45',{cr:.1});for(const a of[-1.25,1.05,-.05])K.at(0,0,.002,()=>{const N=14,P=[];for(let i=0;i<N;i++){const t=i/N*2,k=t<1?t:2-t,sd=t<1?1:-1,w=.017*S(PI*mx(.0,k))*(i%2?1.25:.72);P.push([sd*w,.062*k]);}K.cut(P.map(([x,y])=>[x,y+.004]),.003,g,{bev:0});K.tube([[0,.008,.002],[0,.060,.002]],.0009,4,K.fab('smooth',K.shade(g.c,-.4),{cr:0}),{ink:0,n:1});},.18,0,a);for(const[x,y]of[[-.008,.002],[.008,.004],[.001,-.009]])K.at(x,y,.010,()=>K.ball(.0088,K.fab('patent','#c8202a',{cr:0}),{seg:10,lat:6}));});
    const q=p.spot(-.85,.235,.0035);K.stc=c[2];K.on(q,()=>{const g=K.fab('cotton',c[1],{pat:'gingham',s:.012,c2:c[2],cr:.1});K.cut([[-.030,-.026],[.028,-.029],[.031,.025],[-.027,.030]],.0024,g,{bev:.0005});for(let i=0;i<8;i++){const e=i/2,k=e|0,t=(e-k)*2-.5,[x,y]=[[t,-1],[1,t],[-t,1],[-1,-t]][k];K.at(x*.028,y*.026,.002,()=>K.box(k%2?.010:.0016,k%2?.0016:.010,.0014,K.fab('cord',c[2],{cr:0}),{ch:.0003,ink:0}));}},0,.12);}
   if(s.rabbit){/* a white rabbit looks out of it */const w=K.fab('fleece',c[2],{cr:0,sc:.7}),pk=K.fab('felt','#f0a8b0',{cr:0}),bk=K.fab('patent','#1a1614',{cr:0});K.at(.030,H-.012,.040,()=>{K.raw(...CLO.ball(.075,20,12,()=>1),w,{cr:80});for(const m of[-1,1]){K.at(m*.030,.055,-.012,()=>K.sway(p2=>.10,()=>{const e=(u,v,z)=>{const W=.021*S(PI*mn(1,.16+v*.80)),b=m>0&&v>.55?(v-.55)*.115:0;return[(u-.5)*2*W+m*.018*v+b*.8,.150*v-b*1.05,z+.010*(1-ab(2*u-1))+b*.6];};K.sheet((u,v)=>e(u,v,0),6,12,w,{th:.010,from:[0,.07,-1]});K.sheet((u,v)=>{const q=e(.5+(u-.5)*.58,.08+v*.80,.0022);return q;},4,8,pk,{th:.001,from:[0,.07,-1],ink:0});}),-.10,0,-m*.10);K.at(m*.026,.020,.066,()=>K.ball(.0092,bk,{seg:12,lat:7,sy:1.35}));K.at(m*.028,.028,.0745,()=>K.ball(.0026,K.fab('smooth','#ffffff',{cr:0}),{seg:6,lat:4,ink:0}));K.at(m*.017,-.012,.066,()=>K.raw(...CLO.ball(.019,12,7,()=>1),w,{cr:80}));K.at(m*.092-.030,.012,.120,()=>K.raw(...CLO.ball(.021,12,7,()=>1),w,{cr:80}),0,0,0,[1,.8,1.1]);}K.at(0,.002,.084,()=>K.ball(.0070,pk,{seg:8,lat:5,sy:.8}));});}
  },{...SIT,rz:s.worn?-.07:0});}});
/* ================= fedora ================= */
CLO.add({id:'fedora',n:'Fedora',slot:'hat',cat:'hats',
 styles:[{id:'grey',n:'Classic',c:['#6a6e78','#22222a']},
  {id:'trilby',n:'Trilby',c:['#7a6a48','#3a4a3a','#c8762e'],k:'tweed',pat:{pat:'hounds',s:.022},w:.040,fea:1},
  {id:'panama',n:'Panama',c:['#eadfbe','#25232a'],k:'straw'},
  {id:'boss',n:'Wide brim',c:['#f0eadb','#1c1b20'],w:.082,rim:1},
  {id:'porkpie',n:'Pork pie',c:['#3d4f43','#1f2a25','#d8b050'],flat:1,w:.044},
  {id:'alpine',n:'Alpine',c:['#4f6b45','#c8b078','#7a2f2a'],w:.046,cord:1}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:.25,sc:s.k==='straw'?.55:1,c2:s.id==='trilby'?K.shade(c[0],-.5):c[1],...(s.pat||{})}),rb=gros(K,c[1]),w=s.w||.062;
  K.hat(()=>{const pin=(q,az)=>{let[x,y,z]=q;const t=ss(.175,.285,y),g=Math.exp(-x*x/.0019)*ss(-.19,-.11,z)*(s.cord?1.15:1);y+=t*(.10*z-(.056)*g);const n=Math.exp(-Math.pow((ab(x)-.090)/.042,2))*ss(.045,.135,z)*ss(.150,.225,y);x-=Math.sign(x)*.034*n;z-=.012*n;return[x,y,z];};
   const p=crown(K,f,s.flat?[[.182,.086],[.179,.135],[.177,.190],[.174,.226],[.164,.238],[.150,.236],[.139,.224],[.128,.219],[.08,.221],[0,.222]]:[[.182,.086],[.177,.140],[.169,.200],[.157,.255],[.132,.292],[.090,.305],[.045,.309],[0,.310]],{k:s.flat?2:3,nu:s.flat?44:52,mod:s.flat?(q,az)=>[q[0],q[1]+.05*q[2]*ss(.15,.23,q[1]),q[2]]:pin,cr:60}),
    br=brim(K,f,{w:az=>w*(1+.08*C(az)),y:(az,t)=>{const k=C(az),e=S(az)*S(az);return Math.pow(t,1.8)*w*(k>0?mix(.26*e,-.16,k*k):mix(.26*e,.48,k*k))+.002*t;}});
   if(s.rim||s.cord)edge(K,s.rim?rb:f,br,{r:s.rim?[.0036,.0056]:[.003,.004]});else for(const t of[.88])K.tube([...Array(56)].map((_,i)=>br(i/56*TAU-PI,t,.0008)),.0008,3,K.fab('stitch',K.shade(c[0],-.3),{s:.007,cr:0}),{loop:1,n:56,ink:0});
   if(s.cord){for(const y of[.094,.104,.114])K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,y,.003)),.0052,6,K.fab('cord',y>.1&&y<.11?c[2]:c[1],{cr:0}),{loop:1,n:52});
    K.on(p.spot(1.05,.112,.007),()=>{/* a tuft like a shaving brush in a silver holder */const m=K.fab('metal','#cfd3d8',{cr:0}),h=K.fab('fur','#e8dcc0',{cr:0}),d=K.fab('fur','#4a3224',{cr:0});K.lathe([[.0085,-.012],[.0105,-.002],[.0075,.012],[.0095,.018]],12,m,{});K.lathe([[.007,.016],[.013,.045],[.026,.088]],16,d,{cap:0});K.lathe([[.026,.086],[.032,.108],[.018,.118],[.001,.120]],16,h,{cap:0,cr:80});feather(K,K.fab('feather','#3a6a7a',{cr:0}),.130,.026,{b:.45,z:.1});},0,-.35);
    for(const[a,y,cc]of[[.62,.150,'#d9b45a'],[.40,.146,'#c8ccd2']])K.on(p.spot(a,y,.003),()=>{const m=K.fab('metal',cc,{cr:0});cc==='#d9b45a'?CLO.flat&&K.cut([...Array(10)].map((_,i)=>{const b=i/10*TAU,q=i%2?.006:.0135;return[S(b)*q,C(b)*q];}),.003,m,{bev:.0008}):K.along([0,0,0],[0,0,1],()=>K.lathe([[.0105,0],[.011,.0016],[.008,.003]],14,m,{dome:.1}));});}
   else{ribbon(K,rb,p,.090,s.flat?.122:.134);K.on(p.spot(PI/2,s.flat?.106:.112,.0036),()=>flatbow(K,rb,.024,s.flat?.030:.040));}
   if(s.fea)K.on(p.spot(1.12,.116,.007),()=>{feather(K,K.fab('feather',c[2],{cr:0}),.120,.030,{b:-.4});K.at(.004,0,.003,()=>feather(K,K.fab('feather','#2f3f38',{cr:0}),.080,.024,{b:-.5}));},0,-.5);
   if(s.flat)K.on(p.spot(1.15,.110,.006),()=>feather(K,K.fab('feather',c[2],{cr:0}),.085,.022,{b:-.3}),0,-.6);
  },{...SIT,rz:s.id==='boss'||s.id==='grey'?-.06:0});}});
/* ================= boater ================= */
CLO.add({id:'boater',n:'Boater',slot:'hat',cat:'hats',
 styles:[{id:'classic',n:'Classic',c:['#e6cf8e','#24376e','#c8322f']},
  {id:'gondola',n:'Ribbon tails',c:['#ecdcae','#c22a2e'],tails:1},
  {id:'candy',n:'Barbershop',c:['#f2ead2','#d8384a','#fbf7ec'],candy:1},
  {id:'cherry',n:'Cherries',c:['#2e2a2c','#e9dcc0','#c81f30'],cherry:1},
  {id:'daisies',n:'Daisies',c:['#d9b873','#4f7f95','#fbf7ea'],flowers:1},
  {id:'low',n:'Checked band',c:['#c98f4e','#f4ecd8','#2b2a30'],check:1}],
 draw(K,s,c){const f=K.fab('straw',c[0],{cr:0,sc:.62}),rb=s.id==='classic'?K.fab('rib',c[1],{sc:.34,cr:0,pat:'bands',s:.050,c2:c[2],c3:'#f4ecd8'}):s.candy?K.fab('satin',c[1],{pat:'stripes',a:PI/2,s:.024,c2:c[2],cr:0}):s.check?K.fab('twill',c[1],{pat:'checker',s:.0135,c2:c[2],cr:0}):gros(K,c[1]);
  K.hat(()=>{const T=.222,p=crown(K,f,[[.182,.086],[.181,.130],[.180,T-.006,1],[.176,T],[.168,T+.001],[.09,T+.001],[0,T+.001]],{k:2,cr:36}),br=brim(K,f,{w:()=>.074,th:.008,nu:56,nv:5,y:(az,t)=>.004*S(az*2)*t});
   /* the plaited rim: a cord of straw round brim and lid */K.tube([...Array(52)].map((_,i)=>br(i/52*TAU,1,-.004)),.0058,6,s.candy?K.fab('satin',c[1],{pat:'stripes',a:PI/2,s:.024,c2:c[2],cr:0}):K.fab('cord',c[0],{cr:0,sc:1.4}),{loop:1,n:56,uv:s.candy?undefined:null});K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,T-.005,-.001)),.0042,6,K.fab('cord',c[0],{cr:0,sc:1.2}),{loop:1,n:48});
   const y1=.142;ribbon(K,rb,p,.090,y1);
   if(s.tails)K.on(p.spot(PI-.25,.116,.004),()=>{bow(K,rb,{w:.044,h:.036,d:.013,z:.003});for(const[x,l,r]of[[-.012,.23,-.10],[.014,.20,.12]])K.sway(q=>ss(.02,-.12,q[1]-CLO.m.HC[1])*.9+.12,()=>K.sheet((u,v)=>{const o=ss(0,.30,v);return[x+(u-.5)*.028+r*l*v,-.004-l*v*(1-.09*(1-ab(2*u-1))*(v>.99?1:0)),.004+.075*o+.006*S(v*7+x*90)];},4,12,rb,{th:.0018,from:[0,-.1,-1]}));});
   else if(!s.flowers)K.on(p.spot(PI/2-.1,.116,.0036),()=>s.cherry?bow(K,rb,{w:.030,h:.034,d:.010}):flatbow(K,rb,.027,.044));
   if(s.cherry)K.on(p.spot(.80,.150,.004),()=>{const g=K.fab('felt','#4d7a45',{cr:.1}),r=K.fab('patent',c[2],{cr:0}),st=K.fab('smooth','#6a7a3a',{cr:0});for(const a of[-1.0,.75])K.at(0,.018,0,()=>K.sheet((u,v)=>[(u-.5)*.040*S(PI*mn(1,.06+v*.94)),.062*v,.004+.008*S(PI*v)-ab(u-.5)*.010],4,7,g,{from:[0,.03,-1],th:.0016}),0,0,a);for(const[x,y,z]of[[-.022,-.024,.016],[.004,-.032,.020],[.027,-.018,.016]]){K.tube([[0,.020,.004],[x*.35,-.004+y*.2,.016],[x,y+.012,z]],.0017,5,st,{n:6});K.at(x,y,z,()=>{K.ball(.0145,r,{seg:14,lat:8});K.at(-.005,.006,.0118,()=>K.ball(.0022,K.fab('smooth','#ffffff',{cr:0}),{seg:6,lat:4,ink:0}));});}});
   if(s.flowers){/* daisies and small blue ones all along the band */const n=11;for(let i=0;i<n;i++){const a=(i+.3)/n*TAU;K.on(p.spot(a,.120+.010*S(i*2.3),.004),()=>i%3===2?daisy(K,.019,K.shade(c[1],.5),'#f4d060',5,{w:3.4,ink:0}):daisy(K,.023+.003*S(i*3),c[2],'#f0b83a',8,{ink:0}),0,i);}}
  },SIT);}});
/* ================= sun hat ================= */
CLO.add({id:'sunhat',n:'Sun hat',slot:'hat',cat:'hats',
 styles:[{id:'straw',n:'Classic',c:['#e2c98a','#b83a3a']},
  {id:'floppy',n:'Floppy',c:['#f3ead2','#23232a'],wide:1,band:1},
  {id:'garden',n:'Gardener',c:['#cfa864','#5a7f52','#f0b83a'],fray:1},
  {id:'bonnet',n:'Bonnet',c:['#e8d5a0','#f0a8b8','#fbf3e4'],bon:1},
  {id:'berry',n:'Poppies',c:['#8a5b3a','#d8342c','#f0e2c0'],pop:1},
  {id:'lilac',n:'Lace edge',c:['#c9b2dc','#fbf7ee','#8a6aa8'],lace:1,k:'canvas'}],
 draw(K,s,c){const f=K.fab(s.k||'straw',c[0],{cr:s.k?.3:0,sc:s.k?.8:.8}),rb=K.fab('satin',c[1],{cr:.4}),W=s.wide?.165:s.bon?.120:.135;
  K.hat(()=>{const p=crown(K,f,[[.183,.086],[.182,.130],[.175,.178],[.155,.215],[.115,.243],[.060,.257],[0,.260]],{k:2}),
    wv=s.wide?.016:.007,br=brim(K,f,{w:az=>W*(s.bon?(C(az)>0?1:mix(1,.35,-C(az))):1+(s.wide?.05*S(az*3+.5):0)),nu:60,nv:6,th:.005,y:(az,t)=>{const k=C(az),e=S(az)*S(az);return s.bon?t*t*(.030*mx(0,k)-.115*e+.02*mn(0,k)):-W*(.10+.34*e+(k<0?.36*k*k:.0))*Math.pow(t,1.5)+wv*S(az*5+.8)*t*t;}});
   if(s.fray){const g=K.fab('straw',K.shade(c[0],.15),{cr:0});let r=5;const rn=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<40;i++){const a=i/40*TAU+rn()*.06,l=1.06+rn()*.10,q=br(a,.985,-.002),e=br(a+(rn()-.5)*.10,l,-.002-rn()*.006);K.tube([q,e],t=>.0021*(1-.6*t),4,g,{n:1,ink:i%2?0:1});}}
   else if(s.lace){const g=K.fab('lace',c[1],{cr:0});K.sheet((u,v)=>br(u*TAU-PI,1+.17*v,-.001-.006*v+.0032*S(u*TAU*26)*v),104,1,g,{closed:1,inn:0,th:.0012,from:q=>[q[0],q[1]-.1,q[2]]});edge(K,K.fab('satin',c[2],{cr:0}),br,{n:64});}
   else edge(K,s.band?rb:s.bon?rb:K.fab('cord',c[0],{cr:0,sc:1.4}),br,{n:72,r:s.band?[.004,.009]:.0052,d:.0025});
   if(s.band)for(const[t,r]of[[.80,.0030],[.70,.0022]])K.tube([...Array(64)].map((_,i)=>br(i/64*TAU,t,.0006)),[.0008,r*2],4,rb,{loop:1,n:72,ref:[0,1,0],ink:0});
   ribbon(K,s.lace?K.fab('satin',c[2],{cr:.3}):rb,p,.092,s.bon?.128:.140);
   const bk=(a,o)=>K.on(p.spot(a,.116,.004),()=>bow(K,s.lace?K.fab('satin',c[2],{cr:.3}):rb,o));
   if(s.id==='straw'||s.lace||s.wide){K.on(p.spot(PI-.2,.116,.004),()=>{const g=s.lace?K.fab('satin',c[2],{cr:.3}):rb;bow(K,g,{w:.052,h:.044,d:.017,z:.003});for(const[x,l,r]of[[-.012,.24,-.14],[.014,.21,.16]])K.sway(.5,()=>K.sheet((u,v)=>{const o=mn(1,v*1.9),b=br(PI-.2+(x+r*l*v)/.25,mn(1.03,o*1.04),.004);/* it lies on the brim, then falls over its edge */const q=(v>.53?(v-.53)*l*.95:0);return[x+(u-.5)*.030+r*l*v,(-.030-.05*o)*mn(1,v*4)*0-.012*mn(1,v*6)-W*.42*Math.pow(o,1.5)-q,.004+(W+.010)*o+.004*S(v*9)];},4,14,g,{th:.0018,from:[0,-.2,-.2]}));});}
   if(s.bon){/* roses at the side, ribbons down to a bow under his chin */for(const[a,y,r,cc]of[[1.02,.128,.034,c[1]],[1.42,.118,.024,c[2]],[.68,.118,.024,c[2]]])K.on(p.spot(a,y,.004),()=>rose(K,cc,r),0,a*4);for(const m of[-1,1])K.tube([[m*.186,.075,-.01],[m*.205,.0,.018],[m*.178,-.100,.045],[m*.095,-.182,.075],[m*.012,-.203,.092]],[.0012,.0105],6,rb,{n:18,ref:[0,0,1],sq:3});K.at(0,-.206,.094,()=>bow(K,rb,{w:.050,h:.038,d:.014,tails:[.10,.030],sw:.6}),.25);}
   if(s.fray)K.on(p.spot(.95,.125,.004),()=>{/* a sunflower */daisy(K,.046,c[2],'#5a3a22',14,{w:3.0});K.at(0,0,.001,()=>daisy(K,.038,K.shade(c[2],-.12),'#5a3a22',12,{w:3.0,ink:0}),0,0,.2);});
   if(s.pop)for(const[a,y,r]of[[.92,.128,.040],[1.32,.118,.030],[.55,.116,.028]])K.on(p.spot(a,y,.004),()=>{const g=K.fab('satin',c[1],{cr:.8}),d=K.fab('fleece','#241c1e',{cr:0,sc:.6});for(let i=0;i<4;i++)K.at(0,0,(i%2)*.003,()=>K.sheet((u,v)=>{const b=(u-.5)*1.9,q=r*(.10+.90*v)*(1+.05*S(u*17));return[S(b)*q,C(b)*q,.003+r*.42*v*v+.003*S(u*21)*v];},6,3,g,{from:[0,r*.4,-.3],th:.0014,inn:0}),0,0,i*PI/2+a);K.at(0,0,.006,()=>K.ball(r*.24,d,{seg:10,lat:6}));for(let i=0;i<8;i++){const b=i/8*TAU;K.at(S(b)*r*.38,C(b)*r*.38,.012,()=>K.ball(.0022,d,{seg:5,lat:3,ink:0}));}},0,a*5);
  },SIT);}});
/* a peak in front: a = half its angle, w how long, y0, dr how far it drops, ar how much its sides bend down */
const visor=(K,f,o)=>{const a=o.a??1.02,w=o.w??.11,y0=o.y0??Y0,r=o.r??R0-.004,p=(u,v,h=0)=>{const b=(u-.5)*2*a,sh=Math.pow(mx(0,1-Math.pow(ab(b)/a,o.pw??2.6)),.62),x=S(b)*r*(1+.05*v);return[x,y0+h-(o.dr??.02)*Math.pow(v,1.3)*sh-(o.ar??.05)*(x*x)/(r*r)*(.35+.65*v),C(b)*r*1.04+w*v*sh];};K.sheet(p,o.nu||22,o.nv||6,f,{th:o.th??.0065,lin:o.lin,rim:o.rim,from:q=>[q[0],q[1]-.1,q[2]],cr:50,uvs:(u,v)=>[(u-.5)*.36,v*w]});
 for(const e of o.st||[])K.tube([...Array(23)].map((_,i)=>{const u=.03+.94*i/22;return p(u,e,.0008);}),.0008,3,K.fab('stitch',o.stc||K.shade(f.c,-.3),{s:.0075,cr:0}),{n:26,ink:0});return p;};
/* a line up a crown (or along it): piping, a seam or stitches */
const upline=(K,f,p,az,v0,v1,r,h=.0006,o={})=>{const n=o.m||9;K.tube([...Array(n)].map((_,i)=>{const v=mix(v0,v1,i/(n-1)),q=p((typeof az==='function'?az(v):az)/TAU+.5,v),l=hyp(q[0],q[1]-.06,q[2])||1;return[q[0]*(1+h/l),q[1]+(q[1]-.06)*h/l,q[2]*(1+h/l)];}),r,o.seg||4,f,{ink:0,n:o.n||12});};
/* a crown sewn from n pieces in the fabrics L */
const pieces=(K,L,P,n,o={})=>{const p=crown(K,null,P,o),m=o.nv||10;for(let i=0;i<n;i++)K.sheet((u,v)=>p((i+u)/n+(o.a0||0)/TAU,v),o.nu||6,m,L[i%L.length],{th:.003,inn:0,from:[0,.1,0],cr:60,uvs:(u,v)=>[((i+u)/n-.5)*1.16,v*.27]});return p;};
Object.assign(HATK,{visor,upline,pieces});
/* ================= flat cap ================= */
CLO.add({id:'flatcap',n:'Flat cap',slot:'hat',cat:'hats',
 styles:[{id:'tweed',n:'Classic',c:['#8a7c60','#4a4032']},
  {id:'check',n:'Checked',c:['#6f6a5c','#2c2f38','#c8a24a'],k:'flannel',pat:{pat:'tartan',s:.052}},
  {id:'leather',n:'Leather',c:['#5a3322','#d8a860'],k:'leather',seam:1},
  {id:'cord',n:'Corduroy',c:['#7a5a34','#5a3f22'],k:'corduroy'},
  {id:'linen',n:'Linen',c:['#d9cdae','#8a7a58'],k:'canvas',seam:1},
  {id:'houndy',n:'Houndstooth',c:['#ece4d0','#2a2a30'],k:'tweed',pat:{pat:'hounds',s:.020},pip:1}],
 draw(K,s,c){const f=K.fab(s.k||'tweed',c[0],{cr:.45,sc:1.1,c2:c[1],c3:c[2]||c[1],...(s.pat||(s.id==='tweed'?{pat:'herring',s:.020}:{}))}),lin=K.fab('satin',K.shade(c[1],-.2),{cr:0});
  K.hat(()=>{const p=crown(K,f,[[.180,.080],[.190,.092],[.206,.112],[.208,.138],[.190,.172],[.150,.202],[.095,.219],[.045,.226],[0,.228]],{k:2,nu:52,cr:60,mod:(q,az)=>{/* pulled forward and down onto the peak */const k=mx(0,C(az)),y=q[1],l=ss(.09,.125,y)*ss(.232,.15,y);return[q[0]*(1+.02*k*l),y+.004*S(az*3+y*30)*ss(.1,.14,y)-(.018*k*k)*ss(.12,.21,y)*ss(.24,.19,y),q[2]+(.052*k*k-.010*mx(0,-C(az)))*l];}});
   visor(K,f,{a:.98,w:.072,y0:.092,dr:.008,ar:.020,th:.007,lin:f,st:[.90],nv:5,stc:s.seam?c[1]:K.shade(c[0],-.4)});
   /* the band inside and the seam round the side */K.lathe([[.181,.074],[.1845,.080],[.184,.092]],48,s.seam?K.fab('leather',c[1],{cr:0}):f,{cap:0,sz:1.04,sx:1});
   const st=K.fab('stitch',s.seam?c[1]:K.shade(c[0],-.45),{s:.008,cr:0});K.tube([...Array(52)].map((_,i)=>p(i/52,.52).map((v,j)=>j===1?v:v*1.004)),s.pip?.0026:.0009,s.pip?5:3,s.pip?K.fab('cord',c[1],{cr:0}):st,{loop:1,n:60,ink:0});
   if(s.seam)for(const a of[.55,-.55,PI-.6,PI+.6])upline(K,st,p,a,.5,.99,.0009);
   else upline(K,s.pip?K.fab('cord',c[1],{cr:0}):st,p,0,.50,1,s.pip?.0024:.0009);
   if(s.id==='leather'||s.id==='linen')K.on(p.spot(PI,.100,.001),()=>{const m=K.fab('metal','#d9b45a',{cr:0});K.box(.074,.013,.004,K.fab('leather',s.id==='leather'?K.shade(c[0],-.3):c[1],{cr:0}),{ch:.0014});for(const[x,y,a,b]of[[0,.009,.022,.003],[0,-.009,.022,.003],[.0098,0,.003,.020],[-.0098,0,.003,.020]])K.at(x,y,.003,()=>K.box(a,b,.003,m,{ch:.0007,ink:0}));});
  },{...SIT,rx:-.17});}});
/* ================= newsboy cap ================= */
CLO.add({id:'newsboy',n:'Newsboy cap',slot:'hat',cat:'hats',
 styles:[{id:'grey',n:'Classic',c:['#77746e','#4a4844']},
  {id:'brown',n:'Brown check',c:['#8a5f38','#4a2f1c','#e0b870'],k:'flannel',pat:{pat:'tartan',s:.048}},
  {id:'denim',n:'Denim',c:['#4f74a8','#e0a040'],k:'denim',w:.3},
  {id:'patch',n:'Patchwork',c:['#a8503a','#3f6a6a','#d8b060','#5a4a6a'],pcs:1},
  {id:'velvet',n:'Velvet',c:['#2f5a4a','#d9b45a'],k:'velvet',gold:1},
  {id:'stripe',n:'Engine driver',c:['#eee8d8','#3a5480'],k:'twill',pat:{pat:'pin',s:.013,k:.9},tall:1}],
 draw(K,s,c){const o={cr:.4,c2:c[1],c3:c[2]||c[1],w:s.w||0,...(s.pat||{})},f=K.fab(s.k||'tweed',c[0],s.id==='grey'?{...o,pat:'herring',s:.018}:o),P=s.tall?[[.182,.092],[.188,.120],[.200,.160],[.206,.196],[.196,.226],[.150,.243],[.08,.248],[0,.249]]:[[.180,.098],[.204,.108],[.226,.130],[.230,.158],[.212,.190],[.165,.217],[.105,.233],[.045,.240],[0,.241]],
   mod=(q,az,v)=>{const w=S(PI*mn(1,v*1.05)),a=1+(s.tall?.03*S(az*22)*ss(.75,.35,v)*ss(0,.2,v):.030*(ab(S(az*4))-.6)*w),k=mx(0,C(az))*w;return[q[0]*a,q[1]-(s.tall?0:.012*k)+.05*q[2]*ss(.1,.2,q[1])*(s.tall?1:0),q[2]*a+.022*k-(s.tall?0:.006)];};
  K.hat(()=>{const L=s.pcs?c.map((q,i)=>K.fab(['corduroy','tweed','flannel','denim'][i],q,{cr:.3,pat:i===1?'herring':i===2?'gingham':'none',s:i===2?.016:.018,c2:i===2?'#f4ecd8':undefined})):[f],p=s.pcs?pieces(K,L,P,8,{k:2,mod,nv:11,nu:7}):crown(K,f,P,{k:2,nu:64,mod,cr:60}),st=K.fab('stitch',s.id==='denim'?c[1]:K.shade(c[0],-.45),{s:.0078,cr:0}),sm=K.fab(s.gold?'cord':'seam',s.gold?c[1]:K.shade(s.pcs?'#4a3a30':c[0],-.5),{cr:0});
   if(!s.tall)for(let i=0;i<8;i++){upline(K,sm,p,i/8*TAU,.08,.985,s.gold?.0026:.0012,.0002,{m:10});if(s.id==='denim')upline(K,st,p,v=>i/8*TAU+.028+.04*v*v,.12,.92,.0009,.0009,{m:9});}
   /* band, peak, button, strap */const bd=s.pcs?L[1]:f;K.lathe([[.180,.078],[.1855,.080],[.187,.092],[.1855,.104],[.181,.106]],52,bd,{cap:0,sz:1.04,uv:q=>[Math.atan2(q[0],q[2])*.185,q[1]]});
   visor(K,s.gold||s.tall?K.fab(s.tall?'patent':'leather',s.tall?'#23242a':K.shade(c[0],-.4),{cr:.1}):bd,{a:.95,w:.078,y0:.093,dr:.014,ar:.024,th:.007,nv:5,st:s.tall?[]:[.30,.60,.88],stc:s.id==='denim'?c[1]:null});
   const t=p(.5,1);K.at(t[0],t[1]+.001,t[2],()=>K.lathe([[.0125,0],[.0135,.004],[.0100,.0085]],14,s.gold?K.fab('metal',c[1],{cr:0}):bd,{dome:.18}));
   if(s.gold||s.tall||s.id==='denim'){const m=K.fab('metal','#d9b45a',{cr:0}),q=(a,h=.004)=>{const r=.1855+h;return[S(a)*r,.097+.004*C(a*2),C(a)*r*1.04];};K.tube([...Array(17)].map((_,i)=>q(-1.02+2.04*i/16)),[.0014,.0056],6,s.gold?K.fab('cord',c[1],{cr:0}):K.fab('leather',s.tall?'#23242a':'#6a4028',{cr:0}),{n:20,sq:3,ref:[0,0,1]});for(const e of[-1,1])K.at(...q(e*1.02,.005),()=>K.along([0,0,0],[S(e*1.02),0,C(1.02)],()=>K.lathe([[.0088,0],[.0092,.002],[.0066,.0045]],12,m,{dome:.15})));}
   if(s.pcs)K.on(p.spot(.95,.128,.002),()=>{const m=K.fab('metal','#d9b45a',{cr:0});K.along([0,0,0],[0,0,1],()=>K.lathe([[.0150,0],[.0155,.002],[.0130,.0036]],18,K.fab('patent','#c8322c',{cr:0}),{dome:.10}));K.at(0,0,.0055,()=>K.cut([...Array(10)].map((_,i)=>{const b=i/10*TAU,q=i%2?.0042:.0095;return[S(b)*q,C(b)*q];}),.0012,m,{bev:0,ink:0}));});
  },{...SIT,rz:-.05});}});
/* ================= beret ================= */
CLO.add({id:'beret',n:'Beret',slot:'hat',cat:'hats',
 styles:[{id:'black',n:'Classic',c:['#27262c','#4a4852']},
  {id:'red',n:'Knitted',c:['#b8323a','#7a1f28'],k:'knit',pom:1},
  {id:'painter',n:'Painter',c:['#3d6a8a','#27455c','#e8c050','#d8482f'],paint:1},
  {id:'tam',n:'Tartan',c:['#a83232','#23402f','#f0d890'],k:'flannel',pat:{pat:'tartan',s:.058},pom:1},
  {id:'pearl',n:'Pearls',c:['#ead9cc','#fbf6ee'],pearl:1},
  {id:'mush',n:'Toadstool',c:['#c8302c','#fbf4e4'],mush:1}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:s.k==='knit'?.1:.6,c2:c[1],c3:c[2]||c[1],sc:s.k==='knit'?1:1,...(s.pat||{})}),e=s.pom?1.05:1;
  K.hat(()=>{const p=crown(K,f,[[.178,.090],[.186,.096],[.222*e,.122],[.242*e,.156],[.236*e,.190],[.190,.219],[.120,.233],[.050,.238],[0,.239]],{k:2,nu:56,cr:70,ur:.22,mod:(q,az,v)=>{/* it hangs over to his left */const t=ss(.092,.17,q[1]),x=q[0]+.030*t,d=ss(0,.22,x)*t;return[x,q[1]-.42*mx(0,x)*t*.62+.05*mx(0,-x)*t+.0045*S(az*7+1)*t*S(PI*v)-.05*q[2]*t,q[2]-.012*t+.003*S(az*5)*t];}});
   /* a leather or ribbed band */K.lathe([[.179,.078],[.184,.079],[.1855,.088],[.184,.097],[.179,.098]],48,s.k==='knit'?K.fab('rib',c[1],{sc:.9,cr:0}):K.fab(s.id==='black'?'leather':'felt',c[1],{cr:0}),{cap:0,sz:1.04,uv:q=>[Math.atan2(q[0],q[2])*.185,q[1]]});
   const t=p(.5,1),n=p.at;if(s.pom)K.at(t[0],t[1]+.022,t[2],()=>K.raw(...CLO.ball(.034,16,10,(a,b)=>1+.10*S(a*7+b*5)*S(b*8+a*3)),K.fab('fur',s.id==='tam'?c[0]:c[1],{cr:0}),{cr:80}));
   else K.tube([[t[0],t[1]-.002,t[2]],[t[0]+.001,t[1]+.010,t[2]],[t[0]+.006,t[1]+.019,t[2]+.002]],.0036,6,f,{n:5});
   const top=(x,z,go,h=.001)=>{/* on its upper side at x,z */const u=Math.atan2(x,z)/TAU+.5;let a=.35,b=1;for(let i=0;i<14;i++){const m=(a+b)/2,q=p(u,m);hyp(q[0]-t[0],q[2]-t[2])>hyp(x,z)?a=m:b=m;}const g=(uu,v)=>p(uu,v),P=g(u,b),A=g(u-.012,b),B=g(u+.012,b),D=g(u,mn(.999,b+.02)),E=g(u,b-.02),X=[0,1,2].map(i=>B[i]-A[i]),Y=[0,1,2].map(i=>D[i]-E[i]),N=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=hyp(...N)||1;K.along(P.map((v,i)=>v+N[i]/l*h),N,go);};
   if(s.mush)for(const[x,z,r]of[[.02,.10,.030],[.115,.075,.024],[-.085,.095,.022],[.165,-.01,.026],[.075,.165,.018],[-.150,.02,.026],[.03,-.105,.030],[.135,-.110,.020],[-.09,-.115,.024],[-.03,.180,.016],[.195,.075,.017],[.085,.0,.016],[-.075,.0,.018],[-.155,.115,.014],[0,-.19,.018]])top(x,z,()=>K.lathe([[r*1.02,-.004],[r,.003],[r*.72,.0062]],14,K.fab('felt',c[1],{cr:.2}),{cap:1,dome:.10,ink:0}),.0006);
   if(s.pearl){const w=K.fab('patent',c[1],{cr:0});for(const q of[.052,.098,.142,.182])for(let i=0,m=Math.round(q*90)|0;i<m;i++){const a=i/m*TAU+q*40;top(S(a)*q,C(a)*q,()=>K.ball(q>.15?.0062:.0072,w,{seg:7,lat:4,half:1,ink:0}),0);}}
   if(s.paint){for(const[x,z,r,cc]of[[.05,.12,.022,c[2]],[.10,.09,.015,c[3]],[.15,.05,.020,'#5a9a5a'],[-.06,.13,.017,'#f4efe2'],[.02,.165,.012,c[3]],[.12,-.09,.022,c[2]],[-.12,-.03,.016,c[3]]])top(x,z,()=>K.lathe([[r,-.0006],[r*.94,.0012]],14,K.fab('patent',cc,{cr:0}),{ink:0,dome:.06,sx:1.2,sz:.85}),.0008);
    /* a brush stuck through it */K.at(-.150,.150,.090,()=>K.along([0,0,0],[-.62,.60,.35],()=>{K.lathe([[.002,-.10],[.0042,-.05],[.0055,.03],[.0038,.062]],9,K.fab('wood','#c8843a',{cr:0}));K.lathe([[.0050,.060],[.0058,.063],[.0058,.082],[.0052,.085]],9,K.fab('metal','#cfd3d8',{cr:0}),{ink:1});K.lathe([[.0052,.084],[.0092,.098],[.0066,.114],[.001,.128]],10,K.fab('fur',c[3],{cr:0}),{cap:0});}));}
  },{...SIT,rz:0});}});
/* ================= baseball cap ================= */
CLO.add({id:'ballcap',n:'Baseball cap',slot:'hat',cat:'hats',
 styles:[{id:'plain',n:'Classic',c:['#2f4a7a','#2f4a7a','#f0ead8']},
  {id:'back',n:'Backwards',c:['#c8322f','#2a2c34','#f6f0e0'],back:1},
  {id:'truck',n:'Trucker',c:['#f2ead6','#d8542f','#f0b83a'],mesh:1},
  {id:'washed',n:'Washed denim',c:['#5f86b8','#5f86b8','#f2c14a'],k:'denim',w:.8},
  {id:'flat',n:'Flat peak',c:['#25262c','#3f9a7a','#f4efe2'],flat:1,k:'flannel'},
  {id:'camo',n:'Camouflage',c:['#6b7048','#3c4530','#b8a878'],pat:{pat:'camo',s:.075}},
  {id:'bear',n:'Bear ears',c:['#a8743e','#7a4e28','#f0d0a0'],k:'fleece',ears:1}],
 draw(K,s,c){const o={cr:.35,w:s.w||0,c2:c[1],c3:c[2],...(s.pat||{})},f=K.fab(s.k||'twill',c[0],o),f2=K.fab(s.k==='fleece'?'fleece':s.k||'twill',c[1],{cr:.2,w:s.w||0,...(s.pat?o:{})}),vf=s.pat?f:f2,stc=s.id==='washed'?'#e0a040':s.pat?c[2]:K.shade(c[0],-.35),st=K.fab('stitch',stc,{s:.0074,cr:0});
  K.hat(()=>{const P=[[.184,.076],[.1885,.110],[.187,.150],[.175,.190],[.145,.224],[.100,.247],[.050,.259],[0,.262]],hi=s.flat||s.mesh?1:0,wd=.44,mod=(q,az,v)=>{const d=(PI-ab(az))/wd,w=S(PI*v);let y=q[1];/* the hole behind, over the strap */if(d<1&&v<.6)y=mx(y,.078+.058*Math.sqrt(1-d*d)*1);const k=mx(0,C(az)),a=1+.012*(ab(S(az*3+PI/2*0))-.6)*w;return[q[0]*a,y+hi*.016*k*k*ss(.12,.20,y),q[2]*a+hi*.012*k*k*ss(.10,.16,y)*ss(.25,.2,y)];};
   const mf=s.mesh?K.fab('mesh',c[1],{cr:0,sc:1.7}):null,p=s.mesh?pieces(K,[mf,mf,f,f,mf,mf],P,6,{k:2,mod,nu:10,nv:12}):crown(K,f,P,{k:2,nu:60,mod,cr:60});
   const sm=K.fab('seam',K.shade(c[0],-.5),{cr:0});for(let i=0;i<6;i++){const a=i/6*TAU,v0=ab(wa(a))>2.9?.36:.03;upline(K,sm,p,a,v0,.985,.0011,.0002);if(!s.mesh||i<2||i>4)for(const e of[-1,1])upline(K,st,p,v=>a+e*(.026+.05*v*v),v0,.90,.0009,.0010);}
   /* eyelets and the button on top */if(!s.mesh&&!s.ears)for(let i=0;i<6;i++)K.on(p.spot((i+.5)/6*TAU,.193,.0004),()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0046,.0018,K.fab('cord',stc,{cr:0,sc:.5}),{n:10,seg:4,ink:0})));const t=p(.5,1);K.at(t[0],t[1],t[2],()=>K.lathe([[.0105,-.002],[.0112,.003],[.0080,.0066]],14,vf,{dome:.2}));
   visor(K,vf,{a:1.02,w:s.flat?.112:.118,y0:.087,dr:s.flat?-.004:.016,ar:s.flat?.008:.032,th:.0065,nu:26,nv:7,st:[.16,.32,.48,.64,.80,.93],stc,lin:s.flat?K.fab('twill','#4f8f5a',{cr:0}):null});
   /* strap behind with a buckle or press studs */K.tube([...Array(11)].map((_,i)=>{const a=PI-(wd+.06)+2*(wd+.06)*i/10,r=.187;return[S(a)*r,.086,C(a)*r*1.04];}),[.0018,.0085],6,s.mesh||s.flat||s.back?K.fab('patent',c[1],{cr:0}):f,{n:14,sq:4,ref:[0,0,1]});for(let i=-3;i<=3;i++)K.at(S(PI+i*.085)*.1896,.086,C(PI+i*.085)*.1896*1.04,()=>K.ball(.0028,s.mesh||s.flat||s.back?K.fab('patent',c[1],{cr:0}):K.fab('metal','#d9b45a',{cr:0}),{seg:6,lat:4,ink:0}));
   /* what's on the front */const q=p.spot(0,.158,.0008),pt=(L,ff,h,x={})=>K.cut(L,h,ff,{bev:h*.25,...x}),star=(n,R,r,a0=0)=>[...Array(n*2)].map((_,i)=>{const b=i/n/2*TAU+a0,e=i%2?r:R;return[S(b)*e,C(b)*e];}),disc=(r,n=22,sx=1)=>[...Array(n)].map((_,i)=>[S(i/n*TAU)*r*sx,C(i/n*TAU)*r]);
   if(s.id==='plain')K.on(q,()=>pt(star(5,.030,.0135),K.fab('felt',c[2],{cr:0}),.005));
   if(s.back)K.on(p.spot(PI,.168,.0008),()=>{pt(disc(.026),K.fab('felt',c[2],{cr:0}),.003);K.at(0,0,.003,()=>pt([[-.004,.019],[.012,.019],[.003,.004],[.012,.004],[-.008,-.020],[-.002,-.002],[-.011,-.002]],K.fab('felt',c[0],{cr:0}),.003,{ink:0}));});
   if(s.mesh)K.on(p.spot(0,.160,.001),()=>{/* a patch: a sun over waves */pt(disc(.031,26,1.35),K.fab('twill',c[1],{cr:0}),.003);K.at(0,0,.002,()=>pt(disc(.028,26,1.38),K.fab('twill','#3d7f9a',{cr:0}),.002,{ink:0}));K.at(0,.003,.004,()=>pt(star(11,.018,.0125),K.fab('felt',c[2],{cr:0}),.002,{ink:0}));for(const e of[0,1])K.tube([...Array(9)].map((_,i)=>[-.030+.0075*i+.002*e,-.009-.008*e+.0022*S(i*PI/1.0+PI/2+e),.0062]),[.0024,.0010],4,K.fab('felt','#f6f0e0',{cr:0}),{n:20,ink:0,ref:[0,1,0]});});
   if(s.id==='washed')K.on(q,()=>{const y=K.fab('smooth',c[2],{cr:0});K.along([0,0,0],[0,0,1],()=>K.lathe([[.0135,0],[.0125,.0024]],16,y,{dome:.06,ink:0}));for(let i=0;i<10;i++){const b=i/10*TAU;K.at(S(b)*.0225,C(b)*.0225,.001,()=>K.box(.0036,.0105,.002,y,{ch:.0007,ink:0}),0,0,-b);}});
   if(s.flat)K.on(p.spot(0,.165,.0008),()=>{/* a big embroidered rocket */const w=K.fab('satin',c[2],{cr:0}),g=K.fab('satin',c[1],{cr:0});pt([[0,.036],[.010,.022],[.012,.004],[.010,-.016],[-.010,-.016],[-.012,.004],[-.010,.022]],w,.005);for(const e of[-1,1])pt([[e*.011,.002],[e*.024,-.014],[e*.022,-.024],[e*.009,-.014]],g,.004);K.at(0,.008,.003,()=>pt(disc(.0052,12),g,.002,{ink:0}));K.at(0,-.024,0,()=>pt([[-.007,.007],[.007,.007],[.004,-.004],[0,-.014],[-.004,-.004]],K.fab('satin','#f0a030',{cr:0}),.003));});
   if(s.ears){for(const m of[-1,1])K.on(p.spot(m*.95,.215,-.006),()=>{K.at(0,.030,0,()=>{K.raw(...CLO.ball(.052,18,10,()=>1),f,{cr:80,uv:q=>[q[0],q[1]]});K.at(0,-.001,.0225,()=>K.raw(...CLO.ball(.037,14,8,()=>1),K.fab('fleece',c[2],{cr:0}),{cr:80,ink:0}));},0,0,0,[1,1,.5]);});
    const b=K.fab('patent','#1d1614',{cr:0});for(const m of[-1,1])K.on(p.spot(m*.30,.150,.001),()=>K.ball(.0085,b,{seg:12,lat:7}));K.on(p.spot(0,.128,.001),()=>K.at(0,0,0,()=>{K.raw(...CLO.ball(.020,14,8,()=>1),K.fab('fleece',c[2],{cr:0}),{cr:80});K.at(0,.007,.017,()=>K.ball(.0070,b,{seg:10,lat:6,sy:.75}));},0,0,0,[1.25,.85,.8]));}
  },{...SIT,ry:s.back?PI:0,rx:s.back?.20:-.20});}});
/* ================= trapper hat ================= */
CLO.add({id:'trapper',n:'Trapper hat',slot:'hat',cat:'hats',
 styles:[{id:'brown',n:'Classic',c:['#7a5232','#d9c09a','#3a2618']},
  {id:'check',n:'Lumberjack',c:['#b0302c','#3a2a22','#22201f'],k:'flannel',pat:{pat:'gingham',s:.036}},
  {id:'pilot',n:'Pilot',c:['#4a2f20','#e8d8b4','#c9983e'],k:'leather',pilot:1},
  {id:'snow',n:'Snowy',c:['#5f8fb8','#fbf8f0','#c8322f'],k:'quilt'},
  {id:'fox',n:'Fox',c:['#d8702a','#fbf0dc','#2a1c18'],k:'fleece',fox:1},
  {id:'up',n:'Tied up',c:['#55603f','#8a7450','#2c2a22'],k:'canvas',up:1}],
 draw(K,s,c){const f=K.fab(s.k||'suede',c[0],{cr:.4,c2:c[2],...(s.pat||{})}),fu=K.fab(s.pilot?'fleece':'fur',c[1],{cr:0}),lc=K.fab('leather',c[2],{cr:0}),me=K.fab('metal','#d9b45a',{cr:0});
  K.hat(()=>{const p=crown(K,f,[[.186,.068],[.201,.105],[.205,.150],[.194,.200],[.158,.240],[.102,.264],[.050,.274],[0,.276]],{k:2,nu:44,cr:60}),st=K.fab('stitch',K.shade(c[0],s.pilot?.45:-.4),{s:.008,cr:0});
   for(const a of[0,PI/2,PI,-PI/2])upline(K,st,p,a,.05,.98,.0009);
   /* the fur front, folded up */if(!s.pilot)K.sheet((u,v)=>{const a=(u-.5)*2.3,e=1-Math.pow(ab(2*u-1),4)*.5,q=p.at(a,.100+.078*v*e,.016+.013*S(PI*mn(1,v*.9+.1))+.0026*S(u*41+v*9));return q;},22,6,fu,{th:.016,inn:0,from:[0,.12,-.05],uvs:(u,v)=>[u*.4,v*.08]});
   else goggles(K,{p,y:.160,st:lc,me,gl:K.fab('glass','#d8a24a',{cr:1}),h:.004,r:.034,dx:.26});
   /* the flaps: over the ears and round the back, or tied on top */for(const m of[-1,1]){const at=(u,v,h=0)=>{const az=m*(PI/2+.06+(u-.5)*1.40*(1-.42*v*v));if(s.up){const q=p.at(az,.080+.135*v*(.80+.2*S(PI*u)),.014+.010*S(PI*v)+h);return q;}const e=.46+.12*C(az)-v*(.96+.10*S(PI*u)),q=.2120+.012*v+.006*S(PI*u)*S(PI*v)+h;return[S(az)*C(e)*q,S(e)*q,C(az)*C(e)*q];};
     K.sheet((u,v)=>at(u,v),12,8,s.up?fu:f,{from:[0,0,0],th:.012,lin:s.up?f:fu,rim:fu,uvs:(u,v)=>[u*.25,-v*.16]});if(!s.up){const L=[];for(let i=0;i<=22;i++){const t=i/22;L.push(t<.25?at(0,t*4,-.004):t<.75?at((t-.25)*2,1,-.004):at(1,(1-t)*4,-.004));}K.tube(L,t=>.0095*(1+.12*S(t*60)),6,fu,{n:26});
      const b=at(.5,.94,.004);if(s.pilot||s.fox){K.on(K.headSpot(m*(PI/2+.06),Math.asin(b[1]/hyp(...b))+.12,hyp(...b)+.001),()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0085,0],[.009,.002],[.006,.0045]],12,me,{dome:.1})));}
      K.sway(.6,()=>{const x=b[0],y=b[1],z=b[2];K.tube([[x,y,z],[x+m*.004,y-.045,z+.012],[x-m*.006,y-.095,z+.018]],[.0022,.0068],6,lc,{n:9,sq:3,ref:[1,0,0]});if(s.id==='snow')K.at(x-m*.006,y-.112,z+.019,()=>K.raw(...CLO.ball(.019,12,8,(a,b)=>1+.1*S(a*5+b*6)),K.fab('fur',c[2],{cr:0}),{cr:80}));});}}
   {const at=(u,v,h=0)=>{const az=PI+(u-.5)*1.90,e=.52+.12*C(az)-v*(.56+.08*S(PI*u)),q=.2085+.008*v+.004*S(PI*v)+h;return[S(az)*C(e)*q,S(e)*q,C(az)*C(e)*q];};if(!s.up){K.sheet(at,14,5,f,{from:[0,0,0],th:.010,lin:fu,rim:fu,uvs:(u,v)=>[u*.32,-v*.08]});K.tube([...Array(15)].map((_,i)=>at(i/14,1,-.004)),t=>.0090*(1+.12*S(t*60)),6,fu,{n:22});}}
   if(s.up){const t=p(.5,1);K.at(t[0],t[1]+.004,t[2]+.004,()=>{for(const m of[-1,1])K.tube([[m*.150,-.034,0],[m*.08,-.004,0],[m*.012,.004,0]],[.002,.006],6,lc,{n:8,ref:[0,0,1]});K.at(0,.004,0,()=>bow(K,lc,{w:.036,h:.016,d:.008,tails:[.040,.022],sw:.3}),-PI/2+.5);});}
   if(s.fox){for(const m of[-1,1])K.on({...p.spot(m*.95,.236,-.006),e2:[m*.25,.96,0],e1:[.96,-m*.25,0],n:[0,0,1]},()=>{const e=(u,v,z,k)=>[(u-.5)*.105*k*(1-Math.pow(v,1.4))+m*.012*v,.125*v*k,z+.020*(1-Math.pow(2*u-1,2))*(1-v)];K.sheet((u,v)=>e(u,v,0,1),8,8,f,{th:.010,from:[0,.03,-1]});K.sheet((u,v)=>{const q=e(u,.06+v*.8,.0,.70);return[q[0],q[1]+.008,q[2]+.010];},6,6,K.fab('fur',c[1],{cr:0}),{th:.002,from:[0,.03,-1],ink:0,inn:0});});for(const m of[-1,1])K.on(p.spot(m*.34,.208,.003),()=>K.ball(.0095,K.fab('patent',c[2],{cr:0}),{seg:12,lat:7,sy:1.2}));K.on(p.spot(0,.180,.034),()=>K.ball(.012,K.fab('patent',c[2],{cr:0}),{seg:12,lat:7,sy:.8}));}
  },{...SIT,rx:-.18});}});
/* ================= bucket hat ================= */
CLO.add({id:'bucket',n:'Bucket hat',slot:'hat',cat:'hats',
 styles:[{id:'plain',n:'Classic',c:['#c9b98f','#8f7f58']},
  {id:'fish',n:'Angler',c:['#6f7a4f','#4c5636','#e0a040'],fish:1},
  {id:'daisy',n:'Daisies',c:['#4f9a7a','#fbf6e6','#f0b83a'],pat:{pat:'flowers',s:.058,k:.5}},
  {id:'terry',n:'Terry',c:['#f09a7a','#fbead8'],k:'terry'},
  {id:'patch',n:'Crochet',c:['#e0653f','#f2d8a0','#4f7f8a'],cro:1},
  {id:'check',n:'Checkerboard',c:['#f4efe2','#26262c'],pat:{pat:'checker',s:.026}}],
 draw(K,s,c){const f=K.fab(s.cro?'knit':s.k||'canvas',c[0],{cr:s.k?.1:.45,sc:s.cro?1.15:.7,c2:c[1],c3:c[2]||c[1],...(s.cro?{pat:'bands',s:.068}:s.pat||{})}),st=K.fab('stitch',K.shade(c[0],-.35),{s:.0075,cr:0});
  K.hat(()=>{const p=crown(K,f,[[.184,.084],[.178,.130],[.166,.180],[.150,.222,1],[.140,.231],[.080,.235],[0,.236]],{k:2,nu:48}),br=brim(K,f,{w:()=>s.cro?.080:.074,r:.182,y0:.088,nv:6,nu:s.cro?72:48,th:.005,in:()=>.90,y:(az,t)=>-(.058+.006*S(az)*S(az)-.052*mx(0,C(az)))*Math.pow(t,1.05)+.003*S(az*6)*t*t+(s.cro?.010*S(az*14)*ss(.7,1,t):0),lin:s.k==='terry'?K.fab('canvas',c[1],{cr:.2}):null});
   if(!s.cro&&s.k!=='terry')for(const t of[.2,.36,.52,.68,.84,.96])K.tube([...Array(48)].map((_,i)=>br(i/48*TAU,t,.0007)),.0008,3,st,{loop:1,n:52,ink:0});
   if(!s.cro){K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,.2135,.0006)),.0026,5,f,{loop:1,n:48,ink:0});for(const m of[-1,1])for(const e of[-.10,.10])K.on(p.spot(m*(PI/2)+e,.150,.0006),()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0050,.0019,K.fab('metal','#c8ccd2',{cr:0}),{n:12,seg:5,ink:0})));}
   if(s.k==='terry'||s.id==='plain')ribbon(K,K.fab(s.k?'twill':'canvas',c[1],{cr:.2}),p,.094,s.k?.114:.110,{h:.0022,nv:2});
   if(s.fish){ribbon(K,K.fab('leather',c[1],{cr:0}),p,.108,.124,{h:.002,nv:2});const m=K.fab('metal','#e0c060',{cr:0}),W=['#d8322c','#f0ead8','#3d7fa8','#e8a030'].map(q=>K.fab('feather',q,{cr:0}));/* flies and hooks stuck in the band, a small float */[[.70,0],[1.15,1],[-.75,3]].forEach(([a,i],n)=>K.on(p.spot(a,.122,.005),()=>{K.tube([[0,.016,0],[0,-.012,.002],[.006,-.020,.003],[.012,-.013,.003],[.012,-.006,.003]],.0014,5,m,{n:12,ink:0});K.at(0,.008,.002,()=>{K.ball(.0062,K.fab('fur',c[2],{cr:0}),{seg:8,lat:5,sy:1.5});for(const e of[-.7,.6])K.at(0,.004,0,()=>feather(K,W[(i+(e>0?1:0))%4],.050,.020,{b:e*.5,nv:5,ink:e>0?1:0}),0,0,-e*.8);});},0,n%2?.35:-.3));
    K.on(p.spot(-.25,.146,.010),()=>{K.raw(...CLO.ball(.0135,14,8,()=>1),W[1]&&K.fab('patent','#f4efe2',{cr:0}),{cr:80});K.lathe([[.0137,.0006],[.0126,.006],[.0085,.0112],[.002,.0140]],14,K.fab('patent','#d8322c',{cr:0}),{ink:0,dome:.1});K.at(0,.015,0,()=>K.lathe([[.0022,-.002],[.0022,.012]],6,K.fab('patent','#2a2a2e',{cr:0})));},0,.35);}
   if(s.cro)for(const a of[1.0])K.on(p.spot(a,.150,.004),()=>daisy(K,.034,'#fbf6e6',c[0],7,{w:3.3}));
  },SIT);}});
/* ================= cowboy hat ================= */
CLO.add({id:'cowboy',n:'Cowboy hat',slot:'hat',cat:'hats',
 styles:[{id:'brown',n:'Classic',c:['#8a5a34','#4a2c1a','#d9b45a']},
  {id:'black',n:'Black and silver',c:['#25232a','#15141a','#d0d5da'],conch:1},
  {id:'straw',n:'Straw',c:['#e0c68a','#7a4a2a','#d9b45a'],k:'straw'},
  {id:'white',n:'White',c:['#f4eee0','#b8322f','#d9b45a'],star:1,rim:1},
  {id:'dusty',n:'Dusty',c:['#a08a68','#5a4028','#c8a878'],k:'suede',fea:1},
  {id:'pink',n:'Rodeo',c:['#e88aa8','#fbf4ee','#d0d5da'],star:1,rim:1,lace:1}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:.3,sc:s.k==='straw'?.65:1}),b=K.fab('leather',c[1],{cr:.1}),me=K.fab('metal',c[2],{cr:0});
  K.hat(()=>{const p=crown(K,f,[[.182,.086],[.176,.140],[.170,.200],[.165,.255],[.150,.300],[.115,.322],[.060,.330],[0,.331]],{k:2,nu:56,cr:60,mod:(q,az)=>{/* the crease on top and a dent each side */let[x,y,z]=q;const t=ss(.20,.31,y);y+=t*(.16*mx(0,z)+.05*mx(0,-z)-.075*Math.exp(-x*x/.0016)*ss(.19,.10,ab(z)));const d=Math.exp(-Math.pow((ab(x)-.115)/.050,2))*ss(-.02,.09,z)*ss(.16,.25,y);x-=Math.sign(x)*.040*d;y-=.010*d;return[x,y,z*(1-.05*t)];}}),
    br=brim(K,f,{w:az=>.108+.018*ab(S(az))+.012*C(az)*C(az),nu:64,nv:8,th:.0055,in:(az,t)=>1-.42*t*t*S(az)*S(az),y:(az,t)=>{const e=Math.pow(ab(S(az)),2.2);return .120*e*Math.pow(t,1.8)-(C(az)>0?.034:.040)*(1-e)*t*t;}});
   if(s.rim)edge(K,K.fab(s.lace?'satin':'leather',c[1],{cr:0}),br,{n:64,r:[.0036,.0060]});else edge(K,s.k==='straw'?K.fab('cord',c[0],{cr:0,sc:1.3}):f,br,{n:64,r:[.0034,.0044]});
   if(s.star||s.fea||s.id==='brown'){/* a braided cord */for(const k of[0,1])K.tube([...Array(60)].map((_,i)=>{const a=i/60*TAU;return p.at(a,.112+.007*S(a*15+k*PI),.0045+.0018*C(a*15+k*PI));}),.0052,5,K.fab('leather',k?K.shade(c[1],.18):c[1],{cr:0}),{loop:1,n:76});}
   else ribbon(K,b,p,.094,.128,{h:.003});
   if(s.conch)for(let i=0;i<9;i++)K.on(p.spot(i/9*TAU,.112,.0034),()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0135,0],[.0140,.0016],[.0098,.0036],[.0085,.0030],[.0045,.0052]],14,me,{dome:.2,sx:1.15})));
   if(s.id==='brown'||s.k==='straw')K.on(p.spot(.42,.112,.005),()=>{K.at(0,0,.003,()=>{for(const[x,y,a,h]of[[0,.0135,.030,.0042],[0,-.0135,.030,.0042],[.0135,0,.0042,.030],[-.0135,0,.0042,.030]])K.at(x,y,0,()=>K.box(a,h,.004,me,{ch:.001}));K.box(.024,.003,.003,me,{ch:.0006,ink:0});});});
   if(s.star)K.on(p.spot(0,.162,.002),()=>{K.cut([...Array(10)].map((_,i)=>{const a=i/10*TAU,q=i%2?.0145:.034;return[S(a)*q,C(a)*q];}),.007,me,{bev:.0022});for(let i=0;i<5;i++){const a=i/5*TAU;K.at(S(a)*.034,C(a)*.034,0,()=>K.ball(.0046,me,{seg:8,lat:5,ink:0}));}});
   if(s.fea)K.on(p.spot(.95,.112,.009),()=>{feather(K,K.fab('feather','#6a4a30',{cr:0}),.175,.034,{b:-.3});K.at(.006,0,.003,()=>feather(K,K.fab('feather','#e8dcc0',{cr:0}),.105,.026,{b:-.45}));},0,-.6);
  },{...SIT,rx:-.22});}});
/* ================= sou'wester ================= */
CLO.add({id:'souwester',n:"Sou'wester",slot:'hat',cat:'hats',
 styles:[{id:'yellow',n:'Classic',c:['#f0bc2a','#2f4a6e']},
  {id:'red',n:'Red checked',c:['#c8322f','#f4e6d0'],lin:'gingham'},
  {id:'navy',n:'Navy',c:['#2c3f63','#e8c050'],lin:'stripes'},
  {id:'clear',n:'Mint dots',c:['#8fd0b8','#fbf6e8'],pat:{pat:'dots',s:.034,k:.45}},
  {id:'duck',n:'Duckling',c:['#f4cc3a','#e8802a','#221a18'],duck:1}],
 draw(K,s,c){const f=K.fab('patent',c[0],{cr:.3,...(s.pat?{...s.pat,c2:c[1]}:{})}),li=K.fab('cotton',s.lin?c[1]:K.shade(c[1],.2),{cr:.1,...(s.lin?{pat:s.lin,s:.020,c2:c[0]}:{})}),sm=K.fab('patent',K.shade(c[0],-.18),{cr:0});
  K.hat(()=>{const p=crown(K,f,[[.186,.080],[.194,.115],[.190,.155],[.165,.198],[.115,.230],[.055,.246],[0,.249]],{k:2,nu:44,cr:60}),br=brim(K,f,{r:.183,y0:.084,w:az=>{const k=-C(az);return k>0?.075+.085*k*k:.052+.012*k;},nv:7,nu:56,lin:li,y:(az,t)=>{const k=-C(az);return k>0?-(.045+.075*k*k)*Math.pow(t,1.2):mix(-.045,.052,ss(0,.6,-k))*Math.pow(t,1.3);}});
   edge(K,sm,br,{r:.0040});for(let i=0;i<6;i++)upline(K,sm,p,(i+.5)/6*TAU,.02,.99,.0028,.0,{seg:5});K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,.090,.001)),.0034,5,sm,{loop:1,n:48});
   for(const t of[.40,.72])K.tube([...Array(48)].map((_,i)=>br(i/48*TAU,t,.0008)),.0009,3,K.fab('stitch',K.shade(c[0],-.35),{s:.008,cr:0}),{loop:1,n:52,ink:0});
   const t=p(.5,1);K.at(t[0],t[1],t[2],()=>K.lathe([[.013,-.002],[.014,.004],[.009,.008]],14,sm,{dome:.2}));
   /* ear flaps with a strap under his chin */const st=K.fab('leather',s.duck?c[1]:K.shade(c[1],s.lin?-.4:0),{cr:0});for(const m of[-1,1]){K.tube([[m*.188,.070,-.004],[m*.205,-.01,.022],[m*.176,-.104,.046],[m*.095,-.184,.074],[m*.0,-.207,.092]],[.0016,.0085],6,st,{n:18,ref:[0,0,1],sq:3});}K.at(.045,-.206,.086,()=>{const g=K.fab('metal','#d9b45a',{cr:0});for(const[x,y,a,b]of[[0,.010,.022,.003],[0,-.010,.022,.003],[.0098,0,.003,.022],[-.0098,0,.003,.022]])K.at(x,y,.004,()=>K.box(a,b,.004,g,{ch:.0008}));},0,.35,.22);
   if(s.duck){const b=K.fab('patent',c[2],{cr:0});for(const m of[-1,1])K.on(p.spot(m*.40,.190,.001),()=>{K.ball(.0135,b,{seg:14,lat:8,sy:1.2});K.at(.004,.006,.0105,()=>K.ball(.0034,K.fab('smooth','#ffffff',{cr:0}),{seg:6,lat:4,ink:0}));});K.on(p.spot(0,.172,.004),()=>{for(const e of[1,-1])K.sheet((u,v)=>{const a=(u-.5)*PI;return[S(a)*.042*(1-.25*v),e*(.004+.010*S(PI*v*.5)*C(a)*(1-v))+(e<0?-.004:0),.060*v*C(a)*.95];},10,5,K.fab('patent',e>0?c[1]:K.shade(c[1],-.2),{cr:0}),{th:.003,from:[0,-e*.2,0]});});
    K.at(t[0],t[1]+.004,t[2]-.006,()=>{for(const[r,l]of[[-.5,.034],[0,.046],[.5,.034]])K.at(0,0,0,()=>K.tube([[0,0,0],[0,l*.6,-.004],[r*.012,l,-.016]],q=>.0052*(1-.7*q),6,f,{n:6}),0,0,-r);});}
  },{...SIT,rx:-.20});}});
/* ================= nightcap ================= */
CLO.add({id:'nightcap',n:'Nightcap',slot:'hat',cat:'hats',
 styles:[{id:'stripe',n:'Classic',c:['#f4ecd8','#4f74a8'],pat:{pat:'stripes',s:.040,k:.5}},
  {id:'moon',n:'Moon and stars',c:['#2c3a6e','#f0cc5a'],pat:{pat:'stars',s:.050,k:.36}},
  {id:'winter',n:'Winter elf',c:['#c02a2e','#fbf7ee'],fur:1,bell:1},
  {id:'knit',n:'Knitted',c:['#7a9a6a','#f0e4c4','#c8583a'],k:'knit',pat:{pat:'fairisle',s:.070}},
  {id:'candle',n:'Long',c:['#e8dcc0','#b8a888'],long:1,k:'flannel'},
  {id:'jester',n:'Jester',c:['#8a2f6e','#e8b83a','#2f7a6a'],jest:1}],
 draw(K,s,c){const f=K.fab(s.k||'cotton',c[0],{cr:.5,c2:c[1],c3:c[2]||c[1],...(s.pat||{})}),bd=K.fab(s.fur?'fur':s.k==='knit'?'rib':'cotton',c[1],{cr:.2}),L=s.long?.62:.40;
  K.hat(()=>{const cone=(m,ff,a0,a1,o={})=>{/* a tube of cloth that rises, folds over and hangs down */const q=t=>{const w=ss(.10,.75,t);return[m*(o.x??.0)+m*(.30*Math.pow(w,1.2)+.035*w)*(o.w||1),.092+.250*S(PI*mn(1,t*.86))*(o.h||1)-(L-.40)*ss(.4,1,t)-.115*ss(.55,1,t),-.02*w-(o.b||.03)*w];},r=t=>.186*Math.pow(1-t,.62)+.012+.006*S(t*26)*ss(.1,.4,t)*(1-t),nv=22,P=t=>{const c0=q(t),e=.01,A=q(mx(0,t-e)),B=q(mn(1,t+e)),d=B.map((v,i)=>v-A[i]),l=hyp(...d);return[c0,d.map(v=>v/l)];};
    K.sway(p=>cl((m*p[0]-(CLO.m.HC[0]*m)-.11)/.25)*.9,()=>K.sheet((u,v)=>{const a=mix(a0,a1,u),t=v,[o1,d]=P(t),k=ss(.0,.22,t),X=[mix(1,d[1],k)*1,-mix(0,d[0],k),0].map((v,i,z)=>v/hyp(...z)),R=r(t),fo=1+.05*S(a*3+t*14)*k;const xx=o1[0]+X[0]*S(a)*R*fo;return[o.w?m*mx(.0012,m*xx):xx,o1[1]+X[1]*S(a)*R*fo,o1[2]+C(a)*R*1.04*fo];},38,nv,ff,{closed:!o.open,th:.004,inn:0,from:p=>{let b=9,w=null;for(let i=0;i<=10;i++){const z=q(i/10),l=hyp(p[0]-z[0],p[1]-z[1],p[2]-z[2]);if(l<b){b=l;w=z;}}return w;},cr:70,uvs:(u,v)=>[(mix(a0,a1,u))*.17*(1-v*.55),v*L*1.1]}));return q(1);};
   const end=(e,go)=>K.sway(.95,()=>K.at(e[0],e[1],e[2],go)),me=K.fab('metal','#e0b84a',{cr:0}),bell=(r)=>{K.raw(...CLO.ball(r,14,8,()=>1),me,{cr:80});K.ring(r*1.02,r*.12,me,{n:16,seg:5,ink:0});for(const a of[0,PI/2])K.at(0,-r*.55,0,()=>K.box(r*1.5,r*.10,r*.16,K.fab('smooth','#241a10',{cr:0}),{ch:0,ink:0}),0,a,0);K.at(0,-r*.93,0,()=>K.ball(r*.20,K.fab('smooth','#241a10',{cr:0}),{seg:8,lat:4,ink:0}));};
   if(s.jest){const g=K.fab('satin',c[0],{cr:.4}),h=K.fab('satin',c[1],{cr:.4}),i3=K.fab('satin',c[2],{cr:.4});K.sheet((u,v)=>{const a=u*TAU-PI,e=mix(.38,PI/2-.001,v);return[S(a)*C(e)*.200,S(e)*.200+.002,C(a)*C(e)*.200];},36,7,i3,{closed:1,inn:0,from:[0,0,0]});
    for(const[m,ff,x]of[[1,g,.0],[-1,h,.0]]){const e=cone(m,ff,0-PI,PI,{h:1.02,w:.95,x:.010});end([e[0],e[1]-.022,e[2]],()=>bell(.026));}
    K.sheet((u,v)=>{const a=u*TAU-PI,z=ab(((u*8)%1)-.5)*2,q=.198+.036*v;return[S(a)*q,.096-.030*v*(1-z)+.012*v,C(a)*q*1.04];},64,2,K.fab('felt',c[1],{cr:0}),{closed:1,th:.003,from:q=>[q[0]*.5,q[1]-.1,q[2]*.5]});for(let i=0;i<8;i++){const a=(i+.0)/8*TAU;K.at(S(a)*.236,.072,C(a)*.236*1.04,()=>K.ball(.0085,me,{seg:9,lat:5}));}}
   else{const e=cone(1,f,-PI,PI);end([e[0]+.004,e[1]-.026,e[2]],()=>{if(s.bell)bell(.028);else if(s.long){K.lathe([[.004,.024],[.012,.016],[.011,.006],[.015,-.004],[.021,-.052],[.001,-.050]],14,K.fab('cord',c[1],{cr:0}),{});}else K.raw(...CLO.ball(.036,16,10,(a,b)=>1+.10*S(a*7+b*5)*S(b*8+a*3)),K.fab(s.id==='moon'?'fleece':'fur',c[1],{cr:0}),{cr:80});});}
   if(!s.jest){const h=s.fur?.030:.024;K.tube([...Array(44)].map((_,i)=>{const a=i/44*TAU;return[S(a)*.193,.096,C(a)*.193*1.04];}),t=>s.fur?[.021+.002*S(t*90),.030]:[.0085,.024],9,bd,{loop:1,n:52,ref:[0,1,0],a0:PI/2,...(s.k==='knit'?{uv:null}:{})});if(!s.fur&&s.k!=='knit')for(const y of[.078,.114])K.tube([...Array(44)].map((_,i)=>[S(i/44*TAU)*.2015,y,C(i/44*TAU)*.2015*1.04]),.0009,3,K.fab('stitch',K.shade(c[1],-.35),{s:.008,cr:0}),{loop:1,n:44,ink:0});}
   if(s.id==='moon')K.on({p:[0,.150,.1985],n:[0,.3,.95],e1:[1,0,0],e2:[0,.95,-.3]},()=>{const y=K.fab('felt',c[1],{cr:0}),P=[];for(let i=0;i<=12;i++){const a=.55+i/12*(TAU-1.1);P.push([-C(a)*-.026,S(a)*.026]);}for(let i=12;i>=0;i--){const a=.62+i/12*(TAU-1.24);P.push([C(a)*.019+.0095,S(a)*.021]);}K.cut(P,.004,y,{bev:.0006});});
  },{...SIT,rx:-.16});}});
/* ================= chef's hat ================= */
CLO.add({id:'chef',n:"Chef's hat",slot:'hat',cat:'hats',
 styles:[{id:'tall',n:'Classic',c:['#fbf8f0','#fbf8f0'],tall:1},
  {id:'puff',n:'Puffy',c:['#fbf8f0','#c8322f']},
  {id:'baker',n:'Baker',c:['#f4ead6','#3f6fa8'],k:'canvas',pat:{pat:'pin',s:.020,k:.7},flour:1},
  {id:'pizza',n:'Pizza cook',c:['#fbf8f0','#c8322f','#3f7a45'],pat2:{pat:'gingham',s:.020},basil:1},
  {id:'sushi',n:'Headband',c:['#f4f0e4','#2f5f96'],low:1,pat:{pat:'waves',s:.024,k:.42}},
  {id:'choc',n:'Chocolate',c:['#5a3826','#f0dcc0'],drip:1}],
 draw(K,s,c){const f=K.fab(s.k||'cotton',c[0],{cr:.55,c2:c[1],...(s.pat||{})}),bd=K.fab('cotton',s.pat2?c[0]:c[1],{cr:.1,c2:c[1],...(s.pat2||{})});
  K.hat(()=>{if(s.low){/* a folded cloth round his brow, tied behind */const q=(a,v,h=0)=>{const e=.44+.13*C(a)+(v-.5)*.26,r=.2075+.004*S(PI*v)+.0022*S(v*14+a*2)+h;return[S(a)*C(e)*r,S(e)*r,C(a)*C(e)*r];};K.sheet((u,v)=>q(u*TAU-PI,v),52,8,f,{closed:1,inn:0,th:.004,from:[0,0,0],cr:70});     K.on(K.headSpot(PI-.05,.31,.218),()=>{K.raw(...CLO.ball(.020,12,8,(a,b)=>1+.08*S(a*3)),f,{cr:80});for(const m of[-1,1]){K.at(0,0,0,()=>K.sheet((u,v)=>{const t=u*TAU,x=(1-C(t))/2;return[m*(.006+.058*x),(v-.5)*(.016+.026*x)+.030*x*x,.006+.010*S(t)*Math.pow(x,.5)];},12,4,f,{th:.002,from:[m*.04,.01,.006]}));K.sway(.7,()=>K.sheet((u,v)=>[m*(.004+.050*v)+(u-.5)*(.014+.020*v),-.105*v+(u-.5)*m*.02*v,.004-.012*v+.004*S(v*6+m)],4,8,f,{th:.002,from:[0,0,-1]}));}});return;}
   const H=s.tall?.215:.150,Bt=.080,q=(a,v)=>[S(a)*(.1845+.004*v),Bt+H*.55*v,C(a)*(.1845+.004*v)*1.04],b2=Bt+(s.tall?.150:.062);
   K.sheet((u,v)=>{const a=u*TAU-PI;return[S(a)*(.1845+.005*v),mix(Bt,b2,v),C(a)*(.1845+.005*v)*1.04];},48,3,bd,{closed:1,inn:0,th:.004,from:[0,.1,0],uvs:(u,v)=>[(u*TAU-PI)*.185,mix(Bt,b2,v)]});
   /* the cloud above it, gathered in pleats */const n=s.tall?20:15,R=s.tall?.232:.262,top=b2+(s.tall?.115:.165);crown(K,f,s.tall?[[.186,b2-.004],[.196,b2+.010],[R,b2+.045],[R+.004,b2+.075],[R-.030,top-.014],[.120,top],[0,top-.008]]:[[.186,b2-.004],[.202,b2+.008],[R-.018,b2+.040],[R,b2+.082],[R-.026,b2+.128],[.165,top-.004],[.085,top+.006],[0,top+.004]],{k:2,nu:n*4,cr:66,mod:(p,az,v,r)=>{const g=S(az*n),w=ss(1,.45,v)*ss(0,.10,v),l=1+.040*g*w+(s.tall?.0:.045*S(az*3+1)*S(PI*v)+.03*S(az*5)*S(PI*v));return[p[0]*l+(s.tall?0:.018*ss(.1,.8,v)),p[1]+.006*S(az*4+1)*S(PI*v)+(s.tall?0:-.09*p[0]*v),p[2]*l];}});
   const st=K.fab('stitch',K.shade(c[0],-.22),{s:.008,cr:0});for(const y of[Bt+.006,b2-.006])K.tube([...Array(44)].map((_,i)=>{const a=i/44*TAU,k=(y-Bt)/(b2-Bt);return[S(a)*(.1858+.005*k),y,C(a)*(.1858+.005*k)*1.04];}),.0009,3,st,{loop:1,n:44,ink:0});
   const on=(a,y,go,rz=0)=>K.on({p:[S(a)*.190,y,C(a)*.190*1.04],n:[S(a),0,C(a)],e1:[C(a),0,-S(a)],e2:[0,1,0]},go,0,rz);
   if(s.basil)on(.75,b2-.030,()=>{const g=K.fab('felt',c[2],{cr:.1});for(const[a,l]of[[-.9,.044],[.1,.054],[1.0,.042]])K.sheet((u,v)=>{const w=l*.62*S(PI*mn(1,.08+v*.92)),x=(u-.5)*w,y=l*v;return[C(a)*x+S(a)*y,-S(a)*x+C(a)*y,.003+.008*S(PI*v)-ab(u-.5)*.008];},4,6,g,{from:[0,0,-1],th:.0016});for(const[x,y]of[[0,-.012]])K.at(x,y,.011,()=>K.ball(.0165,K.fab('patent',c[1],{cr:0}),{seg:14,lat:8,sy:.92}));});
   if(s.drip){/* icing running down over the band, sprinkles */const w=K.fab('patent',c[1],{cr:0});K.sheet((u,v)=>{const a=u*TAU-PI,l=.018+.014*ab(S(a*4.5+.6))+.012*ab(S(a*3.5)),r=.1975+.006*S(PI*mn(1,v*1.02));return[S(a)*r,b2+.018-(l+.012)*v,C(a)*r*1.04];},80,5,w,{closed:1,th:.003,inn:0,from:[0,.1,0]});}
   if(s.id==='puff')on(PI/2-.55,mix(Bt,b2,.5),()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0095,0],[.010,.002],[.007,.004]],14,K.fab('smooth',c[0],{cr:0}),{dome:.1})));
   if(s.flour)on(.65,mix(Bt,b2,.55),()=>{const w=K.fab('cord','#c8923a',{cr:0});K.tube([[0,-.024,.003],[.002,.02,.005]],.0016,5,w,{n:3,ink:0});for(let i=0;i<4;i++)for(const m of[-1,1])K.at(m*.006,-.002+i*.0098,.005,()=>K.ball(.0048,w,{seg:7,lat:5,sy:1.7,ink:i%2}),0,0,-m*.5);K.at(.002,.040,.005,()=>K.ball(.0048,w,{seg:7,lat:5,sy:1.8}));},.35);
  },s.tall?{...SIT,rz:0}:SIT);}});
/* ================= pirate's hat ================= */
CLO.add({id:'pirate',n:"Pirate's hat",slot:'hat',cat:'hats',
 styles:[{id:'tricorne',n:'Classic',c:['#3a2a22','#d9b45a']},
  {id:'skull',n:'Skull',c:['#1f1d22','#f4eede','#c8322f'],skull:1,two:1},
  {id:'captain',n:'Red captain',c:['#8f2327','#e0b84a','#f4eede'],plume:1,k:'velvet'},
  {id:'navy',n:'Admiral',c:['#26345a','#e0b84a','#f4eede'],two:1,cock:1},
  {id:'old',n:'Weathered',c:['#6a5238','#a8865a','#d9b45a'],k:'leather',worn:1},
  {id:'sea',n:'Sea green',c:['#2f6a62','#c9a45a','#f2c8b0'],shell:1}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:s.worn?.6:.25,w:s.worn?.35:0}),br=K.fab('cord',c[1],{cr:0,sc:.8}),me=K.fab('metal',s.id==='old'?c[2]:'#e0b84a',{cr:0});
  K.hat(()=>{const p=crown(K,f,[[.182,.082],[.180,.140],[.165,.195],[.125,.232],[.065,.247],[0,.250]],{k:2,nu:40}),/* the brim folded up on its sides; the corners stick out */
    up=s.two?az=>Math.pow(ab(C(az)),.75):az=>{const d=wa(az*3)/3;/* corners at 0, ±120° */return Math.pow(ab(S(1.5*d)),.85);},
    P=(az,t,h=0)=>{const u=up(az),w=s.two?.150:.135,a=u*1.42*ss(0,.55,t)+.10*t,r0=.180,T=w*t*(s.two&&C(az)>0?1.25:1),fold=.020*u;/* out for a bit, then up */const o=fold*mn(1,t*4)+(T)*C(a)*(1-u*.35)+(1-u)*.030*t,y=.088+T*S(a)*.98+(1-u)*.022*t*t+(s.worn?.010*S(az*7)*t:0);const r=r0+o+h*u;return[S(az)*r,y+h*(1-u),C(az)*r*1.04];};
   K.sheet((u,v)=>P(u*TAU-PI,v),s.two?56:60,8,f,{closed:1,th:.006,from:q=>{const l=hyp(q[0],q[2]);return[q[0]*1.4,q[1]-.10,q[2]*1.4];},cr:60,uvs:(u,v)=>[(u*TAU-PI)*.2,v*.14]});
   const rim=[...Array(64)].map((_,i)=>P(i/64*TAU-PI,1));K.tube(rim,s.worn?.0036:.0058,6,s.worn?K.fab('leather',c[1],{cr:0}):br,{loop:1,n:80});if(s.plume||s.cock)K.tube([...Array(60)].map((_,i)=>P(i/60*TAU-PI,.86,.004)),.0026,5,br,{loop:1,n:72,ink:0});
   const on=(az,t,go,h=.004,rz=0)=>{const q=P(az,t,h),A=P(az-.05,t,h),B=P(az+.05,t,h),D=P(az,t+.05,h),E=P(az,t-.05,h),n1=v=>{const l=hyp(...v)||1;return v.map(x=>x/l);},X=n1(B.map((v,i)=>v-A[i])),Y=n1(D.map((v,i)=>v-E[i])),N=n1([X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]]);K.on({p:q,n:N,e1:X,e2:n1([N[1]*X[2]-N[2]*X[1],N[2]*X[0]-N[0]*X[2],N[0]*X[1]-N[1]*X[0]])},go,0,rz);};
   if(s.skull)on(0,.62,()=>{/* a grinning cartoon skull over crossed bones */const w=K.fab('felt',c[1],{cr:.1}),d=K.fab('felt',c[0],{cr:0}),r=K.fab('felt',c[2],{cr:0});for(const m of[-1,1])K.at(0,-.020,0,()=>{K.box(.118,.0125,.005,w,{ch:.002});for(const e of[-1,1])for(const g of[-1,1])K.at(e*.060,g*.0072,0,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0105,-.002],[.0105,.003]],10,w,{dome:.1})));},0,0,m*.42);
     K.at(0,.008,.004,()=>{const L=[...Array(26)].map((_,i)=>{const a=i/26*TAU;return[S(a)*.040*(C(a)<-.3?.90:1),C(a)*.036+.004];});K.cut(L,.008,w,{bev:.002});K.at(0,-.034,0,()=>K.cut([[-.024,.012],[.024,.012],[.021,-.012],[-.021,-.012]],.008,w,{bev:.002}));for(const m of[-1,1]){K.at(m*.0155,.003,.0045,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0115,0],[.0112,.001]],14,d,{dome:.05,ink:0,sz:1.2})));K.at(m*.0085,-.0375,.0045,()=>K.box(.0022,.015,.001,d,{ch:0,ink:0}));}K.at(0,-.0375,.0045,()=>K.box(.0022,.015,.001,d,{ch:0,ink:0}));K.at(0,-.0165,.0045,()=>K.cut([[0,.006],[.005,-.004],[-.005,-.004]],.001,d,{bev:0,ink:0}));/* a red scarf on its head */K.at(0,.026,.003,()=>K.cut([[-.036,-.004],[-.026,.012],[0,.0185],[.026,.012],[.036,-.004],[0,.004]],.0045,r,{bev:.001}));});});
   if(s.cock)on(0,.60,()=>{const w=K.fab('satin',c[2],{cr:.2}),n=K.fab('satin',c[0],{cr:.2});for(const[R,z,g]of[[.036,.002,w],[.025,.006,br],[.017,.008,n]])K.sheet((u,v)=>{const t=u*TAU,q=mix(.002,R,v);return[S(t)*q,C(t)*q,z+.0022*S(t*12)*v+.002*(1-v)];},48,1,g,{closed:1,th:.0012,inn:0,from:[0,0,-1]});K.at(0,0,.011,()=>K.ball(.0085,me,{seg:10,lat:5}));for(const x of[-.010,.010])K.tube([[x,-.010,.004],[x*1.3,-.050,.004],[x*.8,-.078,.003]],[.0044,.0016],5,br,{n:6,ref:[1,0,0],ink:0});});
   if(s.plume){/* a big white plume curling back over it */K.on(p.spot(1.25,.165,.052),()=>{feather(K,K.fab('feather',c[2],{cr:0}),.250,.080,{b:-.45,nv:16,z:-.2});K.at(.012,-.004,.004,()=>feather(K,K.fab('feather',K.shade(c[2],-.12),{cr:0}),.180,.062,{b:-.6,nv:12,z:-.2}));},0,-.85);on(1.05,.55,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[.019,0],[.0195,.003],[.014,.005]],18,me,{});K.lathe([[.011,.004],[.009,.008]],12,K.fab('patent','#2f8a5a',{cr:0}),{dome:.35});}),.006);}
   if(s.shell)on(.52,.50,()=>{/* a scallop and a starfish */const sh=K.fab('patent',c[2],{cr:0});K.sheet((u,v)=>{const a=(u-.5)*2.3,q=.004+.034*v*(1+.03*C(u*TAU*7));return[S(a)*q,C(a)*q-.012,.004+.009*S(PI*mn(1,v*.9))+.0020*C(u*TAU*7)*v];},42,4,sh,{th:.002,inn:0,from:[0,0,-1]});K.at(0,-.012,.004,()=>K.box(.016,.007,.006,sh,{ch:.002}));K.at(.052,-.008,.004,()=>K.cut([...Array(20)].map((_,i)=>{const a=i/20*TAU,k=Math.pow(ab(C(a*2.5)),2.2),q=.0105+.0135*k;return[S(a)*q,C(a)*q];}),.006,K.fab('fleece','#e8843a',{cr:0,sc:.6}),{bev:.002}),0,0,.4);});
   if(s.id==='tricorne')for(const a of[PI/3,-PI/3]){on(a,.55,()=>K.button({p:[0,0,0],n:[0,0,1],e1:[1,0,0],e2:[0,1,0]},{f:me,r:.0115,h:0,holes:0}),.004);on(a,.28,()=>K.box(.0045,.036,.002,br,{ch:.0006,ink:0}),.0035);}
   if(s.worn){on(PI/3,.55,()=>{K.tube([[-.018,.022,.002],[-.004,.004,.004],[.004,-.004,.004],[.018,-.022,.002]],.0032,5,K.fab('cord',c[1],{cr:0}),{n:8,ink:0});K.tube([[.018,.022,.002],[.004,.004,.006],[-.004,-.004,.006],[-.018,-.022,.002]],.0032,5,K.fab('cord',c[1],{cr:0}),{n:8,ink:0});for(const x of[-1,1])for(const y of[-1,1])K.at(x*.018,y*.022,.002,()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0055,.0022,me,{n:10,seg:5,ink:0})));});on(-PI/3,.6,()=>K.box(.030,.028,.003,K.fab('leather',c[1],{cr:.3}),{ch:.001}),.003,.2);}
  },{...SIT,rx:-.17});}});
/* ================= wizard's hat ================= */
CLO.add({id:'wizard',n:"Wizard's hat",slot:'hat',cat:'hats',
 styles:[{id:'blue',n:'Classic',c:['#2f3f86','#f0cc5a'],stars:1},
  {id:'witch',n:'Witch',c:['#25212c','#7a3f9a','#e0b84a'],buckle:1},
  {id:'moss',n:'Forest',c:['#5f7044','#4a3524','#d8402f'],moss:1,k:'suede'},
  {id:'grey',n:'Wanderer',c:['#7d8086','#55585e'],k:'tweed',wide:1},
  {id:'patch',n:'Patched',c:['#7a5a3a','#3f2f22','#c8782f','#5a7a8a'],patch:1},
  {id:'silk',n:'Stardust',c:['#4a2a6e','#c9b8e8','#f4e8b0'],k:'sequin',moon:1}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:.7}),bd=K.fab(s.moss?'leather':s.moon?'satin':'felt',c[1],{cr:.2}),W=s.wide?.140:.110,gold=K.fab(s.id==='blue'?'felt':'metal',s.id==='blue'?c[1]:c[2]||'#e0b84a',{cr:0});
  K.hat(()=>{const H=s.wide?.40:.46,P=[],n=20;for(let i=0;i<=n;i++){const t=i/n;P.push([.182*Math.pow(1-t,.86)+.004*(1-t)+(t>.98?0:.004)+.0055*S(t*24+1)*ss(.12,.3,t)*(1-t),.084+H*t]);}
   const lean=s.witch?1:1,p=crown(K,f,P,{k:1,nu:40,cr:70,mod:(q,az,v)=>{/* it bends back and to the side, with crooks */const k=Math.pow(v,1.9),b=.045*S(v*9)*v;return[q[0]*(1+.03*S(az*3+v*8)*v)+.130*k+b*.6,q[1]-.125*k*v-.015*S(v*11)*v,q[2]-.150*k-b*.5];}});
   const br=brim(K,f,{w:az=>W*(1+.06*S(az*3+1)),nu:60,nv:7,y:(az,t)=>.026*S(az*2+.6)*t*t+.010*S(az*5)*t*t-(s.wide?.05*mx(0,-C(az)):.0)*t+.012*C(az)*t});edge(K,s.moon||s.id==='blue'?K.fab('cord',c[1],{cr:0}):f,br,{n:64,r:s.moon||s.id==='blue'?.0042:[.0036,.0046]});
   if(s.moss)K.tube([...Array(56)].map((_,i)=>p.at(i/56*TAU,.104+.005*S(i/56*TAU*9),.004)),.0050,5,K.fab('cord','#6a5030',{cr:0}),{loop:1,n:80});else ribbon(K,bd,p,.088,s.buckle?.134:.118,{h:.003});
   if(s.buckle)K.on(p.spot(0,.112,.004),()=>{for(const[x,y,a,b]of[[0,.026,.064,.008],[0,-.026,.064,.008],[.028,0,.008,.060],[-.028,0,.008,.060]])K.at(x,y,0,()=>K.box(a,b,.007,gold,{ch:.0018}));K.at(.004,0,.002,()=>K.box(.050,.005,.005,gold,{ch:.001,ink:0}));});
   const star=(r,q=.42,k=5)=>[...Array(k*2)].map((_,i)=>{const a=i/k/2*TAU,e=i%2?r*q:r;return[S(a)*e,C(a)*e];}),moonP=(r)=>{const L=[];for(let i=0;i<=11;i++){const a=.6+i/11*(TAU-1.2);L.push([C(a)*r,S(a)*r]);}for(let i=11;i>=0;i--){const a=.78+i/11*(TAU-1.56);L.push([C(a)*r*.76+r*.30,S(a)*r*.80]);}return L;};
   if(s.stars){K.on(p.spot(.12,.205,.0015),()=>K.cut(moonP(.034),.005,gold,{bev:.0010}),0,.25);for(const[a,y,r]of[[.85,.170,.022],[-.75,.180,.020],[.62,.275,.018],[-.45,.290,.014],[1.75,.200,.024],[2.6,.160,.020],[-1.7,.210,.024],[-2.5,.160,.019],[2.35,.270,.018],[3.5,.225,.024],[-1.1,.330,.014],[1.3,.330,.014]])K.on(p.spot(a,y,.0015),()=>K.cut(star(r),.004,gold,{bev:0}),0,a*3);}
   if(s.moon){const y=K.fab('metal',c[2],{cr:0});K.on(p.spot(0,.150,.004),()=>K.cut(moonP(.036),.007,y,{bev:.002}),0,PI/2);const t=p(.5,.985);K.sway(.8,()=>K.at(t[0]+.006,t[1]-.030,t[2]-.004,()=>{K.tube([[0,.034,0],[.004,.018,0],[0,.004,0]],.0012,4,y,{n:4,ink:0});K.at(0,-.014,0,()=>K.cut(star(.022),.006,y,{bev:.0016}));}));}
   if(s.moss){/* toadstools, a snail's shell and leaves on the brim */K.on(p.spot(.78,.108,.010),()=>{const w=K.fab('felt','#f4ead2',{cr:.1}),r=K.fab('patent',c[2],{cr:0});for(const[x,h,q]of[[0,.052,.027],[.030,.034,.019],[-.026,.026,.015]]){K.lathe([[q*.30,-.014],[q*.24,h*.5],[q*.28,h]],9,w,{sx:1});K.at(x,0,0,()=>{});K.at(0,0,0,()=>0);}},0,-.05);
    const w=K.fab('felt','#f4ead2',{cr:.1}),r=K.fab('patent',c[2],{cr:0});for(const[a,t,h,q]of[[.62,.30,.060,.030],[.88,.42,.040,.021],[.42,.44,.030,.017]]){const b=br(a,t,.0);K.at(...b,()=>{K.lathe([[q*.36,-.004],[q*.24,h*.5],[q*.28,h]],9,w,{});K.at(0,h-.004,0,()=>{K.lathe([[q*.25,.003],[q*.95,-.001],[q,.004],[q*.86,q*.42],[q*.5,q*.72],[.001,q*.80]],16,r,{cap:0,cr:60});for(let i=0;i<6;i++){const z=i/6*TAU+a,e=i%2?.45:.80;K.at(S(z)*q*e,q*(i%2?.73:.46),C(z)*q*e,()=>K.ball(q*.13,w,{seg:7,lat:4,ink:0}));}});},.08,0,-.10+a*.1);}
    const g=K.fab('felt','#6f9a4a',{cr:.2});for(const[a,l]of[[1.05,.05],[1.25,.04],[.20,.045],[-.02,.034]]){const b=br(a,.06,.004);K.at(...b,()=>K.sheet((u,v)=>{const w=l*.55*S(PI*mn(1,.06+v*.94));return[(u-.5)*w,l*v*.8,.012*v+l*.6*v*v*.6];},3,5,g,{from:[0,l,-.0],th:.0016}),0,a,0);}}
   if(s.patch){K.stc='#e8dcc0';for(const[a,y,w,cc,r]of[[.45,.200,.034,c[2],.2],[-.9,.165,.028,c[3],-.3],[2.6,.190,.036,c[2],.1]]){const g=K.fab('flannel',cc,{pat:'gingham',s:.018,c2:'#f0e4c8',cr:.2});K.sheet((u,v)=>p.at(a+(u-.5)*w*2/.14+(v-.5)*r*.3,y+(v-.5)*w*1.8+(u-.5)*r*w,.0032),5,4,g,{th:.003,inn:0,from:[0,.15,-.02],uvs:(u,v)=>[u*w*2,v*w*2]});for(let i=0;i<8;i++){const e=i/2,k=e|0,t=(e-k)*.9+.25,[u,v]=[[t,0],[1,t],[1-t,1],[0,1-t]][k],Q=(z)=>p.at(a+((u-.5)*z)*w*2/.14+((v-.5)*z)*r*.3,y+((v-.5)*z)*w*1.8+((u-.5)*z)*r*w,.0046);K.tube([Q(.80),Q(1.24)],.0014,4,K.fab('cord','#e8dcc0',{cr:0}),{n:1,ink:0});}}}
  },{...SIT,rx:-.17});}});
/* ================= crown ================= */
CLO.add({id:'crown',n:'Crown',slot:'hat',cat:'hats',
 styles:[{id:'gold',n:'Classic',c:['#e8b83a','#c8202a','#2f6fb8']},
  {id:'king',n:'King',c:['#e8b83a','#8f1f2f','#fbf6ea'],king:1},
  {id:'tiara',n:'Tiara',c:['#dfe4ea','#8fd0e8','#f4b8d0'],tiara:1},
  {id:'paper',n:'Paper',c:['#f2c84a','#d8402f','#3f8a5a'],paper:1},
  {id:'ice',n:'Ice',c:['#bfe6f4','#ffffff','#8fc0e0'],ice:1},
  {id:'twig',n:'Antlers and leaves',c:['#7a5a3a','#6f9a4a','#c8322f'],twig:1}],
 draw(K,s,c){const g=K.fab(s.paper?'felt':s.ice?'patent':'metal',c[0],{cr:0}),gem=q=>K.fab('patent',q,{cr:0});
  K.hat(()=>{const r=.176,y0=.098;if(s.tiara){/* a silver arch with drops */const A=(a,h)=>{const e=a/1.35,q=.196;return[S(a)*q,.112+h-.03*e*e*0,C(a)*q*1.02];};K.tube([...Array(25)].map((_,i)=>{const a=(i/24-.5)*3.1;return[S(a)*.191,.100-.010*(1-C(a)),C(a)*.191*1.03];}),.0050,7,g,{n:34});
     for(let i=-4;i<=4;i++){const a=i*.26,h=.105*Math.exp(-i*i*.075)+(i%2?-.012:0)*1,q=.191,b=.098;K.tube([[S(a-.12)*q,b,C(a-.12)*q*1.03],[S(a-.07)*q,b+h*.55,C(a-.07)*q*1.02],[S(a)*q*.99,b+h,C(a)*q*1.0],[S(a+.07)*q,b+h*.55,C(a+.07)*q*1.02],[S(a+.12)*q,b,C(a+.12)*q*1.03]],.0030,5,g,{n:14});const R=i%2?.0072:.0092;K.at(S(a)*q,b+h*.52,C(a)*q*1.02,()=>K.ball(R,gem(i%2?c[2]:c[1]),{seg:10,lat:6,sy:1.35}));K.at(S(a)*q*.99,b+h+.005,C(a)*q,()=>K.ball(.0060,gem('#ffffff'),{seg:8,lat:5}));}
     return;}
   if(s.twig){let k=3;const rn=()=>(k=k*16807%2147483647)/2147483647,w=K.fab('wood',c[0],{cr:0}),lf=K.fab('felt',c[1],{cr:.2}),l2=K.fab('felt',K.shade(c[1],-.25),{cr:.2});for(const e of[0,1,2])K.tube([...Array(30)].map((_,i)=>{const a=i/30*TAU,q=.190+.007*S(a*5+e*2.1);return[S(a)*q,.102+.009*C(a*5+e*2.1),C(a)*q*1.04];}),.0055,5,w,{loop:1,n:50});
     for(const m of[-1,1]){const B=(P,r0)=>K.tube(P.map(q=>[m*q[0],q[1],q[2]]),t=>r0*(1-.72*t),7,w,{n:10});B([[.110,.150,.03],[.165,.225,.02],[.185,.300,-.01],[.165,.375,-.02]],.0120);B([[.150,.205,.02],[.215,.245,.03],[.250,.300,.03]],.0085);B([[.183,.290,-.005],[.225,.330,.02],[.235,.375,.03]],.0070);B([[.122,.165,.03],[.130,.205,.075],[.120,.245,.085]],.0070);}
     for(let i=0;i<17;i++){const a=i/17*TAU+rn()*.2,l=.050+.016*rn(),q=.198;K.at(S(a)*q,.104+.006*(rn()-.5),C(a)*q*1.04,()=>K.sheet((u,v)=>{const w=l*.5*S(PI*mn(1,.07+v*.93));return[(u-.5)*w,l*v*(.45+.4*rn()*0),.010*v+l*.5*v-ab(u-.5)*.010];},2,4,i%2?lf:l2,{from:[0,l,-.05],th:.0016,inn:0}),0,a,(rn()-.5)*2.0);}
     for(const a of[.35,.55,-.5,2.2,-2.0])K.at(S(a)*.203,.106,C(a)*.203*1.04,()=>K.ball(.0095,gem(c[2]),{seg:10,lat:6}));return;}
   if(s.ice){for(let i=0;i<13;i++){const a=i/13*TAU,k=mx(0,C(a)),h=.085+.070*k+(i%2?-.030:.012),q=.182;K.at(S(a)*q,.092,C(a)*q*1.04,()=>K.at(0,0,0,()=>{K.lathe([[.012,-.012],[.021,h*.42],[.014,h*.80],[.0008,h]],5,i%3===1?gem(c[2]):g,{cap:0,cr:10,sz:.72});},.16+.06*S(i*3),a,.10*S(i*5)));}K.tube([...Array(40)].map((_,i)=>[S(i/40*TAU)*.187,.094+.004*S(i*1.9),C(i/40*TAU)*.187*1.04]),t=>.0105+.002*S(t*70),5,K.fab('patent',c[1],{cr:0}),{loop:1,n:52,cr:14});for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;K.at(S(a)*.196,.100,C(a)*.196*1.04,()=>K.ball(.0068,gem(c[1]),{seg:5,lat:3,ink:0}));}return;}
   /* a band with points, flaring outwards */const n=s.paper?7:s.king?8:7,pk=s.paper?.105:.110,b=.044,top=a=>{const x=((a/TAU*n+.5)%1+1)%1,t=1-ab(x-.5)*2;return b+pk*(s.king?.35*S(PI*t)+.15*t:Math.pow(t,s.paper?1:1.25));},q=(a,v,h=0)=>{const y=top(a)*v,z=r+.006+y*.17+h;return[S(a)*z,y0-.010+y,C(a)*z*1.04];};
   K.sheet((u,v)=>q(u*TAU-PI,v),n*12,6,g,{closed:1,th:.0055,cr:28,from:[0,.1,0],uvs:(u,v)=>[(u*TAU-PI)*.19,v*.12]});
   if(s.paper){/* felt pen: hearts, dots and a zigzag; a strip of tape behind */const r1=K.fab('smooth',c[1],{cr:0}),r2=K.fab('smooth',c[2],{cr:0}),on=(a,y,go,rz=0)=>{const v=y/top(a),A=q(a,v,.0012);K.on({p:A,n:[S(a)*.985,-.17,C(a)*.985],e1:[C(a),0,-S(a)],e2:[S(a)*.17,.985,C(a)*.17]},go,0,rz);};for(let i=0;i<n;i++){const a=i/n*TAU;on(a,.076,()=>{if(i%2)K.along([0,0,0],[0,0,1],()=>K.lathe([[.0125,0],[.0120,.001]],14,r2,{dome:.04,ink:0}));else K.cut([...Array(18)].map((_,j)=>{const t=j/18*TAU;return[.0155*Math.pow(S(t),3),.0009*(13*C(t)-5*C(2*t)-2*C(3*t)-C(4*t))*1.05];}),.0014,r1,{bev:0,ink:0});},.1*S(i*4));}
     K.tube([...Array(n*8)].map((_,i)=>{const a=i/(n*8)*TAU;return q(a,(.022+(i%2?.010:-.004))/top(a),.0016);}),[.0008,.0026],4,r1,{loop:1,n:n*16,ten:.01,ink:0,ref:[0,0,1]});on(PI,.018,()=>K.box(.030,.050,.002,K.fab('smooth','#f4efd8',{cr:0}),{ch:.0004}),.12);return;}
   for(const y of[.004,.040])K.tube([...Array(44)].map((_,i)=>{const a=i/44*TAU;return q(a,y/top(a),.001);}),.0050,6,g,{loop:1,n:52});for(let i=0;i<n;i++){const a=i/n*TAU,e=q(a,1);K.at(e[0],e[1]+.004,e[2],()=>K.ball(s.king?.0125:.0110,s.king?gem(c[2]):g,{seg:12,lat:7}));}
   for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,A=q(a,.022/top(a),.003);K.at(...A,()=>K.along([0,0,0],[S(a),0,C(a)],()=>{if(i%2)K.lathe([[.0068,-.002],[.0062,.003]],10,gem('#fbf6ea'),{dome:.5,ink:0});else{K.lathe([[.0150,-.002],[.0150,.0020],[.0125,.0035]],14,g,{cap:0,ink:0});K.lathe([[.0125,.001],[.0100,.0060],[.006,.0075]],8,gem(i%4?c[1]:s.king?c[1]:c[2]),{cr:15,dome:.1});}}));}
   if(s.king){/* ermine below, red velvet and two arches with an orb */const er=K.fab('fur',c[2],{cr:0});K.tube([...Array(40)].map((_,i)=>{const a=i/40*TAU;return[S(a)*.193,.084,C(a)*.193*1.04];}),t=>.021+.0015*S(t*88),8,er,{loop:1,n:56});for(let i=0;i<16;i++){const a=i/16*TAU;K.at(S(a)*.2135,.084+(i%2?.007:-.006),C(a)*.2135*1.04,()=>K.box(.0055,.0135,.003,K.fab('felt','#26222a',{cr:0}),{ch:.0012,ink:0}),0,a,0);}
     crown(K,K.fab('velvet',c[1],{cr:.4}),[[.172,.090],[.186,.140],[.182,.190],[.150,.228],[.09,.244],[0,.240]],{k:2,nu:40,mod:(z,a)=>[z[0]*(1+.03*C(a*4)),z[1],z[2]*(1+.03*C(a*4))]});for(const a of[PI/4,PI*3/4]){const P=[];for(let i=0;i<=14;i++){const t=-PI/2+i/14*PI,x=S(t)*.197,y=.118+.150*Math.pow(C(t),.62);P.push([S(a)*x,y,C(a)*x*1.02]);}K.tube(P,[.0055,.0088],6,g,{n:26,ref:[C(a),0,-S(a)]});for(const i of[2,3,4,5,9,10,11,12]){const w=P[i];K.at(w[0]*1.035,w[1]+.005,w[2]*1.035,()=>K.ball(.0056,gem('#fbf6ea'),{seg:7,lat:4,ink:0}));}}K.at(0,.284,0,()=>{K.ball(.0215,g,{seg:14,lat:8});K.ring(.0217,.0026,gem(c[1]),{n:18,seg:5,ink:0});K.at(0,.028,0,()=>K.cut([...Array(10)].map((_,i)=>{const a=i/10*TAU,e=i%2?.0065:.015;return[S(a)*e,C(a)*e];}),.006,g,{bev:.0015}));});}
  },{...SIT,rx:s.tiara?-.10:-.18,rz:s.id==='gold'||s.paper?-.07:0});}});
/* ================= flower wreath ================= */
CLO.add({id:'wreath',n:'Flower wreath',slot:'hat',cat:'hats',
 styles:[{id:'daisy',n:'Daisies',c:['#fbf7ea','#f0b83a','#5f8a4a']},
  {id:'rose',n:'Roses',c:['#e07a94','#fbe6dc','#4d7a45'],rose:1},
  {id:'meadow',n:'Meadow',c:['#d8482f','#4f74b8','#f0c23a','#6f9a4a'],mix:1},
  {id:'autumn',n:'Autumn leaves',c:['#c8562a','#e0a03a','#8a3a2a'],leaf:1},
  {id:'laurel',n:'Laurel',c:['#5f8a4f','#d9b45a'],laurel:1},
  {id:'pine',n:'Winter',c:['#2f5f45','#c8202a','#f4eede'],pine:1}],
 draw(K,s,c){let k=11;const rn=()=>(k=k*16807%2147483647)/2147483647,gc=s.rose?c[2]:s.mix?c[3]:s.leaf?'#6a4a30':s.laurel||s.pine?c[0]:c[2],lf=K.fab('felt',gc,{cr:.2}),l2=K.fab('felt',K.shade(gc,-.22),{cr:.2}),tw=K.fab('wood','#6a5030',{cr:0});
  K.hat(()=>{const R=.192,ring=(a,h=0,y=0)=>[S(a)*(R+h),.106+y,C(a)*(R+h)*1.04],at=(a,h,y,go,tilt=0,rz=0)=>K.at(...ring(a,h,y),()=>K.at(0,0,0,go,-tilt,0,rz),0,a,0),leaf=(l,w,ff)=>K.sheet((u,v)=>{const W=l*w*S(PI*mn(1,.05+v*.95));return[(u-.5)*W,l*v,l*.16*S(PI*v)-ab(u-.5)*l*.16];},2,5,ff,{from:[0,l*.5,-1],th:.0016,inn:0});
   for(const e of[0,1])K.tube([...Array(30)].map((_,i)=>{const a=i/30*TAU;return ring(a,.005*S(a*7+e*PI)-.002,.006*C(a*7+e*PI));}),.0058,5,s.pine||s.laurel?l2:tw,{loop:1,n:52,ink:e?0:1});
   if(s.laurel){for(const m of[-1,1])for(let i=0;i<11;i++){const a=m*(PI-.12-i*.262);at(a,.006,.0,()=>{for(const e of[1,-1])K.at(0,0,0,()=>leaf(.060-.0012*i,.42,i%2?lf:l2),e>0?-.35:.30,0,-m*(1.05*e+(e>0?0:PI*.0))+(e<0?m*0:0));},0,0);if(i%3===1)at(a,.012,.004,()=>K.ball(.0062,K.fab('metal',c[1],{cr:0}),{seg:8,lat:5}));}at(PI,.012,0,()=>bow(K,K.fab('satin',c[1],{cr:.2}),{w:.036,h:.026,d:.012,tails:[.085,.026],sw:.6}));return;}
   if(s.leaf){/* maple and oak leaves, acorns */const L=c.map(q=>K.fab('felt',q,{cr:.3})),mp=(l)=>{const P=[],T=[[0,1],[.12,.70],[.42,.80],[.34,.52],[.62,.50],[.46,.28],[.52,.10],[.10,.12]];for(const[x,y]of T)P.push([x*l,y*l]);for(const[x,y]of[...T].reverse())if(x>0)P.push([-x*l,y*l]);return P;};for(let i=0;i<17;i++){const a=i/17*TAU+.1*rn(),l=.062+.022*rn();at(a,.006+.004*(i%2),-.012,()=>K.cut(mp(l),.0024,L[i%3],{bev:0}),.15+.35*rn(),(rn()-.5)*1.9);}
     for(const a of[.38,.62,-.75,2.1,-2.3])at(a,.020,.002,()=>{K.lathe([[.001,-.020],[.0065,-.014],[.0092,-.002],[.0090,.004]],10,K.fab('patent','#b07a3a',{cr:0}),{cap:0});K.lathe([[.0095,.001],[.0118,.004],[.0088,.010],[.0022,.012],[.0018,.019]],10,K.fab('rib','#6a4a2c',{cr:0}),{});},0,.4);return;}
   if(s.pine){const n2=K.fab('smooth',c[0],{cr:0}),n3=K.fab('smooth',K.shade(c[0],.18),{cr:0}),V=[];for(let i=0;i<120;i++){const a=i/120*TAU+rn()*.04,b=rn()*TAU,l=.026+.016*rn(),q=ring(a,0,0),h=[S(a)*C(b)*l+C(a)*l*.5,S(b)*l,C(a)*C(b)*l-S(a)*l*.5];if(S(a)*h[0]+C(a)*h[2]<-.005)continue;K.tube([q,q.map((v,j)=>v+h[j])],t=>.0026*(1-.55*t),3,i%2?n2:n3,{n:1,cap:0,ink:i%3?0:1});}
     for(let i=0;i<7;i++){const a=i/7*TAU+.35;at(a,.018,0,()=>{for(const[x,y]of[[-.010,0],[.010,.003],[0,-.012]])K.at(x,y,.004,()=>K.ball(.0095,K.fab('patent',c[1],{cr:0}),{seg:9,lat:6}));});}for(const a of[.02,-.45,2.4]){at(a,.018,.004,()=>{const w=K.fab('wood','#7a5232',{cr:0});for(let j=0;j<4;j++)K.lathe([[.006,-.020+j*.010],[.0155-.0025*j,-.018+j*.010],[.005,-.008+j*.010]],9,w,{cap:0,ink:j===1?1:0});},.5);}return;}
   for(let i=0;i<(s.rose?20:22);i++){const a=i/(s.rose?20:22)*TAU+.1*rn();at(a,.004,-.004,()=>leaf(.046+.014*rn(),.46,i%2?lf:l2),.30+.4*rn(),(rn()-.5)*2.6);}
   if(s.rose){for(let i=0;i<9;i++){const a=i/9*TAU;at(a,.006,.004*S(i*2.2),()=>i%2?rose(K,c[1],.021):rose(K,c[0],.030),.12);}return;}
   const N=s.mix?11:11;for(let i=0;i<N;i++){const a=i/N*TAU,t=.15+.1*S(i*3);if(s.mix)at(a,.008,.006*S(i*2.4),()=>{const j=i%3;j===0?daisy(K,.034,c[0],'#2a2020',5,{w:3.8}):j===1?daisy(K,.026,c[1],'#f4e6b0',9,{w:2.4,ink:0}):daisy(K,.029,c[2],'#a8601f',10,{w:2.9,ink:0});},t,i);else at(a,.008,.005*S(i*2.4),()=>daisy(K,i%2?.033:.026,c[0],c[1],i%2?9:8,{ink:i%2?1:0}),t,i);}
  },{...SIT,rx:-.22});}});
/* ================= hard hat ================= */
CLO.add({id:'hardhat',n:'Hard hat',slot:'hat',cat:'hats',
 styles:[{id:'yellow',n:'Classic',c:['#f2bc2a','#2a2a30']},
  {id:'miner',n:'Miner',c:['#c8542a','#3a2c24','#f4e6b0'],lamp:1},
  {id:'fire',n:'Firefighter',c:['#b8242a','#e0b84a','#fbf4e4'],fire:1},
  {id:'dive',n:'Explorer',c:['#e4d6b0','#7a5a34'],pith:1,k:'canvas'},
  {id:'race',n:'Racing',c:['#f4efe2','#2f5f96','#d8322c'],race:1},
  {id:'melon',n:'Melon',c:['#3f7a3f','#a8c86a','#e8485a'],melon:1}],
 draw(K,s,c){const f=K.fab(s.k||'patent',c[0],{cr:0,...(s.melon?{pat:'zebra',c2:c[1],s:.052,k:.42,a:PI/2}:{})}),dk=K.fab('leather',s.fire||s.melon?'#2a2422':c[1],{cr:0}),me=K.fab('metal','#d9dde2',{cr:0}),br=K.fab('metal','#e0b84a',{cr:0});
  K.hat(()=>{const p=crown(K,f,s.fire?[[.188,.084],[.194,.130],[.188,.185],[.165,.235],[.118,.270],[.055,.286],[0,.289]]:[[.190,.080],[.199,.120],[.197,.165],[.176,.210],[.130,.243],[.065,.260],[0,.263]],{k:2,nu:48,cr:60,...(s.melon?{}:{})});
   if(s.race){/* stripes, a big number plate without a number: a star; goggles above */for(const x of[-.020,.020])K.sheet((u,v)=>{const t=mix(-1.25,1.25,v)+PI/2,y=S(t)*1,z=C(t),X=x+(u-.5)*.022;let a=.2,b=.4;for(let i=0;i<14;i++){const m=(a+b)/2,Q=[X,y*m,-z*m],l=hyp(Q[0],Q[2]);const w=p.at(Math.atan2(Q[0],Q[2]),mn(.262,mx(.081,Q[1])));(Q[1]<.262&&l<hyp(w[0],w[2]))?a=m:b=m;}return[X,y*b+.0012,-z*b*1.002];},2,18,K.fab('patent',c[1],{cr:0}),{th:.001,inn:0,ink:0,from:[0,0,0]});
     K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,.088,.001)),.0060,6,dk,{loop:1,n:48});goggles(K,{p,y:.142,st:dk,me,gl:K.fab('glass','#4f7f96',{cr:1}),h:.003,r:.034,dx:.25});for(const m of[-1,1])K.on(p.spot(m*PI/2,.150,.0012),()=>{K.along([0,0,0],[0,0,1],()=>K.lathe([[.036,0],[.035,.002]],24,K.fab('smooth',c[2],{cr:0}),{dome:.02,ink:0}));K.at(0,0,.003,()=>K.cut([...Array(10)].map((_,i)=>{const a=i/10*TAU,q=i%2?.011:.026;return[S(a)*q,C(a)*q];}),.002,K.fab('smooth','#fbf6ea',{cr:0}),{bev:0,ink:0}));});}
   else if(s.pith||s.fire){const b=brim(K,f,{r:.186,y0:s.fire?.088:.084,w:az=>s.fire?.045+.10*Math.pow(mx(0,-C(az)),2)+.012*mx(0,C(az)):.066+.022*mx(0,-C(az))+.010*mx(0,C(az)),nv:5,nu:52,y:(az,t)=>s.fire?-.040*Math.pow(mx(0,-C(az)),2)*t+.022*S(az)*S(az)*t*t:-(.040-.018*mx(0,C(az)))*Math.pow(t,1.1)});edge(K,f,b,{r:s.fire?[.0046,.0062]:.0046});
     if(s.fire){for(let i=0;i<8;i++){const a=i/8*TAU;upline(K,f,p,a,.05,.93,.0060,.0010,{seg:5});}/* the comb and the badge */K.sheet((u,v)=>{const t=mix(-.95,1.02,v),z=t*.150,y=.284-.36*z*z*4*.55;return[(u-.5)*.016,y+.030*Math.pow(S(PI*(u)),.8)*S(PI*mn(1,.10+v*.85)),z];},4,14,f,{from:[0,.1,0],th:.003,inn:0});
       K.on(p.spot(0,.150,.004),()=>{const S1=[[-.036,.036],[-.018,.046],[0,.040],[.018,.046],[.036,.036],[.034,-.006],[.020,-.030],[0,-.042],[-.020,-.030],[-.034,-.006]];K.cut(S1,.009,br,{bev:.002});K.at(0,0,.0052,()=>K.cut(S1.map(([x,y])=>[x*.82,y*.82]),.002,K.fab('patent',c[0],{cr:0}),{bev:0,ink:0}));K.at(0,.002,.0066,()=>{/* a flame */K.cut([[0,.026],[.007,.012],[.013,.016],[.016,-.002],[.010,-.019],[0,-.024],[-.010,-.019],[-.016,-.004],[-.010,.006],[-.006,.002],[-.005,.014]],.002,K.fab('smooth',c[1],{cr:0}),{bev:0,ink:0});K.at(0,-.010,.0014,()=>K.cut([[0,.014],[.006,.0],[.004,-.010],[-.004,-.010],[-.006,0]],.001,K.fab('smooth',c[2],{cr:0}),{bev:0,ink:0}));});});}
     else{ribbon(K,K.fab('canvas',K.shade(c[0],-.14),{cr:.5}),p,.090,.128,{h:.005});for(const y of[.100,.109,.118])K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,y,.0052)),.0010,3,K.fab('seam',K.shade(c[0],-.45),{cr:0}),{loop:1,n:44,ink:0});for(let i=0;i<4;i++)upline(K,K.fab('stitch',c[1],{s:.008,cr:0}),p,PI/4+i*PI/2,.25,.97,.0009);const t=p(.5,1);K.at(t[0],t[1],t[2],()=>K.lathe([[.021,-.004],[.022,.004],[.013,.010],[.010,.014]],14,f,{dome:.2}));for(const m of[-1,1])for(const e of[-.09,.09])K.on(p.spot(m*PI/2+e,.165,.0006),()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0055,.0020,br,{n:12,seg:5,ink:0})));
       K.tube([...Array(17)].map((_,i)=>{const a=(i/16-.5)*3.1;return b(a,.50,.004+.004*C(a));}),[.0014,.0052],6,dk,{n:26,ref:[0,0,1]});}}
   else{/* a small peak, ribs over the top */visor(K,f,{a:.98,w:.062,y0:.088,r:.190,dr:.010,ar:.020,th:.007,nv:4});K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,.086,.001)),s.melon?.0044:.0060,6,s.melon?K.fab('patent',c[1],{cr:0}):f,{loop:1,n:48});
     if(!s.melon)for(const x of[-.052,0,.052]){const L=[];for(let i=0;i<=16;i++){const t=(i/16-.5)*2.15,rr=x?.232:.262,y=C(t)*rr,z=S(t)*rr;let a=.5,b=1.2;for(let j=0;j<12;j++){const m=(a+b)/2,Y=y*m,w=p.at(Math.atan2(x,z*m),mn(.2625,mx(.081,Y)));Y<.2625&&hyp(x,z*m)<hyp(w[0],w[2])?a=m:b=m;}L.push([x,y*b+.001,z*b]);}K.tube(L,x?[.0075,.0042]:[.0125,.0062],6,f,{n:20,ref:[1,0,0],sq:2.6});}
     else{/* a bite of red inside and a stalk */const t=p(.5,1);K.tube([[t[0],t[1]-.004,t[2]],[t[0]+.004,t[1]+.020,t[2]],[t[0]+.022,t[1]+.032,t[2]+.006],[t[0]+.030,t[1]+.022,t[2]+.012]],q=>.0068*(1-.45*q),7,K.fab('wood','#7a8a4a',{cr:0}),{n:12});K.on(p.spot(.62,.196,.0010),()=>{K.sheet((u,v)=>{const a=u*TAU,q=.036*v*(1+.10*S(a*4+1));return[S(a)*q,C(a)*q,.0016];},26,2,K.fab('patent',c[2],{cr:0}),{closed:1,th:.0008,inn:0,from:[0,0,-1]});for(const[x,y]of[[-.012,.010],[.010,.014],[.015,-.008],[-.006,-.016],[0,0]])K.at(x,y,.003,()=>K.ball(.0030,K.fab('smooth','#241a16',{cr:0}),{seg:6,lat:4,sy:1.7,ink:0}));});}
     if(s.lamp)K.on(p.spot(0,.168,.004),()=>{K.at(0,0,.004,()=>K.box(.050,.046,.010,dk,{ch:.002}));K.along([0,0,.008],[0,0,1],()=>{K.lathe([[.020,0],[.026,.010],[.030,.024],[.028,.027],[.025,.026]],20,br,{cap:0,cr:34});K.lathe([[.025,.024],[.024,.0255]],18,K.fab('glow',c[2],{cr:0}),{dome:.35,ink:0});});K.at(0,-.026,.010,()=>K.box(.008,.012,.010,br,{ch:.0016}));K.tube([[.022,0,.006],[.060,.010,-.004],[.110,.006,-.045]],.0038,5,K.fab('rubber','#26242a',{cr:0}),{n:8});});
     if(s.id==='yellow')for(const m of[-1,1])K.on(p.spot(m*PI/2,.110,.002),()=>K.box(.030,.018,.006,dk,{ch:.0016}));}
  },{...SIT,rx:-.19});}});
/* ================= captain's cap ================= */
CLO.add({id:'captain',n:"Captain's cap",slot:'hat',cat:'hats',
 styles:[{id:'white',n:'Classic',c:['#fbf8f0','#22263a','#e0b84a']},
  {id:'navy',n:'Navy blue',c:['#2a3558','#1d2238','#e0b84a']},
  {id:'sailor',n:'Sailor',c:['#fbf8f0','#2f4a86','#c8322f'],sail:1},
  {id:'post',n:'Postman',c:['#3f5f8a','#23304a','#d9dde2'],env:1},
  {id:'train',n:'Conductor',c:['#a8322c','#26222a','#e0b84a'],flat:1},
  {id:'bell',n:'Bellhop',c:['#b8242f','#7a1520','#e8c050'],bell:1}],
 draw(K,s,c){const f=K.fab(s.bell?'felt':'cotton',c[0],{cr:.25}),bd=K.fab(s.sail?'cotton':'twill',c[1],{cr:0}),go=K.fab('metal',c[2],{cr:0}),cd=K.fab('cord',c[2],{cr:0}),pt=K.fab('patent',s.sail||s.bell?c[1]:'#1d1b20',{cr:0});
  const anchor=(k,ff)=>{K.tube([[0,.020*k,0],[0,-.018*k,0]],.0026*k,6,ff,{n:1,ink:0});K.at(0,.023*k,0,()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0052*k,.0018*k,ff,{n:12,seg:5,ink:0})));K.at(0,.011*k,0,()=>K.box(.022*k,.0042*k,.0042*k,ff,{ch:.001,ink:0}));K.tube([[-.020*k,-.004*k,0],[-.012*k,-.017*k,0],[0,-.021*k,0],[.012*k,-.017*k,0],[.020*k,-.004*k,0]],t=>.0030*k*(.7+.6*S(PI*t)),6,ff,{n:12});};
  K.hat(()=>{if(s.bell){/* a pillbox with gold braid and a chin strap */const p=crown(K,f,[[.168,.108],[.170,.150],[.168,.205],[.164,.228,1],[.155,.234],[.08,.236],[0,.236]],{k:2,nu:44});for(const y of[.114,.126,.222])K.tube([...Array(44)].map((_,i)=>p.at(i/44*TAU,y,.001)),.0046,6,cd,{loop:1,n:52});for(let i=0;i<9;i++)K.on(p.spot((i/9-.5)*1.7,.170,.001),()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.0105,0],[.0108,.003],[.0075,.0068]],12,go,{dome:.3})));K.at(0,.238,0,()=>K.lathe([[.012,-.002],[.013,.004],[.008,.009]],14,go,{dome:.3}));K.tube([[-.172,.105,.02],[-.205,.0,.040],[-.170,-.112,.062],[-.09,-.185,.085],[0,-.203,.098],[.09,-.185,.085],[.170,-.112,.062],[.205,.0,.040],[.172,.105,.02]],[.0014,.0062],6,K.fab('leather',c[1],{cr:0}),{n:32,ref:[0,0,1],sq:3});return;}
   if(s.sail){/* the round white sailor's cap with the turned-up brim */const p=crown(K,f,[[.180,.080],[.186,.130],[.182,.180],[.150,.216],[.09,.233],[0,.238]],{k:2,nu:44});K.sheet((u,v)=>{const a=u*TAU-PI,y=.082+.072*v+.004*S(a*3)*v,q=.194+.018*v+.004*S(PI*v);return[S(a)*q,y,C(a)*q*1.04];},48,5,f,{closed:1,th:.006,from:[0,.1,0]});const st=K.fab('stitch',c[1],{s:.009,cr:0});for(const v of[.12,.30,.48,.66,.84])K.tube([...Array(44)].map((_,i)=>{const a=i/44*TAU,y=.082+.072*v+.004*S(a*3)*v,q=.1948+.018*v+.004*S(PI*v);return[S(a)*q,y,C(a)*q*1.04];}),.0010,3,st,{loop:1,n:44,ink:0});for(let i=0;i<4;i++)upline(K,st,p,i*PI/2+PI/4,.4,.98,.0009);
     K.on({p:[S(.55)*.2075,.120,C(.55)*.2075*1.04],n:[S(.55),-.25,C(.55)],e1:[C(.55),0,-S(.55)],e2:[S(.55)*.25,.97,C(.55)*.25]},()=>K.at(0,0,.002,()=>anchor(1.05,K.fab('satin',c[1],{cr:0}))));K.on(p.spot(PI,.100,.022),()=>bow(K,K.fab('satin',c[2],{cr:.1}),{w:.036,h:.026,d:.010,tails:[.11,.03],sw:.7}));return;}
   const fl=s.flat,p=crown(K,f,fl?[[.182,.084],[.184,.130],[.190,.175],[.196,.205,1],[.186,.212],[.09,.214],[0,.214]]:[[.182,.120],[.206,.142],[.234,.172],[.238,.186],[.215,.202],[.130,.214],[0,.218]],{k:2,nu:56,mod:(q,az)=>{const t=fl?0:ss(.13,.18,q[1]);return[q[0],q[1]+.12*q[2]*t+(fl?.12*q[2]*ss(.13,.2,q[1]):0),q[2]];}});
   K.lathe([[.180,.078],[.1865,.080],[.1875,.100],[.1865,.126],[.180,.130]],52,bd,{cap:0,sz:1.04,uv:q=>[Math.atan2(q[0],q[2])*.185,q[1]]});for(const y of fl?[.090,.122]:[.128])K.tube([...Array(48)].map((_,i)=>[S(i/48*TAU)*.189,y,C(i/48*TAU)*.189*1.04]),.0034,5,cd,{loop:1,n:56});if(!fl)K.tube([...Array(56)].map((_,i)=>{const q=p(i/56,.50);return q;}),.0032,5,K.fab('cord',c[1],{cr:0}),{loop:1,n:60});
   const v=visor(K,pt,{a:.96,w:.080,y0:.086,r:.184,dr:.018,ar:.026,th:.006,nv:5});K.tube([...Array(25)].map((_,i)=>v(i/24,1,-.003)),.0034,5,s.env||fl?go:pt,{n:30});if(s.id!=='post')for(const m of[-1,1])/* laurel on the peak */if(!fl)K.tube([...Array(9)].map((_,i)=>v(.5+m*(.06+.30*i/8),.55+.10*S(i),.003)),t=>.0040*(1+.45*S(t*40)),5,go,{n:26,ink:0});
   K.tube([...Array(17)].map((_,i)=>{const a=(i/16-.5)*2.1;return[S(a)*.193,.094+.004*C(a*2),C(a)*.193*1.04];}),.0046,6,cd,{n:26});for(const m of[-1,1])K.at(S(m*1.05)*.192,.094,C(m*1.05)*.192*1.04,()=>K.along([0,0,0],[S(m*1.05),0,C(1.05)],()=>K.lathe([[.0095,0],[.0098,.003],[.006,.006]],12,go,{dome:.2})));
   K.on({p:[0,fl?.160:.150,fl?.200:.232],n:[0,fl?0:-.35,1],e1:[1,0,0],e2:[0,1,fl?.0:.35]},()=>{if(s.env){/* a winged letter */const w=K.fab('patent','#fbf8f0',{cr:0});K.box(.050,.034,.006,w,{ch:.001});K.tube([[-.024,.015,.0035],[0,-.003,.0045],[.024,.015,.0035]],.0013,4,K.fab('smooth',c[1],{cr:0}),{n:6,ink:0,ten:.05});for(const m of[-1,1])for(let i=0;i<3;i++)K.at(m*.027,.008-i*.010,0,()=>K.cut([[0,.005],[m*(.034-.008*i),.010],[m*(.028-.008*i),-.002],[0,-.004]].sort(()=>0),.004,go,{bev:.0008}));}
     else if(fl){K.along([0,0,0],[0,0,1],()=>K.lathe([[.026,0],[.0265,.003],[.022,.005]],22,go,{dome:.02}));K.at(0,0,.006,()=>{K.tube([[-.013,.010,0],[.013,.010,0]],.0022,5,pt,{n:1,ink:0});K.box(.030,.010,.004,pt,{ch:.001,ink:0});for(const x of[-.009,0,.009])K.at(x,-.007,0,()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0036,.0013,pt,{n:9,seg:4,ink:0})));K.at(-.010,.009,0,()=>K.box(.006,.010,.004,pt,{ch:.001,ink:0}));});}
     else{K.along([0,0,-.002],[0,0,1],()=>K.lathe([[.030,0],[.0305,.003],[.026,.005]],22,bd,{dome:.05,sx:1,sz:1}));K.at(0,0,.008,()=>anchor(.95,go));for(const m of[-1,1])K.tube([[m*.008,-.030,.006],[m*.026,-.018,.006],[m*.032,.006,.006],[m*.022,.024,.006]],t=>.0036*(1+.5*S(t*34)),5,go,{n:18,ink:0});}});
  },{...SIT,rx:-.17});}});
Object.assign(HATK,{rose,daisy,gros,goggles,cog});
}
