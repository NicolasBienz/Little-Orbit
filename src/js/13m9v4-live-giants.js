/* ---------- what the giants do between hunts ---------- (over GNT_DO, 13m6b: their hunts and attacks are untouched)
   While one roams and has no eyes for you it takes a habit now and then: GHB[kind] = {name: [weight, seconds, do(G,k,dt,t), go(G,t)]}, k = seconds into it; `do` sets the way it wants (G.w), its speed (G.vt), G.steep, G.up, G.rt (spin), G.jt (mouth) after gntRoam has.
   Whales: after breathing, instead of going down to hunt (G.mode 'live'). Night: they sleep, upright, side by side.
   A meal: after a strike (croc, megalodon, swordfish) or a catch (the squids) pieces are chewed: the chunk gets smaller, scales and crumbs sink (gntMeal).
   Film strips: tools/animals/giants.js */
var GHB={};
{const V=()=>new V3(),_p=V(),_q=V(),_r=V(),_s=V(),_f=V(),_u=V(),TOP=()=>ATL_R-.35,rnd=Math.random;
const flat=(G,o)=>{const n=_p.copy(G.p).normalize();return o.copy(G.f).addScaledVector(n,-G.f.dot(n)).normalize();};
/* level, at a depth of d metres, bending by a */
const level=(G,d,v,dt,a=0)=>{const n=_p.copy(G.p).normalize(),f=flat(G,_f);_p.copy(G.p).normalize();if(a)f.applyAxisAngle(n,a);const e=TOP()-d-G.p.length();G.w.copy(f).addScaledVector(n,Math.max(-.35,Math.min(.35,e*.12)));G.vt=v;return n;};
/* upright (s 1: head up, -1: head down), its middle d metres under the surface */
const stand=(G,s,d)=>{const n=_p.copy(G.p).normalize(),e=TOP()-d-G.p.length();G.w.copy(n).multiplyScalar(s).addScaledVector(flat(G,_f),.16);G.steep=.985;G.up=true;G.acc=1.6;G.trk=1.5;const up=G.f.dot(_p.copy(G.p).normalize())*s;G.vt=up>.8?Math.max(-.28,Math.min(1.2,e*s*.45)):Math.max(.5,G.I.v*.35);return up;};
const deepOk=(G,d)=>atlDepth(_p.copy(G.p).normalize())>d;
/* ---- food ---- */
const meal=(G,k,t,L=1)=>{/* k 0..1: how much is gone */if(slvNear(G.p)>45)return;gntMouth(G,_q);const s=(G.kind==='mega'?.9:G.kind==='whale'?1:G.kind==='croc'?.42:.26)*(1-.8*k)*L;const x=_r.crossVectors(G.u,G.f).normalize();_q.addScaledVector(G.f,G.L*(G.kind==='sword'?-.17:.03)).addScaledVector(G.u,-G.L*.01);if(k<.96)seaProp('chunk',_q,x,G.u,s);if(t>(G.crT||0)){G.crT=t+.16;seaBit(rnd()<.4?4:7,_q,_s.copy(G.f).multiplyScalar(-.3),{n:2,sp:.35,w:.12*G.L*.3,s:.012+.004*G.L,l:3.5});}};
const chew=G=>{const M=G.ml;if(!M)return;const t=GNT.t,k=(t-M)/2.8;if(k>=1||G.mode!=='hunt'&&G.mode!=='roam'){G.ml=0;return;}meal(G,k,t);G.jt=.10+.38*Math.abs(Math.sin(t*(G.kind==='mega'?4.2:7.5)))*(1-k*.6);if(G.kind==='croc'){/* tears it: the head from side to side */G.yaw+=Math.sin(t*15)*dt_*34*(1-k);G.vt*=.45;}else G.vt*=.7;};let dt_=.03;
/* ---- the whales ---- */
GHB.whale={
 doze:[S=>SLV.n>.6?6:.5,G=>34+30*rnd(),(G,k,dt,t)=>{stand(G,1,G.L*.5+2.6+.25*Math.sin(t*.35+G.q*9));G.jt=0;G.rt=0;},G=>deepOk(G,G.L+5)],
 cruise:[2,G=>28+20*rnd(),(G,k,dt,t)=>{level(G,9+2*Math.sin(t*.1+G.q*7),2.0,dt,.10*Math.sin(k*.16+G.q*6));G.steep=.4;G.acc=.7;if(!G.did){G.did=1;gntSay(G,'song');}}],
 spy:[.8,G=>11,(G,k,dt,t)=>{const e=k<8.5?.30:.75;stand(G,1,G.L*e);G.rt=k>3&&k<8?.22:0;if(k>2.4&&!G.did&&G.p.length()+G.L*.45>TOP()){G.did=1;const h=_q.copy(G.p).addScaledVector(G.f,G.L*.45);atlSplash(h.setLength(TOP()),1.3);}},G=>deepOk(G,G.L*1.1)],
 lob:[.8,G=>13,(G,k,dt,t)=>{const up=stand(G,-1,G.L*.27);if(up>.8){const w=Math.sin(k*2.6);G.pit=1.5*w;if(w<-.9&&t>(G.sl||0)){G.sl=t+1.6;const h=_q.copy(G.p).addScaledVector(G.f,-G.L*.46);if(slvNear(h)<110){h.setLength(TOP());for(let i=0;i<4;i++)atlSplash(_r.copy(h).addScaledVector(G.u,(i-1.5)*.9).clone(),1.5);const g=slvNear(h);try{sample('props-splash',{g:.5*Math.max(0,1-g/90),rate:.5});}catch(e){}}}}},G=>deepOk(G,G.L*1.15)],
 roll:[.7,G=>9,(G,k,dt)=>{level(G,6,2.4,dt);G.steep=.3;G.rt=k<7.5?.84:0;}]};
/* the calf: drinks under its mother, plays round her, naps beside her */
const calf={
 nurse:[1.4,G=>12,(G,k,dt,t)=>{const M=G.mom,n=_p.copy(G.p).normalize();const T=_q.copy(M.p).addScaledVector(M.u,-M.L*.185-.1).addScaledVector(M.f,-M.L*.24);/* round her side, not through her */_r.copy(G.p).sub(M.p);if(_r.dot(M.u)>-M.L*.10){const x=_s.crossVectors(M.u,M.f).normalize();T.addScaledVector(x,M.L*.32*(_r.dot(x)<0?-1:1));}G.w.copy(T).sub(G.p);const d=G.w.length();G.w.addScaledVector(M.f,2.4);G.vt=Math.min(G.I.vx*.6,Math.max(.2,M.v+(d-.6)*.7*Math.sign(_r.copy(T).sub(G.p).dot(G.f)+.5)));G.acc=2.5;G.trk=2;G.rt=0;G.roll+=(.5-G.roll)*Math.min(1,dt*2);if(d<2.2){G.jt=.18+.10*Math.sin(t*5);if(t>(G.crT||0)&&slvNear(G.p)<40){G.crT=t+.3;gntMouth(G,_r);seaBit(5,_r,null,{n:3,sp:.12,w:.15,s:.05,l:2.6});}}else G.jt=0;}],
 play:[2,G=>12,(G,k,dt,t)=>{const M=G.mom,a=k*.75,x=_r.crossVectors(M.u,M.f).normalize();_q.copy(M.p).addScaledVector(M.f,M.L*.12).addScaledVector(x,Math.cos(a)*M.L*.34).addScaledVector(M.u,Math.sin(a)*M.L*.30);if(_q.length()>ATL_R-1.6)_q.setLength(ATL_R-1.6);G.w.copy(_q).sub(G.p);const d=G.w.length();G.w.addScaledVector(M.f,1.5);G.vt=Math.min(G.I.vx*.7,M.v+1+d*.5);G.acc=2;G.trk=2.2;G.steep=.85;G.rt=k>8&&k<10.5?2.5:0;}]};
/* ---- the hunters, off duty ---- */
const drift=(G,f)=>{G.vt=f;};
GHB.croc={
 rest:[1.6,G=>14+10*rnd(),(G,k,dt,t)=>{/* sinks to the ground and lies there, gills going */const n=_p.copy(G.p).normalize();G.low=.5;const h=(G.h0??5);G.w.copy(flat(G,_f)).addScaledVector(_p.copy(G.p).normalize(),h>1.75&&k<5?-.40:h<1.3?.1:0);G.vt=h>1.75&&k<5?1.2:.03;G.jt=.12+.08*Math.sin(t*2.1);G.gt=.10;G.acc=1.4;}],
 yawn:[1,G=>3.2,(G,k)=>{G.vt*=.4;G.jt=.95*slvS(.3,1.4,k)*slvS(3,2.2,k);if(k>2.6&&!G.did){G.did=1;gntSay(G,'snap');}}],
 sniff:[1.6,G=>6,(G,k,dt,t)=>{const n=_p.copy(G.p).normalize();G.w.copy(flat(G,_f)).applyAxisAngle(_p.copy(G.p).normalize(),.9*Math.sin(k*2.4));G.vt=G.I.v*.55;G.trk=2.2;G.jt=.06;}],
 rub:[.9,G=>7,(G,k,dt,t)=>{/* turns on its side along the sand */G.low=.4;const h=G.h0??5;G.w.copy(flat(G,_f)).addScaledVector(_p.copy(G.p).normalize(),h>1.0?-.35:0);G.vt=G.I.v*.8;G.roll+=(1.35*(G.q>.5?1:-1)*slvS(1,2.4,k)*slvS(6.8,5.6,k)-G.roll)*Math.min(1,dt*3);if(h<1.7&&k>2&&k<6&&t>(G.crT||0)&&slvNear(G.p)<40){G.crT=t+.2;seaBit(1,_q.copy(G.p).setLength(seaFl(G.p.x,G.p.y,G.p.z)+.1),null,{n:5,sp:.3,s:.10,w:.8,l:2.5});}}],
 circle:[1.2,G=>12,(G,k,dt)=>{const n=_p.copy(G.p).normalize();G.w.copy(flat(G,_f)).applyAxisAngle(_p.copy(G.p).normalize(),(G.q>.5?.6:-.6));G.vt=G.I.v*1.05;G.trk=1.3;}]};
GHB.mega={
 yawn:[1.2,G=>4.6,(G,k)=>{G.vt*=.6;const e=slvS(.4,2,k)*slvS(4.4,3.3,k);G.jt=.95*e;G.it=.8*e;}],
 rub:[.8,G=>11,(G,k,dt,t)=>{const h=G.h0??9;G.w.copy(flat(G,_f)).addScaledVector(_p.copy(G.p).normalize(),h>4.2?-.35:0);G.vt=G.I.v*.75;G.roll+=(1.0*slvS(1.5,4,k)*slvS(10.6,8.4,k)-G.roll)*Math.min(1,dt*1.6);if(h<5.4&&k>3&&k<9&&t>(G.crT||0)&&slvNear(G.p)<70){G.crT=t+.2;seaBit(1,_q.copy(G.p).setLength(seaFl(G.p.x,G.p.y,G.p.z)+.15),null,{n:7,sp:.6,s:.22,w:2,l:3});}}],
 drift:[1.3,G=>12,(G,k,dt,t)=>{G.vt=G.I.v*.35;G.gt=.10+.05*Math.sin(t*.9);}],
 swing:[1.4,G=>9,(G,k)=>{G.w.copy(flat(G,_f)).applyAxisAngle(_p.copy(G.p).normalize(),.8*Math.sin(k*.9));G.vt=G.I.v*.8;G.trk=1.5;}],
 snatch:[1.6,G=>12,(G,k,dt,t)=>{/* straight through a shoal */const S=G.sn;const q=gntTo(G,S.c);G.vt=q<22?G.I.vx*.62:G.I.v*1.4;G.acc=2;G.trk=1.4;G.jt=q<14?.8:.1;G.it=q<6?1:0;if(q<4.5&&!G.did){G.did=1;gntSay(G,'bite');fshScare(G.p,11,1);let c=Math.min(4,Math.ceil(S.n*.3));for(let i=0;i<S.n&&c;i++)if(!S.dead[i]&&Math.hypot(S.P[i*3]-G.p.x,S.P[i*3+1]-G.p.y,S.P[i*3+2]-G.p.z)<G.L*.6){S.dead[i]=t+50;c--;}G.ml=t;return false;}return true;},G=>{let b=null,bd=34;for(const S of FSH.sc)if(S.on&&(S.kind==='tuna'||S.kind==='sardine'||S.kind==='barra')){const q=S.c.distanceTo(G.p);if(q<bd&&ATL_R-S.c.length()>4){bd=q;b=S;}}G.sn=b;return!!b;}]};
/* the squids: a catch, drawn in by the arms, pecked small */
const bait=[2.2,G=>8.5,(G,k,dt,t)=>{const L=G.L,m=gntMouth(G,_q);if(G.kind==='squid')m.copy(G.p).addScaledVector(G.f,-.40*L);G.vt=.25;G.open=k<1.2?.9:.45;G.jt=k>3?.3+.3*Math.abs(Math.sin(t*9)):0;if(!G.bp)G.bp=V();if(k<1.7){/* something swims by, just behind its arms */G.bp.copy(m).addScaledVector(G.f,-.42*L).addScaledVector(_r.crossVectors(G.u,G.f),(1-k/1.7)*.7*L);G.reach=Math.max(G.reach,.9*slvS(.5,1.5,k));G.lash=.95*slvS(.9,1.5,k);G.did=0;}
  else{G.bp.lerp(m.addScaledVector(G.f,-.05*L),Math.min(1,dt*1.6));G.reach=.9*slvS(8.3,7.2,k);G.lash=.95*slvS(4.2,3,k);G.wrap=1;if(!G.did){G.did=1;atlBubble(G.bp,6,.5);gntSay(G,'bite');}}
  G.at=G.bp;G.co=.07*L;const e=1-slvS(3.4,7.8,k);if(e>.05&&slvNear(G.p)<45){const w=k<1.7?1:.2;if(k<3.4)seaPreyDraw({kind:'tuna',L:.17*L,tint:.4},G.bp,_r.crossVectors(G.u,G.f).normalize(),G.u,1,t*(w>.5?.5:.12));else{seaProp('chunk',G.bp,_r.crossVectors(G.u,G.f).normalize(),G.u,.10*L*e);if(t>(G.crT||0)){G.crT=t+.2;seaBit(rnd()<.5?4:7,G.bp,null,{n:2,sp:.2,w:.12,s:.03,l:3});}}}}];
const hang=[1.6,G=>9,(G,k,dt,t)=>{/* still, arms spread like an umbrella, and closed again */G.vt=.05;G.open=1.1*(.5+.5*Math.sin(k*1.4-1.5));}],
 puff=[1,G=>4,(G,k)=>{G.w.copy(G.f);G.vt=k<.5?.2:G.I.vx*.5*Math.max(0,Math.sin(k*2.6));G.open=0;G.acc=3;}],
 spin=[.8,G=>5,(G,k)=>{G.vt=.4;G.open=.8;G.rt=k<4.3?1.46:0;}],
 fold=[.9,G=>7,(G,k,dt,t)=>{/* arms over its head, tips winding */G.vt=.1;if(!G.bp)G.bp=V();G.bp.copy(G.p).addScaledVector(G.f,-.34*G.L).addScaledVector(G.u,.16*G.L);G.at=G.bp;G.co=.13*G.L;G.wrap=1;G.reach=.75*slvS(0,1.6,k)*slvS(7,5.4,k);}],
 peer=[1,G=>6,(G,k,dt)=>{/* hangs with the mantle up, looks down */const n=_p.copy(G.p).normalize();G.w.copy(n).addScaledVector(flat(G,_f),.5);G.steep=.9;G.vt=.12;G.open=.55;}];
GHB.squid={bait,hang,puff,spin,fold,peer};
GHB.asquid={bait,hang,puff,spin,fold,peer,glow:[1.3,G=>7,(G,k)=>{/* waves of light run over it */G.vt=.2;G.gt=.4+1.0*Math.max(0,Math.sin(k*4.4))*Math.max(0,Math.sin(k*.45));}]};
GHB.sword={
 bask:[1.4,G=>15,(G,k,dt,t)=>{/* the sail out of the water */level(G,G.L*.11,.7,dt,.12*Math.sin(k*.4));G.up=true;G.steep=.3;G.roll+=(.25*Math.sin(k*.5)-G.roll)*Math.min(1,dt);},G=>LIT.dayK>.4&&atlDepth(_p.copy(G.p).normalize())>6],
 sprint:[1.3,G=>2.6,(G,k)=>{G.vt=G.I.vx*.75;G.acc=6;}],
 fence:[1,G=>5,(G,k,dt,t)=>{/* swings its sword at nothing */G.vt=G.I.v*.5;if(k%1.7<.7)G.yaw+=Math.sin(t*20)*dt*26;}],
 corkscrew:[.8,G=>3.4,(G,k)=>{G.vt=G.I.v*1.4;G.acc=3;G.rt=k<3?4.19:0;}],
 glide:[1.4,G=>8,(G,k,dt,t)=>{G.vt=G.I.v*.45;}]};
/* ---- choosing ---- */
const clear=G=>{if(!G.hb)return;G.hb='';G.rt=0;G.low=G.kind==='croc'?0:G.low;G.steep=0;G.up=false;G.lash=0;G.wrap=0;G.jt=0;};
const pick=(G,H,t)=>{const E=Object.entries(H);let w=0;for(const[n,h]of E)w+=n===G.hl?0:h.w=typeof h[0]==='function'?h[0](G):h[0];let x=rnd()*w;for(const[n,h]of E){if(n===G.hl)continue;x-=h.w;if(x<0){if(h[3]&&!h[3](G))return false;G.hb=G.hl=n;G.hk=0;G.hn_=h[1](G);G.did=0;return true;}}return false;};
const run=(G,H,dt,t)=>{const h=H[G.hb];if(!h){clear(G);return false;}G.hk+=dt;if(G.hk>G.hn_||h[2](G,G.hk,dt,t)===false){clear(G);G.hw=t+5+12*rnd();return false;}return true;};
GNT.habit=(G,n)=>{const H=G.mom?calf:GHB[G.kind],h=H[n];if(!h||h[3]&&!h[3](G))return false;clear(G);G.hb=G.hl=n;G.hk=0;G.hn_=h[1](G);G.did=0;if(G.kind==='whale'&&!G.mom)gntMode(G,'live');return true;};
for(const kind of['croc','mega','asquid','squid','sword']){const d0=GNT_DO[kind],H=GHB[kind];GNT_DO[kind]=(G,dt,t,me)=>{dt_=dt;const d=G.did,m=G.mode;d0(G,dt,t,me);if(m==='hunt'&&!d&&G.did&&G.mode===m)G.ml=t;
 /* something has caught its eye, or it was hit: that's over */if(G.mode!=='roam'||kind==='squid'&&(G.vt>2||G.ink>t+9)){clear(G);}
 else if(G.hb)run(G,H,dt,t);else if(!G.off&&!G.ml&&t>(G.hw||(G.hw=t+3+9*rnd()))&&!(G.lead&&G.lead.mode==='roam'&&!G.lead.hb&&rnd()<.6)){G.hw=t+3;pick(G,H,t);}
 chew(G);};}
{const d0=GNT_DO.whale;GNT_DO.whale=(G,dt,t,me)=>{dt_=dt;if(G.mom){d0(G,dt,t,me);const M=G.mom;if(M.hb==='doze'||M.mode==='fight'||M.mode==='gulp'||M.mode==='ram'){clear(G);if(M.hb==='doze'){G.w.copy(M.f);G.steep=.985;G.vt=Math.max(-.3,Math.min(1.5,(M.p.length()+M.L*.1-G.p.length())*.5));}return;}/* never in her: its middle and its head stay clear of her back and belly */for(const z of[.28,-.1]){_q.copy(G.p).addScaledVector(G.f,z*G.L).sub(M.p);const a=Math.max(-.40*M.L,Math.min(.42*M.L,_q.dot(M.f)));_q.addScaledVector(M.f,-a);const l=_q.length()||1,r=(a<-.2*M.L?.07:.12)*M.L+(z>0?.095:.115)*G.L;if(l<r)G.p.addScaledVector(_q,Math.min(r-l,2.5*dt)/l);}
 if(G.hb)run(G,calf,dt,t);else if(!G.off&&t>(G.hw||(G.hw=t+6+8*rnd()))&&G.p.distanceTo(M.p)<M.L*.8){G.hw=t+3;pick(G,calf,t);}return;}
 if(G.mode==='live'){if(run(G,GHB.whale,dt,t))return;/* another one, or up for air */if(G.nl-->0&&pick(G,GHB.whale,t))return;clear(G);gntMode(G,'rise');return;}
 if(G.hb)clear(G);const m=G.mode;d0(G,dt,t,me);
 /* a deep breath: down to hunt, or not yet */if(m==='breathe'&&G.mode==='sound'&&(SLV.n>.6||rnd()<.62)&&!(G.nd>=2)){if(pick(G,GHB.whale,t)){const h=G.hb;gntMode(G,'live');G.nl=1+Math.floor(rnd()*3);G.nd=(G.nd||0)+1;}}else if(G.mode==='sound')G.nd=0;
 /* the squid goes in in pieces */if(G.mode==='gulp'||m==='gulp'){const k=1-Math.max(0,(G.mt-t)/2.6);if(k>.1&&k<.95&&slvNear(G.p)<50&&t>(G.crT||0)){G.crT=t+.12;gntMouth(G,_q);seaBit(rnd()<.5?7:8,_q,_r.copy(G.f).multiplyScalar(-.8),{n:4,sp:.8,w:.9,s:.09,l:4});}}};}
}
