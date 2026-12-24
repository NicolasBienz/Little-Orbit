/* ---------- the films of the Great Clockwork (13r9c) ----------
   mcrFilm(p, done): what you see when phase p begins (S.phase is p already; CLK.show holds the clock at the old one until the moment of change). MCFM[p] = {a: eye and b: looked at, in the clock's own metres (13r9b), c: what of the planet wakes [eye place, x, z, y, looked at place, x, z, y], say: lines}.
   The tenth is the ending: it rings, the planet opens its eyes. mcrEnding(done). Everything that must happen is in `do` and `end`, so that skipping loses nothing. */
const MCFM={
 1:{a:[15,9,21],a2:[10,12,17],b:[4.4,15.5,2],say:[['Tilda Torque','It turned. Did you see it? IT TURNED!'],['Old Grumbold','Hmpf. One.']]},
 2:{a:[-11,7,19],a2:[7,6,17],b:[0,8,-3],say:[['Maestro Tick','Tick. Tock. Oh. OH. It’s in four!'],['Mr. Rivett','Somebody start the river!']]},
 3:{a:[6,20,24],a2:[-2,22,17],b:[0,21,0],say:[['Tilda Torque','They all fit. Every tooth. Somebody thought of this with love.']]},
 4:{a:[0,14,34],a2:[0,21,27],b:[0,21,4],say:[['Penny Slot','So THAT is what time looks like!'],['Mr. Rivett','Then I’m late. For everything. How wonderful.']]},
 5:{a:[24,10,16],a2:[20,14,12],b:[11,10,0],say:[['Tilda Torque','Listen. In… and out. In… and out.']]},
 6:{a:[13,33,26],a2:[4,38,22],b:[0,37,0],say:[['Captain Hawser','WHAT WAS THAT?'],['Tilda Torque','The hour, Captain. Just the hour.']],bong:1},
 7:{a:[-16,8,24],a2:[14,8,22],b:[0,14,2],say:[['Grandpa Sprocket','That song… It hummed that. When it made us.']],tune:1},
 8:{a:[30,16,-8],a2:[14,24,-34],b:[4,14,-8],say:[['Tilda Torque','A stair! And at the top… is that a KEY?'],['Maestro Tick','It’s a wind-up. We are all standing on a wind-up.']]},
 9:{a:[0,21,30],a2:[0,22,16],b:[0,21.5,5],say:[['Nutmeg','It goes boom. Boom. Boom.'],['Grandpa Sprocket','So does the ground, child. Put your hand there.']]}};
const clkP=(v,q=new THREE.Vector3())=>CLK.g.localToWorld(q.set(v[0],v[1],v[2]));
function mcrVoiceBy(n){const id=Object.keys(MCCAST).find(k=>MCCAST[k].n===n),N=id&&mcrFolk[id];if(N){N.talk=mcrT0()+2.6;const d=N.d;N.d=1;busIn('npc',()=>{const r=MCCAST[id].pitch/220;for(let i=0;i<6;i++)sample('lum-voice',{g:.13,rate:Math.max(.5,Math.min(2.2,r))*mcrRnd(.85,1.2),at:i*.17,off:Math.random()*.5,dur:.13});});N.d=d;}}
const mcrLine=(w,s,x)=>({...x,say:[w,s],T:Math.max(2.8,1.6+s.length*.052)});
function mcrFilm(p,done){if(p===10){mcrEnding(done);return;}const F=MCFM[p],a=clkP(F.a),a2=clkP(F.a2),b=clkP(F.b),wide=clkP([-17,5,44]),wt=clkP([0,20,0]);CLK.show=p-1;CLK.mute=1;const q=[],hr=()=>{CLK.mute=0;};
 let done1=0;const flip=()=>{if(done1)return;done1=1;CLK.show=null;clkShow(false);if(p===8)CLBR.k=0;MEC.wake(p);mcrOn('phase');if(F.bong)clkStrike();for(let i=0;i<4;i++)mcrSpark(clkP([F.b[0]+mcrRnd(-1,1),F.b[1]+mcrRnd(-1,1),F.b[2]+1.5]),8,0xffd060,5);};
 q.push({T:2.6,in:.4,cam:cinCam(wide,wide.clone().lerp(a,.25),wt,wt,48,42),do(){busIn('npc',()=>{sample('mechanical-ratchet-heavy',{g:.5,rate:.6});sample('lum-creak',{g:.4,rate:.6,at:.8});});}});
 q.push({T:4.2,cam:cinCam(a,a2,b,b,46,42),tick(k){if(k>.22)flip();},end:flip});F.say.forEach((s,i)=>q.push(mcrLine(s[0],s[1],{cam:cinCam(a2.clone().lerp(i?wide:a,.35*i),a2.clone().lerp(wide,.12+.35*i),b,wt,42,44),do(){flip();mcrVoiceBy(s[0]);if(F.tune&&!i)clkTune({k:1});}})));
 if(F.tune)q[q.length-1].T=8;q[q.length-1].out=.5;cinPlay(q,{done:()=>{flip();hr();if(done)done();}});}
