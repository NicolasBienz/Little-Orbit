/* LES(secs): plays whatever lesson, exam or duel is on, like somebody who needs `hum` seconds to aim or draw. EXAM('e1'), LESSON('aim'), DUEL('sebito') start one from the panel and play it to the end.
   Needs story.js, all spells known, the rank for it. */
window.LES=(secs,hum=.55)=>{let t=0,log=[],last='';const casts=['shove','bell'];while(t<secs&&(LSN.on||LSN.ex||LXDU.on)){const L=LSN.on,D=LXDU.on,me=yardMe(new THREE.Vector3());let w=.2;
 if(L){if(L.id0!==last){last=L.id0;log.push(last);}log[log.length-1]=L.id0+' '+L.sc+'/'+L.m.join('-');if(L.t>=0){const N=L.N;if(['write','quick','blind'].includes(L.id0)){luxOn('draw',L.id,.8,LXQ[Math.floor(Math.random()*3)]);w=1.4+hum;}
   else if(L.id0==='mix'){const K=Object.keys(LXCO).filter(k=>!L.set[k]);if(K.length&&Math.random()<.5)luxOn('combo',K[0],{p:me.clone()},1);w=6;}
   else if(L.id0==='duck'){const b=LXDP.filter(b=>!b.back).sort((a,b)=>a.p.distanceTo(me)-b.p.distanceTo(me))[0];if(b&&b.p.distanceTo(me)<5){LOOKAT(b.p.clone());luxCast('spark',1);w=.3;}}
   else if(L.T.length){const T=L.T[0],p=T.p||T.g.position;LOOKAT(p.clone());RUNQ(.05);luxCast(L.id0==='books'?'fetch':'spark',1);w=hum;}}}
 else if(D){/* aims with half a second a shot, steps aside now and then */LOOKAT(D.pp.clone());luxCast('spark',1);if(yardOff()>4.4)GO(yardP(0,2),1.5,.3,true);else if(Math.random()<.3)TAP(Math.random()<.5?'KeyA':'KeyD');w=hum;log[0]=D.V.id+' '+Math.ceil(D.hp)+' mine '+D.mine;}
 RUNQ(w);t+=w;window.UP('KeyA');window.UP('KeyD');}return log.join(' | ')+' in '+t.toFixed(0)+' s';};
const go=(f,a)=>{TPME(yardP(0,2));RUNQ(.5);PW.open(LXWD,'school');RUNQ(.2);const b=document.querySelector(`[data-f="${f}:${a}"]`);if(!b)return'no button '+f+a;b.click();RUNQ(.2);return 0;};
window.EXAM=id=>go('exam',id)||id+': '+LES(260)+' passed '+!!lsS().ex[id];window.LESSON=id=>go('les',id)||id+': '+LES(120)+' medal '+(lsS().ls[id]||0);window.DUEL=id=>go('duel',id)||LES(120)+' stars '+(lsS().du[id]||0);0
