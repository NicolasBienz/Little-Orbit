/* ---------- the iceberg in the neon city's lake ----------
   A round lake with a stone quay (state.water.lakes[0], [x,y,z,radius,1]: the 1 makes it a perfect round, 03) and an iceberg you can climb. Drill it for 60 minutes
   (BG_NEED seconds of drill time, everybody's added up) and it turns over: whoever is on it is thrown high into the air and lands on the other side, a party deck
   (light-up floor, speakers, disco ball, moving lamps, lasers, music). 30 minutes later it turns back. The user's rules.
   - Where: bergPlace(st) finds a free patch in a save, once (st.bergV, st.berg {c middle, f toward the pier}); BERG.f is its frame while you're in the city {c,ex,ez,...}.
     bergXZ(d) = metres from the middle (ez = toward the pier). bergTop / bergSolid: what you stand on and bump into, read off the models (heights every 10 cm).
   - Models: models/iceberg.glb (Ice, Snow; blender/iceberg/make_iceberg.py) and models/bergdeck.glb (make_deck.py) upside down under it, deck plane 3 m below its middle.
   - Shared state: BERG.S {n: how often it has turned, at: when it last did (ms), mine: {r: which round, s: my drill seconds}}. Everyone keeps only their own seconds, in
     skillspend/<their id>.b {r,s,t,on} (next to the skill totals of 12zs: those paths are the ones everyone may read and only you may write), and adds up what they read;
     who gets it to 60 minutes writes skilltotals/berg {n,at}. Without an account it's all in this browser (STORE 'neon-orbit-berg-v1').
   - Everything you see follows from the clock and S.at: bergPhase(now) → {up 'ice'|'deck', a turned by (0..π), t seconds since the turn began, on: turning}.
   - The drill itself is 12f2's; this file only touches it through bergDrillOn / bergDrillOff (drillHoldStart, drillHoldEnd). Test: bergDev(minutes), bergDev('flip'), bergDev('back'). ---------- */
var BG_NEED=3600,BG_PARTY=1800,BG_KEY='neon-orbit-berg-v1',BG_LAKE=29,BG_ICE=-.55,BG_DECK=-2.60,BG_TR=2.4,BG_RO=2.9,BG_END=9,BG_BPM=124,BG_LOOP=32*4*60/124;
var BERG={f:null,for:null,S:null,oth:{},g:null,G:null,D:null,dr:null,cr:0,glow:0,seen:null,dance:false,unsub:[],t:0};
const _bgA=new V3(),_bgB=new V3(),_bgC=new V3(),_bgM=new THREE.Matrix4(),_bgQ=new THREE.Quaternion(),bgE=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},bgS=(a,b,x)=>bgE((x-a)/(b-a));
const bgFrame=B=>{const c=new V3(...B.c).normalize(),ez=new V3(...B.f);ez.addScaledVector(c,-ez.dot(c)).normalize();return{c,ez,ex:new V3().crossVectors(c,ez)};};
/* ================= the place ================= */
/* a spot clear of every avenue, plaza, lot, billboard and the car park, as near to where you land as it gets; the blocks of flats on it make way. Only if there's none: lots still
   for sale make way too, never the one you own */
