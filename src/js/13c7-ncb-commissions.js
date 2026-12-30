/* ---------- commissions and the contest (13c7) ----------
   A commission is a contract of the planet kit's board (12zw): NCB_COM lists the clients' wishes; make() writes plain data only: {who, sd, sz [w,h], sh shell style or 0, rq [[kind, a, b]], bud the most they pay for, lot}.
   Taking it lends you a free lot of the city (state.lots[k].owner 'you', .com = the contract's id; its FOR SALE sign is put away in .sg). NCB_RQ[kind] = {t: words for it, f(O, lot, a, b) → [have, need]}: the same list is shown and measured.
   All ticked: talk to the client on the pavement. He pays what the building is worth (up to bud) and his fee; it stays, owner 'client', its people in it (at most COM_MAX; the oldest become a blueprint-less empty lot again).
   Giving up: things go to your storage, the advance goes back. Small jobs (no lot) count what happens in the district (PW.count keys: moved, wish, rent, cut, grant).
   The contest: NCB_JUDGE three tastes over u.p, a theme, three neighbours; D.ct = {th, sd, n won}. */
const NCB_WSN={wood:'wood',stone:'stone or brick',mod:'modern',metal:'metal',toon:'cartoon'};
/* how much of the outside a test holds for, in % */
const ncbSkin=(O,ok)=>{let n=0,h=0;for(const r of O.rooms)for(const k of r.ex){const w=state.walls[k];if(!w)continue;n++;if(ok(wlNow(w.style)))h++;}return[n?Math.round(h/n*100):0,60,'%'];};
/* the things that come in a style of that name (and aren't locked) */
const ncbSty=n=>{const o=[];for(const D of Object.values(ITEM_BY)){const S=D.sty;if(!S||D.hide||!avail(D)||D.cat!=='home'||D.id==='painting'||PNT.ids.includes(D.id))continue;const s=S.styles.find(q=>q.name===n);if(s&&(!s.from||been(s.from)))o.push(D);}return o;};
var ncbLotValue=lot=>{let v=0;for(const k of['walls','items','floors'])for(const r of Object.values(state[k]))if(r.lot===lot&&!r.bp)v+=k==='floors'?(FLOOR_BY[r.style]?.price||0):priceOf(k,k==='walls'?{...r,style:wlNow(r.style)}:r);for(const[k,q]of Object.entries(state.doors))if(k.startsWith(lot+'|'))v+=DOOR_BY[q.type]?.price||0;for(const[k,q]of Object.entries(state.windows||{}))if(k.startsWith(lot+'|'))v+=WIN_BY[q.type]?.price||0;return v;};
const NCB_RQ={
 room:{t:(a)=>`${a} room${a>1?'s':''} with a door`,f:(O,l,a)=>[O.rooms.filter(r=>r.doors.length).length,a]},
 use:{t:(a,b)=>(b>1?b+' × ':'')+NCB_USE[a].n,f:(O,l,a,b=1)=>[O.units.filter(u=>u.ok&&u.use===a).length,b]},
 q:{t:a=>`Quality ${a}`,f:(O,l,a)=>[O.units.reduce((m,u)=>Math.max(m,u.q),0),a]},
 bed:{t:a=>`${a} bed${a>1?'s':''}`,f:(O,l,a)=>[O.units.reduce((m,u)=>m+u.beds,0),a]},
 lv:{t:a=>`${a} storeys`,f:(O,l,a)=>[new Set(O.rooms.map(r=>r.l)).size,a]},
 win:{t:a=>`${a} windows`,f:(O,l,a)=>[O.rooms.reduce((m,r)=>m+r.win.length,0),a]},
 front:{t:a=>`Outside: ${WALL_BY[a]?.name||a}`,f:(O,l,a)=>ncbSkin(O,s=>s===wlNow(a))},
 wset:{t:a=>`Outside: ${NCB_WSN[a]}`,f:(O,l,a)=>ncbSkin(O,s=>WALL_BY[s]&&wallSetOf(WALL_BY[s])===a)},
 curve:{t:a=>`${a} curved wall${a>1?'s':''}`,f:(O,l,a)=>{const S=new Set();for(const r of O.rooms)for(const k of r.ex){const w=state.walls[k];if(w&&w.d===4)S.add((w.l||0)+w.cg);}return[S.size,a];}},
 roof:{t:a=>`Roof: ${ROOF_BY[a]?.name.toLowerCase()}`,f:(O,l,a)=>[Object.values(state.items).some(r=>r.lot===l&&r.type==='roof'&&r.shape===a)?1:0,1]},
 rmat:{t:a=>`Roof: ${ROOF_MBY[a]?.name.toLowerCase()}`,f:(O,l,a)=>[Object.values(state.items).some(r=>r.lot===l&&r.type==='roof'&&r.mat===a)?1:0,1]},
 fl:{t:(a,b)=>`${b} tiles of ${FLOOR_BY[a]?.name.toLowerCase()}`,f:(O,l,a,b)=>{let n=0;for(const r of O.rooms)for(const t of r.tiles)if(state.floors[fk(l,t%O.w,(t/O.w)|0,r.l)]?.style===a)n++;return[n,b];}},
 wt:{t:(a,b)=>`${b} × ${WIN_BY[a]?.name.toLowerCase()}`,f:(O,l,a,b)=>[O.rooms.reduce((m,r)=>m+r.win.filter(q=>state.windows[q[0]]?.type===a).length,0),b]},
 door:{t:a=>`Front door: ${DOOR_BY[a]?.name.toLowerCase()}`,f:(O,l,a)=>[O.units.some(u=>u.front&&state.doors[u.front.k]?.type===a)?1:0,1]},
 sty:{t:(a,b)=>`${b} things in style ${a}`,w:a=>ncbSty(a).slice(0,4).map(D=>D.name.toLowerCase()).join(', '),f:(O,l,a,b)=>{let n=0;for(const u of O.units)for(const[,r,D]of u.I)if(D.sty&&D.sty.by[styLook(D,r).s]?.name===a)n++;return[n,b];}},
 terr:{t:a=>`Roof terrace, ${a} tiles`,f:(O,l,a)=>[O.terr,a]},
 plant:{t:a=>`${a} plants`,f:(O,l,a)=>[Object.values(state.items).filter(r=>r.lot===l&&ncbIs(r.type,'plant')).length,a]},
 art:{t:a=>`${a} works of art`,f:(O,l,a)=>[O.units.reduce((m,u)=>m+NCB.cnt(u,'art'),0),a]},
 seat:{t:a=>`${a} seats`,f:(O,l,a)=>[O.units.reduce((m,u)=>m+NCB.cnt(u,'seat'),0),a]},
 com:{t:a=>`Comfort ${a}`,f:(O,l,a)=>[Math.round(100*O.units.reduce((m,u)=>Math.max(m,u.p.comfort),0)),a]},
 bea:{t:a=>`Beauty ${a}`,f:(O,l,a)=>[Math.round(100*O.units.reduce((m,u)=>Math.max(m,u.p.beauty),0)),a]},
 lit:{t:a=>`Light ${a}`,f:(O,l,a)=>[Math.round(100*O.units.reduce((m,u)=>Math.max(m,u.p.light),0)),a]},
 tile:{t:a=>`${a} tiles of rooms`,f:(O,l,a)=>[Math.floor(O.rooms.reduce((m,r)=>m+r.n,0)),a]},
 small:{t:a=>`No more than ${a} tiles`,f:(O,l,a)=>{const n=Math.ceil(O.rooms.reduce((m,r)=>m+r.n,0));return[n>0&&n<=a?1:0,1,n+' / '+a];}},
 max:{t:a=>`Under ₵${fmt(a)}`,f:(O,l,a)=>{const v=ncbLotValue(l);return[v>0&&v<=a?1:0,1,'₵'+fmt(v)];}}};
