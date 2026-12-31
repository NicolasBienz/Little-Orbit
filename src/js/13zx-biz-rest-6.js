/* ---------- live music on the restaurant's stage (skill k3) ----------
   The stage ('rqstage', drawn in -3) carries the game's own piano: a real 'piano' (13zx-music-1) stands on it as a child, G.userData.mus (RXB.STG in -3 says which and where). Whoever plays it has its keys, its sounds and the playing hands of 13zx-music-2 (MPL.of finds it).
   THE MUSICIAN  bought once, like the other workers and on the same ladder of prices (rslCost; bizOwn in 13zz9 counts him), one a restaurant: rslSave().mus = 1 at work, 2 off duty, nothing: not bought. His row in the panel is there only while a stage stands on the lot. No wages; he isn't one of RSL_ROLES (nothing else counts him).
     He walks in, hops on, sits down, cracks his fingers, plays a song (-6-songs, and the player's own ones that have a piano in them), gets up and bows, rests 12 to 20 s, plays the next. Silent when it's closed, when nobody is there, and while any other music plays near by (jukebox, radio, somebody at an instrument, a party): never two at once.
     LMU (never saved): N he, k the stage's key, ph rest|ready|song, S the song, b the beat it is at, P the sound (MUS.play; only while you're within 17 m: from far, and in tests that run faster than the clock, the beat counts on by itself), act the hands (MPL.act; within 9 m, the keys come loose for it), play music is heard right now, live that or what comes after it.
     When a birthday cake comes to a table it's his piano one hears (13n5fe4), and he's the one who plays it.
   THE OWNER  right click at the piano = Play, as at any other (elsewhere on the stage: its light). If the musician sits there he gets up first and stands aside where he hides nobody (STG.aw), and goes on afterwards.
   THE GUESTS (react)  look round to the stage (it's behind them: they turn on the chair now and then, and to clap: N.rqt), tap a foot, sway, some clap along; after a song all clap, each a little later than the other. Who heard a good part of it (N.lmh, seconds) likes it: RXB.like(N) 0 .. 1. That is what it earns, about 7 % in all: a better tip (up to TIP more, at the till, where they hear less of it, 2.4 times that), a coffee, a cake or a coin on the way out more often (-4), one more drink or something sweet at the table (13n5fe0) or from the trolley (-5), and they are a little happier once (G.hap); who wished for music (13n5f5) has it within 14 m. Nothing else, nothing by standing there.
   Test: tools/restaurant/lot/stage.js */
