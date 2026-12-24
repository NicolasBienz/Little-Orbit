/* ---------- a restaurant on the player's own lot (13n5f) ----------
   The restaurant engine (13n5c) works for any place V. This file makes V out of what stands on one of the player's lots; 13n5f2 brings the guests, 13n5f3 is the player as the owner and the screen.
   SWITCHED OFF: RST_LOT=false, nothing of it runs or shows. rstDev(lotId?) in a test turns it on for this visit.
   rstLot(id) → V now, or V.miss = what's missing (words). rslMake(id) is the same as a generator, a little at a time.
   V as in tools/bolon/PLAN.md, and: V.F the lot, V.gr its grid, V.miss [words], V.land where the chiva comes down, V.see the way in. In seats, cook, till, hatch, sink: key = the thing it belongs to.
   The grid G: cells of RG m on the lot's own plane, x and z in metres from its middle, RSL_M m of open ground round it. ok 0 blocked, 1 tight, 2 roomy; y the floor over R. navWay (13n5) finds the ways in it.
   Doors count as open; whoever comes near one opens it (rslDoors). Only the ground floor. It's worked out again half a second after something on the planet changed (commit): the same places as before → only the grid is new; others → rslSwap (13n5f2) starts it afresh with everybody who is there. */
var RST_LOT=false,RSL={on:false,V:null,dirty:0,job:null,carry:null,L:[],doors:new Map(),mute:0};
{
const RG=.25,RSL_M=9,KN=NC/RG,_a=new THREE.Vector3(),_b=new THREE.Vector3(),_m=new THREE.Matrix4();
/* metres on the lot's plane of a direction or a world point */
const xz=(F,p)=>{const L=lotLocal(F,_b.copy(p).normalize());return L?[L.X,L.Z]:[1e6,1e6];};
const pt=(F,x,z)=>lp(F,x/T+F.w/2,z/T+F.h/2,0);
const cell=(G,x,z)=>navK(G,x*KN,z*KN);
const cx=(G,k)=>[(k%G.n-G.h)*RG,(Math.floor(k/G.n)-G.h)*RG];
/* the nearest free cell, at most r m off, as [x, z], or null */
function near(G,x,z,r=1.2,bad){const i0=Math.round(x/RG)+G.h,j0=Math.round(z/RG)+G.h,q=Math.ceil(r/RG);let b=null,bd=1e9;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const X=i0+i,J=j0+j;if(X<0||J<0||X>=G.n||J>=G.n)continue;const k=J*G.n+X;if(!G.ok[k]||G.rc&&!G.rc[k])continue;const px=(X-G.h)*RG,pz=(J-G.h)*RG,d=Math.hypot(px-x,pz-z)+(G.ok[k]<2?.12:0);if(d>r||d>=bd||bad&&bad(px,pz))continue;bd=d;b=[px,pz];}return b;}
/* the way between two points: [[x, z], ...] or null */
const way=(G,a,b)=>{const w=navWay(G,a[0]*KN,a[1]*KN,b[0]*KN,b[1]*KN);return w&&w.map(q=>[q[0]/KN,q[1]/KN]);};
/* the floor, eased between cells */
function floorAt(G,x,z){const u=x/RG+G.h,v=z/RG+G.h,i=Math.max(0,Math.min(G.n-2,Math.floor(u))),j=Math.max(0,Math.min(G.n-2,Math.floor(v))),a=Math.max(0,Math.min(1,u-i)),b=Math.max(0,Math.min(1,v-j)),k=j*G.n+i,y=G.y;const A=y[k],B=y[k+1],C=y[k+G.n],D=y[k+G.n+1];if(Math.max(A,B,C,D)-Math.min(A,B,C,D)>.3)return y[(b>.5?j+1:j)*G.n+(a>.5?i+1:i)];return(A*(1-a)+B*a)*(1-b)+(C*(1-a)+D*a)*b;}
/* ================= the grid ================= */
const LOWV=.44;/* a step nobody takes */
function*grid(id){const F=LF.get(id);if(!F)return null;const h=Math.ceil((Math.max(F.w,F.h)*T/2+RSL_M)/RG),n=2*h+1,ok=new Uint8Array(n*n).fill(2),y=new Float32Array(n*n),G={id,n,h,ok,y,r:h*RG,F},hw=F.w*T/2,hh=F.h*T/2,d=new THREE.Vector3();
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=(i-h)*RG,z=(j-h)*RG,k=j*n+i;d.copy(pt(F,x,z)).normalize();const g=groundH(d);y[k]=g;if(g<-.16&&!insideLot(F,d,1.2))ok[k]=0;const pl=poolTop(d);if(pl!=null&&pl>g+.05)ok[k]=0;if(Math.abs(x)>hw||Math.abs(z)>hh)for(const[o,B]of LF)if(o!==id&&insideLot(B,d,.3)){ok[k]=0;break;}}if(j%4===3)yield;}
  const box=(x0,z0,x1,z1,f)=>{for(let j=Math.max(0,Math.floor(z0/RG)+h);j<=Math.min(n-1,Math.ceil(z1/RG)+h);j++)for(let i=Math.max(0,Math.floor(x0/RG)+h);i<=Math.min(n-1,Math.ceil(x1/RG)+h);i++){const k=j*n+i;if(ok[k]&&f((i-h)*RG,(j-h)*RG))ok[k]=0;}};
  /* walls, with the openings of their doors and gates */
  for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id||w.l||w.bp)continue;const a=wallP(w,0),b=wallP(w,1),ax=a[0]*T-hw,az=a[1]*T-hh,bx=b[0]*T-hw,bz=b[1]*T-hh,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,Q=(doorsOn(k)||[]).filter(q=>!q.d.bp).map(q=>{const p=(q.p1-q.p0)*L,m=p<.72?.10:.20;return[q.p0*L+m,q.p1*L-m];});
    box(Math.min(ax,bx)-.3,Math.min(az,bz)-.3,Math.max(ax,bx)+.3,Math.max(az,bz)+.3,(x,z)=>{const s=(x-ax)*ux+(z-az)*uz,o=Math.abs((x-ax)*uz-(z-az)*ux);for(const q of Q)if(s>q[0]&&s<q[1])return false;return Math.hypot(o,Math.max(0,-s,s-L))<.27;});}
  yield;
  /* things, by their real outline */
  for(const[k,r]of Object.entries(state.items)){const D=ITEM_BY[r.type];if(!D||r.bp||r.y&&r.lot||D.wall||D.over||D.pipe||D.ceil)continue;if(r.lot&&(r.lot!==id||r.l))continue;if(!r.lot&&['stick','pebble','wplant','hoverboard'].includes(r.type))continue;
    if(r.lot){const f=footRect(r),x0=f.x0*T-hw,x1=f.x1*T-hw,z0=f.y0*T-hh,z1=f.y1*T-hh;if(D.stairs){box(x0-.2,z0-.2,x1+.2,z1+.2,(x,z)=>x>x0-.2&&x<x1+.2&&z>z0-.2&&z<z1+.2);continue;}box(x0-.35,z0-.35,x1+.35,z1+.35,(x,z)=>itemPen(k,pt(F,x,z).setLength(R+y[cell(G,x,z)]+.3))>.01);}
    else{const[x,z]=xz(F,new THREE.Vector3(...r.p));const q=Math.min(7,radOf(r.type)*2+.5+(r.len||0));if(Math.abs(x)>G.r+q||Math.abs(z)>G.r+q)continue;box(x-q,z-q,x+q,z+q,(u,v)=>itemPen(k,pt(F,u,v).setLength(R+y[cell(G,u,v)]+.3))>.01);}yield;}
  /* steps too high to take, then what's tight */
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(ok[k]&&(Math.abs(y[k]-y[k+1])>LOWV||Math.abs(y[k]-y[k+n])>LOWV))ok[k]=0;}
  for(let i=0;i<n;i++)ok[i]=ok[(n-1)*n+i]=ok[i*n]=ok[i*n+n-1]=0;yield;
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(ok[k]&&(!ok[k-1]||!ok[k+1]||!ok[k-n]||!ok[k+n]))ok[k]=1;}
  /* what you can walk to from outside */
  const rc=G.rc=new Uint8Array(n*n),Q=[];for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const x=Math.abs((i-h)*RG),z=Math.abs((j-h)*RG),k=j*n+i;if((x>hw+1||z>hh+1)&&ok[k]&&!rc[k]){rc[k]=1;Q.push(k);}}while(Q.length){const k=Q.pop();for(const e of[1,-1,n,-n])if(ok[k+e]&&!rc[k+e]){rc[k+e]=1;Q.push(k+e);}}return G;}
