/* a person who works at Bolon's zoo and park: sees the marks, the gauges and the animals, thinks for a moment, misses now and then. It asks for real presses (../pip/play.py makes them, WORLD=bolon); looking round and
   moving the pointer are mousemoves. window.MANAT=['zoo','park'] (set before it) = where he works, in turns of two shifts; window.MANONLY='washer' = only that shift once it's open. MANSUM() = how he is doing. */
(()=>{const M=window.MAN={t:0,out:[],due:[],inc:[],w:0,lr:1,lcr:state.credits||0,keys:{},btn:0,idle:0,n:{},seed:11,ev:[],res:[],gap:0,at:0,lv:{}};
let s=window.MANSEED||11;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},gau=()=>(rnd()+rnd()+rnd()-1.5)*1.15;
const AT=window.MANAT||['zoo','park'],V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const L=x=>{M.ev.push(`${(M.t/60).toFixed(1)}m ${x}`);};M.L=L;
const at=(d,a)=>M.due.push({t:M.t+d,a});
const key=(k,on)=>{if(!!M.keys[k]===!!on)return;M.keys[k]=on;M.out.push(on?['kd',k]:['ku',k]);};
const click=(r,d=.10)=>{at(d+.05*rnd(),[r?'right':'left']);M.busy=M.t+d+.12;};
const hold=on=>{if(!!M.btn===!!on)return;M.btn=on;at(.05+.05*rnd(),[on?'bd':'bu']);};
const wheel=d=>at(.04,['wheel',d*100]);
const look=(dx,dy)=>canvas.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy,bubbles:true}));
const S1=()=>.0022*SET.sens/100;
const once=(k,g=.35)=>{M.w1=M.w1||{};if(M.w1[k]>M.t)return false;M.w1[k]=M.t+g;return true;};
const aim=(d,dt,k=6)=>{const v=d.clone().addScaledVector(fp.p,-d.dot(fp.p));if(v.lengthSq()<1e-9)return 0;v.normalize();const a=Math.atan2(V().crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v));look(-Math.max(-3.5,Math.min(3.5,a*k))*dt/S1(),0);return a;};
const stop=()=>{for(const k of['w','Shift','a','d','s'])key(k,0);};
const U=p=>p.clone().normalize(),dist=d=>fp.p.angleTo(d)*R;
/* straight there: turn, go, round what's in the way */
const straight=(d,dt,r=1,run)=>{const D=dist(d);if(D<r){stop();return Math.abs(aim(d,dt))<.35;}
 const a=aim(d,dt);key('w',Math.abs(a)<.7);key('Shift',!!run&&Math.abs(a)<.5&&D>1.5);const lp=M.lp||(M.lp=fp.p.clone()),v=lp.angleTo(fp.p)*R;lp.copy(fp.p);if(M.keys.w)M.st=v<.5*dt?(M.st||0)+dt:Math.max(0,(M.st||0)-dt*2);
 if(M.st>.35&&!(M.side>M.t)){M.side=M.t+.7+.8*rnd();M.sk=rnd()<.5?'a':'d';M.st=0;M.stuck=(M.stuck||0)+1;M.rt=null;if(M.stuck%4===3)at(.02,['tap','Space']);if(M.stuck===14){L('STUCK on the way');M.out.push(['pic']);}}key('a',M.side>M.t&&M.sk==='a');key('d',M.side>M.t&&M.sk==='d');return false;};
