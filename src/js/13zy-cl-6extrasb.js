/* ---------- clothes: face, neck, wrist, back ----------  (hats and the shared parts HATK: 13zy-cl-6extras.js)
   His face in K.hat's space: turned by FACE: eyes at x ±.076, y .046 (up to .112, down to -.02), the grin from its corners x ±.13, y -.04 down to y -.137.
   FP(x,y,d) = the point in front of x,y on his head, d above the skin; onF(K,x,y,draw,d,rz) draws there (+z out, +y up). Between eyes and grin lies a strip only .02 high: whatever sits there must be thin. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,hyp=Math.hypot,{ss,mix,cl}=CLO.m,{petal,feather,bow,ribbon,cog,rose,daisy,gros}=HATK,sg=Math.sign;
const FACE=-.110,face=(K,go)=>K.hat(go,{ry:FACE});/* his face looks a little to his right of straight ahead; the skin there lies at .2065 */
const FP=(x,y,d=0)=>{const r=.2065+d,z=Math.sqrt(mx(.0006,.04-x*x-y*y));return[x*r/.2,y*r/.2,z*r/.2];};
const onF=(K,x,y,go,d=0,rz=0)=>{const p=FP(x,y,d);K.at(...p,()=>K.at(0,0,0,go,0,0,rz),-Math.asin(y/.2),Math.atan2(p[0],p[2]),0);};
const disc=(K,r,f,o={})=>K.along([0,0,0],[0,0,1],()=>K.lathe([[r,0],[r*.96,o.h??.0012]],o.n||18,f,{dome:o.dome??.05,ink:0,sx:o.sx,sz:o.sz}));
/* the face of a pair of glasses: a point in front of his eyes on a ball of R */
const GP=(x,y,d=0,R=.216)=>{const z=Math.sqrt(mx(.0004,(R+d)*(R+d)-y*y*.55)),a=x/z;return[S(a)*z,y,C(a)*z+.004];};
/* one lens: f(angle) → [x,y] of its edge, cx,cy its middle */
const lens=(K,f,cx,cy,gl,n=24,d=0,R=.216,bul=0)=>{const V=[GP(cx,cy,-.0015+d+bul,R)],F=[];for(const k of[.55,1])for(let i=0;i<n;i++){const[x,y]=f(i/n*TAU);V.push(GP(cx+(x-cx)*k,cy+(y-cy)*k,(k<1?-.0005+bul*.7:-.0025)+d,R));}const A=V[0],B=V[1],D=V[2],w=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>0;for(let i=0;i<n;i++){const j=(i+1)%n,q=[0,1+i,1+j],e=[1+i,1+n+i,1+n+j,1+j];F.push(w?q:q.reverse(),w?e:e.reverse());}K.raw(V,F,gl,{cr:80,ink:0,uv:p=>[p[0]-cx,p[1]-cy]});};
/* the arm of a pair of glasses from x,y back over his ear */
const arm=(K,m,x,y,t,fr,o={})=>{const a0=GP(x,y,.001),b=Math.atan2(ab(a0[0]),a0[2]),L=[a0];for(let i=1;i<=7;i++){const a=m*(b+(PI*.60-b)*i/7),q=.2095+.001*(7-i),yy=mix(a0[1],o.y??.040,ss(0,1,i/7)),z=Math.sqrt(mx(.001,q*q-yy*yy));L.push([S(a)*z,yy,C(a)*z]);}const e=L[7];if(!o.flat)L.push([e[0],e[1]-.020,e[2]-.008],[e[0]*.985,e[1]-.040,e[2]-.010]);K.tube(L,Array.isArray(t)?t:q=>t*(q>.8?1.35:.9),6,fr,{n:18,ref:[0,1,0]});};
const supl=(x,y,q)=>Math.pow(Math.pow(ab(x),q)+Math.pow(ab(y),q),-1/q);
const starP=(r,k=5,q=.45)=>[...Array(k*2)].map((_,i)=>{const a=i/k/2*TAU,e=i%2?r*q:r;return[S(a)*e,C(a)*e];}),heartP=(r,n=20)=>[...Array(n)].map((_,j)=>{const t=j/n*TAU;return[r*Math.pow(S(t),3),r*.0625*(13*C(t)-5*C(2*t)-2*C(3*t)-C(4*t))*1.02];});

/* ================= shades ================= */
CLO.add({id:'shades',n:'Shades',slot:'face',cat:'extras',
 styles:[{id:'avi',n:'Aviator',c:['#d9b45a','#4a4436'],k:'metal',t:.0030},
  {id:'round',n:'Small round',c:['#2a2a30','#3a2f5a'],k:'metal',t:.0030,w:.046,h:.046,sq:2,side:1},
  {id:'star',n:'Stars',c:['#f2c23a','#c8527a'],k:'patent',t:.0056,star:1},
  {id:'wrap',n:'Sports',c:['#e8622e','#2f5a8a'],k:'patent',t:.0044,wrap:1},
  {id:'red',n:'Red and blue',c:['#f4efe2','#d8322c','#2f8fc8'],k:'felt',paper:1},
  {id:'slat',n:'Shutters',c:['#e85a9a'],k:'patent',t:.0056,slat:1}],
 draw(K,s,c){const fr=K.fab(s.k,c[0],{cr:0}),gl=K.fab('patent',c[1]||c[0],{cr:0}),EX=.076,EY=.047;
  face(K,()=>{
   if(s.wrap){/* one curved lens from ear to ear, a dip for the nose */const B=(u,v,d=0)=>{const x=(u-.5)*2,a=x*1.16,hi=.105-.030*Math.pow(ab(x),2.2),lo=-.018+.026*Math.exp(-x*x*70)+.052*Math.pow(ab(x),2.4),y=mix(lo,hi,v),r=.2175+.006*S(PI*v)+d,q=Math.sqrt(mx(.001,r*r-y*y*.55));return[S(a)*q,y,C(a)*q+.004];};K.sheet((u,v)=>B(u,v),26,6,gl,{th:.003,from:[0,0,0],cr:80});
     const E=[];for(let i=0;i<=26;i++)E.push(B(i/26,1,.001));K.tube(E,[.0062,.0050],6,fr,{n:34,ref:[0,1,0]});const E2=[];for(let i=0;i<=26;i++)E2.push(B(i/26,0,.001));K.tube(E2,.0030,5,fr,{n:34});for(const m of[-1,1])arm(K,m,m*.196,.056,[.0062,.0040],fr,{flat:1,y:.030});/* a shine across */const w=K.fab('smooth','#ffffff',{cr:0});for(const[u0,k]of[[.20,.030],[.255,.010]])K.sheet((u,v)=>B(u0+.05*v+(u-.5)*k,.12+.76*v,.0042),1,4,w,{th:.0004,inn:0,ink:0,from:[0,0,0]});return;}
   if(s.paper){/* cut from cardboard, one red and one blue eye */const B=(x,y,d=0)=>{const a=x/.216,r=.2165+d;return[S(a)*r,y,C(a)*r+.004];},hole=m=>[...Array(20)].map((_,i)=>{const a=i/20*TAU,l=supl(S(a),C(a),5);return[m*.074+S(a)*l*.052,.050+C(a)*l*.038];});
     /* the front: bands round two windows */const xs=[-.142,-.122,-.026,.026,.122,.142],col=(x0,x1,y0,y1,n)=>K.sheet((u,v)=>B(mix(x0,x1,u),(typeof y0==='function'?mix(y0(mix(x0,x1,u)),y1(mix(x0,x1,u)),v):mix(y0,y1,v))),n,2,fr,{th:.0032,from:[0,0,0],cr:26});
     const top=x=>.112,bot=x=>-.010+.030*Math.exp(-x*x*900);col(-.142,.142,()=>.088,top,20);col(-.142,.142,bot,x=>mx(.012,bot(x)+.012),24);col(-.142,-.122,()=>.011,()=>.089,3);col(.122,.142,()=>.011,()=>.089,3);col(-.026,.026,()=>.011,()=>.089,5);
     for(const m of[-1,1])K.sheet((u,v)=>B(m*.074+(u-.5)*.100,.010+.081*v,-.0012),8,3,K.fab('patent',c[m<0?1:2],{cr:0}),{th:.0010,from:[0,0,0],ink:0});for(const m of[-1,1]){const L=[];for(let i=0;i<=9;i++){const a=m*mix(.655,2.05,i/9),r=.2165-.004*i/9;L.push([S(a)*r,.062-.022*ss(.3,1,i/9),C(a)*r+.004*(1-i/9)]);}K.tube(L,[.0195,.0016],8,fr,{n:16,ref:[0,1,0],sq:5});}
     /* little stars printed on it */for(const[x,y,q]of[[0,.068,.0125],[-.132,.050,.0070],[.132,.050,.0070]])K.at(...B(x,y,.0030),()=>K.cut(starP(q),.0008,K.fab('smooth',c[x<0?2:1],{cr:0}),{bev:0,ink:0}),0,x/.216,0);return;}
   const O=a=>{let x=S(a),y=C(a);if(s.star){const k=5,q=((a/TAU*k)%1+1)%1,z=1-ab(q*2-1),r=1/(mix(1/.086,1/.046,z));return[x*r,y*r];}if(s.slat){const l=supl(x,y,4);return[x*l*.064,y*l*.054];}if(s.side){return[x*s.w,y*s.h];}/* the drop of a pilot's glasses */const l=supl(x,y,2.5);return[x*l*.066*(y<0?1-.18*y*y*l:1)+(-y)*.010*0,y*l*(y<0?.066:.046)];};
   for(const m of[-1,1]){const cx=m*(s.star?.080:EX),cy=EY+(s.id==='avi'?.010:0),f=a=>{const[x,y]=O(a);return[cx+m*x+(s.id==='avi'?m*.010*ss(.03,-.06,y):0),cy+y];},n=s.star?40:36;K.tube([...Array(n)].map((_,i)=>GP(...f(i/n*TAU))),s.t,s.t>.004?7:5,fr,{loop:1,n:s.star?50:n,...(s.star?{ten:.1}:{})});
     if(s.slat)for(let i=-2;i<=2;i++){const y=cy+i*.0185,w=.060*Math.pow(1-Math.pow(ab(i)*.0185/.054,4),.25);K.tube([...Array(7)].map((_,j)=>GP(cx+(j/6-.5)*2*w,y,0)),[.0042,.0024],6,fr,{n:8,ref:[0,1,0]});}
     else lens(K,f,cx,cy,gl,s.star?40:28);
     if(!s.slat)for(const[dx,l]of[[-.020,.030],[-.006,.016]])K.sheet((u,v)=>GP(cx+dx+(u-.5)*(l===.03?.010:.005)+.022*(v-.5),cy+.006+(v-.5)*l*1.6,.0014),1,2,K.fab('smooth',K.shade(c[1],.55),{cr:0}),{th:.0003,inn:0,ink:0,from:[0,0,0]});
     const h=f(s.star?PI*.4:PI/2-.35);arm(K,m,h[0],h[1],s.t,fr);if(s.side){/* leather flaps at the sides */const lt=K.fab('leather','#4a2e20',{cr:.3});K.sheet((u,v)=>{const a0=GP(cx+m*s.w*.98,cy+(v-.5)*.060),b=[m*.186,cy-.002+(v-.5)*.040,.098];const t=u,k=1+.05*S(PI*t);return[mix(a0[0],b[0],t)*k,mix(a0[1],b[1],t),mix(a0[2],b[2],t)*k];},5,3,lt,{from:[0,0,0],th:.0026});}
     if(s.k==='metal')K.at(...GP(m*(EX-.050),EY-.010,-.007),()=>K.ball(.0052,K.fab('rubber','#f0dcc8',{cr:0}),{seg:8,lat:5,ink:0}));}
   if(s.id==='avi'){for(const[y,x]of[[.074,.030],[.094,.040]])K.tube([GP(-x,y),GP(-x*.4,y+.003,.003),GP(x*.4,y+.003,.003),GP(x,y)],s.t,5,fr,{n:8});}else{const b=s.star?.038:s.slat?.012:.029;K.tube([GP(-b,EY+.012),GP(-b*.4,EY+.021,.003),GP(b*.4,EY+.021,.003),GP(b,EY+.012)],s.t*1.05,6,fr,{n:8});}
  });}});
