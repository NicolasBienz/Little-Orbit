/* ---------- playing with friends: building together (13zy-co-8build) ----------
   WHO MAY: COB.see() → {mode 0 off · 1 the ones I choose · 2 everybody, who {id: 1 may}, ask {id: 1 has asked}, on {id: 1 is building now}}. COB.allow(id | 'all', on): 'all' = everybody or nobody, an id = one of them (mode 1). COB.mode(0|1|2). The mode is kept with the friends' settings (CO.S.bld);
     who was chosen is kept too, by p.u (his mark for this host's code, 1core `mark`: a new code = he has to be chosen again), never by the name, which anybody can type: CO.S.bw = [[u, name]], at most 40, the oldest go. p.u is his secret: never shown, never sent on.
     Only a choice the host made himself is kept, not those who come along when 'everybody' becomes 'the ones I choose'.
   THE GUEST opens the building menu as at home (exitFP asks COB.go). COB.on: the menu is open and he may. Then his game wears the host's things (dress): what is unlocked there (`av`, by place in visitAll()), skills and specialization (prices), coins, storage, Creative or not. undress() on closing, and before anything of his own is touched (3visit: back, mine).
     After each of his commits gather() compares the planet with what the host has (COW.in.L) and sends the difference as a wish 'bw' {n number, c [[table, key, record or null, sum of what was there before]...], cr coins it cost, st {thing: more or less in the storage}, lk looks and dn seeds stored, u the wish it takes back}.
     He keeps his change meanwhile (P: key → {n, was the host's text}). Answers come in the same row as the changes ('ch'.w: [[whose, n, 0 or why not]...]), so what follows is always in order. No = everything of that wish goes back.
   THE HOST does the wishes one after the other, in their numbers (a small message overtakes a big one): judge() = may he, is it still as he saw it (sums), is it allowed (no()), does it fit, what does it cost (bill()); then the same put and draw as at the guest's, and his look (COW) tells everybody.
     Money: bill() gives the least and the most it can cost by the host's own prices; the guest's figure counts within that. So he never pays back more than a thing brings, and never goes below zero.
   IN THE HAND: 'bh' = what I hold (moving, a lot being pulled, a thing with Customize open), the host gives it to the first, 'bs' {b who builds, h key → who} tells all. Whoever builds stands where he was, a small hammer beside his name.
   Undo and redo: 13zy-co-8build2-undo. Tests: tools/friends/build.py. */
var COB={on:false,real:null,G:null,D:new Map(),hm:new Map(),bs:new Set()};
{
const I=COW.in,C=CO.C,TAB=I.TAB,has=I.has,J=JSON.stringify,there=()=>COV.there(),guest=()=>CO.role==='guest',host=()=>CO.role==='host',now=()=>performance.now(),name=id=>id===CO.id?'You':CO.P.get(id)?.n||(id==='h'&&CO.host?CO.host.n:'Somebody'),hostN=()=>name('h');
/* a sum of a record that doesn't mind in which order its fields stand */
const canon=v=>{if(Array.isArray(v))return'['+v.map(canon).join()+']';if(v&&typeof v==='object')return'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>J(k)+':'+canon(v[k])).join()+'}';const s=J(v);return s===undefined?'null':s;};
const sum=t=>{let h=0x811c9dc5,g=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h=Math.imul(h^c,0x01000193);g=Math.imul(g,33)^c;}return(h>>>0).toString(36)+(g>>>0).toString(36);};
const textAt=COB.textAt=(t,k)=>{if(t==='*')return state[k]===undefined?undefined:J(state[k]);if(t==='wild')return state.wild&&state.wild.x&&state.wild.x[k]||undefined;const r=state[t]&&has(state[t],k)?state[t][k]:null;return r?I.textOf(t,r):undefined;},sumOf=t=>t===undefined||t==='null'||t==='[]'?0:sum(canon(JSON.parse(t)));
COB.sum=sumOf;const same=COB.same=(a,b)=>a===b||a!==undefined&&b!==undefined&&canon(JSON.parse(a))===canon(JSON.parse(b));
const say=(s,good)=>toast(s,good);let lastS='',lastT=0;const say1=s=>{const t=now();if(s===lastS&&t-lastT<1800)return;lastS=s;lastT=t;cue('nope');say(s);};
/* ================= what a guest never touches ================= */
const WHY={__proto__:null,no:()=>`${hostN()} has to allow building`,away:()=>`${hostN()} is away`,first:()=>'Somebody changed that first',taken:()=>'Somebody has that in their hands',money:()=>'Not enough credits',hold:()=>'There is something in it',rocket:()=>`That’s ${hostN()}’s rocket`,mailbox:()=>`That’s ${hostN()}’s mailbox`,label:()=>`Only ${hostN()} can change that`,crop:()=>`That’s ${hostN()}’s harvest`,bp:()=>'That is still being built',locked:()=>'Not unlocked on this planet',room:()=>'Somebody built there first',bad:()=>'That didn’t work',much:()=>'Too much at once'},why=COB.why=w=>(WHY[w]||WHY.bad)();
const LAB=['rs','rn','bz','bn'],CONT=['fid','ks','srt','cu','wp'];
/* something of the host's is in it */
const full=r=>{const F=r.fid&&frOf(r.fid),S=r.ks&&stkOf(r);return!!(F&&F.s&&F.s.some(q=>q)||S&&stkN(S)>0||r.srt&&r.type==='sorter'&&Object.keys(r.srt).length>1||r.cu&&profile.carUp?.[r.cu]&&Object.keys(profile.carUp[r.cu]).length||r.wp&&Object.values(r.wp).some(q=>q));};
/* why this may not be taken away, moved or turned into something else ('' = it may). HK: what the host says is full (at the guest's) */
let HK=new Set();
const no=COB.no=(t,k,r)=>{if(!r)return'';if(t==='items'){if(r.type==='wreck'||k==='myrocket')return'rocket';if(r.type==='mailbox')return'mailbox';if(r.bp)return'bp';if(ITEM_BY[r.type]?.grow&&!isWild(r))return'crop';if(guest()?HK.has(k):full(r))return'hold';}else if(r.bp)return'bp';if(t==='lots'&&LAB.some(f=>r[f]))return'label';return'';};
const noLot=id=>{const w=no('lots',id,state.lots[id]);if(w)return w;for(const k in state.items)if(state.items[k].lot===id){const q=no('items',k,state.items[k]);if(q)return q;}return'';};
/* what he copies there is his: blueprints and the last copy are kept although every other save rests during a visit (STORE.lock, 3visit). They hold nothing of his own game */
{const p0=STORE.put;STORE.put=function(k){if(!STORE.lock||!COV.on||SAVEG.behind||!/^neon-orbit-(bprints?(-|$)|clip$)/.test(k))return p0.apply(this,arguments);STORE.lock=false;try{return p0.apply(this,arguments);}finally{STORE.lock=true;}};}
/* ================= who may (the host) ================= */
const ok=new Set(),asked=new Map(),B=new Map();/* B: guests building → {q wishes waiting, n the last one done, log} */
const PUID=/^[a-z0-9]{16}$/,uOf=id=>{const u=CO.P.get(id)?.u;return PUID.test(u||'')?u:'';},knows=id=>{const u=uOf(id);return!!u&&CO.S.bw.some(q=>q[0]===u);},
 keepU=(id,on)=>{const u=uOf(id);if(!u)return;const L=CO.S.bw.filter(q=>q[0]!==u);if(on)L.push([u,name(id)]);CO.S.bw=L.slice(-40);};
