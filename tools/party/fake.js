/* The stand-in for claude.ai in tests: claude.use('user' | 'db' | 'room') for two pages of one browser. Runs before the game, in both pages.
   Page A is player "ua", page B (window.__u='B') is "ub" with a storage of his own (every key gets B~ in front). The database is in the shared localStorage (keys #db/path), changes go round by BroadcastChannel; rooms are only BroadcastChannel.
   The rules are the ones asked for in PLAN.md: a write to somebody else's {self} document is refused. window.FAKE = {off: {db, room} → use() answers null, slow: ms, refuse: 1 → every call is rejected, skew: ms his clock is wrong by, calls: [...]}. Set before the page loads with localStorage '#fake'. */
(()=>{const B=window.__u==='B'||location.search.includes('u=B'),U=B?'ub':'ua',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k0=S.key,L=localStorage,own=k=>k[0]==='#'?k:B?'B~'+k:k;
if(B){S.getItem=function(k){return g.call(this,own(String(k)));};S.setItem=function(k,v){return s.call(this,own(String(k)),v);};S.removeItem=function(k){return r.call(this,own(String(k)));};}
const F=window.FAKE=Object.assign({off:{},slow:0,refuse:0,skew:0,calls:[],uid:U},JSON.parse(g.call(L,'#fake'+U)||'{}'));
if(F.skew){const n0=Date.now.bind(Date);Date.now=()=>n0()+F.skew;}
const ch=new BroadcastChannel('fakeclaude'),wait=(f)=>new Promise((ok,no)=>setTimeout(()=>{if(F.refuse)return no({code:'not_permitted',message:'refused'});try{ok(f());}catch(e){no(e);}},F.slow||0));
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const snap=(p,v)=>({id:p.split('/').pop(),exists:v!=null,data:()=>v==null?undefined:freeze(JSON.parse(v)),metadata:{fromCache:false}});
const OPEN=[/^(profiles|skillspend|parties|partylots|tickets)\/([^/]+)$/],may=p=>p.startsWith('data/users/'+U+'/')||p.startsWith('skilltotals')||OPEN.some(x=>{const m=x.exec(p);return m&&m[2]===U;});
const subs=new Set(),keys=()=>{const K=[];for(let i=0;i<L.length;i++)K.push(k0.call(L,i));return K;};
const list=c=>{const n=c.split('/').length+1,D=keys().filter(k=>k.startsWith('#db/'+c+'/')&&k.slice(4).split('/').length===n).sort().map(k=>snap(k.slice(4),g.call(L,k)));return{docs:D,size:D.length,empty:!D.length,metadata:{fromCache:false}};};
const fire=p=>{for(const q of subs)if(q.p===p||q.c&&p.startsWith(q.c+'/'))setTimeout(()=>q.f(q.c?list(q.c):snap(p,g.call(L,'#db/'+p))),0);};
const put=(p,v)=>{F.calls.push([Date.now(),v==null?'del':'set',p,v?v.length:0]);if(!may(p))throw{code:'permission-denied',message:'not yours: '+p};if(v==null)r.call(L,'#db/'+p);else s.call(L,'#db/'+p,v);ch.postMessage({db:p});fire(p);};
const db={doc:p=>({get:()=>wait(()=>snap(p,g.call(L,'#db/'+p))),set:v=>wait(()=>put(p,JSON.stringify(v))),update:v=>wait(()=>put(p,JSON.stringify({...JSON.parse(g.call(L,'#db/'+p)||'{}'),...v}))),delete:()=>wait(()=>put(p,null)),onSnapshot:(f)=>{const q={p,f};subs.add(q);setTimeout(()=>f(snap(p,g.call(L,'#db/'+p))),0);return()=>subs.delete(q);}}),
 collection:c=>({get:()=>wait(()=>list(c)),onSnapshot:(f,e)=>{if(F.refuse){setTimeout(()=>e&&e({code:'permission-denied'}),0);return()=>{};}const q={c,f};subs.add(q);setTimeout(()=>f(list(c)),F.slow||0);return()=>subs.delete(q);}})};
/* rooms: the same rules as the real ones: presence is merged, at most 4 KiB, peers() frozen; whoever closes his page is gone */
const PEER=U+Math.random().toString(36).slice(2,8),R={};let nR=0;
const room=name=>{if(R[name])return R[name];const P=new Map([[PEER,{peer:PEER,by:U,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:{},updatedAt:Date.now()}]]),on={},pl=new Set();let left=0,dirty=0;
 const send=m=>ch.postMessage({room:name,from:PEER,by:U,...m}),tell=c=>{const a={peers:O.peers(),joined:[],left:[],updated:[],...c};for(const f of pl)f(a);};
 const O={name,emit:(t,d)=>{const j=JSON.stringify(d??null);if(j.length>4096)return Promise.reject({code:'invalid_argument'});send({t,d:JSON.parse(j)});for(const f of on[t]||[])setTimeout(()=>f({topic:t,data:JSON.parse(j),peer:PEER,by:U,isMe:true,sameTab:true,kind:'viewer',guest:false}),0);return Promise.resolve();},
  on:(t,f)=>{(on[t]=on[t]||new Set()).add(f);return()=>on[t].delete(f);},presence:p=>{const me=P.get(PEER),q={...me.presence,...p};for(const k in q)if(q[k]===null)delete q[k];if(JSON.stringify(q).length>4096)return Promise.reject({code:'invalid_argument'});P.set(PEER,{...me,presence:freeze(JSON.parse(JSON.stringify(q))),updatedAt:Date.now()});if(!dirty){dirty=1;setTimeout(()=>{dirty=0;if(!left)send({p:P.get(PEER).presence});},33);}return Promise.resolve();},
  peers:()=>[...P.values()],onPeers:f=>{pl.add(f);setTimeout(()=>f({peers:O.peers(),joined:O.peers(),left:[],updated:[]}),0);return()=>pl.delete(f);},connected:()=>!left,onConnection:f=>{setTimeout(()=>f(true),0);return()=>{};},leave:()=>{left=1;send({bye:1});delete R[name];return Promise.resolve();},
  _in(m){if(m.bye){const q=P.get(m.from);if(q){P.delete(m.from);tell({left:[q]});}return;}if(m.t){for(const f of on[m.t]||[])f({topic:m.t,data:m.d,peer:m.from,by:m.by,isMe:m.by===U,sameTab:false,kind:'viewer',guest:false});return;}
   const nw=!P.has(m.from),q={peer:m.from,by:m.by,isMe:m.by===U,sameTab:false,kind:'viewer',guest:false,presence:freeze(m.p||{}),updatedAt:Date.now()};P.set(m.from,q);tell(nw?{joined:[q]}:{updated:[q]});if(nw)send({p:P.get(PEER).presence});}};
 R[name]=O;send({p:{}});return O;};
ch.onmessage=e=>{const m=e.data;if(m.db)fire(m.db);else if(m.room&&R[m.room])R[m.room]._in(m);};
addEventListener('pagehide',()=>{for(const n in R)R[n].leave();});
const lobby=room('');F.rooms=R;const roomNS={...lobby,join:n=>wait(()=>/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)?room(n):(()=>{throw{code:'invalid_argument'};})())};
const NAMES={ua:'Ada Host',ub:'Ben Guest'};
window.claude={use:n=>new Promise(ok=>setTimeout(()=>ok(F.off[n]||F.off.all?null:n==='db'?db:n==='room'?roomNS:n==='user'?{id:async()=>U,me:async()=>({id:U,name:NAMES[U],color:'#c55'}),profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:NAMES[i]||''}]))}:null),F.slow||0))};
})();
