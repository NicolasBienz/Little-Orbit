(()=>{const O=[];const L=()=>'open '+rslSave().open+' V.miss '+RSL.V.miss+' ready '+RSL.ready+' seats '+RSL.V.seats.length+' G '+RSL.V.G.map(g=>g.st)+' ppl '+RSL.L.length+' staff '+RSL.V.staff.length+' served '+rslSave().day.served+' refund cred '+state.credits+' TL '+TL.splice(0).join('/');
START();RUN(80);O.push('before: '+L());
const keys=Object.keys(state.items),ch=keys.filter(k=>state.items[k].lot==='tst'&&state.items[k].type==='chair')[0],ov=keys.find(k=>state.items[k].lot==='tst'&&state.items[k].type==='sink');
const off=k=>{const r=state.items[k];delete state.items[k];removeObj('items',k);commit();return r;},put=(k,r)=>{state.items[k]=r;addObj('items',k,r);commit();};
commit();RUN(3);O.push('nothing changed: '+L());
const rc=off(ch);RUN(3);O.push('chair gone: '+L());RUN(90);O.push('90 s on: '+L());
put(ch,rc);RUN(3);O.push('chair back: '+L());RUN(60);
const rs=off(ov);RUN(3);O.push('no sink: '+L());RUN(60);O.push('60 s on: '+L());put(ov,rs);RUN(3);O.push('sink back: '+L());O.push('open '+rslOpenSet(true));RUN(120);O.push('120 s on: '+L());
/* the label itself: off, back on, and a wall taken out */
const L0=state.lots.tst.rm[0];rmSet('tst',L0.x,L0.y,m=>{delete m.d;m.n='Kitchen';});RUN(3);O.push('label off: on '+!!RSL.on+' '+JSON.stringify(state.lots.tst.rm));rmSet('tst',L0.x,L0.y,m=>{m.d=1;});RUN(6);O.push('label on: on '+!!RSL.on+' '+JSON.stringify(state.lots.tst.rm)+' '+(RSL.V?L():''));
const wl=Object.keys(state.walls).find(k=>state.walls[k].lot==='tst'&&!state.doors[k]),ww=state.walls[wl];delete state.walls[wl];rebuild();commit();RUN(3);O.push('wall out: '+L());state.walls[wl]=ww;rebuild();commit();RUN(3);O.push('wall back: '+L());
return O.join('\n')})()