const mode=()=>CO.S.bld||0,may=id=>mode()===2||mode()===1&&ok.has(id);
{const o=C.obj((()=>{try{return STORE.get('neon-orbit-friends-settings',null);}catch(e){return null;}})());CO.S.bld=o?C.int(o.bld,0,2):0;CO.S.bw=(o&&Array.isArray(o.bw)?o.bw:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&PUID.test(q[0])).slice(-40).map(q=>[q[0],typeof q[1]==='string'?q[1].slice(0,14):'']);}
COB.see=()=>({mode:mode(),who:Object.fromEntries([...CO.P.keys()].filter(may).map(k=>[k,1])),ask:Object.fromEntries([...asked.keys()].map(k=>[k,1])),on:Object.fromEntries([...COB.bs].map(k=>[k,1]))});
COB.mode=m=>{const o=mode();m=C.int(m,0,2);if(m===o)return;if(m===1&&o===2)for(const id of CO.P.keys())ok.add(id);CO.S.bld=m;CO.keep();if(m)asked.clear();perm();};
COB.allow=(id,on)=>{if(id==='all'){COB.mode(on?2:0);return;}if(!CO.P.has(id))return;if(mode()===2){if(on)return;for(const q of CO.P.keys())ok.add(q);CO.S.bld=1;}else if(on&&!mode()){for(const q of CO.P.keys())keepU(q,0);ok.clear();CO.S.bld=1;}if(on)ok.add(id);else ok.delete(id);keepU(id,on);asked.delete(id);if(!ok.size&&!on)CO.S.bld=1;CO.keep();perm();};
const perm=()=>{keepH();if(host())for(const p of CO.P.values()){const g=GS(p.id);if(!may(p.id))B.get(p.id)&&dropB(p.id);if(p.here)info(p,g,1);}ask();CO.changed();};
const GO=new Map(),GS=id=>{let g=GO.get(id);if(!g)GO.set(id,g={q:new Map(),n:0,log:new Map(),i:'',u:0});return g;};
const dropB=id=>{B.delete(id);let c=COB.bs.delete(id);for(const[k,v]of COB.hm)if(v===id){COB.hm.delete(k);c=1;}if(c)tellS();};
/* ---- what a guest who may build has to know ---- */
const locks=()=>{let s='';for(const x of visitAll())s+=avail(x)?1:0;return s;},PF=['skills','skV','skillFree','psUsed','psV','styles','spec','spH','keptV','kept'],WLD=['noir','mining','magic','store','bolon','mecharis'];
const cntB=()=>{let n=0;for(const k in state.items)n+=BIZ[state.items[k].type]||0;for(const t in BIZ)n+=(state.storage[t]||0)*BIZ[t];return n;};
const slowI=()=>{const pf={};for(const k of PF)if(profile[k]!==undefined)pf[k]=profile[k];const vs={};for(const w of WLD)if(been(w))vs[w]=1;return{av:locks(),pf,vs,cv:CREATIVE?1:0,bz:Math.max(0,bizOwn()-cntB()),hk:Object.keys(state.items).filter(k=>{const r=state.items[k];return(r.fid||r.ks||r.srt||r.cu||r.wp)&&full(r);})};};
let sl=null,slT=-1e9;
const info=(p,g,force)=>{const m=may(p.id)?1:0,h=CO.home1();if(!m||!h){const j='-'+m+h;if(g.i===j&&!force)return;g.i=j;g.s='';CO.send('bi',{ok:m,aw:h?0:1,u:++g.u},{to:p.id});return;}
  if(now()-slT>4000||force||!sl){slT=now();sl=J(slowI());}const q={cr:Math.floor(state.credits||0),n:g.n,st:state.storage||{},lk:state.stLk||null,dn:state.stDna||null},j=J(q);if(j===g.i&&g.s===sl&&!force)return;g.i=j;const o={ok:1,u:++g.u,...q};if(g.s!==sl||force){g.s=sl;o.s=JSON.parse(sl);}CO.send('bi',o,{to:p.id});};
/* ================= the guest: what he has heard ================= */
const cnt=o=>{o=C.obj(o)||{};const r={};for(const k of Object.keys(o).slice(0,3000))if(/^[\w-]{1,40}$/.test(k)&&Number.isInteger(o[k])&&o[k]>0&&o[k]<1e7)r[k]=o[k];return r;};
const lists=(o,f)=>{o=C.obj(o);if(!o)return null;const r={};for(const k of Object.keys(o).slice(0,2000))if(has(ITEM_BY,k)||has(WIN_BY,k)||has(DOOR_BY,k)){const L=(Array.isArray(o[k])?o[k]:[]).slice(0,400).map(q=>C.val(q,300,6)).filter(f);if(L.length)r[k]=L;}return Object.keys(r).length?r:null;},lkOk=o=>lists(o,q=>!!C.obj(q)),dnOk=o=>lists(o,q=>q!=null&&dnaOk(q));
CO.kind('bi',{from:'host',clean:d=>{d=C.obj(d);if(!d||!Number.isInteger(d.u))return null;const o={ok:d.ok===1,aw:!!d.aw,u:d.u};if(!o.ok||o.aw)return o;Object.assign(o,{cr:C.num(d.cr,0,1e15),n:C.int(d.n,0,1e9),st:cnt(d.st),lk:lkOk(d.lk),dn:dnOk(d.dn)});const s=C.obj(d.s);if(s){const pf=C.obj(C.val(s.pf,6000,5))||{};o.s={av:typeof s.av==='string'&&/^[01]{1,9000}$/.test(s.av)?s.av:'',pf:Object.fromEntries(PF.filter(k=>pf[k]!==undefined).map(k=>[k,pf[k]])),vs:Object.fromEntries(WLD.filter(w=>C.obj(s.vs)&&s.vs[w]).map(w=>[w,1])),cv:s.cv?1:0,bz:C.int(s.bz,0,1e6),hk:(Array.isArray(s.hk)?s.hk:[]).filter(k=>typeof k==='string').slice(0,3000)};}return o;},
  do:d=>{const o=COB.G;if(o&&d.u<=o.u)return;const g=COB.G={...(o||{}),...d};if(d.s){HK=new Set(d.s.hk);AV=null;}if(!d.ok||d.aw){g.cr=undefined;if(COB.on){COB.close();say1(d.ok?why('away'):`${hostN()} has stopped building`);}else if(o&&o.ok&&!d.ok)waiting=0;}else{if(waiting&&!COB.on){waiting=0;say('You may build · '+kbName(kbBind('edit')),true);}if(COB.on){if(d.s)dress();money();}}}});
