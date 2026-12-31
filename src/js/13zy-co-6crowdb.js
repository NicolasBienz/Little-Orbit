/* ---------- what works on the host's planet, his guests see working (13zy-co-6crowdb): placed things, goods on belts, machines, his robots ---------- the frame of it: 13zy-co-6crowd, the table: notes/friends.md
   Belts: the guest's game moves the goods along by itself with the belts' own code (12zt1b), so hardly anything is sent. The host tells what lies on a piece when something new comes out of a machine, when it stops or goes on, and every 4 s.
   A guest's machines make, take and sell nothing: only what they look like is told (R.busy, the sign over them). Nothing of it reaches his own bag or his save. */
{
const V3=THREE.Vector3,{SRC,KIND,put,now,on,ev,EV,E,pos,word,mAt,LET,MOD}=COC,{num,int,obj}=CO.C,rnd=Math.round,_a=new V3(),_b=new V3();
/* ================= what a placed thing is doing: its moving parts, its fire, the goods on a shelf ================= */
let zL=[],zT=0,tW=0;/* the rides turn by the clock of the game that draws them: his, or his visitors would sit beside their seats */const RIDE=/^bg(carou|wheel)$/;const RS=['T','n','turn','k'],hits=new WeakMap();
SRC.push(()=>{if((zT-=1)<0){zT=12;zL=[];for(const[k,o]of objs.items){const r=state.items[k];if(r&&(o.userData.ht||RIDE.test(r.type)||r.type==='arcade'||RXB.W.has(r)||r.fid&&BZV.box(r)))zL.push([k,o,r]);}zL.length=Math.min(zL.length,400);}const n0=RXB.now();{const w=rnd(CO.now()-clock.elapsedTime*1000);if(Math.abs(w-tW)>50)tW=w;}
  for(const[k,o,r]of zL){if(!o.parent)continue;const H=o.userData.ht,d={},m=[0,0,0],W=RXB.W.get(r);if(RIDE.test(r.type))d.w=tW;if(r.type==='arcade'){const b=ACD.best(ACD.idOf(r));if(b.length)d.a=b.slice(0,5);}if(H){let c=hits.get(H);if(!c)hits.set(H,c={h:H.hit,n:0});if(H.hit<c.h-.05)c.n=(c.n+1)%99;c.h=H.hit;if(H.on)d.o=1;if(H.n!=null)d.n=rnd(H.n*20);if(H.d)d.d=rnd(H.d*20);if(c.n)d.h=c.n;m[0]=rnd((+H.u||0)*100);m[1]=rnd((+H.yaw||0)*50);m[2]=rnd((+H.hy||0)*50);}
    if(W){const q=W.co||(W.co={});for(const y of['run','load','ring'])if(W[y]!==q[y]){q[y]=W[y];q[y+1]=(now()+rnd(((W[y]||0)-n0)*1000)+MOD)%MOD;}for(const y of['run','load'])if(W[y]>n0)d[y[0]]=q[y+1];if(W.ring&&n0-W.ring<2)d.g=q.ring1;const x=RS.map(y=>typeof W[y]==='number'?rnd(W[y]*20):null);if(x.some(v=>v!=null))d.x=x;}
    const F=r.fid&&BZV.box(r);if(F&&F.s){const V=BZV.B.find(V=>V.kind==='store'),R_=V&&V.res;d.s=F.s.slice(0,24).map(q=>{const n=q?Math.min(3,frAll(q)-(R_&&R_[r.fid+'|'+q.k]||0)):0;return n>0?[q.k,n]:0;});}
    put(o,'z',o.getWorldPosition(_a),m,d,o.coI||(o.coI=['z',k]));}});
/* an hour of the host's clock (ms, round and round) as one of our things' clocks (s) */const back=v=>{let d=v-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return RXB.now()+d/1000;};
KIND.z={n:()=>3,info:a=>Array.isArray(a)&&typeof a[1]==='string'&&a[1].length<90?['z',a[1]]:null,st:s=>{s=obj(s);if(!s)return null;const t=v=>v==null?null:num(v,0,MOD);return{on:s.o?1:0,n:s.n==null?null:num(s.n,-2e4,2e4)/20,d:num(s.d,-2e3,2e3)/20,h:int(s.h,0,99),r:t(s.r),l:t(s.l),g:t(s.g),w:s.w==null?null:num(s.w,0,1e14),a:Array.isArray(s.a)?s.a.slice(0,5).map(v=>int(v,0,1e9)):null,x:Array.isArray(s.x)&&s.x.length===4?s.x.map(v=>v==null?null:num(v,-2e4,2e4)/20):null,s:Array.isArray(s.s)?s.s.slice(0,24).map(q=>Array.isArray(q)&&typeof q[0]==='string'&&q[0].length<60&&itemOk(q[0])?{k:q[0],b:[[int(q[1],1,3),9e15]]}:null):null};},
  make(){},set(e){e.nw=1;},step(e){const o=objs.items.get(e.info[1]),r=state.items[e.info[1]];if(!o||!r)return;if(e.o!==o){e.o=o;e.nw=1;}const s=e.st,H=o.userData.ht,U=o.userData;if(s.w!=null&&RIDE.test(r.type)&&U.anim&&U.anim!==e.an){const a=U.anim;e.a0=a;e.an=U.anim=()=>a((CO.now()-e.st.w)/1000-.2);}if(H){if(e.H!==H){e.H=H;e.nw=1;}const m=e.m0,n=e.m1,g=(i,k)=>(m[i]+(n[i]-m[i])*e.k)/k;H.u=g(0,100);if(m[1]||n[1])H.yaw=g(1,50);if(m[2]||n[2])H.hy=g(2,50);}
    if(!e.nw)return;e.nw=0;if(r.type==='arcade')(ACD.his=ACD.his||{})[ACD.idOf(r)]=s.a||[];if(H){H.on=s.on;H.n=s.n;H.d=s.d;if(e.h0!=null&&e.h0!==s.h)H.hit=0;e.h0=s.h;}if(s.r!=null||s.l!=null||s.g!=null||s.x||RXB.W.has(r)){const W=RXB.st(r);W.run=s.r!=null?back(s.r):0;if(s.l!=null)W.load=back(s.l);if(s.g!=null)W.ring=back(s.g);if(s.x)RS.forEach((y,i)=>{if(s.x[i]!=null)W[y]=s.x[i];});}
    if(s.s){if(!COC.F)COC.F=new Map();COC.F.set(r,{s:s.s});}else if(COC.F)COC.F.delete(r);},
  drop(e){if(e.an&&e.o&&e.o.userData.anim===e.an)e.o.userData.anim=e.a0;const r=state&&state.items&&state.items[e.info[1]],H=e.H;if(H)H.on=0;if(r&&RXB.W.has(r))RXB.st(r).run=0;}};
const itemOk=k=>typeof ITEM_BY!=='undefined'&&Object.hasOwn(ITEM_BY,k)||!!PLATES[k]||RSP.has(k)||!!(nameOf(k)&&nameOf(k)!==k);COC.END.push(()=>{COC.F=null;ACD.his=null;});
/* ================= plates on the small belts (12zt2-supply): one entry for each line of belts that lead into one another. Both games move the plates by the same code; the host tells what lies there when a plate comes or goes, when the fridge at the end fills up, and every 4 s. SBT.co = {belt: [plates]} at the guest's ================= */
{const on_=new WeakMap(),LN=new Map();
SRC.push(()=>{const D=profile.sbelts&&profile.sbelts[here()];if(!D){LN.clear();return;}const G=new Map();for(const k in D){const n=SBT.nodes.get(k);if(!n||!D[k].length)continue;let m=n,z=k;const seen=new Set();while(m.next&&!seen.has(m.k)){seen.add(m.k);m=m.next;}if(m.next){/* a ring */const a=m;z=m.k;for(let q=m.next;q!==a;q=q.next)if(q.k<z)z=q.k;m=SBT.nodes.get(z);}else z=m.k;let g=G.get(z);if(!g)G.set(z,g={m,L:[]});g.L.push(k);}
  for(const z of LN.keys())if(!G.has(z))LN.delete(z);
  for(const[z,g]of G){const o=objs.items.get(g.L[g.L.length>>1]);if(!o)continue;let c=LN.get(z);if(!c)LN.set(z,c={t:0,n:-1,f:0,i:['s',z],st:null});let n=0,nw=0;for(const k of g.L)for(const q of D[k]){n++;if(on_.get(q)!==c){on_.set(q,c);nw=1;}}const last=D[g.m.k]&&D[g.m.k][0],f=g.m.fridge&&last&&!sbFrRoom(g.m.fridge,last.k)?1:0;
    if(nw||n!==c.n||f!==c.f||--c.t<0){c.n=n;c.f=f;c.t=24;let a=0;const b=[];for(const k of g.L){if(a>=80)break;const L=D[k].slice(0,80-a);a+=L.length;b.push([k,...L.flatMap(q=>[q.k,rnd(q.p*200)])]);}c.st={b,f};}
    put(c,'s',o.position,NIL,c.st,c.i);}});
const room=()=>{SBT.coF=new Set();const C={};for(const e of E.values())if(e.K===KIND.s&&e.B){for(const k in e.B)(C[k]=C[k]||[]).push(...e.B[k]);if(!e.st.f)SBT.coF.add(e.info[1]);}for(const k in C)C[k].sort((a,b)=>b.p-a.p);SBT.co=C;};
KIND.s={n:()=>1,info:a=>Array.isArray(a)&&typeof a[1]==='string'&&a[1].length<90?['s',a[1]]:null,st:s=>{s=obj(s);if(!s||!Array.isArray(s.b))return null;let n=0;const b=[];for(const l of s.b.slice(0,80))if(Array.isArray(l)&&typeof l[0]==='string'&&l[0].length<90&&l[0]!=='__proto__'){const L=[];for(let i=1;i+1<l.length&&n<80;i+=2)if(typeof l[i]==='string'&&Object.hasOwn(PLATES,l[i])){n++;L.push([l[i],num(l[i+1],0,200)/200]);}b.push([l[0],L]);}return{b,f:s.f?1:0};},
  make(){},set(e){/* the plates he has go on; only what's new is made */const old=[];if(SBT.co&&e.B)for(const k in SBT.co)for(const c of SBT.co[k])if(c.e_===e)old.push([k,c]);const B={};for(const[k,L]of e.st.b)B[k]=L.map(([d,p])=>{let j=-1,b=9;old.forEach(([q,c],i)=>{if(c.k!==d)return;const w=q===k?Math.abs(c.p-p):1.5;if(w<b){b=w;j=i;}});if(j<0)return{k:d,p,e:9e15,e_:e};const c=old.splice(j,1)[0][1];if(b>.08)c.p=p;return c;});e.B=B;
    /* the other lines as they are now */for(const x of E.values())if(x!==e&&x.K===KIND.s&&x.B&&SBT.co){const N={};for(const k in SBT.co)for(const c of SBT.co[k])if(c.e_===x)(N[k]=N[k]||[]).push(c);x.B=N;}room();},
  step(){},drop(e){e.B=null;e.off=1;if(SBT.co)for(const k in SBT.co){SBT.co[k]=SBT.co[k].filter(c=>c.e_!==e);if(!SBT.co[k].length)delete SBT.co[k];}}};
COC.END.push(()=>{SBT.co=null;});}
/* ================= belts and machines ================= */
const mine=()=>FAC.world!=='friend',GOOD=t=>typeof t==='string'&&Object.hasOwn(FAC_GOODS,t);
SRC.push(()=>{if(!FAC.nodes.size||FAC.world!==here())return;const fed=new Set();for(const N of FAC.nodes.values())if(N.mach)for(const l of N.outB)fed.add(l);
  for(const N of FAC.nodes.values()){if(N.walk)continue;const o=objs.items.get(N.k),R_=N.R;if(!o)continue;const c=R_.co||(R_.co={t:rnd(Math.random()*24),w:-1,e:[],z:[],d:[],i:['b',N.k],st:{}});let d=null;
    if(N.lanes.length){let w=0,f=0,nw=0,n=0;N.lanes.forEach((l,i)=>{const x=l.items[0],y=l.items[l.items.length-1];n+=l.items.length;if(fed.has(l)){f|=1<<i;if(y&&y!==c.z[i]&&y.d<l.v*2)nw=1;}c.z[i]=y;if(x&&x===c.e[i]&&x.d-c.d[i]<l.v*.02)w|=1<<i;c.e[i]=x;c.d[i]=x?x.d:0;});
      if(w!==c.w||nw||++c.t>=24&&(n||c.n)){c.w=w;c.n=n;c.t=0;d={h:w,f};const I=[];let k=0;for(const l of N.lanes){let g=null;for(const x of l.items){if(k++>=60)break;if(!g||g[1]!==x.t)I.push(g=[l.i,x.t]);g.push(rnd(x.d*50));}}if(I.length)d.i=I;c.st=d;}}
    else{d=c.st={};if(R_.busy>0||N.kind==='steam'&&R_.burn>0)d.b=1;if(R_.out>=FAC_OUT_MAX)d.o=1;if(R_.blink>0)d.k=1;if(R_.stk>=FSG_WAIT){const s=facStuck(N);if(s)d.s=s;}}
    put(R_,'b',o.position,NIL,c.st,c.i);}});
const NIL=[0],FHB=['wind','need','power','full','wrong'];
KIND.b={n:m=>m.length===1?1:0,info:a=>Array.isArray(a)&&typeof a[1]==='string'&&a[1].length<90?['b',a[1]]:null,
  st:s=>{s=obj(s);if(!s)return null;const I=[];let n=0;for(const g of Array.isArray(s.i)?s.i.slice(0,60):[])if(Array.isArray(g)&&GOOD(g[1]))for(const d of g.slice(2,62))if(n++<60)I.push([int(g[0],0,5),g[1],num(d,0,5e3)/50]);return{h:int(s.h,0,63),f:int(s.f,0,63),i:I,b:s.b?1:0,o:s.o?1:0,k:s.k?1:0,s:Array.isArray(s.s)&&FHB.includes(s.s[0])?GOOD(s.s[1])?[s.s[0],s.s[1]]:s.s[0]==='need'||s.s[0]==='full'||s.s[0]==='wrong'?null:[s.s[0]]:null};},
  make(){},set(e){e.nw=1;},
  step(e){if(!e.nw&&e.N===FAC.nodes.get(e.info[1]))return;const N=FAC.nodes.get(e.info[1]),s=e.st;if(!N||mine())return;const R_=N.R,first=e.R!==R_;e.R=R_;e.N=N;if(!e.nw)return;e.nw=0;R_.cw=s.h;R_.busy=s.b;if(N.kind==='steam')R_.burn=s.b;R_.out=s.o?FAC_OUT_MAX:0;R_.cs=s.s;if(s.k)R_.blink=.3;
    for(const l of N.lanes){const L=l.items,W=[],fed=s.f>>l.i&1,used=new Set();for(const[i,t,d]of s.i){if(i!==l.i)continue;const D=Math.min(l.L,d);let x=null,b=.6;for(const y of L)if(!used.has(y)&&y.t===t&&Math.abs(y.d-D)<b){b=Math.abs(y.d-D);x=y;}
        if(x){used.add(x);if(b>.04){const p=facAt(l,x.d,_b);x.d=D;if(!x.o)facHop(x,l,p,.4);}W.push(x);continue;}
        /* it is just coming over from the belt before, or has gone on to the next one already */if(!first&&!fed&&D<.35||!first&&D>l.L-.35&&!(s.h>>l.i&1))continue;const y={t,d:D};if(fed&&D<l.v*.5){const a=laneAt(l,0,{}),o=objs.items.get(N.k);if(o)facHop(y,l,_b.set(a.x-a.tx*.36,a.y-a.ty*.36,a.z-a.tz*.36).applyMatrix4(o.matrixWorld),.36/l.v);}W.push(y);}
      for(const y of L)if(!used.has(y)&&(y.d>l.L-.35||y.d<.35)&&!first)W.push(y);W.sort((a,b)=>b.d-a.d);l.items.length=0;l.items.push(...W.slice(0,80));}},
  drop(e){const N=e.N;if(!N)return;for(const l of N.lanes)l.items.length=0;N.R.busy=0;N.R.cs=null;}};
/* at a guest's: the belts run, the machines only look as if */
{const s0=facStep;facStep=function(dt){if(mine())return s0(dt);const M=[];for(const N of FAC.nodes.values())if(N.mach){M.push(N);N.mach=0;if(N.R.blink>0)N.R.blink-=dt;}try{s0(dt);}finally{for(const N of M)N.mach=1;}};
 const h0=facHand;facHand=function(l){if(!mine()&&l.N.R.cw>>l.i&1)return false;return h0.apply(this,arguments);};
 const t0=facTake;facTake=function(){return mine()?t0.apply(this,arguments):true;};
 const b0=facBack;facBack=function(){if(mine())return b0.apply(this,arguments);};
 const k0=facKeep;facKeep=function(){if(mine())return k0();};const v0=facSave;facSave=function(){if(mine())return v0();FAC.fall.length=0;};
 const j0=facJam;facJam=function(dt){if(mine())return j0(dt);};const w0=facStuck;facStuck=function(N){return mine()?w0(N):N.R.cs||null;};}
/* ================= his robots ================= */
const f1=v=>rnd(v*100);let J=null;const RL=()=>[...E.values()].filter(e=>e.K===KIND.r);
SRC.push(()=>{if(RB.w)for(const N of RB.L)if(N.on&&!N.new){const d={};if(N.pose&&N.pose!=='stand')d.p=N.pose;if(N.item)d.i=N.item;if(N.sit)d.s=f1(N.sit);if(N.talk>MCLIFE.t)d.t=1;if(N.mood<0)d.m=1;
  put(N,'r',N.p,[rnd(N.p.x*200),rnd(N.p.y*200),rnd(N.p.z*200),f1(N.f.x),f1(N.f.y),f1(N.f.z)],d,N.coI||(N.coI=[N.kind,N.cols.slice(0,8),N.flags,f1(N.sc)]));}});
{const b0=mcrBub;mcrBub=function(N,k,s=1.7,p){if(CO.role==='host'&&CO.P.size&&N&&!p&&RB.L.includes(N)&&N.co!==1)ev(N.p,['m',COC.id(N),MCBUB.indexOf(k),rnd(s*10)]);return b0.apply(this,arguments);};
EV.m=d=>{const e=E.get(d[1]),k=MCBUB[int(d[2],0,30)];if(e&&e.K===KIND.r&&e.N&&k)rbIn(()=>mcrBub(e.N,k,num(d[3],1,80)/10));};}
KIND.r={n:m=>m.length===6?6:0,info:a=>Array.isArray(a)&&typeof a[0]==='string'&&Object.hasOwn(MCK,a[0])?[a[0],(Array.isArray(a[1])?a[1]:[]).slice(0,8).map(c=>int(c,0,0xffffff)),int(a[2],0,1e6),num(a[3],30,300)/100]:null,
  st:s=>{s=obj(s);return s?{p:Object.hasOwn(MCRP,LET(s.p))?s.p:'stand',i:int(s.i,0,40),s:num(s.s,0,200)/100,t:s.t?1:0,m:s.m?1:0}:null;},
  make(e){if(RL().length>3)throw new Error('too many robots');},set(){},
  step(e){const k=e.info[0];if(!RBCTX[0][1].k[k]){if(!J)J=rbBuild(k);return;}let N=e.N;if(!N){N=e.N=rbIn(()=>mcrNew(k,{cols:e.info[1].slice(),flags:e.info[2],sc:e.info[3]}));N.still=1;N.co=1;}
    pos(e,N.p);const a=e.m0,b=e.m1;N.f.set(a[3]+(b[3]-a[3])*e.k,a[4]+(b[4]-a[4])*e.k,a[5]+(b[5]-a[5])*e.k).normalize();N.v=e.spd||0;const s=e.st;N.pose=s.p;N.item=s.i;N.sit=s.s;N.talk=s.t?MCLIFE.t+.5:0;N.mood=s.m?-.6:0;},
  drop(e){const i=RB.L.indexOf(e.N);if(i>=0)RB.L.splice(i,1);}};
COC.DRAW.push(dt=>{if(J&&J.next().done)J=null;const L=RL();if(L.length||KIND.r.on)rbIn(()=>{KIND.r.on=L.length;if(!MCR.root)return;MCR.root.visible=L.length>0;MCLIFE.t+=dt;mcrPoseAll(dt,MCLIFE.t);mcrBubTick(dt);mcrDraw();});});
COC.END.push(()=>{J=null;KIND.r.on=0;if(RBCTX[0][1].root)RBCTX[0][1].root.visible=false;});
/* ================= the restaurant's menu card (13zx-biz-rest-8-menu3): the board over the till, cards on the tables and in the guests' hands, the chalkboard ================= */
const X=RMC.co,_q=new THREE.Quaternion(),r2=v=>rnd(v*200),at=(p,q)=>[r2(p.x),r2(p.y),r2(p.z),r2(q.x),r2(q.y),r2(q.z),r2(q.w)],un=a=>({p:new V3(a[0]/200,a[1]/200,a[2]/200),q:new THREE.Quaternion(a[3],a[4],a[5],a[6]).normalize()});let CARD=null;const h0=RMC.host;RMC.host=w=>w==='friend'?CARD:h0?h0(w):null;
SRC.push(()=>{const K=X.now();if(!K||!RSL.V||!RSL.ready)return;let c=K.coS;if(!c||(c.t-=1)<0){const S=RMC.shown(),g=S?RMC.sig(S):'';if(!S)return;if(!c||c.s!==g)c=K.coS={s:g,st:{l:S.look,n:S.title.slice(0,40),h:S.hot||'',d:S.lines.map(q=>[q.id,rnd(q.price),q.out?1:0])}};c.t=5;}
  if(!K.coI)K.coI=[K.B?[...at(K.B.position,K.B.quaternion),rnd(K.hw*100)]:0,K.sp.slice(0,30).map(z=>at(z.p,z.q))];put(K,'c',K.B?K.B.position:K.sp.length?K.sp[0].p:_a.copy(K.V.till.p),NIL,c.st,K.coI);});
KIND.c={n:m=>m.length===1?1:0,info:a=>{if(!Array.isArray(a))return null;const b=mAt(a[0],8);return{b,t:(Array.isArray(a[1])?a[1]:[]).slice(0,30).map(t=>mAt(t,7)).filter(Boolean)};},
  st:s=>{s=obj(s);if(!s)return null;const d=(Array.isArray(s.d)?s.d:[]).slice(0,RMC.MOST).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Object.hasOwn(PLATES,q[0])).map(q=>[q[0],int(q[1],0,1e7),q[2]?1:0]);return{l:typeof s.l==='string'&&Object.hasOwn(RMC.LOOK,s.l)?s.l:'plain',n:CO.C.txt(s.n,40)||'Restaurant',h:d.some(q=>q[0]===s.h)?s.h:null,d};},
  make(e){const K=e.C=X.sheets({gr:0,lev:()=>0},COC.root),{b,t}=e.info;if(b){const z=un(b),B=new THREE.Group(),hw=Math.min(.93,Math.max(.4,b[7]/100));B.position.copy(z.p);B.quaternion.copy(z.q);X.board(K,B,hw);K.g.add(X.quiet(B));K.B=B;K.bl=0;}K.sp=t.map(a=>({...un(a),l:0}));X.rest(K);e.t=0;},
  set(e){const s=e.st;CARD=e.card={title:s.n,look:s.l,hot:s.h,lines:s.d.map(([id,price,out])=>({id,s:RMC.sec(id),n:PLATES[id].n,price,out}))};for(const o of E.values())if(o.o&&o.info.i==='chalk'&&o.st.x)o.o.userData.paint(o.st.x);},
  step(e,dt){const K=e.C;if((e.t-=dt)<=0){e.t=.25;X.draw(K);}X.tents(K);},
  drop(e){if(CARD===e.card)CARD=null;X.kill(e.C);}};
