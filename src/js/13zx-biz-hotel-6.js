/* ---------- the things of the skill Hotel at work: places, jobs, poses, small shapes, sounds ----------
   HTX.U[type] = what guests do with it: n name, at 'in the sauna' (books), ev / mo how gladly in the evening / morning (number or (V,N,f)=>number), pay × 4 = share of a night's price (HTX.pay; the 4 is set so that a hotel with all things earns about what it earns without them: HTBAL), hx how much happier he leaves, sv 1 somebody serves him there (the bellhop or the player),
     adult 1 no children, slots(q,Q,E) its places, use*(V,N,m,f,s,bad) the visit itself (13zx-biz-hotel-7), late(V,f,H,dt) every frame. T, pose, tx, ic, by(f,q) = the job of who serves (seconds, pose, words, icon, where he stands while at it), run(V,q,w,dt) meanwhile.
   A place at work f (V.fs, found by the survey, kept over a rebuild by its key): {k item, t type, l storey, p where, m the let room it stands in (only its guest uses it) or null, slots [{s spot, E seat, who, in 1 while it's used}], sv where who serves stands, n portions left}.
   The stay (13n5fb3b) calls HTX.eve before the bed and HTX.morn when he has left his room (it's free again meanwhile): a guest leaves his room, uses a thing, pays (bzPay; HTX.due takes a part of it off the night's price) and is happier (N.hx). N.hf = {f,s} where he is just now.
   Served: ask() puts a request into V.hq {n,N,f,s,st wait → run → done}, HTX.jobs makes the job 'ht'+n of it. Lobby seats (V.hseat) = chairs and sofas outside the let rooms, with .tp when a table stands before them.
   The state of the thing itself (its moving parts) is H = object.userData.ht (13zx-biz-hotel-1). Tests: tools/biz/hotel-things.js; HTX.force = 'htbar' sends everybody there. */
