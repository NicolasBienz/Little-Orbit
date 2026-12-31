/* ---------- the direct line between computers (LINE) ----------
   Playing with friends (tools/friends/PLAN.md). This file knows nothing of the game, it also runs alone in an empty page (tools/friends/line/README.md: how it's tested).
   A star: every guest (at most 7) has one line of his own to the host, straight from computer to computer (WebRTC data channels, sealed by the browser). No server of ours: they find each other through a short code at public meeting points that only pass on the first hello.

   hello = a small plain object, {v: build, n: name, ...}, at most 12,000 letters as JSON (a longer one arrives as {}), or a function that answers one.
   LINE.can()  this computer can do it.   LINE.code() a new code: 8 of 23456789ABCDEFGHJKMNPQRSTUVWXYZ, a digit and a letter in each half (so it's no word).   LINE.tidy(text) → code or null (small letters, spaces, dashes, a pasted sentence).   LINE.show(code) → 'ABCD-2345'.
   H = LINE.host(code, hello, on): {code, state, ids(), send(id, ch, m), all(ch, m, but) → how many, drop(id, why), close(), rtt(id) → ms, null while his line is broken}
   G = LINE.join(code, hello, on): {state, id, send(ch, m), close(), rtt(), off, same}      off = the host's Date.now() − his own, in ms · same = true: both go out by the same address, so they sit in the same home (after 'noline' that means: a firewall is in the way, see 6.)
   on of a host:  state(s)   'opening' 'open' 'alone' (no meeting point answers: nobody new can find him, whoever is there stays; it goes on trying) 'closed'
                  hello(id, his hello) → true, or the reason he's refused, or {for: id} = he gets the place of that guest, who is let go ('again'), also when it's full · join(id, his hello) · msg(id, ch, m) · leave(id, why)   'left', 'lost', what drop() was given ('sent home'), 'flood' (sent far too much, or nonsense)
   on of a guest: state(s, why)   'searching' 'found' 'open' 'lost' (tries again by itself) · 'refused' (what hello() of the host answered) · 'failed' ('nobody' no such code or his game is closed, 'noline' found but no direct line, 'offline' no meeting point answers)
                      · 'closed' ('sent home', 'host left', 'lost' = the line broke and didn't come back in 45 s, or his place was given up, 'left' = he closed it himself)
                  welcome(hello of the host, my id) comes once, just before the first 'open' · msg(ch, m)
   Each of them may be left out. None is called before host() or join() has returned; an own close() or drop() calls state('closed') or leave() at once, before it returns; after 'closed', 'refused' and 'failed' nothing comes any more.
   ids: 'g1', 'g2' ... never given twice while the host is open. He keeps his id, his place and all messages on 'r' when the line breaks and comes back: then only his state goes 'lost', 'open', the host hears nothing.
   m = any JSON value, what arrives is a copy without keys named __proto__. send answers false if it wasn't taken (no such id, too big, 'u' while the line is broken or full). When more than 32 MB wait for somebody he counts as lost (leave, or closed, 'lost'). A guest may send 400 messages and 4 MB a second (3,200 and 40 MB at once; every bracket and key counts as 50 bytes more), the host seven times that: who sends more is thrown out.
   'r' = nothing gets lost and nothing comes twice, up to 8 MB (as JSON). ORDER: what is under 16 KB comes in the order it was sent, what is bigger too, but a small message OVERTAKES a big one that is still on its way: changes sent after a parcel can be there before the parcel.
   'u' = quick, at most 1100 bytes (as JSON), may get lost; one that comes after a later one is thrown away.
   Extra: on.part(k) of a guest, on.part(id, k) of a host: how much (0..1) of a big message is there.   LINE.log: the last things that happened, without addresses or names; LINE.tell() the same as text, for when somebody can't get through (the screens' "Copy report").   LINE.miss: when the last guest knocked here and no line came about (0 once one stands).
   Before host() or join(): LINE.points, LINE.ice, LINE.times can be changed.   window.LINE_WIRE(LINE) is called at the end if it exists: the stand-in for tests (tools/friends/wire.js).

   HOW IT WORKS
   1. The code is stretched (PBKDF2, 2 million rounds: 0.25 s here, about 0.8 s on an older computer, once per code, so that nobody can try out all codes) into a name for the place at each kind of meeting point, which tells nothing, and a key. Whatever goes through a meeting point is sealed with the key (AES-GCM) and padded: no
      names, no addresses in clear. The sockets stand in a worker inside a sandboxed frame, so that the services don't even get the page's address ("Origin: null"). What a page can't change is the browser's own User-Agent, which in our app holds the app's name: desktop/main.js, app.userAgentFallback.
   2. Meeting points (WK, in the worker; KIND = one small adapter each), all at once for a host, for a guest two of each kind first and the rest after 1.5 s; whichever answers first is used, the others are spares. A guest leaves them all as soon as his line stands. A socket that breaks is opened again after
      a pause that doubles up to 5 minutes. No traffic but a sign of life every 20 to 90 s (some services close what is silent for 100 s) and the hellos.
        peerjs   the PeerJS cloud (its server: npm "peer"). There you call somebody by his id, there are no rooms: the host's id is the place's name, his pass comes from the code too, so a host who starts again takes his own id over at once. Then the server does NOT say OPEN a second time: silence for 1.5 s
                 counts as yes. If the id should be taken all the same: the name with a, then b behind it; guests try those from the third knock on. The cloud wants key=peerjs and a version, throws out who sends no HEARTBEAT for 60 s (90 s in newer servers), and answers EXPIRE after 5 s when nobody is there.
        tracker  WebTorrent's trackers: whoever announces himself for the same 20 letters gets the "offers" of others, each goes to ONE other in the swarm, by chance: so a guest sends as many copies as there are others (the tracker says how many, at most 10). An answer goes back to one only; some trackers pass on one answer per offer and no more, so each offer is answered once.
        mqtt     public test brokers (MQTT 3.1.1): the host listens to the topic of the place's name, a guest to name/his own address. Everybody can listen in there, and hears only sealed letters.
   3. The hello: knock (guest, his random address) → here (host: his random number of this start, and a pass for this guest) → offer (with that pass) → answer. An old knock played again gets at most a "here"; without a fresh pass no connection is ever made. A host who has started again has another number, so
      nothing waits for the dead one. Who doesn't know the code can't make a seal that opens, and gets no answer at all.
      Offers and answers aren't SDP but its five telling fields, checked one by one; the SDP is written here (full). Addresses that turn up late follow as "ice". The names and looks of the players only go over the direct line.
   4. Three channels: r (small messages in order, and control letters), b (big ones in pieces of 16 KB, zipped in the worker), u (quick, no resending). Big ones are held back so that they never fill the line: how much may be under way (win) grows while the receipts come promptly and shrinks when they're late.
      Talk = the conversation, which outlives a line: messages are numbered and kept until the other side has said it got them (with the beats), and after a break it goes on from there, a big one from the last piece.
   5. A beat every second, driven by the worker (a covered window's own timers go to sleep). Nothing heard for 8 s, and the browser too gets no sign from the other side: broken. If the browser does (that game is only busy, loading a planet for example) it waits up to 40 s. All this waiting goes by the line's own time (vt), which stands still while the page is too busy or the computer sleeps. The guest then looks for the host again for
      45 s and shows the pass he picked himself when he first came; the host keeps his place for 55 s.
   6. Two computers in the SAME home: browsers hide the address at home behind a name (….local) as long as the page may not use the microphone, and names are found by mDNS (UDP 5353), which Windows' firewall by its rules only lets in when the game was allowed in it. A router that sends letters to its own outer address back in, or
      IPv6, should help as well; if there is none of the three it ends as 'noline' with G.same. One switch in desktop/main.js would end that (it needs a new installer; tried out with such a firewall on Linux, not on Windows itself: tools/friends/line/homes.js, case walled): app.commandLine.appendSwitch('disable-features','WebRtcHideLocalIpsWithMdns').
   What must stay as it is so that an old and a new version of the game can still tell each other that they don't fit: SALT, ROUNDS, the seals, the letters knock, here, offer, answer, ice, the three channels, hello and no. */
