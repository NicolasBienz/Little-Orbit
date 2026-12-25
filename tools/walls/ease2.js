/* The Roof tool finds its storey by the lot under the mouse; things with a back turn it to the wall by themselves.
   After tools/items/lot.js:  sh tools/items/r.sh file tools/walls/ease2.js   → one line a check, "ok" in front */
(()=>{const O=[],ok=(n,t,x='')=>O.push((t?'ok   ':'BAD  ')+n+' '+x);const keep={it:itemType,rot,mv:moving,rh:ROTH};
const id=Object.keys(state.lots).find(k=>{const L=state.lots[k];return L.w>=5&&L.h>=5;});if(!id)return'no lot of 5 x 5';const F=LF.get(id),W={...state.walls},I={...state.items};
for(const k in state.walls)if(state.walls[k].lot===id)delete state.walls[k];for(const k in state.items)if(state.items[k].lot===id)delete state.items[k];
for(let q=1;q<3;q++)for(const[i,j,d]of[[q,1,0],[q,3,0],[1,q,1],[3,q,1]])state.walls[wk(id,i,j,d,lvl)]={lot:id,i,j,d,l:lvl,style:'log'};
moving=null;const at=(type,gi,gj,r0=0,hand=0)=>{itemType=type;rot=r0;ROTH=hand;backTurn({lot:id,F,gi,gj});return rot/2;};
ok('back to the wall behind',at('stove',2,1.2)===0,at('stove',2,1.2));ok('to the left wall',at('stove',1.2,2)===1);ok('to the front wall',at('stove',2,2.8)===2);ok('to the right wall',at('stove',2.8,2)===3);
ok('in a corner it stays as it is',at('stove',1.2,1.2,2)===1&&at('stove',1.2,1.2,0)===0);ok('turned by hand it stays',at('stove',2.8,2,0,1)===0);ok('a chair is left alone',at('chair',2.8,2)===0);ok('no wall near: left alone',at('stove',4.5,4.5,2)===1);
for(let q=1;q<4;q++)state.walls[wk(id,q,4,0,lvl)]={lot:id,i:q,j:4,d:0,l:lvl,style:'log',h:2};state.walls[wk(id,4,4,1,lvl)]={lot:id,i:4,j:4,d:1,l:lvl,style:'log',h:3};{const L=lowWalls(wk(id,2,4,0,lvl));ok('low walls that join, of one height, are restyled together',L.length===3,L.length);}
state.walls=W;state.items=I;itemType=keep.it;rot=keep.rot;moving=keep.mv;ROTH=keep.rh;
const l0=lvl,t0=tool;setTool('look');setLvl(0);const M={};for(const w of Object.values(state.walls))if(!isFence(w)&&!w.bp)M[w.lot]=Math.max(M[w.lot]||0,(w.l||0)+1);const f0=cam.f.clone();
for(const[k,m]of Object.entries(M).slice(0,4)){setTool('look');setLvl(0);cam.f.copy(LF.get(k).c);setTool('roof');ok('roof storey of lot '+k,lvl===m,lvl+' of '+m);}
setTool('look');cam.f.copy(f0);setLvl(l0);setTool(t0);return O.join('\n');})()
