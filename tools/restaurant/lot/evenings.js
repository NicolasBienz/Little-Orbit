/* window.EV = which part: 0 nobody and one of each · 1 full staff · 2 only plates cooked ahead, no cook · 3 the food runs out */
(()=>{const O=[];const sm=()=>{const d=rslSave().day;return JSON.stringify(d)+' cred '+state.credits+' stars '+rslStars().toFixed(1)+' clean/dirty '+RSL.V.st.plates+'/'+RSL.V.st.dirty+' jobs '+RSL.V.jobs.length+' trips '+RSL.ch.n+' begun '+RSL.bt.length+' ready '+JSON.stringify(rslPlates());};
const T=(n,st,s,o)=>{START(st,o);const t=performance.now();RUN(s);O.push(n+': '+sm()+' '+((performance.now()-t)/(s*20)).toFixed(2)+'ms/f');};const one={cook:1,waiter:1,cashier:1,dish:1},E=window.EV||0;
if(E===0){T('nobody',{},300);T('one each',one,600);}
if(E===1)T('full',{cook:2,waiter:2,cashier:1,dish:1},900);
if(E===2){T('ready plates',{waiter:1,cashier:1,dish:1},600,{food:0,plates:{f_burger:12,f_roast:12}});}
if(E===3){T('short',one,500,{food:4});const neg=[];for(const id of rslSave().k.fids)for(const q of frOf(id).s)if(q&&!(frAll(q)>0))neg.push(q.k);O.push('neg '+neg+' bare '+RSL.V.bare);}
return O.join('\n')})()
