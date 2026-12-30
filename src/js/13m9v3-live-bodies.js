/* ---------- the sea's animals are solid ---------- (11c: LIV.add, five sorts; test: tools/animals/seabody.js)
   seafish   grouper, barracuda, tuna, angler: a blow kills these (13zy-fish-kill), so no hit() here
   seabig    turtle, manta, sunfish, dolphin (Pico too), octopus, moray (what looks out of its hole): touched by a tool they jump and flee
   seaback   the whales and Granny Moss: you can stand on them, in the water too, and they take you along (SBK below; on dry backs 11c does it)
   seasquid  the giant squid: ink, and gone        seahunt  crocodile shark, megalodon, colossal squid, swordfish: while one attacks its head is no wall, so its bites are what they were
   Capsules in lengths of the animal (13m5a: 1 long, nose at +z). A manta's wings carry theirs up and down.
   The small ones have none: they part round you (seaRound, 13m9v0). Crabs step aside, sea horses and clownfish hide, a jellyfish stings.
   seaApart: twenty times a second whoever is in another one, or in you, is pushed out (LIV.room), nose as well as middle; not while they touch on purpose (cleaning, rubbing, courting). */
{const CP={
 grouper:[[0,.035,-.20,0,.03,.22,.125],[0,-.045,-.18,0,-.045,.24,.125],[0,0,.26,0,-.03,.40,.085]],barra:[[0,0,-.40,0,-.005,.44,.05]],
 tuna:[[0,0,-.12,0,0,.24,.115],[0,0,-.42,0,0,.43,.05]],angler:[[0,0,-.12,0,0,.24,.20]],
 turtle:[[.11,.04,-.20,.11,.04,.18,.115],[-.11,.04,-.20,-.11,.04,.18,.115],[0,.01,.22,0,.02,.44,.055]],
 mola:[[0,-.17,-.08,0,.17,-.08,.12],[0,-.15,.10,0,.15,.10,.125],[0,0,.18,0,-.01,.34,.09],[0,.30,-.17,0,.58,-.25,.045],[0,-.30,-.17,0,-.58,-.25,.045]],
 dolphin:[[0,0,-.13,0,0,.24,.105],[0,0,-.42,0,0,-.18,.05],[0,-.01,.28,0,-.02,.46,.045]],
 octo:[[0,.16,-.26,0,.13,-.04,.14]],moray:[[0,.005,-.20,0,.005,.45,.045]],
 whale:[[0,0,-.06,0,0,.30,.118],[0,.02,.30,0,.03,.42,.082],[0,0,-.28,0,0,-.08,.078],[0,0,-.44,0,0,-.28,.032],[-.12,0,-.47,.12,0,-.47,.022]],
 squid:[[0,0,-.12,0,0,.25,.102],[0,0,.25,0,0,.43,.052],[0,0,-.30,0,0,-.14,.066]],asquid:[[0,0,-.12,0,0,.25,.102],[0,0,.25,0,0,.43,.052],[0,0,-.30,0,0,-.14,.066]],
 croc:[[0,.005,-.10,0,0,.13,.068],[0,.01,-.44,0,.01,-.12,.036],[0,0,.13,0,0,.34,.044],[0,0,.34,0,0,.48,.02]],
 mega:[[0,.01,-.06,0,.01,.20,.115],[0,0,-.38,0,0,-.08,.062],[0,.025,.20,0,.025,.38,.085]],
 sword:[[0,0,-.18,0,0,.02,.062],[0,0,-.44,0,0,-.18,.028],[0,0,.02,0,0,.20,.028]]};
/* the same without the head (the last of the list reach furthest forward) */
const TRUNK={croc:CP.croc.slice(0,2),mega:CP.mega.slice(0,2),sword:CP.sword.slice(0,2),asquid:CP.asquid.slice(0,2)},CALM=new Set(['roam','away','flee','dead','hunt']);
const WING=[[0,0,-.16,0,0,.24,.085],[0,0,.02,.32,0,.02,.075],[.32,0,.02,.62,0,-.06,.05],[0,0,.02,-.32,0,.02,.075],[-.32,0,.02,-.62,0,-.06,.05]];
const L={};let sig=-1;const list=()=>{if(sig===FSH.sc.length)return L;sig=FSH.sc.length;L.fish=[];L.big=[];L.gran=[];for(const S of FSH.sc)for(let i=0;i<S.n;i++){const k=S.kind;if(k==='grouper'||k==='barra'||k==='tuna'||k==='angler')L.fish.push([S,i]);else if(S.gran)L.gran.push([S,i]);else if(k==='turtle'&&!S.tiny||k==='manta'||k==='mola'||k==='dolphin'||k==='octo'||k==='moray')L.big.push([S,i]);}return L;};
const on=()=>ATL.on&&FSH.ready&&GNT.ready,pos=(q,v)=>{const S=q[0],i=q[1];if(!S.on||S.dead[i])return false;v.set(S.P[i*3],S.P[i*3+1],S.P[i*3+2]);};
const _x=new V3(),_y=new V3();
const at=(q,B)=>{if(pos(q,B.p)===false)return false;const S=q[0],i=q[1],J=S.J&&S.J[i];B.q=q;B.t=S.kind;B.tilt=true;B.s=S.L[i];slvF(S,i,B.f);if(S.kind==='moray')B.u.copy(S.up);else if(S.kind==='octo'&&S.N)B.u.set(S.N[0]||B.u.x,S.N[1]||B.u.y,S.N[2]||B.u.z);else if(J&&J.on){if(J.uw>0)B.u.copy(J.U);else if(J.ro)B.u.applyAxisAngle(B.f,J.ro);}return true;};
/* a manta's wings as its shader beats them (13m5) */
const caps=(i,B)=>{if(B.t!=='manta')return CP[B.t];const S=B.q[0],i_=B.q[1],w=B.wg||(B.wg=WING.map(c=>c.slice())),J=S.J&&S.J[i_],k=Math.min(1.35,.35+.55*Math.hypot(S.V[i_*3],S.V[i_*3+1],S.V[i_*3+2])/S.k.v0)*(J&&J.on?J.am:1),h=a=>k*(.96*a*a*Math.sin(S.ph[i_]-a*1.7)+.05*Math.sin(S.ph[i_]+.9));for(const e of[2,4])w[e][4]=h(.62),w[e][1]=h(.32);w[1][4]=w[3][4]=h(.32);return w;};
const giant=(G,B)=>{if(!G.b||!G.b.visible||G.mode==='gone')return false;B.G=G;B.t=G.kind;B.tilt=true;B.p.copy(G.p);B.f.copy(G.f);B.u.copy(G.u);B.s=G.L*(G.sz??1);return true;},gp=(G,v)=>{if(!G.b||!G.b.visible||G.mode==='gone')return false;v.copy(G.p);};
const GL={},gl=(id,f)=>()=>{if(!GL[id]||GL[id].n!==GNT.list.length){GL[id]=GNT.list.filter(f);GL[id].n=GNT.list.length;}return GL[id];};
const WH=gl('w',G=>G.kind==='whale'),SQ=gl('s',G=>G.kind==='squid'),HU=gl('h',G=>G.kind!=='whale'&&G.kind!=='squid');
/* ---- a blow, a shot, a tool ---- */
const jump=(S,i,h)=>{const p=slvP(S,i,_x).clone(),J=S.J&&S.J[i],K=S.k;seaBang(p,6);if(J&&J.on)seaStop(S,i,J);S.fe[i]=1;_y.copy(p).sub(LIV.you.c).normalize().addScaledVector(slvF(S,i,_x),.8).normalize();const v=K.v1*1.1;S.V[i*3]=_y.x*v;S.V[i*3+1]=_y.y*v;S.V[i*3+2]=_y.z*v;atlBubble(p,8,.6);
 if(S.gran){ATXG.gig=1;atxSnd('atl-breath-2',{g:.5,rate:.6},p,40);}else if(S.kind==='dolphin'){if(typeof atxEek==='function')atxEek(3,.4);}else if(S.kind==='octo'){S.jet=1.5;S.jt=FSH.t+6;atlInk(p,1.1);}else try{sample('atl-dash',{g:.22,rate:1.5});}catch(e){}};
LIV.add({k:'seafish',on,n:()=>list().fish.length,pos:(i,v)=>pos(L.fish[i],v),at:(i,B)=>at(L.fish[i],B),caps,stand:false});
LIV.add({k:'seabig',on,n:()=>list().big.length,pos:(i,v)=>pos(L.big[i],v),at:(i,B)=>at(L.big[i],B),caps,stand:false,hit:(i,h)=>jump(...L.big[i],h)});
LIV.add({k:'seagran',on,n:()=>list().gran.length,pos:(i,v)=>pos(L.gran[i],v),at:(i,B)=>at(L.gran[i],B),caps,stand:true,big:3,hit:(i,h)=>jump(...L.gran[i],h)});
LIV.add({k:'seaback',on,n:()=>WH().length,pos:(i,v)=>gp(GL.w[i],v),at:(i,B)=>giant(GL.w[i],B),caps:()=>CP.whale,stand:true,big:12,hit:i=>{const G=GL.w[i];seaBang(G.p,9);G.v=Math.max(G.v,G.I.vx*.6);G.hurt=.4;gntSay(G,'click');}});
LIV.add({k:'seasquid',on,n:()=>SQ().length,pos:(i,v)=>gp(GL.s[i],v),at:(i,B)=>GL.s[i].mode!=='held'&&giant(GL.s[i],B),caps:()=>CP.squid,stand:false,big:4,hit:i=>{const G=GL.s[i];G.hurt=.6;G.v=G.I.vx;atlInk(G.p,2.4);G.ink=GNT.t+11;gntSay(G,'click');}});
LIV.add({k:'seahunt',on,n:()=>HU().length,pos:(i,v)=>gp(GL.h[i],v),at:(i,B)=>GNT.held!==GL.h[i]&&giant(GL.h[i],B),caps:(i,B)=>CALM.has(B.G.mode)?CP[B.t]:TRUNK[B.t],stand:false,big:12});
/* ---- out of one another ---- */
const TOUCH=new Set(['client','clean','rub','court','wrestle','follow']);let wt=0;const _n=new V3();
const seaApart=dt=>{if((wt-=dt)>0)return;const h=.05-wt;wt=.05;for(const B of LIV.near){const q=B.q;if(!q||!B.ok||B.K.k==='seagran'||B.t==='moray')continue;const S=q[0],i=q[1],J=S.J&&S.J[i];if(J&&J.on&&(TOUCH.has(J.h)||J.touch))continue;const c=CP[B.t]||WING,r=c[0][6]*B.s*.9,j=i*3;let m=0;
  for(const z of[0,.36]){_n.copy(B.p).addScaledVector(B.f,z*B.s);const d=LIV.room(_n,r*(z?.5:1),{k:B.K.k,i:B.i});if(d>m){m=d;_y.copy(LIV.out);}}
  if(m>.01){const w=Math.min(m,1.4*h);S.P[j]+=_y.x*w;S.P[j+1]+=_y.y*w;S.P[j+2]+=_y.z*w;/* and it turns off */const v=.5*Math.min(1,m*4);S.V[j]+=_y.x*v;S.V[j+1]+=_y.y*v;S.V[j+2]+=_y.z*v;}}};
(SLV.post=SLV.post||[]).push(seaApart);
/* ---- on its back, in the water ---- */
var SBK={B:null,x:0,y:0,z:0};
const up=()=>keys.has('Space')||ATL.ride||GNT.held;
{const t0=LIV.tick;let mine=null;LIV.tick=dt=>{/* holding on to one (13m7): that one doesn't push */const r=ATL.ride;if(mine&&LIV.sit===mine)LIV.sit=null;mine=null;if(r&&ATL.on)for(const B of LIV.near)if(B.G?B.G===r.G:B.q&&B.q[0]===r.S&&B.q[1]===r.i){mine=LIV.sit=B;break;}
  t0(dt);if(!fp||!fp.swim||!ATL.on||r||!LIV.near.length){SBK.B=null;return;}const B=SBK.B;
  if(B&&B.ok&&LIV.near.includes(B)){_x.copy(B.p).addScaledVector(B.l,SBK.x).addScaledVector(B.u,SBK.y).addScaledVector(B.f,SBK.z);const l=_x.length(),d=_x.clone().divideScalar(l),mv=d.angleTo(fp.p)*R;if(mv<2&&!(LIV.solid(d,l-R)>LIV.solid(fp.p,fp.y)+1e-3)){const a=SBK.f;_y.copy(B.f).addScaledVector(d,-B.f.dot(d)).normalize();const c=a.addScaledVector(d,-a.dot(d)).normalize(),w=Math.atan2(_n.crossVectors(c,_y).dot(d),c.dot(_y));fp.f.applyAxisAngle(d,w);fp.p.copy(d);fp.f.addScaledVector(d,-fp.f.dot(d)).normalize();fp.y=Math.max(groundH(d)+.1,l-R);LIV.you.p.copy(fp.p).multiplyScalar(R+fp.y);}}
  /* from above or below: out of it that way too */const m=LIV.pen(fp.p,fp.y);if(m>.02){_y.copy(LIV.push);const q=_y.length();if(q>1e-4){const k=_y.dot(fp.p)/q;if(Math.abs(k)>.3){fp.y=Math.max(groundH(fp.p)+.1,fp.y+Math.sign(k)*Math.min(m,4*dt));if(k<0&&fp.vy>0||k>0&&fp.vy<0)fp.vy=0;}}}};}
{const k0=LIV.keep;LIV.keep=()=>{k0();SBK.B=null;if(!fp||!fp.swim||!ATL.on||up()||fp.vy>.9||fp.kick||!LIV.near.length)return;const h=LIV.top(fp.p,fp.y,.3),B=LIV.on;LIV.on=null;if(h<-1e8||!B||fp.y-h>.34||B.u.dot(fp.p)<.72)return;if(!SBK.was)try{sample('foley-fabric-touch',{g:.2,rate:.7});}catch(e){}fp.y=h;fp.vy=0;_x.copy(fp.p).multiplyScalar(R+h).sub(B.p);SBK.B=B;SBK.x=_x.dot(B.l);SBK.y=_x.dot(B.u);SBK.z=_x.dot(B.f);SBK.f=(SBK.f||new V3()).copy(B.f);SBK.was=FSH.t;};}
{const z0=zenSt;zenSt=function(st){const r=z0(st);if(SBK.B&&!r.zen&&!r.dv){r.swim=false;r.under=false;r.air=false;r.vy=0;}return r;};}
}
