/* ---------- Inkwell's animals ---------- (13s4b: INKA.L = five cats and a dog, how they walk the streets; the shapes there too)
   What they do goes through the zoo's machine (13zx-creatures3b-moves, ZLV): ZLV.A.inkcat / inkdog are the jaguar's habits and their own on top; ZLV.P their things (a fish and its bones, a bone, tongues), ZLV.SEG their hitboxes on the bones.
   Here: when they do what (rain, each other, pigeons, you), solid for you and for each other, food out of your hand, blows. A.fr = how well one knows you, 0 ... 1.
   Pigeons round the fountain: a kind of ANK.bird (13zy-ani-2wild) of its own, up to 12: they peck, strut round each other, sit on the rim, drink there, fly a round when frightened.
   Test: tools/items/aniink.js ---------- */
{const{r,t,to,ft,fk,sz,ky,ev,ear,blk,quadLie,tongue}=ZLV.kit,ss=CRK.ss,sin=Math.sin,cos=Math.cos,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,rnd=(a,b)=>a+Math.random()*(b-a),V=()=>new V3(),_a=V(),_b=V(),_c=V(),K=ZLV.kit,up=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x));
const A=ZLV.A,J=A.jaguar,PP=ZLV.P;
/* ================= the cats ================= */
A.inkcat={sit:{...J.sit,w:1.6},lie:J.lie,look:J.look,stretch:J.stretch,groom:{...J.groom,w:1.5},sleep:{...J.sleep,w:.7,n:.5},drink:J.drink,roll:{...J.roll,w:.4},pounce:{...J.pounce,w:.35,n:1},rub:J.rub,greet:J.greet,startle:J.startle,
 /* a fish found in the gutter: sniffs it, up it goes whole, swallowed with the head thrown back; then the bones come out again, clean, one pull. Licks its lips */
 eat:{w:.7,r:.2,T:9.5,i:.5,o:.7,f(S,p,u,T){const u1=u/(S.zs.T||9.5)*9.5,dn=ky(u1,.3,0,.9,1,2.1,1,2.6,0),up=ky(u1,2.5,0,3.0,1,4.6,1,5.2,0),pl=ky(u1,5.1,0,5.5,1,6.3,1,6.6,0),q=ky(u1,2.9,0,4.4,1);
  t('Body',0,-.09*dn,.03*dn);r('Body',.16*dn-.10*up);r('NeckA',.80*dn-.50*up);r('Head',.18*dn+.05*sin(T*14)*ky(u1,.8,0,.9,1,1.7,1,1.9,0)-.42*up+.10*pl);ft(0,.03*dn,0,.02*dn);ft(2,.03*dn,0,-.02*dn);
  r('Jaw',.42*ky(u1,1.8,0,2.0,1,2.2,.5,2.8,.5,3.0,1,4.3,.8,4.6,.1)+.30*pl+(u1>4.6&&u1<5.1?.10*(1+sin(T*17)):0));/* on the ground, then in its mouth, going down */sz('Meat',K.E*(u1<2.05?1:0));sz('Food',K.E*(u1>=2.05&&u1<4.4?1-.97*q:0));sz('Stick',K.E*(u1>5.3&&u1<6.5?ky(u1,5.3,.1,5.8,1):0));sz('Rock',K.E*(u1>=6.5?1:0));
  r('Tail',.25*up,.25*sin(T*3)*dn);if(u1>7)B_('Tongue',max(.001,K.E*(.5+.5*sin(T*9))*ky(u1,7,0,7.3,1,8.6,1,9,0)));blk(S,.9*up);if(ev(S,p,.205))say(S,'wlSniff',.06,1.9);if(ev(S,p,.46))say(S,'wlGulp',.10,1.3);if(ev(S,p,.56))say(S,'wlCrack',.05,2);}},
 /* the whole cat a bow, on its toes, twice its size behind, sideways a step or two */
 arch:{go:0,T:2.6,i:.12,o:.6,f(S,p,u,T){const w=sin(T*31)*.01;t('Body',w,.15,-.02);r('Body',-.42);r('Chest',.92);r('NeckA',-.52);r('Head',.10);r('Jaw',.55+.1*sin(T*23));for(let i=0;i<4;i++)ft(i,i%2?.17:-.10,0,0,.18);r('Tail',-.25);r('Tail2',-.05);r('Tail3',.05);for(const n of['Tail','Tail2'])B_(n,n==='Tail'?1.9:1,n==='Tail'?1.5:1,1);ear(.95,.4);}},
 /* up on the wall-side front paws: kneads the ground, purring */
 knead:{w:.35,T:6,i:.7,o:.7,b:'sit',f(S,p,u,T){for(const i of[0,2]){const q=max(0,sin(T*4.2+(i?PI:0)));ft(i,.03*q,.055*q,0,-.35*q);}r('Chest',0,0,.05*sin(T*4.2));blk(S,.75);}},
 /* tail up, a small trot on the spot of a hello */
 shake:{w:.1,r:14,T:1.7,i:.15,o:.3,f(S,p,u,T){const q=ky(p,0,0,.2,1,.7,1,1,0);r('Body',0,0,.13*sin(T*34)*q);r('Head',.1,0,.34*sin(T*34-1)*q);r('Tail2',0,.7*sin(T*34-2)*q);blk(S,q);ear(.3*q);if(S.ink&&Math.random()<.3)ZLV.spray(S,'Body',[0,.76,0],'drop',2,1.2);}}};
