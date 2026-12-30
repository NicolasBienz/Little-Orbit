/* ---------- a hotel, restaurant, zoo or theme park needs its big sign (13n5fc) ----------
   The user's rule (27 Dec): a big sign, in a style the player chooses (13zx-signs*: bsg_hotel, bsg_hotelw on a wall ...), that one can see from the front or the sides. And a zoo or a theme park needs a big lot (BSGN.MIN tiles both ways).
   BSGN.see*(G, ent, kind) → {ok, t what's wrong (for the panel), k the sign}: ent = {to [x, z, l] where the visitors go, from [x, z, 0] where they come from} on the grid G (13n5f). The front = the side the way in is on: the door of the building that has the till in it, or without a building (and always for a zoo or a park) the edge of the lot where they come in.
     Right: outside, not on the wall or the ground behind, and not hidden: from 15 places on the ground in front of the lot and along its sides at least 2 see its middle or its top past the walls (true heights; fences don't hide) and the roofs (the real shapes).
   Added to K.survey and K.parts of hotel, zoo and park here; the restaurant's own list asks BSGN.rest (13n5f) and row 'Sign' (13n5f0).
   Saved in the business's record (bzSave / rslSave): sg 1 = it has had a sign (or the gift). A business that was open before there were signs gets one, once, for nothing: BSGN.gift, the first style at the best free place on the front, else the sides; no place = into Storage, and it stays open without (sg 2) until he puts one up. sm = the lot of a small zoo or park from before: it stays as it is. */
var BSGN={MIN:12,PLACE:12};
{
const V3=THREE.Vector3,G_=RSL.geo,NAME={hotel:'Hotel',rest:'Restaurant',zoo:'Zoo',park:'Theme park'},DIR=[[0,1],[1,0],[0,-1],[-1,0]],ray_=new THREE.Raycaster(),_q=new THREE.Quaternion(),_a=new V3(),_b=new V3();
const kindOf=id=>typeof BSG!=='undefined'?BSG.kindOf(id):null;
const at=(F,x,z,y)=>lp(F,x/T+F.w/2,z/T+F.h/2,y);
/* the walls of a lot as pieces [x0, z0, x1, z1, foot, top, key] in metres; what one can look through isn't there */
const thru=w=>isFence(w)||/glass/.test(w.style||'');
function pieces(id,F){const L=[],hw=F.w*T/2,hh=F.h*T/2;for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id||w.bp||thru(w))continue;const n=w.d===4?6:1;for(let i=0;i<n;i++){const a=wallP(w,i/n),b=wallP(w,(i+1)/n);L.push([a[0]*T-hw,a[1]*T-hh,b[0]*T-hw,b[1]*T-hh,LY(w.lot,w.l),wallTop(w),k]);}}return L;}
/* does a wall stand between two points [x, z, y]? */
const cut=(L,p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1];for(const[x0,z0,x1,z1,y0,y1]of L){const ex=x1-x0,ez=z1-z0,D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const t=((x0-p[0])*ez-(z0-p[1])*ex)/D,s=((x0-p[0])*dz-(z0-p[1])*dx)/D;if(t<=.001||t>=.999||s<-.01||s>1.01)continue;const y=p[2]+(q[2]-p[2])*t;if(y>y0-.02&&y<y1+.02)return true;}return false;};
/* which way is the front: {u [x, z] out of it, box [x0, z0, x1, z1] of the building or the lot, own the building's closed rooms or null, p the way in} */
function front(G,ent,kind){const F=G.F,id=G.id,hw=F.w*T/2,hh=F.h*T/2,lotBox=[-hw,-hh,hw,hh],R0={u:null,box:lotBox,own:null,p:null};if(!ent||!ent.to||!ent.from)return R0;const w=G_.trip(G,ent.from,ent.to);if(!w)return R0;
  const P=[];let a=ent.from;for(const b of w){if(b[4]||b[2])break;const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12));for(let i=1;i<=n;i++)P.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);a=b;}if(!P.length)return R0;R0.way=P;
  const side=(p,q)=>{/* a step from outside in: which way is out */const x=p[0]-q[0],z=p[1]-q[1];return Math.abs(x)>Math.abs(z)?[Math.sign(x),0]:[0,Math.sign(z)];};
  if(kind==='hotel'||kind==='rest'){const l=P[P.length-1],S=rmCells(id,l[0]/T+F.w/2,l[1]/T+F.h/2);if(S){const all=new Set(roomTris(id,0)),inn=q=>all.has(rmTri(q[0]/T+F.w/2,q[1]/T+F.h/2)),B=[1e9,1e9,-1e9,-1e9];for(const c of all){const[i,j]=c.split(',').map(Number),x=i*T-hw,z=j*T-hh;if(x<B[0])B[0]=x;if(z<B[1])B[1]=z;if(x+T>B[2])B[2]=x+T;if(z+T>B[3])B[3]=z+T;}
    const i=P.findIndex(inn);if(i>0){R0.own=all;R0.box=B;R0.p=P[i];/* square to the wall the door is in */const D=Object.keys(state.doors).filter(k=>state.walls[k]&&state.walls[k].lot===id&&!state.walls[k].l).map(k=>{const w=state.walls[k],m=wallP(w,.5);return[Math.hypot(m[0]*T-hw-P[i][0],m[1]*T-hh-P[i][1]),w];}).sort((a,b)=>a[0]-b[0])[0];
      if(D&&D[0]<1.6&&(D[1].d||0)<2){const b=P[Math.max(0,i-5)];R0.u=(D[1].d||0)===0?[0,Math.sign(b[1]-P[i][1])||1]:[Math.sign(b[0]-P[i][0])||1,0];}else R0.u=side(P[Math.max(0,i-4)],P[Math.min(P.length-1,i+4)]);return R0;}}}
  /* the edge where they come onto the lot */let i=P.findIndex(q=>Math.abs(q[0])<hw&&Math.abs(q[1])<hh);if(i<0)i=P.length-1;const p=P[i];R0.p=p;R0.u=Math.abs(p[0])/hw>Math.abs(p[1])/hh?[Math.sign(p[0]),0]:[0,Math.sign(p[1])];return R0;}
