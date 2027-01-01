/* Tests of the Red Monster together (13zy-co-9out-7red): load it in both pages after out2.js; tools/friends/out.py (red...) does all of it.
   RM3.in(x,z,y) into his hall at 13i2's floor coordinates · RM3.rec() keeps when each slap lands (Date.now) and by which hand · RM3.hit(i) a blow at eye i from right before it · RM3.pack() what must be the same */
(()=>{if(window.RM3)return 1;const B=BOSS,R3=window.RM3={
 in(x=0,z=24,y=0){MZRN.stand(bossWorld(x,0,z,new THREE.Vector3()),B.C.clone().multiplyScalar(R));fp.y=y;return bossInRoom();},
 out(d=0){const D=MZ.doors[d]||MZ.doors[0];MZRN.stand(mzCellDir(D.n,new THREE.Vector3()).clone().multiplyScalar(R),B.C.clone().multiplyScalar(R));return!bossInRoom();},
 /* slaps and the others: [slap, ms, hand], [k, whom, Tb, ms, hand] */
 rec(){if(R3.S)return 1;R3.S=[];R3.J=[];R3.F=[];const t0=bossTick;let li=-1;bossTick=function(dt){t0(dt);if(!B.live||!B.hands)return;R3.F.push(dt);if(R3.F.length>900)R3.F.shift();if(!BEAT.on)return;const now=Date.now();
   for(const h of B.hands){const a=h.a;if(!a)continue;if(a.k==='beat'){if(BEAT.t>=a.Tb&&!a.rec&&BEAT.t<a.Tb+.3){a.rec=1;R3.S.push([a.i,now-(BEAT.t-a.Tb)*1000,h.i]);if(R3.S.length>400)R3.S.shift();}}
    else if(a.Tb!=null&&BEAT.t>=a.Tb&&!a.rec&&BEAT.t<a.Tb+.3){a.rec=1;R3.J.push([a.k,a.co||'',+a.Tb.toFixed(3),now-(BEAT.t-a.Tb)*1000,h.i,+a.x.toFixed(2),+a.z.toFixed(2)]);if(R3.J.length>400)R3.J.shift();}}};return 1;},
 /* where the numbers first go wrong */nan(){if(window.NANL)return 1;window.NANL=[];const m0=mazePen;mazePen=function(d,r,y){if(!(d.lengthSq()>.01)&&NANL.length<3)NANL.push([d===fp.p,fp.p.toArray(),fp.f.toArray(),fp.y,fp.vy,!!VIT.down,NEED.trip&&NEED.trip.t,!!B.fling,(Error.stackTraceLimit=40,new Error()).stack.split('\n').slice(8,30).map(l=>l.trim().replace(/\(http.*js:/,'(')).join(' < ')]);return m0(d,r,y);};return 1;},
 got(){const o=JSON.stringify({S:R3.S,J:R3.J,fps:R3.F.length/R3.F.reduce((a,b)=>a+b,1e-9)});R3.S.length=R3.J.length=0;return o;},
 eyes:()=>B.eyes.map(e=>e.grp.getWorldPosition(new THREE.Vector3())),
 /* stands right at eye i */to(i){const w=R3.eyes()[i],d=w.clone().normalize(),L=bossToLocal(w,new THREE.Vector3()),m=Math.hypot(L.x,L.z)||1;const p=bossWorld(L.x*(1+2/m),0,L.z*(1+2/m),new THREE.Vector3());MZRN.stand(p,w);fp.y=Math.max(0,w.length()-R-1.1);return 1;},
 hit(i){const e=B.eyes[i];if(e.shut)return'shut';bossHitEye(e,R3.eyes()[i]);return e.took;},
 pack:()=>JSON.stringify(COMR.stat()),
 near:()=>JSON.stringify([...COP.P].map(([id,X])=>{const q=COP.at(id);return[id,X.g.visible,+(X.g.position.length()-R).toFixed(1),q?+q.y.toFixed(1):null];})),
 hands:()=>JSON.stringify(B.hands.map(h=>[+h.P.x.toFixed(1),+h.P.y.toFixed(1),+h.P.z.toFixed(1),h.a?h.a.k:''])),
 lay:()=>JSON.stringify(B.hands.map(h=>[h.z,h.wl?1:0,+h.home.x.toFixed(2),+h.home.z.toFixed(2)]))};
})();1