/* ================= what stands there ================= */
const tableTop=(r,d)=>d&&!d.wall&&!KC_ST.counter.ty.includes(r.type)&&!/^(kcounter1|stove|microwave|nightstand|barrel)$/.test(r.type)?styTopOf(r):0;
const _ray=new THREE.Raycaster();
/* where a plate goes for somebody sitting at p looking along f: the first bit of a table in front, and a little further in */
function plateSpot(p,f,F,hits){const u=_a.copy(p).normalize().clone(),o=new THREE.Vector3();_ray.far=.9;let s0=null,y0=0,key=null;for(let s=.18;s<=.86;s+=.04){o.copy(p).addScaledVector(f,s).addScaledVector(u,.75);_ray.set(o,u.clone().negate());let H=null;try{H=_ray.intersectObjects(hits,true).find(h=>h.object.visible&&!h.object.userData.ink&&!h.object.userData.fine);}catch(e){}const y=H?H.point.clone().sub(p).dot(u):-9;if(H&&y>.12&&y<.62){if(s0==null){s0=s;y0=y;let a=H.object;while(a&&!a.userData.key)a=a.parent;key=a&&a.userData.key;}if(s>=s0+.30)return{p:o.copy(p).addScaledVector(f,s0+.21).addScaledVector(u,y+.004),key};}else if(s0!=null)return s-s0>.1?{p:o.copy(p).addScaledVector(f,(s0+s)/2).addScaledVector(u,y0+.004),key}:null;}return s0!=null?{p:o.copy(p).addScaledVector(f,s0+.20).addScaledVector(u,y0+.004),key}:null;}
function*survey(G,V){const F=G.F,id=G.id,miss=[],W=[],ST=[],SK=[],FR=[],TI=[],TB=[],CH=[];
  for(const[k,r]of Object.entries(state.items)){if(r.lot!==id||r.l||r.bp)continue;const o=objs.items.get(k),D=ITEM_BY[r.type];if(!o||!D)continue;const q={k,r,o,D,b:null};o.updateWorldMatrix(true,true);if(r.y){if(r.type==='microwave'&&powerAt(r).on)ST.push({...q,st:'micro'});continue;}
    if(r.type==='kcounter')W.push(q);else if(r.type==='kcounter1')W.push({...q,small:1});if(r.type==='stove')ST.push({...q,st:'oven'});if(r.type==='microwave'&&powerAt(r).on)ST.push({...q,st:'micro'});if(r.type==='sink')SK.push(q);if(r.type==='fridge')FR.push(q);if(RSL_TILL.includes(r.type))TI.push(q);if(tableTop(r,D)>.5)TB.push(q);if(stySeat(r)||r.type==='chair'||r.type==='sofa2')CH.push(q);}
  yield;
  /* a place to stand at a thing: side 0 front, 1 back, 2 right, 3 left of it, dx along it. → a spot, or null */
  const taken=[],stand=(q,side=0,dx=0,r=.45,free=1)=>{const b=footBox(q.r),z=side===0?b.z1+.36:side===1?b.z0-.36:0,x=side===2?b.x1+.36:side===3?b.x0-.36:dx,p=q.o.localToWorld(new THREE.Vector3(x,0,z)),c=q.o.localToWorld(new THREE.Vector3(side<2?dx:0,0,0)),[X,Z]=xz(F,p),e=near(G,X,Z,r,free?(u,v)=>taken.some(t=>Math.hypot(t[0]-u,t[1]-v)<.5):null);return e?spot(e[0],e[1],c):null;};
  const spot=(x,z,look,f)=>{const p=pt(F,x,z).normalize().multiplyScalar(R+floorAt(G,x,z)),u=p.clone().normalize(),d=f?f.clone():look.clone().sub(p);d.addScaledVector(u,-d.dot(u)).normalize();return{p,f:d,at:id,xz:[x,z]};},use=s=>{if(s)taken.push(s.xz);return s;},any=(q,L,dx,free=1)=>{for(const s of L){const e=stand(q,s,dx,.45,free);if(e)return e;}return null;};
  /* seats at tables */
  const old=new Map((V.seats||[]).map(s=>[s.key,s])),seats=[],hits=TB.map(q=>q.o),T_=new Map();
  for(const q of CH){const E=stySeat(q.r),s=q.r.sz||1,L=[];if(E)for(const[x,z,t=0]of E.at)L.push([x*s,E.h*s-(E.soft?.05:0),z*s,t]);else if(q.r.type==='chair')L.push([0,.46,0,0]);else{const S=sofaSeats(q.r);for(let i=0;i<S.N;i++)L.push([S.x0+(i+.5)*S.sw,.42,S.zo+.13,0]);}
    L.forEach(([x,y,z,t],i)=>{const p=q.o.localToWorld(new THREE.Vector3(x,y,z)),f=new THREE.Vector3(Math.sin(t),0,Math.cos(t)).transformDirection(q.o.matrixWorld),u=p.clone().normalize();f.addScaledVector(u,-f.dot(u)).normalize();const e=plateSpot(p,f,F,hits.concat(hits.includes(q.o)?[]:[q.o]));if(!e)return;const[X,Z]=xz(F,p);if(!near(G,X,Z,1.1))return;const key=q.k+'|'+i;if(!T_.has(e.key))T_.set(e.key,T_.size+1);const S=old.get(key)||{key};old.delete(key);Object.assign(S,{p,f,t:T_.get(e.key),tp:e.p,at:id,off:0});seats.push(S);});yield;}
  /* two plates in the same spot (chairs too close): the second chair stays empty */for(let i=seats.length-1;i>0;i--)for(let j=0;j<i;j++)if(seats[i].tp.distanceTo(seats[j].tp)<.2){old.set(seats[i].key,seats[i]);seats.splice(i,1);break;}
  for(const s of old.values())s.off=1;
  if(seats.length<2)miss.push(seats.length?'another chair at a table':'2 chairs at a table');
  /* the way in: from the open ground to the middle of the tables, the first door on it */
  const o0=seats[0]||W[0]||SK[0],mid=o0?xz(F,o0.p||o0.o.getWorldPosition(new THREE.Vector3())):[0,0];let E=null,door=null;{const hw=F.w*T/2+2.5,hh=F.h*T/2+2.5,m=near(G,mid[0],mid[1],1.6);let bl=1e9;if(m)for(const[x,z]of[[0,hh],[0,-hh],[hw,0],[-hw,0],[hw,hh],[-hw,hh],[hw,-hh],[-hw,-hh]]){const e=near(G,x,z,2.5);if(!e)continue;const w=way(G,e,m);if(!w)continue;let l=0,a=e;for(const q of w){l+=Math.hypot(q[0]-a[0],q[1]-a[1]);a=q;}if(l<bl){bl=l;E=[e,...w];}}}
  yield;
  if(!E)miss.push('a way in');else{/* walk it in small steps: where it crosses a wall with a door, else where it comes onto the lot */const Dk=Object.keys(state.doors).filter(k=>state.walls[k]?.lot===id&&!state.walls[k].l).map(k=>{const D=doorInfo(k);return D&&{k,D,q:xz(F,D.p)};}).filter(Boolean);let c=null;const hw=F.w*T/2,hh=F.h*T/2,see=[];for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12));for(let s=0;s<=n;s++)see.push([a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n]);}
     let i0=see.findIndex(q=>Math.abs(q[0])<hw-.1&&Math.abs(q[1])<hh-.1);for(let i=0;i<see.length;i++){const d=Dk.find(d=>Math.hypot(d.q[0]-see[i][0],d.q[1]-see[i][1])<.35);if(d&&!DOOR_BY[state.doors[d.k]?.type]?.gate){i0=i;c=d;break;}}i0=Math.max(0,i0);const a=see[Math.max(0,i0-3)],b=see[Math.min(see.length-1,i0+4)],q=see[i0],f=pt(F,b[0]+.001,b[1]).sub(pt(F,a[0],a[1]));door=spot(q[0],q[1],null,f);door.key=c&&c.k;V.see=see;V.see0=i0;}
  /* worktops: the one by the door takes the money, then the hatch, the others and the ovens are for cooking */
  const dq=door?door.xz:mid,far=q=>{const[x,z]=xz(F,q.o.getWorldPosition(new THREE.Vector3()));return Math.hypot(x-dq[0],z-dq[1]);},free=W.filter(q=>!state.items[q.k+'|t']).sort((a,b)=>far(a)-far(b)),big=W.filter(q=>!q.small).sort((a,b)=>far(b)-far(a));TI.sort((a,b)=>far(a)-far(b));
  const ti=TI[0]||(free.length>1?free.find(q=>q.small)||free[0]:null),kit=[...ST],ha=free.find(q=>q!==ti&&(q.small||big.filter(b=>b!==ti).length>1))||free.find(q=>q!==ti)||null;for(const q of big)if(q!==ti&&(q!==ha||big.filter(b=>b!==ti).length<2))kit.push({...q,st:'counter'});
  if(!W.length)miss.push('2 kitchen worktops');else if(!ti||!ha)miss.push('another kitchen worktop');if(!kit.length&&W.length&&ti&&ha)miss.push('an oven');if(!SK.length)miss.push('a sink');
  let till=null,Q=[],hatch=null,cook=[],sink=null,rest=[],owner=null;
  if(ti&&door){/* who serves on one side, the guests on another: whichever is nearer the door is theirs */const S=[0,1,2,3].map(s=>[s,stand(ti,s,0,.4)]).filter(e=>e[1]);const d=e=>Math.hypot(e[1].xz[0]-dq[0],e[1].xz[1]-dq[1]);let b=null,bs=-1e9;for(const a of S)for(const c of S){if(a[0]===c[0])continue;const v=(a[0]+c[0]===1?3:0)+(a[0]===0?1.2:0)+Math.min(4,d(a)-d(c))*.5;if(v>bs){bs=v;b=[a,c];}}
    if(!b&&S.length){/* only its front is free: side by side */const l=stand(ti,0,-.42,.4),r=l&&near(G,l.xz[0],l.xz[1],1.1,(x,z)=>Math.hypot(x-l.xz[0],z-l.xz[1])<.62);if(r)b=[[0,l],[0,spot(r[0],r[1],ti.o.getWorldPosition(new THREE.Vector3()))]];}
    if(b){till=use(b[0][1]);const g=use(b[1][1]);Q.push(g);/* the line runs back along the way they came, through the door if it's long */const w=way(G,g.xz,V.see[0]);if(w){let a=g.xz,left=.72;for(const q of w){let l=Math.hypot(q[0]-a[0],q[1]-a[1]);while(l>=left&&Q.length<9){const x=a[0]+(q[0]-a[0])*left/l,z=a[1]+(q[1]-a[1])*left/l;l-=left;a=[x,z];left=.72;const atDoor=Math.hypot(x-dq[0],z-dq[1])<.55;if(!atDoor){const s=spot(x,z,Q[Q.length-1].p);Q.push(s);taken.push(s.xz);}}left-=l;a=q;if(Q.length>=9)break;}}}
    else miss.push('room at the till');till&&(till.key=ti.k);}
  if(ha){/* the cooks put it down on their side, the waiters fetch it on the other */const A=stand(ha,1),B=stand(ha,0),w=q=>q.o.getWorldPosition(new THREE.Vector3()),kd=e=>kit.reduce((n,q)=>n+w(q).distanceTo(e.p),0);let back=null,s=null;if(A&&B&&kit.length){[back,s]=kd(A)<kd(B)?[A,B]:[B,A];use(back);use(s);}else s=use(any(ha,[1,0,2,3],0));const b=footBox(ha.r),top=styTopOf(ha.r)||KC_H,n=ha.small?2:4,put=[];for(let i=0;i<n;i++)put.push(ha.o.localToWorld(new THREE.Vector3(b.x0+(b.x1-b.x0)*(i+.5)/n,top+.003,(b.z0+b.z1)/2+(i%2?.10:-.10)*(ha.small?1:.6))));if(s)hatch={p:s.p,f:s.f,at:id,xz:s.xz,put,key:ha.k,...(back?{back}:{})};else miss.push('room at the worktops');}
  for(const q of kit){const s=use(any(q.r.y?{...q,o:objs.items.get(q.k.replace(/\|t$/,''))||q.o,r:state.items[q.k.replace(/\|t$/,'')]||q.r}:q,[0,1],q.r.type==='stove'?.12:0));if(s)cook.push({p:s.p,f:s.f,st:q.st,at:id,xz:s.xz,key:q.k,o:q.o});}
  if(kit.length&&!cook.length)miss.push('room in the kitchen');
  if(SK.length){const s=use(any(SK[0],[0,2,3,1],0));if(s){sink=s;sink.key=SK[0].k;}else miss.push('room at the sink');}
  for(const s of[hatch,till,cook[0],hatch])if(s){const e=near(G,s.xz[0],s.xz[1],2.2,(x,z)=>taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<.55));if(e)rest.push(use(spot(e[0],e[1],null,s.f.clone().negate())));}
  if(door&&V.see){const q=V.see[Math.min(V.see.length-1,V.see0+10)],e=near(G,q[0],q[1],1.8,(x,z)=>Math.hypot(x-q[0],z-q[1])<.6||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<.55));if(e)owner=use(spot(e[0],e[1],door.p));}
  yield;
  /* where the chiva comes down: level, open ground by the lot, near the way in */
  let land=null;if(V.see){const e=V.see[0],hw=F.w*T/2,hh=F.h*T/2;let bs=1e9;for(let a=0;a<48;a++){const t=a/48*6.2832,ux=Math.cos(t),uz=Math.sin(t),s=Math.min(hw/Math.max(1e-6,Math.abs(ux)),hh/Math.max(1e-6,Math.abs(uz)));for(const o of[4.2,5.4,6.6]){const x=ux*(s+o),z=uz*(s+o),nx=Math.abs(ux)*hh>Math.abs(uz)*hw?-Math.sign(ux):0,nz=nx?0:-Math.sign(uz);let bad=0,lo=1e9,hi=-1e9;for(let u=-4;u<=4&&!bad;u+=.5)for(let v=-1.4;v<=3.4;v+=.4){const k=cell(G,x+nz*u+nx*v,z-nx*u+nz*v);if(k<0||!G.ok[k]){bad=1;break;}lo=Math.min(lo,G.y[k]);hi=Math.max(hi,G.y[k]);}if(bad||hi-lo>1.1)continue;const d=Math.hypot(x-dq[0],z-dq[1])+(hi-lo)*6;if(d<bs){bs=d;land={x,z,nx,nz};}}}yield;
    if(land){const f=pt(F,land.x+land.nx,land.z+land.nz).sub(pt(F,land.x,land.z)),s=spot(land.x,land.z,null,f);Object.assign(land,s);land.wait=[];for(let i=0;i<8;i++){const q=near(G,land.x+land.nx*(2.9+(i%2)*.7)+land.nz*(-2.4+i*.7),land.z+land.nz*(2.9+(i%2)*.7)-land.nx*(-2.4+i*.7),1);if(q)land.wait.push(spot(q[0],q[1],land.p));}land.off=near(G,land.x+land.nx*2.1+land.nz*.7,land.z+land.nz*2.1-land.nx*.7,1.2)||[land.x,land.z];land.off=spot(land.off[0],land.off[1],null,f);}}
  /* nothing can be reached: it's shut in */if(miss.filter(m=>m.startsWith('room ')).length>2)miss.splice(0,miss.length,'a door');
  Object.assign(V,{gr:G,F,seats,till,queue:Q,hatch,cook,sink,rest,door,owner,land,miss,fr:FR.map(q=>q.k)});return V;}
