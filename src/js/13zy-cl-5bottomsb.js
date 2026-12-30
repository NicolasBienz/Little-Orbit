/* Little Orbit · clothes: socks (slot socks). Belongs to 13zy-cl-5bottoms.js (its helpers B = CLO.B5). notes/clothes.md
   His shoe has a white collar up to y .147: a sock shows from there to its top edge y1 (.17 ankle, .25 under the knee). Every line of a sock comes [right, left]. */
{
const B=CLO.B5,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mn=Math.min,mx=Math.max,ab=Math.abs,ss=CLO.m.ss,mix=CLO.m.mix;
/* an edge turned over: the cloth comes up, folds and hangs down again w deep, standing out h */
const over=(K,L,f,w,h=.0062,o={})=>{for(const l of L)K.band(l,[[.004,-.0030],[-.0030,-.0024],[-.0052,.0008],[-.0040,h*.75],[.001,h],[w*.6,h*1.12],[w,h*.95],[w+.0014,h*.45],[w,.0006]],f,{cr:46,uv:(x,y)=>[x,y],...o});};
const rib=(K,L,f,w,h=.0030)=>{for(const l of L)K.band(l,[[w,.0004],[w-.0006,h*.9],[w*.5,h],[.001,h],[-.0026,h*.6],[-.0034,-.0006],[-.0018,-.0026],[.003,-.0032]],f,{cr:46,uv:(x,y)=>[x,y]});};
/* a ring of another colour, s0..s1 below the edge */
const hoop=(K,l,s0,s1,f,h=.0017)=>K.band(l,[[s1,.0002],[s1-.0008,h],[s0+.0008,h],[s0,.0002]],f,{ink:0,cr:40,uv:(x,y)=>[x,y]});
const side=(x)=>x<-.028?-1:1,ang=(x,y,z)=>{const L=CLO.m.legAt(side(x),y);return Math.atan2(x-L[0],z-L[1]);};
/* socks cut into pieces: F = [[fabric, y0, y1, which leg (0 both)], ..] from one cloth */
const pieces=(K,F,o)=>{const y1=o.y1;K.cloth({leg:{w:typeof o.w==='function'?o.w:()=>o.w??.004},folds:(x,y,z)=>(o.fold??.0012)*S(y*190+1.6*S(ang(x,y,z)+x*40))*ss(.21,.15,y),y0:.10,y1:y1+.004,h:o.h||.0090});let R=[];for(const[f,a,b,sd]of F){const top=b>=y1,E=K.panel(f,[...(a>.105?[K.seamCut((x,y,z)=>y-a)]:[(x,y,z)=>y-.104]),top?(x,y,z)=>y1-y:K.seamCut((x,y,z)=>b-y),...(sd?[K.seamCut((x,y,z)=>(x+.028)*sd)]:[])],{th:.003,uv:o.uv});if(top)R=R.concat(E[1]);}return R.sort((a,b)=>a[0].p[0]-b[0].p[0]);};
/* ================= ankle socks ================= */
CLO.add({id:'anklesocks',n:'Ankle socks',slot:'socks',cat:'shoes',
 styles:[{id:'classic',n:'White',c:['#f6f2e8','#d8d0c0']},
  {id:'sport',n:'Sport',c:['#e9ecef','#e8582e','#2a2f3a']},
  {id:'pompon',n:'Pompon',c:['#f2c84a','#f6f0e2']},
  {id:'scallop',n:'Scalloped',c:['#8fb4cc','#fbf6ec']},
  {id:'bow',n:'Bow',c:['#f0a8b8','#c8405a']},
  {id:'bells',n:'Bells',c:['#8a3f7a','#e8b83a','#d9b45a']}],
 draw(K,s,c){const id=s.id,f=K.fab(id==='sport'?'terry':'jersey',c[0],{sc:.7,cr:.3,...(id==='bow'?{pat:'dots',s:.015,k:.38,c2:'#fff6ee'}:{})}),rb=K.fab('rib',c[0],{sc:.55,cr:0}),y1=id==='bells'?.176:.170;
  const R=K.socks(f,{y1:(sd,q)=>y1+(id==='sport'?.012*Math.pow(mx(0,-C(q)),3):0),w:id==='sport'?.006:.0045,fold:.0014});
  if(id==='classic'){rib(K,R,rb,.013,.0034);for(const l of R)K.stitch(l,{s:.0145,h:.0012,c:c[1]});}
  if(id==='sport'){rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.010,.0036);for(const l of R)hoop(K,l,.013,.0165,K.fab('jersey',c[2],{cr:0}));for(const sd of[-1,1]){/* a tab behind to pull it on */const q=K.legSpot(sd,.176,PI);K.patch(q,v=>{const e=.0125*Math.pow(mx(.15,1-Math.pow(v,4)),.5);return[-e,e,-.012+.034*v];},K.fab('rib',c[1],{sc:.5,cr:0}),{th:.0034,nu:5,nv:6,off:.0030,stc:c[2]});}}
  if(id==='pompon'){over(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.012,.0050);const fu=K.fab('fur',c[1],{cr:0});for(const sd of[-1,1]){const q=K.legSpot(sd,.168,PI-sd*.25);K.on(q,()=>{K.sway(.15,()=>K.ball(.0205,fu,{seg:16,lat:11}));},.0190);}}
  if(id==='scallop'){/* a collar cut in waves, a thread along it, holes */const w=K.fab('cotton',c[1],{cr:0});for(const sd of[-1,1]){const L=CLO.m.legAt(sd,y1),n=9;const P=(u,v)=>{const a=u*TAU,e=.45+.55*Math.pow(ab(S(a*n/2)),.6),t=v*(.60+.40*e*v),r=L[2]+.0045+.0045+.0165*Math.pow(t,.8);return[L[0]+S(a)*r,y1+.0030+.004*S(PI*mn(1,t*1.4))-.025*t,L[1]+C(a)*r];};K.sheet(P,n*6,4,w,{closed:1,th:.0024,from:p=>[L[0],p[1]-.02,L[1]]});const T=[],bl=K.fab('smooth',c[0],{cr:0});for(let i=0;i<n*5;i++)T.push(P(i/(n*5),.86).map((v,j)=>v+(j===1?.0016:0)));K.tube(T,.0011,n*5,bl,{n:4,closed:1,ink:0});for(let i=0;i<n;i++){const p=P((i+.5)/n,.55);K.at(p[0],p[1]+.0010,p[2],()=>K.ball(.0024,bl,{seg:6,lat:4,ink:0}));}}}
  if(id==='bow'){rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.008,.0032);const sa=K.fab('satin',c[1],{cr:.1});for(const sd of[-1,1])K.on(K.legSpot(sd,.164,sd*1.05),()=>B.bow(K,sa,{w:.0185,l:.026}),.0040);}
  if(id==='bells'){/* a collar of points, a bell on each */const m=[K.fab('felt',c[1],{cr:.1}),K.fab('felt',c[0],{cr:.1})],be=K.fab('metal',c[2],{cr:0});for(const sd of[-1,1]){const L=CLO.m.legAt(sd,y1),n=7;for(let i=0;i<n;i++){const a0=(i+.5)/n*TAU,r0=L[2]+.0075;const P=(u,v)=>{const e=(u-.5)*2*.0215*(1-v*.95),r=r0+.021*Math.pow(v,.8)-ab(e)*.10;return[L[0]+S(a0)*r+C(a0)*e,y1+.004+.004*S(PI*v)-.029*v*v,L[1]+C(a0)*r-S(a0)*e];};K.sheet(P,4,4,m[i%2],{th:.0024,from:p=>[L[0],p[1]-.03,L[1]]});const p=P(.5,1);K.sway(.18,()=>K.at(p[0],p[1]-.003,p[2],()=>{K.ball(.0056,be,{seg:9,lat:6});K.at(0,-.0030,0,()=>K.box(.0072,.0012,.0118,dk(K),{ch:0,ink:0}));}));}K.at(0,0,0,()=>0);}rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.006,.0095);}}});