/* the way there somebody would take: by the roads and round the houses */
const placeOf=d=>{let b=null,bd=1e9;for(const a in BOL_AT){const q=d.angleTo(bolFrame(a).o)*R-BOL_AT[a].r;if(NAV[a]&&q<bd){bd=q;b=a;}}return bd<2?b:null;};
const go=(p,dt,r=1,run=1,to)=>{const d=p.isVector3?U(p):p;if(dist(d)<r+.05)return straight(d,dt,r,run);let g=d;const B=to||placeOf(d),A=placeOf(fp.p);
 if(A!==B&&B){const ga=A&&navGate(A,bolFrame(B).o),gb=navGate(B,fp.p);if(ga&&dist(ga)>1.6&&!M.outg)g=ga;else{M.outg=1;g=gb;if(dist(gb)<3)M.inn=B;}if(!A)M.outg=0;}else M.outg=0;
 const P=A&&(A===B||g!==d)?A:null;if(P&&!(g===d&&M.pen)){const k=g.toArray().map(v=>v.toFixed(2)).join();if(!M.rt||M.rt.k!==k||M.t>M.rt.t){const[x,z]=bolXZ(P,fp.p),[X,Z]=bolXZ(P,g),w=navWay(NAV[P],x,z,X,Z);M.rt={k,t:M.t+1.4,w,i:0};}const w=M.rt.w;if(w){while(M.rt.i<w.length-1&&dist(bolP(P,...w[M.rt.i]))<.6)M.rt.i++;const q=w[M.rt.i];straight(M.rt.i<w.length-1?bolP(P,...q):g,dt,.3,run);return false;}}
 straight(g,dt,.3,run);return false;};