COB.may=()=>{const g=COB.G;return there()&&CO.at()&&CO.st==='there'&&!!g&&g.ok&&!g.aw&&g.cr!==undefined&&!!g.s&&!!I.L();};
/* ================= his game wears the host's things ================= */
let AV=null,D0=null;
{const f0=avail;avail=function(x){if(!COB.on||COV.mine)return f0(x);if(!x||x.city)return false;if(!AV){AV=new Set();const s=COB.G.s.av;visitAll().forEach((q,i)=>{if(s[i]==='1')AV.add(q);});}return AV.has(x);};}
{const f0=bizOwn;bizOwn=function(){return COB.on&&!COV.mine?COB.G.s.bz+cntB():f0();};}
const dress=()=>{const s=COB.G.s;if(!D0){D0={};for(const k of[...PF,'visited'])D0[k]=profile[k];COB.real=CREATIVE;}for(const k of PF)if(s.pf[k]===undefined)delete profile[k];else profile[k]=JSON.parse(J(s.pf[k]));profile.visited={...s.vs};CREATIVE=!!s.cv;BIZ_AT.friend=1;AV=null;};
const undress=()=>{if(!D0)return;for(const k in D0)if(D0[k]===undefined)delete profile[k];else profile[k]=D0[k];D0=null;CREATIVE=COB.real;COB.real=null;delete BIZ_AT.friend;AV=null;COB.on=false;if(state&&state.visit==='friend'){state.storage={};delete state.stLk;delete state.stDna;}cr=null;try{$('credits').textContent=crFree()?'₵ ∞':'₵ '+fmt(walletGet());renderInv();}catch(e){}};
/* the host's coins and storage, with what his own wishes on their way will take */
let cr=null,cr0=0,st0={},sent=0;const W=new Map(),P=new Map();
{const g0=walletGet,s0=walletSet,in_=()=>cr!==null&&COB.on&&!COV.mine;walletGet=function(){return in_()?cr:g0();};walletSet=function(v){if(in_()){cr=Math.max(0,Math.round(+v||0));return;}return s0(v);};}
const money=()=>{const g=COB.G;if(!g||g.cr===undefined||!state)return;let c=g.cr;const s={...g.st};for(const[n,w]of W)if(n>g.n){c-=w.cr;for(const t in w.st)s[t]=(s[t]||0)+w.st[t];}for(const t in s)if(!(s[t]>0))delete s[t];const was=J(state.storage),cw=cr;cr=cr0=Math.max(0,c);state.storage=s;st0={...s};
  if(![...W.keys()].some(n=>n>g.n)){if(g.lk)state.stLk=g.lk;else delete state.stLk;if(g.dn)state.stDna=g.dn;else delete state.stDna;}lk0=J(state.stLk||{});dn0=J(state.stDna||{});if(cw!==cr){$('credits').textContent=crFree()?'₵ ∞':'₵ '+fmt(cr);hoverKey='~';}if(was!==J(s)&&!fp)renderTray();};let lk0='{}',dn0='{}';
/* the building menu opens: he may, or the host reads that he'd like to */
let waiting=0,askT=-1e9;
COB.go=()=>{if(!COB.may()){const g=COB.G;if(g&&g.ok&&g.aw||!CO.P.get('h')?.here)say1(why('away'));else if(!g||!g.ok){say1(why('no'));if(now()-askT>4000){askT=now();waiting=1;CO.send('ba',1);}}else say1('One moment');return false;}
  COB.on=true;dress();money();CO.send('bo',1);I.fresh();return true;};
COB.off=()=>{if(!COB.on&&!D0)return;COB.on=false;hold([]);try{CO.send('bo',0);}catch(e){}undress();undoStack.length=redoStack.length=0;};
/* it closes in the middle of something: what he holds goes back first, he stands where he was */
const let_go=()=>{try{if(PULL.on)PULL.stop();if(GRIP.on){GRIP.cancel();drag=null;}if(drag){if(drag.type==='path')pathCancel();if(drag.type==='resize'||drag.type==='lotmove'||drag.type==='lotturn'){clearGhost();if(drag.orig)state.lots[drag.lot]=drag.orig;}drag=null;pending=null;}if(fillEdit)closeFillPanel();SKE.id&&closePop();setTool('look');closePop();deselectLot();deselectWall();clearGhost();canvas.style.cursor='';}catch(e){console.error('friends',e);}};COB.letGo=let_go;
COB.close=()=>{if(!COB.on)return;let_go();try{if(!fp&&there())backHere();}catch(e){console.error('friends',e);}COB.off();if(there()&&!fp)enterFP();/* wishes still on their way get their answers all the same */};
{const f0=enterFP;enterFP=function(){const r=f0.apply(this,arguments);if(COB.on&&fp)COB.off();return r;};}
/* ================= the guest: what he built goes to the host ================= */
let down=0,inT=-1e9;for(const e of['pointerdown','pointerup','pointercancel'])addEventListener(e,x=>{down=e==='pointerdown'?1:0;},true);addEventListener('input',()=>{inT=now();},true);addEventListener('blur',()=>{down=0;});
const DRAG=()=>!!drag&&!['cam','pan','select'].includes(drag.type)||!!PULL.on;
COB.busy=()=>COB.on&&(!!down||!!moving||DRAG()||now()-inT<700);
/* pulling, resizing: the game works on copies then, nothing else may come in between */COB.hold=()=>DRAG()&&(COB.on||host());
const keep1=(t,k,r)=>t==='items'&&(COW.free.has(r.type)||r.tmp)||I.calm.has(k);
const gather=()=>{WCL.sync();const L=I.L(),c=[];for(const t of TAB){const M=L.get(t),X=state[t]||{};for(const k in X){const r=X[k];if(!r||keep1(t,k,r))continue;const s=I.textOf(t,r),w=M.get(k);if(s===w||s===undefined)continue;c.push([t,k,s,w]);}
    for(const[k,w]of M)if(!(k in X)&&!I.calm.has(k)&&!(t==='items'&&COW.hand(k)))c.push([t,k,undefined,w]);}
  for(const k of['water','paths']){const s=textAt('*',k),w=L.get('*').get(k);if(s!==w)c.push(['*',k,s,w]);}
  const X=state.wild&&state.wild.x||{},Y=I.wx();for(const k in X)if(X[k]!==Y[k])c.push(['wild',k,X[k],Y[k]]);return c;};
/* c: [[table, key, text now, text before]...] → on its way. un: the wish this one takes back */
const learnt=(t,k,s)=>{if(t==='wild'){if(s===undefined)delete I.wx()[k];else I.wx()[k]=s;return;}const M=I.L().get(t);if(s===undefined&&t!=='*')M.delete(k);else M.set(k,s);I.learn.delete(t+'\n'+k);};
let un=0;COB.un=f=>{un=f;};
const post=c=>{const n=++sent,st={},d=Math.round(cr0-cr);for(const t of new Set([...Object.keys(st0),...Object.keys(state.storage)])){const q=(state.storage[t]||0)-(st0[t]||0);if(q)st[t]=q;}const free=crFree(),w={n,c,cr:free?0:d,st,t:now()};const pick=(o,z)=>{const a=o||{},b=JSON.parse(z),r={};for(const t in{...a,...b})if(J(a[t])!==J(b[t]))r[t]=a[t]||[];return Object.keys(r).length?r:undefined;};
  const m={n,c:c.map(([t,k,s,b])=>[t,k,s===undefined?null:t==='wild'?s:rec(t,k,s),t==='wild'?0:sumOf(b)]),cr:w.cr,st,lk:pick(state.stLk,lk0),dn:pick(state.stDna,dn0)};if(un)m.u=un;W.set(n,w);for(const[t,k,s,b]of c){const q=t+'\n'+k,p=P.get(q);if(p)p.n=n;else P.set(q,{n,was:b});learnt(t,k,s);}
  cr0=cr;st0={...state.storage};lk0=J(state.stLk||{});dn0=J(state.stDna||{});CO.send('bw',m);return w;};
