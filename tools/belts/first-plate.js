/* The first metal plate and the hour of an Automator who stays at home (nothing drawn, the real factory runs; players' copy, DEV=0).   after vclock.js, go.js, lot.js:  r.sh file tools/belts/first-plate.js
   PLATE_({drills:1|2, sell:1})   from the finished line to the plate, minute by minute (sell: half the bars go to a Sell box)
   LIFE_({min:60, order:'plan', k:1, one:1, sell:0})   from standing on New Home with ₵4,000 (2.9 min after the title): everything is paid and takes a person's time (15 s a thing, 12 s a belt, 8 s a setting, times k): money, goods, XP every 5 minutes.
     order: 'plan' = the second drill after the plate, as the goals ask since 29 Dec; left out = before it, as they did until then; one = never a second drill; sell 0 = the Sell box goes when 20 bars are sold.   Numbers: notes/skills-factory.md */
/* LINE_({drills,sell}): a line to a metal plate on the empty test lot, returns the kinds and mouths */
(()=>{window.S3=n=>n/3+.1667;window.MO_=(N,i)=>N.io.filter(p=>!!p.in===i).map(p=>[p.x/BSQ+p.nx*.5-.5,p.y/BSQ+p.ny*.5-.5]);
window.FACRUN=(s,dt=.1,stop)=>{const r0=facDraw;facDraw=()=>{};let i=0;try{for(;i<s/dt;i++){VC.tick(dt);facFrame(dt);if(stop&&stop())break;}}finally{facDraw=r0;}return i*dt;};
window.CLEAR_=()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];state.lots.tst.w=state.lots.tst.h=18;DONE();};
window.BL_=(a,b,t='fbelt')=>PUT(t,S3(a[0]),S3(a[1]),0,{path:{m:'a',P:[[0,0,0],[b[0]-a[0],b[1]-a[1],0]]}});
})()
;(()=>{window.PB_=(type,...P)=>PUT(type,S3(P[0][0]),S3(P[0][1]),0,{path:{m:'r',P:P.map(p=>[p[0]-P[0][0],p[1]-P[0][1],0])}});
window.NK_=k=>[...FAC.nodes.values()].filter(n=>n.kind===k);
/* o.drills 1|2, o.sell: a second splitter takes half the bars to a Sell box, o.belt */
window.LINE_=(o={})=>{CLEAR_();const b=o.belt||'fbelt';profile.fag=null;state.credits=1e5;profile.res.mplate=0;
 PUT('bdrill',S3(16),S3(5),0,{});PUT('bsmelt',S3(17),S3(14),0,{});/* in 16 and 18 */PB_(b,[16,8],[16,10]);if(o.drills>1){PUT('bdrill',S3(24),S3(5),0,{});PB_(b,[24,8],[24,9],[18,9],[18,10]);}
 let y=19;if(o.sell){PUT('fsplit2',S3(17),S3(20),0,{wy:'a'});PB_(b,[17,18],[17,19]);PUT('fsell',S3(24),S3(20),0,{});PB_(b,[18,20],[23,20]);y=21;}
 PB_(b,[17,o.sell?21:18],[17,22]);PUT('fsplit2',S3(17),S3(23),0,{});PUT('bfab',S3(10),S3(32),0,{recipe:'plate'});PUT('bfab',S3(24),S3(32),0,{recipe:'screws'});PB_(b,[16,23],[10,23],[10,28]);PB_(b,[18,23],[24,23],[24,28]);
 PUT('bcomb',S3(17),S3(44),0,{recipe:'mplate'});PB_(b,[10,36],[10,38],[15,38],[15,40]);PB_(b,[24,36],[24,38],[19,38],[19,40]);PUT('fstore',S3(17),S3(52),0,{});PB_(b,[17,48],[17,50]);DONE();return JSON.stringify([NK_('dig').map(n=>n.outB.length),NK_('forge')[0].outB.length,[...FAG.reach()].map(([k,s])=>FAC.nodes.get(k).kind+':'+[...s])]);};
window.PLATE_=(o,max=3000)=>{profile.styles=['automator'];for(const t in PRTS)profile.res[t]=0;const l=LINE_(o),c0=state.credits,t0=FAC.clock,L=[];let w=0;const t=FACRUN(max,.1,()=>{const T=FAC.clock-t0;if(T>=w){w+=60;const c=NK_('bcomb')[0].R,q=k=>NK_(k).map(n=>n.R.n||0);L.push([(T/60).toFixed(0),q('dig')+'','sm '+q('forge'),'fab '+q('bfab'),c.inv.plate||0,c.inv.screws||0,Math.round(state.credits-c0)].join(' '));}return(profile.fag?.m?.mplate||0)>0;});return l+'\n'+L.join('\n')+'\nplate at '+(t/60).toFixed(2)+' min, rush s '+(profile.fag?.r||0)+' credits '+Math.round(state.credits-c0);};
return 'ok2';})()
;
(()=>{window.LIFE_=(o={})=>{const T0=2.9,K=o.k||1,MIN=o.min||60;CLEAR_();state.lots.tst.w=6;state.lots.tst.h=18;profile.fag=null;profile.prtMk={};state.credits=4000;profile.xp=0;XPB.st=null;commit();for(const t in PRTS)profile.res[t]=0;for(const t of ["ibar","plate","iron"])profile.res[t]=0;profile.styles=['automator'];profile.spec='automator';const out=[],t0=FAC.clock,m=()=>T0+(FAC.clock-t0)/60;let inn=0,sp=0,cl=state.credits,nx=5,stuck=0,pl=0;
 const goal=()=>{let n=0;for(const s of FAG.STEP)if(profile.fag?.d?.[s[0]])n+=s[4];return n;};
 const see=()=>{const c=state.credits;if(c>cl)inn+=c-cl;else sp+=cl-c;cl=c;if(!pl&&profile.fag?.m?.mplate){pl=m();out.push('  PLATE at '+pl.toFixed(1)+' (rush '+JSON.stringify([profile.fag.r,profile.fag.rs])+')');}if(m()>=nx){const g=(profile.res.mplate||0)*itemWorth('mplate');out.push(`${nx} min: in ${Math.round(inn)} + goods ${Math.round(g)} = ${Math.round(inn+g)} · goals ${goal()} · spent ${Math.round(sp)} · cash ${Math.round(c)} · xp ${profile.xp||0} · made ${JSON.stringify(profile.fag?.m||{})}`);nx+=5;}return m()>=MIN;};
 const run=(s,stop)=>FACRUN(s,.1,()=>see()||stop&&stop());
 const price=id=>{bizOwn.t=-1e9;return ITEM_BY[id].price;};
 const pay=(p,w)=>{if(state.credits<p){const a=m();run(3600,()=>state.credits>=p);if(m()-a>.05)out.push(`  waited ${(m()-a).toFixed(1)} min for ₵${p} (${w})`);}state.credits-=p;see();};
 const thing=(id,x,y,q={})=>{if(m()>=MIN)return;run(15*K);pay(price(id),id);PUT(id,S3(x),S3(y),0,q);DONE();out.push(`  ${m().toFixed(1)} ${id}${q.recipe?' '+q.recipe:''}`);if(q.recipe)run(8*K);},belt=(...P)=>{if(m()>=MIN)return;run(12*K);let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);pay(Math.ceil(L*ITEM_BY.fbelt.price),'belt');PB_('fbelt',...P);DONE();};
 const has=(n,why)=>{const a=m();run(3600,n);if(m()-a>.2)out.push(`  ${m().toFixed(1)} waited ${(m()-a).toFixed(1)} for ${why}`);};const fg=()=>profile.fag?.m||{};
 run(30*K);pay(36*LOT_TILE,'lot');/* 6 x 6 tiles are enough by hand, the test lot is longer */
 thing('bdrill',14,5);thing('bsmelt',9,14);belt([14,8],[14,9],[10,9],[10,10]);has(()=>(fg().ibar||0)>=10,'10 bars');
 thing('fsplit2',9,20,{wy:'a'});belt([9,18],[9,19]);thing('fsell',15,20);belt([10,20],[14,20]);has(()=>(profile.fag?.s?.ibar||0)>=20,'20 bars sold');
 thing('fsplit2',9,23);belt([9,21],[9,22]);thing('bfab',5,32,{recipe:'plate'});belt([8,23],[5,23],[5,28]);if(o.sell===0){for(const k in state.items)if(state.items[k].type==='fsell'||state.items[k].type==='fsplit2'&&state.items[k].wy)delete state.items[k];PB_('fbelt',[9,19],[9,21]);DONE();}
 thing('bfab',13,32,{recipe:'screws'});belt([10,23],[13,23],[13,28]);
 const second=()=>{thing('bdrill',5,5);belt([5,8],[5,9],[8,9],[8,10]);};if(o.order!=='plan'&&!o.one)second();
 thing('bcomb',9,44,{recipe:'mplate'});belt([5,36],[5,38],[7,38],[7,40]);belt([13,36],[13,38],[11,38],[11,40]);thing('fstore',9,52);belt([9,48],[9,50]);out.push('  line stands at '+m().toFixed(1)+' ₵'+Math.round(state.credits)+' '+JSON.stringify([...FAG.reach()].map(([k,s])=>FAC.nodes.get(k).kind+':'+[...s])));
 has(()=>fg().mplate>0,'the plate');if(o.order==='plan'&&!o.one)second();run(7200);return out.join('\n');};return 'life';})()