Object.assign(HTX,{U:HTX.U||{},n:0,force:null});
{
const V3=THREE.Vector3,cl=BZV.cl,rnd=BZV.rnd,K=BZV.K.hotel,H_=BZV.H,G_=RSL.geo,ME=BZV.ME,PI=Math.PI,U=HTX.U,first=!HTX.live;HTX.live=1;
const pick=HTX.pick=L=>L[Math.floor(Math.random()*L.length)],up=HTX.up=(p,h)=>p.clone().addScaledVector(p.clone().normalize(),h);
/* ================= sounds ================= real things only: 10c says how a line is written */
cues({/*cues*/
htKey:'kn-impact-metal-light-000 .30 r1.5 + kn-impact-metal-light-003 .22 r1.8 @.09',                 /* a key off its hook */
htDial:'mechanical-ratchet-light .34 r1.1 + mechanical-ratchet-light .34 r1.25 @.36 + mechanical-ratchet-light .30 r1.05 @.74', /* the dial of a telephone */
htDoor:'kn-door-close-2 .26 r1.15 ~.04',
htOpen:'kn-door-open-1 .24 r1.15 ~.04',
htSteam:'gd-steam .30 ~.06 d1.6',                                                                     /* water on hot stones, the coffee machine */
htSplash:'props-splash .55 r.85 ~.05 + bol-water .22 d1.2 @.1',
htBub:'bol-water .13 ~.08 d1.9',                                                                      /* the hot tub bubbles */
htIce:'ck-clink .13 r1.7 ~.06 + foley-glass-touch .22 r1.5 ~.08 @.05',                                /* ice in the shaker */
htPour:'ck-pour .34 ~.04 d1.1',
htGlass:'foley-glass-slide .42 r1.1 ~.05',
htPlate:'kn-impact-plate-light-000|kn-impact-plate-light-002|kn-impact-plate-light-003 .22 r1.1 ~.06',
htLid:'kn-impact-metal-light-001 .24 r.9 ~.04 + foley-glass-slide .2 r.8 @.04',                        /* a silver dome */
htSnip:'mechanical-latch-light .26 r1.95 ~.06 + mechanical-latch-light .20 r2.15 ~.06 @.10',           /* the barber's scissors */
htKnead:'foley-fabric-touch .50 r.8 ~.08 + foley-fabric-slide .22 r.8 @.05 d.3',
htBuff:'foley-fabric-slide .42 r1.9 ~.06 d.16 + foley-fabric-slide .38 r1.7 ~.06 @.15 d.16',           /* the cloth over the shoe */
htHit:'kn-impact-punch-medium-000|kn-impact-punch-medium-001|kn-impact-punch-medium-002 .40 ~.06',
htHard:'kn-impact-punch-heavy-000|kn-impact-punch-heavy-001 .46 ~.04',
htRun:'impact-light-soft .26 r1.25 ~.08',                                                             /* a foot on the belt */
htBelt:'belt-run .13 r1.35 ~.03 d1.7',
htBar:'kn-impact-metal-medium-000 .26 r.9 ~.04 + kn-impact-metal-light-001 .18 r.9 @.05',              /* the weights come down */
htDrum:'gd-water .15 r.8 ~.05 d1.9 + belt-run .07 r.8 d1.9',                                          /* the washing goes round */
htFold:'foley-fabric-slide .45 ~.05 + foley-fabric-touch .4 @.2',
htMap:'foley-paper-slide .5 + foley-paper-touch .5 @.25',
htBell:'props-shop-bell .22 r1.25 ~0',                                                                /* the bell on the desk */
htClap:'celebration-applause-small .22 d2.2'
/*end*/});
/* ================= small shapes ================= in hands and on tables */
const cap=(K,P,n,m,o={})=>K.lathe(P,n,m,{cap:0,...o});
Object.assign(BZH.MK,{
 htplate:K=>{cap(K,[[.001,0],[.060,.001],[.112,.012],[.118,.018],[.110,.019],[.058,.008],[.001,.008]],28,cS(0xfdf6e2));cap(K,[[.096,.0155],[.104,.0185],[.110,.0195]],28,cS(0x3a7fa8));},
 htbrk:K=>{K.ball(-.040,.013,.028,.040,.006,.034,cS(0xfffaf0),{seg:12});K.ball(-.062,.013,.008,.022,.005,.022,cS(0xfffaf0),{seg:9});K.ball(-.042,.020,.028,.016,.010,.016,cS(0xf6b62e),{seg:10});for(let i=-2;i<3;i++){const a=i*.44;K.ball(.036+Math.sin(a)*.046,.024-Math.abs(i)*.003,.050-Math.cos(a)*.046,.022-Math.abs(i)*.005,.018-Math.abs(i)*.003,.020,cS(i&1?0xc67f30:0xd9963f),{seg:9});}
   for(const z of[-.046,-.066])K.tube([[-.055,.013,z],[-.034,.021,z+.004],[-.012,.012,z],[.010,.021,z+.003],[.030,.013,z]],.0068,6,cS(z<-.05?0xb8402c:0xd86a4a));for(let i=0;i<5;i++)K.ball(.056+.013*Math.cos(i*2.4),.018+(i>3?.012:0),-.040+.013*Math.sin(i*2.4),.0095,.0095,.0095,cS(i%2?0xc8202c:0x3f4a9a),{seg:7});},
 htcup:K=>{cap(K,[[.001,0],[.022,.001],[.026,.010],[.036,.028],[.041,.058],[.037,.060],[.032,.050],[.001,.050]],18,cS(0xfdf6e2));cap(K,[[.0362,.030],[.0395,.036],[.0392,.042]],18,cS(0xd8402c));cap(K,[[.001,.0515],[.033,.0510]],14,cS(0x5a3220));K.tube([[.038,.050,0],[.060,.046,0],[.056,.024,0],[.034,.022,0]],.0055,6,cS(0xfdf6e2));},
 htglass:K=>{const g=cS(0xd9ecf2);cap(K,[[.001,0],[.036,.002],[.034,.007],[.007,.012],[.006,.060],[.048,.112],[.050,.118],[.045,.117],[.001,.070]],20,g);cap(K,[[.001,.076],[.040,.106],[.001,.107]],18,cS(0xf0703a));K.ball(.022,.114,0,.011,.011,.011,cS(0xd8202a),{seg:9});K.tube([[-.030,.090,.004],[.034,.128,0]],.0022,5,cB());cap(K,[[.001,0],[.024,.001],[.024,.004],[.001,.005]],14,cS(0xf6c93a),{y:.110,x:-.040});},
 htshk:K=>{const m=cM(0xd4dae6);cap(K,[[.001,-.100],[.034,-.099],[.038,-.092],[.046,.030],[.049,.036],[.047,.044],[.044,.048],[.041,.078],[.026,.100],[.025,.106],[.027,.108],[.026,.130],[.001,.134]],24,m);for(const y of[-.055,-.020,.012])cap(K,[[.0405+(y+.1)*.055,y-.005],[.0435+(y+.1)*.055,y],[.0405+(y+.1)*.055,y+.005]],24,cB());},
 htrag:K=>{const c=cF(0xf6c95a);for(let i=0;i<7;i++){const x=(i-3)*.045,y=-.030+.0042*(i-3)*(i-3);K.push();K.mv(x,y,0);K.rz((i-3)*.17);K.box(.050,.011,.094-.004*Math.abs(i-3),i%2?c:cF(0xe8b03e),{y:-.005,b:.004,bot:1});K.pop();}},
 htsciss:K=>{const m=cM(0xd4dae6);for(const s of[-1,1]){K.tube([[s*.018,-.030,0],[-s*.004,.030,0],[-s*.012,.098,0]],[.0055,.0060,.0016],6,m);const P=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI*2;P.push([s*.028+Math.cos(a)*.017,-.046+Math.sin(a)*.021,0]);}K.tube(P,.0048,5,cS(0x2a2a32));}K.ball(0,.022,0,.0075,.0075,.006,cB(),{seg:7});},
 htcape:K=>{const L=[[.082,.262],[.100,.250],[.160,.190],[.215,.090],[.262,-.030],[.292,-.150],[.280,-.152],[.200,.080],[.140,.180],[.074,.248]];cap(K,L,30,cF(0xfdf6e2));for(const[r,y]of[[.128,.226],[.192,.139],[.241,.030],[.279,-.090]])cap(K,[[r,y+.012],[r+.007,y],[r+.002,y-.013]],30,cF(0x3a7fa8));cap(K,[[.080,.250],[.094,.262],[.090,.280],[.076,.276]],24,cF(0xd8402c));},
 httowl:K=>{const c=cF(0xfdf6e2),d=cF(0x5fa8c8);K.box(.36,.026,.34,c,{y:-.004,b:.012,bot:1});for(const s of[-1,1]){K.push();K.mv(s*.180,.006,0);K.rz(s*-1.18);K.box(.15,.022,.34,c,{x:s*.070,y:-.011,b:.010,bot:1});K.pop();}for(const z of[-.13,.13])K.box(.362,.0275,.024,d,{z,y:-.003,b:.004,bot:1});},
 htsnow:K=>{cap(K,[[.001,0],[.052,.001],[.055,.010],[.044,.026],[.040,.034],[.001,.036]],20,cS(0x8a3a2a));cap(K,[[.054,.008],[.057,.012],[.052,.017]],20,cB());K.ball(0,.070,0,.044,.044,.044,cS(0xbfe4f2),{seg:16});K.ball(-.012,.052,.036,.016,.020,.012,cS(0xffffff),{seg:8});K.ball(.014,.050,.036,.013,.016,.011,cS(0x3f8a4a),{seg:8});for(let i=0;i<7;i++)K.ball(Math.cos(i*2.4)*.034,.072+.026*Math.sin(i*1.7),.022+.014*Math.sin(i*2.4),.0042,.0042,.0042,cS(0xffffff),{seg:5});},
 htbox:K=>{const w=cW(0xc8924e),d=cW(0x9a6630);for(const z of[-.15,.15])for(const y of[.012,.100])K.box(.50,.075,.022,y>.05?w:d,{y,z,b:.005,bot:1});for(const x of[-.24,.24])for(const y of[.012,.100])K.box(.022,.075,.30,y>.05?d:w,{x,y,b:.005,bot:1});for(let i=0;i<4;i++)K.box(.118,.022,.34,i%2?w:d,{x:-.186+i*.124,y:.178,b:.005,bot:1});for(const x of[-.225,.225])for(const z of[-.135,.135])K.box(.030,.176,.030,d,{x,z,b:.004,bot:1});for(const x of[-.22,.22])for(const y of[.050,.138])K.ball(x,y,.163,.008,.008,.005,cM(0x8a8f9c),{seg:6});},
 htcase:K=>{const c=cS(0x9a5a2a),d=cS(0x5a3218);K.box(.42,.28,.15,c,{y:.004,b:.024,bot:1});for(const x of[-.115,.115])K.box(.032,.286,.156,d,{x,y:.001,b:.005,bot:1});for(const x of[-.198,.198])for(const y of[.024,.262])K.ball(x,y,0,.022,.022,.077,cB(),{seg:8});K.tube([[-.055,.284,0],[-.045,.322,0],[.045,.322,0],[.055,.284,0]],.0095,7,d);for(const x of[-.115,.115])K.box(.030,.024,.010,cB(),{x,y:.180,z:.080,b:.003,bot:1});K.box(.10,.065,.004,cS(0xf6d06a),{x:.01,y:.10,z:.077,b:.001,bot:1});},
 htpalm:K=>{cap(K,[[.001,0],[.046,.001],[.048,.008],[.040,.016],[.001,.018]],18,cB());K.tube([[0,.014,0],[.010,.060,0],[-.002,.108,0]],[.010,.006],7,cW(0xa8743a));for(let i=0;i<7;i++){const a=i/7*6.283,c=Math.cos(a),s=Math.sin(a);K.tube([[0,.108,0],[c*.030,.126,s*.030],[c*.062,.106,s*.062]],[.006,.0085,.002],5,cS(i%2?0x3f8a3a:0x56a84a));}for(const s of[-1,1])K.ball(s*.010,.100,.008,.008,.008,.008,cS(0x7a4a26),{seg:7});}
});
/* ================= poses ================= */
/* the bar's way up: 0 on its rack, .45 at the chest, 1 overhead (seconds into a lift of 4.6) */
HTX.lift=u=>{const c=u%4.6;return c<.6?0:Math.max(0,.45*pS(.6,1.15,c)+.55*pS(1.6,2.15,c)-pS(3.3,4.0,c));};
/* where the bar is then: height, and how far before him */HTX.barAt=k=>{const e=k*k*(3-2*k);return[.78+.77*e,.18*(1-pS(.70,1,e))+.055*_S(PI*e),e];};
HTX.PUNCH=.46;
Object.assign(POSE,{
 /* runs and stays where he is */htjog(T,a,u,N,Y){const v0=N.v,p0=N.ph;N.v=2.25*N.sc;const w=a*pplGait(N)[2]*6.283185;N.ph=w;T.fill(0);T[51]=1;T[50]=-1;pWalk(T,N,Y,a);N.v=v0;N.ph=p0;T[32]+=.030*Math.abs(_S(w));T[33]+=.07;for(const s of[-1,1]){const q=(s<0?-1:1)*_K(w-.3),f=Math.max(0,q);hnd(T,s,.158-.045*f,.650+Y+.080*q,.060+.150*q,[-.35*f,.55+.40*q,.85-.30*q],[-1,.05,0],.98,.22);}const p=_S(w);headT(T,.06*p,-.05,.03*p);mth(T,p>0?PPM.o:PPM.grin,.8);T[47]=.7;brow(T,.25,.1);},
 /* left, right, left, right, and a big one: a blow lands .42 into each */htbox(T,a,u,N,Y){const c=u/HTX.PUNCH,n=Math.floor(c),k=c-n,s=n%2?-1:1,big=n%6===5?1.35:1,j=pS(.16,.42,k)*(1-pS(.55,.96,k)),an=pBump(0,.24,k),b=_S(a*8.6);feet(T,.085,.13,.100,-.12,.38);T[1]=.018*Math.max(0,b);T[5]=.018*Math.max(0,-b);T[3]=T[7]=.22;
   for(const e of[1,-1]){const q=e===s?j:0,w=e===s?an:0;hnd(T,e,pM(.095,.030,q),pM(.850,.885,q)+Y-.02*w,pM(.175,.43*Math.sqrt(big),q)-.06*w,pV([-.30,.95,.15],[-.12,.05,1],q),pV([-1,0,-.25],[-.25,-1,0],q),.98,pM(.25,.60,q));}body(T,-.050+.012*b,.10+.10*j*big,.04*s*j,-.36*s*j*big+.12*s*an,.07,0,.02*s*j,.035*j);headT(T,.22*s*j,-.02,.04*b);mth(T,j>.35?PPM.o:PPM.flat,.9);brow(T,-.35,.55);T[46]=.18;},
 /* up with the bar, arms straight, it trembles, down again */htpress(T,a,u,N,Y){const k=HTX.lift(u),[y,z,e]=HTX.barAt(k),q=1/N.sc,t=PI/2*Math.min(1,e*1.15),c=u%4.6,j=k>.9?.010*_S(a*31):0,dip=pBump(.25,.75,c)+.8*pBump(1.45,1.80,c),st=k>.05?1:0;feet(T,.115,.02,.115,.02,.35);T[1]=T[5]=0;
   for(const s of[-1,1])hnd(T,s,.27,y*q-.055+j*s,z*q-.02,[-.04,_S(t),_K(t)],[0,-_K(t),_S(t)],.96,.30+.25*(1-e));body(T,-.03-.085*dip+.02*e,.22*(1-pS(0,.45,k))-.05*e,j,0,.10*(1-e)-.05*e,0,j,-.03*(1-e));headT(T,0,.10*(1-e)-.10*e,j*3);T[46]=st?.55:.15;T[47]=st*.9;mth(T,k>.9?PPM.frown:st?PPM.flat:PPM.o,1.1);brow(T,-.3,.55*st);},
 /* leans in and works along a back, one hand after the other */htknead(T,a,u,N,Y){const w=a*4.6,q=1/N.sc,h=(N.hty||.98)*q;for(const s of[-1,1]){const k=.5+.5*_S(w+(s>0?0:PI)),r=.5+.5*_K(w+(s>0?0:PI));hnd(T,s,.075+.025*k,h+.030-.045*k,.375+.075*r,[-.25,-.38,.9],[0,-1,.12],.20+.55*k,.42);}feet(T,.10,.07,.10,-.06,.25);body(T,-.03+.012*_S(w*2),.26+.05*_S(w*.5),.02*_S(w),.10*_S(w),.10,0,.012*_S(w),-.05);headT(T,.05*_S(w*.5),.16,.05*_S(a));T[45]=-.5;mth(T,PPM.smile);brow(T,.1,.1);},
 /* cuts here, steps back a little, a look, cuts there */htsnip(T,a,u,N,Y){const c=(a*.16)%1,bk=pS(.70,.78,c)*(1-pS(.94,1,c)),x=.05*_S(a*1.3),q=(N.hty||1.22)/N.sc,sn=.5+.5*_S(a*17)*(1-bk);hnd(T,1,.085+x,pM(q,.84+Y,bk),pM(.385,.27,bk),[-.45,.35,.9],[-.8,-.3,-.2],.62+.22*sn,.55);hnd(T,-1,.100-x,pM(q-.04,.74+Y,bk),pM(.37,.23,bk),[-.4,.40,.85],[-.9,-.25,-.1],.55,.55);feet(T,.08,.05,.08,-.05,.28);body(T,.01-.02*bk,.10-.16*bk,.05*_S(a*1.3),-.06*_S(a*1.3),.04,.05*_S(a*1.3),.02*_S(a*1.3));headT(T,.10*_S(a*1.3),.02-.05*bk,.14*_S(a*1.3)+.12*bk);mth(T,bk>.5?PPM.grin:PPM.flat,.8);T[46]=.25*(1-bk);brow(T,.35*bk+.1,.25*(1-bk));},
 /* the cloth flies over the shoe */htbuff(T,a,u,N,Y){const w=a*13,x=.085*_S(w),q=(N.hty||.60)/N.sc,sd=pHold(a*.9)*.07;for(const s of[-1,1])hnd(T,s,.150+s*(x+sd),q+.028*Math.cos(w)*s,.36,[-.12,-.55,.85],[-.45,-.75,-.2],.92,.35);feet(T,.11,.12,.10,-.08,.30);T[3]=0;T[7]=.55;T[5]=.03;body(T,-.10,.42,.03*_S(w),-.12*_S(w)-.3*sd,.16,.03*_S(w),0,-.06);headT(T,.04*_S(w)+sd,.10,.03*_S(w));T[45]=-.5;mth(T,_S(a*1.7)>.2?PPM.o:PPM.smile,.55);brow(T,.2,0);},
 /* the shaker beside his ear, the whole body goes along */htshake(T,a,u,N,Y){const o=pS(1.9,2.4,u),w=a*25,k=1-o,j=_S(w)*.034*k;hnd(T,1,pM(.095,.10,o),pM(.965,.700,o)+Y+j,pM(.165,.27,o)+j*.8,pV([-.35,.85,.35],[-.3,.1,1],o),[-.95,.05,-.2],.72,.62);hnd(T,-1,pM(-.035,.10,o),pM(.925,.690,o)+Y+j,pM(.185,.27,o)+j*.8,pV([-.45,.80,.35],[-.3,.1,1],o),[-.95,-.05,-.2],.72,.55);body(T,-.02+.016*_S(w*.5)*k,.02,-.05*k,-.22*k+.05*_S(a*3.2),-.03,-.07*k+.05*_S(a*3.2)*k,.028*_S(a*3.2)*k);headT(T,.12*k,-.02,.10*_S(a*3.2)*k);mth(T,PPM.grin,1);T[47]=.5;brow(T,.45,-.1);},
 /* face down on the table: eyes shut, he sinks in with every stroke */htprone(T,a,u,N,Y){const w=a*4.6;feet(T,.055,0,.055,0,.22);T[3]=T[7]=1.0;for(const s of[-1,1])hnd(T,s,.205,.480+Y,-.030,[.06,-1,0],[-1,0,.1],.22,.10);body(T,.006*_S(w),0,.012*_S(w*.5),.02*_S(w*.5),-.02);headT(T,0,-.05,.03*_S(w*.5));T[46]=1;T[47]=.5;mth(T,_S(a*1.1)>.3?PPM.o:PPM.smile,.7);brow(T,.3,-.1);},
 /* a plate on the left hand, the right one picks */htpick(T,a,u,N,Y){const c=(u*.62)%1,k=pS(.06,.34,c)*(1-pS(.52,.84,c)),n=Math.floor(u*.62)%3,x=(n-1)*.10,h=.905/N.sc;hnd(T,-1,.105,.665+Y,.235,[-.35,.05,1],PPU,.16,.28);hnd(T,1,pM(.030,.120+x,k),pM(.770+Y,h+.05,k)+.07*_S(k*PI),pM(.255,.44,k),[-.25,-.62,.75],[-.55,-.80,-.1],c>.36&&c<.84?.78:.35,.45);body(T,-.012,.06+.16*k,0,-.10*k-.6*x*k,.05,0,.01,-.02*k);headT(T,.10*k+x,.16+.05*_S(a*2),.05);T[45]=-.45;mth(T,k>.5?PPM.o:PPM.smile,.9);brow(T,.45*k,0);},
 /* standing, a cup: blows on it, sips, ah */htsip(T,a,u,N,Y){const c=(u*.24)%1,k=pS(.10,.24,c)*(1-pS(.52,.66,c)),t=pS(.28,.36,c)*(1-pS(.46,.52,c)),ah=pBump(.62,.86,c);hnd(T,1,pM(.135,.060,k),pM(.690,.960,k)+Y,pM(.215,.205,k),pV([-.35,.10,1],[-.70,.35,.55],k),pV([-.95,.1,-.1],[-.55,.05,-.8],k),.74,.25+.4*k);hnd(T,-1,.130,.600+Y,.10,[-.6,-.2,.6],[-.1,.5,-1],.35,.5);headT(T,.02,.05-.24*t,0);mth(T,t>.3?PPM.o:ah>.3?PPM.grin:PPM.smile,.8);T[46]=.85*t;brow(T,.45*ah+.2*t,0);T[53]=0;},
 /* on the bench in the heat: elbows on his knees, wipes his face, puffs */htswt(T,a,u,N){const c=(a*.115)%1,k=pS(.08,.18,c)*(1-pS(.40,.52,c)),x=pS(.18,.38,c),pf=pBump(.60,.80,c),b=_S(a*1.5);T[2]+=.02;T[6]+=.02;T[0]=-.12;T[4]=.12;body(T,T[32]+.006*b,.30-.22*k-.16*pf,.02*_S(a*.6),0,.16-.12*k,0,0,-.02);hnd(T,-1,.120,.185,.275,[-.45,-.55,.7],[-.2,-.8,-.4],.45,.55);hnd(T,1,pM(.120,.02+.11*x,k),pM(.185,.700,k),pM(.275,.190,k),pV([-.45,-.55,.7],[-1,.30,-.15],k),pV([-.2,-.8,-.4],[.2,0,-1],k),pM(.45,.12,k),pM(.55,.85,k));headT(T,-.12*k,.10-.16*k-.18*pf,-.08*k);T[46]=.5+.45*k;T[47]=1;mth(T,pf>.2||k>.4?PPM.o:PPM.smile,.7+.4*pf);brow(T,.25,-.2);},
 /* the piano of the house: its keys lie lower than Bolon's */htpno(T,a,u,N,Y){POSE.piano(T,a,u,N,Y);T[9]-=.11;T[21]-=.11;},
 /* morning exercise: all to the same count (BZV.t): arms up, down to the toes, sideways, on the spot */htgym(T,a,u,N,Y){const B=BZV.t*1.5+((N.hgo||0)%3)*.02,n=Math.floor(B/8)%4,k=B%1,e=B%2<1?pS(0,.55,k):1-pS(0,.55,k),s1=B%4<2?1:-1;
   if(n===0){feet(T,.07+.10*e,0,.07+.10*e,0,.3);for(const s of[-1,1])hnd(T,s,.17+.05*e*(1-e)*4,pM(.50,1.17,e)+Y,.05-.03*e,[.45*(1-e)+.1,2*e-1,.1],[-1+e*1.2,0,e],.12,.3+.5*e);body(T,.045*pBump(0,.5,k),-.03*e,0,0,-.04*e);headT(T,0,-.12*e);}
   else if(n===1){feet(T,.10,0,.10,0,.2);for(const s of[-1,1])hnd(T,s,.11,pM(1.10,.20,e)+Y*(1-e),pM(.02,.30,e),pV([0,1,.1],[0,-1,.35],e),pV([-1,0,0],[-1,0,0],e),.1,.4);body(T,-.02-.03*e,.95*e-.05,0,0,.42*e-.04,0,0,-.10*e);headT(T,0,.25*e-.10*(1-e));}
   else if(n===2){feet(T,.13,0,.13,0,.25);for(const s of[-1,1]){const w=s===s1?1-e:e;hnd(T,s,pM(.17,.06,s===-s1?e:0),pM(.52,1.13,s===-s1?e:0)+Y,.05,s===-s1?pV([.1,-1,.1],[-.65,.75,.1],e):[-.5,-.6,.3],[-1,0,.1],.2,.6);}body(T,-.01,0,.20*s1*e,0,0,.26*s1*e,-.03*s1*e);headT(T,0,-.02,.16*s1*e);}
   else{const w=B*PI,q=_S(w);feet(T,.075,0,.075,0,.2);T[1]=.17*Math.max(0,q);T[5]=.17*Math.max(0,-q);T[3]=T[1]*2;T[7]=T[5]*2;for(const s of[-1,1]){const g=(s>0?1:-1)*q;hnd(T,s,.155,.62+Y+.09*g,.09+.11*g,[-.1,.5+.4*g,.8],[-1,0,0],.95,.25);}body(T,.018*Math.abs(q),.03,.03*q,.12*q,0);headT(T,0,-.05,.03*q);}
   mth(T,k<.45?PPM.o:PPM.grin,.9);T[47]=.55;brow(T,.3,0);}});