const B_=(n,x,y,z)=>{const B=K.B;if(B.ix[n]!=null)B.s(n,x,y,z);};
const G=[.72,.72,.72].map(x=>x),fishy=(C,n,up,p,k)=>{C.bone(n,up,p);C.set(0,0,.5);C.tube(n,[[p[0]-.10*k,p[1],p[2]],[p[0]-.05*k,p[1]+.004,p[2]],[p[0]+.03*k,p[1]+.004,p[2]],[p[0]+.09*k,p[1],p[2]]],[[.008*k,.012*k],[.022*k,.036*k],[.024*k,.040*k],[.006*k,.010*k]],0xb8b8b6,{seg:9,sm:2});for(const e of[1,-1]){C.set(0,0,.3);C.patch?0:0;C.ball(n,[p[0]-.115*k,p[1]+e*.018*k,p[2]],[.022*k,.022*k,.004*k],0x6a6a6e,{seg:6,e:[0,0,e*.6]});C.ball(n,[p[0]+.062*k,p[1]+.010*k,p[2]+e*.017*k],.0075*k,0xfaf8f0,{seg:7});C.ball(n,[p[0]+.064*k,p[1]+.010*k,p[2]+e*.022*k],.0042*k,0x101012,{seg:6});}},
 bones=(C,n,up,p,k)=>{C.bone(n,up,p);C.set(0,0,.2);const w=0xf6f3ea;C.tube(n,[[p[0]-.10*k,p[1],p[2]],[p[0]+.05*k,p[1],p[2]]],.005*k,w,{seg:5});for(let i=0;i<5;i++){const x=p[0]+(-.075+i*.027)*k,h=(.016+.022*sin((i+1)/6*PI))*k;C.tube(n,[[x-.008*k,p[1]+h,p[2]],[x,p[1],p[2]],[x-.008*k,p[1]-h,p[2]]],.0036*k,w,{seg:4});}C.ball(n,[p[0]+.075*k,p[1],p[2]],[.030*k,.027*k,.018*k],w,{seg:9});C.ball(n,[p[0]+.080*k,p[1]+.008*k,p[2]+.012*k],[.008*k,.009*k,.008*k],0x101012,{seg:6});C.ball(n,[p[0]+.080*k,p[1]+.008*k,p[2]-.012*k],[.008*k,.009*k,.008*k],0x101012,{seg:6});for(const e of[1,-1])C.tube(n,[[p[0]-.10*k,p[1],p[2]],[p[0]-.135*k,p[1]+e*.028*k,p[2]]],.005*k,w,{seg:4});};
