/* ---------- the other players themselves: how they look, their rockets, their day (13cp2) ----------
   Little's own model with the looks of Customize (LOOK), a name and level over the head, a rocket with its own shell, colours, fins, window and antenna (ROCK).
   · The day follows from the clock (NPL.day): slots of NPL.SLOT minutes, each player's a little shifted: at home, on a visit with another player (restaurants most of all), on a trip with his rocket, offline. So everybody is in one place at a time, and in the same one after a reload.
     NPL.day(p, t) = {at 'home' | 'visit' | 'trip' | 'off', to whose place, age and left in s, prev, next}.
   · His rocket stands in his own bay of the car park (NPL.bay, of parkAnim's 13c, which leaves those bays alone) while he is in the city, lands and takes off when he comes and goes; then he gets out, walks a few steps and teleports to where he's going, or the other way round.
   · People are only worked out for places that stand (13cp1) and the car park when you're near, at most MAX of them drawn. What they do is an errand after the other out of the plan's spots (spot kinds: 13cp1b to 13cp1e): behind the till, filling shelves, cooking, trying a sword, on a chair with a plate, on a ride, talking.
     They walk on a grid of the place (navWay, 13n5; ground floor and the street in front), open the doors, and don't use a chair you sit on.
   · They see you: the head turns to you, whoever is not busy waves once and says something (LINES, over his head: #nplB). Right click = NPL.who: say hello, or his shop. NPL.said(p, what) after you bought, ate, ...
   N = {p, own 1 at home, G its place, T the toon, g its group, x, z metres from the lot's middle, a which way he looks, act, ...}. Tests: tools/worlds/store/players/README.md. */
{
const S_=6,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,SM=x=>{x=cl(x);return x*x*(3-2*x);},L_=s=>s.split('|');NPL.SLOT=S_;const MAX=9,NC_=.42;
/* ================= looks ================= hat, hat colour, hat design, skin, shoes, size; leye eyes, pupil (12s01) */
const LK=(hat,hatCol,hatDes,lskin,lshoe,sc=1,o={})=>({hat,hatCol,hatDes,lskin,lshoe,leye:'black',pupil:'pie',pupCol:'',sc,/* caps and woolly hats sit higher and further back on them, or the brim hides half the eyes (09) */...(hat==='cap'||hat==='beanie'?{hatUp:1}:0),...o}),LOOK={
 orla:LK('cap','#e8b84a','plain','#9a5bc4','#5a3218',.98),grit:LK('beanie','#7fd0e8','stripes','#9aa0a8','#1f2f7a',1.02),vex:LK('none','#d8403a','plain','#8e1622','#14112b',1.04,{leye:'white',pupil:'cat'}),boom:LK('cap','#f08030','panels','#f27fb2','#2b2f3a',.95,{leye:'white',pupil:'flame'}),
 tank:LK('none','#9aa8b8','plain','#4a7fd0','#5a5f68',1.08),moss:LK('tophat','#43206b','plain','#6fae4f','#43206b',.97),fizz:LK('beanie','#55d8b0','twotone','#4a7fd0','#f08a24',.90,{leye:'white',pupil:'star'}),turn:LK('straw','#f0c040','plain','#f08a24','#5a3218',1.03),
 clover:LK('straw','#6fc85a','twotone','#f7c92b','#2f7a3a',.94,{leye:'white',pupil:'round'}),cog:LK('cap','#e0873a','twotone','#9aa0a8','#3a2418',1.06),volt:LK('beanie','#ffe04a','twotone','#1f2f7a','#ffe04a',.96,{leye:'white',pupil:'bolt'}),gizmo:LK('cap','#19d0ff','propeller','#f7c92b','#e2382e',.93,{leye:'white',pupil:'iris'}),
 plum:LK('cap','#c87850','plain','#e2382e','#1f2f7a',1.05),fern:LK('straw','#4fae62','stripes','#6fae4f','#8a5a2a',.95),dabs:LK('beanie','#ff6ab0','plain','#f4f1ea','#ff6ab0',.99,{leye:'white',pupil:'heart'}),coral:LK('cap','#3aa0e0','stripes','#f08a24','#1f2f7a',1.0,{leye:'white',pupil:'drop'}),
 nood:LK('none','#e84a3a','plain','#f7c92b','#a3000f',1.0),mamma:LK('beanie','#48a860','stripes','#e2382e','#f4f1ea',1.08),syrup:LK('tophat','#8a4a20','twotone','#f2b45a','#5a3218',.96),snooze:LK('beanie','#6a78d8','stripes','#9a5bc4','#f4f1ea',.97,{leye:'white',pupil:'moon'}),
 baron:LK('tophat','#14112b','plain','#f4f1ea','#14112b',1.03,{leye:'white',pupil:'dollar'}),zed:LK('straw','#88c048','panels','#9a5a34','#3a5a2a',1.05),wool:LK('beanie','#e8a0c0','panels','#f27fb2','#f4f1ea',.92),loop:LK('tophat','#ff4a8a','stripes','#4a7fd0','#ffd84a',.96,{leye:'white',pupil:'spiral'})};
NPL.LOOK=LOOK;
/* ================= rockets ================= shell, body, paint, finish, wings, window, antenna */
const RK=(kind,body,paint,fin,wings,win,ant)=>({kind,L:{model:null,body,paint,fin,wings,win,ant,st:[]}}),ROCK={
 orla:RK('big','#ffd84a','#5a3a1a','matte','classic','bolted','dish'),grit:RK('patched','#d8e8f0','#1f6fe8','matte','tiny','classic','zigzag'),vex:RK('intact','#2b2f3a','#e8401f','gloss','swept','visor','none'),boom:RK('big','#f0a050','#111111','matte','big','triple','twin'),tank:RK('big','#9aa8b8','#5a6470','metal','delta','bolted','none'),
 moss:RK('intact','#c9a0ff','#43206b','matte','round','classic','zigzag'),fizz:RK('patched','#7ff0d0','#8a3dff','gloss','tiny','triple','twin'),turn:RK('patched','#f8eedb','#4f8a3a','matte','classic','classic','classic'),clover:RK('intact','#9be37a','#f2f2f2','matte','round','classic','twin'),cog:RK('big','#c87a3a','#3a4a4a','metal','delta','bolted','dish'),
 volt:RK('intact','#1f2f7a','#ffd84a','gloss','swept','visor','zigzag'),gizmo:RK('intact','#7fc8ff','#ffb400','gloss','delta','triple','beacon'),plum:RK('patched','#e8d0b0','#b04a2a','matte','classic','bolted','dish'),fern:RK('patched','#a8d8a0','#2f7a3a','matte','round','classic','none'),dabs:RK('intact','#ffffff','#ff3fb8','gloss','swept','triple','twin'),
 coral:RK('intact','#8fd8f0','#f06a4a','matte','round','visor','classic'),nood:RK('patched','#fff0c8','#e8401f','matte','tiny','classic','beacon'),mamma:RK('big','#f2f2f2','#19a34a','gloss','big','triple','classic'),syrup:RK('patched','#f2b45a','#7a4018','gloss','round','classic','none'),snooze:RK('big','#8a98f0','#28305e','matte','round','bolted','none'),
 baron:RK('intact','#2b2f3a','#d8b060','metal','classic','bolted','twin'),zed:RK('big','#d8c890','#4f8a3a','matte','big','classic','dish'),wool:RK('patched','#ffd0e0','#f2f2f2','matte','round','triple','beacon'),loop:RK('big','#ff9ad8','#19b3ff','gloss','delta','triple','beacon')};
NPL.ROCK=ROCK;NPL.bay=p=>2+NPL.L.indexOf(p);
/* ================= what they say ================= */
const LINES={orla:'Dug it up myself.|Fresh from the pit!|Mind the rocks, they bite.',grit:'Cut by hand. Mostly.|Shiny things, no questions.|I once found a diamond in my shoe.',vex:'Careful. That one is sharp.|Everything here has a point.|Try the mace. Everyone tries the mace.',boom:'Loud things on the left, louder things on the right!|Point it away from me, please!|I test them all. Twice!',
 tank:'You look like someone who gets hit a lot.|Dents are free.|I sleep in mine.',moss:'Do not sniff the blue one.|The kettle is alive. We have an agreement.|Everything bubbles for a reason.',fizz:'It only exploded once this week!|New here? Me too!|Shake before use. No, wait, don’t.',turn:'Picked this morning.|Biggest turnip was this big. I swear.|Rain is good. Mud is better.',
 clover:'Smell that cheese!|The honey is from the bees next door.|I never cook hungry.',cog:'Mind the belts.|Nine out of ten gears agree.|If it squeaks, it works.',volt:'Don’t touch the shiny wire.|Hair like this comes for free with the job.|Powered by coffee and 400 volts.',gizmo:'Press it! What’s the worst that can happen?|I had a hand free, so I built another one.|It folds. Most of it.',
 plum:'Every bed tested. That’s why I’m late.|A bathtub makes a home.|Measure twice, then ask me.',fern:'Talk to them, they like it.|Water first, chat later.|That one is a hundred years old. Or two.',dabs:'It’s not crooked, it’s art.|I call this one Tuesday.|Stand back. Further. There.',coral:'Caught it before breakfast!|Smells like the sea? You’re welcome.|Never argue with a crab.',
 nood:'Slurp loudly. It’s polite.|A knight never lets a noodle fall.|The broth took nine hours.',mamma:'Sit, sit! You’re too thin!|One more slice never hurt anyone.|The oven came from a real meteor.',syrup:'Good sir! Pancakes?|Breakfast is served all day.|More syrup? Always more syrup.',snooze:'Shhh. Room two is asleep.|Pillows are my whole life.|You look tired. I mean it nicely.',
 baron:'A room fit for a baron. I am the baron.|The stairs creak in C major.|Breakfast is next door at Syrup’s.',zed:'Don’t feed them your fingers.|The llama is judging you.|He only spits at friends.',wool:'Everyone here has a name!|You may pet that one.|Careful, the chicken bites.',loop:'Again! Again!|Hands up on the big one!|I built it, so I ride first.'};
const SAY={sold:'Good choice!|Pleasure!|Take care of it.|Come back soon!',bought:'I needed exactly that.|Deal!|You saved my day.',meal:'Enjoy!|Coming right up!|Careful, hot!',night:'Sleep tight!|Key’s under the pillow.',ticket:'Welcome in!|Animals are that way.',feed:'Look, it likes you!|Good one!',ride:'Hold on tight!|Woooo!',hi:'Hey!|Hi there!|Hello you!|Oh, a customer!|Nice hat. Or hair. Or whatever that is.',visit:'Just looking.|Have you tried this place?|I come here every day.|My rocket is parked in the blue bay.|Mine’s round the corner, come by!',chat:'So I told him: not with my drill.|Which level are you now?|Ha!|No way.|Did you see the iceberg?|Same time tomorrow?|I need more copper.|Trade you two rubies for it.|My roof leaks again.|He built that in one night!'};
for(const L of[LINES,SAY])for(const k in L)L[k]=L_(L[k]);
const any=L=>L[Math.floor(Math.random()*L.length)];NPL.line=(p)=>any(LINES[p.id]);
/* ================= his day ================= */
const W8={restaurant:5,park:4,zoo:3,hotel:2,shop:1.2},M=S_*6e4;
const slot=(p,k,o)=>{const t0=k*M+o;if(!NPL.on(p,t0+2e3))return{at:'off'};const r=NPL.rnd(p,'slot'+k),a=r();if(a<.12)return{at:'trip'};if(a<.5)return{at:'home',to:p.id};let sum=0;const A=NPL.L.filter(q=>q!==p).map(q=>[q,sum+=W8[q.k]*(NPL.on(q,t0)?1.6:1)]),x=r()*sum;return{at:'visit',to:A.find(q=>q[1]>=x)[0].id};};
const dayC=new Map();NPL.day=(p,t=Date.now()+(NPL.shift||0)/* tests */)=>{const o=Math.floor(NPL.rnd(p,'off')()*M),k=Math.floor((t-o)/M),c=dayC.get(p.id);let D=c&&c.k===k?c:null;if(!D){D={k,...slot(p,k,o),prev:slot(p,k-1,o).at,next:slot(p,k+1,o).at};dayC.set(p.id,D);}D.age=(t-o-k*M)/1e3;D.left=S_*60-D.age;return D;};
const gone=a=>a==='trip'||a==='off';
/* in the city: his rocket is here. land/leave = seconds of the car park's part of a slot */const IN_=24,OUT_=26;
/* ================= rockets in their bays ================= */
let rkBusy=0;const farOf=(kind,L)=>{const g=rkFar(kind);if(!g)return null;const a=g.children[0],h=a.material,C=rkColors(L),m=h.clone();m.userData={rk:{body:{value:C.body},paint:{value:C.paint},fin:{value:{matte:0,metal:1,gloss:2}[L.fin]||0},cut:{value:new V3(0,99,0)},lv:{value:L.kl||0}}};m.onBeforeCompile=h.onBeforeCompile;m.customProgramCacheKey=h.customProgramCacheKey;a.material=m;return g;};
{const p0=parkAnim;parkAnim=function(bays,t){if(bays.length>30&&!bays[2].npl)for(const p of NPL.L){const B=bays[NPL.bay(p)];if(B)B.npl=p;}p0(bays,t);if(bays.length<30)return;const real=storeHere()&&!NPL.off,ds=[];for(const p of NPL.L){const B=bays[NPL.bay(p)];if(B)ds.push(B.nd=real?_v.setFromMatrixPosition(B.h.matrixWorld).distanceTo(camera.position):1e3);}ds.sort((a,b)=>a-b);/* only the four nearest have every part */const nr=Math.min(20,ds[3]||20);
 for(const p of NPL.L){const B=bays[NPL.bay(p)];if(!B)continue;const d=B.nd,D=NPL.day(p),R0=ROCK[p.id];let show=!gone(D.at),y=0,fire=0;if(show&&gone(D.prev)&&D.age<8){const s=8-D.age;y=1.1*s*s;fire=1;}if(show&&gone(D.next)&&D.left<8){const s=8-D.left;y=1.1*s*s;fire=1;}if(d>170)show=false;
  if(show&&!B.lo&&(B.lo=farOf(R0.kind,{...R0.L,kl:Math.floor(p.lv/3)})))B.h.add(B.lo);const near=show&&d<=(B.rk&&B.rk.visible?nr*1.08:nr);
  if(near&&!B.rk&&performance.now()-rkBusy>400&&(MODEL['rocket_'+R0.kind]||useModel('rocket_'+R0.kind,()=>{}))){rkBusy=performance.now();const L={...R0.L,kl:Math.floor(p.lv/3)};B.rk=myRocket(L,R0.kind);B.rk.userData.mine=0;B.h.add(B.rk);gpuAsk(B.rk,true);B.rkT=performance.now();}
  const ready=B.rk&&performance.now()-B.rkT>250;if(B.rk){B.rk.visible=near&&ready;B.rk.position.y=.33+y;if(B.rk.userData.anim2&&B.rk.visible)B.rk.userData.anim2(t);if(d>60&&!near){B.h.remove(B.rk);B.rk=null;}}if(B.lo){B.lo.visible=show&&!(near&&ready);B.lo.position.y=.33+y;}
  B.fl.visible=!!(show&&fire);if(B.fl.visible){B.fl.position.y=.33+y;const k=.85+Math.random()*.3;B.fl.scale.set(k,k*(1+Math.min(1,y/6)),k);if(!B.sn&&d<60){B.sn=1;try{sample('bass-rumble-short',{g:.5*cl(1-d/60),rate:1.2});}catch(e){}}}else B.sn=0;}};}
const _v=new V3(),_w=new V3(),_u=new V3(),_f=new V3(),_r=new V3(),_m=new THREE.Matrix4();
/* ================= names over their heads ================= one picture for all of them */
let nameTex=null,nameM=null;const NW=512,NH=80;
const nameMesh=p=>{if(!nameTex){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');NPL.L.forEach((q,i)=>{const X=(i%2)*NW,Y=Math.floor(i/2)*NH;x.font='700 40px Fredoka, system-ui, sans-serif';x.textBaseline='middle';const lv=String(q.lv),a=x.measureText(q.nm).width,b=x.measureText(lv).width,w=a+b+34,x0=X+(NW-w)/2;x.lineJoin='round';x.lineWidth=9;x.strokeStyle='#14112b';x.strokeText(q.nm,x0,Y+NH/2);x.fillStyle='#fff';x.fillText(q.nm,x0,Y+NH/2);x.strokeText(lv,x0+a+22,Y+NH/2);x.fillStyle=q.c;x.fillText(lv,x0+a+22,Y+NH/2);});
  nameTex=new THREE.CanvasTexture(c);nameTex.colorSpace=THREE.SRGBColorSpace;nameTex.anisotropy=4;nameM=new THREE.MeshBasicMaterial({map:nameTex,transparent:true,depthWrite:false,toneMapped:false,fog:false});}
 const i=NPL.L.indexOf(p),g=new THREE.PlaneGeometry(1.28,.20),U=g.attributes.uv,x0=(i%2)*NW/1024,y1=1-Math.floor(i/2)*NH/1024;for(let k=0;k<4;k++)U.setXY(k,x0+U.getX(k)*NW/1024,y1-(1-U.getY(k))*NH/1024);const m=new THREE.Mesh(g,nameM);m.renderOrder=5;m.raycast=()=>{};return m;};
/* ================= toons ================= */
const toons=new Map(),GR=new THREE.Group();GR.name='players people';let made=0;
const toonOf=p=>{let g=toons.get(p.id);if(g)return g;if(!TOON.tpl||!TOON.tplLittle||made>0)return null;made++;const C0=TOON.cfg,{sc,ar,ht,...L}=LOOK[p.id];TOON.cfg={...C0,...L,model:'little',top:'none'};let t;try{t=newToon();}finally{TOON.cfg=C0;}g=new THREE.Group();g.add(t.root);g.scale.setScalar(sc);const n=nameMesh(p);g.add(n);g.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});g.userData={T:t,n,sc,ar,hat:ht||0/* the name hangs that much higher over a tall hat (13zy-cl-9city) */};g.visible=false;GR.add(g);gpuAsk(g,true);toons.set(p.id,g);return g;};
/* hands: a wave, both hands at something in front of him, clapping, one at his chin */
const pose=(T,P)=>{const A=T.arm;if(!A)return;const X=LITTLE_X0,t=P.t,k=SM(P.t/.22)*(P.T?SM((P.T-P.t)/.25):1);if(k<.01)return;const H=(i,x,y,z,pole,palm,dir,w=k)=>{const s=i?1:-1;laHand(A[i],w,new V3(X+s*x,y,z),new V3(s*pole[0],pole[1],pole[2]),new V3(s*palm[0],palm[1],palm[2]),new V3(s*dir[0],dir[1],dir[2]));};
 if(P.k==='wave'){const q=Math.sin(t*11);laCalm(T,k,0,0,1);H(1,.27+.055*q,.80+.012*Math.cos(t*22),.05,[1,-.5,-.1],[0,0,1],[.35*q,1,.05]);T.U.uUb&&0;}
 else if(P.k==='reach'){const y=.60+.13*Math.sin(t*1.7),z=.25+.03*Math.sin(t*3.1);laCalm(T,k);H(0,.10,y,z,[1,-.6,-.4],[0,-.3,1],[0,.5,1]);H(1,.10,.60+.13*Math.sin(t*1.7+.8),z,[1,-.6,-.4],[0,-.3,1],[0,.5,1]);}
 else if(P.k==='busy'){laCalm(T,k);H(0,.09+.03*Math.sin(t*5),.44+.02*Math.sin(t*7.3),.24,[1,-.5,-.4],[0,-1,.1],[0,-.2,1]);H(1,.09,.44+.03*Math.sin(t*4.1),.23+.02*Math.sin(t*6),[1,-.5,-.4],[0,-1,.1],[0,-.2,1]);T.U.uPit.value+=.16*k;}
 else if(P.k==='clap'){const q=Math.abs(Math.sin(t*8));laCalm(T,k);H(0,.03+.09*q,.56,.21,[1,-.4,-.2],[-1,0,.1],[.1,.8,.6]);H(1,.03+.09*q,.56,.21,[1,-.4,-.2],[-1,0,.1],[.1,.8,.6]);}
 else if(P.k==='think'){laCalm(T,k,0,0,0);H(0,.02,.635,.16,[1,-.7,0],[-1,0,-.2],[-.4,.7,0]);T.U.uPit.value+=.06*k;}
 else if(P.k==='talk'){const s=t*2.6;laCalm(T,k,0,0,1);H(1,.19+.03*Math.sin(s*1.3),.50+.05*Math.sin(s),.19+.04*Math.sin(s*.7),[1,-.6,-.3],[-.3,1,.2],[.3,.3,1]);if(Math.sin(t*.9)>0){laCalm(T,k,0,0,0);H(0,.19,.47+.05*Math.sin(s+1.2),.18,[1,-.6,-.3],[-.3,1,.2],[.3,.3,1],k*SM(Math.sin(t*.9)*3));}}
 else if(P.k==='arms'){laCalm(T,k);H(0,.24,.90+.02*Math.sin(t*9),.06,[1,-.2,-.1],[0,0,1],[.2,1,0]);H(1,.24,.90+.02*Math.cos(t*9),.06,[1,-.2,-.1],[0,0,1],[.2,1,0]);}};
{const h0=littleHeld;littleHeld=function(T,dt,st){const r=h0.apply(this,arguments);if(st.npl&&T.arm)pose(T,st.npl);return r;};}
/* ================= where they can walk ================= cells of .42 m (navWay's), x and z in metres from the lot's middle; the lot and 4 m round it */
const grids=new Map();
const gridOf=O=>{const F=LF.get(O.lot);if(!F)return null;const hw=F.w*T/2,hh=F.h*T/2,h=Math.ceil((Math.max(hw,hh)+4)/NC_),n=2*h+1,ok=new Uint8Array(n*n).fill(2),R0=O.P.R,D=[];const box=(x0,z0,x1,z1,f)=>{for(let j=Math.max(0,Math.floor(z0/NC_)+h);j<=Math.min(n-1,Math.ceil(z1/NC_)+h);j++)for(let i=Math.max(0,Math.floor(x0/NC_)+h);i<=Math.min(n-1,Math.ceil(x1/NC_)+h);i++){const x=(i-h)*NC_,z=(j-h)*NC_;if(x>=x0&&x<=x1&&z>=z0&&z<=z1&&(!f||f(x,z)))ok[j*n+i]=0;}};
 for(const k in R0.items){const r=R0.items[k],d=ITEM_BY[r.type];if((r.l||0)>0||r.y||!d||d.wall||d.over||d.ceil||r.type==='roof'||r.type==='clight'||r.type==='cspot'||r.type==='chair')continue;const q=NPL.rect(r);box(q[0]-hw-.14,q[1]-hh-.14,q[2]-hw+.14,q[3]-hh+.14);}
 for(const k in R0.walls){const w=R0.walls[k];if((w.l||0)>0)continue;const a=wallP(w,0),b=wallP(w,1),ax=a[0]*T-hw,az=a[1]*T-hh,bx=b[0]*T-hw,bz=b[1]*T-hh,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,d=R0.doors[k];if(d)D.push({k,x:(ax+bx)/2,z:(az+bz)/2});const g=d?Math.min(L/2-.12,(DOOR_BY[d.type].w||1)/2+.12):0;
  box(Math.min(ax,bx)-.3,Math.min(az,bz)-.3,Math.max(ax,bx)+.3,Math.max(az,bz)+.3,(x,z)=>{const s=(x-ax)*ux+(z-az)*uz,o=Math.abs((x-ax)*uz-(z-az)*ux);if(g&&Math.abs(s-L/2)<g)return false;return Math.hypot(o,Math.max(0,-s,s-L))<.25;});}
 return{id:O.lot,n,h,ok,F,D,hw,hh};};
