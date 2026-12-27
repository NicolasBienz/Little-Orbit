/* after biz.js: hard cases with people inside. HARD(kind) → a line a case: what was done to the lot in a full house, then what went wrong ("ok" or: through a wall, stands still, gone with something in his hands, goods lost) and that it goes on afterwards.
   HWATCH() looks at everybody every step: HW.bad = [what, who, second] */
(()=>{const W=window,G=RSL.geo;W.HW={t:0,bad:[],L:new Map()};
const say=(w,N)=>{const k=w+N.i;if(HW.k.has(k))return;HW.k.add(k);HW.st=JSON.stringify([N.nw,N.nt,N.sl,N.v,N.wi,N.way&&N.way.length,N.gt,N.fout,N.fd,N.pose,G.loc(N.V.gr,N.p),N.cmd&&N.cmd.go&&N.cmd.go.xz]);HW.bad.push(w+(N.role?' '+N.role:'')+'@'+HW.t.toFixed(0)+(N.cmd&&N.cmd.go?' going':'')+' it'+(N.item||0));};
W.HCLR=()=>{HW.t=0;HW.bad=[];HW.k=new Set();HW.L=new Map();HW.grace=0;};HCLR();
const boxes=()=>Object.values(profile.fridges||{}).reduce((a,F)=>a+F.s.reduce((b,q)=>b+(q?frAll(q):0),0),0);
W.HWATCH=(dt,C=BZV.C,rst)=>{HW.t+=dt;if(!C)return;const now=new Set();for(const N of C.L){if(rst&&!N.on)continue;now.add(N);const V=N.V,o=HW.L.get(N)||{p:null,still:0,t0:HW.t};HW.L.set(N,o);if(!V.gr||!LF.get(V.lot))continue;const a=G.loc(V.gr,N.p);
  if(o.p&&HW.t>HW.grace&&N.cmd&&N.cmd.go&&!N.stair&&o.p[2]===a[2]&&Math.hypot(a[0]-o.p[0],a[1]-o.p[1])<1&&G.wallHit(V.lot,o.p,a)){say('through a wall',N);HW.at=[o.p,a,N.way&&N.way.length,N.wi,N.nw,N.cmd.go.xz,N.job&&N.job.k];}
  if(N.guest){if(o.p&&N.cmd&&N.cmd.go&&Math.hypot(a[0]-o.p[0],a[1]-o.p[1])<.003){o.still+=dt;if(o.still>45)say('stands still',N);}else o.still=0;if(HW.t-o.t0>(rst?600:420))say('here for 7 minutes',N);}
  o.p=a;o.item=N.item;o.fd=N.fd;o.on=N.on;o.cart=N.cart&&N.cart.length;}
 for(const[N,o]of HW.L)if(!now.has(N)){if(!rst&&o.on&&o.fd>.2)say('gone at once',N);if(N.guest&&o.item&&![8,13,3].includes(o.item)&&!N.paidIt&&o.cart)say('gone with goods',N);HW.L.delete(N);}};
const run=s=>BRUN(s,.05,()=>HWATCH(.05)),fin=()=>{const b=HW.bad.slice();HW.bad=[];return b.length?'BAD '+b.slice(0,4).join(', ')+(b.length>4?' +'+(b.length-4):''):'ok';};
const edit=f=>{begin();changed();f();rebuild();commit();HW.grace=HW.t+2.5;};
const st=k=>{const V=BZV.B.find(V=>V.kind===k);return V?`${V.miss.join()||'open'} in ${BZV.C.L.filter(N=>N.guest).length} served ${bzSave(k).day.served} lost ${bzSave(k).day.lost}`:'none';};
W.HARD=(kind,only)=>{const O=[],o={store:{n:5,nice:1},hotel:{n:4,nice:1},zoo:{n:3,farm:1},park:{n:3}}[kind],S={store:{cashier:1,stocker:1},hotel:{reception:1,maid:1},zoo:{ticket:1,keeper:1},park:{ticket:1,mechanic:1}}[kind];
 const full=()=>{BHOUSE(kind,o);if(kind==='store')BSTOCK(4,300);BSTAFF(kind,S);HCLR();run(150);let i=0;while(BZV.C.L.filter(N=>N.guest).length<3&&i++<40)run(5);};
 const things={store:'shshelf',hotel:'bed',zoo:'mgzoo',park:'bgcarou'}[kind],tills={store:'shtill',hotel:'mghotel',zoo:'bgticket',park:'bgticket'}[kind],F=(t,n=0)=>Object.keys(state.items).filter(k=>state.items[k].lot==='tst'&&state.items[k].type===t)[n],del=t=>()=>{const k=F(t);delete state.items[k];};
 const CASES={'nothing':null,
  'the doors walled up':()=>{for(const k of Object.keys(state.doors))if(state.walls[k]?.lot==='tst')delete state.doors[k];},
  'a wall across the middle':()=>{const h=state.lots.tst.h>>1;for(let i=0;i<state.lots.tst.w;i++)if(!state.walls[wk('tst',i,h,0,0)])BWALL(i,h,0);},
  'a box round the till':()=>{const r=state.items[F(tills)],i=Math.floor(r.gx),j=Math.floor(r.gy);for(let a=-1;a<2;a++){BWALL(i+a,Math.max(0,j-1),0);BWALL(i+a,j+2,0);}for(let b=-1;b<2;b++){BWALL(Math.max(0,i-1),j+b,1);BWALL(i+2,j+b,1);}},
  'one thing taken away':del(things),'the till taken away':del(tills),
  'everything taken away':()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];},
  'the till moved':()=>{const r=state.items[F(tills)];r.gx+=2.2;r.i=Math.floor(r.gx);},
  'the label off':()=>{delete state.lots.tst.bz;},
  'the lot made smaller':()=>{const w=state.lots.tst.w;for(let i=0;i<4;i++){const q=resized('tst','px',-1);if(q&&q.ok!==false&&q.rec){state.lots.tst=q.rec;for(const k in state.items){const r=state.items[k];if(r.lot==='tst'&&(r.gx??r.i)>q.rec.w-.3)delete state.items[k];}for(const k in state.walls)if(state.walls[k].lot==='tst'&&state.walls[k].i>q.rec.w){delete state.walls[k];delete state.doors[k];}}}},
  'no walls at all':()=>{for(const k in state.walls)if(state.walls[k].lot==='tst'){delete state.walls[k];delete state.doors[k];delete state.windows[k];}},
  'half private':()=>{rmSet('tst',kind==='hotel'?2.5:5,kind==='hotel'?3.5:5,m=>{m.pv=1;});}};
 for(const n in CASES){if(only&&!n.includes(only))continue;try{full();const a=st(kind),b0=kind==='store'?boxes()+(bzSave(kind).items||0):0,c0=state.credits;let r='';if(CASES[n]){edit(CASES[n]);run(1.5);const b=st(kind);run(200);r+=' → '+b+' → 200 s '+st(kind)+' '+fin();const n1=BZV.C?BZV.C.L.filter(N=>N.guest).length:0;undo();HW.grace=HW.t+2.5;run(1);const n2=BZV.C?BZV.C.L.filter(N=>N.guest).length:0;if(n2<n1-1)r+=' UNDO SENT PEOPLE AWAY '+n1+'>'+n2;const s0=bzSave(kind).day.served;run(200);r+=' · undone: '+st(kind)+(bzSave(kind).day.served>s0?' goes on':' NOBODY SERVED')+' '+fin();}else{run(300);r=' '+st(kind)+' '+fin();}
   if(kind==='store'&&Math.abs(boxes()+(bzSave(kind).items||0)-b0)>0)r+=' GOODS '+(boxes()+(bzSave(kind).items||0)-b0);O.push(n+': '+a+r);}catch(e){O.push(n+': '+e.stack.split('\n').slice(0,3).join(' '));}}return O.join('\n');};return'ok';})()
