(()=>{const out=[];out2.length=0;const say=s=>out.push(s);try{
doAct('item:fbelt');STEP(1);say('tool '+tool+' '+itemType);
/* 1: click, extend, extend round a corner, confirm */
CK_(8,6);say('1 click: on '+BT.on+' Q '+JSON.stringify(BT.Q)+' | '+HINT());
MV(8,12);say('  hover: '+HINT());CK_(8,12);say('2 click: Q '+JSON.stringify(BT.Q)+' items '+BELTS().length);
CK_(14,12);say('3 click: Q '+JSON.stringify(BT.Q));MV(14,12);say('  hover on it: over '+BT.over+' | '+HINT());
CK_(14,12);say('4 click on it: on '+BT.on+' → '+BELTS().join(' ; '));
/* 2: one more, joined to the end of the first */
CK_(15,12);say('5 at its end: on '+BT.on+' Q '+JSON.stringify(BT.Q)+' a '+JSON.stringify(BT.a)+' | '+HINT());
CK_(20,12);CK_(20,12);say('6 built: '+BELTS().slice(1).join(' ; '));
facIndex();say([...FAC.nodes.values()].map(N=>N.kind+' lanes '+N.lanes.map(l=>'L'+l.L.toFixed(2)+'->'+(l.to?(l.to.node?l.to.node.kind:'belt'):'-')).join(' ')).join(' | '));
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
