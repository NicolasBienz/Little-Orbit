/* ---------- the district grows (13c6) ----------
   Money and people, worked out every few seconds (econ): who moves in, what a home or business brings in, what everybody misses.
   Rent waits in the letter box beside each front door (ncbS().u[uid].box, at most BOX_MIN minutes of it) until you take it out: right click, or all at once from rank 3 on (ncbCollect()).
   The city's grant: what stands in finished homes and businesses is worth something (ncbValue); each time that total reaches a new high the city pays part of the difference (D.vp = how much has been paid for), so moving one bed about earns nothing.
   What the district needs: NCB_NEED, each 0..1 = what there is over how many live there (ncbNeed(k)); street works (NCB_UP, bought in the panel, drawn in 13c6b) and businesses give it.
   Stages by citizens: NCB_STAGE. ncbSum() = everything the panel shows. */
const NCB_STAGE=[{n:'The Dark Quarter',at:0},{n:'Corner',at:1},{n:'Village',at:6},{n:'Borough',at:16},{n:'Skyline',at:34},{n:'Metropolis',at:64}];
const NCB_NEED={power:{n:'Power',b:5},water:{n:'Water',b:5},food:{n:'Food',b:3},fun:{n:'Fun',b:3},green:{n:'Green',b:3},ride:{n:'Transport',b:5}};
/* street works: lv = [price, rank, what it gives {need: for how many people}] */
const NCB_UP=[
 {id:'lamps',n:'Street lamps',lv:[[250,1,{fun:2}],[1200,3,{fun:3}],[4000,6,{fun:5}]]},
 {id:'trees',n:'Trees',lv:[[300,1,{green:6}],[1500,3,{green:12}],[5000,6,{green:24}]]},
 {id:'power',n:'Substation',lv:[[600,2,{power:14}],[4500,4,{power:28}],[26000,8,{power:70}]]},
 {id:'water',n:'Water tower',lv:[[600,2,{water:14}],[4500,5,{water:28}],[26000,8,{water:70}]]},
 {id:'bus',n:'Bus stop',lv:[[450,2,{ride:12}],[2800,4,{ride:14}]]},
 {id:'park',n:'Pocket park',lv:[[900,2,{green:10,fun:4}],[5200,5,{green:14,fun:8}]]},
 {id:'band',n:'Bandstand',lv:[[3200,4,{fun:18}],[9000,7,{fun:22}]]},
 {id:'cart',n:'Food carts',lv:[[700,2,{food:7}],[3600,5,{food:16}]]},
 {id:'play',n:'Playground',lv:[[4200,5,{fun:14,green:8}]]},
 {id:'tram',n:'Hover tram',lv:[[12000,6,{ride:34}],[38000,9,{ride:50}]]},
 {id:'neon',n:'Neon sky',lv:[[8000,6,{fun:14}],[30000,9,{fun:30}]]}],NCB_UPB={};for(const u of NCB_UP)NCB_UPB[u.id]=u;
