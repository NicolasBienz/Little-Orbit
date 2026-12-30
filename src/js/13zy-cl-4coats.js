/* ---------- clothes: coats and jackets ----------  (kit 13zy-cl-0kit / -1tailor, manual notes/clothes.md)
   All in slot coat, worn over a top. What they share stands first:
   coat(K,o) the shell (K.top with room for a shirt, narrow at the neck) · col(K,line,f,o) a collar that stands up against his head (he has no neck) and falls over the shoulders ·
   lap() lapels · tail() the lower half of a long coat, sewn on where the shell ends (part 9: follows both legs, opens when he runs and sits) · cuff, waistband, seams, welts, straps, snaps, toggles, hoods. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,hyp=Math.hypot,{TX,TZ,X0,HC,AL,ss,mix,cl,torR,toArm}=CLO.m,fn=v=>typeof v==='function'?v:()=>v,end=u=>mn(u,1-u);
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),bez=(A,B,D,E,t)=>{const s=1-t,a=s*s*s,b=3*s*s*t,c=3*s*t*t,d=t*t*t;return[0,1,2].map(i=>A[i]*a+B[i]*b+D[i]*c+E[i]*d);};
/* the shell: e room round him, w room in the sleeve, wc at its cuff. op(y) half an open front */
const coat=(K,o)=>{const e=fn(o.e??.028),w=o.w??.026,wc=o.wc??.016,t1=o.t1??.86;return K.top({y0:.325,neck:{f:.572,b:.602},arm:.10,h:.0148,rad:.205,armw:.03,...o,t1,ease:(y,a)=>mix(e(y,a),.013,ss(.545,.600,y)),sw:o.sw||((t,q)=>mix(w+.006*ss(.05,.30,t)*ss(.95,.6,t),wc,ss(t1-.22,t1,t))),slining:o.lining,open:o.op,folds:o.folds===0?0:{pit:.9,waist:.6,elbow:1.2,all:.5,wy:.325,...o.folds}});};
/* a line on the cloth through [height, angle] points */
const ln=(K,P,step=.009)=>{const L=[];for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],n=mx(1,Math.round(hyp(A[0]-B[0],(A[1]-B[1])*.12)/.010));for(let k=0;k<n;k++)L.push(K.spot(mix(A[0],B[0],k/n),mix(A[1],B[1],k/n)).p);}L.push(K.spot(...P[P.length-1]).p);return K.smooth(L,false,null,step);};
/* a dark line on the cloth: the shadow under an edge, as if drawn with ink */const inkl=(K,P,w,f,h=.0007)=>{const l=P[0].p?P:K.smooth(P,false,null,.011);K.band(l,[[w/2,h],[-w/2,h]],K.fab('seam',K.shade(f.c,-.72),{cr:0}),{ink:0});};
/* a felled seam: a fold of cloth with two rows of thread */
const fell=(K,L,f,o={})=>{const w=o.w??.0052;K.band(L,[[w,.0002],[w*.9,.0020],[-w*.9,.0024],[-w,.0002]],f,{ink:0,cr:30});K.band(L,[[-w-.0012,.0005],[-w+.0002,.0006]],K.fab('seam',K.shade(f.c,-.55),{cr:0}),{ink:0});if(o.st!==0)K.stitch(L,{s:-w*.55,n:2,gap:w*1.1,h:.0032,c:o.stc});};
/* a band sewn round an edge (cuff, waistband): e beyond the edge, g over the cloth */
const cuff=(K,L,f,o={})=>{const e=o.e??.022,g=o.g??.008,h=o.h??.0042,th=o.th??.003;for(const l of[].concat(L[0]&&L[0].p?[L]:L)){K.band(l,[[g-.001,-th],[-e*.5,-th],[-e+.001,-th],[-e-.0006,-.0008],[-e+.0006,h*.9],[-e*.5,h*1.12],[g*.6,h],[g,h*.8],[g+.0004,-.0006]],f,{cr:40,...o.d});if(o.st!==0){K.stitch(l,{s:g-.0028,h:h+.0006,c:o.stc});K.stitch(l,{s:-e+.0036,h:h+.0010,c:o.stc});}}};
const metalBtn=(K,s,f,r=.0066,h=.004)=>K.on(s,()=>K.along([0,0,0],[0,0,1],()=>{K.lathe([[r,0],[r*.94,r*.46],[r*.60,r*.34]],9,f,{cr:50,dome:.25,ink:0});}),h);
/* small hard things, light: a plain box, a zip with its pull, a belt with its buckle */
const bx=(K,w,h,d,f,x=0,y=0,z=0)=>{w/=2;h/=2;d/=2;const P=[];for(const c of[-1,1])for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])P.push([x+a*(c>0?w*.88:w),y+b*(c>0?h*.92:h),z+c*d]);K.raw(P,[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],f,{cr:20,ink:0});};
const frame=(q,up)=>{const n=q.n,d=up[0]*n[0]+up[1]*n[1]+up[2]*n[2],e=up.map((v,i)=>v-n[i]*d),l=hyp(...e)||1,b=e.map(v=>v/l);return{p:q.p,n,e2:b,e1:[b[1]*n[2]-b[2]*n[1],b[2]*n[0]-b[0]*n[2],b[0]*n[1]-b[1]*n[0]]};};
const zip=(K,L,o={})=>{const w=o.w??.0075,h=o.h??.0014,c=o.c||'#d9dde2',me=K.fab('metal',c,{cr:0}),l=o.z===0?L:L;K.band(l,[[w,-.0005],[w,h],[-w,h],[-w,-.0005]],K.fab('twill',o.tc||'#22242c',{cr:0}),{ink:0});K.band(l,[[.0032,h],[.0028,h+.0018],[-.0028,h+.0018],[-.0032,h]],K.fab('teeth',c,{s:.0052,cr:0}),{ink:0,uv:(x,y)=>[x,y]});if(o.at!==null)pull1(K,l[Math.round((l.length-1)*(o.at??1))],me,h,o.dn,o.k);};
const pull1=(K,q,me,h,dn=[0,-1,0],k=1)=>K.on(frame(q,dn.map(v=>-v)),()=>{bx(K,.0092,.0105,.0042,me,0,0,.0008);bx(K,.0040,.0050,.0022,me,0,-.0065,.0022);bx(K,.0066,.0165,.0022,me,0,-.0165,.0020);},h+.0018,0,k);
const belt=(K,y,w,f,o={})=>{const h=o.h??.0050,o0=o.off??.001,L=o.L||K.ringAt(y),m=o.m;K.band(L,[[w/2,o0],[w*.46,o0+h],[-w*.46,o0+h],[-w/2,o0]],f,{cr:34,ink:o.ink});if(o.stc!==undefined)for(const s of[-1,1])K.stitch(L,{s:s*w*.36,h:o0+h+.0006,c:o.stc});const q=K.spot(fn(y)(o.a||0),o.a||0);if(m)K.on(q,()=>{const H=w*.70,W=w*(o.bw??.66),t=.0046;bx(K,W*2+t,t,t,m,0,H);bx(K,W*2+t,t,t,m,0,-H);bx(K,t,H*2,t,m,W);bx(K,t,H*2,t,m,-W);bx(K,W*2,.0026,.0026,m,-W*.1,0,.0016);const d=K.fab('smooth','#15100e',{cr:0});for(let i=0;i<3;i++)bx(K,.0030,.0030,.0008,d,W+.012+i*.010,0,-.0012);},o0+h+.0014);return L;};
/* a loop on a belt */const loop=(K,q,h,w,f,off)=>K.patch(q,v=>[-w,w,-h+2*h*v],f,{th:.0026,off,nu:1,nv:3,ink:0});
/* the collar. L the neck line (loop or open in front), profile: up against his head to the crest (yf in front, yb behind), then over and down w(u) wide on the shoulders. u 0 his left front .. 1 his right front.
   o: w, sk(u) how far its outer edge is pulled forwards at the ends, yf, yb, gap (between it and his head), h how high it lies, puff, stand 1: only stands (then `out` leans it outwards) */