var LMU={TIP:.15,N:null,k:null,ph:'',S:null,b:0,P:null,act:null,play:0,live:0,beat:0,tap:1,en:0,t:0,lmc:0/* until when he claps for the owner */,up:[0,0],at:new THREE.Vector3(),eye:new THREE.Vector3(),bag:[]};
{
const M=LMU,V3=THREE.Vector3,PI=Math.PI,TAU=PI*2,rnd=Math.random,pR_=(a,b)=>a+rnd()*(b-a),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=(a,b,k)=>a+(b-a)*Math.min(1,k),one=L=>L[Math.floor(rnd()*L.length)],_a=new V3(),_b=new V3(),_c=new V3();
/* ================= the piano on the stage ================= */
const prec=L=>({type:'piano',lk:{s:RXB.STG[L.s].p[0],a:L.d}});
RXB.stgPiano=(g,rec,L,G)=>{const q=RXB.STG[L.s].p,w=STY.async;let p;STY.async=0;try{p=ITEM_BY.piano.make(prec(L));}finally{STY.async=w;}p.position.set(q[1],RXB.STG.H,q[2]);p.rotation.y=-PI/2;p.scale.setScalar(q[3]);p.userData.root=G;G.userData.mus=p;g.add(p);};
/* its shape is made in small steps before the stage's, never at once when the stage is put down */
{const m0=styMake;styMake=function*(k,def,L,rec){if(def.id==='rqstage'){const d=ITEM_BY.piano,r=prec(L),l=styLook(d,r),q=styPKey(d,l,r);if(!STY.geo.has(q))yield*m0(q,d,l,r);}return yield*m0(k,def,L,rec);};
 const r0=styReg;styReg=function(o){const r=r0(o),p=o&&o.userData.mus;if(p){o.updateMatrixWorld(true);r0(p);}return r;};}
/* ================= which stage, and where on it ================= */
const recOf=()=>state.items[M.k],/* while another look of it is still being made: the one before */objOf=()=>{const o=objs.items.get(M.k);return o&&o.userData.mus?o:state.items[M.k]&&M.o||null;},lost=()=>!recOf()||!objOf(),spec=()=>RXB.STG[styOf(recOf()).id];
const pos=(q,o=objOf(),s=recOf().sz||1)=>o.localToWorld(new V3(q[0]*s,RXB.STG.H*s,q[1]*s)),dirW=(x,z,o=objOf())=>new V3(x,0,z).transformDirection(o.matrixWorld);
const stool=s=>{const p=objOf().userData.mus;p.updateWorldMatrix(true,false);p.localToWorld(s.p.set(0,.46,MUI.piano[spec().p[0]].sz-.05));s.f.set(0,0,-1).transformDirection(p.matrixWorld);return s;};
/* the lot's stage: the one he's at as long as it stands, else the nearest to the door; far: one stands there but no way leads to it */
const stageOf=V=>{const X=RXB.X(V),L=X?X.stage.filter(q=>state.items[q.k]):[];return L.find(q=>q.k===M.k)||L[0]||null;},anyStage=V=>{if(stageOf(V))return 1;for(const k in state.items){const r=state.items[k];if(r.type==='rqstage'&&r.lot===V.lot&&!r.bp)return 1;}return 0;};
const ear=()=>fp&&!fp.inRocket&&!flight?camera.getWorldPosition(_c).distanceTo(M.at):99,atPiano=()=>{const h=MPL.on;return h&&h.ph!=='out'&&h.key===M.k?h:null;};
/* ================= what he plays ================= */
const next=()=>{if(!M.bag.length){const L=LMS.list().slice(),own=(MUS.data().songs||[]).filter(s=>{try{return s.tr.some(t=>t.i==='pno'&&!t.mute&&t.e)&&MUS.secs(s)>14&&MUS.rate({...s,tr:s.tr.filter(t=>t.i==='pno')}).q>.4;}catch(e){return false;}}).slice(-6);const Q=[...L,...own];for(let i=Q.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[Q[i],Q[j]]=[Q[j],Q[i]];}if(Q[Q.length-1]===M.x)Q.reverse();M.bag=Q;}return M.x=M.bag.pop();};
const begin=x=>{const v=spec().p[0],S=M.S=LMS.of(x,v),E=MUS.events(S);M.E=E;M.spb=60/S.bpm;M.len=MUS.beats(S);M.last=E.length?E[E.length-1].b:0;M.b=-1;M.hold=0;M.mute=0;M.tap=S.bpm>146?.5:1;M.slow=S.bpm<100;M.ph='song';const pl=M.pl={spb:M.spb,beat:()=>M.pl===pl?M.b:-1,get done(){return M.pl!==pl;}};if(M.act&&!M.act.dead)M.act.follow(E,pl);};
const hush=q=>{if(M.P){M.P.stop(q);M.P=null;}M.pl=null;M.S=null;};
/* the sound, and the clock everything goes by */
const clockOn=dt=>{const b0=M.b,d=ear(),A=actx;if(!M.P&&!M.mute&&d<17&&A&&A.state==='running'&&M.b>-.35){M.P=MUS.play(M.S,()=>lost()?undefined:M.at,{bus:'mus',reach:18,vol:.80,from:Math.max(0,M.b),lead:.12});if(!M.P)M.mute=1;}else if(M.P&&d>22){M.P.stop(1);M.P=null;}
 const P=M.P;if(P&&!P.done){if(!P.wait){const b=P.beat();if(b>M.b)M.b=b;}/* the sound can't keep up (none in this browser, or a test that runs faster): on without it */M.hold=Math.max(0,M.hold+dt-(M.b-b0)*M.spb);if(M.hold>3.2){P.stop();M.P=null;M.mute=1;}}else{if(P)M.P=null;M.b+=dt/M.spb;}};
/* any other music near by */
const other=()=>{const h=MPL.on;if(h&&h.ph!=='out'&&h.o.getWorldPosition(_a).distanceTo(M.at)<34)return 1;const J=JB.play;if(J&&J.rec){let o=null;for(const k in state.items)if(state.items[k]===J.rec){o=objs.items.get(k);break;}if(!o||o.getWorldPosition(_a).distanceTo(M.at)<34)return 1;}/* Bolon's organ, a hotel's piano (13n9): only where they are loud */if(ear()<22&&Object.values(BTN).some(S=>S.on&&S.g&&S.g.gain.value>.3))return 1;return MUS.on.some(P=>{if(P===M.P||P.done||P.song&&/^lm\d/.test(P.song.id||''))return false;const p=P.pos();return p!==undefined&&(!p||p.distanceTo(M.at)<34);});};
const quiet=V=>!V.open()?'Closed':M.oth?'Other music plays':!M.crowd?'Break':'';
/* ================= him ================= */
Object.assign(PJOB,{rqrag:{fl:0,fx:'collar buttons bow vest pockets',c:{1:0xfdf6e6,2:0x26242e,4:0xf2dfa6,5:0x17141c,7:0xb3202c},hat:2,slv:.90},rqeve:{fl:16,fx:'collar buttons bow',c:{1:0xf6f1e4,2:0x17171d,4:0x17171d,5:0x121016,7:0x9c1c2a},hat:11},
 rqragw:{fl:1,fx:'collar buttons bow vest',c:{1:0xfdf6e6,2:0x2a2c4a,4:0xf2dfa6,5:0x17141c,7:0xb3202c},hat:2,slv:.90},rqevew:{fl:1,fx:'beads rings belt',c:{1:0x9c1c2a,2:0x9c1c2a,4:0x17171d,5:0x121016,7:0xe2b84a},hat:0,slv:.30}});
const made=V=>RSL.mine(()=>{const N=pplLook(pplNew({}));N.kid=0;N.sc=1;pBuild(N,one(N.fem?['lithe','curvy','mid']:['slim','tall','round']));Object.assign(N,{V,at:V.lot,sp:1.45,lat:0,on:false,y:null,item:0,gait:'strut',mood:.9,band:1});N.cols=N.cols.slice();N.fx&=~(PPF.old|PPF.heel|PPF.beard);const w=N.fem;pplDress(N,(spec().p[0]==='saloon'?'rqrag':'rqeve')+(w?'w':''));N.fl&=~8;if(w){N.fl&=~4;N.hair=one(N.hat?[3,9]:[2,3,8]);}else{N.fl|=4;N.hair=7;}return N;});
const outside=V=>{const e=V.see[0],d=RSL.near(V,lp(V.F,e[0]/T+V.F.w/2,e[1]/T+V.F.h/2,0),2)||V.door.p.clone().normalize();return{p:d.clone().multiplyScalar(R+V.floor(d)),f:V.door.f.clone().negate(),at:V.lot};};
const stay=()=>{const V=RSL.V;return!!V&&!V.dead&&!RSL.gone&&rslSave().mus===1&&!!M.k&&!lost()&&!!stageOf(V);};
/* straight over the boards, by hand: the ways of the lot end before the stage */
function*over(N,q,v=.8){const to=pos(q),f=to.clone().sub(N.p),u=_a.copy(N.p).normalize();f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<.0016){N.p.copy(to);return;}f.normalize();let s=0;yield{f,pose:'stand',until:dt=>{s+=dt;const d=_a.copy(to).sub(N.p),l=d.length(),k=N.f.dot(f)<.5?.12:v;if(l<.02||s>6){N.p.copy(to);return true;}N.p.addScaledVector(d,Math.min(1,k*dt/l));N.v=k;N.ph+=pplGait(N)[2]*TAU*dt;return false;}};}
function*evening(N,there){let up=there;
 if(up){N.p.copy(pos(spec().by));N.f.copy(dirW(1,0));N.y=N.p.length()-R;N.on=true;}else{const S=outside(RSL.V);N.p.copy(S.p);N.f.copy(S.f).negate();yield{wait:pR_(1.5,4)};N.on=true;}
 for(;;up=0){if(!up){const q=stageOf(RSL.V);if(!q||!q.f)break;yield{go:q.f};if(!stay())break;yield{f:pos(spec().up).sub(N.p),wait:.35,pose:'stand'};if(!stay())break;yield{hop:pos(spec().up),h:.34,T:.62};if(stay()){yield*over(N,spec().bow);if(stay())yield{f:dirW(0,1),wait:.9,pose:'wave'};}}
  const k=M.k;while(stay()&&M.k===k){if(M.want||atPiano()){yield*aside(N);continue;}yield*over(N,spec().by);if(stay()&&!M.want&&!atPiano())yield*sit(N);if(M.bow&&stay())yield*bow(N);M.bow=0;}
  M.ph='';hush(1);const V=RSL.V,q=V&&!lost()&&M.k===k&&stageOf(V);if(!V||V.dead&&!RSL.gone)break;/* down again: the stage may be gone from under him */
  if(q&&q.f){yield*over(N,spec().up);yield{hop:q.f.p.clone(),h:.22,T:.5};}else{const d=RSL.near(V,_a.copy(N.p).normalize(),3)||N.p.clone().normalize();yield{hop:d.clone().multiplyScalar(R+V.floor(d)),h:.2,T:.5};}
  /* put somewhere else? The lot is thought through again first */let w=0;yield{pose:'look',until:dt=>(w+=dt)>4||RSL.gone||rslSave().mus!==1||stay()&&w>.4};if(!stay())break;}
 M.ph='';if(RSL.V&&!RSL.V.dead)yield{go:outside(RSL.V)};N.gone=1;}
