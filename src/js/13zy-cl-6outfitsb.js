/* ---------- clothes: dresses ----------
   Summer dress, evening gown, flapper. One bodice and K.skirt; under every skirt there are shorts. What outfits share: CLO.of in 13zy-cl-6outfits. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,{TX,TZ,torR}=CLO.m,O=CLO.of;
/* shorts under a skirt, with a little frill */
O.bloomers=(K,f,y0=.205)=>{K.pants({fab:f,ease:.006,y1:.325,w:(y,q)=>.006+.005*K.ss(y0+.03,y0,y),y0,folds:0,h:.0130});};
/* a tier or frill that hangs from a skirt sk at v0 down of it, len long */
O.tier=(K,sk,f,o={})=>{const v0=o.v??.8,p0=sk.pt(0,v0),y1=p0[1],sw=o.sw??.9,H=o.H||.16,q=a=>{const p=sk.pt(a,v0);return Math.hypot(p[0]-TX,(p[2]-TZ)/.97);};return K.skirt(f,{y1,y0:y1-(o.len??.04),r1:a=>q(a)-torR(mx(y1,.335),a)+(o.up??.002),fl:o.fl??.018,pow:o.pow??.8,pl:{n:o.n||26,d:o.dp??.009,d0:.003,kind:'soft'},nu:(o.n||26)*4,nv:o.nv||3,hem:o.hem===undefined?0:o.hem,th:.0025,lining:o.lining,stc:o.stc,wave:0,d:{sw:(u,v)=>sw*Math.pow(mn(1.2,v0+v*(o.len??.04)/H),1.4)}});};
/* a bow with two ends, drawn in a frame that looks out along +z */
O.ribbon=(K,f,o={})=>{const k=o.s||1,ln=o.len??.09;for(const m of[-1,1]){K.sheet((u,v)=>[m*(.004+.040*S(PI*v*.52))*k,(u-.5)*(.012+.034*S(PI*mn(1,v*.85+.08)))*k+.004*v,(.004+.013*S(PI*v)*(1-ab(2*u-1)*.4))*k],5,6,f,{from:[0,0,-.06],th:.003});if(ln)K.sheet((u,v)=>[m*(.004+(o.sp??.030)*v)*k+(u-.5)*(.012+.018*v)*k,-ln*v-(v>.99?.010*(1-ab(2*u-1)):0),.004+(o.out??.012)*v],4,6,f,{from:[0,0,-.1],th:.0025,...(o.part?{part:9,sw:(u,v)=>v*.7}:{})});}K.at(0,0,.005*k,()=>K.raw(...CLO.ball(.0092*k,9,6,()=>1),f,{cr:70}));};
/* puffed upper sleeve, room by t */
const puff=(w,t1)=>(t,q)=>.011+w*Math.pow(S(PI*mx(0,mn(1,(t+.06)/(t1+.05)))),.8);
/* ================= summer dress ================= */
CLO.add({id:'dress',n:'Summer dress',slot:'full',cat:'outfits',cover:{arm:.26,y0:.262,y1:.552,leg:.215},
 styles:[{id:'shirt',n:'Shirt dress',c:['#7fb0cf','#fbf7ec','#8a5a34','#5d8db0'],sl:.36},
  {id:'dots',n:'Polka dots',c:['#c92f36','#fbf4e4','#fbf4e4'],pat:{pat:'dots',s:.030,k:.42},neck:{shape:'scoop',f:.506,w:.070,b:.584},fl:.105,pet:1,cover:{arm:0,y1:.500}},
  {id:'flowers',n:'Flowers',c:['#f3e7c6','#d9566a','#5f8f56','#d9566a'],pat:{pat:'flowers',s:.040,k:.5},neck:{shape:'v',f:.505,w:.060},sl:.30,pf:.022,fr:1,cover:{v:.055}},
  {id:'gingham',n:'Gingham',c:['#4f7fc0','#fbf7ec','#fbf7ec','#d8412f'],pat:{pat:'gingham',s:.022},neck:{shape:'square',f:.515,w:.060,b:.570},apron:1,sl:.24,pf:.026,fl:.080,cover:{arm:.18,y1:.505}},
  {id:'sailor',n:'Sailor',c:['#f6f2e6','#26375f','#c8322f'],neck:{shape:'v',f:.500,w:.056},sl:.36,sail:1,pl:1,cover:{v:.060}},
  {id:'tiers',n:'Tiers',c:['#e9a13b','#c9512f','#7f2f3a','#f7e3b4'],tiers:1,neck:{shape:'boat',f:.545,b:.560,s:.552},sl:.30,pf:.018,cover:{y1:.530}},
  {id:'heart',n:'Rockabilly',c:['#1f2027','#c8242c','#fbf4e4'],neck:{shape:'square',f:.512,w:.066,b:.582},fl:.120,pet:2,cherry:1,sl:.20,pf:.012,cover:{arm:.14,y1:.500}}],
 draw(K,s,c){const id=s.id,wh='#fbf7ec',f=K.fab('cotton',c[0],{cr:.08,...(s.pat||{}),c2:c[1],c3:c[2]}),lin=K.fab('cotton',K.shade(c[0],-.16),{cr:0}),tr=K.fab('cotton',id==='flowers'?c[3]:c[1],{cr:.1}),sl=s.sl||0,yw=.368;K.stc=id==='sailor'?c[1]:id==='heart'?c[1]:K.shade(c[0],-.22);
  O.bloomers(K,K.fab('cotton',wh,{cr:.1}));
  /* skirt first (its field is his waist) */K.cloth({top:{ease:.012},y0:.33,y1:.40,h:.014,folds:null});const sw=.85,y0=s.tiers?.262:id==='sailor'?.205:.195;
  /* a coloured band above the hem is only colour */const bnd=(q,y,w,col)=>K.fab('cotton',q,{cr:.05,pat:'blocks',s:1,k:y,q:y+w,c2:col,c3:q});
  const sk=K.skirt(id==='sailor'?bnd(c[0],y0+.012,.016,c[1]):id==='heart'?bnd(c[0],y0+.008,.009,c[1]):s.tiers?bnd(c[0],y0+.006,.005,c[3]):f,{y1:yw+.004,y0,r1:.011,fl:s.fl||(s.tiers?.040:.075),pow:s.pet?.85:1.05,pl:s.pl?{n:18,d:.012,kind:'knife'}:{n:s.pet?13:s.apron?20:14,d:s.pet?.022:.014,kind:'soft'},nu:s.pl?72:s.apron?80:56,nv:7,lining:lin,sw,hem:s.pl||s.pet?0:s.fr||s.tiers?0:.93});
  if(s.tiers){const t1=O.tier(K,sk,bnd(c[1],y0-.040,.005,c[3]),{v:.94,len:.052,fl:.026,n:24,nv:4,H:.105}),t2=O.tier(K,t1,bnd(c[2],y0-.090,.005,c[0]),{v:.92,len:.054,fl:.030,n:28,nv:4,H:.055,sw:1});}
  if(s.pet){const n=K.fab('lace',c[2],{cr:0,sc:.7}),n2=K.fab('cotton',c[2],{cr:.2}),q=K.skirt(n2,{y1:yw+.002,y0:y0-.006,r1:.001,fl:s.fl,pow:.85,pl:{n:13,d:.022,kind:'soft'},nu:52,nv:5,hem:0,sw,th:.002});O.tier(K,q,n,{v:.90,len:.036,fl:.010,n:26,H:.175,up:.001});}
  if(s.fr){O.tier(K,sk,f,{v:.93,len:.034,fl:.020,n:30,H:.175});ring(K,sk,.93,tr,.0022);}
  if(id==='shirt'){for(let i=0;i<4;i++)sk.on(0,.14+i*.21,()=>btn(K,wh),.0010);for(const m of[-1,1])sk.on(m*.72,.30,()=>{K.box(.040,.0075,.0034,f,{ch:.001,ink:0});},.0012);}
  /* bodice */const R=O.top(K,{fab:f,ease:(y,a)=>.0125+.003*C(a)*K.ss(.38,.46,y),y0:yw-.004,neck:s.neck||{f:.566,b:.602},t1:sl,sw:s.pf?puff(s.pf,sl):t=>.013+.010*K.ss(.05,.36,t),arm:sl?.09:.10,hole:.030,shw:.002,lining:lin,folds:{pit:.55,waist:.35,elbow:0,all:.15,wy:yw},h:.0135,stc:K.stc});
  if(sl){if(s.pf)for(const l of R.cuffs)K.rib(l,K.fab('cotton',id==='heart'?c[1]:id==='gingham'||id==='flowers'?c[id==='flowers'?3:1]:c[3]||c[1],{cr:.1}),{e:.009,in:.004,h:.0030});else for(const l of R.cuffs)K.hem(l,id==='sailor'?K.fab('twill',c[1],{cr:0}):id==='shirt'?tr:f,{w:.015,h:.0026,stc:id==='sailor'?wh:undefined});}
  else for(const l of R.arm)K.hem(l,f,{w:.007,h:.0014,st:0});
  if(id==='shirt'){for(const l of R.neck)O.collar(K,l,tr,{w:.034,up:.018,pt:.012,stc:K.shade(c[1],-.18)});O.placket(K,yw+.012,.556,f,{n:5,stc:K.shade(c[0],-.22),btn:{c:wh,r:.0058}});for(const m of[-1,1])K.pocket(K.spot(.466,m*.50),.036,.034,f,{stc:K.stc,pt:.10});}
  else if(!s.sail&&!s.tiers)for(const l of R.neck)K.hem(l,id==='heart'||id==='dots'?tr:f,{w:.008,h:.0022,st:id==='flowers'?0:1,stc:id==='heart'?c[2]:undefined});
  /* belt or sash */const wL=K.ringAt(yw+.002);
  if(id==='shirt')O.belt(K,yw+.002,.019,K.fab('leather',c[2],{cr:.1}),{stc:'#e8c88a',mc:'#d9b45a'});
  else if(id==='dots'||id==='heart'){O.belt(K,yw+.002,.024,K.fab('patent',id==='heart'?c[1]:c[1],{cr:0}),{buckle:'ring',mc:id==='heart'?'#e6e8ea':'#d9b45a'});}
  else{const g=K.fab(id==='sailor'?'twill':'satin',id==='sailor'?c[1]:id==='flowers'?c[3]:id==='tiers'?c[2]:id==='gingham'?wh:c[1],{cr:.1});O.lowband(K,wL,[[.013,.0002],[.012,.0040],[.004,.0046],[0,.0032],[-.004,.0046],[-.012,.0040],[-.013,.0002]],g,{cr:30});if(id==='flowers'||id==='gingham')K.on(K.spot(yw+.002,PI),()=>O.ribbon(K,g,{s:id==='gingham'?1.5:1.1,len:.10,part:1,out:.045}),.006);}
  if(s.apron){/* a pinafore: bib and apron with frills over the shoulders */const a=K.fab('cotton',wh,{cr:.12});K.skirt(a,{y1:yw+.006,y0:q=>.232-.012*C(q*1.5),r1:.018,fl:.078,pow:.95,pl:{n:20,d:.012,kind:'soft'},a0:-1.05,a1:1.05,nu:26,nv:5,sw,hem:.92,stc:c[0],th:.003});
   const q=K.spot(.440,0);K.patch(q,v=>[-.040-.010*v,.040+.010*v,-.070+.142*v],a,{th:.003,nu:6,nv:7,off:.0008,stc:c[0]});for(const m of[-1,1]){const L=K.smooth([[.375,m*.45],[.44,m*.50],[.505,m*.56],[.555,m*.70],[.590,m*1.15],[.592,m*1.8],[.560,m*2.40],[.49,m*2.62],[.42,m*2.70],[.375,m*2.75]].map(p=>K.spot(...p).p),false,null,.012);K.band(L,[[.007,.0004],[.0065,.0050],[-.0065,.0050],[-.007,.0004]],a,{cr:30});
     frill(K,L,a,.036,m);}
   /* a heart-shaped pocket with a cherry-red stitch */heart(K,K.spot(.462,0),.021,K.fab('cotton',c[3],{cr:.1}),.0055);}
  if(s.sail){/* the square collar behind, points in front, a knotted scarf */const nv=K.fab('twill',c[1],{cr:.1});for(const l0 of R.neck){const l=K.openAt(l0,0,0),P=K.flap(l,u=>{const e=mn(u,1-u);return .022+.012*K.ss(.02,.16,e)+.040*K.ss(.29,.35,e);},nv,{up:.006,h:.0072,nu:34,nv:5});for(const e of[.80,.90])O.pipe(K,[...Array(35)].map((_,i)=>P(i/34,e).map((v,j)=>v+(j===1?.0008:0))),.0011,K.fab('smooth',wh,{cr:0}));}
   const sc=K.fab('satin',c[2],{cr:.2}),q=K.spot(.492,0);K.on(q,()=>{K.raw(...CLO.ball(.0125,10,7,()=>1),sc,{cr:70});for(const m of[-1,1])K.sheet((u,v)=>[m*(.004+.028*v)+(u-.5)*(.010+.034*S(PI*mn(1,v*.62+.10))),-.075*v-.014*(1-ab(2*u-1))*v,.004+.004*S(u*7)*v],6,7,sc,{from:[0,0,-.1],th:.003,cr:60});},.010);
   anchor(K,K.spot(.452,.62),.017,nv);}
  if(id==='tiers'){for(const l of R.neck){const P=O.neckFrill(K,l,K.fab('cotton',c[1],{cr:.1}),.044,20);O.pipe(K,[...Array(61)].map((_,i)=>P(i/60,.84)),.0016,K.fab('smooth',c[3],{cr:0}));}}
  if(s.cherry){const rd=K.fab('patent',c[1],{cr:0}),gr=K.fab('smooth','#4f8f4a',{cr:0});const cherry=(k,go)=>go(()=>{for(const m of[-1,1]){K.at(m*.0085*k,-.009*k,.0035*k,()=>K.raw(...CLO.ball(.0078*k,8,6,()=>1),rd,{cr:80,ink:0}));K.tube([[m*.0085*k,-.003*k,.004*k],[m*.006*k,.008*k,.004*k],[.002*k,.016*k,.003*k]],.0010*k,3,gr,{n:4,ink:0});}K.at(.006*k,.017*k,.003*k,()=>K.cut([[-.004*k,0],[.003*k,.0045*k],[.012*k,.003*k],[.004*k,-.004*k]],.0015,gr,{ink:0}));});
   for(let i=0;i<11;i++)for(const v of[.45,.78])cherry(v>.6?1.25:1,g=>sk.on((i+(v>.6?.5:0))/11*TAU,v,g,.002));for(const m of[-1,1])cherry(1.1,g=>K.on(K.spot(.500,m*.62),g,.004));}
 }});
