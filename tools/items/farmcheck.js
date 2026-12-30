/* The farm's animals (13zx-farmlife): r.sh file tools/items/farmcheck.js after lot.js, sun.js, livecheck.js.
   FA(i,act,o)   number i of LV.set does this now (its own choice until then is dropped); FA(i) → what it does
   FAR(sec)      sec seconds go by quickly; → every animal: act, metres from its spot, need
   LV.day(sec,dt) sec seconds: counts what each did how long (seconds per act), the deepest any was in another, a wall or water, how often it slid */
(()=>{const an=i=>objs.items.get(LV.K[i]).userData.an;window.FAn=an;
window.FA=(i,n,o)=>{const A=an(i);if(!n)return A.lf&&A.lf.act?A.lf.act.n:'-';FLF.wild(A);return FLF.start(A,n,o);};
window.FAR=sec=>{LV.F(sec*30,1/30);return LV.K.map((k,i)=>{const A=an(i);return A&&A.lf?i+' '+(FA(i))+' '+Math.hypot(A.x,A.z).toFixed(1)+'m':i+' -';}).join(' | ');};
LV.day=(sec,dt=1/30)=>{const C=LV.K.map(()=>({})),far=LV.K.map(()=>0);let pen=0,who='',wall=0,ww='',slide=0;const p=new THREE.Vector3();for(let q=0;q<sec/dt;q++){LV.F(1,dt);if(q%3)continue;LV.K.forEach((k,i)=>{const A=an(i);if(!A||!A.lf||!A.lf.on)return;const S=A.lf,n=S.act?S.act.n:S.v>.02?'walk':'-';C[i][n]=(C[i][n]||0)+dt*3;far[i]=Math.max(far[i],Math.hypot(A.x,A.z));
   const me={k:'farm',i:(S.me||{}).i};if(S.me){const m=LIV.room(FLF.spot(A,0,.45*(A.s||1),0,p),S.K.rad*(A.s||1)*.6,me);if(m>pen){pen=m;who=i+' '+n;}}const d=p.clone().normalize(),w=S.flat?0:Math.max(fpBlocked(d,groundH(d)+.01),-waterDist(d));if(w>wall){wall=w;ww=i+' '+n+' '+A.x.toFixed(1)+','+A.z.toFixed(1);}});}
 return LV.K.map((k,i)=>i+' '+state.items[k].type+' '+far[i].toFixed(1)+'m: '+Object.entries(C[i]).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+' '+e[1].toFixed(0)).join(', ')).join('\n')+'\nin another '+pen.toFixed(2)+' ('+who+'), in a wall or water '+wall.toFixed(2)+' ('+ww+')'+(FLF.err?' ERR':'');};
/* LV.sky(want, d): the sun this high over d (1 straight above, -.6 night) */
LV.sky=(want,d=LV.grass)=>{ORB.hold=0;const t0=profile.skyT||0;let b=null;for(let k=0;k<192;k++){profile.skyT=t0+k*3;const q=Math.abs(orbSun().clone().normalize().dot(d)-want);if(!b||q<b[0])b=[q,k];}profile.skyT=t0+b[1]*3;ORB.hold=orbNow();LV.F(40,1/20);return'sun '+sunDir.dot(d).toFixed(2)+' night '+FLF.night;};
return'FA ready';})()
