/* ---------- the Orbit Stopper ('orbstop', 13zy-orbstop; House → Garden) ----------
   THE USER (2 Jan 2027): "a device called Orbit Stopper, which if you build it, it can be activated so that your planet stops orbiting and just stays in place in that season".
   Right click: rec.ors = 1 (all of them on a planet go together). While one is on, the planet stands still on its ring and its season stays; days, nights and the weather of that season go on. Off, stored or sold: it moves on from where it stood.
   OST.sync() makes profile.orbS[id] (13d: orbT) agree with the records, after every click and once a second; on a friend's planet only the host's own machine counts (13zy-co-2world sends it with the sky).
   The model: a small planet of its own goes round on a ring tilted by TI; switched on, it rolls up to the brake at the right (x = +RR) and the two shoes close on it. Parts: pl planet, ja jb shoes, lev lever, on / go lamps, sp what turns, sun. */
var OST={t:0};
{const PI=Math.PI,TAU=PI*2,RR=.74,HH=1.34,TI=.30,MM='MET,MEX';
{const it={id:'orbstop',name:'Orbit Stopper',cat:'home',th:'earth',price:18000,make:LATER};ITEMS.push(it);ITEM_BY.orbstop=it;const b=BROOMS.house.find(r=>r[0]==='garden');if(b)b[2].push('orbstop');}
RAD.orbstop=.95;
const sty=(id,name,fins,build,o={})=>({id,name,fins,build,...o});
/* ---- what moves ---- */
const ANG=new Map();
const anim=(P,rec)=>{let a=rec.ors?0:1.2,v=rec.ors?0:1,c=rec.ors?1:0,l=null,q=0;return t=>{const dt=l==null?0:Math.min(.1,Math.max(0,t-l));l=t;const on=!!rec.ors;
  /* it comes round to the brake before the shoes close */if(on){const r=(TAU-a%TAU)%TAU;if(c<=0&&r>.02&&r<TAU-.02)a+=Math.min(r,Math.max(.25,Math.min(1.5,r*1.6))*dt);else{a=0;c=Math.min(1,c+dt*2.6);}v=Math.max(0,v-dt*1.3);}
  else{c=Math.max(0,c-dt*2.2);if(c<=0){v=Math.min(1,v+dt*.5);a=(a+v*.62*dt)%TAU;}}
  q+=dt*v;const s=Math.sin(a)*RR,e=c*c*(3-2*c),hit=c>0&&c<1&&on?Math.sin(t*70)*.004*c:0;
  if(P.pl){P.pl.position.set(Math.cos(a)*RR+hit,HH-s*Math.sin(TI),s*Math.cos(TI));P.pl.rotation.y=-a+(on&&c>=1?Math.sin(t*9)*.02:t*.5*v);}
  if(P.ja)P.ja.position.y=HH+.175+.115*(1-e);if(P.jb)P.jb.position.y=HH-.175-.115*(1-e);
  if(P.lev)P.lev.rotation.z=-.75+1.5*e;if(P.sun){const k=1+.035*Math.sin(t*2.1)-.10*e;P.sun.scale.setScalar(k);P.sun.rotation.y=t*.3;}
  if(P.sunz)P.sunz.rotation.z=t*.35;if(P.sp)P.sp.rotation.y=q*.9;if(P.sp2)P.sp2.rotation.z=q*1.6;if(P.sp3)P.sp3.rotation.z=-q*1.6*1.5;if(P.on)P.on.visible=on&&(c<1?(t*4)%1<.6:true);if(P.go)P.go.visible=!on;if(P.wv)P.wv.scale.set(1,.4+.6*e,1);};};
/* ---- pieces the styles share ---- */
/* the small planet: grass, lakes, hills, four trees, a house with a red roof, a cloud */
const planet=(Z,o={})=>Z.part('pl',RR,HH,0,()=>{const r=.125,G=Z.c(o.g||0x67b04a),W=Z.g(o.w||0x3f9fd8),at=(a,b,f)=>Z.at(0,0,0,a,()=>Z.at(0,0,0,0,()=>Z.at(0,r,0,0,f),0,0),0,b);Z.sp(r,G,0,0,0,null,{n:26});
  for(const[a,b,s]of[[.4,1.5,.06],[2.2,1.1,.05],[3.9,1.9,.07],[5.2,.9,.045],[1.3,2.5,.055]])at(a,b,()=>Z.sp(s,W,0,-.006,0,[1,.20,.8],{n:14}));
  for(const[a,b]of[[1.2,.5],[1.6,.8],[3.2,.9],[4.6,1.3],[.1,.85],[2.9,1.4]])at(a,b,()=>{Z.cy(.005,.03,Z.c(0x7a4f2c),0,.014,0,{n:6});Z.sp(.019,Z.c(0x3f8a35),0,.038,0,[1,1.1,1],{n:9});Z.sp(.012,Z.c(0x58a845),.008,.050,.004,null,{n:8});});
  at(0,.1,()=>{Z.b(.044,.034,.036,Z.c(0xf3e6c6),0,.016,0,{b:.002});Z.pl([[-.028,0],[.028,0],[0,.026]],.044,Z.g(0xd0402e),0,.033,0,{b:.001});Z.b(.010,.018,.002,Z.c(0x6a3b22),0,.009,.019,{b:0});Z.b(.007,.018,.007,Z.c(0xb0553a),.014,.052,-.008,{b:0});});
  Z.at(0,0,0,.6,()=>{for(const[x,s]of[[-.03,.018],[0,.026],[.032,.019]])Z.sp(s,Z.c(0xffffff),x,.055,r+.040,[1,.7,.6],{n:10});});});
/* the sun in the middle with drawn rays */
const sun=(Z,K,o={})=>{const ray=(k,n,a0)=>Z.at(0,0,0,k,()=>Z.ring(n,(c,s,a)=>Z.at(c*.19,s*.19,0,0,()=>Z.cy(.030,.078,o.rm||Z.g(0xffc53a),.036,0,0,{d:'x',r2:.001,n:12,rz:-PI/2}),0,a),a0));
 Z.part('sun',0,HH,0,()=>{Z.sp(.155,o.m||Z.e(0xffb52e),0,0,0,null,{n:28});if(o.ray!==0&&!o.face){ray(0,8,0);ray(PI/2,4,PI/8);ray(PI/4,4,PI/4);ray(-PI/4,4,PI/4);}});/* with a face: the rays go round it */if(o.face)Z.part('sunz',0,HH,0,()=>ray(0,12,0));};
/* the ring the planet runs on */
const ring=(Z,m,r=.016,o={})=>Z.at(0,HH,0,0,()=>{Z.put(new THREE.TorusGeometry(RR,r,o.s||10,96),m,0,0,0,{rx:PI/2});if(o.marks)Z.ring(o.marks,(c,s,a,i)=>Z.cy(r*1.5,.02,o.mk||m,c*RR,0,s*RR,{d:'x',n:10,ry:-a}));},TI);
/* the brake's two shoes: they close from above and below on the planet at x = RR */
const shoes=(Z,m,pad,o={})=>{for(const[n,s]of[['ja',1],['jb',-1]])Z.part(n,RR,HH+s*.29,0,()=>{Z.la([[0,s*.052],[.060,s*.052],[.092,s*.030],[.100,s*-.006],[.094,s*-.010],[.050,s*.020],[0,s*.026]].map(p=>p),pad,0,0,0,{n:28});Z.cy(.050,.030,m,0,s*.066,0,{n:20});Z.cy(.024,.30,o.rod||Z.st,0,s*.21,0,{n:14});if(o.spring!==0){const P=[];for(let i=0;i<=72;i++){const a=i/72*TAU*6;P.push([Math.cos(a)*.037,s*(.085+.10*i/72),Math.sin(a)*.037]);}Z.rd(P,.0055,o.sm||Z.ir,{s:6,n:110});}});};
/* the frame that carries them: a big C, open towards the sun */
const frame=(Z,K,m,o={})=>{const X=RR,xo=RR+.30,y0=HH-.50,y1=HH+.50,w=o.w||.085;/* the spine, bent out */Z.pipe([[X,y1,0],[X+.14,y1+.02,0],[xo,y1-.10,0],[xo+.03,HH,0],[xo,y0+.10,0],[X+.14,y0-.02,0],[X,y0,0]],w*.62,m,{fl:0,n:40,s:14});for(const y of[y0,y1]){Z.cy(.070,.10,o.cm||m,X,y,0,{n:24});Z.rvc(.052,6,.008,Z.st,X,y+.05,0,'y');Z.cy(.050,.03,o.b||Z.br,X,y+(y>HH?.065:-.065),0,{n:20});}};
const lamp=(Z,x,y,z,r=.045)=>{Z.la([[r*1.25,0],[r*1.3,r*.3],[r*1.05,r*.45],[r*.9,r*.45]],Z.ir,x,y,z,{n:20});Z.sp(r,Z.g(0x5a2226),x,y+r*.5,z,[1,1.1,1],{n:16});Z.part('on',x,y+r*.5,z,()=>Z.sp(r*1.06,Z.e(0xff3422),0,0,0,[1,1.1,1],{n:16}));};
const green=(Z,x,y,z,r=.03)=>{Z.cy(r*1.2,r*.6,Z.ir,x,y,z,{n:16});Z.sp(r,Z.g(0x1e4a2a),x,y+r*.4,z,null,{n:14});Z.part('go',x,y+r*.4,z,()=>Z.sp(r*1.07,Z.e(0x56ff7a),0,0,0,null,{n:14}));};
const lever=(Z,x,y,z,m,knob,L=.34)=>{Z.cy(.055,.06,Z.ir,x,y,z,{d:'z',n:22});Z.pl([...Array(17)].map((_,i)=>{const a=PI*(.14+.72*i/16);return[Math.cos(a)*.13,Math.sin(a)*.13];}).concat([...Array(17)].map((_,i)=>{const a=PI*(.86-.72*i/16);return[Math.cos(a)*.10,Math.sin(a)*.10];})),.014,Z.br,x,y,z-.02,{b:.002});Z.part('lev',x,y,z+.04,()=>{Z.cy(.030,.03,m,0,0,0,{d:'z',n:18});Z.tb([0,0,0],[0,L,0],.014,m);Z.sp(.036,knob,0,L+.02,0,null,{n:18});});};
const STL={near:22,ink:.012,anim,sz:[.6,1.6,{h:2.0}],styles:[
 sty('brass','Brass orrery',[['a','Base','W,P','mahog'],['b','Metal',MM,'brass'],['c','Wheels',MM,'copper'],['h','Brake','ENA,MET,P','enred']],(K,L,rec,Z)=>{
  Z.la([[0,0],[.66,0],[.68,.02],[.68,.07],[.64,.09],[.62,.14],[.56,.17],[0,.17]],K.a,0,0,0,{n:56});Z.la([[.685,.030],[.700,.036],[.700,.056],[.685,.062]],K.b,0,0,0,{n:56});Z.rvc(.60,16,.010,K.b,0,.155,0,'y');
  Z.la([[.20,.17],[.21,.20],[.12,.26],[.075,.36],[.060,.50],[.075,.56],[.050,.60],[.045,.90],[.070,.94],[.045,.99],[.032,1.06],[.032,1.18]],K.b,0,0,0,{n:32});
  Z.part('sp',0,.72,0,()=>{for(const[y,r,n]of[[0,.24,30],[.11,.17,22]])Z.at(0,y,0,0,()=>Z.gear(r,.022,n,y?K.c:K.b,0,0,0,{holes:5}),-PI/2);Z.tb([.05,.11,0],[.44,.11,0],.012,K.b);Z.sp(.055,Z.g(0xd8d2c4),.44,.155,0,null,{n:18});Z.cy(.009,.05,K.b,.44,.11,0);Z.tb([-.05,.0,0],[-.34,0,0],.011,K.b);Z.sp(.072,Z.g(0xd98b4a),-.34,.075,0,null,{n:20});Z.put(new THREE.TorusGeometry(.115,.009,6,36),K.b,-.34,.075,0,{rx:PI/2+.35});});
  Z.part('sp2',.0,.34,.235,()=>Z.gear(.13,.025,20,K.c,0,0,0,{holes:5}));Z.part('sp3',.212,.34,.235,()=>Z.gear(.087,.025,14,K.b,0,0,0,{holes:4}));Z.b(.44,.20,.05,K.a,.09,.27,.19,{b:.01});
  ring(Z,K.b,.016,{marks:24});for(const a of[2.2,3.1416,4.1]){const c=Math.cos(a),s=Math.sin(a);Z.rd([[c*.10,.22,s*.10],[c*.50,.36,s*.50],[c*RR,HH-s*RR*Math.sin(TI)-.35,s*RR*.95],[c*RR,HH-s*RR*Math.sin(TI),s*RR*Math.cos(TI)]],.014,K.b,{s:8,n:30});}
  sun(Z,K);planet(Z);frame(Z,K,K.h);shoes(Z,K.h,Z.c(0x2a2624));Z.pipe([[RR+.27,HH-.36,0],[RR+.18,.52,0],[RR-.02,.30,0],[.50,.16,0]],.045,K.h,{n:30});
  lamp(Z,RR,HH+.58,0);green(Z,-.34,.17,.40);lever(Z,-.12,.22,.50,K.b,K.h);Z.dial(.085,-.47,.30,.30,{name:'nd',m:K.b});Z.b(.06,.12,.05,K.a,-.47,.20,.28,{b:.006});}),
 sty('glove','White glove',[['a','Glove','P,ENA,PF','white'],['b','Cuff','ENA,P','enred'],['c','Drum','ENA,P,W','enblu'],['h','Metal',MM,'chrome']],(K,L,rec,Z)=>{/* a hand on a bent arm takes the planet between thumb and finger */
  Z.la([[0,0],[.58,0],[.62,.03],[.60,.07],[.50,.10],[.48,.34],[.52,.38],[.50,.43],[0,.45]],K.c,0,0,0,{n:56});Z.ring(10,(c,s,a)=>Z.at(c*.492,.22,s*.492,PI/2-a,()=>Z.pl([0,1,2,3,4,5,6,7,8,9].map(i=>{const q=i*PI/5+PI/2,r=i%2?.030:.070;return[Math.cos(q)*r,Math.sin(q)*r];}),.012,Z.g(0xffd34a),0,0,0,{b:.002})));
  Z.la([[.13,.44],[.10,.50],[.05,.56],[.045,1.0],[.06,1.04],[.04,1.10],[.035,1.18]],K.h,0,0,0,{n:28});ring(Z,K.h,.018,{s:12});
  for(const a of[2.3,4.0]){const c=Math.cos(a),s=Math.sin(a);Z.rd([[c*.05,.95,s*.05],[c*.4,HH-s*.4*Math.sin(TI)-.25,s*.4],[c*RR,HH-s*RR*Math.sin(TI),s*RR*Math.cos(TI)]],.013,K.h,{s:8,n:24});}
  sun(Z,K,{face:1});Z.at(0,HH,.0,0,()=>{for(const s of[-1,1]){Z.sp(.030,Z.c(0xffffff),s*.050,.030,.140,[.8,1.3,.4],{n:14});Z.sp(.015,Z.c(0x14110f),s*.046,.022,.155,[.8,1.3,.4],{n:12});}Z.rd([...Array(9)].map((_,i)=>{const a=PI*(1.15+.70*i/8);return[Math.cos(a)*.072,-.010+Math.sin(a)*.060,.137+.012*Math.sin(PI*i/8)];}),.008,Z.c(0x14110f),{s:6,n:18});});
  planet(Z);/* the rubber arm */Z.rd([[.34,.36,0],[.70,.40,0],[1.06,.62,0],[1.20,1.02,0],[1.14,HH,0]],.050,Z.g(0x1c1a20),{s:14,n:60});Z.at(1.14,HH,0,0,()=>{Z.la([[.050,-.07],[.085,-.065],[.090,0],[.085,.03],[.06,.035]],K.b,0,-.02,0,{d:'x',n:26});Z.sp(.115,K.a,-.13,0,0,[1.05,.92,.80],{n:26});for(const s of[-1,0,1])Z.tb([-.10,.095,s*.030],[-.18,.085,s*.030],.006,Z.c(0x1c1a20));});
  const fg=(s,P,r)=>{Z.rd(P,r,K.a,{s:12,n:26});Z.sp(r*1.10,K.a,...P[P.length-1],null,{n:16});};Z.part('ja',RR,HH+.29,0,()=>{for(const[z,l]of[[-.055,0],[.0,.012],[.055,0]])fg(1,[[.30,-.10,z*.7],[.23,.04,z],[.10,.072+l,z*1.1],[-.03,.030+l,z*1.1]],.034);});Z.part('jb',RR,HH-.29,0,()=>fg(-1,[[.28,.13,0],[.20,-.01,0],[.09,-.055,0],[-.02,-.020,0]],.040));
  lamp(Z,-.30,.44,.18,.045);green(Z,-.16,.44,.30,.030);lever(Z,.10,.46,.36,K.h,K.b,.30);}),
 sty('anchor','Ship\'s anchor',[['a','Deck','W,P','oak'],['b','Anchor','MET,MEX,ENA','iron'],['c','Rope','ROP','rhemp'],['h','Brass',MM,'brass']],(K,L,rec,Z)=>{
  for(let i=0;i<9;i++){const x=(i-4)*.142,w=Math.sqrt(Math.max(.05,.68*.68-x*x));Z.b(.136,.07,w*2,K.a,x,.095,0,{b:.008});Z.rv([x,.131,-w+.07],[x,.131,w-.07],2,.010,K.h,'y');}Z.la([[.655,0],[.705,.01],[.715,.08],[.700,.155],[.660,.160],[.650,.12]],K.b,0,0,0,{n:56});
  /* the capstan */Z.la([[.20,.13],[.21,.17],[.13,.22],[.12,.42],[.17,.48],[.17,.55],[0,.57]],K.a,0,0,0,{n:36});for(let i=0;i<5;i++)Z.put(new THREE.TorusGeometry(.140,.020,8,40),K.c,0,.245+i*.038,0,{rx:PI/2});Z.part('sp',0,.52,0,()=>Z.ring(6,(c,s)=>{Z.tb([c*.10,0,s*.10],[c*.36,.0,s*.36],.016,K.a);Z.sp(.022,K.h,c*.37,0,s*.37,null,{n:10});}));
  Z.la([[.06,.56],[.045,.62],[.040,1.05],[.055,1.10],[.035,1.18]],K.h,0,0,0,{n:28});ring(Z,K.c,.022,{marks:12,mk:K.h});for(const a of[2.1,3.1416,4.2]){const c=Math.cos(a),s=Math.sin(a);Z.tb([0,1.02,0],[c*RR,HH-s*RR*Math.sin(TI),s*RR*Math.cos(TI)],.012,K.h);}
  sun(Z,K);planet(Z);
  /* the anchor stands on deck, its stock is the brake's upper arm */Z.pipe([[RR,HH+.50,0],[RR+.20,HH+.50,0],[RR+.34,HH+.34,0],[RR+.34,.34,0]],.042,K.b,{fl:0,n:40});Z.pipe([[RR,HH-.50,0],[RR+.34,HH-.50,0]],.040,K.b,{fl:0});for(const y of[HH-.5,HH+.5]){Z.cy(.066,.10,K.b,RR,y,0,{n:22});Z.cy(.050,.03,K.h,RR,y+(y>HH?.06:-.06),0,{n:20});}
  Z.at(RR+.34,.30,0,0,()=>{Z.rd([...Array(13)].map((_,i)=>{const a=PI*(1.08+.84*i/12);return[0,.16+Math.sin(a)*.34,Math.cos(a)*.34];}),.040,K.b,{s:10,n:36});for(const s of[-1,1])Z.at(0,.10,s*.325,0,()=>Z.pl([[0,.13],[-.085,-.02],[-.03,-.02],[0,-.08],[.03,-.02],[.085,-.02]],.03,K.b,0,0,0,{b:.006}),s*.35);});
  {const P=[];for(let i=0;i<=60;i++){const u=i/60,a=u*TAU*2.2;P.push([RR+.34+Math.cos(a)*.060,.44+u*.34,Math.sin(a)*.060]);}Z.rd(P,.014,K.c,{s:7,n:90});}Z.rd([[RR+.34,.78,.06],[.72,.40,.30],[.40,.20,.24],[.14,.30,.06]],.016,K.c,{s:8,n:34});
  shoes(Z,K.b,Z.c(0x6b4a2b),{rod:K.h,sm:K.h});lamp(Z,RR,HH+.58,0);green(Z,-.42,.13,.28);lever(Z,-.14,.20,.46,K.h,Z.g(0xd0402e));Z.la([[.045,0],[.060,.01],[.052,.05],[.028,.075],[.022,.10],[0,.105]],K.h,-.42,.62,-.18,{n:22});Z.rd([[-.42,.13,-.30],[-.42,.78,-.30],[-.42,.80,-.18],[-.42,.72,-.18]],.014,K.b,{s:8,n:20});}),
 sty('rail','Railway signal',[['a','Base','MEX,ENA,P','iron'],['b','Arms','ENA,P','enred'],['c','Trim','ENA,P','enwht'],['h','Brass',MM,'brass']],(K,L,rec,Z)=>{
  Z.la([[0,0],[.68,0],[.70,.03],[.66,.06],[.64,.14],[0,.15]],K.a,0,0,0,{n:8});Z.rvc(.58,16,.013,Z.st,0,.148,0,'y');/* ties under its track */Z.at(0,HH,0,0,()=>{for(const r of[RR-.045,RR+.045])Z.put(new THREE.TorusGeometry(r,.010,8,90),Z.st,0,0,0,{rx:PI/2});Z.ring(36,(c,s,a)=>Z.at(c*RR,-.020,s*RR,-a,()=>Z.b(.15,.018,.032,Z.c(0x6b4528),0,0,0,{b:.003})));},TI);
  Z.la([[.14,.15],[.15,.19],[.08,.24],[.06,.30],[.05,1.06],[.07,1.10],[.04,1.18]],K.a,0,0,0,{n:24});for(const a of[1.9,3.1416,4.4]){const c=Math.cos(a),s=Math.sin(a);Z.tb([c*.05,.55,s*.05],[c*RR,HH-.03-s*RR*Math.sin(TI),s*RR*Math.cos(TI)],.018,K.a);Z.tb([c*.05,.95,s*.05],[c*RR,HH-.03-s*RR*Math.sin(TI),s*RR*Math.cos(TI)],.012,K.a);}
  sun(Z,K,{ray:0});Z.la([[.165,-.03],[.20,-.02],[.20,.02],[.165,.03]],K.h,0,HH,0,{n:36});planet(Z);
  /* the post with the crossing's sign and two lamps */const X=RR+.34;Z.la([[.10,.0],[.11,.04],[.06,.10],[.045,.16],[.042,1.95],[.06,1.98],[.03,2.03],[0,2.05]],K.c,X,0,0,{n:22});for(let i=0;i<5;i++)Z.cy(.046,.13,K.b,X,.38+i*.30,0,{n:22});for(const y of[HH-.5,HH+.5]){Z.tb([X,y,0],[RR,y,0],.034,K.a);Z.cy(.060,.10,K.b,RR,y,0,{n:22});}
  Z.at(X,2.20,.05,0,()=>{for(const s of[-1,1])Z.at(0,0,s*.008,0,()=>{Z.pl([[-.30,-.045],[.30,-.045],[.33,0],[.30,.045],[-.30,.045],[-.33,0]],.014,K.c,0,0,0,{b:.002});Z.pl([[-.27,-.026],[.27,-.026],[.29,0],[.27,.026],[-.27,.026],[-.29,0]],.008,K.b,0,0,.008,{b:.001});},0,s*.72);});
  Z.cy(.014,.36,K.a,X,1.92,.04,{d:'x',n:10});for(const s of[-1,1]){Z.cy(.085,.02,K.a,X+s*.17,1.92,.05,{d:'z',n:26});Z.cy(.050,.05,Z.g(0x4a1a1c),X+s*.17,1.92,.07,{d:'z',n:22});Z.la([[.054,0],[.060,.0],[.060,.09],[.056,.09]],K.a,X+s*.17,1.92,.06,{d:'z',n:20});}Z.part('on',X,1.92,.098,()=>{for(const s of[-1,1])Z.cy(.050,.012,Z.e(0xff3422),s*.17,0,0,{d:'z',n:22});});
  shoes(Z,K.b,Z.c(0x26242a));green(Z,-.42,.15,.28,.034);lever(Z,-.10,.20,.48,K.a,K.b,.44);Z.b(.36,.16,.10,K.a,-.10,.20,.40,{b:.012});Z.la([[0,.10],[.045,.09],[.072,.045],[.085,0],[.080,0]],K.h,X,2.02,-.10,{n:22});}),
 sty('beam','Force field',[['a','Body','MEX,ENA,P','gunm'],['b','Rings','NEO,LED','necya'],['c','Brake','NEO,LED','nemag'],['h','Metal',MM,'chrome']],(K,L,rec,Z)=>{const H6=(r,o=0)=>[...Array(6)].map((_,i)=>[Math.cos(i*PI/3+o)*r,Math.sin(i*PI/3+o)*r]);
  Z.pl(H6(.72),.10,K.a,0,.05,0,{rx:-PI/2,b:.02});Z.pl(H6(.56),.10,K.a,0,.15,0,{rx:-PI/2,b:.02});Z.ring(6,(c,s,a)=>{Z.at(c*.56,.118,s*.56,-a,()=>Z.b(.05,.030,.16,Z.dk,0,0,0,{b:.006}));Z.at(c*.56,.136,s*.56,-a,()=>Z.b(.022,.008,.13,K.b,0,0,0,{b:.002}));},PI/6);
  Z.la([[.22,.20],[.24,.24],[.14,.30],[.10,.44],[.14,.50],[.14,.54],[.06,.60],[.05,.66],[0,.67]],K.h,0,0,0,{n:36});for(const[y,r]of[[.36,.140],[.52,.150]])Z.put(new THREE.TorusGeometry(r,.010,8,48),K.b,0,y,0,{rx:PI/2});
  Z.part('sp',0,.84,0,()=>{for(const q of[0,1,2])Z.at(0,q*.085,0,q*.6,()=>Z.ring(3,(c,s)=>Z.sp(.016,Z.e(0x9ff6ff),c*(.17-q*.045),0,s*(.17-q*.045),null,{n:10})));});
  ring(Z,K.b,.012);ring(Z,K.h,.006);Z.at(0,HH,0,0,()=>Z.ring(12,(c,s,a)=>Z.at(c*RR,0,s*RR,-a,()=>Z.b(.052,.030,.040,K.a,0,0,0,{b:.006}))),TI);for(const a of[2.1,3.1416,4.18]){const c=Math.cos(a),s=Math.sin(a);Z.rd([[c*.45,.20,s*.45],[c*.86,.55,s*.86],[c*.84,HH-.25-s*RR*Math.sin(TI),s*.82],[c*RR,HH-s*RR*Math.sin(TI),s*RR*Math.cos(TI)]],.020,K.a,{s:8,n:30});}
  sun(Z,K,{ray:0});for(const q of[.5,-.5])Z.put(new THREE.TorusGeometry(.23,.007,6,56),K.h,0,HH,0,{rx:PI/2+q});planet(Z);
  Z.pipe([[RR,HH+.50,0],[RR+.24,HH+.48,0],[RR+.36,HH+.20,0],[RR+.36,HH-.20,0],[RR+.24,HH-.48,0],[RR,HH-.50,0]],.050,K.a,{fl:0,n:44});Z.pipe([[RR+.04,HH+.556,0],[RR+.27,HH+.53,0],[RR+.418,HH+.20,0],[RR+.418,HH-.20,0]],.010,K.b,{fl:0,n:40});Z.pipe([[RR+.26,HH-.46,0],[RR+.10,.40,0],[.54,.12,0]],.046,K.a,{fl:0,n:24});
  for(const y of[HH-.5,HH+.5]){Z.cy(.078,.10,K.h,RR,y,0,{n:6});}for(const[n,s]of[['ja',1],['jb',-1]])Z.part(n,RR,HH+s*.29,0,()=>{Z.la([[0,s*.05],[.07,s*.05],[.105,s*.012],[.100,s*-.006],[.05,s*.022],[0,s*.028]],K.a,0,0,0,{n:30});Z.put(new THREE.TorusGeometry(.088,.009,8,40),K.c,0,s*.012,0,{rx:PI/2});Z.cy(.026,.30,K.h,0,s*.20,0,{n:14});});
  Z.part('wv',RR,HH,0,()=>{for(const a of[0,1,2,3,4,5,6,7])Z.tb([Math.cos(a*PI/4)*.145,-.17,Math.sin(a*PI/4)*.145],[Math.cos(a*PI/4+.5)*.145,.17,Math.sin(a*PI/4+.5)*.145],.0035,Z.e(0xff7af0));},'on');
  lamp(Z,RR,HH+.58,0,.04);green(Z,-.40,.20,.24);lever(Z,-.10,.26,.44,K.h,Z.g(0xff4fd8),.30);Z.b(.30,.12,.10,K.a,-.10,.24,.36,{b:.012});})]};
zxStyled('orbstop',STL);
/* ---- it and the sky agree ---- */
const mine=()=>{if(!state||flight||typeof CO!=='undefined'&&CO.role==='guest'&&here()==='friend')return null;const id=here();return id&&id!=='friend'&&orbAll()[id]?id:null;};
const all=()=>kindOf('orbstop',r=>r.type==='orbstop'&&!r.bp);
OST.on=id=>{const s=orbS(id||orbHere());return!!s&&!s.e;};
OST.sync=()=>{const id=mine();if(!id)return;let on=0;for(const[,r]of all())if(r.ors)on=1;const s=orbS(id),t=orbNow();if(!!on===(!!s&&!s.e))return;
 const L=profile.orbS||(profile.orbS={});if(on)L[id]={l:s?s.l+(s.e-s.a):0,a:t,e:0};else L[id]={l:s.l,a:s.a,e:Math.max(s.a,t)};
 /* the weather worked out ahead belonged to the other year */try{WXR.m.clear();}catch(e){}SSN.ft=SSN.t=9;try{save();}catch(e){}};
OST.tick=dt=>{if((OST.t+=dt)<1)return;OST.t=0;OST.sync();};
OST.flip=k=>{const r=state.items[k];if(!r||!mine())return;const on=!r.ors;for(const[,q]of all())if(on)q.ors=1;else delete q.ors;OST.sync();
 try{sample('mechanical-switch-heavy',{g:.30,rate:.85});if(on){sample('car-squeal',{g:.10,rate:.72,at:1.1,dur:1.1});sample('kn-impact-metal-heavy-001',{g:.34,rate:.75,at:1.9});sample('gd-steam',{g:.22,at:2.0});}else{sample('gd-steam',{g:.24,at:.1});sample('gd-links',{g:.28,rate:.8,at:.35});sample('gd-motor',{g:.12,rate:.7,at:.6,dur:1.6});}}catch(e){}
 const S=ssnHere()?season():null;toast(on?S?`${S.name} stays`:'The planet stands still':'The planet moves on');try{save();}catch(e){}};
queueMicrotask(()=>{POKE.orbstop=[q=>q&&q.r&&q.r.ors?'Let the planet move':'Stop the planet','',[],q=>{if(typeof CO!=='undefined'&&CO.role==='guest'&&here()==='friend'){toast('Only the host can do that');return false;}OST.flip(q.k);return false;}];});
}
