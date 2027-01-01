/* ---------- the purple monster runs on walls ----------
   The user's rule: along the walls as often as on the ground, and no break between the two.
   E.wl is set while it's on its way up, on or down from a wall; everything else (hunting, wandering) goes on as if it ran on the ground: mzRun(E,dt) takes the place of mzStep for running.
   The way: a line along the foot of the wall it runs beside, sampled every half metre (X on the wall's face at the ground, N out of the wall, S metres, C cell): straight on, round inside corners (radius RI), round wall ends and outside corners.
   W.s = how far along it is, W.a = how far across: below 0 on the floor (-a + RC metres from the wall), 0..RC*90 degrees round the hollow between floor and wall, above that up the wall. W.th = which way it's heading between along (0) and up (+).
   Its body stands on that curve (W.P, W.up, W.f), each foot looks for the real floor or wall under it (mzFoot), so they change over one after the other.
   Now and then (MZW.O) it goes on up and over the top, down the other side: W.go = where the middle of that wall is; W.c = how far round the top (0..PI, an ellipse over the coping), then crossing puts it on a new way on the other side. Never into a
   room, a hall, the camp or a part shut off by doors (there has to be a way there on foot as well); hunting, only when it's a short cut to you.
   When it hunts, the way has to lead along the cells towards you; where it doesn't any more, it's back on the floor by then. From the wall it leaps at you (13h1) or lets go (mzDrop). Under four legs it can't hold on. */