/* metres of the lot → the world, on the ground there */
const world=(G,x,z,out,up=0)=>{out.copy(lp(G.F,x/T+G.F.w/2,z/T+G.F.h/2,.05)).normalize();const h=Math.abs(x)<G.hw+.1&&Math.abs(z)<G.hh+.1?.05:Math.max(groundH(out),0);return out.multiplyScalar(R+h+up);};
/* ================= the people of a place ================= */
const places=new Map();/* player id → {O, G, L [N], t} */
const spotsOf=(P,ks)=>P.O.P.spots.filter(s=>ks.includes(s.k)&&!(s.l>0)),toM=(P,s)=>[(s.x-P.O.P.L.w/2)*T,(s.y-P.O.P.L.h/2)*T];
const taken=(P,s,N)=>P.L.some(q=>q!==N&&q.s===s),pickS=(P,N,ks)=>{const A=spotsOf(P,ks).filter(s=>!taken(P,s,N)&&s!==N.s);return A.length?any(A):null;};
NPL.sits=k=>{for(const P of places.values())for(const N of P.L)if(N.key===k)return true;return false;};
/* the chair that belongs to a 'sit' spot */const chairAt=(P,s)=>{let b=null,bd=.35;for(const k in P.O.P.R.items){const r=P.O.P.R.items[k];if(r.type!=='chair'&&r.type!=='sofa'&&r.type!=='nbench'&&r.type!=='mgpicnic'&&r.type!=='sofa2')continue;const d=Math.hypot(r.gx-s.x,r.gy-s.y);if((r.l||0)===0&&d<bd){bd=d;b=k;}}return b;};
const put=(P,p,own)=>{const N={p,own,P,x:0,z:0,a:Math.PI,act:'',t:0,T:0,g:null,v:0,look:0,seen:-99,say:0,way:null,s:null,key:null};P.L.push(N);return N;};
/* what comes next for him */
const next=N=>{const P=N.P,p=P.O.p,own=N.own;N.s=null;N.key=null;N.hold=null;N.eat=null;N.ph=0;let s=null,act='',T0=6+Math.random()*7;const r=Math.random();
 if(own){const w=p.st;if(r<.34&&(s=pickS(P,N,['till']))){act='till';T0=10+Math.random()*12;}
  else if(r<.62&&(s=pickS(P,N,{restaurant:['cook'],hotel:['shelf','front'],zoo:['feed','see'],park:['see']}[p.k]||['shelf','work','brew','field','hit','shoot'])))act={cook:'busy',work:'busy',brew:'busy',field:'busy',feed:'busy',hit:'hit',shoot:'shoot',shelf:'reach',see:'stand',front:'stand'}[s.k];
  else if(r<.80&&(s=pickS(P,N,['shelf'])))act='reach';else if((s=pickS(P,N,['yard','front','see'])))act='stand';else if((s=pickS(P,N,['till','ask','shelf'])))act='stand';}
 else{const eats=p.k==='restaurant';if(eats&&r<.7||r<.14){if((s=pickS(P,N,['sit'])))act='sit';}else if(p.k==='park'&&r<.45){act='ride';s=pickS(P,N,['see'])||pickS(P,N,['front']);}
  if(!s){if(r<.45&&(s=pickS(P,N,['ask'])))act='talk';else if((s=pickS(P,N,['shelf','see','hit'])))act=s.k==='shelf'?'look':s.k==='hit'?'hit':'stand';else if((s=pickS(P,N,['front','yard','ask'])))act='stand';}}
 if(!s){N.act='stand';N.T=5;N.t=0;return;}N.s=s;N.to=act;N.T=T0;if(act==='sit'){const k=chairAt(P,s);if(!k||fp&&fp.sit&&fp.sit.key===k){N.to='stand';}else{N.key=k;N.T=34+Math.random()*30;}}
 const[x,z]=toM(P,s),W=navWay(P.G,N.x/1,N.z/1,x,z);N.way=W&&W.length?W:null;N.act='walk';N.t=0;if(!N.way){/* no way there: something stands in it. He stays where he is */N.act='stand';N.s=null;N.key=null;N.T=3;}};