const HX=HC[0],HY=HC[1],HZ=HC[2];
const neckLine=(K,L,gap)=>{let l=L[0]&&L[0].p?L:L[0];if(l.loop){const g=gap??.005,R=K.openAt(l,0,0),n=R.length-1,mv=(i,j)=>{const d=hyp(...R[i].p.map((v,k)=>v-R[j].p[k])),t=mn(.9,g/d);R[i]={...R[i],p:K.proj(lerp(R[i].p,R[j].p,t)).p};};mv(0,1);mv(n,n-1);R.len=R.len-2*g;return R;}l=[...l];const r=l[0].p[0]<l[l.length-1].p[0];if(r){const n=l.length;l=l.reverse().map(q=>({...q,d:q.d.map(v=>-v)}));}l.len=l.length*.0125;return l;};
const col=(K,NL,f,o={})=>{const L=neckLine(K,NL,o.open),n=L.length-1,W=fn(o.w??.040),sk=fn(o.sk??0),gp=fn(o.gap??0),h=o.h??.0075,pf=fn(o.puff??.0),ro=o.ro??.010,v1=o.v1??.34,cr=fn(o.cr??0);
 const at=u=>{const k=u*n,i=mn(n-1,k|0),t=k-i,A=L[i],B=L[i+1];return{p:lerp(A.p,B.p,t),n:lerp(A.n,B.n,t),t:lerp(A.t,B.t,t),d:lerp(A.d,B.d,t)};},M=[];
 /* the crest leans on the head: as far out as the neck line below it, as high as his head is there */const crest=(u,q)=>{const dx=q.p[0]-HX,dz=q.p[2]-HZ,g=Math.atan2(dx,dz),bk=ss(.2,-.9,C(g)),b=hyp(dx,dz)+mix(-.004,.018,bk)+gp(u),y=mn(mix(o.yf??.622,o.yb??.632,bk),HY-Math.sqrt(mx(.0001,.04-Math.pow(mn(.199,b-.006),2))))+cr(u);return[[HX+S(g)*b,mx(y,q.p[1]+(o.min??.014)),HZ+C(g)*b],[S(g),0,C(g)]];};
 const P=(u,v)=>{const q=at(u),[c,out]=crest(u,q),B0=q.p.map((x,i)=>x-q.n[i]*.003+q.t[i]*.003),H=c[1]-B0[1];if(v<=v1){const s=v/v1;return bez(B0,[B0[0],B0[1]+H*.5,B0[2]],[c[0]-out[0]*ro*.7,c[1]-H*.12,c[2]-out[2]*ro*.7],c,s);}
  const s=(v-v1)/(1-v1),w=W(u),e=sk(u);let T=K.proj(q.p.map((x,i)=>x+q.t[i]*w+q.d[i]*e),0,4),tip=T.p.map((x,i)=>x+T.n[i]*h);const T2=K.proj(q.p.map((x,i)=>x+q.t[i]*w*.45+q.d[i]*e*.4),0,3),m=T2.p.map((x,i)=>x+T2.n[i]*(h+ro*.9));
  let r=bez(c,[c[0]+out[0]*ro*1.6,c[1]+ro*.45,c[2]+out[2]*ro*1.6],m,tip,s);const a=pf(u,s)*S(PI*mn(1,s*1.0));const nn=K.nor(r);if(a)r=r.map((x,i)=>x+nn[i]*a);const d=K.F(...r);if(d<h)r=r.map((x,i)=>x+nn[i]*(h-d));return r;};
 /* the shadow line under its edge */if(o.line!==0){const l=[];for(let i=0;i<=34;i++){const q=at(i/34),w=W(i/34)+.0012;l.push(K.proj(q.p.map((x,j)=>x+q.t[j]*w+q.d[j]*sk(i/34)*1.04),0,3).p);}inkl(K,l,.0030,f);}
 K.sheet(P,o.nu||32,o.nv||9,f,{th:o.th??.005,lin:o.lin||f,rim:o.rim,cr:55,from:q=>[q[0]*.6+TX*.4,q[1]-.05,q[2]*.6+TZ*.4],uvs:(u,v)=>[u*L.len*1.35,-v*.07],...o.d});
 if(o.stc!==undefined){const e=o.sti??.0045,ps=[];for(let i=0;i<=44;i++){const u=mix(.016,.984,i/44);ps.push(P(u,1-e/mx(.02,W(u))*1.0));}K.thread(ps,{h:.0008,c:o.stc});for(const m of[0,1]){const q=[];for(let i=0;i<=7;i++)q.push(P(mix(.016,.984,m),mix(v1+.12,1-e/mx(.02,W(m)),i/7)));K.thread(q,{h:.0008,c:o.stc});}}
 return{P,L,at};};
/* pointed tips of a shirt-like collar */const tips=(w,k=.5,at=.13)=>u=>w*(1+k*ss(at,0,end(u)));
const pull=(d,at=.13)=>u=>(u<.5?-1:1)*d*ss(at,0,end(u));

