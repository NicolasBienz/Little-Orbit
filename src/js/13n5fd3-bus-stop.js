/* ---------- the bus stops (13n5fd3): a Manager's first money, before he owns anything ----------
   New Home, a Manager who hasn't had a guest in a business of his own yet: the chiva lands on open ground near him, FIVE passengers get off, line up beside it, and each wants some of one thing a new planet has (GOODS), shown over his head.
   Right click hands it over out of the bag. They pay PAY for the errand on top of what it's worth, +60 % within 25 seconds of the bus being in line (the tip shows as a full mark, late ones red). What he has in his bag already is wished for first (three of five), the rest he fetches: STAY seconds.
   It comes VISITS times, GAP seconds between, and never again after the first guest of his own. It teaches what every business asks: look at the mark, right click, be quick.
   No two buses are alike (BUS): the first is Planet Tours (each another thing), then two of three others in any order: scouts (all want the same), builders (wood and stone, more of it, one after the other: the next one says what he wants when the one before him has it, the clock for the extra pay runs for each), the knitting circle (two things, whoever is first). The pay is the same for all: PAY a passenger.
   Saved: profile.busS = {o the order of the buses, n buses that were here, s passengers served}. The quests 'bus' and the lunch counter: 12q8. The people are a crowd of their own (C), drawn like the businesses' (BZV.mine); the marks and the right click are the businesses' (BZV.more, 13n5fb1). Tests: tools/biz/bus.js */
BZV.stop={};
{
const V3=THREE.Vector3,FIVE=5,VISITS=3,GAP=70,STAY=110,PAY=32,cl=BZV.cl,rnd=BZV.rnd,head=(p,h)=>p.clone().addScaledVector(p.clone().normalize(),h);
/* what they ask for: [thing, how many, at least, at most] */const GOODS=[['sticks',2,4],['pebbles',2,4],['leaves',3,6],['wood',3,6],['stone',4,10],['food',1,3]];
/* t name, bn on the bus, c t its cloth, g goods, how: each | same | turn | two, look: LOOKS of 13n5fd1 */const BUS={tour:{t:'Planet Tours',bn:'PLANET TOURS',c:0xd8302a,k:0xffe08a,how:'each',g:GOODS},scout:{t:'Scouts',bn:'SCOUTS',c:0x4a5a34,k:0xfff4dc,how:'same',look:'scout',g:[['sticks',2,4],['pebbles',2,4],['leaves',3,6],['food',1,2]]},crew:{t:'Builders',bn:'BUILDERS',c:0xe07a2a,k:0x2a2432,how:'turn',look:'crew',g:[['stone',4,8],['wood',3,5]]},knit:{t:'Knitting circle',bn:'KNITTING CIRCLE',c:0xb87aa8,k:0xfff4dc,how:'two',look:'knit',g:[['leaves',3,6],['food',1,3],['pebbles',2,4],['wood',3,5]]}};BZV.stop.BUS=BUS;
const TURN=15,order=()=>{const s=S();if(!s.o)s.o=['tour',...['scout','crew','knit'].sort(()=>Math.random()-.5).slice(0,2)];return s.o;};
const S=()=>profile.busS||(profile.busS={n:0,s:0});
const first=()=>{if((profile.rst&&typeof rslSave==='function'?rslSave().tot?.served||0:0)>0)return false;for(const k of BZV.ORD)if(profile.bzn&&profile.bzn[here()]&&profile.bzn[here()][k]&&bzSave(k).tot.served>0)return false;return true;};
BZV.stop.mine=()=>!CREATIVE&&!!profile.newHome&&(profile.styles||[]).includes('manager');
BZV.stop.first=first;/* he hasn't had a guest of his own yet */
BZV.stop.on=()=>BZV.stop.mine()&&S().n<VISITS&&first();
/* ================= the crowd ================= */
let B=null,C={L:[],n:0},wait=12;const my=f=>{const c=BZV.C;BZV.C=C;try{return BZV.mine(f);}finally{BZV.C=c;}};
const at=(o,x,z,F)=>{const d=o.clone().multiplyScalar(R).addScaledVector(F.x,x).addScaledVector(F.z,z).normalize();return d;},on=d=>d.clone().multiplyScalar(R+groundH(d));
/* open ground for the bus (7.4 x 2.7) and the line in front of it, 11 to 22 m from him, rather where he looks */
const place=()=>{const p=fp.p.clone().normalize(),v=camera.getWorldDirection(new V3());v.addScaledVector(p,-v.dot(p)).normalize();const w=new V3().crossVectors(p,v);let b=null,bs=1e9;
 for(const r of[12,15,18,22])for(let i=0;i<12;i++){const a=(i%2?1:-1)*Math.ceil(i/2)*.52,e=v.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a)),o=p.clone().multiplyScalar(Math.cos(r/R)).addScaledVector(e,Math.sin(r/R)).normalize();const z=p.clone().addScaledVector(o,-p.dot(o)).normalize(),F={o,z,x:new V3().crossVectors(o,z)};
  const s=Math.abs(a)*2+r*.12;if(s>=bs)continue;const h=groundH(o);let ok=1;for(const[x,q,k]of[[-2.8,0,1.5],[0,0,1.5],[2.8,0,1.5],[-2.2,2.9,.6],[-1.1,2.9,.6],[0,2.9,.6],[1.1,2.9,.6],[2.2,2.9,.6]]){const d=at(o,x,q,F);if(!freeOk(d,k,null,true)||Math.abs(groundH(d)-h)>.9){ok=0;break;}}
  if(ok){bs=s;b=F;}}return b;};
