/* The planet's energy an hour (13zy-energy-hud), numbers worked out by hand: sh tools/items/r.sh file tools/items/lot.js, then this. One line a case, "ok" or what's wrong. */
(()=>{const out=[],is=(n,got,want)=>out.push((JSON.stringify(got)===JSON.stringify(want)?'ok  ':'BAD ')+n+' '+JSON.stringify(got)+(JSON.stringify(got)===JSON.stringify(want)?'':' want '+JSON.stringify(want)));
const S=orbSun;let up=1;const day=()=>{orbSun=()=>new V3(...state.lots.tst.c).multiplyScalar(up);};day();
const clear=()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];delete profile.teleH;delete profile.tele;},go=raw=>{if(!raw)DONE();ITX.energy=null;ITX.elc=null;const E=energyHour();return[E.made,E.used,E.short,E.any,E.bat==null?null:Math.round(E.bat*100)];},at=k=>state.items[k];
try{clear();is('nothing',go(),[0,0,false,false,null]);
PUT('fridge',1.5,1.5);is('fridge alone: 0 of 1',go(),[0,18000,true,true,null]);
PUT('fwind',5,5);is('turbine 4, fridge 1',go(),[72000,18000,false,true,null]);
PUT('fsolar',8,2);is('day: 4+4',go(),[144000,18000,false,true,null]);
up=-1;is('night: 4+0',go(),[72000,18000,false,true,null]);
clear();PUT('fridge',1.5,1.5);PUT('microwave',3.5,1.5);const b=PUT('fbatt',5,2,0,{e:300});PUT('hmill',8,8);is('battery half full covers one of two: 1 made, 2 used',go(),[18000,36000,true,true,50]);is('   the fridge runs on it',powerAt(at(Object.keys(state.items).find(k=>state.items[k].type==='microwave'))).on,true);
clear();const r=PUT('freactor',5,5);PUT('fridge',1.5,1.5);is('reactor on 20',go(),[360000,18000,false,true,null]);at(r).off=1;is('reactor off',go(),[0,18000,true,true,null]);
clear();PUT('fridge',1.5,1.5,0,{bp:1});PUT('fwind',5,5,0,{bp:1});/* the game itself turns old blueprints into real things when it saves (04) */is('blueprints count as nothing',go(1),[0,0,false,false,null]);
clear();PUT('fwind',5,5);PUT('gtele',2,2);PUT('gtele',8,8);go();teleStore();profile.tele[here()].v=2000;is('teleport',[teleSpend(),teleSpend()],[true,true]);is('two teleports: 2,000',go(),[72000,2000,false,true,null]);profile.teleH[here()][0]-=36e5;is('one of them over an hour ago',go(),[72000,1000,false,true,null]);profile.tele[here()].v=0;is('no energy, no teleport',teleSpend(),false);is('   not counted',go()[1],1000);
is('short numbers',[0,999,1000,4500,9960,18000,999499,999500,1296000,18e6,2.5e9].map(enS),['0','999','1K','4.5K','10K','18K','999K','1M','1.3M','18M','2.5B']);
is('cards',['fwind','fsolar','fbatt','freactor','fridge','gtele','bed'].map(enCard),['makes 72K energy an hour','makes up to 72K energy an hour','gives up to 72K energy an hour','makes 360K energy an hour','uses 18K energy an hour','1,000 energy a trip','']);
const v=state.visit;for(const w of['bolon','party','store','mecharis','pip']){state.visit=w;is('own planet? '+w,enOwn(),false);}state.visit=undefined;is('own planet? home',enOwn(),true);state.visit=v;is('own planet? nhome',enOwn(),true);
clear();DONE();}catch(e){out.push('BAD '+e.stack);}finally{orbSun=S;}return out.join('\n');})()