/* ================= monocle ================= */
CLO.add({id:'monocle',n:'Monocle',slot:'face',cat:'extras',
 styles:[{id:'gold',n:'Classic',c:['#d9a83a']},
  {id:'ribbon',n:'On a ribbon',c:['#c9ced4','#26242a'],rib:1},
  {id:'pince',n:'Pince-nez',c:['#b8863a','#5a2a2a'],pince:1},
  {id:'loupe',n:'Watchmaker',c:['#2a2a30','#d9b45a'],loupe:1},
  {id:'cogs',n:'Cogwheels',c:['#b87a3a','#d9b45a','#6fb0a8'],cogs:1},
  {id:'gem',n:'Emerald',c:['#e0b84a','#2f9a6a'],gem:1}],
 draw(K,s,c){const me=K.fab(s.loupe?'patent':'metal',c[0],{cr:0}),gl=K.fab('glass','#ffffff',{cr:0}),EX=.076,EY=.047,W=.057,H=.064;
  face(K,()=>{const f=(m,w=W,h=H)=>a=>[m*EX+S(a)*w,EY+C(a)*h],rim=(m,t=.0036,w=W,h=H,d=0)=>K.tube([...Array(36)].map((_,i)=>GP(...f(m,w,h)(i/36*TAU),d)),t,7,me,{loop:1,n:40});
   if(s.pince){for(const m of[-1,1]){rim(m,.0030,.053,.052);lens(K,f(m,.053,.052),m*EX,EY,gl);K.at(...GP(m*.018,EY-.004,-.004),()=>K.box(.004,.024,.008,K.fab('leather','#8a5a3a',{cr:0}),{ch:.0012,ink:0}),0,0,m*.25);}K.tube([GP(-.021,.058),GP(-.020,.082,.008),GP(0,.092,.012),GP(.020,.082,.008),GP(.021,.058)],[.0030,.0016],6,me,{n:14});
     const L=[];const a=GP(EX+.053,EY,.002);L.push(a);for(const p of[[.170,.010,.130],[.185,-.055,.085],[.178,-.110,.045],[.160,-.170,.0]])L.push(p);K.tube(L,.0022,5,K.fab('cord',c[1],{cr:0}),{n:22,ink:0});return;}
   if(s.loupe){/* a black tube held by a wire round his head */onF(K,EX+.002,EY,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[.058,-.004],[.060,.004],[.052,.012],[.044,.040],[.047,.046],[.047,.056],[.040,.058],[.038,.050]],28,me,{cap:0,cr:40});K.lathe([[.0475,.047],[.0485,.050],[.0475,.053]],26,K.fab('metal',c[1],{cr:0}),{cap:0,ink:0});K.lathe([[.040,.050],[.039,.0515]],24,K.fab('patent','#8fb8c0',{cr:0}),{dome:.30,ink:0});for(const y of[.020,.027,.034])K.at(0,y,0,()=>K.ring(.0485-(y-.02)*.18,.0012,me,{n:26,seg:4,ink:0}));}),.006);
     const g=K.fab('metal',c[1],{cr:0});for(const o of[.004,-.004])K.tube([...Array(26)].map((_,i)=>{const a=.75+i/25*(TAU-1.52),y=.062+.030*C(a+PI)*1+o,r=Math.sqrt(.2088*.2088-y*y);return[S(a)*r,y,C(a)*r];}),.0021,5,g,{n:40,ink:0});return;}
   rim(1,s.gem?.0052:s.cogs?.0046:.0040);lens(K,f(1),EX,EY,gl);if(s.id==='gold')rim(1,.0016,W-.005,H-.005,.002);/* the little gallery that holds it */if(!s.cogs)for(const y of[1,-1])K.sheet((u,v)=>{const a=(y>0?0:PI)+(u-.5)*.9;return GP(EX+S(a)*(W+.001),EY+C(a)*(H+.001),.002+.010*v);},6,1,me,{th:.0016,from:[0,0,0],ink:0});
   if(s.gem){for(let i=0;i<12;i++){const a=i/12*TAU,p=GP(EX+S(a)*(W+.0085),EY+C(a)*(H+.0085),.002);K.at(...p,()=>K.along([0,0,0],[p[0],p[1]*.5,p[2]],()=>K.lathe([[.0078,-.002],[.0068,.004],[.0035,.0062]],8,K.fab('patent',i%3?c[1]:'#fbf6ea',{cr:0}),{cr:16,dome:.1})));}}
   if(s.cogs){const g=K.fab('metal',c[1],{cr:0}),m2=K.fab('metal',K.shade(c[0],-.25),{cr:0});for(const[a,r,n,ff,d]of[[.95,.030,11,g,.004],[2.05,.022,9,me,.009],[1.62,.014,7,m2,.013]])onF(K,EX+S(a)*(W+.014),EY+C(a)*(H+.010),()=>cog(K,r,n,ff,.0055),.014+d,a);/* a second lens swung out over the first */onF(K,EX+.022,EY+.088,()=>{K.along([0,0,0],[0,0,1],()=>K.ring(.026,.0032,g,{n:24,seg:6}));disc(K,.0255,K.fab('patent',c[2],{cr:0}),{h:.0014,n:22,dome:.1});K.tube([[0,-.026,0],[.004,-.036,-.004]],.0030,5,g,{n:1});},.020,-.1);
     const st=K.fab('leather','#4a2e20',{cr:.2});K.tube([...Array(34)].map((_,i)=>{const a=.70+i/33*(TAU-1.42),y=.052+.020*C(a+PI),r=Math.sqrt(.2088*.2088-y*y);return[S(a)*r,y,C(a)*r];}),[.0080,.0022],6,st,{n:44,ref:[0,1,0],sq:3});return;}
   /* chain or ribbon down to his collar */const a=GP(EX+W*.86,EY-H*.58,.002);K.at(...a,()=>K.ring(.0062,.0016,me,{n:12,seg:5,ink:0}),PI/2);const P=[a,[.160,-.020,.125],[.176,-.080,.085],[.166,-.140,.055],[.135,-.195,.045]];
   if(s.rib)K.tube(P,[.0050,.0012],6,K.fab('satin',c[1],{cr:.1}),{n:24,ref:[0,0,1]});else{const cv=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),L=cv.getSpacedPoints(26).map(p=>[p.x,p.y,p.z]);L.forEach((p,i)=>{const q=L[mn(L.length-1,i+1)],o=L[mx(0,i-1)];K.at(p[0],p[1],p[2],()=>K.along([0,0,0],[q[0]-o[0],q[1]-o[1],q[2]-o[2]],()=>K.at(0,0,0,()=>K.tube([...Array(8)].map((_,j)=>[S(j/8*TAU)*.0032,C(j/8*TAU)*.0066,0]),.0012,3,me,{loop:1,n:8,ink:0}),0,i%2*PI/2,0)));});}
  });}});