var MZW={on:true,T:[2.6,5.6],G:[.5,2.4],O:.6};/* seconds of running on the wall, on the ground before the next one; how often over the top */
{const V3=THREE.Vector3,PI=Math.PI,RC=.95,RI=1.0,QA=RC*PI/2,W0=MZ_T/2+.02,WP=.63,G_=()=>mzGrid(),_a=new V3(),_b=new V3(),_c=new V3(),_n=new V3(),same=(a,b)=>a.distanceToSquared(b)<1e-7,rnd=([a,b])=>a+(b-a)*Math.random();
const open=(c,s)=>MZ.open.has(mzEdge(c,G_().nb[c*4+s])),has=(c,s,P)=>{const k=G_().cor[c*4+s];return same(k[0],P)||same(k[1],P);};
const other=(c,s,P)=>{for(let k=0;k<4;k++)if(k!==s&&has(c,k,P))return k;return-1;},back=(n,c)=>{const nb=G_().nb;for(let k=0;k<4;k++)if(nb[n*4+k]===c)return k;return-1;};
/* one piece of wall seen from cell c, run along towards corner P1 */
const piece=(c,s,P1)=>{const k=G_().cor[c*4+s],A=same(k[1],P1)?k[0]:k[1],B=same(k[1],P1)?k[1]:k[0],m=A.clone().add(B).normalize(),t=B.clone().sub(A),L=t.length()*R;t.normalize();const n=mzCellDir(c,new V3()).sub(m);n.addScaledVector(m,-n.dot(m)).addScaledVector(t,-n.dot(t)).normalize();return{c,s,A:A.clone().multiplyScalar(R),B:B.clone().multiplyScalar(R),P:B,t,n,L};};
/* what comes after it, round the corner: turn = 0 inside corner, 1 straight on, 2 outside corner, 3 round the wall's end */
const after=p=>{let q=p.c,f=other(p.c,p.s,p.P),k=0;const via=[];for(;k<4;k++){if(f<0)return null;if(!open(q,f)){const cor=G_().cor[q*4+f],e=same(cor[0],p.P)?cor[1]:cor[0];return{p:piece(q,f,e),k,via};}const n=G_().nb[q*4+f],g=back(n,q);if(g<0)return null;via.push(n);q=n;f=other(n,g,p.P);}return null;};
/* cells from a to b */
const cellsTo=(a,b,max)=>{if(a===b)return[a];const nb=G_().nb,prev=new Map([[a,-1]]);let fr=[a];for(let d=0;d<max&&fr.length;d++){const nx=[];for(const c of fr)for(let s=0;s<4;s++){const n=nb[c*4+s];if(prev.has(n)||!MZ.open.has(mzEdge(c,n))||mzNoGo(n))continue;prev.set(n,c);if(n===b){const L=[n];while(L[0]!==a)L.unshift(prev.get(L[0]));return L;}nx.push(n);}fr=nx;}return null;};
/* the way from x metres along piece p on, about len metres; path: the cells it may go through, in order (null: any) */
function way(p,x,len,path){const W={X:[],N:[],S:[],C:[],Q:[],end:0},put=(P,n,c,q)=>{const i=W.X.length,v=P.clone().setLength(R);if(i){const d=v.distanceTo(W.X[i-1]);if(d<.02)return true;W.S.push(W.S[i-1]+d);}else W.S.push(0);/* room for its body beside the wall? */if(i>4&&W.S[i]>2){_a.copy(v).addScaledVector(n,1.5).normalize();if(mazePen(_a,.45,.8)>0){W.S.length=i;return false;}}W.X.push(v);W.N.push(n.clone().addScaledVector(_b.copy(v).normalize(),-n.dot(_b)).normalize());W.C.push(c);W.Q.push(q);return true;};
  const off=(p,x)=>{const e=Math.min(x,p.L-x),k=Math.max(0,Math.min(1,(1.0-e)/.5));return W0+(WP-W0)*k*k*(3-2*k);},on=(p,x)=>_c.copy(p.A).addScaledVector(p.t,x).addScaledVector(p.n,off(p,x)).clone();
  let pi=path?path.indexOf(p.c):0;if(pi<0)return null;for(let b=1.6;b>.3;b-=.5)put(_c.copy(p.A).addScaledVector(p.t,x-b).addScaledVector(p.n,off(p,Math.max(1,x-b))).clone(),p.n,p.c,null);W.s0=0;const i0=W.X.length;
  for(let g=0;g<9;g++){const nx=after(p);let ok=!!nx;if(nx)for(const c of nx.via){if(mzNoGo(c))ok=false;else if(path){if(path[pi+1]===c)pi++;else ok=false;}}
    let e=p.L-.05,C=null,q=nx&&nx.p;if(ok){if(nx.k===0){const cs=p.n.dot(q.n);C=p.n.clone().add(q.n).multiplyScalar((W0+RI)/(1+cs)).add(p.B);e=p.L+_a.copy(C).sub(p.B).dot(p.t);}else if(nx.k>1)e=p.L;}else e=p.L-.7;
    for(let y=x;y<e-.12;y+=Math.min(.5,Math.max(.13,e-y)))if(!put(on(p,y),p.n,p.c,[p,y])){ok=false;break;}
    if(W.X.length===i0+1&&g===0)W.s0=W.S[i0];if(!ok)break;x=0;
    if(nx.k===0){for(let i=0;i<=5;i++){const n=_n.copy(p.n).lerp(q.n,i/5).normalize();if(!put(C.clone().addScaledVector(n,-RI),n.clone(),q.c,null))break;}x=_a.copy(C).sub(q.A).dot(q.t)+.2;}
    else if(nx.k===1){x=.35;}
    else{const an=nx.k===3?PI:Math.acos(Math.max(-1,Math.min(1,p.n.dot(q.n)))),m=nx.k===3?8:5;for(let i=0;i<=m;i++){const a=an*i/m,n=p.n.clone().multiplyScalar(Math.cos(a)).addScaledVector(p.t,Math.sin(a));if(!put(p.B.clone().addScaledVector(n,WP),n,i*2<m?p.c:q.c,null))break;}x=.2;}
    p=q;if(W.S[W.S.length-1]-W.S[i0]>len)break;}
  if(W.X.length<i0+3||!W.Q[i0])return null;W.s0=W.S[i0];W.end=W.S[W.S.length-1];return W;}
/* where it is on it: X, N, T (along) at s */
const at=(W,s,o)=>{const S=W.S,m=S.length-1;let i=o===W?W.i||0:Math.min(m-1,Math.max(0,W.i||0));while(i>0&&S[i]>s)i--;while(i<m-1&&S[i+1]<s)i++;const k=Math.max(0,Math.min(1,(s-S[i])/(S[i+1]-S[i]||1)));o.x.copy(W.X[i]).lerp(W.X[i+1],k);o.n.copy(W.N[i]).lerp(W.N[i+1],k).normalize();/* the direction eased from one stretch to the next */o.t.copy(W.X[i+1]).sub(W.X[i]);if(k>.5&&i<m-1)o.t.normalize().lerp(_a.copy(W.X[i+2]).sub(W.X[i+1]).normalize(),k-.5);else if(k<.5&&i>0)o.t.normalize().lerp(_a.copy(W.X[i]).sub(W.X[i-1]).normalize(),.5-k);o.t.normalize();return i;};
const place=(E,W)=>{W.i=at(W,W.s,W);if(W.c!=null)return top(E,W);const a=W.a,tk=Math.max(0,Math.min(1,a-A1+1.1)),ph=Math.max(0,Math.min(PI/2,a/RC)),sn=Math.sin(ph),cs=Math.cos(ph),g=_b.copy(W.x).normalize().clone(),out=a<0?RC-a:RC*(1-sn),y=a<0?0:RC*(1-cs)+Math.max(0,a-QA);W.y=y;
  W.P.copy(W.x).addScaledVector(W.n,out+(TA-W0)*tk*tk*(3-2*tk)*(tk>0?1:0)).setLength(R+y+(y<.01?Math.max(0,groundH(g)):0));W.up.copy(W.n).multiplyScalar(sn).addScaledVector(g,cs).normalize();const ct=Math.cos(W.th),st=Math.sin(W.th);W.f.copy(W.t).multiplyScalar(ct).addScaledVector(W.n,-cs*st).addScaledVector(g,sn*st);W.f.addScaledVector(W.up,-W.f.dot(W.up)).normalize();
  E.p.copy(W.P).normalize();E.h.copy(W.t).multiplyScalar(ct).addScaledVector(W.n,-Math.max(.05,cs)*st);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();const c=W.C[W.i];if(c!==E.cell){E.prevCell=E.cell;E.cell=c;}E.to=-1;};
globalThis.mzWallAt=place;const top=(E,W)=>{const g=_b.copy(W.x).normalize().clone(),c=Math.cos(W.c),n=Math.sin(W.c),l=Math.hypot(TA*n,TB*c),ct=Math.cos(W.th),st=Math.sin(W.th);W.y=TY+TB*n;W.P.copy(W.x).addScaledVector(W.n,TA*c-W0).setLength(R+W.y);W.up.copy(W.n).multiplyScalar(c/TA).addScaledVector(g,n/TB).normalize();W.f.copy(W.t).multiplyScalar(ct).addScaledVector(W.n,-TA*n/l*st).addScaledVector(g,TB*c/l*st).normalize();E.p.copy(W.P).normalize();E.h.copy(W.t).multiplyScalar(ct).addScaledVector(W.n,-Math.max(.05,n)*st);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.cell=c>0?W.go.p.c:W.go.m;E.to=-1;};
const fresh=o=>Object.assign(o,{x:new V3(),n:new V3(),t:new V3(),P:new V3(),up:new V3(),f:new V3()});
const hunts=E=>E.mode==='chase'||E.mode==='jump'||E.mode==='sting'||E.mode==='attack';
const plan=E=>hunts(E)&&fp?cellsTo(E.cell,mzCellOf(fp.p),16):null;
const can=E=>MZW.on&&!E.hall&&!E.den&&!E.dead&&!(E.role&&E.role!=='prowl'&&E.role!=='runt'&&E.role!=='shield')&&!(E.scare>0)&&mzLegsLeft(E)>=4;
/* is there a wall it's already running beside? */
function look(E){const path=plan(E);if(hunts(E)&&!path){return null;}let b=null;const p=_c.copy(E.p).multiplyScalar(R).clone();for(let s=0;s<4;s++){if(open(E.cell,s))continue;const cor=G_().cor[E.cell*4+s];let q=piece(E.cell,s,cor[1]);let d=E.h.dot(q.t);if(d<0){q=piece(E.cell,s,cor[0]);d=-d;}if(d<.5)continue;const v=_a.copy(p).sub(q.A),x=v.dot(q.t),o=v.dot(q.n)-W0;if(o<RC||o>4.3||x<0||x>q.L)continue;const w=way(q,x,13,path);if(!w||w.end-w.s0<4.2+o*.7)continue;const sc=d-o*.12+Math.min(.3,(w.end-w.s0)*.02);if(!b||sc>b[0])b=[sc,w,o,q];}
  if(!b)return null;const W=fresh(b[1]);W.s=W.s0;at(W,W.s,W);W.a=RC-_a.copy(p).sub(W.x).dot(W.n);W.th=Math.asin(Math.max(-.95,Math.min(.95,-E.h.dot(b[3].n))));W.T=rnd(MZW.T);W.at=QA+.5+Math.random()*1.9;W.re=.4;return W;}
/* over the top: TA half as wide as the curve it runs on, TB how high over TY; the coping itself is TW either side, TH high */
const TA=.80,TB=.75,TY=7.6,TW=.63,TH=7.92,A1=QA+TY-RC;
function over(E,W){const Q=W.Q[W.i||0];if(!Q||W.a<QA||Q[1]<1.2||Q[1]>Q[0].L-2.6)return;W.ov=0;/* one try a run */const p=Q[0],m=G_().nb[p.c*4+p.s],bad=c=>mzNoGo(c)||(MZRD.on?!MZRD.F.cells.has(c)||!!MZRD.F.hall&&MZRD.F.hall.cells.includes(c):MZ.safe.has(c)||MZRMcell(state,c));if(bad(m)||bad(p.c)||mzWallH(p.c,m)!==MZ_H||!MZRD.on&&MZRMcrk(state,mzEdge(p.c,m)))return;
  if(hunts(E)){if(!fp)return;const me=mzCellOf(fp.p),a=cellsTo(p.c,me,16),b=cellsTo(m,me,16);if(!a||!b||b.length>a.length-2)return;}else if(!cellsTo(p.c,m,40))return;
  W.go={p,m,k:G_().cor[p.c*4+p.s]};}
const crossed=(E,W)=>{const{p,m}=W.go,G=G_();let s=-1;for(let k=0;k<4;k++)if(G.nb[m*4+k]===p.c)s=k;const q=s<0?null:piece(m,s,p.P),x=_a.copy(W.P).sub(q?q.A:W.P).dot(p.t),n=q&&way(q,Math.max(.1,Math.min(q.L-.3,x)),13,null);E.cell=m;if(!n){W.c=null;W.go=null;W.n.negate();W.a=A1;W.y=TY;mzDrop(E);return false;}
  const o=fresh(n);o.s=n.s0;o.a=A1;o.th=-W.th;o.T=hunts(E)?.6:rnd(MZW.T)*.6;o.at=QA+.5+Math.random()*1.9;o.re=1.2;o.ov=0;o.dn=1;E.wl=o;place(E,o);return true;};
/* run: on the ground, on the wall, from one to the other */
globalThis.mzRun=(E,dt)=>{let W=E.wl;if(!W){const go=E.sp>1&&!(E.j&&E.j.ph==='fly')&&(E.mode==='wander'||E.mode==='chase')&&can(E);if(go){E.wt=(E.wt==null?rnd(MZW.G)*Math.random():E.wt)-dt;if(E.wt<=0&&(E.mode==='wander'||E.near>3.2)&&(E.wq=(E.wq||0)-dt)<=0){E.wq=.12;W=E.wl=look(E);if(W)place(E,W);}}if(!W)return mzStep(E,E.sp*dt);}
  if(W.a>.3&&!can(E)){mzDrop(E);return false;}
  const v=E.sp||0;
  if(W.c!=null){const n=Math.sin(W.c),c=Math.cos(W.c);W.s+=v*dt*Math.cos(W.th);W.c+=v*dt*Math.sin(W.th)/Math.hypot(TA*n,TB*c);W.th+=Math.max(-dt*5,Math.min(dt*5,1.3-W.th));if(W.c>=PI)return crossed(E,W);place(E,W);return true;}
  if(W.go){if(!can(E)||E.mode==='sting'||W.a<QA)W.go=null;else{W.th+=Math.max(-dt*6,Math.min(dt*6,1.4-W.th));W.s+=v*dt*Math.cos(W.th);W.a+=v*dt*Math.sin(W.th);if(W.s>=W.end-.3)W.go=null;else{if(W.a>=A1){W.c=0;W.a=A1;}place(E,W);return true;}}}
  if(W.ov==null&&W.a>QA+.3){if(Math.random()<MZW.O)over(E,W);W.ov=0;}
  if(v>.3)W.T-=dt;/* the way goes on, or changes with you */W.re-=dt;let Q=W.Q[W.i||0];const Q1=W.Q[(W.i||0)+1];if(!Q1||Q&&Q1[0]!==Q[0])Q=null;/* not in the middle of a corner */if((W.re<=0&&hunts(E)||W.end-W.s<7&&!W.last)&&Q&&!(E.mode==='jump')){W.re=.35;const path=plan(E),x=Q[1]+(W.s-W.S[W.i]);let w=null;if(!hunts(E)||path)w=way(Q[0],Math.min(Q[0].L-.1,x),13,path);if(w){for(const k of['X','N','S','C','Q','end'])W[k]=w[k];W.s=w.s0;W.i=0;W.last=!hunts(E)&&w.end-w.s0<7;}else W.end=Math.min(W.end,W.s+Math.max(1.5,(W.a+.3)*.75+1));}
  const rem=W.end-W.s,want=W.T>0&&can(E)?Math.min(W.at,(rem-1.3)*1.05):-.5;if(W.dn&&W.a<4)W.dn=0;const lm=W.dn?1.42:1.02,tt=W.hg!=null?W.hg:Math.max(-lm,Math.min(lm,(want-W.a)*(W.a<QA&&want>0?1.6:1.15))),r=dt*(2+v*1.3);W.th+=Math.max(-r,Math.min(r,tt-W.th));
  /* out from the wall the way round a corner is longer or shorter */{const i=W.i||0,o=W.a<0?RC-W.a:RC*(1-Math.sin(Math.min(PI/2,W.a/RC))),d=W.N[i+1]?_a.copy(W.N[i+1]).sub(W.N[i]).dot(W.t)/(W.S[i+1]-W.S[i]):0;W.s+=v*dt*Math.cos(W.th)/Math.max(.45,1+o*d);}W.a+=v*dt*Math.sin(W.th);if(W.a<-3.5)W.a=-3.5;
  if(W.s>=W.end-.05){if(W.a>.3){place(E,W);mzDrop(E);return false;}place(E,W);off(E);return true;}
  place(E,W);if(want<0&&W.a<=-.12)off(E);return true;};
const off=E=>{E.wl=null;E.wt=rnd(MZW.G);E.to=-1;E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();};
/* put on a wall at once, somewhere in its cell (when nobody sees it yet) */
globalThis.mzWallPut=E=>{if(!can(E)||E.mode!=='wander')return;const s0=Math.floor(Math.random()*4);for(let k=0;k<4;k++){const s=(s0+k)%4;if(open(E.cell,s))continue;const q=piece(E.cell,s,G_().cor[E.cell*4+s][k&1]),w=way(q,1+Math.random()*2,13,null);if(!w||w.end-w.s0<6)continue;const W=E.wl=fresh(w);W.s=w.s0;W.th=0;W.T=rnd(MZW.T);W.at=W.a=QA+.55+Math.random()*1.9;W.re=.4;place(E,W);return;}};
/* the real floor or wall under a foot (q, world: changed) */
/* over the top: straight down on the coping, or in from the side */
const topFoot=(W,q)=>{const p=W.x,u=_c.copy(q).sub(p).dot(W.n)+W0,y=q.length()-R,s=W.c!=null?(Math.cos(W.c)>=0?1:-1):1;if(y>TH-.25||Math.abs(u)<TW){const cu=Math.max(-TW,Math.min(TW,u));return q.addScaledVector(W.n,cu-u).setLength(R+TH);}return q.addScaledVector(W.n,(u>0?1:-1)*(W0+.02)-u);};
const F_={x:new V3(),n:new V3(),t:new V3()};
globalThis.mzFoot=(W,q)=>{if(W.c!=null||W.a>A1-1.4)return topFoot(W,q);at(W,W.s+_c.copy(q).sub(W.P).dot(W.t),F_);const N=F_.n,o=_c.copy(q).sub(F_.x).dot(N),y=q.length()-R,g=_n.copy(q).normalize();if(o<0||y<0){if(o<0)q.addScaledVector(N,-o);if(y<0)q.setLength(R);return q;}const wn=W.up.dot(N),wg=W.up.dot(g);let l=1e9;if(wn>.08)l=o/wn;if(wg>.08)l=Math.min(l,y/wg);return l<2?q.addScaledVector(W.up,-l):q;};
}
{const t0=mazeTick;mazeTick=function(dt){t0(dt);if(MZ.on)mzShadows();else if(MZSH.w){MZSH.w=0;for(const m of MZSH)m.visible=false;}};}

/* knocked out above ground: when you come to in the clearing, those that got you don't stand waiting at its edge; whoever is near it has gone elsewhere (it's behind the black picture) */
{const w0=hpWake;hpWake=function(){w0();if(!MZ.on||MZRD.on||!state.maze)return;profile.hp=hpMax();if(COMZ.g)return;mzAway();};globalThis.mzAway=()=>{const L=new THREE.Vector3(...state.landing).normalize();for(const E of MZ.mons){if(E.dead||E.hall||E.role||E.p.angleTo(L)*R>38)continue;E.cell=mzRandomCell(40);E.p.copy(mzCellDir(E.cell));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.prevCell=E.to=-1;E.mode='wander';E.wl=E.j=E.tail=E.drop=null;E.hop=E.sp=E.mad=0;if(E.vel)E.vel.set(0,0,0);}};}