COC.DRAW.push(()=>{for(const e of E.values())if(e.K===KIND.c)X.hands(e.C,COC.folk());});
/* ================= the musician on the restaurant's stage (13zx-biz-rest-6): which song, since when. The guest runs his code: the same song, keys and hands ================= */
const MU={},own=x=>{const o={n:x.n,bpm:x.bpm,bars:x.bars,sw:x.sw,k:x.k,m:x.m,tr:x.tr};return JSON.stringify(o).length<12000?o:null;};
SRC.push(()=>{const M=LMU;if(!M.N||!M.S||!M.k||M.ph!=='song'&&M.ph!=='bday')return;const T=CO.now()-M.b*M.spb*1000;let c=MU.c;if(!c||c.S!==M.S||Math.abs(c.st.t-T)>250){const id=M.ph==='bday'?'lmb':M.x&&/^lm\d+$/.test(M.x.id)?M.x.id:M.x&&own(M.x);if(!id)return;c=MU.c={S:M.S,st:{s:id,t:rnd(T)}};}if(!M.coI||M.coI[1]!==M.k)M.coI=['q',M.k];put(M,'q',M.at,NIL,c.st,M.coI);});
KIND.q={n:()=>1,info:a=>Array.isArray(a)&&typeof a[1]==='string'&&a[1].length<90?['q',a[1]]:null,st:s=>{s=obj(s);if(!s)return null;const x=typeof s.s==='string'?(s.s==='lmb'?LMS.bday():LMS.list().find(q=>q.id===s.s)):PNET.song(s.s,0);return x?{x,t:num(s.t,0,1e14)}:null;},
  make(){},set(e){e.S=null;},
  step(e,dt){const M=LMU,k=e.info[1],r=state.items[k],g=r&&r.type==='rqstage'&&objs.items.get(k),p=g&&g.userData.mus;if(!p){if(e.S){M.co.hush(1);e.S=null;}return;}
    M.k=k;M.o=g;p.getWorldPosition(M.at);M.ps=(r.sz||1)*M.co.pos().p[3];M.N=COC.folk().find(N=>/^rq(pno|fin|ready)$/.test(N.pose))||null;
    if(!e.S){M.co.hush();M.co.begin(e.st.x);e.S=M.S;e.sp=M.spb;}const b=(CO.now()-e.st.t)/1000/e.sp;if(M.P&&Math.abs(b-M.b)*e.sp>.6){M.P.stop();M.P=null;}if(!M.P)M.b=Math.max(-1,b);
    if(b<M.len+2){M.co.clockOn(M.P?dt:0);M.play=1;M.live=8;M.beat=M.b;}else M.play=0;RXB.st(r).play=M.play;M.co.hold(g,null,dt);},
  drop(e){const M=LMU,r=state&&state.items&&state.items[e.info[1]];M.co.hush(1);if(M.act&&!M.act.dead)M.act.end();M.act=M.N=M.k=M.o=null;M.play=M.live=0;M.ph='';if(r&&RXB.W.has(r))RXB.st(r).play=0;}};