/* the pointer of a scene to a place in the world (or [x,y] on the screen); returns how far off it still is */
const ndc=p=>{if(Array.isArray(p))return p;const v=p.clone().project(camera);return[v.x,v.y];};
const pt=(p,dt,sp=1.5,ease=7)=>{const A=BZP.act;if(!A)return 9;const[x,y]=ndc(p);let dx=x-A.x,dy=y-A.y;const l=Math.hypot(dx,dy);if(l<1e-4)return 0;const m=Math.min(l,Math.min(sp,l*ease+.05)*dt)/l,k=S1()*(A.sp||1);look(dx*m/k/.62,-dy*m/k/1.1);return l*(1-m);};
const sel=(re)=>{const m=BRC.sel;return m&&re.test((m.a||'')+' '+(m.t||''))?m:null;};
const marks=()=>BRC.marks();
let idle='';const wait=w=>{idle=w;stop();};
/* ================= each shift, by what is seen ================= */
const P={
 feeder(S,dt){const x=S.x,A=BZP.act,C=Object.values(x.P).sort((a,b)=>b.t/b.T-a.t/a.T),c=C[0],bk=BZP.bk;
  if(A&&A.id==='fill'){stop();if(!M.fl){/* what he saw over the pens */const w=C.map(q=>[q.k,Math.min(9,Math.ceil((q.need-q.n+1)/3))]);M.fl={w:w.length?w:[['fish',2]],r:M.t+.5};}const F=M.fl;if(M.t<F.r)return;const q=F.w[0];if(bk.length>=bzpMax()||!q){if(once('fd',.6))click(1);return;}const cr=BZP.crates.find(c=>c.k===q[0]);if(pt(cr.p,dt)<.05&&once('sc',.45)){click(0);if(--q[1]<=0)F.w.shift();}return;}M.fl=null;
  if(M.thr){/* the button is down: let go when the dots reach it */const T=M.thr;const A1=T.A;if(!A1||A1.fed){hold(0);M.thr=null;return;}aim(A1.p,dt,8);const m=BZP.dots,me=bzpMe();let b=0;if(m&&m.visible){const q=new THREE.Matrix4(),h=A1.p.length()-.1;for(let i=0;i<16;i++){m.getMatrixAt(i,q);const p=V().setFromMatrixPosition(q);if(p.length()>=h)b=Math.max(b,p.distanceTo(me));}}if(b>=A1.p.distanceTo(me)*T.e||M.t-T.t>1.3){hold(0);M.thr=null;M.busy=M.t+.45+.3*rnd();}return;}
  if(!c){if(bk.length<4){if(go(bzpSpt('feed').p,dt,1.2)&&sel(/bucket/i)&&once('u',1))click(1);return;}wait('no pen calls');return;}
  if(!bk.includes(c.k)){const o=C.find(q=>bk.includes(q.k));if(!o||c.t/c.T>.4||!0){if(go(bzpSpt('feed').p,dt,1.2)&&sel(/bucket/i)&&once('u',1))click(1);return;}}
  if(bk[0]!==c.k){if(once('wh',.3))wheel(1);}
  const f=bzpW(...bzpFront(c.ks,c.ks==='monkey'?0:13)),near=c.ks==='monkey'?9.4:2.6;if(dist(U(f))>near){go(f,dt,near-.4);return;}stop();
  const H=bzpHungry(c.ks).filter(a=>!a.fed&&!a.bz&&BZE[a.k].includes(c.k)).sort((a,b)=>dist(U(a.p))-dist(U(b.p)))[0];if(!H){idle='nobody hungry in reach';return;}if(Math.abs(aim(H.p,dt,8))<.06&&bk[0]===c.k&&once('th',.5)){M.thr={A:H,e:1+.07*gau()+(rnd()<.06?.35:0),t:M.t};hold(1);}},
 cleaner(S,dt){const x=S.x,H=bzpFolk(x.ks)[0].H,[px,pz]=bolXZ('zoo',fp.p),inn=Math.hypot(px,pz)>13.5,here=inn?bzpWhich(px,pz):null,G=BZP.gates[x.ks];M.pen=inn;
  const gate=(g,want)=>{/* at a gate, from this side */const p=(inn?g.inn:g.out).clone();if(dist(U(p))>.8){(inn?straight:go)(inn?U(p):p,dt,.6,1);return false;}stop();if(Math.abs(aim(g.p,dt))<.4&&bolReach()&&/gate/.test(bolReach().t)&&!!g.open!==want&&once('g',.8))click(1);return!!g.open===want&&g.k>.6===want;};
  const F=BZM.out.find(o=>o.st==='free'),Ld=BZM.lead;
  if(Ld){const g=Ld.G;if(!g.open){if(inn&&here!==Ld.ks){const g2=BZP.gates[here];if(!g2.open)gate(g2,true);else straight(U(g2.out),dt,.5,1);return;}hold(0);gate(g,true);return;}if(!inn){const o=U(g.out);if(!M.ld){if(straight(o,dt,.5,1))M.ld=1;}else straight(U(g.inn),dt,.4,0);}else{const a=Math.atan2(g.x,g.z);straight(bolP('zoo',Math.sin(a)*17,Math.cos(a)*17),dt,.6,0);}return;}M.ld=0;
  if(F&&!inn){hold(0);if(go(F.A.p,dt,1.8)&&sel(/lead/i)&&once('u',.8))click(1);return;}
  if(inn&&here!==x.ks||F&&inn){const g=BZP.gates[here];hold(0);if(!g)return;if(!g.open){gate(g,true);return;}M.shut=here;straight(U(g.out),dt,.5,1);return;}
  if(!inn){if(M.shut&&BZP.gates[M.shut].open){if(rnd()<.0004)M.shut=null;else{gate(BZP.gates[M.shut],false);return;}}M.shut=null;if(!G.open){gate(G,true);return;}straight(U(G.inn),dt,.5,1);M.shutIn=1;return;}
  if(M.shutIn){if(G.open){if(gate(G,false))M.shutIn=0;return;}M.shutIn=0;}
  /* rake: behind it, then push it to the hatch */const hat=x.hat;let c=M.cl;if(!c||c.fall!=null||!BZM.L.includes(c)){c=M.cl=BZM.L.filter(c=>c.fall==null&&c.ks===x.ks).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz))[0];M.push=0;hold(0);}if(!c)return;
  const dx=hat[0]-c.x,dz=hat[1]-c.z,l=Math.hypot(dx,dz)||1,bx=c.x-dx/l*1.25,bz=c.z-dz/l*1.25,vx=px-c.x,vz=pz-c.z,al=(vx*dx+vz*dz)/l,sd=(vx*dz-vz*dx)/l;
  if(!M.push){hold(0);if(al>-.6&&Math.abs(sd)<1){/* round it, not over it */const e=sd>0?1:-1;straight(bolP('zoo',c.x+dz/l*1.3*e-dx/l*.8,c.z-dx/l*1.3*e-dz/l*.8),dt,.4,1);return;}if(straight(bolP('zoo',bx,bz),dt,.35,1)||Math.hypot(px-bx,pz-bz)<.4){stop();if(Math.abs(aim(bolP('zoo',c.x,c.z),dt))<.12){M.push=1;M.pt=M.t;}}return;}
  hold(1);if(M.t-M.pt<.25)return;if(al>.1||Math.abs(sd)>.85||M.t-M.pt>14){M.push=0;return;}/* aims through it, a little past the hatch */const k=Math.max(-.5,Math.min(.5,-sd*.9)),tx=hat[0]+dx/l*2,tz=hat[1]+dz/l*2;straight(l<.9?bolP('zoo',tx,tz):bolP('zoo',c.x+dx/l*.6+dz/l*k*-1.2,c.z+dz/l*.6-dx/l*k*-1.2),dt,.2,0);},
 pens(S,dt,re){/* to the pen, through its gate, to whoever waits */const x=S.x;if(!x.ks)return false;const G=BZP.gates[x.ks],[px,pz]=bolXZ('zoo',fp.p),inn=Math.hypot(px,pz)>13.5,here=inn?bzpWhich(px,pz):null;M.pen=inn;const m=BRC.sel;
  const open=g=>{const p=inn?g.inn:g.out;if(dist(U(p))>.8){inn?straight(U(p),dt,.6,1):go(p,dt,.6);return;}stop();if(Math.abs(aim(g.p,dt))<.4&&bolReach()&&/gate/.test(bolReach().t)&&once('g',.8))click(1);};
  if(inn&&here!==x.ks){const g=BZP.gates[here];if(!g){straight(bolP('zoo',px*.9,pz*.9),dt,.3,1);return true;}if(!g.open)open(g);else straight(U(g.out),dt,.5,1);return true;}if(!inn){if(!G.open)open(G);else straight(U(G.inn),dt,.5,1);return true;}
  const o=BZW.L.filter(o=>o.st==='wait').sort((a,b)=>dist(U(a.A.p))-dist(U(b.A.p)))[0];if(!o){wait('no animal waits');return true;}const r=2.1;if(dist(U(o.A.p))>r){const w=NAVIN(H0(x.ks),px,pz,...bolXZ('zoo',U(o.A.p)));straight(w?bolP('zoo',...w):U(o.A.p),dt,.2,1);return true;}stop();aim(o.A.p,dt);if(!o.here||!o.D){idle='it is still coming';return true;}if(sel(re)&&once('u',1))click(1);return true;},
 washer(S,dt){const A=BZP.act;if(!A||A.id!=='wash'){hold(0);if(!P.pens(S,dt,/wash/i))wait('no pen');return;}stop();if(A.t<.7)return;const o=BZW.L.find(o=>o.st==='wash');if(!o)return;const D=o.act.O,mud=D.filter(s=>s.mud>.06);
  if(mud.length){const q=M.sp&&mud.includes(M.sp)?M.sp:(M.sp=mud.map(s=>[Math.hypot(ndc(s.p)[0]-A.x,ndc(s.p)[1]-A.y),s]).sort((a,b)=>a[0]-b[0])[0][1]),v=ndc(q.p),t=A.t*9;hold(1);pt([v[0]+.07*Math.sin(t),v[1]+.09*Math.cos(t*1.13)],dt,1.6,12);}
  else{const f=D.filter(s=>s.foam>.08);if(!f.length)return;const q=M.sp&&f.includes(M.sp)?M.sp:(M.sp=f.map(s=>[Math.hypot(ndc(s.p)[0]-A.x,ndc(s.p)[1]-A.y),s]).sort((a,b)=>a[0]-b[0])[0][1]),v=ndc(q.p);hold(1);pt([v[0]+.04*Math.sin(A.t*4),v[1]+.04*Math.cos(A.t*5)],dt,.9);}},
 vet(S,dt){const A=BZP.act;if(!A||A.id!=='vet'){hold(0);if(!P.pens(S,dt,/check/i))wait('no pen');return;}stop();if(A.t<.7)return;const o=BZW.L.find(o=>o.st==='exam');if(!o)return;const g=A.stage,want={thorn:0,fever:1,belly:2}[o.ill];
  if(o!==M.pa){M.pa=o;M.tl=rnd()<.8?want:(want+1+Math.floor(rnd()*2))%3;M.tt=M.t;M.vs='';M.er=.02*gau();}if(g!==M.vs){M.vs=g;M.vt=M.t;hold(0);M.fk=.78+.05*gau();return;}if(M.t-M.vt<.45)return;
  if(g==='look'){if(A.tool!==M.tl){if(once('tl',.3))wheel(1);return;}if(M.t-M.tt>5&&M.tl!==want){M.tl=want;hold(0);return;}const c=ndc(A.c0);if(A.tool===1){hold(1);pt(c,dt);}else{const k=M.t-M.tt;/* over the body in loops, closer to it as he sees or hears more */const s=A.sp0&&A.tool===want?ndc(A.sp0.p):c,n=Math.min(1,Math.max(0,(k-1.4)/2.5)),w=1-n;pt([c[0]*w+s[0]*n+.26*w*Math.sin(k*2.1),c[1]*w+s[1]*n+.17*w*Math.sin(k*3.3)],dt,.9);}}
  else if(g==='pull'){hold(1);const k=S1()*(A.sp||1);if(A.bar&&A.bar.k<.42+.1*Math.sin(M.t*3))look(1.05*dt/k*(Math.sin(M.t*2)>0?1:-1),0);}
  else if(g==='stick'){if(pt(A.sp0.p,dt)<.04&&once('st',.6))click(0);}
  else if(g==='fill'){hold(A.fill<M.fk-.04);}
  else if(g==='feed'){pt(A.mouth(),dt,.24,5);}
  else if(g==='rub'){const s=ndc(A.sp0.p),a=M.t*7;hold(1);pt([s[0]+.13*Math.cos(a)*innerHeight/innerWidth,s[1]+.13*Math.sin(a)],dt,2.5,16);}},
 snack(S,dt){const x=S.x,A=BZP.act,Z=BZN,k=x.k;if(!x.in||!A){const m=marks().find(m=>/counter/i.test(m.a||''));if(m&&go(m.p,dt,1.6)&&sel(/counter/i)&&once('u',1))click(1);return;}stop();if(A.t<.6)return;
  const PAN=[-.35,.92,0],DR=[.09,.92,0],C=x.C.filter(c=>c.st==='wait').sort((a,b)=>b.t/b.T-a.t/a.T);if(x.m!==M.sm){M.sm=x.m;M.smt=M.t;hold(0);M.z=0;return;}if(M.t-M.smt<.35)return;
  if(x.m==='front'){if(x.h){const c=C.find(c=>c.o.k===x.h.k&&(x.h.k==='pop'||c.o.c===x.h.c)&&(x.h.z>=1.45?2:1)===c.o.z)||C.find(c=>c.o.k===x.h.k&&(x.h.k==='pop'||c.o.c===x.h.c));if(!c){if(C.length&&M.t-M.smt>4){if(once('bin',1))click(1);}else idle='nobody for what he made';return;}M.o=null;const p=c.N.p.clone().addScaledVector(Z.u,1.15);if(pt(p,dt)<.04&&once('gv',.7))click(0,.16);return;}
   const c=M.o&&C.includes(M.o)?M.o:(M.o=C.find(c=>c.st==='wait'));if(!c){/* nobody yet: popcorn can be made ahead */if(!(k.st==='done'&&k.por>1.2)){if(pt(Z.P(PAN[0],1.08,0),dt)<.05&&once('p0',.7))click(0);return;}idle='no customer';return;}
   if(c.o.k==='pop'){if(pt(Z.P(PAN[0],1.08,0),dt)<.05&&once('p0',.7))click(0,.16);}else{if(x.c!==c.o.c){if(once('cw',.3))wheel(1);return;}if(pt(Z.P(DR[0],1.10,0),dt)<.05&&once('p0',.7))click(0,.16);}return;}
  if(x.m==='pop'){if(k.st===''){if(!M.z)M.z=62+10*gau();if(k.n<M.z)hold(1);else hold(0);}else if(k.st==='heat'){const f=k.pn/k.L.length;pt([.25*Math.sin(M.t*7),.1*Math.cos(M.t*6)],dt,3,14);if(!M.zp)M.zp=.90+.05*gau();if(f>M.zp){M.zp=0;if(once('of',1))click(0,.14);}}return;}
  if(x.m==='fill'){const w=M.o?M.o.o.z:1;if(!M.z)M.z=w+.07*gau()-.06;if((x.h?x.h.z:0)<M.z)hold(1);else hold(0);return;}
  if(x.m==='cot'){const w=M.o?M.o.o.z:1;if(!M.z){M.z=w+.10*gau()-.04;M.a=0;}M.a+=dt*5.2;const p=Z.P(DR[0]+Math.cos(M.a)*.155,1.09,DR[2]+Math.sin(M.a)*.155);if((x.h?x.h.sum:0)<M.z){pt(p,dt,3,14);if(M.a>.5)hold(1);}else hold(0);}},
 rider(S,dt){const x=S.x,A=BZP.act,R0=x.R;if(!A||A.id!=='rider'){hold(0);const m=marks()[0];if(m){if(go(m.p,dt,1.5)){if(!m.a)wait('the ride is still running');else if(sel(/desk/i)&&once('u',1))click(1);}}return;}stop();if(A.t<.6)return;
  const n=R0.seats.length;if(x.st==='load'){const Q=[];R0.seats.forEach((s,i)=>{const N=R0.who[i];if(N&&!N.me&&N.seat===s)Q.push({N,s});});const u=Q.find(q=>!q.N.belt);if(Q.length!==M.sn){M.sn=Q.length;M.snt=M.t;}
   if(u){u.s.updateWorldMatrix(true,false);const p=V().setFromMatrixPosition(u.s.matrixWorld);p.addScaledVector(U(p),.45);if(pt(p,dt)<.04&&once('b',.35))click(0,.1);return;}if(!Q.length||Q.length<Math.min(n,8)&&M.t-M.snt<3){idle=Q.length?'waits for more people':'nobody on it yet';return;}M.lw=0;if(once('lv',.13))wheel(-1);return;}
  if(x.st==='run'){const b=A.bar;if(!b)return;const c=(b.a+b.b)/2+.02*Math.sin(M.t);if(once('lv',.16)){const e=c+(c-b.k)*.5-x.lv;if(e>.05)wheel(-1);else if(e<-.05)wheel(1);}return;}
  if(x.st==='stop'){const b=A.bar,d=BZO.arrow.position.distanceTo(BZO.mark.position),dd=d-(M.ad??d);M.ad=d;const slow=b&&b.k<.17;let w=0;if(!slow)w=.08;else w=d<1.9&&dd<0?0:M.t-(M.sl||M.t)>9?0:.16;if(!slow)M.sl=M.t;if(once('lv',.12)){if(x.lv>w+.03)wheel(1);else if(x.lv<w-.05)wheel(-1);}return;}
  idle='the round is over';}};
