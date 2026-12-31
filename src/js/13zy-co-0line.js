/* ---------- the direct line between computers (LINE) ----------
   (first version: codes work, host and join need tools/friends/wire.js; the network part is being written)
   Playing with friends, tools/friends/PLAN.md. This file knows nothing of the game: it also runs alone in an empty page.
   LINE.can()  this computer can do it.   LINE.code() a new code, 8 of 23456789ABCDEFGHJKMNPQRSTUVWXYZ, a digit and a letter in each half (so it's no word).   LINE.tidy(text) → code or null (small letters, spaces, dashes, a pasted sentence).   LINE.show(code) → 'ABCD-2345'.
   H = LINE.host(code, hello, on): {code, state, ids(), send(id, ch, m), all(ch, m, but), drop(id, why), close(), rtt(id)}
   G = LINE.join(code, hello, on): {state, id, send(ch, m), close(), rtt(), off}
   on of a host:  state(s)   'opening' 'open' 'alone' (no meeting point answers: nobody new can find him, whoever is there stays) 'closed'
                  hello(id, his hello) → true, or the reason he's refused · join(id, his hello) · msg(id, ch, m) · leave(id, why)   'left', 'lost', or what drop() was given ('sent home')
   on of a guest: state(s, why)   'searching' 'found' 'open' 'lost' (tries again by itself) · 'refused' (what hello() of the host answered) · 'failed' ('nobody', 'noline', 'offline') · 'closed' ('sent home', 'host left', 'lost' = the line broke and didn't come back, 'left' = he closed it himself)
                  welcome(hello of the host, my id) comes once, just before the first 'open' · msg(ch, m)
   Each of them may be left out. None is called before host() or join() has returned; an own close() or drop() calls state('closed') or leave() at once, before it returns, and after 'closed', 'refused' and 'failed' nothing comes any more.
   ids: 'g1', 'g2' ... never given twice while the host is open. He keeps his id, his place and all messages on 'r' when the line breaks and comes back: then only his state goes 'lost', 'open', the host hears nothing (rtt(id) is null meanwhile).
   m = any JSON value, what arrives is a copy without keys named __proto__. send answers false if it wasn't taken (no such id, too big, 'u' while the line is broken).
   'r' = nothing gets lost and nothing comes twice, up to 8 MB. ORDER: what is under 16 KB comes in the order it was sent, what is bigger too, but a small message OVERTAKES a big one that is still on its way: changes sent after a parcel can be there before the parcel.
   'u' = quick, at most 1100 bytes (as JSON), may get lost; one that comes after a later one is thrown away.
   Extra: on.part(k) of a guest, on.part(id, k) of a host: how much (0..1) of a big message is there.   window.LINE_WIRE(LINE) is called at the end if it exists: the stand-in for tests */
var LINE={};
{
const AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',X='[2-9A-HJKMNP-Z]',fn=f=>typeof f==='function';
LINE.can=()=>{try{return fn(globalThis.RTCPeerConnection)&&fn(globalThis.WebSocket)&&fn(globalThis.DecompressionStream)&&!!(globalThis.crypto&&crypto.subtle);}catch(e){return false;}};
LINE.code=()=>{const half=()=>{for(;;){let s='';while(s.length<4){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<248)s+=AB[b%31];}if(/\d/.test(s)&&/[A-Z]/.test(s))return s;}};return half()+half();};
LINE.show=c=>{c=String(c);return c.slice(0,4)+'-'+c.slice(4);};
LINE.tidy=t=>{t=String(t??'').slice(0,4000).normalize('NFKC').toUpperCase().replace(/[\u2010-\u2015\u2212_]/g,'-');const all=t.replace(/[\s\-.,;:'"()]/g,'');if(new RegExp('^'+X+'{8}$').test(all))return all;
  /* in a sentence: with a dash before joined before with a space; what has a digit in both halves (as every code of ours) before the rest, and without a dash a word without any digit is no code */
  let best=null,b=0;[' ?- ?','',' '].forEach((sep,i)=>{for(const m of t.matchAll(new RegExp('(?<![A-Z0-9])('+X+'{4})'+sep+'('+X+'{4})(?![A-Z0-9])','g'))){const d=(/\d/.test(m[1])?1:0)+(/\d/.test(m[2])?1:0),v=d*10+3-i;if((d||!i)&&v>b){b=v;best=m[1]+m[2];}}});return best;};
/* until the network part is here */
const later=f=>setTimeout(f,0),say=(on,k,...a)=>{try{if(fn(on&&on[k]))return on[k](...a);}catch(e){console.error('LINE',k,e);}};
LINE.host=(code,hello,on)=>{const H={code,state:'opening',ids:()=>[],send:()=>false,all:()=>0,drop(){},rtt:()=>null,close(){if(H.state!=='closed'){H.state='closed';say(on,'state','closed');}}};later(()=>{say(on,'state','opening');if(H.state==='closed')return;H.state='alone';say(on,'state','alone');});return H;};
LINE.join=(code,hello,on)=>{const G={state:'searching',id:null,off:0,send:()=>false,rtt:()=>null,close(){if(G.state==='searching'){G.state='closed';say(on,'state','closed','left');}}};later(()=>{say(on,'state','searching');if(G.state==='closed')return;G.state='failed';say(on,'state','failed','offline');});return G;};
if(fn(globalThis.LINE_WIRE))globalThis.LINE_WIRE(LINE);
}
