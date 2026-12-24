/* laying with clicks: one square, further, round a corner, built by clicking it again; the next one joins its end */
TEST_(is=>{doAct('item:fbelt');STEP(1);is('in hand',[tool,itemType],['item','fbelt']);
CK_(8,6);is('first click puts a square down',[BT.on,BT.Q.length],[true,1]);is('nothing is built yet',COUNT_(),{});MV(8,12);is('the hint says what a click does',HINT(),h=>/Click to make it reach here · \d+ squares/.test(h));
CK_(8,12);CK_(14,12);is('three points',BT.Q.length,3);MV(14,12);is('on its end: click to build',HINT(),h=>/^Click to build it · 13 squares · ₵260/.test(h));const c0=state.credits;CK_(14,12);is('built, nothing in hand but the next',[BT.on,tool],[false,'item']);is('the run',RUNS_(),[['fbelt','r',[8,6,0],[8,12,0],[14,12,0]]]);is('its price',Number.isFinite(c0)?c0-state.credits:260,v=>v===260||v===0);
CK_(15,12);is('goes on from the end',[BT.on,BT.a],[true,[1,0]]);CK_(20,12);CK_(20,12);is('two runs, joined',[RUNS_().length,LINKS_()],[2,['line>line']]);})
