/* ---------- the restaurant's reservations (13zx-biz-rest-7) ----------
   With a host's stand (rqhost) somebody rings now and then (every 7 to 13 minutes while it's open, somebody works there or he's near, no busy time is on, at least 8 chairs). RRS.q = the one booking there is, or null:
     ring   the telephone of the lot rings and hops, if there is one (cue boPhone), until somebody is at the stand. Job 'rqbook': a waiter (with service at the table also the cashier) writes it into the book there, or he himself with a right click, at the stand or on the telephone (PHU, q.me: once they have said what they want). Nobody within 30 s: they try somewhere else, nothing is lost.
     wait   two to three minutes (q.t; stands still while it's closed). As soon as a table for all of them is free and clean, job 'rqsign' carries the "Reserved" card there (13n5fe4's, RSL.resCard). Its chairs (q.L) count as taken for everybody else, like a birthday's (rsSeat, rsTable).
     here   they come with the next chiva that is due then, in the place of its other guests (RSL.bus; N.ev 'resv'; one of their own would bring a third more money), go to that table, and order a dish from the dear end of the menu and a drink, and tip twice as much. No table free for them when they look for one: a star less each (rslRate), and a card says so.
   Nothing of it is saved: after loading the book is empty. The jobs' places among the roles: ADD in -5. Test: tools/restaurant/lot/resv.js */