PSEAT.add('htswt');PSEAT.add('htpno');
/* ================= places ================= */
const O=HTX.O=f=>objs.items.get(f.k)||f.o,sz=HTX.sz=f=>(state.items[f.k]||f.r).sz||1,sty=HTX.sty=f=>{const r=state.items[f.k]||f.r;return styOf(r).id;};
/* a point and a direction of the thing itself (metres, +z = its front) */
const at=HTX.at=(f,x,y,z)=>{const o=O(f),s=sz(f);o.updateWorldMatrix(true,false);return o.localToWorld(new V3(x*s,y*s,z*s));};
const flat=(d,p)=>{const u=p.clone().normalize();return d.addScaledVector(u,-d.dot(u)).normalize();};
const dir=HTX.dir=(f,x,z)=>flat(new V3(x,0,z).transformDirection(O(f).matrixWorld),f.p);
/* how high one stands on it there */
const _r=new THREE.Raycaster(),STEP={httread:.20,htphone:.07,htsauna:.16,htlift:0};
HTX.flr=(f,x,z,y1=1.0)=>{const o=O(f),k=sty(f)+'|'+x+'|'+z;if(f.fl&&f.fl[k]!=null)return f.fl[k];if(!o||!o.userData.ht)return STEP[f.t]||0;const a=at(f,x,y1,z),b=at(f,x,0,z);_r.set(a,b.clone().sub(a).normalize());_r.far=a.distanceTo(b)+.05;const h=_r.intersectObject(o,true).find(h=>h.object.visible&&h.object.material&&!h.object.material.transparent&&!h.object.userData.ink&&!h.object.isSprite),y=h?Math.max(0,Math.min(.6,y1-h.distance/sz(f))):0;(f.fl=f.fl||{})[k]=y;return y;};
const seats=(q,Q)=>{const Z=stySeat(q.r),s=q.r.sz||1;if(!Z)return[];return Z.at.map(([x,z,t=0])=>{const p=q.o.localToWorld(new V3(x*s,Z.h*s-(Z.soft?.05:0),z*s));return{p,f:flat(new V3(Math.sin(t),0,Math.cos(t)).transformDirection(q.o.matrixWorld),p),up:new V3(0,1,0).transformDirection(q.o.matrixWorld),l:q.l,at:Q.id,kind:'chair',x,z};});};
HTX.survey=function*(W,Q,L,room){const F=[],S=[],tabs=l=>Q.items.filter(q=>q.l===l&&/table|desk/.test(q.r.type)&&!/nightstand/.test(q.r.type)).map(q=>q.o);
  for(const q of Q.items){const t=q.r.type,u=U[t];if(!u||!u.slots)continue;const m=room.get(q.k)||null,f={key:q.k,k:q.k,t,l:q.l,p:q.p.clone(),r:q.r,o:q.o,m,slots:[],sv:null,off:0},E=seats(q,Q);u.slots(q,Q,f,E);f.slots=f.slots.filter(s=>s&&s.s);f.shut=!f.slots.length&&!u.staff?1:0;if(m){(m.hth=m.hth||[]).push(t);}F.push(f);yield;}
  /* seats of the lobby, the bar's guests and those who had breakfast */
  for(const q of Q.items){if(room.has(q.k)||U[q.r.type]||S.length>=16||HS_KIND[q.r.type]==='bed'||/^mg|piano/.test(q.r.type))continue;let E=seats(q,Q);if(!E.length&&(q.r.type==='chair'||q.r.type==='sofa2')){const h=q.r.type==='chair'?.46:.42,z=q.r.type==='chair'?0:.13,p=q.o.localToWorld(new V3(0,h,z));E=[{p,f:flat(new V3(0,0,1).transformDirection(q.o.matrixWorld),p),up:new V3(0,1,0).transformDirection(q.o.matrixWorld),l:q.l,at:Q.id,kind:'chair',x:0,z}];}if(!E.length)continue;
    const T_=tabs(q.l);E.forEach((e,i)=>{const[X,Y]=Q.xzl(Q.F,e.p,q.l),n=Q.near(Q.GL[q.l],X,Y,1.1);if(!n)return;e.s=Q.spot(n[0],n[1],e.p,q.l);e.k=q.k;e.key=q.k+'|'+i;const tp=T_.length?G_.plateSpot(e.p,e.f,Q.F,T_):null;if(tp){e.tp=tp.p;e.kind='table';}S.push(e);});yield;}
  if(HTX.evening)yield*HTX.evening(W,Q,room,F);
  W.fsN=F;W.hseatN=S;};