/* ================= goggles ================= */
CLO.add({id:'eyegog',n:'Goggles',slot:'face',cat:'extras',
 styles:[{id:'pilot',n:'Pilot',c:['#7a4a2a','#d9b45a'],round:1},
  {id:'swim',n:'Swimming',c:['#2f6fc8','#9fd8f0'],swim:1},
  {id:'ski',n:'Ski',c:['#f4efe2','#e8762f','#2a2a34'],ski:1},
  {id:'lab',n:'Laboratory',c:['#5a9a6a','#dfeef2'],lab:1},
  {id:'steam',n:'Brass and rivets',c:['#4a2e20','#c98a3a'],steam:1},
  {id:'mask',n:'Diving mask',c:['#26242a','#f2c23a'],dive:1}],
 draw(K,s,c){const st=K.fab(s.round||s.steam?'leather':s.ski?'twill':'rubber',s.ski?c[1]:s.dive?c[1]:c[0],{cr:.1}),me=K.fab(s.round||s.steam?'metal':'patent',c[s.ski?0:s.dive?0:s.lab?0:1],{cr:0}),gl=K.fab('glass','#ffffff',{cr:0}),EX=.076,EY=.047;
  face(K,()=>{/* the strap round his head, lower or higher behind */const strap=(w,x0,y=.050,dip=.012,f=st,n=36)=>{const a0=Math.asin(mn(.98,x0/.21));K.tube([...Array(n)].map((_,i)=>{const a=a0+i/(n-1)*(TAU-2*a0),yy=y-dip*ss(.4,-1,C(a)),r=Math.sqrt(.2085*.2085-yy*yy);return[S(a)*r,yy,C(a)*r];}),[w,.0024],6,f,{n:46,ref:[0,1,0],sq:3.5});},
    loop=(f,n,w,ff,d=0,ref)=>K.tube([...Array(n)].map((_,i)=>GP(...f(i/n*TAU),d)),w,7,ff,{loop:1,n:n+6,...(ref?{ref}:{})});
   if(s.dive||s.ski||s.lab){/* one big frame over both eyes with room for his nose */const WX=s.ski?.150:.140,yt=s.ski?.122:.116,yb=s.ski?-.020:-.022,O=(a,k=1)=>{const x=S(a),y=C(a),l=supl(x,y,s.ski?4.5:3.4);let X=x*l*WX*k,Y=y*l;Y=Y>0?EY+Y*(yt-EY)*k:EY+Y*(EY-yb)*k;if(y<0)Y+=.034*Math.exp(-X*X*1100)*k;return[X,Y];},R=s.dive?.222:.220;const PP=(a,k,d)=>GP(...O(a,k),d,R);
     /* the soft skirt that lies on his face */K.sheet((u,v)=>{const a=u*TAU,[x,y]=O(a,1.03-.02*v);const p=FP(mx(-.178,mn(.178,x)),y,.0012),q=PP(a,1,.002);return[0,1,2].map(i=>mix(p[i],q[i],v));},44,3,s.ski?K.fab('fleece',c[2],{cr:0}):s.dive?K.fab('rubber',c[0],{cr:0}):K.fab('rubber',c[0],{cr:0}),{closed:1,th:.003,from:[0,.05,.1],inn:0});
     K.tube([...Array(44)].map((_,i)=>PP(i/44*TAU,1,.003)),s.ski?[.0100,.0080]:s.dive?[.0085,.0100]:.0058,8,s.dive?K.fab('patent',c[1],{cr:0}):me,{loop:1,n:56});
     if(s.ski){const L=(u,v,d)=>{const a=u*TAU,k=v*.93;return GP(...O(a,k),.003+.006*(1-v)+d,R);};K.sheet((u,v)=>L(u,1-v*.999,0),36,5,K.fab('patent',c[1],{pat:'fade',c2:'#7a3a8a',c3:'#2f5a8a',s:.12,a:PI/2,cr:0}),{closed:1,th:.001,inn:0,ink:0,from:[0,.05,0],cr:80,uvs:(u,v)=>{const[x,y]=O(u*TAU,(1-v)*.93);return[x,y];}});const w=K.fab('smooth','#fff4e8',{cr:0});for(const[x,k]of[[-.085,.014],[-.060,.005]])K.sheet((u,v)=>GP(x+(u-.5)*k+.045*(v-.5),EY+.012+(v-.5)*.075,.0100,R),1,3,w,{th:.0004,inn:0,ink:0,from:[0,0,0]});for(const x of[-.085,-.045,0,.045,.085])K.at(...GP(x,yt+.001,.012,R),()=>K.box(.024,.003,.004,K.fab('smooth',c[2],{cr:0}),{ch:0,ink:0}),0,x/.22,0);strap(.0175,.150,.052,.010);for(const e of[-.0105,.0105])strap(.0022,.152,.052+e,.010,K.fab('twill',c[2],{cr:0}),30);}
     else{lens(K,a=>O(a,.98),0,EY,gl,36,.003,R);if(s.dive){for(const m of[-1,1])K.at(...GP(m*.140,EY,.004,R),()=>{K.box(.016,.034,.014,K.fab('rubber',c[0],{cr:0}),{ch:.003});for(const y of[-.008,0,.008])K.at(m*.0,y,.0076,()=>K.box(.010,.003,.002,K.fab('patent',c[1],{cr:0}),{ch:0,ink:0}));},0,m*.68,0);strap(.0115,.150,.050,.004,K.fab('rubber',c[0],{cr:0}));/* the snorkel on his left */const T=K.fab('patent',c[1],{cr:0}),D=K.fab('rubber',c[0],{cr:0});K.tube([[.216,.300,-.040],[.222,.180,-.020],[.226,.050,.0],[.222,-.050,.020],[.196,-.112,.066],[.165,-.120,.098]],.0125,10,T,{n:28});for(const y of[.235,.262])K.at(.219,y,-.031,()=>K.ring(.0126,.0032,D,{n:14,seg:5,ink:0}));K.at(.216,.302,-.041,()=>K.lathe([[.0150,-.012],[.0160,-.004],[.0150,.004],[.0118,.006],[.0112,-.006]],14,D,{cap:0}));K.at(.2235,.056,.0,()=>K.lathe([[.0165,-.012],[.0165,.012]],12,D,{dome:0}));K.at(.158,-.121,.102,()=>K.ball(.0165,D,{seg:12,lat:7,sy:.85}));}
      else{/* air holes in the sides and top */for(const m of[-1,1])for(const y of[.030,.050,.070])K.at(...GP(m*.149,y,-.012,R),()=>disc(K,.0060,K.fab('smooth','#26302a',{cr:0}),{n:10}),0,m*1.05,0);strap(.0070,.146,.050,.006,K.fab('rubber',K.shade(c[0],-.25),{cr:0}));}}
     return;}
   if(s.swim){for(const m of[-1,1]){const f=a=>{const x=S(a),y=C(a),l=supl(x,y,2.5);return[m*(EX+.002)+m*x*l*(.056+.004*S(a)),EY+y*l*(.040+.004*S(a))+.004*x];};loop(f,32,[.0066,.0095],st,-.004);lens(K,f,m*EX,EY,K.fab('patent',c[1],{cr:0}),28,.004,.216,.003);K.sheet((u,v)=>GP(m*EX-.022+(u-.5)*.009+.018*(v-.5),EY+.008+(v-.5)*.034,.0085),1,2,K.fab('smooth','#ffffff',{cr:0}),{th:.0003,inn:0,ink:0,from:[0,0,0]});K.at(...GP(m*.133,EY,-.002),()=>K.box(.010,.016,.008,st,{ch:.002}),0,m*.68,0);}
     for(const y of[-.004,.004])K.tube([GP(-.020,EY+y,-.003),GP(0,EY+y+.003,.001),GP(.020,EY+y,-.003)],.0030,5,st,{n:8});strap(.0042,.134,.062,-.030);strap(.0042,.134,.046,.028);return;}
   /* two round cups on leather */for(const m of[-1,1]){const w=s.steam?.058:.060,h=s.steam?.058:.064;onF(K,m*(EX+.002),EY,()=>K.along([0,0,0],[0,0,1],()=>{const sz=h/w;K.lathe([[w*1.10,-.006],[w*1.13,.002],[w*1.04,.010],[w*.98,.010]],30,st,{cap:0,sz});if(s.steam){K.lathe([[w*1.0,.004],[w*1.0,.018],[w*1.05,.020],[w*1.05,.028],[w*.92,.031],[w*.88,.024]],30,me,{cap:0,cr:34,sz});for(let i=0;i<10;i++){const a=i/10*TAU;K.at(S(a)*w*1.02,.0135,C(a)*w*1.02,()=>K.ball(.0036,K.fab('metal','#8a5a2a',{cr:0}),{seg:7,lat:4,ink:0}));}}else K.lathe([[w*.99,.006],[w*1.03,.012],[w*.99,.0195],[w*.90,.0190],[w*.88,.0140]],30,me,{cap:0,cr:40,sz});}),.004);lens(K,a=>[m*(EX+.002)+S(a)*w*.88,EY+C(a)*h*.88],m*(EX+.002),EY,gl,26,s.steam?.014:.004,.216,.004);
     if(s.steam&&m>0){const g=K.fab('metal','#d9b45a',{cr:0});onF(K,EX+.060,EY+.052,()=>cog(K,.021,9,g,.005),.016);onF(K,EX+.068,EY+.026,()=>cog(K,.014,7,me,.005),.020,.2);}}
   K.tube([GP(-.018,EY+.008,.004),GP(0,EY+.014,.008),GP(.018,EY+.008,.004)],[.0075,.0034],7,st,{n:8,ref:[0,1,0]});for(const x of[-.010,.010])K.at(...GP(x,EY+.012,.011),()=>K.ball(.0030,me,{seg:7,lat:4,ink:0}));strap(s.steam?.0130:.0105,.138,.052,.004);K.at(0,.049,-.2080,()=>{for(const e of[-1,1]){K.at(e*.012,0,0,()=>K.box(.003,.030,.004,me,{ch:.0008,ink:0}));K.at(0,e*.0145,0,()=>K.box(.026,.003,.004,me,{ch:.0008,ink:0}));}});
  });}});