var RRS={q:null,next:200+200*Math.random(),n:0,EVERY:[420,780],WAIT:[130,190],EARLY:22};
{
const A=RRS,V3=THREE.Vector3,PI=Math.PI,rnd=Math.random,pR_=(a,b)=>a+rnd()*(b-a),one=L=>L[Math.floor(rnd()*L.length)],_u=new V3(),_x=new V3(),_z=new V3(),_m=new THREE.Matrix4();
const host=V=>{const X=RXB.X(V);return X&&X.host[0]||null;},near=(V,d)=>!!(fp&&!fp.inRocket&&V.till&&fp.p.clone().multiplyScalar(R+fp.y).distanceTo(V.till.p)<d),us=N=>N.ev==='resv';
const IC='<path d="M3 7c4-2 8-1.500 11 1v15c-3-2.500-7-3-11-1Z"/><path d="M25 7c-4-2-8-1.500-11 1v15c3-2.500 7-3 11-1Z" fill="#ffd84a"/><path d="M6 11.500c2-.6 3.500-.5 5 .2M6 15.500c2-.6 3.500-.5 5 .2" fill="none"/><path d="M17.500 16.500l5.500-6" fill="none"/>';
let svg=null;const icon=()=>svg||(svg=RSL.sv28(IC));
/* ================= the card, as something that can be carried (like rsH's plates) ================= */
function card(V,p,f){const g=RSL.resCard();g.scale.setScalar(1.6);const h={id0:'resv',p0:p.clone(),f0:f.clone(),k:0,on:1,at(p,f,up){_u.copy(up||p).normalize();_z.copy(f).addScaledVector(_u,-f.dot(_u)).normalize();g.position.copy(p);g.quaternion.setFromRotationMatrix(_m.makeBasis(_x.crossVectors(_u,_z),_u,_z));},vis(v){g.visible=v;},cut(v){g.visible=!v;},free(){g.removeFromParent();}};V.root.add(g);V.hs.add(h);h.at(p,f);return h;}
/* the middle of the table, turned to where people come from */const spot=(V,s)=>{const p=new V3();for(const q of s.T.s)p.add(q.tp);p.multiplyScalar(1/s.T.s.length);if(p.distanceTo(s.tp)<.12)p.copy(s.tp).addScaledVector(s.f,.24);return p;},turn=(V,p)=>{const f=(V.queue&&V.queue[0]||V.till).p.clone().sub(p);_u.copy(p).normalize();return f.addScaledVector(_u,-f.dot(_u)).normalize();};
const away=()=>{const q=A.q;if(q&&q.sign){try{rsFree(q.V,q.sign);}catch(e){}q.sign=null;}};
const drop=()=>{const q=A.q;if(!q)return;away();if(q.p)still(q);if(q.j&&!q.j.off&&!q.j.who)try{rsOver(q.V,q.j);}catch(e){}A.q=null;A.next=pR_(...A.EVERY);};
/* ================= somebody rings ================= */
const can=V=>!!(host(V)&&V.till&&V.open()&&!V.bare&&V.menu.length&&V.seats.length>=8&&!RSL.gone&&!RSL.ev()&&!BZV.party()&&(RSL.busy(rslSave())||near(V,45))&&!(RSL.ph&&(RSL.ph().ring||RSL.ph().O)));
const most=V=>Math.max(0,...Object.values(V.T).map(T=>T.s.length));
function call(V,n){const m=Math.min(4,most(V));if(m<2)return false;const h=host(V),k=Object.keys(state.items).find(k=>{const r=state.items[k];return r.type==='phone'&&r.lot===V.lot&&!r.bp&&objs.items.get(k);});
 A.q={V,n:Math.min(m,n||2+Math.floor(rnd()*3)),st:'ring',t:pR_(...A.WAIT),L:null,sign:null,look:0,rt:0,k,p:k?objs.items.get(k).getWorldPosition(new V3()):null,got:0,lost:0,s:0};A.q.j=rsJob(V,'rqbook',{x:h,p:h.b.p,f:h.b.f,secs:2.6,pose:'note',till:V.t+30});return true;}
RSL.IC.rqbook=RSL.IC.rqsign=RSL.sv28(IC);
const name=n=>`Table for ${n}`,min=t=>`${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`;
/* the telephone, like at an order (13n5fa): the bell, it hops, and he can pick it up himself */
const phone=q=>{const o=q.k&&objs.items.get(q.k);return o&&typeof phoneOf==='function'?phoneOf(o):null;},still=q=>{const C=phone(q);if(C&&!C.busy&&C.recv){C.g.position.y=C.g.rotation.z=0;C.home();C.g.updateMatrix();}q.p=null;};
function ring(V,q,dt){const C=phone(q),X=PHU.X;if(C&&C.busy==='me'&&X&&X.key===q.k){X.inc=q;if(X.L){X.L.s='wait';X.L.t=0;X.L.wa=.25;}q.me=X;q.p=null;if(q.j&&!q.j.off)rsOver(V,q.j);q.j=null;return;}
 const w=q.j&&q.j.who;if(q.rg>=9||w&&w.p&&w.p.distanceTo(q.j.p)<.5){still(q);return;}if((q.rt-=dt)<0){q.rg=(q.rg||0)+1;q.rt=2.7;try{EAR.cue('boPhone',q.p,34,{bus:'npc'});}catch(e){}}
 if(C&&!C.busy&&C.recv){const u=2.7-q.rt,e=u<1.1?Math.min(1,u*12)*Math.min(1,(1.1-u)*8):0,g=C.g;g.position.y=Math.abs(Math.sin(u*31))*.028*e;g.rotation.z=Math.sin(u*47)*.075*e;C.recv.position.copy(PHN.rest.p);C.recv.position.y+=Math.abs(Math.sin(u*31+.7))*.07*e;g.updateMatrix();if(e>0)C.cord(Math.min(dt,.034));}}
{const t0=RSL.talks;RSL.talks=L=>{t0(L);const q=A.q;if(q&&q.st==='ring'&&q.p)L.push({k:'ring',p:q.p,m:q.p.clone().addScaledVector(q.p.clone().normalize(),.95),svg:icon(),no:1});};}
const booked=(V,q)=>{q.j=null;q.st='wait';const h=host(V);if(h&&!q.me)RXB.st(h.r).run=RXB.now()+1;const p=q.me?null:h&&h.f.p;if(p&&hearK(p,14)>.05)try{sample('writing-pen-tick',{g:.7*hearK(p,14),rate:.8});}catch(e){}if(near(V,45))RSL.say({t:'Reservation',n:name(q.n),rows:[['In',min(q.t)],['Tips','×2']],ic:icon(),secs:4});};
RSL.jobs.rqbook=(V,who,j)=>{const q=A.q;if(q&&q.j===j)booked(V,q);rsOver(V,j);return rsNext(who);};
/* ================= the table that is kept ================= */
const ok=(V,q)=>q.V===V&&(!q.L||q.L.every(s=>V.seats.includes(s)));
function keep(V,q){/* he has it brought from the stand to a free table */const L=rsTable(V,{p:V.till.p},q.n),h=host(V);if(!L||!h||L.some(s=>s.T!==L[0].T))return;q.L=L;q.j=rsJob(V,'rqsign',{x:h,p:h.b.p,f:h.b.f,secs:.6,pose:'take',till:V.t+30});}
RSL.jobs.rqsign=(V,who,j)=>{const q=A.q,s=q&&q.j===j&&q.L&&q.L[0];if(!s||!ok(V,q)){rsHands(V,who);rsOver(V,j);return rsNext(who);}
 if(!who.me&&!j.step){j.step=1;j.p=s.sv.p;j.f=s.sv.f;j.secs=.8;j.pose='put';who.hold='plates';who.TH=card(V,who.p,j.f);return j;}
 const at=spot(V,s),f=turn(V,at),h=who.me?card(V,at.clone().addScaledVector(at.clone().normalize(),.5),f):who.TH;who.TH=null;who.hold=null;q.sign=h;q.j=null;rsMove(V,h,at,f,.4);if(hearK(s.tp,12)>.05)try{sample('foley-paper-slide',{g:.5*hearK(s.tp,12)});}catch(e){}rsOver(V,j);return rsNext(who);};
/* everybody else sees those chairs as taken */
const kept=(V,N,f)=>{const q=A.q;if(!q||!q.L||q.V!==V||us(N))return f();const L=q.L.filter(s=>!s.who);for(const s of L)s.who=q;try{return f();}finally{for(const s of L)s.who=null;}};
{const s0=rsSeat;rsSeat=function(V,N,any){return kept(V,N,()=>s0(V,N,any));};
 const t0=rsTable;rsTable=function(V,N,n){const q=A.q;if(!q||!us(N)||q.V!==V)return kept(V,N,()=>t0(V,N,n));if(q.L){const L=q.L.filter(s=>!s.who&&!s.dirt);if(L.length>=n&&ok(V,q)){q.seat=q.L;q.L=null;q.sat=V.t;return L.slice(0,n);}q.L=null;away();}
  const L=t0(V,N,n);if(!L&&!q.miss){q.miss=1;for(const m of N.grp&&N.grp.L||[N])m.rrno=1;if(near(V,45))RSL.say({t:'Reservation',n:'No table was free',rows:[['Stars','\u22121']],ic:icon(),secs:4});}return L;};
 const b0=RSL.bus;RSL.bus=()=>{const q=A.q,E=RSL.ev();if(q&&q.st==='wait'&&q.t<=A.EARLY&&!(E&&!E.sent)){q.st='here';q.tc=0;return{n:q.n,grp:1,o:i=>({ev:'resv',i})};}return b0();};
 const w0=rsWant;rsWant=function(V,N){const w=w0(V,N);if(!us(N)||V!==RSL.V)return w;const M=V.menu.map(id=>rsRow(V,id)),top=(k,d)=>{const L=M.filter(m=>m.kind===k).sort((a,b)=>b.price-a.price);return L.length?one(L.slice(0,Math.max(1,Math.ceil(L.length/d)))).id:null;},a=top('dish',3),b=w.length<2&&!N.rqs&&top('drink',2);if(a)w[0]=a;if(b)w.push(b);return w;};
 const r0=rslRate;rslRate=(V,G,S)=>{let v=r0(V,G,S);const N=G.N,q=A.q;if(!us(N))return v;if(N.rrno){const D=S.day,c=D.c||(D.c={}),d=Math.min(1,v);v-=d;D.s=+((D.s||0)-d).toFixed(2);c.wait=+((c.wait||0)+d).toFixed(3);}if(q){q.got++;q.s+=v;}return v;};
 /* all went well: twice the tip */const y0=RSL.bye;RSL.bye=(V,G,S)=>{y0(V,G,S);const s=G.seat;if(us(G.N)&&!G.N.rrno&&s&&s.tip)s.tip*=2;};
 const l0=RSL.lost;RSL.lost=(V,G,S)=>{if(us(G.N)&&A.q)A.q.lost++;return l0(V,G,S);};}
/* ================= its course ================= */
function tick(dt){const V=RSL.V;if(!V||RSL.gone){if(A.q)drop();return;}let q=A.q;
 if(!q){if((A.next-=dt)>0)return;if(!can(V)||!call(V,A.n))A.next=12;return;}
 if(!ok(V,q)){/* the place was built anew: another table */if(q.V!==V)q.sign=null;else away();q.L=null;q.j=null;q.V=V;q.look=1;if(q.st==='ring'){A.q=null;A.next=20;return;}}
 if(!host(V)&&q.st!=='here'){drop();return;}
 if(q.st==='ring'){if(q.p)ring(V,q,dt);const X=PHU.X;if(q.me){if(X!==q.me){A.q=null;A.next=60;}else if(X.k==='hold'&&X.L&&X.L.calls>=2&&X.t>2.6)booked(V,q);}else if(!q.j||q.j.off){if(q.p)still(q);A.q=null;A.next=pR_(...A.EVERY)*.6;}return;}
 if(q.j&&q.j.off){q.j=null;if(!q.sign){q.L=null;q.look=6;}}
 if(q.st==='wait'){if(!V.open()){q.cl=(q.cl||0)+dt;if(q.cl>40)drop();return;}q.cl=0;q.t-=dt;if(!q.L&&!q.j&&(q.look-=dt)<0){q.look=1.5;keep(V,q);}
  if(q.t<=0){q.tl=(q.tl||0)+dt;if(q.tl>150)drop();}return;}
 /* they are here: the card goes when the first one sits */q.tc+=dt;if(q.sign&&q.seat&&(q.seat.some(s=>s.who&&s.who.sq>.5&&s.who.p.distanceTo(s.tp)<1.4)||V.t-q.sat>70))away();
 if(q.tc>6&&!RSL.L.some(N=>us(N)&&!N.over)||q.tc>420){const v=q.got?q.s/q.got:0,al=q.got>=q.n;if(near(V,60)&&(q.got||q.lost))RSL.say({t:'Reservation',n:al?'All served':`${q.got} of ${q.n}`,stars:v,rows:[['Served',String(q.got)],['Stars',v.toFixed(1)]],ic:icon(),big:al&&v>=4});drop();}}
{const o0=RSL.own;RSL.own=(dt,t)=>{o0&&o0(dt,t);try{tick(dt);}catch(e){if(!A.err){A.err=1;console.error('reservation',e);}}};
 const s0=rslStop;rslStop=function(){A.q=null;A.next=pR_(200,400);return s0.apply(this,arguments);};}
/* ================= the owner by hand, and the books ================= */
RSL.todos.rqbook=(j,L,head)=>{if(j.step||!j.x.o)return;const o=j.x.o.getWorldPosition(new V3());L.push({k:'rqbook',p:j.x.f.p,m:head(o,1.5),job:j,svg:icon(),nm:'Reservation',say:'Write it down',do:()=>{if(!RSL.takeJob(j))return;RSL.actStart(j,1.2,j.x.f.p,o);RSL.act.k='rqbook';}});};
RSL.todos.rqsign=(j,L,head)=>{const q=A.q,s=q&&q.j===j&&q.L&&q.L[0];if(j.step||!s)return;L.push({k:'rqsign',p:s.tp,m:head(s.tp,.8),job:j,svg:icon(),nm:'Reserved',say:'Put it on the table',do:()=>{if(!RSL.takeJob(j))return;RSL.actStart(j,.7,s.tp,s.tp);RSL.act.k='rqsign';}});};
const row=()=>{const el=$('rstPan'),q=A.q,H=el&&!el.hidden&&el.querySelector('.rsH');if(!H)return;let r=el.querySelector('[data-rr]');if(!q||q.st==='ring'){if(r)r.remove();return;}if(!r){r=document.createElement('div');r.dataset.rr='1';r.className='rsN';r.style.margin='12px 0 4px';H.after(r);}const t=q.st==='here'?name(q.n):`${name(q.n)} \u00b7 ${min(q.t)}`;if(r.dataset.t!==t){r.dataset.t=t;r.innerHTML=`<b>Reservation</b><span>${t}</span>`;}};
{const p0=rslPaint;rslPaint=()=>{p0();row();};}
}
