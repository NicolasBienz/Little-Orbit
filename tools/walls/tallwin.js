/* windows over several storeys (04: winFit/winUps/winParts). Load tools/items/lot.js first, then: r.sh file tools/walls/tallwin.js → 15 lines ok. TWIN(style) builds the test house again */
(()=>{const out=[],ok=(t,c,x)=>out.push((c?'ok ':'NOT ')+t+(c?'':' '+JSON.stringify(x))),A=(i,j,d,l,style)=>{state.walls[wk('tst',i,j,d,l)]={lot:'tst',i,j,d,l,style};};
window.TWIN=(style='wbrck')=>{for(const k of['walls','floors','windows','doors'])for(const q of Object.keys(state[k]||{}))if(q.startsWith('tst|'))delete state[k][q];state.windows=state.windows||{};for(let l=0;l<3;l++)for(let n=2;n<6;n++){A(n,2,0,l,style);A(n,6,0,l,style);A(2,n,1,l,style);A(6,n,1,l,style);}state.windows[wk('tst',3,6,0,0)]={type:'bigwin',w:3,h:7.5,x:1,y:.5};rebuild();commit();return style;};
const big=Object.keys(WIN_BY).find(k=>WIN_BY[k].name==='Picture window'),K=(i,l)=>wk('tst',i,6,0,l),W=(i,l)=>state.walls[K(i,l)];TWIN(Object.keys(WL.by)[0]);const win=state.windows[K(3,0)];win.type=big;rebuild();commit();
let f=winFit(W(3,0),win);ok('three storeys',f.U===2&&Math.abs(f.h-7.5)<.01,f);ok('width kept',Math.abs(f.w-3)<.01,f);
const n=l=>winHoles(W(3,l)).length;ok('holes in every storey',n(0)===1&&n(1)===1&&n(2)===1);ok('and beside it',winHoles(W(4,1)).length===1&&winHoles(W(5,1)).length===0);
const h=winHoles(W(3,1))[0];ok('the middle one is all open',h[2]===0&&h[3]===WALL_H,h);
const parts=l=>{let c=0;objs.walls.get(K(3,l)).traverse(o=>{if(o.userData.kind==='windows'){const b=new THREE.Box3();o.traverse(m=>{if(m.isMesh)c+=m.geometry.attributes.position.count;});}});return c;};ok('its glass in all three',parts(0)>0&&parts(1)>0&&parts(2)>0,[parts(0),parts(1),parts(2)]);
ok('a window over it has no room',winRoom(W(5,1))[0]>-1.01,winRoom(W(5,1)));
state.floors[fk('tst',3,5,1)]={lot:'tst',i:3,j:5,l:1,style:'planks'};ok('not past a floor',winTop(W(3,0),win,f)<3);delete state.floors[fk('tst',3,5,1)];ok('as high as the walls',Math.abs(winTop(W(3,0),win,f)-8.9)<.01,winTop(W(3,0),win,f));
const old=state.walls[K(3,2)];delete state.walls[K(3,2)];houseRedo();f=winFit(W(3,0),win);ok('a wall gone: only two storeys',f.U===1&&winHoles(W(4,2)).length===0,f);state.walls[K(3,2)]=old;houseRedo();ok('and back',winFit(W(3,0),win).U===2&&parts(2)>0);
win.h=1.2;wallRedraw(K(3,0));ok('small again: upstairs closed',!winHoles(W(3,1)).length&&parts(1)===0&&!objs.walls.get(K(3,1)).userData.wup);win.h=7.5;wallRedraw(K(3,0));ok('tall again',parts(1)>0&&parts(2)>0);
state.windows[K(4,2)]={type:big};houseRedo();f=winFit(W(3,0),win);ok('another window in the way',f.U===2?f.hi<1.01:f.U===1,f);delete state.windows[K(4,2)];houseRedo();
const s=JSON.stringify(state.windows);ok('nothing written',JSON.parse(s)[K(3,0)].h===7.5);return out.join('\n');})()