const dk=K=> K.fab('smooth','#2a2018',{cr:0});
/* ================= knee socks ================= */
CLO.add({id:'kneesocks',n:'Knee socks',slot:'socks',cat:'shoes',
 styles:[{id:'classic',n:'Classic',c:['#5a5f68','#a8322f','#e8c860']},
  {id:'flash',n:'Ribbons',c:['#e9e0c8','#2f5a3f','#a8322f']},
  {id:'hoops',n:'Football',c:['#c8322c','#f6f1e6','#22242c']},
  {id:'cable',n:'Cable knit',c:['#f0e6cf','#b8573a']},
  {id:'lace',n:'Openwork',c:['#fbf7ef','#e88aa0']},
  {id:'diamonds',n:'Diamonds',c:['#22305a','#e8b83a','#c8322c']}],
 draw(K,s,c){const id=s.id,y1=.247,cb=id==='cable',ho=id==='hoops',f=K.fab(cb?'cable':id==='classic'||id==='flash'?'rib':id==='lace'?'jersey':'jersey',c[0],{sc:cb?.62:.6,cr:.15,...(id==='diamonds'?{pat:'checker',s:.026,c2:c[1],a:PI/4}:{})}),rb=K.fab('rib',id==='diamonds'?c[2]:c[0],{sc:.5,cr:0});let R;
  if(ho){const a=K.fab('jersey',c[0],{sc:.6,cr:.15}),b=K.fab('jersey',c[1],{sc:.6,cr:.15}),Y=[.104,.158,.176,.194,.212,.230,y1];R=pieces(K,Y.slice(1).map((y,i)=>[i%2?b:a,Y[i],y,0]),{y1,w:.0052});}
  else R=K.socks(f,{y1,w:cb?.0072:.0045,fold:.0010,fy:.18});
  if(id==='classic'){over(K,R,K.fab('rib',c[0],{sc:.5,cr:0}),.024,.0062);for(const l of R){hoop(K,l,.0060,.0100,K.fab('jersey',c[1],{cr:0}),.0086);hoop(K,l,.0130,.0170,K.fab('jersey',c[2],{cr:0}),.0086);}}
  if(id==='flash'){/* turned over, and under it two ribbon ends with a notch */over(K,R,K.fab('cable',c[0],{sc:.42,cr:0}),.026,.0068);const m=[K.fab('twill',c[1],{cr:.1}),K.fab('twill',c[2],{cr:.1})];for(const sd of[-1,1])for(const[i,a]of[[0,1.05],[1,1.45]])K.on(K.legSpot(sd,.226,sd*a),()=>K.sway(.10,()=>K.sheet((u,v)=>[(u-.5)*.0150,-.040*v+(v>.95?.0055*(1-ab(2*u-1)):0),.0040+.0050*S(PI*mn(1,v*.8+.1))],4,5,m[i],{from:[0,0,-.1],th:.0024})),.001+i*.0014);}
  if(ho){rib(K,R,K.fab('rib',c[2],{sc:.5,cr:0}),.012,.0036);for(const sd of[-1,1]){/* the guard inside pushes the shin out, a number on it */const q=K.legSpot(sd,.200,-sd*.05);B.fig(K,q,sd<0?1:7,.0130,K.fab('felt',c[2],{cr:0}),{w:.0026});}}
  if(cb){/* a cord drawn through the top, two pompons */rib(K,R,rb,.016,.0044);const cd=K.fab('cord',c[1],{cr:0,sc:.7}),fu=K.fab('fur',c[1],{cr:0});for(const sd of[-1,1]){const P=[];for(let i=0;i<20;i++){const q=K.legSpot(sd,y1-.021,i/20*TAU);P.push(q.p.map((v,j)=>v+q.n[j]*(i%2?.0034:.0012)));}K.tube(P,.0021,24,cd,{n:5,closed:1,ink:0});K.on(K.legSpot(sd,y1-.021,sd*.9),()=>{K.ball(.0044,cd,{seg:7,lat:5,ink:0});for(const[x,l]of[[-.007,.026],[.008,.034]])K.sway(.22,()=>{K.tube([[0,0,.001],[x*.6,-l*.5,.006],[x,-l,.008]],.0016,4,cd,{n:4,ink:0});K.at(x,-l-.006,.009,()=>K.ball(.0092,fu,{seg:10,lat:7}));});},.0036);}}
  if(id==='lace'){/* rows of small holes, a ribbon threaded through under the frilled edge */const g=K.fab('mesh',c[0],{cr:0,sc:1.1}),dkk=K.fab('smooth',K.shade(c[0],-.35),{cr:0}),sa=K.fab('satin',c[1],{cr:.1});for(const sd of[-1,1])for(const y of[.168,.190,.212])for(let i=0;i<12;i++)CLO.flat.fan(K,K.legSpot(sd,y+(i%2?.0050:0),i/12*TAU),[...Array(6)].map((_,j)=>[S(j*PI/3)*.0026,C(j*PI/3)*.0032]),dkk,.0005);
   for(const l of R)hoop(K,l,.010,.0165,sa,.0022);for(const sd of[-1,1]){const L=CLO.m.legAt(sd,y1);K.sheet((u,v)=>{const a=u*TAU,r=L[2]+.0050+(.008+.0032*S(a*12))*v;return[L[0]+S(a)*r,y1-.004+.013*v+.0016*S(a*24)*v,L[1]+C(a)*r];},60,2,K.fab('lace',c[0],{cr:0}),{closed:1,th:.0016,from:p=>[L[0],p[1],L[1]],ink:0});K.on(K.legSpot(sd,y1-.0135,sd*.55),()=>B.bow(K,sa,{w:.0125,l:.020}),.0028);}}
  if(id==='diamonds')rib(K,R,rb,.014,.0036);}});