/* an edge line cut at its lowest point: [his left half, his right half], each from below upwards */const halves=l=>{let m=0;l.forEach((q,i)=>{if(q.p[1]<l[m].p[1])m=i;});const st=l.len/(l.length-1),fl=q=>({...q,d:q.d.map(v=>-v)}),A=l.slice(m),B=l.slice(0,m+1).reverse().map(fl);for(const x of[A,B])x.len=(x.length-1)*st;return A[A.length-1].p[0]>B[B.length-1].p[0]?[A,B]:[B,A];};
/* the upper k of a line (0..1 from below) */const part=(l,a,b=1)=>{const n=l.length-1,r=l.slice(Math.round(a*n),Math.round(b*n)+1);r.len=l.len*(r.length-1)/n;return r;};
/* a lapel: turned over along an open edge (from below upwards), w(u) wide, a dark line under its edge */
const lap=(K,l,w,f,o={})=>{w=fn(w);const n=l.length-1,sk=fn(o.sk||0),q=[];for(let i=0;i<=22;i++){const u=i/22,k=u*n,a=mn(n-1,k|0),t=k-a,A=l[a],B=l[a+1],W=w(u)+.0014;q.push(K.proj(lerp(A.p,B.p,t).map((x,j)=>x+A.t[j]*W+A.d[j]*sk(u)),0,3).p);}inkl(K,q,.0030,f);const P=K.flap(l,w,f,{h:.0062,th:.0046,nv:5,nu:mx(8,Math.round(l.len/.012)),puff:.0015,...o});return P;};
/* a strap with rounded end on the shoulder, button near the neck */
const epau=(K,sd,f,b,o={})=>{const P=[K.armSpot(sd,.20,.10).p,K.armSpot(sd,.12,.05).p,K.armSpot(sd,.03,0).p,K.armSpot(sd,-.03,0).p],L=K.smooth(P,false,null,.009),h=o.h??.0046,w=o.w??.0095;K.band(L,[[w,.0004],[w*.94,h],[-w*.94,h],[-w,.0004]],f,{cr:36});for(const m of[-1,1])K.stitch(L,{s:m*w*.70,h:h+.0007,c:o.stc});const q=L[Math.round((L.length-1)*.52)];if(b)b({...K.spot(q.p[1],Math.atan2(q.p[0]-TX,q.p[2]-TZ)),p:q.p,n:q.n},h+.0004);};
/* a cut pocket with a zip, a welt, or a flap: from (x0,y0) to (x1,y1) beside the spot q */
const zipPk=(K,q,P,c,o={})=>{const l=K.line(q,P);inkl(K,l,.0165,o.f||{c:'#444444'},.0006);zip(K,l,{w:.0062,h:.0018,c,tc:o.tc,at:o.at??1,dn:o.dn});};
const welt=(K,q,P,f,o={})=>{const l=K.line(q,P),w=o.w??.0052;inkl(K,l,w*2+.0030,f,.0006);K.band(l,[[w,.0002],[w*.9,.0036],[-w*.9,.0036],[-w,.0002]],f,{cr:36,ink:0});if(o.stc!==0)for(const m of[-1,1])K.stitch(l,{s:m*w*.6,h:.0042,c:o.stc});};
/* the lower half of a long coat. y1 where it is sewn on (the shell reaches a little below), y0(a) its hem, fl(a) how far it stands out there, op(v) the angle left open on each side of his middle in front (negative: they overlap), vent the same behind */
const tail=(K,f,o={})=>{const y1=o.y1??.335,y0=fn(o.y0??.19),fl=fn(o.fl??.035),op=fn(o.op??(v=>.02+.10*v*v)),pw=o.pow??1.05,N=72,R=[...Array(N)].map((_,i)=>{const p=K.spot(y1,i/N*TAU).p;return hyp(p[0]-TX,p[2]-TZ)+(o.off??.0012);}),r1=a=>{const x=(a/TAU-Math.floor(a/TAU))*N,i=x|0;return mix(R[i%N],R[(i+1)%N],x-i);},wv=o.wave??.0085,wn=o.wn??7,
  A0=o.a0?fn(o.a0):op,A1=o.a1?fn(o.a1):v=>TAU-op(v),pt=(a,v,k=0)=>{const b=a-Math.round(a/TAU)*TAU,y=mix(y1,y0(a),v),q=ab(b);let r=mix(r1(a),mx(r1(a),.112),ss(0,.5,v))+fl(a)*Math.pow(v,pw)+wv*S(q*wn+(o.wp??.8))*v*v+k;if(o.over)r+=o.over*ss(.7,.0,a-A0(v));return[TX+S(a)*r,y,TZ+C(a)*r*.97];},
  sheet=(a0,a1,nu)=>{const A=(u,v)=>mix(a0(v),a1(v),u),nv=o.nv||7;K.sheet((u,v)=>pt(A(u,v),v),nu,nv,f,{th:o.th??.0045,lin:o.lining,from:q=>[TX,q[1],TZ],part:9,cr:58,sw:(u,v)=>(o.sw??.8)*Math.pow(v,1.3),uvs:(u,v)=>[A(u,v)*.118,mix(y1,y0(0),v)],sh:(u,v)=>{const a=A(u,v),b=ab(a-Math.round(a/TAU)*TAU);return mn(1,.90+.16*S(b*wn+(o.wp??.8)+.6)*ss(.1,.8,v));}});},
  thr=(g,t0,t1,c,n=0)=>K.ride(9,()=>K.sway(p=>(o.sw??.8)*Math.pow(cl((y1-p[1])/(y1-y0(0))),1.3),()=>{const P=[],m=n||26;for(let i=0;i<=m;i++){const[a,v]=g(mix(t0,t1,i/m));P.push(pt(a,v,.0012));}K.thread(P,{c,n:p=>{const l=hyp(p[0]-TX,p[2]-TZ);return[(p[0]-TX)/l,0,(p[2]-TZ)/l];}});})),
  on=(a,v,go,h=0)=>K.ride(9,()=>K.sway((o.sw??.8)*Math.pow(v,1.3),()=>{const p=pt(a,v,h),q=pt(a,mn(1,v+.03),h);K.at(...p,go,-Math.atan2(hyp(q[0]-TX,q[2]-TZ)-hyp(p[0]-TX,p[2]-TZ),p[1]-q[1]),a,0);})),
  bandAt=(g,m,w,ff,h=.003)=>K.sheet((u,v)=>{const[a,b]=g(u);const s=(v-.5)*w,q=pt(a,b,h);const q2=pt(a+.01,b,h),d=[q2[0]-q[0],0,q2[2]-q[2]],l=hyp(...d);return o.bv?q:[q[0]+d[0]/l*s,q[1],q[2]+d[2]/l*s];},m,2,ff,{th:.002,from:q=>[TX,q[1],TZ],part:9,sw:(u)=>(o.sw??.8)*Math.pow(g(u)[1],1.3)});
  if(o.vent){const w=v=>.012+(o.vent)*ss(.35,1,v)*.5;sheet(A0,v=>PI-w(v)*ss(.30,.36,v),o.nu||20);sheet(v=>PI+(v<.33?0:-.07)+w(v)*ss(.30,.36,v),A1,o.nu||20);}else sheet(A0,A1,(o.nu||20)*2);
  if(o.stc!==undefined){thr(t=>[t,.955],A0(1)+.03,(o.over?mn(A1(1),A0(1)+TAU):A1(1))-.03,o.stc,48);for(const m of o.over?[0]:[0,1])thr(t=>[m?A1(t)-.07:A0(t)+.07,t],.04,.94,o.stc,12);}
  return{pt,on,thr,bandAt,op};};