/* the same thing keeps its object: whoever is there goes on */
HTX.merge=(old,L)=>{const M=new Map((old||[]).map(f=>[f.key,f])),R_=L.map(n=>{const o=M.get(n.key);if(!o)return n;M.delete(n.key);const sl=n.slots.map((s,i)=>{const z=o.slots&&o.slots[i];return z?Object.assign(z,s):s;});const N_=o.n;Object.assign(o,n);if(o.slots)o.slots=sl;if(N_!=null)o.n=N_;o.fl=null;o.off=0;return o;});for(const o of M.values())o.off=1;return R_;};
/* the rooms keep their objects too (BZV.merge) */HTX.built=V=>{for(const f of V.fs)if(f.m)f.m=(V.sh||[]).find(m=>m.key===f.m.key)||f.m;};
/* ================= who may, who wants ================= */
const serveable=HTX.serveable=V=>(bzSave('hotel').staff.bell||0)>0||BZV.near(V);
HTX.can=(V,N,m,f)=>{const u=U[f.t];return!!(u&&u.use&&!f.off&&(f.virt||state.items[f.k])&&(!f.m||f.m===m)&&!(N&&u.adult&&N.kid)&&!(u.sv&&(!f.sv||!serveable(V)||/* nobody waits behind others for the one bellhop */(V.hq||[]).filter(q=>q.st!=='done').length>=(bzSave('hotel').staff.bell||0)+(BZV.near(V)?1:0)))&&!(f.n!=null&&f.n<=0)&&f.slots.some(s=>!s.who)&&!(u.sv&&!u.many&&f.slots.some(s=>s.who)));};
HTX.choose=(V,N,m,w,only)=>{const C=[],cnt={};for(const f of V.fs||[]){const u=U[f.t];if(!HTX.can(V,N,m,f)||N.hd&&N.hd[f.t]||only&&!only(u,f))continue;let a=typeof u[w]==='function'?u[w](V,N,f):u[w]||0;if(HTX.force)a=f.t===HTX.force?1:0;if(!(a>0))continue;cnt[f.t]=(cnt[f.t]||0)+1;C.push([f,f.slots.find(s=>!s.who),a]);}
  let z=0;for(const c of C)z+=c[2]/=cnt[c[0].t];let r=Math.random()*z;for(const c of C)if((r-=c[2])<=0)return c;return null;};