/* what a client likes besides: n tastes picked with r() at rank k; no two of a kind, none that fights with what he asks for anyway */
function ncbTaste(q,rq,k,r){const has=x=>rq.some(e=>e[0]===x),pick=L=>L[Math.floor(r()*L.length)],max=has('max'),walls=WALLS.filter(x=>x.wl&&!x.fence&&avail(x)&&wlNow(x.id)===x.id),T=[];
  /* the very first one asks for nothing special; a house that stands already keeps its walls and roof */if(k<2&&!(ncbS().com||[]).length)return[];
  if(!q.sh&&!has('front')&&!has('wset')){T.push(()=>['front',pick(walls).id]);T.push(()=>['wset',pick(Object.keys(NCB_WSN))]);}
  if(k>1&&!q.sh&&!has('roof')&&!has('rmat')&&!has('terr'))T.push(()=>['roof',pick(k<4?['hip','gambrel','shed','flat','barrel']:['hip','gambrel','mansard','pagoda','barrel','dome','flat','saltbox'])]);
  if(!q.sh&&!has('terr')&&!has('rmat')&&!has('roof'))T.push(()=>['rmat',pick(ROOF_MATS.filter(m=>m.id!=='scale')).id]);
  if(k>2&&!q.sh&&!has('curve')&&!has('small'))T.push(()=>['curve',k>5?2:1]);
  if(!max){T.push(()=>['wt',pick(['porthole','archwin','cottagewin','tallwin','picturewin','neonwin','ringwin']),2]);T.push(()=>['door',pick(['dround','dplast2','cottagedoor','dutchdoor','darched','ddeco','doval','dvert','dshop'])]);if(k>1)T.push(()=>['fl',pick(['fcheck','fherr','fterp','fencfl','fzelg','terra','fvict','fmcheck','ftartan','fpennyc','fbauh','fcherry']),k>4?12:8]);}
  if(!max&&!['shop','gallery','arcade'].includes(rq[0][1])){const C={};for(const D of Object.values(ITEM_BY))if(D.sty&&D.cat==='home'&&!D.hide&&avail(D)&&D.id!=='painting'&&!PNT.ids.includes(D.id))for(const n of new Set(D.sty.styles.filter(x=>!x.from||been(x.from)).map(x=>x.name)))C[n]=(C[n]||0)+1;const L=Object.keys(C).filter(n=>C[n]>=3&&/* names that say something by themselves */['Farmhouse','Fifties','Diner','Log cabin','Victorian','Restaurant','Stained glass','Spiral','Neon','Cast iron','Glass'].includes(n)).sort();if(L.length)T.push(()=>['sty',pick(L),2]);}
  const n=Math.min(T.length,k<2?1:k<4?(r()<.5?1:2):k<7?2:3),o=[],kinds={front:'w',wset:'w',roof:'r',rmat:'r'},seen=new Set();while(o.length<n&&T.length){const e=T.splice(Math.floor(r()*T.length),1)[0]();const g=kinds[e[0]]||e[0];if(seen.has(g))continue;seen.add(g);o.push(e);}return o;}