function*sit(N){const S={p:new V3(),f:new V3()};stool(S);const at=S.p.clone();M.ph='rest';M.w=M.first?pR_(2,4):pR_(12,20);M.first=0;try{sample('foley-wood-slide',{g:.16*hearK(M.at,12)});}catch(e){}
 yield{sit:S,wait:1e9,pose:'sit',each:dt=>{const c=N.cmd;if(!stay()||M.want||M.bow||atPiano()){if(M.ph==='song'&&!M.bow)hush(1);M.ph='up';c.wait=0;return;}if(objs.items.get(M.k)===M.o){stool(S);/* the stage was put elsewhere: he gets up beside the stool there */if(at.distanceToSquared(S.p)>.02){at.copy(S.p);if(N.back)N.back.copy(pos(spec().by));}}perform(N,c,dt);}};}
/* one frame at the piano */
function perform(N,c,dt){const V=RSL.V;M.w-=dt;
 /* a birthday at one of the tables (13n5fe4 plays the song): it's his piano that is heard */const ev=RSL.ev&&RSL.ev(),b=ev&&ev.bs==='party'&&ev.pt<12.6?ev:null;if(b){if(M.ph!=='bday'){hush(1);begin(LMS.bday());M.ph='bday';M.tap=1;}M.b=b.pt/M.spb;c.pose=M.b>25.4?'rqfin':'rqpno';return;}if(M.ph==='bday'){M.pl=null;M.S=null;M.ph='rest';M.w=pR_(5,8);}
 if(M.ph==='rest'){c.pose='sit';if(M.w<=0){if(quiet(V))M.w=1.5;else{next();M.ph='ready';M.w=1.9;M.lw=0;}}return;}
 if(M.ph==='ready'){c.pose='rqready';if(quiet(V)){M.ph='rest';M.w=2;return;}/* its sounds first */if(M.w<=0){M.lw+=dt;if(ear()<17&&actx&&!MUS.load('pno',spec().p[0])&&M.lw<8)return;begin(M.x);}return;}
 if(M.oth||!V.open()&&M.b<M.len*.8){hush(1);M.ph='rest';M.w=4;return;}
 clockOn(dt);c.pose=M.b>M.last+.55/M.spb?'rqfin':'rqpno';if(M.b>=Math.min(M.len,M.last+1.6/M.spb)){M.P=null;M.pl=null;M.S=null;M.ph='rest';M.w=pR_(12,20);const n=applause();M.bow=n||ear()<9?1:0;}}
