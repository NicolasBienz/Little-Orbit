(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
window.WH_=(x,y,n)=>{const p=SQS(x,y);canvas.dispatchEvent(new WheelEvent('wheel',{clientX:p[0],clientY:p[1],deltaY:n,shiftKey:true,bubbles:true,cancelable:true}));STEP(1);};
window.KEY_=(c,k,o={})=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:k||c,bubbles:true,cancelable:true,...o}));window.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:k||c,bubbles:true,...o}));STEP(1);};
window.CLR_=()=>{setTool('pick');for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];rebuild();commit();FAC.dirty=true;STEP(1);};
window.NODES_=()=>{FAC.dirty=true;facIndex();return[...FAC.nodes.values()].map(N=>N.kind+(N.b?'@'+N.b.toFixed(2):'')+' ['+N.lanes.map(l=>'L'+l.L.toFixed(2)+'->'+(l.to?(l.to.node?l.to.node.kind+(l.to.fall?' falls '+l.to.fall.toFixed(2):''):'belt'):'-')).join(' ')+']').join(' | ');};
const TAKE=id=>{setTool('pick');STEP(1);doAct('item:'+id);STEP(1);};window.TAKE_=TAKE;
try{CLR_();
TAKE('fbelt');CK_(4,6);CK_(4,10);CK_(9,10);MV(9,10);const m=[BT.m];for(let i=0;i<3;i++){KEY_('KeyR','r');m.push(BT.m);}say('R: '+m.join('')+' on '+BT.on);KEY_('KeyR','r');say('style now '+BT.m);KEY_('Enter');say('Enter builds: '+BELTS().join(' ; '));BT.m='r';
/* step back, Esc */
CK_(4,14);CK_(9,14);CK_(9,18);say('three points '+BT.Q.length);KEY_('Backspace');say('backspace → '+BT.Q.length);KEY_('Escape');say('Esc → on '+BT.on+' tool '+tool+' '+itemType+' items '+BELTS().length);
/* right click = a step back */
CK_(4,14);CK_(9,14);{const p=SQS(12,14);MOUSE(p[0],p[1],'pointerdown',{button:2,buttons:2});MOUSE(p[0],p[1],'pointerup',{button:2});canvas.dispatchEvent(new MouseEvent('contextmenu',{clientX:p[0],clientY:p[1],bubbles:true,cancelable:true}));STEP(1);}say('right click → points '+BT.Q.length+' on '+BT.on);KEY_('Escape');
/* a splitter on the middle of a belt, by mouse */
CLR_();TAKE('fbelt');CK_(4,8);CK_(16,8);CK_(16,8);say('belt '+BELTS().join(' ; '));TAKE('fsplit3');MV(10,8);say('splitter hover bad '+(hover&&hover.bad)+' '+(hover&&hover.why||'')+' cut '+JSON.stringify(hover&&hover.cut||null)+' '+HINT());CK_(10,8);say('→ '+BELTS().join(' ; '));say(NODES_());
undo();STEP(1);say('undo → '+BELTS().join(' ; '));say(NODES_());redo();STEP(1);say('redo → '+BELTS().length+' '+NODES_());
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