/* one a row: r..to ranks, m minutes it takes, sz the lot, sh = the walls stand already (a shell of that style), rq(rank, rnd) */
const NCB_COM=[
 {id:'nest',r:1,to:4,who:'Dot Buttons',t:'A first flat',m:5,sz:[4,4],sh:'tudor',bud:1700,say:'Four walls and an echo. Make it a home?',rq:()=>[['use','home'],['com',30]]},
 {id:'shopfit',r:1,to:5,who:'Gus Gasket',t:'A corner shop',m:5,sz:[4,4],sh:'tudor',bud:900,say:'I have three hundred teapots and nowhere to put one.',rq:k=>[['use','shop'],['lit',50]].concat(k>2?[['bea',35]]:[])},
 {id:'noodle',r:1,to:6,who:'Yuki Noodle',t:'A noodle bar',m:6,sz:[4,5],sh:'tudor',bud:1300,say:'The soup is ready. The room is not.',rq:k=>[['use','noodle'],['seat',4+k]]},
 {id:'tiny',r:2,to:7,who:'Pim Dimple',t:'The smallest house',m:8,sz:[4,4],bud:2200,say:'I own one spoon. It should not be far to the spoon.',rq:()=>[['use','home'],['small',9],['win',2],['max',2200]]},
 {id:'gall',r:2,to:8,who:'Coco Quill',t:'A gallery',m:8,sz:[5,6],bud:6200,say:'My paintings lean on each other. They are not even friends.',rq:k=>[['use','gallery'],['art',4+k],['lit',60]]},
 {id:'garden',r:3,to:10,who:'Pearl Moss',t:'A garden on the roof',m:12,sz:[5,5],bud:5200,say:'Down here my beans get neon burn.',rq:k=>[['use','home'],['terr',6+k],['plant',5+k]]},
 {id:'arcade',r:3,to:9,who:'Ozzy Pixel',t:'An arcade',m:10,sz:[6,7],bud:6000,say:'It must glow so hard that the moon complains.',rq:(k,r)=>[['use','arcade'],['front',r()<.5?'chrome':'magenta'],['tile',16+k*2]]},
 {id:'bar',r:3,to:10,who:'Lola Static',t:'A bar with a view',m:12,sz:[5,6],bud:6500,say:'Upstairs, please. My guests fall down by themselves.',rq:k=>[['use','bar'],['lv',2],['seat',6+k]]},
 {id:'robot',r:4,to:10,who:'Unit Bolt',t:'A villa for a robot',m:14,sz:[7,7],bud:8000,say:'BEEP. I require a bath. For reasons.',rq:k=>[['use','home'],['front','chrome'],['room',5],['com',55],['max',8000+k*600]]},
 {id:'caps',r:4,to:10,who:'Rufus Fizz',t:'A capsule hotel',m:14,sz:[6,8],bud:9000,say:'People are mostly asleep. That is my whole idea.',rq:k=>[['use','hotel'],['bed',6+k],['lit',55]]},
 {id:'glass',r:5,to:10,who:'Nova Vega',t:'The glass house',m:15,sz:[7,8],bud:12000,say:'I have nothing to hide. Come and check.',rq:()=>[['use','home'],['front','glass'],['bea',65],['plant',6]]},
 {id:'twins',r:5,to:10,who:'Bea and Bix Tumble',t:'Two flats, one roof',m:15,sz:[8,8],bud:12000,say:'We love each other. Through a wall.',rq:k=>[['use','home',2],['room',6],['q',50+k]]},
 {id:'dance',r:6,to:10,who:'Tito Wick',t:'A school of tap',m:16,sz:[8,9],bud:15000,say:'The floor must survive forty feet.',rq:()=>[['use','dance'],['use','bar'],['lv',2],['win',10]]},
 {id:'tower',r:7,to:10,who:'Wanda Zapp',t:'A tower of flats',m:22,sz:[7,7],bud:24000,say:'Four floors. I hate everybody equally.',rq:k=>[['lv',4],['use','home',4],['front',k%2?'chrome':'glass'],['win',12]]},
 {id:'round',r:2,to:7,who:'Ivo Plinth',t:'A house without corners',m:9,sz:[6,6],bud:3600,say:'I bump into corners. They never say sorry.',rq:k=>[['use','home'],['curve',k>4?3:2],['win',2]]},
 {id:'above',r:3,to:8,who:'Nell Thimble',t:'Shop below, flat above',m:13,sz:[5,6],bud:7000,say:'I want to walk to work in my slippers. Downstairs.',rq:()=>[['use','shop'],['use','home'],['lv',2]]},
 {id:'fern',r:3,to:9,who:'Fern Dapple',t:'A greenhouse',m:10,sz:[5,6],bud:5200,say:'My ferns need light. I need them to stop asking.',rq:k=>[['use','grow'],['front','wcurt'],['plant',8+k],['rmat','glass']]},
 {id:'spa',r:4,to:10,who:'Olga Suds',t:'A bath house',m:12,sz:[6,7],bud:8500,say:'Hot water, loud ducks. In that order.',rq:k=>[['use','spa'],['wset','stone'],['seat',4+k],['bea',40]]},
 {id:'witch',r:5,to:10,who:'Morga Peck',t:'A house with a pointed hat',m:14,sz:[6,7],bud:10500,say:'The roof should look like me. Only happier.',rq:()=>[['use','home'],['roof','witch'],['wset','toon'],['curve',1],['com',50]]},
 {id:'castle',r:6,to:10,who:'Sir Basil Brisket',t:'A very small castle',m:18,sz:[8,8],bud:17000,say:'A knight without a castle is a man in a pan.',rq:()=>[['use','home'],['front','wcast'],['roof','cone'],['room',5],['q',60]]},
 {id:'row',r:6,to:10,who:'Miss Ledger',t:'Three doors on one street',m:18,sz:[8,8],bud:18000,say:'One landlord, three rents. It rhymes in my head.',rq:()=>[['use','shop'],['use','noodle'],['use','gallery'],['win',6]]},
 {id:'cloud',r:7,to:10,who:'DJ Cumulus',t:'A club in the clouds',m:22,sz:[7,8],bud:26000,say:'Third floor or higher. My beats are allergic to dust.',rq:k=>[['use','bar'],['use','dance'],['lv',3],['front','wclou'],['terr',8]]},
 {id:'palace',r:8,to:10,who:'Enzo Lumen',t:'The grand hotel',m:28,sz:[10,10],bud:42000,say:'I want guests to get lost and pay for the extra night.',rq:()=>[['use','hotel'],['use','bar'],['use','noodle'],['bed',14],['terr',12],['q',70]]},
 {id:'block',r:9,to:10,who:'Mayor Bella Bolt',t:'A whole block',m:36,sz:[10,10],bud:60000,say:'I promised the city a miracle. How is Thursday?',rq:()=>[['lv',4],['use','home',6],['use','shop'],['use','spa'],['win',20],['q',65]]}],NCB_CB={};for(const c of NCB_COM)NCB_CB[c.id]=c;
