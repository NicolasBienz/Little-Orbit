(()=>{const O=[],lot='tst';
const clear=()=>{rslStop();delete state.lots[lot].rm;for(const k in state.items)if(state.items[k].lot===lot)delete state.items[k];state.walls={};state.doors={};};
const W=(i,j,d)=>{const k=wk(lot,i,j,d,0);state.walls[k]={lot,i,j,d,l:0,style:Object.keys(WALL_BY)[0]};return k;},DR=(k)=>{state.doors[k]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow),x:0};};
const box=()=>{for(let i=1;i<9;i++){W(i,2,0);W(i,9,0);}for(let j=2;j<9;j++){W(1,j,1);W(9,j,1);}};
const go=(n,f,secs=480,st={cook:1,waiter:1,cashier:1,dish:1})=>{clear();try{f();rebuild();commit();if(window.ROOMS2){window.ROOMS2=0;state.lots[lot].rm=[{x:2.5,y:6.5,d:1,n:'Kitchen'},{x:6.5,y:6.5,d:1}];}START({});const V=RSL.V;let s=n+': miss ['+V.miss+'] seats '+(V.seats||[]).length+' queue '+(V.queue||[]).length+' cook '+(V.cook||[]).map(c=>c.st)+' till '+(V.till&&state.items[V.till.key].type)+' land '+!!V.land;if(!V.miss.length){for(const r in st)rslSave().staff[r]=st[r];O.push(n+' open '+rslOpenSet(true));rslStaff();RUN(secs);const d=rslSave().day;s+=' → guests '+d.guests+' served '+d.served+' lost '+d.lost+' stars '+rslStars().toFixed(1)+' err '+(RSL.err||0);}O.push(s);}catch(e){O.push(n+' '+e.stack.slice(0,400));}};
const kit=()=>{PUT('stove',2,2.36);PUT('kcounter',3,2.36);PUT('sink',4.2,2.36);PUT('kcounter',2.4,4.3);PUT('kcounter',3.1,4.3);PUT('fridge',1.5,5.5,1);PUT('fcrate',1.5,6.5);PUT('fcrate',1.5,7.5);PUT('fcrate',1.5,8.4);};
const tab=L=>{for(const[x,y]of L){PUT('table',x,y);PUT('chair',x,y+.52,2);PUT('chair',x,y-.52,0);}};
go('empty',()=>{});
go('no way in',()=>{box();kit();PUT('kcounter',6.6,7.2,1);tab([[6,4]]);});
go('open air, diner counter',()=>{kit();PUT('mgdiner',6,8);tab([[6,3.6],[7.6,3.6],[6,5.4]]);});
go('two rooms',()=>{box();DR(wk(lot,6,9,0,0));for(let j=2;j<9;j++)W(4,j,1);DR(wk(lot,4,5,1,0));window.ROOMS2=1;kit();PUT('kcounter',7,7.4,0);tab([[5.6,3.4],[7.6,3.4],[7.6,5.2]]);});
go('one table, tiny kitchen',()=>{box();DR(wk(lot,4,9,0,0));PUT('kcounter1',5.5,6.5);PUT('kcounter1',3,4.4);PUT('stove',2,2.36);PUT('sink',4.2,2.36);tab([[7,4]]);PUT('fcrate',1.5,6.5);PUT('fcrate',1.5,7.5);});
go('only an oven and microwave-less, 8 tables',()=>{box();DR(wk(lot,8,9,0,0));kit();PUT('kcounter',7.6,7.6,0);tab([[5,3.4],[6.4,3.4],[7.8,3.4],[5,5.2],[6.4,5.2],[7.8,5.2],[2.2,6],[2.2,7.8]]);},900,{cook:2,waiter:2,cashier:1,dish:1});
return O.join('\n')})()
