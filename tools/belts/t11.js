(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
try{CLR_();BT.h=0;const F=LF.get('tst');for(let i=1;i<5;i++)for(let j=1;j<6;j++)state.floors[fk('tst',i,j,1)]={type:'foak',lot:'tst',i,j,l:1};
TAKE_('floader');CK_(6,7);TAKE_('fbelt');CK_(6,8);CK_(6,10);KEY_('Enter');TAKE_('flift');BT.rh=3;CK_(6,11);setLvl(1);STEP(1);
TAKE_('fbelt');CK_(6,12,3);CK_(6,13,3);say('points '+BT.Q.length+' on '+BT.on);CK_(10,13,3);CK_(10,13,3);say('built '+BELTS().filter(s=>s.startsWith('fbelt')).join(' ; '));TAKE_('fsell');CK_(11,13,3);say(NODES_());say(RUN_(250));setLvl(0);
/* the splitter moved along the belt */
CLR_();TAKE_('fbelt');CK_(4,8);CK_(16,8);CK_(16,8);TAKE_('fsplit3');CK_(8,8);setTool('look');startMove(Object.keys(state.items).find(k=>state.items[k].type==='fsplit3'));STEP(1);MV(12,8);CK_(12,8);say('splitter moved: '+NODES_()+' '+BELTS().length);undo();STEP(1);say('undo: '+NODES_());
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