PP.inkcat=C=>{tongue(C,'Jaw',[0,.842,.720],.055,.018,0xc8c4bc);fishy(C,'Meat',null,[0,.045,.86],1.7);fishy(C,'Food','Head',[0,.835,.760],1.35);bones(C,'Stick','Head',[.03,.830,.775],1.35);bones(C,'Rock',null,[0,.012,.90],1.5);};
/* ================= the dog ================= */
A.inkdog={sit:J.sit,lie:J.lie,look:J.look,stretch:{...J.stretch,w:.6},groom:{...J.groom,w:.4},sleep:{...J.sleep,w:.8,n:.7},drink:J.drink,roll:{...J.roll,w:.6},startle:J.startle,
 /* a bone between his paws: gnaws it on one side, then on the other, a jerk of the head, and holds it down again */
 eat:{w:1.1,T:14,i:1.2,o:1,dn:1,b:'lie',f(S,p,u,T){const c=u%4.4/4.4,d=Math.floor(u/4.4)%2?1:-1,g=ky(c,0,0,.12,1,.70,1,.80,0),pu=ky(c,.70,0,.78,1,.92,0),n=sin(T*13);sz('Meat',K.E);ft(0,.10,.03,-.03,.1);ft(2,.10,.03,.03,.1);r('NeckA',.62*g-.25*pu+.03*n*g,d*.10*g);r('Head',.30*g-.15*pu,d*.10*g+.35*pu*sin(T*21),d*.50*g);r('Jaw',.10*g*(1+n)+.25*pu);r('Tail',.1,.5*sin(T*7)*(.4+.6*pu));ear(.1*n*g);if(K.E>.9&&g>.9&&Math.random()<.02){say(S,'wlCrack',.05,1.1);ZLV.spray(S,'Head',[0,.80,.86],'crumb',1,.4);}}},
 /* what you gave him: snap, up in the air, caught, two chews and gone */
 snap:{go:0,T:5,i:.25,o:.5,f(S,p,u,T){const g=ky(u,.05,0,.3,1,.5,1,.8,0),ts=ky(u,.8,0,1.05,1,1.5,1,1.75,0),ch=ky(u,1.8,0,2,1,3.6,1,3.9,0);r('NeckA',.10*g-.40*ts);r('Head',-.15*g-.45*ts);t('Body',0,.03*ts,.05*g);r('Jaw',.6*ky(u,0,0,.2,1,.45,.1,.9,.15,1.1,1,1.6,1,1.75,0)+.16*ch*(1+sin(T*15)));sz('Food',K.E*(u>.35&&u<1.75?1:u<3.6&&u>=1.75?.45*(1-(u-1.75)/1.85):0));r('Tail',.55,.9*sin(T*15));t('Tail',0,0,0);r('Tail2',0,.6*sin(T*15-1));if(u>3.6)B_('Tongue',max(.001,K.E*(.5+.5*sin(T*10))));if(ev(S,p,.35))say(S,'wlGulp',.12,.9);if(ch>.9&&Math.random()<.04)ZLV.spray(S,'Head',[0,.80,.86],'crumb',1,.5);}},
 /* the hind leg up behind his ear, eyes shut, going like a sewing machine */
 scratch:{w:1,T:3.6,i:.6,o:.6,b:'sit',f(S,p,u,T){const d=S.zs.d,l=d>0?1:3,n=sin(T*33)*ky(p,.15,0,.25,1,.8,1,.9,0);fk(l,1,-1.55+.16*n,1.75+.25*n,d*.55);t('Body',-d*.03,0,0);r('Body',0,0,-d*.12);r('NeckA',.10,d*.35,d*.25);r('Head',.05+.02*n,d*.35,d*(.45+.04*n));r('Jaw',.12);blk(S,.9);r('Ear'+(d>0?'L':'R'),0,0,d*.3*abs(n));}},
 /* nose along the pavement, tail going */
 sniff:{w:1.1,T:5,i:.5,o:.5,hp:.6,f(S,p,u,T){const s=sin(T*1.6);t('Body',0,-.05,.02);r('Body',.12);r('NeckA',.75,.35*s);r('Head',.25+.04*sin(T*24),.30*s);r('Tail',.35,.5*sin(T*9));if(ev(S,p,.3)||ev(S,p,.6))say(S,'wlSniff',.10,1.1);}},
 /* the moon: nose straight up, a mouth like an O */
 howl:{w:.12,n:2.2,r:.1,T:4.6,i:.7,o:.8,b:'sit',f(S,p,u,T){const q=ky(p,.05,0,.25,1,.75,1,.95,0);r('NeckA',-.42*q);r('Head',-.62*q);r('Jaw',.30*q+.04*sin(T*8)*q);r('Chest',-.08*q);blk(S,q);ear(.5*q);}},
 /* down in front, up behind: come on! */
 bow:{w:.25,T:2.8,i:.2,o:.3,n:.6,f(S,p,u,T){const h=abs(sin(T*5))*.02;t('Body',0,-.13+h,-.06);r('Body',.40);ft(0,.18);ft(2,.18);r('NeckA',-.40);r('Head',-.18,.2*sin(T*3));r('Jaw',.30+.08*sin(T*11));B_('Tongue',max(.001,K.E));r('Tail',-.55,1.0*sin(T*16));r('Tail2',0,.6*sin(T*16-1));}},
 dig:{w:.45,r:.3,T:4,i:.4,o:.4,f(S,p,u,T){const n=T*17;t('Body',0,-.09,0);r('Body',.26);r('NeckA',.55);r('Head',.10+.03*sin(n));for(const i of[0,2]){const q=sin(n+(i?PI:0));ft(i,.10-.12*q,.05*max(0,cos(n+(i?PI:0))),0,.3*q);}r('Tail',-.3,.8*sin(T*11));if(K.E>.8&&Math.random()<.25)ZLV.spray(S,null,[rnd(-.08,.08),.03,.34],'dust',1,1.3);}},
 shake:{w:.25,r:16,T:1.9,i:.12,o:.25,f(S,p,u,T){const q=ky(p,0,0,.15,1,.7,1,1,0);r('Body',0,0,.17*sin(T*32)*q);r('Chest',0,0,.08*sin(T*32-.6)*q);r('Head',.12,0,.45*sin(T*32-1.4)*q);r('Tail',0,.8*sin(T*32-2)*q);ear(0,.9*abs(sin(T*32))*q);blk(S,q);if(IKW.rain>.2&&Math.random()<.5)ZLV.spray(S,'Body',[0,.76,0],'drop',2,1.8);}},
 pant:{w:.5,T:6,i:.5,o:.5,b:'sit',f(S,p,u,T){const q=.5+.5*sin(T*15);r('Jaw',.26+.07*q);B_('Tongue',max(.001,K.E*(1+.12*q)));r('Tongue',.55+.1*q);r('Chest',.012*q);r('Head',-.05);r('Tail',0,.35*sin(T*8));}},
 /* you're back! */
 greet:{go:0,T:3.4,i:.2,o:.5,f(S,p,u,T){const h=abs(sin(T*8));t('Body',0,.05*h,0);r('Body',-.05*h,.12*sin(T*8));for(const i of[0,2])ft(i,0,.09*h,0,-.2*h);r('Head',-.18,0,.2*sin(T*4));r('Jaw',.28);B_('Tongue',max(.001,K.E));r('Tail',.2,1.1*sin(T*17));r('Tail2',0,.7*sin(T*17-1));}},
 bark:{go:0,T:1.8,i:.12,o:.3,f(S,p,u,T){const q=ky(p%.5*2,0,0,.12,1,.35,.3,.6,0);t('Body',0,.02*q,-.04*q);r('NeckA',-.18*q);r('Head',-.30*q);r('Jaw',.65*q);r('Tail',-.3,.3*sin(T*9));ear(-.2);}}};