/* ================= eye patch ================= */
CLO.add({id:'eyepatch',n:'Eye patch',slot:'face',cat:'extras',
 styles:[{id:'black',n:'Classic',c:['#26242a','#26242a']},
  {id:'leather',n:'Leather',c:['#7a4a2a','#4a2e20','#d9b45a'],k:'leather'},
  {id:'star',n:'Star',c:['#2f4f86','#f2c23a'],star:1},
  {id:'heart',n:'Heart',c:['#e85a7a','#f4d0d8'],heart:1},
  {id:'gauze',n:'Gauze and plaster',c:['#fbf8f0','#e8b088'],gauze:1},
  {id:'daisy',n:'Daisy',c:['#5a8a5a','#fbf7ea','#f0b83a'],flower:1}],
 draw(K,s,c){const f=K.fab(s.k||(s.gauze?'cotton':'felt'),c[0],{cr:.3}),EX=.076,EY=.046;
  face(K,()=>{const O=a=>{const x=S(a),y=C(a);if(s.star){const q=((a/TAU*5)%1+1)%1,z=1-ab(q*2-1),r=1/mix(1/.092,1/.058,z);return[x*r,y*r];}if(s.heart){const h=heartP(.078)[0]&&[Math.pow(S(a),3)*.078,(12.6*C(a)-3.6*C(2*a)-1.4*C(3*a)-.5*C(4*a))/14.6*.080];return h;}const l=supl(x,y,s.gauze?5:2.3);return[x*l*(s.gauze?.066:.064),y*l*(s.gauze?.070:y<0?.074:.062)];},n=s.star?40:36,
    P=(u,v,d=0)=>{const[x,y]=O(u*TAU);return FP(EX+x*v,EY+y*v,.004+.0135*(1-v*v*v)+d);};
   if(s.flower){daisyBig(K,EX,EY,c);}else{K.sheet((u,v)=>P(u,1-v*.999),n,6,f,{closed:1,th:.004,inn:0,from:[0,0,0],cr:60,uvs:(u,v)=>{const[x,y]=O(u*TAU);return[x*(1-v),y*(1-v)];}});
    if(!s.gauze)K.tube([...Array(n)].map((_,i)=>P(i/n,1,.0012)),s.star||s.heart?.0040:.0032,6,K.fab(s.star||s.heart?'cord':s.k||'felt',c[1],{cr:0}),{loop:1,n:n+8,...(s.star?{ten:.1}:{})});}
   K.stc=s.k?'#e8c890':s.star?c[1]:'#6a6870';if(s.k||s.id==='black')K.tube([...Array(30)].map((_,i)=>P(i/30,.84,.0022)),.0010,3,K.fab('stitch',K.stc,{cr:0,s:.009}),{loop:1,n:34,ink:0});
   if(s.k)K.at(...P(0,.02,.002),()=>{disc(K,.013,K.fab('metal',c[2],{cr:0}),{h:.003,dome:.3});for(const a of[0,1,2,3])K.at(S(a*PI/2+.78)*.022,C(a*PI/2+.78)*.022,-.002,()=>K.ball(.0034,K.fab('metal',c[2],{cr:0}),{seg:7,lat:4,ink:0}));},-.24,.37,0);
   if(s.gauze){/* a folded pad held by two strips of plaster */for(const rz of[.62,-.62])K.sheet((u,v)=>{const x=(u-.5)*.215,y=(v-.5)*.021,X=EX+x*C(rz)-y*S(rz),Y=EY+x*S(rz)+y*C(rz),q=hyp(X-EX,Y-EY)/.068;return FP(X,Y,.0050+.0165*(1-ss(.70,1.35,q))+(rz<0?.0018:0));},16,2,K.fab('smooth',c[1],{cr:.2}),{th:.0014,inn:0,from:[0,0,0]});return;}
   /* the string round his head: up over the other brow, down under the ear on this side */const a1=s.star?.055:.058,L=[],e=[EX+a1*.8,EY-.004],b=[EX-a1*.8,EY+.040];for(let i=0;i<=26;i++){const t=i/26;/* a great circle through both ends */const A=FP(...e,.0014),B=FP(...b,.0014);const nrm=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=hyp(...nrm),N=nrm.map(v=>v/l),r=.2076,U=A.map(v=>v/hyp(...A)),W=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]],w=Math.acos(mx(-1,mn(1,(A[0]*B[0]+A[1]*B[1]+A[2]*B[2])/(hyp(...A)*hyp(...B))))),g=-t*(TAU-w);L.push([0,1,2].map(q=>(U[q]*C(g)+W[q]*S(g))*r));}
   K.tube(L,s.k?[.0055,.0016]:.0024,6,K.fab(s.k||'cord',c[s.flower?0:1],{cr:0}),{n:52,ref:[0,1,0],ink:s.k?1:0});
  });}});
function daisyBig(K,x,y,c){onF(K,x,y,()=>{const f=K.fab('felt',c[1],{cr:0});for(const[r,n,z,o]of[[.082,10,.004,0],[.062,9,.009,.3]])for(let i=0;i<n;i++)K.at(0,0,z+(i%2)*.0014,()=>K.sheet((u,v)=>{const w=r*.46*(.45+.75*S(PI*mn(1,.15+v*.72)))*(v>.94?.75:1);return[(u-.5)*w,r*(.14+.86*v),.006*S(v*2.4)-r*.16*v*v-ab(u-.5)*.006];},2,4,f,{from:[0,r*.5,-1],th:.0018,inn:0}),0,0,o+i/n*TAU);K.at(0,0,.008,()=>K.along([0,0,0],[0,0,1],()=>K.lathe([[.026,0],[.027,.006],[.020,.013]],18,K.fab('fleece',c[2],{cr:0,sc:.5}),{dome:.2})));},.004);}
/* ================= moustaches ================= */
/* hair from a line: side m, pts [x,y,d], r(t) half its height; strands on top */
const hairs=(K,f,f2,m,pts,r,o={})=>{const P=pts.map(([x,y,d])=>ab(x)<.17&&!o.free?FP(m*x,y,d):[m*x,y,d]);K.tube(P,t=>[r(t),r(t)*(o.flat??.75)],9,f,{n:o.n||18,ref:[0,1,0]});const k=o.k??3;for(let i=0;i<k;i++){const e=(i/(k-1||1)-.5)*1.25;K.tube(P.map((p,j)=>{const t=j/(P.length-1),q=r(t);return[p[0]*1.0,p[1]+e*q*.92,p[2]+q*(o.flat??.75)*Math.sqrt(1-e*e*.8)*.92];}),t=>mx(.0008,r(t)*.20),4,f2,{n:o.n||18,ink:0});}};
CLO.add({id:'moustache',n:'Moustache',slot:'face',cat:'extras',
 styles:[{id:'bar',n:'Classic',c:['#4a2e1e']},
  {id:'curl',n:'Curled',c:['#26201e'],curl:1},
  {id:'brush',n:'Brush',c:['#6a4a30'],brush:1},
  {id:'long',n:'Long ends',c:['#d8d4c8'],long:1},
  {id:'line',n:'Thin line',c:['#1f1b1a'],line:1},
  {id:'party',n:'On a stick',c:['#2a2422','#d8322c','#fbf4e4'],stick:1}],
 draw(K,s,c){const f=K.fab('fur',c[0],{cr:0}),f2=K.fab('fur',K.shade(c[0],.16),{cr:0});
  face(K,()=>{for(const m of[-1,1]){
    if(s.curl)hairs(K,f,f2,m,[[.003,-.034,.007],[.035,-.040,.009],[.080,-.034,.009],[.125,-.022,.012],[.158,.004,.020],[.166,.034,.026],[.148,.050,.032],[.133,.036,.034],[.143,.024,.035]],t=>.0108*(1-.80*ss(.05,.9,t)),{n:30});
    else if(s.brush){hairs(K,f,f2,m,[[.002,-.030,.007],[.030,-.036,.010],[.062,-.038,.008],[.088,-.036,.003]],t=>.0165*(1-.45*t*t),{k:2});for(let i=0;i<9;i++){const x=.004+i*.0095;K.tube([FP(m*x,-.026,.018),FP(m*(x+.003),-.042,.018),FP(m*(x+.005),-.056+.004*S(i*3)-i*-.0010,.012)],t=>.0052*(1-.75*t),5,i%2?f2:f,{n:4,ink:i%2});}}
    else if(s.long)hairs(K,f,f2,m,[[.002,-.030,.008],[.040,-.040,.011],[.090,-.034,.010],[.136,-.040,.010],[.156,-.085,.012],[.152,-.135,.030],[.150,-.190,.050],[.156,-.225,.058]].map((p,i)=>i<5?p:p),t=>.0125*(1-.86*ss(.3,1,t))+.0008,{n:30,k:4});
    else if(s.line)K.tube([[.004,-.030,.0085],[.040,-.036,.0095],[.085,-.030,.0085],[.110,-.020,.007]].map(([x,y,d])=>FP(m*x,y,d)),t=>[.0046*(1-.75*t)+.0006,.0026],6,f,{n:14,ref:[0,1,0]});
    else hairs(K,f,f2,m,[[.002,-.030,.007],[.032,-.039,.010],[.078,-.036,.010],[.118,-.030,.010],[.146,-.014,.013],[.158,.006,.018]],t=>.0155*(1-.88*ss(.15,1,t))+.0006,{n:20});}
   if(s.long)for(const m of[-1,1]);
   if(s.stick){/* a paper moustache on a striped stick, as at a party */const q=FP(.112,-.034,.014);K.sway(.12,()=>K.tube([[q[0],q[1]-.004,q[2]],[q[0]+.030,-.150,q[2]+.022],[q[0]+.054,-.235,q[2]+.036]],.0044,8,K.fab('patent',c[1],{pat:'stripes',s:.022,a:0,c2:c[2],cr:0}),{n:10}));}
  });}});
