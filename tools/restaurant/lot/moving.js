(()=>{const O=[];const L=()=>'open '+rslSave().open+' V.miss '+RSL.V.miss+' ready '+RSL.ready+' seats '+RSL.V.seats.length+' G '+RSL.V.G.map(g=>g.st)+' ppl '+RSL.L.length+' staff '+RSL.V.staff.length+' served '+rslSave().day.served+' refund cred '+state.credits+' TL '+TL.splice(0).join('/');
for(const k in FOOD_ING)profile.res[k]=400;RUN(80);O.push('before: '+L());
const keys=Object.keys(state.items),ch=keys.filter(k=>state.items[k].lot==='tst'&&state.items[k].type==='chair')[0],ov=keys.find(k=>state.items[k].lot==='tst'&&state.items[k].type==='sink');
const off=k=>{const r=state.items[k];delete state.items[k];removeObj('items',k);commit();return r;},put=(k,r)=>{state.items[k]=r;addObj('items',k,r);commit();};
commit();RUN(3);O.push('nothing changed: '+L());
const rc=off(ch);RUN(3);O.push('chair gone: '+L());RUN(90);O.push('90 s on: '+L());
put(ch,rc);RUN(3);O.push('chair back: '+L());RUN(60);
const rs=off(ov);RUN(3);O.push('no sink: '+L());RUN(60);O.push('60 s on: '+L());put(ov,rs);RUN(3);O.push('sink back: '+L());O.push('open '+rslOpenSet(true));RUN(120);O.push('120 s on: '+L());
return O.join('\n')})()
