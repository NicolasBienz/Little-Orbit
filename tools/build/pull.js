(()=>{const o=[];try{
window.HOUSE=()=>{for(const k in state.items)if(state.items[k].lot)delete state.items[k];state.walls={};state.floors={};state.doors={};state.windows={};delete state.lots.tst.hs;delete state.lots.tst.wt;state.lots.tst.w=state.lots.tst.h=10;LF.set('tst',prepLot(state.lots.tst));roomCache=new Map();
 const W=(i,j,d,l=0,st='log')=>{state.walls[wk('tst',i,j,d,l)]={lot:'tst',i,j,d,l,style:st,pw:st==='log'?1:undefined};};
 for(let i=2;i<8;i++){W(i,2,0);W(i,7,0);}for(let j=2;j<7;j++){W(2,j,1);W(8,j,1);W(5,j,1);}
 for(let i=2;i<8;i++)for(let j=2;j<7;j++)state.floors[fk('tst',i,j,0)]={lot:'tst',i,j,l:0,style:'oak'};
 autoRoof(['tst'],0);
 state.doors[wk('tst',8,4,1,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].gate)};state.windows[wk('tst',6,2,0,0)]={type:Object.keys(WIN_BY)[0]};state.windows[wk('tst',7,7,0,0)]={type:Object.keys(WIN_BY)[0]};
 PUT('bed',7.17,3.17,0);PUT('table',3.5,4.5,0);PUT('chair',3.5,5.5,2);PUT('painting',4.5,4.5,3);PUT('painting',6.5,6.5,2);
 const r=roofRect('tst',1,2,2,7,6);state.items[itemKeyFor(r)]=r;rebuild();commit();return Object.keys(state.items).filter(k=>state.items[k].lot).length;};
window.SUMM=()=>{const w=Object.values(state.walls).filter(w=>w.lot==='tst'),n={};for(const x of w){const k=(x.d===1?'x':'y')+(x.d===1?x.i:x.j)+(x.l?'^'+x.l:'');(n[k]=n[k]||[]).push(x.d===1?x.j:x.i);}return Object.entries(n).map(([k,v])=>k+':'+Math.min(...v)+'-'+(Math.max(...v)+1)+(v.length===Math.max(...v)-Math.min(...v)+1?'':'!'+v.length)).sort().join(' ')+' | doors '+Object.keys(state.doors)+' win '+Object.keys(state.windows)+' | fl '+Object.values(state.floors).filter(f=>f.lot==='tst'&&!f.l).length+'/'+Object.values(state.floors).filter(f=>f.lot==='tst'&&f.l).length+' | '+Object.values(state.items).filter(r=>r.lot==='tst').map(r=>r.type+'@'+(+r.gx.toFixed(2))+','+(+r.gy.toFixed(2))+(r.type==='roof'?' '+r.rw+'x'+r.rd:'')).join(' ')+' | lot '+state.lots.tst.w+'x'+state.lots.tst.h;};
window.TRY=(mk,k)=>{const P=PULL.go(mk,k),st=P.W?P.W.st.map(r=>r.type).join():'NO '+P.why,kk=P.W?P.W.k:0;PULL.end(P);return'k'+kk+' store['+st+'] '+SUMM();};
o.push(HOUSE()+' '+SUMM());
for(const[key,k]of[['8,2,1',1],['8,2,1',-2],['5,2,1',-2],['5,2,1',2],['2,2,0',-1],['2,2,0',3],['2,2,1',4]]){HOUSE();const t=performance.now();o.push('\n'+key+' '+k+': '+TRY(PULL.mk.wall(wk('tst',...key.split(',').map(Number),0)),k)+' '+Math.round(performance.now()-t)+'ms');}
for(const[s,k]of[['px',-3],['nx',-4],['pz',-9],['nz',2],['px',1]]){HOUSE();const t=performance.now();o.push('\nlot '+s+k+': '+TRY(PULL.mk.lot('tst',s),k)+' '+Math.round(performance.now()-t)+'ms');}
}catch(e){o.push(e.stack)}return o.join('\n')})()