/* ================= what is heard in the host's shops: 's' a sound at a place (EAR.cue of the restaurant, hotel, zoo, and RSL.snd), 't' a telephone rings and hops ================= */
{const cu=/^(bo|ht|z[op])[A-Z]/,sn=/^(foley|ck|writing|props|ins)-[a-z0-9-]{2,40}$/,far=(p,d,f)=>{if(CO.role==='host'&&CO.P.size&&p&&p.isVector3)ev(p,d,f);},P=(p,...a)=>[rnd(p.x*20),rnd(p.y*20),rnd(p.z*20),...a];
const c0=EAR.cue;EAR.cue=function(n,p,f=26,o){if(CO.role==='host'&&p&&cu.test(n))far(p,['s',n,...P(p,f,rnd(((o&&o.g)??1)*20))],f);return c0.apply(this,arguments);};
RSL.told=(n,p,g,r)=>{if(p&&sn.test(n))far(p,['s',n,...P(p,10,rnd(g*20),rnd(r*20))],10);};RSL.rang=(k,p)=>{if(p)far(p,['t',k],45);};
let heard=0;const RG=new Map();EV.s=d=>{const n=d[1],p=mAt(d.slice(2,5),3),T=performance.now();if(typeof n!=='string'||!p)return;/* at most 12 a second */heard=Math.max(heard,T-1000);if(heard>T)return;const f=num(d[5],1,40),g=num(d[6],0,40)/20;p.forEach((v,i)=>p[i]=v/20);const q=_a.set(...p);
 if(cu.test(n)&&Object.hasOwn(CUE,n)){heard+=83;c0.call(EAR,n,q,f,{g,bus:'npc'});}else if(sn.test(n)&&ASSET.has('snd/'+n)){const h=hearK(q,f);heard+=83;if(h>.05)busIn('npc',()=>sample(n,{g:g*h,rate:num(d[7],10,40)/20}));}};
EV.t=d=>{const k=d[1],r=typeof k==='string'&&Object.hasOwn(state.items,k)&&state.items[k];if(r&&r.type==='phone'&&RG.size<4)RG.set(k,0);};
COC.DRAW.push(dt=>{for(const[k,u]of RG){const o=objs.items.get(k),C=o&&phoneOf(o),e=u+dt;if(!C||C.busy||e>1.15){if(C&&!C.busy&&C.recv){C.g.position.y=C.g.rotation.z=0;C.home();C.g.updateMatrix();}RG.delete(k);continue;}RG.set(k,e);RSL.hop(C,e,dt);}});}
/* ================= marmot and alien who go along with the host: his walk is worked out here, from how fast he goes ================= */
COC.pal=k=>{if(k==='marmot'){const g=marmotModel();let t=0;g.userData.step=(dt,e)=>marmotPose(g.userData.P,dt,{t:t+=dt,walk:Math.min(1,(e.spd||0)/.6)});return g;}
  if(!alien)return null;const u=alien.userData;let g;try{alien.userData={};g=alien.clone(true);}finally{alien.userData=u;}const b=g.children[alien.children.indexOf(u.body)];let t=0,v=0;if(b){b.position.set(0,0,0);b.rotation.set(0,0,0);g.userData.step=(dt,e)=>{t+=dt;v+=(Math.min(1,(e.spd||0)/.6)-v)*Math.min(1,dt*8);b.rotation.x=.26*v+.04*Math.sin(t*2)*(1-v);b.rotation.z=.07*v*Math.sin(t*10);};}return g;};
}