/* ================= denim jacket ================= */
CLO.add({id:'denimjacket',n:'Denim jacket',slot:'coat',cat:'coats',cover:{arm:.90,y0:.325,y1:.600},
 styles:[{id:'classic',n:'Classic',c:['#3f649c','#e0983c','#c8854a'],w:.35},
  {id:'sherpa',n:'Sheepskin collar',c:['#4f74a8','#e8b45a','#c8854a','#efe2c6'],w:.45,fur:1,op:1,cover:{open:.026}},
  {id:'black',n:'Black',c:['#2e2f36','#8a8c96','#c9ced4'],w:.18},
  {id:'patched',n:'Patches',c:['#86a6cc','#f4e6c4','#d9b45a','#d8483a','#f0b83a','#4f9a6a'],w:.6,pat:1},
  {id:'twotone',n:'Two-tone',c:['#2c4674','#f0e4c8','#c8854a','#a9c0da'],w:.2,two:1},
  {id:'vest',n:'Cut-off waistcoat',c:['#6f93bf','#e8b45a','#c9ced4','#d8483a'],w:.5,vest:1,op:1,cover:{arm:0,open:.026}},
  {id:'cord',n:'Corduroy',c:['#a8642c','#e6c388','#6a4526','#5a3a22'],k:'corduroy',w:0}],
 draw(K,s,c){const id=s.id,k=s.k||'denim',f=K.fab(k,c[0],{w:s.w,cr:.32}),f2=s.two?K.fab(k,c[3],{w:s.w,cr:.32}):f,fd=id==='cord'?K.fab('suede',c[3],{cr:.2}):K.fab(k,K.shade(c[0],-.13),{w:s.w*.5,cr:.2}),lin=s.fur?K.fab('fleece',c[3],{cr:0}):K.fab(k==='denim'?'denim':'cotton',K.mix(c[0],'#e6e8ea',.55),{cr:0}),bt=K.fab('metal',c[2],{cr:0});K.stc=c[1];
  const OP=s.op?y=>.026+.020*ss(.36,.58,y)+.006*ss(.40,.33,y):null,sh=(x,y,z)=>{const a=ab(Math.atan2(x-TX,z-TZ));return 1+s.w*(.42*ss(.56,.60,y)+.35*ss(.13,.05,ab(y-.46))*ss(1.3,.5,a));};
  const R=coat(K,{fab:f,sfab:f2,y0:.336,e:(y,a)=>.027+.004*ss(.36,.42,y)+.003*C(a),lining:lin,lind:s.op?.05:.02,op:OP,t1:s.vest?0:.86,shw:.010,hole:.06,sh,w:.024,wc:.017});
  const go=()=>{
  /* waistband, cuffs */const hs=R.hem;cuff(K,hs,fd,{e:.016,g:.010,h:.0046});if(!s.vest){cuff(K,R.cuffs,s.two?f2:fd,{e:.022,g:.008});R.cuffs.forEach((l,i)=>{const sd=i?1:-1;metalBtn(K,K.armSpot(sd,.93,PI*.86),bt,.0052,.006);});}
  /* yoke, the two seams that run down from the pocket flaps */const y1=.500;for(const sd of[-1,1]){const a0=s.op?.44:.10;fell(K,ln(K,[[y1+.003,sd*a0],[y1-.004,sd*.75],[y1+.001,sd*.80]]),f);
   for(const[a,b]of[[.36,.30],[.92,.56]])K.stitch(ln(K,[[.462,sd*(a+(s.op?.12:0))],[.346,sd*(b+(s.op?.16:0))]]),{n:2,gap:.0042,s:-.0021,h:.0012});
   /* back: seams that lean in, tabs with a button at the waist */fell(K,ln(K,[[y1+.006,PI-sd*.52],[.346,PI-sd*.34]]),f);K.stitch(ln(K,[[.42,sd*1.62],[.346,sd*1.60]]),{n:2,gap:.004,h:.001});const q=K.spot(.337,PI-sd*.72);K.patch(q,v=>[-.017,.017,-.0055+.011*v],fd,{th:.003,off:.0046,nu:5,nv:2,stc:c[1],sti:.0022});metalBtn(K,{...q,...K.laid(q,sd*.010,0)},bt,.0045,.0080);}
  fell(K,ln(K,[[y1+.003,PI-.68],[y1,PI-.4],[y1-.005,PI],[y1,PI+.4],[y1+.003,PI+.68]]),f);
  /* chest pockets with pointed flaps */for(const sd of[-1,1]){const q=K.spot(.480,sd*(s.op?.80:.66));K.patch(q,v=>[-.0225,.0225,u=>-.014-.009*(1-ab(2*u-1))*(1-v)+.032*v],fd,{th:.0034,nu:8,nv:4,puff:.0012,stc:c[1]});inkl(K,K.line(q,[[-.0235,-.0135],[0,-.0245],[.0235,-.0135]]),.0032,f);metalBtn(K,{...q,...K.laid(q,0,-.0125)},bt,.0052,.0044);}
  /* the slanted hand pockets */for(const sd of[-1,1]){const q=K.spot(.385,sd*(s.op?1.12:1.02)),l=K.line(q,[[sd*-.012,.022],[sd*.010,-.020]]);K.band(l,[[.0058,.0002],[.0054,.0030],[-.0054,.0034],[-.0058,.0002]],fd,{cr:36,ink:0});K.stitch(l,{s:.0036,h:.0038});K.stitch(l,{s:-.0036,h:.0042});}
  /* front */if(OP){for(const l of R.front){K.hem(l,f,{w:.017,h:.0030,st:0});K.stitch(l,{s:.0034,h:.0036});K.stitch(l,{s:.0145,h:.0036});}const q=R.front.filter(l=>l.length>8);for(const l of q){const m=l[l.length>>1].p[0]>TX;for(let i=0;i<6;i++){const t=.07+i*.165,e=l[Math.round(cl(l[0].p[1]<l[l.length-1].p[1]?t:1-t)*(l.length-1))],g=K.spot(e.p[1],Math.atan2(e.p[0]+(m?1:-1)*.0085-TX,e.p[2]-TZ));if(m)metalBtn(K,g,bt,.0058,.0034);else K.on(g,()=>K.box(.012,.0018,.0008,K.fab('seam',K.shade(c[1],-.1),{cr:0}),{ink:0,ch:0}),.0036);}}}
  else{const p=K.placket(.322,.580,f,{w:.0125,h:.0044,n:6,k0:.05,k1:.95,stc:c[1],holes:0,btn:0,x:-.002});for(const g of p.at)metalBtn(K,g,bt,.0064,.0046);}
  /* collar */if(s.fur)col(K,R.neck,K.fab('fleece',c[3],{cr:0}),{w:tips(.050,.30,.16),sk:pull(-.012),h:.008,puff:(u,t)=>.004+.002*S(u*38)*S(t*9),ro:.014,yb:.640,yf:.628,th:.008,gap:.004});
  else col(K,R.neck,id==='cord'?fd:f,{w:tips(.033,1.0,.17),sk:pull(-.022,.17),stc:c[1],lin:fd});
  if(s.vest){/* frayed arm holes */const fr=K.fab('cord',K.mix(c[0],'#f2f0ea',.7),{cr:0});for(const l of R.arm){K.hem(l,f,{w:.006,st:0});let i=0;for(const q of l){const k=(i++*7)%5/5;const e=.006+.007*k,j=[0,1,2].map(m=>q.d[m]*(.006*(k-.5)));K.tube([q.p.map((v,m)=>v+q.t[m]*.003),q.p.map((v,m)=>v-q.t[m]*e*.6+j[m]+q.n[m]*.001),q.p.map((v,m)=>v-q.t[m]*e+j[m]*2.2-q.n[m]*.002)],.0011,3,fr,{n:3,ink:0});}}
   /* studs on the collar's yoke, a red star behind */const b=K.spot(.425,PI);CLO.flat.star(K,b,.044,K.fab('felt',c[3],{cr:.1}),.0030);CLO.flat.star(K,b,.026,K.fab('felt','#f4ead2',{cr:.1}),.0050);for(let i=0;i<9;i++)K.rivet(K.spot(.516-.002*C(i),PI-.72+i*.18),.0040,bt,.001);}
  if(s.pat)patches(K,c);};
  s.op?K.sway(p=>p[2]>TZ?.55*ss(.13,.02,ab(p[0]-TX))*ss(.55,.36,p[1]):0,go):go();}});
