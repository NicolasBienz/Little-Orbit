/* ---------- the city reads what you build (13c4) ----------
   ncbRead(lot) → {lot, v, rooms[], units[], halls[], terr (tiles of open floor up on the roof), beds, lv (storeys)}: every storey, not only the ground floor (13n5f0's rmCells does that).
   A room is a closed space (walls all round, fences don't count); {id, l, n tiles, cells Set of quarter tiles 'q', doors [{k wall key, to room id or -1 outside}], win [[wall key, dir 0 north 1 east 2 south 3 west]], I things, x, y a point inside, cov 0..1 how much of it has a roof, st stairs}.
   A unit = rooms joined by doors and stairs. A room that only leads from one home to another (stairs, a corridor) is a hall, found by itself: without it there would be two homes.
   What a unit is for: NCB_USE (one row a use: core = groups of things it must have, n = how many). ncbUse(unit) takes the one the player chose (saved: ncbS().u[uid].use) or the first whose things are all there.
   u.q 0..100 how good it is, u.p its parts {size, comfort, beauty, light, view, calm, kit} 0..1, u.miss what's missing (words). uid stays the same while you rebuild: a saved point inside it (ncbS().u[uid] = {lot,x,y,l,…}). */
const NCB_IS=(()=>{const S=(...a)=>new Set(a);return{
 bed:S('bed','pod'),wash:S('shower','bathtub'),loo:S('toilet'),sink:S('sink'),cook:S('stove','microwave','campfire'),work:S('kcounter','kcounter1'),fridge:S('fridge'),table:S('table','ntable','bgtable','desk','ndesk','nightstand'),
 seat:S('chair','nchair','sofa2','sofa','bench','nbench','bglounge'),shelf:S('cupboard','bgrack','rack','nfiling','lubooks','bgfruit','mgstall','xvend','vend','lupaper'),till:S('kcounter','kcounter1','mgdiner','table','desk','ndesk'),music:S('jukebox','recplayer','radio'),
 art:S('painting',...PNT.ids,'statue','hlrifle','holo','gorb','gcrystal','luarm','luhongo'),screen:S('xscreen','xwscreen','vend','xvend','holo'),mirror:S('mirround','miroval','mirarch','mirbaroq','mirsun','mirhex','mirpeb','mirdeco','mirport','mirrope','mirratt','mirlog','mirwob','mirled','mirvan','mirshave','mircheval','mirlean','mirdress'),
 plant:S('nplant','flowers','plant','palm','bgpalm','lushroom','sunflower','apple','ntree'),bench:S('fbench','ffab','fcomb','mdrill'),store:S('barrel','fcrate','fpallet','cupboard','nfiling','rack'),loud:S('jukebox','recplayer','radio','fcoalgen','ffab','fcomb','mdrill','mexcav','fwind','lubrass'),fun:S('jukebox','telescope','painting','xwscreen','xscreen','holo','bgdummy')};})();
const ncbIs=(t,g)=>NCB_IS[g].has(t)||g==='mirror'&&t.startsWith('mir');
/* the uses. ppl: who fits in (tiles a head), rent: the price level, core: [group, how many, the word for it] */
const NCB_USE={
 home:{n:'Home',core:[['bed',1,'a bed'],['wash',1,'a shower or bath'],['loo',1,'a toilet'],['cook',1,'a stove']],c:0xffb23a},
 hotel:{n:'Capsule hotel',core:[['bed',4,'4 beds'],['wash',1,'a shower or bath'],['loo',1,'a toilet']],c:0x4fd8ff,biz:1},
 noodle:{n:'Noodle bar',core:[['cook',1,'a stove'],['till',2,'2 tables or worktops'],['seat',4,'4 seats']],c:0xff7a4a,biz:1,serve:'food'},
 bar:{n:'Bar',core:[['music',1,'a jukebox or radio'],['till',1,'a table or worktop'],['seat',4,'4 seats']],c:0xff4fb0,biz:1,serve:'fun',loud:1},
 dance:{n:'Dance studio',core:[['mirror',2,'2 mirrors'],['music',1,'a jukebox or radio']],min:7,c:0xb98aff,biz:1,serve:'fun',loud:1},
 arcade:{n:'Arcade',core:[['screen',3,'3 machines or screens']],c:0x5dff9a,biz:1,serve:'fun',loud:1},
 gallery:{n:'Gallery',core:[['art',4,'4 paintings or statues']],c:0xfff0c0,biz:1,serve:'fun'},
 shop:{n:'Shop',core:[['shelf',2,'2 cupboards or racks'],['till',1,'a table or worktop']],c:0x6ac8ff,biz:1,serve:'food'},
 spa:{n:'Bath house',core:[['wash',3,'3 baths or showers'],['sink',1,'a sink'],['seat',2,'2 seats']],c:0x7ae0ff,biz:1,serve:'fun'},
 grow:{n:'Greenhouse',core:[['plant',8,'8 plants']],min:5,c:0x7de86a,biz:1,serve:'green'},
 workshop:{n:'Workshop',core:[['bench',1,'a workbench'],['store',2,'2 barrels or crates']],c:0xe8c86a,biz:1,serve:'work',loud:1}};