/* a seat in the lobby (tab: at a table), else in his room */
HTX.seat=(V,N,m,p,tab)=>{const L=(V.hseat||[]).filter(e=>!e.off&&!e.who&&(!tab||e.tp)&&state.items[e.k]).sort((a,b)=>a.p.distanceTo(p)-b.p.distanceTo(p));if(L.length){L[0].who=N;N.he=L[0];return L[0];}return(tab?m.eat:m.chair)||null;};
/* ================= a visit ================= */
const free=HTX.free=N=>{const h=N.hf;if(h){if(h.s.who===N){h.s.who=null;h.s.in=0;}N.hf=null;}if(N.he){if(N.he.who===N)N.he.who=null;N.he=null;}N.hw=null;};
/* what he pays goes to the hotel at once; a part of it comes off the price of the night (HTX.due) */
HTX.pay=(V,N,m,f,k=1)=>{const u=U[f.t],n=Math.max(1,Math.round(H_.night(V,m)*u.pay*4*k*(N.rich||1)*(N.kid?.7:1)));bzPay(V,N,n);N.hp=(N.hp||0)+n;N.hx=(N.hx||0)+u.hx;HTX.tally(f.t,n);BZH.bub(N,'heart',1.4);};
HTX.tally=(t,n)=>{const D=bzSave('hotel').day,A=D.ht=D.ht||{},e=A[t]=A[t]||[0,0];e[0]++;e[1]+=n;};
HTX.visit=function*(V,N,m,f,s,gone){const bad=()=>gone()||!!V.bye||!!f.off||!f.virt&&!state.items[f.k];if(s.who&&s.who!==N){s=f.slots.find(q=>!q.who);if(!s)return 0;}s.who=N;N.hf={f,s};(N.hd=N.hd||{})[f.t]=1;f.nd=(f.nd||0)+1;yield{go:s.s};let ok=0;if(!bad())ok=yield*U[f.t].use(V,N,m,f,s,bad);free(N);return ok;};
/* evening: instead of what he would have done in his room, and he sleeps a little less for it, or the rooms would stand full without earning */
HTX.eve=function*(V,N,m,gone,t){if(!V.fs||!V.fs.length)return;const t0=V.t;let k=Math.random()<.74?Math.random()<.18?2:1:0;if(HTX.force)k=1;for(;k>0&&!gone()&&!V.bye;k--){const c=HTX.choose(V,N,m,'ev');if(!c)break;if(t&&!c[0].m)t.length=0;yield*HTX.visit(V,N,m,c[0],c[1],gone);}N.hm=V.t-t0;};
HTX.short=N=>{const k=Math.min(44,N.hm||0);N.hm=0;return k;};
/* morning, his room is free again: the suitcase waits by the desk, breakfast, then perhaps something else. m0 = his room without its seats; d the price of the night */
HTX.morn=function*(V,N,m,d){N.due=HTX.due(V,N,m,d);if(!V.fs||!V.fs.length||V.gone||V.bye)return;const gone=()=>!!V.gone,M={...m,eat:null,chair:null},L=[],out=(u,f)=>!f.m,br=(u,f)=>!f.m&&!!u.food;let c=HTX.force||Math.random()<.78?HTX.choose(V,N,M,'mo',HTX.force?out:br):null,n=0;if(!c&&Math.random()<.4)c=HTX.choose(V,N,M,'mo',out);if(!c)return;/* his from now on, or somebody else stands there when the suitcase is down */c[1].who=N;N.hf={f:c[0],s:c[1]};
  const s=V.bagS,o=BZH.mesh('htcase');if(s){yield{go:s};yield{wait:.6,pose:'put',f:s.f};}N.item=0;if(s){const x=new V3().crossVectors(s.p,s.f).normalize();BZH.set(o,s.p.clone().addScaledVector(s.f,.30).addScaledVector(x,.32*((N.i%3)-1)).setLength(s.p.length()),s.f,N);}
  while(c&&!gone()&&!V.bye){yield*HTX.visit(V,N,M,c[0],c[1],gone);c=!n++&&!HTX.force&&!gone()&&!V.bye&&Math.random()<.34?HTX.choose(V,N,M,'mo',(u,f)=>!f.m&&!u.food):null;}
  if(s&&!gone()){yield{go:s};yield{wait:.6,pose:'take',f:s.f};}BZH.away(o);free(N);N.item=6;N.due=HTX.due(V,N,m,d);};
