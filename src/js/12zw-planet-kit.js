/* ---------- the planet kit: careers, contracts, shops, workshops, collections, talk, marks and goals, the same on every planet ----------
   A planet calls PW.def(world,{...}) once, at the top level of its file. More calls for the same world are merged (lists by id), so several files can add to it.
     name   what the panel is called (else the world's name) · job 'Miner' · acc the planet's colour · dark the panel's dark colour (else worked out)
     ranks  [{n:'Digger', at:150 (career points; else PW.AT), gets:['Steel pick'] short texts on the card, pay:{cr,res,item}, ok:S=>bool a condition besides the points (never ask PW.rank in it), needs:S=>[['3 places at level 2',done]] what the Career page says of it}] · star points per star after the last rank · onRank(rank)
     builds 1 = the player builds on this planet: things bought or won go to the storage here (else to the storage of his own planet, on his next visit)
     board  {who:'Foreman', slots:4 offers, take:3 at a time, tpl:[...]}   a template: {id, r, to (ranks it's offered at), w weight, on(S), make(rnd,rank)=>contract, start(c,S), end(c,S), fail(c,S), prog(c,S)=>[have,need]}
            a contract (it's saved: plain data only) {t title, ic, need:{iron:40} handed in at the panel  or  key:'felled', n:12 a counter that has to go up by n, pay:{cr,pts,res,item}, secs time limit}
            PW.fair(w,minutes) → {cr,pts} that this much work is worth at the player's rank (RULES.md, money)
     shop   {sell:[{k:'iron', p:12 (or (S)=>price), r, fix:1 no daily price}], buy:[{k:'rope', n:5, p:120, r, need}, {item:'mlantern', p:900, r}, {id, t:'Name', ic, p, r, need, get(S), has(S)}]}
     ups    [{id, n:'Backpack', ic, lv:[{t:'30 ore'},{t:'60 ore', cr:400, need:{iron:20}, r:2}, ...]}]   the first level is what everybody has
     album  [{id, n, ic, g:'Fossils', r:1 rare}] · sets {Fossils:{cr,pts,res,item}} what a complete group pays
     tabs   [{id, n, r rank it opens at, html(S), click(f,arg,S,el), live:1 drawn again twice a second}]   buttons: data-f="name:arg"      stats [{t:'Ore dug', key:'ore'}] on the Career page
   PW.S(w) the planet's saved object: ask for it each time, never keep it (saves are swapped); small and plain (under 20 KB); PW.save() after a change (written within 3 s)
   PW.pts(w,n,p) · PW.rank(w) · PW.star(w) · PW.count(w,key,n) · PW.n(w,key) · PW.up(w,id) · PW.found(w,id) · PW.has(w,id) · PW.give({cr,pts,res,item},w,p) · PW.post(item,n)
   PW.open(w,tab,{far:1} only to look) · PW.close() · PW.opened()   PW.take(w,id) · PW.active(w) contracts you have · PW.step(w,tpl id,n) moves a contract on by hand
   PW.spot(w,{id (replaces the one with this id), at:()=>point, r:2, t, a, on, use, y height of the point over the ground you stand on}) → {off()} · PW.clear(w) forgets a world's spots and marks (when it's made anew)
   PW.say(id,name,lines,answers [[text,fn]],{pitch, end:fn}) · PW.mark(w,()=>[{at, ic, c, edge, far, t, pr 0..1}]) · PW.goal(w,[{id,t,s,done,n,on,pts,cr}]) one after the other
   PW.float(p,text,cls) · PW.card({t,n,sub,gets,rows:[['Served','12']],stars 0..5,ic,acc,secs,big:1 fanfare}) · PW.pick({t,acc,cards:[{n,ic,rows:['+1 heart'],tag,c}]},i=>{}) choose one of up to four
   PW.hud({t:'Shift', s:'12 served', pr:.4, secs:90}) or PW.hud(null): the strip at the top for something running
   PW.every(w,key,secs) · PW.day() · PW.rnd(seed) → ()=>0..1 · PW.ic(x) an icon: drawn svg, a material, an item · PW.IC the kit's own · PW.time(secs) 'm:ss' · PW.dev(w,rank) for tests */
