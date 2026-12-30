/* ---------- the item sorter: what goes where ----------
   One machine ('sorter', 13zy-sort-1machine) joined by water pipes to every storage on the same pipes. This file has no pictures: types of things, the pipe net, the rules, and the moving. The menu: 13zy-sort-2menu, the film: 13zy-sort-3film.
   · ITEM_KIND(k): the one table of types (SRT.KINDS, in the order of the menu). A new thing in the game: if SRT.lost() names it, give it a row in kindOf0.
   · SRT.net(key): everything the pipes of that sorter reach: {S: [{id, key, t, rec, way}], K: the sorters on it, src: Storage boxes of the belts}. id = rec.fid, 'wr' = the weapon room. Worked out anew only when things came or went (ITMV). Gauge panels and sorters pass it on, storages don't.
     Pipes full of water or empty: no difference, and water runs on through a sorter (12zt2 tapIndex).
   · The rules stand in the sorter's own record, rec.srt = {id, m: {storage id: ['wood', '*gun', '-raven', ...]}, e: id of "everything else", a: 1 by itself}; '*gun' = every gun, '-raven' = but not this one. Several sorters on the same pipes have the same rules (SRT.write).
     A caught fish counts as 'ffish', a seed as 'sd_<plant>' whatever its genes (sortKey).
   · Moving: from slot to slot at once, clocks of food with it (12v5 batches); SRT.last = what went where, for the film. The film is only a picture: whatever happens to it, the things are already there. */