/* ================= wool socks ================= */
CLO.add({id:'woolsocks',n:'Wool socks',slot:'socks',cat:'shoes',
 styles:[{id:'classic',n:'Ragg wool',c:['#9a958a','#e8e0cc','#b8322c']},
  {id:'nordic',n:'Nordic',c:['#2f3f5e','#f2ecdc','#c8322c']},
  {id:'warmers',n:'Leg warmers',c:['#c86a3a','#e8b85a','#8a3f2a']},
  {id:'fluffy',n:'Fluffy',c:['#c9b2dc','#f6ecf6','#5a4a6a']},
  {id:'darned',n:'Darned',c:['#6f7f5a','#c8622e','#4f7a9a']},
  {id:'fringe',n:'Fringed',c:['#8a5a3a','#f0e2c4','#2f7f7a']}],
 draw(K,s,c){const id=s.id,wm=id==='warmers',fl=id==='fluffy',y1=wm?.236:fl?.186:id==='fringe'?.222:.212,f=K.fab(fl?'fleece':'knit',c[0],{sc:id==='nordic'?.62:.85,cr:.2,...(id==='nordic'?{pat:'fairisle',s:.050,c2:c[1],c3:c[2]}:id==='fringe'?{pat:'zigzag',s:.024,k:.42,c2:c[1],c3:c[2]}:{})}),rb=K.fab('rib',c[id==='nordic'?2:0],{sc:.8,cr:0});
  const R=K.socks(f,{y1,h:.0095,w:(y,q,sd)=>{/* thin where the shoe's collar lies round it */const k=ss(.134,.160,y);return mix(.0040,wm?.013+.0070*S(y*205+q*.7+sd)*ss(.236,.215,y)*ss(.160,.178,y):fl?.013:.0100+.0020*S(y*150+q)*ss(.20,.17,y),k);},fold:wm?.0030:.0016});
  if(id==='classic'){rib(K,R,rb,.020,.0062);for(const[a,b,k]of[[.026,.0315,2],[.036,.0385,1]])for(const l of R)hoop(K,l,a,b,K.fab('knit',c[k],{sc:.6,cr:0}),.0022);}
  if(id==='nordic')over(K,R,K.fab('rib',c[2],{sc:.8,cr:0}),.018,.0078);
  if(wm){/* loose rolls, wide rib above and below, two buttons */rib(K,R,K.fab('rib',c[2],{sc:.8,cr:0}),.018,.0060);for(const l of R)hoop(K,l,.030,.040,K.fab('knit',c[1],{sc:.7,cr:0}),.0026);for(const sd of[-1,1]){K.band(K.legring(sd,.163),[[.0095,.0004],[.0088,.0056],[-.0088,.0056],[-.0095,.0004]],K.fab('rib',c[2],{sc:.8,cr:0}),{cr:44,uv:(x,y)=>[x,y]});for(const y of[.226,.2150])B.btn(K,K.legSpot(sd,y,sd*1.0),{r:.0062,h:.0056,f:K.fab('wood','#7a4a28',{cr:0})});}}
  if(fl){/* a thick roll at the top, two ears and a snout: a small animal looks out in front */const fu=K.fab('fur',c[1],{cr:0}),ea=K.fab('fleece',c[0],{cr:0}),bl=K.fab('smooth',c[2],{cr:0});for(const sd of[-1,1]){const P=[];for(let i=0;i<20;i++){const q=K.legSpot(sd,y1-.004,i/20*TAU);P.push(q.p.map((v,j)=>v+q.n[j]*.0040));}K.tube(P,.0100,24,fu,{n:8,closed:1});K.on(K.legSpot(sd,y1-.004,-sd*.05),()=>{for(const m of[-1,1]){K.at(m*.0150,.0125,.004,()=>{K.sheet((u,v)=>{const a=(u-.5)*2,e=.0085*Math.pow(S(PI*(.16+.80*v)),.6);return[a*e,.022*v,.0030*(1-a*a)];},4,5,ea,{from:[0,.01,-.1],th:.0040});},0,0,-m*.35);K.at(m*.0085,.0015,.0125,()=>K.ball(.0021,bl,{seg:7,lat:5,ink:0}));}K.at(0,-.0045,.0130,()=>K.ball(.0030,K.fab('smooth','#e88aa0',{cr:0}),{seg:7,lat:5,ink:0}));},.0);}}
  if(id==='darned'){/* patches and a darn, odd bits of wool */rib(K,R,K.fab('rib',c[1],{sc:.8,cr:0}),.017,.0060);const m=[K.fab('flannel',c[1],{pat:'gingham',s:.014,c2:'#f4e2c4',cr:.1}),K.fab('denim',c[2],{cr:.2})],th=K.fab('cord','#f4ecd8',{cr:0,sc:.6});for(const[sd,a,y,w,h,k]of[[-1,.35,.176,.0165,.0135,0],[1,.55,.178,.0140,.0150,1]]){const q=K.legSpot(sd,y,sd*a);K.patch(q,v=>[-w+.002*v,w-.001*v,-h+2*h*v],m[k],{th:.0028,nu:5,nv:5,puff:.002});for(let i=0;i<4;i++)for(const e of[-1,1]){K.band(K.line(q,[[(i-1.5)*w*.55,e*h-.0036],[(i-1.5)*w*.55+.001,e*h+.0036]],{step:.005}),[[.0008,.0036],[0,.0052],[-.0008,.0036]],th,{ink:0,cr:80});K.band(K.line(q,[[e*w-.0036,(i-1.5)*h*.55],[e*w+.0036,(i-1.5)*h*.55+.001]],{step:.005}),[[.0008,.0036],[0,.0052],[-.0008,.0036]],th,{ink:0,cr:80});}}
   const q=K.legSpot(-1,.172,-1.5);for(let i=0;i<5;i++){K.band(K.line(q,[[-.012,(i-2)*.0042],[.012,(i-2)*.0042]]),[[.0009,.0014],[0,.0032],[-.0009,.0014]],m[0].k?K.fab('cord',c[1],{cr:0,sc:.6}):th,{ink:0,cr:80});K.band(K.line(q,[[(i-2)*.0048,-.011],[(i-2)*.0048,.011]]),[[.0009,.0018],[0,.0038],[-.0009,.0018]],K.fab('cord',c[1],{cr:0,sc:.6}),{ink:0,cr:80});}}
  if(id==='fringe'){/* a fold with long fringe all round, a cord with wooden beads */over(K,R,K.fab('knit',c[2],{sc:.6,cr:0}),.013,.0070);const F=[K.fab('cord',c[1],{cr:0,sc:.7}),K.fab('cord',c[2],{cr:0,sc:.7})],be=K.fab('wood',c[0],{cr:0});for(const sd of[-1,1])for(let i=0;i<34;i++){const a=i/34*TAU,q=K.legSpot(sd,y1-.013,a),l=.026+.004*S(i*3.3);K.sway(.16,()=>B.strip(K,[0,.5,1].map(v=>[q.p[0]+q.n[0]*(.0058+.005*v),q.p[1]-l*v,q.p[2]+q.n[2]*(.0058+.005*v)]),[C(a),0,-S(a)],v=>.0030*(1-.30*v),F[i%2]));if(i%4===0)K.at(q.p[0]+q.n[0]*.0088,q.p[1]-.007,q.p[2]+q.n[2]*.0088,()=>K.ball(.0036,be,{seg:7,lat:5,ink:0}));}}}});
