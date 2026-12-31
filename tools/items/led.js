/* LED light (13zx-led): a closed house of two rooms on the test lot, for looking at lamps. After go.js, GOTO('nhome'), lot.js:
     LEDH(style of the walls)   the house: rooms 1..5 and 5..9 across, 2..8 deep, an open doorway between them, a ceiling, no windows
     LEDP([[type, x, y, turn, {lk:{s, le:'led', lc:'ldblu', lx:'b', lb:'h'}, hy, sz}], ...])   only these things in it
     LEDW(secs)   frames until every shape is made · LEDN()  what the lamps give now: [type, on, colour, strength, room, tint of the room]
     LEDT(secs)   the LEDs' clock goes on
   pictures: python3 tools/items/shots.py out.jpg '[[[1.6,7.4,1.7],[4,3,1],60]]'   night: SUNUP(-.6) */
(()=>{const lot='tst';
window.LEDH=(ws=Object.keys(WALL_BY)[0],o={})=>{for(const k in state.items)if(state.items[k].lot===lot)delete state.items[k];state.walls={};state.doors={};state.floors={};
 const W=(i,j,d,x={})=>{const k=wk(lot,i,j,d,0);state.walls[k]={lot,i,j,d,l:0,style:ws,...x};return k;};
 for(let i=1;i<9;i++){W(i,2,0);W(i,8,0);}for(let j=2;j<8;j++){W(1,j,1);W(9,j,1);if(j!==5||o.shut)W(5,j,1);}
 state.doors[wk(lot,3,8,0,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow),x:0};
 const fl=Object.keys(FLOOR_BY)[0];for(let i=1;i<9;i++)for(let j=2;j<8;j++){state.floors[fk(lot,i,j,0)]={lot,i,j,l:0,type:fl};if(!o.open)state.floors[fk(lot,i,j,1)]={lot,i,j,l:1,type:fl};}
 rebuild();commit();return Object.keys(state.walls).length+' walls';};
window.LEDP=L=>{for(const k in state.items)if(state.items[k].lot===lot)delete state.items[k];const K=L.map(([t,x,y,r=0,o={}])=>PUT(t,x,y,r,o));rebuild();commit();return K.join(' ');};
window.LEDW=(s=6)=>{const t=performance.now();let n=0;do{STEP(2,.02);n++;}while(performance.now()-t<s*1000&&[...objs.items.values()].some(o=>o.userData.wait));ROOM.lampT=0;for(let i=0;i<40;i++)STEP(1,.05);return n+' '+[...objs.items.values()].filter(o=>o.userData.wait).length;};
window.LEDN=()=>[...ROOM.lamps].filter(([k])=>state.items[k]&&state.items[k].lot===lot).map(([k,q])=>[state.items[k].type+(state.items[k].lk?'|'+state.items[k].lk.s:''),q.on?1:0,'#'+q.L[0].toString(16).padStart(6,'0'),+q.L[1].toFixed(2),q.gid,q.gid?[...RM.px.slice((255*256+q.gid)*4+1,(255*256+q.gid)*4+4)].join():'']);
window.LEDT=s=>{for(let i=0;i<s*20;i++)LED.tick(.05);return LED.T.value;};
return 'led ready';})()
