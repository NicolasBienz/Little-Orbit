/* after start.js: a dish somebody ordered can't be made any more: another dish, or the money back; a batch leaves what others ordered */
(()=>{const O=[],ok=(n,c)=>O.push((c?'ok   ':'FAIL ')+n),t0=toast,Ts=[];toast=(s,...a)=>{Ts.push(s);return t0(s,...a);};
const bag=(f)=>{for(const k in FOOD_ING)profile.res[k]=0;for(const k in f)profile.res[k]=f[k];},add=(id,n)=>{const q={};for(const k in PLATES[id].need)q[k]=PLATES[id].need[k]*n;return q;},sum=(...L)=>{const r={};for(const q of L)for(const k in q)r[k]=(r[k]||0)+q[k];return r;};
const order=()=>{RUN(90,.05,()=>{const o=(RSL.todo||[]).find(o=>o.k==='order');if(!o||RSL.act)return;fp.p.copy(RSL.V.till.p).normalize();fp.y=RSL.V.floor(fp.p);if(!RSL.V.jobs.some(j=>j.k==='cook')){const j=o.job;rstTake(RSL.V,RSL.me,j)&&rstDone(RSL.V,RSL.me,j);}});};
try{
 START({},{food:0});bag(add('f_salad',9));order();const V=RSL.V,J=V.jobs.filter(j=>j.k==='cook');ok('ordered '+J.map(j=>j.d.id),J.length>0&&J.every(j=>j.d.id==='f_salad'));
 bag(add('f_omelette',9));RUN(6);ok('takes another one: '+V.jobs.filter(j=>j.k==='cook').map(j=>j.d.id)+' · '+Ts.slice(-1),V.jobs.some(j=>j.k==='cook'&&j.d.id==='f_omelette')&&!V.jobs.some(j=>j.k==='cook'&&j.d.id==='f_salad'));
 const c0=state.credits;bag({});RUN(30);ok('nothing left: they go, money back '+(state.credits-c0),!V.jobs.some(j=>j.k==='cook')&&state.credits<c0);
 bag(sum(add('f_salad',4),add('f_fondue',4)));RSL.due=['f_salad','f_salad'];const n=KCB.keep('f_fondue'),need=PLATES.f_fondue.need.fcheese,sl=PLATES.f_salad.need.fcheese||0;ok(`fondue leaves the cheese for two salads: ${n} of ${KCB.SET*Math.floor(profile.res.fcheese/need)}`,profile.res.fcheese-KCB.sets(n)*need>=KCB.sets(2)*sl);
}catch(e){O.push(e.stack)}finally{toast=t0;}return O.join('\n');})()