var LINE={};
{
const AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',X8='[2-9A-HJKMNP-Z]',fn=f=>typeof f==='function';
LINE.can=()=>{try{return fn(globalThis.RTCPeerConnection)&&fn(globalThis.WebSocket)&&fn(globalThis.DecompressionStream)&&!!(globalThis.crypto&&crypto.subtle);}catch(e){return false;}};
LINE.code=()=>{const half=()=>{for(;;){let s='';while(s.length<4){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<248)s+=AB[b%31];}if(/\d/.test(s)&&/[A-Z]/.test(s))return s;}};return half()+half();};
LINE.show=c=>{c=String(c);return c.slice(0,4)+'-'+c.slice(4);};
LINE.tidy=t=>{t=String(t??'').slice(0,4000).normalize('NFKC').toUpperCase().replace(/[\u2010-\u2015\u2212_]/g,'-');const all=t.replace(/[\s\-.,;:'"()]/g,'');if(new RegExp('^'+X8+'{8}$').test(all))return all;
  /* in a sentence: with a dash before joined before with a space; what has a digit in both halves (as every code of ours) before the rest, and without a dash a word without any digit is no code */
  let best=null,b=0;[' ?- ?','',' '].forEach((sep,i)=>{for(const m of t.matchAll(new RegExp('(?<![A-Z0-9])('+X8+'{4})'+sep+'('+X8+'{4})(?![A-Z0-9])','g'))){const d=(/\d/.test(m[1])?1:0)+(/\d/.test(m[2])?1:0),v=d*10+3-i;if((d||!i)&&v>b){b=v;best=m[1]+m[2];}}});return best;};

/* where people meet, [kind, address, name, pass]: other people's free services, all of them made for this or for trying out. The first two of each kind are asked first.
   When one dies: the libraries trystero and p2p-media-loader (npm) keep their lists up to date, these were compared with them in December 2026 */
LINE.points=[['peerjs','wss://0.peerjs.com/peerjs?key=peerjs'],
  ['tracker','wss://tracker.webtorrent.dev'],['tracker','wss://tracker.openwebtorrent.com'],['tracker','wss://open.ftorrent.com'],['tracker','wss://tracker.files.fm:7073/announce'],['tracker','wss://tracker.novage.com.ua'],
  ['mqtt','wss://broker.emqx.io:8084/mqtt'],['mqtt','wss://broker.hivemq.com:8884/mqtt'],['mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'],['mqtt','wss://test.mosquitto.org:8081/mqtt']];
/* who tells a computer how it looks from outside (STUN); a relay (TURN) could stand here too: {urls, username, credential} */
LINE.ice=[{urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}];
LINE.times={near:1500,nobody:2e4,noline:3e4,back:45e3,seat:55e3,quiet:8e3,busy:4e4};
LINE.log=[];LINE.miss=0;

const SEATS=7,SMALL=16e3,MAX=8e6,QUICK=1100,PIECE=16e3,KEEP=32e6,ROUNDS=2e6,SALT=Uint8Array.from([0x9c,0x41,0xd7,0x2e,0x60,0xb3,0x18,0xfa,0x55,0x0d,0xe9,0x73,0x26,0xc4,0x8b,0x1f]);
const now=()=>performance.now(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),EN=new TextEncoder(),DE=new TextDecoder(),AZ='abcdefghijklmnopqrstuvwxyz234567',rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>AZ[x&31]).join(''),isId=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-z2-7]+$/.test(s),int=v=>Number.isInteger(v)&&v>=0?v:0;
const note=(...a)=>{LINE.log.push([Math.round(now()),...a]);if(LINE.log.length>300)LINE.log.shift();},word=t=>String(t).replace(/[<>&"'\\\u0000-\u001f]/g,'').slice(0,60);
LINE.tell=()=>LINE.log.map(l=>(l[0]/1000).toFixed(1)+'s '+l.slice(1).join(' ')).join('\n');

/* ================= the worker: a clock that never slows down, the sockets of the meeting points, zipping =================
   Its text is put into a worker, so it uses nothing from outside. In: ['add', number, kind, {url, name, tok, host, user, pass}] ['say', number, to (null = the host), text] ['cut', number] ['probe', something happened] ['zip', k, text] ['unzip', k, bytes, most]
   Out: ['tick'] four times a second, ['up', number] ['down', number, why, how often in a row] ['got', number, from, text] ['zip', k, bytes or text or null] */
const WK=P=>{
  const S=new Map(),TE=new TextEncoder(),TD=new TextDecoder(),rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x&31]).join('');
  const put=(s,m)=>{try{if(s.ws&&s.ws.readyState===1)s.ws.send(m instanceof Uint8Array?m:JSON.stringify(m));}catch(e){}};
  const up=s=>{s.heard=Date.now();if(s.up)return;s.up=s.beat=s.heard;clearTimeout(s.tm);clearTimeout(s.wait);P.post(['up',s.i]);};
  const down=(s,why,soon)=>{const w=s.ws,was=s.up;s.ws=null;s.up=0;clearTimeout(s.tm);clearTimeout(s.wait);if(w){w.onopen=w.onclose=w.onmessage=null;try{w.close();}catch(e){}}if(s.end)return;
    if(was&&Date.now()-was>6e4)s.n=0;const p=soon&&s.n<4?300:Math.min(3e5,900*2**s.n)*(.7+.6*Math.random());s.n++;P.post(['down',s.i,why,s.n]);s.tm=setTimeout(()=>open(s),p);};
  const open=s=>{s.ws=null;let w;try{const a=KIND[s.k].at(s);w=s.ws=a[1]?new globalThis.WebSocket(a[0],a[1]):new globalThis.WebSocket(a[0]);}catch(e){return down(s,'address');}
    w.binaryType='arraybuffer';s.tm=setTimeout(()=>down(s,'no answer'),9e3);w.onopen=()=>KIND[s.k].hi(s);w.onclose=()=>down(s,'closed');w.onmessage=e=>{try{KIND[s.k].msg(s,e.data);}catch(x){}};};
  /* a letter: at most 20 a second from one meeting point, and of a sensible length */
  const got=(s,from,t)=>{const n=Date.now();s.tk=Math.min(40,(s.tk??40)+(n-(s.tt||n))*.02);s.tt=n;if(typeof from!=='string'||!from||from.length>64||typeof t!=='string'||t.length<60||t.length>2e4||s.tk<1)return;s.tk--;P.post(['got',s.i,from,t]);};
  const json=(s,t)=>typeof t==='string'&&t.length<1e5?JSON.parse(t):{},ann=(s,o)=>put(s,{action:'announce',info_hash:s.name,peer_id:s.me,...o}),here=o=>({numwant:0,uploaded:0,downloaded:0,left:1,offers:[],...o});
  const len=n=>[n>>8,n&255],str=t=>{const b=TE.encode(t);return[...len(b.length),...b];},pk=(h,...a)=>{const b=a.flat(),l=[];let n=b.length;do{const x=n%128;n=n>>7;l.push(n?x|128:x);}while(n);return new Uint8Array([h,...l,...b]);};
  const KIND={
    peerjs:{every:2e4,
      at(s){s.me=s.host?s.name+['','a','b'][s.slot|=0]:'g'+rnd(15);s.echo=0;s.kn=0;return[s.url+'&id='+s.me+'&token='+(s.host?s.tok:rnd(12))+'&version=1.5.5'];},
      hi(s){s.wait=setTimeout(()=>up(s),1500);KIND.peerjs.idle(s);},
      msg(s,t){const m=json(s,t),q=m.payload;if(m.type==='ID-TAKEN'){s.slot=(s.slot+1)%3;return down(s,'taken',1);}if(m.type==='ERROR'||m.type==='INVALID-KEY')return down(s,'refused');up(s);if(m.src===s.me){s.echo=1;return;}if((m.type==='OFFER'||m.type==='ANSWER')&&q&&q.sdp)got(s,m.src,q.sdp.sdp);},
      say(s,to,t){const k=s.host?'answer':'offer';if(!to)s.kn++;for(const d of to?[to]:s.kn>2?[s.name,s.name+'a',s.name+'b']:[s.name])put(s,{type:k.toUpperCase(),dst:d,payload:{sdp:{type:k,sdp:t},type:'data',connectionId:'dc_'+rnd(11)}});},
      /* a heartbeat gets no answer; a letter to himself does, so a dead socket is noticed (only believed once it has worked) */idle(s){put(s,{type:'HEARTBEAT'});put(s,{type:'CANDIDATE',dst:s.me,payload:{}});}},
    tracker:{every:6e4,
      at(s){s.me=rnd(20);s.of=new Map();s.many=0;return[s.url];},
      hi(s){ann(s,here({event:'started'}));},
      msg(s,t){const m=json(s,t);if(m.info_hash&&m.info_hash!==s.name)return;if(m['failure reason'])return down(s,'refused');up(s);if(m.interval>0)s.every=Math.max(3e4,Math.min(9e4,m.interval*1e3));if(m.incomplete>=0)s.many=(m.complete|0)+(m.incomplete|0);const x=m.offer||m.answer,f=m.peer_id;if(!x||typeof f!=='string'||f===s.me)return;
        if(m.offer&&typeof m.offer_id==='string'){const L=s.of.get(f)||[];s.of.delete(f);s.of.set(f,L);L.push(m.offer_id);if(L.length>4)L.shift();if(s.of.size>40)s.of.delete(s.of.keys().next().value);}got(s,f,x.sdp);},
      say(s,to,t){const L=to&&s.of.get(to);if(L&&L.length)ann(s,{to_peer_id:to,offer_id:L.shift(),answer:{type:'answer',sdp:t}});else{const n=Math.max(2,Math.min(10,s.many||4));ann(s,here({numwant:n,offers:Array.from({length:n},()=>({offer_id:rnd(20),offer:{type:'offer',sdp:t}}))}));}},
      idle(s){ann(s,here());}},
    mqtt:{every:4e4,
      at(s){s.me=s.host?'-':rnd(12);s.buf=new Uint8Array(0);s.skip=0;return[s.url,'mqtt'];},
      hi(s){put(s,pk(16,str('MQTT'),4,2|(s.user?128:0)|(s.pass?64:0),0,60,str('c'+rnd(18)),s.user?str(s.user):[],s.pass?str(s.pass):[]));},
      /* packets come as they like: several in one frame or one in several. What nobody of ours would send (over 64 KB) is passed over unread */
      msg(s,d){let b=new Uint8Array(d);const k=Math.min(s.skip,b.length);s.skip-=k;b=b.subarray(k);if(s.buf.length){const c=new Uint8Array(s.buf.length+b.length);c.set(s.buf);c.set(b,s.buf.length);b=c;}
        for(;;){let n=0,i=1,f=1,x=128;while(x&128&&i<5&&i<b.length){x=b[i++];n+=(x&127)*f;f*=128;}if(b.length<2||x&128)break;if(n>65536){const k=Math.min(n,b.length-i);s.skip=n-k;b=b.subarray(i+k);continue;}if(b.length<i+n)break;const h=b[0]>>4,q=b.subarray(i,i+n);b=b.subarray(i+n);s.heard=Date.now();
          if(h===2){if(q[1])return down(s,'refused');put(s,pk(130,0,1,str(s.host?s.name:s.name+'/'+s.me),0));}else if(h===9){if(q[2]>2)return down(s,'refused');up(s);}
          else if(h===3){const l=q[0]<<8|q[1],t=TD.decode(q.subarray(2+l)),j=t.indexOf(' ');if(j>0&&j<20)got(s,t.slice(0,j),t.slice(j+1));}}s.buf=b.slice();},
      say(s,to,t){put(s,pk(48,str(!to||to==='-'?s.name:s.name+'/'+to),...TE.encode(s.me+' '+t)));},
      idle(s){put(s,pk(192));}}};
  /* still there? The answer has to come within 6 s */
  const probe=s=>{const t=Date.now();s.beat=t;KIND[s.k].idle(s);if(s.k==='peerjs'&&!s.echo)return;clearTimeout(s.wait);s.wait=setTimeout(()=>{if(s.up&&s.heard<t)down(s,'silent',1);},6e3);};
  const flow=async(C,b,most)=>{const r=new Blob([b]).stream().pipeThrough(new C('deflate-raw')).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>most){r.cancel().catch(()=>{});throw 0;}L.push(value);}const o=new Uint8Array(n);n=0;for(const x of L){o.set(x,n);n+=x.length;}return o;};
  P.on(([k,a,b,c])=>{const s=S.get(a);
    if(k==='add'){const q={i:a,k:b,n:0,every:KIND[b].every,...c};S.set(a,q);open(q);}
    else if(k==='say'){if(s&&s.up)KIND[s.k].say(s,b,c);}
    else if(k==='cut'){if(s){if(s.k==='mqtt')put(s,pk(224));s.end=1;S.delete(a);down(s);}}
    else if(k==='probe'){for(const q of S.values())if(q.up)probe(q);else if(!q.ws){if(a)q.n=0;clearTimeout(q.tm);open(q);}}
    else if(k==='zip')flow(CompressionStream,TE.encode(b),1e9).then(o=>P.post(['zip',a,o],[o.buffer]),()=>P.post(['zip',a,null]));
    else if(k==='unzip')flow(DecompressionStream,b,c).then(o=>P.post(['zip',a,o.length===c?TD.decode(o):null]),()=>P.post(['zip',a,null]));});
  const iv=[setInterval(()=>P.post(['tick']),250),setInterval(()=>{const t=Date.now();for(const s of S.values())if(s.up&&t-s.beat>=s.every)probe(s);},5e3)];return()=>{iv.forEach(clearInterval);for(const s of S.values()){s.end=1;down(s);}S.clear();};};

