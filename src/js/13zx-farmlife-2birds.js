/* ---------- hens, the rooster, turkeys and their chicks ---------- (the head: 13zx-farmlife-0brain)
   Their poses are the old ones (CRK.henPose, AN_DO.turkey): an act sets A.mode (step, peck, look, scratch, preen, flap, dust, sit, crow, lay; strut), and says in S.P what comes on top (drink, tuck, crouch, up ...); `extra` adds it.
   hen: forage (two scratches, a step back, then the pecking), a worm (the others come running), drink (a dip, the head up, it runs down), dust, preen, sit, stretch, look, lay (off to the nest in time), roost (at night by the coop, the head in the feathers), bully (the pecking order: S.lead), follow (the rooster), shelter;
   the rooster: crow (at sunrise, and now and then), court (round a hen, one wing down), treat (calls the hens to what he has found);
   turkey: the same table, and strut (the others join in), gobble (all answer); a chick follows a grown one, hides under it at night. */
{
const F=FLF,{rnd,cl,wrap}=F,sin=Math.sin,cos=Math.cos,PI=Math.PI,ss=anS,mix=(a,b,k)=>a+(b-a)*k,_v=new V3(),_w=new V3(),now=()=>performance.now()/1000;
const COOP=/^coop$/,SHADE=/^(pine|apple|banana|cocoa|coop)$/,WATER=/^(mgfount|bgcapy|plwater|ftspring|ftplaza|fttier|ftfall|ftdance|ftwall|bathtub)$/,near=F.nearby;
const tk=A=>A.rec.type==='turkey',chick=A=>tk(A)&&A.p<AN_HATCH,cock=A=>A.kind==='rooster',grown=A=>!chick(A);
/* where its beak meets the ground in front of it, metres */
const beak=A=>tk(A)?(chick(A)?.26*(1+.65*A.p/AN_HATCH):.51*(A.bs_||.8)):.285;
const mouth=(A,v)=>tk(A)?(chick(A)&&A.C?v.copy(LIV.joint(A.C.b,null,'Chick_Head',[0,.30,.20])):v.copy(LIV.joint(A.b,null,'Head',[0,.92,.47]))):v.copy(LIV.joint(A.H.B,A.H.m.matrixWorld,'Head',[0,cock(A)?.605:.545,.25]));
const say=(A,n,r,g,reach)=>{AN.next=Math.min(AN.next,now());if(anVoice(A,n,r,g,reach))A.talk=.55;};
const cluck=(A,k=1)=>tk(A)?(chick(A)?say(A,'an-peep',k,.28,9):say(A,'an-gobble',1.35*k,.34,14)):say(A,'an-peep',.52*k,.26,11);
const md=(A,m)=>{if(A.mode!==m){A.mode=m;A.mt=0;if(m==='scratch'||m==='dust'||m==='crow')A.did=0;}A.tm=99;};
const lead=A=>{let b=null;F.kin(A,8,B=>{if(chick(A)?grown(B):(cock(B)||B.lf.lead>(b?b.lf.lead:A.lf.lead))&&!(b&&cock(b)))b=B;return false;});return b;};
/* walk there first: f(k) → place; returns true when it stands there, null while it's on its way, false = no way */
const get=(A,S,a,f,n=12)=>{if(!a.st){const r=F.seek(A,a,f,n);if(r==='try')return null;if(!r)return false;a.st=1;}if(S.to||S.face!=null){md(A,'step');return null;}if(a.st===1){a.st=2;a.t=0;}return true;};
const rest=(n,T,gap,w,mode)=>({T,gap,w,tick(A,S,a){md(A,mode);return a.t>a.T;}});
const L={
 forage:{T:[16,34],gap:8,w:(A,S)=>F.night?0:(1.6+4*S.need.eat)*(F.wet>.2?.4:1),go(A,S,a){a.m=2+(Math.random()*3|0);a.hay=S.hard;},
  tick(A,S,a,dt){if(a.st==null){const r=F.seek(A,a,k=>near(A,.25,1.7,k<6?1.3:3.1)(),8);if(r==='try'){md(A,'look');return;}a.st=1;}
   if(a.st===1){md(A,'step');S.P.crane=.5;if(S.to)return;a.st=chick(A)||S.hard&&Math.random()<.6?3:2;a.u=0;return;}
   if(a.st===2){/* left, right, and a step back to look what's there */md(A,tk(A)?'scr':'scratch');a.u+=dt;if(tk(A))S.P.scr=1;if(a.u>1.55){a.st=2.5;a.u=0;}return;}
   if(a.st===2.5){md(A,'step');a.u+=dt;S.bk=a.u<.45?(tk(A)?.34:.20):0;if(a.u>.55){S.bk=0;a.st=3;a.u=0;}return;}
   if(a.st===3){a.st=4;a.u=0;a.q=0;a.T1=rnd(2,3.4);const wm=!S.hard&&!chick(A)&&Math.random()<.14;a.b=F.bit(wm?'worm':'grain',F.spot(A,rnd(-.02,.02),0,beak(A),_v),_w.copy(_v),tk(A)&&!chick(A)?1.5:1);a.wm=wm;if(wm)F.kin(A,2.6,B=>{if(!B.lf.act||/look|forage|follow|wander/.test(B.lf.act.n))if(Math.random()<.7)F.start(B,'steal',{B:A});return false;});}
   if(a.st===4){md(A,'peck');a.u+=dt;S.need.eat=Math.max(0,S.need.eat-dt*.05);if((a.pk=(a.pk||0)-dt)<0&&a.u>.3){a.pk=.42;if(a.b)a.b.left=Math.max(.1,1-a.u/a.T1);if(A.far<9)F.crumb(F.spot(A,0,.01,beak(A),_v),_w.copy(_v),S.hard?0xf0c850:0x8a6a3a,1,{s:.45,up:.5,out:.35});}
    if(a.wm){/* it pulls the worm out, up with the head, gulp */if(a.u>.9&&a.b){F.gone(a.b);a.b=null;S.wm=1;}if(a.u>1.6)S.P.gulp=1;if(a.u>2.5){S.wm=0;return true;}if(a.u>.9)md(A,'look');return;}
    if(a.u>a.T1){F.gone(a.b);a.b=null;if(--a.m<=0||a.t>a.T)return true;a.k=0;a.st=null;}}},
  end(A,S,a){F.gone(a.b);a.b=null;S.bk=0;S.wm=0;}},
 steal:{T:[2,3],tick(A,S,a){if(!a.st){const r=F.seek(A,a,()=>{const[x,z]=F.back(A,F.spot(a.B,rnd(-.3,.3),0,beak(a.B)+.32,_v));return[x,z,{run:1,near:1,r:.12}];},4);if(r==='try')return;if(!r)return true;a.st=1;}md(A,S.to?'step':'look');S.P.wings=S.to?.5:0;return!S.to&&a.t>1.2;}},
 look:{T:[1.4,3],gap:5,w:()=>1.1,tick(A,S,a){md(A,'look');S.P.crane=1;return a.t>a.T;}},
 preen:rest('preen',[3,6],22,(A)=>chick(A)?0:.9,'preen'),
 flap:{T:[1.4,1.8],gap:26,w:(A,S)=>S.soak>.5&&F.wet<.05?14:chick(A)?1.3:.45,go(A,S){if(S.soak>.4&&A.far<10)for(let i=0;i<4;i++)F.crumb(F.spot(A,rnd(-.1,.1),.35,rnd(-.1,.1),_v),_w.copy(_v),0xc8ecf8,2,{out:1.3});S.soak=0;},tick(A,S,a){md(A,'flap');if(chick(A)&&a.t<1)S.hopv=1;return a.t>a.T;}},
 stretch:{T:[2,2.8],gap:45,w:A=>chick(A)?0:.45,go(A,S,a){a.d=a.d||(Math.random()<.5?1:-1);},tick(A,S,a){md(A,'look');S.P.str=a.d*sin(cl(a.t/a.T,0,1)*PI);return a.t>a.T;}},
 dust:{T:[7,13],gap:70,w:(A,S)=>chick(A)||F.wet>.05||F.cold||F.night||S.hard?0:F.hot?1.6:.7,tick(A,S,a,dt){md(A,'dust');S.P.dust=1;if((a.q=(a.q||0)-dt)<0&&A.far<14&&a.t>.8){a.q=.3;F.crumb(F.spot(A,rnd(-.14,.14),.06,rnd(-.12,.1),_v),_w.copy(_v),0xc8a878,2,{s:1.3,up:.9,out:.8});}return a.t>a.T;},end(A,S){S.last.flap=-99;}},
 sit:{T:[9,20],gap:45,w:(A,S)=>.5+S.need.tired*1.3+(F.hot?.6:0)+(F.wet>.2?2:0),tick(A,S,a){md(A,'sit');S.P.sit=1;S.need.tired=Math.max(0,S.need.tired-.0006);return a.t>a.T;}},
 roost:{T:[40,80],gap:1,w:()=>F.night?14:0,go(A,S,a){const C=F.things(A,COOP);a.o=C[0]||null;a.M=chick(A)?F.kin(A,5,grown):null;if(A.far>30){a.st=2;}},
  tick(A,S,a){if(a.st!==2){const r=get(A,S,a,()=>{if(a.M&&a.M.wp){const[x,z]=F.back(A,a.M.wp),g=rnd(0,6.28);return[x+sin(g)*.34,z+cos(g)*.34,{near:1}];}if(a.o){const g=rnd(0,6.28),l=a.o.r+rnd(.15,.5);return[a.o.x+sin(g)*l,a.o.z+cos(g)*l];}const B=F.kin(A,4);if(B&&B.wp){const[x,z]=F.back(A,B.wp),g=rnd(0,6.28),l=tk(A)?.7:.38;return[x+sin(g)*l,z+cos(g)*l];}return near(A,.1,.6,3)();},8);if(r===null)return;a.st=2;}
   md(A,'sit');S.P.sit=1;S.P.tuck=a.t>5+S.sd*5?1:0;return!F.night;},end(A,S){S.need.tired=0;S.last.flap=-99;}},
 drink:{T:[6,10],gap:40,w:(A,S)=>S.need.drink>.4?S.need.drink*3:0,go(A,S,a){a.w=F.things(A,WATER)[0]||null;if(!a.w&&S.sh&&!S.sh.p&&now()-S.sh.t<60)return false;},
  tick(A,S,a,dt){const r=get(A,S,a,()=>{if(a.w){const g=rnd(0,6.28),l=a.w.r+beak(A)*.6;return[a.w.x+sin(g)*l,a.w.z+cos(g)*l,{h:g+PI,nose:1}];}const p=F.shore(A,beak(A)*.85);return p&&[p.x,p.z,{h:p.h}];},a.w?10:3);if(r===null)return;if(!r){S.need.drink*=.6;return true;}
   /* a dip, then the head goes up and it runs down */md(A,'sip');const u=a.t%2.1;S.P.dip=u<.8?1:0;S.P.gulp=u>.95&&u<1.9?1:0;S.need.drink=Math.max(0,S.need.drink-dt*.18);if(u<dt*1.5&&A.far<9)F.crumb(F.spot(A,0,.03,beak(A),_v),_w.copy(_v),0xbfe8f8,2,{s:.6,up:.3});return a.t>a.T;}},
 follow:{T:[1,2],gap:7,w:(A,S)=>{const B=lead(A);return B&&B.wp&&B.wp.distanceTo(A.wp)>(chick(A)?.9:1.9)?(chick(A)?3.5:1.8):0;},go(A,S,a){a.B=lead(A);return!!a.B;},tick(A,S,a){if(!a.B.wp)return true;const far=a.B.wp.distanceTo(A.wp);const r=get(A,S,a,()=>{const[x,z]=F.back(A,a.B.wp),g=rnd(0,6.28),l=chick(A)?rnd(.35,.6):rnd(.5,1.1);let X=x+sin(g)*l,Z=z+cos(g)*l;const q=Math.hypot(X,Z);if(q>S.rm){X*=S.rm*.96/q;Z*=S.rm*.96/q;}return[X,Z,{run:chick(A)&&far>1.4}];},14);return r!==null;}},
 bully:{T:[2,3],gap:35,w:(A,S)=>grown(A)&&!F.night&&F.kin(A,1.1,weaker(A))?.8:0,go(A,S,a){a.B=F.kin(A,1.1,weaker(A));return!!a.B;},tick(A,S,a){const B=a.B;if(!a.st){const r=F.seek(A,a,()=>{const[x,z]=F.back(A,B.wp);return[x,z,{run:1,near:1,r:.34}];},2);if(r==='try')return;if(!r)return true;a.st=1;}if(S.to){md(A,'step');S.P.wings=.3;return a.t>3;}if(!a.v){a.v=1;a.t=0;S.face=Math.atan2(F.back(A,B.wp)[0]-A.x,F.back(A,B.wp)[1]-A.z);cluck(A,.9);if(B.lf.on)F.start(B,'flee',{from:A.wp.clone(),soft:1});}md(A,'peck');return a.t>.9;}},
 shelter:{T:[12,26],gap:14,w:(A,S)=>(F.wet>.2?12:F.hot?.7:0)*(F.things(A,SHADE).length?1:.0),go(A,S,a){const T=F.things(A,SHADE);a.o=T[Math.random()*T.length|0];},tick(A,S,a){const r=get(A,S,a,()=>{const g=rnd(0,6.28),l=a.o.r+rnd(.2,.6);return[a.o.x+sin(g)*l,a.o.z+cos(g)*l,{run:F.wet>.2}];});if(r===null)return;if(!r)return true;S.soak=0;md(A,a.t<3?'look':'sit');S.P.sit=a.t<3?0:1;return a.t>a.T;}},
 wander:{T:[1,2],gap:10,w:()=>F.night?0:1,tick(A,S,a){const r=get(A,S,a,near(A,.6,2.4,2.2));if(r===null&&a.st)S.P.crane=.4;return r!==null;}},
 curious:{T:[4,8],gap:26,w:(A,S)=>S.dist<4&&S.dist>1.1&&LIV.you.still>2&&!F.night&&F.wet<.2?(S.tame>.25||S.sd>.6?1.8:.2):0,tick(A,S,a){const Y=LIV.you;if(!Y.on||Y.loud>.5)return true;const r=get(A,S,a,()=>{const[x,z]=F.back(A,Y.p),g=Math.atan2(A.x-x,A.z-z)+rnd(-.7,.7),l=rnd(.6,.85);return[x+sin(g)*l,z+cos(g)*l,{h:g+PI,near:1}];},8);if(r===null)return;if(!r)return true;md(A,'look');S.P.crane=1;S.P.tilt=sin(a.t*1.3)>0?1:-1;S.tame=Math.min(1,S.tame+.0005);return a.t>a.T;}},
 /* ---- the rooster ---- */
 crow:{T:[3,3.1],gap:40,w:A=>cock(A)&&!F.night?(now()-F.dawn<25&&F.dawn?30:.5):0,go(A,S){if(F.dawn&&now()-F.dawn<25)S.last.crow=-99;},tick(A,S,a){md(A,'crow');return a.t>a.T;}},
 court:{T:[4,6],gap:40,w:A=>cock(A)&&!F.night&&F.kin(A,2.4,B=>!cock(B))?1.1:0,go(A,S,a){a.B=F.kin(A,2.4,B=>!cock(B));a.d=Math.random()<.5?1:-1;return!!a.B;},tick(A,S,a){if(!a.B.wp)return true;const[x,z]=F.back(A,a.B.wp),g0=Math.atan2(A.x-x,A.z-z);if(!S.to&&F.bud>0){F.bud--;a.k++;const g=g0+a.d*.8,l=.46;if(!F.go(A,x+sin(g)*l,z+cos(g)*l,{near:1,sp:1.5}))a.d*=-1;if(a.k>9)return true;}md(A,'step');S.P.wing1=a.d;return a.t>a.T;}},
 treat:{T:[5,7],gap:60,w:A=>cock(A)&&!F.night&&F.kin(A,3.4,B=>!cock(B))?.6:0,go(A,S,a){a.b=F.bit('grain',F.spot(A,0,0,beak(A),_v),_w.copy(_v),1.3);},tick(A,S,a,dt){md(A,a.t%1.4<1?'peck':'look');if((a.q=(a.q||0)-dt)<0){a.q=1.7;cluck(A,1.3);if(!a.c){a.c=1;F.kin(A,3.4,B=>{if(!cock(B)&&B.lf.act?.n!=='lay')F.start(B,'steal',{B:A});return false;});}}if(a.b)a.b.left=Math.max(.15,1-a.t/a.T);return a.t>a.T;},end(A,S,a){F.gone(a.b);a.b=null;}},
 /* in time for the egg: 4.5 s before it comes she sits on it */
 lay:{lock:1,T:[60,60],tick(A,S,a){const r=get(A,S,a,()=>[A.nx,A.nz,{near:1,sure:1,sp:2.4,r:.04}]);if(r===null)return A.p<.5;if(a.st===2){a.st=3;S.face=.6;}md(A,A.p>.90?'lay':'sit');return A.p>=1||A.p<.5;}},
 /* ---- turkeys ---- */
 strut:{T:[6,11],gap:24,w:(A,S)=>tk(A)&&grown(A)&&!F.night&&F.wet<.3?(F.kin(A,3.2,grown)?1.9:.6):0,go(A,S,a){a.B=F.kin(A,3.2,grown);if(a.B&&!a.ans&&(!a.B.lf.act||/look|sit|wander|preen/.test(a.B.lf.act.n))&&Math.random()<.7)F.start(a.B,'strut',{ans:1});},tick(A,S,a){md(A,'strut');if(!S.to&&a.B&&a.B.wp&&F.bud>0&&(a.w=(a.w||0)-1)<0){a.w=50;F.bud--;const[x,z]=F.back(A,a.B.wp),g=Math.atan2(A.x-x,A.z-z)+(S.sd>.5?.55:-.55),l=.95;if(!F.go(A,x+sin(g)*l,z+cos(g)*l,{sp:.42,near:1}))S.face=Math.atan2(x-A.x,z-A.z);}return a.t>a.T;}},
 gobble:{T:[1.7,2.1],gap:38,w:A=>tk(A)&&grown(A)&&!F.night?.6:0,tick(A,S,a){md(A,'look');if(!a.v&&a.t>.15){a.v=1;A.talk=1.5;if(!a.ans)anVoice(A,'an-gobble',1.35-.35*anS(AN_HATCH,1,A.p),.42,16);if(!a.ans)F.kin(A,7,B=>{if(grown(B)&&!B.lf.P.sit)setTimeout(()=>{if(B.lf&&B.lf.on&&B.g.parent&&B.lf.act?.n!=='flee')F.start(B,'gobble',{ans:1});},rnd(150,700));return false;});}return a.t>a.T;}},
 /* ---- because of you ---- */
 hand:{T:[30,60],tick(A,S,a,dt){const Y=LIV.you,ok=Y.on&&Y.hand&&F.LIKE[A.rec.type].includes(Y.hand)&&S.dist<7&&Y.loud<.6;if(!ok){a.no=(a.no||0)+dt;md(A,'look');return a.no>1;}a.no=0;LIV.palm(_v);const[px,pz]=F.back(A,_v),d=Math.hypot(px-A.x,pz-A.z),m=beak(A)*.95;
   /* what fell down in front of it: it pecks that first */if(a.eat>0){a.eat-=dt;md(A,'peck');if(a.b)a.b.left=Math.max(.1,a.eat/1.8);if(a.eat<=0){F.gone(a.b);a.b=null;}return;}
   if((a.w=(a.w||0)-dt)<0){a.w=.4;if(d-m>.16&&F.bud>0){F.bud--;const g=Math.atan2(A.x-px,A.z-pz)+rnd(-.2,.2)*(a.f||0);if(!F.go(A,px+sin(g)*m,pz+cos(g)*m,{near:1,run:d>1.6,r:.05}))a.f=(a.f||0)+1;}}
   if(S.to){md(A,'step');return a.f>12;}const h=Math.atan2(px-A.x,pz-A.z);if(Math.abs(wrap(h-A.h))>.15)S.face=h;md(A,'look');S.P.up=1;/* it can't wait: a flutter */if((a.j=(a.j??1.5)-dt)<0){a.j=rnd(1.6,3.5);S.hopv=1;cluck(A,1.2);}S.tame=Math.min(1,S.tame+dt*.01);if(S.full>4){S.fullT=now();return true;}return a.t>a.T||a.f>12;},end(A,S,a){F.gone(a.b);a.b=null;}},
 flee:{T:[3,5],tick(A,S,a){if(!a.st){if(!a.v){a.v=1;S.hopv=a.soft?.5:1;if(!a.soft)cluck(A,1.5);}md(A,'step');S.P.wings=a.soft?.3:1;const r=F.fleeTo(A,a,a.soft?.9:2.2);if(r==='try')return;a.st=1;a.u=0;return;}if(S.to){md(A,'step');S.P.wings=a.soft?.35:1;return;}a.u+=.033;md(A,'look');S.P.crane=1;if(!a.o){a.o=1;const[x,z]=F.back(A,a.from);S.face=Math.atan2(x-A.x,z-A.z);}return a.u>(a.soft?.6:1.8);}}};
function weaker(A){return B=>grown(B)&&!cock(B)&&B.lf.lead<A.lf.lead&&B.lf.v<.05&&(!B.lf.act||/forage|look|wander|follow/.test(B.lf.act.n));}
F.ACT.hen=L;F.ACT.turkey=L;
/* ---- what comes on top of the old pose ---- */
const EX=['dip','gulp','tuck','up','crane','tilt','wings','wing1','str','sit','scr','dust'],SP={dip:9,gulp:6,tuck:1.6,up:4,crane:5,tilt:7,wings:8,wing1:5,str:6,sit:2.6,scr:9,dust:3};
const prep=(A,dt)=>{const S=A.lf;if(!S.e){S.e={};S.soak=0;S.off=()=>{A.nk=A.wg=null;A.shut=A.dipk=0;S.e={};S.bk=0;if(S.worm)S.worm.visible=false;A.tm=0;A.to=null;A.mode='look';};}
 S.soak=cl(S.soak+(F.wet>.2?dt*F.wet*.1:-dt*.02),0,1);if(S.fullT&&now()-S.fullT>40){S.full=0;S.fullT=0;}
 if(LIV.you.on&&S.dist<(tk(A)?6:5)&&LIV.you.hand&&!S.fullT&&!(S.mad>performance.now()/1000)&&!(S.act&&/hand|flee|lay/.test(S.act.n))&&!S.P.tuck&&LIV.you.loud<.5&&F.LIKE[A.rec.type].includes(LIV.you.hand)&&(S.hd=(S.hd??rnd(.1,1))-dt)<0){S.hd=rnd(.5,1.6);if(S.dist<2.5||S.tame>.1||S.sd>.25)F.start(A,'hand');}
 if(!tk(A)&&!cock(A)&&A.rec.t0&&A.p>.76&&A.p<1&&S.act?.n!=='lay'&&S.act?.n!=='flee')F.start(A,'lay');
 F.think(A,dt);if(!S.act)md(A,S.v>.03?'step':'look');A.tm=99;A.mt+=0;S.quick=S.act&&/flee|steal/.test(S.act.n)?1.7:1;F.walk(A,dt);const e=S.e;for(const k of EX){const v=S.P[k]||0,c=e[k]||0;if(v===c){e[k]=v;continue;}e[k]=Math.abs(v-c)<1e-4?v:c+(v-c)*(1-Math.exp(-dt*SP[k]));}
 if(S.hopv>0){S.hopv-=dt*2.4;}const hp=S.hopv>0?sin((1-S.hopv)*PI):0;S.hop=hp*(tk(A)?.16:.13);S.hw=(S.hw||0)+((hp>0?1:0)-(S.hw||0))*Math.min(1,dt*12);
 /* it looks at you now and then: one eye, then the other */
 const Y=LIV.you;let w=0;if(Y.on&&S.see>.05&&A.far<8&&!S.P.tuck){S.att=(S.att??0)-dt;if(S.att<-rnd(4,11))S.att=rnd(1.5,4);const on=S.act&&/hand|curious|flee/.test(S.act.n)&&!S.to;if((S.att>0||on)&&/look|sit|step/.test(A.mode)){const[x,z]=F.back(A,Y.p);S.ya=cl(wrap(Math.atan2(x-A.x,z-A.z)-A.h),-1.5,1.5);w=1;}}S.wa=(S.wa||0)+(w-(S.wa||0))*(1-Math.exp(-dt*10));S.yy=(S.yy||0)+((S.ya||0)-(S.yy||0))*(1-Math.exp(-dt*14));return S;};
/* ---- hens ---- */
const CROW=[[.35,.75,.36],[.75,.6,.28],[1.05,.8,.25],[1.30,.8,.3],[1.65,1,1.0]];
const h0=CRK.henPose;CRK.henPose=function(A,B,p,dt){if(!A.rec||!F.wild(A))return h0(A,B,p,dt);A.p=p;const S=prep(A,dt),e=S.e,T=A.T,fl=Math.max(e.wings,S.hw),bt=sin(T*46);A.ly=S.wa>.5?S.yy*.9:A.ly;
 const nk=A.nk||(A.nk=[0,0,0,0,0]),wg=A.wg||(A.wg=[0,0]),ts=S.sd>.5?1:-1,q=e.tuck,rn=S.rk*.8;
 nk[0]=ts*.060*q;nk[1]=-.03*e.dip+.045*e.gulp+.030*e.crane-.115*q+.055*e.up-.035*rn+.02*e.str*ts;nk[2]=-.02*e.gulp-.135*q+.035*e.up+.055*rn+.03*Math.abs(e.str);nk[3]=-.72*e.gulp+.80*q-.25*e.up+.10*rn-(e.gulp>.3?.08*sin(T*16):0);nk[4]=ts*1.95*q+(S.wa*(A.mode==='look'?.0:S.yy*.8));
 for(const i of[0,1]){const s=i?-1:1;wg[i]=fl*(.95+.55*bt)+(e.wing1*s>0?Math.abs(e.wing1)*(.62+.06*sin(T*30)):0)+(e.str*s>0?Math.abs(e.str)*1.25:0)+(F.hot&&A.mode==='look'?.12:0);}
 if(A.mode==='crow'){/* three claps, then cock (.35) a (.75) doodle (1.05, 1.3) doooo (1.65): every syllable throws the head up again, the last one shakes and sinks */const m=A.mt;if(m<.55){const c=Math.max(0,sin(m*17));wg[0]+=1.3*c;wg[1]+=1.3*c;nk[1]+=.02*c;}let u=0;for(const[t,k,l]of CROW){const d=m-t;if(d>0&&d<l)u=Math.max(u,k*ss(0,.07,d)*(1-ss(.10,l,d)));}const hd=ss(1.7,1.85,m)*(1-ss(2.4,2.7,m)),low=m>.45&&m<2.6?1-u:0;nk[1]+=.045*u-.055*low+.006*hd*sin(T*44);nk[2]+=.055*low;nk[3]+=.75*low-.12*u+.07*hd*sin(T*38);nk[4]+=.05*hd*sin(T*31);for(const i of[0,1])wg[i]+=.26*u+.05*hd*sin(T*40);}
 A.shut=Math.max(0,ss(.6,1,q));A.dipk=e.dip;h0(A,B,p,dt);
 /* the worm in her beak */if(S.wm&&!S.worm){S.worm=F.mesh('worm');A.H.g.add(S.worm);}if(S.worm){S.worm.visible=!!S.wm;if(S.wm){mouth(A,_v);A.H.g.worldToLocal(_v);S.worm.position.copy(_v).y-=.05;S.worm.rotation.z=.6*sin(T*14);}}};
F.POSE.hen={cry(A){cluck(A,1.6);},mouth,feed};
/* ---- turkeys ---- the old pose, then what's new on its bones */
const t0=AN_DO.turkey;AN_DO.turkey=function(A,p,dt){if(!F.wild(A)){if(A.bs_)A.bs_=0;return t0(A,p,dt);}A.p=p;const S=prep(A,dt),e=S.e;A.vo=99;const m=A.mode;if(m==='sip'||m==='scr'||m==='dust'||m==='sit'||m==='preen')A.mode='idle';if(A.mode==='flap'&&!A.ck)A.mode='idle';if(S.wa>.5)A.ly=S.yy;t0(A,p,dt);A.mode=m;F.seat(A);const T=A.T,fl=Math.max(e.wings,S.hw,m==='flap'?1:0),bt=sin(T*34);
 if(A.ck){const b=A.C.b;A.bs_=0;const si=e.sit;b.Chick_Body.position.y-=.055*si+.035*e.dip;b.Chick_Body.rotation.x+=.62*e.dip+S.rk*.2;b.Chick_Head.rotation.x+=.5*e.dip-.7*e.gulp-.45*e.up+.35*e.tuck;b.Chick_Head.rotation.y+=S.wa*S.yy*.7+.9*e.tuck;b.Chick_Head.position.y-=.03*e.tuck;if(fl>.02)for(const[n,d]of[['Chick_WingL',1],['Chick_WingR',-1]])b[n].rotation.z=d*(.05+fl*(.7+.6*bt));if(si>.02)for(const n of['Chick_LegL','Chick_LegR'])b[n].position.y=Math.max(b[n].p0.y-.02,b[n].position.y);return;}
 const b=A.b,s=A.B.g.scale.y;A.bs_=s;const si=Math.max(e.sit,e.dust*.95),pr=S.pr=(S.pr||0)+((m==='preen'?1:0)-(S.pr||0))*(1-Math.exp(-dt*4)),ps=S.sd>.5?1:-1,q=e.tuck,jt=pr*sin(T*17),kk=e.scr*sin(T*7),rn=S.rk,dn=e.dip,gu=e.gulp,du=e.dust;
 b.Body.position.y-=.245*si+.02*dn;b.Body.rotation.x+=.36*dn+e.scr*.22+rn*.14-e.up*.06;b.Body.rotation.z+=du*.28*sin(T*2.4)+e.scr*.08*sin(T*3.5)+rn*.09*sin(A.ph*PI*2);b.Body.rotation.y+=pr*ps*.10+e.str*.08;
 const H=b.Head;H.position.x+=pr*ps*.20+q*ps*.17;H.position.y+=-.58*dn+.05*gu+.05*e.crane+.04*e.up-.30*pr-.02*jt-.30*q-.06*rn-e.scr*.02;H.position.z+=.12*dn-.02*gu-.22*pr-.30*q+.09*rn+.04*e.up;H.rotation.x+=.72*dn-.75*gu-.20*e.up+.55*pr+.60*q+(gu>.3?.08*sin(T*15):0);H.rotation.y+=ps*(1.95*pr+.10*jt+2.1*q)+(S.wa*S.yy*(m==='look'?.0:.8));H.rotation.z+=e.tilt*.22;anNeck(A,.02);
 for(const[n,d]of[['WingL',1],['WingR',-1]]){const w=b[n];w.rotation.z+=d*(fl*(.95+.65*bt)+du*(.34+.28*Math.max(0,sin(T*10+(d>0?0:1.9))))+(e.str*d>0?Math.abs(e.str)*1.1:0)+(pr&&d===ps?.30*pr:0)+si*.06);w.rotation.x+=-fl*.2;}
 /* legs: folded under it, kicking the ground away, one stretched back */
 for(const[n,d]of[['LegL',1],['LegR',-1]]){const L=b[n],K=b[n+'k'];if(si>.01){L.position.y=mix(L.position.y,L.p0.y+.012,si);L.position.z=mix(L.position.z,L.p0.z+.05,si);K.position.y=mix(K.position.y,K.p0.y-.11,si);K.position.z=mix(K.position.z,K.p0.z-.09,si);}
  if(e.scr>.02){const k=kk*d>0?Math.abs(kk):0;L.position.y+=.06*k;L.position.z-=.10*k;L.rotation.x+=.7*k;if(k>.9&&A.far<12&&Math.random()<.3)F.crumb(F.spot(A,d*.09*s,.03,-.08,_v),_w.copy(_v),0x8a6a3a,1,{up:.5});}
  const st=e.str*d>0?Math.abs(e.str):0;if(st){L.position.y+=.05*st;L.position.z-=.20*st;L.rotation.x+=.9*st;K.position.z-=.10*st;}}
 const c=Math.max(ss(.6,1,q),du*.6*(sin(T*.9)>-.2?1:.3),e.sit*(sin(T*.4+S.sd*6)>.2?.85:0)*(S.wa>.4?0:1));if(c>.05)for(const n of['LidL','LidR'])b[n].scale.set(1,Math.max(b[n].scale.y,c),1);};
F.POSE.turkey={cry(A){cluck(A,1.25);if(!A.ck)A.talk=1.5;},mouth,feed};
function feed(A,h){const S=A.lf,a=S.act;if(S.e.tuck>.3||a&&(a.n==='flee'||a.n==='lay')||a&&a.eat>0||S.full>4)return false;if(!a||a.n!=='hand')F.start(A,'hand');const x=S.act;S.tame=Math.min(1,S.tame+.16);S.full=(S.full||0)+1;S.need.eat=Math.max(0,S.need.eat-.2);mouth(A,_v);const low=LIV.palm(_w).distanceTo(_v)<.42;
 if(low){/* out of the hand itself */S.P.dip=.25;S.hopv=.4;F.crumb(LIV.palm(_v),_w.copy(_v),0xf0c850,3,{s:.6});x.eat=.9;}else{/* the hand's too high up: it lets it fall */F.crumb(LIV.palm(_v),_w.copy(_v),0xf0c850,5,{s:.6,T:.6,up:.1,out:.25});x.eat=2.2;x.b=F.bit('grain',F.spot(A,0,0,beak(A),_v),_w.copy(_v),1.4);}S.to=null;return true;}
}