/* the whole place */
rslMake=function*(id){const G=yield*grid(id);if(!G)return null;const V={id:'lot:'+here()+':'+id,lot:id,R,root:null,seats:[]};yield*survey(G,V);
  V.R=R;V.floor=d=>{const[x,z]=xz(V.F,d);return floorAt(V.gr,x,z);};V.free=d=>{const[x,z]=xz(V.F,d),k=cell(V.gr,x,z);return k>=0&&V.gr.ok[k]>0;};
  V.way=(N,s)=>{const a=xz(V.F,N.p),b=xz(V.F,s.p),w=way(V.gr,a,b)||[b];return w.map(q=>[pt(V.F,q[0],q[1]).normalize(),id]);};return V;};
rstLot=id=>{const g=rslMake(id);let r=g.next();while(!r.done)r=g.next();return r.value;};
RSL.near=(V,p,r,bad)=>{const[x,z]=xz(V.F,p),e=near(V.gr,x,z,r,bad);return e?pt(V.F,e[0],e[1]).normalize():null;};
/* a picture of the grid, for tests */
rslMap=V=>{const G=V.gr,h=G.h,O=[];const M=new Map(),put=(s,c)=>{if(s&&s.p){const[x,z]=xz(V.F,s.p);M.set(cell(G,x,z),c);}};V.queue.forEach((q,i)=>put(q,i));V.seats.forEach(s=>put(s,'S'));V.cook.forEach(s=>put(s,'C'));put(V.till,'T');put(V.hatch,'H');put(V.sink,'W');put(V.door,'D');put(V.owner,'O');put(V.land,'L');for(let j=0;j<G.n;j++){let l='';for(let i=0;i<G.n;i++){const k=j*G.n+i;l+=M.has(k)?M.get(k):G.ok[k]===0?'#':!G.rc[k]?'x':G.ok[k]===1?',':'.';}O.push(l);}return O.join('\n');};
/* ================= doors open for whoever comes ================= */
rslDoors=(V,L,dt)=>{RSL.dT=(RSL.dT||0)-dt;if(RSL.dT>0)return;RSL.dT=.12;const me=fp&&!fp.inRocket?fp.p.clone().multiplyScalar(R+fp.y):null;
  for(const k of Object.keys(state.doors)){const w=state.walls[k];if(!w||w.lot!==V.lot||w.l||state.doors[k].bp)continue;const D=doorInfo(k);if(!D||!D.def||D.def.open)continue;let n=null,nd=9;for(const N of L){if(!N.on||!N.cmd||!N.cmd.go)continue;const d=N.p.distanceTo(D.p);if(d<nd){nd=d;n=N;}}const o=doorObj(k);if(!o)continue;const far=!me||me.distanceTo(D.p)>9;
    if(!openDoors.has(k)&&nd<1.15+(D.def.slow?1:0)){RSL.mute=far;try{toggleDoor(o,D.p.clone().sub(n.p));}finally{RSL.mute=0;}RSL.doors.set(k,1);}
    else if(RSL.doors.has(k)&&nd>1.7&&!(me&&me.distanceTo(D.p)<1.5)){RSL.doors.delete(k);if(openDoors.has(k)&&!doorAuto.has(k)){RSL.mute=far;try{toggleDoor(o);}finally{RSL.mute=0;}}}}};
{const s0=doorSound;doorSound=function(...a){if(RSL.mute)return;return s0(...a);};}
{const c0=commit;commit=function(...a){const r=c0(...a);if(RSL.on)RSL.dirty=.5;return r;};}
}
var rslMake,rstLot,rslMap,rslDoors;