/* the page's side of it: starts with the first who needs it, ends 3 s after the last. In a sandboxed frame (then the services see no address of the page), if that says nothing for 4 s as an ordinary worker, and if that can't be either here in the page */
let HUB=null;
const hubOn=E=>{if(HUB){HUB.E.add(E);return HUB;}const h=HUB={E:new Set([E]),P:new Map(),Z:new Map(),n:0,q:[],post:null,end(){},last:0,v:1,t:now()};
  const tick=()=>{const t=now(),d=Date.now();if(h.d&&d-h.d>1e4)setTimeout(hubProbe,500);h.d=d;h.v+=Math.min(t-h.t,400);h.t=t;for(const e of [...h.E])if(e.tick)try{e.tick(t);}catch(x){console.error('LINE',x);}};
  /* if the worker's clock should stop: the page's own */const iv=setInterval(()=>{if(h.dead)clearInterval(iv);else if(now()-h.t>1800)tick();},1e3);
  const got=([k,a,b,c])=>{if(k==='tick')tick();else if(k==='zip'){const f=h.Z.get(a);h.Z.delete(a);if(f)f(b);}else{const f=h.P.get(a);if(f)f(k,b,c);}};
  const go=(post,end,how)=>{h.post=post;h.end=end;note('worker',how);for(const m of h.q.splice(0))post(...m);};h.send=(m,t)=>h.post?h.post(m,t):h.q.push([m,t]);
  const boot='onmessage=e=>{const p=e.ports[0];p.postMessage(["ready"]);('+WK+')({post:(m,t)=>p.postMessage(m,t||[]),on:f=>{p.onmessage=e=>f(e.data);}});};';
  const by=(how,give,stop)=>{const c=new MessageChannel(),a=c.port1;let mine=false;a.onmessage=e=>{if(mine)return got(e.data);if(h.post||h.dead){a.onmessage=null;stop();return;}mine=true;go((m,t)=>a.postMessage(m,t||[]),()=>{a.onmessage=null;a.close();stop();},how);};give(c.port2);};
  const later=[()=>{let w=null;by('blob',p=>{w=new Worker(URL.createObjectURL(new Blob([boot],{type:'text/javascript'})));w.postMessage(0,[p]);},()=>w&&w.terminate());},()=>{let f=null,off=0;const stop=WK({post:m=>{if(!off)setTimeout(()=>got(m),0);},on:x=>{f=x;}});go(m=>setTimeout(()=>{if(!off)f(m);},0),()=>{off=1;stop();},'page');}];
  /* waits so long, but only counts the time in which the page had a hand free: a planet being built holds up the frame too */const after=(ms,f)=>{let t=now(),w=0;const i=setInterval(()=>{const n=now();w+=Math.min(n-t,150);t=n;if(h.post||h.dead)clearInterval(i);else if(w>=ms){clearInterval(i);f();}},100);};
  const next=()=>{if(h.post||h.dead)return;const f=later.shift();if(!f)return;try{f();}catch(e){return next();}after(3e3,next);};
  try{const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.display='none';f.srcdoc='<script>onmessage=e=>{const w=new Worker(URL.createObjectURL(new Blob([e.data],{type:"text/javascript"})));w.postMessage(0,[e.ports[0]]);}</'+'script>';
    by('frame',p=>{f.onload=()=>{f.onload=null;try{f.contentWindow.postMessage(boot,'*',[p]);}catch(e){}};(document.body||document.documentElement).append(f);},()=>f.remove());after(4e3,next);}catch(e){next();}
  return h;};