/* ================= beards ================= */
CLO.add({id:'beard',n:'Beard',slot:'face',cat:'extras',
 styles:[{id:'full',n:'Classic',c:['#5a3a26'],L:.045,mo:1},
  {id:'long',n:'Long and white',c:['#f0ece2'],L:.215,mo:1,pt:1},
  {id:'braid',n:'Braids',c:['#b8622e','#d9b45a'],L:.035,mo:1,br:1},
  {id:'goat',n:'Goatee',c:['#2a2220'],goat:1,L:.060},
  {id:'round',n:'Seaman',c:['#c9c4b8'],L:.014,thin:1},
  {id:'curls',n:'Curls',c:['#2f2622'],curls:1,L:.030}],
 draw(K,s,c){const f=K.fab('fur',c[0],{cr:0}),f2=K.fab('fur',K.shade(c[0],.15),{cr:0}),f3=K.fab('fur',K.shade(c[0],-.18),{cr:0}),me=K.fab('metal',c[1]||'#d9b45a',{cr:0});
  face(K,()=>{const AZ=s.goat?.36:1.62,e0=x=>s.goat?-.80-.10*x*x:mix(-.80,.16,Math.pow(ab(x),1.7)),D=(az,el,r)=>[S(az)*C(el)*r,S(el)*r,C(az)*C(el)*r],
    /* x -1..1 across, v down from the skin's edge over the chin to the tip */
    L=x=>s.L*(s.pt?Math.pow(mx(0,1-x*x*1.25),1.4):s.goat?Math.pow(mx(0,1-x*x),.8):mx(0,1-x*x*1.3)),e1=x=>s.goat?-1.12:mix(-1.18,.06,Math.pow(ab(x),3.4)),
    P=(x,v,h=0)=>{const w=ab(x),k=ss(.30,1,v),lw=ss(1,.35,w),th=(s.thin?.020:s.goat?.022:.032)*(1-.55*w*w),el=mix(e0(x),e1(x),v),q=D(x*AZ,el,.204+h+th*Math.pow(S(PI*mn(.80,.05+.75*v)),.75));const nr=s.pt?1-.45*k*lw:1;return[q[0]*nr,q[1]-L(x)*k,q[2]+(.040+.30*mn(.12,L(x)))*k*lw*(s.thin?.6:1)];},
    Q=(x,v)=>{/* over the tip and back under his chin */if(v<=.8)return P(x,v/.8);const p=P(x,1),t=(v-.8)/.2,q=[p[0]*.80,p[1]+.016+.30*L(x),p[2]-.050*ss(1,.5,ab(x))-.012];return p.map((a,i)=>mix(a,q[i],t));};
   const sw=q=>.55*ss(-.17,-.36,q[1]-.8+.0);
   K.sway(p=>s.pt||s.br?.5*ss(.63,.44,p[1]):.0,()=>{
    if(s.curls){let k=7;const rn=()=>(k=k*16807%2147483647)/2147483647,N=s.goat?0:64;K.sheet((u,v)=>Q((u-.5)*2,v),22,8,f3,{th:.002,inn:0,from:[0,-.05,0],cr:70});for(let i=0;i<N;i++){const x=((i*.618)%1-.5)*1.92,v=.08+.86*((i*.381+.13*rn())%1),p=P(x,v,.002),r=.0155+.006*rn();K.at(...p,()=>K.raw(...CLO.ball(r,8,5,(a,b)=>1+.10*S(a*3+b*3)),i%3===0?f2:f,{cr:70}));}}
    else{K.sheet((u,v)=>{const x=(u-.5)*2,p=Q(x,v),g=.0035*S(x*(s.goat?14:46)+S(v*5)*1.3)*ss(0,.25,v);return[p[0],p[1]-(v>.6&&v<.9?.010*ab(S(x*(s.goat?9:19)))*(s.thin?.5:1):0),p[2]+g];},s.goat?18:46,11,f,{th:.002,inn:0,from:[0,-.05,0],cr:70,uvs:(u,v)=>[(u-.5)*.5,v*(.12+s.L)]});
     const n=s.goat?5:s.pt?15:13;for(let i=0;i<n;i++){const x0=((i+.5)/n-.5)*2*.90,k=.25+.25*ab(S(i*2.1));K.tube([...Array(7)].map((_,j)=>{const v=k*.35+j/6*(.98-k*.35);return P(x0*(1-.05*v)+.02*S(j*1.4+i),v,.0035+.0025*S(PI*j/6));}),t=>.0052*S(PI*(.08+.88*t))*(s.thin?.7:1),4,i%3?f2:f3,{n:10,ink:0});}}
    if(s.br)for(const m of[-1,1]){/* two plaits with gold rings */const X=m*.052,Y=-.236,Z=.150;for(let i=0;i<7;i++){const y=Y-i*.0205,r=.0165-.0011*i;for(const e of[-1,1])K.at(X+m*.004*i+e*r*.42,y+(e>0?.010:0),Z+.004*i,()=>K.raw(...CLO.ball(r,9,6,()=>1),e>0?f:f2,{cr:70}),0,0,e*.6);}K.at(X+m*.028,Y-.146,Z+.028,()=>{K.lathe([[.0100,-.007],[.0125,-.005],[.0125,.005],[.0100,.007]],14,me,{cap:0});K.lathe([[.0085,.004],[.0110,-.016],[.0060,-.034],[.0010,-.044]],10,f,{cap:0});});}
   });
   if(s.mo)for(const m of[-1,1])hairs(K,f,f2,m,s.pt?[[.002,-.030,.008],[.040,-.040,.011],[.090,-.034,.010],[.134,-.044,.012],[.150,-.085,.018]]:[[.002,-.030,.007],[.034,-.039,.010],[.080,-.036,.010],[.124,-.038,.011],[.145,-.066,.014]],t=>.0135*(1-.55*t),{n:16});
   if(s.goat)for(const m of[-1,1])hairs(K,f,f2,m,[[.003,-.034,.004],[.040,-.043,.005],[.085,-.037,.004]],t=>.0070*(1-.6*t),{n:10,k:0});
  });}});
