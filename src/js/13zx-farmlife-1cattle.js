/* ---------- the cattle: cows, bulls, calves ---------- (the head: 13zx-farmlife-0brain; the model and its bones: 12v6)
   ACT.cattle: graze (tongue round a tuft, a tug, chewing; hay from a bale), cud, lie (chews, sleeps at night; front knees first, up again hind legs first), drink, look, lick (its flank), scratch (hind hoof at the neck), stretch, shake, rub (at a tree), call (and somebody answers), groom (a neighbour's neck), follow (the leader of the herd), shelter (rain, heat: a tree), curious (comes to you), play (calves), paw (bulls), hand (eats out of your hand), flee.
   An act only says what it wants (S.P: gz head down, lie, sleep, lick ±1, scr ±1, look, call, tg tongue ...); POSE.cattle eases to it, so everything goes over into everything. S.mo 1 .. 0 = how much hangs out of its mouth, S.chew how long it still chews. */
{
const F=FLF,{rnd,cl,wrap}=F,sin=Math.sin,cos=Math.cos,PI=Math.PI,ss=anS,mix=(a,b,k)=>a+(b-a)*k,_v=new V3(),_w=new V3();
const MZ={cow:1.02,bull:1.10},TREE=/^(pine|apple|banana|cocoa|scarecrow)$/,WATER=/^(mgfount|bgcapy|plwater|ftspring|ftplaza|fttier|ftfall|ftdance|ftwall|bathtub)$/;
F.LIKE={cow:['fwheat','fcorn','fapple','fcarrot','flettuce','fpumpkin','fbanana'],turkey:['fwheat','fcorn','frice','fbeans','fstraw','flettuce','ftomato'],chicken:['fwheat','fcorn','frice','fbeans','fstraw','flettuce','ftomato']};F.LIKE.bull=F.LIKE.cow;
const green=S=>!S.hard,dir=(A,x,z)=>Math.atan2(x-A.x,z-A.z),near=(A,l0,l1,sp)=>()=>{const a=A.h+rnd(-sp,sp),l=rnd(l0,l1);return[A.x+sin(a)*l,A.z+cos(a)*l];};F.nearby=near;
const lead=A=>{let b=A;F.kin(A,9,B=>{if(B.lf.lead>b.lf.lead)b=B;return false;});return b;};F.leadOf=lead;
/* food at its mouth: bit by bit less */
const mz=A=>MZ[A.rec.type]*A.s,gzm=A=>(A.rec.type==='bull'?.96:.87)*A.s;/* head up, head down */
const serve=(A,a,k)=>{a.b=F.bit(k,F.spot(A,(Math.random()-.5)*.1*A.s,-.01,gzm(A)+.03,_v),_w.copy(_v),k==='tuft'?.9+.4*Math.random():1.1);if(a.b)a.b.m.scale.setScalar(.001);};
const bite=(A,a,S)=>{const k=a.hay?'straw':'green';S.mo=1;S.mk=k;S.chew=Math.max(S.chew||0,2.5);if(a.b)a.b.left=Math.max(.16,a.b.left-.3);S.need.eat=Math.max(0,S.need.eat-.16);if(A.far<16)F.crumb(F.mouthOf(A,_v),_w.copy(_v),a.hay?0xe8c468:0x86c24c,a.hay?4:3);if(A.far<5&&Math.random()<.5)busIn('npc',()=>sample('kn-footstep-grass-00'+(Math.random()*4|0),{rate:1.5+Math.random()*.4,g:.05}));};
F.mouthOf=(A,v)=>v.copy(LIV.joint(A.b,null,'Head',A.rec.type==='bull'?[0,.93,1.12]:[0,.98,1.03]));
const L=F.ACT.cattle={
 graze:{T:[14,32],gap:22,w:(A,S)=>(F.night?.3:1)*(.6+5*S.need.eat)*(F.wet>.3?.4:1),
  go(A,S,a){a.hay=!green(S);a.st=0;a.m=2+(Math.random()*3|0);if(a.hay||Math.random()<.35){const H=F.things(A,/^hay$/);if(H.length){a.bale=H[Math.random()*H.length|0];a.hay=1;}}},
  tick(A,S,a,dt){const P=S.P;
   if(a.st===0){const r=F.seek(A,a,k=>{if(a.bale){const g=rnd(0,6.28),l=a.bale.r+MZ[A.rec.type]*A.s*.86;return[a.bale.x+sin(g)*l,a.bale.z+cos(g)*l,{h:g+PI,nose:1}];}return near(A,.7,2.6,k<8?1.2:3.1)();});if(r==='try')return;if(!r&&a.bale)return true;a.st=1;return;}
   if(a.st===1){P.gz=S.to?.12:0;if(S.to||S.face!=null)return;a.st=2;a.c=0;a.q=0;a.up=a.bale?.45:1;a.T1=rnd(1.9,2.6);serve(A,a,a.hay?'hay':'tuft');}
   if(a.st===2){P.gz=a.up;if((S.e.gz||0)<a.up*.86)return;a.c+=dt/a.T1;const u=a.c;P.tg=u<.42?sin(u/.42*PI*.92):0;P.tgs=a.q%2?1:-1;P.tug=u>.36&&u<.62?sin((u-.36)/.26*PI)*(a.q%2?1:-1):0;if(u>.42&&!a.bt){a.bt=1;bite(A,a,S);}
    P.gz=a.up*(u>.62&&u<.97?.70:1);if(u>=1){a.c=0;a.bt=0;a.q++;a.T1=rnd(1.9,3.1);if(a.q>=3){a.q=0;F.gone(a.b);a.b=null;if(--a.m<=0||a.t>a.T){a.st=3;a.t3=a.t+rnd(3,6);S.chew=rnd(4,8);return;}
      /* on to the next one, the head stays low */if(!a.bale){let k=0,ok=false;while(k++<3&&!ok&&F.bud>0){F.bud--;const g=A.h+rnd(-.7,.7),l=rnd(.25,.6)*A.s;ok=F.go(A,A.x+sin(g)*l,A.z+cos(g)*l,{sp:.6});}a.st=4;}else serve(A,a,'hay');}}return;}
   if(a.st===4){P.gz=.86;P.tg=0;P.tug=0;if(!S.to&&S.v<.05){a.st=2;a.c=0;serve(A,a,a.hay?'hay':'tuft');}return;}
   P.gz=0;P.tg=P.tug=0;P.look=a.lk??(a.lk=rnd(-.7,.7));return a.t>a.t3;},
  end(A,S,a){F.gone(a.b);a.b=null;}},
 cud:{T:[8,18],gap:10,w:(A,S)=>1.2+(1-S.need.eat),tick(A,S,a){S.chew=.5;const c=a.t%7;if(c>6.1)S.chew=0;/* it swallows, the next one comes up */S.P.gulp=c>6.2?sin((c-6.2)/.8*PI):0;S.P.look=.35*sin(a.t*.23+a.T);return a.t>a.T;}},
 lie:{T:[24,55],gap:60,w:(A,S)=>S.need.tired*2.4+(F.night?9:0)+(F.hot?.8:0)-(F.wet>.3?1:0),go(A,S,a){a.sl=rnd(5,14);a.sd=Math.random()<.5?1:-1;a.fl=Math.random()<.55;S.lieS=a.sd;const h=dir(A,0,0);if(A.far>40)S.lieK=1;return F.wet<.8;},
  tick(A,S,a){const P=S.P;P.lie=1;if(S.lieK<.98)return;const deep=F.night&&a.t>a.sl;P.sleep=deep?1:0;P.flank=deep&&a.fl?a.sd:0;P.look=deep?0:.6*sin(a.t*.11+a.T);if(!deep){const c=a.t%8;S.chew=c<6.8?.5:0;P.gulp=c>7?sin((c-7)*PI):0;}else S.chew=0;return F.night?false:a.t>a.T;},
  end(A,S){S.need.tired=0;S.idle=2.8;S.want='stretch';}},
 stretch:{T:[2.6,3.2],gap:60,w:(A,S)=>S.want==='stretch'?30:.15,go(A,S){S.want=0;},tick(A,S,a){S.P.stretch=sin(cl(a.t/a.T,0,1)*PI);return a.t>a.T;}},
 look:{T:[3,6],gap:9,w:()=>1,go(A,S,a){a.d=a.d||(Math.random()<.5?1:-1);},tick(A,S,a){const u=a.t/a.T;S.P.look=(u<.45?a.d:-a.d*.8)*(.55+.3*S.sd);S.P.alert=1;return u>1;}},
 lick:{T:[4,8],gap:26,w:()=>.9,go(A,S,a){a.d=a.d||(Math.random()<.5?1:-1);},tick(A,S,a){S.P.lick=a.d;return a.t>a.T;}},
 scratch:{T:[2.6,4.4],gap:32,w:()=>.6,go(A,S,a){a.d=a.d||(Math.random()<.5?1:-1);},tick(A,S,a){S.P.scr=a.d;return a.t>a.T;}},
 shake:{T:[1.5,1.8],gap:30,w:(A,S)=>S.soak>.5&&F.wet<.05?25:.25,go(A,S){S.wd=S.soak>.3;S.soak=0;},tick(A,S,a){S.P.shake=sin(cl(a.t/a.T,0,1)*PI);if(S.wd&&A.far<14&&Math.random()<.5)F.crumb(F.spot(A,rnd(-.3,.3),rnd(.8,1.15)*A.s,rnd(-.5,.6),_v),_w.copy(_v),0xc8ecf8,2,{out:1.6});return a.t>a.T;}},
 fly:{T:[1.2,1.8],gap:14,w:(A,S)=>F.night||F.wet>.1||F.cold?.1:.8,go(A,S,a){a.l=Math.random()*4|0;},tick(A,S,a){/* a fly: the leg stamps, the tail lashes, the skin twitches */const u=a.t/a.T;S.P.stomp=u<.7?1+a.l:0;S.P.lash=1;return u>1;}},
 rub:{T:[5,9],gap:50,w:(A,S)=>F.things(A,TREE).length?.9:0,go(A,S,a){const T=F.things(A,TREE);a.o=T[Math.random()*T.length|0];a.d=a.d||(Math.random()<.5?1:-1);return!!a.o;},
  tick(A,S,a){if(!a.st){const r=F.seek(A,a,()=>{const g=rnd(0,6.28),l=a.o.r+.40*A.s;return[a.o.x+sin(g)*l,a.o.z+cos(g)*l,{h:g+a.d*PI/2,near:1}];},10);if(r==='try')return;if(!r)return true;a.st=1;return;}if(S.to||S.face!=null){a.t=0;return;}
   S.P.rub=a.d;if(Math.random()<.012&&A.far<14&&a.o.rec.type!=='scarecrow')F.crumb(F.at(A,a.o.x,a.o.z,S.gy+1.5,_v),_w.copy(_v),0x6aa83c,2,{T:1.4,s:1.8,up:.1});return a.t>a.T;}},
 drink:{T:[7,12],gap:50,w:(A,S)=>S.need.drink>.35?S.need.drink*3.5:0,go(A,S,a){a.w=F.things(A,WATER)[0]||null;if(!a.w&&S.sh&&!S.sh.p&&performance.now()/1000-S.sh.t<60)return false;},
  tick(A,S,a,dt){if(!a.st){const r=F.seek(A,a,()=>{if(a.w){const g=rnd(0,6.28),l=a.w.r+gzm(A)*.95;return[a.w.x+sin(g)*l,a.w.z+cos(g)*l,{h:g+PI,nose:1}];}const p=F.shore(A,gzm(A)*.9);return p&&[p.x,p.z,{h:p.h,nose:1}];},a.w?12:3);if(r==='try')return;if(!r){S.need.drink*=.6;return true;}a.st=1;return;}
   if(S.to||S.face!=null){a.t=0;return;}const u=a.t%3.2;S.P.gz=a.t>a.T-1?.3:a.w?.55:1.02;S.P.sip=u<2.5?1:0;S.need.drink=Math.max(0,S.need.drink-dt*.16);S.P.gulp=u>1&&u<2.4?Math.max(0,sin(u*9)):0;if(S.e.gz>.8&&A.far<14&&(a.dr=(a.dr||0)-dt)<0){a.dr=.35;F.crumb(F.mouthOf(A,_v),_w.copy(_v),0xbfe8f8,1,{s:.8,up:.2});}
   if(u<.1&&A.far<6&&!a.sn){a.sn=1;busIn('npc',()=>sample('bol-sip',{rate:.7,g:.10}));}if(u>1)a.sn=0;return a.t>a.T;}},
 call:{T:[2.4,3],gap:45,w:()=>F.night?.05:.4,tick(A,S,a){S.P.call=a.t>.25&&a.t<2.1?1:0;if(a.t>.5&&!a.v){a.v=1;F.POSE.cattle.cry(A);}if(a.t>a.T&&!a.ans){const B=F.kin(A,9,B=>!B.lf.act||/cud|look|graze|lie/.test(B.lf.act.n)&&!B.lf.P.sleep);if(B&&!B.lf.lieK)F.start(B,'call',{ans:1});}return a.t>a.T;}},
 groom:{T:[5,9],gap:55,w:(A,S)=>F.kin(A,3.2,calm)?1.1:0,go(A,S,a){a.B=F.kin(A,3.2,calm);a.d=a.d||(Math.random()<.5?1:-1);return!!a.B;},
  tick(A,S,a){const B=a.B;if(!a.B.lf.on||B.lf.v>.1)return true;if(!a.st){const r=F.seek(A,a,k=>{const d=k%2?a.d:-a.d,s=B.s,l=.30*s+mz(A)*.98,[x,z]=F.back(A,F.spot(B,d*l,.5,.42*s,_v)),[bx,bz]=F.back(A,F.spot(B,0,.5,.45*s,_v));a.d=d;return[x,z,{h:Math.atan2(bx-x,bz-z),near:1}];},8);if(r==='try')return;if(!r)return true;a.st=1;return;}
   if(S.to||S.face!=null){a.t=0;return a.k++>400;}S.P.nuz=1;S.P.gz=B.lf.lieK>.5?.62:B.s<A.s*.8?.3:0;B.lf.joyT=.4;return a.t>a.T;}},
 follow:{T:[1,2],gap:6,w:(A,S)=>{const B=lead(A);return B!==A&&B.wp&&B.wp.distanceTo(A.wp)>2.8?2:0;},go(A,S,a){a.B=lead(A);return a.B!==A;},tick(A,S,a){if(!a.st){const r=F.seek(A,a,()=>{const[x,z]=F.back(A,a.B.wp),g=rnd(0,6.28),l=rnd(1.3,2.1);let X=x+sin(g)*l,Z=z+cos(g)*l;const q=Math.hypot(X,Z);if(q>S.rm){X*=S.rm*.96/q;Z*=S.rm*.96/q;}return[X,Z];},16);if(r==='try')return;if(!r)return true;a.st=1;}return!S.to;}},
 shelter:{T:[14,28],gap:20,w:(A,S)=>(F.wet>.25?9:F.hot?1.2:0)*(F.things(A,/^(pine|apple|banana|cocoa)$/).length?1:0),go(A,S,a){const T=F.things(A,/^(pine|apple|banana|cocoa)$/);a.o=T[Math.random()*T.length|0];},
  tick(A,S,a){if(!a.st){const r=F.seek(A,a,()=>{const g=rnd(0,6.28),l=a.o.r+rnd(.65,1);return[a.o.x+sin(g)*l,a.o.z+cos(g)*l];});if(r==='try')return;if(!r)return true;a.st=1;}if(S.to){a.t=0;return;}S.soak=Math.max(0,S.soak-.0005);S.chew=a.t%9<6?.5:0;S.P.droop=F.wet>.25?1:0;return a.t>a.T;}},
 curious:{T:[6,11],gap:30,w:(A,S)=>S.dist<6&&S.dist>1.7&&LIV.you.still>1.5&&!F.night&&F.wet<.3?(S.tame>.2||S.sd>.55?2.2:.4)*(A.s<.8?2:1):0,
  tick(A,S,a){const Y=LIV.you;if(!Y.on||Y.loud>.5)return true;if(!a.st){const r=F.seek(A,a,()=>{const[x,z]=F.back(A,Y.p),g=Math.atan2(A.x-x,A.z-z)+rnd(-.5,.5),l=mz(A)+.42;return[x+sin(g)*l,z+cos(g)*l,{h:g+PI,sp:.8,near:1}];},8);if(r==='try')return;if(!r)return true;a.st=1;return;}
   if(S.to||S.face!=null){a.t=0;return;}S.P.sniff=1;S.tame=Math.min(1,S.tame+.0004);return a.t>a.T||S.dist>3;}},
 play:{T:[5,9],gap:25,w:(A,S)=>A.s<.78&&!F.night&&F.wet<.3?3.2:A.s<1?.6:.06,tick(A,S,a){if(!S.to){const r=F.seek(A,a,()=>[...near(A,1,3,2.2)(),{run:1,r:.3}],6);if(r==='try')return;if(!r)return true;a.k=0;}if((a.j=(a.j??.5)-.033)<0){a.j=rnd(.5,1.2);S.buck=1;}return a.t>a.T;}},
 paw:{T:[2.6,3.6],gap:40,w:(A,S)=>A.rec.type==='bull'&&A.s>.8?.8+(S.dist<4&&S.tame<.3?1:0):0,tick(A,S,a,dt){const u=a.t/a.T;S.P.paw=u<.62?1:0;S.P.toss=u>.62&&u<1?sin((u-.62)/.38*PI):0;if(u<.62&&A.far<14&&(a.d=(a.d||0)-dt)<0){a.d=.36;F.crumb(F.spot(A,-.22*A.s,.03,.05*A.s,_v),_w.copy(_v),green(S)?0x9a7a4a:0xb8a888,3,{out:1.1,up:.5});}return u>1;}},
 wander:{T:[1,2],gap:14,w:()=>F.night?.1:.8,tick(A,S,a){if(!a.st){const r=F.seek(A,a,near(A,1,3.4,2.4));if(r==='try')return;if(!r)return true;a.st=1;}S.P.look=.25*sin(a.t*.9);return!S.to;}},
 /* ---- because of you ---- */
 hand:{lock:0,T:[30,60],tick(A,S,a,dt){const Y=LIV.you,ok=Y.on&&!(S.dist<1&&Y.y>S.g0+.8)&&(S.bite||Y.hand&&F.LIKE[A.rec.type].includes(Y.hand))&&S.dist<8&&Y.loud<.6;if(!ok){S.bite=null;a.no=(a.no||0)+dt;if(a.no>1)return true;S.P.hand=0;return;}a.no=0;LIV.palm(_v);const[px,pz]=F.back(A,_v),d=Math.hypot(px-A.x,pz-A.z),m=mz(A)*1.02;if(S.bite&&((S.bite.t+=dt)>2.2||S.bite.t>.12&&d-m<.2&&S.v<.12))F.POSE.cattle.bite(A,S.bite);
   if((a.w=(a.w||0)-dt)<0&&!(S.took>0)){a.w=.5;if(Math.abs(d-m)>.16){const g=Math.atan2(A.x-px,A.z-pz);let X=px+sin(g)*m,Z=pz+cos(g)*m;const q=Math.hypot(X,Z);if(q>S.rm){X*=S.rm*.98/q;Z*=S.rm*.98/q;}if(F.bud>0&&d>m-.1){F.bud--;if(!F.go(A,X,Z,{near:1,r:.05}))a.f=(a.f||0)+1;else a.f=0;}}}
   if(!S.to&&Math.abs(wrap(dir(A,px,pz)-A.h))>.12)S.face=dir(A,px,pz);S.P.hand=d<m+.55?1:.35;S.tame=Math.min(1,S.tame+dt*.01);if(a.f>6||S.full>3){S.fullT=performance.now()/1000;return true;}return a.t>a.T;}},
 flee:{T:[3,5],tick(A,S,a){if(S.lieK>.3){S.P={up:1};return a.t>8;}if(!a.st){if(!a.v){a.v=1;S.buck=1;if(Math.random()<.5||a.hurt)F.POSE.cattle.cry(A,a.hurt);}const r=F.fleeTo(A,a,3);if(r==='try')return;a.st=1;a.t1=0;return;}if(S.to)return;a.t1+=.033;/* it stops, turns round and looks what that was */if(!a.o){a.o=1;S.face=Math.atan2(F.back(A,a.from)[0]-A.x,F.back(A,a.from)[1]-A.z);}S.P.alert=1;S.P.pant=1;return a.t1>2.2;},end(A,S){S.last.graze=0;}}};
function calm(B){const a=B.lf.act;return B.lf.v<.05&&(!a||/^(cud|look|lie|lick)$/.test(a.n)&&!B.lf.P.sleep);}
/* ---- what hangs on its head: the tongue, what it's chewing ---- */
let TG=null;const tongue=()=>TG||(TG=(()=>{const C=CRK.make({seed:4});C.bone('a',null,[0,0,0]);C.tube('a',[[0,0,-.06],[0,-.004,.02],[0,-.014,.08],[0,-.036,.125],[0,-.06,.145]],[[.034,.011],[.040,.012],[.038,.011],[.028,.009],[.010,.005]],(u,t)=>CRK.mix3(CRK.col(0xc8566a),CRK.col(0xf08a98),u),{seg:9});return C.done();})());
const gear=(A)=>{const S=A.lf,H=A.b.Head,q=H.rest,bull=A.rec.type==='bull';F._tg=tongue;if(!F.geoTg){F.geoTg=1;}const m=new THREE.Mesh(tongue(),anMats().toon);m.raycast=()=>{};m.userData.noShadow=1;m.position.set(0,(bull?.925:.985)-q[1],(bull?1.06:.98)-q[2]);m.visible=false;H.add(m);S.tm=m;S.wisp={};S.mth=[0,(bull?.915:.975)-q[1],(bull?1.12:1.045)-q[2]];};
const wisp=(A,k)=>{const S=A.lf;if(!S.wisp[k]){const m=S.wisp[k]=F.mesh(k);m.position.set(...S.mth);A.b.Head.add(m);}for(const n in S.wisp)S.wisp[n].visible=n===k&&S.mo>.04;const m=S.wisp[k],j=.5+.5*S.mo;m.scale.set(.55+.6*S.mo,j,j);m.rotation.z=.12*sin(A.T*8);};
/* the old poses of the birds go on; their steps come from here */
{const w0=anWalk;anWalk=function(A){if(A.lf&&A.lf.on)return;return w0.apply(this,arguments);};}
/* ---- the pose ---- */
const EZ={gz:2.6,look:2.6,call:6,lick:3.2,scr:3.6,rub:3,alert:5,stretch:9,shake:9,tug:12,tg:12,sniff:3,nuz:3,droop:2,sleep:1.1,flank:1.4,hand:4,toss:14,paw:6,sip:5,pant:2};
const EK=Object.keys(EZ);
const LEG=[['LegFL',0,.07,1,1],['LegBR',.05,.50,-1,-1],['LegFR',.5,0,1,-1],['LegBL',.55,.57,-1,1]];
function pose(A,p,dt,o){const S=A.lf,b=A.b,T=A.T+=dt,P=S.P,gr=o.calf?anS(0,1,p):1,s=o.calf?.46+.54*gr:1;A.s=s;if(!S.e){S.e={};S.lieK=0;S.soak=0;S.mo=0;S.chew=0;S.off=()=>{if(S.tm)S.tm.visible=false;for(const n in S.wisp)S.wisp[n].visible=false;S.e={};S.lieK=0;};}if(!S.tm)gear(A);if(S.fullT&&T%9<dt){if(performance.now()/1000-S.fullT>40){S.full=0;S.fullT=0;}}
 S.soak=cl(S.soak+(F.wet>.2?dt*F.wet*.08:-dt*.01),0,1);
 /* food in your hand is worth a walk */if(LIV.you.on&&S.dist<6&&LIV.you.hand&&!S.fullT&&!(S.mad>performance.now()/1000)&&S.act?.n!=='hand'&&S.act?.n!=='flee'&&!(P.sleep)&&LIV.you.loud<.5&&F.LIKE[A.rec.type].includes(LIV.you.hand)&&(S.hd=(S.hd??rnd(.2,1.2))-dt)<0){S.hd=rnd(.6,2);if(S.dist<3||S.tame>.1||S.sd>.3)F.start(A,'hand');}
 F.think(A,dt);S.quick=S.act?.n==='flee'?1.6:1;F.walk(A,dt);const e=S.e,w=A.w,rk=S.rk;for(let i=0;i<EK.length;i++){const k=EK[i],v=P[k]||0,c=e[k]||0;if(v===c){e[k]=v;continue;}e[k]=Math.abs(v-c)<1e-4?v:c+(v-c)*(1-Math.exp(-dt*EZ[k]));}
 /* lying down and getting up takes its time */const up=P.lie?dt/3.1:-dt/(S.act?.n==='flee'?1.1:2.7);S.lieK=cl(S.lieK+up,0,1);const u=S.lieK,ff=ss(.10,.48,u),fb=ss(.48,.96,u),lw=sin(PI*cl(u*2,0,1))*.5+sin(PI*cl(u*2-1,0,1))*.5;
 if(S.jump>0)S.jump-=dt*2.2;if(S.buck>0)S.buck-=dt*1.9;const j=A.joy>0?A.joy:0,hop0=j?Math.abs(sin(j*PI*1.9))*Math.min(1,j*1.5):0,jp=S.jump>0?sin((1-S.jump)*PI):0,bk=S.buck>0?1-S.buck:0,bu=bk?sin(bk*PI):0;
 const G=A.ph*PI*2,wk=w*(1-rk),run=w*rk,gal=sin(G),hop=Math.max(hop0*(1-u),jp,bu*.55)+run*.30*Math.max(0,sin(G+1.2));
 S.hop=hop*.20*s;F.seat(A);A.r.scale.setScalar(s*(j?1+.03*sin(j*20):1));
 const gz=e.gz,br=sin(T*(1.7+e.pant*4))*(1+e.pant*1.2),st=sin(G*2)*wk,sh=e.shake*sin(T*34),pw=e.paw?Math.max(0,sin(T*8.5)):0,lk=e.lick,sc=e.scr,rb=e.rub*sin(T*4.2);
 /* the body: the weight goes over to the leg that stands; front or back sinks first */
 const df=.42*ff+e.stretch*.10+gz*.05*(1-u),db=.44*fb+bu*-.10+e.stretch*-.02,by=-(df+db)/2,pit=Math.atan2(df-db,.80);
 anPos(b.Body,sin(G)*.020*wk+rb*.045+sc*-.05+lw*.03*sin(T*3)+(S.lieS||0)*.05*u,by+.006*br+.016*st-(j?.04*(1-hop0):0)+e.rub*0,e.stretch*-.05+lw*-.02);
 anRot(b.Body,pit+gz*.05-.05*hop0+run*gal*.13-bu*.0+(bk&&bk<.35?-.16*sin(bk/.35*PI):0)+(bk>.3?.24*sin((bk-.3)/.7*PI):0)-e.toss*.05,(e.look*.05+lk*.12+e.flank*.06)*(1-u*.4)+sh*.03,sin(G)*.035*wk+sh*.13+rb*.05+sc*.07+lk*.03+(S.lieS||0)*.16*u);b.Body.scale.set(1+.010*br+u*.05,1+.014*br+.05*hop0-u*.03,1+e.stretch*.04);
 /* the head */
 let lkY=e.look,lkX=0;const Y=LIV.you;if(Y.on&&S.see>.05&&A.far<9){S.att=(S.att??0)-dt;if(S.att<-rnd(5,14))S.att=rnd(2.5,6)*(1.3-S.tame*.6);}const want=Y.on&&S.see>.05&&(S.att>0||e.hand>.3||e.sniff>.3)&&gz<.5&&!P.sleep&&!lk&&!sc&&!P.nuz;S.wa=(S.wa||0)+((want?1:0)-(S.wa||0))*(1-Math.exp(-dt*3));if(S.wa>.02){const[yx,yz]=F.back(A,e.hand>.3?LIV.palm(_v):Y.p);const a=cl(wrap(Math.atan2(yx-A.x,yz-A.z)-A.h),-1.15,1.15);S.yy=(S.yy??a)+(a-(S.yy??a))*(1-Math.exp(-dt*5));lkY=mix(lkY,S.yy,S.wa);}
 let hy=0,hp=0,hd=0;if(e.hand>.05){LIV.palm(_v);hd=e.hand;hy=cl((_v.distanceTo(A.g.position)<20?_v.length()-A.wp.length()+.4:1)-.98*s,-.75,.25)/s;}
 const hs=o.calf?1.42-.42*gr:1,cr=gz*(.5+.5*sin(T*2.1)),tk=anTo(A,'tl',Math.max(e.call,A.talk>.25?.8:0),dt,9),fn=Math.abs(lk)*(.5+.5*sin(T*3.4)),fk=e.flank,sl=e.sleep*(1-Math.abs(fk)),nod=.04*sin(G*2+.6)*wk+run*.10*sin(G+.8),ny=e.nuz*sin(T*3.6);
 anRot(b.Head,gz*(.92+.04*cr)*(1-.0)-e.toss*.50-tk*.42+.03*sin(T*1.7+1)+nod*.9-pit*.85+Math.abs(lk)*(.35+.20*fn)+Math.abs(sc)*.35+e.stretch*-.35+sl*.42+Math.abs(fk)*.35+e.droop*.22+e.sniff*(.10+.10*sin(T*6))+ny*.14+hd*cl(-hy*.8,0,.6)-e.alert*.10-hop0*.1,
  lkY*(1-gz*.75)+gz*.16*sin(T*.45)+e.tug*.30+lk*(2.15+.12*sin(T*3.4))+sc*.95+fk*2.0,(e.toss?.36*sin(T*17)*e.toss:0)+.04*sin(T*.8)-lkY*.12+sh*.55+e.tug*-.22+lk*-.10+sc*(.45+.05*sin(T*26))+rb*-.05);
 anPos(b.Head,gz*.04*sin(T*.45)+lk*.40+sc*.18+fk*.40+sh*.03+e.tug*.04+ny*0,-gz*(o.dn-.02*cr)*(1-u)+gz*u*-.30+e.toss*.08+tk*.06+.012*sin(T*1.7+.6)+nod*.5-Math.abs(lk)*(.22-.10*fn)-Math.abs(sc)*.26-e.stretch*.10-sl*.42-Math.abs(fk)*.44-e.droop*.14+e.alert*.05+hy*hd+(gz*pit*.4),gz*.17+tk*.03-Math.abs(lk)*.60-Math.abs(sc)*.10-Math.abs(fk)*.46+e.sniff*.10+e.nuz*.06+hd*.05+sl*.05+e.stretch*.08);b.Head.scale.setScalar(hs);anNeck(A,gz*.03);b.NeckM.position.x+=lk*.10+fk*.10;
 if(e.gulp==null)e.gulp=0;e.gulp+=((P.gulp||0)-e.gulp)*Math.min(1,dt*14);const gu=1+.10*e.gulp;b.NeckM.scale.set(gu,1,gu);
 /* chewing: down, across, up; the side changes now and then */
 if(S.chew>0){S.chew-=dt;S.mo=Math.max(0,S.mo-dt*.22);}S.ck=(S.ck||0)+((S.chew>0&&!P.tg&&tk<.4?1:0)-(S.ck||0))*(1-Math.exp(-dt*7));const cs=sin(T*.13+S.sd*9)>0?1:-1,ch=S.ck,c=T*(gz>.5?7:5.2),lap=e.sip*(.5+.5*sin(T*11));
 anPos(b.Jaw,.022*sin(c)*ch*cs,-.020*(1+cos(c))*.5*ch-tk*.035-e.tg*.012-lap*.006,0);anRot(b.Jaw,.10*(1+cos(c))*.5*ch+tk*.42+e.tg*.20+lap*.10+(Math.abs(lk)+e.nuz)*.12+(S.took>0?.25*sin(cl(S.took,0,1)*PI):0));
 if(S.took>0)S.took-=dt*1.6;const tq=Math.max(e.tg,Math.abs(lk)*(.35+.65*sin(T*3.4+1.2)),e.nuz*(.3+.7*sin(T*3.6+1)),S.took>0?sin(cl(S.took,0,1)*PI):0,lap*.4),tm=S.tm;tm.visible=tq>.05;if(tm.visible){tm.scale.set(1,1,.25+tq*.95);tm.rotation.set(.25+.35*tq-Math.max(0,sin(T*3.4+1.2))*.5*(Math.abs(lk)+e.nuz),(P.tgs||1)*e.tg*.75*sin(cl(e.tg,0,1)*2.4),0);}
 if(S.mk)wisp(A,S.mk);
 /* ears: to what it listens to; a flick; down in the rain and when it sleeps */
 A.er-=dt;if(A.er<0){A.er=.8+Math.random()*3.5;A.es=Math.random()<.5?1:-1;A.et=.3;}A.et-=dt;const fl=A.et>0?sin(A.et/.3*PI*3)*.45:0,at=Math.max(e.alert,S.wa*.8),dr=Math.max(e.droop,e.sleep*.7,run*.8)*.45+gz*.12;
 anRot(b.EarL,0,(A.es>0?fl:0)-at*.35+run*.5,-.05+.06*br*.5+at*.14-dr+sh*.6-hop*.4+Math.abs(lk)*-.1);anRot(b.EarR,0,(A.es<0?fl:0)+at*.35-run*.5,.05-.06*br*.5-at*.14+dr+sh*.6+hop*.4);
 /* the tail: swings against the flies, up when it runs, round the leg when it lies */
 const sw=sin(T*2.1+sin(T*.6)),la=S.la=(S.la||0)+((P.lash?1:0)-(S.la||0))*Math.min(1,dt*6),am=(.24+.24*sin(T*.37)+(j?.6:0))*(1-u*.5)*(1-e.sleep*.8)+la*.55,ta=run*1.15+bu*.8+(j?.5:0);anRot(b.T1,-.05-ta-e.stretch*.6,0,sw*am*.6+la*.4*sin(T*7));anRot(b.T2,ta*-.35+u*.15,0,sin(T*2.1-.8)*am+la*.5*sin(T*7-.8)+(S.lieS||0)*u*.4);anRot(b.T3,ta*.5+u*.3,0,sin(T*2.1-1.6)*am*1.3+la*.6*sin(T*7-1.6)+(S.lieS||0)*u*.5);
 if(b.Bell)anRot(b.Bell,-gz*.7-pit+.12*sin(T*3+1)*(.2+w+gz*.5+e.tug),0,.16*sin(T*3.3)*(.12+w+e.toss*3+j+ch*.3)+sh*.8);if(b.Collar)anRot(b.Collar,0,0,e.toss*.1+sh*.1);
 if(b.Horn){const h=o.calf?Math.max(.001,anS(.22,.95,p)):1;b.Horn.scale.set(h,h,h);}
 /* the legs */
 const sk=P.stomp?P.stomp-1:-1,sm=sk>=0&&S.act?Math.max(0,sin(S.act.t*11))*.12:0;for(let i=0;i<4;i++){const[n,h,hg,z,sd]=LEG[i],fr=z>0;let ex=0,ey=0;if(run>.02||hop>.02){ex=hop*(fr?.10:-.12)*(1-run)+(bk>.3&&!fr?-.34*sin((bk-.3)/.7*PI):0);ey=(bk>.3&&!fr?.30*sin((bk-.3)/.7*PI):0);}
  if(n==='LegFR'&&e.paw>.05){ex+=(.12-.26*((T*1.35)%1))*e.paw;ey+=pw*.20*e.paw;}if(sk===i)ey+=sm;const ks=!fr&&Math.abs(sc)>.03&&Math.sign(sc)===sd?Math.abs(sc):0;if(ks){ex+=ks*(.60+.035*sin(T*26));ey+=ks*(.50+.05*sin(T*26));}if(!fr&&e.stretch>.02&&sd>0){ex-=e.stretch*.16;ey+=e.stretch*.05;}
  anLeg(A,n,A.ph+mix(h,hg,cl(rk*1.4-.2,0,1)),s,.085+.06*rk,ex,ey);const B=b[n],K=b[n+'k'];if(ks){K.position.x+=sd*.05*ks;K.position.y+=.05*ks;anRot(B,-.5*ks,0,sd*.1*ks);}
  const f=fr?ff:fb;if(f>.001){/* folded: the fore hooves back under the chest, the hind ones forward beside the belly */const l=sin(f*PI)*.05,Y0=B.p0.y;if(fr){B.position.set(mix(B.position.x,B.p0.x+sd*.02,f),mix(B.position.y,.075+0*Y0,f)+l,mix(B.position.z,B.p0.z-.20+(sd===(S.lieS||1)?.0:.06),f));anRot(B,1.45*f,0,0);K.position.set(mix(K.position.x,K.p0.x+sd*.02,f),mix(K.position.y,.115,f),mix(K.position.z,K.p0.z+.15,f));}
   else{const o1=sd===(S.lieS||1)?.0:.12;B.position.set(mix(B.position.x,B.p0.x+sd*(.07+o1),f),mix(B.position.y,.075,f)+l,mix(B.position.z,B.p0.z+.34-o1*.4,f));anRot(B,-1.35*f,sd*.25*f,0);K.position.set(mix(K.position.x,K.p0.x+sd*(.10+o1),f),mix(K.position.y,.15,f),mix(K.position.z,K.p0.z+.06,f));}}}
 if(S.joyT>0)S.joyT-=dt;S.jy=(S.jy||0)+((S.joyT>0?1:0)-(S.jy||0))*Math.min(1,dt*3);anLids(A,dt,Math.max(gz*.40,tk*.6,e.sleep,Math.abs(lk)*.5,Math.abs(sc)*.6,S.jy*.6,e.stretch*.8,u*.25*(1-S.wa),e.droop*.3));}
F.POSE.cattle={pose,cry(A,hurt){const bull=A.rec.type==='bull';AN.next=Math.min(AN.next,performance.now()/1000);A.talk=1.5;const c=A.p<.4&&bull;return anVoice(A,c||!bull?(c||Math.random()<.65?'an-moo':'an-moo2'):'an-bull',(c?1.55:bull?1.25-.27*A.p:.96+.12*A.lf.sd)*(hurt?1.25:1),.40,17);},
 feed(A,h){const S=A.lf;if(S.e.sleep>.3||S.lieK>.3||S.act?.n==='flee'||S.took>0||S.bite&&S.act?.n==='hand'||S.mo>.75||S.full>3)return false;if(S.act?.n!=='hand')F.start(A,'hand');S.bite={key:h.key,t:0};return true;},
 /* the bite itself, once her mouth is at your hand */bite(A,h){const S=A.lf;S.bite=null;S.took=1;S.mo=1;S.mk='green';if(/wheat|corn/.test(h.key))S.mk='straw';S.chew=6;S.tame=Math.min(1,S.tame+.16);S.full=(S.full||0)+1;S.need.eat=Math.max(0,S.need.eat-.15);setTimeout(()=>{if(A.lf&&A.lf.on)F.crumb(F.mouthOf(A,_v),_w.copy(_v),S.mk==='straw'?0xe8c468:0x9ed45a,5);},350);return true;}};
const c0=AN_DO.cow,b0=AN_DO.bull;
AN_DO.cow=function(A,p,dt){if(!F.wild(A))return c0(A,p,dt);pose(A,p,dt,{dn:.56});const b=A.b,T=A.T,f=anS(.72,1,p),sh=A.joy>0?A.joy:0,C=b.Prop_churn;A.mk=A.mk==null?f:A.mk+(f-A.mk)*(1-Math.exp(-dt*6));
 b.Prop_milk.scale.setScalar(Math.max(.001,A.mk*(p>=1?1+.05*sin(T*5):1)));C.position.y=C.p0.y+(sh?Math.abs(sin(sh*9))*.10*Math.min(1,sh):0);anRot(C,0,0,p>=1?.03*sin(T*9):0);C.scale.set(1,1+(p>=1?.03*sin(T*9):0),1);if(A.talk>0)A.talk-=dt;};
AN_DO.bull=function(A,p,dt){if(!F.wild(A))return b0(A,p,dt);pose(A,p,dt,{dn:.52,calf:1});if(A.talk>0)A.talk-=dt;};
}
