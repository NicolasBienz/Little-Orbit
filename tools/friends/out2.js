/* Tests of the Maze together (13zy-co-9out-4maze ...): load it in both pages; tools/friends/out.py (mz...) does all of it. */
(()=>{const W=window.M9={mons:()=>MZ.mons.filter(E=>!E.dead&&E.coId),
 me:()=>fp.p.clone().normalize(),
 near(d=1e9){const m=W.me();return W.mons().map(E=>[E.p.angleTo(m)*R,E]).filter(q=>q[0]<d).sort((a,b)=>a[0]-b[0]);},
 by:i=>MZ.mons.find(E=>E.coId===i),
 cmp(){const o={};for(const E of MZ.mons)if(E.coId&&!E.dead){const w=mzWorld(E);o[E.coId]=[E.mode,E.wl?1:0,...w.toArray().map(x=>+x.toFixed(2)),E.part.map(x=>x>0?1:0).join(''),+E.part[7].toFixed(1),E.co||''];}return JSON.stringify(o);},
 /* in cell c, looking at p */
 at(c,p){const d=typeof c==='number'?mzCellDir(c,new V3()):c.clone().normalize();fp.p.copy(d);fp.y=0;fp.vy=0;if(p){const f=p.clone().sub(fp.p);fp.f.copy(f).addScaledVector(fp.p,-f.dot(fp.p)).normalize();}return 1;},
 /* a long straight way near angle m metres from the landing: [cell, cells on along it] */
 lane(m=60,n=4,k=0){const G=mzGrid(),L=new V3(...state.landing),B=[];for(let c=0;c<G.C;c++){if(mzNoGo(c)||Math.abs(mzCellDir(c,new V3()).angleTo(L)*R-m)>18)continue;for(let s=0;s<4;s++){let q=c,l=[c];while(l.length<=n&&MZ.open.has(mzEdge(q,G.nb[q*4+s]))&&!mzNoGo(G.nb[q*4+s])){q=G.nb[q*4+s];l.push(q);}if(l.length>n){B.push(l);break;}}}return B.length?B[Math.min(k,B.length-1)]:null;},
 /* host: one of them put into cell c, looking at d */
 put(c,mode='wander'){const m=new V3(...(state.landing)),E=MZ.mons.filter(E=>!E.dead&&!E.den&&!E.role&&!E.pat&&E.near>40&&(E.coN??99)>40)[0];if(!E)return 0;E.wl=E.j=E.tail=E.drop=null;E.cell=c;E.p.copy(mzCellDir(c));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.prevCell=E.to=-1;E.mode=mode;E.wt=9;E.hop=0;E.coW=1;return E;},
 gone(){for(const E of MZ.mons)if(!E.den){E.wl=null;E.cell=mzRandomCell(60);E.p.copy(mzCellDir(E.cell));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.prevCell=E.to=-1;E.mode='wander';E.j=E.tail=E.drop=null;}return 1;},
 hit(E,part,dmg=1,melee=''){mzHitPart(E,MZP.findIndex(p=>p.id===part),{dmg,melee,dir:E.h.clone().negate()});return E.part.map(x=>+x.toFixed(2)).join(' ');},
 xp:()=>profile.xp||0};return 1;})()
