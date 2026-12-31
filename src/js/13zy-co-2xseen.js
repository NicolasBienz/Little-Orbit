/* ---------- seen on the host's planet, but kept in his game (13zy-co-2xseen) ----------
   What is bolted onto a car (13zy-car-upgrades, profile.carUp) and what hangs in his weapon room (13zy-class-0room, profile.wr) doesn't stand in the thing's own record. The host looks once a second while somebody visits and tells his guests what is to be seen of it, never how much he has:
     'sn' {c: {car's id: 'bar,eng'}, w: {weapon or bottle: its look}}, to everybody when it changes and to each one who comes.
   The guest: COW.seen = {c: {id: {bar: 1}}, w: {id: 1}, k: {id: look}}; the car's setOf() and the weapon room's show() ask it while he is on the friend's planet. */
{
let last='',t=0;
const look=()=>{const c={},w={};let room=0;for(const k in state.items){const r=state.items[k];if(r.type==='wproom')room=!r.bp||room;else if(r.type==='beetle'&&r.cu){const s=profile.carUp&&profile.carUp[r.cu],a=s?UPG.filter(u=>s[u.id]).map(u=>u.id):[];if(a.length)c[r.cu]=a.join();}}
  if(room)for(const id of WRM.shown())w[id]=WPL.of(id)||'';return{c,w};};
const mine=()=>CO.role==='host'&&CO.P.size>0&&!!state&&!flight&&here()===CO.hid0;
CO.tick.push(()=>{const n=performance.now();if(n<t||!mine())return;t=n+1000;const d=look(),s=JSON.stringify(d);if(s!==last){last=s;CO.send('sn',d,{all:1});}});
CO.when('join',id=>{if(CO.role==='host'&&last)CO.send('sn',JSON.parse(last),{to:id});});
CO.when('end',()=>{last='';COW.seen=null;WRM.v++;});
CO.kind('sn',{from:'host',clean:d=>{const o=CO.C.obj,has=(m,k)=>!!m&&Object.hasOwn(m,k);d=o(d);if(!d)return null;const c={},w={},k={},A=o(d.c)||{},B=o(d.w)||{};
  for(const i of Object.keys(A).slice(0,60))if(/^\w{1,24}$/.test(i)&&typeof A[i]==='string'){const q=c[i]={};for(const u of UPG)if(A[i].split(',').includes(u.id))q[u.id]=1;}
  for(const i of Object.keys(B).slice(0,60))if(has(GUN.L,i)||has(WPN.W,i)||has(USE,i)&&wrmKind(i)){w[i]=1;if(typeof B[i]==='string'&&B[i]&&tkOf(i,B[i]))k[i]=B[i];}
  return{c,w,k};},do:d=>{COW.seen=d;WRM.v++;}});
}
