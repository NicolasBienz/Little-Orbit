/* ---------- out for a drive (13zy-car-scenic) ---------- small things that only happen to somebody driving slowly round their own planet (home, nhome). Nothing is saved.
   · A duck family crosses: a mother and five ducklings, from one side to the other, some metres ahead; once in DRV_EVERY seconds of slow driving. They hop aside like everybody (CAR.walk → BEINGS in 13zy-car-world), hoot and they hop. Stop for them and it does you good (cozy).
   · Sunset: stand still in the car while the sun goes down: cozy goes up as on a sofa. The view is never turned for you (the user's rule: it stays where he puts it).
   Test: carScenicDev.ducks() = now, .W the walk, .sun() = where the view wants to go. */
{
const V=()=>new THREE.Vector3(),_a=V(),_b=V(),_c=V(),_m=new THREE.Matrix4(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const EVERY=[240,480],SLOW=6.5,home=()=>{const h=here();return h==='nhome'||h==='home';},driving=()=>!!CAR.on&&CAR.on.ph==='drive'&&!!fp&&!CAR.on.rec?.taxi;
/* ---- the duck, drawn once for the mother and once for the little ones ---- */
const draw=kid=>C=>{const s1=[1,-1],body=kid?0xffd84a:0xb98a5a,head=kid?0xffe06a:0x8a6240,belly=kid?0xffeb9a:0xe6cfa6,bill=0xf59a22,wing=kid?0xf2c02e:0x7d5634,hy=kid?.350:.395,hr=kid?.078:.056,hz=kid?.125:.165;
 C.bone('Body',null,[0,.17,0]).bone('Neck','Body',[0,.22,.10]).bone('Head','Neck',[0,hy-.03,hz-.01]).bone('Jaw','Head',[0,hy-.018,hz+hr*.7]).bone('Tail','Body',[0,.21,-.13]);
 for(const[s,k]of[[1,'L'],[-1,'R']])C.bone('Wing'+k,'Body',[s*.085,.235,.06]).bone('Leg'+k+'1','Body',[s*.048,.125,.005]).bone('Leg'+k+'2','Leg'+k+'1',[s*.050,.075,-.016]).bone('Leg'+k+'3','Leg'+k+'2',[s*.052,.016,.002]);
 C.skin([{c:[0,.185,-.005],r:kid?[.088,.082,.115]:[.100,.086,.158],n:'Body',k:.05},{c:[0,.185,.075],r:[.078,.078,.078],n:'Body',k:.05},{a:[0,.205,-.10],b:[0,kid?.235:.262,kid?-.155:-.215],r:.055,q:.016,n:'Tail',k:.05},{a:[0,.225,.095],b:[0,hy-.03,hz-.012],r:.052,q:kid?.050:.036,n:'Neck',k:.04},{c:[0,hy,hz],r:[hr*.95,hr*.94,hr],n:'Head',k:.022}],
  {h:C.lo?.026:.017,soft:.04,ao:.3,color:(x,y,z)=>{if(y>hy-.075&&z>.06)return head;const w=ss(.155,.105,y);const f=kid?0:.10*Math.sin(z*70+Math.sin(x*60)*1.6);return CRK.mix3(CRK.mix3(CRK.col(body),[0,0,0],Math.max(0,f)),CRK.col(belly),Math.max(w,ss(.06,.13,z)*ss(.24,.18,y)*.8));}});
 if(!kid)for(const s of s1)C.ball('Neck',[s*.004,.300,.133],[.044,.009,.042],0xfaf3e4,{seg:12,e:[.35,0,0]});
 for(const[s,k]of[[1,'L'],[-1,'R']]){const L=kid?.052:.108;C.ball('Wing'+k,[s*(kid?.084:.096),.205,.055-L],[.017,kid?.036:.050,L],wing,{seg:12,e:[.10,s*.05,0]});
  if(!kid){for(let i=0;i<3;i++)C.feather('Wing'+k,[s*(.108-.004*i),.222-i*.020,-.035-.012*i],CRK.nrm([-s*.10,.05-.10*i,-1]),CRK.nrm([s,.25,0]),.135-.012*i,.036,[[0x4a3020,0x6d4a2e,0xe6cfa6],[0x203a78,0x3a62b8,0xf6f0e4],[0x4a3020,0x6d4a2e,0xe6cfa6]][i],{m:4,bend:.08,cup:.12,t:.09,tip:.3});}
  const K='Leg'+k;C.tube(K+'1',[[s*.048,.130,.004],[s*.050,.075,-.016]],[[.016,.016],[.010,.010]],bill,{seg:7});C.tube(K+'2',[[s*.050,.077,-.016],[s*.052,.018,.002]],[[.010,.010],[.0085,.0085]],bill,{seg:7});C.ball(K+'3',[s*.054,.010,.030],[.028,.0085,.040],bill,{seg:9});for(const q of[-1,0,1])C.tube(K+'3',[[s*.054+q*.004,.014,.006],[s*.054+q*.019,.011,.066-Math.abs(q)*.008]],[[.006,.006],[.005,.004]],0xffb040,{seg:5});
  C.leg(k,K+'1',K+'2',K+'3',-1);}
 C.tube('Head',[[0,hy-.006,hz+hr*.80],[0,hy-.010,hz+hr+.022],[0,hy-.016,hz+hr+.046]],[[.024,.015],[.023,.009],[.017,.005]],bill,{seg:9,up:[0,1,0]});C.tube('Jaw',[[0,hy-.020,hz+hr*.78],[0,hy-.022,hz+hr+.036]],[[.018,.007],[.014,.004]],0xd9781a,{seg:8,up:[0,1,0]});
 C.eyes([hr*.60,hy+hr*.28,hz+hr*.66],[.62,.16,.78],kid?.023:.019,{white:0xfffdf4,ir:.66,lid:CRK.col(head)});if(kid)for(let i=0;i<3;i++)C.feather('Head',[(i-1)*.006,hy+hr*.90,hz-.006],CRK.nrm([(i-1)*.4,1,-.5]),[0,.4,-1],.034,.012,[0xf2c02e,0xffe06a,0xfff0a0],{m:3,bend:.4});};
let K=null,M=null;const kinds=()=>{if(!K)K=[];for(const i of[0,1])if(!K[i]){const id='duck_'+'mk'[i],o={seed:23+i*8,coarse:1};if(CRK.soon(id,draw(i),o))K[i]=CRK.kind(id,draw(i),o);else CRK.work(3);return false;}if(!M)M={toon:anMats().toon,ink:CRK.inkMat(.0034)};return true;};
const D=[];/* the family: {H, g, p, f, ph, k kid, sc} */
const family=()=>{if(D.length)return;for(let i=0;i<6;i++){const H=CRK.one(K[i?1:0],M.toon,M.ink),g=new THREE.Group();g.add(H.g);const d={H,g,o:g,p:V(),f:V(),ph:Math.random(),k:i,sc:i?.86+.06*((i*7)%3):1.65,T:i*1.7,w:0,flap:0,say:1+i,h:0};g.scale.setScalar(d.sc);g.visible=false;H.m.raycast=()=>{};d.set=q=>{d.p.copy(q).normalize();d.flap=.5;};D.push(d);}};
/* one duck a moment on: v = how fast it goes. It waddles: the body rolls over the foot that stands */
const pose=(d,v,dt)=>{const B=d.H.B,k=d.k,T=d.T+=dt,st=k?.105:.150;d.w+=((v>.03?1:0)-d.w)*Math.min(1,dt*8);d.ph+=v/d.sc/(st*2/.62)*dt;const w=d.w,a=d.ph*6.2832,hop=carLifeDev.HOP.get(d),fl=Math.max(hop?1:0,d.flap=Math.max(0,d.flap-dt)),bt=Math.sin(T*(k?46:34));
 B.t('Body',.012*w*Math.sin(a),-.004+.008*w*Math.abs(Math.cos(a)),0);B.r('Body',-.05-.12*fl,.10*w*Math.sin(a),-.13*w*Math.sin(a));B.r('Tail',.05*Math.sin(T*2),(.12*w*Math.sin(a+1))+(d.wag>0?.45*Math.sin(T*26):0),0);if(d.wag>0)d.wag-=dt;
 const bow=d.bow>0?Math.sin(Math.PI*cl(d.bow/.9,0,1)):0;if(d.bow>0)d.bow-=dt;B.r('Neck',.10*w*Math.sin(a*2)+.55*bow,d.look||0,0);B.r('Head',-.08*w*Math.sin(a*2)+.10*bow,(d.look||0)*.8,.10*w*Math.sin(a));
 d.say-=dt;if(d.say<0){d.say=(k?1.4:2.4)+Math.random()*3;d.talk=k?.22:.4;const h=hearK(d.g.position,13);if(h>.03)busIn('npc',()=>sample('an-peep',{g:(k?.16:.24)*h,rate:k?1.35+.1*k:.66}));}const tk=d.talk>0?Math.abs(Math.sin(T*24)):0;d.talk=(d.talk||0)-dt;B.r('Jaw',tk*.45);
 for(const[n,s]of[['L',1],['R',-1]])B.r('Wing'+n,-.2*fl,-s*.3*fl,s*fl*(1.15+.75*bt));
 [0,.5].forEach((h,i)=>{const[f,u]=CRK.foot(d.ph+h,.62);B.leg(i,f*st*.62*w,u*.035*w+(hop?.03:0),0,u*w*.8+(hop?.6:0),1);});CRK.lids(B,CRK.blink(d,dt));B.solve();d.H.put();};
/* ---- the walk across ---- W {o the middle of the way, x its direction, t, s how far mother is, L how long, ok they've been waited for} */
let W=null,left=EVERY[0]*.6;const SPD=.95;
const okAt=(d,y0)=>waterDist(d)>.5&&Math.abs(groundH(d)-y0)<.45&&!(CAR.api.near(()=>fpBlocked(d,fpGround(d,CAR.y+.5,1.5)))>0);
const start=()=>{const A=CAR.api;family();const z0=5+Math.abs(CAR.v)*.55;/* near enough to be seen on a small planet, far enough to stop */for(const z of[z0,z0+1.2,z0+2.4])for(const s of Math.random()<.5?[1,-1]:[-1,1]){const o=A.dirAt(0,z,V()),x=A.X.clone().multiplyScalar(s);x.addScaledVector(o,-x.dot(o)).normalize();const y=groundH(o);let ok=1;for(let u=-4.4;u<=4.41&&ok;u+=.8)if(!okAt(_a.copy(o).multiplyScalar(R).addScaledVector(x,u).normalize(),y))ok=0;if(!ok)continue;
  W={o,x,t:0,s:-4.4,L:4.4,st:state,wait:0};for(const d of D){d.s=-4.4-(d.k?.62+.46*d.k:0);d.off=0;d.bow=d.wag=0;d.look=0;scene.add(d.g);d.g.visible=false;d.p.copy(o);}CAR.walk=[];return true;}return false;};
const stop=()=>{for(const d of D){d.g.visible=false;scene.remove(d.g);}W=null;CAR.walk=null;};
const place=(d,dt)=>{const g=d.g,k=d.k;const lat=k?.09*Math.sin(d.s*1.9+k):0;
 if(!carLifeDev.HOP.has(d)){_a.copy(W.o).multiplyScalar(R).addScaledVector(W.x,d.s);_b.crossVectors(W.o,W.x);_a.addScaledVector(_b,lat+(d.off||0)).normalize();if(d.flap>0||d.off2){/* after a hop: back to the line on foot */d.off2=d.p.angleTo(_a)*R>.05;d.p.lerp(_a,Math.min(1,dt*2.2)).normalize();}else d.p.copy(_a);}
 const u=ss(-4.4,-3.7,d.s)*(1-ss(3.7,4.4,d.s));g.visible=u>.02;if(!g.visible)return;g.scale.setScalar(d.sc*u);const y=groundH(d.p);d.h+=(y-d.h)*(Math.abs(y-d.h)>.6?1:Math.min(1,dt*12));g.position.copy(d.p).multiplyScalar(R+d.h);_a.copy(W.x).addScaledVector(d.p,-W.x.dot(d.p)).normalize();_b.crossVectors(d.p,_a);g.quaternion.setFromRotationMatrix(_m.makeBasis(_b,d.p,_a));};
const walk=dt=>{if(W.st!==state||!CAR.on){stop();return;}W.t+=dt;const me=CAR.on.o.position,far=W.o.clone().multiplyScalar(R).distanceTo(me);
 /* mother stops halfway once, looks at you, goes on when the little ones have caught up */const m=D[0];let v=SPD;if(!W.seen&&m.s>-.2){W.seen=1;W.hold=1.7;}if(W.hold>0){W.hold-=dt;v=0;const c=_c.copy(me).sub(m.g.position);_a.crossVectors(W.o,W.x);m.look=ss(0,.3,Math.min(1.7-W.hold,W.hold))*Math.sign(c.dot(_a))*1.0;if(W.hold<.95&&!W.b){W.b=1;m.bow=.9;m.wag=.9;}}else m.look=(m.look||0)*(1-Math.min(1,dt*5));
 m.s+=v*dt;CAR.walk.length=0;for(const d of D){let q=v;if(d.k){const goal=D[d.k-1].s-(d.k===1?.66:.46),e=goal-d.s;q=cl(v+e*2.4,0,SPD*2.1);d.s+=q*dt;}place(d,dt);if(d.g.visible){pose(d,q,dt);const c=d.g.position.distanceTo(camera.position);d.H.detail(c>8,c<30);CAR.walk.push(d);}}
 if(Math.abs(CAR.v)<.35&&far<13)W.wait+=dt;
 if(D[5].s>4.4||far>45||W.t>40){const kind=W.wait>2.5&&far<=45&&D[5].s>4.4;stop();if(kind&&profile.needs)needAdd('cozy',10);}};
/* ---- the sunset ---- */
let sunT=0,sunK=0;const sunset=dt=>{const A=CAR.api,S=_a.copy(sunDir),e=S.dot(A.U),quiet=Math.abs(CAR.v)<.15&&fp.tp&&home()&&!CAR.keys.size&&CAR.hit.t>.5;const low=e>-.10&&e<.22&&sunFalls;if(!quiet||!low||CAR.lt<3){sunT=0;sunK=Math.max(0,sunK-dt);return;}sunT+=dt;if(sunT<2)return;sunK=Math.min(1,sunK+dt*.25);if(profile.needs)needAdd('cozy',dt/6);};
let sunFalls=false,eT=0,e0=0;const watch=dt=>{if((eT-=dt)>0)return;eT=1;const e=sunDir.dot(CAR.api.U);sunFalls=e<e0+1e-5;e0=e;};
/* ---- every frame ---- */
let bad=0;const tick=dt=>{if(W)walk(dt);if(!driving())return;if(CAR.on&&!(K&&K[1]&&M)){/* the shapes, one a frame, while he's sitting down */kinds();return;}watch(dt);sunset(dt);if(W||LFT.on||!home())return;const v=Math.abs(CAR.v);if(v>.8&&v<SLOW&&CAR.v>0){/* somebody at the roadside (13zy-car-lift) */if((LFT.left-=dt)<0&&!LFT.start())LFT.left=5;if(LFT.on)return;left-=dt;if(left<0)left=start()?EVERY[0]+Math.random()*(EVERY[1]-EVERY[0]):4;}};
{const u0=updateCamera;updateCamera=function(dt){if(!bad&&fp&&state&&!flight)try{tick(Math.min(dt,.1));}catch(e){bad=1;try{stop();}catch(x){}console.error('out for a drive',e);}else if(W&&(!fp||flight))stop();u0(dt);};}
window.carScenicDev={ducks:()=>{while(!kinds());stop();LFT.on&&LFT.stop(0);return start();},stop,get W(){return W;},D,sun:()=>[sunT,sunK,sunFalls,CAR.ly],kinds};
}
