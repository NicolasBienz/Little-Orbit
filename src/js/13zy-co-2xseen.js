/* ---------- seen on the host's planet, but kept in his game (13zy-co-2xseen) ----------
   What is bolted onto a car (13zy-car-upgrades, profile.carUp), what hangs in his weapon room (13zy-class-0room, profile.wr), the guns in his cabinet and on the gun rack (13zy-gun-home), whether what's on a weapon rack is still his (13zy-melee-home) and his trophies' cups (13zy-diary-things) don't stand in the thing's own record. The host looks once a second while somebody visits and tells his guests what is to be seen of it, never how much he has:
     'sn' {c: {car's id: 'bar,eng'}, w: {weapon or bottle: its look}, g: [guns], r: {weapon on a rack: its look}, u: 'cups', m: letters that stick out of his mailbox (13zy-use-mailbox)}, only for things that stand there, to everybody when it changes and to each one who comes.
   The guest: COW.seen = {c: {id: {bar: 1}}, w: {id: 1}, g: {id: 1}, r: {id: 1}, u: '', m: 0, k: {id: look}}; those files ask it while he is on the friend's planet (state.visit 'friend'). COW.his(f) = f with the host's looks of weapons. */
{
let last='',t=0;
const look=()=>{const c={},w={},r_={},g=[];let room=0,gun=0,u='';for(const k in state.items){const r=state.items[k];if(r.type==='wproom')room=!r.bp||room;else if((r.type==='gcabinet'||r.type==='gunrack')&&!r.npg&&!r.bp)gun=1;else if((r.type==='wpnrack'||r.type==='wpnstand')&&!r.npw&&!r.bp){for(const i in r.wp||{}){const q=r.wp[i];if(q&&(profile.res[q]||0)>0)r_[q]=WPL.of(q)||'';}}else if(r.type==='dtrophy'&&!r.bp)u=DTR.cups;else if(r.type==='beetle'&&r.cu){const s=profile.carUp&&profile.carUp[r.cu],a=s?UPG.filter(u=>s[u.id]).map(u=>u.id):[];if(a.length)c[r.cu]=a.join();}}
  if(room)for(const id of WRM.shown())w[id]=WPL.of(id)||'';if(gun)for(const id in GUN.L)if((profile.res[id]||0)>0)g.push(id);return{c,w,g,r:r_,u,m:MBX.key()?Math.min(MBX.LET,MAIL.unread()):0};};
COW.his=f=>{if(state.visit!=='friend'||!COW.seen)return f();const c=WPL.ctx;WPL.ctx=new Proxy(COW.seen.k,{has:()=>true,get:(o,k)=>typeof k==='string'&&Object.hasOwn(o,k)?o[k]:null});try{return f();}finally{WPL.ctx=c;}};
const mine=()=>CO.role==='host'&&CO.P.size>0&&!!state&&!flight&&here()===CO.hid0;
CO.tick.push(()=>{const n=performance.now();if(n<t||!mine())return;t=n+1000;const d=look(),s=JSON.stringify(d);if(s!==last){last=s;CO.send('sn',d,{all:1});}});
CO.when('join',id=>{if(CO.role==='host'&&last)CO.send('sn',JSON.parse(last),{to:id});});
CO.when('end',()=>{last='';COW.seen=null;WRM.v++;});
CO.kind('sn',{from:'host',clean:d=>{const o=CO.C.obj,has=(m,k)=>!!m&&Object.hasOwn(m,k);d=o(d);if(!d)return null;const c={},w={},k={},g={},r={},A=o(d.c)||{},B=o(d.w)||{},C=o(d.r)||{},u=typeof d.u==='string'&&/^[0-3]{0,40}\*?$/.test(d.u)?d.u:'';
  for(const i of Object.keys(A).slice(0,60))if(/^\w{1,24}$/.test(i)&&typeof A[i]==='string'){const q=c[i]={};for(const u of UPG)if(A[i].split(',').includes(u.id))q[u.id]=1;}
  for(const i of Object.keys(B).slice(0,60))if(has(GUN.L,i)||has(WPN.W,i)||has(USE,i)&&wrmKind(i)){w[i]=1;if(typeof B[i]==='string'&&B[i]&&tkOf(i,B[i]))k[i]=tkOf(i,B[i]).id;}
  if(Array.isArray(d.g))for(const i of d.g.slice(0,80))if(typeof i==='string'&&has(GUN.L,i))g[i]=1;
  for(const i of Object.keys(C).slice(0,80))if(has(GUN.L,i)||has(WPN.W,i)){r[i]=1;if(typeof C[i]==='string'&&C[i]&&tkOf(i,C[i]))k[i]=tkOf(i,C[i]).id;}
  return{c,w,k,g,r,u,m:Number.isInteger(d.m)?Math.max(0,Math.min(5,d.m)):0};},do:d=>{const u=COW.seen&&COW.seen.u||'';COW.seen=d;WRM.v++;if(d.u!==u&&state.visit==='friend')for(const k in state.items)if(state.items[k].type==='dtrophy'&&objs.items.get(k)){removeObj('items',k);addObj('items',k,state.items[k]);}}});
}
