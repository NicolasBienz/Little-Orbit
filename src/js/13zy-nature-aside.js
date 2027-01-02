/* ---------- nature steps aside for what is built ----------
   The user's rule (2 Jan 2027, first only for big statues): whatever you build may stand on trees, bushes, rocks, flowers, sticks and pebbles. They disappear while it stands there, and when it is moved, made smaller, sold, rubbed out or undone
   they are back exactly as they were. It goes for things in the open, lots (also pulled bigger), paths and roads, poles, the rocket parking lot and connectors. Only what the player takes away himself (axe, pickaxe, destroy tool) is gone for good.
   Kept in the world: state.tuck = {key: the thing's record, or 1 for one of a big planet's as it grew (12p5 works it out again)}. Always a new object when it changes: 12p5 (tuckOf) and friends (13zy-co-2world) go by that.
   natAside(), asked by every commit (so undo, moving and pasting need nothing of their own) and while a statue is pulled bigger: 1 what is new or stands somewhere else since the last time makes what is under it step aside; 2 whatever has nothing over it any more comes back.
     What stood somewhere before this rule keeps its neighbours: only a change counts (NTA.seen, looked at when a world comes and before each step of building: begin → snapState).
   natGives(r, plant) = r makes room (plant: what is put down is a plant or rock itself: then only what grew by itself gives way, not what was planted). Asked by freeOk, freeBlocker, lotWhy (04, 05), bridgeOk, poles (13zx-pline), pulling (12wa7).
   With friends only the host's game does it; a guest sees it a moment later. Test: tools/items/aside.js ---------- */
