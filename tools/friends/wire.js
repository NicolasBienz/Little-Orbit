/* A line inside the browser in place of the real one (src/js/13zy-co-0line.js): two or more pages of ONE browser context talk by BroadcastChannel, no WebRTC, no network. Exactly LINE's interface and manners (its header), for the tests of everything else.
   Run it before the game's own scripts, in both pages (add_init_script; tools/friends/serve.py does it). It sets window.LINE_WIRE, a function that 0line.js calls with LINE as its last line: host, join and can are replaced, codes stay the real ones.
   The second page (window.__u='B', or ?u=B in its address) has saves of its own (a third one, __u='C', too): every key of localStorage gets B~ in front, as with tools/party/fake.js.
   LINE_WIRE.… can be changed at any time, in each page for what THAT page sends:
     ms 30, jit 10    the way of a message, in ms, and how much it varies          loss 0    0..1 of the quick ones ('u') get lost
     bps 2e6          bytes a second of a big message (over 16 KB), so that it takes its time and small ones overtake it, as they do on the real line
     wait 45000, seat 55000   how long a guest tries again, and how long the host keeps his place            search 3000   after this long nobody was there ('nobody'; 20 s on the real one)
   LINE_WIRE.cut(ms)        all lines of this page break: 'lost' at the guest, and after ms they are back (messages on 'r' come then, those on 'u' are gone). cut(1e9): they don't come back; with wait and seat set small you see the end soon
   LINE_WIRE.skew(ms)       this page's clock is wrong by that much (Date.now)          LINE_WIRE.off = true   no meeting point answers (host 'alone', guest 'offline')
   LINE_WIRE.st             what went out and came in: {r, u, big, bytes, lost, fat: quick ones that were too long}          LINE_WIRE.log   the last 200 things that happened, [ms, what, ...]
   window.LINE_LOCAL = 1 before all this (serve.py: LOCAL=1 in front) = the real line after all, over meeting points in this computer: tools/friends/line/README.md
   A page that is closed or loaded again says goodbye; one that is stopped in the middle (an eval of 60 s) isn't lost here. */
