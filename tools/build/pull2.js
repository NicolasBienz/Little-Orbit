(()=>{const o=[];try{const T2=(n,f)=>{const t=performance.now();let r;try{r=f();}catch(e){r=e.stack;}o.push('\n'+n+': '+r+' '+Math.round(performance.now()-t)+'ms');};
const hs=()=>JSON.stringify(state.lots.tst.hs||{})+' wt '+Object.keys(state.lots.tst.wt||{}).length;
T2('shrink3',()=>{HOUSE();return TRY(PULL.mk.wall(wk('tst',2,2,0,0)),3);});
const PIT=(w)=>{HOUSE();state.walls={};state.floors={};state.doors={};state.windows={};for(const k in state.items)if(state.items[k].lot)delete state.items[k];const h={},t={};for(let i=3;i<6;i++)for(let j=3;j<6;j++){h[i+','+j]=-1;t[i+','+j]=1;}state.lots.tst.hs=h;if(w)state.lots.tst.wt=t;PUT('chair',7.5,4.5,0);PUT('table',2.5,4.5,0);rebuild();commit();};
for(const[s,k,w]of[['px',2],['nx',1,1],['pz',-1],['nz',-3],['px',9]])T2('lv '+s+k,()=>{PIT(w);const r=TRY(PULL.mk.lv('tst',4,4,s),k);return r+'\n   '+hs();});
T2('undo',()=>{HOUSE();const a=SUMM(),w=profile.res.wood||0;profile.res.wood=500;const b0=matHave('wood');const r=TRY(PULL.mk.wall(wk('tst',8,2,1,0)),2);const b1=matHave('wood');undo();return (SUMM()===a)+' wood '+b0+'>'+b1+'>'+matHave('wood');});
T2('poor',()=>{HOUSE();profile.res.wood=5;const a=SUMM();const r=TRY(PULL.mk.wall(wk('tst',8,2,1,0)),1);return (SUMM()===a)+' '+profile.res.wood;});profile.res.wood=5000;
T2('poor lot',()=>{HOUSE();const s=profile.res.stone;profile.res.stone=5;const a=SUMM();TRY(PULL.mk.lot('tst','px'),1);const r=SUMM()===a;profile.res.stone=5000;return r+' '+(TRY(PULL.mk.lot('tst','px'),1).slice(-9))+' '+profile.res.stone+' ps '+state.lots.tst.ps+' back '+(TRY(PULL.mk.lot('tst','px'),-1).slice(-9))+profile.res.stone;});
const UP=()=>{HOUSE();for(const k in state.items)if(state.items[k].type==='roof')delete state.items[k];for(const w of Object.values(state.walls))if(w.d!==1||w.i!==5){const n={...w,l:1};state.walls[wk('tst',n.i,n.j,n.d,1)]=n;}autoRoof(['tst'],1);PUT('bed',7.17,3.17,0,{l:1});const r=roofRect('tst',2,2,2,7,6);state.items[itemKeyFor(r)]=r;rebuild();commit();};
T2('up x8+1',()=>{UP();return TRY(PULL.mk.wall(wk('tst',8,2,1,0)),1);});
T2('up x8-2',()=>{UP();return TRY(PULL.mk.wall(wk('tst',8,2,1,0)),-2);});
T2('up x5+1',()=>{UP();return TRY(PULL.mk.wall(wk('tst',5,2,1,0)),1);});
T2('up l1 x8-2',()=>{UP();return TRY(PULL.mk.wall(wk('tst',8,2,1,1)),-2);});
T2('up l1 x8+2',()=>{UP();return TRY(PULL.mk.wall(wk('tst',8,2,1,1)),2);});
T2('up lot',()=>{UP();return TRY(PULL.mk.lot('tst','px'),-4);});
}catch(e){o.push(e.stack)}return o.join('\n')})()
