/* ---------- what puppets do (13o9b) ----------
   ACT.name(T, P, t): sets the controls of one gesture. An actor (magActor) = a puppet with a place, a way of standing, somebody to look at, and lines to say. MAG.act holds them; magActTick moves those near you. */
const ACT={
 /* weight from one leg to the other, a look round now and then */
 idle(T,P,t){const s=P.t0||(P.t0=P.t*.37);T.bx+=.012*Math.sin(t*.55+s);T.lz+=.025*Math.sin(t*.55+s);T.hy+=.18*Math.sin(t*.37+s*2)*Math.max(0,Math.sin(t*.11+s));T.hz+=.03*Math.sin(t*.6);},
 /* hands that talk: a different shape every second or so */
 talk(T,P,t){const k=Math.floor(t*.95+P.t%1),r=((k*7+3)*37%97)/97,b=Math.sin(t*5.1)*.03,free=!P.absR;T.hx+=-.03+.06*Math.sin(t*3.3);T.hz+=.05*Math.sin(t*1.7);T.lx+=.03;const L=(x,y,z,o=.12)=>{P.H(T,-1,x,y+b,z);T.qf=o;T.qi=o*.6;T.qt=.1;},Rr=(x,y,z,o=.12)=>{if(free){P.H(T,1,x,y-b,z);T.rf=o;T.ri=o*.6;T.rt=.1;}};
  if(r<.25){L(.34,-.30,.52);T.qa=-1.2;}else if(r<.45){L(.42,-.22,.48);Rr(.42,-.22,.48);T.qa=-1.2;T.ra=1.2;}else if(r<.6){L(.10,-.18,.62,.5);T.qi=0;}else if(r<.8){Rr(.30,-.12,.58,.1);L(.22,-.55,.40);T.ra=1.1;}else{L(.22,.05,.50);T.qa=-.8;}},
 wave(T,P,t){const s=P.absR?-1:1;P.H(T,s,.46+.10*Math.sin(t*9),.62,.18);T[s>0?'rf':'qf']=0;T[s>0?'ri':'qi']=0;T[s>0?'rt':'qt']=0;T[s>0?'rby':'qby']=-1;T.hz+=.10*s;T.sm=1;T.br=.8;},
 point(T,P,t,o={}){const s=P.absR?-1:1,a=o.a||0;/* a: which way, from straight ahead */P.H(T,s,s*Math.sin(a)*.86,.10+(o.up||0),Math.cos(a)*.86);if(s>0){T.ri=0;T.rf=1;T.rt=.7;}else{T.qi=0;T.qf=1;T.qt=.7;}T.hy=Math.max(-1,Math.min(1,a*.8));T.tw=a*.25;},
 think(T,P,t){const s=P.absR?-1:1;P.H(T,s,-.16,.18,.34);T[s>0?'rf':'qf']=.9;T[s>0?'ri':'qi']=.35;T[s>0?'rby':'qby']=-1;T.hz+=.14*s;T.hx+=-.12;T.ey=.6;T.ex=.4*s;T.ba=.3;},
 cheer(T,P,t){const j=Math.abs(Math.sin(t*7));P.H(T,-1,.38,.86,.05+.05*Math.sin(t*14));if(!P.absR)P.H(T,1,.38,.86,.05-.05*Math.sin(t*14));T.qf=T.qi=T.rf=T.ri=0;T.by+=.13*j;T.sq=-.05+.08*(1-j);T.fy=T.gy=.10*j;T.mo=.7;T.sm=1;T.br=1;T.hx=-.2;},
 clap(T,P,t){const c=Math.abs(Math.sin(t*8.5))*.16;P.H(T,1,-.34+c,-.12,.52);P.H(T,-1,-.34+c,-.12,.52);T.ra=-1.4;T.qa=1.4;T.rf=T.ri=T.qf=T.qi=.05;T.sm=1;T.br=.6;T.by+=.02*Math.abs(Math.sin(t*4.2));},
 shrug(T,P,t){const u=.5+.5*Math.sin(t*2.2);P.H(T,-1,.52,-.20+.06*u,.34);if(!P.absR)P.H(T,1,.52,-.20+.06*u,.34);T.qa=-1.5;T.ra=1.5;T.rf=T.qf=0;T.by+=-.01;T.hz+=.16;T.br=1;T.sm=-.4;T.cx=-.05;},
 bow(T,P,t){T.lx=.85;T.hx=.35;P.H(T,-1,-.10,-.62,.42);if(!P.absR)P.H(T,1,.35,-.62,-.35);T.lid=.9;},
 cry(T,P,t){const s=Math.abs(Math.sin(t*6.5));if(!P.absR)P.H(T,1,-.16,.30,.36);P.H(T,-1,-.16,.30,.36);T.rf=T.qf=T.ri=T.qi=.9;T.hx=.35;T.lx=.18;T.by=-.02*s;T.sq=-.03*s;T.sm=-1;T.ba=-1;T.lid=.85;T.mo=.25*s;},
 scared(T,P,t){const s=Math.sin(t*34)*.012;if(P.absR)P.H(T,1,.50,-.20,.10);else{P.H(T,1,-.18,-.02,.34);T.rf=.8;}P.H(T,-1,-.18,-.02,.34);T.qf=.8;T.bx+=s;T.lx=-.14;T.hx=-.10;T.br=1;T.ba=-.9;T.lid=-.05;T.mo=.35;T.sm=-1;T.sq=-.05;},
 laugh(T,P,t){const s=Math.sin(t*15)*.5+.5;P.H(T,-1,-.12,-.52,.36);if(!P.absR)P.H(T,1,.24,-.42,.30);T.hx=-.35;T.lx=-.10;T.by=.018*s;T.sq=.025*s;T.mo=.55+.4*s;T.sm=1;T.lid=.75;T.br=.6;},
 sleep(T,P,t){T.lid=1.05;T.hx=.42+.05*Math.sin(t*1.3);T.hz+=.10;T.lx=.08;T.mo=.10+.10*Math.sin(t*1.3);T.by=-.012+.008*Math.sin(t*1.3);},
 yawn(T,P,t){P.H(T,-1,.30,.55,-.05);if(!P.absR)P.H(T,1,-.12,.24,.36);T.mo=1.0;T.lid=.9;T.hx=-.28;T.cx=-.12;T.br=.8;},
 stir(T,P,t){const w=t*2.1;P.H(T,1,.06+.17*Math.cos(w),-.20,.62+.17*Math.sin(w));T.ri=T.rf=T.rt=1;T.lx=.14;T.tw=.10*Math.cos(w);T.hx=.18;P.H(T,-1,.24,-.42,.36);},
 sweep(T,P,t){const w=Math.sin(t*2.6);P.H(T,1,.05+.10*w,-.45,.45);P.H(T,-1,-.02-.10*w,-.12,.40);T.ri=T.rf=T.qi=T.qf=1;T.tw=.28*w;T.lx=.16;T.hx=.2;},
 beg(T,P,t){if(!P.absR){P.H(T,1,-.22,-.05,.44);T.ra=-1.4;T.rf=.1;}P.H(T,-1,-.22,-.05,.44);T.qa=1.4;T.qf=.1;T.br=1;T.ba=-1;T.sm=-.6;T.hx=-.10;T.lx=.10;},
 cast(T,P,t){P.H(T,1,.26,.62+.04*Math.sin(t*5),.55);P.H(T,-1,.40,.20,.52);T.qf=T.qi=0;T.lx=-.10;T.hx=-.16;T.br=.7;T.mo=.4;T.by+=.02*Math.sin(t*3);},
 angry(T,P,t){P.H(T,-1,.16,-.52,-.02);T.qf=T.qi=1;if(!P.absR){P.H(T,1,.16,-.52,-.02);T.rf=T.ri=1;}T.qbx=T.rbx=1;T.qbz=T.rbz=-.4;T.ba=1;T.br=-.5;T.lid=.25;T.lx=.10;T.fa=-.35*Math.max(0,Math.sin(t*9));},
 sit(T,P,t){const m=P.r.m,k=m.lh*.62;T.by=-k;T.fz=T.gz=m.lh*.80;T.fx=m.hw*1.1;T.gx=-m.hw*1.1;P.H(T,1,-.05,-.62,.42);P.H(T,-1,-.05,-.62,.42);T.lx=-.02;T.hx=.04;},
 fly(T,P,t){T.by+=.05*Math.sin(t*3.1);T.lx=.22;T.fz=-.10;T.gz=-.16;T.fy=T.gy=.05;T.fa=T.ga=.8;T.hx=-.18;P.H(T,-1,.34,-.42,-.28);}};