var PW={W:{},AT:[0,120,400,1000,2100,3900,6600,10400,15500,22000]};
{
const W=PW.W,K0=()=>({p:0,c:{},b:{off:[],got:[],seq:1,next:0,done:0},u:{},a:{},e:{},g:{},s:{}}),seen=new WeakSet();
const sv=(d,f)=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" fill="${f||'none'}">${d}</g></svg>`;
PW.IC={
  star:sv('<path d="M16 3.500l3.800 8 8.700 1.100-6.400 6 1.700 8.700L16 23l-7.800 4.300 1.700-8.700-6.400-6 8.700-1.100z"/>','#ffd84a'),
  medal:sv('<path d="M9 3h5l3 8M23 3h-5l-3 8" fill="#e4574a"/><circle cx="16" cy="19.500" r="8.500" fill="#ffd84a"/><path d="M16 14.500l1.500 3.200 3.500.4-2.600 2.400.7 3.500-3.100-1.800-3.100 1.800.7-3.500-2.600-2.400 3.500-.4z" fill="#fff"/>'),
  lock:sv('<path d="M10 14V10a6 6 0 0 1 12 0v4" stroke-width="3"/><rect x="6.500" y="14" width="19" height="13.500" rx="3.500" fill="#cfc6d8"/><path d="M16 19v4"/>'),
  ok:sv('<circle cx="16" cy="16" r="12.500" fill="#6fd37a"/><path d="M10 16.500l4.200 4.200L22.500 12" stroke="#fff" stroke-width="3.600"/>'),
  x:sv('<path d="M8 8l16 16M24 8L8 24" stroke-width="4"/>'),
  time:sv('<circle cx="16" cy="17.500" r="10.500" fill="#fff"/><path d="M16 11.500v6l4 2.500M13 3.500h6"/>'),
  paper:sv('<path d="M8 4h12l5 5v19H8z" fill="#fff"/><path d="M20 4v5h5M12 14h9M12 18.500h9M12 23h5"/>'),
  crate:sv('<path d="M4 10l12-5.500L28 10v13l-12 5.500L4 23z" fill="#d9a35c"/><path d="M4 10l12 5.500L28 10M16 15.500v13"/>'),
  hammer:sv('<path d="M13.500 13L5 24.500l3.500 3L17.500 16.500" fill="#d9a35c"/><path d="M10 9.500L16 4l11 9.500-4.500 5z" fill="#cfd6e4"/>'),
  book:sv('<path d="M5 6c4-1.500 8-1 11 1.500C19 5 23 4.500 27 6v19c-4-1.500-8-1-11 1.500C13 24 9 23.500 5 25z" fill="#fff"/><path d="M16 7.500V26"/>'),
  coin:sv('<ellipse cx="16" cy="16" rx="11.500" ry="12" fill="#ffd84a"/><path d="M20 11.500c-5-3.500-9 0-9 4.500s4 8 9 4.500M14.500 6.500v19"/>'),
  hand:sv('<path d="M9 17V9.500a2.200 2.200 0 0 1 4.400 0V7a2.200 2.200 0 0 1 4.400 0v2a2.200 2.200 0 0 1 4.400 0v9c0 6-3 9.500-7.500 9.500-4 0-5.500-2-8.500-7.500-1.300-2.500 1.300-4 2.800-3z" fill="#fff"/>'),
  q:sv('<path d="M11 11.500c0-7 11-7 11-.5 0 5-5.500 4.500-5.500 9M16.500 26v.1" stroke="#8a7f9c" stroke-width="4"/>'),
  up:sv('<path d="M16 5l10 11h-6v11h-8V16H6z"/>','#6fd37a'),down:sv('<path d="M16 27L6 16h6V5h8v11h6z"/>','#ff8a72')};
const IC=PW.IC,num=n=>fmt(Math.round(n)),cr=n=>'₵'+num(n),live=()=>!!(fp&&state&&profile&&!flight),K=w=>PW.S(w).k;
const merge=(A,B)=>{const L=[...(A||[])];for(const b of B||[]){const k=b.id||b.k||b.item||b.key,i=k==null?-1:L.findIndex(a=>(a.id||a.k||a.item||a.key)===k);if(i<0)L.push(b);else L[i]={...L[i],...b};}return L;};
/* ================= data ================= */
PW.def=(w,o)=>{const D=W[w]||(W[w]={w,job:'',acc:'#ffd84a',ranks:[{n:'Beginner'}],star:6000,ups:[],album:[],tabs:[],stats:[],sets:{},board:null,shop:null,spots:[],marks:[],goals:[]});
  for(const k in o)if(k==='ups'||k==='album'||k==='tabs'||k==='stats')D[k]=merge(D[k],o[k]);else if(k==='board')D.board={slots:4,take:3,who:'Contracts',...(D.board||{}),...o.board,tpl:merge(D.board&&D.board.tpl,o.board.tpl)};
    else if(k==='shop')D.shop={sell:merge(D.shop&&D.shop.sell,o.shop.sell),buy:merge(D.shop&&D.shop.buy,o.shop.buy)};else if(k==='sets')Object.assign(D.sets,o.sets);else D[k]=o[k];
  return D;};
PW.S=w=>{const A=profile.pw||(profile.pw={}),S=A[w]||(A[w]={});if(!seen.has(S)){seen.add(S);const k=S.k||(S.k={}),b=K0();for(const q in b)if(k[q]===undefined)k[q]=b[q];}return S;};
let dirty=0;PW.save=()=>{dirty=dirty||performance.now();};const flush=()=>{if(dirty&&profile){dirty=0;saveProfile();}};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
PW.rnd=s=>{let a=hash(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
PW.day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
PW.every=(w,key,secs)=>{const E=K(w).e,t=Date.now();if(E[key]&&t-E[key]<secs*1000&&t>=E[key])return false;E[key]=t;PW.save();return true;};
PW.time=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
/* ================= career ================= */
const at=(D,i)=>D.ranks[i]&&D.ranks[i].at!=null?D.ranks[i].at:i<10?PW.AT[i]:22000+(i-9)*8000;
const opens=(D,i)=>{const q=D.ranks[i];if(!q.ok)return true;try{return !!q.ok(PW.S(D.w));}catch(e){return false;}};
PW.rank=w=>{const D=W[w];if(!D)return 1;const n=D.ranks.length;if(CREATIVE)return n;const k=K(w);let r=Math.min(n,k.r||1);while(r<n&&k.p>=at(D,r)&&opens(D,r))r++;return r;};/* k.r: the rank he has had his card for; it's never taken away */
PW.star=w=>{const D=W[w];return D&&!CREATIVE&&PW.rank(w)>=D.ranks.length?Math.max(0,Math.floor((K(w).p-at(D,D.ranks.length-1))/D.star)):0;};
/* how far to the next rank (or star): [have, need] */
const far=w=>{const D=W[w],r=PW.rank(w),p=K(w).p;if(r<D.ranks.length)return[p-at(D,r-1),at(D,r)-at(D,r-1)];const q=p-at(D,r-1);return[q%D.star,D.star];};
PW.pts=(w,n,p)=>{const D=W[w];if(!D||CREATIVE||!(n>0))return;n=Math.max(1,Math.round(n));K(w).p+=n;PW.save();if(p)PW.float(p,'+'+num(n),'pt');check(w);QST.t=0;};
/* a new rank or star? (after points, and now and then: a rank can also wait for its condition) */
const check=w=>{const D=W[w],k=K(w),r0=k.r||1,s0=k.st||0,r=PW.rank(w),s=PW.star(w);if(CREATIVE||r<=r0&&s<=s0)return;k.r=r;k.st=s;PW.save();QST.t=0;
  for(let i=r0;i<r;i++){const q=D.ranks[i];give(q.pay,w);PW.card({t:`${D.job||PW.name(w)} · rank ${i+1}`,n:q.n,gets:[...(q.gets||[]),...says(q.pay)],ic:IC.medal,acc:D.acc,big:1});if(D.onRank)try{D.onRank(i+1);}catch(e){console.error(e);}}
  if(s>s0)PW.card({t:D.ranks[D.ranks.length-1].n,n:`Star ${s}`,ic:IC.star,acc:D.acc,big:1});};
PW.count=(w,key,n=1)=>{const c=K(w).c;c[key]=(c[key]||0)+n;PW.save();return c[key];};PW.n=(w,key)=>K(w).c[key]||0;
PW.name=w=>(W[w]&&W[w].name)||worldName(w);
PW.fair=(w,min=5)=>{const r=PW.rank(w)-1,D=W[w],n=Math.max(1,(D?D.ranks.length:10)-1),c=100*Math.pow(10,r/n)*min,q=c>2e3?100:c>500?50:10;return{cr:Math.round(c/q)*q,pts:Math.max(5,Math.round(c/7.5/5)*5)};};
/* what you're given: money, materials (bag), things (storage), points */
PW.post=(t,n=1,w)=>{const D=W[w||here()],h=here();if(h==='nhome'||h==='home'||D&&D.builds&&D.w===h){stash(t,n);try{save();renderTray();}catch(e){}return;}const B=profile.pwBox||(profile.pwBox={});B[t]=(B[t]||0)+n;PW.save();};
function give(o,w,p){if(!o)return;if(o.cr&&!CREATIVE){state.credits=(state.credits||0)+o.cr;if(p)PW.float(p,'+'+cr(o.cr));wallet();}let bag=0;for(const k in o.res||{}){profile.res[k]=(profile.res[k]||0)+o.res[k];bag=1;}if(bag){PW.save();try{renderInv();hotSig='';renderHot();}catch(e){}}for(const t in o.item||{})PW.post(t,o.item[t],w);if(o.pts&&w)PW.pts(w,o.pts,o.cr?null:p);}
PW.give=give;const wallet=()=>{const c=$('credits');if(c&&!crFree())c.textContent='₵ '+fmt(state.credits||0);};
const nm=k=>k in ITEM_BY&&!INV.find(x=>x[0]===k)?ITEM_BY[k].name:nameOf(k);
/* 4 gears, 2 iron bars: things you count get an s */
PW.many=(n,s)=>n>1&&/(bar|gear|geode)$/i.test(s)?s+'s':s;
const says=o=>{const L=[];if(!o)return L;if(o.cr&&!CREATIVE)L.push(cr(o.cr));for(const k in o.res||{})L.push(`${num(o.res[k])} ${PW.many(o.res[k],nm(k))}`);for(const t in o.item||{})L.push((o.item[t]>1?o.item[t]+' ':'')+nm(t));return L;};
PW.ic=x=>{if(typeof x==='function')x=x();if(!x)return IC.paper;if(x[0]==='<')return x;if(IC[x])return IC[x];if(ICON[x])return ICON[x];const t=ITEM_BY[x];return t&&t.icon?`<img src="${t.icon}" alt="">`:IC.crate;};
/* ================= contracts ================= */
const tpl=(w,id)=>{const D=W[w];return D&&D.board?D.board.tpl.find(t=>t.id===id):null;};
PW.active=w=>W[w]?K(w).b.got:[];
function offer(w){const D=W[w],B=K(w).b,r=PW.rank(w),S=PW.S(w),busy=new Set([...B.off,...B.got].map(c=>c.tp));let L=D.board.tpl.filter(t=>t.make&&(t.r||1)<=r&&r<=(t.to||99)&&(!t.on||t.on(S)));if(!L.length)return null;const F=L.filter(t=>!busy.has(t.id));if(F.length)L=F;
  let s=0;for(const t of L)s+=t.w||1;let x=Math.random()*s,T=L[0];for(const t of L){x-=t.w||1;if(x<=0){T=t;break;}}const id=B.seq++,q=T.make(PW.rnd(w+id+Date.now()),r);return q?{...q,id,tp:T.id,t0:Date.now()}:null;}
function boardTick(w){const D=W[w];if(!D.board)return;const B=K(w).b,t=Date.now(),look=PWP.w===w;if(!look){const n=B.off.length;B.off=B.off.filter(c=>t-c.t0<(25+c.id%17)*6e4&&tpl(w,c.tp));if(B.off.length!==n)PW.save();}
  if(B.off.length<D.board.slots&&(t>=B.next||!B.off.length||B.next>t+2e5)){let c=null;try{c=offer(w);}catch(e){if(!D.err){D.err=1;console.error(e);}}if(c){B.off.push(c);PW.save();}B.next=t+(B.off.length<3?2e3:6e4);}}
PW.prog=(w,c)=>{const T=tpl(w,c.tp);if(T&&T.prog)return T.prog(c,PW.S(w));if(c.need){let h=0,n=0;for(const k in c.need){const q=c.need[k],i=c.in&&c.in[k]||0;n+=q;h+=Math.min(q,i+(CREATIVE?q:profile.res[k]||0));}return[h,n];}return[Math.max(0,Math.min(c.n||1,(c.key?PW.n(w,c.key)-(c.c0||0):0)+(c.x||0))),c.n||1];};
const full=(w,c)=>{const q=PW.prog(w,c);return q[0]>=q[1];};
PW.take=(w,id)=>{const D=W[w],B=K(w).b,i=B.off.findIndex(c=>c.id===id);if(i<0)return null;if(B.got.length>=D.board.take){toast(`You have ${B.got.length} contracts already`);return null;}const c=B.off.splice(i,1)[0];if(c.key)c.c0=PW.n(w,c.key);if(c.secs)c.left=c.secs;B.got.push(c);B.next=Math.max(B.next,Date.now()+3e4);const T=tpl(w,c.tp);
  if(T&&T.start)try{T.start(c,PW.S(w));}catch(e){console.error(e);}PW.save();try{sample('props-page-turn',{g:.5});}catch(e){}QST.t=0;return c;};
PW.step=(w,tp,n=1)=>{for(const c of K(w).b.got)if(c.tp===tp||c.id===tp){c.x=(c.x||0)+n;PW.save();}};
function handIn(w,c){let n=0;for(const k in c.need){const i=c.in||(c.in={}),q=Math.min(c.need[k]-(i[k]||0),CREATIVE?1e9:profile.res[k]||0);if(q>0){n+=q;i[k]=(i[k]||0)+q;if(!CREATIVE)profile.res[k]-=q;}}
  if(!n)return toast('You have none of it with you');PW.save();try{renderInv();hotSig='';renderHot();}catch(e){}try{sample('foley-wood-slide',{g:.4});}catch(e){}for(const k in c.need)if((c.in[k]||0)<c.need[k])return;finish(w,c);}
function finish(w,c){const B=K(w).b,i=B.got.indexOf(c);if(i<0)return;B.got.splice(i,1);B.done++;const D=W[w],T=tpl(w,c.tp),P=c.pay||{};PW.count(w,'contracts');PW.card({t:'Contract done',n:c.t,gets:[...says(P),...(P.pts&&!CREATIVE?[`+${num(P.pts)} ${D.job||'career'}`]:[])],ic:c.ic?PW.ic(c.ic):IC.ok,acc:D.acc});
  give(P,w);if(P.pts)xpGain(P.pts*.5);if(T&&T.end)try{T.end(c,PW.S(w));}catch(e){console.error(e);}PW.save();QST.t=0;try{sample('props-shop-bell',{g:.4});}catch(e){}paint();}
function drop(w,c,late){const B=K(w).b,i=B.got.indexOf(c);if(i<0)return;B.got.splice(i,1);if(c.in){for(const k in c.in)profile.res[k]=(profile.res[k]||0)+c.in[k];try{renderInv();}catch(e){}}const T=tpl(w,c.tp);if(T&&T.fail)try{T.fail(c,PW.S(w));}catch(e){console.error(e);}if(late)toast(`Too late: ${c.t}`);PW.save();QST.t=0;}
/* ================= shop, workshop, collection ================= */
PW.up=(w,id)=>{const D=W[w],U=D&&D.ups.find(u=>u.id===id);if(!U)return 0;return CREATIVE?U.lv.length-1:Math.min(U.lv.length-1,K(w).u[id]||0);};
const sellP=(w,q)=>{const p=typeof q.p==='function'?q.p(PW.S(w)):q.p,r=PW.rnd(w+'|'+q.k+'|'+PW.day())();return q.fix?[p,0]:[Math.max(1,Math.round(p*(.8+.5*r))),r>.68?1:r<.32?-1:0];};
const pays=q=>!CREATIVE&&(state.credits||0)<(q.p||q.cr||0)?false:!q.need||have(q.need);
function charge(q){const c=q.p||q.cr||0;if(c&&!CREATIVE)state.credits-=c;if(q.need)needPay(q.need);wallet();PW.save();try{renderInv();hotSig='';renderHot();}catch(e){}}
PW.has=(w,id)=>!!K(w).a[id];
PW.found=(w,id)=>{const D=W[w],A=K(w).a,it=D&&D.album.find(a=>a.id===id);if(!it||A[id])return false;A[id]=Math.round(Date.now()/1000);PW.save();const G=D.album.filter(a=>a.g===it.g),n=G.filter(a=>A[a.id]).length,P=n>=G.length&&D.sets[it.g];
  PW.card({t:it.g||'Collection',n:it.n,sub:`${n} of ${G.length}`,ic:PW.ic(it.ic),acc:D.acc,gets:P?says(P):null,big:!!P});if(P){give(P,w);PW.count(w,'sets');}PW.count(w,'found');return true;};
/* ================= the panel ================= */
var PWP={w:null,tab:'',far:0,arg:null,sig:'',t:0};PW.P=PWP;MOUSE_PANELS.push('pwPan','pwPick');
const shut=el=>{el.hidden=true;keys.clear();if(fp&&!LOTCAM.on&&!fp.inRocket)try{lockPointer();}catch(e){}canvas.focus();},free=()=>{keys.clear();try{document.exitPointerLock();}catch(e){}};
PW.opened=()=>PWP.w;PW.close=()=>{if(!PWP.w)return;PWP.w=null;shut($('pwPan'));};
PW.open=(w,tab,o={})=>{const D=W[w];if(!D)return;let el=$('pwPan');if(!el){el=document.createElement('div');el.id='pwPan';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.tabIndex=-1;document.body.appendChild(el);el.addEventListener('click',press);el.addEventListener('pointerdown',e=>{if(e.target===el)PW.close();});}
  const T=tabsOf(D);PWP.w=w;PWP.far=o.far?1:0;PWP.tab=T.some(t=>t[0]===tab)?tab:T.some(t=>t[0]===PWP.tab)?PWP.tab:T[0][0];PWP.sig='';if(D.board)for(let i=0;i<3;i++)boardTick(w);el.hidden=false;free();paint();el.focus();try{sample('foley-paper-slide',{g:.35});}catch(e){}};
const tabsOf=D=>{const L=[];if(D.board)L.push(['contracts','Contracts']);L.push(['career','Career']);if(D.shop)L.push(['shop','Shop']);if(D.ups.length)L.push(['ups','Workshop']);if(D.album.length)L.push(['album','Collection']);for(const t of D.tabs)L.push([t.id,t.n,t]);return L;};
const bar=(a,b,x='')=>`<em class="pwB" ${x}><u style="width:${Math.max(0,Math.min(100,100*a/Math.max(1e-9,b))).toFixed(1)}%"></u><small>${num(Math.min(a,b))} / ${num(b)}</small></em>`;
const chip=(ic,t,c='')=>`<span class="pwC ${c}">${ic?`<i>${ic}</i>`:''}${esc(t)}</span>`;
const payChips=o=>{let h='';if(!o)return h;if(o.cr&&!CREATIVE)h+=chip('',cr(o.cr),'cr');if(o.pts&&!CREATIVE)h+=chip(IC.star,num(o.pts));for(const k in o.res||{})h+=chip(PW.ic(k),`${num(o.res[k])} ${nm(k)}`);for(const t in o.item||{})h+=chip(PW.ic(t),(o.item[t]>1?o.item[t]+' ':'')+nm(t));return h;};
const costChips=q=>{let h='';const c=q.p||q.cr||0;if(c&&!CREATIVE)h+=chip('',cr(c),(state.credits||0)<c?'no':'cr');if(!CREATIVE)for(const k in q.need||{})h+=chip(PW.ic(k),`${num(Math.min(profile.res[k]||0,q.need[k]))} / ${num(q.need[k])}`,(profile.res[k]||0)<q.need[k]?'no':'');return h;};
const btn=(f,t,o={})=>`<button data-f="${f}" class="${o.c||''}" ${o.off?'disabled':''} ${o.l?`aria-label="${esc(o.l)}"`:''}>${t}</button>`;PW.btn=btn;PW.chip=chip;PW.bar=bar;PW.payChips=payChips;PW.costChips=costChips;
const wants=(q,w)=>{let L=[];try{L=q.needs(PW.S(w))||[];}catch(e){}return L.map(x=>Array.isArray(x)?chip(x[1]?IC.ok:IC.lock,x[0],x[1]?'':'nd'):chip(IC.lock,x,'nd')).join('');};
const cat={contracts(w,D){const B=K(w).b,F=PWP.far,row=(c,mine)=>{const q=mine?PW.prog(w,c):null,rd=mine&&c.need&&q[0]>=q[1];
      const nd=c.need&&!mine?Object.keys(c.need).map(k=>chip(PW.ic(k),`${num(c.need[k])} ${nm(k)}`,'nd')).join(''):'';
      return`<li class="${rd?'rd':''}"><i class="pwI">${PW.ic(c.ic)}</i><div><b>${esc(c.t)}</b><p>${nd}${payChips(c.pay)}${c.secs?chip(IC.time,PW.time(mine?c.left:c.secs),mine&&c.left<30?'no':''):''}</p>${mine?bar(q[0],q[1]):''}</div><nav>${mine?(c.need?btn('pw-in:'+c.id,'Hand in',{off:F||!q[0],c:'go'}):'')+btn('pw-drop:'+c.id,PWP.arg==='d'+c.id?'Sure?':'Give up',{c:'sm'}):btn('pw-take:'+c.id,'Take',{off:F||B.got.length>=D.board.take,c:'go'})+btn('pw-toss:'+c.id,IC.x,{off:F,c:'ix',l:'Not this one'})}</nav></li>`;};
    return`<div class="pw2"><section><h3>Yours <small>${B.got.length} / ${D.board.take}</small></h3><ul>${B.got.map(c=>row(c,1)).join('')||'<li class="none">None yet</li>'}</ul></section><section><h3>${esc(D.board.who)}</h3><ul>${B.off.map(c=>row(c)).join('')||'<li class="none">Come back in a minute</li>'}</ul></section></div>`;},
  career(w,D){const r=PW.rank(w),n=D.ranks.length,L=D.ranks.map((q,i)=>`<li class="${i+1<r||CREATIVE?'got':i+1===r?'now':'lk'}"><i class="pwR">${i+1}</i><div><b>${esc(q.n)}</b>${(q.gets||[]).length||q.pay?`<p>${(q.gets||[]).map(g=>chip('',g)).join('')}${payChips(q.pay)}</p>`:''}${i+1>r&&q.needs?`<p>${wants(q,w)}</p>`:''}${i+1===r&&!CREATIVE&&r<n?bar(...far(w)):''}</div>${i+1<r||CREATIVE?`<i class="pwI">${IC.ok}</i>`:i+1>r?`<small>${num(at(D,i))}</small>`:''}</li>`);
    if(r>=n&&!CREATIVE)L.push(`<li class="now"><i class="pwR">${IC.star}</i><div><b>${PW.star(w)} star${PW.star(w)===1?'':'s'}</b>${bar(...far(w))}</div></li>`);
    const st=[...(D.stats||[]),{t:'Contracts',key:'contracts'}].filter(q=>q.key!=='contracts'||D.board).map(q=>`<div><b>${num(q.v?q.v(PW.S(w)):PW.n(w,q.key))}</b><small>${esc(q.t)}</small></div>`).join('');return`<div class="pwSt">${st}</div><ol class="pwL">${L.join('')}</ol>`;},
  shop(w,D){const F=PWP.far,r=PW.rank(w),lk=q=>(q.r||1)>r,sell=(D.shop.sell||[]).map((q,i)=>{const[p,a]=sellP(w,q),h=profile.res[q.k]||0;return`<li class="${lk(q)?'lk':''}"><i class="pwI">${PW.ic(q.k)}</i><div><b>${esc(nm(q.k))}</b><p>${chip('',num(h)+' in your bag')}</p></div><strong>${CREATIVE?'':cr(p)}${a?`<i>${a>0?IC.up:IC.down}</i>`:''}</strong><nav>${lk(q)?chip(IC.lock,'Rank '+q.r):btn(`pw-sell:${i},1`,'1',{off:F||h<1})+btn(`pw-sell:${i},10`,'10',{off:F||h<10})+btn(`pw-sell:${i},0`,'All',{off:F||h<1,c:'go'})}</nav></li>`;});
    const buy=(D.shop.buy||[]).map((q,i)=>{const own=q.has&&q.has(PW.S(w)),t=q.t||(q.n>1?q.n+' ':'')+nm(q.k||q.item);return`<li class="${lk(q)?'lk':''}"><i class="pwI">${PW.ic(q.ic||q.k||q.item)}</i><div><b>${esc(t)}</b><p>${own?'':costChips(q)}</p></div><nav>${own?`<i class="pwI">${IC.ok}</i>`:lk(q)?chip(IC.lock,'Rank '+q.r):btn('pw-buy:'+i,CREATIVE?'Take':'Buy',{off:F||!pays(q),c:'go'})}</nav></li>`;});
    return`<div class="${sell.length&&buy.length?'pw2':'pw1'}">${sell.length?`<section><h3>Sell <small>today's prices</small></h3><ul>${sell.join('')}</ul></section>`:''}${buy.length?`<section><h3>Buy</h3><ul>${buy.join('')}</ul></section>`:''}</div>`;},
  ups(w,D){const r=PW.rank(w);return`<div class="pw1"><ul class="pwU">${D.ups.map(u=>{const l=PW.up(w,u.id),q=u.lv[l+1],lk=q&&(q.r||1)>r;return`<li><i class="pwI">${PW.ic(u.ic)}</i><div><b>${esc(u.n)}</b><span class="pips">${u.lv.slice(1).map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><p>${chip('',u.lv[l].t,'cur')}${q?`<i class="pwA">${IC.up}</i>${chip('',q.t,'nxt')}`:''}</p>${q&&!lk?`<p>${costChips(q)}</p>`:''}</div><nav>${!q?`<i class="pwI">${IC.ok}</i>`:lk?chip(IC.lock,'Rank '+q.r):btn('pw-up:'+u.id,'Upgrade',{off:PWP.far||!pays(q),c:'go'})}</nav></li>`;}).join('')}</ul></div>`;},
  album(w,D){const A=K(w).a,G=[...new Set(D.album.map(a=>a.g||''))];return`<div class="pw1">${G.map(g=>{const L=D.album.filter(a=>(a.g||'')===g),n=L.filter(a=>A[a.id]).length;return`<section><h3>${esc(g||'Collection')} <small>${n} / ${L.length}</small>${D.sets[g]?`<span>${n>=L.length?`<i class="pwI">${IC.ok}</i>`:payChips(D.sets[g])}</span>`:''}</h3><div class="pwG">${L.map(a=>`<div class="${A[a.id]?'got':''} ${a.r?'rare':''}"><i>${A[a.id]?PW.ic(a.ic):IC.q}</i><small>${A[a.id]?esc(a.n):'???'}</small></div>`).join('')}</div></section>`;}).join('')}</div>`;}};
function paint(){const w=PWP.w,el=$('pwPan');if(!w||!el||el.hidden)return;const D=W[w],T=tabsOf(D),t=T.find(q=>q[0]===PWP.tab)||T[0],r=PW.rank(w),S=PW.S(w),lk=t[2]&&(t[2].r||1)>r;let body='';try{body=lk?`<p class="none">${IC.lock} Rank ${t[2].r}</p>`:t[2]?t[2].html(S):cat[t[0]](w,D);}catch(e){console.error(e);body='';}
  const h=`<div class="pwBox"><header><h2>${esc(PW.name(w))}</h2>${CREATIVE?'':`<div class="pwK"><i class="pwR">${r}</i><div><b>${esc(D.ranks[r-1].n)}${PW.star(w)?` · ${PW.star(w)} star${PW.star(w)>1?'s':''}`:''}</b>${bar(...far(w))}</div></div><span class="pwW">${cr(state.credits||0)}</span>`}<button class="pwX" data-f="pw-x" aria-label="Close">${IC.x}</button></header><div class="pwT" role="tablist">${T.map(q=>`<button role="tab" data-f="pw-tab:${q[0]}" aria-selected="${q[0]===t[0]}">${esc(q[1])}</button>`).join('')}</div><div class="pwM" tabindex="-1">${body}</div></div>`;
  if(h===PWP.sig)return;const m=el.querySelector('.pwM'),y=m&&PWP.last===t[0]?m.scrollTop:0,f=document.activeElement&&el.contains(document.activeElement)&&document.activeElement.dataset.f;PWP.sig=h;PWP.last=t[0];el.style.setProperty('--acc',D.acc);el.style.setProperty('--dk',D.dark||`color-mix(in srgb, ${D.acc} 34%, #1b1230)`);el.innerHTML=h;const m2=el.querySelector('.pwM');if(m2)m2.scrollTop=y;if(f){const b=[...el.querySelectorAll('[data-f]')].find(b=>b.dataset.f===f&&!b.disabled);if(b)b.focus();else el.focus();}
  if(t[2]&&t[2].after)try{t[2].after(el.querySelector('.pwM'),S);}catch(e){console.error(e);}}
PW.paint=()=>{PWP.sig='';paint();};
function press(e){const b=e.target.closest('[data-f]'),w=PWP.w;if(!b||b.disabled||!w)return;const[f,...R0]=b.dataset.f.split(':'),arg=R0.join(':'),D=W[w],S=PW.S(w),B=S.k.b,clk=()=>{try{sample('mechanical-latch-light',{g:.3,rate:1.2});}catch(x){}},id=+arg;if(f!=='pw-drop')PWP.arg=null;
  if(f==='pw-x')return PW.close();if(f==='pw-tab'){PWP.tab=arg;clk();paint();return;}
  if(f==='pw-take')PW.take(w,id);else if(f==='pw-toss'){B.off=B.off.filter(c=>c.id!==id);B.next=Date.now()+2e4;PW.save();clk();}else if(f==='pw-in'){const c=B.got.find(c=>c.id===id);if(c)handIn(w,c);}
  else if(f==='pw-drop'){const c=B.got.find(c=>c.id===id);if(PWP.arg==='d'+id){PWP.arg=null;if(c)drop(w,c);}else PWP.arg='d'+id;clk();}
  else if(f==='pw-sell'){const[i,n]=arg.split(',').map(Number),q=D.shop.sell[i],h=profile.res[q.k]||0,m=Math.min(h,n||h);if(m>0){const c=sellP(w,q)[0]*m;if(!CREATIVE){profile.res[q.k]-=m;state.credits=(state.credits||0)+c;}PW.count(w,'sold',m);wallet();try{renderInv();hotSig='';renderHot();}catch(x){}try{sample('props-shop-bell',{g:.3,rate:1.1});}catch(x){}if(q.sold)q.sold(m,S);}}
  else if(f==='pw-buy'){const q=D.shop.buy[id];if(q&&pays(q)&&(q.r||1)<=PW.rank(w)&&!(q.has&&q.has(S))){charge(q);if(q.get)q.get(S);else if(q.k)give({res:{[q.k]:q.n||1}},w);else{PW.post(q.item,q.n||1,w);const h=here();if(!(h==='nhome'||h==='home'||D.builds&&h===w))toast('Sent to your planet\'s storage',true);}try{sample('props-shop-bell',{g:.4});}catch(x){}}}
  else if(f==='pw-up'){const u=D.ups.find(u=>u.id===arg),l=PW.up(w,arg),q=u&&u.lv[l+1];if(q&&pays(q)&&(q.r||1)<=PW.rank(w)&&!CREATIVE){charge(q);S.k.u[arg]=l+1;PW.count(w,'ups');PW.card({t:'Workshop',n:u.n,gets:[q.t],ic:PW.ic(u.ic),acc:D.acc});if(u.got)u.got(l+1,S);try{sample('mechanical-ratchet-heavy',{g:.5});}catch(x){}}}
  else{const t=D.tabs.find(t=>t.id===PWP.tab);if(t&&t.click){try{t.click(f,arg,S,b);}catch(x){console.error(x);}}}
  paint();}
addEventListener('keydown',e=>{const k=$('pwPick');if(k&&!k.hidden){const n=/^(Digit|Numpad)([1-4])$/.exec(e.code);if(n){e.preventDefault();e.stopImmediatePropagation();pickDo(+n[2]-1);}else if(['Escape','KeyE','KeyI','Tab','KeyK','KeyJ','KeyB'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape')pickNo();}return;}
  if(PWP.w&&['Escape','KeyE','KeyI','Tab'].includes(e.code)&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement&&document.activeElement.tagName||'')){e.preventDefault();e.stopImmediatePropagation();PW.close();}},true);
/* ================= choose one of a few ================= */
let pk=null;function pickDo(i){if(!pk||!pk.cards[i]||performance.now()-pk.t0<350)return;const f=pk.f;pk=null;shut($('pwPick'));try{sample('mechanical-latch-heavy',{g:.4});}catch(e){}f(i);}
/* o.esc: a choice he may leave (Escape or a click beside the cards); f isn't called then */
function pickNo(){if(!pk||!pk.esc||performance.now()-pk.t0<350)return;pk=null;shut($('pwPick'));}
PW.pick=(o,f)=>{let el=$('pwPick');if(!el){el=document.createElement('div');el.id='pwPick';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.tabIndex=-1;document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)pickDo(+b.dataset.i);else pickNo();});}
  pk={...o,f,t0:performance.now()};el.style.setProperty('--acc',o.acc||(W[here()]||{}).acc||'#ffd84a');el.innerHTML=`<h2>${esc(o.t)}</h2><div>${o.cards.map((c,i)=>`<button data-i="${i}" style="--i:${i};${c.c?`--c:${c.c}`:''}"><kbd>${i+1}</kbd><i>${PW.ic(c.ic)}</i><b>${esc(c.n)}</b>${(c.rows||[]).map(r=>`<span>${esc(r)}</span>`).join('')}${c.tag?`<small>${esc(c.tag)}</small>`:''}</button>`).join('')}</div>`;el.hidden=false;free();el.focus();try{sample('shimmer-short-soft',{g:.5});}catch(e){}};
/* ================= cards ================= */
const CQ=[];let cOn=0;
PW.card=o=>{CQ.push(o);if(CQ.length>6)CQ.splice(1,CQ.length-6);next();};
function next(){if(cOn||!CQ.length)return;if(intro||flight||dlg||CIN.on||+($('fade').style.opacity||0)>.05||(pk&&!$('pwPick').hidden)||(MZRN.shown()||MZRD.tr)/* the Depths' own panel (13h5) */){clearTimeout(next.t);next.t=setTimeout(next,400);return;}const o=CQ.shift();let el=$('pwCard');if(!el){el=document.createElement('div');el.id='pwCard';el.setAttribute('role','status');document.body.appendChild(el);}cOn=1;
  let st='';if(o.stars!=null){for(let i=0;i<5;i++)st+=`<i class="${o.stars>=i+.75?'on':o.stars>=i+.25?'half':''}" style="--i:${i}">${IC.star}</i>`;st=`<p class="st">${st}</p>`;}
  el.style.setProperty('--acc',o.acc||'#ffd84a');el.className=o.big?'big':'';el.innerHTML=`<i class="pwci">${o.ic?PW.ic(o.ic):IC.ok}</i><div><small>${esc(o.t||'')}</small><b>${esc(o.n||'')}</b>${o.sub?`<span>${esc(o.sub)}</span>`:''}${st}${o.rows?`<dl>${o.rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>`:''}${o.gets&&o.gets.length?`<p>${o.gets.map((g,i)=>`<em style="--i:${i}">${esc(g)}</em>`).join('')}</p>`:''}</div>`;
  void el.offsetWidth;el.classList.add('on');try{if(o.big){[['pno-c4',0],['pno-g4',.11],['pno-c5',.22],['pno-c5',.36,1.26],['pno-g5',.36]].forEach(([n,t,r])=>sample(n,{at:t,rate:r||1,g:.55}));sample('celebration-popper',{at:.34,g:.5});sample('bol-cheer',{at:.4,g:.22,dur:2.2});}else{sample('pno-g4',{g:.4});sample('pno-c5',{at:.1,g:.45});}}catch(e){}
  setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{cOn=0;next();},350);},(o.secs||(o.big?4.6:CQ.length?2:2.9))*1000);}
/* ================= talking ================= */
PW.say=(id,name,lines,ans,o={})=>{const q='bol_pw_'+id;openDlg(q,name,Array.isArray(lines)?lines:[lines]);if(o.pitch)DLG_PITCH[q]=o.pitch;dlg.ans=ans&&ans.length?ans:null;dlg.end=o.end||null;const e=$('dlg');e.classList.add('low');/* Inkwell keeps its typewriter */e.classList.toggle('pw',here()!=='noir');e.style.setProperty('--acc',(W[here()]||{}).acc||'#ffd84a');bolAnsShow();return dlg;};
/* ================= goals (as quests under the map) and contracts there ================= */
PW.goal=(w,L)=>{const D=W[w]||PW.def(w,{}),g=()=>K(w).g;for(const q of L){const i=D.goals.length,id=`pw_${w}_${q.id}`;D.goals.push(q);const first=()=>{for(const x of D.goals){if(g()[x.id])continue;if(x.on&&!x.on())continue;return x;}return null;};
    const on=()=>here()===w&&!g()[q.id]&&first()===q,Q={id,at:w,on,t:'',s:'',done:()=>{if(g()[q.id])return true;if(!on()||!live())return false;let d=false;try{d=!!q.done();}catch(e){}if(d){g()[q.id]=1;PW.save();if(q.pts||q.cr)give({pts:q.pts,cr:q.cr},w);if(q.end)try{q.end();}catch(e){console.error(e);}}return d;}};
    Object.defineProperty(Q,'t',{get:()=>typeof q.t==='function'?q.t():q.t});Object.defineProperty(Q,'s',{get:()=>typeof q.s==='function'?q.s():q.s||''});if(q.n)Q.n=q.n;QUESTS.push(Q);}};
{const q0=questOpen;questOpen=function(){const w=here(),D=W[w];if(!D)return q0();const L=q0(),A=L.filter(q=>q.at===w),C=[];if(!profile.qOff||!profile.qOff._pw)for(const c of K(w).b.got)C.push({id:'pwc'+c.id,at:w,t:c.t,s:c.left!=null?PW.time(c.left)+' left':c.need&&full(w,c)?'Hand it in':'',n:()=>PW.prog(w,c),done:()=>false});const O=[...A.slice(0,C.length?1:2),...C,...(D.board||A.length?[]:L.filter(q=>q.at!==w))].slice(0,4);O.m=4;return O;};}
/* the line over them: your job, rank and how far it is to the next */
PW.chipHTML=()=>{const w=here(),D=W[w];if(!D||CREATIVE||!D.job)return'';const r=PW.rank(w),[a,b]=far(w);return`<p class="pwH" style="--acc:${D.acc}"><i>${r}</i><b>${esc(D.ranks[r-1].n)}</b><em><u style="width:${Math.min(100,100*a/b).toFixed(1)}%"></u></em></p>`;};
/* ================= things you can use ================= */
const _e=new THREE.Vector3(),_d=new THREE.Vector3(),_m=new THREE.Vector3(),_v=new THREE.Vector3();
PW.spot=(w,o)=>{const D=W[w]||PW.def(w,{});if(o.id){const i=D.spots.findIndex(s=>s.id===o.id);if(i>=0)D.spots.splice(i,1);}D.spots.push(o);o.off=()=>{const i=D.spots.indexOf(o);if(i>=0)D.spots.splice(i,1);};return o;};
PW.clear=w=>{const D=W[w];if(D){D.spots.length=0;D.marks.length=0;}};
function reach(){if(!live()||dlg||fp.inRocket||fp.hs||fp.sit||fp.dive||VIT.down||NEED.trip||CIN.on||fp.board)return null;const D=W[here()];if(!D||!D.spots.length)return null;_m.copy(fp.p).multiplyScalar(R+fp.y+.7);camera.getWorldDirection(_d);_e.copy(camera.position);const tp=fp.tp||LOTCAM.on;let best=null,bs=1e9;
  for(const s of D.spots){let p;try{if(s.on&&!s.on())continue;p=s.at();}catch(e){if(!s.err){s.err=1;console.error(e);}continue;}if(!p)continue;const d=_v.copy(p).sub(_m).length(),r=s.r||2;if(d>r+.6)continue;_v.normalize();const up=_v.dot(fp.p),a=tp?Math.acos(Math.max(-1,Math.min(1,_v.addScaledVector(fp.p,-up).normalize().dot(fp.f)))):Math.acos(Math.max(-1,Math.min(1,_v.copy(p).sub(_e).normalize().dot(_d))));if(!LOTCAM.on&&a>(d<.9?1.9:tp?1.25:.62))continue;const q=d*.45+(LOTCAM.on?0:a);if(q<bs){bs=q;best=s;}}return best;}
PW.reach=reach;let RT=0,RS=null;const near=()=>{const t=performance.now();if(t-RT>60){RT=t;RS=reach();}return RS;};
setTimeout(()=>{const f0=fpInteract;fpInteract=function(how){if(how==='key'&&!dlg&&!mousePanel()){const s=reach();if(s){RT=0;s.use(s);return;}}return f0(how);};
  const u0=updateBpTip0;let was='';updateBpTip0=function(el){const s=W[here()]?near():null;if(s){const v=x=>typeof x==='function'?x():x,a=v(s.a),h=`<b>${esc(v(s.t)||'')}</b>${a?`<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${esc(a)}</span></div>`:''}`;if(was!==h||!el.classList.contains('pwt')){el.innerHTML=h;was=h;}el.classList.add('on','pwt');return;}if(was){was='';el.classList.remove('pwt');el.innerHTML='';}return u0(el);};
  const c0=closeDlg;closeDlg=function(){const d=dlg,r=c0();$('dlg').classList.remove('pw');if(d&&d.end&&!d.ans){const f=d.end;d.end=null;f();}return r;};},0);
/* ================= marks over things, numbers going up ================= */
const MK=[];/* how far down the list at the right reaches (looked at twice a second) */let qbT=0,qbV=0;const qBoxR=()=>{const t=performance.now();if(t-qbT>500){qbT=t;const q=$('quests');qbV=q&&q.offsetHeight?q.getBoundingClientRect().bottom:190;}return qbV;};let box=null;const mbox=()=>{if(!box){box=document.createElement('div');box.id='pwMk';box.setAttribute('aria-hidden','true');document.body.appendChild(box);}return box;};
PW.mark=(w,f)=>{const D=W[w]||PW.def(w,{});D.marks.push(f);return{off:()=>{const i=D.marks.indexOf(f);if(i>=0)D.marks.splice(i,1);}};};
const hid=p=>{/* behind the planet: the line from the eye to it goes through the ball */_v.copy(p).sub(camera.position);const l=_v.length();_v.divideScalar(l);const b=camera.position.dot(_v);if(b>0||l<-b)return false;const c=camera.position.lengthSq()-b*b,q=R*.985;return c<q*q;};
function marks(D){const L=[];if(D&&live()&&!fp.inRocket&&!CIN.on&&!dlg&&!mousePanel()&&$('menuWrap').hidden!==false&&!document.body.classList.contains('intro'))for(const f of D.marks){let q;try{q=f();}catch(e){if(!f.err){f.err=1;console.error(e);}}if(q)for(const o of q)if(o&&o.at)L.push(o);}
  if(!L.length&&!MK.length)return;const w=innerWidth,h=innerHeight;let n=0;if(L.length){_m.copy(fp.p).multiplyScalar(R+fp.y+.9);camera.updateMatrixWorld();}
  const s=near();let sp=null;if(s)try{sp=s.at();}catch(e){}/* no mark over what you're about to use: its name stands there already */
  /* the big map is open: the marks lie on it, where their places are */const mm=$('minimap'),mr=L.length&&mm&&mm.classList.contains('big')?mm.getBoundingClientRect():null;
  for(const o of L){if(n>=24)break;const d=_v.copy(o.at).sub(_m).length();if(d>(o.far||(o.edge?1e9:60))||sp&&o.at.distanceTo(sp)<1.6)continue;if(mr){_d.copy(o.at).project(mapCam);if(Math.abs(_d.x)>.97||Math.abs(_d.y)>.97||o.at.dot(fp.p)<0)continue;}else _d.copy(o.at).project(camera);const back=!mr&&_d.z>1,off=mr?false:back||Math.abs(_d.x)>.94||Math.abs(_d.y)>.9||hid(o.at);if(off&&!o.edge)continue;
    let x=(_d.x+1)/2*w,y=(1-_d.y)/2*h,ar=null;if(mr){x=mr.left+(_d.x+1)/2*mr.width;y=mr.top+(1-_d.y)/2*mr.height;}if(off){/* along the ground: which way to turn */_v.copy(o.at).normalize();_v.addScaledVector(fp.p,-_v.dot(fp.p)).normalize();camera.getWorldDirection(_d);_d.addScaledVector(fp.p,-_d.dot(fp.p)).normalize();const c=_v.dot(_d),s=_e.crossVectors(_d,fp.p).dot(_v),a=Math.atan2(s,c);x=w/2+Math.sin(a)*w*.43;y=h*.5-Math.cos(a)*h*(c<0?.26:.33);/* above the hotbar */ar=a;/* and not under the map or the list of things to do */const qr=x>w-260&&qBoxR();if(qr&&y<qr+20)x=w-260;}
    let e=MK[n];if(!e){e=MK[n]=document.createElement('div');e.innerHTML='<i></i><u></u><b></b><small></small>';mbox().appendChild(e);}n++;const ic=PW.ic(o.ic||'star');if(e._i!==ic){e._i=ic;e.children[2].innerHTML=ic;}const tx=off||o.dist?Math.round(d)+' m':o.t||'';if(e._t!==tx){e._t=tx;e.children[3].textContent=tx;}const cl='mk'+(off?' ed':'')+(o.pr!=null?' run':'');if(e.className!==cl)e.className=cl;
    e.style.setProperty('--c',o.c||D.acc);if(o.pr!=null)e.style.setProperty('--p',Math.round(o.pr*100)+'%');if(ar!=null)e.style.setProperty('--a',ar.toFixed(2)+'rad');const z=mr?.7:off?.8:Math.max(.55,Math.min(1,1.25-d*.03));e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${off?'-50%':'-100%'}) scale(${z.toFixed(2)})`;e.style.display='';}
  for(;n<MK.length;n++)if(MK[n].style.display!=='none')MK[n].style.display='none';}
PW.float=(p,s,cl)=>{if(!fp||!p)return;_v.copy(p).project(camera);if(_v.z>1)return;const e=document.createElement('em');e.textContent=s;if(cl)e.className=cl;e.style.left=(_v.x+1)/2*innerWidth+'px';e.style.top=(1-_v.y)/2*innerHeight+'px';mbox().appendChild(e);setTimeout(()=>e.remove(),1300);};
/* ================= the strip at the top ================= */
let hudS='';PW.hud=o=>{let el=$('pwHud');if(!o){if(el&&!el.hidden){el.hidden=true;hudS='';}return;}if(!el){el=document.createElement('div');el.id='pwHud';document.body.appendChild(el);}const h=`<b>${esc(o.t)}</b>${o.s?`<span>${esc(o.s)}</span>`:''}${o.secs!=null?`<time class="${o.secs<=10?'no':''}">${PW.time(o.secs)}</time>`:''}${o.pr!=null?`<em><u style="width:${Math.max(0,Math.min(100,o.pr*100)).toFixed(0)}%"></u></em>`:''}`;if(h!==hudS){hudS=h;el.innerHTML=h;}el.style.setProperty('--acc',o.acc||(W[here()]||{}).acc||'#ffd84a');if(el.hidden)el.hidden=false;};
/* ================= the page in the Tab menu ================= */
{const b=document.createElement('button');b.setAttribute('role','tab');b.dataset.p='career';b.setAttribute('aria-selected','false');b.textContent='🧰 Careers';$('pinTabs').querySelector('[data-p=quest]').after(b);const f0=pinTab;
 pinTab=function(p){const r=f0.apply(this,arguments);let el=$('pwCar');b.hidden=!Object.values(W).some(D=>D.job);if(p==='career'){if(!el){el=document.createElement('div');el.id='pwCar';$('pinMain').before(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;togglePins();PW.open(b.dataset.w,null,{far:1});});}
     const L=Object.values(W).filter(D=>D.job&&WORLDS[D.w]);L.sort((a,b)=>(b.w===here())-(a.w===here())||PW.rank(b.w)-PW.rank(a.w));el.innerHTML=`<ul>${L.map(D=>{const w=D.w,v=CREATIVE||been(w)||here()===w,r=PW.rank(w);return`<li class="${v?'':'lk'} ${here()===w?'now':''}" style="--acc:${D.acc}"><i>${v?r:IC.lock}</i><div><b>${esc(D.job)}</b><span>${esc(worldName(w))}${v?' · '+esc(D.ranks[r-1].n):''}${PW.star(w)?` · ${PW.star(w)} stars`:''}</span>${v&&!CREATIVE?bar(...far(w)):''}</div>${here()===w?`<button data-w="${w}">Open</button>`:''}</li>`;}).join('')}</ul>`;}if(el)el.hidden=p!=='career';return r;};}
/* ================= every frame ================= */
let T1=0,T2=0;
PW.tick=dt=>{if(!profile||!state)return;if(dirty&&performance.now()-dirty>3000)flush();const w=here(),D=W[w];marks(D);T1+=dt;T2+=dt;if(T1>.25){const d=T1;T1=0;if(D&&live()&&!CIN.on){const G=K(w).b.got;if(G.length){const run=!mousePanel()&&$('menuWrap').hidden!==false&&!dlg;for(const c of[...G]){if(c.left!=null&&run){c.left-=d;if(c.left<=0){drop(w,c,1);continue;}}if(!c.need&&full(w,c))finish(w,c);}}}}
  if(T2>.5){T2=0;if(D&&live()){boardTick(w);check(w);}if(PWP.w){const t=W[PWP.w].tabs.find(t=>t.id===PWP.tab);if(!live())PW.close();else if(!t||t.live)paint();}
    /* things won or bought elsewhere arrive at home */if(profile.pwBox&&(w==='nhome'||w==='home')&&live()&&!fp.inRocket){const B=profile.pwBox;let n=0;for(const t in B)if(ITEM_BY[t]){stash(t,B[t]);n+=B[t];}delete profile.pwBox;PW.save();if(n){try{save();renderTray();}catch(e){}toast(`${n} thing${n>1?'s':''} arrived in your storage`,true);}}}
  if(PWP.w&&!live())PW.close();};
/* for tests: a rank on a planet, or everything of it forgotten (rank 0) */
PW.dev=(w,r)=>{if(!r){delete profile.pw[w];return 0;}const k=K(w);r=Math.min(r,W[w].ranks.length);k.p=at(W[w],r-1);k.r=r;k.st=0;PW.save();return PW.rank(w);};
}
