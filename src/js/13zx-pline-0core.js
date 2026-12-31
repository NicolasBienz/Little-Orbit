/* ---------- power lines: the lines themselves and the networks they make ----------
   The user's wish (31 Dec): lines carry energy from generators, windmills and so on to the lots, in five styles. Only on the player's own planets (PLINE.own: home, nhome); everywhere else electricity is as before.
   · Rule: what makes, keeps or uses energy belongs to the lot it stands on; in the open to the lot whose edge is within NEAR metres, else it's alone. Lines join lots, things in the open and each other to networks. powerAt(rec) (12v5) counts one
     network, powerList() and energyHour() still the whole planet. PLINE.at(rec) → {have, need, L, bat, N}: a network is worked out by running powerList over its own things only (net), so whatever adds to powerList later counts here too.
   · Saved: state.plines[key] = {s: style, a, b: its ends, n: [[x,y,z, 1 = set by hand], ...] its poles from a to b (unit vectors), pd: ₵ paid, fr: 1 = a present from the game}. From one record alone that line can be drawn: PLINE.redo(key) draws it, draws it anew or
     takes it away (after the record is gone); PLINE.redo() looks at all of them. An end: {k, p: where, y: metres over R, f: the way it looks} and
       k 'l' a lot (l its id): w = the wall it hangs on, or q = [side, metres along] a post outside its edge · k 'i' a thing in the open (i = rec.plid, a name it's given, so it's found again wherever it's moved) · k 'p' a pole of another line (l its key, s its style)
       null: it ends at its own last pole (what's left when a part or the other line was taken away).
   · state.plv = 1: this planet has had its present: free underground lines between all makers and all lots that used energy before there were lines (gift).
   · PLINE.plan({s, a, b, c}) → {ok, why, rec, len, cost}: the way round lots, poles at even distances but never in water, on a lot, a path or a thing. PLINE.settle() before every commit: ends come along with what was moved, poles step aside, what can't reach is taken down and paid back.
   Looks: -1looks, -2birds. Laying, choosing, panels, map: -3tool. Tests: tools/pline/. ---------- */