/* he comes and goes with a puff */
const puff=(at,c)=>{if(at.distanceTo(camera.position)>40)return;const n0=UPF.p.length;usePuffAt(at,c);};
const usePuffAt=(at,c)=>{const p0=fp;if(!fp)return;const s=fp;try{fp={p:at.clone().normalize(),y:at.length()-R};usePuff(c);}finally{fp=s;}};
const arrive=(P,p,own,first)=>{const N=put(P,p,own),f=first?pickS(P,N,own?['till','shelf','cook','see','front']:['front','shelf','ask','see','yard']):pickS(P,N,['front','yard']);const s=f||{x:P.O.P.L.w/2,y:P.O.P.L.h+.4,r:2};[N.x,N.z]=toM(P,s);const k=navFree(P.G,N.x,N.z);if(k>=0){const n=P.G.n,i=k%n;N.x=(i-P.G.h)*NC_;N.z=((k-i)/n-P.G.h)*NC_;}N.a=(s.r||0)*Math.PI/2;N.act='stand';N.T=first?Math.random()*4:1.2;N.t=0;N.born=first?1:0;return N;};
const leave=(N)=>{const P=N.P;P.L=P.L.filter(q=>q!==N);if(N.g){puff(N.g.position,N.p.c);N.g.visible=false;}if(N.pl)N.pl=null;};
/* ================= talking ================= */
let box=null;const B_=()=>box||(box=(()=>{const e=document.createElement('div');e.id='nplB';e.setAttribute('aria-hidden','true');document.body.appendChild(e);return e;})());
const say=(N,t,T0=3.4)=>{if(!N||N.sayT>.5)return;N.sayT=T0;if(!N.el){N.el=document.createElement('p');B_().appendChild(N.el);}N.el.textContent=t;try{const d=N.g?N.g.position.distanceTo(camera.position):9;sample('pop-large-bubble',{g:.10*cl(1.2-d/9),rate:1.2+.5*NPL.rnd(N.p,'pitch')()});}catch(e){}};
const hush=N=>{if(N.el){N.el.remove();N.el=null;}N.sayT=0;};
const find=id=>{for(const P of[...places.values(),PK])for(const N of P.L)if(N.p.id===id)return N;return null;};NPL.find=find;
NPL.said=(p,w)=>{const N=find(p.id),P=places.get(p.id);const S=N&&N.P===P?N:P&&P.L.find(q=>q.own);if(!S)return;S.sayT=0;say(S,w==='hi'?any(SAY.hi):any(SAY[w]||SAY.hi));S.greet={k:w==='ride'||w==='feed'?'clap':'wave',t:0,T:2};S.look=6;};
/* ================= the car park ================= */
const PK={L:[],park:1};
const parkTick=(dt,E)=>{const b0=state.bays;if(!b0||fp&&_v.fromArray(b0[0]).multiplyScalar(R).distanceTo(E)>75){for(const N of[...PK.L])leaveP(N);return;}
 for(const p of NPL.L){const D=NPL.day(p),N=PK.L.find(q=>q.p===p),here1=!gone(D.at),i=here1&&gone(D.prev)&&D.age>9&&D.age<IN_,o=here1&&gone(D.next)&&D.left<OUT_&&D.left>10;if(!i&&!o){if(N)leaveP(N);continue;}const M0=N||(()=>{const n={p,P:PK,act:'',t:0,g:null,look:0,seen:-99,a:0,v:0};PK.L.push(n);return n;})();
  /* from his rocket towards the lane between the rows and along it, or back */
  const j=NPL.bay(p),c=j%9,row=Math.floor(j/9),nx=b0[row*9+(c+1)%9],bay=_v.fromArray(b0[j]).normalize(),ax=_w.fromArray(nx).sub(bay).normalize();if(c===8)ax.negate();const u=i?D.age-9:D.left-10,L=1.35,d=Math.min(u*1.25,9),lane=_u.crossVectors(bay,ax).multiplyScalar(row%2?1:-1).normalize();
  const A=d<2.1?[0,d+.9]:[d-2.1,3.0],q=bay.clone().addScaledVector(ax,A[0]/R).addScaledVector(lane,A[1]/R).normalize();M0.wp=(M0.wp||new V3()).copy(q);const dir=(d<2.1?lane.clone():ax.clone()).multiplyScalar(i?1:-1);M0.wf=(M0.wf||dir.clone()).lerp(dir,Math.min(1,dt*8));M0.v=d<9&&d>.02?1.25:0;}};
