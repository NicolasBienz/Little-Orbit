(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
const rc=(x,y)=>{const p=SQS(x,y);MOUSE(p[0],p[1],'pointermove');STEP(1);MOUSE(p[0],p[1],'pointerdown',{button:2,buttons:2});MOUSE(p[0],p[1],'pointerup',{button:2,buttons:0});canvas.dispatchEvent(new MouseEvent('contextmenu',{clientX:p[0],clientY:p[1],bubbles:true,cancelable:true}));STEP(1);};
try{CLR_();BT.h=0;TAKE_('fsell');CK_(14,8);TAKE_('fbelt');MV(13,8);say('beside the box: '+HINT());CK_(13,8);say(' on '+BT.on+' rev '+BT.rev+' Q '+JSON.stringify(BT.Q)+' a '+JSON.stringify(BT.a));CK_(6,8);CK_(6,8);say('built '+BELTS().slice(1).join(' ; '));say(NODES_());
/* a merger where two belts meet, a side merge, a belt that crosses over */
CLR_();TAKE_('fbelt');CK_(4,8);CK_(16,8);CK_(16,8);MV(10,13);CK_(10,13);MV(10,8);say('onto a belt\'s side: '+HINT()+' T '+JSON.stringify(BT.T&&{x:BT.T.x,y:BT.T.y,dir:BT.T.dir,side:!!BT.T.side}));CK_(10,8);KEY_('Enter');say('side merge: '+BELTS().slice(1).join(' ; '));say(NODES_());
/* a lift at the end of a belt */
CLR_();TAKE_('fbelt');CK_(4,8);CK_(9,8);CK_(9,8);TAKE_('flift');MV(10,8);say('lift: hover bad '+(hover&&hover.bad)+' '+(hover&&hover.why||'')+' '+HINT()+' rh '+BT.rh);CK_(10,8);say(BELTS().slice(1).join(' ; ')+' '+JSON.stringify(Object.values(state.items).filter(r=>r.type==='flift').map(r=>({rh:r.rh,td:r.td,rot:r.rot,eh:r.eh,dn:r.dn}))));say(NODES_());
TAKE_('fbelt');const h=Object.values(state.items).find(r=>r.type==='flift').rh;MV(11,8,h);say('from the lift\'s top: '+HINT());CK_(11,8,h);say(' Q '+JSON.stringify(BT.Q)+' a '+JSON.stringify(BT.a)+' h '+BT.h);CK_(15,8,h);KEY_('Enter');say(BELTS().slice(2).join(' ; ')+' next height '+BT.h);say(NODES_());
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
