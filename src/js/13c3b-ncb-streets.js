/* ---------- the district's streets, hoardings and site hut (13c3b) ----------
   What you see before anything is built, and what stands there for good. The services that come later (lamps, trees, tram...) are in 13c6. ncbTick is called once a frame from bolTick (wrapped here).
   Right click: NCB.use = list of {at:[x,z], r metres, on(), t title(), s what the click does(), f()}; ncbReach() the nearest one. */
NCB.use=[];
{const P=c=>bm(BM.paint,c),W=c=>bm(BM.wood,c),M=c=>bm(BM.metal,c),N=c=>bm(BM.neon,c),G=c=>bm(BM.glow,c),F=c=>bm(BM.fabric,c),PL=c=>bm(BM.planks,c);
/* ---- the ground ---- */
ncbPart('ground',K=>{const as=bm(BM.paint,0x23242f),pv=bm(BM.pave,0x6d6f80),kb=P(0x9a9cae),ln=N(0x2fd8e8);
  for(const[x0,z0,x1,z1]of NCB_ST){const V=z1-z0>x1-x0,w=.95;ncbStrip(K,x0,z0,x1,z1,V?.026:.022,pv);if(V)ncbStrip(K,x0+w,z0,x1-w,z1,.034,as);else ncbStrip(K,x0,z0+w,x1,z1-w,.030,as);}
  /* kerbs, and the dashes down the middle, not where another street crosses */
  const inS=(x,z,me)=>NCB_ST.some((s,i)=>i!==me&&x>s[0]+.4&&x<s[2]-.4&&z>s[1]+.4&&z<s[3]-.4);
  NCB_ST.forEach(([x0,z0,x1,z1],i)=>{const V=z1-z0>x1-x0,L=V?z1-z0:x1-x0,n=Math.floor(L/1.5);for(let k=0;k<n;k++){const u=(k+.5)*L/n;for(const s of[0,1]){const x=V?(s?x1-.95:x0+.95):x0+u,z=V?z0+u:(s?z1-.95:z0+.95);if(inS(x,z,i))continue;K.box(V?.16:L/n-.02,.09,V?L/n-.02:.16,kb,{x,z,y:.02,b:.012});}
    if(k%2===0){const x=V?(x0+x1)/2:x0+u,z=V?z0+u:(z0+z1)/2;if(!inS(x,z,i))K.box(V?.10:.95,.012,V?.95:.10,P(0xe8d9a0),{x,z,y:.030});}}});
  /* zebra crossings at the avenue */for(const x of[-6.5])for(let k=0;k<6;k++)K.box(.42,.012,1.8,P(0xe8e6da),{x:x-1.75+k*.7,z:26.6,y:.034});
  /* manholes with warm air, cracks, puddle grates */for(const[x,z]of[[-6.5,12],[6,-15],[25,7],[-20,-36.5],[-6.5,-25]]){K.lathe([[.01,.052],[.36,.05],[.40,.040],[.42,.03]],20,M(0x4a4c58),{cap:0});K.at(x,0,z,0,()=>{K.lathe([[.01,.056],[.34,.054],[.40,.045],[.42,.03]],20,M(0x5a5c68),{cap:0});for(let i=-2;i<3;i++)K.box(.52,.012,.04,M(0x2a2b34),{z:i*.11,y:.052});});}
  },()=>true,{flat:1});
/* ---- a plot nobody has built on: a hoarding with posters, weeds and rubble behind it ---- */
const HC=[0xe8a13a,0x2f8f9a,0xc8483a,0x7a5ac8,0x3a8a5a,0xd86a9a];
NCB_PLOTS.forEach((p,i)=>{const at=()=>{const q=ncbPlots().find(q=>q.id===p.id)||p;return[q.x,q.z];};
  ncbPart('hoard-'+p.id,K=>{const w=p.w*T/2,h=p.h*T/2,c=HC[i%HC.length],S=[[0,h,0,w*2,1],[0,-h,Math.PI,w*2,0],[w,0,Math.PI/2,h*2,0],[-w,0,-Math.PI/2,h*2,0]];
   for(const[x,z,a,L,front]of S)K.at(x,0,z,a,()=>{const n=Math.round(L/1.2),l=L/n;for(let k=0;k<n;k++){const X=-L/2+(k+.5)*l;if(front&&Math.abs(X)<.9)continue;K.rt(.42,.62);const t=K.pm(.012);K.push();K.mv(X,0,0);K.rz(t);K.box(l-.03,2.05+K.r(.12),.05,k%2?PL(c):PL(0xd8cba8),{y:.03,b:.01,bot:1});K.pop();K.tone(.5);K.box(.09,2.35,.09,W(0x6a4a30),{x:X-l/2,z:-.07,b:.01});}
     K.box(.09,2.35,.09,W(0x6a4a30),{x:L/2,z:-.07,b:.01});K.bar(front?L/2-.9:L,.08,.07,W(0x6a4a30),{x:front?-(L/4+.45):0,y:1.55,z:-.06});if(front)K.bar(L/2-.9,.08,.07,W(0x6a4a30),{x:L/4+.45,y:1.55,z:-.06});
     if(front){/* a gate of wire, a big number */for(const s of[-1,1]){K.box(.12,2.7,.12,M(0x3a3c48),{x:s*.92,b:.015});}K.box(1.96,.12,.12,M(0x3a3c48),{y:2.66,b:.015});for(let k=0;k<11;k++)K.tube([[-.85+k*.17,.12,0],[-.85+k*.17,2.0,0]],.010,4,M(0x9aa0aa),{caps:0});for(const y of[.12,1.05,2.0])K.tube([[-.86,y,0],[.86,y,0]],.018,5,M(0x9aa0aa));
       K.box(1.5,.62,.07,P(0xfff2d4),{y:2.80,b:.02,bot:1});K.box(1.58,.70,.05,P(0x14121c),{y:2.76,z:-.02,b:.02,bot:1});K.at(0,2.94,.06,0,()=>K.text('PLOT '+p.n,.27,P(0xc8302a),{r:.026}));}
     else for(const s of[-1,1])if(L>6)K.at(s*L*.26,.55,.075,0,()=>{K.push();K.rz(s*.05);K.box(.86,1.1,.012,bm(BM.paper,[0xf4e6c4,0xbfe0e6,0xf6c4c0][(i+(s>0?1:0))%3]),{b:0});K.at(0,.62,.012,0,()=>K.text(s>0?'SOON':'BUILD',.20,P(0x2a2440),{r:.018}));K.box(.6,.05,.004,P(0xc8302a),{y:.42,z:.010});K.box(.44,.05,.004,P(0x2a2440),{y:.28,z:.010});K.pop();});});
   /* inside */K.push();for(let k=0;k<7;k++){const x=K.pm(w-1.2),z=K.pm(h-1.2);if(k<3)for(let j=0;j<4;j++)K.box(.34,.13,.17,bm(BM.brick,0x9a5240),{x:x+K.pm(.5),z:z+K.pm(.5),y:.02,b:.01});else K.bush(.32+K.r(.3),{c:0x4a6a4a,x,z,y:.2});}K.at(w*.35,.05,-h*.3,.5,()=>{for(let j=0;j<4;j++)K.bar(2.2,.07,.2,W(0xa8794a),{y:j*.08,z:(j%2)*.06});});K.pop();},()=>!ncbOwned(p.id)&&ncbPlots().some(q=>q.id===p.id),{at,far:150});
  NCB.use.push({k:'plot',at:()=>{const[x,z]=at();return[x,z+p.h];},r:3,on:()=>!ncbOwned(p.id)&&ncbPlots().some(q=>q.id===p.id),t:()=>`Plot ${p.n} · ${p.w} × ${p.h}${p.flat?' · with a small house':''}`,s:()=>ncbRank()<NCB_PR[p.id]&&!CREATIVE?`Opens at rank ${NCB_PR[p.id]}`:crFree()?'Take it':ncbLater(p)?`Take it, pay ₵${fmt(ncbPrice(p))} later`:`Buy for ₵${fmt(ncbPrice(p))}`,f:()=>ncbAsk(p.id)});});
/* ---- the site hut: a container with an awning, a drawing board, the foreman's stool ---- */
ncbPart('hut',K=>{const c=bm(BM.metal,0xe8a13a),dk=M(0x3a3c48);K.slab(3.7,.14,2.9,PL(0x8a6a48),{y:.02});K.push();K.mv(0,.16,-.35);
  /* ribbed walls */for(const[x,z,a,L]of[[0,.9,0,3.2],[0,-.9,Math.PI,3.2],[1.6,0,Math.PI/2,1.8],[-1.6,0,-Math.PI/2,1.8]])K.at(x,0,z,a,()=>{const f=a===0;K.pw(L,2.3,.08,c,{inn:P(0xf0e2c0),open:f?[{x:-.95,w:.8,y:.04,h:1.95},{x:.55,w:1.7,y:.9,h:.95}]:[]});for(let k=0;k<Math.round(L/.2);k++){const X=-L/2+.1+k*.2;if(f&&(Math.abs(X+.95)<.48||Math.abs(X-.55)<.95))continue;K.box(.06,2.2,.035,c,{x:X,y:.05,z:.05,b:.012});}if(f){K.door(-.95,.8,1.95,{c:P(0x2f6f7a),fr:dk});K.win(.55,.9,1.7,.95,{fr:dk,n:[3,1],op:.12});}});
  for(const a of[-1,1])for(const b of[-1,1])K.box(.14,2.42,.14,dk,{x:a*1.6,z:b*.9,b:.015});K.box(3.5,.12,2.1,dk,{y:2.32,b:.03,bot:1});K.box(3.3,.05,1.9,P(0xc88a2a),{y:2.44});
  /* a hard hat as big as a bathtub on the roof, the sign */K.at(-.9,2.48,0,.4,()=>{K.lathe([[.01,.62],[.28,.58],[.46,.42],[.54,.16],[.55,.04],[.72,.0],[.72,.05],[.56,.07]],26,bm(BM.satin,0xffd23a),{cap:0});K.box(.12,.10,1.0,bm(BM.satin,0xffe27a),{y:.52,b:.04});});
  K.at(.55,2.50,.72,0,()=>{for(const s of[-1,1])K.box(.06,.62,.06,dk,{x:s*.85,b:.01});K.box(2.0,.52,.08,P(0x1c1a2a),{y:.16,b:.03,bot:1});K.at(0,.29,.055,0,()=>K.text('SITE HUT',.24,N(0xffb23a),{r:.018}));});
  K.at(0,2.02,1.0,0,()=>K.awn(3.1,.95,.34,F(0xd8502c)));
  /* inside: a desk with rolled plans, a lamp, coffee */K.in(()=>{K.box(1.6,.05,.5,W(0x9a6a40),{x:.5,y:.78,z:.42});K.box(.4,.7,.42,M(0x5a7a8a),{x:1.1,y:.06,z:.42,b:.02});for(let i=0;i<5;i++)K.at(.1+i*.14,.86,.42,.5+i*.2,()=>K.tube([[0,0,-.18],[0,0,.18]],.032,8,bm(BM.paper,i%2?0xbfe0f6:0xf6ecd0)));K.ball(.8,2.0,.1,.10,.08,.10,G(0xffe2a0));});K.pop();
  /* outside: drawing board on an easel, cones, a toolbox, helmets on hooks */K.at(1.25,.16,.92,-.35,()=>{for(const s of[-1,1])K.tube([[s*.42,0,.16],[s*.30,1.55,-.05]],.022,6,W(0x8a5a34));K.tube([[0,0,-.42],[0,1.45,-.06]],.022,6,W(0x8a5a34));K.push();K.mv(0,.72,.10);K.rx(-.14);K.box(1.05,.74,.03,W(0xb98a58),{b:.008,bot:1});K.box(.95,.64,.006,P(0x2a5f9a),{y:.05,z:.018});for(const[x,y,w,h]of[[0,.10,.7,.008],[-.35,.10,.008,.5],[.35,.10,.008,.32],[-.18,.60,.35,.008],[.17,.42,.36,.008],[0,.42,.008,.18],[-.1,.30,.24,.006]])K.box(w,h,.004,P(0xe8f4ff),{x,y,z:.022});K.pop();});
  for(const[x,z]of[[-1.75,1.3],[1.95,1.55],[-2.1,.4]])K.at(x,.02,z,x,()=>{K.box(.34,.03,.34,P(0x1c1a2a),{b:.01});K.lathe([[.13,.03],[.03,.52],[.01,.53]],14,P(0xff6a2a),{cap:0});K.lathe([[.098,.20],[.075,.31]],14,P(0xfff4e4),{cap:0});});
  K.at(-.35,.16,.95,.2,()=>{K.box(.46,.2,.24,P(0xc8302a),{b:.03,bot:1});K.tube([[-.14,.2,0],[-.12,.28,0],[.12,.28,0],[.14,.2,0]],.015,5,M(0xc0c6cc));});},()=>true,{at:NCB_HUT,far:170});
NCB.lamps.push({x:NCB_HUT[0],z:NCB_HUT[1]+1.0,y:2.2,c:0xffc27a,i:3.2,r:9,on:()=>true});
/* ---- the lamp the district starts with, and a line of bulbs from the hut ---- */
ncbPart('lamp0',K=>{K.lamp(3.6,bm(BM.metal,0x3a3c48),{st:0,c:0xffd9a0});},()=>true,{at:[-9.6,24.6]});NCB.lamps.push({x:-9.6,z:24.6,y:3.3,c:0xffd9a0,i:3.6,r:11,on:()=>true});
/* ---- buying: the window the city's lots use ---- */
ncbAsk=id=>{const p=ncbPlots().find(q=>q.id===id);if(!p)return;if(ncbRank()<NCB_PR[id]&&!CREATIVE){toast(`Rank ${NCB_PR[id]} opens plot ${p.n}`);return;}
  if(crFree()){ncbBuy(id);return;}try{document.exitPointerLock();}catch(e){}$('buyH').textContent='Buy this plot?';$('buyTxt').innerHTML=`Plot ${p.n} · <b>${p.w} × ${p.h}</b>${p.flat?' with a small house':''} for <b>₵${fmt(ncbPrice(p))}</b>`;$('buyLot').hidden=false;$('buyYes').onclick=()=>{$('buyLot').hidden=true;ncbBuy(id);try{lockPointer();}catch(e){}};$('buyNo').onclick=()=>{$('buyLot').hidden=true;try{lockPointer();}catch(e){}};$('buyYes').focus();};
}
/* ---- right click ---- */
const _ncU=new V3();
function ncbReach(){if(!NCB.on||!fp||flight||fp.inRocket||fp.sit||fp.hs||dlg||CIN.on||NCB.film)return null;if(fp.p.dot(NCB_C)<.55&&!NCB.farUse)return null;const q=ncbXZ(fp.p);let b=null,bd=1e9;for(const u of NCB.use){if(!u.on())continue;let d;if(u.p){const p=u.p();if(!p)continue;d=_ncU.copy(fp.p).multiplyScalar(R+fp.y).distanceTo(p);}else{const a=typeof u.at==='function'?u.at():u.at;d=Math.hypot(a[0]-q[0],a[1]-q[1]);if(Math.abs(fp.y-(u.y||0))>1.8)continue;}if(d<u.r&&d-(u.pri||0)<bd){bd=d-(u.pri||0);b=u;}}return b;}
{const f0=fpInteract;fpInteract=function(how){if(NCB.on&&how!=='click'&&!dlg){const u=ncbReach();if(u){u.f();return;}}return f0(how);};
 const u0=updateBpTip0;updateBpTip0=function(el){const u=NCB.on?ncbReach():null;if(u){el.innerHTML=`<b>${u.t()}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${u.s()}</span></div>`;el.classList.add('on');return;}return u0(el);};}
