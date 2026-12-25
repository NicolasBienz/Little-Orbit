/* ---------- labels on rooms (13n5f0) ----------
   The user's rule: a restaurant is not a lot but a room (closed walls all round, fences don't count) that he labels as a diner. In build mode, a click on the floor inside such a room, on the ground floor, opens #rmPan beside the usual menu: a name of his own, and the switch "Diner" on his own planets
   (home, nhome; one lot a planet, more rooms on that lot count as the one diner: a kitchen of its own, say). The names float over the rooms while building (#rmTags).
   Saved on the lot: state.lots[id].rm = [{x, y (a point in the room, in tiles), n name, d 1 = diner}]; whatever makes a new record of a lot has to take rm along (resized, shiftLot, growLot below). The room is whatever closed space that point is in now, so walls can be moved.
   rmTri(x,y) → 'i,j,t', the quarter tile (as roomTris, 05) · rmCells(lot,x,y) → Set of them, or null when it's open · rmDiner(lot) → all of the diner's, or null · rmLot() → the lot of this planet's diner · rmMid(set) → its middle, in tiles. Look: z-restaurant.css */
var rmTri,rmCells,rmDiner,rmLot,rmMid,rmOpen,rmClose,rmSet,rmPaint,RM_PAN=null;
{
rmTri=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i-.5,b=y-j-.5;return i+','+j+','+(Math.abs(a)>Math.abs(b)?a>0?1:3:b<0?0:2);};
/* like roomTris, but one room */
rmCells=(lot,x,y)=>{const F=LF.get(lot);if(!F||x<0||y<0||x>=F.w||y>=F.h)return null;const W=new Set();for(const w of Object.values(state.walls))if(w.lot===lot&&!w.l&&!w.bp&&wallShut(w))W.add((w.d||0)+'|'+w.i+'|'+w.j);
  const CV=curvesAt(lot,0),s=rmTri(...cvSame(CV,x,y)),S=new Set([s]),q=[s],go0=k=>{if(!S.has(k)){S.add(k);q.push(k);}};while(q.length){const[i,j,t]=q.pop().split(',').map(Number),c=i+','+j+',',go=!CV.length?go0:k=>{const[a,b,e]=k.split(',').map(Number);if(!cvCross(CV,triMid(i,j,t),triMid(a,b,e)))go0(k);};if(!W.has('2|'+i+'|'+j))go(c+(3-t));if(!W.has('3|'+i+'|'+(j+1)))go(c+(t^1));
    const[di,dj,key]=t===0?[0,-1,'0|'+i+'|'+j]:t===1?[1,0,'1|'+(i+1)+'|'+j]:t===2?[0,1,'0|'+i+'|'+(j+1)]:[-1,0,'1|'+i+'|'+j];if(W.has(key))continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=F.w||b>=F.h)return null;go(a+','+b+','+((t+2)&3));}return S;};
