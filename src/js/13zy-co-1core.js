/* ---------- playing with friends: who's here, and messages (13zy-co-1core) ---------- the plan and how the parts fit: tools/friends/PLAN.md
   One player opens his planet (the host, id 'h'), up to 7 others visit it (ids '1' to '7'); every one of them has a single line, to the host (LINE, 13zy-co-0line). Whatever a guest says goes to the host, who hands it on.
   CO.kind(name, {clean(d, by), do(d, by), from, pass}) = a kind of message: clean gives back what's usable of d, or null (it comes from another computer: trust nothing); by = whose it is, filled in by the host; from 'host' = only he may send it; pass = the host hands it on.
   CO.send(name, d, {u, to, but, at}): u = quick, may get lost (at most 1100 bytes); at = only to those who stand on the planet. Host: to everybody or to one; guest: to the host.
   CO.P: the others, id → {id, n name, l look, rk rocket, here, ms}.
   CO.tick = functions(dt) for every frame while a line is open, CO.pulse = functions for four times a second, also in a covered window (a worker's clock: a hidden window draws nothing). CO.when(event, fn): 'start' (role) 'join' (id) 'leave' (id, why) 'look' (id, look) 'rk' (id, rocket) 'say' (id, text) 'there' (he has landed) 'end' (why, role).
   CO.see() = what the screens show (13zy-co-7screen), CO.watch(fn) is told when it changed. CO.now() = the host's clock. CO.C = cleaners. CO.V = this version of the game (build.py writes it): only equal ones play together.
   Kept (CO.S): the code of one's own planet (the same every day, so friends can come back), one's name, the planets visited. Only in the Windows app; elsewhere nothing of this shows (CO.test = 1 before the start: everywhere, for tests). */
