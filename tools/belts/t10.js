(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
try{if(moving)cancelMove();moving=null;CLR_();BT.h=0;
/* upper storey: floor pieces, a lift through them */
const F=LF.get('tst');for(let i=1;i<5;i++)for(let j=1;j<5;j++)state.floors[fk('tst',i,j,1)]={...(Object.values(state.floors)[0]||{type:'foak'}),lot:'tst',i,j,l:1};
say('floors '+Object.keys(state.floors).filter(k=>k.startsWith('tst')).length);
TAKE_('floader');CK_(6,7);TAKE_('fbelt');CK_(6,8);CK_(6,10);KEY_('Enter');rebuild();commit();
TAKE_('flift');BT.rh=3;MV(6,11);say('lift at the belt end: bad '+(hover&&hover.bad)+' '+(hover&&hover.why||'')+' rh '+BT.rh);CK_(6,11);say(NODES_());
/* go up a storey and lead a belt away from its top */
lvl=1;try{setLevel&&setLevel(1);}catch(e){}STEP(1);TAKE_('fbelt');MV(6,12,3);say('on storey 1 at the top of the lift: '+HINT()+' T '+JSON.stringify(BT.T&&{x:BT.T.x,y:BT.T.y,H:BT.T.H,dir:BT.T.dir}));CK_(6,12,3);CK_(6,13,3);CK_(10,13,3);KEY_('Enter');say(BELTS().filter(s=>s.startsWith('fbelt')).join(' ; '));say(NODES_());
lvl=0;
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