/* sewn-on patches: a flower, a bolt, a heart, a sun behind */
function patches(K,c){const E=(kind,col)=>K.fab(kind,col,{cr:.1}),disc=(q,x,y,r,f,h,n=16)=>CLO.flat.fan(K,q,[...Array(n)].map((_,i)=>[x+S(i/n*TAU)*r,y+C(i/n*TAU)*r]),f,h),edge=(q,r,h,cc,k=16)=>K.stitch(K.line(q,[...Array(k)].map((_,i)=>[S(i/k*TAU)*r,C(i/k*TAU)*r]),{loop:1,step:.006}),{h,c:cc,d:.005});
 const a=K.spot(.425,-.42);disc(a,0,0,.021,E('felt','#f6efdc'),.0024);edge(a,.0185,.0032,c[3]);for(let i=0;i<5;i++){const g=i/5*TAU;disc(a,S(g)*.0085,C(g)*.0085,.0062,E('felt',c[3]),.0040,9);}disc(a,0,0,.0052,E('felt',c[4]),.0056,9);
 const b=K.spot(.402,.44);CLO.flat.fan(K,b,[[-.018,.020],[.018,.020],[.018,-.020],[-.018,-.020]].flatMap((p,i,l)=>{const q=l[(i+1)%4];return[0,.33,.66].map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]);}),E('felt',c[5]),.0024);CLO.flat.poly(K,b,[[.004,.016],[-.009,-.002],[-.0005,-.002]],E('felt',c[4]),.0042);CLO.flat.poly(K,b,[[.009,.003],[-.004,-.016],[.0005,.003]],E('felt',c[4]),.0044);
 const h=K.armSpot(1,.42,.1),hp=[...Array(18)].map((_,i)=>{const t=i/18*TAU,x=16*Math.pow(S(t),3),y=13*C(t)-5*C(2*t)-2*C(3*t)-C(4*t);return[x*.00092,y*.00092];});CLO.flat.fan(K,h,hp,E('felt',c[3]),.0028);
 /* the sun: rays and a face of rings */const q=K.spot(.420,PI);disc(q,0,0,.052,E('felt','#2f4f86'),.0034,24);edge(q,.049,.0044,c[4],26);for(let i=0;i<12;i++){const g=i/12*TAU,p=(r,d)=>[S(g+d)*r,C(g+d)*r];CLO.flat.poly(K,q,[p(.028,-.17),p(.045,0),p(.028,.17)],E('felt',i%2?c[3]:c[4]),.0050);}disc(q,0,0,.026,E('felt',c[4]),.0062,18);disc(q,0,0,.017,E('felt','#f6efdc'),.0076,14);disc(q,0,0,.009,E('felt',c[3]),.0090,10);}