var PLINE={v:0,ch:0,NEAR:3,S:{
  m:{id:'plmess',n:'Messy cables',p:4,base:0,max:30,span:9,h:3.35,top:4.6,sag:.62,r:.17},
  w:{id:'plwood',n:'Wooden poles',p:6,base:0,max:50,span:12,h:4.3,top:5.2,sag:.55,r:.16},
  c:{id:'plclean',n:'Clean cables',p:9,base:0,max:75,span:15,h:5.0,top:5.7,sag:.30,r:.11},
  u:{id:'plunder',n:'Underground cable',p:18,base:0,max:90,span:9,h:0,top:.3,sag:0,r:.2},
  t:{id:'pltower',n:'Power towers',p:3,base:400,max:Infinity,span:34,h:6.1,top:10,sag:1.7,r:.95}}};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=PLINE.S,_a=V(),_b=V(),r5=v=>Math.round(v*1e5)/1e5,arr=d=>[r5(d.x),r5(d.y),r5(d.z)],vec=p=>V(p[0],p[1],p[2]).normalize(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const own=PLINE.own=()=>{if(!state||!state.items)return false;if(state.friend)return COB.on;/* a guest who may build there (13zy-co-8build) */const w=here();return w==='home'||w==='nhome';};
/* where lines stand and count: at a friend's too (13zy-co-3visit), but there nobody lays, moves or pays */const see=PLINE.see=()=>own()||!!state&&state.visit==='friend';
const all=PLINE.all=()=>state&&state.plines||{};
/* towers are smaller on a tiny planet */PLINE.k=s=>s==='t'?cl(R/34,.62,1):1;
/* ================= who has to do with electricity ================= */
const isE=r=>!r.bp&&!(r.lot&&state.lots[r.lot]?.npc)&&enUnits(r.type)!==0,makes=PLINE.makes=r=>enUnits(r.type)>0;
const things=()=>{const o=[];for(const k in state.items){const r=state.items[k];if(ITEM_BY[r.type]&&isE(r))o.push([k,r]);}return o;};
const nearLot=PLINE.nearLot=(p,ex=0)=>{const d=vec(p);let b='',bd=1e9;for(const[id,F]of LF){if(!insideLot(F,d,PLINE.NEAR+ex))continue;const q=lotLocal(F,d);if(!q)continue;const g=Math.hypot(Math.max(0,Math.abs(q.X)-F.w*T/2),Math.max(0,Math.abs(q.Z)-F.h*T/2));if(g<bd){bd=g;b=id;}}return b;};
const byId=PLINE.byId=id=>{for(const k in state.items)if(state.items[k].plid===id)return k;return'';};
const nameIt=k=>{const r=state.items[k];if(!r.plid)r.plid='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);return r.plid;};
/* ================= networks ================= */
let NT=null;PLINE.stale=()=>{NT=null;};
const nets=PLINE.nets=()=>{if(NT&&NT.st===state&&NT.i===ITMV&&NT.v===PLINE.v&&NT.d===DMV&&NT.lf===LF.size)return NT;
  const U=new Map(),find=a=>{let r=a;while(U.has(r)&&U.get(r)!==r)r=U.get(r);if(!U.has(a))U.set(a,a);U.set(a,r);return r;},join=(a,b)=>{const x=find(a),y=find(b);if(x!==y)U.set(x,y);},E=things(),of=new Map(),id={};
  for(const[k,r]of E){if(r.plid)id[r.plid]=k;let n=r.lot?'L:'+r.lot:'';if(!n&&r.p){const l=nearLot(r.p,(RAD[r.type]||.4)*.5);n=l?'L:'+l:'I:'+k;}of.set(k,n);find(n);}
  const L=all();for(const k in L)for(const e of[L[k].a,L[k].b]){find('P:'+k);if(!e)continue;const n=e.k==='l'?'L:'+e.l:e.k==='p'?L[e.l]&&'P:'+e.l:id[e.i]&&of.get(id[e.i]);if(n)join('P:'+k,n);}
  const N=new Map();for(const n of U.keys()){const r=find(n);let q=N.get(r);if(!q)N.set(r,q={id:r,items:{},K:[],lots:[],lines:[],P:null,t:-1e9});if(n[0]==='L')q.lots.push(n.slice(2));else if(n[0]==='P')q.lines.push(n.slice(2));}
  for(const[k,r]of E){const q=N.get(find(of.get(k)));q.items[k]=r;q.K.push(k);}
  return NT={st:state,i:ITMV,v:PLINE.v,d:DMV,lf:LF.size,N,find:n=>U.has(n)?N.get(find(n)):null,of};};
const none={items:{},K:[],lots:[],lines:[],P:{have:0,need:0,L:[],bat:0}};
/* run something as if only this network's things were on the planet */
const only=(N,f)=>{const st=state,I=st.items,e=ITX.elc,Q=roofLots;/* no roof is in a network, but it keeps the sun off a panel all the same */Q();Q.t=performance.now();st.items=Q.it=N.items;try{return f();}finally{st.items=Q.it=I;ITX.elc=e;}};
const power=PLINE.power=N=>{if(N===none)return none.P;const t=performance.now();if(!N.P||!(t-N.t<200&&t>=N.t)){N.t=t;N.P=only(N,()=>powerList());N.P.net=N;}return N.P;};
const netOf=PLINE.netOf=r=>{const Q=nets();if(r.lot)return Q.find('L:'+r.lot)||none;for(const[k,n]of Q.of)if(state.items[k]===r)return Q.find(n)||none;return none;};
PLINE.at=r=>power(netOf(r));PLINE.lotNet=l=>nets().find('L:'+l)||none;PLINE.lineNet=k=>nets().find('P:'+k)||none;
{const p0=powerAt;powerAt=function(rec){if(!rec||!see()||!state.plv/* its present is still to come: as before */||rec.lot&&state.lots[rec.lot]?.npc)return p0(rec);const P=PLINE.at(rec),x=P.L.find(q=>q[0]===rec),on=!!x&&x[2]<=P.have,o={on,have:P.have,need:P.need,net:1};if(!on&&x&&!P.have&&powerList().have>0)o.why='line';return o;};
 const t0=powerTxt;powerTxt=function(P,t){return P.why==='line'?'No energy · this lot has no power line':P.net&&!P.on&&P.have?`Not enough energy (needs ${enH(P.need)} an hour, there is ${enH(P.have)})`:t0(P,t);};
 const u0=enUsed;enUsed=function(P){return P&&P.net?`${enH(P.need)} of ${enH(P.have)} used on this network`:u0(P);};
 queueMicrotask(()=>{const s0=ELC.slow;ELC.slow=function(dt){if(!see())return s0(dt);for(const N of nets().N.values())if(N.K.some(k=>state.items[k]?.type==='fbatt'))only(N,()=>s0(dt));};});}
/* ================= what is in the way ================= */
const dst=(a,b)=>a.distanceTo(b)*R,arc=(a,b)=>a.angleTo(b)*R;
/* once per question: the lots, the things in the open, the other lines' poles */
const world=PLINE.world=(skip,plain,B)=>{/* B: one from just before, only the poles are looked at anew */const W=B?{F:B.F,O:B.O,P:[]}:{F:[...LF].map(([id,F])=>({id,F,r:Math.hypot(F.w,F.h)*T/2+1.6})),O:[],P:[]};
  if(!B)for(const k in state.items){const r=state.items[k];if(r.lot||r.y||!r.p||WEEDS.has(r.type)||ITEM_BY[r.type]?.over||r.type==='pine'&&!plain&&isWild(r)&&W.O.length>4000)continue;const z=r.type==='wreck';W.O.push([vec(r.p),z?2:/* a rocket's legs reach 1.46 m */BR[r.type]?BR[r.type][0]/2:radRec(r),k,z]);}
  const L=all();for(const k in L)if(k!==skip){for(const n of L[k].n)W.P.push(vec(n));for(const e of[L[k].a,L[k].b])if(e&&e.k!=='p')W.P.push(vec(e.p));}return W;};
const nearTo=(W,m,r)=>({F:W.F.filter(q=>dst(q.F.c,m)<q.r+r),O:W.O.filter(q=>dst(q[0],m)<q[1]+r+1),P:W.P.filter(q=>dst(q,m)<r+1)});
/* '' or what keeps a pole from standing at d */
const _y=V();const why=(W,d,s,o={})=>{const r=s==='t'?S.t.r*PLINE.k('t'):S[s].r;if(waterDist(d)<r+.3)return'water';for(const q of W.F)if(dst(q.F.c,d)<q.r+r+1&&insideLot(q.F,d,r+.22))return'lot';for(const q of W.O)if(dst(q[0],d)<q[1]*.9+r+(q[3]&&s==='t'?.35:0)/* a tower's corners */&&q[2]!==o.no)return'thing';for(const p of W.P)if(dst(p,d)<r+.5)return'pole';
  /* the floors that join two lots (10) */if(fillShapes.size){const[e,f]=basisAt(d);for(const[x,y]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(fillSurfaces(_y.copy(d).addScaledVector(e,x*(r+.25)/R).addScaledVector(f,y*(r+.25)/R).normalize()).length)return'lot';}
  if(!o.road){const p=pathAtDir(d);if(p&&p.D>-r)return'path';}return'';};
PLINE.why=(d,s,skip)=>why(nearTo(world(skip),d,3),d,s);
/* ---- how far apart poles may stand: the planet is round, a wire is straight ---- */
const lim=(s,c,g=S[s].sag)=>{const h=S[s].h*PLINE.k(s);return 2*R*Math.acos(cl((R+c+g*PLINE.k(s))/(R+h),0,1));};
const spanOf=PLINE.span=s=>s==='u'?S.u.span:Math.max(3.4,Math.min(S[s].span*(s==='t'?PLINE.k('t'):1),lim(s,2.0,S[s].sag*.7))),longOf=s=>s==='u'?1e9:Math.max(spanOf(s)*1.25,Math.min(spanOf(s)*2.4,lim(s,.75,S[s].sag)));
/* ================= the ends ================= */
const SID=['px','nx','pz','nz'],HALF=(F,s)=>(s[1]==='x'?F.h:F.w)*T/2,OUTN=(F,s)=>V().copy(s[1]==='x'?F.ex:F.ez).multiplyScalar(s[0]==='p'?1:-1);
const edgeAt_=(F,s,u,o)=>{const g=s[0]==='p',x=s[1]==='x';return lp(F,x?(g?F.w+o/T:-o/T):F.w/2+u/T,x?F.h/2+u/T:(g?F.h+o/T:-o/T),0).normalize();};
const doorDirs=l=>{const o=[];for(const k in state.doors){const w=state.walls[k];if(w&&w.lot===l&&!(w.l>0)){const D=doorInfo(k);if(D)o.push(D.dir.clone().normalize());}}return o;};
const flat=(f,d)=>f.addScaledVector(d,-f.dot(d)).normalize(),OUT={u:.42,x:.40};
/* a post (or an underground cable's cabinet) outside the lot's edge, as near as can be to where the line goes */
const post=(l,to,W,s,q)=>{const F=LF.get(l);if(!F)return null;const o=s==='u'?OUT.u:OUT.x,mk=(sd,u)=>{const d=edgeAt_(F,sd,u,o);return{k:'l',l,q:[sd,Math.round(u*100)/100],p:arr(d),y:0,f:arr(flat(OUTN(F,sd),d))};};if(q){const H=HALF(F,q[0])-.25;return Math.abs(q[1])<=H+.3?mk(q[0],cl(q[1],-H,H)):null;}
  const D=doorDirs(l),C=[],X=nearTo(W,F.c,Math.hypot(F.w,F.h)*T/2+3);for(const sd of SID){const H=HALF(F,sd)-.25;for(let u=-H;u<=H+.01;u+=.4){const d=edgeAt_(F,sd,u,o);let c=arc(d,to);for(const e of D)if(dst(e,d)<2.4)c+=6;C.push([c,sd,u,d]);}}
  C.sort((a,b)=>a[0]-b[0]);for(const[,sd,u,d]of C){if(waterDist(d)<.3||X.F.some(z=>z.id!==l&&insideLot(z.F,d,.25))||X.O.some(z=>dst(z[0],d)<z[1]*.9+.22)||X.P.some(z=>dst(z,d)<.45))continue;const p=pathAtDir(d);if(p&&p.D>-.1)continue;return mk(sd,u);}return null;};
/* the outside of a wall on the ground floor: a meter box with a mast */
const onWall=(k,to)=>{const w=state.walls[k],F=w&&LF.get(w.lot);if(!F||w.bp||w.l>0||w.h||w.d===4||isFence(w)||doorsOn(k)||winHoles(w).length||wallLen(w)*T<.8)return null;const m=wallP(w,.5),N=WALL_N[w.d||0],n=Math.hypot(N[0],N[1])||1,fl=(i,j)=>!!state.floors[fk(w.lot,Math.floor(i),Math.floor(j),0)],inn=(i,j)=>i>0&&j>0&&i<F.w&&j<F.h;let best=null;
  for(const g of[1,-1]){const x=N[0]/n*g,z=N[1]/n*g;if(fl(m[0]+x*.4,m[1]+z*.4)||!fl(m[0]-x*.4,m[1]-z*.4))continue;let ok=1;for(let t=.4;t<16;t+=.5){const i=m[0]+x*t,j=m[1]+z*t;if(!inn(i,j))break;if(fl(i,j)){ok=0;break;}}if(!ok)continue;
    const c=lp(F,m[0]+x*.17/T,m[1]+z*.17/T,0),d=c.clone().normalize(),f=flat(V().copy(F.ex).multiplyScalar(x).addScaledVector(F.ez,z),d),aim_=to?flat(to.clone().sub(d),d).dot(f):1,cost=(to?arc(d,to):0)+(aim_<.15?(0.15-aim_)*14:0);if(!best||cost<best.cost)best={cost,e:{k:'l',l:w.lot,w:k,p:arr(d),y:r5(c.length()-R),f:arr(f)}};}return best;};
const meter=(l,to,W,s)=>{if(s!=='u'){let b=null;const st=Object.keys(state.items).map(k=>state.items[k]).filter(r=>r.lot===l&&!(r.l>0)&&!ITEM_BY[r.type]?.wall);for(const k in state.walls){if(state.walls[k].lot!==l)continue;const q=onWall(k,to);if(!q)continue;const L=lotLocal(LF.get(l),vec(q.e.p)),F=LF.get(l);for(const r of st){const c=itemC(r);if(Math.hypot((c[0]-F.w/2)*T-L.X,(c[1]-F.h/2)*T-L.Z)<.75)q.cost+=4;}if(!b||q.cost<b.cost)b=q;}if(b)return b.e;}return post(l,to,W,s);};
/* beside a thing in the open, on the side the line goes to */
const beside=(k,to,W,s)=>{const r=state.items[k];if(!r||!r.p||r.lot)return null;const d=vec(r.p),t=flat(to.clone().sub(d),d);if(!(t.lengthSq()>.5))t.copy(basisAt(d)[0]);const rr=radRec(r)+.42,x=V().crossVectors(d,t),X=nearTo(W,d,rr+2);for(const a of[0,.35,-.35,.75,-.75,1.2,-1.2,1.8,-1.8,2.5,-2.5,3.14])for(const e of[0,.5]){const f=t.clone().multiplyScalar(Math.cos(a)).addScaledVector(x,Math.sin(a)),p=d.clone().addScaledVector(f,(rr+e)/R).normalize();
    if(waterDist(p)<.35||X.F.some(z=>insideLot(z.F,p,.3))||X.O.some(z=>z[2]!==k&&dst(z[0],p)<z[1]*.9+.22)||X.P.some(z=>dst(z,p)<.45))continue;return{k:'i',i:r.plid||'?'+k,p:arr(p),y:0,f:arr(flat(f,p)),m:arr(d),r:r5(radRec(r))};}return null;};
/* no free place for an underground cable's cabinet anywhere round it (a lot with others close on all four sides): it stands there all the same. A cable under the ground gets everywhere, nothing goes dark */
const tight=(o,to)=>{if(o.k==='l'){const F=LF.get(o.l);let b=null,m=1e9;for(const s of SID){const d=edgeAt_(F,s,0,OUT.u),c=arc(d,to);if(c<m){m=c;b={k:'l',l:o.l,q:[s,0],p:arr(d),y:0,f:arr(flat(OUTN(F,s),d))};}}return b;}const r=state.items[o.key],d=vec(r.p),f=flat(to.clone().sub(d),d);return{k:'i',i:r.plid||'?'+o.key,p:arr(d.clone().addScaledVector(f,(radRec(r)+.4)/R).normalize()),y:0,f:arr(f),m:arr(d),r:r5(radRec(r))};};
/* what a line starts or ends at: {k:'l', l} · {k:'i', key} · {k:'p', l, p} · {k:'g', p: a direction} open ground */
const end=(o,to,W,s)=>o.k==='l'?LF.has(o.l)?meter(o.l,to,W,s)||(s==='u'?tight(o,to):null):null:o.k==='i'?beside(o.key,to,W,s):o.k==='p'?poleOf(o.l,o.p):null;
const at=PLINE.poleAt=(r,p)=>{const d=vec(p);let b=-1,bd=1e9;r.n.forEach((n,i)=>{const q=vec(n).distanceTo(d);if(q<bd){bd=q;b=i;}});return b;};
/* the way a pole looks: along its line */
const facing=PLINE.facing=(r,i)=>{const L=PLINE.pts(r),j=i+(r.a?1:0),d=L[j].clone(),a=L[Math.max(0,j-1)],b=L[Math.min(L.length-1,j+1)],u=V().subVectors(d,a),w=V().subVectors(b,d);for(const q of[u,w]){q.addScaledVector(d,-q.dot(d));if(q.lengthSq()>1e-12)q.normalize();}u.add(w);return u.lengthSq()>1e-6?u.normalize():basisAt(d)[0].clone();};
const poleOf=(l,p)=>{const r=all()[l];if(!r)return null;const i=at(r,p);if(i<0)return null;return{k:'p',l,s:r.s,p:r.n[i].slice(0,3),y:0,f:arr(facing(r,i))};};
/* all its points from a to b, as unit vectors */PLINE.pts=r=>[...(r.a?[vec(r.a.p)]:[]),...r.n.map(vec),...(r.b?[vec(r.b.p)]:[])];
/* everything of its lines that stands, for who needs a free place (a landing rocket): poles and the boxes at the ends */PLINE.stands=st=>{const o=PLINE.poles(st);for(const k in st.plines||{})for(const e of[st.plines[k].a,st.plines[k].b])if(e&&e.k!=='p')o.push(vec(e.p));return o;};
/* the poles of any planet's record */PLINE.poles=st=>{const o=[];for(const k in st.plines||{})if(st.plines[k].s!=='u')for(const n of st.plines[k].n)o.push(vec(n));return o;};
const lenOf=PLINE.len=r=>{const P=PLINE.pts(r);let l=0;for(let i=1;i<P.length;i++)l+=arc(P[i-1],P[i]);return l;};
const costOf=PLINE.cost=(s,len)=>S[s].base+Math.ceil(len)*S[s].p;
/* ================= the way ================= */
const lerp=(a,b,t)=>{const w=a.angleTo(b);if(w<1e-6)return a.clone();const s=Math.sin(w);return a.clone().multiplyScalar(Math.sin((1-t)*w)/s).addScaledVector(b,Math.sin(t*w)/s).normalize();};
const clear=(W,a,b,m)=>{const L=arc(a,b),n=Math.max(1,Math.ceil(L/.6)),mid=lerp(a,b,.5),F=W.F.filter(q=>dst(q.F.c,mid)<q.r+L/2+1);if(!F.length)return true;for(let i=0;i<=n;i++){const d=lerp(a,b,i/n);for(const q of F)if(dst(q.F.c,d)<q.r+1&&insideLot(q.F,d,m))return false;}return true;};
/* round the lots: the shortest way over their corners */
const round=(W,a,b)=>{if(clear(W,a,b,.3))return[a,b];const L=arc(a,b),mid=lerp(a,b,.5),N=[a,b];for(const q of W.F){if(dst(q.F.c,mid)>L*.8+q.r+8)continue;const F=q.F,o=1.05/T;for(const[i,j]of[[-o,-o],[F.w+o,-o],[F.w+o,F.h+o],[-o,F.h+o]]){const d=lp(F,i,j,0).normalize();if(!W.F.some(z=>insideLot(z.F,d,.5))&&waterDist(d)>.4)N.push(d);}}
  const n=N.length,D=Array(n).fill(1e9),from=Array(n).fill(-1),done=new Set();D[0]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<n;i++)if(!done.has(i)&&D[i]+arc(N[i],b)<m){m=D[i]+arc(N[i],b);u=i;}if(u<0)return null;if(u===1)break;done.add(u);const Q=[];for(let i=1;i<n;i++)if(!done.has(i)){const c=D[u]+arc(N[u],N[i])+.4;if(c<D[i])Q.push([i,c]);}for(const[i,c]of Q)if(clear(W,N[u],N[i],.3)){D[i]=c;from[i]=u;}}
  const P=[];for(let i=1;i>=0;i=from[i]){P.unshift(N[i]);if(i===0)break;}return P;};
const SIDE=[0,.45,-.45,.9,-.9,1.5,-1.5,2.2,-2.2];
/* poles between a and b, both already there: the cheapest row over the free places every half metre (null: impossible) */
const row=(W,a,b,s,road)=>{const L=arc(a,b),sp=spanOf(s),lg=longOf(s);if(L<=sp*1.04)return[];const n=Math.ceil(L/.5),X=nearTo(W,lerp(a,b,.5),L/2+3),Q=[{t:0,d:a,c:0,f:-1}];const ax=V().crossVectors(a,b).normalize();
  for(let i=1;i<n;i++){const t=i/n,d=lerp(a,b,t);if(t*L<1.2||(1-t)*L<1.2)continue;for(const o of SIDE){const q=o?d.clone().addScaledVector(ax,o/R).normalize():d;if(why(X,q,s,{road}))continue;Q.push({t:t*L,d:q,o:Math.abs(o),c:1e9,f:-1});break;}}
  Q.push({t:L,d:b,o:0,c:1e9,f:-1});for(let i=1;i<Q.length;i++)for(let j=i-1;j>=0;j--){const l=Q[i].t-Q[j].t;if(l>lg)break;const u=l/sp,c=Q[j].c+1+u*u*u*u*.7+(u>1.02?(u-1)*9:0)+(Q[i].o||0)*.35;if(c<Q[i].c){Q[i].c=c;Q[i].f=j;}}
  const e=Q[Q.length-1];if(e.f<0)return null;const P=[];for(let i=e.f;i>0;i=Q[i].f)P.unshift(Q[i].d);return P;};
/* a must-stand place that's taken: the nearest free one */
const step=(W,d,s,o)=>{const X=nearTo(W,d,6);if(!why(X,d,s,o))return d;const[e,f]=basisAt(d);for(let r=.4;r<=2.8;r+=.4)for(let i=0;i<12;i++){const a=i*Math.PI/6,q=d.clone().addScaledVector(e,Math.cos(a)*r/R).addScaledVector(f,Math.sin(a)*r/R).normalize();if(!why(X,q,s,o))return q;}return null;};
/* where a line leaves the lot whose wall it hangs on */
const door=(e)=>{if(!e||e.k!=='l'||!e.w)return null;const F=LF.get(e.l),d=vec(e.p),f=V(...e.f);for(let m=.4;m<40;m+=.4){const q=d.clone().addScaledVector(f,m/R).normalize();if(!insideLot(F,q,.85))return q;}return null;};
/* a record whose poles were moved by hand: '' or what's wrong */
PLINE.fit=(r,k)=>{const W=world(k),P=PLINE.pts(r),X=S[r.s];for(const n of r.n){if(!n[3])continue;const w=r.s!=='u'&&why(nearTo(W,vec(n),3),vec(n),r.s);if(w)return SAY[w];}const L=lenOf(r);for(let i=1;i<P.length;i++){if(arc(P[i-1],P[i])>longOf(r.s)+.3)return'Too far for one span';if(r.s!=='u'&&!clear(W,P[i-1],P[i],-.4)&&!(i===1&&r.a||i===P.length-1&&r.b))return SAY.lot;}return L>X.max+.5?`Too long · ${Math.ceil(L)} of ${X.max} m`:'';};
const SAY={water:'Too much water for one span',lot:'No way round that lot',thing:'No room for a pole',pole:'A pole stands there',path:'No pole on a path'};
PLINE.plan=(q,skip,W)=>{const s=q.s,X=S[s];W=W||world(skip);const c=(q.c||[]).map(d=>d.clone()),bg=q.b.k==='g'?q.b.p:null,look=o=>o.k==='g'?o.p:o.k==='l'?LF.get(o.l)?.c:o.k==='i'?state.items[o.key]&&vec(state.items[o.key].p):vec(o.p),A0=look(q.a),B0=look(q.b);if(!A0||!B0)return{ok:false,why:'Nothing to join there'};
  if(q.a.k==='l'&&q.b.k==='l'&&q.a.l===q.b.l||q.a.k==='i'&&q.b.k==='i'&&q.a.key===q.b.key)return{ok:false,why:'Both ends are the same',same:1};
  const a=q.a0||(q.a.k==='g'?null:end(q.a,c[0]||B0,W,s)),ag=q.a.k==='g'?q.a.p:null;if(!a&&!ag)return{ok:false,why:'No free place for the meter'};const last=c.length?c[c.length-1]:a?vec(a.p):ag,b=q.b0||(bg?null:end(q.b,last,W,s));if(!b&&!bg)return{ok:false,why:'No free place for the meter'};
  if(a&&b&&a.k==='p'&&b.k==='p'&&a.l===b.l&&vec(a.p).distanceTo(vec(b.p))*R<.3)return{ok:false,why:'Both ends are the same',same:1};
  /* its own ends are in nobody's way */const P=[];let bad='';const n=[];
  if(s==='u'){const L=[a?vec(a.p):ag,...c,b?vec(b.p):bg];if(!a)n.push(arr(ag));for(const d of c)n.push([...arr(d),1]);if(!b)n.push(arr(bg));for(const d of L)P.push(d);}
  else{const M=[],put=(d,must,hand,own)=>{/* own: from the wall to the edge of its own lot */const z=M[M.length-1];if(z&&dst(z.d,d)<.05)return;M.push({d,must,hand,own});};
    if(a){put(vec(a.p),2);const o=door(a);if(o)put(o,0,0,1);}else put(step(W,ag,s)||ag,1);for(const d of c){const z=step(W,d,s,{road:0});if(!z){bad=bad||SAY[why(W,d,s)]||SAY.thing;put(d,1,1);}else put(z,1,1);}if(b){const o=door(b);if(o)put(o,0);put(vec(b.p),2,0,!!o);}else{const z=step(W,bg,s);if(!z)bad=bad||SAY[why(W,bg,s)]||SAY.thing;put(z||bg,1);}
    const Z=[M[0]];for(let i=1;i<M.length;i++){const w=M[i].own?[M[i-1].d,M[i].d]:round(W,M[i-1].d,M[i].d);if(!w){bad=bad||SAY.lot;Z.push(M[i]);continue;}for(let j=1;j<w.length-1;j++)Z.push({d:w[j],must:0});Z.push(M[i]);}
    /* a turn needs a pole; what goes straight on doesn't */for(let i=1;i<Z.length-1;i++){if(Z[i].must)continue;const u=flat(Z[i].d.clone().sub(Z[i-1].d),Z[i].d),w=flat(Z[i+1].d.clone().sub(Z[i].d),Z[i].d);const l=arc(Z[i-1].d,Z[i+1].d);if(u.dot(w)>.96&&clear(W,Z[i-1].d,Z[i+1].d,.1)||i===1&&a&&a.w&&l<spanOf(s)&&u.dot(w)>.75&&clear({F:W.F.filter(f=>f.id!==a.l)},Z[0].d,Z[2].d,.1)){Z.splice(i,1);i--;}else{const q=step(W,Z[i].d,s);if(!q)bad=bad||SAY.thing;else Z[i].d=q;}}
    P.push(Z[0].d);if(Z[0].must===1)n.push(arr(Z[0].d));for(let i=1;i<Z.length;i++){let r=row(W,Z[i-1].d,Z[i].d,s,0);if(!r)r=row(W,Z[i-1].d,Z[i].d,s,1);if(!r){bad=bad||SAY.water;r=[];}for(const d of r){n.push(arr(d));P.push(d);}P.push(Z[i].d);if(Z[i].must!==2)n.push(Z[i].hand?[...arr(Z[i].d),1]:arr(Z[i].d));}
    /* a short line has one pole of its own all the same */if(!n.length&&!bad&&P.length===2){const X=nearTo(W,P[0],arc(P[0],P[1])+3),ax=V().crossVectors(P[0],P[1]).normalize();one:for(const t of[.5,.4,.6,.3,.7])for(const o of SIDE){const d=lerp(P[0],P[1],t).addScaledVector(ax,o/R).normalize();if(!why(X,d,s)){n.push(arr(d));P.splice(1,0,d);break one;}}}}
  let len=0;for(let i=1;i<P.length;i++)len+=arc(P[i-1],P[i]);const cost=costOf(s,len),rec={s,a,b,n,pd:cost};if(!bad&&len>X.max+.5)bad=`Too long · ${Math.ceil(len)} of ${X.max} m`;if(!bad&&len<1)bad='Too short';
  return{ok:!bad,why:bad,rec,len,cost};};
/* ================= putting them down and taking them away ================= */
let KN=0;const newKey=PLINE.key=()=>{let k;do k='pl'+Date.now().toString(36)+(KN++%1296).toString(36);while(all()[k]);return k;};
const tidy=e=>{if(e&&e.k==='i'&&e.i[0]==='?'){const k=e.i.slice(1);if(state.items[k])e.i=nameIt(k);}return e;};
/* a new line (no undo step, no money: the caller's) */
PLINE.put=(rec,k)=>{if(!state.plines)state.plines={};k=k||newKey();tidy(rec.a);tidy(rec.b);if(rec.n.length)weeds(rec);state.plines[k]=rec;PLINE.redo(k);return k;};
const weeds=r=>{if(r.s==='u')return;for(const k in state.items){const it=state.items[k];if(it.lot||!WEEDS.has(it.type)||!it.p)continue;const d=vec(it.p);if(r.n.some(n=>dst(vec(n),d)<.45)){delete state.items[k];removeObj('items',k);}}};
/* lines that hung on this one's poles stand on their own from now on. keep(p) → the line key that still has this pole, or '' */
const orphans=(k,keep)=>{const L=all();for(const q in L){const r=L[q];for(const e of['a','b']){const x=r[e];if(!x||x.k!=='p'||x.l!==k)continue;const to=keep&&keep(x.p);const n={...r};if(to)n[e]={...x,l:to};else{n[e]=null;n.n=e==='a'?[x.p.slice(0,3),...r.n]:[...r.n,x.p.slice(0,3)];}L[q]=n;PLINE.redo(q);}}};
/* takes a line down → what is paid back */
PLINE.take=k=>{const r=all()[k];if(!r)return 0;delete state.plines[k];orphans(k);PLINE.redo(k);if(!Object.keys(state.plines).length)delete state.plines;return r.fr?0:r.pd||0;};
/* cut between its points: i = the section (from point i to i+1). Returns the keys [before, the section, after], any may be '' */
PLINE.cut=(k,i)=>{const r=all()[k],P=PLINE.pts(r),n=P.length-1,A=r.a?1:0,L=[];for(let j=0;j<n;j++)L.push(arc(P[j],P[j+1]));const sum=L.reduce((a,b)=>a+b,0)||1,part=(a,b)=>L.slice(a,b).reduce((x,y)=>x+y,0)/sum,node=j=>r.n[j-A];if(n<=1)return['',k,''];
  const mk=(a,b)=>({s:r.s,a:a===0?r.a:null,b:b===n?r.b:null,n:r.n.slice(Math.max(0,a-A),Math.min(r.n.length,b-A+1)),pd:Math.floor((r.pd||0)*part(a,b)),...(r.fr?{fr:1}:{})});
  const K=['',k,''],R3=[i>0?mk(0,i):null,mk(i,i+1),i<n-1?mk(i+1,n):null];if(R3[0])K[0]=newKey();if(R3[2])K[2]=newKey();const L_=state.plines;
  /* the part in the middle hangs on the poles of the others */if(R3[0]){const p=node(i);R3[1].a={k:'p',l:K[0],s:r.s,p:p.slice(0,3),y:0,f:arr(facing(r,i-A))};R3[1].n=R3[1].n.filter(z=>z!==p);}if(R3[2]){const p=node(i+1);R3[1].b={k:'p',l:K[2],s:r.s,p:p.slice(0,3),y:0,f:arr(facing(r,i+1-A))};R3[1].n=R3[1].n.filter(z=>z!==p);}
  R3.forEach((x,j)=>{if(x)L_[K[j]]=x;});const has=(p,x)=>x&&x.n.some(z=>vec(z).distanceTo(vec(p))<1e-5);orphans(k,p=>has(p,R3[0])?K[0]:has(p,R3[2])?K[2]:has(p,R3[1])?k:'');for(const q of K)if(q)PLINE.redo(q);return K;};
/* a line that has lost both ends' reason: one pole with nothing on it */
const stub=r=>r.n.length+(r.a?1:0)+(r.b?1:0)<2;
/* ================= after something was built, moved or taken away ================= */
const same=(a,b)=>!!a&&!!b&&vec(a.p).distanceTo(vec(b.p))*R<.012&&Math.abs((a.y||0)-(b.y||0))<.012&&a.f[0]*b.f[0]+a.f[1]*b.f[1]+a.f[2]*b.f[2]>.9995;
/* an end where it should be now: the same object = nothing has changed, null = what it stood at is gone */
const now=(e,r,W,to)=>{if(!e)return e;if(e.k==='l'){if(!LF.has(e.l))return null;if(e.w){const q=onWall(e.w);if(q){const z=q.e;return same(z,e)?e:z;}}else{const z=post(e.l,to,W,r.s,e.q);if(z){const t=same(z,e)?e:z;return blocked(z,e.l,W)?meter(e.l,to,W,r.s)||(r.s==='u'?t:null):t;}}const q=meter(e.l,to,W,r.s)||(r.s==='u'?tight({k:'l',l:e.l},to):null);return same(q,e)?e:q;}
  if(e.k==='i'){const k=byId(e.i),it=k&&state.items[k];if(!it||!ITEM_BY[it.type])return null;if(it.lot)return{lot:it.lot};if(!it.p)return null;const st=dst(vec(it.p),vec(e.m))<.012;return st&&!blocked(e,'',W,k)?e:beside(k,to,W,r.s)||(r.s==='u'?st?e:tight({k:'i',key:k},to):null);}
  const o=poleOf(e.l,e.p);if(!o)return null;return same(o,e)&&o.s===e.s?e:o;};
const blocked=(e,l,W,k)=>{const d=vec(e.p);return waterDist(d)<.2||W.F.some(z=>z.id!==l&&insideLot(z.F,d,.1))||W.O.some(z=>z[2]!==k&&dst(z[0],d)<z[1]*.8);};
const busy=()=>!!moving||typeof PULL!=='undefined'&&!!PULL.on||!!drag&&/^(lotmove|resize|pline)$/.test(drag.type);
PLINE.settle=()=>{if(!own())return;if(!state.plv&&!gift())return;const L=all(),K=Object.keys(L);if(!K.length||busy())return;let back=0,down=0;
  /* two things with one name (an old copy): the one at the line's end keeps it */
  const B=world('');for(let turn=0;turn<3;turn++){let ch=0;for(const k of Object.keys(all())){const r=all()[k];if(!r)continue;const W=world(k,0,B),P=PLINE.pts(r),fix=(e,o,j)=>now(e,r,W,P[j]||P[0]);let a=r.a&&fix(r.a,r,1),b=r.b&&fix(r.b,r,P.length-2);
      const drop=()=>{back+=PLINE.take(k);down++;ch=1;};if(r.a&&!a||r.b&&!b||stub(r)){drop();continue;}
      const X=nearTo(W,P[0].clone().add(P[P.length-1]).normalize(),lenOf(r)/2+6),ok=a===r.a&&b===r.b,hit=r.s!=='u'&&r.n.some(n=>{const w=why(X,vec(n),r.s);return w&&w!=='pole'&&w!=='path'&&(w!=='thing'||real(X,vec(n),S[r.s].r));});if(ok&&!hit)continue;
      /* a thing that now stands on a lot: the line ends at that lot */const spec=(e,x)=>!x?{k:'g',p:vec(r.n[x===a&&e==='a'?0:r.n.length-1])}:x.lot?{k:'l',l:x.lot}:x.k==='l'?{k:'l',l:x.l}:x.k==='i'?{k:'i',key:byId(x.i)}:{k:'p',l:x.l,p:x.p};
      const q={s:r.s,a:r.a?spec('a',a):{k:'g',p:vec(r.n[0])},b:r.b?spec('b',b):{k:'g',p:vec(r.n[r.n.length-1])},c:r.n.filter(n=>n[3]).map(vec)};if(a&&!a.lot&&r.a)q.a0=a;if(b&&!b.lot&&r.b)q.b0=b;
      let p=PLINE.plan(q,k,W);if(!p.ok&&q.c.length)p=PLINE.plan({...q,c:[],a0:0,b0:0},k,W);if(!p.ok&&!(r.fr&&/^Too long/.test(p.why))){drop();continue;}const n={...p.rec,pd:r.pd||0};if(r.fr)n.fr=1;tidy(n.a);tidy(n.b);L[k]=n;weeds(n);PLINE.redo(k);ch=1;}if(!ch)break;}
  if(down){if(back)crTake(-back);const t=`${down===1?'Power line':down+' power lines'} taken down${back&&!CREATIVE?` · +₵${fmt(back)}`:''}`;setTimeout(()=>toast(t),700);}};
const real=(X,d,r)=>X.O.some(q=>dst(q[0],d)<q[1]*.75+r*.6&&!isWild(state.items[q[2]]||{}));
{const c0=commit;commit=function(){try{PLINE.settle();}catch(e){console.error('power lines',e);}PLINE.stale();const r=c0.apply(this,arguments);try{PLINE.redo();woods();}catch(e){console.error('power lines',e);}return r;};
 /* where a pole has come or gone since the last look, the wild things round it are worked out again (12p5: nothing wild stands in a pole) */
 let WP=null;const woods=()=>{if(!see()||!state.wild)return;const M=new Map();for(const p of PLINE.stands(state))M.set(p.x+','+p.y+','+p.z,p);const o=WP;WP={st:state,M};if(!o||o.st!==state)return;const D=[];for(const[k,d]of M)if(!o.M.has(k))D.push(d);for(const[k,d]of o.M)if(!M.has(k))D.push(d);if(D.length)WCL.round(D,1.5);};
 const r0=rebuild;let wt=0;/* the last one of a start runs a moment before the game stands */const late=()=>{if($('boot'))setTimeout(late,30);else{wt=0;PLINE.redo();}};rebuild=function(){const r=r0.apply(this,arguments);try{if(!$('boot'))PLINE.redo();else if(!wt){wt=1;late();}}catch(e){console.error('power lines',e);}return r;};}
/* ================= the present for planets from before ================= everything that made or used energy was joined: now by free underground lines, the shortest that do */
const gift=PLINE.gift=()=>{if(!own()||state.plv||intro&&!state.items||!LF.size&&Object.keys(state.lots||{}).length||window.modelsPending>0&&!state.grid)return false;const E=things(),N=new Map();state.plv=1;if(!E.some(([,r])=>makes(r))||!E.some(([,r])=>!makes(r)||r.type==='fbatt'))return true;
  for(const[k,r]of E){const l=r.lot||(r.p?nearLot(r.p,(RAD[r.type]||.4)*.5):'');if(l){if(LF.has(l))N.set('L'+l,{k:'l',l,d:LF.get(l).c});}else if(r.p)N.set('I'+k,{k:'i',key:k,d:vec(r.p)});}
  const Q=[...N.values()];if(Q.length<2)return true;const In=[Q.shift()];while(Q.length){let b=null;for(const x of In)Q.forEach((y,i)=>{const l=arc(x.d,y.d);if(!b||l<b.l)b={l,x,y,i};});Q.splice(b.i,1);In.push(b.y);let p=PLINE.plan({s:'u',a:b.x,b:b.y});if(!p.rec)p=bare(b.x,b.y);if(p.rec){const r=p.rec;r.pd=0;r.fr=1;PLINE.put(r);}}
  PLINE.gave=In.length-1;return true;};
const bare=(x,y)=>({rec:{s:'u',a:tight(x,y.d),b:tight(y,x.d),n:[]}});
COPY_NO.push('plid');
}