const leaveP=N=>{PK.L=PK.L.filter(q=>q!==N);if(N.g){puff(N.g.position,N.p.c);N.g.visible=false;}hush(N);};
/* ================= every frame ================= */
const doorsUp=new Map();
const doorTick=P=>{const F=P.G;for(const d of F.D){const near=P.L.some(N=>N.act==='walk'&&Math.hypot(N.x-d.x,N.z-d.z)<1.15),o=doorObj(d.k),def=DOOR_BY[state.doors[d.k]?.type];if(!o||!def||def.open||def.auto)continue;const mine=doorsUp.has(d.k);if(near&&!openDoors.has(d.k)){const N=P.L.find(N=>N.act==='walk'&&Math.hypot(N.x-d.x,N.z-d.z)<1.15);toggleDoor(o,world(F,d.x,d.z,_v).clone().sub(world(F,N.x,N.z,_w)),1);doorsUp.set(d.k,1);}else if(!near&&mine&&!P.L.some(N=>Math.hypot(N.x-d.x,N.z-d.z)<1.4)){doorsUp.delete(d.k);if(openDoors.has(d.k)&&!doorAuto.has(d.k)&&!doorHold.has(d.k)&&(!fp||world(F,d.x,d.z,_v).distanceTo(NPL.eye())>2.4))toggleDoor(o,null,1);}}};
NPL.moving=lot=>{const P=doorsUp.size&&places.get(state.lots[lot]?.npc);return!!P&&P.G.D.some(d=>doorsUp.has(d.k));};
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k;};
const step=(N,dt)=>{const P=N.P;N.t+=dt;N.v=0;
 if(N.act==='walk'){const w=N.way[0];if(!w){N.act=N.to;N.t=0;return;}const dx=w[0]-N.x,dz=w[1]-N.z,d=Math.hypot(dx,dz),sp=1.5;
   /* someone in the way: he waits a moment, then goes round in a small bow */let bl=0;for(const q of P.L)if(q!==N&&q.act!=='sit'&&q.act!=='ride'){const ex=q.x-N.x,ez=q.z-N.z,e=Math.hypot(ex,ez);if(e<.55&&ex*dx+ez*dz>0)bl=1;}if(fp&&P.me){const ex=P.me[0]-N.x,ez=P.me[1]-N.z;if(Math.hypot(ex,ez)<.7&&ex*dx+ez*dz>0)bl=1;}
   if(bl&&(N.wt=(N.wt||0)+dt)<1.6){N.a=turn(N.a,Math.atan2(dx,dz),Math.min(1,dt*6));return;}if(!bl)N.wt=0;
   const m=Math.min(d,sp*dt);N.v=sp;if(d>1e-4){N.x+=dx/d*m;N.z+=dz/d*m;N.a=turn(N.a,Math.atan2(dx,dz),Math.min(1,dt*9));}if(d<=m+1e-3){N.way.shift();if(!N.way.length){N.act=N.to;N.t=0;}}return;}
 if(N.s&&N.act!=='sit'&&N.act!=='ride'&&!(N.greet&&N.greet.k!=='wave'))N.a=turn(N.a,(N.s.r||0)*Math.PI/2,Math.min(1,dt*5));
 if(N.act==='sit'&&!N.ch){const k=N.key,r=state.items[k],o=objs.items.get(k);if(!r||!o||fp&&fp.sit&&fp.sit.key===k){N.act='stand';N.key=null;return;}const E=stySeat(r),s=r.sz||1,q=E?E.at[0]:[0,0,0],a=q[2]||0,y=E?Math.max(0,E.h*s-(E.soft?.47:.40)):CHAIR_SIT_Y,x=E?q[0]*s+Math.sin(a)*.02:0,z=E?q[1]*s+Math.cos(a)*.02:.02;N.ch={o,x,y,z,a,u:0,st:{...(E?{...E,sh:E.sh??E.h*s}:{sh:.45,fr:.26}),fl:y}};{const t=tuckOf(r);if(t&&t.d<.42)N.ch.st.tab={d:t.d-z,y:t.top,go:1};}if(P.O.p.k==='restaurant'){const G=NPL.goods(P.O.p).filter(g=>g.e);if(G.length)N.hold=any(G).k;}}
 if(N.act==='ride'&&!N.rd){let b=null;for(const k in P.O.P.R.items){const r=P.O.P.R.items[k];if(r.type!=='bgcarou'&&r.type!=='bgwheel')continue;const o=objs.items.get(k);if(!o||!BZV.rideSeats)continue;const L=BZV.rideSeats(r,o);const i=Math.floor(Math.random()*L.length);L.forEach((h,j)=>{if(j!==i)h.removeFromParent();});if(!b||Math.random()<.4){if(b)b.removeFromParent();b=L[i];}else L[i].removeFromParent();}if(!b){N.act='stand';return;}N.rd=b;N.T=30+Math.random()*25;}
 if(N.t>N.T){if(N.ch)N.ch=null;if(N.rd){N.rd.removeFromParent();N.rd=null;}if(N.out){leave(N);hush(N);return;}next(N);}};