/* the line's own time, for everything it waits for: it stands still while the page has no hand free or the computer sleeps, so nobody is given up only because this game was busy */
const vt=()=>HUB?HUB.v+Math.min(now()-HUB.t,400):0;
const hubOff=E=>{const h=HUB;if(!h)return;h.E.delete(E);if(!h.E.size)setTimeout(()=>{if(HUB===h&&!h.E.size){HUB=null;h.dead=1;h.end();}},3e3);};
const zip=t=>new Promise(ok=>{if(!HUB)return ok(null);const k=++HUB.n;HUB.Z.set(k,ok);HUB.send(['zip',k,t]);}),unzip=(b,most)=>new Promise(ok=>{if(!HUB)return ok(null);const k=++HUB.n;HUB.Z.set(k,ok);HUB.send(['unzip',k,b,most],[b.buffer]);});
/* look again at once whether the meeting points are still there: something has just gone wrong, or the internet is back */
const hubProbe=(calm=0)=>{if(HUB&&now()-HUB.last>4e3){HUB.last=now();HUB.send(['probe',calm!==1]);}};
addEventListener('online',()=>{if(HUB){HUB.last=0;hubProbe();}});

/* ================= code → names of the place, key; seals ================= */
const KEYS=new Map(),keys=code=>{let k=KEYS.get(code);if(k)return k;k=(async()=>{const S=crypto.subtle,a=await S.importKey('raw',EN.encode(code),'PBKDF2',false,['deriveBits']),root=await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:SALT,iterations:ROUNDS},a,256),b=await S.importKey('raw',root,'HKDF',false,['deriveBits']);
    const part=async t=>new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(0),info:EN.encode(t)},b,256)),hex=async(t,n)=>Array.from((await part(t)).subarray(0,n),x=>x.toString(16).padStart(2,'0')).join('');
    return{seal:await S.importKey('raw',await part('seal'),'AES-GCM',false,['encrypt','decrypt']),peerjs:await hex('a',16),tracker:await hex('b',10),mqtt:await hex('c',16),tok:await hex('d',8)};})();
  KEYS.set(code,k);if(KEYS.size>6)KEYS.delete(KEYS.keys().next().value);k.catch(()=>KEYS.delete(code));return k;};
/* side = who wrote it ('g' or 'h'): a letter thrown back at its writer doesn't open */
const seal=async(K,side,o)=>{const t=EN.encode(JSON.stringify(o)),b=new Uint8Array(Math.ceil((t.length+2)/512)*512),iv=crypto.getRandomValues(new Uint8Array(12));b[0]=t.length>>8;b[1]=t.length&255;b.set(t,2);const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:EN.encode(side)},K.seal,b));return btoa(String.fromCharCode(...iv,...c));};
const unseal=async(K,side,s)=>{try{const r=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.subarray(0,12),additionalData:EN.encode(side)},K.seal,r.subarray(12))),o=JSON.parse(DE.decode(b.subarray(2,2+(b[0]<<8|b[1]))));return o&&typeof o==='object'?o:null;}catch(e){return null;}};

/* ================= what is said over the line ================= */
/* what a text will cost to read, before it's read: how many { [ and : there are outside of its words, -1 = nested deeper than 64 */
const weigh=t=>{let d=0,n=0,q=false;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);if(q){if(c===92)i++;else if(c===34)q=false;}else if(c===34)q=true;else if(c===91||c===123){n++;if(++d>64)return-1;}else if(c===93||c===125)d--;else if(c===58)n++;}return n;};
/* text → value, NO if it's nonsense. Keys named __proto__ are taken out, also when they're written with \u (a reviver would take 5 s for 8 MB) */
const strip=v=>{if(Array.isArray(v)){for(const x of v)if(x!==null&&typeof x==='object')strip(x);}else{if(Object.hasOwn(v,'__proto__'))delete v['__proto__'];for(const k in v){const x=v[k];if(x!==null&&typeof x==='object')strip(x);}}return v;};
const NO=Symbol(),read=t=>{try{const v=JSON.parse(t);return v!==null&&typeof v==='object'&&/__proto__|\\u00[567]/i.test(t)?strip(v):v;}catch(e){return NO;}},letter=t=>weigh(t)<0?NO:read(t);
/* a message made ready once for all who get it: {s} or {D} (big: D.d = the bytes when they're zipped, D.raw = length of the text) */
const size=t=>t.length>4e5?EN.encode(t).length:(()=>{let n=t.length;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);if(c>127)n+=c>2047&&(c<0xd800||c>0xdfff)?2:1;}return n;})();
let warned=0;const pack=(ch,m)=>{let s;try{s=JSON.stringify(m);}catch(e){}if(s===undefined||ch!=='r'&&ch!=='u')return null;const n=size(s);if(ch==='u'){if(n>QUICK){if(warned++<5)console.warn('LINE: a quick message of '+n+' bytes was thrown away (at most '+QUICK+')');return null;}return{u:1,s,n};}
  if(n>MAX)return null;if(n<SMALL)return{s,n};const D={d:null,raw:n,w:new Set()};zip(s).then(d=>{if(!d){d=EN.encode(s);D.raw=0;}D.d=d;for(const t of D.w)t.pump();D.w.clear();});return{D,n};};
const plain=h=>{try{const t=JSON.stringify(fn(h)?h():h);if(t&&t[0]==='{'&&t.length<=12e3)return JSON.parse(t);console.warn('LINE: this hello is no small object ('+(t?t.length:0)+' letters, at most 12000)');}catch(e){console.error('LINE hello',e);}return{};};

/* One conversation, over one line or several one after the other. to: {msg(ch, m), part(k), ctl(control letter), bad(why), rate: messages a second it may get, most: bytes at once}
   on r: m12:json = message 12, a48000 = so many bytes of big ones got on this line, c{...} = control · on b: number, place, length, length unzipped (0 = not zipped), 4 bytes each, then up to 16000 bytes · on u: m12:json, p time,small,big = beat with what has been got, q time,Date.now(),small,big = its echo */