/* which use is tried first when nobody chose one */
const NCB_GUESS=['hotel','home','spa','dance','bar','noodle','arcade','gallery','workshop','shop','grow'];
{
const cl01=v=>v<0?0:v>1?1:v;
function read(lot){const F=LF.get(lot),L=state.lots[lot];if(!F||!L)return null;const w=F.w,h=F.h;let top=0;const W=new Map(),wl=(l,k)=>W.get(l)?.has(k);
  for(const q of Object.values(state.walls))if(q.lot===lot&&!q.bp&&wallShut(q)){const l=q.l||0;top=Math.max(top,l);if(q.d===4)continue;/* curves: curvesAt */if(!W.has(l))W.set(l,new Set());W.get(l).add((q.d||0)*10000+q.i*100+q.j);}
  const fl=new Set(),wid=(l,i,j)=>(l*h+j)*w+i;for(const f of Object.values(state.floors))if(f.lot===lot&&!f.ceil&&!f.bp){fl.add(wid(f.l||0,f.i,f.j));}
  const nl=top+1,N=w*h*4,id=new Int16Array(N*nl).fill(-2),rooms=[],q=[],IT=[],roofs=[];
  for(const[k,r]of Object.entries(state.items)){if(r.lot!==lot||r.bp)continue;if(r.type==='roof')roofs.push(r);else IT.push([k,r]);}
  const CV=[...Array(nl)].map((_,l)=>curvesAt(lot,l)),MD=c=>triMid((c>>2)%w,((c>>2)/w)|0,c&3);
  for(let l=0;l<nl;l++)for(let s=0;s<N;s++){const c0=l*N+s,C=CV[l];if(id[c0]!==-2)continue;const n=rooms.length,cells=[];let open=false;id[c0]=n;q.length=0;q.push(s);while(q.length){const c=q.pop(),t=c&3,i=(c>>2)%w,j=((c>>2)-i)/w;cells.push(c);const go=e=>{if(id[l*N+e]===-2&&!(C.length&&cvCross(C,MD(c),MD(e)))){id[l*N+e]=n;q.push(e);}},b=c-t;
      if(!wl(l,20000+i*100+j))go(b+3-t);if(!wl(l,30000+i*100+j+1))go(b+(t^1));
      const di=t===1?1:t===3?-1:0,dj=t===0?-1:t===2?1:0,k=t===0?i*100+j:t===1?10000+(i+1)*100+j:t===2?i*100+j+1:10000+i*100+j;if(wl(l,k))continue;const a=i+di,z=j+dj;if(a<0||z<0||a>=w||z>=h){open=true;continue;}go(((z*w+a)<<2)+((t+2)&3));}
    /* a space with no floor at all up there isn't a room */let fc=0;for(const c of cells)if(fl.has(wid(l,(c>>2)%w,((c>>2)/w)|0)))fc++;
    rooms.push({id:n,l,open:open||cells.length<3/* a sliver between two walls */||l>0&&fc<cells.length*.6,cells,fl:fc/cells.length,n:cells.length/4,doors:[],win:[],I:[],st:0,ex:new Set()});}
  /* a point (tiles) → its room */
  const at=(l,x,y)=>{if(CV[l]&&CV[l].length)[x,y]=cvSame(CV[l],x,y);const i=Math.floor(x),j=Math.floor(y);if(l<0||l>=nl||i<0||j<0||i>=w||j>=h)return null;const a=x-i-.5,b=y-j-.5,t=Math.abs(a)>Math.abs(b)?a>0?1:3:b<0?0:2;return rooms[id[l*N+(((j*w+i)<<2)|t)]];};
  const shut=r=>r&&!r.open;
  /* both sides of a piece of wall */const sides=(q)=>{const a=wallP(q,0),b=wallP(q,1),[x,y]=wallP(q,.5),l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*.12,ny=-(b[0]-a[0])/l*.12;return[at(q.l||0,x+nx,y+ny),at(q.l||0,x-nx,y-ny),nx,ny];};
  const drs=[];for(const k in state.doors){const q=state.walls[k],D=DOOR_BY[state.doors[k].type];if(!q||q.lot!==lot||state.doors[k].bp||D&&D.gate)continue;const[a,b]=sides(q);if(a===b)continue;if(shut(a))a.doors.push({k,to:shut(b)?b.id:-1,o:b});if(shut(b))b.doors.push({k,to:shut(a)?a.id:-1,o:a});}
  /* wide openings without a wall are one room already; windows: only those that look outside */
  if(state.windows)for(const k in state.windows){const q=state.walls[k];if(!q||q.lot!==lot)continue;const[a,b,nx,ny]=sides(q);if(a===b)continue;const dir=(x,y)=>Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0;if(shut(a)&&!shut(b))a.win.push([k,dir(-nx,-ny)]);if(shut(b)&&!shut(a))b.win.push([k,dir(nx,ny)]);}
  /* the outside walls of each room: what the front looks like (13c7) */for(const[k,q]of Object.entries(state.walls)){if(q.lot!==lot||q.bp||!wallShut(q))continue;const[a,b]=sides(q);if(a===b)continue;if(shut(a)&&!shut(b))a.ex.add(k);if(shut(b)&&!shut(a))b.ex.add(k);}
  for(const[k,r]of IT){const D=ITEM_BY[r.type];if(!D)continue;const c=D.wall||D.stretch?null:itemC(r),l=r.l||0,o=c?at(l,c[0],c[1]):at(l,(r.gx??r.i+.5)+Math.sin((r.rot||0)*Math.PI/2)*.2,(r.gy??r.j+.5)+Math.cos((r.rot||0)*Math.PI/2)*.2);if(!shut(o))continue;o.I.push([k,r,D]);if(D.stairs){o.st=1;const f=footRect(r),u=at(l+1,(f.x0+f.x1)/2,(f.y0+f.y1)/2);if(shut(u)&&u!==o){o.up=(o.up||[]).concat(u.id);u.dn=(u.dn||[]).concat(o.id);}}}
  /* a roof over it: the floor of the storey above, or a roof */
  for(const r of rooms){if(r.open)continue;let c=0,X=0,Y=0,n=0;const seen=new Set();for(const e of r.cells){const i=(e>>2)%w,j=((e>>2)/w)|0,t=j*w+i;X+=i+.5;Y+=j+.5;if(seen.has(t))continue;seen.add(t);n++;if(fl.has(wid(r.l+1,i,j))||roofs.some(q=>{const a=(q.rot||0)&1,A=(a?q.rd:q.rw)/2,B=(a?q.rw:q.rd)/2,z=(q.l||0)-r.l;return z>=1&&z<=2&&Math.abs(i+.5-q.gx)<A&&Math.abs(j+.5-q.gy)<B;}))c++;}r.cov=c/n;X/=r.cells.length;Y/=r.cells.length;if(at(r.l,X,Y)!==r){let b=1e9;for(const e of r.cells){const i=(e>>2)%w+.5,j=((e>>2)/w|0)+.5,t=e&3,x=i+(t===1?.33:t===3?-.33:0),y=j+(t===2?.33:t===0?-.33:0),d=Math.hypot(x-X,y-Y);if(d<b){b=d;r.x=x;r.y=y;}}}else{r.x=X;r.y=Y;}r.tiles=seen;}
  const R=rooms.filter(r=>!r.open),has=(r,g)=>r.I.some(e=>ncbIs(e[1].type,g));
  /* joined up: doors and stairs */
  const nb=r=>r.doors.filter(d=>d.to>=0).map(d=>d.to).concat(r.up||[],r.dn||[]),comps=(L,skip)=>{const on=new Set(L.map(r=>r.id)),O=[];for(const r of L){if(!on.has(r.id)||skip&&skip.has(r.id))continue;const C=[],Q=[r];on.delete(r.id);while(Q.length){const c=Q.pop();C.push(c);for(const e of nb(c))if(on.has(e)&&!(skip&&skip.has(e))){on.delete(e);Q.push(rooms[e]);}}O.push(C);}return O;};
  const halls=new Set(),core=C=>C.some(r=>has(r,'bed')||has(r,'cook')||r.I.length>=5&&!has(r,'wash')&&!has(r,'loo'))||/* a small shop or bath house */Object.entries(NCB_USE).some(([k,U])=>k!=='home'&&U.core.every(([g,n])=>C.reduce((m,r)=>m+r.I.filter(e=>ncbIs(e[1].type,g)).length,0)>=n));
  for(const C of comps(R)){const cand=C.filter(r=>!has(r,'bed')&&!has(r,'cook')&&!has(r,'loo')&&!has(r,'wash')&&(r.doors.length>1||r.st||r.dn)).sort((a,b)=>b.doors.length+b.st-a.doors.length-a.st);let H=new Set();
    /* a bed on one side and the kitchen on the other, neither complete by itself: that's one villa, no corridor between homes */const cnts=(c,g)=>c.reduce((n,r)=>n+r.I.filter(e=>ncbIs(e[1].type,g)).length,0),full=c=>Object.values(NCB_USE).some(U=>U.core.every(([g,n])=>cnts(c,g)>=n)),villa=L=>{const half=L.filter(c=>!full(c));return half.some(c=>cnts(c,'bed')&&!cnts(c,'cook'))&&half.some(c=>cnts(c,'cook')&&!cnts(c,'bed'));};
    const cut=S=>{const L=comps(C,S).filter(c=>core(c)&&c.some(r=>r.doors.some(d=>d.to>=0&&S.has(d.to)||d.to<0)||(r.dn||[]).some(e=>S.has(e))||(r.up||[]).some(e=>S.has(e))));return villa(L)?0:L.length;};
    /* take away the corridors one by one while that makes more homes */let n=1;for(const r of cand){const S=new Set(H);S.add(r.id);const m=cut(S);if(m>n){H=S;n=m;}}
    if(n===1&&cand.length>1){const S=new Set(cand.filter(r=>r.st||r.dn||r.doors.length>2).map(r=>r.id));if(S.size&&cut(S)>1)H=S;}/* the landing the stairs of a hall lead to, with a door to a flat, is a hall as well */for(let go=H.size>0;go;){go=false;for(const r of cand)if(!H.has(r.id)&&[...(r.dn||[]),...(r.up||[])].some(e=>H.has(e))&&r.doors.some(d=>d.to>=0)){H.add(r.id);go=true;}}for(const e of H)halls.add(e);}
  const O={lot,rooms:R,units:[],halls:R.filter(r=>halls.has(r.id)),terr:0,lv:nl,stl:new Set(IT.filter(e=>ITEM_BY[e[1].type]?.stairs).map(e=>e[1].l||0)),id,N,w,h,at,all:rooms,fl,wid,nd:Object.keys(state.doors).length};
  for(const c of fl){const l=Math.floor(c/(w*h));if(l<1)continue;const t=c%(w*h);if(l>=nl||!shut(rooms[id[l*N+t*4]])){const i=t%w,j=(t/w)|0;if(!roofs.some(q=>{const a=(q.rot||0)&1,A=(a?q.rd:q.rw)/2,B=(a?q.rw:q.rd)/2;return(q.l||0)>=l&&Math.abs(i+.5-q.gx)<A&&Math.abs(j+.5-q.gy)<B;}))O.terr++;}}
  for(const C of comps(R.filter(r=>!halls.has(r.id)))){const u={lot,rooms:C,ids:new Set(C.map(r=>r.id)),l:Math.min(...C.map(r=>r.l)),top:Math.max(...C.map(r=>r.l)),n:C.reduce((a,r)=>a+r.n,0),I:C.flatMap(r=>r.I),front:null};
    /* its own front door: to the outside at ground level, else to a hall */for(const r of C)for(const d of r.doors){const hall=d.to>=0&&halls.has(d.to);if(d.to<0&&(r.l===0||d.o&&d.o.fl>0)||hall){const v=(d.to<0?2:1.5)-r.l*.1+(ncbIs2(r)?-.6:0);if(!u.front||v>u.front.v)u.front={k:d.k,r,v,hall};}}
    u.x=C[0].x;u.y=C[0].y;O.units.push(u);}
  for(const u of O.units)rate(u,O);match(O);for(const u of O.units)finish(u,O);return O;}
/* a bathroom's own door is nobody's front door */
const ncbIs2=r=>r.I.some(e=>ncbIs(e[1].type,'loo')||ncbIs(e[1].type,'wash'));
const cnt=(u,g)=>{let n=0;for(const e of u.I)if(ncbIs(e[1].type,g))n+=g==='seat'&&(e[1].type==='sofa2'||e[1].type==='sofa')?Math.max(2,Math.round(e[1].len||2)):g==='bed'&&e[1].type==='bed'&&(e[1].bw||1)>1?1:1;return n;};
NCB.cnt=cnt;
/* ---- how good is it: each part 0..1 ---- */
function rate(u,O){const p=u.p={},I=u.I,cv=u.rooms.reduce((a,r)=>a+r.cov*r.n,0)/u.n,kinds=new Map();for(const e of I)kinds.set(e[1].type,(kinds.get(e[1].type)||0)+1);
  u.cov=cv;u.wins=u.rooms.reduce((a,r)=>a+r.win.length,0);u.dirs=new Set(u.rooms.flatMap(r=>r.win.map(q=>q[1])));u.beds=cnt(u,'bed');u.lamps=I.filter(e=>styLampOf(e[1])||LIT_LAMP[e[1].type]).length;
  p.size=cl01((u.n-2)/13);
  /* soft things: beds, sofas, chairs, by what they cost, each further one of a kind counts less */let c=0;const nk={};for(const[,r,D]of I){const g=ncbIs(r.type,'bed')?1.1:ncbIs(r.type,'seat')?.8:ncbIs(r.type,'wash')?.5:ncbIs(r.type,'table')?.35:0;if(!g)continue;nk[r.type]=(nk[r.type]||0)+1;c+=g*Math.pow(Math.max(40,D.price||0)/300,.35)*Math.pow(.62,nk[r.type]-1);}p.comfort=cl01(c/3.6);
  /* beauty: things nobody needs, floors that cost something, looks chosen on purpose */let b=0;const seen={};for(const[,r,D]of I){const deco=D.wall||ncbIs(r.type,'art')||ncbIs(r.type,'plant')||ncbIs(r.type,'mirror')||ncbIs(r.type,'fun')||LIT_LAMP[r.type];seen[r.type]=(seen[r.type]||0)+1;b+=(deco?1:.18)*Math.pow(Math.max(30,D.price||0)/150,.4)*Math.pow(.6,seen[r.type]-1)+(r.lk&&r.lk.s?.08:0);}
  let fp=0,fn=0;const fs=new Set();for(const r of u.rooms)for(const t of r.tiles){const f=state.floors[fk(u.lot,t%O.w,(t/O.w)|0,r.l)];fn++;if(f){fs.add(f.style);fp+=Math.min(1,(FLOORS.find(q=>q.id===f.style)?.price||0)/36);}else fp-=.5;}p.beauty=cl01(b/5.2*.8+Math.max(-.2,fp/fn)*.35);
  const lit=u.rooms.filter(r=>r.I.some(e=>styLampOf(e[1])||LIT_LAMP[e[1].type])).length/u.rooms.length;p.light=cl01(lit*.6+Math.min(1,u.wins*5/Math.max(5,u.n))*.4);
  p.view=cl01(Math.min(3,u.wins)*.16+u.dirs.size*.10+u.top*.14+(O.terr>2?.1:0));p.calm=1;u.kinds=kinds;}
/* neighbours that make noise; then the use, what's missing and the mark */
function finish(u,O){const S=u.s,use=u.use=ncbUseOf(u),U=NCB_USE[use];let noise=0;for(const v of O.units){if(v===u)continue;const loud=v.s&&NCB_USE[ncbUseOf(v)]?.loud;let n=(loud?.34:0)+v.I.filter(e=>ncbIs(e[1].type,'loud')).length*.12;if(!n)continue;const near=v.rooms.some(a=>u.rooms.some(b=>Math.abs(a.l-b.l)<=1&&Math.hypot(a.x-b.x,a.y-b.y)<5));if(near)noise+=n;}
  noise+=u.I.filter(e=>ncbIs(e[1].type,'loud')).length*(use==='home'?.10:0);u.p.calm=cl01(1-noise);
  const miss=u.miss=[];if(!u.front)miss.push('a door');for(let m=0;m<u.l;m++)if(!O.stl.has(m)){miss.push('stairs');break;}if(U){for(const[g,n,w]of U.core)if(cnt(u,g)<n)miss.push(w);if(U.min&&u.n<U.min)miss.push(U.min+' tiles of room');}if(u.cov<.75)miss.push('a roof');if(!u.lamps)miss.push('a lamp');
  const p=u.p;let kit;if(use==='home')kit=(cnt(u,'sink')?1:0)*.2+(cnt(u,'table')?.2:0)+(cnt(u,'seat')?.2:0)+(cnt(u,'fridge')?.2:0)+(cnt(u,'work')?.1:0)+(cnt(u,'plant')?.1:0);else{let t=0,m=0;for(const[g,n]of U?U.core:[]){t+=Math.min(2.2,cnt(u,g)/n);m+=2.2;}kit=m?t/m:0;}p.kit=cl01(kit);
  const M=use==='home'?{size:18,comfort:22,beauty:22,light:12,view:8,calm:8,kit:10}:{size:18,comfort:10,beauty:28,light:14,view:4,calm:0,kit:26};let q=0;for(const k in M)q+=M[k]*p[k];u.q=Math.round(q*(u.cov<.75?.7:1));u.ok=!!U&&!miss.length;u.cap=use==='home'?Math.max(1,Math.min(4,u.beds)):use==='hotel'?u.beds:Math.max(2,Math.min(10,Math.round(cnt(u,'seat')||u.n/2)));}
ncbUseOf=u=>{const S=u.s;if(S&&S.use&&NCB_USE[S.use])return S.use;const ok=k=>{const U=NCB_USE[k];return U.core.every(([g,n])=>cnt(u,g)>=n)&&(!U.min||u.n>=U.min);};for(const k of NCB_GUESS)if(ok(k)&&!(k==='hotel'&&u.beds<4))return k;return cnt(u,'bed')||cnt(u,'loo')||cnt(u,'wash')?'home':null;};
/* ---- the same unit as before: a saved point that lies in it ---- */
function match(O){const D=ncbS(),used=new Set();for(const[id,s]of Object.entries(D.u)){if(s.lot!==O.lot)continue;const r=O.at(s.l,s.x,s.y);let u=r&&O.units.find(u=>u.ids.has(r.id)&&!u.s);if(!u&&s.fk)u=O.units.find(u=>u.front&&u.front.k===s.fk&&!u.s);if(u){u.s=s;u.uid=id;used.add(id);}else s.lost=1;}
  for(const u of O.units){if(!u.s){const id='u'+D.nid++;u.uid=id;u.s=D.u[id]={lot:O.lot};if(state.lots[O.lot].ncb==='a'&&!D.me&&u.x<3){D.me=1;u.s.me=1;/* your own flat, until you let it */}}const r=u.rooms.find(r=>r===u.front?.r)||u.rooms[0];const s=u.s;s.x=+r.x.toFixed(2);s.y=+r.y.toFixed(2);s.l=r.l;s.fk=u.front?u.front.k:null;delete s.lost;}}
NCB.map=new Map();NCB.rv=0;
ncbRead=read;}
var ncbRead,ncbUseOf;
/* what's known of a lot now */
const ncbInfo=lot=>NCB.map.get(lot)||null,/* yours only: a client's house, being built or handed over, brings no tenants, rent or grants (all=1: those too) */ncbUnits=all=>{const o=[];for(const[k,O]of NCB.map){const L=state.lots[k];if(!all&&(!L||L.com||L.owner==='client'))continue;for(const u of O.units)o.push(u);}return o;};
function ncbScan(lot){let O=null;try{O=ncbRead(lot);}catch(e){console.error('ncbRead',e);}if(O)NCB.map.set(lot,O);else NCB.map.delete(lot);return O;}
/* read again a moment after something changed, a lot a frame */
{let sig=null,wait=0,q=[];const c0=commit;commit=function(...a){const r=c0(...a);NCB.dirty=1;return r;};const u0=undo;undo=function(...a){const r=u0(...a);NCB.dirty=1;return r;};const r0=redo;redo=function(...a){const r=r0(...a);NCB.dirty=1;return r;};
 NCB.enters.push(on=>{if(on){NCB.map.clear();NCB.dirty=1;q=[];}});
 NCB.lots=()=>Object.keys(state.lots).filter(k=>state.lots[k].owner==='you'&&(state.lots[k].ncb||state.lots[k].com||(state.ncb?.old||[]).includes(k))||state.lots[k].owner==='client');
 const done=()=>{NCB.rv++;NCB.scanned=1;for(const f of NCB.reads)f();};
 NCB.ticks.push(dt=>{if(NCB.dirty){NCB.dirty=0;wait=.45;}if(wait>0){wait-=dt;if(wait<=0){q=NCB.lots();for(const k of[...NCB.map.keys()])if(!q.includes(k))NCB.map.delete(k);NCB.scanned=0;if(!q.length)done();/* nothing built yet: read as well, or nobody would come, the foreman neither */}}else if(q.length){ncbScan(q.shift());if(!q.length)done();}});}
NCB.reads=[];