/* how the ones with a staff stand, and the owl with his wings folded */
FOLK.lila.idle=(P)=>{const T=P.T;P.H(T,1,.44,-.34,.26);T.ri=T.rf=T.rt=1;T.sm=.55;T.br=.25;};FOLK.ambrosio.idle=(P)=>{const T=P.T;P.H(T,1,.50,-.26,.30);T.ri=T.rf=T.rt=1;T.br=-.4;T.lid=.35;P.H(T,-1,.06,-.44,.40);};
FOLK.zarza.idle=(P)=>{const T=P.T;P.H(T,1,.34,-.44,.52);T.ri=T.rf=T.rt=1;P.H(T,-1,.22,-.60,.24);T.sm=.5;T.lid=.18;};FOLK.cometa.idle=(P)=>{const T=P.T;T.rbx=T.qbx=1;T.rbz=T.qbz=0;P.H(T,1,.10,-.86,.10);P.H(T,-1,.10,-.86,.10);T.lid=.12;};
FOLK.pendulo.idle=(P)=>{const T=P.T;P.H(T,1,-.10,-.52,.34);T.rf=.8;P.H(T,-1,.10,-.58,-.30);T.sm=.5;};
MAG.act=[];MAG.ac={};
class MagActor{constructor(id,key,d,f,o={}){this.id=id;this.key=key;this.P=new Pup(FOLK[key],{k:o.k||1,seed:o.seed??MAG.act.length*1.7,draw:o.draw,geo:o.geo});this.d=d.clone().normalize();this.y=o.y??null;this.f=f.clone().normalize();this.home={d:this.d.clone(),y:this.y,f:this.f.clone()};this.o=o;this.far=o.far||60;this.act='idle';this.ao=null;this.spd=0;this.goal=null;this.lookAt=null;this.say=0;this.vis=true;this.hover=o.hover||0;this.air=0;this.P.g.visible=false;magG().add(this.P.g);this.P.g.userData.lsw=LIT.sw;MAG.act.push(this);MAG.ac[id]=this;}
 pos(){return this.P.g.position;}
 h(){return this.y!=null?this.y:fpGroundN(this.d,this.gy);}
 /* face a point, turning at most w a second */
 turn(to,dt,w=5){const v=_uV.copy(to).addScaledVector(this.d,-to.dot(this.d));if(v.lengthSq()<1e-8)return;v.normalize();const a=this.f.angleTo(v),s=Math.sign(_uX.crossVectors(this.f,v).dot(this.d))||1;this.f.applyAxisAngle(this.d,s*Math.min(a,w*dt)).addScaledVector(this.d,-this.f.dot(this.d)).normalize();}
 /* go to a direction, speed s; then(f) */
 go(d,s=1,then=null){this.goal={d:d.clone().normalize(),s,then};return this;}
 step(dt,t){const P=this.P,me=fp?_mpA.copy(fp.p).multiplyScalar(R+(fp.y||0)):camera.position;let v=0;if(this.goal){const G=this.goal,D=this.d.angleTo(G.d)*MAG_R;if(D<.14+G.s*dt){this.d.copy(G.d);this.goal=null;if(G.then)G.then(this);}else{const to=_mpB.copy(G.d);this.turn(to,dt,6);const w=Math.min(D,G.s*dt),ax=_uU.crossVectors(this.d,G.d).normalize();this.d.applyAxisAngle(ax,w/MAG_R).normalize();this.f.addScaledVector(this.d,-this.f.dot(this.d)).normalize();v=G.s;}}
  this.spd=v;const y=this.h();this.gy=y+.3;P.spd=v;const cp=camera.position,D=cp.distanceTo(P.g.position);P.place(this.d,y+this.hover+this.air,this.f);if(this.hidden){P.g.visible=false;return;}const vis=D<this.far||CIN&&CIN.on;P.g.visible=vis;if(!vis)return;P.i.visible=D<34||P.k>2;P.m.castShadow=D<30;
  P.rest(P.T);if(FOLK[this.key].idle)FOLK[this.key].idle(P,P.t);ACT.idle(P.T,P,P.t);const a=this.act;if(a&&a!=='idle'&&ACT[a])ACT[a](P.T,P,P.t,this.ao||{});if(this.say>0){P.say=this.say;if(!a||a==='idle')ACT.talk(P.T,P,P.t);}else P.say=0;if(this.extra)this.extra(P.T,P,P.t,dt);
  /* the head turns to whoever it's looking at */const L=this.lookAt===0?null:this.lookAt||(D<(this.o.see||7)&&!(CIN&&CIN.on)?me:null);if(L){_uV.copy(L).addScaledVector(this.d,this.lookAt?0:1.35);const Q=P.at(P.r.ix.head!=null?'head':'root',0,.15,0,_uX);_uV.sub(Q).applyQuaternion(_uQ.copy(P.g.quaternion).invert());const yaw=Math.atan2(_uV.x,_uV.z),pit=Math.atan2(_uV.y,Math.hypot(_uV.x,_uV.z)),k=Math.abs(yaw)<1.9?1:0;P.T.hy=P.T.hy*(1-k)+Math.max(-1.0,Math.min(1.0,yaw*.75))*k;P.T.hx+=-Math.max(-.6,Math.min(.6,pit*.75))*k;P.T.ex=Math.max(-1,Math.min(1,yaw*.6))*k;P.T.ey=Math.max(-1,Math.min(1,pit*.7))*k;if(this.o.turn!==0&&!this.goal&&Math.abs(yaw)>.5&&!this.lookAt)this.turn(_mpB.copy(me),dt,2.2);}else if(!this.goal&&this.o.turn!==0&&this.home.f&&!(CIN&&CIN.on)&&!this.free)this.turn(this.home.f,dt,1.6);
  P.step(dt);}}