/* ---- every frame ---- */
NCB.ticks=[];
function ncbEnter(on){if(on){if(!state.ncbV)ncbPlace(state);ncbFree();if(!ncbG().parent)scene.add(ncbG());ncbG().visible=true;for(const id of NCB.parts.keys())if(!NCB.parts.get(id).m&&!NCB.q.includes(id))NCB.q.push(id);ncbBoxes();NCB.dirty=1;}else ncbG().visible=false;for(const f of NCB.enters||[])f(on);}
NCB.enters=[];
function ncbTick(dt){const on=ncbHere();if(on!==NCB.on||on&&NCB.st!==state){const fresh=!NCB.on&&on;NCB.on=on;NCB.st=on?state:null;ncbEnter(on,fresh);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='store'&&NCB.parts.size)ncbWork(4);return;}
  NCB.t+=dt;ncbWork(LND&&LND.on?14:3);const near=camera.position.length()<R+200&&_ncU.copy(camera.position).normalize().dot(NCB_C)>.1;ncbG().visible=near;if(near)ncbShow();
  for(const f of NCB.ticks)try{f(dt,near);}catch(e){if(!f._err){f._err=1;console.error('ncb',e);}}}
{const b0=bolTick;bolTick=function(dt){const r=b0(dt);try{ncbTick(dt);}catch(e){if(!window._ncE){window._ncE=1;console.error('ncb',e);}}return r;};
 const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!NCB.on||!ncbG().visible)return;for(const l of NCB.lamps){if(!l.on())continue;if(!l.w){l.w=ncbP(l.x,l.z,l.y);l.L=[l.c,l.i,l.r,0];l.k='ncb'+l.x+l.z+l.y;}l.d=l.w.distanceTo(cp);if(l.d<46)list.push(l);}};}
