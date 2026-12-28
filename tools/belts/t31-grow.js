/* a third belt at a 2-way splitter makes it a 3-way one (12zt4b); one step back undoes both; coins add up */
window.S3_=n=>n/3+.1667;
TEST_((is,log)=>{state.credits=5000;BT.m='r';PUT('fsplit2',S3_(10),S3_(10),0,{});for(const[x,y,p]of[[10,8,[[0,0,0],[0,1,0]]],[11,10,[[0,0,0],[4,0,0]]],[9,10,[[0,0,0],[-4,0,0]]]])PUT('fbelt',S3_(x),S3_(y),0,{path:{m:'r',P:p}});DONE();const sp=()=>Object.values(state.items).filter(r=>/^fsplit/.test(r.type)).map(r=>r.type).join();
 is('two ways taken',sp(),'fsplit2');is('the third is offered',FAC.ports.filter(p=>p.grow).length,1);const c0=state.credits;TAKE_('fbelt');CK_(10,11);CK_(10,15);if(BT.on)KEY_('Enter','Enter');setTool('look');facIndex();
 is('it has three now',sp(),'fsplit3');is('all three joined',[...FAC.nodes.values()].find(N=>N.kind==='s3')?.outs.filter(p=>p.on).length,3);log('paid '+(c0-state.credits));undo();is('one step back',sp(),'fsplit2');is('and the coins',state.credits,c0);});