var NTA={seen:null,st:null,plant:0,KIND:new Set(['pine','gtree','wplant','stick','pebble','boulder'])};
var natGives=(r,plant=NTA.plant)=>!!r&&!r.bp&&NTA.KIND.has(r.type)&&(!plant||isWild(r));
var natAside;
{
const V=()=>new V3(),_d=V(),guest=()=>CO.role==='guest',J=JSON.stringify,stat=r=>STATUES.has(r.type)&&(r.sz||1)>1;
const rN=r=>r.type==='wplant'&&r.v===4?.6*(r.sc||1):radRec(r);/* a bush is wider than a flower */
const free=r=>!!r&&!!r.p&&!r.y&&!r.lot&&!!ITEM_BY[r.type]&&!ITEM_BY[r.type].pipe&&!isWild(r);
/* one thing that stands: where (a direction), how wide; a big statue on a lot reaches over its edge */
const spot=(k,r)=>{let d;if(r.lot){const F=LF.get(r.lot);if(!F)return null;const c=itemC(r);d=lp(F,c[0],c[1],0).normalize();}else d=V().fromArray(r.p).normalize();return{k,d,r:radRec(r)+(BR[r.type]?Math.max(0,BR[r.type][0]/2-radRec(r)):0),nat:NTA.KIND.has(r.type),pk:r.type==='rkpark'||BAL.COURT[r.type]?r:0,f:r.type==='rkpark'&&V().fromArray(r.f)};};
const over=(s,d,n,k)=>{if(s.k===k||s.nat&&!isWild(n))return false;const w=s.d.distanceTo(d)*R;return w<s.r+rN(n)-.05&&(!s.pk||(BAL.COURT[s.pk.type]?BAL.onCourt(s.pk,d,rN(n)):0)||s.pk.type==='rkpark'&&rkpOnDeck(s.d,s.f,s.pk,d,rN(n)));};
/* a path: what stands on it. Sticks and small stones may lie on a garden path */
const PW=s=>PATH_BY[s.m]?.mk?{wplant:.1,stick:0,pebble:0,pine:.45,gtree:.45,boulder:.5}:{wplant:.1,pine:.1,gtree:.1,boulder:.3};
const inFill=(id,d)=>{const f=state.fills?.[id],S=fillShapes.get(id);if(!f||!S||!f.levels?.includes(0))return false;const q=fillUV(S,d);return!!q&&q[0]>-.05&&q[0]<1.05&&q[1]>-.05&&q[1]<1.05;};
const poles=()=>state.plines&&Object.keys(state.plines).length?PLINE.stands(state):[];
/* what is there, each with a word that changes when it moves or grows */
const sigs=()=>{const M=new Map();for(const k in state.items){const r=state.items[k];if(free(r)){if(!r.bp)M.set('i'+k,r.type==='beetle'||r.type==='wreck'?r.type:r.p.join()+radRec(r).toFixed(2));}else if(r&&r.lot&&!r.y&&stat(r))M.set('i'+k,[r.lot,r.i,r.j,r.gx,r.gy,radRec(r).toFixed(2)].join());}
 for(const id in state.lots||{}){const l=state.lots[id];M.set('l'+id,J([l.c,l.ex,l.w,l.h]));}
 for(const s of state.paths||[])if(!s.e)M.set('p'+J(s),s);for(const d of poles())M.set('o'+d.x.toFixed(5)+d.y.toFixed(5)+d.z.toFixed(5),d);for(const id in state.fills||{})if(state.fills[id].levels?.includes(0))M.set('f'+id,J([state.fills[id].a,state.fills[id].b]));return M;};
const look=()=>{NTA.st=state;NTA.seen=state&&state.items?sigs():null;};
/* everything a new thing can push aside: [does it stand there (direction, record, key)?, its middle, how far it reaches] */
const pushOf=(k,v)=>{const c=k[0],id=k.slice(1);
 if(c==='i'){const r=state.items[id];if(!r||r.type==='wreck')return null;const s=spot(id,r);return s&&[(d,n,q)=>over(s,d,n,q),s.d,s.r];}
 if(c==='l'){const F=prepLot(state.lots[id]);return[(d,n)=>insideLot(F,d,natR(n)),F.c,Math.hypot(F.w,F.h)*T/2+1];}
 if(c==='o')return[(d,n)=>v.distanceTo(d)*R<.45+rN(n),v,.6];
 if(c==='f'){const S=fillShapes.get(id);if(!S)return null;const m=S.at(.5,.5,0).normalize();return[(d,n)=>inFill(id,d),m,Math.max(...[[0,0],[1,0],[0,1],[1,1]].map(([u,w])=>S.at(u,w,0).normalize().distanceTo(m)*R))+1];}
 const q=pathComp(v,R),W=PW(v);let m=V();for(let i=0;i<=q.n;i++)m.add(q.P[i]);if(!m.lengthSq())return null;m.normalize();let far=0;for(let i=0;i<=q.n;i++)far=Math.max(far,q.P[i].distanceTo(m)*R);
 return[(d,n)=>{const w=W[n.type];if(w==null)return false;for(let i=0;i<=q.n;i++)if(d.distanceTo(q.P[i])*R<q.hw+w)return true;return false;},m,far+q.hw+1];};
/* is there still something over it? */
const world=()=>{const S=[];for(const k in state.items){const r=state.items[k];if(r&&(free(r)&&r.type!=='wreck'/* the rocket landed between them, it holds nothing back */||r.lot&&!r.y&&stat(r))){const s=spot(k,r);if(s)S.push(s);}}if(state.paths&&state.paths.length)pathSync();const P=[];for(const s of state.paths||[])if(!s.e){const p=pushOf('p',s);if(p)P.push(p);}return{S,O:poles(),P};};
const covered=(W,d,r,k)=>{for(const s of W.S)if(over(s,d,r,k))return true;for(const[id,F]of LF)if(state.lots[id]&&insideLot(F,d,natR(r)))return true;for(const o of W.O)if(o.distanceTo(d)*R<.45+rN(r))return true;
 for(const[f,m,far]of W.P)if(d.distanceTo(m)*R<far+1&&f(d,r)){const a=pathAtDir(d),p=a&&a.D>0&&state.paths[a.i];if(!p||!p.e)return true;/* rubbed out there */}for(const id of fillShapes.keys())if(inFill(id,d))return true;return false;};
/* for tests: what holds it back */NTA.by=k=>{const W=world(),r=state.tuck[k],q=r===1?WCL.rec(k):r,d=V().fromArray(q.p).normalize();return[W.S.filter(s=>over(s,d,q,k)).map(s=>s.k+' '+state.items[s.k].type),[...LF].filter(([id,F])=>state.lots[id]&&insideLot(F,d,natR(q))).map(x=>x[0]),W.O.length,pathAtDir(d),(state.paths||[]).length].map(x=>JSON.stringify(x)).join();};
const count=n=>{if(typeof XPB!=='undefined'&&XPB.st===state)XPB.n+=n;/* nobody built these (12zs) */};
/* away with one (pulling a wall, 12wa7): false = not here */
NTA.put=(k,r)=>{if(guest())return false;state.tuck={...state.tuck,[k]:WCL.slim(r)};delete state.items[k];return true;};
natAside=function(){if(!state||!state.items||guest())return 0;const was=NTA.st===state?NTA.seen:null,now=sigs(),T={...state.tuck};let n=0,ch=0;NTA.st=state;NTA.seen=now;
 if(was){const P=[];for(const[k,v]of now){const w=was.get(k);if(w===undefined||k[0]!=='p'&&k[0]!=='o'&&w!==v){const p=pushOf(k,v);if(p){p.lot=k[0]==='l';P.push(p);}}}
  if(P.length){for(const k in state.items){const r=state.items[k];if(!r||r.lot||r.y||!r.p||!natGives(r,0)&&!(isWild(r)&&!r.bp))continue;_d.fromArray(r.p).normalize();const give=natGives(r,0);
    if(!P.some(([f,m,far],i)=>_d.distanceTo(m)*R<far+1.6&&(give||P[i].lot)&&f(_d,r,k)))continue;T[k]=WCL.slim(r);delete state.items[k];removeObj('items',k);n--;ch=1;}
   /* on a big planet, where you aren't just now */for(const[f,m,far]of P)for(const[k,d,r]of WCL.away(m,far+1.6))if(!(k in T)&&f(d,r,k)){T[k]=1;WCL.skip(k);ch=1;}}}
 const pl=k=>T[k]!==1&&!isWild(T[k])?0:1,L=Object.keys(T).sort((a,b)=>pl(a)-pl(b));/* what somebody planted first: it covers the rest */if(L.length){const W=world();for(const k of L){if(state.items[k]){delete T[k];ch=1;continue;}const r=T[k]===1?WCL.rec(k):T[k];if(!r||!ITEM_BY[r.type]){delete T[k];ch=1;continue;}_d.fromArray(r.p).normalize();if(covered(W,_d,r,k))continue;
   delete T[k];ch=1;const q=WCL.give(k,r);if(q){state.items[k]=q;addObj('items',k,q);n++;if(free(q)){const s=spot(k,q);if(s)W.S.push(s);}}}}
 if(ch){if(Object.keys(T).length)state.tuck=T;else delete state.tuck;WCL.wet=1;count(n);}return n;};
/* a world that comes, and each step of building */
{const e0=enterWorld;enterWorld=function(){const r=e0.apply(this,arguments);try{look();}catch(e){console.error('nature aside',e);}return r;};}
{const s0=snapState;snapState=function(){if(NTA.st!==state)try{look();}catch(e){console.error('nature aside',e);}return s0.apply(this,arguments);};}
{const c0=commit;commit=function(){try{natAside();}catch(e){console.error('natAside',e);}return c0.apply(this,arguments);};}
}
