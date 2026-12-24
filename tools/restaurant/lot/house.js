(()=>{const out=[];try{const lot='tst';for(const k in state.items)if(state.items[k].lot===lot)delete state.items[k];state.walls={};state.doors={};state.floors={};
const W=(i,j,d)=>{const k=wk(lot,i,j,d,0);state.walls[k]={lot,i,j,d,l:0,style:Object.keys(WALL_BY)[0]};return k;};
for(let i=1;i<9;i++){W(i,2,0);W(i,9,0);}for(let j=2;j<9;j++){W(1,j,1);W(9,j,1);}
state.doors[wk(lot,4,9,0,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow),x:0};
for(let i=1;i<9;i++)for(let j=2;j<9;j++)state.floors[fk(lot,i,j,0)]={lot,i,j,l:0,type:Object.keys(FLOOR_BY)[0]};
const P=(t,x,y,r=0,o={})=>PUT(t,x,y,r,o);
P('stove',2,2.36);P('kcounter',3.0,2.36);P('fridge',1.4,3.2,1);P('sink',4.2,2.36);
P('kcounter',2.4,4.3,0);P('kcounter',3.1,4.3,0);P('kcounter',6.6,7.2,1);
for(const[x,y]of[[6,3.6],[7.6,3.6],[6,5.4],[7.6,5.4]]){P('table',x,y);P('chair',x,y+.52,2);P('chair',x,y-.52,0);}
P('fcrate',.5,4);P('fcrate',.5,5.5);P('fcrate',.5,7);delete state.items.zz;rebuild();commit();out.push(Object.keys(state.items).filter(k=>state.items[k].lot===lot).length+' things');
}catch(e){out.push(e.stack)}return out.join('\n')})()
