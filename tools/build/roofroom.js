(()=>{const o=[];const cnt=()=>Object.values(state.floors).filter(f=>f.lot==='tst'&&f.l===1).length;
const fit=()=>['statue','flag','hlrifle'].map(t=>{const r={type:t,lot:'tst',l:0,gx:4,gy:4.5,i:4,j:4,rot:0,sz:1};let lo=.4,hi=SIZE_OPT[t].max;const ok=v=>{const k=PUT(t,4,4.5,0,{sz:v}),a=freeOkSz(k,state.items[k],v);delete state.items[k];return a;};if(ok(hi))lo=hi;else for(let i=0;i<10;i++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}return t+' '+(lo*(SIZE_OPT[t].hBy?SIZE_OPT[t].hBy(r):SIZE_OPT[t].h)).toFixed(1)+'m '+freeWhy;}).join(', ');
const H=(shape,ht)=>{HOUSE();for(const k in state.items)if(state.items[k].lot)delete state.items[k];for(const k in state.walls)if(k.startsWith('tst|1|5'))delete state.walls[k];autoRoof(['tst'],0);rebuild();const a=cnt();if(shape){ROOF.shape=shape;const r=roofRect('tst',1,2,2,7,6);if(ht)r.ht=ht;hover={rec:r};roofBuild(r);}return a+'>'+cnt()+' ';};
o.push('no roof '+H()+fit());o.push('gable '+H('gable')+fit());o.push('tall gable 6 '+H('gable',6)+fit());o.push('lean '+H('shed')+fit());o.push('hip '+H('hip')+fit());o.push('flat '+H('flat')+fit());
H('gable');undo();o.push('undo brings the tiles back '+cnt());redo();o.push('redo '+cnt());
H('gable');PUT('bed',6,4,0,{l:1});state.floors[fk('tst',6,4,1)]={lot:'tst',i:6,j:4,l:1,style:'oak'};autoRoof(['tst'],0);o.push('attic in use keeps its floor '+cnt());ROOF.shape='gable';
return o.join('\n');})()
