/* the label on the lot (13n5f0, 13n5f8): after lot.js, house.js and start.js. LABEL('house' | 'open' | 'private' | 'shut') → what it says; open = no walls at all */
(()=>{window.LABEL=k=>{const o=[];try{rslStop();delete profile.rst;const L=state.lots.tst;delete L.rm;delete L.rs;if(k==='open'){state.walls={};state.doors={};rebuild();commit();}
const tick=n=>{for(let i=0;i<n;i++)rslTick(.05);};fp.p.copy(L_(-6,-6,0).normalize());o.push('label '+rmLabel('tst',true)+' lot '+rmLot());let n=0;tick(30);while(RSL.job&&n++<900)rslTick(.05);
if(k==='private'){const S=rmCells('tst',6.6,4.5);o.push('room '+(S&&S.size));rmSet('tst',6.6,4.5,m=>{m.pv=1;});tick(30);n=0;while(RSL.job&&n++<900)rslTick(.05);}
const V=RSL.V;o.push('miss ['+V.miss+'] ck '+JSON.stringify(V.ck)+' door '+!!V.door+' key '+(V.door&&V.door.key)+' open '+rslSave().open+' bare '+V.bare);
if(k==='shut'){rslOpenSet(false);rslSave().shut=1;L.rs=1;commit();tick(40);o.push('stays shut '+!rslSave().open);}
STOCK(400);rslSave().unl=6;for(const r of['cook','waiter','cashier','dish'])rslStaff(r,1);window.LAST=k;}catch(e){o.push(e.stack)}return o.join('\n');};return'ok';})()
