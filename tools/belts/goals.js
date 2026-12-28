/* the Automator's goals at home (13zz9b): builds the whole line to a metal plate bit by bit and prints what the goal says at each step.   after vclock.js, go.js, lot.js (players' copy, DEV=0):  r.sh file tools/belts/goals.js  */
(()=>{const o=[];profile.styles=['automator'];profile.fag=null;state.credits=5000;window.S3=n=>n/3+.1667;window.BE=(x,y,...q)=>PUT('fbelt',S3(x),S3(y),0,{path:{m:'r',P:[[0,0,0],...q.map(a=>[...a,0])]}});
/* only the factory runs, nothing is drawn */window.FACRUN=(s,dt=.1)=>{const r0=facDraw;facDraw=()=>{};try{for(let i=0;i<s/dt;i++){VC.tick(dt);facFrame(dt);}}finally{facDraw=r0;}return Math.round(state.credits);};
for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];DONE();
const say=(w,s=2)=>{FACRUN(s);const q=questOpen().filter(q=>/^fa/.test(q.id))[0];o.push(w+' ₵'+Math.round(state.credits)+' → '+(q?q.t+' | '+q.s+' | '+q.n().map(Math.round).join('/'):'none')+(profile.fag?' made '+JSON.stringify(profile.fag.m):''));};
say('empty lot');PUT('bdrill',S3(4),S3(2),0,{});DONE();say('drill');PUT('bsmelt',S3(5),S3(12),0,{});DONE();say('smelter');BE(4,5,[0,3]);DONE();say('belt');say('a minute',60);
PUT('fsell',S3(5),S3(18),0,{});DONE();say('sell box');BE(5,16,[0,1]);DONE();say('belt');say('90 s',90);
PUT('bfab',S3(15),S3(20),0,{recipe:'plate'});DONE();say('fabricator');for(const k in state.items)if(state.items[k].type==='fsell')delete state.items[k];BE(5,17,[0,1],[3,1],[3,-3],[10,-3],[10,-1]);DONE();say('belt');say('100 s',100);
PUT('bfab',S3(22),S3(20),0,{});DONE();say('second, not set');Object.values(state.items).filter(r=>r.type==='bfab')[1].recipe='screws';DONE();say('set');const A=k=>Object.values(state.items).filter(r=>r.type===k);
/* bars to both by a splitter, one Combiner, two more drills */for(const k in state.items)if(state.items[k].path&&state.items[k].path.P.length>2)delete state.items[k];PUT('fsplit2',S3(5),S3(18),0,{});BE(5,17,[0,.01]);DONE();say('splitter');o.push(NODES_());return o.join('\n');})()