/* what the eye goes to: its middle and near its top, on the lot's plane [x, z, y], and the way it looks */
function lookAt(F,o,r,D){o.updateWorldMatrix(true,false);const l=r.l||0,p=o.getWorldPosition(new V3()),[x,z]=G_.xzl(F,p,l),y=p.dot(F.c)-(R-(F.s||0)),f=_a.set(0,0,1).applyQuaternion(o.getWorldQuaternion(_q)),n=[f.dot(F.ex),f.dot(F.ez)],q=Math.hypot(n[0],n[1])||1;n[0]/=q;n[1]/=q;const b=hangBox(r),h=[(b.y0+b.y1)/2,b.y1-(b.y1-b.y0)*.18];return{x,z,n,T:h.map(e=>[x+(D.wall?-n[0]*.45:0),z+(D.wall?-n[1]*.45:0),y+e])};}
/* somebody standing on the ground in that direction: his eyes on the lot's plane */
const eye=(F,x,z)=>{const pl=R-(F.s||0),k=(R+1.6)/Math.hypot(x,z,pl);return[x*k,z*k,pl*k-pl];};
/* one sign: '' = good, else what's wrong */
function why(G,FR,L,RO,o,r,dry){const F=G.F,id=G.id,D=ITEM_BY[r.type],l=r.l||0,E=o?lookAt(F,o,r,D):dry,x=E.x,z=E.z,hw=F.w*T/2,hh=F.h*T/2,u=FR.u,B=FR.box;
  if(new Set(roomTris(id,l)).has(rmTri(x/T+F.w/2,z/T+F.h/2)))return'inside';if(!u)return'';
  const s=x*u[0]+z*u[1],own=!!FR.own,back=u[0]?(u[0]>0?B[0]:-B[2]):(u[1]>0?B[1]:-B[3]),deep=u[0]?hw:hh,wide=u[0]?hh:hw,c=x*u[1]+z*u[0];
  if(D.wall&&E.n[0]*u[0]+E.n[1]*u[1]<-.6)return own?'behind the building':'turned to the back';
  if(own?!D.wall&&s<back:s<-deep/3)return own?'behind the building':'at the back of the lot';
  if(!own&&Math.min(deep-s,wide-Math.abs(c))>6)return'too far from the edge';
  /* from the street in front, then along both sides */const A=[],W=wide+4,S=deep+5;for(let i=-3;i<=3;i++)A.push([S,i/3*wide]);for(const e of[-1,1])for(let i=0;i<4;i++)A.push([Math.max(back,-deep)+(deep-Math.max(back,-deep))*(i+.5)/4,e*(wide+4)]);
  let seen=0,roof=0;for(const[a,b]of A){const e=eye(F,u[0]*a+u[1]*b,u[1]*a+u[0]*b);const f=(e[0]-x)*E.n[0]+(e[1]-z)*E.n[1];if(D.wall&&f<.4)continue;let ok=0;for(const t of E.T){if(cut(L,e,t))continue;if(RO.length){const p=at(F,e[0],e[1],e[2]),q=at(F,t[0],t[1],t[2]);ray_.set(p,_b.copy(q).sub(p).normalize());ray_.far=p.distanceTo(q)-.25;if(ray_.intersectObjects(RO,true).some(h=>!h.object.userData.ink)){roof=1;continue;}}ok=1;break;}if(ok&&++seen>1)return'';}
  return roof?'hidden by the roof':'hidden by a wall';}
