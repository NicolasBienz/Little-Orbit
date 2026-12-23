cd /tmp/tests; ./q.sh reload >/dev/null; for f in start vclock plock pt dv; do ./q.sh file $f.js >/dev/null; done; ./q.sh size 480,360; ./q.sh eval "TOON.cfg.lskin=\"#5a4a42\";1"
./q.sh eval "(()=>{const R0=rocketObj(),r=R0.rec;const d=drySpot(state,(()=>{const s=sunBall.position.clone().normalize();return s.applyAxisAngle(basisAt(s)[0],.6);})());removeObj('items',R0.k);r.p=d.toArray();const f=basisAt(d)[0];r.f=f.toArray();delete r.float;r.land=1;addObj('items',R0.k,r);STEP(3,.03);const M=rocketObj().o.getObjectByName('Hull').parent;M.updateMatrixWorld(true);const N=M.localToWorld(new THREE.Vector3(0,.5,2.2));fp.p.copy(N.normalize());fp.y=null;fp.board&&0;STEP(5,.03);return [r.type,rkFixedKind(),M.localToWorld(new THREE.Vector3(0,1,0)).distanceTo(M.localToWorld(new THREE.Vector3()))].join()})()"
[ "$1" = o ] || ./st.sh /tmp/v1.jpg "FILM2(()=>{enterRocket();STEP(${3:-14},.05)},${2:-36},.1,6,480,360)"; ./q.sh errs
[ "$1" = i ] && exit
./q.sh eval "(()=>{for(let i=0;i<100&&!rkInside;i++)STEP(1,.05);if(!rkInside)enterRocketNow();STEP(40,.05);exitRocket();return !!fp.dive})()"
./st.sh /tmp/v2.jpg "FILM2(()=>STEP(${3:-6},.05),${2:-36},.1,6,480,360)"; ./q.sh errs