/* what the five want: first what he has got, then the rest, no thing twice */
const wishes=D=>{const L=D.g.slice().sort(()=>Math.random()-.5);if(D.how!=='each'){/* what he has most of comes first */L.sort((a,b)=>((profile.res[b[0]]||0)>=b[2]*3)-((profile.res[a[0]]||0)>=a[2]*3));const K=L.slice(0,D.how==='same'?1:2);return Array.from({length:FIVE},(_,i)=>{const[k,a,b]=D.how==='same'?K[0]:K[Math.random()<.5?0:1]||K[0];return{k,n:a+Math.floor(Math.random()*(b-a+1))};});}const has=L.filter(g=>(profile.res[g[0]]||0)>=g[1]).slice(0,3),T=[...has,...L.filter(g=>!has.includes(g))].slice(0,FIVE);return T.map(([k,a,b])=>({k,n:has.some(g=>g[0]===k)?a+Math.floor(Math.random()*(Math.min(b,profile.res[k])-a+1)):a+Math.floor(Math.random()*((b-a)/2+1))}));};
const V_={id:'stop',lot:null,K:{},get R(){return R;},way:(N,s)=>[[s.p.clone().normalize(),null]],floor:d=>groundH(d)};
function*trip(N,i){N.p.copy(on(at(B.F.o,-.7+i*.34,1.5,B.F)));N.y=N.p.length()-R;N.f.copy(B.F.z);N.fd=0;N.on=true;yield{wait:.25+i*.55};N.out=1;yield{go:N.pl,run:1.15};N.in=1;yield{until:()=>N.srv||B.st==='bye',pose:'wait',f:N.pl.f};N.in=0;if(N.srv)yield{wait:1.15,pose:'cheer',f:N.pl.f};else yield{wait:.8,pose:'look'};yield{go:{p:on(at(B.F.o,-.7+i*.34,1.5,B.F)),f:B.F.z.clone().negate()},run:1.2};N.out=0;const e=B.t+.6;yield{until:()=>N.fd<=.03||B.t>e+2};}
const begin=()=>{const F=place();if(!F){wait=5;return;}const D=BUS[order()[S().n]]||BUS.tour,T={c:D.c,t:D.k,bn:D.bn},g=chivaMake(),n=BZV.busBanner(T);n.position.set(-.7,1.62,0);g.add(n);const root=new THREE.Group();root.name='stop';scene.add(root);root.add(g);g.visible=false;let h=0;for(const x of[-3,0,3])h=Math.max(h,groundH(at(F.o,x,0,F)));
 B={root,st:'fly',D,t:0,F,state,W:wishes(D),bus:{g,F:{base:F.o.clone().multiplyScalar(R+h+.12),x:F.x,o:F.o},q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.x,F.o,F.z)),st:'in',t:0}};my(()=>pplInit(root));B.p=F.o.clone().multiplyScalar(R);try{sample('props-shop-bell',{g:.2,rate:.8});}catch(e){}RSL.say({t:D.t,n:'A bus lands near you',rows:[['Passengers',FIVE]],ic:PW.ic('ok')});};