/* the whole record, also what changes by itself */const rec=(t,k,s)=>t==='*'?state[k]:state[t]&&state[t][k]||JSON.parse(s);
/* after each commit of his */
const mine=COB.mine=()=>{if(!COB.on||!I.L()||COV.mine||!there()||!CO.role)return null;const c=gather(),s=J(state.storage)!==J(st0)||cr!==cr0||J(state.stLk||{})!==lk0;if(!c.length&&!s){return null;}if(!COB.may()){return null;}const w=post(c);I.fresh();return w;};
/* a wish the host didn't want: what it changed is again as the host has it */
const undoW=n=>{const w=W.get(n);if(!w)return;W.delete(n);let any=0;for(const[t,k]of w.c){const q=t+'\n'+k,p=P.get(q);if(!p||p.n!==n)continue;P.delete(q);any=1;try{if(t==='wild'){if(p.was===undefined)delete state.wild.x[k];else state.wild.x[k]=p.was;learnt(t,k,p.was);WCL.again(parseInt(k,36));continue;}I.put(t,k,p.was===undefined?null:JSON.parse(p.was));I.know(t,k);I.learn.add(q);}catch(e){console.error('friends',t,k,e);}}if(any)I.fresh();COB.lostStep&&COB.lostStep(n);};
let sayT=-1e9;
COB.acks=d=>Array.isArray(d)?d.slice(0,4000).filter(q=>Array.isArray(q)&&/^[1-7]$/.test(q[0])&&Number.isInteger(q[1])).map(q=>[q[0],q[1],typeof q[2]==='string'&&q[2] in WHY?q[2]:q[2]?'bad':0]):null;
COB.done=w=>{if(!guest())return;let x='';for(const[by,n,y]of w){if(by!==CO.id||!W.has(n))continue;if(y){undoW(n);x=x||y;}else{const q=W.get(n);W.delete(n);for(const[t,k]of q.c){const p=P.get(t+'\n'+k);if(p&&p.n===n)P.delete(t+'\n'+k);}}}if(x){if(COB.on)money();if(now()-sayT>1500){sayT=now();say1(why(x));}}};
/* a change from the host for something he has a wish on its way for: it's what stands there when the answer is no */
COB.skip=(t,k,r)=>{const p=P.get(t+'\n'+k);if(p){p.was=r===null?undefined:t==='*'?J(r):I.textOf(t,r);return true;}if(t==='*'&&k==='wild'){const x=r&&C.obj(r.x)||{};for(const[q,p]of P)if(q.startsWith('wild\n')){const c=q.slice(5);p.was=x[c];if(state.wild.x[c]!==undefined)x[c]=state.wild.x[c];}return false;}
  /* his own, come back: nothing to draw */if(r&&t!=='*'&&state[t]&&state[t][k]&&canon(state[t][k])===canon(r)){if(I.L())I.know(t,k);return true;}return false;};
/* ================= the host: a wish comes in ================= */
CO.kind('ba',{from:'any',clean:(d,by)=>host()?1:null,do:(d,by)=>{if(may(by)){info(CO.P.get(by),GS(by),1);return;}const a=asked.get(by);if(a&&now()-a.t<4000)return;asked.set(by,{t:now()});ask();CO.changed();}});
CO.kind('bo',{from:'any',clean:(d,by)=>host()&&(d===1||d===0)?{d}:null,do:({d},by)=>{const g=GS(by);g.hb=now();if(d&&may(by)){if(!B.has(by)){B.set(by,g);COB.bs.add(by);tellS();}}else if(B.has(by))dropB(by);}});
CO.kind('bw',{from:'any',clean:(d,by)=>{if(!host()||(GS(by).w||0)>COB.LIM.wait)return null;d=C.obj(d);if(!d||!Number.isInteger(d.n)||d.n<1||d.n>1e9)return null;const o={n:d.n,bad:0,c:[],cr:C.num(d.cr,-1e12,1e12),st:{},u:Number.isInteger(d.u)?d.u:0};if(!Array.isArray(d.c)||d.c.length>8000||typeof d.cr!=='number'){o.bad='much';o.c=[];return o;}
    const seen=new Set();for(const q of d.c){if(!Array.isArray(q)||q.length<4||typeof q[1]!=='string'){o.bad='bad';break;}const[t,k,r,h]=q,id=t+'\n'+k;let v;if(seen.has(id)||h!==0&&!(typeof h==='string'&&h.length<=16)){o.bad='bad';break;}seen.add(id);
      if(t==='wild')v=/^[0-9a-z]{1,6}$/.test(k)&&(r===null||typeof r==='string'&&r.length<9000&&/^[0-9a-z,~*]*$/.test(r))?r:undefined;else if(t==='*')v=k==='water'||k==='paths'?I.one1(k,r):undefined;else v=TAB.includes(t)?I.rec1(t,k,r):undefined;if(v===undefined){o.bad='bad';break;}o.c.push([t,k,v,h]);}
    const s=C.obj(d.st)||{};for(const k of Object.keys(s).slice(0,2000))if((has(ITEM_BY,k)||has(DOOR_BY,k)||has(WIN_BY,k))&&Number.isInteger(s[k])&&Math.abs(s[k])<1e5)o.st[k]=s[k];else o.bad='bad';o.lk=C.obj(d.lk)?d.lk:null;o.dn=C.obj(d.dn)?d.dn:null;if(o.bad)o.c=[];return o;},
  do:(o,by)=>{const g=GS(by);if(o.n<=g.n||g.q.size>600||o.n>g.n+2000)return;if(!g.q.has(o.n)){g.q.set(o.n,o);g.w=(g.w||0)+o.c.length+1;}}});
