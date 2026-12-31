/* ---------- the restaurant's table service (13n5fe0) ----------
   The player's own restaurant only (13n5f*). Two ways of ordering: at the till, as before, or at the table. S.svc 'till' | 'table' | undefined = at the table as soon as a waiter works (RSL.atTable()); two buttons in the books choose.
   At the table (G.tb, the hooks are in rstVisit, 13n5c): nobody orders at the till: in line only while every table is taken. They sit down, read the card (G.rd since when, G.rT how long), put it away, one of them waves (G.ask) and the order is taken there:
     job order {tb:1, at:G.seat}  a waiter with his pad, a cashier when he's free, or the owner; a party tells him one after the other.
     job pour   the water jug: one glass after the other fills at that table (staff: the jug from the hatch, N.jug; the owner: right click at the table). Costs nothing, G.hap +.03. The glass is s.dr, so they drink from it while they eat.
     V.after    who liked it may want something sweet (G.sw 1 waves, 2 ordered, 3 eaten or given up): job order {tb:1, more: dish}. The old plate goes back on the tray.
     job bill   when all of them are done: written at the till, laid on the table (s.bl); then the coins go down and the money comes in, one bill for the whole party (G.bill of each), the tip beside it (s.tip). Nobody brings one: after 28 s they leave the money themselves.
   Money: nothing is paid before the bill (on 'pay' isn't used), so whoever leaves hungry gets nothing back (G.tb asked for in 13n5f2). Who has to go after eating (rebuilt, closed page) has paid.
   Pictures in bubbles: rsBubTx ids '~hand' '~bill' '~water' and whatever RSL.bubs has. Test: tools/restaurant/lot/tables.js */
{
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_u=new THREE.Vector3(),_f=new THREE.Vector3(),_r=new THREE.Vector3(),_w=new THREE.Vector3();
const W_BILL=28,T_POUR=1.35;
RSL.atTable=(S=rslSave())=>S.svc?S.svc==='table':(S.staff.waiter||0)>0;
const snd=(n,p,g,r=1)=>{if(RSL.told)RSL.told(n,p,g,r);/* friends at hand (13zy-co-6crowdb) */const h=hearK(p,10);if(h>.05)try{sample(n,{g:g*h,rate:r*(.94+Math.random()*.12)});}catch(e){}};RSL.snd=snd;
/* who does what, most urgent first */
const ROLES={waiter:['cake','serve','order','bill','fix','pour','drink','clear'],cashier:['bill','order'],dish:['wash','drink','fix','clear']},OLD={waiter:['cake','serve','fix','drink','clear'],dish:['wash','drink','fix','clear']};
RSL.fit=V=>{V.tabs=()=>RSL.atTable();V.roles=r=>(RSL.atTable()?ROLES:OLD)[r];V.read=read;V.after=after;V.bill=bill;V.noSweet=noSweet;V.eatx=(G,c,k,dt,mates)=>{for(const f of RSL.eatx)if(f(V,G,c,k,dt,mates))return 1;return 0;};V.xdone=(who,j)=>{const f=RSL.jobs[j.k+(j.tb?'T':'')];return f?f(V,who,j):undefined;};};
/* ================= before the order ================= */
const all=G=>G.P?G.P.L.filter(g=>!g.gone):[G],leadOf=G=>{const P=G.P;if(!P)return G;if(!P.lead.gone&&P.lead.seat)return P.lead;return P.L.find(g=>!g.gone&&g.seat)||G;};
function read(G,c,dt,t,mates,go){const V=RSL.V,N=G.N,L=leadOf(G),A=all(G);if(!G.rd){G.rd=V.t;G.rT=N.kid?pR(3,5):pR(5.5,10);G.pp=0;c.pose='sit';G.pq=.7;}const u=V.t-G.rd;G.st='read';if(L===G&&!G.wat&&u>1.5){G.wat=1;water(V,G);}
  const talk=()=>{N.open=Math.sin(V.t*11+(N.i||0))>.2?t+.09:0;};
  if(u<G.rT){if((G.pq-=dt)<=0){/* reads, asks the others what they'll have, reads on */c.pose=c.pose==='menu'&&mates&&Math.random()<.35?'chat':'menu';G.pq=c.pose==='chat'?pR(1.5,2.6):pR(3,6);}if(c.pose==='chat')talk();return;}
  if(!G.dec){G.dec=1;G.pq=0;}
  const j=G.oj;if(L!==G){/* his turn to say it, or a chat until then */const q=L.oj;if(q&&q.who&&q.now===G){c.pose='chat';talk();N.look3=q.who.p||null;return;}N.look3=null;if((G.pq-=dt)<=0){c.pose=pick(mates?['chat','sit','menu']:['sit','menu']);G.pq=pR(2,4);}if(c.pose==='chat')talk();return;}
  if(!G.ask){if(!A.every(g=>g.dec)&&u<26)return;G.ask=V.t;for(const g of A){g.want=order1(V,g.N);g.cost=g.want.reduce((a,id)=>a+rsRow(V,id).price,0);}G.oj=rsJob(V,'order',{for:G,tb:1,...ordAt(V,G.seat),pose:'note',secs:RST_T.order+.9*(A.length-1)});rsBub(V,G,'~hand');G.pq=0;return;}
  const w=V.t-G.ask,near=j&&j.who&&!j.who.me&&j.who.p&&j.who.p.distanceTo(j.p)<.7&&!(j.who.cmd&&j.who.cmd.go)||j&&j.who&&j.who.me;
  if(near){/* one after the other */j.t2=(j.t2||0)+dt;const g=A[Math.min(A.length-1,Math.floor(j.t2/(j.secs/A.length)))];j.now=g;if(g===G){c.pose='chat';talk();N.look3=j.who.p||null;}else c.pose='sit';rsBub(V,G,g.want[0]);return;}
  N.look3=null;rsBub(V,G,w>24?'!':'~hand');N.mood=w>40?-.6:w>20?-.1:.2;if((G.pq-=dt)<=0){c.pose=c.pose==='call'?(w>22?'drum':'sit'):'call';G.pq=c.pose==='call'?pR(2.5,4):pR(1.5,3);}
  if(w>G.pat*.75){N.mood=-1;N.look3=null;rsBub(V,G,null);G.up=1;go();}}
/* writing the order: a little further off than for serving, the two big heads touched; only where the floor is free */
const ordAt=(V,s)=>{const d=s.sv.p.clone().sub(s.p),u=s.p.clone().normalize();d.addScaledVector(u,-d.dot(u)).normalize();const p=s.sv.p.clone().addScaledVector(d,.2).setLength(s.sv.p.length());return!V.free||V.free(p.clone().addScaledVector(d,.12).normalize(),{p:s.sv.p,y:s.sv.p.length()-R})?{p,f:s.sv.f}:{p:s.sv.p,f:s.sv.f};};
/* a sweet thing is for afterwards */
const order1=(V,N)=>{const w=rsWant(V,N),k=rsRow(V,w[0]);if(k.kind==='dessert'&&w[0]!==N.wk&&!N.ev&&!N.reg){const L=V.menu.filter(id=>rsRow(V,id).kind!=='dessert');if(L.length)w[0]=(V.pick||pick)(L);}return w;};
/* dear or cheap, as at the till (13n5f2) */
const dear=G=>{let q=0;for(const id of G.want)q+=PLATES[id]?rslPrice(id)/rslWorth(id):1;q/=G.want.length;const h=Math.max(-.1,Math.min(.45,(q-1.05)*.4));G.hap-=h;G.hp=(G.hp||0)+h;};
RSL.eatx=[];
RSL.jobs={
 orderT(V,who,j){const G=j.for,w=V.t-j.t0;if(j.more){const id=j.more;G.all=G.all||G.want.slice();G.all.push(id);G.want=[id];const c=rsRow(V,id).price;G.cost+=c;G.bill+=c;G.swc=c;G.sw=2;G.o=null;rsBub(V,G,null);rsOrder(V,G);}
  else{G.hap-=Math.max(0,w-10)/95;rsBub(V,G,null);for(const g of all(G)){if(!g.want)continue;g.ordered=1;g.bill=g.cost;g.tw=V.t;g.N.look3=null;dear(g);rsOrder(V,g);}{const S=rslSave();S.tot.tb=(S.tot.tb||0)+1;}}G.oj=null;if(who.me)G.byMe=1;snd('writing-eraser',j.p,.3,1.1);rsOver(V,j);rsNext(who);return null;},
 bill(V,who,j){const G=j.for,s=G.seat;if(!j.step&&!who.me){j.step=1;j.secs=.9;j.pose='put';j.p=s.sv.p;j.f=s.sv.f;who.hold='plates';who.TH=rsH(V,'bill',who.p,j.f);return j;}const h=who.TH||rsH(V,'bill',V.hand(who)[0],s.f);who.TH=null;who.hold=null;if(s.bl)rsFree(V,s.bl);s.bl=h;rsMove(V,h,rsAt(s.tp,s.f,-side(s)*.22,.14),s.f,.4);G.bs=2;G.bt=V.t;snd('foley-paper-slide',s.tp,.35);rsOver(V,j);rsNext(who);return null;},
 pour(V,who,j){if(who.me){for(const s of j.T.s)if(s.dr&&s.dr.wat)s.dr.k=0;thirst(V,j.T);rsOver(V,j);return null;}if(!j.step||!who.jug){j.step=1;j.pose='pourjug';who.jug=rsH(V,'carafe',who.p,j.f);who.jug.k=.05;who.hold='cup';snd('ck-clink',j.p,.2,1.2);}else{if(j.s&&j.s.dr&&j.s.dr.wat)j.s.dr.k=0;j.s=null;}
  const s=dry(j.T);if(!s){thirst(V,j.T);rsHands(V,who);rsOver(V,j);rsNext(who);return null;}j.s=s;j.p=s.sv.p;j.f=s.sv.f;j.secs=T_POUR;return j;}};
/* ================= water ================= */
const dry=T=>T.s.find(s=>s.who&&!s.dirt&&!s.dr&&s.who.rg&&s.who.rg.seat===s&&!s.who.rg.gone);
const water=(V,G)=>{const T=G.seat.T;if(V.jobs.some(j=>j.k==='pour'&&j.T===T))return;rsJob(V,'pour',{T,for:G,p:V.hatch.p,f:V.hatch.f,secs:.8,pose:'take',till:V.t+38});};
const thirst=(V,T)=>{for(const s of T.s){const G=s.who&&s.who.rg;if(G&&G.seat===s&&!G.wt){G.wt=1;G.hap+=.03;}}};
/* the glass stands on the side the waiter comes from, bill and tip on the other */const side=s=>s.sd||(s.sd=rsAt(s.tp,s.f,.2,0).distanceToSquared(s.sv.p)<rsAt(s.tp,s.f,-.2,0).distanceToSquared(s.sv.p)?1:-1);
const glassAt=(V,s)=>{const h=s.dr=rsH(V,'glass',rsAt(s.tp,s.f,side(s)*.25,-.01),s.f);h.wat=1;h.k=.94;return h;};
/* over the glass: right arm up and out, the wrist turned over, the other hand behind his back */
POSE.pourjug=(T,a,u,N,Y)=>{const k=pS(.05,.35,u);hnd(T,1,.10-.05*k,pM(.66,1.0/(N.sc||1)-Y,k)+Y,pM(.22,.44,k),pV([-.35,.05,1],[-.35,-.10,1],k),pV([-1,.1,-.1],[-.9,.35,-.1],k),.75,pM(.25,.95,k));hnd(T,-1,.05,.585+Y,-.165,[-1,-.3,0],[0,.1,1],.4,.15);body(T,-.01+.02*k,.05+.20*k,.03*k,-.16*k,.06,0,0,-.03);headT(T,.02,.12*k,.05);T[45]=-.45*k;mth(T,PPM.smile,1);};
/* the jug in the hand, upright on the way, tilted over the glass; what is in the glass comes up */
const _z=new THREE.Vector3();
function jugs(V){for(const N of V.staff){const h=N.jug;if(!h)continue;const j=N.J;if(!j||j.k!=='pour'){stream(h,0);rsFree(V,h);N.jug=null;if(N.hold==='cup')N.hold=null;continue;}const s=j.s,u=N.pose==='pourjug'?N.pt||0:0,on=s&&u>0;N.hold=on?null:'cup';_u.copy(N.p).normalize();
   if(N.d<30&&typeof pplHand==='function'){const v=pplHand(N,'r',_p);if(!v)continue;}else _p.copy(N.p).addScaledVector(_u,.7*N.sc).addScaledVector(N.f,.25);_r.crossVectors(N.f,_u).normalize();
   const k=on?sm(.18,.42,u)*(1-sm(T_POUR-.12,T_POUR+.1,u)):0;if(on){if(!s.dr&&!s.dirt){glassAt(V,s);snd('ck-pour',s.tp,.35,1.25);}if(s.dr&&s.dr.wat){s.dr.k=.94*(1-sm(.35,T_POUR-.05,u));_f.copy(s.dr.p0).sub(_p);_f.addScaledVector(_u,-_f.dot(_u)).normalize();}}else _f.copy(N.f);
   jugAt(h,_p,_u,_f,k);stream(h,on&&k>.8&&s.dr,s&&s.dr&&s.dr.p0,_u);}
 /* the owner's */const A=RSL.act,m=RSL.jugM;if(A&&A.k==='pour'){const j=A.job,L=j.T.s.filter(s=>s.who&&!s.dirt&&(!s.dr||s.dr.wat)),n=Math.max(1,L.length),x=A.t/A.T*n,i=Math.min(n-1,Math.floor(x)),v=x-i,s=L[i];if(!m){RSL.jugM=rsH(V,'carafe',V.hand(V.me)[0],V.me.f);snd('ck-pour',RSL.jugM.p0,.4,1.2);}const h=RSL.jugM;if(s){if(!s.dr)glassAt(V,s);s.dr.k=.94*(1-sm(.2,.85,v));if(L[i-1]&&L[i-1].dr)L[i-1].dr.k=0;_u.copy(s.tp).normalize();const H=V.hand(V.me);_f.copy(s.dr.p0).sub(H[0]);_f.addScaledVector(_u,-_f.dot(_u)).normalize();/* comes out of his hand, tips over the glass */_p.copy(s.dr.p0).addScaledVector(_u,.27).addScaledVector(_f,-.15).lerp(H[0],1-sm(0,.16,v)*(1-sm(.9,1,v))*.98);const k=sm(.12,.25,v)*(1-sm(.82,.95,v));jugAt(h,_p,_u,_f,k);stream(h,k>.8,s.dr.p0,_u);}}else if(m){stream(m,0);rsFree(V,m);RSL.jugM=null;}}
/* its handle at p; k: how far it's tipped towards f */
function jugAt(h,p,u,f,k){const a=k*1.22;_w.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(f,Math.sin(a));_z.crossVectors(u,f);/* the handle is at +x of the jug: it looks sideways, so +x is backwards */_r.copy(p).addScaledVector(_w,-.110).addScaledVector(_q1(f,u,a),.092);h.p0.copy(_r);h.f0.copy(_z);h.at(_r,_z,_w);(h.up=h.up||new THREE.Vector3()).copy(_w);(h.out=h.out||new THREE.Vector3()).copy(_h);}
/* the water between the lip and the glass: one thin tube a jug, bent by hand */
const STR={g:null,m:null};
function stream(h,on,to,u,f){let m=h.str;if(!on){if(m){m.removeFromParent();h.str=null;}return;}if(!m){STR.g=STR.g||new THREE.CylinderGeometry(.0075,.0050,1,8,1,true).translate(0,-.5,0);STR.m=STR.m||new THREE.MeshBasicMaterial({color:0xa8e0f6,transparent:true,opacity:.85});m=h.str=new THREE.Mesh(STR.g,STR.m);m.raycast=()=>{};RSL.root.add(m);}
 /* the lip */_r.copy(h.p0).addScaledVector(h.up,.176).addScaledVector(h.out,.060);const d=_f.copy(to).addScaledVector(u,.02).sub(_r),l=d.length();m.position.copy(_r);m.quaternion.setFromUnitVectors(_z.set(0,-1,0),d.divideScalar(l));m.scale.set(1+.15*Math.sin(RSL.t*31),l,1+.15*Math.cos(RSL.t*37));}
const _h=new THREE.Vector3(),_q1=(f,u,a)=>_h.copy(f).multiplyScalar(Math.cos(a)).addScaledVector(u,-Math.sin(a));
{const h0=rsHands;rsHands=function(V,w){if(w.jug){stream(w.jug,0);rsFree(V,w.jug);w.jug=null;}return h0(V,w);};
 const l0=rstLate;rstLate=function(V){l0(V);if(V===RSL.V&&V.staff)jugs(V);};}
/* ================= something sweet ================= */
function after(G,c,mates){const V=RSL.V,N=G.N;if(G.sw==null){const h=G.hap,mu=RSL.mus?RSL.mus(N):0/* live music they like, 0..1 (13zx-biz-rest-6): a drink will do as well */,L=V.menu.filter(id=>{const k=rsRow(V,id).kind;return(k==='dessert'||mu>.2&&k==='drink')&&!G.want.includes(id)&&rslCan(id)>0;});G.sw=L.length&&!V.bare&&!N.ev&&h>.55&&rsRow(V,G.want[0]).kind!=='dessert'&&Math.random()<(N.kid?.5:.3)*Math.min(1,.4+L.length*.3)*(1+.5*mu)?1:3;if(G.sw===1){G.swI=pick(L);G.swT=V.t;G.oj=rsJob(V,'order',{for:G,tb:1,more:G.swI,...ordAt(V,G.seat),pose:'note',secs:1.6});G.pq=0;if(G.seat.pl)G.seat.pl.k=1;}}
  if(G.sw===3)return 0;if(G.sw===2){if(!G.swd){G.swd=1;return 2;}G.sw=3;return 0;}
  const j=G.oj,w=V.t-G.swT;if(w>26&&!(j&&j.who)){if(j)rsOver(V,j);G.oj=null;G.sw=3;rsBub(V,G,null);return 0;}rsBub(V,G,G.swI);if(j&&j.who&&j.who.p&&j.who.p.distanceTo(j.p)<.8){c.pose='chat';N.open=Math.sin(V.t*11)>.2?performance.now()/1000+.09:0;}else if(V.t>G.pq||c.pose!=='call'&&c.pose!=='sit'){c.pose=c.pose==='call'?'sit':'call';G.pq=V.t+pR(2,3);}return 1;}
/* it doesn't come: he pays for what he had */
function noSweet(G){const V=RSL.V,o=G.o;if(o){o.off=1;for(const j of V.jobs.slice())if(j.o===o)rsVoid(V,j);for(const d of o.d){if(d.q){d.q.d=null;d.q=null;}if(d.h&&d.st!=='served'){rsFree(V,d.h);d.h=null;V.st.dirty++;}}G.o=null;}G.bill-=G.swc||0;G.cost-=G.swc||0;G.all.pop();G.want=G.all.slice();G.sw=3;G.hap-=.08;rsBub(V,G,null);}
/* ================= the bill ================= */
/* called while he's done and still sits there: 1 not yet, 0 he may go */
function bill(G,c,mates){const V=RSL.V,N=G.N,s=G.seat,P=G.P;if(G.pd===2)return 0;if(G.all&&G.sw===3)G.want=G.all.slice();if(!G.rdy){G.rdy=V.t;G.pq=0;}const L=leadOf(G),lay=()=>{G.pd=1;G.pt0=V.t;c.pose=G.tip?'tip':'sit';if(G.tip){s.tip=G.tip;s.th=rsH(V,'tip',rsAt(s.tp,s.f,-side(s)*.22,-.02),s.f);s.th.k=Math.min(1,G.tip/6);}};
  const idle=()=>{if(V.t>(G.pq||0)){c.pose=pick(mates?['chat','chat','sit','full']:['sit','full']);G.pq=V.t+pR(2,3.5);}if(c.pose==='chat')N.open=Math.sin(V.t*11+(N.i||0))>.2?performance.now()/1000+.4:0;};
  if(G.pd===1){if(V.t-G.pt0<(G.tip?1.7:.3))return 1;G.pd=2;return 0;}
  if(L!==G){if(P&&P.paid||L.gone){lay();return 1;}idle();return 1;}
  if(P&&P.paid){lay();return 1;}
  if(!G.bs){if(P&&V.t-G.rdy<45&&P.L.some(g=>!g.gone&&g.ordered&&!g.rdy)){idle();return 1;}G.bs=1;G.bt=V.t;G.bj=rsJob(V,'bill',{for:G,p:V.till.p,f:V.till.f,pose:'note',secs:1});rsBub(V,G,'~bill');c.pose='call';return 1;}
  if(G.bs===1){const w=V.t-G.bt;if(w<W_BILL||G.bj&&G.bj.who&&w<W_BILL*2){if(V.t>(G.pq||0)){c.pose=c.pose==='call'?(w>15?'drum':'sit'):'call';G.pq=V.t+pR(2,3.2);}return 1;}/* nobody came */if(G.bj&&!G.bj.off)rsOver(V,G.bj);for(const g of all(G))g.hap-=.05;G.bs=2;G.bt=V.t;}
  rsBub(V,G,null);if(G.bs===2){/* reads it, digs for the coins */const w=V.t-G.bt;c.pose=w<1.5?'sit':'tip';if(w<3.3)return 1;let n=0;for(const g of P?P.L:[G]){if(g.bill>0&&(g.served||g.sw)&&!g.lost)n+=g.bill;g.bill=0;}if(n>0){V.st.takings+=n;RSL.pay(N,n,'order');}if(s.bl)s.bl.k=1;if(P)P.paid=1;G.bs=3;lay();}return 1;}
/* ================= bubbles ================= */
const line=x=>{x.lineWidth=6;x.strokeStyle='#1c120c';x.lineJoin=x.lineCap='round';};
RSL.bubs={'~hand':x=>{line(x);x.fillStyle='#ffffff';x.beginPath();x.moveTo(46,84);x.lineTo(46,58);x.quadraticCurveTo(32,44,38,40);x.quadraticCurveTo(44,38,50,50);x.lineTo(50,24);x.quadraticCurveTo(54,16,60,24);x.lineTo(61,44);x.lineTo(65,20);x.quadraticCurveTo(71,14,75,22);x.lineTo(73,46);x.lineTo(80,30);x.quadraticCurveTo(88,28,87,36);x.lineTo(80,66);x.lineTo(78,84);x.closePath();x.fill();x.stroke();},
 '~bill':x=>{line(x);x.fillStyle='#ffffff';x.beginPath();x.moveTo(42,18);x.lineTo(86,18);x.lineTo(86,86);for(let i=0;i<4;i++){x.lineTo(80.500-i*11,i%2?86:79);x.lineTo(75-i*11,i%2?79:86);}x.lineTo(42,86);x.closePath();x.fill();x.stroke();x.lineWidth=5;x.beginPath();for(const y of[32,44]){x.moveTo(52,y);x.lineTo(76,y);}x.stroke();x.fillStyle='#f0be3a';x.beginPath();x.arc(64,62,9,0,6.2832);x.fill();x.stroke();},
 '~water':x=>{line(x);x.fillStyle='#5cc3f0';x.beginPath();x.moveTo(64,16);x.bezierCurveTo(78,38,88,48,88,62);x.arc(64,62,24,0,Math.PI);x.bezierCurveTo(40,48,50,38,64,16);x.fill();x.stroke();}};
{const b0=rsBubTx;rsBubTx=function(id){const f=RSL.bubs[id];if(!f||RSB.tx[id])return b0(id);const T=b0('!!'+id);delete RSB.tx['!!'+id];RSB.tx[id]=T;const v=T.image,x=v.getContext('2d');x.save();x.fillStyle='#fffaf0';x.beginPath();x.ellipse(64,54,50,42,0,0,6.2832);x.fill();x.translate(64,54);x.scale(.9,.9);x.translate(-64,-52);f(x);x.restore();T.needsUpdate=true;return T;};}
/* ================= in the books ================= */
RSL.orders=S=>{const t=RSL.atTable(S);return`<div class="rsW rsSv"><h3>Orders</h3><button data-f="svc:till" class="${t?'':'on'}" aria-pressed="${!t}">At the till</button><button data-f="svc:table" class="${t?'on':''}" aria-pressed="${t}">At the table</button></div>`;};
{const c0=RSL.tabClick;RSL.tabClick=(f,a)=>{if(f==='svc'){rslSave().svc=a;return false;}return c0(f,a);};}
}