const H0=ks=>bzpFolk(ks)[0].H;
/* inside a pen: round what stands there (a small search on its own floor) */
const NAVIN=(H,x,z,X,Z)=>{const see=(a,b,c,d)=>{const l=Math.hypot(c-a,d-b),n=Math.ceil(l/.25);for(let i=1;i<n;i++)if(!H.free(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;};if(see(x,z,X,Z))return null;const k0=M.ni;if(k0&&M.t<k0.t)return k0.w;const h=.6,K=(a,b)=>a+','+b,q=[[0,0]],P=new Map([[K(0,0),null]]);let e=null;while(q.length&&P.size<1500){const[a,b]=q.shift(),cx=x+a*h,cz=z+b*h;if(Math.hypot(cx-X,cz-Z)<2){e=[a,b];break;}for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=K(a+i,b+j);if(P.has(k)||!H.free(cx+i*h,cz+j*h))continue;P.set(k,[a,b]);q.push([a+i,b+j]);}}let w=null;if(e){const T=[];for(let c=e;c;c=P.get(K(...c)))T.push([x+c[0]*h,z+c[1]*h]);w=T.find(c=>see(x,z,...c))||T.at(-2)||null;}M.ni={t:M.t+.8,w};return w;};
/* ================= between the shifts ================= */
const css=s=>{const b=document.querySelector(s);if(!b||b.disabled)return false;M.out.push(['css',s]);return true;};
const vis=i=>{const e=$(i);return e&&!e.hidden;};
function card(){if(M.cardOn!==1){M.cardOn=1;M.ct=M.t+2.6+rnd()*1.5;hold(0);const r=BRC.last;if(r){const S=M.sh||{};L(`== ${r.id} ${r.st}* wage ${r.wage} tips ${r.tips} ok ${r.ok} bad ${r.bad} lv ${S.lv} idle ${(S.idle||0)|0}s longest ${(S.long||0).toFixed(1)}s (${S.why||''}) ${$('brcCard').querySelector('.nws')?.innerText.replace(/\s+/g,' ')||''}`);M.res.push([r.id,S.lv,r.st,r.wage+r.tips]);M.n[r.id]=(M.n[r.id]||0)+1;M.two=(M.two||0)+1;}}if(M.t<M.ct)return;M.cardOn=0;const mv=M.two>=2&&AT.length>1;if(mv){M.two=0;M.at=(M.at+1)%AT.length;}css(`#brcCard [data-c="${mv?'ok':'again'}"]`);M.ct=M.t+9;}
function pick(){if(!once('pick',1.6))return;const A=AT[M.at];if(M.pk0!==1){M.pk0=1;M.w1.pick=M.t+2.2;return;}M.pk0=0;const t=document.querySelector('#brcPan [data-p^="tr:"]');if(t){L('starts the errands');css('#brcPan [data-p^="tr:"]');return;}
 const B=[...document.querySelectorAll('#brcPan [data-p^="go:"]')].filter(b=>/Start/.test(b.textContent)).map(b=>[b.dataset.p,b.dataset.p.split(':')[1],b.closest('.sw')?.innerText.replace(/\s+/g,' ')]);if(!B.length){L('NO SHIFT TO START at '+A+' '+$('brcPan').innerText.replace(/\s+/g,' ').slice(0,200));css('#brcPan [data-p="x"]');M.go=null;return;}
 const O=B.filter(b=>!window.MANONLY||b[1]===MANONLY),b=(O.length?O:B).sort((a,b)=>(M.n[a[1]]||0)-(M.n[b[1]]||0)||(/Today/.test(b[2])?1:0)-(/Today/.test(a[2])?1:0))[0];L('picks '+b[2]);css(`#brcPan [data-p="${b[0]}"]`);}
function talk(){const txt=dlg.lines?.[dlg.i]||'';if(M.dl!==txt){M.dl=txt;M.du=M.t+.7+txt.length/22;L('“'+txt+'”');}if(M.t<M.du)return;M.du=M.t+.9;const A=dlg.ans&&dlg.i===dlg.lines.length-1?dlg.ans:null;if(A){L('→ '+A[0][0]);M.out.push((M.ma=!M.ma)?['css','#dlgCh [data-b="0"]']:['tap','1']);}else click(M.rc=!M.rc,.05);}
function free(dt){if(M.t<(M.think||0)){stop();return;}const A=AT[M.at],G=MGR.find(m=>m.mgr===A);if(!G)return;if(M.g0==null)M.g0=M.t;const p=blkP(G);if(go(p,dt,1.5,1,A)&&once('t',1.2)&&bolReach())click(1);if(M.t-M.g0>150){L('CANNOT REACH '+A+' '+bolXZ(A,fp.p).map(v=>v.toFixed(1)));M.out.push(['pic']);M.g0=M.t;}}
const blkP=G=>G.f0?G.p.clone().addScaledVector(G.f0,1.2):G.p;
function mind(dt){idle='';if(CIN.on){stop();return;}if(M.busy>M.t)return;const S=BRC.on;if(dlg){stop();hold(0);talk();return;}
 if(vis('brcCard')){stop();card();return;}M.cardOn=0;if(vis('brcPan')){stop();pick();return;}
 const nb=[...document.querySelectorAll('button')].find(b=>/^(Not now|Close|Nice!|Thanks)$/.test(b.textContent.trim())&&b.offsetParent&&!b.closest('#dlg'));if(nb){stop();if(once('nn',1.5)){nb.id=nb.id||'manNo';L('closes a panel: '+(nb.closest('[id]:not(button)')||{}).id);M.out.push(['css','#'+nb.id]);}return;}
 if(S){if(M.sh?.S!==S){M.sh={S,lv:S.lv,idle:0,long:0,g:0};L(`starts ${S.id} at level ${S.lv}, pay x${S.pay.toFixed(2)}${S.trial?' (trial)':''}`);M.g0=null;M.thr=null;M.cl=null;M.push=0;M.shut=null;M.shutIn=0;M.o=null;M.sm='';M.pa=null;stop();hold(0);M.stuck=0;}if(S.ask){if(once('ask',2.5))at(1.4,['tap',String(1+S.ask.a.reduce((b,a,i,L)=>a[1]>L[b][1]?i:b,0))]);return;}if(S.pre>1)return;(P[S.id]||(()=>{}))(S,dt);
  const h=M.sh;if(idle){h.idle+=dt;h.g+=dt;M.idle+=dt;if(h.g>h.long){h.long=h.g;h.why=idle;}}else h.g=0;return;}
 if(M.sh&&!M.sh.over){M.sh.over=1;hold(0);stop();M.think=M.t+1;M.pen=0;}M.pen=Math.hypot(...bolXZ('zoo',fp.p))>13.5&&Math.hypot(...bolXZ('zoo',fp.p))<27&&!!bzpWhich(...bolXZ('zoo',fp.p));if(M.pen){const k=bzpWhich(...bolXZ('zoo',fp.p)),g=BZP.gates[k];if(g){if(!g.open){if(straight(U(g.inn),dt,.7,1)&&once('g',.8))click(1);}else straight(U(g.out),dt,.4,1);return;}M.pen=0;}free(dt);}
{const t0=toast;toast=function(s,g,h){L('toast: '+String(s).replace(/<[^>]*>/g,''));return t0(s,g,h);};const c0=PW.card;PW.card=o=>{L('CARD '+[o.t,o.n,...(o.gets||[])].join(' · '));return c0(o);};const b0=BRC.bad;BRC.bad=(S,o={})=>{M.bad=M.bad||{};const k=(S&&S.id)+': '+(o.t||'Oops');M.bad[k]=(M.bad[k]||0)+1;return b0(S,o);};}
window.MANSUM=()=>JSON.stringify({rank:BRC.rank(),pts:BRC.S().k.p,cr:state.credits,lv:[...AT.map(a=>a+' '+BRC.lv(a)+' ('+(BRC.S().lv[a]||0)+')')],n:M.n,inc:M.inc,idle:M.idle|0,bad:M.bad,clock:+bolClock()[0].toFixed(2)});
window.MANGO=(frames=300,dt=1/30)=>{const r=renderer.render;renderer.render=()=>{};M.out=[];try{for(let i=0;i<frames&&!M.out.length;i++){STEP(1,dt);M.t+=dt;if(!fp){M.out.push(['stop','no fp']);break;}mind(dt);for(let k=0;k<M.due.length;)if(M.due[k].t<=M.t){M.out.push(M.due[k].a);M.due.splice(k,1);}else k++;
 const Q=BRC.rank();if(Q!==M.lr){M.lr=Q;L(`### RANK ${Q} ₵${state.credits}`);}for(const a of AT){const l=BRC.lv(a);if(l!==(M.lv[a]||0)){M.lv[a]=l;L(`### ${a.toUpperCase()} LEVEL ${l} ₵${state.credits}`);}}if(M.t>M.w){M.w=M.t+60;const c=state.credits||0;M.inc.push(c-M.lcr);M.lcr=c;}}}finally{renderer.render=r;}
 const E=M.ev;M.ev=[];return JSON.stringify({t:+M.t.toFixed(1),o:M.out,e:E});};return'a person';})()