function bergPlace(st){const R0=(st.size||STORE_SIZE)/2,rad=BG_LAKE+5.5,keep=R,V=a=>new V3(a[0],a[1],a[2]).normalize();R=R0;try{const land=st.landing?V(st.landing):CITY_AVE[0].clone(),block=[];
    for(const L of Object.values(st.lots||{}))block.push([V(L.c),T*Math.hypot(L.w,L.h)/2+2.5,L.owner?2:1]);
    for(const it of Object.values(st.items||{})){if(!it.p||it.lot)continue;block.push([V(it.p),it.type==='cpark'?Math.hypot(PARK_W,PARK_D)/2+2:it.type==='ctower'?(it.w||8)*.75+1:it.type==='csale'?1:2.5,it.type==='csale'?1:2]);}
    let best=null;for(const lvl of[1,2]){let bd=1e9;for(let i=0;i<9000;i++){const y=1-2*(i+.5)/9000,r=Math.sqrt(1-y*y),a=i*2.39996,d=new V3(Math.cos(a)*r,y,Math.sin(a)*r);if(aveDist(d)<rad+AVE_ROAD+AVE_WALK+.5)continue;const q=d.angleTo(land)*R0;if(q>=bd||q<rad+12)continue;
        if(block.some(([p,rr,k])=>k>=lvl&&d.angleTo(p)*R0<rad+rr))continue;bd=q;best=d;}if(best)break;}
    st.bergV=1;if(!best)return false;
    /* the pier points at the nearest avenue, and the flats between them make way as well, so you see it from the street */
    let A=CITY_AVE[0];for(const q of CITY_AVE)if(Math.abs(best.dot(q))<Math.abs(best.dot(A)))A=q;const f=A.clone().multiplyScalar(best.dot(A)>0?-1:1);f.addScaledVector(best,-f.dot(best)).normalize();const F=bgFrame({c:best.toArray(),f:f.toArray()}),far=aveDist(best);
    const at=p=>{const k=Math.acos(Math.max(-1,Math.min(1,p.dot(F.c))))*R0,x=p.dot(F.ex),z=p.dot(F.ez),l=Math.hypot(x,z)||1;return[x/l*k,z/l*k,k];};
    if(st.sky)st.sky=st.sky.filter(t=>{const[x,z,k]=at(V(t)),h=Math.hypot(t[4],t[5])/2;return k>rad+h&&!(z>0&&z<far+4&&Math.abs(x)<6.5+h);});
    for(const[k,it]of Object.entries(st.items||{}))if(it.p&&!it.lot&&at(V(it.p))[2]<rad+2){if(it.sale&&st.lots[it.sale]&&!st.lots[it.sale].owner)delete st.lots[it.sale];delete st.items[k];}
    for(const[k,L]of Object.entries(st.lots||{}))if(!L.owner&&at(V(L.c))[2]<rad+T*Math.hypot(L.w,L.h)/2){delete st.lots[k];for(const[ik,it]of Object.entries(st.items))if(it.sale===k)delete st.items[ik];}
    const r5=v=>v.toArray().map(x=>Math.round(x*1e6)/1e6);st.berg={c:r5(best),f:r5(F.ez)};st.water=st.water||{v:6,lakes:[],rivers:[]};st.water.lakes=[[...r5(best),BG_LAKE,1]];return true;}finally{R=keep;}}
function bergHere(){return storeHere()&&!!state.berg;}
/* ================= the shared drilling ================= */
function bergLoad(){if(BERG.S)return BERG.S;const v=STORE.get(BG_KEY)||{},n=x=>Number.isFinite(+x)&&+x>0?+x:0;return BERG.S={n:n(v.n),at:n(v.at),raw:n(v.raw),mine:{c:n(v.mine&&v.mine.c),r:n(v.mine&&v.mine.r),s:Math.min(BG_NEED,n(v.mine&&v.mine.s))}};}
function bergSave(){STORE.set(BG_KEY,BERG.S,true);}
/* my part, for my shared document (12zs writes it too when it writes the skills) */
function bergMine(){const S=bergLoad();return S.mine.s>0?{b:{r:S.mine.r,s:Math.round(S.mine.s),t:Date.now(),on:BERG.dr?1:0}}:{};}
var BGC={busy:false,last:0,err:0};
async function bergPush(force){if(CREATIVE||!cloud||!uid||BGC.busy||(!force&&Date.now()-BGC.last<10000))return;BGC.busy=true;BGC.last=Date.now();
  try{await cloud.doc('skillspend/'+uid).set({p:skSpendMine(),t:Date.now(),...bergMine()});BERG.S.mine.c=1;BGC.err=0;}catch(e){if(!BGC.err++)console.warn('iceberg',e);}BGC.busy=false;}
