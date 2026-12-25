/* after start.js: what makes a table a good place: plants, three things to look at, soft seats (then road.js) */
(()=>{const P=[],A=[];for(const R of BROOMS.house){if(/plants$/.test(R[0]))P.push(...R[2]);if(R[0]==='mirrors')A.push(...R[2]);}const stand=A.filter(id=>ITEM_BY[id]&&!ITEM_BY[id].wall),O=[];
let n=0;for(const[x,y]of[[6.8,3.6],[6.8,5.4]])for(let i=0;i<1;i++)PUT(P.filter(id=>ITEM_BY[id]&&!ITEM_BY[id].wall&&!ITEM_BY[id].wet&&!ITEM_BY[id].ceil)[n++],x,y);
for(const[x,y,i]of[[8.7,2.5,0],[8.7,4.5,1],[8.7,6.3,2]])PUT(stand[i%stand.length]||'statue',x,y);
for(const[t,x,y]of[['jukebox',5.4,8.6],['mlampf',6.8,4.5],['mlampf',6.8,6.6]])if(ITEM_BY[t])PUT(t,x,y);
for(const k in state.items){const r=state.items[k];if(r.lot==='tst'&&(r.type==='chair'||r.type==='pod'))r.type='nchair';}rebuild();commit();let c=0;while(c++<900){rslTick(.05);if(!RSL.job&&c>60)break;}rslPlace(RSL.V);return JSON.stringify({plants:P.slice(0,3),art:stand.slice(0,4),miss:RSL.V.miss,seats:RSL.V.seats.map(s=>[s.nr.plant,s.nr.art,s.soft])});})()