var ncbSites=()=>{try{return PW.active('store').filter(c=>c.lot&&state.lots[c.lot]);}catch(e){return[];}},ncbReqs,ncbHand,ncbShell,ncbContest;
{
PW.IC.house='<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M6 14v13h20V14" fill="#fff"/><path d="M3 16L16 4.500 29 16z" fill="#ff8a72"/><path d="M13 27v-8h6v8" fill="#d9a35c"/></g></svg>';
const COM_MAX=16,D=()=>ncbS(),pk=(r,L)=>L[Math.floor(r()*L.length)];
/* ---- a free lot of the city, as near as there is ---- */
const free=(w,h)=>{let b=null,bd=1e9;for(const[k,L]of Object.entries(state.lots)){if(L.owner||L.com||!(L.w>=w&&L.h>=h||L.w>=h&&L.h>=w))continue;const c=new V3(...L.c).normalize(),d=Math.acos(Math.min(1,c.dot(NCB_C)))*NCB_R+(L.w*L.h-w*h)*1.2;if(d<bd){bd=d;b=k;}}return b;};
const quiet=f=>{storeBypass=true;try{f();rebuild();commit();}finally{storeBypass=false;dnaNoUndo();storeLen=0;}NCB.dirty=1;};NCB.quiet=quiet;
/* bare walls, a floor, a door, two windows and a roof on a lot */
ncbShell=(lot,style)=>{style=wlNow(style);/* what it will be drawn and paid as */const L=state.lots[lot],w=Math.min(6,L.w),h=Math.min(5,L.h)-1,W=(i,j,d)=>{state.walls[wk(lot,i,j,d,0)]={lot,i,j,d,l:0,style,fr:1};};for(let i=0;i<w;i++){W(i,0,0);W(i,h,0);}for(let j=0;j<h;j++){W(0,j,1);W(w,j,1);}for(let i=0;i<w;i++)for(let j=0;j<h;j++)state.floors[fk(lot,i,j,0)]={lot,i,j,l:0,style:'oak'};
  const m=Math.floor(w/2);state.doors[wk(lot,m,h,0,0)]={type:'plankdoor'};for(const[i,j,d]of[[m?m-1:1,h,0],[0,Math.floor(h/2),1]])state.windows[wk(lot,i,j,d,0)]={type:'widewin'};
  const r={type:'roof',lot,l:1,gx:w/2,gy:h/2,rot:w>=h?1:0,rw:w>=h?h:w,rd:w>=h?w:h,shape:'gable',mat:'scale',i:Math.floor(w/2),j:Math.floor(h/2)},q=roofDims(r);r.ht=q.ht;r.cv=q.cv;r.ov=q.ov;state.items[itemKeyFor(r)]=r;};
const start=c=>{if(!storeHere())return;const k=free(c.sz[0],c.sz[1]);if(!k){c.lot='-';toast('No lot free for this one');return;}const q=NCB_CB[c.k];c.lot=k;c.nv=2;c.adv=Math.round(q.bud*.6/50)*50;quiet(()=>{const L=state.lots[k];L.owner='you';L.com=c.id;for(const[ik,it]of Object.entries(state.items))if(it.type==='csale'&&it.sale===k){L.sg=it;delete state.items[ik];}if(c.sh)ncbShell(k,c.sh);c.v0=ncbLotValue(k);});ncbPay(c.adv);ncbSfx('stamp');setTimeout(()=>{NCB.photo&&NCB.photo(k,'b'+c.id);},900);toast(`${c.t}: ₵${fmt(c.adv)} for materials`,true,4500);};
const clear=(k,stow)=>{for(const kind of['walls','floors','doors','windows'])for(const q of Object.keys(state[kind]||{}))if(q.startsWith(k+'|'))delete state[kind][q];for(const[q,r]of Object.entries(state.items))if(r.lot===k){if(stow&&r.type!=='roof'&&!r.bp)stash(r.type,1,r);delete state.items[q];}for(const id of Object.keys(D().u))if(D().u[id].lot===k)delete D().u[id];};
const back=(k,stow)=>quiet(()=>{const L=state.lots[k];clear(k,stow);delete L.owner;delete L.com;if(L.sg){state.items[itemKeyFor(L.sg)]=L.sg;delete L.sg;}});
const fail=c=>{if(!c.lot||!state.lots[c.lot]||!storeHere())return;back(c.lot,1);if(!crFree())ncbPay(-Math.min(c.adv||0,Math.max(0,Math.floor(state.credits))));};
/* ---- the list, ticked off ---- */
/* what the room nearest to that use still lacks, in words */const ncbLack=(O,a)=>{const U=NCB_USE[a];let b=null;for(const u of O.units){if(u.ok&&u.use===a)continue;const L=U.core.filter(([g,n])=>NCB.cnt(u,g)<n).map(([g,n,t])=>{/* some are there already: say how many */const h=NCB.cnt(u,g);return h?t.replace(/^\d+ /,'')+` ${h} / ${n}`:t;});if(U.min&&u.n<U.min)L.push(U.min+' tiles of room');if(!u.front)L.push('a door');if(u.cov<.75)L.push('a roof');if(!u.lamps)L.push('a lamp');if(!b||L.length<b.length)b=L;}return(b?b.length?b:['a room of its own']:['closed walls all round']).join(', ');};
/* where the best one still falls short: its two weakest parts */const PN={size:'room',comfort:'comfort',beauty:'beauty',light:'light',view:'windows',calm:'quiet',kit:'fittings'},WGT={size:18,comfort:20,beauty:24,light:12,view:7,calm:6,kit:14};NCB.weak=(u,n=2)=>Object.keys(PN).map(k=>[PN[k],(1-u.p[k])*WGT[k]]).filter(e=>e[1]>2).sort((a,b)=>b[1]-a[1]).slice(0,n).map(e=>e[0]).join(', ');const best=O=>O.units.reduce((m,u)=>!m||u.q>m.q?u:m,null);
ncbReqs=c=>{const O=c.lot&&ncbInfo(c.lot);return c.rq.map(([k,a,b])=>{let q=[0,1];if(O)try{q=NCB_RQ[k].f(O,c.lot,a,b);}catch(e){}return{t:NCB_RQ[k].t(a,b),h:q[0],n:q[1],x:q[2],ok:q[0]>=q[1],w:q[0]>=q[1]?'':k==='use'?O?ncbLack(O,a):'':k==='q'?O&&best(O)?NCB.weak(best(O)):'':NCB_RQ[k].w?NCB_RQ[k].w(a,b):''};});};
const prog=c=>{if(!c.lot||c.lot==='-')return[0,c.rq.length+1];const L=ncbReqs(c);return[L.filter(q=>q.ok).length+(c.ho?1:0),L.length+1];};
/* handing over: the client pays, moves in; the building stays */
ncbHand=c=>{const L=ncbReqs(c);if(!L.every(q=>q.ok)||c.ho)return false;let gv=0;for(const t in state.ncb?.fr||{})gv+=ncbGone(t)*((ITEM_BY[t]||DOOR_BY[t]||WIN_BY[t])?.price||0);/* things you were given aren't paid for *//* what the materials cost, less what he had in advance: what you didn't spend goes back to him */let v=Math.round((Math.min(NCB_CB[c.k].bud,Math.max(0,ncbLotValue(c.lot)-(c.v0||0)-gv))-(c.adv||0))/10)*10;if(c.nv!==2&&v<0)v=0;/* taken before materials went back, or with the house valued by its old walls */c.ho=1;c.pay.cr+=v;if(v<0)toast(`Unspent materials: −₵${fmt(-v)}`,true,4500);const O=ncbInfo(c.lot),q=O?O.units.reduce((m,u)=>Math.max(m,u.q),0):0;
  /* the better, the more: up to a quarter more */const k=1+Math.max(0,Math.min(.25,(q-45)/160)),fee=Math.round(c.fee*(k-1)/10)*10;c.pay.cr+=fee;if(c.pay.cr<0){if(!crFree())ncbPay(Math.max(c.pay.cr,-Math.max(0,Math.floor(state.credits))));c.pay.cr=0;}c.st5=Math.max(1,Math.min(5,Math.round(q/18)));
  const S=D(),lot=c.lot;NCB.photo&&NCB.photo(lot,'a'+c.id,c.t);const LT=state.lots[lot];S.com=S.com||[];S.com.push({l:lot,k:c.k,n:c.who,sd:c.sd,q});quiet(()=>{LT.owner='client';delete LT.com;});
  while(S.com.length>COM_MAX){const o=S.com.shift();if(state.lots[o.l])back(o.l,0);}PW.found('store','c_'+c.k);PW.count('store','hand',1);ncbSave();NCB.fanfare&&NCB.fanfare(lot);return true;};
const T=NCB_COM.map(q=>({id:q.id,r:q.r,to:q.to,w:q.r>=3?1.4:1,on:()=>storeHere()&&!!free(...q.sz)&&!(ncbRank()>1&&(D().com||[]).slice(-3).some(o=>o.k===q.id))/* not the same again */&&ncbSites().length<2&&!(ncbRank()===1&&PW.n('store','moved')<1),make:(r,k)=>{const rq=q.rq(k,r),tk=ncbTaste(q,rq,k,r),f=PW.fair('store',q.m*.9+tk.length*.5);return{t:q.t,ic:q.ic||NCB_CI(q),k:q.id,who:q.who,sd:Math.floor(r()*1e9),sz:q.sz,sh:q.sh||0,rq:rq.concat(tk),fee:f.cr,pay:{cr:f.cr,pts:Math.round(f.pts*1.25)}};},start,fail,prog,end:c=>{ncbSfx('clap');}}));
function NCB_CI(q){return{home:'house',shop:'crate'}[q.id]||'hammer';}
/* small jobs in the district */
const J=(id,r,to,t,ic,key,n,m,on)=>({id,r,to,/* at most two small jobs on the board: the rest is for clients */on:S=>storeHere()&&S.k.b.off.filter(c=>c.key).length<2&&(!on||on(S)),make:(R,k)=>{const q=typeof n==='function'?n(k,R):n;return{t:t(q),ic,key,n:q,pay:PW.fair('store',m)};}});
T.push(J('j_move',1,10,n=>n>1?`${n} people move in`:'Somebody moves in','house','moved',(k,r)=>k<3?1:2+Math.floor(r()*2),5),J('j_wish',1,10,n=>`Grant ${n} wish${n>1?'es':''}`,'star','wish',(k,r)=>1+Math.floor(k/3)+Math.floor(r()*2),4,()=>ncbPop()>0),J('j_rent',1,10,n=>`Collect ₵${fmt(n)} of rent`,'coin','rent',(k,r)=>Math.round(120*Math.pow(1.75,k-1)/10)*10,3,()=>ncbPop()>0),J('j_cut',2,10,n=>`${n>1?n+' grand openings':'A grand opening'}`,'medal','cut',(k,r)=>k>5?2:1,7),J('j_grant',2,10,n=>`Build for ₵${fmt(n)}`,'hammer','grant',(k)=>Math.round(700*Math.pow(1.55,k-1)/100)*100,6));
PW.def('store',{board:{who:'City hall',slots:5,take:3,tpl:T}});
/* ---- the clients: on the pavement while you build, inside afterwards ---- */
const side=k=>{const F=LF.get(k);return F?{p:lp(F,F.w/2+.9,F.h+.55,0),f:F.ez.clone().negate(),F}:null;};
NCB.folk.push(want=>{const cp=camera.position,near=k=>{const F=LF.get(k);return F&&F.c.clone().multiplyScalar(R).distanceTo(cp)<75;};
  for(const c of ncbSites())if(near(c.lot))want.set('k'+c.id,{make:()=>{const N=NCB.person(c.sd,{nm:c.who}),s=side(c.lot),g=s.p.clone().normalize();N.p.copy(g).multiplyScalar(R+Math.max(0,groundH(g)));N.f.copy(s.f);N.on=true;N.hat=c.sd%3?11:7;N.act=()=>ncbReqs(c).every(q=>q.ok)?'Hand it over':'Talk';
     N.say=()=>{const L=ncbReqs(c),no=L.filter(q=>!q.ok);if(no.length)PW.say('com'+c.id,c.who,[NCB_CB[c.k].say,`Still missing: ${no.slice(0,3).map(q=>q.t.toLowerCase()).join(', ')}.`],null,{pitch:.9+c.sd%40/90});else PW.say('com'+c.id,c.who,['Oh. Oh! Is that mine?'],[['Hand it over',()=>{N.cmd=null;N.g=function*(){for(;;)yield{wait:4,pose:'cheer0'};}();ncbHand(c);}],['Not yet',()=>{}]],{pitch:.9+c.sd%40/90});};
     N.g=function*(){for(;;){yield{wait:3+Math.random()*4,pose:['hips','look','think','cross'][Math.floor(Math.random()*4)]};}}();return N;}});
  for(const c of D().com||[])if(near(c.l)&&NCB.ways&&NCB.ways.has(c.l))want.set('r'+c.l,{make:()=>{const N=NCB.person(c.sd,{nm:c.n});N.say=()=>PW.say('res'+c.l,c.n,[c.q>70?'I show it to people who did not ask.':'I have moved the chair four times. It is perfect.'],null,{pitch:.9+c.sd%40/90});N.g=function*(){let a=1;for(;;){const O=ncbInfo(c.l),u=O&&O.units[0],S=u&&NCB.spots(u);if(!S||!S.door){N.on=false;yield{wait:2};continue;}if(a){a=0;N.p.copy(S.door.p);}N.on=true;yield*NCB.potter(N,S,u);}}();return N;}});});
let nT=0;NCB.ticks.push(dt=>{if((nT-=dt)<0){nT=2;NCP.sy=1;}});NCB.farUse=1;
/* all ticked: the mark goes from the lot to the client on the pavement */
const RDY=new Map();NCB.ticks.push(()=>{for(const c of ncbSites()){const o=RDY.get(c.id)||{t:-1e9};if(performance.now()-o.t>700){o.t=performance.now();o.ok=ncbReqs(c).every(q=>q.ok);RDY.set(c.id,o);}}});
PW.mark('store',()=>{const L=[];for(const c of ncbSites()){const F=LF.get(c.lot),s=RDY.get(c.id)?.ok&&side(c.lot);if(s){const u=s.p.clone().normalize();L.push({at:u.multiplyScalar(R+Math.max(0,groundH(u))+2.2),ic:'coin',c:'#ffd84a',edge:1,far:400,t:c.who});}else if(F)L.push({at:F.c.clone().multiplyScalar(R+3.2),ic:'hammer',c:'#ffd84a',edge:1,far:400,t:fp&&F.c.angleTo(fp.p)*R>18?c.t:''});}return L;});
/* the list beside you while you build: 13c7b */
/* ================= the contest ================= */
const NCB_JUDGE=[{n:'Madame Plum',l:'Beauty',w:{beauty:1}},{n:'Old Marlow',l:'Comfort',w:{comfort:.7,calm:.3}},{n:'Professor Fuse',l:'Light and view',w:{light:.55,view:.45}},{n:'Ravi Spoon',l:'Room',w:{size:.8,light:.2}},{n:'The Twins',l:'Everything at once',w:{beauty:.34,comfort:.33,size:.33}},{n:'Miss Gasket',l:'Fittings',w:{kit:1}}];
const TH=[['home','Best home'],['bar','Best bar'],['noodle','Best noodle bar'],['shop','Best shop'],['gallery','Best gallery'],['home','Best flat upstairs',u=>u.l>0],['arcade','Best arcade'],['home','Best small home',u=>u.n<=9]];
const NB=['The Crooked House','Villa Pepper','Tin Can Heights','House of Socks','The Leaning Lodge','Number Eleven','Chez Pigeon','The Upside Down'];
const mark=(j,p)=>{let s=0;for(const k in j.w)s+=j.w[k]*(p[k]||0);return Math.max(1,Math.min(10,Math.round(s*10)));};
ncbContest=()=>{const S=D(),C=S.ct||(S.ct={sd:7,t:0,n:0}),r=PW.rnd('ct'+C.sd),t=TH[C.sd*5%TH.length],J=NCB_JUDGE.slice().sort(()=>r()-.5).slice(0,3),k=ncbRank(),nb=NB.slice().sort(()=>r()-.5).slice(0,3).map(n=>{const b=.34+k*.035;return{n,m:J.map(()=>Math.max(1,Math.min(9,Math.round((b+(r()-.4)*.38)*10))))};});
  const wait=Math.max(0,5400-(Date.now()/1000-(C.t||0))),mine=ncbUnits().filter(u=>u.ok&&u.use===t[0]&&(!t[2]||t[2](u))&&state.lots[u.lot]?.ncb);const f=PW.fair('store',12);
  return{C,t:t[1],use:t[0],J,nb,wait,mine,pr:f,go:uid=>{const u=mine.find(u=>u.uid===uid);if(!u||C.t&&wait>0)return;const m=J.map(j=>mark(j,u.p)),sum=a=>a.reduce((x,y)=>x+y,0),L=nb.map(q=>[q.n,sum(q.m)]).concat([['You',sum(m)+.5]]).sort((a,b)=>b[1]-a[1]),pl=L.findIndex(q=>q[0]==='You');C.sd++;C.t=Date.now()/1000;const w=[1,.5,.25,.1][pl];if(!pl){C.n++;PW.found('store','x_contest');}
    PW.close();PW.card({t:t[1],n:['First prize','Second prize','Third prize','Fourth place'][pl],rows:J.map((j,i)=>[j.n+' · '+j.l,m[i]+' / 10']),stars:Math.max(1,Math.round(sum(m)/6)),big:pl===0?1:0,secs:9,gets:[`₵${fmt(Math.round(f.cr*w/10)*10)}`]});PW.give({cr:Math.round(f.cr*w/10)*10,pts:Math.round(f.pts*w)},'store');ncbSfx(pl<2?'clap':'coin');}};};
}