PP.inkdog=C=>{tongue(C,'Jaw',[0,.822,.800],.105,.030,0xd0ccc4);C.bone('Meat',null,[0,0,.74]);C.set(0,0,.2);C.tube('Meat',[[-.13,.055,.74],[.13,.055,.74]],.022,0xf6f3ea,{seg:8});for(const s of[1,-1])for(const e of[1,-1])C.ball('Meat',[s*.14,.055+e*.020,.74],.028,0xf6f3ea,{seg:8});C.bone('Food','Head',[0,.835,.870]);C.set(0,0,.4);C.ball('Food',[0,.832,.880],[.075,.038,.045],0x5a5a5e,{seg:10});C.ball('Food',[.0,.838,.895],[.045,.030,.036],0xa8a8a6,{seg:8});};
/* their size against the jaguar's */ZLV.RUN.inkcat={v:3.4,st:.95,l:.16,b:.08,cat:1};ZLV.RUN.inkdog={v:3.2,st:.95,l:.14,b:.07,cat:1};
{const M=ZLV.MOUTH;M.inkcat=['Jaw',0,.835,.735,.2];M.inkdog=['Jaw',0,.815,.830,.25];
 const legs=['L','R'].flatMap((n,i)=>{const s=i?-1:1;return[['LegF'+n+'1',[s*.115,.50,.30],'LegF'+n+'3',[s*.12,.06,.30],.055],['LegB'+n+'1',[s*.115,.50,-.33],'LegB'+n+'3',[s*.12,.06,-.365],.060]];});
 ZLV.SEG.inkcat=[['Chest',[0,.62,.24],'Body',[0,.61,-.38],.165],['Head',[0,.94,.55],'Head',[0,.92,.62],.175],['NeckA',[0,.68,.36],'NeckA',[0,.80,.45],.115],...legs,['Tail',[0,.66,-.52],'Tail3',[0,1.24,-.62],.045]];
 ZLV.SEG.inkdog=[['Chest',[0,.62,.24],'Body',[0,.61,-.38],.165],['Head',[0,.94,.55],'Head',[0,.90,.76],.150],['NeckA',[0,.68,.36],'NeckA',[0,.80,.45],.115],...legs,['Tail',[0,.66,-.48],'Tail3',[0,1.04,-.68],.045]];}
