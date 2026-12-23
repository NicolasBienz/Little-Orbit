(()=>{const out=[];out2.length=0;const say=s=>out.push(s);const wh=(x,y,n)=>{const p=SQS(x,y);canvas.dispatchEvent(new WheelEvent('wheel',{clientX:p[0],clientY:p[1],deltaY:n,shiftKey:true,bubbles:true,cancelable:true}));STEP(1);};
const key=(c,k)=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:k||c,bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:k||c,bubbles:true}));STEP(1);};
const clear=()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];rebuild();commit();FAC.dirty=true;STEP(1);};
const nodes=()=>{FAC.dirty=true;facIndex();return[...FAC.nodes.values()].map(N=>N.kind+(N.b?'@'+N.b.toFixed(2):'')+' ['+N.lanes.map(l=>'L'+l.L.toFixed(2)+'->'+(l.to?(l.to.node?l.to.node.kind+(l.to.fall?' falls '+l.to.fall.toFixed(2):''):'belt'):'-')).join(' ')+']').join(' | ');};
try{clear();
/* R changes how it bends */
doAct('item:fbelt');CK_(4,6);CK_(4,10);CK_(9,10);MV(9,10);const m0=BT.m;key('KeyR','r');const m1=BT.m;key('KeyR','r');const m2=BT.m;key('KeyR','r');say('R: '+m0+m1+m2+BT.m+' on '+BT.on);key('KeyR','r');say('style now '+BT.m);key('Enter');say('Enter builds: '+BELTS().join(' ; '));BT.m='r';
/* shift + wheel: a slope up onto a loader's top, dropping in from above */
clear();setTool('pick');doAct('item:floader');STEP(1);CK_(20,8);say('loader: '+BELTS().join(' ; '));
doAct('item:fbelt');STEP(1);CK_(8,8);say('start '+JSON.stringify(BT.Q)+' h '+BT.h);for(let i=0;i<7;i++)wh(12,8,-60);say('after 7 wheel steps h '+BT.h);
CK_(14,8,BT.h);say('sloped: '+JSON.stringify(BT.Q)+' | '+HINT());
MV(20,8,BT.h);say('over the loader: '+HINT()+' drop '+!!(BT.T&&BT.T.drop)+' fit '+JSON.stringify(BT.fit&&{ok:BT.fit.ok,say:BT.fit.say}));CK_(20,8,BT.h);say('clicked: '+JSON.stringify(BT.Q)+' on '+BT.on);MV(18,8,BT.h);CK_(18,8,BT.h);say('built: on '+BT.on+' '+BELTS().slice(1).join(' ; '));say(nodes());
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