/* paths and waters are one list each: when two add to it at the same time, what he added and took away goes into the list as it is now. hist: how it was lately, by sum */
const hist={paths:new Map(),water:new Map()},keepH=()=>{if(!host()||!mode())return;for(const k in hist){const a=textAt('*',k),M=hist[k],s=sumOf(a);if(M.has(s))continue;M.set(s,a===undefined?'null':a);if(M.size>40)M.delete(M.keys().next().value);}};
const listM=(b,n,c)=>{const S=q=>new Set((q||[]).map(J)),N=S(n),Bs=S(b),C_=S(c);return[...(c||[]).filter(x=>!Bs.has(J(x))||N.has(J(x))),...(n||[]).filter(x=>!Bs.has(J(x))&&!C_.has(J(x)))];},merge=(k,b,n,c)=>k==='paths'?(L=>L.length?L:null)(listM(b,n,c)):{...c,lakes:listM(b?.lakes,n?.lakes,c?.lakes),rivers:listM(b?.rivers,n?.rivers,c?.rivers)};
/* --- does it fit, may he --- */
const recent=[];/* what was changed lately, and by whom: [time, who, lot or '' (outside)] */const lately=(by,L)=>{const t=now();while(recent.length&&t-recent[0][0]>4000)recent.shift();return recent.some(q=>q[1]!==by&&L.has(q[2]));};
COB.note=(by,c)=>{const t=now(),S=new Set();for(const[tb,k,r,o]of c){const v=r||o;S.add(tb==='lots'?'':tb==='items'&&v&&v.p&&!v.lot?'':v&&v.lot||'-');}for(const l of S)recent.push([t,by,l]);if(recent.length>400)recent.splice(0,200);};
const UID=r=>r.type==='fwline'?'fwpipe':r.type,DEF=id=>ITEM_BY[id]||DOOR_BY[id]||WIN_BY[id],units=(t,r)=>t==='items'?beltUnits(r):1,soldP=x=>SPZ.sold(()=>x.price)||0;
const judge=(by,w)=>{if(w.bad)return w.bad;if(!may(by))return'no';if(!CO.home1())return'away';if(COB.much(w))return'much';
  const log=w.u?GS(by).log.get(w.u):null;if(w.u&&!log)return'bad';const LG=log&&new Map(log.c.map(q=>[q[0]+'\n'+q[1],q]));const now_=new Map(w.c.map(q=>[q[0]+'\n'+q[1],q])),c=w.c,mx=maxLv();
  /* moved = taken away here and put down there: the same contents, the same age */const gone=[],puts=c.some(q=>q[0]==='items'&&q[2]&&q[3]===0&&!isWild(q[2]));
  for(const q of c){const[t,k,r,h]=q;if(t==='wild'){const a=textAt(t,k),A=a?a.split(','):[];if(log){const l=LG.get(t+'\n'+k);if(!l||!same2(l[3],r===null?undefined:r)||a!==l[2])return'first';}else{const N=r?r.split(','):[];if(!A.every(x=>N.includes(x)))q[2]=[...A,...N.filter(x=>!A.includes(x))].join();}continue;}
    const a=textAt(t,k);if(t==='*'&&sumOf(a)!==h&&!log){const z=hist[k].get(h);if(!z)return'first';q[2]=merge(k,JSON.parse(z),r,JSON.parse(a||'null'));q[3]=sumOf(a);q[4]=null;if(COB.much(w))return'much';continue;}if(sumOf(a)!==h&&!(a!==undefined&&t==='items'&&h===0&&k.startsWith('wz'))){/* gone already, and he wants it gone too (two lots over the same tree): fine, unless he puts it down somewhere else */if(a===undefined&&r===null&&!log&&!puts){q[5]=1;continue;}return'first';}const o=q[4]=t==='*'?null:a===undefined?null:state[t][k];if(COB.hm.has(t+'\n'+k)&&COB.hm.get(t+'\n'+k)!==by)return'taken';
    if(log){const l=LG.get(t+'\n'+k);if(!l||!same(l[2],a)||!same(l[3],r===null?undefined:t==='*'?J(r):I.textOf(t,r)))return'bad';}
    if(t==='items'&&o&&!r)gone.push(o);}
  if(c.some(q=>q[5])){w.c=c.filter(q=>!q[5]);return judge(by,w);}
  for(const q of c){const[t,k,r,h,o]=q;if(t==='wild')continue;if(t==='*'){if(k==='water'&&!log){const A=state.water||{lakes:[],rivers:[]},S=new Set([...A.lakes,...A.rivers].map(J));if(!r||r.lakes.some(x=>!S.has(J(x)))||r.rivers.some(x=>!S.has(J(x))))return'bad';}continue;}
    if(o&&(!r||r.type!==o.type||t==='items'&&(o.type==='wreck'||o.type==='mailbox'||moved(o,r)))&&!log){const y=no(t,k,o);if(y&&!(y==='label'&&r)&&!(y!=='rocket'&&y!=='mailbox'&&o.lot&&slid(now_,o.lot)&&!r&&gone.includes(o)&&c.some(z=>z[0]==='items'&&z[2]&&!z[4]&&twin(o,z[2]))))return y;}
    if(o&&!r&&log){const y=no(t,k,o);if(y&&y!=='crop')return y;}
    if(!r)continue;if(r.bp)return'bad';
    if(t==='lots'){if(o){for(const f of LAB)if(J(o[f])!==J(r[f]))return'label';if((o.rs||o.bz)&&J(o.rm)!==J(r.rm))return'label';for(const f of['owner','sale','com','ncb'])if(o[f]===undefined)delete r[f];else r[f]=o[f];}else for(const f of[...LAB,'owner','sale','com','ncb'])delete r[f];if(Math.max(r.w,r.h)>maxSide()&&!(o&&r.w<=o.w&&r.h<=o.h))return'bad';}
    if(t==='items'){if(r.type==='wreck'||r.type==='mailbox'&&!o||r.tmp)return'bad';if(ITEM_BY[r.type].city)return'bad';const m=o||gone.find(x=>twin(x,r));for(const f of CONT)if(m&&m[f]!==undefined)r[f]=m[f];else delete r[f];if(ITEM_BY[r.type].grow&&!log){if(m)r.t0=m.t0;else r.t0=Date.now();}}
    if(r.lot){const n=now_.get('lots\n'+r.lot),F=n?n[2]:state.lots[r.lot];if(!F)return'first';if(r.i<-2||r.j<-2||r.i>F.w+2||r.j>F.h+2||(r.l||0)>mx+1)return'bad';}
    if((t==='windows'||t==='doors')&&!o){const n=now_.get('walls\n'+k),x=n?n[2]:state.walls[k];if(!x&&t==='windows')return'first';}}
  /* a lot that goes, with something on it he doesn't know of yet */
  for(const[t,k,r]of c)if(t==='lots'&&!r)for(const tb of['walls','floors','items'])for(const q in state[tb])if(state[tb][q].lot===k&&now_.get(tb+'\n'+q)?.[2]!==null)return'first';
  /* somebody else has built there in this moment */
  const LS=new Set(c.map(([t,k,r])=>t==='lots'?'':t==='items'&&r&&r.p&&!r.lot?'':r&&r.lot||'-'));if(lately(by,LS))for(const[t,k,r,h,o]of c){if(!r)continue;if(t==='lots'&&(!o||J(o.c)!==J(r.c)||o.w!==r.w||o.h!==r.h)){if(!c.some(q=>q[0]==='lots'&&q[1]!==k)&&!lotValid(r,k))return'room';}
    else if(t==='items'&&!o&&r.lot&&!now_.has('lots\n'+r.lot)&&!r.y&&!DEF(r.type).wall&&!DEF(r.type).fac&&!DEF(r.type).roof&&!DEF(r.type).pipe&&LF.has(r.lot)){const cut=gone.map(x=>Object.keys(state.items).find(z=>state.items[z]===x))[0];if(gone.length<2&&!lotFits(LF.get(r.lot),r,cut).ok)return'room';}
    else if(t==='items'&&!o&&r.p&&!r.lot&&!r.y&&gone.length<2&&!DEF(r.type).wild&&DEF(r.type).cat!=='wild'&&!freeOk(new THREE.Vector3(...r.p),radRec(r)*.8,Object.keys(state.items).find(z=>state.items[z]===gone[0])))return'room';}
  return'';};
