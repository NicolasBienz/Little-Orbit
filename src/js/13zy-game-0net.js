/* ---------- games at a thing: with friends ---------- (the plan: 13zy-game-0core; lines: notes/friends.md)
   Seat 0 RUNS the game: he sends how it stands. Whoever comes to a thing where somebody plays alone or against the computer and right clicks sits down on seat 1, and a new game begins. Two people there: "Taken", the others look on.
   Every game goes by events; each player's own are sent by himself, the computer player's by seat 0, so nobody waits for the line. The bodies are moved by the events at everybody's (no poses are sent).
   'gs' sure, every 2 s and at each start: {k key, id which game, n events so far, o options, w [who sits on 0, on 1], lv, g the state or null} · 'ge' sure: {k, e the event} · 'gq' quick, 15 a second: {k, i seat, d a few numbers: his aim, his bat}
   'gj' may I join · 'ga' another game · 'gx' he has left. Everything that comes in goes through K.clean, K.cleanEv. Who only looks on: GAM.V key → {who, W, at}. Test: tools/games/net.py. */
{const C=CO.C,now=()=>performance.now(),KEY=v=>typeof v==='string'&&/^[\w|,.:;~+\-#@^ ]{1,90}$/.test(v)&&Object.hasOwn(state.items,v)&&!!GAM.of[state.items[v].type],HUM=w=>typeof w==='string'&&/^(h|[1-7])$/.test(w),up=()=>CO.role&&(CO.role==='host'?CO.home1():CO.at()&&COV.there()),on=()=>CO.on()&&up();
const N=GAM.net={};let t1=0,t2=0;
const kind=k=>GAM.K[GAM.of[state.items[k].type]],wOf=k=>{const H=GAM.on;if(H&&H.key===k)return H.W;const v=GAM.V.get(k);return v&&v.W;},idOf=w=>w==='me'?CO.id:w;
/* the friend he plays with, or null */N.mate=H=>{const A=H.W.A[1-H.W.me];return A&&A.fr?A.who:null;};
N.ev=(W,e)=>{if(on())CO.send('ge',{k:W.key,e},{at:1});};
N.state=W=>{if(!on()||W.me!==0||!W.own)return;t1=now();W.id=W.id||1;CO.send('gs',{k:W.key,id:W.id,n:W.n,o:W.o_,w:W.A.map(A=>A?idOf(A.who):''),lv:W.lv|0,g:W.live?W.g:null},{at:1});};
N.ask=(H,v)=>{if(!on())return false;H.ask=now();CO.send('gj',{k:H.key},{at:1});GAM.word('…',0);return true;};
N.again=H=>{if(H.W.me!==1||!N.mate(H)||!on())return false;CO.send('ga',{k:H.key},{at:1});return true;};
N.bye=H=>{if(CO.role)CO.send('gx',{k:H.key},{at:1});};
/* before each step: what he does goes out, what has run out is noticed */
N.pre=(H,dt)=>{const{W}=H,t=now();if(H.ask&&t-H.ask>3000){H.ask=0;GAM.menu(H);}if(!on()){if(N.mate(H))left(H);return;}if(W.me===0&&W.own&&t-t1>2000)N.state(W);if(W.live&&W.K.live&&t-t2>66){t2=t;const d=W.K.live(W,W.A[W.me]);if(d)CO.send('gq',{k:H.key,i:W.me,d:d.map(Math.round)},{u:1,at:1});}};
/* the other one has gone */
const left=H=>{const{W}=H,A=W.A[1-W.me];if(!A||!A.fr)return;GAM.word((A.nm||'Your friend')+' left',0);GAM.up(W,1-W.me);W.own=true;W.live=0;W.q.length=0;if(W.g)W.g.done=0;if(W.K.reset)W.K.reset(W);H.over=0;if(H.menu)H.menuDraw();else GAM.menu(H);};
const gone=(by,k)=>{const H=GAM.on;if(H&&(!k||H.key===k)&&N.mate(H)===by)left(H);for(const[q,v]of[...GAM.V])if((!k||q===k)&&v.who[0]===by)GAM.unwatch(q);};
CO.kind('gx',{from:'any',pass:1,clean:d=>{d=C.obj(d);return d&&KEY(d.k)?{k:d.k}:null;},do:(d,by)=>gone(by,d.k)});CO.when('leave',id=>gone(id));CO.when('end',()=>{for(const k of[...GAM.V.keys()])GAM.unwatch(k);});
CO.kind('gj',{from:'any',pass:1,clean:d=>{d=C.obj(d);return d&&KEY(d.k)?{k:d.k}:null;},do:(d,by)=>{const H=GAM.on;if(!up()||!H||H.key!==d.k||H.W.me!==0||!H.W.own||N.mate(H))return;const{W}=H;GAM.sit(W,1,by);W.id=(W.id||1)+1;GAM.play(H);}});
CO.kind('ga',{from:'any',pass:1,clean:d=>{d=C.obj(d);return d&&KEY(d.k)?{k:d.k}:null;},do:(d,by)=>{const H=GAM.on;if(!up()||!H||H.key!==d.k||H.W.me!==0||N.mate(H)!==by)return;GAM.play(H);}});
{const p0=GAM.play;GAM.play=H=>{H.W.id=(H.W.id||1)+1;return p0(H);};}
CO.kind('gs',{from:'any',pass:1,clean:(d,by)=>{d=C.obj(d);if(!d||!KEY(d.k)||!Array.isArray(d.w)||d.w[0]!==by)return null;const K=kind(d.k),b=d.w[1],o={k:d.k,id:C.int(d.id,0,1e9),n:C.int(d.n,0,1e9),lv:C.int(d.lv,0,2),w:[by,HUM(b)&&b!==by||typeof b==='string'&&Object.hasOwn(NPL.LOOK,b)?b:''],o:{}};const q=C.obj(d.o)||{};for(const[id,,L,df]of K.opts)o.o[id]=L.some(x=>x[0]===q[id])?q[id]:df;o.g=d.g==null?null:K.clean(d.g,o);return o;},
 do:(d,by)=>{if(!up())return;const H=GAM.on,t=now();if(H&&H.key===d.k){const{W}=H;if(d.w[1]===CO.id&&d.g){H.ask=0;const fresh=W.id!==d.id||W.own;/* lost the thread: take it as he has it */const off=!fresh&&!W.q.length&&W.n!==d.n;if(off)W.off=(W.off||0)+1;else W.off=0;if(fresh||W.off>2){W.off=0;W.id=d.id;W.own=false;W.lv=d.lv;W.begin(d.o,[by,'me'],d.g);W.n=d.n;H.over=0;if(fresh){GAM.menuOff();GAM.word(W.K.startWord||'Play!',1);cue('gamStart');}}}
   else if(W.own&&!N.mate(H)&&!d.w[1].match(/^(h|\d)$/)&&(by==='h'||CO.id!=='h'&&by<CO.id)&&!H.ask&&!(W.live&&W.g&&W.g.done<0)){GAM.menuOff();N.ask(H);}return;}
  let v=GAM.V.get(d.k);if(!v){if(GAM.V.size>=6)return;GAM.V.set(d.k,v={who:d.w,W:null,at:t,id:-1});}v.at=t;v.who=d.w;if(!d.g){if(v.W){v.W.drop();v.W=null;}return;}const o=objs.items.get(d.k);if(!o)return;const off=v.W&&!v.W.q.length&&v.W.n!==d.n;v.off=off?(v.off||0)+1:0;
  if(!v.W||v.id!==d.id||v.off>2){if(!v.W){v.W=GAM.world(o,state.items[d.k],d.k);}v.off=0;v.id=d.id;v.W.lv=d.lv;v.W.begin(d.o,d.w,d.g);v.W.n=d.n;}}});
const may=(W,i,by)=>{const A=W.A[i];if(!A||A.me)return false;return A.fr?A.who===by:A.bot&&W.A[0]&&W.A[0].who===by;};
CO.kind('ge',{from:'any',pass:1,clean:d=>{d=C.obj(d);const e=d&&C.obj(d.e);if(!e||!KEY(d.k)||e.i!==0&&e.i!==1)return null;const x=kind(d.k).cleanEv(e);return x?{k:d.k,e:{...x,i:e.i}}:null;},do:(d,by)=>{const W=up()&&wOf(d.k);if(W&&W.live&&may(W,d.e.i,by))W.take(d.e);}});
CO.kind('gq',{from:'any',pass:1,clean:d=>{d=C.obj(d);if(!d||!KEY(d.k)||d.i!==0&&d.i!==1||!Array.isArray(d.d)||d.d.length>12)return null;return{k:d.k,i:d.i,d:d.d.map(v=>C.int(v,-1e5,1e5))};},do:(d,by)=>{const W=up()&&wOf(d.k);if(W&&W.live&&W.K.liveIn&&may(W,d.i,by)&&W.A[d.i].fr)W.K.liveIn(W,W.A[d.i],d.d);}});
}