/* ================= their sounds and crumbs ================= */
const say=(S,n,g,rate=1)=>{if(S.ink&&S.ink.w)ANK.snd(n,S.ink.w,g,rate,12);},BC={drop:0xd8e4ea,crumb:0xd8d4c8,dust:0x8a8a88,meat:0x9a9a98};
{const s0=ZLV.spray,o3=[0,0,0];ZLV.spray=function(S,b,pt,id,n,w){const I=S.ink;if(!I)return s0.apply(this,arguments);if(!I.w||!(I.dc<12))return;if(b)ZLV.at3(K.B,b,pt[0],pt[1],pt[2],o3);else{o3[0]=pt[0];o3[1]=pt[1];o3[2]=pt[2];}_c.set(...o3).applyMatrix4(I.H.mx[I.i]);ANK.bits(_c,I.p,BC[id]||BC.crumb,n,.55*w,id==='drop'?.008:.006,1.1,id==='drop'?2:0);};
 const o0=ZLV.on;ZLV.on=function(S,k,n){const I=S.ink;if(!I)return o0.apply(this,arguments);if(n==='startle')ANK.snd(I.k==='inkdog'?'inkBark':'wlSquawk',I.w||I.p,I.k==='inkdog'?.26:.12,I.k==='inkdog'?1.25:1.7,16);else if(n==='bark'||n==='howl'&&Math.random()<.5)ANK.snd('inkBark',I.w||I.p,.22,n==='howl'?.7:1,18);else if(n==='knead'||n==='rub')ANK.snd('inkPurr',I.w||I.p,.12,1,7);};}
cues({inkBark:'drg-bark 1 ~.06',inkPurr:'drg-snore-in 1 ~.05'});
/* ================= what they make of the world ================= */
const EATS={inkcat:['ffish','fprawn','fmilk','fcheese','fbeef','fpork','fturkey'],inkdog:['fbeef','fpork','fturkey','ffish','fcheese','fwheat']};
const P0=V(),at=(X,o)=>o.copy(X.p).multiplyScalar(INK_R+inkH(X.p)+.2);
const calmIn=(X,t)=>!(X.flee>t)&&!X.to&&X.v<.06;
{const s0=inkAniStep;inkAniStep=function(X,dt,me,tm){const S=X.S,dog=X.k==='inkdog',Y=LIV.you;S.ink=X;X.fr=X.fr||0;X.dc=X.w?X.w.distanceTo(camera.position):99;
  /* what it's doing with its mouth or on its side is finished first */if(X.eat>tm||X.fz>tm){X.v=0;X.wait=max(X.wait,1);X.to=X.eat>tm||!X.way?null:X.to;if(X.face)turn(X,X.face,dt*5);return;}X.face=null;
  P0.copy(X.p);const v0=X.v;s0(X,dt,me,tm);
  if(ZLV.down(S)&&X.v>.02){/* it gets up before it goes */X.p.copy(P0);X.v=min(X.v,.03);S.zs.T=min(S.zs.T,S.zs.t+(X.flee>tm?.35:S.zs.o));}
  else if(X.v>.02){/* nobody goes through anybody */const m={k:'ink',i:INKA.L.indexOf(X)},a=LIV.room(at(X,_a),.13,m);if(a>0){_b.copy(LIV.out);if(_b.dot(X.f)<.2){X.p.copy(P0);if(!(X.flee>tm))X.v*=.6;X.stk=(X.stk||0)+dt;/* round it */_c.crossVectors(X.p,X.f).multiplyScalar(X.i%2?1:-1).multiplyScalar(max(v0,.4)*dt);if(X.stk>.25){_c.divideScalar(INK_R).add(X.p).normalize();if(!(fpBlocked(_c,inkH(_c)+.02)>0))X.p.copy(_c);}if(X.stk>3){X.stk=0;X.to=null;X.way=null;X.wait=2;}}}else X.stk=0;}
  mind(X,dt,me,tm,dog,Y);};}