const same2=(a,b)=>(a||'')===(b||''),slid=(M,l)=>!!M.get('lots\n'+l)?.[2],twin=(a,b)=>a.type===b.type&&CONT.every(f=>J(a[f])===J(b[f]))&&(!ITEM_BY[a.type].grow||a.t0===b.t0),moved=(a,b)=>['lot','l','i','j','gx','gy'].some(f=>a[f]!==b[f])||J(a.p)!==J(b.p);
/* --- what it costs: [the least, the most], wood and stone that come back, or a word why not --- */
const bill=w=>{let lo=0,hi=0,wood=0,stone=0;const both=n=>{lo+=n;hi+=n;},A=new Map(),Rm=new Map(),plus=(M,k,n)=>M.set(k,(M.get(k)||0)+n),fA=new Map();let plA=0,plR=0,nP=0,nR=0;
  for(const[t,k,r,h,o]of w.c){if(t==='wild')continue;
    if(t==='*'){if(k==='water'&&r){const X=state.water,g=X.lakes.filter(q=>!r.lakes.some(z=>J(z)===J(q))),v=X.rivers.length-r.rivers.length;if(g.length)both(Math.max(...g.map(q=>q[3]))>=BIG_LAKE?WATER_BIG:WATER_SMALL);if(v>0)both(v*WATER_SMALL);}continue;}
    if(t==='items'||t==='doors'||t==='windows'){const wr=t==='items'&&r&&isWild(r),wo=t==='items'&&o&&isWild(o);
      if(o&&r&&!wr&&!wo&&o.type!==r.type&&ITEM_BY[o.type]?.fac==='line'&&ITEM_BY[r.type]?.fac==='line'){const q=units(t,r)*DEF(r.type).price-units(t,o)*DEF(o.type).price;lo+=q;hi+=Math.max(0,q);if(!avail(DEF(r.type)))return'locked';continue;}
      if(r&&!wr)plus(A,UID(r),units(t,r));if(o&&!wo)plus(Rm,UID(o),units(t,o));if(t==='items'){const e=(r?sofaExtra(r):0)-(o?sofaExtra(o):0);if(e>0)hi+=e;else lo+=e;}continue;}
    if(t==='walls'){const v=x=>x&&x.style==='log'&&x.pw!==1?wallCost([x]):0;lo+=v(r)-v(o);hi+=v(r);wood+=(o?wallWood(o):0)-(r?wallWood(r):0);if(r&&(!o||o.style!==r.style))fA.set('w'+r.style,1);if(o)fA.has('w'+o.style)||fA.set('w'+o.style,0);continue;}
    if(t==='floors'){lo+=(r&&r.pd||0)-(o&&o.pd||0);hi+=r&&r.pd||0;const p=x=>x&&!x.pd&&!x.ceil&&!k.endsWith('|c')?FLOOR_BY[x.style]?.price||0:0;const q=p(r)-p(o);w.fl=(w.fl||0)+q;if(r&&(!o||o.style!==r.style))fA.set('f'+r.style,1);if(o)fA.has('f'+o.style)||fA.set('f'+o.style,0);continue;}
    if(t==='lots'){const a=o?o.w*o.h:0,b=r?r.w*r.h:0;if(b>=a){both((b-a)*LOT_TILE);if(r){if(o&&o.ps)r.ps=o.ps;else delete r.ps;}}else{const s=Math.min(o.ps||0,(a-b)*LOT_STONE);stone+=s;both(-(a-b-s/LOT_STONE)*LOT_TILE);if(r){const p=(o.ps||0)-s;if(p)r.ps=p;else delete r.ps;}}continue;}
    if(t==='bridges'){const v=x=>{try{const p=x&&skyPath(x.a,x.b,x.m);return p?Math.max(x.pd||0,Math.ceil(p.len)):null;}catch(e){return null;}},a=v(o),b=v(r);if(r&&b===null||o&&a===null){hi+=2e5;if(o&&!r)lo-=0;}else if(!r)lo-=Math.floor(a*SKY_PRICE/2);else both(Math.max(0,b-(a||0))*SKY_PRICE);continue;}
    if(t==='fills'){try{if(!r)lo-=Math.floor(fillCost(o)/2)+fillPaid(o);else{const q=fillCost(r);if(!q&&!fillShape(r)){hi+=2e5;continue;}const d=Math.max(0,q-(o?fillCost(o):0))+fillPaid(r)-(o?fillPaid(o):0);lo+=d;hi+=Math.max(d,0)+fillFloorCost(r);}}catch(e){hi+=2e5;}continue;}
    if(t==='plines'){if(o){plR+=o.fr?0:o.pd||0;nR++;}if(r){if(r.fr&&!(o&&o.fr))delete r.fr;nP++;plA+=r.fr?0:r.pd||0;if(!nR&&!o&&!w.c.some(q=>q[0]==='plines'&&q[4])){let m=0;try{m=PLINE.cost(r.s,PLINE.len(r));}catch(e){}if((r.pd||0)<m*.8){plA+=m-(r.pd||0);r.pd=m;}}}continue;}}
  if(w.fl>0){lo+=w.fl;hi+=w.fl;}lo+=plA-plR;hi+=Math.max(plA,0);for(const[s,n]of fA)if(n&&!avail(s[0]==='w'?WALL_BY[s.slice(1)]:FLOOR_BY[s.slice(1)])&&!w.c.some(q=>q[4]&&!q[2]&&q[4].style===s.slice(1)))return'locked';
  const biz=[];for(const id of new Set([...A.keys(),...Rm.keys(),...Object.keys(w.st)])){const x=DEF(id),a=A.get(id)||0,g=Rm.get(id)||0;let s=w.st[id]||0;if(s<0&&stored(id)<-s)return'first';if(s>g)s=g;w.st[id]=s;const n=a-g+s;if(!x)return'bad';
    if(n>0){if(x.craftOnly||x.city||!avail(x)&&x.type!=='steps'&&id!=='steps')return'locked';both(Math.round(n*(x.price||0)));for(let i=0;i<Math.min(n,500);i++)biz.push(id);}else if(n<0)lo-=Math.floor(soldP(x)*-n/2+.001);}
  if(biz.length)both(bizMany(biz));return{lo:Math.floor(lo),hi:Math.ceil(hi),wood,stone};};
/* --- done --- */
const apply=(by,w)=>{const g=GS(by),y=judge(by,w);if(y)return y;const log=w.u&&g.log.get(w.u);let c=0;const b=log?null:bill(w);if(typeof b==='string')return b;
  if(log){const m=Math.abs(log.cr);c=Math.max(-m,Math.min(m,Math.round(w.cr)));if(c*log.cr>0)c=0;for(const t in w.st){const l=-(log.st[t]||0);w.st[t]=l<0?Math.max(l,Math.min(0,w.st[t])):Math.min(l,Math.max(0,w.st[t]));if(stored(t)+w.st[t]<0)return'first';}}else c=Math.max(b.lo,Math.min(b.hi,Math.round(w.cr)));
  if(crFree())c=0;if(c>0&&state.credits<c)return'money';
  const before=w.c.map(([t,k])=>textAt(t,k));
  for(const[t,k,r,h,o]of w.c)if(t==='lots'&&r&&(!o||J([o.c,o.ex,o.w,o.h])!==J([r.c,r.ex,r.w,r.h])))clearNature(r);
  for(const[t,k,r]of w.c)if(t==='wild'){const X=state.wild&&(state.wild.x||(state.wild.x={}));if(!X)continue;if(r===null)delete X[k];else X[k]=r;WCL.again(parseInt(k,36));}
  for(const[t,k,r]of w.c)if(t!=='wild')I.put(t,k,t==='*'||r===null?r:JSON.parse(J(r)));
  for(const t in w.st)if(w.st[t]){const n=stored(t)+w.st[t];if(n>0)state.storage[t]=n;else delete state.storage[t];}
  const L=lkOk(w.lk);if(w.lk){const S={...(state.stLk||{})};for(const t of Object.keys(w.lk))if(has(ITEM_BY,t)||has(WIN_BY,t)||has(DOOR_BY,t)){const q=(L&&L[t]||[]).slice(-stored(t)||1e9);if(stored(t)&&q.length)S[t]=q;else delete S[t];}if(Object.keys(S).length)state.stLk=S;else delete state.stLk;}
  if(w.dn){const D=dnOk(w.dn),S={...(state.stDna||{})};for(const t of Object.keys(w.dn))if(has(SEED_T,t)){if(D&&D[t])S[t]=D[t].slice(-200);else delete S[t];}state.stDna=S;}
  if(b){if(b.wood>0)matAdd('wood',b.wood);if(b.stone>0)matAdd('stone',b.stone);}if(c&&!crFree())state.credits-=c;COB.fcr=(COB.fcr||0)-c;COB.fst=COB.fst||{};for(const t in w.st)COB.fst[t]=(COB.fst[t]||0)+w.st[t];
  const lc=w.c.map(([t,k],i)=>[t,k,textAt(t,k),before[i]]);for(const q of lc)COB.D.set(q[0]+'\n'+q[1],++COB.fn);g.log.set(w.n,{c:lc,cr:c,st:{...w.st}});if(g.log.size>120)g.log.delete(g.log.keys().next().value);COB.note(by,w.c.map(q=>[q[0],q[1],q[2],q[4]]));tally(by,w,c);return'';};COB.fn=0;