function*bow(N){yield*over(N,spec().bow);const f=dirW(0,1);yield{f,wait:.35,pose:'stand'};for(const[p,w]of[['bow',1.8],['wave',1.0],['bow',1.75]]){if(!stay())return;yield{f,wait:w,pose:p};}}
/* the owner plays: he makes room, listens and claps */
function*aside(N){M.ph='aside';const A=spec().aw;for(let i=0;i<A.length;i++){if(!stay())return;yield*over(N,A[i],1.15);if(!i&&M.want){const w=M.want;M.want=null;if(!MPL.on&&fp&&ear()<8)w.go();}}if(!stay())return;const f=stool({p:new V3(),f:new V3()}).p.sub(N.p);let s=0;yield{f,until:dt=>{s+=dt;N.pose=M.lmc>M.t?'clap':'hips';N.rqm=ez(N.rqm||0,M.play?1:0,dt*2);return!stay()||s>1&&!atPiano()&&M.lmc<=M.t;}};N.rqm=0;for(const q of A.slice(0,-1).reverse())if(stay())yield*over(N,q);}
/* ================= poses ================= */
const lift=(T,N,s,x,y,z,F,c)=>hnd(T,s,x,y,z,F,PDN,c,.5);
POSE.rqpno=(T,a,u,N,Y)=>{const A=M.act&&!M.act.dead&&N===M.N&&M.act.ev?M.act:null,b=M.b,e=M.slow?.55:1,h1=Math.pow(.5+.5*Math.cos(b*M.tap*TAU),2),sw=Math.sin(b*M.tap*PI),s2=Math.sin(b*M.tap*PI/4),k=(M.ps||1)/N.sc;let mid=0;
 if(A){const sz=MUI.piano[A.s].sz-.05;for(const j of[0,1]){const h=A.hd[j],s=j?1:-1,U=M.up[j],x=-h.p.x*k;mid+=x/2;lift(T,N,s,x*s+.05*U,(h.p.y-.46)*k+.26*U,(sz-h.p.z)*k-.05*U,[-h.f.x*s-.2*U,pM(h.f.y,-.75,U),1],.34+.34*cl(Math.max(...h.pr)));}}
 else for(const j of[0,1]){const s=j?1:-1,q=Math.pow(Math.abs(Math.sin(b*M.tap*PI*(j?1:2))),3);lift(T,N,s,.16+.09*Math.sin(b*PI/4+j*2),.245+.05*q,.37,[-.05,-.30,1],.4+.2*q);}
 /* he throws himself into it: down on the beat, over to the hand that goes far, his head after them */
 body(T,T[32]-.012*h1*e,.09+.07*h1*e-.05*M.slow,.075*sw*e+mid*.55,-.10*s2*e+mid*.5,.13+.10*h1*e,.05*sw*e,.03*sw*e,0);headT(T,mid*1.1+.18*s2*e,.10+.20*h1*e-.16*(1-h1)*(1-M.slow),.15*sw*e,-.015*h1*e);
 T[3]=-.10-.16*h1;T[7]=-.46*Math.pow(Math.max(0,.5-.5*Math.cos(b*M.tap*TAU)),1.6)*e;mth(T,M.slow?PPM.smile:Math.floor(b/8)%3===2?PPM.laugh:PPM.grin,1);T[47]=.5*e;T[46]=M.slow?.72+.2*pHold(a*.3):.10+.75*pBump(.0,1,((b/16)%1)*2.4-1.2);brow(T,.25+.45*h1*e,M.slow?-.3:0);};
