(()=>{const out=[];try{const lot='tst';for(const k in state.items)if(state.items[k].lot===lot)delete state.items[k];state.walls={};state.doors={};state.floors={};
const W=(i,j,d)=>{const k=wk(lot,i,j,d,0);state.walls[k]={lot,i,j,d,l:0,style:Object.keys(WALL_BY)[0]};return k;};
for(let i=1;i<9;i++){W(i,2,0);W(i,9,0);}for(let j=2;j<9;j++){W(1,j,1);W(9,j,1);}
state.doors[wk(lot,4,9,0,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow),x:0};
for(let i=1;i<9;i++)for(let j=2;j<9;j++)state.floors[fk(lot,i,j,0)]={lot,i,j,l:0,type:Object.keys(FLOOR_BY)[0]};
const P=(t,x,y,r=0,o={})=>PUT(t,x,y,r,o);
P('stove',2,2.36);P('kcounter',3.0,2.36);P('fridge',1.4,3.2,1);P('sink',4.2,2.36);
P('kcounter',2.4,4.3,0);P('kcounter',3.1,4.3,0);P('kcounter',6.6,7.2,1);
/* window.TUCKED: the chairs pushed in under the tables, as build mode does it; TUCKED=[[chair, style], [table, style]], or a function of the table 0..3 that gives it */const Q=window.TUCKED,qs=(t,s)=>s?{lk:{s}}:{};for(const[x,y]of[[6,3.6],[7.6,3.6],[6,5.4],[7.6,5.4]]){const[c,t]=typeof Q==='function'?Q((x>7?1:0)+(y>5?2:0)):Q||[['chair'],['table']],tb={type:t[0]||'table',lot,l:0,i:x|0,j:y|0,gx:x,gy:y,rot:0,...qs(...t)};P(t[0],x,y,0,qs(...t));for(const s of[1,-1]){let d=.52;if(Q){const S=tabShape(tb),b=footBox({type:c[0],...qs(...c)}),E=stySeat({type:c[0],...qs(...c)}),w=b.x1-b.x0;d=((S.z1-S.z0)/2+(E&&E.arm||w>.6&&w<.95?b.z1+.015:Math.max(.14,Math.min(b.z1,E&&E.fr||.2)-.045)))/T;}P(c[0],x,y+s*d,s>0?2:0,qs(...c));}}
P('fcrate',.5,4);P('fcrate',.5,5.5);P('fcrate',.5,7);delete state.items.zz;/* the big sign it needs (13n5fc) */if(typeof BSGN!=='undefined'&&ITEM_BY.bsg_restw)P('bsg_restw',2.6,9.5,0);rebuild();commit();out.push(Object.keys(state.items).filter(k=>state.items[k].lot===lot).length+' things');
}catch(e){out.push(e.stack)}return out.join('\n')})()