/* what he built, now and then in one short line */
const TL=new Map(),tally=(by,w,c)=>{let a=0,r=0,m=0;for(const[t,k,x,h,o]of w.c){if(t==='wild')continue;if(!x)r++;else if(!o&&t!=='*')a++;else m++;}const g=TL.get(by)||{n:0,c:0,t0:now()};g.n+=Math.max(a,r)+m;g.c+=c;g.t=now();TL.set(by,g);};
const tell=()=>{for(const[id,g]of TL)if(now()-g.t>4000||now()-g.t0>25000){TL.delete(id);if(!g.n)continue;const p=CO.P.get(id);if(p)say(`${p.n} · ${g.n} thing${g.n===1?'':'s'}${g.c&&!crFree()?` · ${g.c<0?'+':''}₵ ${fmt(Math.abs(g.c))}`:''}`,true);}};
/* a selected thing somebody else has just taken away */
const tidy=COB.tidy=()=>{try{if(popSel&&['items','doors','windows','lots'].includes(popSel.kind)&&!popInfo(popSel))closePop();if(selLot&&!state.lots[selLot])deselectLot();else if(selLot)showArrows();if(selWall)deselectWall();if(fillEdit&&fillEdit.id&&!state.fills?.[fillEdit.id])closeFillPanel();}catch(e){console.error('friends',e);}};
const work=()=>{if(!host()||COB.hold()||LND.on||flight)return;let did=0,t0=now();for(const p of CO.P.values()){const g=GO.get(p.id);if(!g)continue;while(g.q.has(g.n+1)){const w=g.q.get(g.n+1);if(!COB.pace(g,w))break;g.q.delete(++g.n);let y;try{y=apply(p.id,w);}catch(e){console.error('friends wish',e);y='bad';}COW.ack.push([p.id,w.n,y||0]);if(!y){did=1;for(const[t,k]of w.c)if(t!=='wild')I.see(t,k);else did=2;}if(now()-t0>12)break;}}
  if(did){try{I.draw(1e9);tidy();COB.self=1;commit();}catch(e){console.error('friends',e);}finally{COB.self=0;}I.whole();if(!fp)renderTray();}else if(COW.ack.length)I.flush();};
/* ================= in whose hands ================= */
let hk='';const holds=()=>{const S=new Set();if(moving&&moving.copy==null){S.add('items\n'+moving.key);for(const q of moving.seats||[])S.add('items\n'+q[0]);}if(drag&&drag.lot&&['resize','lotmove','lotturn'].includes(drag.type))S.add('lots\n'+drag.lot);if(PULL.on&&PULL.on.lot)S.add('lots\n'+PULL.on.lot);if(CUZ.on&&popSel&&['items','doors','windows'].includes(popSel.kind))S.add(popSel.kind+'\n'+popSel.key);return[...S].sort();};
const hold=L=>{const j=L.join('\t');if(j===hk)return;hk=j;if(host())took('h',L);else if(guest())CO.send('bh',L);};
const took=(id,L)=>{let c=0;for(const[k,v]of[...COB.hm])if(v===id&&!L.includes(k)){COB.hm.delete(k);c=1;}for(const k of L)if(!COB.hm.has(k)){COB.hm.set(k,id);c=1;}if(c||L.some(k=>COB.hm.get(k)!==id))tellS();};
const tellS=()=>{if(host())CO.send('bs',{b:[...COB.bs],h:[...COB.hm]});mark();CO.changed();};
CO.kind('bh',{from:'any',clean:(d,by)=>host()&&may(by)&&Array.isArray(d)&&d.length<200&&d.every(k=>typeof k==='string'&&k.length<100)?d:null,do:(d,by)=>{const g=GS(by);g.hb=now();if(!B.has(by)){B.set(by,g);COB.bs.add(by);tellS();}took(by,d);}});
CO.kind('bs',{from:'host',clean:d=>{d=C.obj(d);const id=/^[h1-7]$/;return d&&Array.isArray(d.b)&&Array.isArray(d.h)?{b:d.b.filter(q=>id.test(q)).slice(0,8),h:d.h.slice(0,2000).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&id.test(q[1]))}:null;},do:d=>{COB.bs=new Set(d.b);COB.hm=new Map(d.h.map(q=>[q[0],q[1]]));mark();CO.changed();
  if(COB.on)for(const k of hk?hk.split('\t'):[]){const v=COB.hm.get(k);if(v&&v!==CO.id){let_go();say1(`${name(v)} has that`);break;}}}});
const other=(t,k)=>{if(!CO.role)return'';const v=COB.hm.get(t+'\n'+k);return v&&v!==CO.id?v:'';},free=(t,k)=>{const v=other(t,k);if(v){say1(`${name(v)} has that`);return false;}return true;};
/* a click on something that isn't his, or that somebody else holds */
const mayTake=(t,k)=>{if(!CO.role||!state)return true;if(!free(t,k))return false;if(!COB.on)return true;const y=t==='lots'?noLot(k):no(t,k,state[t]&&state[t][k]);if(y){say1(why(y));return false;}if(t==='items')for(const q of topsOn(k,state.items[k]||{})){const z=no('items',q,state.items[q]);if(z){say1(why(z));return false;}}return true;};
{const f0=startMove;startMove=function(k){if(!mayTake('items',k))return;const r=f0.apply(this,arguments);hold(holds());return r;};}
{const f0=del;del=function(t,k){if(!mayTake(t,k))return;return f0.apply(this,arguments);};}
{const f0=removeLot;removeLot=function(id){if(!mayTake('lots',id))return;return f0.apply(this,arguments);};}
{const f0=openPop;openPop=function(o){const u=o&&o.userData;if(CO.role&&u&&['items','doors','windows'].includes(u.kind)&&CUZ.on&&!free(u.kind,u.key))return;const r=f0.apply(this,arguments);if(CO.role)hold(holds());return r;};}
addEventListener('click',e=>{if(!CO.role||!popSel||!e.target.closest)return;const b=e.target.closest('#pop [data-p],#pop [data-lb],#rmPan button,#objIcons button');if(!b)return;const p=b.dataset.p;if(['store','sell','move','rmlot'].includes(p)&&!(p==='rmlot'?mayTake('lots',popSel.key):mayTake(popSel.kind,popSel.key))||COB.on&&b.closest('#rmPan')&&popSel.kind==='lots'&&no('lots',popSel.key,state.lots[popSel.key])){e.stopImmediatePropagation();e.preventDefault();}},true);
/* labels of a business are the host's */
const labT=/^(bzl:|rlabel$|unlabel$)/;{const f0=doAct;doAct=function(a){if(COB.on&&labT.test(a)){say1(why('label'));return;}return f0.apply(this,arguments);};}
/* ================= the hammer, and where he stands ================= */
const mark=()=>{for(const[id,X]of COP.P)if(X.el)X.el.classList.toggle('coBld',COB.bs.has(id));};
let row=null;const wrapOut=()=>{const f0=COP.out;if(!f0||f0.cob)return;COP.out=function(r){if(r.length>1)row=r;else if(row&&!fp&&!intro&&!flight&&!LND.on&&(COB.on||host()&&CO.home1())){const q=[r[0],...JSON.parse(J(row.slice(1)))],p=q[9];if(p){for(const k of['q','m','S','U','u','J','j','v','F'])delete p[k];}r=q;}else if(fp)row=null;return f0(r);};COP.out.cob=1;};
/* ================= he'd like to build (the host) ================= */
let el=null,askK='';const ask=()=>{const L=host()?[...asked.keys()].filter(id=>CO.P.has(id)&&!may(id)):[],id=L[0],k=id?id+name(id):'';if(k===askK)return;askK=k;if(!el){if(!id)return;el=document.createElement('div');el.id='cobAsk';el.setAttribute('role','status');el.innerHTML='<span></span><button type="button" class="yes"><kbd></kbd>Allow</button><button type="button" class="no" aria-label="Not now">×</button>';el.querySelector('.yes').onclick=()=>yes();el.querySelector('.no').onclick=()=>{asked.delete(el._id);askK='-';ask();CO.changed();};for(const t of['pointerdown','mousedown'])el.addEventListener(t,e=>e.stopPropagation());document.body.appendChild(el);}
  el.hidden=!id;if(id){el._id=id;el.querySelector('span').textContent=name(id)+' would like to build';el.querySelector('kbd').textContent=kbName('KeyZ');cue('tap');}},yes=()=>{const id=el&&!el.hidden&&el._id;if(!id)return;cue('swap');COB.allow(id,true);};