/* two who stand by each other talk */
const chat=(P,dt)=>{if((P.ct=(P.ct||4)-dt)>0)return;P.ct=4+Math.random()*6;const A=P.L.filter(N=>N.act!=='walk'&&N.act!=='ride'&&N.act!=='sit'&&!N.greet);for(const a of A)for(const b of A)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<2.6){say(a,any(SAY.chat));a.greet={k:'talk',t:0,T:3.2};a.f=b;b.f=a;a.fT=b.fT=5;return;}
 const s=P.L.filter(N=>N.act==='sit');if(s.length>1&&Math.random()<.6)say(any(s),any(SAY.chat));};
const dt0={v:0};let acc=0;
const place=(N,E,dt)=>{const g=N.g||(N.g=toonOf(N.p));if(!g)return;const U=g.userData,TT=U.T;let up;const st={speed:0,held:null,use:null,seat:null,ox:null,ph:null,sw:null,armor:U.ar||null,st:0};
 if(N.P===PK){up=N.wp;g.position.copy(up).multiplyScalar(R+groundH(up)+.08);_f.copy(N.wf);st.speed=N.v?.72:0;}
 else{const G=N.P.G;if(N.act==='ride'&&N.rd&&N.rd.parent){N.rd.updateWorldMatrix(true,false);N.rd.matrixWorld.decompose(g.position,g.quaternion,_w);st.sit=true;st.seat={sh:.45,fr:.10,fl:0,ft:.22};}
  else if(N.act==='sit'&&N.ch){const C=N.ch,k=SM((C.u=Math.min(1,C.u+dt/.5)));C.o.updateWorldMatrix(true,false);_v.set(C.x,C.y*k,C.z+(1-k)*.35).applyMatrix4(C.o.matrixWorld);world(G,N.x,N.z,_w);g.position.lerpVectors(_w,_v,k);_f.set(Math.sin(C.a),0,Math.cos(C.a)).transformDirection(C.o.matrixWorld);up=_u.copy(g.position).normalize();st.sit=k>.3;st.seat=C.st||{sh:.45,fr:.26,fl:0};
   if(N.hold){st.held=N.hold;const q=(N.t-4)%7.5;if(N.t>4&&N.t<N.T-3&&q<PLATE_DUR){st.use={k:N.hold,t:q,dur:PLATE_DUR,done:1,s:{}};}}}
  else{world(G,N.x,N.z,g.position);up=_u.copy(g.position).normalize();world(G,N.x+Math.sin(N.a)*.5,N.z+Math.cos(N.a)*.5,_f).sub(g.position);st.speed=N.v?.8:0;}}
 if(!(N.act==='ride'&&N.rd)){_f.addScaledVector(up,-_f.dot(up)).normalize();_r.crossVectors(up,_f);g.quaternion.setFromRotationMatrix(_m.makeBasis(_r,up,_f));}
 /* he sees you, or who he talks to */
 let tgt=null;const me=fp&&!flight?E:null,d=me?me.distanceTo(g.position):99;if(N.f&&(N.fT-=dt)>0&&N.f.g)tgt=_v.copy(N.f.g.position);else N.f=null;if(me&&d<4.6&&!N.f&&(N.look>0||d<3.4)){tgt=_v.copy(me);}N.look=Math.max(0,(N.look||0)-dt);let hy=0,hp=0;
 if(tgt){const l=tgt.sub(g.position),x=l.dot(_r.set(1,0,0).applyQuaternion(g.quaternion)),z=l.dot(_f.set(0,0,1).applyQuaternion(g.quaternion)),y=l.dot(_w.set(0,1,0).applyQuaternion(g.quaternion))-1.25;hy=Math.atan2(x,z);hp=-cl(Math.atan2(y,Math.hypot(x,z)),-.5,.4)*.6;if(Math.abs(hy)>1.2&&N.act!=='sit'&&N.act!=='ride'&&N.act!=='walk'&&N.P!==PK&&(N.look>0||N.f))N.a+=cl(hy,-1,1)*Math.min(1,dt*4);if(Math.abs(hy)>1.9){hy=0;hp=0;}hy=cl(hy,-1.15,1.15);}
 N.hy=(N.hy||0)+(hy-(N.hy||0))*Math.min(1,dt*6);N.hp=(N.hp||0)+(hp-(N.hp||0))*Math.min(1,dt*6);st.headYaw=N.hy;st.headPitch=N.hp;
 /* the first time he sees you, and again after a while */
 if(me&&d<5.2&&N.act!=='walk'&&performance.now()/1e3-N.seen>75&&Math.abs(hy)<1.15&&(N.act!=='sit'||!st.use)){N.seen=performance.now()/1e3;if(!N.greet&&!mousePanel()){N.greet={k:'wave',t:0,T:2.1};N.look=5;if(!NPL.eating())say(N,N.own?Math.random()<.55?any(LINES[N.p.id]):any(SAY.hi):Math.random()<.5?any(SAY.visit):any(SAY.hi));}}
 if(N.greet&&(N.greet.t+=dt)>N.greet.T)N.greet=null;
 st.npl=N.greet?N.greet:N.act==='reach'?{k:'reach',t:N.t,T:N.T}:N.act==='busy'?{k:'busy',t:N.t,T:N.T}:N.act==='talk'?{k:'talk',t:N.t,T:N.T}:N.act==='look'?{k:'think',t:N.t,T:N.T}:N.act==='ride'?{k:'arms',t:(N.t*.7)%6,T:3}:null;{const q=NPL.idle(N,g,dt,st,!!st.npl||N.act==='stand'&&N.T>9&&N.t>2.5&&N.t<3+EMO_T);if(q)st.npl=q;}
 if((N.act==='hit'||N.act==='shoot')&&!N.greet){const A=NPL.arms(N.P.O.p,1);st.held=N.act==='hit'?A[0][0]:A[1][0];if(N.act==='hit'){const q=N.t%1.5;if(q<.62)st.swing={kind:'axe',t:q,face:0};}}
 if(N.act==='stand'&&N.T>9&&!N.greet){const e=N.t-3;if(e>0&&e<EMO_T)st.emote=e;}
 toonAnim(TT,dt,st);
 g.scale.setScalar(U.sc*(N.pop=Math.min(1,(N.pop??(N.born?1:.05))+dt*4)));
 /* the name: over the head, turned to you, never smaller than you can read near by, gone from 16 m on */const n=U.n,far=camera.position.distanceTo(g.position);n.visible=far<17&&!(NPL.shot);if(n.visible){n.position.set(0,(st.sit?1.62:1.78)+(U.hat||0),0);n.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion);n.scale.setScalar(cl(far/6.5,.62,1.7));}
 const near=far<11;if(U.sh!==near){U.sh=near;g.traverse(o=>{if(o.isMesh&&o!==n&&!o.userData.ink)o.castShadow=near;});}
 N.d=far;};