/* ================= the ending ================= */
const MCPL='The planet';CIN_COL[MCPL]='#ffd98a';
function mcrPlanetSay(secs){if(!actx)return;mcrNote('bsn',36,{v:1.3,d:secs*.6});mcrNote('tub',36,{v:1.2,d:secs});mcrNote('vcl',43,{v:1.1,d:secs,t:.15});mcrNote('hrn',48,{v:.9,d:secs*.8,t:.2});busIn('npc',()=>sample('bass-rumble-short',{g:.8,rate:.5}));}
const mcrEyeP=()=>mecFrame('clock').o.clone().addScaledVector(mecFrame('clock').z,-88/MEC_R).normalize();
function mcrEnding(done){const F=mecFrame('clock'),e0=clkP([9,CLK_Y+4,-27]),kt=clkP([0,CLK_Y-.5,-5]),wide=clkP([-20,7,48]),wt=clkP([0,22,0]),ed=mcrEyeP(),eye=ed.clone().multiplyScalar(MEC_R+14),near=clkP([0,6,-22]),far=clkP([0,30,34]),low=clkP([5,2.6,-19]);CLK.show=9;let rung=0,woke=0;
 const ring=()=>{if(rung)return;rung=1;CLK.show=null;clkShow(false);CLK.ring=7;if(!CIN.skip){const k=setInterval(()=>{if(CLK.ring<=0||!MEC.on){clearInterval(k);return;}mcrNote('tri',72,{v:1.6,d:.1});mcrNote('glk',84,{v:1.4,d:.15});mcrNote('glk',91,{v:1.0,d:.15,t:.045});},90);}for(const N of MCR.L)if(N.on&&N.life&&!N.cast)N.re={p:mcrPick(['panic','startled','cower','panic']),t:mcrT0()+6};},
  wake=()=>{if(woke)return;woke=1;mecEyes.want=1;mecEyes.look(null);MEC.wake(10);for(const N of MCR.L)if(N.on&&N.life){N.sit=0;N.re={p:'stand',t:mcrT0()+26,look:eye.clone()};}};
 mecEyes.want=0;const L=(w,s,c,x={})=>mcrLine(w,s,{cam:c,do(){if(w===MCPL)mcrPlanetSay(2.4);else mcrVoiceBy(w);if(x.go)x.go();}});const E1=cinCam(near,near.clone().lerp(eye,.10),eye,eye,42,38),E2=cinCam(far,far.clone().lerp(near,.12),eye,eye,40,36),C1=cinCam(low,low.clone().lerp(near,.2),eye,eye,50,46);
 cinPlay([{T:4.4,in:.4,cam:cinCam(e0,e0.clone().lerp(kt,.3),kt,kt,46,40),do(){busIn('npc',()=>{for(let i=0;i<9;i++)sample('mechanical-ratchet-heavy',{g:.55,rate:.62+i*.05,at:i*.42,dur:.4});});},tick(k,dt){CLK.keyV=2.2;}},
  {T:2.4,cam:cinCam(wide,wide,wt,wt,46,44),do(){CLK.mute=1;}},
  {T:5.5,cam:cinCam(clkP([12,33,28]),clkP([8,35,24]),clkP([0,34,0]),clkP([0,35,0]),46,42),do:ring,tick(){},end(){CLK.ring=0;}},
  {T:2.6,cam:C1,do(){}},{T:5.2,cam:E2,do(){wake();mcrPlanetSay(4);}},
  L(MCPL,'…',E1,{go(){mecEyes.blink&&mecEyes.blink();}}),L(MCPL,'Did I oversleep?',E1),L('Grandpa Sprocket','A little. Three hundred years.',C1),L(MCPL,'Oh dear. And you were all alone?',E2),L('Mr. Rivett','We kept busy. So you wouldn’t be bored when you woke.',C1),L(MCPL,'You did all this for ME?',E1,{go(){mecEyes.blink&&mecEyes.blink();}}),L('Nutmeg','That one helped! The squishy one!',C1),
  L(MCPL,'Little one. You’re warm. I made them because I was lonely. Who made you?',E1),L('Old Grumbold','I always said you could do it.',C1),L('Tilda Torque','You never said that.',C1),L('Old Grumbold','I said it QUIETLY.',C1),L(MCPL,'Thank you. Now… who knows a good song?',E2,{go(){mecEyes.blink&&mecEyes.blink();}}),
  {T:10,out:1.2,cam:cinCam(wide.clone().lerp(far,.3),clkP([-40,34,70]),wt,eye,50,58),do(){for(const N of MCR.L)if(N.on&&N.life&&!N.crew)N.re={p:mcrPick(['dance','dance','cheer','clap']),t:mcrT0()+30};clkTune({k:1});mcrPipe(2);}}],
  {done(){ring();CLK.ring=0;wake();CLK.mute=0;CLK.show=null;clkShow(false);mecEyes.want=1;if(done)done();}});}