rmMid=S=>{let x=0,y=0,n=0;for(const c of S){const[i,j,t]=c.split(',').map(Number);x+=i+.5+(t===1?.33:t===3?-.33:0);y+=j+.5+(t===2?.33:t===0?-.33:0);n++;}x/=n;y/=n;/* an L: the nearest bit of the room itself */if(!S.has(rmTri(x,y))){let b=1e9,B=null;for(const c of S){const[i,j]=c.split(',').map(Number),d=Math.hypot(i+.5-x,j+.5-y);if(d<b){b=d;B=[i+.5,j+.5];}}if(B)return B;}return[x,y];};
rmDiner=lot=>{const L=state.lots[lot];if(!L||!L.rm)return null;let A=null;for(const m of L.rm)if(m.d){const S=rmCells(lot,m.x,m.y);if(S){A=A||new Set();for(const c of S)A.add(c);}}return A;};
const own=()=>here()==='home'||here()==='nhome';
rmLot=()=>{if(!own())return null;for(const id in state.lots){const L=state.lots[id];if(L.rm&&L.rm.some(m=>m.d))return id;}return null;};
const find=(lot,S)=>(state.lots[lot].rm||[]).find(m=>S.has(rmTri(m.x,m.y)));
/* f changes the label of the room at x, y */
rmSet=(lot,x,y,f)=>{const S=rmCells(lot,x,y),L=state.lots[lot];if(!S||!L)return null;begin();changed();const L2=state.lots[lot],A=(L2.rm||[]).map(m=>({...m}));let m=A.find(m=>S.has(rmTri(m.x,m.y)));if(!m){m={x:+x.toFixed(2),y:+y.toFixed(2)};A.push(m);}f(m);const B=A.filter(q=>q.n||q.d);if(B.length)L2.rm=B;else delete L2.rm;commit();return m;};
/* ================= a lot's labels go where the lot goes ================= */
{const z0=resized;resized=function(id,side,k){const r=z0(id,side,k),L=state.lots[id];if(L.rm)r.rec.rm=L.rm.map(m=>({...m}));return r;};
 const s0=shiftLot;shiftLot=function(id,di,dj){const L=state.lots[id];if(L&&L.rm&&(di||dj))L.rm=L.rm.map(m=>({...m,x:m.x+di,y:m.y+dj}));return s0(id,di,dj);};
 const g0=growLot;growLot=function(id,col){const m=state.lots[id]&&state.lots[id].rm,r=g0(id,col);if(m&&state.lots[id]&&!state.lots[id].rm){state.lots[id].rm=m;save();}return r;};}
/* ================= the panel ================= */
const SV='<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#fff7e4" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 20h20l-2 3H6Z"/><path d="M6 19c0-11 16-11 16 0Z"/><path d="M14 10.500V8" fill="none"/><circle cx="14" cy="7" r="1.500"/></g></svg>';
rmClose=()=>{const e=$('rmPan');RM_PAN=null;if(e)e.hidden=true;};
rmOpen=(lot,x,y,cx,cy)=>{RM_PAN={lot,x,y,cx,cy};let e=$('rmPan');if(!e){e=document.createElement('div');e.id='rmPan';e.setAttribute('role','dialog');e.setAttribute('aria-label','Room');document.body.appendChild(e);
    e.addEventListener('change',q=>{const P=RM_PAN;if(!P||q.target.id!=='rmName')return;const v=q.target.value.trim().slice(0,24);rmSet(P.lot,P.x,P.y,m=>{if(v)m.n=v;else delete m.n;});rmPaint();});
    e.addEventListener('keydown',q=>{q.stopPropagation();if(q.code==='Enter')q.target.blur();else if(q.code==='Escape'){rmClose();canvas.focus();}});
    e.addEventListener('click',q=>{const b=q.target.closest('[data-r]'),P=RM_PAN;if(!b||!P)return;if(b.dataset.r==='x')return rmClose();if(b.dataset.r==='book')return rslOpen();const S=rmCells(P.lot,P.x,P.y),m=S&&find(P.lot,S),o=rmLot();if(!S)return rmClose();if(!(m&&m.d)&&o&&o!==P.lot){toast('This planet already has a diner on another lot');return;}rmSet(P.lot,P.x,P.y,m=>{if(m.d)delete m.d;else m.d=1;});sfx('pick');rmPaint();});}
  e.hidden=false;rmPaint();const w=e.offsetWidth,h=e.offsetHeight;e.style.left=Math.max(8,Math.min(innerWidth-w-8,cx+34))+'px';e.style.top=Math.max(8,Math.min(innerHeight-h-8,cy+34))+'px';};
