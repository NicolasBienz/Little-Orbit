/* his businesses on the lot 'tst' (after tools/items/lot.js). BHOUSE('store'|'hotel'|'zoo'|'park', {n: how much, big: 1, open: no walls}) builds and labels it · BRUN(s, dt, f) · BSTAT(kind) · BBOT(s) he stands at the till and does every job by right click · BSTAFF({role: n}) · BFAR() he goes away */
(()=>{const W=window;
W.BWALL=(i,j,d,l=0,s=0)=>{const k=wk('tst',i,j,d,l);state.walls[k]={lot:'tst',i,j,d,l,style:Object.keys(WALL_BY)[s]};return k;};
W.BDOOR=(i,j,d,l=0)=>{state.doors[wk('tst',i,j,d,l)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow),x:0};};
W.BBOX=(a,b,c,d,l=0,s=0)=>{for(let i=a;i<c;i++){BWALL(i,b,0,l,s);BWALL(i,d,0,l,s);}for(let j=b;j<d;j++){BWALL(a,j,1,l,s);BWALL(c,j,1,l,s);}for(let i=a;i<c;i++)for(let j=b;j<d;j++)state.floors[fk('tst',i,j,l)]={lot:'tst',i,j,l,type:Object.keys(FLOOR_BY)[0]};};
W.BCLEAR=(w=10,h=10)=>{bzStop();for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];for(const k in state.walls)if(state.walls[k].lot==='tst'){delete state.walls[k];delete state.doors[k];delete state.windows[k];}for(const k in state.floors)if(state.floors[k].lot==='tst')delete state.floors[k];const L=state.lots.tst;for(const k of['rs','rn','bz','bn','rm'])delete L[k];L.w=w;L.h=h;LF.set('tst',prepLot(L));};
W.BSHV=[['shshelf',2.2,2.4],['shshelf',3.2,2.4],['shtable',4.6,5.2],['shshelf',4.2,2.4],['shtable',6.4,5.2],['shshelf',5.2,2.4],['shshelf',6.2,2.4],['shtable',4.6,6.8],['shshelf',7.2,2.4],['shtable',6.4,6.8]];
W.BGOOD='ftomato,fegg,fpotato,fmilk,fcorn,fhoney,fapple,iron,chairs,copper,toys,fcheese,lamps,glass,seashell,ffish,crystal,f_popcorn,fpumpkin,gear,seacoral,quartz,fbanana,f_omelette,potion,robots,cut_crystal,gold,f_salad,geode,diamond,mcampana,fcoffee,bandage,amethyst,f_burger,lantern,sapphire,fturkey,pearl'.split(',');
W.BHOUSE=(kind,o={})=>{try{delete (profile.bzn||{}).nhome;{const z=(W.BSIZE||{})[kind]||10;BCLEAR(o.w||z,o.h||z);}BFOOD();const P=(t,x,y,r=0,q={})=>PUT(t,x,y,r,q);
if(kind==='store'){if(!o.open){BBOX(1,2,9,9);BDOOR(4,9,0);}P('shtill',2.3,7.2,1);for(const[t,x,y]of BSHV.slice(0,o.n||2))P(t,x,y);if(o.nice)for(const[t,x,y]of[['plhang',1.6,2.6],['clight',5,4],['clight',3,6]])ITEM_BY[t]&&P(t,x,y);}
if(W['BH_'+kind])W['BH_'+kind](P,o);
rebuild();commit();fp.p.copy(L_(o.x??-1,o.y??11,0).normalize());bzLabel('tst',kind);BRUN(3);if(o.sign!==0)BSIGN(kind);return BSTAT(kind);}catch(e){return e.stack}};
/* the big sign it needs (13n5fc), at the best free place; o.sign:0 = without */
W.BSIGN=kind=>{if(!BSG.by[kind])return'';const V=BZV.B.find(V=>V.kind===kind);for(let i=0;i<4000&&(V.job||BZV.dirty>0||!V.ready);i++)bzTick(.02);const g=V.sign&&!V.sign.ok&&BSGN.spot(kind,'tst',V.sign,[]);if(!g)return'no place';state.items[g[0]]=g[1];rebuild(['items']);commit();BRUN(1);for(let i=0;i<4000&&(V.job||BZV.dirty>0);i++)bzTick(.02);return JSON.stringify(g[1]);};
/* goods on the shelves: kinds a shelf, n of each */
W.BSTOCK=(kinds=3,n=40,L=BGOOD)=>{const G=L.filter(k=>shpBuys(k)&&(ITEM_WORTH[k]||itemWorth(k)));let i=0,c=0;for(const k in state.items){const r=state.items[k];if(!SHELF[r.type])continue;const F=frMake(r);while(F.s.length<SHELF[r.type])F.s.push(null);for(let j=0;j<kinds;j++){F.s[j]={k:G[i++%G.length],b:[[n,FOOD_LASTS]]};c++;}}for(const V of BZV.B)V.fT=null;return c+' of '+G.length+' '+G.map(k=>k+':'+itemWorth(k)).join(' ');};
W.BRUN=(s,dt=.05,f)=>{const N=Math.round(s/dt);for(let i=0;i<N;i++){try{swingStep(dt);}catch(e){}bzTick(dt);f&&f(i*dt);}};
W.BSTAT=k=>{const V=BZV.B.find(V=>V.kind===k);if(!V)return'no '+k;const S=bzSave(k);return JSON.stringify({ready:V.ready,miss:V.miss,open:S.open,day:S.day,staff:S.staff,unl:S.unl,stars:+bzStars(S).toFixed(2),rate:+(V.rate||0).toFixed(2),nice:+(V.nice||0).toFixed(2),people:BZV.C.L.filter(N=>N.guest).length,q:V.q.L.length,spots:V.q.spots.length,jobs:[...V.jobs.values()].map(j=>j.k+(j.who?'*':'')).join()});};
W.BSTAFF=(k,st)=>{const S=bzSave(k);S.unl=Object.values(st).reduce((a,b)=>a+b,0);for(const r in st)bzStaff(k,r,st[r]);return JSON.stringify(S.staff);};
/* he does every job himself, from where he stands best */
W.BBOT=(s,dt=.05,f)=>{const c0=state.credits;let idle=0;BRUN(s,dt,t=>{const A=BZV.act;if(!A){const j=BZV.todo.find(o=>o.j&&!o.j.who&&!o.j.off);if(j){const d=fp.p.clone().multiplyScalar(R).distanceTo(j.p);if((idle+=dt)>d/4){fp.p.copy(j.p).normalize();fp.y=j.p.length()-R;idle=0;j.j.who=BZV.ME;BZV.act={V:j.V,j:j.j,t:0,T:j.j.T*.7,off:0};if(j.j.start)j.j.start(BZV.ME);}}}else{fp.p.copy(A.j.s.p).normalize();fp.y=A.j.s.p.length()-R;}f&&f(t);});return'+'+(state.credits-c0)+' = '+((state.credits-c0)/s*60).toFixed(1)+' a minute';};
W.BFAR=()=>{fp.p.copy(L_(5,5,0).multiplyScalar(-1).normalize());};
/* hotel: n rooms of 3 x 3 squares along a corridor (lot 14 x 14); nice = bath, lamp, window, plant ... in each */
W.BH_hotel=(P,o)=>{const n=o.n||2;BBOX(1,2,13,12);BDOOR(1,6,1);P('mghotel',2.6,7.2,0);for(let r=0;r<n;r++){const c=r%4,x=1+c*3,up=r<4,y=up?2:9;if(up){for(let i=x;i<x+3;i++)BWALL(i,5,0);}else for(let i=x;i<x+3;i++)BWALL(i,9,0);for(let j=y;j<y+3;j++){BWALL(x+3,j,1);BWALL(x,j,1);}BDOOR(x+1,up?5:9,0);P('bed',x+.7,up?y+1.05:y+1.9,up?0:2);
 if(o.nice){P('toilet',x+2.5,up?y+.4:y+2.6,up?0:2);P('shower',x+2.45,up?y+1.4:y+1.6,3);P('sink',x+1.75,up?y+.3:y+2.7,up?0:2);P('clight',x+1.5,y+1.5);P('plhang',x+.35,up?y+2.6:y+.4);state.windows[wk('tst',x+1,up?2:12,0,0)]={type:Object.keys(WIN_BY)[0]};}}
 if(o.nice)for(const x of[4,7,10])P('clight',x,7);};