/* moves a step where no way leads: into a cabin, onto a belt */
HTX.step=(N,to,f,v=.95)=>{const q=to.clone(),d=new V3();return{f,pose:'stand',until:dt=>{d.copy(q).sub(N.p);const l=d.length(),m=v*dt;if(l<=m+.008){N.p.copy(q);N.y=N.p.length()-R;N.v=0;return true;}N.p.addScaledVector(d,m/l);N.y=N.p.length()-R;N.v=v;N.ph+=pplGait(N)[2]*6.283185*dt;if(dt>.2){N.p.copy(q);N.y=N.p.length()-R;N.v=0;return true;}return false;}};};
/* lays a small thing down flat: up = the table's own */
HTX.lay=(o,p,f,upv,N)=>{BZH.set(o,p,f,N);if(upv){const u=upv.clone().normalize(),z=f.clone().addScaledVector(u,-f.dot(u)).normalize(),x=new V3().crossVectors(u,z);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,u,z));}o.scale.setScalar(1);return o;};
/* a bathing suit, as in the bath (13n5fb3b undoes it when he's lost) */
HTX.wet=(N,on)=>{if(on&&!N.dry){N.dry=[N.cols,N.hat,N.slv,N.fl,N.fx,N.str,N.trs];N.cols=N.cols.slice();N.cols[1]=N.cols[2]=[0x2f5f9a,0xc8443c,0x2f7f6a][N.i%3];N.cols[5]=N.cols[0];N.cols[7]=0xfdf4e0;N.hat=0;N.slv=.12;N.trs=.28;N.str=1;N.fl&=4;N.fx&=PPF.beard|PPF.lashes|PPF.freckle|PPF.old;}else if(!on&&N.dry){[N.cols,N.hat,N.slv,N.fl,N.fx,N.str,N.trs]=N.dry;N.dry=null;}};
/* ================= served ================= */
HTX.ask=(V,N,m,f,s)=>{const q={n:++HTX.n,N,m,f,s,st:'wait',t0:V.t,w:null};(V.hq=V.hq||[]).push(q);V.sc=0;return q;};
HTX.close=(V,q)=>{if(!q)return;V.hq=(V.hq||[]).filter(z=>z!==q);if(q.w&&q.w!==ME)HTX.srvEnd(q.w);V.sc=0;};
HTX.srvEnd=w=>{BZH.take(w,'b');BZH.take(w,'r');w.hty=null;if(w.hcr){BZH.away(w.hcr);w.hcr=null;}};
/* a box to stand on: who serves at the bar would hardly see over it */HTX.crate=(w,p,f)=>{const c=BZH.mesh('htbox');w.hcr=c;HTX.lay(c,p,f,null,w);};
/* nobody came: he has waited long enough, or nobody is there any more */
HTX.over=(V,q,bad,T=34)=>q.st!=='run'&&q.st!=='done'&&(V.t-q.t0>T||bad()||!serveable(V));
/* waits standing until he's been served; what he does meanwhile */
HTX.served=function*(V,N,m,f,s,bad,o={}){const q=HTX.ask(V,N,m,f,s);yield{f:o.f||s.s.f,pose:o.pose||'stand',each:dt=>{N.pose=q.st==='run'?o.run||'stand':V.t-q.t0>26?'cross':o.pose||'stand';if(o.each)o.each(dt,q);},until:()=>q.st==='done'||HTX.over(V,q,bad)};HTX.close(V,q);if(q.st==='done')return q;N.hx=(N.hx||0)-.03;return null;};
HTX.jobs=(V,L)=>{const D=bzSave('hotel');if(!V.fs)return L;
  /* the key rack: every key has its hook, the desk is twice as quick */const kr=V.fs.find(f=>f.t==='htkey'&&!f.off);if(kr)for(const j of L)if(/^pay/.test(j.id)&&j.role==='reception'){j.T*=.5;const f0=j.fin;j.fin=(w,...a)=>{kr.hit=1;EAR.cue('htKey',kr.p,16);return f0(w,...a);};}
  for(const q of V.hq||[]){const f=q.f,u=U[f.t];if(q.st!=='wait'&&q.st!=='run'||f.off||!f.sv)continue;L.push({id:'ht'+q.n,k:u.ic||'rsv',role:'bell',s:f.sv,m:up(f.p,u.mh||1.75),T:u.T,pose:u.pose,name:u.n,sub:` · ${q.N.spc?q.N.spc.n:'Guest'}`,tx:u.tx,start(w){q.st='run';q.w=w;q.t1=V.t;if(u.start)u.start(V,q,w);},drop(){q.st='wait';q.w=null;},fin(w){q.st='done';if(u.fin)u.fin(V,q,w);if(w!==ME)HTX.srvEnd(w);q.w=null;}});}
  for(const f of V.fs)if(!f.off&&U[f.t].jobs)U[f.t].jobs(V,f,L,D);
  return L;};