const turn=(X,q,k)=>{_a.copy(q).normalize();_a.addScaledVector(X.p,-_a.dot(X.p));if(_a.lengthSq()<1e-9)return;X.f.lerp(_a.normalize(),min(1,k)).addScaledVector(X.p,-X.f.dot(X.p)).normalize();};
const mind=(X,dt,me,tm,dog,Y)=>{if((X.mt=(X.mt||0)-dt)>0)return;X.mt=rnd(.3,.5);const S=X.S,is=ZLV.is(S),d=Y.on&&X.w?LIV.dist(X.w):99;S.wd=d;
 if(!(X.dc<40))return;const wants=Y.on&&Y.hand&&EATS[X.k].includes(Y.hand)&&!(X.full>tm);
 /* it smells what you hold: over it comes and waits */
 if(wants&&d<7&&d>1.1&&Y.loud<.75&&!(X.flee>tm)&&!(dog&&X.like>tm)&&!(X.cm>tm)){X.cm=tm+rnd(2,4);_a.copy(me).addScaledVector(X.p,-me.dot(X.p));const w=inkWayTown?inkWayTown(X.p.clone(),me.clone().addScaledVector(_a.normalize(),-.85/INK_R).normalize()):null;const g=w&&w[0]?w[0]:null;if(g){X.to=g.clone();X.legs=0;}}
 else if(wants&&d<1.7){X.to=null;X.wait=max(X.wait,2);turn(X,me,.5);if(!is&&Math.random()<.4)ZLV.do(S,dog?'pant':'sit',3);}
 /* somebody it knows */
 if(d<3&&!(X.hi>tm)&&(X.fr>.35||dog&&X.like>tm)&&calmIn(X,tm)&&is!=='sleep'&&is!=='eat'){X.hi=tm+rnd(40,80);X.face=me.clone();X.fz=tm+2.6;ZLV.do(S,dog?'greet':d<1.3?'rub':'greet',3);}
 if(d>6&&X.hi>tm+30&&dog)X.hi=tm+20;
 /* cat and dog */
 if(!dog){const D=INKA.L.find(Q=>Q.k==='inkdog');if(D&&D.w&&X.w&&D.w.distanceTo(X.w)<2.6&&!(X.sp>tm)){X.sp=tm+25;X.to=null;X.face=D.p.clone();X.fz=tm+2.4;ZLV.do(S,'arch',2.5);X.after=1;if(!(D.fz>tm)&&!(D.like>tm)){D.to=null;D.face=X.p.clone();D.fz=tm+2.2;ZLV.do(D.S,Math.random()<.5?'bark':'bow',2);}}
  else if(X.after&&!(X.fz>tm)){X.after=0;X.flee=tm+2;X.wait=0;}
  /* pigeons: low, a wiggle, and off they go */else if(calmIn(X,tm)&&!(X.pg>tm)){const B=ANK.L.find(B=>B.K.id==='pigeon'&&!B.air&&!B.perch&&B.p.distanceTo(X.w)<2.4);if(B){X.pg=tm+40;X.face=B.d.clone();X.fz=tm+3.4;ZLV.do(S,'pounce',3.4);X.pj=tm+1.9;X.pb=B;}}
  if(X.pj&&tm>X.pj){X.pj=0;for(const B of ANK.L)if(B.K.id==='pigeon'&&!B.air&&B.p.distanceTo(X.w)<4)B.scare=1;}}
 /* in the rain nobody lies about for long */if(IKW.rain>.5&&is&&ZLV.down(S)&&is!=='eat'&&Math.random()<.02)ZLV.stop(S);S.no=IKW.rain>.5?WET:null;};
const WET={lie:1,sleep:1,roll:1,dig:1};
/* ================= solid, blows, food ================= */
LIV.add({k:'ink',on:()=>!!(IKW.on&&INKA.L.length),n:()=>INKA.L.length,pos:(i,v)=>{const X=INKA.L[i];if(!X.w)return false;v.copy(X.w);},at:(i,B)=>{const X=INKA.L[i];if(!X||!X.w)return false;B.p.copy(X.w);B.f.copy(X.f);B.u.copy(X.p);B.s=X.sc;B.rig=X.H.B[X.i];B.mx=X.H.mx[X.i];return true;},limbs:i=>ZLV.SEG[INKA.L[i].k],stand:false,
 hit:i=>{const X=INKA.L[i],tm=IKW.t;X.fr=0;X.like=0;X.eat=0;X.fz=tm+.5;X.face=null;ZLV.do(X.S,'startle',1);X.S.zs&&(X.S.zs.T=min(X.S.zs.T,X.S.zs.t+.1));X.flee=tm+5;X.wait=0;X.to=X.way=null;X.full=tm+20;},
 likes:i=>{const X=INKA.L[i],tm=IKW.t;return X.full>tm||X.flee>tm||X.eat>tm||ZLV.is(X.S)==='sleep'?null:EATS[X.k];},name:i=>INKA.L[i].k==='inkdog'?'Smudge':'Cat',mouth:(i,v)=>{const X=INKA.L[i],M=ZLV.MOUTH[X.k],o=[0,0,0];ZLV.at3(X.H.B[X.i],M[0],M[1],M[2],M[3],o);v.set(...o).applyMatrix4(X.H.mx[X.i]);},
 feed:i=>{const X=INKA.L[i],tm=IKW.t,dog=X.k==='inkdog';X.eat=tm+(dog?5:9.5);X.full=tm+(dog?20:35);X.face=fp.p.clone();X.to=X.way=null;X.fr=min(1,X.fr+.3);X.hi=tm+15;ZLV.now(X.S,X.k,dog?'snap':'eat',dog?5:9.5);if(dog)X.like=tm+300;}});