/* the last chord: both arms fly up and stay there a moment */
POSE.rqfin=(T,a,u,N)=>{const k=pS(0,.16,u)*(1+.10*Math.exp(-u*5)*Math.sin(u*24));for(const s of[-1,1])hnd(T,s,pM(.20,.40,k),pM(.27,.86,k)+.012*_S(a*9),pM(.36,.10,k),pV([-.05,-.3,1],[.35,.93,.1],k),pV([0,-1,0],[0,.2,1],k),.10,.35);body(T,T[32],pM(.12,-.17,k),0,0,pM(.12,-.12,k));headT(T,0,pM(.1,-.30,k));mth(T,PPM.laugh,1);T[47]=.8;brow(T,.8,-.2);};
/* before he starts: fingers locked and stretched, the neck to the left and right, a shake of both hands */
POSE.rqready=(T,a,u,N)=>{const k=pS(.05,.35,u)*(1-pS(.95,1.15,u)),q=pS(.35,.60,u),w=pS(1.1,1.25,u);for(const s of[-1,1])hnd(T,s,pM(.13,.035,k)+.02*w*_S(a*31+s),pM(.30,pM(.44,.52,q),k)+.05*w*_S(a*27+s*.6),pM(.30,pM(.26,.44,q),k),pV([-.1,-.3,1],[-1,.1,.25],k),pV([0,-1,0],[0,-.1,1],k*q),.25+.35*k,.55);body(T,T[32],.04+.10*k*q,0,0,.05);headT(T,0,.05,.34*pBump(.40,.68,u)-.34*pBump(.70,.98,u));mth(T,PPM.smile);T[46]=.7*k;brow(T,.2+.5*w,0);};
/* clapping along, on the beat; sitting and standing */
const along=(T,N,y,z)=>{const b=M.beat*M.tap,c=((b+.30+.012*(N.i%5))%1+1)%1,o=c<.30?1-pS(0,.30,c):pS(.34,1,c);for(const s of[-1,1])hnd(T,s,.030+.14*o,y+.03*o+(s>0?.010:-.006),z,[-.25,.75,.65],[-1,.12*s,0],.10,.45);T[34]+=.05*_S(b*PI);headT(T,T[40],-.02,.10*_S(b*PI));mth(T,PPM.grin,1);T[47]=.6;brow(T,.4,-.1);};
POSE.rqalong=(T,a,u,N)=>along(T,N,.475,.265);POSE.rqalongs=(T,a,u,N,Y)=>along(T,N,.735+Y,.225);
for(const p of['rqpno','rqfin','rqready','rqalong'])PSEAT.add(p);
/* a foot, the head, the shoulders go with it, whatever else they are doing: N.rqm says how much */
const groove=(T,N)=>{const g=N.rqm,b=M.beat*M.tap+.03*(N.i%4),h1=Math.pow(.5+.5*Math.cos(b*TAU),2),sw=_S(b*PI);T[N.i&1?3:7]-=.44*g*Math.pow(.5-.5*Math.cos(b*TAU),1.6);T[41]+=.09*g*h1;T[42]+=.09*g*sw;T[34]+=.045*g*sw;T[39]+=.045*g*sw;T[47]=Math.max(T[47],.4*g);};
/* who sits with his back to the stage turns round on his chair: the trunk and the hands with it */const twist=(T,N)=>{const w=N.rqt,c=Math.cos(w),n=Math.sin(w);T[35]+=w;for(const o of[8,20])for(const i of[0,4,8]){const x=T[o+i],z=T[o+i+2];T[o+i]=x*c+z*n;T[o+i+2]=z*c-x*n;}};
for(const k of['sit','menu','chat','full','lounge','stand','wait','look','hips','cross','think','talk','laugh','napkin']){const p=POSE[k];if(p)POSE[k]=(T,a,u,N,Y)=>{p.call(POSE,T,a,u,N,Y);if(M.live&&(N.V||N.co)){if(N.rqm>.02)groove(T,N);if(Math.abs(N.rqt)>.01)twist(T,N);}};}
queueMicrotask(()=>{for(const k of['sitclap','rqalong']){const p=POSE[k];if(p)POSE[k]=(T,a,u,N,Y)=>{p.call(POSE,T,a,u,N,Y);if(M.live&&N.V&&Math.abs(N.rqt)>.01)twist(T,N);};}});
/* ================= who listens ================= */
const hears=N=>{if(N.p.distanceTo(M.at)>15)return false;return Math.abs(N.p.length()-M.at.length())<2.2;},guest=N=>!N.staff&&!N.band&&(N.rg||N.guest),idle=/^(sit|menu|chat|full|lounge|napkin|stand|wait|look|hips|cross|talk|think|laugh)$/;
const react=(N,dt)=>{const q=N.lm||(N.lm={t:rnd()*2,h:rnd()*.5,m:0,on:false});if((q.h-=dt)<0){q.h=.5;q.on=hears(N);}
 const walk=!!(N.cmd&&N.cmd.go)||N.v>.08,sits=N.sq>.5,cl_=N.lmc&&M.t>N.lmc[0]&&M.t<N.lmc[1],hands=N.hold||N.toolL!=null||N.toolR!=null||N.item;
 if(M.play&&q.on&&!walk&&guest(N))N.lmh=(N.lmh||0)+dt;
 if((q.t-=dt)<0){const r=rnd();q.m=r<.30?0:r<.62?1:r<.87?2:3;q.t=q.m===3?pR_(4,8):pR_(3,9);}
 N.rqm=ez(N.rqm||0,M.play&&q.on&&!walk?q.m>1?1:.6:0,dt*1.8);
 /* the head turns to it; behind him: he turns round on his chair now and then, and to clap */const f=_a.copy(M.eye).sub(N.p).normalize().dot(N.f),tu=!walk&&q.on&&sits&&f<.25&&(cl_||M.play&&q.m>1&&!hands&&idle.test(N.pose)),see=!walk&&q.on&&(M.play&&q.m>0||cl_)&&(f>-.35||tu);N.rqt=ez(N.rqt||0,tu&&N.Lx!=null&&N.look3===M.eye?cl(N.Lx*.34,-.66,.66):0,dt*3.5);if(see){if(!N.look3)N.look3=M.eye;}else if(N.look3===M.eye)N.look3=null;
 if(walk||N.staff&&!cl_)return;if(cl_&&(idle.test(N.pose)||sits&&/^(eat|drink|sip)$/.test(N.pose))&&!N.hold){N.pose=sits?'sitclap':'clap';N.mood=Math.max(N.mood||0,.8);}else if(M.play&&q.on&&q.m===3&&!hands&&idle.test(N.pose)&&N.pose!=='menu')N.pose=sits?'rqalong':'rqalongs';};
{const p0=pplStep;pplStep=function(N,dt,t){p0(N,dt,t);if(!M.live){if(N.look3===M.eye)N.look3=null;return;}if(N.V&&N.V===RSL.V&&!N.band&&N.on&&!N.gone&&N.p)react(N,dt);};}
/* while they clap nobody eats on */RSL.eatx.push((V,G)=>M.live&&G.N&&G.N.lmc&&M.t>G.N.lmc[0]&&M.t<G.N.lmc[1]?1:0);
/* after a song: each one begins and ends a little later than the other */
function applause(){const L=[];for(const N of RSL.C.L){if(!N.on||N.gone||N.band||N.v>.08||N.cmd&&N.cmd.go||!hears(N)||!N.staff&&(N.lmh||0)<5)continue;const d=.05+rnd()*1.1;N.lmc=[M.t+d,M.t+d+2.4+rnd()*2.6];L.push(N);}M.live=8;if(L.length)try{hands(L.length);}catch(e){}return L.length;}
const hands=n=>{const A=actx,loud=hearK(M.at,20);if(!A||!SET.vol||loud<.03)return;const b=smpLoad('ins-clap');if(!b)return;const g=MUS.line(A,npcGain||sfxGain,{vol:.62*loud}),Q=MUSN['ins-clap'],d=mShift(b),m=Math.min(9,n);for(let i=0;i<m;i++){const r=.9+rnd()*.25,per=.21+rnd()*.07,end=2.3+rnd()*2.2;for(let t=.05+rnd()*1.0;t<end;t+=per*(.92+.16*rnd())){const z=Q[Math.floor(rnd()*(n>4?5:3))],s=A.createBufferSource(),e=A.createGain();s.buffer=b;s.playbackRate.value=r;e.gain.value=(.25+.3*rnd())/Math.sqrt(m)*Math.max(.2,1-t/5);s.connect(e);e.connect(g.in);s.start(A.currentTime+t,z[1]+d,z[2]);}}if(n>5)sample('bol-cheer',{g:Math.min(.22,.03*n)*loud});setTimeout(()=>g.off(),6500);};
/* how much somebody liked it: heard for 8 s nothing yet, for 35 s all of it */
RXB.like=N=>cl(((N&&N.lmh||0)-8)/27);RSL.mus=RXB.like;
/* and tips better */{const b0=RSL.bye;RSL.bye=(V,G,S)=>{b0(V,G,S);const s=G.seat,mu=RXB.like(G.N);if(s&&s.tip&&mu>0)s.tip=Math.round(s.tip*(1+M.TIP*(G.tb?1:2.4)*mu));};}
/* ================= every frame ================= */
const lmuTick=dt=>{const V=RSL.V,H=MPL.on;M.t+=dt;if(!V||V.dead)return;const q=stageOf(V);if(q&&q.k!==M.k&&(!M.N||lost())){M.k=q.k;M.o=null;}if(!M.N&&H&&H.key!==M.k&&H.rec.type==='rqstage'&&H.rec.lot===V.lot){M.k=H.key;M.o=null;}
 const o=M.k&&objOf(),h=q?atPiano():null;if(!q||!o||!o.userData.mus){if(M.play){M.play=0;hush(1);}M.live=Math.max(0,M.live-dt);}
 else{if(M.o!==o){M.o=o;o.updateWorldMatrix(true,true);}o.userData.mus.getWorldPosition(M.at);M.ps=(recOf().sz||1)*spec().p[3];
  /* who's there, what else plays: twice a second */if((M.c=(M.c||0)-dt)<0){M.c=.5;M.oth=other();M.crowd=0;for(const N of RSL.C.L)if(N.on&&!N.gone&&guest(N)&&hears(N))M.crowd++;if(ear()<9)M.crowd=Math.max(1,M.crowd);/* who wished for music has it */if(rslSave().mus===1)for(const s of V.seats)if(s.nr&&!s.nr.music&&s.tp.distanceTo(M.at)<14)s.nr.music=1;}
  /* the owner at it */if(h){const A=h.act,on=h.ph==='play'&&(h.show?h.show.ph==='play':A.E>.10);M.oq=on?0:(M.oq||0)+dt;M.play=on||M.oq<1.4&&M.op>1?1:0;M.op=(M.op||0)+(M.play||on?dt:0);M.beat=A.pl&&!A.pl.done?A.pl.beat():h.pb||0;M.tap=1;pplEye(h);if(h.show){M.op=0;if(h.show.ph==='clap'&&M.sh!==h.show){M.sh=h.show;M.lmc=M.t+3.4;}}if(!h.show&&M.op>12&&M.oq>1.6){M.op=0;M.lmc=M.t+4;applause();}}
  else{if(M.op>12)applause();M.op=0;const s=M.ph==='song'&&M.N;M.play=s?1:0;if(s)M.beat=M.b;if(M.N&&M.N.on)pplHead(M.N,M.eye);}
  RXB.st(recOf()).play=M.play;M.live=M.play?8:Math.max(0,M.live-dt);
  /* they liked it: once each */if(M.play&&(M.g=(M.g||0)-dt)<0){M.g=1;for(const G of V.G)if(G.N&&!G.lmH&&G.hap!=null&&(G.N.lmh||0)>18){G.lmH=1;G.hap=Math.min(1,G.hap+.02);}}
  hold(o,h,dt);}
 /* him: there, or on his way */const S=rslSave();if(M.N&&(M.N.gone||!RSL.C.L.includes(M.N))){M.N=null;M.ph='';hush(1);}if(!M.N&&q&&S.mus===1&&(M.nw=(M.nw||0)-dt)<0){M.k=q.k;if(!lost()){M.first=1;const N=M.N=made(V);N.g=evening(N,!(V.st&&V.st.t>5));}else M.nw=1;}};
