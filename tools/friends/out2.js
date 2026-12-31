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
 xp:()=>profile.xp||0,
 /* the n-th room of a kind */Q(t,n=0){const r=state.mzRm.filter(r=>r.t===t)[n];return MZRM.on.find(Q=>Q.r===r);},
 in(t,x,z,n=0){const Q=W.Q(t,n);if(!Q)return 0;MZRN.stand(Q.at(x,z),Q.W.z);return 1;},
 boss(t,n){const Q=W.Q(t,n),B=Q&&Q.B;return JSON.stringify(Q?[Q.st,B?B.st:'',B&&B.A?B.an:'',B?+B.at?.toFixed(2):0,B?[...mzP(B)]:0,B?Math.round(B.hp)+'/'+B.max:0,B?B.coT:'',Q.gates.map(g=>g.open?1:0).join(''),Q.ch?1:0]:0);},
 hitB(t,d=5,b='Chest',n=0){const B=W.Q(t,n).B,a=B.aim&&B.aim[B.D.hits.findIndex(h=>h[0]===b)];if(!a)return'no aim';const r=a.hit({dmg:d,dir:B.h.clone().negate(),p:B.mid(),k:'sword',melee:1});return JSON.stringify(r)+' '+B.hp.toFixed(1);},
 /* ---- the Depths ---- */
 /* the floor as it stands: what must be the same in both */floor(){const F=MZRD.F;if(!F)return'none';let h=7;const A=v=>{h=(h*31+(typeof v==='number'?v|0:String(v).split('').reduce((a,c)=>a*33+c.charCodeAt(0)|0,5)))|0;};for(const e of[...F.open].map(String).sort())A(e);for(const p of F.put){A(p.k);A(p.c);A(p.m||0);}for(const g of MZRD.g.children)A(Math.round((g.position.x+g.position.y+g.position.z)*20));return[F.d,F.look,h,F.doors.map(d=>d.k+(d.open?1:0)).join(),COMZ.deepM.map(m=>(m.big?'B':'')+(m.gold?'G':'')+Math.round(m.hp)).join()].join(' ');},
 kids(){return JSON.stringify(MZRD.g.children.map(g=>[g.type,g.children.length,Math.round((g.position.x+g.position.y+g.position.z)*20)]));},
 depth(){return JSON.stringify([MZRD.on?MZRD.F.d:0,MZRD.run?Object.values(MZRD.run.rel).reduce((a,b)=>a+b,0):-1,MZRD.run?MZRD.run.bag.credits||0:-1,MZRD.run?MZRD.run.key||0:-1,!!MZRD.tr,VIT.down?1:0]);},
 mon(){const o={};for(const E of MZ.mons)if(E.coId&&!E.dead){const w=mzWorld(E);o[E.coId]=[E.role||'',...w.toArray().map(x=>+x.toFixed(2)),E.mode,E.role==='boss'?E.bt+' '+E.hp.toFixed(1)+'/'+E.hp0.toFixed(1):E.sh?E.sh.toFixed(1):'',E.co||''];}return JSON.stringify(o);},
 role(r){return MZ.mons.find(E=>E.role===r&&!E.dead);},
 /* before monster E, looking at it */to(E,m=3){if(!E)return 0;const G=mzGrid(),d=E.p.clone().addScaledVector(E.h,m/R).normalize();MZRN.stand(mazePen(d,.6)>0?mzCellDir(E.cell,new V3()):d,E.p.clone());return 1;},
 hall(k=0){const F=MZRD.F,H=MZRN.hall();if(!H)return 0;MZRN.stand(MZRN.at(H.W,k,k?1:.5),H.W.o);return 1;},
 /* every blow that lands on me */log(){window.HL=[];if(!window.HL0){window.HL0=hurt;hurt=function(d,o){if(window.M9.safe)return false;const h=profile.hp,r=HL0(d,o);if(r!==false&&profile.hp<h)HL.push(Math.round(h-profile.hp));return r;};}return 1;}};const mzP=B=>B.p.toArray().map(v=>+(v*R).toFixed(2));return 1;})()