/* ================= noses ================= */
CLO.add({id:'nose',n:'Nose',slot:'face',cat:'extras',
 styles:[{id:'clown',n:'Classic',c:['#d8202a']},
  {id:'pig',n:'Pig',c:['#f2a0b0','#c8627a']},
  {id:'carrot',n:'Carrot',c:['#e8762f','#5a8a3a']},
  {id:'cat',n:'Cat',c:['#e88a9a','#2a2422']},
  {id:'beak',n:'Beak',c:['#f2b02a','#d8622a']},
  {id:'joke',n:'Joke glasses',c:['#1f1d20','#e8b08a']}],
 draw(K,s,c){const f=K.fab(s.id==='carrot'?'felt':s.id==='cat'?'velvet':'patent',c[0],{cr:0});
  face(K,()=>{const id=s.id;if(id==='clown')onF(K,0,-.004,()=>{K.raw(...CLO.ball(.036,20,13,()=>1),K.fab('fleece',c[0],{cr:0,sc:.35}),{cr:80});for(const[x,y,r]of[[-.012,.015,.0062],[-.004,.021,.0030]])K.at(x,y,Math.sqrt(.0361*.0361-x*x-y*y)-.0006,()=>disc(K,r,K.fab('smooth','#fff6f0',{cr:0}),{h:.0007,n:12}),-.4,-.35,0);},.022);
   else if(id==='pig')onF(K,0,-.006,()=>K.along([0,0,0],[0,.10,1],()=>{K.lathe([[.030,-.012],[.033,.004],[.031,.022],[.036,.028],[.0375,.034],[.034,.0385],[.022,.0375]],26,f,{sx:1.12,sz:.86,dome:-.02,cr:60});const d=K.fab('smooth',c[1],{cr:0});for(const m of[-1,1])K.at(m*.0135,.0372,0,()=>K.lathe([[.0072,-.001],[.0070,.0012]],12,d,{sz:1.45,dome:.05,ink:0}));}));
   else if(id==='carrot')onF(K,0,-.006,()=>K.along([0,-.0,-.006],[.10,.06,1],()=>{const P=[];for(let i=0;i<=16;i++){const t=i/16;P.push([.0290*Math.pow(1-t,.72)+.0012+(i%3===1?-.0014:0)*(1-t),t*.150]);}K.lathe(P,16,f,{cr:50});const d=K.fab('smooth',K.shade(c[0],-.35),{cr:0});for(const[y,a]of[[.022,.2],[.047,1.6],[.040,-1.2],[.075,.5],[.098,-.7]]){const r=.0290*Math.pow(1-y/.150,.72)+.0012;K.tube([-.5,0,.5].map(e=>[S(a+e)*r*1.01,y,C(a+e)*r*1.01]),.0011,3,d,{n:4,ink:0});}/* the green, behind his nose */for(let i=0;i<7;i++){const a=i/7*TAU;K.at(0,.004,0,()=>K.sheet((u,v)=>[(u-.5)*.013*S(PI*mn(1,.12+v*.9)),.002+.004*v,.026+.030*v],1,3,K.fab('felt',c[1],{cr:0}),{th:.0016,inn:0,from:[0,-1,0]}),0,a,0);}}));
   else if(id==='cat'){const w=K.fab('smooth',c[1],{cr:0});onF(K,0,-.018,()=>{K.sheet((u,v)=>{const a=u*TAU,r=.021*(1-.30*S(a*1.0+PI/2)*-1*.0-.22*C(3*a)*1),q=1-v;return[S(a)*r*q*1.15,-C(a)*r*q*.92,.004+.016*Math.sqrt(mx(0,1-q*q))];},24,5,f,{closed:1,th:.002,inn:0,from:[0,0,-1],cr:80});});for(const m of[-1,1])for(let i=0;i<3;i++){const y=[.006,-.014,-.034][i];K.tube([FP(m*.134,y-.004,.002),[m*.188,y+.004-(i-1)*.010,.128],[m*.250,y+.004-(i-1)*.030,.118]],t=>.0022*(1-.75*t),4,w,{n:10,ink:0});}/* a few dots */for(const m of[-1,1])for(const[x,y]of[[.140,.016],[.146,-.006],[.140,-.026]])onF(K,m*x,y,()=>disc(K,.0036,w,{h:.0006,n:8}),.0012);}
   else if(id==='beak'){const g=K.fab('patent',c[1],{cr:0});onF(K,0,-.002,()=>{K.tube([[0,.004,-.010],[0,.010,.030],[0,.004,.068],[0,-.018,.092],[0,-.040,.094]],t=>[.0330*(1-Math.pow(t,1.7))+.0012,.0285*(1-Math.pow(t,1.5))+.0012],16,f,{n:16,ref:[1,0,0]});K.tube([[0,-.022,-.002],[0,-.022,.030],[0,-.030,.056]],t=>[.0215*(1-t*.86),.0085*(1-t*.8)],12,g,{n:8,ref:[1,0,0]});for(const m of[-1,1])K.at(m*.0175,.026,.034,()=>K.ball(.0040,K.fab('smooth','#5a3a1a',{cr:0}),{seg:7,lat:4,sy:.6,ink:0}));});}
   else{/* round rims, bushy brows, a big nose, a moustache */const EX=.076,EY=.047,fu=K.fab('fur','#2a2220',{cr:0}),f2=K.fab('fur','#4a3c36',{cr:0}),sk=K.fab('rubber',c[1],{cr:0});for(const m of[-1,1]){const fn=a=>[m*EX+S(a)*.056,EY+C(a)*.060];K.tube([...Array(36)].map((_,i)=>GP(...fn(i/36*TAU))),.0066,8,f,{loop:1,n:38});arm(K,m,m*(EX+.052),EY+.022,.0062,f);hairs(K,fu,f2,m,[[.026,.122,.016],[.060,.136,.017],[.104,.130,.013],[.130,.110,.010]],t=>.0135*(1-.55*t),{n:12,k:3});hairs(K,fu,f2,m,[[.002,-.036,.014],[.036,-.041,.013],[.072,-.040,.009],[.096,-.036,.006]],t=>.0165*(1-.5*t),{n:12,k:3});}
    K.sheet((u,v)=>{/* the nose of rubber: a round tip, two wings */const a=(u-.5)*PI*1.12,w=mix(.012,.027,ss(.1,.8,v))+.006*Math.exp(-Math.pow((v-.82)*6,2)),z=mix(.008,.050,Math.pow(v,1.25))*(1-Math.pow(ss(.84,1,v),2)*.75);const p=FP(0,mix(.074,-.028,v),.014);return[S(a)*w,p[1],p[2]-.008+C(a)*z];},14,12,sk,{th:.003,inn:0,from:[0,.02,.12],cr:75});}
  });}});