/* a ribbon round a skirt at v */
function ring(K,sk,v,f,r,w){const P=[],n=w?72:60;for(let i=0;i<=n;i++)P.push(sk.pt(sk.a0+(sk.a1-sk.a0)*i/n,v,.0014));K.ride(9,()=>K.sway(.9*Math.pow(v,1.4),()=>K.tube(P,w?()=>[w,.0012]:r,4,f,{n,ink:0})));}
O.ring=ring;
function btn(K,c,r=.0058){O.btn(K,{p:[0,0,0],n:[0,0,1],e1:[1,0,0],e2:[0,1,0]},{c,r,h:.0002});}
/* a gathered frill along a line over the shoulder, standing outwards */
function frill(K,L,f,w,m){const n=L.length-1,P=(u,v)=>{const k=u*n,i=mn(n-1,k|0),t=k-i,A=L[i],B=L[i+1],p=[0,1,2].map(q=>K.mixn(A.p[q],B.p[q],t)),N=[0,1,2].map(q=>K.mixn(A.n[q],B.n[q],t)),e=Math.pow(S(PI*K.cl(u,.02,.98)),.6),z=S(u*TAU*9)*.006*v*e,x=(p[0]-TX);const o=w*v*e;return[p[0]+m*o*.80+N[0]*(.004+o*.35),p[1]+N[1]*.004+z+o*.12-o*o*4,p[2]+N[2]*(.004+o*.30)+z*.3];};K.sheet(P,54,3,f,{from:[TX,.40,TZ],th:.0025});}
/* a frill that falls from a neck line all round */
O.neckFrill=(K,l0,f,w,n=20,o={})=>{const l=l0.loop?K.openAt(l0,PI,0):l0,N=l.length-1,P=(u,v)=>{const k=u*N,i=mn(N-1,k|0),t=k-i,A=l[i],B=l[i+1],g=q=>[0,1,2].map(j=>K.mixn(A[q][j],B[q][j],t)),p=g('p'),T=g('t'),nn=g('n');const q=p.map((c,j)=>c+T[j]*w*v),r=K.proj(q,0,3),z=(.010+.012*v)*(1+.55*S(u*TAU*n)*v);return r.p.map((c,j)=>c+r.n[j]*z);};K.sheet(P,n*4,3,f,{from:q=>K.proj(q,-.02,3).p,th:.0025,...o});return P;};
function heart(K,q,r,f,h){const P=[];for(let i=0;i<22;i++){const t=i/22*TAU;P.push([Math.pow(S(t),3)*r,(13*C(t)-5*C(2*t)-2*C(3*t)-C(4*t))/16*r]);}CLO.flat.fan(K,q,P,f,h);}O.heart=heart;
function anchor(K,q,r,f){const w=(P)=>O.pipe(K,P.map(p=>K.laid(q,p[0]*r,p[1]*r,.0014).p),.0016,f);w([[0,.62],[0,-.95]]);w([[-.45,.40],[.45,.40]]);w([[-.85,-.25],[-.70,-.65],[-.35,-.90],[0,-.98],[.35,-.90],[.70,-.65],[.85,-.25]]);w([...Array(9)].map((_,i)=>[S(i*PI/4)*.20,.82+C(i*PI/4)*.20]));}
}