/* ================= the pigeons ================= */
const RIM=.60,N=()=>IKW.rain>.6?5:12,SQP={at:(x,z)=>inkP(x,z).clone(),xz:d=>inkXZ(d),in:[3.3,7.2],r:7.6,fl:[6,4.4]},plc=A=>A&&A.plc||SQP,/* where they live: the square, or another file's place (13zy-ani-town) */spotR=(a,b,A)=>{const p=plc(A);if(p!==SQP)[a,b]=p.in;for(let i=0;i<8;i++){const w=rnd(0,2*PI),q=rnd(a,b),d=p.at(sin(w)*q,cos(w)*q);if(!(fpBlocked(d,groundH(d)+.01)>0))return d;}return null;},onRim=()=>{const w=rnd(0,2*PI),d=inkP(sin(w)*2.45,cos(w)*2.45).clone(),c=inkP(0,0).clone();return{b:d.clone().multiplyScalar(R+groundH(c)+RIM),u:d,f:c.sub(d).normalize(),perch:{k:'rim'}};};
ANK.bird('pigeon',{name:'Pigeon'});const PG=ANK.K.pigeon,PG0=PG.acts;ANK.solid('pigeon',[['Body',[0,.075,0],'Head',[0,.137,.032],.040]],{soft:1});
const down=(A,o={})=>{const d=spotR(3.3,7.2,A);if(!d)return;A.perch=null;A.q.push({k:'fly',b:d.clone().multiplyScalar(R+groundH(d)),h:o.h??rnd(.4,1),...o});};
const round=A=>{/* up, half round the square, and down again somewhere else */const p=plc(A),X=p.xz(A.d),w0=Math.atan2(X[0],X[1]),s=A.sd%2<1?1:-1;A.perch=null;A.q.length=0;for(let i=1;i<=3;i++){const w=w0+s*i*1.1,q=p.fl[0]+(A.sd%5),d=p.at(sin(w)*q,cos(w)*q);A.q.push({k:'fly',b:d.multiplyScalar(R+p.fl[1]+(A.sd%4)*.7),h:.2,sp:5,perch:i<3?null:null,turn:1});}down(A,{h:.2});};
Object.assign(PG,{max:12,flp:30,mouth:['Head',[0,.146,.096]],acts:{...PG.acts,fluff:{...PG.acts.fluff,f(P,t,k){PG0.fluff.f(P,t,k);P.wq*=.6;}},court:{any:1,dur:[2.4,4],/* a bow, chest out, round he goes (no recording of a coo yet: silent) */tick(A,t,dt){if(A.air||A.perch)return;A.f.applyAxisAngle(A.u,dt*2.6*(A.sd%2<1?1:-1)*(sin(t*2.2)>-.3?1:0)*A.a.k).normalize();},f(P,t,k){const c=up(.0,.35,.8,1.25,t%1.4);P.bp+=(.62*c-.30)*k;P.h[0]+=.40*c*k;P.nk+=.6*k;P.neck=k*(.55+.45*c);P.tl=.25*k*c;P.jaw=.12*k*c;P.l[0]+=.012*sin(t*13)*k;P.l[2]-=.012*sin(t*13)*k;P.lid=.25*c*k;}}},sp:.42,rn:.8,hop:null,st:.105,rst:.16,turn:7,fsp:5.4,fl:2.2,nr:7,eats:['fwheat','fcorn','frice','food','fflour','fbeans','f_popcorn'],crumb:0xd8d4c8,tints:[[1,1,1],[1.5,1.5,1.5],[.55,.55,.58],[1,1,1]],trees:0,
 flee(A){if(A.air)return;round(A);for(const O of ANK.L)if(O!==A&&O.K===PG&&!O.air&&O.p.distanceTo(A.p)<4)O.scare=1;},
 think(A){if(A.scare){A.scare=0;round(A);return;}if(A.leave){round(A);A.q.push({k:'fn',fn:A=>ANK.drop(A)});return;}
  if(A.perch){const w=ANK.pick(A,[[2,'preen'],[1.2,'sleep'],[2,'look'],[1,'fluff'],[1,'stretchw'],[2*A.thirst,'drink'],[.7,'scratch'],[1.8,'down']]);if(w==='down')down(A);else if(w)ANK.do(A,w,w==='sleep'?{dur:rnd(6,14)}:{});return;}
  const M=ANK.L.find(O=>O!==A&&O.K===PG&&!O.air&&!O.perch&&O.p.distanceTo(A.p)<1.6);
  const w=ANK.pick(A,[[4+3*A.hung,'peck'],[2.2,'walk'],[M?1.6:0,'court'],[.8,'preen'],[.8,'look'],[.5,'fluff'],[A.plc?0:1.1+A.thirst*2,'rim'],[.3,'sun']]);
  if(w==='rim'){A.q.push({k:'fly',...onRim(),h:.35});return;}
  if(w==='court'){/* round and round her, bowing; she has other things to do */const p=ANK.off(M.d,ANK.tang(_a.copy(A.d),M.d),.34).clone();if(ANK.free(p,A))ANK.go(A,p,.5);ANK.do(A,'court',{at:M.p.clone(),dur:rnd(2.2,4)});if(!M.s)ANK.do(M,'peck');else M.wt=min(M.wt,.5);return;}
  if(w==='walk'||w==='peck'){const Q=plc(A),X=Q.xz(A.d),far=Math.hypot(X[0],X[1])>Q.r,p=far?spotR(3.4,6,A):ANK.spot(A,A.d,.2,1.2);if(p)ANK.go(A,p);ANK.do(A,w==='peck'?'peck':'look',w==='peck'?{dur:rnd(1.4,4)}:{dur:rnd(.5,1.2)});return;}
  if(w==='sun'){ANK.do(A,'sleep',{dur:rnd(5,9)});return;}if(w)ANK.do(A,w);}});