class Talk{
  constructor(to){Object.assign(this,{to,W:null,q:[],qi:0,B:[],bi:0,kept:0,ns:0,gs:0,nb:0,gb:0,nu:0,gu:0,I:null,after:Promise.resolve(),rt:[],clk:[],tk:to.rate*8,tt:now(),mb:to.most,skew:0,full:false,o:0});}
  put(p){const W=this.W;if(p.u){if(!W||W.u.bufferedAmount>16e3)return false;return W.say('u','m'+(++this.nu)+':'+p.s);}if(this.kept+p.n>KEEP){this.full=true;return false;}this.kept+=p.n;if(p.D){this.B.push({n:++this.nb,z:p.n,D:p.D,at:0});if(!p.D.d)p.D.w.add(this);}else this.q.push({n:++this.ns,z:p.n,s:p.s});this.pump();return true;}
  /* sends what may go: small ones at once, of big ones as much as `win` allows */
  pump(){const W=this.W;if(!W)return;while(this.qi<this.q.length&&W.r.bufferedAmount<1e6){const e=this.q[this.qi];if(!W.say('r','m'+e.n+':'+e.s))return;this.qi++;}
    for(;;){const e=this.B[this.bi],d=e&&e.D.d;if(!d||W.bo-W.ba>=W.win)return;const k=Math.min(PIECE,d.length-e.at),f=new Uint8Array(16+k),v=new DataView(f.buffer);v.setUint32(0,e.n);v.setUint32(4,e.at);v.setUint32(8,d.length);v.setUint32(12,e.D.raw);f.set(d.subarray(e.at,e.at+k),16);if(!W.say('b',f))return;e.at+=k;W.bo+=k;W.T.push([W.bo,now()]);if(e.at>=d.length)this.bi++;}}
  /* the other has got everything up to small message s, big message b: no need to keep it */
  got1(s,b){while(this.qi&&this.q[0].n<=s){this.kept-=this.q.shift().z;this.qi--;}while(this.bi&&this.B[0].n<=b){this.kept-=this.B.shift().z;this.bi--;}}
  receipt(a){const W=this.W;let t=0;while(W.T.length&&W.T[0][0]<=a)t=W.T.shift()[1];if(!(a>W.ba&&a<=W.bo))return;const d=a-W.ba,n=now();W.ba=a;if(t){const r=n-t;const c=this.best();W.base=Math.min(W.base+.2,r,c?c[0]:r);const late=r-W.base;if(late>130){W.fast=0;if(n-W.cut>r){W.win*=.7;W.cut=n;}}else if(late<50&&W.fast)W.win+=d;else{W.fast=0;if(late<80)W.win+=PIECE*d/W.win;}W.win=cl(W.win,2*PIECE,4e6);}this.pump();}
  has(){return{s:this.gs,b:this.gb,p:this.I?this.I.have:0};}
  attach(W,rs){rs=rs&&typeof rs==='object'?rs:{};this.W=W;W.talk=this;this.qi=this.q.length;this.bi=this.B.length;this.got1(int(rs.s),int(rs.b));this.qi=this.bi=0;for(const e of this.B)e.at=0;const e=this.B[0],p=int(rs.p);if(e&&e.n===int(rs.b)+1&&e.D.d&&p<e.D.d.length)e.at=p;this.clk=[];this.rt=[];this.skew=Date.now()-now();this.ping(now());this.pump();}
  ping(t){const W=this.W;W.pt=t;W.say('u','p'+Math.round(t*10)/10+','+this.gs+','+this.gb);}
  detach(){if(this.W)this.W.talk=null;this.W=null;}
  /* everything that comes in. At most to.rate messages a second and 10 KB for each of those (big ones counted unzipped, and 50 bytes more for every bracket and key: they cost the time), with room for a burst of 8 s or to.most; whoever sends more, or what no LINE would send, is thrown out */
  got(ch,d){const t=now();this.tk=Math.min(this.to.rate*8,this.tk+(t-this.tt)*this.to.rate/1000);this.mb=Math.min(this.to.most,this.mb+(t-this.tt)*this.to.rate*10);this.tt=t;if(ch==='b')return this.piece(d);if(typeof d!=='string'||d.length>20e3)return this.to.bad('frame');const c=d[0];if((this.tk-=c==='a'?.1:1)<0||(this.mb-=d.length)<0)return this.to.bad('flood');if(c!=='m'&&c!=='c'&&d.length>120)return this.to.bad('frame');
    if(c==='m'){const i=d.indexOf(':'),n=+d.slice(1,i);if(i<2||!Number.isInteger(n)||n<1)return this.to.bad('frame');if(ch==='u'){if(!(n>this.gu)||d.length>1200)return;this.gu=n;}else{if(n<=this.gs)return;if(n!==this.gs+1)return this.to.bad('order');this.gs=n;}this.open(ch,d.slice(i+1));return;}
    if(c==='c'&&ch==='r'){const o=letter(d.slice(1));if(o===NO||!o||typeof o!=='object')return this.to.bad('json');return this.to.ctl(o);}
    const v=d.slice(1).split(',').map(Number);if(v.some(x=>!Number.isFinite(x)))return this.to.bad('frame');if(c==='a')this.receipt(v[0]);else if(c==='p'){this.got1(v[1],v[2]);if(this.W)this.W.say('u','q'+v[0]+','+Date.now()+','+this.gs+','+this.gb);}
    else if(c==='q'&&v.length===4&&Math.abs(v[1])<1e14){this.got1(v[2],v[3]);const r=t-v[0];if(r<0||r>6e4)return;this.rt.push(r);if(this.rt.length>8)this.rt.shift();const o=v[1]+r/2-Date.now(),L=this.clk;/* somebody's clock was set anew: forget the old ones */if(L.length>4&&L.slice(-4).every(x=>Math.abs(x[1]-o)<60)&&Math.abs(this.best()[1]-o)>150)L.splice(0,L.length-4);L.push([r,o]);if(L.length>40)L.shift();}}
  open(ch,t){const n=weigh(t);if(n<0)return this.to.bad('too deep');if((this.mb-=n*50)<0)return this.to.bad('flood');const m=read(t);if(m===NO)this.to.bad('json');else this.to.msg(ch,m);}
  piece(d){if(!(d instanceof ArrayBuffer)||d.byteLength<17||d.byteLength>PIECE+16)return this.to.bad('piece');const W=this.W,v=new DataView(d),n=v.getUint32(0),at=v.getUint32(4),all=v.getUint32(8),raw=v.getUint32(12),k=d.byteLength-16;W.bg+=k;W.bn++;let I=this.I;
    if(n>this.gb){if(n!==this.gb+1||!all||all>MAX+65536||raw>MAX)return this.to.bad('piece');if(!at){if((this.mb-=raw||all)<0)return this.to.bad('flood');I=this.I={n,all,raw,have:0,L:[],t:0};}if(!I||I.n!==n||I.all!==all||I.raw!==raw||I.have!==at||at+k>all)return this.to.bad('piece');I.L.push(new Uint8Array(d,16));I.have+=k;
      if(I.have===all){this.I=null;this.gb=n;const b=new Uint8Array(all);let p=0;for(const x of I.L){b.set(x,p);p+=x.length;}/* one after the other, as they were sent */this.after=this.after.then(async()=>{const s=raw?await unzip(b,raw):DE.decode(b);if(s===null)this.to.bad('zip');else this.open('r',s);}).catch(e=>console.error('LINE',e));}
      else if(all>3*PIECE&&now()-I.t>90){I.t=now();this.to.part(I.have/all);}}
    if(this.W===W&&(W.bn%2===0||at+k>=all))W.say('r','a'+W.bg);}
  tick(t){const W=this.W;if(!W)return;const d=cl(t-W.lt,0,400);W.lt=t;W.age+=d;W.quiet+=d;const sk=Date.now()-t;if(Math.abs(sk-this.skew)>80)this.clk=[];this.skew=sk;if(t-W.pt>(W.age<2500?200:950))this.ping(t);if(this.W!==W)return;
    const ice=W.pc.iceConnectionState;if(W.quiet>(ice==='connected'||ice==='completed'?LINE.times.busy:LINE.times.quiet))W.gone('silent');else this.pump();}
  rtt(){const L=this.rt;return this.W&&L.length?Math.max(0,Math.round([...L].sort((a,b)=>a-b)[L.length>>1])):null;}
  best(){let b=null;for(const x of this.clk)if(!b||x[0]<b[0])b=x;return b;}
  off(){const b=this.best();if(b)this.o=b[1];return Math.round(this.o||0);}
}