/* ================= masks ================= */
/* x along his face, y up, also beyond the edge of what one sees from the front */
const WP=(x,y,d=0)=>{const el=Math.asin(cl((y/.2+1)/2)*2-1),k=.2*C(el),a=ab(x)/k,az=a<.72?Math.asin(a):Math.asin(.72)+(a-.72)*1.25,r=.2065+d;return[sg(x)*S(az)*C(el)*r,S(el)*r,C(az)*C(el)*r];};
CLO.add({id:'facemask',n:'Mask',slot:'face',cat:'extras',
 styles:[{id:'domino',n:'Classic',c:['#26242a','#26242a']},
  {id:'plume',n:'Feathers',c:['#5a2a7a','#e0b84a','#2f9a8a'],plume:1,k:'velvet'},
  {id:'cat',n:'Cat',c:['#fbf6ea','#d8322c','#e0b84a'],cat:1,k:'patent'},
  {id:'wing',n:'Butterfly',c:['#e8822f','#26242a','#f2d05a'],wing:1},
  {id:'fox',n:'Fox',c:['#d8682a','#fbf4e4','#26242a'],fox:1},
  {id:'joker',n:'Diamonds',c:['#c8322f','#f0e2b8','#e0b84a'],joker:1,k:'satin'}],
 draw(K,s,c){const f=K.fab(s.k||'felt',c[0],{cr:0,...(s.joker?{pat:'argyle',c2:c[1],c3:c[2],s:.052}:{})}),ed=K.fab(s.plume||s.cat||s.joker?'metal':s.wing||s.fox?'felt':'cord',s.joker||s.cat?c[2]:s.fox?c[2]:c[1],{cr:0}),EX=.076,EY=.046,HW=.052,HH=.066;
  /* half an outline from the middle on top outwards and back to the middle */const A=s.wing?[[0,.092],[.030,.118],[.080,.160],[.150,.182],[.218,.150],[.226,.085],[.190,.034],[.178,.018],[.196,-.030],[.172,-.074],[.146,-.060],[.132,-.026],[.088,-.026],[.040,-.024],[.014,-.006],[0,.006]]:s.cat?[[0,.112],[.040,.124],[.080,.176],[.120,.150],[.152,.106],[.166,.050],[.146,-.002],[.100,-.026],[.046,-.026],[.022,-.030],[0,-.034]]:s.fox?[[0,.128],[.038,.126],[.090,.182],[.124,.140],[.156,.096],[.178,.036],[.152,-.004],[.100,-.026],[.046,-.026],[.020,-.032],[0,-.036]]:s.plume?[[0,.104],[.050,.132],[.110,.142],[.180,.128],[.170,.060],[.148,-.002],[.100,-.028],[.050,-.026],[.018,-.004],[0,.012]]:[[0,.096],[.046,.122],[.108,.128],[.162,.106],[.174,.052],[.150,-.004],[.100,-.028],[.050,-.026],[.018,-.002],[0,.014]];
  const L=[],n=A.length;for(let i=0;i<n-1;i++){const a=A[mx(0,i-1)],b=A[i],d=A[i+1],e=A[mn(n-1,i+2)],m=s.wing?3:4;for(let j=0;j<m;j++){const t=j/m;L.push([0,1].map(q=>.5*(2*b[q]+(d[q]-a[q])*t+(2*a[q]-5*b[q]+4*d[q]-e[q])*t*t+(3*b[q]-a[q]-3*d[q]+e[q])*t*t*t)));}}L.push(A[n-1]);for(let j=1;j<5;j++)L.push([0,mix(A[n-1][1],A[0][1],j/5)]);const N=L.length,bump=(x,y)=>.0045+(s.fox||s.cat?.030*Math.exp(-(x*x*2600+Math.pow(y+.024,2)*900)):.008*Math.exp(-x*x*1500))+(s.wing?.05*ss(.15,.24,ab(x)):0);
  face(K,()=>{for(const m of[-1,1]){const P=(i,v,d=0)=>{const[x,y]=L[(i%N+N)%N],a=Math.atan2((x-EX)/HW,(y-EY)/HH),X=mix(EX+S(a)*HW,x,v),Y=mix(EY+C(a)*HH,y,v);return WP(m*X,Y,bump(X,Y)+d);};
    K.sheet((u,v)=>P(Math.round(u*N),v),N,5,f,{closed:1,th:.0035,inn:0,from:[0,0,0],cr:60,uvs:(u,v)=>{const[x,y]=L[Math.round(u*N)%N],a=Math.atan2((x-EX)/HW,(y-EY)/HH);return[mix(EX+S(a)*HW,x,v)+(s.joker?.013:0),mix(EY+C(a)*HH,y,v)];}});
    const out=[...Array(N-4)].map((_,i)=>P(i,1,.002));K.tube(out,s.id==='domino'?.0024:.0036,5,ed,{n:N+6,ten:.3});K.tube([...Array(28)].map((_,i)=>{const a=i/28*TAU,x=EX+S(a)*HW,y=EY+C(a)*HH;return WP(m*x,y,bump(x,y)+.002);}),s.id==='domino'?.0022:.0032,5,s.wing?K.fab('felt',c[1],{cr:0}):ed,{loop:1,n:34});
    if(s.wing){const g=K.fab('felt',c[2],{cr:0}),bk=K.fab('felt',c[1],{cr:0});for(const T of[[[.080,.130],[.110,.158],[.150,.170]],[[.112,.104],[.150,.140],[.206,.136]],[[.126,.070],[.170,.090],[.222,.092]],[[.126,.020],[.160,.004],[.186,-.040]]])K.tube(T.map(([x,y])=>WP(m*x,y,bump(x,y)+.0035)),t=>.0040*(1-.4*t),4,bk,{n:8,ink:0});for(const[x,y,r]of[[.196,.122,.0085],[.205,.095,.0065],[.172,.150,.0070],[.178,-.044,.0075],[.166,-.024,.0055]])K.at(...WP(m*x,y,bump(x,y)+.0036),()=>disc(K,r,g,{h:.001,n:12}),0,m*Math.asin(mn(1,x/.2)),0);}
    if(s.plume){const Q=[c[0],c[2],c[1]].map(q=>K.fab('feather',q,{cr:0}));for(let i=0;i<5;i++){const x=.030+i*.032,y=[.114,.126,.132,.128,.112][i];K.at(...WP(m*x,y,.004),()=>K.sway(p=>.35*ss(.95,1.15,p[1]),()=>feather(K,Q[i%3],.130+.020*S(i*1.7+1),.040,{b:m*.28,nv:6,z:-.22,d:{inn:0}})),-.30,m*x*3.2,-m*(.10+i*.17));}for(let i=0;i<7;i++){const x=.022+i*.024,y=L[mn(N-1,Math.round(i*2.6+2))];K.at(...WP(m*y[0],y[1]-.006,.009),()=>K.ball(.0042,K.fab('patent',i%2?c[2]:'#fbf6ea',{cr:0}),{seg:7,lat:4,ink:0}));}}
    if(s.cat||s.fox){/* ears folded up, painted lines, whiskers */const r=K.fab(s.cat?'patent':'felt',s.cat?c[1]:c[1],{cr:0});K.sheet((u,v)=>{const w=(1-v)*.030;return WP(m*(.084+.004*v+(u-.5)*w),.122+.040*v,.0085);},3,3,s.cat?r:K.fab('felt',c[2],{cr:0}),{th:.001,inn:0,ink:0,from:[0,0,0]});
     if(s.cat){for(const T of[[[.132,.090],[.150,.076],[.156,.052]],[[.024,.104],[.034,.120],[.052,.126]],[[.128,.000],[.108,-.014],[.086,-.021]]])K.tube(T.map(([x,y])=>WP(m*x,y,bump(x,y)+.0036)),t=>.0040*S(PI*(.12+.8*t)),5,r,{n:9,ink:0});}
     else{/* white cheeks */K.sheet((u,v)=>{const x=mix(.050,.166,u),y0=L.filter(q=>q[1]<.02&&q[0]>.02).reduce((a,q)=>ab(q[0]-x)<ab(a[0]-x)?q:a)[1],y=y0+.004+(v)*.036*S(PI*mn(1,.15+u*.85));const e=hyp((x-EX)/HW,(y-EY)/HH);return WP(m*x,e<1.06?EY-Math.sqrt(mx(0,1.12-Math.pow((x-EX)/HW,2)))*HH:y,bump(x,y)+.0034);},12,2,r,{th:.0008,inn:0,ink:0,from:[0,0,0]});}
     for(let i=0;i<3;i++)K.tube([WP(m*.040,-.022+i*.004,.026),[m*.150,-.014-i*.012+.010,.205],[m*.232,.010-i*.026,.170]],t=>.0014*(1-.6*t),3,K.fab('smooth',s.cat?'#8a857a':'#2a2422',{cr:0}),{n:10,ink:0});}
    /* the ribbon to the back of his head */const e=s.wing?.176:s.joker||s.plume?.164:.166,a0=Math.asin(mn(.985,e/.2/.97));K.tube([...Array(11)].map((_,i)=>{const a=m*mix(a0,PI-.02,i/10),y=mix(.052,.030,i/10),r=Math.sqrt(.2082*.2082-y*y);return[S(a)*r,y,C(a)*r];}),[.0070,.0014],6,K.fab('satin',s.plume||s.joker?c[2]:s.cat||s.fox?c[1]:c[s.wing?1:0],{cr:.1}),{n:20,ref:[0,1,0]});}
   if(s.cat||s.fox)onF(K,0,-.026,()=>K.sheet((u,v)=>{const a=u*TAU,r=.0125*(1+.25*C(3*a)),q=1-v;return[S(a)*r*q*1.15,C(a)*r*q*.85,.001+.007*Math.sqrt(mx(0,1-q*q))];},18,3,K.fab('patent',s.cat?c[1]:c[2],{cr:0}),{closed:1,th:.001,inn:0,from:[0,0,-1],cr:80}),.034);
   if(s.plume||s.joker)K.at(...WP(0,s.plume?.088:.082,.016),()=>K.along([0,0,0],[0,.35,1],()=>{K.lathe([[.0165,-.002],[.0170,.003],[.0130,.0055]],16,K.fab('metal',c[s.plume?1:2],{cr:0}),{sz:1.25});K.lathe([[.0120,.003],[.0100,.0085],[.0055,.0105]],10,K.fab('patent',s.plume?c[2]:'#2f6fa8',{cr:0}),{cr:16,dome:.1,sz:1.25});}));
   if(s.joker)for(const m of[-1,1])K.sway(.6,()=>K.at(...WP(m*.176,.030,.010),()=>{K.tube([[0,.006,0],[0,-.020,0]],.0014,4,ed,{n:1,ink:0});K.at(0,-.032,0,()=>{K.ball(.0130,ed,{seg:12,lat:7});K.box(.017,.0022,.0275,K.fab('smooth','#3a2a18',{cr:0}),{ch:0,ink:0});});}));
   K.at(0,.030,-.2095,()=>K.at(0,0,0,()=>bow(K,K.fab('satin',s.plume||s.joker?c[2]:s.cat||s.fox?c[1]:c[s.wing?1:0],{cr:.1}),{w:.032,h:.020,d:.010,tails:[.095,.028],sw:.7}),0,PI,0));
  });}});