/* a pigeon's head goes with its steps: forward, stands still in the air, forward */
{const p0=PG.pose;PG.pose=function(B,P,A,dt){const w=min(1,A.v/.25)*(A.air?0:1);if(w>.02){const c=A.ph*2%1,q=c<.35?ss(0,1,c/.35):1-(c-.35)/.65;P.nk-=.75*(q-.5)*w;P.h[0]+=.30*(q-.5)*w;for(let i=0;i<2;i++){const f=CRK.foot(A.ph+(i?.5:0),.6);P.l[i*2]+=f[0]*PG.st*.5*w;P.by+=0;A['pl'+i]=f[1]*.016*w;}P.bz+=.07*sin(A.ph*2*PI)*w;}p0(B,P,A,dt);
 /* a neck like a feather duster */const q=P.neck||0;if(q){B.s('NeckA',1+.75*q,1-.06*q,1+.65*q);}};}
{const l0=inkLife;let wt=0;inkLife=function(dt,tm){l0(dt,tm);if(!fp||fp.inRocket||flight||!LIV.you.on)return;if((wt-=dt)>0)return;wt=.4;const near=inkP(0,0).distanceTo(LIV.you.d)*R;let n=0;for(const A of ANK.L)if(A.K===PG&&!A.plc){n++;if(near>46&&!A.air){ANK.drop(A);n--;}}if(near<40&&n<N()&&!ANK.dev.none){const rim=Math.random()<.2?onRim():null,d=rim?rim.u:spotR(3.3,7.2);if(!d)return;const A=ANK.make('pigeon',{d});if(!A)return;A.sz=rnd(1.75,2.05);A.age=.01;if(near<30&&tm-(IKW.pg0||(IKW.pg0=tm))>4){A.p.copy(ANK.off(d,ANK.side(d,rnd(0,6)),14)).multiplyScalar(R+8);A.d.copy(A.p).normalize();A.y=8;A.q.push({k:'fly',...(rim||{b:d.clone().multiplyScalar(R+groundH(d))}),h:.6});}else if(rim){A.perch=rim.perch;A.p.copy(rim.b);A.u.copy(rim.u);A.f.copy(rim.f);}}};}
/* food in your hand goes before stroking it: the small text and the right click are the offer's (11c) */
{const r0=inkReach;inkReach=function(){const q=r0();if(q&&q.k==='pet'){const O=LIV.offerNow();if(O&&(O.K.k==='ink'||O.K.k==='pigeon'))return null;}return q;};}
}