const bgNum=(v,m)=>Math.max(0,Math.min(m,Number(v)||0));
/* listen while you're in the city: everybody's seconds, and when it last turned */
function bergListen(on){if(!on){for(const u of BERG.unsub)try{u();}catch(e){}BERG.unsub=[];BERG.sub=0;return;}if(BERG.sub||!cloud||!uid||!cloudReady)return;BERG.sub=1;const S=bergLoad();
  try{BERG.unsub.push(cloud.doc('skilltotals/berg').onSnapshot(s=>{const D=s.exists?s.data():null,n=D?Math.floor(bgNum(D.n,1e7)):0,at=D?bgNum(D.at,Date.now()+15000):0;
      const first=!BERG.live;BERG.live=1;
      if(first){/* what you drilled in this browser without an account comes along; what counted in a round that has turned since stays there (that's how you get the achievement) */if(S.n!==n&&S.mine.r===S.n&&(!S.mine.c||S.n>n))S.mine={r:n,s:S.mine.s};else if(S.mine.r>n)S.mine={r:n,s:0};}
      if(n===S.n&&at===S.raw)return;const late=(Date.now()-at)/1000;S.raw=at;S.n=n;/* somebody's clock is off: you still see all of it */S.at=!first&&n&&(late>1.2&&late<90||late<-4)?Date.now()+300:at;bergSave();},()=>{BERG.sub=2;}));
    BERG.unsub.push(cloud.collection('skillspend').onSnapshot(s=>{const O={};for(const d of s.docs){if(d.id===uid){const b=d.data()?.b;/* from another of my devices */if(b&&b.r===S.n&&S.mine.r===S.n&&bgNum(b.s,BG_NEED)>S.mine.s+30)S.mine.s=bgNum(b.s,BG_NEED);continue;}const b=d.data()?.b;if(b&&bgNum(b.s,BG_NEED)>0)O[d.id]={r:bgNum(b.r,1e7),s:bgNum(b.s,BG_NEED),t:bgNum(b.t,Date.now()+6e4),on:!!b.on};}BERG.oth=O;},()=>{BERG.sub=2;}));
  }catch(e){BERG.sub=2;console.warn('iceberg',e);}}
/* seconds drilled in this round by everybody, and how many are at it right now */
function bergSum(){const S=bergLoad();let s=S.mine.r===S.n?S.mine.s:0,on=BERG.dr?1:0;const now=Date.now();for(const o of Object.values(BERG.oth)){if(o.r!==S.n)continue;const live=o.on&&now-o.t<40000;s+=o.s+(live?Math.min(20,Math.max(0,(now-o.t)/1000)):0);if(live)on++;}return{s:Math.min(BG_NEED,s),on};}
/* sixty minutes: it turns, 2.5 s from now, so that everyone hears of it in time */
async function bergTurn(){const S=bergLoad();if(BERG.turning)return;BERG.turning=1;const n=S.n+1,at=Date.now()+2500;
  try{if(cloud&&uid&&BERG.sub===1){const s=await cloud.doc('skilltotals/berg').get(),D=s.exists?s.data():null;if(D&&bgNum(D.n,1e7)>=n)return;/* somebody was quicker: the news is on its way */await cloud.doc('skilltotals/berg').set({n,at});}}catch(e){console.warn('iceberg',e);}
  finally{if(S.n<n){S.n=n;S.at=S.raw=at;bergSave();}setTimeout(()=>{BERG.turning=0;},1500);}}
/* where it is in its turn at a moment (ms) */
function bergPhase(now=Date.now()){const S=bergLoad(),q=(now-S.at)/1000;if(!S.n||!S.at)return{up:'ice',a:0,t:1e9,on:false,left:0};
  const ang=t=>Math.PI*bgE((t-BG_TR)/BG_RO);if(q<0)return{up:'ice',a:0,t:q,on:false,left:0,to:'deck'};
  if(q<BG_PARTY)return{up:q<BG_TR+BG_RO?'ice':'deck',a:ang(q),t:q,on:q<BG_END,to:'deck',left:BG_PARTY-q};const b=q-BG_PARTY;
  return{up:b<BG_TR+BG_RO?'deck':'ice',a:Math.PI-ang(b),t:b,on:b<BG_END,to:'ice',left:0};}
/* how high its middle lies, and how it rocks: before the turn it shakes, after it it swings itself out */
function bergPose(P){const e=P.a/Math.PI,mid=4*e*(1-e),t=P.t,s=performance.now()/1000;let y=BG_ICE+(BG_DECK-BG_ICE)*e+mid*1.6,rx=0,rz=0;
  if(t<BG_TR){const k=t<0?0:Math.pow(t/BG_TR,1.5);y+=-.35*k*bgS(.7,1,t/BG_TR)+Math.sin(s*47)*.035*k;rx=Math.sin(s*39)*.010*k+.035*k*Math.sin(s*5.1);rz=Math.sin(s*43+1)*.010*k+.05*k*Math.sin(s*4.3);}
  else if(t<BG_END+4){const u=Math.max(0,t-BG_TR-BG_RO),k=Math.exp(-u*.75)*bgS(-.5,.2,t-BG_TR-BG_RO+.3);y+=-.62*k*Math.sin(u*3.1);rz=.10*k*Math.sin(u*2.7);rx=.05*k*Math.sin(u*2.1+.6);}
  /* always a little swell */y+=.022*Math.sin(s*.9);rx+=.0035*Math.sin(s*.7);rz+=.0035*Math.sin(s*.83+1);return{y,rx,rz};}