/* the floor under a direction, near height y (floors of buildings too) */
function fpGroundN(d,y){const g=magField().at(d);if(y==null)return Math.max(g,bkFloor(d,g+.6,magNear2(d,g),.6));return Math.max(g,bkFloor(d,y,magNear2(d,y),.5));}
const _mnP=new THREE.Vector3();function magNear2(d,y){return atlNear(_mnP.copy(d).multiplyScalar(MAG_R+y),3,MAG.ST);}
function magActTick(dt,t){const n=MAG.act;for(let i=0;i<n.length;i++){const A=n[i];if(A.tick)A.tick(dt,t,A);/* those out of sight only move on once in a while */const D=camera.position.distanceTo(A.P.g.position);if(D>A.far+12&&!(CIN&&CIN.on)&&(MAG.fr+i)%12){A.P.g.visible=false;if(A.goal){A.skip=(A.skip||0)+dt;}continue;}const e=dt+(A.skip||0);A.skip=0;A.step(Math.min(.12,e),t);}MAG.fr=(MAG.fr||0)+1;}
/* ================= who is where ================= */
/* beside the road that comes in from another place, r metres out */
function magGate(id,from,r,off=0){const[x,z]=magXZ(id,magFrame(from).o),l=Math.hypot(x,z),a=x/l,b=z/l;return[a*r+b*off,b*r-a*off,a,b];}
function magFdir(id,x,z,ax,az){return magP(id,x+ax*.5,z+az*.5).sub(magP(id,x,z)).normalize();}
/* the lanes of the village: two rings and the ways between them */
const MVN=[];{for(let i=0;i<12;i++)MVN.push([Math.sin(i*.5236)*5.25,Math.cos(i*.5236)*5.25,[(i+1)%12,(i+11)%12]]);for(let i=0;i<12;i++)MVN.push([Math.sin(i*.5236)*12.15,Math.cos(i*.5236)*12.15,[12+(i+1)%12,12+(i+11)%12]]);for(const i of[0,1,2,4,5,6,7,8,10,11]){MVN[i][2].push(12+i);MVN[12+i][2].push(i);}}
const MNAMES=['Pabilo','Cerita','Vela','Don Sebo','Lucero','Chispa','Mechero','Candela','Pavesa','Tizon','Llamita','Cirio','Lumbre','Fosforito','Doña Estearina','Yesca'];
const MCHAT=[/* cold */['We\'re fine. Everything is fine. It\'s only dark.','I used to be a birthday candle. Best nine seconds of my life.','Do I look melted to you? Be honest.','I haven\'t slept in a hundred years. Nobody has. It\'s always almost bedtime.','Somebody told a joke once. I laughed so hard I dripped.','Mind the wax. Some of it is my cousin.','They say you\'re the lamplighter. You\'re... taller in the letter.','When my flame went out I heard a little “pff”. I still hear it.','I\'m not cold. I\'m room temperature. The room is cold.','There\'s a hill beside the road to the Library. It snores. We don\'t talk about it.'],
 /* some are lit */['I can feel my wick! I can feel my WICK!','Look at her glow! That\'s going to be me next, isn\'t it?','Warm. I had forgotten the word. Warm.','One more tower! No, don\'t hurry. Hurry a bit.','I saw my shadow today. We hugged.'],
 /* free */['I slept! I SLEPT! It\'s like night, but on the inside!','The sky is blue. On purpose!','I burn at both ends now. Weekends only.','The Snuffer tucks us in. He\'s very gentle for a man with a bell for a head.','Is it bedtime yet? It IS? Wonderful.','Something very long flew over my roof this morning. It barked. I barked back.']];