/* zoo: kinds one after the other on a lot 16 x 16, no walls but a fence round it if fence */
W.BH_zoo=(P,o)=>{P('bgticket',8,13.6,0);[['mgzoo',3,3],['bgllama',8,3.5],['bgcapy',13,3.5],['bgbirds',3,7.5]].slice(0,o.n||1).forEach(q=>P(...q));if(o.farm){const F=Object.keys(WALL_BY).findIndex(k=>WALL_BY[k].fence);for(let i=6;i<10;i++){BWALL(i,7,0,0,F);BWALL(i,10,0,0,F);}for(let j=7;j<10;j++){BWALL(6,j,1,0,F);BWALL(10,j,1,0,F);}P('chicken',7,8);P('cow',8.6,8.6);P('turkey',7,9.3);}if(o.nice){for(const x of[5,11])P('bench',x,11);P('plhang',2,12);P('mgfount',12,8);}};
W.BH_park=(P,o)=>{P('bgticket',8,13.6,0);[['bgcarou',4,4],['bgwheel',11,4],['bgballoon',4,9],['bgcarou',11,9]].slice(0,o.n||1).forEach(q=>P(...q));if(o.nice){P('mgfount',7.5,8.5);P('bench',6,11);}};
W.BSIZE={hotel:14,zoo:16,park:16};
W.BFOOD=()=>{for(const k of['ffish','flettuce','fbanana','fcorn'])profile.res[k]=999;};
return'ok';})()