/* ================= striped socks ================= */
CLO.add({id:'stripesocks',n:'Striped socks',slot:'socks',cat:'shoes',
 styles:[{id:'classic',n:'Navy',c:['#f4efe2','#2a3a66'],y1:.206},
  {id:'candy',n:'Candy cane',c:['#f8f4ec','#c8283a'],y1:.232},
  {id:'rainbow',n:'Rainbow',c:['#d8424a','#f0983a','#f0d04a','#4fa866','#4a78c8','#8a58b0'],y1:.244},
  {id:'odd',n:'Odd pair',c:['#2f7f7a','#f2c84a','#e8583a','#f6efdc'],y1:.226},
  {id:'upright',n:'Upright',c:['#2a2a32','#e8dcc0','#c8a04a'],y1:.238},
  {id:'steps',n:'Steps',c:['#f2ead8','#c86a3a','#7a3f5a','#2f3a5a'],y1:.222}],
 draw(K,s,c){const id=s.id,y1=s.y1,j=(k,o={})=>K.fab('jersey',k,{sc:.6,cr:.2,...o});let R;
  if(id==='classic'){R=K.socks(j(c[0],{pat:'stripes',s:.0150,k:.44,c2:c[1]}),{y1,fold:.0012});rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.012,.0034);}
  if(id==='candy'){/* the stripe winds up his leg */const q0=(p)=>{const L=CLO.m.legAt(side(p[0]),p[1]),a=Math.atan2(p[0]-L[0],p[2]-L[1]);return[a/TAU*.048,p[1]];};const f=j(c[0]);R=K.socks(f,{y1,fold:.0008,w:.0050});for(const sd of[-1,1])for(let k=0;k<2;k++){const P=[];for(let i=0;i<=44;i++){const t=i/44,q=K.legSpot(sd,mix(.118,y1-.010,t),sd*(t*TAU*1.8+k*PI));P.push(q.p);}const l=K.smooth(P,false,null,.0075);K.band(l,[[.0068,.0003],[.0060,.0022],[-.0060,.0022],[-.0068,.0003]],j(c[1]),{ink:0,cr:40,uv:(x,y)=>[x,y]});}rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.012,.0040);}
  if(id==='rainbow'){const n=6,h=(y1-.150)/n;R=pieces(K,c.map((k,i)=>[j(k),i?.150+h*i:.104,i===n-1?y1:.150+h*(i+1),0]),{y1,w:.0046});rib(K,R,K.fab('rib',c[0],{sc:.5,cr:0}),.010,.0034);}
  if(id==='odd'){/* left and right have never met */const a=j(c[0],{pat:'stripes',s:.021,k:.5,c2:c[1]}),b=j(c[2],{pat:'dots',s:.0165,k:.42,c2:c[3]});R=pieces(K,[[a,.104,y1,-1],[b,.104,y1,1]],{y1,w:.0048});rib(K,[R[0]],K.fab('rib',c[2],{sc:.5,cr:0}),.013,.0036);over(K,[R[1]],K.fab('rib',c[0],{sc:.5,cr:0}),.017,.0056);}
  if(id==='upright'){R=K.socks(j(c[0]),{y1,fold:.0008});const m=j(c[1]),g=K.fab('metal',c[2],{cr:0});for(const sd of[-1,1])for(let i=0;i<8;i++)K.band(K.legline(sd,(i+.5)/8*TAU,y1-.006,.142),[[.0036,.0003],[.0031,.0017],[-.0031,.0017],[-.0036,.0003]],m,{ink:0,cr:40,uv:(x,y)=>[y,x]});rib(K,R,K.fab('rib',c[1],{sc:.5,cr:0}),.010,.0040);for(const sd of[-1,1]){/* a sock suspender with a clip */const l=K.legring(sd,y1-.017);K.band(l,[[.0042,.0022],[.0036,.0046],[-.0036,.0046],[-.0042,.0022]],K.fab('rib',c[0],{sc:.5,cr:0}),{cr:36});K.on(K.legSpot(sd,y1-.017,sd*.8),()=>{K.box(.0105,.0115,.0030,g,{ch:.0010});K.at(0,-.0150,-.0008,()=>K.box(.0052,.021,.0020,K.fab('rib',c[0],{sc:.5,cr:0}),{ch:0,ink:0}));K.at(0,-.0265,0,()=>K.along([0,0,0],[0,0,1],()=>K.ring(.0046,.0013,g,{n:10,seg:4,ink:0})));},.0062);}}
  if(id==='steps'){/* bands that get narrower, a zigzag between */const Y=[[0,.104,.166],[1,.166,.184],[0,.184,.190],[2,.190,.202],[0,.202,.206],[3,.206,y1]];R=pieces(K,Y.map(([k,a,b])=>[j(c[k]),a,b,0]),{y1,w:.0046});for(const l of R)K.band(l,[[.0555,.0003],[.0550,.0016],[.0455,.0016],[.0450,.0003]],j(c[0],{pat:'zigzag',s:.0095,k:.45,c2:c[2]}),{ink:0,uv:(x,y)=>[x,y]});rib(K,R,K.fab('rib',c[3],{sc:.5,cr:0}),.009,.0034);}}});
}