function*magFolk(){const V=(id,x,z)=>magP(id,x,z);/* Lila by the rocket */{const d=V('villa',.4,-12.4);new MagActor('lila','lila',d,magFdir('villa',.4,-12.4,0,-1),{far:90,see:12});}
  {const d=V('vela',3.5,25.4);new MagActor('ambrosio','ambrosio',d,magFdir('vela',3.5,25.4,-.15,1),{far:70,see:9});}yield;
  {const s=MAG.spots.villa.find(q=>q.k==='zarza'),d=s.p.clone().normalize(),A=new MagActor('zarza','zarza',d,s.f,{y:s.p.length()-MAG_R,far:34,see:5,turn:1,k:1.12});A.act='stir';}yield;
  {const[x,z,a,b]=magGate('flor','villa',14.5,-3.6),d=V('flor',x,z);new MagActor('musgo','musgo',d,magFdir('flor',x,z,a,b),{far:60,see:10,k:1.15});}yield;
  {const s=MAG.spots.tinta.find(q=>q.k==='tinta'),d=s.p.clone().normalize();new MagActor('tinta','tinta',d,s.f,{y:s.p.length()-MAG_R+.02,far:40,see:8,turn:0});}yield;
  {const d=V('hora',3.1,7.4);new MagActor('pendulo','pendulo',d,magFdir('hora',3.1,7.4,0,1),{far:60,see:9});}yield;
  {const s=MAG.spots.astro.find(q=>q.k==='cometa'),d=s.p.clone().normalize();new MagActor('cometa','cometa',d,s.f,{y:s.p.length()-MAG_R,far:44,see:7});}yield;
  /* the candle people */for(let i=0;i<16;i++){const k=i%6,n=(i*7)%24,N=MVN[n],d=V('villa',N[0],N[1]),A=new MagActor('m'+i,'mecha'+k,d,magFdir('villa',N[0],N[1],Math.sin(i),Math.cos(i)),{far:42,see:3.4,k:.92+.05*((i*5)%5),seed:i*2.3,turn:0});A.free=1;A.n=n;A.wait=1+i*.7;A.g=i%4+1;A.nm=MNAMES[i];A.off=[((i*13)%7-3)*.10,((i*17)%7-3)*.10];A.tick=mechaTick;if(i%3===2)yield;}}
