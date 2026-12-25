/* ---------- the people of the district (13c5) ----------
   Tenants live in what you build: ncbS().cit[id] = {u home (uid), nm, sd (seed: looks, habits), w [wishes], j where they work (uid of a business, or 0 = elsewhere in the city), m mood 0..100, t moved in (hour count)}.
   Whoever runs a business: ncbS().u[uid].b = {nm the owner, sd, sign the place's name}. Drawn with the bodies of 13n5a (their own set of PPL's fields, as in 13n5f2): NCP.L, NCP.mine(f).
   A person's life is a script (life / keeper), told by the city's clock ncbHour() (0..24 in the middle of the district): bed, wash, cook, eat, work, a drink, home, look out of the window, water the plants, dance. NCB_WISH: what they ask for.
   Places for all that come from the things in the home (ncbSpots(u)), ways from 13c4b. NCB_ACT: how many are awake at home, for the lights (13c6). ncbTalk(N): right click on somebody. */
var NCP={L:[],on:false,hr:12,hT:0,n:0},ncbSpots,ncbHour=()=>NCP.hr,ncbTalk,ncbMoveIn,ncbMoveOut,ncbWishOk,ncbMood;
const NCB_FN='Zuzu Otto Nova Pim Lola Bix Mina Rufus Dot Ozzy Ivy Gus Kiki Milo Faye Tito Wanda Ravi Suki Hugo Bea Enzo Tilly Kofi Roz Yuki Abel Coco Dario Pearl Sol Nika'.split(' '),NCB_LN='Volt Brindle Noodle Fuse Pixel Marlow Bolt Quill Zapp Tumble Neon Pepper Circuit Dimple Wick Moss Sprocket Lumen Fizz Plum Static Buttons Vega Mango Gasket Rainier'.split(' ');
const NCB_WISH={
 plant:{t:'A plant',f:u=>NCB.cnt(u,'plant')>0,s:'My last plant was plastic. It died anyway.'},
 art:{t:'A picture on the wall',f:u=>NCB.cnt(u,'art')>0,s:'I talk to the wall. It could at least have a face.'},
 sofa:{t:'A sofa',f:u=>u.I.some(e=>e[1].type==='sofa2'||e[1].type==='sofa'||e[1].type==='bglounge'),s:'I would like to sit down before I fall down.'},
 fridge:{t:'A fridge',f:u=>NCB.cnt(u,'fridge')>0,s:'I keep my milk on the window sill. So do the pigeons.'},
 bath:{t:'A bathtub',f:u=>u.I.some(e=>e[1].type==='bathtub'),s:'My rubber duck has never seen water.'},
 two:{t:'Two windows',f:u=>u.wins>=2,s:'One eye on the street, one on the sky.'},
 high:{t:'A flat upstairs',f:u=>u.l>=1,s:'I paid for the view, now I want it.'},
 low:{t:'A flat at ground level',f:u=>u.l===0,s:'My knees sound like a noodle bar.'},
 quiet:{t:'No noise from next door',f:u=>u.p.calm>.85,s:'I play the triangle. Very softly.'},
 big:{t:'12 tiles of room',f:u=>u.n>=12,s:'I collect hats. Large ones.'},
 music:{t:'A jukebox',f:u=>NCB.cnt(u,'music')>0,s:'I dance best when nobody pays me.'},
 mirror:{t:'A mirror',f:u=>NCB.cnt(u,'mirror')>0,s:'Is my hat straight? I will never know.'},
 bright:{t:'A lamp in every room',f:u=>u.p.light>.75,s:'I stubbed the same toe twice.'},
 table:{t:'A table with two seats',f:u=>NCB.cnt(u,'table')>0&&NCB.cnt(u,'seat')>=2,s:'For guests. Or for my feet.'},
 cosy:{t:'Comfort 60',f:u=>u.p.comfort>=.6,s:'My old bed was a door.'},
 pretty:{t:'Beauty 60',f:u=>u.p.beauty>=.6,s:'I want to be late because I looked at my hall.'}};
{
const F_=['L','n','tex','im','ink','data','lv','root'],mine=f=>{const k={};for(const n of F_){k[n]=PPL[n];PPL[n]=NCP[n];}try{return f();}finally{for(const n of F_){NCP[n]=PPL[n];PPL[n]=k[n];}}};NCP.mine=mine;
const pk=(r,L)=>L[Math.floor(r()*L.length)],rng=s=>{let a=s|0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};NCB.rng=rng;
NCB.name=r=>pk(r,NCB_FN)+' '+pk(r,NCB_LN);
const _ray=new THREE.Raycaster(),_a=new V3(),_b=new V3();
/* how high a thing's top is over its own floor, at x, z of its own metres */
const topAt=(o,x,z,no)=>{const p=o.localToWorld(new V3(x,2.6,z)),q=o.localToWorld(new V3(x,0,z));_ray.set(p,q.clone().sub(p).normalize());_ray.far=2.7;const h=_ray.intersectObject(o,true).find(h=>h.object.visible&&!h.object.userData.ink&&!h.object.isSprite);return h?2.6-h.distance:no;};
/* ================= places in a home or business ================= */
ncbSpots=u=>{const W=NCB.ways.get(u.lot);if(!W)return null;const F=W.F,hw=F.w*T/2,hh=F.h*T/2,S={v:NCB.wv};for(const k of['bed','seat','cook','sink','wash','loo','win','plant','mirror','music','art','till','shelf','screen','work','free'])S[k]=[];
  for(const[k,r,D]of u.I){const o=objs.items.get(k);if(!o)continue;o.updateWorldMatrix(true,true);const l=r.l||0,bx=footBox(r),loc=(x,z)=>{const p=o.localToWorld(new V3(x,0,z)).sub(F.c.clone().multiplyScalar(R-(F.s||0)));return[p.dot(F.ex),p.dot(F.ez)];},c=loc((bx.x0+bx.x1)/2,(bx.z0+bx.z1)/2),stand=(x,z)=>{const q=loc(x,z);return ncbSpotAt(W,l,q[0],q[1],c[0],c[1],.6);},any=()=>stand((bx.x0+bx.x1)/2,bx.z1+.36)||stand(bx.x1+.36,(bx.z0+bx.z1)/2)||stand(bx.x0-.36,(bx.z0+bx.z1)/2)||stand((bx.x0+bx.x1)/2,bx.z0-.36);
    const add=(g,x)=>{const s=any();if(s){s.k0=k;s.o=o;Object.assign(s,x);S[g].push(s);}};
    if(ncbIs(r.type,'bed')){const s=stand(bx.x1+.36,0)||stand(bx.x0-.36,0)||any();if(s){const y=r.type==='pod'?.62:topAt(o,0,(bx.z0+bx.z1)/2+.2,.5);/* head at -z */const n=Math.max(1,Math.round((bx.x1-bx.x0)/1.25));for(let i=0;i<n;i++){const x=bx.x0+(i+.5)*(bx.x1-bx.x0)/n,lie=o.localToWorld(new V3(x,Math.min(.85,y)+.075,bx.z1-.28)),f=o.localToWorld(new V3(x,0,bx.z1+1)).sub(o.localToWorld(new V3(x,0,bx.z1))).normalize();S.bed.push({...s,lie,lf:f,k0:k,o});}}}
    const E=stySeat(r);if((E||r.type==='chair'||r.type==='sofa2')&&!ncbIs(r.type,'loo')){const L=[];if(E)for(const[x,z,t=0]of E.at)L.push([x*(r.sz||1),E.h*(r.sz||1)-(E.soft?.05:0),z*(r.sz||1),t]);else if(r.type==='chair')L.push([0,.46,0,0]);else{const q=sofaSeats(r);for(let i=0;i<q.N;i++)L.push([q.x0+(i+.5)*q.sw,.42,q.zo+.13,0]);}
      for(const[x,y,z,t]of L){const p=o.localToWorld(new V3(x,y,z)),f=new V3(Math.sin(t),0,Math.cos(t)).transformDirection(o.matrixWorld),q=loc(x+Math.sin(t)*.55,z+Math.cos(t)*.55),e=ncbSpotAt(W,l,q[0],q[1],...loc(x+Math.sin(t)*2,z+Math.cos(t)*2),.75);if(e)S.seat.push({p,f,to:e,at:u.lot,k0:k,loc:e.loc,soft:r.type!=='chair'});}}
    if(ncbIs(r.type,'cook'))add('cook');if(ncbIs(r.type,'sink'))add('sink');if(ncbIs(r.type,'wash'))add('wash');if(ncbIs(r.type,'loo'))add('loo');if(ncbIs(r.type,'plant'))add('plant');if(ncbIs(r.type,'mirror'))add('mirror');if(ncbIs(r.type,'music'))add('music');if(ncbIs(r.type,'art'))add('art');if(ncbIs(r.type,'shelf'))add('shelf');if(ncbIs(r.type,'screen'))add('screen');if(ncbIs(r.type,'bench'))add('work');
    if(ncbIs(r.type,'till')){const b=stand(0,bx.z0-.36),f=stand(0,bx.z1+.36);if(b||f)S.till.push({back:b||f,front:f||b,k0:k});}}
  for(const r of u.rooms){for(const[k,dir]of r.win){const w=state.walls[k],a=wallP(w,.5),x=a[0]*T-hw,z=a[1]*T-hh,[dx,dz]=[[0,-1],[1,0],[0,1],[-1,0]][dir],e=ncbSpotAt(W,r.l,x-dx*.55,z-dz*.55,x+dx*3,z+dz*3,.5);if(e)S.win.push(e);}
    const T0=[...r.tiles];for(let i=0;i<Math.min(6,T0.length);i++){const t=T0[Math.floor((i+.5)*T0.length/Math.min(6,T0.length))],x=(t%F.w+.5)*T-hw,z=(Math.floor(t/F.w)+.5)*T-hh,e=ncbSpotAt(W,r.l,x,z,r.x*T-hw,r.y*T-hh+.1,.8);if(e)S.free.push(e);}}
  /* the first one inside the door */if(u.front){const w=state.walls[u.front.k],r=u.front.r;if(w){const a=wallP(w,.5),x=a[0]*T-hw,z=a[1]*T-hh,e=ncbSpotAt(W,r.l,x+(r.x*T-hw-x)*.25,z+(r.y*T-hh-z)*.25,x,z,.9);if(e)S.door=e;}}
  S.door=S.door||S.free[0]||null;return S;};
const spots=u=>u?(u.sp&&u.sp.v===NCB.wv?u.sp:u.sp=ncbSpots(u)):null;NCB.spots=spots;
const unit=uid=>{for(const O of NCB.map.values())for(const u of O.units)if(u.uid===uid)return u;return null;};NCB.unit=unit;
/* ================= what they do ================= */
const rnd=(a,b)=>a+Math.random()*(b-a),any=L=>L&&L.length?L[Math.floor(Math.random()*L.length)]:null,free=(L,N)=>any((L||[]).filter(s=>!s.who||s.who===N));
/* hours from a to b round the clock */
const until=h=>(h-NCP.hr+24)%24,inH=(a,b)=>a<b?NCP.hr>=a&&NCP.hr<b:NCP.hr>=a||NCP.hr<b;
function*sit(N,s,secs,pose,o={}){if(!s)return;s.who=N;yield{go:s.to||s};if(N.lost){s.who=null;return;}yield{sit:s,wait:secs,pose,...o};s.who=null;}
function*at(N,s,secs,pose,o={}){if(!s)return;yield{go:s};if(N.lost)return;yield{wait:secs,pose,f:s.f,...o};}
function*sleep(N,S,h){const b=free(S.bed,N);if(!b){yield*sit(N,free(S.seat,N),20,'lounge');return;}b.who=N;yield{go:b};if(N.lost){b.who=null;yield{wait:4,pose:'think'};return;}const back=N.p.clone(),f0=N.f.clone();
  yield{wait:.7,pose:'stand',f:b.f};N.p.copy(b.lie);N.f.copy(b.lf);N.pit=-1.5;N.lid=1;N.zz=1;yield{until:()=>inH(h,h+2.2)||NCB.moved===N,pose:'nap',each:()=>{N.p.copy(b.lie);N.f.copy(b.lf);N.v=0;}};
  N.zz=0;N.lid=.1;N.pit=0;N.p.copy(back);N.f.copy(f0);b.who=null;yield{wait:1.6,pose:'cheer0'};}
NCB.enters.push(()=>{POSE.nap=(T,a)=>{const b=Math.sin(a*1.1);T[33]+=.01*b;for(const s of[8,20]){T[s]=(s<20?-1:1)*.115;T[s+1]=.70+.008*b;T[s+2]=.135;}};});
const NCB_JOIN={bar:'drink',noodle:'eat',arcade:'cheer',gallery:'think',shop:'reach',dance:'dance',workshop:'look',hotel:'wait'};
/* an evening out in one of the places of the district */
function*visit(N,u){const S=spots(u),use=u.use;if(!S||!S.door)return;N.vis=u;yield{go:S.door};if(N.lost){N.vis=null;return;}const t=S.till[0];if(t&&(use==='bar'||use==='noodle'||use==='shop')){if(use==='shop')for(let i=0;i<2;i++)yield*at(N,any(S.shelf),rnd(2,4),i?'reach':'think');yield*at(N,t.front,2.2,'order');yield{wait:1.2,pose:'pay'};N.paid=1;}
  if(use==='bar'){N.hold='cup';yield*sit(N,free(S.seat,N),rnd(14,26),'drink');if(Math.random()<.6)yield*at(N,any(S.free),rnd(8,14),'dance',{pre:N.hold=null});N.hold=null;}
  else if(use==='noodle')yield*sit(N,free(S.seat,N),rnd(14,20),'eat');
  else if(use==='dance')for(let i=0;i<2;i++)yield*at(N,any(S.free),rnd(9,15),'dance');
  else if(use==='arcade')for(let i=0;i<2;i++){yield*at(N,any(S.screen),rnd(7,12),'take');yield{wait:1.5,pose:Math.random()<.5?'cheer0':'laugh'};}
  else if(use==='gallery')for(let i=0;i<3;i++)yield*at(N,any(S.art),rnd(4,7),i%2?'think':'point');
  else if(use==='spa'){yield*at(N,any(S.wash),rnd(7,12),'wash');yield*sit(N,free(S.seat,N),rnd(10,18),'lounge');}
  else if(use==='grow')for(let i=0;i<3;i++)yield*at(N,any(S.plant),rnd(4,7),i%2?'look':'think');
  else if(use==='workshop')yield*at(N,any(S.free),6,'look');NCB.served=(NCB.served||0)+1;N.vis=null;}
/* something small at home */
function*potter(N,S,u){const L=[];if(S.plant.length)L.push(function*(){N.item=0;yield*at(N,any(S.plant),rnd(4,6),'serve');});if(S.win.length)L.push(function*(){yield*at(N,any(S.win),rnd(7,14),Math.random()<.25?'wave':'look');});if(S.seat.length)L.push(function*(){yield*sit(N,free(S.seat,N),rnd(12,22),Math.random()<.5?'lounge':'menu');});if(S.music.length)L.push(function*(){yield*at(N,any(S.music),1.4,'reach');yield*at(N,any(S.free),rnd(9,16),'dance');});if(S.mirror.length)L.push(function*(){yield*at(N,any(S.mirror),rnd(4,6),'hips');});if(S.art.length)L.push(function*(){yield*at(N,any(S.art),rnd(4,7),'think');});if(S.free.length)L.push(function*(){yield*at(N,any(S.free),rnd(4,9),Math.random()<.5?'sweep':'stand');});const f=any(L);if(f)yield*f();else yield{wait:4,pose:'stand'};}
/* where they leave the district and come back: the stop on the avenue, else the pavement */
NCB.stops=()=>[[-13,30.6],[30,31.5],[-33,-20],[33,4]];
function*away(N,h){const s=any(NCB.stops()),p=ncbP(s[0],s[1],.03),q={p,f:ncbFr(s[0],s[1]).z,at:null,loc:{id:null,x:s[0],z:s[1]}};yield{go:q};if(!N.lost)yield{wait:rnd(1.5,4),pose:'wait'};N.on=false;N.out=1;yield{until:()=>h==null?false:inH(h,h+3)};N.p.copy(p);N.on=true;N.out=0;N.C0=0;}
/* a tenant's life */
function*life(N){const c=N.c,r=rng(c.sd+99),wake=5.6+r()*3.4,early=r(),work=wake+1.6+r()*.8,home=15+r()*3.5,bed=21.4+r()*2.8;let first=1;N.wake=wake;
  for(;;){const u=unit(c.u),S=spots(u);if(!S||!S.door){N.on=false;yield{wait:2};continue;}
    if(first){first=0;const nw=N.fresh;N.fresh=0;if(nw){/* comes up the street with a suitcase */const s=any(NCB.stops());N.p.copy(ncbP(s[0],s[1],.03));N.on=true;N.item=6;yield{go:S.door};N.item=0;yield{wait:1.6,pose:'cheer0'};for(const g of['bed','cook','win'])if(S[g][0])yield*at(N,S[g][0],2.2,g==='win'?'look':'clap');}
      else if(inH(bed%24,wake)){const b=free(S.bed,N);N.p.copy((b||S.door).p);N.on=true;}else if(inH(work,home)&&early<.75){N.p.copy(S.door.p);N.on=true;yield*job(N,c,home);}else{N.p.copy((any(S.free)||S.door).p);N.on=true;}}
    if(N.home!==0&&ncbLoc(N.p).id!==u.lot){yield{go:S.door};if(N.lost>2){N.p.copy(S.door.p);N.lost=0;}}
    if(inH(bed%24,wake)){yield*sleep(N,S,wake);if(!NCB.moved){const w=any(S.wash);if(w)yield*at(N,w,rnd(4,6),'wash');const k=any(S.sink);if(k)yield*at(N,k,3,'wash');const s=any(S.cook);if(s)yield*at(N,s,rnd(5,8),'cook');yield*sit(N,free(S.seat,N),rnd(8,12),'eat');}continue;}
    if(inH(work%24,(home-1)%24)&&(early<.75||c.j)&&!N.dayoff){yield*job(N,c,home);N.dayoff=Math.random()<.15;continue;}
    if(inH(17.5,22.5)&&Math.random()<.34){const L=ncbUnits().filter(v=>v.ok&&v.use!=='home'&&v.use!=='hotel'&&v.s.b&&v.uid!==c.j);const v=any(L);if(v){yield*visit(N,v);continue;}if(Math.random()<.4){yield*stroll(N);continue;}}
    if(inH(18,21)&&!N.ate){N.ate=1;yield*at(N,any(S.cook),rnd(6,9),'stir');yield*sit(N,free(S.seat,N),rnd(9,14),'eat');continue;}if(NCP.hr<12)N.ate=0;
    yield*potter(N,S,u);}}
function*job(N,c,home){const v=c.j&&unit(c.j),S=v&&v.ok&&spots(v);if(!S||!S.door){yield*away(N,home);return;}yield{go:S.door};if(N.lost)return;while(!inH(home,home+4)){yield*serve(N,v,S);}}
/* the one behind the counter, or whoever works there */
function*serve(N,v,S){const t=S.till[0];if(v.use==='noodle'&&S.cook.length&&Math.random()<.6)yield*at(N,any(S.cook),rnd(6,10),Math.random()<.5?'stir':'flip');else if(v.use==='workshop'&&S.work.length)yield*at(N,any(S.work),rnd(7,12),'chop');else if(v.use==='dance')yield*at(N,any(S.free),rnd(8,12),'clap');else if(t)yield*at(N,t.back,rnd(8,14),['stand','wipe','count','serve'][Math.floor(Math.random()*4)]);else yield*at(N,any(S.shelf)||any(S.free),rnd(6,9),'put');if(Math.random()<.2)yield*at(N,any(S.free),rnd(4,6),'sweep');}
function*stroll(N){for(let i=0;i<2;i++){const b=any(NCB.walks||[]),x=b?b[0]:rnd(-8,14),z=b?b[1]:rnd(-14,8),s={p:ncbP(x,z,.03),f:N.f.clone(),at:null,loc:{id:null,x,z}};yield{go:s};if(N.lost)return;if(b&&b[2])yield*sit(N,b[2](),rnd(10,18),'lounge');else yield{wait:rnd(3,8),pose:any(['look','hips','photo','stand'])};}}
/* the owner of a business: comes in the morning (noon for a bar), stands there till night */
function*keeper(N){const o=()=>N.late?16:8.2,e=()=>N.late?2:20.5;let first=1;for(;;){const v=unit(N.uid),S=v&&spots(v);if(!v||!v.ok||!S||!S.door){N.on=false;yield{wait:2};continue;}
    if(!inH(o(),e())){if(!first){yield*away(N,o());continue;}N.on=false;N.out=1;yield{until:()=>inH(o(),e())};N.out=0;const s=any(NCB.stops());N.p.copy(ncbP(s[0],s[1],.03));N.on=true;}
    else if(first){N.p.copy((S.till[0]?.back||S.door).p);N.on=true;}first=0;if(ncbLoc(N.p).id!==v.lot){yield{go:S.door};if(N.lost>2){N.p.copy(S.door.p);N.lost=0;}}yield*serve(N,v,S);}}
/* guests from the rest of the city: come for a business, go again */
function*guest(N){const v=unit(N.uid);if(v&&v.ok){N.on=true;yield*visit(N,v);}yield*away(N,null);}
/* ================= who there is ================= */
function person(sd,o){const r=rng(sd),N=mine(()=>pplLook(pplNew({}),r));Object.assign(N,{sp:(1.2+r()*.3)*(N.spk||1),on:false,at:null},o);N.V=ncbV(N);
  /* city clothes: dark coats, one loud colour */const neon=[0x2fe0e8,0xff4fb0,0xffc83a,0x7dff6a,0xb07aff,0xff7a3a],c=N.cols=N.cols.slice(),n=pk(r,neon);if(r()<.62){c[1]=pk(r,[0x22243a,0x2a2030,0x1c2e38,0x38303c,0x402a4a]);c[7]=n;c[4]=r()<.5?n:0x1c1a26;if(r()<.4)N.str=0;if(r()<.35)N.hat=r()<.5?6:1;}else c[1]=n;if(r()<.25)c[3]=n;if(r()<.4)c[5]=n;return N;}
NCB.person=person;
function sync(){if(!NCB.scanned)return;const D=ncbS();D.cit=D.cit||{};const want=new Map();for(const id in D.cit)want.set('c'+id,D.cit[id]);for(const u of ncbUnits())if(u.s.b&&u.ok)want.set('b'+u.uid,u);
  for(const f of NCB.folk)f(want);/* others with a place of their own: want.set(key,{make:()=>person}) */
  for(const N of NCP.L.slice())if(N.key&&!want.has(N.key))N.gone=1;NCP.L=NCP.L.filter(N=>!N.gone);const have=new Set(NCP.L.map(N=>N.key));
  for(const[k,c]of want){if(have.has(k))continue;if(NCP.L.length>=100)break;if(c.make){const N=c.make();N.key=k;continue;}if(k[0]==='c'){const N=person(c.sd,{key:k,c,cid:k.slice(1),fresh:c.nw});delete c.nw;N.g=life(N);}else{const N=person(c.s.b.sd,{key:k,uid:c.uid,late:c.use==='bar',nm:c.s.b.nm});mine(()=>pplDress(N,{noodle:'cook',bar:'waiter',shop:'clerk',gallery:'ticket',arcade:'ticket',workshop:'keeper',hotel:'desk',dance:'vendor'}[c.use]||'clerk'));N.g=keeper(N);}}}
NCB.folk=[];NCB.potter=potter;NCB.stand=at;NCB.peopleSync=()=>{NCP.sy=1;};
ncbMoveIn=(u,o={})=>{const D=ncbS();D.cit=D.cit||{};D.nc=(D.nc||0)+1;const id='p'+D.nc,sd=o.sd||(D.nc*7919+(Date.now()&0xffff)),r=rng(sd);const W=Object.keys(NCB_WISH).filter(k=>!(k==='high'&&u.l===0)&&!(k==='low'&&u.l>0)),w=[];while(w.length<3){const k=pk(r,W);if(!w.includes(k)&&!(k==='high'&&w.includes('low')))w.push(k);}D.cit[id]={u:u.uid,nm:NCB.name(r),sd,w,j:0,m:60,nw:1};ncbSave();NCP.sy=1;return id;};
ncbMoveOut=id=>{const D=ncbS();if(!D.cit[id])return;delete D.cit[id];const N=NCP.L.find(N=>N.cid===id);if(N){N.key=null;N.cid=null;N.item=6;N.cmd=null;if(N.pit){N.pit=0;N.zz=0;const u=unit(N.c.u),S=u&&spots(u);if(S&&S.door)N.p.copy(S.door.p);}N.g=function*(){yield*away(N,null);}();setTimeout(()=>{N.gone=1;NCP.L=NCP.L.filter(q=>q!==N);},90000);}ncbSave();};
ncbWishOk=(c,k)=>{const u=unit(c.u);return!!u&&!!NCB_WISH[k]&&!!NCB_WISH[k].f(u);};
/* 0..100: the home, the wishes, and what the district offers (NCB.serv 0..1, 13c6) */
ncbMood=c=>{const u=unit(c.u);if(!u)return 30;let m=16+u.q*.42+c.w.reduce((a,k)=>a+(ncbWishOk(c,k)?7:0),0)+(NCB.serv?NCB.serv():.5)*24-(1-u.p.calm)*18;if(!u.ok)m-=30;const n=Object.values(ncbS().cit).filter(q=>q.u===c.u).length;if(n>u.cap)m-=15;return Math.max(0,Math.min(100,Math.round(m)));};
/* ================= every frame ================= */
NCB.enters.push(on=>{if(!on){NCP.on=false;if(NCP.root)NCP.root.visible=false;}else{NCP.L=[];NCP.sy=1;NCP.on=true;}});
NCB.reads.push(()=>{NCP.sy=1;});NCB.waysNew.push(()=>{NCP.sy=1;});
let doorT=0;
function doors(){/* open for whoever comes near */const me=fp&&!fp.inRocket?_b.copy(fp.p).multiplyScalar(R+fp.y):null,W=NCP.L.filter(N=>N.on&&N.cmd&&N.cmd.go);for(const O of NCB.map.values())for(const r of O.rooms)for(const q of r.doors){const k=q.k;if(q.to>=0&&q.to<r.id)continue;const D=doorInfo(k);if(!D||!D.def||D.def.open)continue;let n=null,nd=9;for(const N of W){const d=N.p.distanceTo(D.p);if(d<nd){nd=d;n=N;}}const mineD=NCP.dr.has(k);if(!mineD&&nd>1.6)continue;const o=doorObj(k);if(!o)continue;const far=!me||me.distanceTo(D.p)>9;
    if(!openDoors.has(k)&&nd<1.15+(D.def.slow?1:0)){RSL.mute=far;try{toggleDoor(o,D.p.clone().sub(n.p));}finally{RSL.mute=0;}NCP.dr.add(k);}else if(mineD&&nd>1.7&&!(me&&me.distanceTo(D.p)<1.5)){NCP.dr.delete(k);if(openDoors.has(k)&&!doorAuto.has(k)){RSL.mute=far;try{toggleDoor(o);}finally{RSL.mute=0;}}}}}
NCP.dr=new Set();
NCP.step=(dt,t)=>{mine(()=>pplAll(dt,t));};
NCB.ticks.push((dt,near)=>{if((NCP.hT-=dt)<=0){NCP.hT=.5;NCP.hr=localHour(NCB_C);}if(!NCB.sg)return;
  if(!NCP.root){if(!pplMats)return;NCP.root=new THREE.Group();ncbG().add(NCP.root);mine(()=>pplInit(PPL.root));}
  NCP.root.visible=true;if(NCP.sy&&NCB.scanned){NCP.sy=0;sync();}if(NCP.L.length===0){mine(()=>pplDraw(dt,NCB.t));return;}
  NCP.step(Math.min(dt,.1),NCB.t);if(NCP.L.some(N=>N.gone))NCP.L=NCP.L.filter(N=>!N.gone);
  if((doorT-=dt)<=0){doorT=.12;doors();}mine(()=>pplDraw(dt,NCB.t));});
/* ================= talking ================= */
let lastN=null;const me=()=>_b.copy(fp.p).multiplyScalar(R+fp.y);
const nearest=()=>{let b=null,d=2.6;const p=me();for(const N of NCP.L){if(!N.on||!N.key)continue;const q=N.p.distanceTo(p);if(q<d){d=q;b=N;}}return b;};
NCB.use.push({k:'talk',pri:.4,p:()=>{lastN=nearest();return lastN&&lastN.p;},r:2.6,on:()=>NCP.L.length>0,t:()=>lastN.c?lastN.c.nm:lastN.nm||'Visitor',s:()=>lastN.zz?'Sleeping':lastN.act?lastN.act():'Talk',f:()=>{if(!lastN.zz)ncbTalk(lastN);}});
const HI=['Hello, boss of the bricks!','Mind the paint. Which paint? All of it.','Nice boots. Do they climb scaffolding?','You build, I live. Fair deal.'];
ncbTalk=N=>{const say=(id,nm,L,A,o)=>{if(typeof PW!=='undefined'&&PW.say)PW.say(id,nm,L,A,o);else if(typeof bolSay==='function')toast(`${nm}: ${L.join(' ')}`,true,5000);};const h0=N.look3;N.look3=me().clone().addScaledVector(fp.p,1.3);setTimeout(()=>{N.look3=h0||null;},6000);N.open=NCB.t+3.5;
  const pit=.85+((N.c?N.c.sd:N.i)%50)/70;if(N.say){N.say();}else if(N.c){const c=N.c,no=c.w.filter(k=>!ncbWishOk(c,k)),u=unit(c.u);const L=u&&!u.ok&&u.miss.length?[`My home needs ${u.miss[0]}.`]:no.length?[NCB_WISH[no[0]].s]:[c.m>80?'I would not move out if you carried me.':'Everything I asked for. Suspicious!'];say('ncb'+N.cid,c.nm,L,null,{pitch:pit});}
  else if(N.uid&&N.key){const v=unit(N.uid);say('ncb'+N.uid,N.nm,[v&&v.q<45?'A bit more here to look at and I would never close.':'Business is good. I only count it twice.'],null,{pitch:pit});}else say('ncbv','Visitor',[HI[N.i%HI.length]],null,{pitch:pit});};
NCB.guest=u=>{if(NCP.L.length>=100)return;const s=any(NCB.stops()),N=person((Math.random()*1e9)|0,{uid:u.uid,vs:1});N.p.copy(ncbP(s[0],s[1],.03));N.on=true;N.g=guest(N);};
}
