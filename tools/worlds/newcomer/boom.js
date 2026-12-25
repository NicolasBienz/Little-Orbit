/* the film of Provisional Home's end, from the seat of a rocket that has just left */
globalThis.BGOGO=()=>{profile.homeBoom=0;profile.newHome=profile.newHome||{name:'New Home',size:40,water:[],pos:[0,0,200]};const w=Object.values(state.items).find(r=>r.type==='wreck');
 const u=(w?new V3(...w.p):new V3(0,1,0)).normalize();let n=0;const T0=performance.now();boomPrepRun(1);while(!BMX.ready&&n<9999){boomPrepRun(3);n++;}const T=performance.now()-T0;
 const real=flight=>0;fp&&0;document.body.classList.add('flying');flight={t:.1,dur:15,dest:'nhome',from:'home',boomWanted:true,mini:null};globalThis.FB={t:0,p0:u.clone().multiplyScalar(R+9),up:basisAt(u)[0].clone()};flight.boom=FB;
 flightCam=function(dt){boomStep(flight,dt);};return'here '+here()+' R '+R+' prep slices '+n+' ms '+T.toFixed(0)+' bits '+BMX.bits.length+' props '+BMX.bits.filter(b=>b.prop).length;};
globalThis.BTO=t=>{let k=0;while(FB.t<t-1e-6&&k++<999)boomStep(flight,Math.min(.033,t-FB.t));STEP(1,.0001);return FB.t.toFixed(2)+' '+$('flyCap').textContent;};
here()+' '+R+' fp '+!!fp+' intro '+!!intro