var CO={role:null,id:'h',st:null,why:null,k:0,V:'@build',P:new Map(),K:{},tick:[],pulse:[],log:[],L:null,off:0};
{
const KEY='neon-orbit-friends-settings',MAX=8;
/* ================= cleaners ================= */
const BAD=/[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g,NOKEY=new Set(['__proto__','constructor','prototype']);
/* a word somebody typed: nothing that could be read as a piece of a page */
const txt=(v,n=60)=>typeof v==='string'?v.slice(0,n*4).replace(BAD,' ').replace(/[<>&"'`\\]/g,c=>({'<':'‹','>':'›','&':'+','"':'”',"'":'’','`':'’','\\':'/'}[c])).replace(/\s+/g,' ').trim().slice(0,n):'';
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?v<a?a:v>b?b:v:d,int=(v,a,b,d=0)=>Math.round(num(v,a,b,d));
/* any plain value, copied: numbers finite, texts without anything of a page or an address in them, at most `deep` levels and L.n pieces */
const LINK=/^\s*(data|https?|blob|file|javascript|orbit|ftp|about)\s*:|^\s*\/\/|:\/\/|url\s*\(/i;
const val=(v,L,deep=8)=>{if(--L.n<0||deep<0)throw new Error('too big');if(v===null||typeof v==='boolean')return v;if(typeof v==='number')return isFinite(v)?v:0;
  if(typeof v==='string'){if(v.length>4000)return'';if(/[<>&"'`\\]/.test(v)||BAD.test(v))v=txt(v,4000);return LINK.test(v)?'':v;}
  if(Array.isArray(v)){if(v.length>20000)throw new Error('too long');return v.map(q=>{const r=val(q,L,deep-1);return r===undefined?null:r;});}
  if(typeof v==='object'){const o={};for(const k of Object.keys(v)){if(k in{}/* named like something every object has */||NOKEY.has(k)||k.length>90||/[<>&"'`\\]/.test(k))continue;const r=val(v[k],L,deep-1);if(r!==undefined)o[k]=r;}return o;}return undefined;};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:null;
CO.C={txt,num,int,obj,val:(v,n=4000,deep=8)=>{try{return val(v,{n},deep);}catch(e){return undefined;}}};
/* ================= what's kept ================= u = made up once for this game: somebody whose game crashed takes his old place again. It stays here: every host gets a mark of his own made from it (mark), so none can pass as this friend at another one's */
const sha=t=>{const X=2**32,H=[],Q=[],no={};for(let q=2,n=0;n<64;q++)if(!no[q]){for(let i=q;i<313;i+=q)no[i]=1;H[n]=q**.5*X|0;Q[n++]=q**(1/3)*X|0;}const h=H.slice(0,8),b=[...t].map(c=>c.charCodeAt(0)&255),l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(l/2**(8*i))&255);
  const r=(v,n)=>v>>>n|v<<32-n;for(let o=0;o<b.length;o+=64){const w=[];let v=h.slice();for(let i=0;i<64;i++){if(i<16)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];else{const c=w[i-15],d=w[i-2];w[i]=w[i-16]+(r(c,7)^r(c,18)^c>>>3)+w[i-7]+(r(d,17)^r(d,19)^d>>>10)|0;}
    const[A,B,C,D,E,F,G,Z]=v,x=Z+(r(E,6)^r(E,11)^r(E,25))+(E&F^~E&G)+Q[i]+w[i],y=(r(A,2)^r(A,13)^r(A,22))+(A&B^A&C^B&C);v=[x+y|0,A,B,C,D+x|0,E,F,G];}for(let i=0;i<8;i++)h[i]=h[i]+v[i]|0;}
  return h.flatMap(v=>[v>>>24,v>>>16&255,v>>>8&255,v&255]);};
const mark=code=>sha(uid()+'|'+code).slice(0,16).map(v=>(v%36).toString(36)).join('');CO.sha=sha;
const UID=/^[a-z0-9]{16}$/,uid=()=>{if(!S.u){S.u=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>(v%36).toString(36)).join('');keep();}return S.u;};
const S=CO.S={code:'',n:'',u:'',fr:[]};let owed=0;
{const o=obj((()=>{try{return STORE.get(KEY,null);}catch(e){return null;}})());if(o){S.code=typeof o.code==='string'&&/^[2-9A-HJ-NP-Z]{8}$/.test(o.code)?o.code:'';S.n=txt(o.n,14);S.u=UID.test(o.u)?o.u:'';if(Array.isArray(o.fr))S.fr=o.fr.filter(q=>obj(q)&&typeof q.code==='string'&&/^[2-9A-HJ-NP-Z]{8}$/.test(q.code)).slice(0,24).map(q=>({code:q.code,n:txt(q.n,14),pl:txt(q.pl,24),t:num(q.t,0,1e14)}));}}
/* while he visits nothing may be saved (his own game is locked away): then as soon as he's back */
const keep=CO.keep=()=>{if(STORE.lock){owed=1;return;}owed=0;try{STORE.set(KEY,S,true);}catch(e){}};
CO.unlocked=()=>{if(owed)keep();};
CO.name=t=>{S.n=txt(t,14);keep();changed();return S.n;};CO.forget=c=>{S.fr=S.fr.filter(q=>q.code!==c);keep();changed();};
const myName=()=>S.n||'Player',met=q=>{S.fr=[q,...S.fr.filter(o=>o.code!==q.code)].slice(0,24);keep();};
/* ================= what the screens show ================= */
const W=[];let told=0,away=null,rt=0;CO.watch=fn=>W.push(fn);
const changed=CO.changed=()=>{if(told)return;told=1;queueMicrotask(()=>{told=0;for(const f of W)try{f();}catch(e){console.error('friends',e);}});};
CO.can=()=>{try{return!!(window.orbitApp||CO.test||window.CO_TEST)&&typeof LINE!=='undefined'&&LINE.can();}catch(e){return false;}};
/* the planet he shares: his New Home, or the creative planet */
CO.hid=()=>CREATIVE?'home':profile.homeBoom&&WORLDS.nhome&&profile.newHome?'nhome':null;
/* why it can't be started now: opening his own planet, visiting somebody */
CO.may=()=>{const t=f=>{try{return!!f();}catch(e){return false;}},pv=typeof PAV!=='undefined'&&PAV.on;return{open:pv?'party':typeof COV!=='undefined'&&COV.on?'flight':CO.hid()?null:'new',visit:pv||t(()=>PTY.data().cur)?'party':flight||LND.on||intro&&!intro.menu||typeof COV!=='undefined'&&COV.on?'flight':t(()=>here()==='sparta'||here()==='maze'||inFight())?'fight':null};};
CO.see=()=>{const me={id:CO.id,n:myName(),me:1,host:CO.role==='host',ms:0,here:CO.role==='host'?CO.home1():CO.st==='there'},H=CO.host;
  /* out together (9out): who is where I am */const T=typeof COT!=='undefined'&&COT.in()?COT:null,G=typeof COG!=='undefined'?COG:null,g=!!G&&G.in();/* 9p-0place */if(T||g)me.here=true;
  return{can:CO.can(),role:CO.role,st:CO.st,why:CO.why,k:CO.k,code:CO.role==='guest'?CO.code:S.code,me:{n:S.n},host:CO.role==='guest'&&H?{n:H.n,pl:H.pl,size:H.size}:null,out:!!T||CO.st==='out',away:CO.role==='guest'&&!!CO.P.get('h')&&!(T?T.same('h'):g?G.same('h'):CO.P.get('h').here),max:MAX,may:CO.may(),friends:S.fr.map(q=>({...q})),log:CO.log.slice(-50),
    who:CO.role?[me,...[...CO.P.values()].map(p=>({id:p.id,n:p.n,l:p.l,me:0,host:p.id==='h',ms:p.ms||0,here:T?T.same(p.id):g?G.same(p.id):!!p.here,w:G?G.at(p.id):null,pl:G?G.name(G.at(p.id)):'',go:G?G.can(p.id):0}))].sort((a,b)=>(b.host?1:0)-(a.host?1:0)||(a.id<b.id?-1:1)):[]};};
/* the host stands on the planet he shares */
CO.home1=()=>{try{return!flight&&!intro&&here()===CO.hid0;}catch(e){return false;}};
CO.on=()=>!!CO.role&&CO.P.size>0;/* also while the line is broken for a moment */const now1=()=>CO.st==='lost'?CO.was:CO.st;CO.at=()=>CO.role==='guest'&&now1()==='there';CO.to=s=>{if(CO.st==='lost')CO.was=s;else CO.st=s;changed();};CO.now=()=>Date.now()+(CO.role==='guest'?CO.off:0);
/* ================= events ================= */
const E={};CO.when=(ev,fn)=>{(E[ev]=E[ev]||[]).push(fn);};const fire=(ev,...a)=>{for(const f of E[ev]||[])try{f(...a);}catch(e){console.error('friends '+ev,e);}};CO.fire=fire;
/* the clock that goes on in a covered window */
let clock=null,iv=0;const beat=()=>{if(!CO.role)return;for(const f of CO.pulse)try{f();}catch(e){console.error('friends',e);}};
const clockOn=on=>{if(clock){clock.terminate();clock=null;}clearInterval(iv);iv=0;if(!on)return;try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'}));clock=new Worker(u);clock.onmessage=beat;clock.onerror=()=>{clock=null;clearInterval(iv);iv=setInterval(beat,250);};setTimeout(()=>URL.revokeObjectURL(u),4000);}catch(e){iv=setInterval(beat,250);}};
/* ================= messages ================= calm: from one guest at most one of this kind in so many ms; what comes sooner waits, and only the newest of it counts */
CO.kind=(name,o)=>{CO.K[name]=o;};
const take=(name,d,by)=>{const K=Object.hasOwn(CO.K,name)?CO.K[name]:null;if(!K)return undefined;let v;try{v=K.clean?K.clean(d,by):d;}catch(e){return undefined;}if(v===null||v===undefined)return undefined;try{K.do(v,by);}catch(e){console.error('friends: '+name,e);}return v;};
/* o: u quick, to one, but not him, at: only those who stand on the planet, or are out with us (9out: p.out), all: also who has only just come in */
CO.send=(name,d,o={})=>{const L=CO.L;if(!L)return;const ch=o.u?'u':'r';if(CO.role==='host'){const m=o.b?{k:name,d,b:o.b}:{k:name,d};if(o.to){const p=CO.P.get(o.to);if(p)L.send(p.lid,ch,m);}else for(const p of CO.P.values())if(p.id!==o.but&&(p.in||o.all)&&(!o.at||p.here||p.out))L.send(p.lid,ch,m);}else L.send(ch,{k:name,d});};
const G=new Map();/* the line's names for the guests -> theirs here */
/* ================= the host ================= */
const mine=()=>{const id=CO.hid(),w=id?worldName(id):'';let size=0;try{size=id==='nhome'?profile.newHome.size:state.size;}catch(e){}return{n:myName(),pl:w,size};};
const look=()=>{try{return typeof COP!=='undefined'&&COP.myLook?COP.myLook():profLook();}catch(e){return null;}};
const whoL=()=>[['h',myName(),CO.home1()?1:0,0],...[...CO.P.values()].map(p=>[p.id,p.n,p.here?1:0,p.ms||0])];
const tell=()=>{if(CO.role==='host')CO.send('who',whoL(),{all:1});changed();};CO.tell=tell;
CO.open=()=>{if(CO.role)return false;const w=CO.may().open;if(!CO.can()||w){CO.why=w;changed();return false;}if(!S.code){S.code=LINE.code();keep();}start('host');CO.st='opening';CO.hid0=CO.hid();
  CO.L=LINE.host(S.code,{v:CO.V,...mine(),l:look()},{state:s=>{CO.st=s==='closed'?null:s;if(s==='closed')end('lost');changed();},
    hello:(lid,h)=>{h=obj(h);if(!h||h.v!==CO.V)return'version';/* his game broke down and he comes again: his old line isn't worth waiting for */const o=UID.test(h.u)&&[...CO.P.values()].find(p=>p.u===h.u);if(o)return{for:o.lid};if(CO.P.size>=MAX-1&&!G.has(lid))return'full';return true;},
    join:(lid,h)=>{h=obj(h)||{};let p=G.get(lid);if(!p){let i=1;while(CO.P.has(''+i))i++;p={id:''+i,lid,u:UID.test(h.u)?h.u:'',n:txt(h.n,14)||'Player',l:null,here:0,ms:0,in:0};G.set(lid,p);CO.P.set(p.id,p);p.l=lookOf(h.l);}/* first he learns who's here, then the others that he is, then how he looks */CO.send('hi',{id:p.id,who:whoL(),L:[['h',look(),rocket()],...[...CO.P.values()].filter(q=>q!==p).map(q=>[q.id,q.l,q.rk||null])]},{to:p.id});p.in=1;tell();CO.send('look',{id:p.id,l:p.l},{but:p.id});fire('join',p.id);},
    msg:(lid,ch,m)=>{const p=G.get(lid);if(!p||!obj(m)||typeof m.k!=='string')return;const K=Object.hasOwn(CO.K,m.k)?CO.K[m.k]:null;if(!K||K.from==='host')return;if(K.calm){const q=p.q||(p.q={}),e=q[m.k]||(q[m.k]={t:-1e9}),n=performance.now();if(n-e.t<K.calm){e.w=m;return;}e.t=n;e.w=null;}const v=take(m.k,m.d,p.id);if(v===undefined||!K.pass)return;for(const q of CO.P.values())if(q!==p&&q.in)CO.L.send(q.lid,ch,{k:m.k,d:v,b:p.id});},
    leave:(lid,why)=>{const p=G.get(lid);if(!p)return;G.delete(lid);CO.P.delete(p.id);fire('leave',p.id,why,p);tell();}});
  changed();return true;};
const lookOf=l=>{try{return typeof COP!=='undefined'&&COP.cleanLook?COP.cleanLook(l):CO.C.val(l,400,5)||null;}catch(e){return null;}};
CO.shut=()=>{if(CO.role!=='host')return;const L=CO.L;try{L.close();}catch(e){}end(null);};
CO.fresh=()=>{S.code=LINE.code();keep();if(CO.role==='host'){CO.shut();CO.open();}changed();return S.code;};
CO.kick=id=>{const p=CO.P.get(id);if(CO.role==='host'&&p)CO.L.drop(p.lid,'sent');};
/* ================= the guest ================= */
CO.visit=c=>{const code=LINE.tidy(String(c||''));if(CO.role||!code)return false;const w=CO.may().visit;if(!CO.can()||w){CO.why=w;changed();return false;}if(code===S.code){CO.why='own';changed();return false;}
  start('guest');CO.st='searching';CO.code=code;let L=null;const mineL=()=>CO.L===L;
  L=CO.L=LINE.join(code,{v:CO.V,n:myName(),u:mark(code),l:look()},{state:(s,why)=>{if(!mineL())return;if(s==='searching'||s==='found'){if(CO.st==='searching'||CO.st==='found')CO.st=s;}
      else if(s==='open'){if(CO.st==='lost')CO.st=CO.was;}else if(s==='lost'){if(CO.st!=='lost'){CO.was=CO.st;CO.st='lost';}}
      else end(s==='closed'?why==='sent'||why==='sent home'?'sent':why==='lost'?'lost':'left':s==='refused'?why==='full'?'full':'version'/* two computers in one home that don't find each other: Windows' firewall */:why==='noline'&&L&&L.same?'same':['nobody','noline','offline'].includes(why)?why:'nobody');changed();},
    part:k=>{if(mineL()&&CO.st==='loading'){CO.k=num(k,0,1);changed();}},
    welcome:h=>{if(!mineL())return;h=obj(h)||{};if(h.v!==CO.V){end('version');return;}CO.host={n:txt(h.n,14)||'Player',pl:txt(h.pl,24),size:int(h.size,0,400)};met({code,n:CO.host.n,pl:CO.host.pl,t:Date.now()});changed();},
    msg:(ch,m)=>{if(!mineL()||!obj(m)||typeof m.k!=='string')return;const by=typeof m.b==='string'&&/^[1-7]$/.test(m.b)?m.b:'h',K=Object.hasOwn(CO.K,m.k)?CO.K[m.k]:null;if(!K||by===CO.id||K.from==='host'&&by!=='h')return;take(m.k,m.d,by);}});
  changed();return true;};
CO.home=()=>{if(CO.role!=='guest')return;if(typeof COV!=='undefined'&&COV.on)COV.home();else end(null);};
CO.hang=why=>{if(CO.role==='guest')end(why);};
/* ================= begin and end ================= */
const start=r=>{rk0='null';away=null;rt=0;CO.role=r;CO.why=null;CO.k=0;CO.P.clear();G.clear();CO.log.length=0;CO.id=r==='host'?'h':'0';CO.host=null;CO.off=0;clockOn(true);fire('start',r);};
const end=why=>{const L=CO.L,r=CO.role;if(!r)return;CO.L=null;CO.why=why;CO.last=CO.host;try{if(r==='guest')L.close();}catch(e){}const P=[...CO.P.keys()];CO.role=null;CO.st=null;CO.P.clear();G.clear();clockOn(false);for(const id of P)fire('leave',id,'end');fire('end',why,r);changed();};
CO.end=end;
/* who's here: from the host, whenever it changes */
const players=L=>{if(!Array.isArray(L))return null;const o=[];for(const q of L.slice(0,MAX))if(Array.isArray(q)&&typeof q[0]==='string'&&/^[h1-7]$/.test(q[0]))o.push([q[0],txt(q[1],14)||'Player',q[2]?1:0,int(q[3],0,9999)]);return o;};
const seat=L=>{const on=new Set();for(const[id,n,h,ms]of L){on.add(id);if(id===CO.id)continue;let p=CO.P.get(id);if(!p){p={id,l:null};CO.P.set(id,p);p.n=n;p.here=h;fire('join',id);}Object.assign(p,{n,here:h,ms});}for(const id of[...CO.P.keys()])if(!on.has(id)){const p=CO.P.get(id);CO.P.delete(id);fire('leave',id,'left',p);}changed();};
CO.kind('hi',{from:'host',clean:d=>{d=obj(d);const w=d&&players(d.who);return w&&/^[1-7]$/.test(d.id)?{id:d.id,w,L:(Array.isArray(d.L)?d.L:[]).slice(0,MAX).filter(q=>Array.isArray(q)&&/^[h1-7]$/.test(q[0])).map(q=>[q[0],lookOf(q[1]),rkOf(q[2])])}:null;},
  do:d=>{CO.id=d.id;seat(d.w);for(const[id,l,rk]of d.L){const p=CO.P.get(id);if(p){p.l=l;p.rk=rk;fire('look',id,l);fire('rk',id,rk);}}if(CO.st==='searching'||CO.st==='found'){CO.st='loading';CO.k=0;CO.send('want',1);}changed();}});
CO.kind('who',{from:'host',clean:players,do:seat});
/* how somebody looks: when he comes, and whenever he changes something */
CO.kind('look',{from:'any',calm:500,clean:(d,by)=>{d=obj(d);if(!d)return null;const id=CO.role==='host'?by:by==='h'&&/^[h1-7]$/.test(d.id)?d.id:by;return{id,l:lookOf(d.l)};},do:d=>{const p=CO.P.get(d.id);if(p){p.l=d.l;fire('look',d.id,d.l);changed();}if(CO.role==='host')CO.send('look',d,{but:d.id});}});
CO.looked=()=>{if(CO.role)CO.send('look',{id:CO.id,l:look()});};
/* a guest stands on the planet (1), or he's still flying or on his way home (2) */
CO.kind('here',{from:'any',calm:250,clean:d=>d===1||d===2?d:null,do:(d,by)=>{const p=CO.P.get(by),h=d===1?1:0;if(CO.role==='host'&&p&&p.here!==h){p.here=h;if(!h)p.rk=null;tell();}}});
/* where somebody's rocket stands: {p, f, v its level, l its look}, or nothing (away). COP draws them, COV lands beside them */
const vec3=a=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<=1.001)&&Math.hypot(...a)>.9?a.slice():null,rkOf=d=>{d=obj(d);const p=d&&vec3(d.p);return p?{p,f:vec3(d.f)||[0,0,1],v:int(d.v,0,99),l:CO.C.val(d.l,200,4)||null}:null;};
const rocket=()=>{try{if(CO.role==='host'?!CO.home1():!CO.at())return null;const W=Object.values(state.items).find(r=>r.type==='wreck');return W&&!W.away?{p:W.p,f:W.f,v:profile.level||0,l:profile.rkLook||null}:null;}catch(e){return null;}};
CO.kind('rk',{from:'any',calm:400,clean:(d,by)=>{d=obj(d);if(!d)return null;return{id:CO.role==='host'||!/^[h1-7]$/.test(d.id)?by:d.id,rk:rkOf(d.rk)};},do:d=>{const p=CO.P.get(d.id);if(p){p.rk=d.rk;fire('rk',d.id,d.rk);}if(CO.role==='host')CO.send('rk',d,{but:d.id});}});
let rk0='';CO.rocket=()=>{if(!CO.role)return;const r=rocket(),j=JSON.stringify(r);if(j===rk0)return;rk0=j;CO.send('rk',{id:CO.id,rk:r});};
/* what somebody says */
CO.kind('say',{from:'any',pass:1,clean:(d,by)=>{const p=CO.P.get(by),t=txt(d,120);if(!t||!p)return null;const n=performance.now();p.say=(p.say||[]).filter(q=>n-q<8000);if(p.say.length>=6)return null;p.say.push(n);return t;},do:(t,by)=>heard(by,t)});
let ln=0;const heard=(id,t)=>{CO.log.push({id,n:id===CO.id?myName():CO.P.get(id)?.n||'Player',t:Date.now(),text:t,i:++ln});if(CO.log.length>80)CO.log.splice(0,30);fire('say',id,t);changed();};
CO.say=t=>{t=txt(t,120);if(!t||!CO.role)return;CO.send('say',t);heard(CO.id,t);};
/* ================= the frame ================= */
CO.pulse.push(()=>{if(++rt%4===0)CO.rocket();if(CO.role==='guest'){const L=CO.L;if(L&&typeof L.off==='number'&&isFinite(L.off)){const d=L.off-CO.off;CO.off+=Math.abs(d)>400?d:d*.05;}return;}
  /* what had to wait (calm) */const n=performance.now();for(const p of CO.P.values())if(p.q)for(const k in p.q){const e=p.q[k],m=e.w;if(m&&n-e.t>=CO.K[k].calm){e.w=null;e.t=n;take(k,m.d,p.id);}}
  const h=CO.home1();if(away!==h){away=h;tell();}if(rt%20===0){let c=0;for(const p of CO.P.values()){const m=int(CO.L.rtt?CO.L.rtt(p.lid):0,0,9999);if(Math.abs(m-(p.ms||0))>25)c=1;p.ms=m;}if(c)tell();}});
CO.frame=dt=>{if(CO.role)for(const f of CO.tick)safe(f,dt);};
{const b0=bolTick;bolTick=function(dt){b0(dt);if(CO.role)CO.frame(dt);};}
addEventListener('pagehide',()=>{try{if(CO.role&&CO.L)CO.L.close();}catch(e){}});
}