const RANK=['hidden by a wall','hidden by the roof','too far from the edge','turned to the back','at the back of the lot','behind the building','inside'];
const roofs=id=>{const O=[];for(const k in state.items){const r=state.items[k];if(r.lot===id&&!r.bp&&ITEM_BY[r.type]?.roof){const o=objs.items.get(k);if(o){o.updateWorldMatrix(true,true);O.push(o);}}}return O;};
BSGN.see=function*(G,ent,kind){const id=G.id,L=pieces(id,G.F),FR=front(G,ent,kind),RO=roofs(id);let b=null;BSGN.last={G,FR,L,RO};for(const k in state.items){const r=state.items[k];if(!r||r.lot!==id||r.bp||kindOf(r.type)!==kind)continue;const o=objs.items.get(k);if(!o)continue;const t=why(G,FR,L,RO,o,r);yield;if(!t)return{ok:1,t:'',k,FR};if(!b||RANK.indexOf(t)<RANK.indexOf(b.t))b={ok:0,t,k,FR};}return b||{ok:0,t:'',k:null,FR};};
/* the record of a business */
const rec=k=>k==='rest'?rslSave():bzSave(k);
/* no place at all for a sign (only small lots are asked: it looks at every spot), kept until something is built */
let NR={};const noRoom=(kind,id,s,free)=>{const F=LF.get(id);if(!F||F.w*F.h>144)return false;const N=o=>Object.keys(o||{}).length,h=[kind,id,F.w,F.h,N(state.items),N(state.walls),N(state.doors),N(state.floors)].join();if(NR.h!==h)NR={h,v:!BSGN.spot(kind,id,s,free)};return NR.v;};
BSGN.need=(k,s)=>s.no?'a free square of the lot in front, for the sign':s.k?'a sign one can see from the front or the sides':(k==='hotel'?'a hotel sign':k==='zoo'?'a zoo sign':k==='park'?'a theme park sign':'a restaurant sign');
BSGN.row=(k,s)=>s&&s.ok?[true,'Sign','']:s&&s.no?[false,'Sign · a free square of the lot in front','']:s&&s.k?[false,'Sign · '+s.t,'']:[false,'Sign at the front or side','item:bsg_'+k];
/* after a survey: is it there? puts what's missing in miss; also gives the old ones theirs */
BSGN.judge=(kind,id,s,miss,free)=>{const S=rec(kind);if(s.ok)S.sg=1;else if(S.sg===2)s.ok=1;else{const old=!S.sg&&(S.open||S.tot&&S.tot.served>0);if(old&&!miss.length){const g=BSGN.gift(kind,id,s,free);if(g){s.ok=1;s.gift=g;}}if(!s.ok){/* a house over the whole lot: a sign on its outer wall or in front needs a square of the lot there; say so before he pays for one */s.no=noRoom(kind,id,s,free);miss.push(BSGN.need(kind,s));}}return s;};
/* ================= the gift ================= */
/* the best free place: on the front wall over or beside the door, else on the ground in front, else at the sides */
function*spots(kind,id,s,free){const G=BSGN.last.G,F=G.F,FR=s.FR,hw=F.w*T/2,hh=F.h*T/2,st=BSG.by[kind][0].id,p=FR.p||[0,0],u=FR.u||[0,1],C=[],dist=(x,z)=>Math.hypot(x-p[0],z-p[1]);
  if(FR.own)for(const w of Object.values(state.walls)){if(w.lot!==id||w.bp||(w.d||0)>1||(w.l||0)>1||isFence(w))continue;for(const rot of(w.d||0)===0?[0,2]:[1,3]){const n=DIR[rot],f=n[0]*u[0]+n[1]*u[1];if(f<-.5)continue;const i=rot===3?w.i-1:w.i,j=rot===2?w.j-1:w.j;if(i<0||j<0||i>=F.w||j>=F.h)continue;for(const h of[.5,1]){const gx=n[0]?i+.5:i+h,gy=n[0]?j+h:j+.5,x=gx*T-hw,z=gy*T-hh;C.push([dist(x,z)+(f>.5?0:14)+(w.l?3:0),{type:'bsg_'+kind+'w',lot:id,l:w.l||0,gx,gy,rot}]);}}}
  for(let a=0;a<F.w*2;a++)for(let b=0;b<F.h*2;b++){const gx=(a+.5)/2,gy=(b+.5)/2,x=gx*T-hw,z=gy*T-hh;C.push([dist(x,z)+(FR.own?6:0),{type:'bsg_'+kind,lot:id,l:0,gx,gy,rot:u[0]>0?1:u[0]<0?3:u[1]<0?2:0}]);}
  C.sort((a,b)=>a[0]-b[0]);for(const c of C)yield c[1];}
