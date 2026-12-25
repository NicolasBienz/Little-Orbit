/* ---------- what the city sees while you build (13c7b) ----------
   #ncbReq, the card at the side: on foot beside a client's lot his list, ticked off; in build mode the list of the lot you look at: a client's wishes, or on your own plots what each room counts as, how good it is and what it still lacks. In build mode the goal you're on stands over it (the goals under the map are hidden then).
   #ncbTags: in build mode a label over every home, business and room that lacks something (on the storey you're on). NCB.weak (13c7) = the two weakest parts of a unit. */
{
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const near=()=>{/* the lot this is about */const L=NCB.lots();let b=null,bd=1e9;if(fp){for(const c of ncbSites()){const F=LF.get(c.lot);if(!F)continue;const d=F.c.distanceTo(fp.p)*R;if(d<26&&d<bd){bd=d;b=c.lot;}}return b;}
  const f=cam&&cam.f;if(!f)return null;for(const k of L){const F=LF.get(k);if(!F||!storeOwn(k))continue;const d=Math.max(0,F.c.angleTo(f)*R-Math.max(F.w,F.h)*T/2);if(d<14&&d<bd){bd=d;b=k;}}return b;};
const uName=u=>u.s.b?u.s.b.sign:u.use?NCB_USE[u.use].n:'Room',row=(ok,t,w,e)=>`<li class="${ok?'ok':''}"><i>${ok?PW.IC.ok:''}</i><span>${t}${w?`<small>${E(w)}</small>`:''}</span><em>${e}</em></li>`;
/* what a unit still needs: things that are missing, else its weak sides */
const lack=u=>!u.use?'a bed, a counter, machines …':u.miss.length?u.miss.slice(0,4).join(', '):u.q<85?'More: '+NCB.weak(u):'';
const html=lot=>{const c=ncbSites().find(q=>q.lot===lot);if(c){const L=ncbReqs(c);return`<b>${E(c.t)}</b><ul>${L.map(q=>row(q.ok,q.t,q.w,q.x&&q.x!=='%'?q.x:Math.min(q.h,9999)+(q.x||'')+' / '+q.n+(q.x||''))).join('')}</ul>${L.every(q=>q.ok)?`<p>${E(c.who)} is waiting</p>`:''}`;}
  const O=ncbInfo(lot);if(!O)return'';const p=state.lots[lot]&&NCB_PL[state.lots[lot].ncb],U=O.units.slice().sort((a,b)=>(a.ok?1:0)-(b.ok?1:0)||a.l-b.l);return`<b>${p?'Plot '+p.n:'Your lot'}</b><ul>${U.slice(0,6).map(u=>row(u.ok,E(uName(u))+(O.lv>1&&u.l?` · storey ${u.l+1}`:''),lack(u),u.q)).join('')||row(false,'A closed room','walls all round, a door, a roof','0 / 1')}</ul>`;};
const goal=()=>{const q=questOpen().find(q=>q.at==='store'&&!/^pwc/.test(q.id));if(!q)return'';let n=null;try{n=q.n&&q.n();}catch(e){}return`<header>${PW.IC.star}<span>${E(q.t)}${q.s?`<small>${E(q.s)}</small>`:''}</span>${n?`<em>${n[0]} / ${n[1]}</em>`:''}</header>`;};
let el=null,sig='',at='',lT=0;
NCB.ticks.push(dt=>{if((lT-=dt)>0)return;lT=.4;let h='';const bm=!fp&&!flight&&!intro&&$('title').hidden;if((bm||fp&&!fp.inRocket&&!flight)&&!CIN.on&&!dlg&&!PW.opened()){const k=near();if(k)h=html(k);if(bm&&!CREATIVE)h=goal()+h;}
  if(!h){if(el&&!el.hidden)el.hidden=true;sig='';return;}if(!el){el=document.createElement('div');el.id='ncbReq';document.body.appendChild(el);}
  if(h!==sig){sig=h;el.innerHTML=h;}el.hidden=false;el.classList.toggle('bm',bm);if(bm){if(at!=='b'){at='b';el.style.right='14px';el.style.top='62px';}return;}
  /* under the goals; no room left there: beside them */const Q=$('quests'),r=Q&&Q.offsetParent!==null||Q&&Q.offsetHeight?Q.getBoundingClientRect():null,H=el.offsetHeight;let x=16,y=200;if(r&&r.height){y=r.bottom+10;x=Math.max(10,innerWidth-r.right);if(y+H>innerHeight-16){y=r.top;x=innerWidth-r.left+12;}}const k=x+','+y;if(k!==at){at=k;el.style.right=x+'px';el.style.top=y+'px';}});
/* ---- labels over the rooms ---- */
const TG=new Map(),_t=new THREE.Vector3(),_c=new THREE.Vector3();let box=null,tT=0,L_=[];
NCB.ticks.push(dt=>{const on0=!fp&&!flight&&!intro&&$('title').hidden;if((tT-=dt)<0){tT=.4;L_=[];if(on0&&cam)for(const[lot,O]of NCB.map){const F=LF.get(lot);if(!F||!storeOwn(lot)||F.c.angleTo(cam.f)*R>34)continue;for(const u of O.units){if(lvl<u.l||lvl>u.top)continue;const r=u.rooms.reduce((a,b)=>b.l===lvl&&(a.l!==lvl||b.n>a.n)?b:a);L_.push({k:lot+u.uid,p:lp(F,r.x,r.y,r.l*WALL_H+1.6),h:`<b>${E(uName(u))}</b><i>${u.q}</i>${u.miss.length?`<small>${E(u.miss.slice(0,2).join(', '))}${u.miss.length>2?' +'+(u.miss.length-2):''}</small>`:''}`,ok:u.ok});}}}
  if(!L_.length&&!TG.size)return;if(!box){box=document.createElement('div');box.id='ncbTags';document.body.appendChild(box);}const on=new Set();if(on0&&L_.length){const r=canvas.getBoundingClientRect();for(const q of L_){_t.copy(q.p).project(camera);if(_t.z>1||_c.copy(camera.position).sub(q.p).dot(q.p)<0)continue;on.add(q.k);let e=TG.get(q.k);if(!e){e=document.createElement('div');box.appendChild(e);TG.set(q.k,e);}if(e._h!==q.h){e._h=q.h;e.innerHTML=q.h;}if(e._ok!==q.ok){e._ok=q.ok;e.className=q.ok?'ok':'';}e.style.transform=`translate(${((_t.x+1)/2*r.width+r.left).toFixed(1)}px,${((1-_t.y)/2*r.height+r.top).toFixed(1)}px) translate(-50%,-50%)`;}}
  for(const[k,e]of TG)if(!on.has(k)){e.remove();TG.delete(k);}});
NCB.enters.push(on=>{if(on)return;if(el)el.hidden=true;for(const e of TG.values())e.remove();TG.clear();L_=[];});
}