/* ================= leather biker jacket ================= */
CLO.add({id:'biker',n:'Biker jacket',slot:'coat',cat:'coats',cover:{arm:.90,y0:.325,y1:.600,open:.052},
 styles:[{id:'classic',n:'Classic',c:['#2a282c','#d3d7dc','#7a2226']},
  {id:'brown',n:'Worn brown',c:['#6e4227','#c9a45a','#c79a62'],w:.32},
  {id:'red',n:'Racer',c:['#a8262b','#e3e6ea','#22242c','#f3ead6'],race:1},
  {id:'studs',n:'Studs',c:['#26252b','#dfe3e8','#5b3f86'],stud:1},
  {id:'suede',n:'Suede fringe',c:['#b27a43','#e0b45a','#f0e0c0'],k:'suede',fr:1},
  {id:'fleece',n:'Fleece lining',c:['#4a3a30','#d9b45a','#ead9b4'],fur:1,w:.3},
  {id:'cream',n:'Quilted shoulders',c:['#e9ddc4','#c9a45a','#b0523c'],q:1}],
 draw(K,s,c){const k=s.k||'leather',f=K.fab(k,c[0],{cr:.26,w:s.w||0}),d=K.fab(k,K.shade(c[0],s.id==='classic'||s.id==='studs'?.05:-.12),{cr:.15,w:(s.w||0)*.5}),lin=K.fab(s.fur?'fleece':s.q?'satin':'quilt',c[2],{cr:0,sc:.8}),me=K.fab('metal',c[1],{cr:0}),hi=K.shade(c[0],s.id==='cream'?-.3:.32),tc=K.shade(c[0],-.45);K.stc=hi;
  /* the front laps over to his left; open above y .47 like a V */const yv=.462,dx=y=>.016*ss(.40,yv,y)*ss(.62,yv,y)+.004,vw=y=>y<yv-.01?-.05:-.012+(y-yv)*.52+.006*ss(yv,yv+.02,y);
  const R=coat(K,{fab:f,y0:.332,e:(y,a)=>.026+.004*ss(.36,.42,y)+.003*C(a),lining:lin,lind:.03,w:.023,wc:.012,t1:.90,sh:s.w?(x,y,z)=>1+s.w*.3*ss(.56,.60,y):null,clip:[(x,y,z)=>z<TZ?.05:ab(x-TX-dx(y))-vw(y)],folds:{pit:.9,elbow:1.4,waist:.7}});
  /* hem and cuffs: bound, with a zip in the sleeve */cuff(K,R.hem,d,{e:.008,g:.006,h:.0036});cuff(K,R.cuffs,d,{e:.010,g:.007,h:.0034});
  for(const sd of[-1,1])zip(K,K.armline(sd,PI*.80,.72,.95),{w:.0055,h:.0020,c:c[1],tc,at:.0,dn:[0,1,0]});
  /* shoulder yokes and the panels behind */for(const sd of[-1,1]){if(s.q)K.panel(K.fab('quilt',c[0],{sc:.62,cr:0}),[K.C.isarm(.10),K.C.arm(.46),(x,y,z)=>(x-X0)*sd],{sleeve:1,off:.0022,edge:0,ink:0});}
  fell(K,ln(K,[[.512,PI-.66],[.507,PI],[.512,PI+.66]]),f);for(const sd of[-1,1])K.seam(ln(K,[[.505,PI-sd*.50],[.430,PI-sd*.42],[.338,PI-sd*.46]]),f,{s:.0035});
  /* lapels and collar with snaps */const[Lf,Rf]=halves(R.more[0][0]),w=u=>.006+.046*Math.pow(ss(0,.62,u),1)*(1-.30*ss(.80,1,u));const lf=s.fur?K.fab('fleece',c[2],{cr:0}):d;
  for(const l of[Lf,Rf])lap(K,l,w,lf,{up:u=>.003*ss(0,.2,u),stc:s.fur?undefined:hi,sk:u=>.010*ss(.55,.85,u),th:s.fur?.007:.0046});
  col(K,R.neck,lf,{w:tips(.036,.45,.14),sk:pull(-.010,.14),open:0,stc:s.fur?undefined:hi,h:.0098,th:s.fur?.007:.0046});
  if(!s.fur)for(const[l,m]of[[Lf,1],[Rf,-1]]){for(const[u,e]of[[.60,.040]]){const q=l[Math.round(u*(l.length-1))],g=K.proj(q.p.map((x,i)=>x+q.t[i]*e+q.d[i]*.004),0,3);metalBtn(K,{...K.spot(g.p[1],Math.atan2(g.p[0]-TX,g.p[2]-TZ)),p:g.p,n:g.n},me,.0052,.0104);}}
  /* the slanted zip */const z=K.smooth([...Array(9)].map((_,i)=>{const y=mix(yv+.002,.330,i/8);const a=Math.atan2(dx(y)+.020*ss(yv,.36,y)*-1,.105);return K.spot(y,a).p;}),false,null,.008);inkl(K,z,.0225,f,.0008);zip(K,z,{w:.0088,h:.0030,c:c[1],tc,at:.02});
  /* pockets: one slanted on his right chest, two below, a small one with a flap */
  zipPk(K,K.spot(.455,-.66),[[-.020,-.011],[.020,.011]],c[1],{f,tc,at:1});for(const sd of[-1,1])zipPk(K,K.spot(.392,sd*.80),[[sd*.010,-.020],[sd*-.012,.022]],c[1],{f,tc,at:1});
  {const q=K.spot(.374,.44);K.patch(q,v=>[-.0155,.0155,u=>-.010-.006*(1-ab(2*u-1))*(1-v)+.021*v],d,{th:.0034,off:.0008,nu:6,nv:3,stc:hi});metalBtn(K,{...q,...K.laid(q,0,-.007)},me,.0045,.0046);}
  /* belt with loops */belt(K,.340,.0165,d,{m:me,stc:hi,off:.0034,h:.0046,a:-.16});for(const a of[.95,-1.05,PI-.7,PI+.7])loop(K,K.spot(.340,a),.013,.0040,d,.0084);
  /* straps on the shoulders */if(!s.race&&!s.q&&!s.fr)for(const sd of[-1,1])epau(K,sd,d,(q,h)=>metalBtn(K,q,me,.0048,h));
  if(s.race){/* white stripes round chest and sleeves */const wh=K.fab('leather',c[3],{cr:.1}),st=l=>{for(const[a,b]of[[.0,.0065],[.012,.0028]])K.band(l,[[a+b,.0002],[a+b,.0018],[a-b,.0018],[a-b,.0002]],wh,{ink:0,cr:36});};for(const sd of[-1,1]){st(K.armline(sd,-.5,.13,.88));}st(ln(K,[[.436,PI-.60],[.432,PI],[.436,PI+.60]]));}
  if(s.stud){for(const l of[Lf,Rf])for(let i=0;i<6;i++){const u=.30+i*.105,q=l[Math.round(u*(l.length-1))],g=K.proj(q.p.map((x,j)=>x+q.t[j]*(w(u)-.008)+q.d[j]*.010*ss(.55,.85,u)),0,3);cone(K,g,me,.0040,.0106);}
   for(const sd of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++)cone(K,K.armSpot(sd,.17+i*.085,-.5+j*.5),me,.0056,.0002);
   /* a comet of studs behind */const b=K.spot(.432,PI);CLO.flat.star(K,b,.034,K.fab('leather',c[2],{cr:.1}),.0026);for(let i=0;i<5;i++){const a=i/5*TAU;cone(K,K.laid(b,S(a)*.0235,C(a)*.0235),me,.0046,.0022);}cone(K,K.laid(b,0,0),me,.0060,.0024);for(let i=0;i<14;i++){const a=i/14*TAU;K.rivet({...b,...K.laid(b,S(a)*.049,C(a)*.049)},.0036,me,.0006);}}
  if(s.fr){/* fringes along the yoke and down the sleeves */const F=K.fab('suede',K.shade(c[0],-.30),{cr:0}),fr=(p,n,len,out)=>{const e=[n[2],0,-n[0]],l=hyp(...e)||1,x=e.map(v=>v/l),g=(m,y,o)=>p.map((v,i)=>v+x[i]*m*.0037+n[i]*o+(i===1?-y:0));K.sway(q=>cl((p[1]-q[1])/len)*.9,()=>K.raw([g(-1,0,.003),g(1,0,.003),g(-1,len*.5,.0045+out),g(1,len*.5,.0045+out),g(-.7,len,.003+out),g(.7,len,.003+out)],[[0,2,3,1],[2,4,5,3]],F,{cr:80,ink:0}));};
   for(let i=0;i<17;i++){const a=PI-.60+i*1.20/16,q=K.spot(.508,a);fr(q.p,q.n,.064+.008*S(i*2.4),.002);}for(const sd of[-1,1])for(let i=0;i<10;i++){const q=K.armSpot(sd,.20+i*.070,PI*.62);fr(q.p,q.n,.046+.006*S(i*2.1),.003);}}}});