(()=>{
if(window.LINE_WIRE)return;
const ME_=/^[B-H]$/.test(window.__u||'')?window.__u:(/[?&]u=([B-H])\b/.exec(location.search)||[])[1];if(ME_){try{const O=ME_+'~',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k0=S.key,own=k=>k[0]==='#'?k:O+k;
  S.getItem=function(k){return g.call(this,own(String(k)));};S.setItem=function(k,v){return s.call(this,own(String(k)),v);};S.removeItem=function(k){return r.call(this,own(String(k)));};S.key=function(i){const k=k0.call(this,i);return k&&k.startsWith(O)?k.slice(2):k&&k[0]!=='#'?'#A~'+k:k;};}catch(e){}}
const SMALL=16e3,MAX=8e6,U=1100,Q=new BroadcastChannel('line-wire'),now=()=>performance.timeOrigin?Date.now()-performance.timeOrigin:0/* scripts of tools/biz turn performance.now forward */,T0=now(),rnd=()=>Math.random().toString(36).slice(2,10),len=t=>new TextEncoder().encode(t).length;
const W=window.LINE_WIRE=L=>{if(window.LINE_LOCAL){L.points=[['peerjs','ws://127.0.0.1:8802/peerjs?key=peerjs'],['tracker','ws://127.0.0.1:8803'],['mqtt','ws://127.0.0.1:8804/mqtt']];L.ice=[{urls:'stun:127.0.0.1:8807'}];return;}L.host=host;L.join=join;L.can=()=>true;};
Object.assign(W,{ms:30,jit:10,loss:0,bps:2e6,wait:45e3,seat:55e3,search:3e3,off:false,st:{r:0,u:0,big:0,bytes:0,lost:0,fat:0,in:0},log:[]});
const note=(...a)=>{W.log.push([Math.round(now()-T0),...a]);if(W.log.length>200)W.log.shift();},ends=new Map(),lines=new Set();
{let d=0;const n0=Date.now;W.skew=ms=>{if(!d)Date.now=()=>Math.round(n0()+d);d=+ms||1e-9;};}
const say=(E,k,...a)=>{const f=E.on&&E.on[k];if(typeof f==='function')try{return f(...a);}catch(e){console.error('LINE on.'+k,e);}},turn=(E,s,why)=>{if(E.X.state===s||E.over)return;E.X.state=s;note(E.who,s,why||'');if(s==='closed'||s==='failed'||s==='refused')E.over=1;why===undefined?say(E,'state',s):say(E,'state',s,why);};
const copy=t=>JSON.parse(t,/__proto__|\\u00[567]/i.test(t)?(k,v)=>k==='__proto__'?undefined:v:undefined),plain=h=>{const t=JSON.stringify((typeof h==='function'?h():h)??{});return t.length>12e3?'{}':t;},word=t=>String(t).replace(/[<>&"'\\\u0000-\u001f]/g,'').slice(0,60);
/* letters from one end (host or guest) to another, by address */
Q.onmessage=e=>{const p=e.data;if(!p||W.off&&/^(knock|here|hello|in|no)$/.test(p.k))return;if(p.to){const E=ends.get(p.to);if(E)E.got(p);}else for(const E of [...ends.values()])if(E.host&&E.code===p.c)E.got(p);};
const post=(p,d)=>d===0?Q.postMessage(p):setTimeout(()=>Q.postMessage(p),d===undefined?W.ms+Math.random()*W.jit:d);
/* ================= one line, seen from one end ================= */
class Line{
  constructor(me,to,msg,part){Object.assign(this,{me,to,msg,part,up:true,ns:0,nb:0,nu:0,gs:0,gb:0,gu:0,out:[],big:[],free:0,last:0,tm:0,rt:[],offs:[]});lines.add(this);this.beat=setInterval(()=>this.ping(),1000);this.ping();setTimeout(()=>this.ping(),120);}
  /* 'r': waiting letters stand in a row (small and big each in their own), each with the time it may leave; while the line is broken nobody leaves */
  send(ch,m){let t;try{t=JSON.stringify(m);}catch(e){}if(t===undefined)return false;const n=len(t);
    if(ch==='u'){if(n>U){W.st.fat++;console.warn('LINE: a quick message of '+n+' bytes was thrown away (at most '+U+')');return false;}if(!this.up)return false;W.st.u++;W.st.bytes+=n;const p={k:'m',ch,n:++this.nu,t};if(Math.random()<W.loss){W.st.lost++;return true;}this.go(p,W.ms+Math.random()*W.jit);return true;}
    if(ch!=='r'||n>MAX)return false;W.st.bytes+=n;const at=now()+W.ms+Math.random()*W.jit;
    if(n<SMALL){W.st.r++;this.out.push({at:this.last=Math.max(this.last,at),p:{k:'m',ch,n:++this.ns,t}});}
    else{W.st.big++;const s=n/3/W.bps*1000;this.free=Math.max(this.free,now());for(let i=1;i<=10;i++)this.big.push({at:(this.free+=s/10)+W.ms,p:i<10?{k:'part',v:i/10}:{k:'m',ch,b:1,n:this.nb+1,t}});this.nb++;}
    this.flush();return true;}
  go(p,d){post({...p,to:this.to,from:this.me},d);}
  flush(){clearTimeout(this.tm);if(!this.up||this.dead)return;const t=now();for(const q of [this.out,this.big])while(q.length&&q[0].at<=t+.5)this.go(q.shift().p,0);const a=Math.min(this.out.length?this.out[0].at:1/0,this.big.length?this.big[0].at:1/0);if(a<1/0)this.tm=setTimeout(()=>this.flush(),Math.max(1,a-t));}
  got(p){if(p.k==='part'){if(this.part)this.part(p.v);return;}if(p.k==='ping'){if(this.up)this.go({k:'pong',a:p.a,d:Date.now()});return;}
    if(p.k==='pong'){const r=now()-p.a;this.rt.push(r);this.offs.push([r,p.d+r/2-Date.now()]);if(this.rt.length>8)this.rt.shift();if(this.offs.length>20)this.offs.shift();return;}
    if(p.ch==='u'){if(!this.up||p.n<=this.gu)return;this.gu=p.n;}W.st.in++;let m;try{m=copy(p.t);}catch(e){return;}this.msg(p.ch,m);}
  ping(){if(this.up&&!this.dead)this.go({k:'ping',a:now()});}
  rtt(){return this.up&&this.rt.length?Math.round([...this.rt].sort((a,b)=>a-b)[this.rt.length>>1]):null;}
  off(){let b=null;for(const o of this.offs)if(!b||o[0]<b[0])b=o;return b?Math.round(b[1]):0;}
  set(up){this.up=up;if(up){this.ping();this.flush();}}
  end(){this.dead=1;clearInterval(this.beat);clearTimeout(this.tm);lines.delete(this);}
}
/* ================= the host ================= */
function host(code,hello,on){const E={who:'host',host:1,code:String(code),me:rnd(),on,G:new Map(),n:0};ends.set(E.me,E);
  const gone=(g,why)=>{if(E.G.delete(g.id)){clearTimeout(g.t);g.L.end();note('host','leave',g.id,why);say(E,'leave',g.id,why);}};
  const H=E.X={code:E.code,state:'opening',ids:()=>[...E.G.keys()],send:(id,ch,m)=>{const g=E.G.get(id);return !!g&&g.L.send(ch,m);},all:(ch,m,but)=>{let n=0;for(const g of E.G.values())if(g.id!==but&&g.L.send(ch,m))n++;return n;},
    drop:(id,why='sent home')=>{const g=E.G.get(id);if(!g)return;post({to:g.a,from:E.me,k:'bye',why:word(why)},0);gone(g,word(why));},rtt:id=>{const g=E.G.get(id);return g?g.L.rtt():null;},
    close(){if(E.over)return;for(const g of E.G.values()){Q.postMessage({to:g.a,from:E.me,k:'bye',why:'host left'});clearTimeout(g.t);g.L.end();}E.G.clear();clearInterval(E.t);ends.delete(E.me);turn(E,'closed');}};
  E.got=p=>{if(E.over)return;if(p.k==='knock'){post({to:p.from,from:E.me,k:'here'});return;}
    if(p.k==='hello'){let h;try{h=copy(p.h);}catch(e){return;}if([...E.G.values()].some(g=>g.a===p.from))return;const id='g'+(++E.n);let r=say(E,'hello',id,h);if(r===undefined&&!(on&&on.hello))r=true;if(r&&r.for){H.drop(r.for,'again');r=true;}if(r===true&&E.G.size>=7)r='full';if(E.over)return;if(r!==true){post({to:p.from,from:E.me,k:'no',why:word(r||'no')});return;}
      const g={id,a:p.from};g.L=new Line(E.me,p.from,(ch,m)=>say(E,'msg',id,ch,m),v=>say(E,'part',id,v));E.G.set(id,g);post({to:p.from,from:E.me,k:'in',id,h:plain(hello)});note('host','join',id);say(E,'join',id,h);return;}
    for(const g of E.G.values())if(g.a===p.from){if(p.k==='bye')gone(g,'left');else if(p.k==='cut'){g.L.set(!!p.up);clearTimeout(g.t);if(!p.up)g.t=setTimeout(()=>gone(g,'lost'),W.seat);}else g.L.got(p);return;}};
  setTimeout(()=>{if(E.over)return;say(E,'state','opening');setTimeout(()=>turn(E,W.off?'alone':'open'),W.ms*4);E.t=setInterval(()=>turn(E,W.off?'alone':'open'),700);},0);
  return H;}
/* ================= the guest ================= */
function join(code,hello,on){const E={who:'guest',code:String(code),me:rnd(),on,L:null};ends.set(E.me,E);let t=0;
  const fin=(s,why)=>{clearTimeout(t);clearInterval(kn);if(E.L)E.L.end();ends.delete(E.me);turn(E,s,why);};
  const G=E.X={state:'searching',id:null,same:false,send:(ch,m)=>!!E.L&&!E.over&&E.L.send(ch,m),rtt:()=>E.L?E.L.rtt():null,get off(){return E.L?E.L.off():0;},close(){if(E.over)return;if(E.h)Q.postMessage({to:E.h,from:E.me,k:'bye'});fin('closed','left');}};
  E.cut=up=>{if(E.over||!E.L||E.L.up===up)return;E.L.set(up);if(E.h)Q.postMessage({to:E.h,from:E.me,k:'cut',up});clearTimeout(t);if(up)turn(E,'open');else{turn(E,'lost');t=setTimeout(()=>fin('closed','lost'),W.wait);}};
  E.got=p=>{if(E.over)return;if(p.k==='here'&&!E.h){E.h=p.from;clearInterval(kn);turn(E,'found');post({to:E.h,from:E.me,k:'hello',h:plain(hello)});return;}if(p.from!==E.h)return;
    if(p.k==='in'&&!E.L){clearTimeout(t);E.L=new Line(E.me,E.h,(ch,m)=>say(E,'msg',ch,m),v=>say(E,'part',v));G.id=p.id;const q=E.early||[];E.early=null;let h={};try{h=copy(p.h);}catch(e){}say(E,'welcome',h,p.id);turn(E,'open');for(const x of q)if(!E.over)E.L.got(x);return;}
    if(p.k==='no')return fin('refused',p.why);if(p.k==='bye')return fin('closed',p.why);if(p.k==='cutme')return E.cut(!!p.up);if(E.L)E.L.got(p);else if(p.k==='m')(E.early=E.early||[]).push(p);};
  const knock=()=>Q.postMessage({c:E.code,from:E.me,k:'knock'});let kn=0;
  setTimeout(()=>{if(E.over)return;say(E,'state','searching');if(E.over)return;if(W.off){t=setTimeout(()=>fin('failed','offline'),W.ms*10);return;}t=setTimeout(()=>fin('failed',E.h?'noline':'nobody'),W.search);knock();kn=setInterval(knock,500);},0);
  return G;}
W.cut=ms=>{const go=up=>{for(const E of ends.values()){if(E.cut)E.cut(up);if(E.host)for(const g of E.G.values())Q.postMessage({to:g.a,from:E.me,k:'cutme',up});}};note('cut',ms);go(false);if(ms<1e8)setTimeout(()=>go(true),ms);};
addEventListener('pagehide',()=>{for(const E of [...ends.values()])E.X.close();});
})();
