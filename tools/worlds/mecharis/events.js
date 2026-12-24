/* blackout, flywheel, overclock, vents, cards, each once with its numbers (after go.js, fac.js, on Mecharis) */
(()=>{const o=[],p=MCFX.pw;FCL();const S=mcfS();S.own=[0,1,2,3,4,5,6,7,8];S.ln=[];S.vt={};PW.dev('mecharis',10);state.credits=2e5;const say=n=>o.push(n+': made '+p.have.toFixed(0)+' used '+p.need.toFixed(0)+' speed '+p.sat.toFixed(2)+' trip '+p.trip.toFixed(0)+' wheels '+(p.st||0).toFixed(0)+'/'+p.cap);
const k=[];for(let i=0;i<6;i++)k.push(FP('msmelt',1.5+i*3,3.5,{recipe:'ibar'}));const m=FP('mspring',2.5,8.5);state.items[m].wu=Date.now()+9e5;FAC.dirty=true;facFrame(.05);
const run=s=>{for(let i=0;i<s*10;i++){for(const q of k){const N=FAC.nodes.get(q);N.R.inv.iron=5;N.R.out=0;}facFrame(.1);for(const a of MEC_TK)a(.1,0);}};
run(3);say('one motor');run(12);say('after 12 s more');run(31);say('after half a minute out');
FP('mcoil',8.5,8.5);FP('mcoil',11.5,8.5);FP('mfly',14.5,8.5);FAC.dirty=true;facFrame(.05);p.trip=0;run(20);say('two coils and a flywheel');
const N=FAC.nodes.get(k[0]);o.push('rate x1 '+facRate(N).toFixed(2));const n0=p.need;N.rec.oc=2;run(2);o.push('rate x2 '+facRate(N).toFixed(2)+' electricity '+n0.toFixed(0)+' -> '+p.need.toFixed(0));
const c=state.credits,s=MCFW.sp.filter(q=>q);const v=MCF_VENT.length;S.vt[0]=1;mcfVtShow(0,1);run(2);say('with a vent turbine (of '+v+')');
o.push('cards on the field '+MCO.cards.filter(Boolean).length+' of '+MCF_CARDS.length+', the rest wait for a place');const i=MCO.cards.findIndex(Boolean);if(i>=0){MCO.card(i);o.push('card '+MCF_CARDS[i][0]+' found: '+!!S.cards[MCF_CARDS[i][0]]);}
o.push(TL.slice(-6).join(' | '));return o.join('\n');})()