var SRT={v:0,NET:new Map(),last:[],KINDS:[],t:0,sig:new Map()};
{const T1=new THREE.Vector3();
SRT.KINDS=[['gun','Guns'],['ammo','Ammunition'],['melee','Melee weapons'],['boom','Explosives'],['armour','Armour'],['med','Medicine'],['pot','Potions'],['dish','Food & dishes'],['ing','Ingredients'],['seed','Seeds'],['fish','Fish'],['wood','Wood & stone'],['ore','Ores & metals'],['part','Machine parts'],['tool','Tools & gadgets'],['gem','Treasure'],['mus','Music'],['oth','Others']];
const S=s=>new Set(s.split(' ')),TOOL=S('axe pickaxe hammer hoe drill hoverboard chainsaw grapple jetpack scanner spear luxwand carkey fabricator computer'),EXPL=S('grenade smokebomb'),MED=S('potion vigor bandage adrenaline'),WOOD=S('sticks pebbles leaves rope wood stone planks bricks sand glass'),ORE=S('iron copper gold silver coal quartz starmetal geode bcopper biron bsteel bsilver bgold ibar cbar metal steel plate mplate'),
 GEM=S('crystal amethyst sapphire ruby emerald diamond starstone prism pearl mzamber seashell seacoral seasponge seaweed'),KM=new Map();
const kindOf0=k=>{if(k==='ffish'||isFish(k))return'fish';if(k==='appleseed'||k.startsWith('sd_'))return'seed';if(TOOL.has(k))return'tool';if(k.startsWith('am_'))return'ammo';if(GUN.L[k.split('@')[0]])return'gun';if(EXPL.has(k))return'boom';if(ARMORS[k]||/^sh(round|riot|tower|energy)$/.test(k))return'armour';if(WPN.W[k])return'melee';
  if(MED.has(k))return'med';if(k==='food'||PLATES[k])return'dish';if(FOOD_ING[k]||MING[k])return'ing';if(k==='tberry'||USE[k]&&k[0]==='p')return'pot';if(WOOD.has(k))return'wood';if(ORE.has(k))return'ore';if(GEM.has(k)||k.startsWith('cut_'))return'gem';if(k.startsWith('cas_'))return'mus';if(k.startsWith('dv')||k==='bolbit')return'tool';
  if(FAC_GOODS[k]||k==='mgear'||HBU.L&&HBU.L[k]||DRU.L&&DRU.L[k])return'part';return'oth';};
globalThis.ITEM_KIND=k=>{let c=KM.get(k);if(!c){c=kindOf0(k);if(KM.size>3000)KM.clear();KM.set(k,c);}return c;};
globalThis.sortKey=k=>{if(isFish(k))return'ffish';if(k.startsWith('sd_'))return k.replace(/_[0-8]{8}$/,'');return k;};
/* a name with its small line: Berries (Poisonous) */const subName=k=>nameOf(k)+(ITEM_SUB[k]?` (${ITEM_SUB[k]})`:'');
SRT.lost=()=>INV.map(x=>x[0]).filter(k=>k!=='fspoiled'&&ITEM_KIND(k)==='oth');
/* everything there is, each once: {k its key in the rules, i a real item with a picture, n name, t type} */
SRT.all=()=>{if(SRT.A&&SRT.An===INV.length)return SRT.A;const m=new Map();for(const[k]of INV){if(!STO.ok(k))continue;const c=sortKey(k);if(m.has(c))continue;m.set(c,{k:c,i:k,n:c==='ffish'?'Fish':isSeed(k)?seedShort(k):nameOf(k),t:ITEM_KIND(k)});}for(const t in SEED_T){const c='sd_'+t;m.set(c,{k:c,i:c,n:SEED_T[t][0]+' seed',t:'seed'});}
  const o=SRT.KINDS.map(q=>q[0]);SRT.An=INV.length;return SRT.A=[...m.values()].sort((a,b)=>o.indexOf(a.t)-o.indexOf(b.t));};
/* the picture of a thing in the menus; a seed's without what it's worth, because that's another one for every seed */
const CP={wheat:'fwheat',carrot:'fcarrot',corn:'fcorn',pumpkin:'fpumpkin',potato:'fpotato',strawberry:'fstraw',tomato:'ftomato',pepper:'fpepper',lettuce:'flettuce',onion:'fonion',apple:'fapple',banana:'fbanana',cocoa:'fcocoa',sunflower:'sunflower'};
SRT.icon=k=>k.startsWith('sd_')?`<svg class="ivi sdI" viewBox="0 0 32 32" aria-hidden="true"><image href="${ASSET.uri('ic_seedbag')}" width="32" height="32"/>${CP[k.slice(3)]?`<image href="${ASSET.uri('ic_'+CP[k.slice(3)])}" x="7.5" y="12" width="17" height="17"/>`:''}</svg>`:ICON[k]||'•';
/* how many of it he has, in the bag and in the storages S */
SRT.mineN=S=>{const m=new Map(),add=(k,n)=>{if(n>0){const c=sortKey(k);m.set(c,(m.get(c)||0)+n);}};for(const k in profile.res)add(k,profile.res[k]);for(const s of S||[])for(const[k,n]of SRT.has(s))add(k,n);return m;};
/* ================= the pipes ================= */
const SRC=t=>t==='fstore',JOIN=t=>t==='sorter'||t==='wproom'||SRC(t)||!!FR_BOX[t]&&t!=='beetle';pipeJoin=JOIN;SRT.join=JOIN;
SRT.mine=()=>dnaMine()&&!!state&&!flight;
SRT.of=key=>{const r=state.items[key];return r&&r.type==='sorter'?r:null;};
const place=r=>{const F=LF.get(r.lot);if(!F)return null;const c=itemC(r);return lp(F,c[0],c[1],lotY(r));},sqPlace=p=>{const F=LF.get(p.lot);return F?lp(F,(p.x+.5)/3,(p.y+.5)/3,lotY(p.r)):null;};
SRT.place=place;
SRT.net=key=>{const r0=SRT.of(key);if(!r0||r0.bp||!r0.lot||!SRT.mine())return{S:[],K:[],src:[]};let N=SRT.NET.get(key);if(N&&N.v===ITMV&&N.st===state&&N.r===r0)return N;if(SRT.pv!==ITMV||SRT.ps!==state){tapIndex();SRT.pv=ITMV;SRT.ps=state;}
  const P=WTR.pipes,D=WTR.dev,over=new Map();for(const p of P.values())if(p.up===2)(over.get(p.over)||over.set(p.over,[]).get(p.over)).push(p);
  const from=new Map(),Q=[],end=[],put=(id,o,by)=>{if(from.has(id))return;const e={id,by,...o};from.set(id,e);if(o.d&&o.d!==key&&!/^(fgauge|sorter)$/.test(state.items[o.d].type)){if(JOIN(state.items[o.d].type))end.push(e);return;}Q.push(e);},pipe=(k,by)=>{const p=P.get(k);if(p)put('p'+k,{p},by);},dev=(k,by)=>{const d=D.get(k);if(d&&state.items[d])put('d'+d,{d},by);},line=(n,by)=>put('l'+n.k,{n},by);
  put('d'+key,{d:key},null);
  while(Q.length){const e=Q.shift();
    if(e.d){const r=state.items[e.d],l=r.l||0;for(const p of over.get(e.d)||[])pipe(sqKey(p.lot,p.l,p.x,p.y),e);for(const[x,y]of sqList(r)){const k0=sqKey(r.lot,l,x,y);pipe(k0,e);for(const n of WTR.lnAt.get(k0)||[])line(n,e);for(const[a,b]of PIPE_D){const k=sqKey(r.lot,l,x+a,y+b);pipe(k,e);dev(k,e);}}}
    else if(e.p){const p=e.p,k0=sqKey(p.lot,p.l,p.x,p.y);dev(k0,e);for(const n of WTR.lnAt.get(k0)||[])line(n,e);for(const[a,b]of PIPE_D){const k=sqKey(p.lot,p.l,p.x+a,p.y+b);pipe(k,e);if(!P.has(k))dev(k,e);}if(p.up===1)pipe(sqKey(p.lot,p.l+1,p.x,p.y),e);if(p.dn)pipe(sqKey(p.lot,p.l-1,p.x,p.y),e);if(p.up===2&&state.items[p.over])put('d'+p.over,{d:p.over},e);}
    else{for(const k of e.n.sq){pipe(k,e);if(!P.has(k))dev(k,e);}for(const m of e.n.to)line(m,e);}}
  N={v:ITMV,st:state,r:r0,S:[],K:[],src:[],from};for(const e of from.values())if(e.d&&state.items[e.d].type==='sorter')N.K.push(e.d);N.K.sort();
  for(const e of end){const r=state.items[e.d];if(r.bp||state.lots[r.lot]?.npc)continue;if(SRC(r.type)){N.src.push(e.d);continue;}const wr=r.type==='wproom';if(!wr)frMake(r);if(N.S.some(s=>s.rec===r))continue;N.S.push({id:wr?'wr':r.fid,key:e.d,t:r.type,rec:r,e});}
  SRT.NET.set(key,N);return N;};
/* the way the pipes go from the sorter to a storage: places on the floor, one after another */
SRT.way=(N,s)=>{const L=[];for(let e=s.e;e;e=e.by){let p=null;if(e.d)p=place(state.items[e.d]);else if(e.p)p=sqPlace(e.p);else{const A=e.by&&L.length?L[0]:null,q=wlOf(e.n.r),a=q.a.clone().setLength(R),b=q.b.clone().setLength(R);const near=A&&a.distanceTo(A)>b.distanceTo(A);const M=near?[a,b]:[b,a],n=Math.max(1,Math.ceil(e.n.r.len/.6));for(let i=0;i<=n;i++){const v=M[1].clone().lerp(M[0],i/n);L.unshift(v.setLength(Math.max(R,groundH(T1.copy(v).normalize()))));}continue;}if(p)L.unshift(p);}return L;};
/* ================= the rules ================= */
SRT.rules=key=>{const N=SRT.net(key);let r=null;for(const k of N.K){const q=state.items[k];if(q&&q.srt&&q.srt.m){r=q.srt;break;}}return r||{m:{},e:null,a:0};};
/* f changes a copy; every sorter on these pipes gets it. Storages that are gone for good are forgotten */
SRT.write=(key,f)=>{const N=SRT.net(key),o=JSON.parse(JSON.stringify(SRT.rules(key)));delete o.id;f(o);const on=new Set(N.S.map(s=>s.id));for(const id in o.m){if(!o.m[id].length||!on.has(id)&&id!=='wr'&&!(profile.fridges||{})[id])delete o.m[id];}if(o.e&&!on.has(o.e)&&o.e!=='wr'&&!(profile.fridges||{})[o.e])o.e=null;
  for(const k of N.K){const r=state.items[k],id=r.srt&&r.srt.id||'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);r.srt={...JSON.parse(JSON.stringify(o)),id};}SRT.v++;SRT.sig.delete(key);save();return o;};
/* 2: chosen by itself, 1: by its type, 0: not for this one */
SRT.tok=(L,c,t)=>!L?0:L.includes(c)?2:L.includes('*'+t)&&!L.includes('-'+c)?1:0;
SRT.fits=(s,k)=>s.id==='wr'?!!wrmKind(k)&&!clasOn():!!(FR_BOX[s.t]&&FR_BOX[s.t].ok(k));
/* who gets k, the first one first; else "everything else" */
SRT.want=(N,R,k)=>{const c=sortKey(k),t=ITEM_KIND(k),A=[],B=[];for(const id in R.m){const v=SRT.tok(R.m[id],c,t);if(!v)continue;const s=N.S.find(s=>s.id===id);if(s&&SRT.fits(s,k))(v>1?A:B).push(s);}const L=[...A,...B];if(!L.length&&R.e&&!Object.values(R.m).some(l=>SRT.tok(l,c,t))){const s=N.S.find(s=>s.id===R.e);if(s&&SRT.fits(s,k))L.push(s);}return L;};
/* ================= the moving ================= */
const boxF=s=>frOf(s.rec.fid);
SRT.has=s=>s.id==='wr'?Object.entries(wrmS()).filter(q=>q[1]>0):(boxF(s)?.s||[]).filter(Boolean).map(q=>[q.k,frAll(q)]);
SRT.count=s=>s.id==='wr'?[Object.keys(wrmS()).length,0]:(F=>F?[F.s.filter(Boolean).length,F.s.length]:[0,0])(boxF(s));
const room=(s,k)=>{if(s.id==='wr')return true;const F=boxF(s);return!!F&&F.s.some(q=>!q||q.k===k);};
/* all of k out of s, as batches; and into it */
const pull=(s,k)=>{if(s.id==='wr'){const w=wrmS(),n=w[k]||0;delete w[k];return n>0?[[n,FOOD_LASTS]]:[];}const F=boxF(s),i=F.s.findIndex(q=>q&&q.k===k);if(i<0)return[];const b=F.s[i].b;F.s[i]=null;return b;},push=(s,k,b)=>{if(!b.length)return;if(s.id==='wr'){const w=wrmS();w[k]=(w[k]||0)+btSum(b);return;}const F=boxF(s);let q=F.s.find(q=>q&&q.k===k);if(!q)F.s[F.s.indexOf(null)]=q={k,b:[]};btPut(q.b,b);};
const age=N=>{const now=Date.now();for(const s of N.S)if(s.id!=='wr'&&boxF(s))frAge(boxF(s),now);};
const done=L=>{SRT.last=L;FR.v++;WRM.v++;SRT.v++;hotSig='';try{renderHot();}catch(e){}if(!$('inv').hidden)renderBag();if(FR.fid)frRender();saveProfile();};
const full=(L,back)=>{SRT.lastMiss=L.size;if(!L.size)return;const ks=[...L][0][1],nm=[...L.keys()].map(s=>STO.nameOf(s.rec)),n=[...L.values()].reduce((a,q)=>a+q.size,0);toast(`${nm.length>2?nm[0]+' and '+(nm.length-1)+' more':nm.join(' and ')} ${nm.length>1?'are':'is'} full · ${n===1?subName([...ks][0])+' stays':fmt(n)+' kinds of things stay'} ${back||'in your bag'}`);};
/* n of k out of the bag, to wherever they belong; how many went. miss: full storages are noted there */
const bagTo=(N,R,k,n,ev,miss)=>{const W=SRT.want(N,R,k);if(!W.length||!((profile.res[k]||0)>0))return 0;for(const s of W){if(!room(s,k))continue;const m=s.id==='wr'?wrmPut(k,n):Math.max(0,frIn(boxF(s),k,n));if(m>0){ev.push({k,n:m,from:null,to:s});return m;}}if(miss)(miss.get(W[0])||miss.set(W[0],new Set()).get(W[0])).add(k);return 0;};
/* what stays with him: hotbar, tools, the weapon in his hand */
SRT.stays=k=>STO.stays(k)||heldItem()===k||ITEM_KIND(k)==='tool'||!STO.ok(k);
SRT.bag=key=>{const N=SRT.net(key),R=SRT.rules(key),ev=[],miss=new Map();if(clasOn())return ev;freshSync();age(N);for(const k of Object.keys(profile.res))if((profile.res[k]||0)>0&&!SRT.stays(k)&&INV.some(q=>q[0]===k))bagTo(N,R,k,Infinity,ev,miss);if(ev.length)done(ev);full(miss);return ev;};
/* one thing dropped into the funnel */
SRT.drop=(key,k,n=Infinity)=>{const N=SRT.net(key),R=SRT.rules(key),ev=[],miss=new Map();if(clasOn()||!STO.ok(k))return ev;freshSync();age(N);const W=SRT.want(N,R,k);if(!W.length){toast(N.S.length?`No storage chosen for ${subName(k)}`:'No storage on these pipes');return ev;}bagTo(N,R,k,n,ev,miss);if(ev.length)done(ev);full(miss);return ev;};
/* everything in the storages to where it belongs. skip: a storage he is looking into. What has no rule stays, unless there's one for everything else */
SRT.tidy=(key,skip)=>{const N=SRT.net(key),R=SRT.rules(key),ev=[],A=N.S.filter(s=>s.id==='wr'?!clasOn():!!boxF(s)&&s.id!==skip),takes=s=>!(FR_BOX[s.t]&&FR_BOX[s.t].shelf);age(N);
  const best=(s,k)=>{const W=SRT.want(N,R,k).filter(q=>A.includes(q));return W;},wrong=()=>{const L=[];for(const s of A)if(takes(s))for(const[k]of SRT.has(s)){const W=best(s,k);if(W.length&&W[0]!==s)L.push({s,k,W});}return L;};
  const go=(s,k,to)=>{const b=pull(s,k),n=btSum(b);push(to,k,b);ev.push({k,n,from:s,to});};
  for(let pass=0;pass<60;pass++){let any=false;for(const{s,k,W}of wrong()){for(const to of W){if(to===s)break;if(room(to,k)){go(s,k,to);any=true;break;}}}
    if(any)continue;/* full on both sides: two things change places */
    for(const{s,k,W}of wrong()){const to=W[0];if(to===s||s.id==='wr'||!takes(to))continue;const y=SRT.has(to).map(q=>q[0]).find(q=>{const V=best(to,q);return V.length&&!V.includes(to)&&SRT.fits(s,q);});if(!y)continue;const a=pull(s,k),b=pull(to,y);push(to,k,a);push(s,y,b);ev.push({k,n:btSum(a),from:s,to},{k:y,n:btSum(b),from:to,to:s});any=true;break;}
    if(!any)break;}
  /* a thing that went on and on counts once */const m=new Map();for(const e of ev){const id=e.k+'|'+(e.from.id);const q=[...m.values()].find(q=>q.k===e.k&&q.to===e.from);if(q)q.to=e.to;else m.set(id+m.size,e);}const L=[...m.values()].filter(e=>e.from!==e.to);if(L.length)done(L);return L;};
/* goods off a belt: into the bag's count and straight on, so that lumps of ore, clocks and "full" are as everywhere */
SRT.belt=(key,t,n=1)=>{const b=profile.res[t]||0;facBack(t,n);const got=(profile.res[t]||0)-b;if(got<=0)return[];const N=SRT.net(key),R=SRT.rules(key),ev=[];bagTo(N,R,t,got,ev);if(ev.length){FR.v++;SRT.v++;SRT.dirty=1;}return ev;};
/* ================= by itself ================= once a second, and only when something in the storages is another than last time */
SRT.tick=dt=>{if((SRT.t+=dt)<.8)return;SRT.t=0;if(SRT.dirty&&(SRT.dt=(SRT.dt||0)+1)>4){SRT.dt=0;SRT.dirty=0;saveProfile();}if(!SRT.mine()||intro||moving||VIT.down)return;const seen=new Set();for(const[key]of SRT.keys()){if(seen.has(key))continue;const N=SRT.net(key);for(const k of N.K)seen.add(k);const R=SRT.rules(key);if(!R.a)continue;
    const skip=FR.fid||null,sig=skip+N.S.map(s=>s.id+':'+SRT.has(s).map(q=>q[0]).join()).join('|')+JSON.stringify(R);if(SRT.sig.get(key)===sig)continue;SRT.sig.set(key,sig);const ev=SRT.tidy(key,skip);if(ev.length&&SRT.film)SRT.film(key,ev,1);}};
/* the sorters of this world */let SK=null;SRT.keys=()=>{if(!SK||SK.v!==ITMV||SK.s!==state.items){SK={v:ITMV,s:state.items,L:[]};for(const k in state.items)if(state.items[k].type==='sorter'&&!state.items[k].bp)SK.L.push([k,state.items[k]]);}return SK.L;};
{const f0=useTick;useTick=function(dt){const r=f0(dt);safe(SRT.tick,dt);return r;};}
/* undo and redo change what was built, not what he called a storage or what he told the sorter */
{const wrap=f=>function(){const was=state,r=f.apply(this,arguments);if(state===was)return r;const F=new Map(),I=new Map();for(const k in was.items){const q=was.items[k];if(q.fid&&FR_BOX[q.type])F.set(q.fid,q);if(q.type==='sorter'&&q.srt)I.set(q.srt.id,q).set(k,q);}
  for(const k in state.items){const q=state.items[k];if(FR_BOX[q.type]){const o0=was.items[k];if(!q.fid&&o0&&o0.fid&&o0.type===q.type)q.fid=o0.fid;const o=q.fid&&F.get(q.fid);if(o){if(o.stn)q.stn=o.stn;else delete q.stn;}}else if(q.type==='sorter'){const o=q.srt&&I.get(q.srt.id)||I.get(k);if(o)q.srt=JSON.parse(JSON.stringify(o.srt));}}SRT.v++;return r;};undo=wrap(undo);redo=wrap(redo);}
/* "is it yours at all" (armory, class): in a storage counts too */
{const f0=wrmOwn;wrmOwn=function(k){if(f0(k))return true;for(const id in profile.fridges||{}){const F=profile.fridges[id];if(F&&F.s&&F.s.some(q=>q&&q.k===k))return true;}return false;};}
}
function kindName(k){const c=SRT.KINDS.find(q=>q[0]===ITEM_KIND(k));return c?c[1]:'';}