const off=()=>{B.st='line';B.t0=B.t;B.W.forEach((w,i)=>my(()=>{const N=pplLook(pplNew({}));if(B.D.look)BZV.LOOKS[B.D.look](N,i);N.no=i;N.V=V_;N.sp=1.5;N.lat=0;N.w=w;N.y=null;if(N.kid)N.sc=Math.max(.74,N.sc);N.sc0=N.sc;N.sc=.01;const d=at(B.F.o,-2.2+i*1.1,2.9,B.F);N.pl={p:on(d),f:B.F.z.clone(),at:null};N.g=trip(N,i);}));};
const quit=()=>{if(!B)return;const b=B;B=null;b.root.removeFromParent();b.root.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();});if(C.tex)C.tex.dispose();C={L:[],n:0};if(!BZV.st){BZV.todo=[];BZV.shut();}};BZV.stop.quit=quit;
/* ================= handing over ================= */
const give=N=>{const w=N.w,h=profile.res[w.k]||0;if(N.srv||h<w.n){if(!N.srv)toast(`${nameOf(w.k)} · you need ${w.n-Math.floor(h)} more`);return;}profile.res[w.k]=h-w.n;N.srv=1;const q=B.D.how==='turn'?B.t-(N.t1??B.t0+9)<TURN:B.t-B.t0<34/* the line stands after nine */,m=Math.round((PAY+w.n*itemWorth(w.k))*(q?1.6:1));state.credits=Math.max(0,(state.credits||0)+m);RSL.net=(RSL.net||0)+m;B.m=(B.m||0)+m;B.ok=(B.ok||0)+1;S().s++;bindWallet(state);const e=$('credits');if(e)e.textContent='₵ '+fmt(state.credits);try{sample('ck-clink',{g:.24,rate:1.5});}catch(e){}BZV.pop&&BZV.pop(N.p,m);xpGain(6);saveProfile();save();try{renderInv();hotSig='';renderHot();}catch(e){}};
const icon=w=>`${PW.ic(w.k)}<u>${w.n}</u>`;
BZV.more=()=>{if(!B)return[];const L=[];const nx=B.D.how==='turn'?C.L.find(N=>!N.srv&&N.w):null;for(const N of C.L)if(N.in&&!N.srv){if(nx){if(N!==nx)continue;if(N.t1==null)N.t1=B.t;}const w=N.w,h=Math.floor(profile.res[w.k]||0);L.push({k:h>=w.n?'have':'wish',p:N.p,m:head(N.p,1.97*N.sc0),c:head(N.p,1.1),ic:icon(w),name:B.D.look?B.D.t:'Passenger',sub:` · ${w.n} × ${nameOf(w.k)}`,tx:h>=w.n?'Hand over':`Needs ${w.n-h} more`,do:()=>give(N)});}return L;};
BZV.stop.B=()=>B;BZV.stop.people=()=>C.L;BZV.stop.S=S;BZV.stop.VISITS=VISITS;BZV.stop.left=()=>B?Math.max(0,Math.ceil(STAY-(B.t-(B.t0??B.t)))):0;
/* ================= every frame ================= */
const tick=dt=>{const free=state&&!flight&&!intro&&!LND.on&&here()==='nhome'&&fp&&!fp.inRocket;
 if(B&&(B.state!==state||flight||here()!=='nhome')){if(B.st!=='fly'&&B.st!=='gone'){S().n++;saveProfile();}quit();return;}
 if(!B){if(!free||!BZV.stop.on()||BZV.party())return;if((wait-=dt)<=0){wait=GAP;begin();}return;}
 B.t+=dt;const b=B.bus,t=performance.now()/1000;if(b.st!=='off')BZV.busFly(b,dt,t);
 if(B.st==='fly'&&b.st==='open')off();
 else if(B.st==='line'){if(C.L.length&&C.L.every(N=>N.srv)||B.t-B.t0>STAY){B.st='bye';B.t1=B.t;S().n++;saveProfile();if(B.ok)RSL.say({t:B.D.t,n:`${B.ok} of ${FIVE} served`,rows:[['Paid',`₵${fmt(B.m)}`]],ic:PW.ic(B.ok>=FIVE?'star':'ok'),big:B.ok>=FIVE});}}
 else if(B.st==='bye'&&(!C.L.length||B.t-B.t1>16)){B.st='gone';b.st='out';b.t=0;}
 else if(B.st==='gone'&&b.st==='off'){quit();return;}
 if(C.L.length)my(()=>{for(const N of PPL.L){N.fd=cl(N.fd+(N.out?1:-1)*dt*2.6);N.sc=N.sc0*Math.max(.02,N.fd*N.fd*(3-2*N.fd));if(N.g)pplStep(N,dt,t);}PPL.L=PPL.L.filter(N=>!N.gone);pplDraw(dt,t);});
 else if(C.lv&&C.lv[0].a.visible)my(()=>pplDraw(dt,t));
 if(!BZV.st)BZV.own(dt,t);};
{const b0=bolTick;bolTick=function(dt){b0(dt);safe(tick,dt);};}
}