function cone(K,q,f,r,h){const n=q.n,e=ab(n[1])>.9?[1,0,0]:[0,1,0],a=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],l=hyp(...a),x=a.map(v=>v/l),y=[n[1]*x[2]-n[2]*x[1],n[2]*x[0]-n[0]*x[2],n[0]*x[1]-n[1]*x[0]],P=[];for(const[u,v]of[[1,1],[-1,1],[-1,-1],[1,-1]])P.push(q.p.map((c,i)=>c+(x[i]*u+y[i]*v)*r+n[i]*h));P.push(q.p.map((c,i)=>c+n[i]*(h+r*1.1)));K.raw(P,[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],f,{cr:10,ink:0});}
/* a big horn button: rim and two holes */
const horn=(K,q,c,r=.0082,h=.002)=>K.on(q,()=>{const f=K.fab('smooth',c,{cr:0}),d=K.fab('seam',K.shade(c,-.6),{cr:0});K.along([0,0,0],[0,0,1],()=>K.lathe([[r,0],[r*.94,r*.44],[r*.72,r*.26]],10,f,{cr:50,dome:.01,ink:0}));for(const m of[-1,1])bx(K,r*.22,r*.22,.0004,d,m*r*.26,0,r*.30);},h);
/* ================= trench coat ================= */
CLO.add({id:'trench',n:'Trench coat',slot:'coat',cat:'coats',cover:{arm:.90,y0:.266,y1:.600,open:.050},
 styles:[{id:'classic',n:'Classic',c:['#c8a876','#5a4030','#8a3a34','#a87c4a']},
  {id:'open',n:'Worn open',c:['#a99a7c','#4a3a2c','#e8dcc0','#7c6a48'],op:1,cover:{open:.034}},
  {id:'collar',n:'Collar up',c:['#4a5262','#23262e','#8a3a40','#8d95a3'],up:1,y0:.150},
  {id:'leather',n:'Leather',c:['#33292a','#c9ced4','#6a2a30','#5c4a48'],k:'leather',y0:.140},
  {id:'short',n:'Short',c:['#b03a34','#f0e4cc','#f0e4cc','#e07a68'],y0:.235},
  {id:'check',n:'Checked',c:['#b9a27c','#4a3226','#6e3b32','#7a5a3e'],k:'flannel',pat:{pat:'tartan',s:.062}},
  {id:'two',n:'Two-tone',c:['#e6dcc6','#3a4a6c','#3a4a6c','#8fa0bd'],two:1}],
 draw(K,s,c){const k=s.k||'twill',pt=s.pat?{...s.pat,c2:c[2],c3:'#f0e2c4'}:{},f=K.fab(k,c[0],{cr:.22,...pt}),d=s.two||s.pat?K.fab(s.pat?'twill':k,s.pat?c[3]:c[1],{cr:.15}):K.fab(k,K.shade(c[0],-.10),{cr:.15}),lin=K.fab('cotton',c[2],{cr:0,pat:s.id==='check'||s.id==='leather'?'none':'tartan',s:.05,c2:K.shade(c[2],-.4),c3:'#f0e2c4'}),bc=c[1],me=K.fab('metal',s.id==='leather'?c[1]:'#c9a45a',{cr:0}),hi=c[3];K.stc=s.pat?'#d9c39a':hi;
  const yv=.468,wy=.352,ae=-.34,OP=s.op?y=>.026+.014*ss(.36,.60,y):null,dx=y=>-.020*ss(.56,yv,y),vw=y=>y<yv-.01?-.05:-.012+(y-yv)*.44+.006*ss(yv,yv+.02,y);
  const go=()=>{const R=coat(K,{fab:f,y0:wy-.047,e:(y,a)=>.028-.004*ss(.41,.36,y)-.006*ss(wy-.012,wy-.024,y)+.004*ss(.38,.46,y)+.003*C(a),lining:lin,lind:s.op?.05:.03,w:.025,wc:.021,t1:.92,...(s.op?{op:OP}:{clip:[(x,y,z)=>z<TZ?.05:ab(x-TX-dx(y))-vw(y)]}),folds:{pit:.9,elbow:1.1,waist:.9,wy:wy}});
  K.hem(R.cuffs,f,{w:.014,h:.0022});
  /* skirts of the coat, opening in front and with a slit behind */const y0=s.y0||.172,opn=s.op?{op:v=>.22+.06*v}:{a0:v=>ae+.05*v*v,a1:v=>TAU+ae+.34-.42*v*v,over:.006};const T=tail(K,f,{y1:wy-.012,y0:a=>y0+.004*C(a),fl:a=>.030+(s.y0>.2?-.006:0),lining:lin,vent:.16,stc:hi,nu:16,nv:s.y0>.2?5:6,...opn});
  /* belt: buckled in front, or hanging tied behind */const bw=.0205;belt(K,wy-.012,bw,d,{m:s.op?null:me,stc:hi,a:-.02,off:.0030,h:.0056,L:s.op?(()=>{const l=K.ringAt(wy-.012),R2=K.openAt(l,0,.036);return R2;})():null});
  for(const a of[1.25,-1.25,PI-.55,PI+.55])loop(K,K.spot(wy-.012,a),.0150,.0036,d,.0094);
  if(!s.op){/* the end of the belt hangs down beside the buckle */const q=K.spot(wy-.014,.34);K.sway(p=>.7*ss(wy-.02,wy-.08,p[1]),()=>K.sheet((u,v)=>{const x=(u-.5)*bw*.82*(v>.86?1-.75*ss(.86,1,v)*0:1),yy=-.004-.070*v-(v>.8?(1-ab(2*u-1))*.010*ss(.8,1,v):0),b=K.spot(wy-.012,.36+x*7.5).p,n=q.n;const p=T.pt(.40+x*8,cl((wy-.012-(wy-.012+yy))/(wy-.012-y0),0,1),.012);return v<.06?[b[0]+n[0]*.012,b[1]+yy,b[2]+n[2]*.012]:p;},4,7,d,{th:.003,from:p=>[TX,p[1],TZ],part:9,uvs:(u,v)=>[u*bw,-v*.07]}));}
  else{/* tied behind: a knot and two ends */const g=(a,l,x)=>K.sheet((u,v)=>T.pt(a+(u-.5)*.17+x*v,v*l,.010+.004*S(PI*v)),4,7,d,{th:.003,from:p=>[TX,p[1],TZ],part:9,sw:(u,v)=>.2+v*.8,uvs:(u,v)=>[u*bw,-v*.08]});g(PI-.06,.62,-.10);g(PI+.08,.50,.13);K.on(K.spot(wy-.012,PI),()=>{K.at(0,0,.008,()=>K.raw(...CLO.ball(.0125,10,7,()=>1),d,{cr:70}),0,0,0,[1.25,.9,.7]);},.002);}
  /* front edge */if(s.op){for(const l of R.front){K.hem(l,f,{w:.014,h:.0026,st:0});K.stitch(l,{s:.0115,h:.0032});}}
  else{const e=K.smooth([...Array(9)].map((_,i)=>{const y=mix(yv+.004,wy,i/8);return K.spot(y,mix(Math.atan2(dx(yv),.09),ae,ss(0,1,i/8))).p;}),false,null,.009);inkl(K,e,.0032,f);K.stitch(e,{s:.0058,h:.0012});K.stitch(e,{s:-.0058,h:.0012});}
  /* lapels, collar */const hv=s.op?R.front.map(l=>{const L=[...l],up=L[0].p[1]>L[L.length-1].p[1];const M=up?L.reverse().map(q=>({...q,d:q.d.map(v=>-v)})):L;M.len=l.len;return part(M,.56);}).sort((a,b)=>b[0].p[0]-a[0].p[0]):halves(R.more[0][0]);const w=s.op?u=>.004+.036*ss(0,.5,u):u=>.006+.044*ss(0,.60,u)*(1-.25*ss(.80,1,u));
  for(const l of hv)lap(K,l,w,d,{stc:hi,up:u=>.003*ss(0,.2,u),sk:u=>.012*ss(.55,.85,u)});
  if(s.up)col(K,R.neck,d,{w:tips(.024,.7,.16),open:0,sk:pull(-.012),stc:hi,h:.014,cr:u=>.012+.030*ss(.04,.30,end(u)),gap:u=>.016,ro:.012,min:.030});else col(K,R.neck,d,{w:tips(.034,.60,.14),sk:pull(-.014,.14),open:0,stc:hi,h:.0100});
  /* storm flap on his right shoulder, a cape behind */if(!s.op){const q=K.spot(.496,-.80);K.patch(q,v=>[mix(-.030,-.030,v),mix(.026,.032,v),u=>-.026-.007*S(PI*u)*(1-v)+.052*v],f,{th:.0036,off:.0010,nu:8,nv:5,stc:hi});inkl(K,K.line(q,[[-.031,-.025],[-.002,-.0345],[.027,-.025]]),.0030,f);}
  {const q=K.spot(.520,PI),H=v=>[mix(-.071,-.064,v),mix(.071,.064,v),u=>-.046-.012*S(PI*u)*(1-v)+.078*v];K.patch(q,H,f,{th:.0040,off:.0010,nu:12,nv:5,stc:hi});inkl(K,K.line(q,[...Array(9)].map((_,i)=>[-.072+.018*i,-.0475-.012*S(PI*i/8)])),.0032,f);if(!s.op)horn(K,{...q,...K.laid(q,0,-.048)},bc,.0062,.0052);}
  /* shoulder straps, cuff straps */for(const sd of[-1,1]){epau(K,sd,d,(q,h)=>horn(K,q,bc,.0052,h),{stc:hi});const l=K.armring(sd,.80);K.band(l,[[.0072,.0004],[.0066,.0040],[-.0066,.0040],[-.0072,.0004]],d,{cr:36});K.stitch(l,{s:.0048,h:.0046});K.stitch(l,{s:-.0048,h:.0046});const q=K.armSpot(sd,.80,.5);K.on(q,()=>{for(const[x,y,a,b]of[[0,.0085,.0135,.0026],[0,-.0085,.0135,.0026],[.0068,0,.0026,.0190],[-.0068,0,.0026,.0190]])bx(K,a,b,.0026,me,x,y);},.0052);}
  /* two rows of buttons, on the skirt too */if(!s.op){for(const m of[-1,1]){for(const[y,x]of[[.448,.030],[.398,.027]])horn(K,K.spot(y,Math.atan2(m*x+.006,.105)),bc,.0080,.0008);T.on(m*.26+.03,.22,()=>K.at(0,0,0,()=>horn(K,{p:[0,0,0],n:[0,0,1],e1:[1,0,0],e2:[0,1,0]},bc,.0080,0)),.0016);if(!(s.y0>.2))T.on(m*.26+.04,.52,()=>horn(K,{p:[0,0,0],n:[0,0,1],e1:[1,0,0],e2:[0,1,0]},bc,.0080,0),.0016);}}
  /* slanted pockets with a flap */for(const sd of[-1,1])T.on(sd*.98,.32,()=>{K.at(0,0,.0010,()=>{K.cut([[-.0085,-.024],[.0085,-.024],[.0085,.024],[-.0085,.024]],.0036,d);const e=K.fab('stitch',hi,{s:.0075,cr:0});for(const m of[-1,1])K.raw([[m*.0060-.0008,-.021,.0042],[m*.0060+.0008,-.021,.0042],[m*.0060+.0008,.021,.0042],[m*.0060-.0008,.021,.0042]],[[0,1,2,3]],e,{ink:0,uv:p=>[p[1],p[0]>m*.006?1:-1]});horn(K,{p:[0,-.002,.0040],n:[0,0,1],e1:[1,0,0],e2:[0,1,0]},bc,.0050,0);},0,0,sd*.22);},.0);
  };s.op?K.sway(p=>p[2]>TZ&&p[1]>.33?.45*ss(.13,.02,ab(p[0]-TX))*ss(.55,.36,p[1]):0,go):go();}});
}