/* ================= one direct line ================= */
/* what of a description matters, checked field by field */
const CAND=/^candidate:[\w+\/]{1,40} 1 udp \d{1,10} [\w.:-]{2,80} \d{1,5} typ (host|srflx|prflx|relay)( raddr [\w.:-]{2,80} rport \d{1,5})?( [a-z-]{2,20} [\w+\/.-]{1,40}){0,6}$/i,cands=L=>(Array.isArray(L)?L:[]).slice(0,30).filter(c=>typeof c==='string'&&CAND.test(c));
const brief=s=>{const g=r=>(s.match(r)||[])[1];return{u:g(/^a=ice-ufrag:(\S+)/m),p:g(/^a=ice-pwd:(\S+)/m),f:g(/^a=fingerprint:sha-256 (\S+)/m)};};
const full=(o,type)=>/^[\w+\/]{4,256}$/.test(o.u)&&/^[\w+\/]{22,256}$/.test(o.p)&&/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/i.test(o.f)?{type,sdp:['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',...cands(o.a).map(c=>'a='+c),'a=ice-ufrag:'+o.u,'a=ice-pwd:'+o.p,'a=ice-options:trickle','a=fingerprint:sha-256 '+o.f,'a=setup:'+(type==='offer'?'actpass':'active'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',''].join('\r\n')}:null;
/* the certificate of this page's lines, made once beforehand. Newer Chromiums (159, not the 142 of our app) now and then refuse a fresh connection's own description, most of all in the moment when another one ends ("Fingerprint provided but no identity available"), and that connection stays useless: then a new one is made a quarter of a second later */
let CERT=null,CERTS;const cert=()=>CERT||(CERT=(async()=>{try{CERTS=[await globalThis.RTCPeerConnection.generateCertificate({name:'ECDSA',namedCurve:'P-256'})];}catch(e){}})());
/* cb: ready(), got(channel, data), gone(why): once and never after close() */
const wire=cb=>{const pc=new globalThis.RTCPeerConnection({iceServers:LINE.ice,certificates:CERTS}),t0=now(),W={pc,dead:false,talk:null,bo:0,ba:0,bg:0,bn:0,T:[],win:4*PIECE,base:1e9,fast:1,cut:0,lt:t0,pt:0,age:0,quiet:0,A:[],told:-1,at:vt(),out:false,wake(){}};let open=0;
  W.close=()=>{if(W.dead)return;W.dead=true;for(const k of 'rbu'){const c=W[k];if(c)c.onopen=c.onclose=c.onmessage=c.onbufferedamountlow=null;}pc.onicecandidate=pc.onconnectionstatechange=null;W.T=[];try{pc.close();}catch(e){}};
  W.gone=why=>{if(W.dead)return;W.close();cb.gone(why);};W.say=(k,d)=>{if(W.dead)return false;try{W[k].send(d);return true;}catch(e){W.gone('send');return false;}};
  for(const[k,id,o]of[['r',0,{}],['b',1,{}],['u',2,{ordered:false,maxRetransmits:0}]]){const c=W[k]=pc.createDataChannel('',{negotiated:true,id,...o});c.binaryType='arraybuffer';c.onopen=()=>{if(++open===3){W.lt=now();cb.ready();}};c.onclose=()=>W.gone('closed');c.onmessage=e=>{W.quiet=0;try{cb.got(k,e.data);}catch(x){console.error('LINE',x);W.gone('error');}};}
  W.ok=()=>!W.dead&&W.r.readyState==='open'&&W.b.readyState==='open'&&W.u.readyState==='open';W.r.bufferedAmountLowThreshold=2e5;W.r.onbufferedamountlow=()=>W.talk&&W.talk.pump();
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')W.gone('failed');};
  pc.onicecandidate=e=>{const c=e.candidate&&e.candidate.candidate;if(c&&CAND.test(c)&&W.A.length<30){W.A.push(c);W.at=vt();if(/ typ srflx/.test(c))W.out=true;}};
  /* the own description with the addresses found so far. When the first address from outside is there, those of the same moment are waited for, and never longer than 1.5 s */
  W.desc=async()=>{await pc.setLocalDescription();const t=vt();while(!W.dead&&pc.iceGatheringState!=='complete'&&vt()-t<LINE.times.near&&!(W.out&&vt()-W.at>200))await new Promise(r=>{W.wake=r;setTimeout(r,40);});if(W.dead)return null;return{...brief(pc.localDescription.sdp),a:W.all()};};W.all=()=>{W.told=W.A.length;return W.A.slice();};
  /* addresses that came later, once */W.late=()=>{if(W.told<0||W.A.length===W.told)return null;const L=W.A.slice(W.told);W.told=W.A.length;return L;};
  W.add=L=>{for(const candidate of cands(L))pc.addIceCandidate({candidate,sdpMid:'0',sdpMLineIndex:0}).catch(()=>{});};
  return W;};
const kinds=L=>{const n={};for(const c of L){const k=(/ typ (\w+)/.exec(c)||[])[1]+(/\.local /.test(c)?' home':/ [\da-f]*:[\da-f:]+ \d+ typ/i.test(c)?' v6':'');n[k]=(n[k]||0)+1;}return Object.entries(n).map(([k,v])=>v+' '+k).join(', ')||'none';};
/* do these two go out by the same address? Then they sit in the same home (or share their provider's address) */
const alike=(a,b)=>{const f=L=>L.map(c=>(/ ([\d.]+) \d+ typ srflx/.exec(c)||[])[1]).filter(Boolean),B=f(b);return f(a).some(x=>B.includes(x));};
/* says goodbye and closes it a moment later, so that the letter still goes out */
const bye=(W,o)=>{if(!W||W.dead)return;W.say('r','c'+JSON.stringify(o));for(const k of 'rbu'){W[k].onmessage=W[k].onclose=null;}W.pc.onconnectionstatechange=null;const t=now(),go=()=>!W.dead&&W.r.bufferedAmount&&now()-t<3e3?setTimeout(go,200):W.close();setTimeout(go,600);};

/* ================= what host and guest have in common ================= */
const LIVE=new Set(),INS=new WeakMap();
const end=(who,X,on)=>{const E={who,X,on:on||{},P:new Map(),over:false,K:null,look:0};INS.set(X,E);LIVE.add(E);
  E.tellGame=(k,...a)=>{const f=E.on[k];if(fn(f))try{return f(...a);}catch(e){console.error('LINE on.'+k,e);}};
  E.turn=(s,why)=>{if(E.over||X.state===s)return;X.state=s;note(who,s,why||'');if(s==='closed'||s==='failed'||s==='refused'){E.over=true;LIVE.delete(E);E.apart();hubOff(E);}if(why===undefined)E.tellGame('state',s);else E.tellGame('state',s,why);};
  /* to these meeting points: E.letter(point, from, sealed text) */
  E.meet=list=>{const h=HUB;for(const[k,url,user,pass]of list){const p={i:++h.n,k,up:false,met:false,bad:0,knock:-1e9,kn:0},at=String(url).replace(/^\w+:\/\//,'').replace(/[\/?].*$/,'');E.P.set(p.i,p);h.P.set(p.i,(what,a,b)=>{if(E.over)return;if(what==='got')return E.letter(p,a,b).catch(x=>console.error('LINE',x));p.up=what==='up';if(p.up){p.met=true;p.bad=0;}else p.bad=b;note(who,k,at,what,p.up?'':a);});h.send(['add',p.i,k,{url,user,pass,host:who==='host'?1:0,name:E.K[k],tok:E.K.tok}]);}};
  E.apart=()=>{for(const i of E.P.keys()){if(HUB){HUB.P.delete(i);HUB.send(['cut',i]);}}E.P.clear();};
  E.write=async(p,to,o)=>{const t=await seal(E.K,who==='host'?'h':'g',o);if(!E.over&&HUB&&E.P.has(p.i))HUB.send(['say',p.i,to,t]);};
  hubOn(E);E.look=vt();return E;};
/* closing the page: goodbye is said before anything else (saving a big planet takes a while, and the browser gives half a second in all), and it gets a moment to go out */
{let t=0;addEventListener('pagehide',()=>{for(const E of [...LIVE]){t=now();E.X.close();}},true);addEventListener('pagehide',()=>{if(t)while(now()-t<80);t=0;});}

/* ================= the host ================= */
LINE.host=(code,hello,on)=>{LINE.miss=0;code=LINE.tidy(code)||String(code);const seats=new Map(),opening=new Set(),knocks=new Map(),seen=new Set(),sent=new Map(),sid=rnd(12);let n=0,tk=24,tt=0,upAt=0;
  const H={code,state:'opening',ids:()=>[...seats.keys()],rtt:id=>{const s=seats.get(id);return s?s.T.rtt():null;},send(id,ch,m){const s=seats.get(id),p=s&&pack(ch,m);return!!p&&s.T.put(p);},all(ch,m,but){let k=0,p;for(const s of [...seats.values()])if(s.id!==but){if(p===undefined)p=pack(ch,m);if(p&&s.T.put(p))k++;}return k;},
    drop(id,why='sent home'){const s=seats.get(id);if(!s)return;why=word(why);out(s,why);bye(s.T.W,{k:'bye',why});leave(s,why);},
    close(){if(E.over)return;for(const s of seats.values())bye(s.T.W,{k:'bye',why:'host left'});for(const L of opening)if(L.W)L.W.close();opening.clear();seats.clear();E.turn('closed');}},E=end('host',H,on);upAt=vt();
  const leave=(s,why)=>{if(seats.get(s.id)!==s)return;seats.delete(s.id);const W=s.T.W;s.T.detach();if(W&&W.r.onmessage)W.close();note('host','leave',s.id,why);E.tellGame('leave',s.id,why);};
  const out=(s,why)=>{sent.set(s.tok,why);if(sent.size>30)sent.delete(sent.keys().next().value);};
  const broke=(s,why)=>{s.T.detach();s.lost=vt();note('host','line broken',s.id,why);hubProbe();};
  /* he is in: the line belongs to his seat now */
  const sit=(L,s,rs,again)=>{opening.delete(L);L.s=s;s.lost=0;L.W.say('r','c'+JSON.stringify({k:'in',id:s.id,hi:again?undefined:plain(hello),t:Date.now(),rs:s.T.has()}));s.T.attach(L.W,rs);};
  /* the first letter over a new line: who he is, or the pass of somebody whose line broke */
  const hi=(L,o)=>{const no=why=>{opening.delete(L);L.over=1;L.W.say('r','c'+JSON.stringify({k:'no',why}));setTimeout(()=>L.W.close(),2e3);};if(!o||o===NO||o.k!=='hello'||!isId(o.tok,24))return L.W.gone('manners');if(!L.W.ok())return L.W.gone('closed');
    for(const s of seats.values())if(s.tok===o.tok){const W=s.T.W;s.T.detach();if(W)W.close();note('host','back',s.id);return sit(L,s,o.rs,!!o.again);}if(o.again||sent.has(o.tok))return no(sent.get(o.tok)||'lost');
    const id='g'+(++n),h=plain(o.hi);let r=E.tellGame('hello',id,h);if(r===undefined&&!fn(E.on.hello))r=true;if(E.over||L.W.dead)return;if(!L.W.ok())return L.W.gone('closed');if(r&&r.for){H.drop(r.for,'again');if(E.over)return;r=true;}if(r===true&&seats.size>=SEATS)r='full';if(r!==true){note('host','refused',r=word(r||'no'));return no(r);}
    const s={id,tok:o.tok,lost:0};s.T=new Talk({rate:400,most:4e7,msg:(ch,m)=>{if(seats.get(id)===s)E.tellGame('msg',id,ch,m);},part:k=>E.tellGame('part',id,k),ctl:o=>{if(o.k==='bye')leave(s,'left');},bad:why=>{if(seats.get(id)!==s)return;note('host','thrown out',id,why);out(s,'sent home');bye(s.T.W,{k:'bye',why:'sent home'});leave(s,'flood');}});seats.set(id,s);note('host','join',id);sit(L,s,null,false);E.tellGame('join',id,h);};
  /* a letter at a meeting point. What doesn't open with the key is no friend's: nothing happens. What was seen before neither */
  E.letter=async(p,from,t)=>{const T=vt(),iv=t.slice(0,16);if(seen.has(iv))return;seen.add(iv);if(seen.size>500)seen.delete(seen.values().next().value);
    const o=await unseal(E.K,'g',t);if(!o||E.over||!isId(o.g,12))return;let c=knocks.get(o.g);
    if(o.k==='knock'){if(!c){if(knocks.size>=40)knocks.delete(knocks.keys().next().value);knocks.set(o.g,c={c:rnd(12),n:0,L:new Map()});note('host','knock at',p.k);}c.t=T;if(++c.n>90)return;E.write(p,from,{k:'here',g:o.g,h:sid,c:c.c});return;}
    if(!c||o.c!==c.c)return;const i=int(o.n);let L=c.L.get(i);
    if(o.k==='ice'){if(L&&L.set&&++L.ice<8)L.W.add(o.a);return;}
    if(o.k!=='offer'||i<1||i>9)return;if(L){/* the answer got lost on the way */if(L.ans&&!L.W.dead){L.W.add(o.a);E.write(p,from,{...L.ans,a:L.W.all()});}return;}const d=full(o,'offer');if(!d)return;/* 24 new lines at once, then one every 4 s */tk=Math.min(24,tk+(T-tt)/4e3);tt=T;if(tk<1){note('host','too many tries');return;}tk--;for(const[k,q]of c.L)if(k<i&&!q.s){opening.delete(q);if(q.W)q.W.close();}if(opening.size>SEATS)return;
    L={t:T,ice:0,ans:null,set:false,s:null,W:null,wake(){}};c.L.set(i,L);opening.add(L);
    for(let k=0;opening.has(L)&&!E.over;k++)try{L.W=wire({ready(){LINE.miss=0;note('host','line stands');},got(k,x){if(L.s)L.s.T.W===L.W&&L.s.T.got(k,x);else if(L.over)return;else if(k==='r'&&typeof x==='string'&&x[0]==='c'&&x.length<14e3)hi(L,letter(x.slice(1)));else L.W.gone('manners');},
        gone(why){opening.delete(L);if(L.s){if(L.s.T.W===L.W)broke(L.s,why);}else{LINE.miss=Date.now();note('host','no line',why);}}});
      await L.W.pc.setRemoteDescription(d);L.set=true;const a=await L.W.desc();if(!a||E.over)return;L.ans={k:'answer',g:o.g,n:i,h:sid,...a};L.to=[p,from];note('host','answers, his',kinds(cands(o.a)),'mine',kinds(a.a),alike(cands(o.a),a.a)?'same home':'');return E.write(p,from,L.ans);
    }catch(e){L.set=false;if(L.W)L.W.close();L.W=null;if(k<4){await new Promise(r=>{L.wake=r;setTimeout(r,250);});continue;}/* his next offer may try it again */note('host','bad offer');c.L.delete(i);opening.delete(L);}};
  E.tick=r=>{const t=vt();for(const s of [...seats.values()]){if(s.T.full){bye(s.T.W,{k:'bye',why:'lost'});leave(s,'lost');}else if(s.T.W)s.T.tick(r);else if(t-s.lost>LINE.times.seat)leave(s,'lost');}for(const L of [...opening])if(L.W){L.W.wake();if(t-L.t>22e3)L.W.gone('too slow');}else L.wake();for(const[g,c]of knocks){if(t-c.t>12e4){knocks.delete(g);continue;}for(const L of c.L.values())if(L.to&&!L.s&&!L.W.dead){const a=L.W.late();if(a)E.write(L.to[0],L.to[1],{k:'ice',g,n:[...c.L].find(x=>x[1]===L)[0],h:sid,a});}}
    let up=false;for(const p of E.P.values())up=up||p.up;if(up){upAt=t;E.turn('open');}else if(t-upAt>8e3){E.turn('alone');if(!E.dead&&t-E.look>3e4){E.look=t;hubProbe(1);}}};
  E.talk=id=>{const s=seats.get(id);return s&&s.T;};
  /* a line to nobody, for a second: if Windows wants to ask about its firewall it does it now and not when the first friend knocks, and the log shows which ways out there are */
  const dry=()=>{try{const W=wire({ready(){},got(){},gone(){}}),end=()=>W.close();W.desc().then(d=>{if(d)note('host','ways out',kinds(d.a));end();},end);}catch(e){}};
  setTimeout(()=>{if(E.over)return;E.tellGame('state','opening');upAt=vt();if(E.over)return;if(!LINE.can()||!LINE.tidy(code)){upAt=-1e9;E.dead=1;return;}Promise.all([keys(code),cert()]).then(([K])=>{if(E.over)return;E.K=K;upAt=vt();E.meet(LINE.points);dry();},()=>{upAt=-1e9;});},0);
  return H;};

/* ================= the guest ================= */
LINE.join=(code,hello,on)=>{code=LINE.tidy(code)||'';let S=null,hid='';const tok=rnd(24);
  const G={state:'searching',id:null,same:false,rtt:()=>T.rtt(),get off(){return T.off();},send(ch,m){const p=G.id!==null&&!E.over&&pack(ch,m);return!!p&&T.put(p);},close(){if(E.over)return;bye(T.W,{k:'bye'});fin('closed','left');}},E=end('guest',G,on);
  const fin=(s,why)=>{if(E.over)return;const W=T.W;T.detach();if(W&&W.r.onmessage)W.close();if(S&&S.A)S.A.W.close();S=null;E.turn(s,why);};
  const T=new Talk({rate:3000,most:3e8,msg:(ch,m)=>{if(!E.over)E.tellGame('msg',ch,m);},part:k=>{if(!E.over)E.tellGame('part',k);},ctl:o=>{if(o.k==='bye')fin('closed',word(o.why||'host left'));},bad:why=>{note('guest','nonsense from the host',why);fin('closed','lost');}});
  /* S = a search: me = my address in it, H = the hosts who said "here" {c: their pass, ways: [point, from]}, A = the try that runs */
  const seek=again=>{S={again,me:rnd(12),t0:vt(),fd:0,H:new Map(),here:0,answered:false,n:0,odd:0,A:null,wave:0};attempt();waves();};
  const waves=()=>{if(!E.K||!S||S.wave>1)return;const c={},first=[],rest=[];for(const p of LINE.points)((c[p[0]]=(c[p[0]]||0)+1)<=2?first:rest).push(p);if(!S.wave){S.wave=1;E.meet(first);}if(S.again||vt()-S.t0>LINE.times.near&&!S.fd){S.wave=2;E.meet(rest);}};
  const attempt=()=>{const s=S,A=S.A={n:++S.n,d:null,sent:0,ans:0,up:0,ice:[],early:[],k:0,h:null};
    try{A.W=wire({ready(){A.up=vt();note('guest','line stands');A.W.say('r','c'+JSON.stringify({k:'hello',hi:plain(hello),tok,again:G.id===null?undefined:1,rs:T.has()}));},
      got(k,x){if(A.W.talk)return T.got(k,x);if(k==='r'&&typeof x==='string'&&x[0]==='c'){const o=letter(x.slice(1));if(o&&o!==NO&&S===s&&s.A===A)inside(A,o);}else if(A.early.length<600)A.early.push([k,x]);},
      gone(why){if(A.W.talk){T.detach();if(E.over)return;note('guest','line broken',why);E.turn('lost');if(!E.over)seek(true);}else{note('guest','no line',why);if(S===s&&s.A===A)again();}}});}catch(e){console.error('LINE',e);s.A=null;s.n=9;return;}
    A.W.desc().then(d=>{if(d&&S===s&&s.A===A){A.d=d;offer();}},()=>{if(A.W.dead||S!==s||s.A!==A)return;note('guest','no description');again();if(s.odd++<30)s.n--;});};
  /* the next try starts with the next tick (E.tick), at most six of them */const again=()=>{const A=S.A;S.A=null;if(A)A.W.close();};
  /* to the host who said "here": the way that answered first (a tracker last, there it's a matter of luck), then the next */
  const offer=()=>{const A=S&&S.A;if(!A||!A.d||A.ans||vt()-A.sent<3e3&&A.sent)return;let h=null;for(const x of S.H.values())if((!hid||x.h===hid)&&(!h||x.tried<h.tried||x.tried===h.tried&&x.t0<h.t0))h=x;if(!h)return;const L=h.ways.filter(w=>w[0].up).sort((a,b)=>(a[0].k==='tracker')-(b[0].k==='tracker'));if(!L.length)return;const w=L[A.k++%L.length];if(A.k%3===0)h.tried++;A.sent=vt();A.h=h;A.w=w;if(A.k<2)note('guest','offers',kinds(A.d.a),'by',w[0].k);E.write(w[0],w[1],{k:'offer',g:S.me,n:A.n,c:h.c,...A.d,a:A.W.all()});};
  E.letter=async(p,from,t)=>{const s=S;if(!s)return;const o=await unseal(E.K,'h',t);if(!o||E.over||S!==s||o.g!==s.me||!isId(o.h,12))return;const A=s.A;
    if(o.k==='here'&&isId(o.c,12)){let h=s.H.get(o.h);if(!h){if(s.H.size>8)return;s.H.set(o.h,h={h:o.h,ways:[],t0:vt(),tried:0});}h.c=o.c;s.here=vt();const w=h.ways.find(x=>x[0]===p);if(w)w[1]=from;else h.ways.push([p,from]);if(!s.fd){s.fd=vt();note('guest','found by',p.k,Math.round(s.fd-s.t0)+' ms');if(!s.again)E.turn('found');}offer();return;}
    if(!A||o.n!==A.n||!A.h||o.h!==A.h.h)return;
    if(o.k==='answer'&&!A.ans){const d=full(o,'answer');if(!d)return;A.ans=vt();s.answered=true;G.same=alike(cands(o.a),A.W.A);note('guest','answer, his',kinds(cands(o.a)),G.same?'same home':'');try{await A.W.pc.setRemoteDescription(d);A.set=true;for(const L of A.ice)A.W.add(L);}catch(e){A.W.gone('answer');}}
    else if(o.k==='ice'&&A.ice.length<8){A.ice.push(o.a);if(A.set)A.W.add(o.a);}};
  /* the host's word over the new line */
  const inside=(A,o)=>{if(o.k==='no')return S.again?fin('closed',word(o.why||'lost')):fin('refused',word(o.why||'no'));if(o.k==='bye')return fin('closed',word(o.why||'host left'));if(o.k!=='in'||!/^g\d{1,9}$/.test(o.id))return A.W.gone('manners');if(!A.W.ok())return A.W.gone('closed');const first=G.id===null;S=null;E.apart();if(first){G.id=o.id;hid=A.h.h;}if(!T.o&&Math.abs(o.t)<1e14)T.o=o.t-Date.now();T.attach(A.W,o.rs);
    if(first)E.tellGame('welcome',plain(o.hi),G.id);if(E.over)return;E.turn('open');for(const[k,x]of A.early)if(T.W===A.W)T.got(k,x);};
  E.tick=r=>{const t=vt();if(T.full){bye(T.W,{k:'bye'});return fin('closed','lost');}if(T.W)T.tick(r);if(!S||E.over)return;const e=t-S.t0,A=S.A,met=[...E.P.values()].some(p=>p.met);waves();if(!A&&S.n<6)attempt();
    if(E.K&&!(A&&(A.ans||A.up)))for(const p of E.P.values())if(p.up&&t-p.knock>(p.kn<3&&!S.fd?2500:5e3)){p.knock=t;p.kn++;E.write(p,null,{k:'knock',g:S.me});}
    if(A){A.W.wake();offer();if(A.sent&&A.w){const a=A.W.late();if(a)E.write(A.w[0],A.w[1],{k:'ice',g:S.me,n:A.n,c:A.h.c,a});}if(A.up?t-A.up>12e3:A.ans&&t-A.ans>11e3){note('guest','no line','too slow');again();}}
    if(!S)return;if(S.again){if(e>LINE.times.back)return fin('closed','lost');/* a host of another start answers, his own doesn't: that game is over */if(S.fd&&t-S.fd>5e3&&!S.H.has(hid))return fin('closed','host left');}
    else if(S.fd){if(t-S.fd>LINE.times.noline)fin('failed',S.answered||t-S.here<15e3?'noline':'nobody');}
    else if(e>LINE.times.nobody||!met&&S.wave>1&&e>(navigator.onLine===false?3e3:9e3)&&[...E.P.values()].every(p=>p.bad>1))fin('failed',met?'nobody':'offline');};
  E.talk=()=>T;
  setTimeout(()=>{if(E.over)return;E.tellGame('state','searching');if(E.over)return;if(!LINE.can())return fin('failed','offline');if(!code)return fin('failed','nobody');cert().then(()=>{if(E.over)return;seek(false);return keys(code);}).then(K=>{if(!E.over){E.K=K;S.t0=vt();waves();}}).catch(()=>fin('failed','offline'));},0);
  return G;};

/* for tests: LINE.test.of(H or G) = its inside; cut(X, id) = the line breaks as if a cable was pulled; way(X, id) → how the line runs; points(X) = the meeting points and whether they're up */
LINE.test={of:X=>INS.get(X),cut(X,id){const t=INS.get(X).talk(id);if(t&&t.W)t.W.gone('cut');},points:X=>[...INS.get(X).P.values()].map(p=>[p.k,p.up]),async way(X,id){const t=INS.get(X).talk(id);if(!t||!t.W)return null;const R=await t.W.pc.getStats();let o=null;R.forEach(r=>{if(r.type==='candidate-pair'&&r.nominated&&r.state==='succeeded'){const a=R.get(r.localCandidateId),b=R.get(r.remoteCandidateId);o={mine:a&&a.candidateType,his:b&&b.candidateType,rtt:r.currentRoundTripTime};}});return o;}};
if(fn(globalThis.LINE_WIRE))globalThis.LINE_WIRE(LINE);
}