NPL.gone.push((id)=>{const P=places.get(id);if(!P)return;for(const N of P.L){if(N.g)N.g.visible=false;if(N.rd)N.rd.removeFromParent();hush(N);}places.delete(id);for(const d of P.G.D)doorsUp.delete(d.k);});
NPL.came.push((id,O)=>{const G=gridOf(O);if(G)places.set(id,{O,G,L:[],t:0,n:0});});
NPL.places=places;NPL.PK=PK;
let wasT=0;NPL.ticks.push(dt=>{if(GR.parent!==scene)scene.add(GR);dt=Math.min(dt,.1);made=0;const E=NPL.eye();GR.visible=!flight;if(flight)return;
 for(const[id,P]of places){if(objs.items.size===0)continue;const d=world(P.G,0,0,_v).distanceTo(E),R_=Math.max(P.G.hw,P.G.hh);P.d=d-R_;if(P.d>34){for(const N of P.L){if(N.g)N.g.visible=false;hush(N);}continue;}
  if(fp){const F=P.G.F,q=_w.copy(fp.p).multiplyScalar(R),o=world(P.G,0,0,_v),x=world(P.G,1,0,_u).sub(o),z=world(P.G,0,1,_f).sub(o);q.sub(o);P.me=[q.dot(x),q.dot(z)];}
  /* who should be here now */
  if((P.t-=dt)<=0){P.t=.5;const who=[];for(const p of NPL.L){const D=NPL.day(p);if(gone(D.at)||D.to!==id)continue;if(gone(D.prev)&&D.age<IN_||gone(D.next)&&D.left<OUT_)continue;who.push(p);}
   for(const N of[...P.L])if(!who.includes(N.p)&&!N.out){N.out=1;if(N.act!=='walk'){N.T=Math.min(N.T,N.t+1);}}for(const p of who)if(!P.L.some(N=>N.p===p)&&P.L.length<7){arrive(P,p,p.id===id,!P.n);}P.n=1;}
  for(const N of[...P.L]){step(N,dt);if(N.act!=='sit')N.ch=null;}chat(P,dt);doorTick(P);}
 parkTick(dt,E);
 /* the nearest MAX are drawn */const A=[];for(const P of places.values())if(!(P.d>34))for(const N of P.L)A.push([N,(N.g?N.g.position:world(P.G,N.x,N.z,_v)).distanceTo(E)]);for(const N of PK.L)A.push([N,N.wp?_v.copy(N.wp).multiplyScalar(R).distanceTo(E):99]);A.sort((a,b)=>a[1]-b[1]);
 A.forEach(([N,d],i)=>{const on=i<MAX&&d<46&&!(N.P===PK&&!N.wp);if(on)place(N,E,dt);if(N.g){N.g.visible=on;}/* his words */
  if(N.sayT>0){N.sayT-=dt;const e=N.el;if(e){const s=N.g&&on&&d<13?_v.copy(N.g.position).addScaledVector(_u.copy(N.g.position).normalize(),2.05).project(camera):null;if(!s||s.z>1||Math.abs(s.x)>1.1||mousePanel()||NPL.shot)e.style.display='none';else{e.style.display='';e.style.transform=`translate(-50%,-100%) translate(${((s.x+1)/2*innerWidth).toFixed(1)}px,${((1-s.y)/2*innerHeight).toFixed(1)}px) scale(${cl(5/d,.62,1).toFixed(2)})`;e.style.opacity=cl(Math.min(N.sayT*4,1)).toFixed(2);}}if(N.sayT<=0)hush(N);}});});