/* ================= bandit's scarf ================= */
CLO.add({id:'bandit',n:"Bandit's scarf",slot:'face',cat:'extras',
 styles:[{id:'red',n:'Classic',c:['#b8302c','#fbf4e4'],pat:{pat:'paisley',s:.042}},
  {id:'grin',n:'Grin',c:['#26242a','#fbf6ea','#c8322f'],grin:1},
  {id:'mo',n:'Moustache',c:['#f0e6d0','#3a2a20'],mo:1},
  {id:'knit',n:'Knitted',c:['#3f6a8a','#f4efe2'],k:'knit',pat:{pat:'fairisle',s:.110},tube:1},
  {id:'dots',n:'Dots',c:['#2f5a4a','#f2d05a'],pat:{pat:'dots',s:.026,k:.5}}],
 draw(K,s,c){const f=K.fab(s.k||'cotton',c[0],{...(s.pat||{}),c2:c[1],c3:c[1],cr:s.tube?0:.4}),TX=CLO.m.TX,TZ=CLO.m.TZ;
  face(K,()=>{if(s.tube){/* a knitted tube pulled up over his nose */const P=(u,v,d=0)=>{const a=u*TAU-PI,el=mix(-.13+.10*C(a),-1.10,v),r=.212+.010*S(PI*mn(1,v*1.2))+.0025*S(v*22)+d;return[S(a)*C(el)*r,S(el)*r-.030*ss(.6,1,v),C(a)*C(el)*r+.018*ss(.5,1,v)];};K.sheet((u,v)=>P(u,v),44,11,f,{closed:1,th:.006,from:[0,-.05,0],cr:60,uvs:(u,v)=>[(u*TAU-PI)*.20,-v*.19]});const rb=K.fab('rib',c[1],{cr:0});K.tube([...Array(44)].map((_,i)=>P(i/44,.0,.001)),[.0095,.0062],7,rb,{loop:1,n:50,ref:[0,1,0]});return;}
   const P=(u,v,d=0)=>{/* a cloth folded to a triangle: over his nose, the point on his chest */const a=(u-.5)*2*(PI-.12),w=ab(u-.5)*2,e0=-.10+.02*C(a)-.10*w,low=Math.pow(mx(0,1-w*1.05),.85),el=mix(e0,mix(e0-.22,-.98,ss(.0,.5,low)),v),r=.2115+.008*S(PI*v)+.0030*S(a*9+v*4)*ss(.1,.6,v)*ss(0,.2,w)+d,k=ss(.45,1,v)*low;return[S(a)*C(el)*r*(1-.45*k*low),S(el)*r-.115*k*low,C(a)*C(el)*r+.070*k*low];};
   K.sway(p=>.45*ss(.62,.50,p[1]),()=>{K.sheet((u,v)=>P(u,v),44,13,f,{th:.0035,from:[0,-.05,0],cr:60,uvs:(u,v)=>[(u-.5)*1.15,-v*mix(.05,.24,mx(0,1-ab(u-.5)*2))]});});K.tube([...Array(38)].map((_,i)=>P(i/37,.012,.0015)),[.0048,.0030],6,f,{n:46,ref:[0,1,0]});
   /* knot and ends behind */const kp=[0,-.040,-.215];K.at(...kp,()=>{K.raw(...CLO.ball(.019,12,8,(a,b)=>1+.09*S(a*3+b*2)),f,{cr:70});for(const m of[-1,1])K.sway(.6,()=>K.at(m*.006,-.004,.006,()=>K.sheet((u,v)=>[(u-.5)*.052*(.35+.9*ss(0,.5,v)),-.088*v-(u-.5)*.030*v,.005*S(u*7+v*4)*v+.012*S(v*2.6)],5,7,f,{th:.0028,from:[0,-.04,-1],uvs:(u,v)=>[u*.05,v*.09]}),0,0,m*.55));},0,PI,0);
   if(s.grin||s.mo){/* printed on the cloth: a point at x,y on its front */const T=(x,y,d)=>{const r=.2190+d,z=Math.sqrt(mx(.001,r*r-x*x-y*y));return[x,y,z];},fl=(F2,L,d,ff)=>{const n=L.length,V=[],G=[];const cx=L.reduce((a,q)=>a+q[0],0)/n,cy=L.reduce((a,q)=>a+q[1],0)/n;for(const k of[0,.5,1])for(const[x,y]of L)V.push(T(cx+(x-cx)*k,cy+(y-cy)*k,d));for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;G.push([a,b,b+n,a+n].reverse());}K.raw(V,G,ff,{ink:0,cr:80});};
    if(s.grin){const G2=(h)=>{const L=[];for(let i=0;i<=14;i++){const x=-1+i/7;L.push([x*(.118+h),-.052+.026*x*x+h*(1-x*x)-.0]);}for(let i=13;i>0;i--){const x=-1+i/7;L.push([x*(.118+h),-.120+.094*x*x-h*(1-x*x*.6)]);}return L;},w=K.fab('smooth',c[1],{cr:0}),r=K.fab('smooth',c[2],{cr:0}),bk=K.fab('smooth',c[0],{cr:0});fl(0,G2(.0085),.0008,r);fl(0,G2(0),.0020,w);for(let i=-3;i<=3;i++){const x=i*.028,q=x/.118;K.tube([T(x,-.052+.026*q*q,.0030),T(x*1.02,(-.172+.120*q*q)/2,.0034),T(x*1.03,-.120+.094*q*q,.0030)],.0014,4,bk,{n:4,ink:0});}K.tube([...Array(9)].map((_,i)=>{const q=-1+i/4;return T(q*.116,-.086+.060*q*q,.0032);}),.0013,4,bk,{n:14,ink:0});}
    else for(const m of[-1,1]){const w=K.fab('smooth',c[1],{cr:0}),L=[];for(const[x,y]of[[0,-.050],[.030,-.044],[.066,-.058],[.098,-.060],[.112,-.040],[.104,-.030],[.120,-.032],[.128,-.052],[.112,-.080],[.072,-.090],[.030,-.080],[0,-.066]])L.push([m*x,y]);if(m<0)L.reverse();fl(0,L,.0012,w);}}
  });}});
/* ================= cheeks ================= */
CLO.add({id:'cheeks',n:'Cheeks',slot:'face',cat:'extras',
 styles:[{id:'blush',n:'Blush',c:['#f08a90']},
  {id:'freck',n:'Freckles',c:['#a8643a']},
  {id:'heart',n:'Hearts',c:['#e0384a','#f49ab0']},
  {id:'star',n:'Stars',c:['#f2c23a','#8fd0e8'],star:1},
  {id:'plast',n:'Plasters',c:['#e8b088','#f4d8c0'],plast:1},
  {id:'paint',n:'Face paint',c:['#e8622e','#f2c23a','#2f8a86'],paint:1}],
 draw(K,s,c){const f=K.fab(s.star?'metal':'smooth',c[0],{cr:0}),g=K.fab(s.star?'metal':'smooth',c[1]||c[0],{cr:0}),on=(x,y,L,d,ff,rz=0)=>{/* a flat shape that bends with the skin */const n=L.length,V=[],G=[],q=C(rz),w=S(rz);for(const k of[0,.5,1])for(const[a,b]of L)V.push(WP(x+(a*q-b*w)*k,y+(a*w+b*q)*k,d));for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;G.push([a,b,b+n,a+n].reverse());}K.raw(V,G,ff,{ink:0,cr:80});},ci=(r,n=16,k=1)=>[...Array(n)].map((_,i)=>[S(i/n*TAU)*r,C(i/n*TAU)*r*k]);
  face(K,()=>{for(const m of[-1,1]){
    if(s.id==='blush'){on(m*.152,-.012,ci(.031,22,.86),.0014,f);for(const x of[-.011,.001,.013])K.tube([WP(m*.152+x+.004,.000,.0026),WP(m*.152+x-.004,-.022,.0026)],t=>.0017*S(PI*(.15+.7*t)),4,K.fab('smooth',K.shade(c[0],-.22),{cr:0}),{n:3,ink:0});}
    else if(s.id==='freck')for(const[x,y,r]of[[.138,.006,.0050],[.152,-.006,.0060],[.166,.008,.0045],[.146,-.022,.0050],[.164,-.018,.0055],[.180,-.004,.0045],[.176,-.028,.0040],[.010,-.012,.0045],[.013,.010,.0040],[.004,.030,.0035]])on(m*x,y,ci(r,9,.9),.0014,f);
    else if(s.id==='heart'){on(m*.152,-.010,heartP(.0290,26),.0014,f,-m*.12);on(m*.152,-.007,heartP(.0135,20),.0024,g,-m*.12);on(m*.186,.022,heartP(.0110,18),.0014,g,-m*.3);}
    else if(s.star){on(m*.152,-.008,starP(.031),.0014,f,m*.2);on(m*.186,.022,starP(.0140),.0014,g,-m*.3);on(m*.126,-.034+.0,starP(.0095),.0014,g,.2);on(m*.190,-.026,starP(.0095),.0014,f,.6);}
    else if(s.paint){const P=[c[0],c[1],c[2]].map(q=>K.fab('smooth',q,{cr:0}));for(let i=0;i<3;i++){const L=[];for(let j=0;j<=7;j++){const t=j/7;L.push([(t-.5)*.062,.0062*S(PI*mn(1,.12+t*.88))+.004*S(t*3)]);}for(let j=7;j>=0;j--){const t=j/7;L.push([(t-.5)*.062,-.0062*S(PI*mn(1,.12+t*.88))+.004*S(t*3)]);}on(m*(.162+.004*i),.010-i*.0185,m>0?L:L,.0014,P[i],-m*.16);}}}
   if(s.plast){/* two crossed on one cheek, a small one on his brow */const pl=(x,y,l,w,rz,d)=>{const L=[];for(let i=0;i<20;i++){const a=i/20*TAU,q=supl(S(a),C(a),4.5);L.push([S(a)*q*l/2,C(a)*q*w/2]);}const V=[],F=[],n=20;K.sheet((u,v)=>{const[a,b]=L[Math.round(u*20)%20],k=1-v*.999;return WP(x+(a*C(rz)-b*S(rz))*k,y+(a*S(rz)+b*C(rz))*k,d+.0018*ss(0,.4,v));},20,3,f,{closed:1,th:.0012,inn:0,from:[0,0,0]});on(x,y,[[-w*.42,w*.36],[w*.42,w*.36],[w*.42,-w*.36],[-w*.42,-w*.36]].flatMap((p,i,A)=>{const q=A[(i+1)%4];return[p,[(p[0]+q[0])/2,(p[1]+q[1])/2]];}),d+.0036,g,rz);for(const e of[-1,1])for(const[a,b]of[[.30,.22],[.30,-.22],[.38,0]])on(x+(e*a*l)*C(rz)-b*w*S(rz),y+(e*a*l)*S(rz)+b*w*C(rz),ci(.0016,6),d+.0036,K.fab('smooth',K.shade(c[0],-.4),{cr:0}));};pl(.162,-.012,.068,.024,.65,.0012);pl(.162,-.012,.068,.024,-.65,.0040);pl(-.050,.150,.058,.021,.35,.0012);}
  });}});
}
