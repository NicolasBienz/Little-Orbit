/* Seats at the host's: guests are empty frames in his page with wire.js alone (as in hostcost.js), so one page is enough. In page A of tools/friends/serve.py after tools/friends/world.js, on any planet of his own:
     SEATS()    starts (about 25 s; the page's time runs meanwhile)        SEATR()   what came out so far; its last line is "seats: all right" or "seats: WRONG …"
   1 a guest comes, his game crashes (his frame falls silent without a goodbye), he comes back with the same letters: he is the same player again, there is one of him, the others hear of no leaving for good
   2 seven are there, an eighth is told 'full'        3 one of the seven crashes and comes back while it's full: he gets in, the eighth still doesn't
   SEATG(his secret letters, his name) → a guest as an empty frame: .L his line, .st, .id (visit.py's case taken)
   4 the host sends one home: he hears 'sent home', his seat is free, the eighth gets it        5 an older game is told 'version' */
(()=>{const F=[],O=[];let ok=1,run=0;const say=(t,good)=>{if(good===false)ok=0;O.push((good===undefined?'     ':good?'  ok ':'WRONG ')+t);};
const guest=(u,n,v)=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9px;width:1px;height:1px';document.body.append(f);const w=f.contentWindow,L={},g={f,w,u,n,st:'',id:null,got:0};F.push(g);w.LINE_WIRE(L);w.LINE_WIRE.search=8e3;
  g.L=L.join(CO.see().code,{v:v||CO.V,n,u:u.padEnd(16,'0'),l:{}},{state:(s,why)=>{g.st=s+(why?' '+why:'');if(s==='open'){g.id=g.L.id;g.L.send('r',{k:'want',d:1});}},welcome:(h,id)=>{g.lid=id;},msg:(ch,m)=>{g.got++;if(m&&m.k==='hi')g.hi=m.d;if(m&&m.k==='pl')g.L.send('r',{k:'here',d:1});}});return g;};
window.SEATG=guest;const crash=g=>{g.w.BroadcastChannel.prototype.postMessage=()=>{};g.dead=1;},who=()=>[...CO.P.values()].map(p=>p.id+' '+p.n+(p.here?'':' (not here yet)')).join(', '),said=[];
const until=(f,s=25)=>new Promise(r=>{const t=performance.now(),i=setInterval(()=>{if(f()||performance.now()-t>s*1000){clearInterval(i);r(!!f());}},60);}),rest=s=>new Promise(r=>setTimeout(r,s*1000));
window.SEATS=()=>{if(run)return'runs already';run=1;(async()=>{CO.when('join',id=>said.push('join '+id));CO.when('leave',id=>said.push('leave '+id));if(!CO.role)CO.open();say('open: '+CO.st,await until(()=>CO.st==='open'));
  const a=guest('aaaa','Anna');say('Anna came · '+who(),await until(()=>CO.P.size===1&&CO.P.get('1')&&CO.P.get('1').here));await rest(.5);
  crash(a);await rest(1);const n0=CO.P.size;const a2=guest('aaaa','Anna');const back=await until(()=>a2.st==='open'&&CO.P.size===1);say('Anna crashed (still on his list: '+n0+') and came back: '+who()+' · '+a2.st,back&&n0===1&&CO.P.has('1'));await until(()=>CO.P.get('1')&&CO.P.get('1').here);say('she is there again · events: '+said.join(', '),!!(CO.P.get('1')&&CO.P.get('1').here));
  const G=[a2];for(let i=2;i<=7;i++){G.push(guest('b'+i,'Guest '+i));await until(()=>CO.P.size===i);}say('seven are there: '+who(),CO.P.size===7);
  const x=guest('zz8','Eighth');await until(()=>/refused|failed|open/.test(x.st));say('an eighth: '+x.st,x.st==='refused full');
  crash(G[3]);await rest(.6);const c=guest('b4','Guest 4');await until(()=>/refused|failed|open/.test(c.st));await rest(.6);say('Guest 4 crashed and came back while it was full: '+c.st+' · '+who(),c.st==='open'&&CO.P.size===7&&[...CO.P.values()].filter(p=>p.n==='Guest 4').length===1);
  const y=guest('zz9','Ninth');await until(()=>/refused|failed|open/.test(y.st));say('a ninth: '+y.st,y.st==='refused full');
  const kick=[...CO.P.values()].find(p=>p.n==='Guest 6');CO.kick(kick.id);await until(()=>/closed/.test(G[5].st));say('the host sends Guest 6 home: '+G[5].st+' · '+who(),G[5].st==='closed sent'&&CO.P.size===6);
  const z=guest('zz8','Eighth');await until(()=>/refused|failed|open/.test(z.st));say('the eighth gets the free seat: '+z.st+' · '+who(),z.st==='open'&&CO.P.size===7);
  const o=guest('old','Old game','000000000000');await until(()=>/refused|failed|open/.test(o.st));say('another version: '+o.st,/refused (version|full)/.test(o.st));
  CO.shut();await rest(1);say('closed: '+F.filter(g=>!g.dead&&/open/.test(g.st)).length+' lines still open, '+CO.P.size+' players left',!F.some(g=>!g.dead&&/open/.test(g.st))&&CO.P.size===0);for(const g of F)g.f.remove();O.push(ok?'seats: all right':'seats: WRONG');run=0;})().catch(e=>{O.push('seats: WRONG '+e.stack);run=0;});return'started';};
window.SEATR=()=>O.join('\n');return'SEATS SEATR';})()