var ncbUp=id=>{const D=ncbS();return D.up&&D.up[id]||0;},ncbUpBuy,ncbNeed,ncbSum,ncbCollect,ncbStage,ncbValue,ncbPop=()=>Object.keys(ncbS().cit||{}).length,ncbRentOf,ncbPts=(n,p)=>{try{if(typeof PW!=='undefined'&&PW.pts)PW.pts('store',n,p);}catch(e){}};
{
const BOX_MIN=20,D=()=>ncbS(),float=(p,s)=>{try{if(typeof PW!=='undefined'&&PW.float){PW.float(p,s);return;}}catch(e){}toast(s,true);};NCB.float=float;
const card=o=>{try{if(typeof PW!=='undefined'&&PW.card){PW.card(o);return;}}catch(e){}toast(o.t+(o.n?' · '+o.n:''),true,5000);};NCB.card=card;
const snd=(n,g=.5,rate=1)=>{try{sample(n,{g,rate});}catch(e){}};NCB.snd=snd;
ncbSfx=k=>({stamp:()=>{snd('impact-heavy-soft',.5,1.2);snd('foley-paper-slide',.4);},coin:()=>{snd('props-shop-bell',.28,1.25);snd('impact-light-soft',.3,1.5);},in:()=>snd('props-shop-bell',.35),build:()=>{snd('impact-medium-soft',.5);snd('mechanical-ratchet-heavy',.35);},fan:()=>{snd('celebration-popper',.5);snd('ck-tada',.4);}})[k]?.();
/* ---- needs ---- */
ncbNeed=k=>{let n=NCB_NEED[k].b;for(const u of NCB_UP)for(let i=0;i<ncbUp(u.id);i++)n+=u.lv[i][2][k]||0;for(const u of ncbUnits())if(u.ok&&u.use!=='home'){const U=NCB_USE[u.use];if(U.serve===k)n+=3+u.q*.09;}if(k==='green'){let g=0;for(const it of Object.values(state.items))if(it.lot&&ncbIs(it.type,'plant')&&state.lots[it.lot]?.ncb)g++;n+=Math.min(12,g*.6);}return Math.min(1,n/Math.max(1,ncbPop()));};
let sv=.8;NCB.serv=()=>sv;
/* ---- what things are worth, and what they bring in a minute ---- */
ncbValue=u=>{let v=0;for(const[,r,D]of u.I)v+=ITEM_BY[r.type].stairs?D.price:Math.min(1200,D.price||0);const O=NCB.map.get(u.lot);for(const r of u.rooms){for(const t of r.tiles){const f=state.floors[fk(u.lot,t%O.w,(t/O.w)|0,r.l)];if(f)v+=FLOORS.find(q=>q.id===f.style)?.price||0;}v+=r.ex.size*30;}return v;};
const ppl=u=>Object.values(D().cit||{}).filter(c=>c.u===u.uid),mk=u=>{const c=ppl(u);return c.length?c.reduce((a,q)=>a+(q.m||60),0)/c.length:0;};NCB.ppl=ppl;
ncbRentOf=u=>{if(!u.ok)return 0;if(u.use==='home'||u.use==='hotel'){const n=ppl(u).length;if(!n)return 0;return(u.use==='hotel'?3.2:1)*(5+u.q*.13)*(.55+.6*mk(u)/100)*(1+.35*(n-1));}if(!u.s.b)return 0;const same=ncbUnits().filter(v=>v.ok&&NCB_USE[v.use]?.serve===NCB_USE[u.use].serve).length;return(5+u.q*.17)*Math.min(1.6,.35+ncbPop()/(7*same));};
const total=()=>{let t=0;for(const u of ncbUnits())t+=ncbRentOf(u);return t;},soft=t=>1/(1+t/1500);NCB.rent=()=>{const t=total();return t*soft(t);};
/* ---- letter boxes ---- */
ncbCollect=uid=>{const S=D().u;let n=0;for(const k in S){if(uid&&k!==uid)continue;const v=Math.floor(S[k].box||0);if(v<1)continue;n+=v;S[k].box-=v;}if(!n)return 0;ncbPay(n);ncbSfx('coin');ncbPts(Math.min(8,Math.ceil(n/60)));D().tr=(D().tr||0)+n;ncbSave();return n;};
/* ---- a district that earns while you're away: at most BOX_MIN minutes ---- */
const now=()=>Date.now()/1000;let T0=0,mv=6;
function econ(secs){const S=D(),t=total(),k=soft(t),min=secs/60;let any=0;for(const u of ncbUnits()){const r=ncbRentOf(u)*k;if(!r){continue;}const s=u.s;s.box=Math.min(r*BOX_MIN,(s.box||0)+r*min);any=1;}
  /* what the district offers */const N=Object.keys(NCB_NEED),L=N.map(ncbNeed);sv=L.reduce((a,b)=>a+b,0)/L.length;NCB.needs=Object.fromEntries(N.map((n,i)=>[n,L[i]]));
  for(const id in S.cit||{}){const c=S.cit[id],m=ncbMood(c);c.m+=(m-c.m)*Math.min(1,secs/25);
    /* a wish come true: a present, and later another one */for(const w of c.w)if(!(c.ok||(c.ok=[])).includes(w)&&ncbWishOk(c,w)&&NCB.scanned){c.ok.push(w);const p=60+ncbRank()*20;const Q=NCP.L.find(q=>q.cid===id);const pay=()=>{ncbPay(p);if(Q&&Q.on)float(Q.p.clone().addScaledVector(Q.u,1.7),'+₵'+p);};pay();ncbPts(6);S.nw=(S.nw||0)+1;toast(`${c.nm}: ${NCB_WISH[w].t}. +₵${p}`,true,4500);ncbSfx('in');break;}
    if(c.ok&&c.ok.length>=c.w.length&&now()-(c.wt||(c.wt=now()))>420){const L=Object.keys(NCB_WISH).filter(k=>!c.w.includes(k)&&k!=='high'&&k!=='low');if(L.length&&c.w.length<5){c.w.push(L[Math.floor(Math.random()*L.length)]);c.wt=now();}}else if(!(c.ok&&c.ok.length>=c.w.length))delete c.wt;
    const u=NCB.unit(c.u);if(!u||!u.ok&&u.use!=='home'||u.use!=='home'&&u.use!=='hotel'){c.out=(c.out||0)+secs;if(c.out>(u?45:8)){toast(`${c.nm} moved out`,false);ncbMoveOut(id);NCB.mail();}}else if(c.m<22){c.out=(c.out||0)+secs;if(c.out>150){toast(`${c.nm} moved out`,false);ncbMoveOut(id);}}else c.out=0;}
  grants();if((mv-=secs)<=0)movers();stage();}
/* new homes and businesses, and what the city adds */
function grants(){const S=D();let v=0;for(const u of ncbUnits()){if(!u.ok||state.lots[u.lot].com)continue;const f=.34+u.q*.0036;v+=ncbValue(u)*f;const s=u.s;if(!s.op){s.op=1;if(!u.s.me){NCB.opened&&NCB.opened(u);ncbPts(u.use==='home'?18:24);}S.nh=(S.nh||0)+1;}if(NCB_USE[u.use].biz&&!s.b){const r=NCB.rng(S.nid*131+S.nh*17+7),nm=NCB.name(r);s.b={nm,sd:Math.floor(r()*1e9),sign:signName(u.use,nm,r)};ncbRedo&&NCB.signs();NCB.peopleSync();}}
  if(S.vp==null){/* the first house was there before you */S.vp=Math.max(v,ncbUnits().filter(u=>!state.lots[u.lot].com).reduce((a,u)=>a+ncbValue(u)*.54,0));ncbSave();}else if(v>S.vp+25){const p=Math.round((v-S.vp)/5)*5;S.vp=v;ncbPay(p);S.gr=(S.gr||0)+p;toast(`Building grant · +₵${fmt(p)}`,true,4500);ncbSfx('coin');ncbSave();}}
const signName=(use,nm,r)=>{const a=nm.split(' ')[r()<.5?0:1].toUpperCase(),L={bar:['THE LAST WIRE',a+' BAR','BLUE MOON','CLUB '+a],noodle:[a+' NOODLES','SLURP','HOT BOWL','NOODLE '+a],shop:[a+' SHOP','ODDS',a+' GOODS','OPEN LATE'],arcade:['PIXEL HALL','HIGH SCORE',a+' ARCADE'],gallery:['GALLERY '+a,'WALL TALK','ART '+a],workshop:[a+' WORKS','BOLT HOUSE','FIX IT'],dance:['TAP TAP',a+' DANCE','TWO LEFT FEET'],hotel:['HOTEL '+a,'SLEEP TIGHT','NAP HOTEL']}[use]||[a];return L[Math.floor(r()*L.length)];};
/* somebody looks for a home: the emptier and the nicer the sooner */
function movers(){const S=D(),L=ncbUnits().filter(u=>u.ok&&(u.use==='home'||u.use==='hotel')&&ppl(u).length<u.cap&&!state.lots[u.lot].com&&!u.s.me);const pop=ncbPop();mv=pop<1?6:pop<4?16:24;if(!L.length||pop>=100)return;if(pop>8&&sv<.42)return;/* nobody wants to live where everything's missing */
  L.sort((a,b)=>b.q-a.q);const u=L[0];if(u.q<14)return;/* three people ask; the one whose wishes fit best gets it */let best=null;for(let i=0;i<3;i++){const sd=Math.floor(Math.random()*1e9);best=best||sd;}
  const id=ncbMoveIn(u,{sd:best}),c=S.cit[id];const J=ncbUnits().filter(v=>v.ok&&NCB_USE[v.use]?.biz&&v.s.b&&!Object.values(S.cit).some(q=>q.j===v.uid));if(J.length&&Math.random()<.6)c.j=J[0].uid;c.t=now();S.tot=(S.tot||0)+1;ncbPts(10);toast(`${c.nm} moves in`,true,4500);ncbSfx('in');NCB.mail();if(NCB.onMove)NCB.onMove(c,u);}
/* ---- stages ---- */
ncbStage=()=>{const n=ncbPop();let s=0;NCB_STAGE.forEach((q,i)=>{if(n>=q.at)s=i;});return Math.max(s,0);};
function stage(){const S=D(),s=ncbStage();if(s>(S.st||0)){S.st=s;const nick=S.nick=NCB.nick(s);ncbSfx('fan');ncbPts(40*s);card({t:NCB_STAGE[s].n,n:nick,gets:[]});if(NCB.onStage)NCB.onStage(s);ncbSave();}}
/* the papers find a name for it, from what there's most of */
NCB.nick=s=>{const c={};for(const u of ncbUnits())if(u.ok)c[u.use]=(c[u.use]||0)+1;const b=Object.entries(c).filter(e=>e[0]!=='home').sort((a,b)=>b[1]-a[1])[0];const L={bar:['Tipsy Corner','Little Midnight','The Long Night'],noodle:['Noodle Corner','The Slurp','Soup City'],shop:['Bargain Corner','The Till','Penny Heights'],arcade:['Joystick Corner','Pixel Hill','The High Score'],gallery:['Paint Corner','The Easel','Canvas Heights'],workshop:['Spanner Corner','Bolt Town','The Works'],dance:['Tap Corner','Two-Step Hill','The Big Shuffle'],hotel:['Pillow Corner','Snore Village','Nap City'],home:['Porch Corner','Doorbell Hill','The Good Address']}[b?b[0]:'home'];return L[Math.min(L.length-1,Math.floor((s-1)/2))];};
/* ---- street works ---- */
ncbUpBuy=id=>{const U=NCB_UPB[id],l=ncbUp(id),q=U&&U.lv[l];if(!q)return false;if(ncbRank()<q[1]&&!CREATIVE){toast(`Opens at rank ${q[1]}`);return false;}if(!ncbPay(-q[0]))return false;const S=D();(S.up=S.up||{})[id]=l+1;ncbSave();ncbSfx('build');ncbPts(12+l*10);NCB.works&&NCB.works(id);NCB.walkable&&NCB.walkable();return true;};
ncbSum=()=>({pop:ncbPop(),mood:Math.round(Object.values(D().cit||{}).reduce((a,c)=>a+(c.m||60),0)/Math.max(1,ncbPop())),rent:Math.round(NCB.rent()),box:Math.floor(Object.values(D().u).reduce((a,s)=>a+(s.box||0),0)),needs:NCB.needs||{},stage:ncbStage(),nick:D().nick||''});
/* ================= the boxes and signs by the doors ================= */
let MB=null;const mbx=()=>{if(MB)return MB;const M=c=>bm(BM.metal,c),P=c=>bm(BM.paint,c);const a=bolProp(K=>{K.box(.05,.95,.05,M(0x3a3c48),{b:.008});K.box(.26,.20,.36,P(0x2f7f9a),{y:.95,b:.03,bot:1});K.push();K.mv(0,1.15,0);K.tube([[0,0,-.17],[0,0,.17]],.125,14,P(0x2f7f9a));K.pop();K.box(.18,.025,.012,P(0x14121c),{y:1.10,z:.182});K.lathe([[.14,0],[.12,.03],[.05,.04]],12,M(0x3a3c48));}),f=bolProp(K=>{K.box(.018,.24,.03,M(0xd8d0c0),{y:0,b:.004});K.box(.02,.10,.16,P(0xe8382a),{y:.15,z:.07,b:.006});}),c=bolProp(K=>{for(let i=0;i<5;i++)K.at((i%2)*.05-.02,1.28+i*.022,.0+((i*7)%5-2)*.02,i,()=>K.lathe([[0,0],[.075,0],[.08,.01],[.075,.02],[0,.02]],14,bm(BM.brass,0xffc83a)));});return MB={a,f,c};};
const boxes=new Map();
/* beside the front door, on the side it doesn't swing over */
function boxAt(u){if(!u.front)return null;const w=state.walls[u.front.k],F=LF.get(u.lot);if(!w||!F)return null;const l=w.l||0,m=wallP(w,.5),r=u.front.r,a=wallP(w,0),b=wallP(w,1),L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;let nx=ty,ny=-tx;const O=NCB.map.get(u.lot),q=O&&O.at(l,m[0]+nx*.2,m[1]+ny*.2);if(q&&u.ids.has(q.id)){nx=-nx;ny=-ny;}const d=state.doors[u.front.k],off=(d&&d.x||0)/T,s=.40;/* tiles along the wall from the door's middle */let best=null;for(const e of[1,-1]){const x=m[0]+tx*(off+e*s)+nx*.17,y=m[1]+ty*(off+e*s)+ny*.17;let near=0;for(const B of boxes.values())if(B.lot===u.lot&&B.l===l&&Math.hypot(B.x-x,B.y-y)<.22)near=1;if(!best||near<best.near)best={x,y,near};}
  const p=lp(F,best.x,best.y,l*WALL_H+.04);if(!l&&(best.x<0||best.y<0||best.x>F.w||best.y>F.h)){const g=p.clone().normalize();p.copy(g).multiplyScalar(R+Math.max(0,groundH(g)));}const n=F.ex.clone().multiplyScalar(nx).addScaledVector(F.ez,ny),t=F.ex.clone().multiplyScalar(tx).addScaledVector(F.ez,ty);return{p,n,t,l,x:best.x,y:best.y,lot:u.lot,m:lp(F,m[0]+tx*off+nx*.12,m[1]+ty*off+ny*.12,l*WALL_H+.04)};}
NCB.mail=()=>{const M=mbx();for(const[id,B]of boxes){B.g.removeFromParent();}boxes.clear();for(const u of ncbUnits()){if(!u.ok||state.lots[u.lot].com)continue;const B=boxAt(u);if(!B)continue;const g=new THREE.Group(),a=M.a.clone(),f=M.f.clone(),c=M.c.clone();for(const o of[a,f,c]){o.castShadow=false;g.add(o);}f.position.set(.145,1.02,0);g.position.copy(B.p);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(B.p.clone().normalize(),B.n),B.p.clone().normalize(),B.n));B.g=g;B.f=f;B.c=c;B.uid=u.uid;boxes.set(u.uid,B);ncbG().add(g);}NCB.boxM=boxes;};
/* neon over the door of every business */
const SG=new Map();NCB.signs=()=>{const want=new Map();for(const u of ncbUnits())if(u.ok&&u.s.b&&u.front)want.set(u.uid,u);for(const[id,o]of SG){const u=want.get(id);if(!u||o.k!==u.front.k+u.s.b.sign+u.use){o.m.removeFromParent();o.m.geometry.dispose();SG.delete(id);}}for(const[id,u]of want){if(SG.has(id))continue;const B=boxAt(u);if(!B)continue;ncbDigits();const s=u.s.b.sign.toUpperCase(),U=NCB_USE[u.use],h=Math.min(.34,2.2/Math.max(4,s.length)),W=Math.max(1.1,s.length*h*.88+.2);const m=bolProp(K=>{K.box(W,h+.22,.07,bm(BM.paint,0x1a1824),{y:0,b:.03,bot:1});K.box(W-.05,.022,.02,bm(BM.neon,U.c),{y:.035,z:.045});K.box(W-.05,.022,.02,bm(BM.neon,U.c),{y:h+.165,z:.045});K.at(0,.11,.055,0,()=>K.text(s,h,bm(BM.neon,U.c),{r:h*.07,gap:.26}));for(const e of[-1,1])K.box(.04,.04,.14,bm(BM.metal,0x3a3c48),{x:e*W*.35,y:.1,z:-.08});});m.castShadow=false;m.position.copy(B.m).addScaledVector(B.m.clone().normalize(),2.28).addScaledVector(B.n,.10);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(B.m.clone().normalize(),B.n),B.m.clone().normalize(),B.n));ncbG().add(m);SG.set(id,{m,k:u.front.k+u.s.b.sign+u.use,c:U.c,p:m.position});}};
NCB.reads.push(()=>{NCB.mail();NCB.signs();grants();});
let box=null;NCB.use.push({k:'box',pri:.7,r:1.7,p:()=>{box=null;let d=1.7;const p=_ncU.copy(fp.p).multiplyScalar(R+fp.y).clone();for(const B of boxes.values()){if((D().u[B.uid]?.box||0)<1)continue;const q=B.p.distanceTo(p);if(q<d){d=q;box=B;}}return box&&box.p;},on:()=>boxes.size>0,t:()=>'Letter box',s:()=>`Take ₵${fmt(Math.floor(D().u[box.uid].box))}`,f:()=>{const n=ncbCollect(box.uid);if(n)float(box.p.clone().addScaledVector(box.p.clone().normalize(),1.5),'+₵'+n);}});
let acc=0,fl=0;NCB.enters.push(on=>{if(on){const S=D(),t=now();NCB.gone=S.t?Math.max(0,t-S.t):0;}else{D().t=now();}});
NCB.ticks.push(dt=>{if(!NCB.scanned)return;if(NCB.gone>20){econ(Math.min(NCB.gone,BOX_MIN*60));NCB.gone=0;}acc+=dt;if(acc>3){econ(acc);acc=0;D().t=now();if((fl=(fl+1)%7)===0)ncbSave();}
  /* flags up where there's money, coins when it's full */const cp=camera.position;for(const B of boxes.values()){const v=B.p.distanceTo(cp);B.g.visible=v<34;if(v<34){const x=D().u[B.uid]?.box||0;B.f.rotation.x=x>=5?0:1.5;const u=NCB.unit(B.uid);B.c.visible=!!u&&x>ncbRentOf(u)*BOX_MIN*.45;}}for(const s of SG.values())s.m.visible=s.p.distanceTo(cp)<90;});
NCB.econ=econ;
}
