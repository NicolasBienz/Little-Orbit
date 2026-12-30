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
Object.assign(HATK,{rows,crown,brim,edge,ribbon,bow,flatbow,feather,tape,wa,Y0,R0,SIT});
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
function rose(K,col,r,o={}){const f=K.fab('felt',col,{cr:.2}),g=K.fab('felt',K.shade(col,-.22),{cr:.2}),lf=K.fab('felt',o.leaf||'#4d7a45',{cr:.2});for(const a of[.5,2.5,4.4])K.at(0,0,0,()=>K.sheet((u,v)=>{const w=r*.42*S(PI*mn(1,v*.94+.06));return[(u-.5)*2*w,r*(.55+1.0*v),.002+.004*S(PI*v)-ab(u-.5)*.006];},4,6,lf,{from:[0,r,-1],th:.0016}),0,0,a);
 for(const[n,R,z,op,ff,a0]of[[5,1,.004,.95,f,0],[4,.70,.007,.70,g,.5],[3,.42,.010,.42,f,.2]])for(let i=0;i<n;i++)K.at(0,0,z,()=>K.sheet((u,v)=>{const a=(u-.5)*TAU/n*1.35,q=r*R*(.12+.88*v)*(1-.10*Math.pow(ab(2*u-1),3));return[S(a)*q,C(a)*q,r*(1-op)*.95*v+.10*r*S(PI*v*.9)+.0012*(i%2)];},6,4,ff,{from:[0,r*.3,-.2],th:.0015}),0,0,a0+i/n*TAU);
 K.at(0,0,.010+r*.32,()=>K.ball(r*.20,g,{seg:8,lat:5,ink:0}));}
function daisy(K,r,c1='#fbf7ea',c2='#f0b83a',n=9,o={}){const f=K.fab('felt',c1,{cr:0});for(let i=0;i<n;i++)K.at(0,0,(i%2)*.0010,()=>K.sheet((u,v)=>{const w=r*(o.w||2.6)/n*(.45+.75*S(PI*mn(1,.15+v*.72)))*(v>.94?.72:1);return[(u-.5)*w,r*(.18+.82*v),.0012+r*.16*S(v*2.6)-ab(u-.5)*r*.10];},2,5,f,{from:[0,r*.5,-1],th:.0014,ink:o.ink}),0,0,i/n*TAU);K.at(0,0,.002,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[r*.30,0],[r*.30,r*.08],[r*.2,r*.17]],12,K.fab('fleece',c2,{cr:0,sc:.6}),{dome:.2,ink:o.ink})));}
Object.assign(HATK,{rose,daisy,gros});
}