const pplEye=h=>M.eye.copy(h.F.position).addScaledVector(h.U,1.05);
/* the hands and the loose keys: only near by. A hand with nothing to do for a while flies up */
const hold=(o,h,dt)=>{const p=o.userData.mus,d=ear(),A=M.act;if(A&&(A.dead||A.o!==p||h||d>11||!M.N)){if(!A.dead)A.end();M.act=null;}
 if(!M.act&&!h&&M.N&&(M.ph==='song'||M.ph==='bday')&&d<9){const a=M.act=MPL.act(p,'pno',spec().p[0]);if(a&&M.pl)a.follow(M.E,M.pl);}
 const B=M.act;if(!B||!B.ev){M.up[0]=M.up[1]=0;return;}for(const j of[0,1]){const x=B.hd[j],n=B.gr[j][B.gi[j]],rem=n?(n.b-M.b)*M.spb:9,up=!x.ks.size&&B.t-x.tch>.12&&rem>.5?1:0;M.up[j]=ez(M.up[j],up,dt*(up?6:rem<.25?16:9));}};
/* the host's musician at a guest's (13zy-co-6crowdb) */M.co={begin,clockOn,hold,hush,objOf,pos:spec};
{const o0=RSL.own;RSL.own=(dt,t)=>{o0&&o0(dt,t);safe(lmuTick,dt);};
 const s0=rslStop;rslStop=function(...a){const r=s0.apply(this,a);hush(1);if(M.act&&!M.act.dead)M.act.end();M.act=null;M.N=null;M.k=null;M.play=M.live=0;M.want=null;M.ph='';return r;};}