/* ================= every frame ================= */
HTX.late=(V,dt)=>{if(!V.fs)return;for(const f of V.fs){const o=objs.items.get(f.k),H=o&&o.userData.ht,u=U[f.t];for(const s of f.slots)if(s.who&&(s.who.gone||s.who.fout)){s.who=null;s.in=0;}if(!H||f.off)continue;const on=f.on||f.slots.some(s=>s.in);H.on=on?1:0;if(f.hit){H.hit=0;f.hit=0;}if(u.late)u.late(V,f,H,dt);if(on&&u.loop&&(f.lt=(f.lt||0)-dt)<0){f.lt=u.loop[0]*(.85+.3*Math.random());EAR.cue(u.loop[1],f.p,u.loop[2]||14);}}
  for(const q of V.hq||[]){const u=U[q.f.t],w=q.w,j=V.jobs.get('ht'+q.n);if(q.st==='run'&&(!j||!j.who)){q.st='wait';if(w&&w!==ME)HTX.srvEnd(w);q.w=null;continue;}if(q.st!=='run'||!w)continue;if(u.run)u.run(V,q,w,dt);/* close to it while he works */if(w!==ME&&u.by){const p=u.by(q.f,q,w);if(p){w.p.lerp(p,1-Math.exp(-5*dt));w.y=w.p.length()-R;}}}
  if(V.hseat)for(const e of V.hseat)if(e.who&&(e.who.gone||e.who.fout||e.who.he!==e))e.who=null;
  if(V.trash)V.trash=V.trash.filter(o=>{if((o.t-=dt)>0)return true;BZH.away(o.m);return false;});};