var ncbAsk;
/* figures for K.text (the kit has letters only) */
function ncbDigits(){if(BK_LT['1'])return;const a=(cx,cy,rx,ry,f,t,n=10)=>[...Array(n+1)].map((_,i)=>{const q=(f+(t-f)*i/n)*Math.PI/180;return[cx+Math.cos(q)*rx,cy+Math.sin(q)*ry];});
  Object.assign(BK_LT,{'0':[a(.5,.5,.42,.5,90,450,16)],'1':[[[.22,.78],[.52,1],[.52,0]]],'2':[[...a(.5,.70,.38,.30,165,-20),[.08,0],[.92,0]]],'3':[[...a(.46,.745,.38,.255,140,-80),[.42,.5]],[[.42,.5],...a(.46,.25,.42,.25,85,-140)]],'4':[[[.70,0],[.70,1],[.04,.30],[.96,.30]]],'5':[[[.86,1],[.18,1],[.12,.56],...a(.46,.31,.42,.31,110,-140)]],'6':[[[.76,.97],...a(.5,.32,.40,.32,150,510,14)]],'7':[[[.06,1],[.94,1],[.36,0]]],'8':[a(.5,.755,.34,.245,-90,270,12),a(.5,.255,.42,.255,90,450,12)],'9':[[...a(.5,.68,.40,.32,-30,330,14),[.30,.02]]],'.':[[[.45,.02],[.55,.02]]],'/':[[[.1,0],[.9,1]]],'!':[[[.5,1],[.5,.34]],[[.5,.06],[.5,0]]]});BK_LW['1']=.6;BK_LW['.']=.3;BK_LW['!']=.4;}
