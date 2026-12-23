cd /tmp/tests; ./q.sh reload >/dev/null; for f in start vclock plock pt dv dvang; do ./q.sh file $f.js >/dev/null; done; ./q.sh size 480,360; ./q.sh eval "TOON.cfg.lskin=\"#5a4a42\";1"
./q.sh eval "(()=>{const R0=rocketObj(),r=R0.rec;const d=drySpot(state,(()=>{const s=sunBall.position.clone().normalize();return s.applyAxisAngle(basisAt(s)[0],.6);})());removeObj('items',R0.k);r.p=d.toArray();const f=basisAt(d)[0];r.f=f.toArray();delete r.float;r.land=1;addObj('items',R0.k,r);STEP(3,.03);const M=rocketObj().o.getObjectByName('Hull').parent;M.updateMatrixWorld(true);const N=M.localToWorld(new THREE.Vector3(0,.5,2.2));fp.p.copy(N.normalize());fp.y=null;STEP(5,.03);return 1})()"
./st.sh /tmp/a1.jpg "(()=>{enterRocket();return ANG($1)})()"; ./q.sh errs
./q.sh eval "(()=>{for(let i=0;i<200&&!rkInside;i++)STEP(1,.05);if(!rkInside)enterRocketNow();STEP(40,.05);exitRocket();return !!fp.dive})()"
./st.sh /tmp/a2.jpg "ANG($2)"; ./q.sh errs