/* ================= hired once, his row in the panel ================= */
RXB.hireMus=()=>{const S=rslSave(),c=rslCost();if(S.mus)return false;if(!crFree()){if((state.credits||0)<c){toast(`That costs ₵${fmt(c)} · you have ₵${fmt(state.credits||0)}`);return false;}state.credits-=c;RSL.net=(RSL.net||0)-c;bindWallet(state);const e=$('credits');if(e)e.textContent='₵ '+fmt(state.credits);save();}S.mus=1;M.nw=0;try{cue('boHire');}catch(e){}saveProfile();return true;};
const ICO=RSL.sv28('<path d="M4 9.500 24 6v13.500L4 23Z" fill="#c8502c"/><path d="M4 15.500 24 12v4.500L4 20Z"/><path d="M8 14.900v3M12 14.200v3M16 13.500v3M20 12.800v3" fill="none"/>');
const row=()=>{const el=$('rstPan'),V=RSL.V,H=el&&!el.hidden&&el.querySelector('.rsH');if(!H||!V)return;let r=H.querySelector('[data-lm]');if(!anyStage(V)){if(r)r.remove();return;}
 const S=rslSave(),c=rslCost(),on=S.mus===1,no=!stageOf(V),st=!on?'':no?'No way to the stage':M.S?M.S.n:M.N?quiet(V):'',h=`<i>${ICO}</i><span><b>Musician</b>${st?`<small>${esc(st)}</small>`:''}</span><span class="rsP">${S.mus?`<button data-f="mus:0" aria-label="Musician off duty" ${on?'':'disabled'}>−</button><b>${on?1:0}</b><button data-f="mus:1" aria-label="Musician at work" ${on?'disabled':''}>+</button>`:`<button data-f="mus:buy" style="width:auto;padding:0 12px;font-size:17px" ${!crFree()&&(state.credits||0)<c?'disabled':''}>${crFree()?'Free':'₵'+fmt(c)}</button>`}</span>`;
 if(!r){r=document.createElement('div');r.dataset.lm='1';H.appendChild(r);}r.className=S.mus===1?'on':'';if(r._h!==h){r._h=h;r.innerHTML=h;}};
{const p0=rslPaint;rslPaint=()=>{p0();row();};const c0=RSL.tabClick;RSL.tabClick=(f,a)=>{if(f!=='mus')return c0(f,a);const S=rslSave();if(a==='buy')RXB.hireMus();else if(S.mus){S.mus=a==='1'?1:2;if(RSL.V)RSL.V.placed=0;saveProfile();}return true;};}
/* ================= the owner plays there ================= (13zx-music-* comes after this file) */
/* right click: at the piano and its stool = Play, anywhere else on the stage = its light */
const PB=new THREE.Box3(),PR=new THREE.Ray(),PM=new THREE.Matrix4(),atKeys=(o,r)=>{const p=o&&r&&o.userData.mus;if(!p)return false;const a=MUI.piano[RXB.STG[styOf(r).id].p[0]],g=a.hz>.2;PB.min.set(-.78,.05,g?-1.15:-.40);PB.max.set(.78,g?1.25:1.42,a.sz+.22);aimCenter();return PR.copy(ray.ray).applyMatrix4(PM.copy(p.matrixWorld).invert()).intersectsBox(PB);};
{const l0=lampThing;lampThing=function(){const q=l0();return q&&q.it.type==='rqstage'&&atKeys(q.o,q.it)?null:q;};}
queueMicrotask(()=>{MUS.ITEM.rqstage='pno';const a0=useAim;useAim=(fresh=0)=>{const q=a0(fresh);return q&&q.type==='rqstage'&&atKeys(objs.items.get(q.key),state.items[q.key])?null:q;};useAim.f=a0.f;const k0=pokeAt;pokeAt=()=>{const q=k0();return q&&q.r.type==='rqstage'?atKeys(q.o,q.r)?{...q,r:{type:'piano'}}:null:q;};const y0=MPL.styleOf;MPL.styleOf=r=>r.type==='rqstage'?RXB.STG[styOf(r).id].p[0]:y0(r);
 const s0=MPL.start;MPL.start=(o,key)=>{const N=M.N;if(key===M.k&&N&&N.on&&(N.sq>0||N.cmd&&N.cmd.sit)&&state.items[key]?.type==='rqstage'){if(!M.want)M.want={go:()=>{const p=objs.items.get(key);if(p)s0(p,key);}};return false;}return s0(o,key);};});
}
