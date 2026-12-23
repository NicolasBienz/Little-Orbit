(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
const rc=(x,y)=>{const p=SQS(x,y);MOUSE(p[0],p[1],'pointermove');STEP(1);MOUSE(p[0],p[1],'pointerdown',{button:2,buttons:2});MOUSE(p[0],p[1],'pointerup',{button:2,buttons:0});canvas.dispatchEvent(new MouseEvent('contextmenu',{clientX:p[0],clientY:p[1],bubbles:true,cancelable:true}));STEP(1);};
try{CLR_();BT.h=0;TAKE_('fbelt');
CK_(4,6);CK_(9,6);CK_(9,10);say('three points '+BT.Q.length);KEY_('Backspace');say('backspace → '+BT.Q.length);KEY_('Escape');say('Esc → on '+BT.on+' tool '+tool+' '+itemType+' items '+BELTS().length);
CK_(4,6);CK_(9,6);rc(12,6);say('right click → points '+BT.Q.length+' on '+BT.on+' tool '+tool);rc(12,6);say('again → points '+BT.Q.length+' on '+BT.on+' tool '+tool);
/* undo with a belt half laid */
CK_(4,6);CK_(9,6);KEY_('KeyZ','z',{ctrlKey:true});say('ctrl+Z while laying → points '+BT.Q.length+' on '+BT.on);KEY_('Escape');
/* drawn backwards: starts at a selling box's side */
CLR_();TAKE_('fsell');CK_(14,8);say(BELTS().join(' ; '));TAKE_('fbelt');MV(12,8);say('beside the box: '+HINT());CK_(12,8);say(' on '+BT.on+' rev '+BT.rev+' Q '+JSON.stringify(BT.Q)+' a '+JSON.stringify(BT.a));CK_(6,8);CK_(6,8);say('built '+BELTS().slice(1).join(' ; '));say(NODES_());
/* started at a loader, led away, into a storage box */
CLR_();TAKE_('floader');CK_(5,6);TAKE_('fstore');CK_(15,11);TAKE_('fbelt2');MV(5,6);say('on the loader: '+HINT());CK_(5,6);say(' Q '+JSON.stringify(BT.Q)+' a '+JSON.stringify(BT.a));MV(15,11);say('on the box: '+HINT());CK_(15,11);say(' Q '+JSON.stringify(BT.Q)+' b '+JSON.stringify(BT.b));KEY_('Enter');say('built '+BELTS().slice(2).join(' ; '));say(NODES_());
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