rmPaint=()=>{const e=$('rmPan'),P=RM_PAN;if(!e||e.hidden||!P)return;const S=state.lots[P.lot]&&rmCells(P.lot,P.x,P.y);if(!S)return rmClose();const m=find(P.lot,S)||{},V=RSL.V&&RSL.V.lot===P.lot?RSL.V:null,ms=m.d&&V?V.miss:[];
  const h=`<header><b>Room</b><button data-r="x" aria-label="Close">✕</button></header><input id="rmName" maxlength="24" value="${esc(m.n||'')}" placeholder="Name" aria-label="Name of the room" autocomplete="off">${own()&&RST_LOT?`<button data-r="diner" class="rmD${m.d?' on':''}" aria-pressed="${!!m.d}">${SV}<span>Diner</span><i></i></button>`:''}${ms.length?`<div class="rmN"><small>Needs</small>${ms.map(q=>`<span>${esc(q)}</span>`).join('')}</div>`:''}${m.d&&V&&!ms.length?'<button data-r="book" class="rmB">Open the books</button>':''}`;
  if(e._h===h||document.activeElement&&document.activeElement.id==='rmName'&&e._h)return;const f=document.activeElement&&e.contains(document.activeElement)&&document.activeElement.dataset.r;e._h=h;e.innerHTML=h;if(f)e.querySelector(`[data-r="${f}"]`)?.focus();};
/* a click on the floor of a closed room, next to the menu of the floor or the lot itself */
const hit=()=>{if(lvl)return null;const h=ray.intersectObjects([groups.lots,groups.floors],true)[0];if(!h)return null;const d=h.point.clone().normalize();for(const[id,F]of LF){if(!insideLot(F,d,0))continue;const L=lotLocal(F,d);if(!L)continue;const x=L.X/T+F.w/2,y=L.Z/T+F.h/2;return rmCells(id,x,y)?[id,x,y]:null;}return null;};
{const p0=openPop;openPop=function(o,x,y){const k=o.userData.kind,h=!CUZ.on&&(k==='floors'||k==='lots')?hit():null,r=p0(o,x,y);if(h){rmOpen(h[0],h[1],h[2],x,y);if(k==='floors')requestAnimationFrame(()=>rmOver());}else rmClose();return r;};
 const c0=closePop;closePop=function(...a){rmClose();return c0(...a);};}
/* not on top of the floor's own icons */
function rmOver(){const e=$('rmPan'),i=OI.el;if(!e||e.hidden||!i||i.hidden||!i.offsetWidth)return;const a=e.getBoundingClientRect(),b=i.getBoundingClientRect();if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)e.style.top=Math.min(innerHeight-a.height-8,b.bottom+10)+'px';}
/* ================= the names over the rooms ================= */
const TG=new Map(),_t=new THREE.Vector3();let box=null,tt=0,L_=[];
function tags(dt){if((tt-=dt)<0){tt=.4;L_=[];if(!fp&&!flight&&!intro)for(const id in state.lots){const L=state.lots[id],F=L.rm&&LF.get(id);if(!F)continue;L.rm.forEach((m,i)=>{const S=rmCells(id,m.x,m.y);if(!S)return;const c=rmMid(S);L_.push({k:id+'|'+i,p:lp(F,c[0],c[1],1.3),t:m.n||'Diner',d:!!m.d});});}rmPaint();}
  if(!L_.length&&!TG.size)return;if(!box){box=document.createElement('div');box.id='rmTags';document.body.appendChild(box);}const on=new Set(),r=L_.length?canvas.getBoundingClientRect():null,hid=!!fp||!!flight||!$('title').hidden;if(!hid)for(const q of L_){_t.copy(q.p).project(camera);/* not through the planet */if(_t.z>1||camera.position.clone().sub(q.p).dot(q.p)<0)continue;on.add(q.k);let e=TG.get(q.k);if(!e){e=document.createElement('div');box.appendChild(e);TG.set(q.k,e);}const h=(q.d?SV:'')+`<span>${esc(q.t)}</span>`;if(e._h!==h){e._h=h;e.innerHTML=h;}e.style.transform=`translate(${((_t.x+1)/2*r.width+r.left).toFixed(1)}px,${((1-_t.y)/2*r.height+r.top).toFixed(1)}px) translate(-50%,-50%)`;}
  for(const[k,e]of TG)if(!on.has(k)){e.remove();TG.delete(k);}}
{const b0=bolTick;bolTick=function(dt){const r=b0(dt);tags(dt);return r;};}
}