/* ================= what you stand on ================= */
const BGN=232,BGH=11.6,BGC_=2*BGH/BGN;
function bergRaster(geos,top){const N=BGN,G=new Float32Array(N*N).fill(top?-99:99),a=new V3(),b=new V3(),c=new V3();for(const g of geos){const P=g.attributes.position,X=g.index,n=(X?X.count:P.count)/3;for(let i=0;i<n;i++){const q=j=>X?X.getX(i*3+j):i*3+j;a.fromBufferAttribute(P,q(0));b.fromBufferAttribute(P,q(1));c.fromBufferAttribute(P,q(2));
      const D=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(D)<1e-7)continue;const I=v=>(v+BGH)/BGC_-.5,x0=Math.max(0,Math.ceil(I(Math.min(a.x,b.x,c.x)))),x1=Math.min(N-1,Math.floor(I(Math.max(a.x,b.x,c.x)))),z0=Math.max(0,Math.ceil(I(Math.min(a.z,b.z,c.z)))),z1=Math.min(N-1,Math.floor(I(Math.max(a.z,b.z,c.z))));
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const px=(x+.5)*BGC_-BGH,pz=(z+.5)*BGC_-BGH,u=((b.z-c.z)*(px-c.x)+(c.x-b.x)*(pz-c.z))/D,v=((c.z-a.z)*(px-c.x)+(a.x-c.x)*(pz-c.z))/D,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;const y=u*a.y+v*b.y+w*c.y,k=z*N+x;if(top?y>G[k]:y<G[k])G[k]=y;}}}return G;}
const bgAt=(G,x,z)=>{const i=Math.floor((x+BGH)/BGC_),j=Math.floor((z+BGH)/BGC_);return i<0||j<0||i>=BGN||j>=BGN?NaN:G[j*BGN+i];};
/* top and underside at x, z of the side that's up, in metres above its middle. Turned over, x stays and z changes sides (it rolls about the line to the side) */
function bergTB(x,z,up){const G=BERG.G;if(!G)return null;if(up==='ice'){const t=bgAt(G.T,x,z);return t>-90?[t,bgAt(G.B,x,z)]:null;}
  const t=bgAt(G.B,x,-z),r=x*x+z*z;let h=t<90?-t:-99;const d=G.D?bgAt(G.D,x,z):-99;if(r<83&&d>-90)h=Math.max(h,3+d);if(Math.abs(x)<5.62&&Math.abs(z)<5.62)h=Math.max(h,3.06);return h>-90?[h,Math.min(-bgAt(G.T,x,-z),h-.5)]:null;}