COB.key=e=>{/* a guest's keys: B opens and closes the menu, in it G shows the grid; the others stay shut */if(!there())return false;if(e.code==='KeyB'){if(e.repeat)return false;if(!$('pins').hidden||!$('menuWrap').hidden||dlg||flight||LND.on||VIT.down||fp&&(fp.hs||fp.dive))return false;tog();return false;}return COB.on&&!fp&&e.code==='KeyG';};
const tog=()=>{if(fp)buildHere();else backHere();};
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#bEdit,#pEdit');if(!b||!there())return;e.stopImmediatePropagation();e.preventDefault();$('pins').hidden=true;tog();},true);
addEventListener('keydown',e=>{if(e.code!=='KeyZ'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!el||el.hidden||COS.typing||e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;e.preventDefault();e.stopImmediatePropagation();yes();},true);
/* ================= the switches in "who's here" (COS.knobs, and COB.bar in VW.host of 13zy-co-7screen) ================= */
/* the hammer on a portrait: at the host's a switch, at everybody else's a sign beside who builds */
COS.knobs.push({id:'build',art:`<g transform="rotate(40 22 22)" fill="#8a5a34" stroke="#14112b" stroke-width="5" stroke-linejoin="round" paint-order="stroke"><path d="M19.800 15L19.200 35.500C20.600 37 23.600 37 25 35.500L24.300 15Z"/><path fill="#e8523f" d="M13 7.500C18 6.400 26 6.400 30 7.600L34 7L34.300 16.600L30 16C26 17.200 18.500 17.200 15.500 16.200C11.500 15.800 8 14 5.600 10.600C7.800 8.800 10.400 7.900 13 7.500Z"/></g>`,show:w=>host()&&!w.me,on:w=>may(w.id),title:(w,on)=>on?'May build':'Let build',click:w=>COB.allow(w.id,!may(w.id))},{id:'builds',art:`<g transform="rotate(40 22 22)" fill="#8a5a34" stroke="#14112b" stroke-width="5" stroke-linejoin="round" paint-order="stroke"><path d="M19.800 15L19.200 35.500C20.600 37 23.600 37 25 35.500L24.300 15Z"/><path fill="#e8523f" d="M13 7.500C18 6.400 26 6.400 30 7.600L34 7L34.300 16.600L30 16C26 17.200 18.500 17.200 15.500 16.200C11.500 15.800 8 14 5.600 10.600C7.800 8.800 10.400 7.900 13 7.500Z"/></g>`,show:w=>!host()&&COB.bs.has(w.id),on:()=>true,title:()=>'Builds'});
COB.bar=(el,btn)=>{const e=el('div','coBar');e.setAttribute('role','radiogroup');e.setAttribute('aria-label','Friends may build');e.append(el('span','','Friends may build'));const L=['Off','The ones I choose','Everybody'].map((x,i)=>{const b=btn('coKick',x,()=>{cue(i?'swap':'off');COB.mode(i);});b.setAttribute('role','radio');e.append(b);return b;});e.up=()=>L.forEach((b,i)=>{b.classList.toggle('on',mode()===i);b.setAttribute('aria-checked',mode()===i);});return e;};
/* ================= every frame, four times a second ================= */
let sT=0;const beat=()=>{if(host()){for(const p of CO.P.values())if(p.here)info(p,GS(p.id));tell();for(const[id,g]of B)if(now()-(g.hb||0)>7000)dropB(id);if(asked.size){for(const id of asked.keys())if(!CO.P.has(id))asked.delete(id);ask();}if(document.hidden)work();}mark();};
CO.tick.push(dt=>{if(host()){if(GO.size)work();hold(fp?[]:holds());return;}if(!guest())return;if(COB.on){if(fp||!there()){COB.off();return;}hold(holds());/* a sign of life, with what he holds: without it (his line is broken) the host lets go of it */if(now()-sT>2000){sT=now();CO.send('bh',hk?hk.split('\t'):[]);}}});
CO.pulse.push(()=>{beat();wrapOut();});
{const c0=commit;commit=function(){const r=c0.apply(this,arguments);if(CO.role==='host')keepH();if(COB.on&&!COB.self)try{COB.after?COB.after(mine):mine();}catch(e){console.error('friends build',e);}else if(host()&&!COB.self&&COB.after)try{COB.after(null);}catch(e){console.error('friends build',e);}return r;};}
CO.when('leave',id=>{if(!host()){return;}GO.delete(id);ok.delete(id);asked.delete(id);TL.delete(id);if(B.has(id)||COB.bs.has(id)||[...COB.hm.values()].includes(id))dropB(id);ask();});
CO.when('join',id=>{if(host()&&knows(id))ok.add(id);if(host())queueMicrotask(()=>{if(COB.bs.size||COB.hm.size)tellS();});});
const clear=()=>{GO.clear();B.clear();ok.clear();asked.clear();TL.clear();W.clear();P.clear();COB.bs.clear();COB.hm.clear();COB.D.clear();COB.G=null;HK=new Set();sent=0;hk='';row=null;waiting=0;sl=null;recent.length=0;ask();};
CO.when('start',()=>{clear();for(const k in hist)hist[k].clear();keepH();});
/* the planet is closed, or the line is gone: the menu closes, what he holds goes back */
CO.when('end',(why,role)=>{if(role==='guest'&&COB.on)COB.close();clear();});
let was='';CO.watch(()=>{const s=CO.st;if(s==='lost'&&was!=='lost'&&COB.on){COB.close();say1('The line broke');}was=s;});
COB.stat=()=>({on:COB.on,may:COB.may(),wait:W.size,pend:P.size,sent,cr,hold:hk,q:[...GO].map(([k,g])=>[k,g.n,g.q.size]),bs:[...COB.bs],hm:[...COB.hm]});
}
