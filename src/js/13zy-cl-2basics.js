/* ---------- clothes: T-shirt, jeans, sneakers ----------
   The yardstick for everything else (kit and manual: 13zy-cl-0kit, notes/clothes.md). */
{
const PI=Math.PI,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max;
/* ================= T-shirt ================= */
CLO.add({id:'tee',n:'T-shirt',slot:'top',cat:'tops',cover:{arm:.30,y0:.292,y1:.556},
 styles:[{id:'plain',n:'Plain',c:['#f3f0e6','#f3f0e6']},
  {id:'breton',n:'Breton',c:['#f4eee0','#22345f'],sl:.62,neck:{shape:'boat',f:.584,b:.597,s:.603},cover:{arm:.52}},
  {id:'ringer',n:'Ringer',c:['#f2c14a','#b8322b','#fff6df']},
  {id:'vneck',n:'V-neck',c:['#5f7a6b','#3d5549'],neck:{shape:'v',f:.516,w:.050},cover:{v:.055}},
  {id:'tiedye',n:'Tie-dye',c:['#f6efe0','#e0457b','#2f9fc4'],y0:.268,w:.024,ease:.020,cover:{y0:.275}},
  {id:'raglan',n:'Baseball',c:['#f5efe2','#2c4a8c','#c8322c'],sl:.66,cover:{arm:.56}}],
 draw(K,s,c){const pt={breton:{pat:'stripes',s:.0265,k:.44,c2:c[1]},tiedye:{pat:'tiedye',s:.075,c2:c[1],c3:c[2]}}[s.id]||{},f=K.fab('jersey',c[0],pt),two=s.id==='ringer'||s.id==='raglan'||s.id==='vneck',rb=K.fab('rib',two?c[1]:c[0],{sc:.62,cr:.1}),sf=s.id==='raglan'?K.fab('jersey',c[1]):f,sl=s.sl||.36;
  K.stc=s.id==='breton'||s.id==='tiedye'?K.shade(c[0],-.16):K.shade(c[0],-.20);
  /* hangs a little loose, wider at the hem */const w=s.w||0,e0=s.ease||.012,R=K.top({fab:f,sfab:sf,ease:(y,a)=>e0+.006*K.ss(.42,.29,y)+.004*C(a)*K.ss(.50,.36,y),y0:a=>(s.y0||.282)-.006*C(a*2),neck:s.neck||{f:.572,b:.595},t1:sl,sw:t=>.013+w*.6+(.012+w*.4)*K.ss(.05,sl,t),arm:s.id==='raglan'?.02:.12,lining:K.fab('jersey',K.shade(c[0],-.12),{...pt,cr:0}),folds:{pit:1.1,waist:.8,elbow:sl>.5?.8:0,all:.6,wy:s.y0||.282},seam:s.id!=='raglan'});
  if(s.id==='ringer'){K.rib(R.cuffs,rb,{e:.004,in:.016,h:.0024});K.hem(R.hem,f,{n:2});}else{K.hem(R.cuffs,sf,{w:.013,n:2,stc:s.id==='raglan'?K.shade(c[1],.25):undefined});K.hem(R.hem,f,{n:2,w:.015});}
  if(s.id==='breton')K.hem(R.neck,f,{w:.010});else K.rib(R.neck,rb,{e:.011,in:.004,h:.0028});if(R.neck2&&s.id!=='breton')K.rib(R.neck2,rb,{e:.011,in:.004,h:.0028});
  /* a label inside the neck, a tag at the hem */{const l=K.spot(.300,-1.25);K.patch(l,v=>[-.007,.007,-.006+.012*v],K.fab('twill',c[1]||c[0],{cr:0}),{nu:3,nv:2,th:.0014,off:.0016,stc:'#f6efdc',ink:0});}
  if(s.id==='vneck'||s.id==='plain'){/* breast pocket on his left */const q=K.spot(.462,.52);K.patch(q,v=>v<.01?[-.019,.019,u=>-.026-.007*(1-Math.abs(u*2-1))]:[-.021,.021,u=>-.026-.007*(1-Math.abs(u*2-1))*(1-v)+.048*v],K.fab('jersey',s.id==='vneck'?c[1]:c[0],{cr:.2}),{th:.0028,nu:6,nv:5,stc:s.id==='vneck'?K.shade(c[1],.35):K.stc,puff:.0012});K.band(K.line(q,[[-.0205,.0155],[.0205,.0155]]),[[.0011,.0032],[-.0011,.0032]],K.fab('seam',K.shade(s.id==='vneck'?c[1]:c[0],-.35),{cr:0}),{ink:0});}
  if(s.id==='ringer'){/* a star sewn on his chest */const q=K.spot(.452,0),st=r=>[...Array(10)].map((_,i)=>{const a=i*PI/5,k=i&1?.46*r:r;return[S(a)*k,C(a)*k];});star(K,q,.036,K.fab('felt',c[1],{cr:.1}),.0024);star(K,q,.025,K.fab('felt',c[2],{cr:.1}),.0044);K.stitch(K.line(q,st(.0325),{loop:1,step:.006}),{h:.0034,c:c[2],d:.006});}
  if(s.id==='raglan'){/* a number on his chest and a flash of colour round the cuffs */const f2=K.fab('felt',c[2],{cr:.1}),q=K.spot(.455,0);for(const[x,p]of[[-.021,[[-.006,.020],[.006,.026],[.006,-.026],[-.006,-.026]]]])poly(K,q,p.map(([a,b])=>[a+x,b]),f2,.0026);ring(K,q,.014,.0,.017,.026,.0105,f2,.0026);for(const l of R.cuffs)K.band(l,[[.024,.0005],[.0235,.0022],[.0175,.0022],[.017,.0005]],f2,{ink:0});}}});
/* flat shapes on the cloth: a star, a convex outline, a ring */
function fan(K,q,P,f,h){const L=(x,y,z)=>K.laid(q,x,y,z).p,n=P.length,V=[L(0,0,h)],F=[];let cx=0,cy=0;for(const p of P){cx+=p[0]/n;cy+=p[1]/n;}V[0]=L(cx,cy,h);for(const p of P)V.push(L(p[0],p[1],h));for(const p of P)V.push(L(p[0]*1.0,p[1],-.0004));for(let i=0;i<n;i++){const a=1+i,b=1+(i+1)%n;F.push([0,b,a],[a,b,b+n,a+n]);}let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-a[1]*b[0];}if(A>0)for(const t of F)t.reverse();K.raw(V,F,f,{cr:30,ink:h>.004?0:1,uv:(p,i)=>i?[P[(i-1)%n][0],P[(i-1)%n][1]]:[cx,cy]});}
function star(K,q,r,f,h){const P=[];for(let i=0;i<20;i++){const a=i*PI/10,k=i%4===0?r:i%4===2?r*.46:0;P.push(k?[S(a)*k,C(a)*k]:null);}for(let i=0;i<20;i++)if(!P[i]){const a=P[i-1],b=P[(i+1)%20];P[i]=[(a[0]+b[0])/2,(a[1]+b[1])/2];}fan(K,q,P,f,h);}
function poly(K,q,P,f,h){const R=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],n=mx(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.012));for(let k=0;k<n;k++)R.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);});fan(K,q,R,f,h);}
function ring(K,q,x,y,rx,ry,w,f,h){const P=[],F=[],U=[],n=20;for(let i=0;i<n;i++){const a=i/n*2*PI;for(const[k,z]of[[0,-.0004],[0,h],[w,h],[w,-.0004]]){const u=[x+S(a)*(rx-k),y+C(a)*(ry-k*1.1)];U.push(u);P.push(K.laid(q,u[0],u[1],z).p);}}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j,b=(i+1)%n*4+j;F.push([a,b,b+1,a+1].reverse());}K.raw(P,F,f,{cr:30,uv:(p,i)=>U[i]});}
CLO.flat={fan,star,poly,ring};
/* ================= jeans ================= */
CLO.add({id:'jeans',n:'Jeans',slot:'bottom',cat:'bottoms',cover:{y0:.26,y1:.352,leg:.112,top:.112},
 styles:[{id:'classic',n:'Classic',c:['#35568c','#d9973f','#7a4a26']},
  {id:'black',n:'Black slim',c:['#2b2c33','#5b5d68','#1c1a1c'],w:.004,ft:.006},
  {id:'cuffed',n:'Turn-ups',c:['#22365e','#e8b45a','#5a3420'],y0:.150,cover:{leg:.150,top:.150}},
  {id:'patched',n:'Patched',c:['#7f9fc6','#f0e2c0','#8a5a34','#c8463a','#e8b43c'],w:.014,wear:.6},
  {id:'bell',n:'Bell-bottoms',c:['#4a74b0','#f0b84a','#a86a3a','#f4ead2','#e0574a'],y0:.070,cover:{leg:.100}},
  {id:'white',n:'White',c:['#ece7da','#b98a4a','#b98a4a']}],
 draw(K,s,c){const W=s.wear??(s.id==='classic'||s.id==='bell'?.35:.08),f=K.fab('denim',c[0],{w:W,cr:.55}),d2=K.fab('denim',K.shade(c[0],-.16),{cr:.4,w:W*.5}),inn=K.fab('denim',K.mix(c[0],'#dfe4ea',.62),{cr:0}),cu=K.fab('metal','#c8854a',{cr:0}),ro=s.w||.009,ft=s.ft??.016,bell=s.id==='bell',y0=s.y0||.108;K.stc=c[1];
  /* wider over the shoe, longer behind; the hem sits on the shoe */const LW=(y,q)=>bell?ro*.7+.052*Math.pow(K.ss(.215,.07,y),1.25):ro+ft*K.ss(.19,.115,y)+.006*K.ss(.17,.115,y)*C(q);
  /* washed out on the thighs and knees, darker inside */const sh=(x,y,z)=>{const L=CLO.m.legAt(x<-.028?-1:1,y),q=Math.atan2(x-L[0],z-L[1]);return y>.30?1+W*.25*K.ss(.36,.30,y):1+W*(.75*K.ss(-.1,.9,C(q))*K.ss(.13,.17,y)*K.ss(.30,.24,y))-.12*K.ss(.3,-.8,C(q));};
  const R=K.pants({fab:f,ease:.0085,y1:.352,w:LW,y0:(sd,q)=>y0+(bell?-.006:.010)*C(q),folds:{knee:bell?.6:1,ankle:bell?0:s.id==='cuffed'?.3:s.id==='black'?1.1:1,all:.35},lining:inn,lind:bell?.06:.03,sh});
  if(s.id==='cuffed'){for(const l of R.legs)K.band(l,[[.004,-.004],[-.004,-.003],[-.006,.001],[-.003,.0062],[.012,.0076],[.024,.0076],[.0262,.0058],[.0262,.001]],inn,{cr:40});/* selvedge */for(const l of R.legs)K.stitch(l,{s:.0205,h:.0082,c:c[1]});for(const l of R.legs)K.stitch(l,{s:-.001,h:.0072,c:'#c8322c',d:.004});}
  else{K.hem(R.legs,f,{w:.013,h:.0024});}
  /* waistband with loops and a button */const wb=R.waist[0];K.band(wb,[[.004,-.004],[-.0015,-.0035],[-.003,.001],[-.0018,.0044],[.0205,.0046],[.0222,.0028],[.0222,-.0005]],d2,{cr:40});K.stitch(wb,{s:.0008,h:.0053});K.stitch(wb,{s:.0186,h:.0054});
  for(const a of[.62,-.62,1.75,-1.75,PI])K.patch(K.spot(.3405,a),v=>[-.0040,.0040,-.0135+.027*v],d2,{nu:2,nv:6,th:.0024,off:.0046,puff:.0016,stc:c[1],sti:.0016,ink:0});
  K.button(K.spot(.3405,.02),{f:cu,r:.0085,h:.0054,holes:0});
  /* fly, front pockets with rivets */const fl=K.spot(.300,.02);K.stitch(K.line(fl,[[.017,.027],[.017,-.004],[.010,-.020],[0,-.027]]),{n:2,gap:.0035});K.seam(K.line(fl,[[0,.030],[0,-.034]]),f,{st:0});
  for(const sd of[-1,1]){const q=K.spot(.318,sd*.95),L=[];for(let i=0;i<=8;i++){const t=i/8;L.push([sd*(-.034+.052*t),.012-.040*Math.pow(t,1.0)*(1-.55*(1-t))-.0]);}K.patch(K.spot(.312,sd*.95),v=>[-.018,.018,-.017+.030*v],d2,{th:.0006,ink:0,nu:4,nv:3});K.band(K.line(q,L),[[.0035,.0005],[.003,.0026],[-.003,.0026],[-.0035,.0005]],f,{ink:0});K.stitch(K.line(q,L),{n:2,h:.0032,gap:.0032,s:-.0016});K.rivet(K.spot(.329,sd*(.95-.29)),.0032,cu,.0022);K.rivet(K.spot(.291,sd*(.95+.145)),.0032,cu,.0016);
   /* side seam */K.seam(K.legline(sd,sd*PI/2,.250,y0+.020),f,{s:sd*.004});
   /* back pockets with a stitched wave */const b=K.spot(.300,PI-sd*.46);K.patch(b,v=>[-.0215-.0015*v,.0215+.0015*v,u=>-.024-.009*(1-Math.abs(2*u-1))*(1-v)+.046*v],s.id==='patched'&&sd<0?K.fab('flannel',c[3],{pat:'gingham',c2:'#f4ead2',s:.016}):f,{th:.0030,nu:6,nv:5,stc:c[1]});K.stitch(K.line(b,[[-.018,.002],[-.009,-.007],[0,.0],[.009,-.007],[.018,.002]]),{h:.0042,n:2,gap:.0032});for(const x of[-.020,.020])K.rivet(K.laid?{...b,...K.laid(b,x,.0185)}:b,.0026,cu,.0032);}
  /* leather patch on the waistband behind */K.patch(K.spot(.3405,PI-.42),v=>[-.017,.017,-.011+.022*v],K.fab('leather',c[2],{cr:.2}),{th:.0022,off:.0046,nu:4,nv:3,stc:'#f0dcae',ink:0});
  if(s.id==='patched'){const pf=[K.fab('flannel',c[3],{pat:'tartan',c2:'#2c3f6e',c3:'#f0d890',s:.026}),K.fab('corduroy',c[4],{cr:.2}),K.fab('cotton','#4f8a6a',{pat:'dots',c2:'#f4ead2',s:.011,k:.5})];for(const[sd,a,y,w,h,i,r]of[[-1,.15,.196,.021,.022,0,.12],[1,-.2,.176,.019,.019,1,-.10],[1,1.1,.222,.014,.013,2,.2]]){const q=K.legSpot(sd,y,a),cr=C(r),sr=S(r),q2={...q,e1:q.e1.map((v,k)=>v*cr+q.e2[k]*sr),e2:q.e2.map((v,k)=>v*cr-q.e1[k]*sr)};K.patch(q2,v=>[-w,w,-h+2*h*v],pf[i],{th:.0028,nu:5,nv:5});for(let k=0;k<4;k++)for(const e of[-1,1]){const t=-.75+.5*k;for(const[x,y1,dx,dy]of[[e*w,t*h,.0042,0],[t*w,e*h,0,.0042]])K.band(K.line(q2,[[x-dx,y1-dy],[x+dx,y1+dy]],{step:.004}),[[.0008,.0040],[-.0008,.0040]],K.fab('smooth',c[1],{cr:0}),{ink:0,cr:80});}}}
  if(bell){/* flowers embroidered up from the hem */const pe=K.fab('satin',c[3],{cr:0}),pe2=K.fab('satin',c[4],{cr:0}),ye=K.fab('satin',c[1],{cr:0}),gr='#4f8a4a';for(const sd of[-1,1]){const at=(y,a)=>K.legSpot(sd,y,a),o=sd*.75;K.stitch(K.legline(sd,o,.086,.190),{c:gr,d:.0004*20,w:.0014,h:.0012});for(const[y,a,r,m]of[[.106,o,.0155,pe],[.142,o+.30,.0110,pe2],[.172,o-.20,.0095,pe]]){const q=at(y,a);const P=[];for(let i=0;i<20;i++){const b=i/20*2*PI,k=r*(.72+.28*C(b*5));P.push([S(b)*k,C(b)*k]);}CLO.flat.fan(K,q,P,m,.0022);const P2=[];for(let i=0;i<8;i++)P2.push([S(i*PI/4)*r*.30,C(i*PI/4)*r*.30]);CLO.flat.fan(K,q,P2,ye,.0046);}}}}});
}