/* metres from the middle along the ground (x, z), and how far; null when it's not near */
function bergXZ(d){const F=BERG.f;if(!F)return null;const l=d.length()||1,k=d.dot(F.c)/l;if(k<.955)return null;const s=R/l;return{x:d.dot(F.ex)*s,z:d.dot(F.ez)*s,k,r:Math.sqrt(Math.max(0,1-k*k))*R};}
const bgYtoH=(Y,q)=>{/* height over the middle (flat) → height over the ground there (round) */return(R+Y)/q.k-R;};
function bergTilt(q){const p=BERG.pose;return p?Math.tan(p.rz)*q.x-Math.tan(p.rx)*q.z:0;}
/* the top here, as a height like groundH; undefined: no berg here (or it's turning) */
function bergTopH(q,up){if(q.r>11.4)return;const s=1+q.r*q.r/(2*R*R),tb=bergTB(q.x*s,q.z*s,up);if(!tb)return;const y=(BERG.pose?BERG.pose.y:up==='ice'?BG_ICE:BG_DECK)+bergTilt(q);return[bgYtoH(y+tb[0],q),bgYtoH(y+tb[1],q)];}
function bergStill(){const P=BERG.P;return P&&!(P.t>BG_TR&&P.t<BG_TR+BG_RO+.1);}
/* the pier: from the quay to just short of the ice; its gangway lies on the ice and folds up while it turns */
const BGP={w:1.35,a:BG_LAKE+1.6,b:13.2,h:.46,g:9.1};
function bergPierH(q){if(Math.abs(q.x)>BGP.w||q.z<BGP.g||q.z>BGP.a)return;if(q.z>=BGP.b)return BGP.h;const k=BERG.gang||0;if(k>.25)return;const u=(BGP.b-q.z)/(BGP.b-BGP.g),e=bergTopH({x:0,z:BGP.g,k:Math.cos(BGP.g/R),r:BGP.g},BERG.P?BERG.P.up:'ice');return BGP.h+((e?Math.max(.15,Math.min(1,e[0]+.10)):.3)-BGP.h)*u;}
/* the quay: a kerb all round the water */
const bgKerb=q=>q.r>BG_LAKE-.15&&q.r<BG_LAKE+1.25?.17:0;
{const g0=groundH;groundH=function(d){if(!BERG.f)return g0(d);const q=bergXZ(d);if(!q||q.r>BG_LAKE+2)return g0(d);if(q.r<11.4&&bergStill()){const h=bergTopH(q,BERG.P.up);if(h){/* under it, diving? then it's the lake's bed */const y=fp&&!BERG.fl?fp.y:null;if(y==null||y+.9>(h[0]+h[1])/2)return h[0];}}const g=g0(d);return bgKerb(q)?Math.max(g,bgKerb(q)):g;};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!BERG.f||y>1e8)return h;const q=bergXZ(d);if(!q||q.r>BG_LAKE+2)return h;const p=bergPierH(q);return p!==undefined&&p>h&&p<=y+Math.max(tol,.55)?p:h;};}
/* what's solid: the berg between its top and its underside, the things on the deck, the railings and lamps of the quay */
function bergPen(d,y){const q=bergXZ(d);if(!q)return 0;let pen=0;
  if(q.r<11.5&&bergStill()){const up=BERG.P.up,h=bergTopH(q,up);if(h){const surf=fp&&fp.swim&&fp.y>-2.05&&h[0]<.62;/* at the surface you pull yourself up onto a low edge */
      if(!surf){for(const s of[.62,1.05,1.5]){const Y=y+s;if(Y<h[0]&&Y>h[1])pen=Math.max(pen,.05+Math.min(.6,h[0]-Y));}
        /* too steep to walk up: the peaks */if(y>h[0]-.6)for(const[a,b]of[[.26,0],[-.26,0],[0,.26],[0,-.26]]){const w=bergTopH({x:q.x+a,z:q.z+b,k:q.k,r:Math.hypot(q.x+a,q.z+b)},up);if(w&&w[0]>y+.66&&w[1]<y+1.4)pen=Math.max(pen,.02+Math.min(.5,(w[0]-y-.66)*.4));}}}}
  if(q.r>BG_LAKE-1.2&&q.r<BG_LAKE+2&&y<1&&y>-1.2){const a=Math.atan2(q.x,q.z),k=Math.abs(q.r-(BG_LAKE+.42));if(k<.26&&bgRail(a))pen=Math.max(pen,.27-k);}
  for(const[x,z,r]of BERG.posts||[]){const k=Math.hypot(q.x-x,q.z-z);if(k<r&&y<2.4)pen=Math.max(pen,r-k);}
  /* under the pier's planks you can swim; from the side its edge stops you only when you're at its height */return pen;}
/* the railing: twelve stretches with gaps between them to get in and out of the water; none at the pier */
function bgRail(a){const n=12,w=Math.PI*2/n,u=((a/w+.5)%1+1)%1,i=Math.round(a/w);return Math.abs(a)>.16&&Math.abs(u-.5)<.34&&i!==0;}
{const c0=cavePen;cavePen=function(d,y){const p=c0(d,y);if(p>0||!BERG.f||y==null||y<-1e8||BERG.fl)return p;return bergPen(d,y);};}
/* the camera behind you stays out of the ice */
function bergRay(o,dir,len){if(!BERG.f||!BERG.G||!bergStill())return len;const q0=bergXZ(o);if(!q0||q0.r>20)return len;for(let s=.4;s<=len;s+=.22){const p=_bgA.copy(o).addScaledVector(dir,s),l=p.length(),q=bergXZ(p);if(!q)continue;const h=bergTopH(q,BERG.P.up);if(h&&l-R<h[0]+.12&&l-R>h[1])return Math.max(.3,s-.3);}return len;}
/* are you on it (or in the air over it) */
function bergOn(h=1.2){if(!fp||!BERG.f||fp.inRocket||fp.dive||flight)return false;const q=bergXZ(fp.p);if(!q||q.r>11.2)return false;const t=bergTopH(q,BERG.P?BERG.P.up:'ice');return!!t&&fp.y>t[0]-.7&&fp.y<t[0]+h;}