/* ================= the right click on somebody ================= */
NPL.who=()=>{if(!fp||dlg||!storeHere())return null;const c=camera.position,f=camera.getWorldDirection(_f);let b=null,bs=9;for(const P of[...places.values(),PK])for(const N of P.L){if(!N.g||!N.g.visible||N.act==='ride')continue;const p=_v.copy(N.g.position).addScaledVector(_u.copy(N.g.position).normalize(),N.act==='sit'?.8:.95).sub(c),d=p.length();if(d>(LOTCAM.on?9:fp.tp?6:3.4))continue;const o=Math.sqrt(Math.max(0,1-Math.pow(p.dot(f)/d,2)))*d;if(p.dot(f)<0||o>.42)continue;if(d<bs){bs=d;b=N;}}
 if(!b)return null;const N=b,p=N.p,own=N.own&&N.P.O;/* a wall between? */const w=pickWall(N,bs);if(w)return null;const hello=()=>{N.look=7;N.greet={k:'wave',t:0,T:2.1};N.sayT=0;N.seen=performance.now()/1e3;say(N,N.own?any(LINES[p.id]):any(SAY.visit));};
 return[p.nm,own?({restaurant:'Menu',shop:'Shop',hotel:'Rooms',zoo:'Shop',park:'Shop'}[p.k]):'Say hello',own?()=>{N.look=9;NPL.open(p);}:hello,` · Level ${p.lv}`];};
const pickWall=(N,d)=>{const f0=ray.far;ray.far=d;try{aimCenter();const o=pickObj([groups.walls],d-.3);return!!o&&!openDoors.has(o.userData.key);}catch(e){return false;}finally{ray.far=f0;}};
}