HTX.bin=(V,m,t=4)=>{(V.trash=V.trash||[]).push({m,t});};
/* ================= into the hotel ================= once: what it calls stays exchangeable */
if(first){
 const m0=H_.more;H_.more=function*(W,Q,L){const room=new Map();for(const m of L)for(const q of m.in_||[])room.set(q.k,m);yield*m0(W,Q,L);for(const m of L)m.hth=[];yield*HTX.survey(W,Q,L,room);};
 const b0=K.built;K.built=function(V,f1){V.fs=HTX.merge(V.fs,V.fsN||[]);V.hseat=HTX.merge(V.hseat,V.hseatN||[]);delete V.fsN;delete V.hseatN;V.hq=V.hq||[];b0(V,f1);HTX.built&&HTX.built(V,f1);};
 const j0=K.jobs;K.jobs=V=>HTX.jobs(V,j0(V));
 const l0=K.late;K.late=function(V,dt){l0&&l0(V,dt);safe(HTX.late,V,dt);HTX.prog&&safe(HTX.prog,V,dt);};
 const x0=K.lost;K.lost=function(V,N){free(N);BZH.take(N);HTX.wet(N,0);N.sq=0;N.fy=null;N.pit=0;N.tb=null;for(const q of(V.hq||[]).slice())if(q.N===N)HTX.close(V,q);x0(V,N);};
 const s0=K.stop;K.stop=function(V){for(const f of V.fs||[]){const o=objs.items.get(f.k),H=o&&o.userData.ht;if(H){H.on=0;H.d=0;H.u=0;H.n=null;}}for(const o of V.trash||[])BZH.away(o.m);V.trash=null;V.hq=[];HTX.progStop&&HTX.progStop(V);s0(V);};
 const d0=H_.doing;H_.doing=(V,m)=>{const N=m.N,h=N&&N.hf;return h?N.hw||U[h.f.t].at:d0(V,m);};}
}
