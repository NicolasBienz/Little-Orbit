/* Tests of the War Zone together (13zy-co-9out-1foes, -2war): load it in both pages; tools/friends/out.py does all of it. */
(()=>{const W=window.W9={foes:()=>SP.list.filter(E=>!E.dead&&!E.gone&&!E.ally&&!E.boss&&!E.coNo),
 me:()=>fp.p.clone().normalize(),
 near(d=1e9){const m=W.me();return W.foes().map(E=>[wzDist(E.p,m),E]).filter(q=>q[0]<d).sort((a,b)=>a[0]-b[0]);},
 /* what stands where, by the enemies' numbers */
 cmp(){const o={};for(const E of SP.list)if(E.coId&&!E.dead)o[E.coId]=[E.coK,E.role||'boss',...E.p.toArray().map(x=>+x.toFixed(5)),E.st||'',+(+E.hp).toFixed(1),+(E.alt||0).toFixed(1)];return JSON.stringify(o);},
 /* m metres from d, s metres to the side, looking at it */
 at(d,m=0,s=0){const u=d.clone().normalize();fp.p.copy(wzAt(u,basisAt(u)[0],s,m));fp.y=0;fp.vy=0;const f=u.clone().sub(fp.p);if(f.lengthSq()>1e-9){fp.f.copy(f).addScaledVector(fp.p,-f.dot(fp.p)).normalize();}return 1;},
 place(i,m,s){const P=WF.P[i];return W.at(P.d,m,s);},
 hit(E,dmg=9){return E.api.hit({dmg,p:E.api.pos(),spot:'body',dir:E.h.clone(),...(E.boss?{k:'finger'}:{k:'gun',gun:'finger'})});},
 /* the tower: its three boilers; the others wherever */
 boil(E){for(let i=0;i<9;i++)for(const b of E.balls)if(b[6]&&!b.off)E.api.hit({dmg:9,p:E.api.pos(),spot:b[4],k:'gun',dir:E.h.clone(),gun:'finger'});return 1;},
 kill(E){if(E.role==='tower')return W.boil(E);for(let i=0;i<9&&!E.dead;i++)W.hit(E,E.thing||E.boss?90:9);return E.coId||0;},
 /* one of the big ones, made at the host's: p before me */
 big(k){const p=wzAt(W.me(),fp.f,0,9),h=fp.f.clone().negate(),q=wzAt(W.me(),fp.f,0,40);const E=({dog:()=>wzDog(p,h,3),cat:()=>wzCatapult(p,h,3),chariot:()=>wzChariot(p,h,3),ele:()=>wzElephant(p,h,3),rooster:()=>wzRooster(p,h,3),/* it runs at him and bursts: from 9 m it's gone before the test looks */egg:()=>wzEgg(q,h,3),tower:()=>wzTower(p,q,3),cart:()=>wzCart({i:3,lv:3},p,q)})[k]();E.awake=1;return E;},
 by:i=>[...SP.list].find(E=>E.coId===i),
 one(i){const E=W.by(i);return E?JSON.stringify([E.role||'boss',E.st||'',+(+E.hp).toFixed(1),+E.maxHp.toFixed(1),E.dead?1:0,E.balls?E.balls.map(b=>b.off?1:0).join(''):'',...E.p.toArray().map(x=>+x.toFixed(5))]):'null';},
 cr:()=>state.credits||0};return 1;})()