BSGN.spot=(kind,id,s,free)=>{if(!BSGN.last||typeof BSG==='undefined')return null;const{G,FR,L,RO}=BSGN.last,F=G.F,hw=F.w*T/2,hh=F.h*T/2,st=BSG.by[kind][0].id,t0=performance.now();
  for(const r0 of spots(kind,id,s,free)){if(performance.now()-t0>4000)break;const D=ITEM_BY[r0.type];for(const sz of D.wall?[1,.7]:[1,.8]){const r={...r0,...(sz===1?{}:{sz}),lk:{s:st}};if(r.l==null||!r.l)delete r.l;[r.i,r.j]=[Math.floor(r.gx+1e-6),Math.floor(r.gy+1e-6)];if(r.i<0||r.j<0||r.i>=F.w||r.j>=F.h)continue;
      if(D.wall){const hy=hangFit({...r},9);if(hy)r.hy=hy;if(hangWhy(r)&&!(delete r.hy&&!hangWhy(r)))continue;}
      else{if(!lotFits(F,r).ok)continue;const f=footRect(r),x0=f.x0*T-hw-.35,x1=f.x1*T-hw+.35,z0=f.y0*T-hh-.35,z1=f.y1*T-hh+.35,inn=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1;if((FR.way||[]).some(q=>inn(q[0],q[1]))||(free||[]).some(q=>!q[2]&&inn(q[0],q[1])))continue;/* not before a door */if(Object.keys(state.doors).some(k=>{const w=state.walls[k];if(!w||w.lot!==id||w.l)return false;const m=wallP(w,.5);return inn(m[0]*T-hw,m[1]*T-hh)||[-.8,.8].some(e=>inn(m[0]*T-hw+((w.d||0)===1?e:0),m[1]*T-hh+((w.d||0)===0?e:0)));}))continue;}
      const n=DIR[r.rot],x=r.gx*T-hw,z=r.gy*T-hh,b=hangBox(r),y=LY(id,r.l)+(r.hy||0)+(b.y0+b.y1)/2;if(why(G,FR,L,RO,null,r,{x,z,n,T:[[x-(D.wall?n[0]*.45:0),z-(D.wall?n[1]*.45:0),y]]}))continue;const k=itemKeyFor(r);if(state.items[k])continue;return[k,r];}}
  return null;};
BSGN.gift=(kind,id,s,free)=>{const S=rec(kind),g=BSGN.spot(kind,id,s,free);if(g){S.sg=1;state.items[g[0]]=g[1];rebuild(['items']);commit();toast(NAME[kind]+' · a sign for free',true);}else{S.sg=2;stash('bsg_'+kind,1);commit();toast(NAME[kind]+' · a sign for free, in Storage',true);}saveProfile();return g?g[0]:'store';};
/* ================= hotel, zoo, park ================= */
for(const kind of['hotel','zoo','park']){const K=BZV.K[kind],s0=K.survey,p0=K.parts,big=kind!=='hotel';
  K.survey=function*(W,Q){yield*s0(W,Q);const S=bzSave(kind),F=Q.F,g=W.till;
    /* the lot: what was running on a smaller one stays */if(big){if(S.sm===undefined)S.sm=(S.open||S.tot.served>0)&&Math.min(F.w,F.h)<BSGN.MIN?Q.id:0;W.lotOk=Math.min(F.w,F.h)>=BSGN.MIN||S.sm===Q.id;if(!W.lotOk)W.miss.unshift(`a lot of ${BSGN.MIN} × ${BSGN.MIN} or more`);}
    let ent=null;if(g){let b=1e9;for(const o of W.outs){const l=Q.len(o.xz,g.xz);if(l<b){b=l;ent={from:o.xz,to:g.xz};}yield;}}
    W.sign=yield*BSGN.see(Q.G,ent,kind);BSGN.judge(kind,Q.id,W.sign,W.miss,Q.taken);};
  K.parts=V=>{const L=p0(V),F=LF.get(V.lot);if(big&&F)L.unshift([!!V.lotOk,`Lot ${F.w} × ${F.h}`+(V.lotOk?'':` · ${BSGN.MIN} × ${BSGN.MIN} or more`),'']);L.push(BSGN.row(kind,V.sign));return L;};}
/* ================= the restaurant ================= (13n5f calls it at the end of its survey) */
BSGN.rest=function*(G,V,miss,taken){if(!state.lots[G.id].rs&&!rmDiner(G.id))return;const E=V.see,q=V.till||V.owner,s=yield*BSGN.see(G,E&&E.length?{from:[...E[0],0],to:q&&!q.l?q.xz:[...E[E.length-1],0]}:null,'rest');BSGN.judge('rest',G.id,s,miss,taken);return s;};
}