/* a villager's day: along the lanes, a word with a neighbour, a sit on a bench */
function mechaTick(dt,t,A){const P=A.P,n=MAG.lit.reduce((a,b)=>a+b,0),want=A.fl??(MAG.veil<.5||n>=A.g?1:0);P.lit=(P.lit||0)+(want-(P.lit||0))*Math.min(1,dt*1.5);if(A.hold||CIN&&CIN.on&&CIN.folk)return;A.wait-=dt;const me=fp?fp.p:null,near=me&&A.d.angleTo(me)*MAG_R<2.4;
  if(near&&!A.goal&&A.act==='idle'&&!A.hi){A.hi=1;A.act='wave';A.actT=1.6;}if(!near)A.hi=0;if(A.actT>0){A.actT-=dt;if(A.actT<=0)A.act='idle';}
  if(A.wait>0||A.goal)return;if(A.seat){/* up again */A.y=null;A.seat.by=null;A.seat=null;A.act='idle';A.wait=.4;return;}
  const r=Math.random();if(r<.18){A.act=P.lit>.5?['cheer','laugh','clap'][Math.floor(Math.random()*3)]:['yawn','shrug','think'][Math.floor(Math.random()*3)];A.actT=2.2;A.wait=2.6;return;}
  const N=MVN[A.n];if(r<.26&&A.n<12){const S=(MAG.spots.villa||[]).filter(s=>s.k==='bench'&&!s.by&&s.p.angleTo(A.d)*MAG_R<4.2)[0];if(S){S.by=A;A.go(S.p,.7,a=>{a.seat=S;a.y=S.p.length()-MAG_R-P.r.m.lh*.42*P.k;a.f.copy(S.f);a.act='sit';a.wait=8+Math.random()*10;});return;}}
  const L=N[2],k=L[Math.floor(Math.random()*L.length)];A.n=k;const M=MVN[k];A.go(magP('villa',M[0]+A.off[0],M[1]+A.off[1]),.55+.25*(P.lit||0)+.1*(A.g%2));A.wait=.6+Math.random()*(Math.random()<.35?5:.8);}
