/* ---------- the chainsaw (tools made of parts, 13zw-parts) ----------
   A melee weapon of WPN (13zx-weapons-0) whose strokes don't end: 'sawp' he pulls the cord, 'saw' it runs in front of him, 'sawt' level into a trunk, 'sawx' back to carrying it. SAW is what it's doing now, for you; a friend's avatar gets st.swing {atk} like any weapon.
   Left button held = it runs. The first pull warms it: for SAW.WARM seconds after it stops it ticks over and needs no cord. A right click on a tree saws that tree until it falls (SAW.auto), walking off or a click ends it.
   Trees: the same target, notches, fall and wood as the axe (toolTarget, axeImpact): SAW.T seconds for a tree of size 1, by its size, never slower than the axe. Enemies: `hit.every`, DPS a second.
   +y along the bar, +x the way the bar's lower edge looks (d 270 upright, 0 lying level for the felling cut), +z his right. The chain's teeth are one InstancedMesh led round the bar (rig). Sounds cs-* (tools/items/saw_sounds.py), loops of SAW.LOOP seconds. */
var SAW={T:2,DPS:8,WARM:5,STA:{run:3,cut:6},SLOW:.6,LOOP:{'cs-idle':1.8,'cs-saw':1.2,'cs-cut':2},warm:0,rev:0,cut:0,pr:0,auto:null,x:null,ph:0};
{
const P=tkP,k=WPN.k,F=WPN.F,V=()=>new THREE.Vector3(),cl=(x,a,b)=>x<a?a:x>b?b:x,rn=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
const RD=P('enamel','#e8402c',.10,.3),CR=P('enamel','#fff0d2',.06,.2),YE=P('enamel','#ffc42e',.08,.2),DK=P('steel','#3a404c',.35,.2),ST=P('steel','#c6cfd9',.85,.3),ST2=P('steel','#98a3b0',.6,.4),RU=P('rubber','#2a2b34'),BR=P('bronze','#d8a052',.8,.4),TEAL=P('enamel','#22b8aa',.1,.2);
/* ---- the bar: straight sides, a round nose. s metres of the model along it → where, which way the chain runs */
const B0=.255,B1=.640,BR_=.037,PER=2*(B1-B0)+PI*BR_*2;
const onBar=(s,o)=>{s=((s%PER)+PER)%PER;const L=B1-B0;if(s<L){o.x=BR_;o.y=B0+s;o.a=0;return o;}s-=L;if(s<PI*BR_){const a=s/BR_;o.x=Math.cos(a)*BR_;o.y=B1+Math.sin(a)*BR_;o.a=a;return o;}s-=PI*BR_;if(s<L){o.x=-BR_;o.y=B1-s;o.a=PI;return o;}s-=L;const a=PI+s/BR_;o.x=Math.cos(a)*BR_;o.y=B0+Math.sin(a)*BR_;o.a=a;return o;};
const barPts=(r,n=9)=>{const p=[[r,B0-.03],[r,B1]];for(let i=1;i<n;i++){const a=i/n*PI;p.push([Math.cos(a)*r,B1+Math.sin(a)*r]);}p.push([-r,B1],[-r,B0-.03]);return p;};
const circ=(x,y,r,n=14)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*2*PI)*r,y+Math.sin(i/n*2*PI)*r]).reverse();
const star=(x,y,r)=>[...Array(10)].map((_,i)=>{const a=i/10*2*PI,q=i%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q];}).reverse();
const hull=(K,y0,y1,rx,rz,m,o={})=>K.tube([[o.x||0,y0,o.z||0],[o.x1??o.x??0,y1,o.z1??o.z??0]],o.f||(()=>[rx,rz]),o.seg||20,m,{sq:o.sq||4.5,n:o.n||6,dome:.10,cr:34,...o.o});
const Z=(K,x,y,z,f,s=1)=>K.at(x,y,z,f,s>0?PI/2:-PI/2);/* the lathe's axis along +z (s -1: −z) */
const draw=(K,near)=>{const n=near;
  /* rear handle: a fat loop, grooved rubber where the hand is, the trigger inside it */
  K.tube([[.030,.095,0],[.006,.058,0],[0,.020,0],[0,-.045,0],[.012,-.082,0],[.040,-.092,0],[.062,-.070,0],[.064,-.020,0],[.060,.050,0],[.052,.095,0]],n?.0165:.018,n?12:6,RD,{n:n?40:12,cap:0});
  K.tube([[.001,.034,0],[0,-.046,0]],.0205,n?14:6,RU,{n:n?3:1});if(n)for(let i=0;i<7;i++)K.at(0,-.040+i*.0115,0,()=>K.ring(.0205,.0022,RU,{n:16,seg:5,ink:0}));
  /* the motor's housing: two shells with a cream belt between, a hump on top */
  hull(K,.085,.262,.056,.050,RD,{x:.020,f:u=>[.050+.008*Math.sin(PI*Math.min(1,u*1.15+.05)),.046+.007*Math.sin(PI*Math.min(1,u*1.1+.06))],n:n?10:3,seg:n?24:10});
  hull(K,.100,.215,.030,.034,RD,{x:-.040,x1:-.034,f:u=>{const q=Math.sqrt(Math.max(.05,1-Math.pow(Math.abs(2*u-1),3)));return[.026*q+.004,.036*q];},n:n?10:3,seg:n?20:8,sq:3});
  if(!n){hull(K,.150,.180,.0600,.0545,CR,{x:.020,n:1,seg:10});K.cut(barPts(BR_,5),.012,ST);K.tube([[.045,.225,.066],[-.080,.205,.066],[-.100,.195,.040],[-.100,.195,-.050],[-.080,.205,-.070],[.045,.225,-.070]],.013,6,DK,{n:12});return;}
  hull(K,.146,.182,.0592,.0538,CR,{x:.020,n:2,seg:24,o:{ink:0}});for(const y of[.144,.184])hull(K,y-.0025,y+.0025,.0600,.0546,YE,{x:.020,n:1,seg:24,o:{ink:0}});
  /* cooling fins on the hump, a filler cap, a switch */for(let i=0;i<6;i++)K.at(-.062,.122+i*.0145,0,()=>K.box(.020,.0050,.050-.004*Math.abs(i-2.5),DK,{ch:.0015,ink:0}));
  K.at(-.036,.236,.018,()=>K.along([0,0,0],[-1,.15,0],()=>{K.lathe([[.0165,-.004],[.0175,.004],[.0160,.013],[.0120,.016]],16,BR,{dome:.1});K.round(10,()=>K.at(.0170,.006,0,()=>K.box(.003,.012,.004,BR,{ink:0,ch:.0008})));}));
  K.at(-.034,.238,-.022,()=>{K.box(.016,.026,.018,DK,{ch:.003});K.at(-.010,.004,0,()=>K.box(.010,.009,.009,P('glow','#ff5a3c',.6,0,.3),{ch:.002}));});
  /* front handle: a steel tube round the body, rubber where the left hand is; the guard in front of it */
  K.tube([[.050,.222,.062],[.010,.216,.074],[-.055,.205,.074],[-.092,.196,.058],[-.100,.194,.030],[-.100,.194,-.040],[-.092,.196,-.062],[-.050,.206,-.078],[.020,.218,-.078],[.060,.226,-.062]],.0105,12,ST2,{n:54});
  K.tube([[-.100,.194,.036],[-.100,.194,-.046]],.0155,14,RU,{n:3});for(let i=0;i<7;i++)K.at(-.100,.194,.030-i*.0115,()=>K.at(0,0,0,()=>K.ring(.0155,.0020,RU,{n:14,seg:5,ink:0}),PI/2));
  for(const z of[.066,-.068])K.at(.052,.222,z,()=>Z(K,0,0,0,()=>K.rivet(.0095,ST),z));
  K.sheet((s,t)=>{const z=(s-.5)*.112,x=-.050-.082*t;return[x,.262+.024*t*t+.006*Math.cos(s*PI*2),.0032,z];},10,6,DK,{ink:1});K.tube([[-.130,.286,-.052],[-.133,.288,0],[-.130,.286,.052]],.0055,8,YE,{n:8,ink:0});
  /* starter, on his left: a round cover with slots, the hole for the cord */
  Z(K,.024,.150,-.050,()=>{K.lathe([[.0500,0],[.0500,.010],[.0460,.018],[.0300,.022]],28,TEAL,{cr:40,dome:.05});K.round(9,()=>K.at(.0360,.0200,0,()=>K.box(.018,.0040,.0056,DK,{ch:.001,ink:0})));K.lathe([[.0170,.020],[.0170,.026],[.0130,.029]],18,ST);K.round(4,()=>K.at(.0440,.017,0,()=>K.rivet(.0042,ST)));},-1);
  K.at(-.014,.196,-.058,()=>K.along([0,0,0],[-.7,.3,-.65],()=>K.lathe([[.0100,-.012],[.0110,.004],[.0085,.008]],14,DK)));
  /* the chain's cover, on his right: steel, two nuts, a warning stripe */
  Z(K,.016,.236,.048,()=>{K.lathe([[.0470,0],[.0470,.012],[.0430,.018]],26,ST,{cr:40,dome:.03});K.lathe([[.0430,.0186],[.0400,.0194]],26,YE,{ink:0,dome:0,cap:0});for(const x of[-.014,.016])K.at(x,.019,x*.4,()=>{K.lathe([[.0078,0],[.0078,.0055],[.0060,.0070]],6,BR);K.at(0,.008,0,()=>K.rivet(.0034,ST));});});
  /* exhaust: a stubby pipe under the belt with a hot rim */K.at(.066,.128,.040,()=>K.along([0,0,0],[.45,-.35,.8],()=>{K.lathe([[.0150,-.010],[.0150,.016],[.0185,.020],[.0185,.028],[.0125,.028],[.0120,.006]],18,DK,{cap:0,dome:0});K.at(0,.027,0,()=>K.ring(.0150,.0028,P('glow','#ff9a3c',.7,0,.35),{n:18,seg:6,ink:0}));}));
  /* spikes that bite into the trunk */for(const x of[.050,.024,-.002])K.at(x,.268,.030,()=>K.lathe([[.0085,-.006],[.0060,.008],[.0008,.026]],10,ST2));
  /* the bar: polished, a groove all round, three stars cut through, a red tip, a name plate's rivets */
  K.at(0,0,.004,()=>{K.cut(barPts(BR_-.0035,14),.0105,ST,{holes:[star(0,.345,.015),star(0,.420,.013),star(0,.488,.011)],bev:.0016});K.cut(barPts(BR_+.0022,14),.0046,DK,{ink:0,bev:.0005});});
  for(const z of[.0100,-.0020])Z(K,0,B1-.004,z,()=>{K.lathe([[.0165,0],[.0160,.0016]],18,RD,{ink:0,dome:0});K.lathe([[.0060,.0014],[.0050,.0044]],12,BR,{ink:0});},z>0?1:-1);
  for(const s of[1,-1])K.at(0,.560,.004+s*.0056,()=>K.box(.012,.070,.0010,RD,{ch:.0003,ink:0}));
  /* rivets along the belt */for(const z of[.0545,-.0545])for(const x of[-.012,.056])K.at(x,.164,z,()=>Z(K,0,0,0,()=>K.rivet(.0044,BR),z));};
/* a tooth: the cutter with its hook, on two links */
const TOOTH=K=>{K.at(.0030,0,0,()=>K.box(.0070,.0235,.0085,DK,{ch:.0015}));K.cut([[.005,-.0090],[.0150,-.0060],[.0190,.0075],[.0120,.0040],[.005,.0065]],.0088,ST,{bev:.0012});for(const y of[-.0070,.0070])K.at(.0030,y,.0042,()=>K.at(0,0,0,()=>K.rivet(.0022,BR),PI/2));};
const GRIPT=K=>{K.tube([[0,0,-.026],[0,0,.026]],.0095,12,RU,{n:3});for(const z of[-.024,.024])K.at(0,0,z,()=>K.at(0,0,0,()=>K.ring(.0092,.0026,YE,{n:14,seg:5,ink:0}),PI/2));K.at(.006,-.004,0,()=>K.ball(.0070,DK,{seg:10,lat:6}));};
const NT=22,_o={x:0,y:0,a:0},_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=V(),_p2=V(),_e=new THREE.Euler(),_s1=new THREE.Vector3(1,1,1),HOLE=new THREE.Vector3(-.021,.199,-.066),REST=new THREE.Vector3(-.026,.202,-.075),YY=new THREE.Vector3(0,1,0),MI=new THREE.Matrix4();
const rig=(g,near,own)=>{const X={ph:-1};if(!near)return X;const G=WPN.geo('chainsawT',TOOTH),m0=WPN.mesh(G,{own}).children[0];const I=X.I=new THREE.InstancedMesh(G.g,m0.material,NT);I.frustumCulled=false;I.raycast=()=>{};I.castShadow=!own;I.position.z=.004;g.add(I);
  X.h=WPN.mesh(WPN.geo('chainsawG',GRIPT),{own});X.h.position.copy(REST);g.add(X.h);X.c=WPN.mesh(WPN.geo('chainsawC',K=>K.tube([[0,0,0],[0,1,0]],.0030,6,P('rope','#f3e2b8'),{n:1})),{own,ink:.5});X.c.visible=false;g.add(X.c);chain(X,0);return X;};
const chain=(X,ph)=>{if(!X.I||X.ph===ph)return;X.ph=ph;for(let i=0;i<NT;i++){onBar((i+ph)/NT*PER,_o);_m.compose(_p.set(_o.x,_o.y,0),_q.setFromAxisAngle(_p2.set(0,0,1),_o.a),_s1);X.I.setMatrixAt(i,_m);}X.I.instanceMatrix.needsUpdate=true;};
/* the grip of the cord follows his left fist while he pulls */
const PULL={a:.16,b:.62};
const draws=c=>{const g=c.fpv?c.g:c.g.userData.near;if(!g)return;const X=g.userData.rig;if(!X||!X.I)return;const kd=c.kind,A=c.A,run=kd==='saw'||kd==='sawt'?1:kd==='sawp'?cl((A.t-.40)*6,0,1):c.own&&SAW.warm>0?.10:0;
  X.r=(X.r||0)+(run-(X.r||0))*Math.min(1,c.dt*9);if(X.r>.004)chain(X,X.ph+c.dt*X.r*58);
  let on=0;if(kd==='sawp'&&A.t>PULL.a&&A.t<PULL.b){const h=c.fpv?WPN.VM.H&&WPN.VM.H[1]:c.T&&c.T.fists&&c.T.fists[1];if(h){h.updateWorldMatrix(true,false);g.updateWorldMatrix(true,false);MI.copy(g.matrixWorld).invert();_p.setFromMatrixPosition(h.matrixWorld).applyMatrix4(MI);if(_p.distanceTo(HOLE)<1.4){on=1;X.h.position.copy(_p);}}}
  if(!on)X.h.position.lerp(REST,Math.min(1,c.dt*26));const L=X.h.position.distanceTo(HOLE);X.c.visible=L>.022;if(X.c.visible){X.c.position.copy(HOLE);X.c.quaternion.setFromUnitVectors(YY,_p2.copy(X.h.position).sub(HOLE).normalize());X.c.scale.set(1,L,1);}};
/* ---- the poses ---- */
const S1=.92,CA=(o={})=>k([26,.30,.37],-16,-14,{d:270,s:S1,...o,v:{x:.27,y:-.27,z:-.56,f:-34,e:22,s:.95}});
const RUN=k([20,.33,.43],-10,8,{d:270,s:S1,cr:.30,ln:.10,tw:-.14,ft:'fR',v:{x:.23,y:-.24,z:-.56,f:-30,e:30,s:.95}});
const TREE=k([30,.31,.42],-26,-2,{d:0,s:S1,cr:.55,ln:.16,tw:-.16,ft:'wide',v:{x:.25,y:-.20,z:-.54,f:-44,e:16,s:.95}});
const HOLD=k([20,.27,.36],-18,24,{d:270,s:S1,cr:.45,ln:.14,tw:-.12,ft:'fR',h:0,L:[-14,.36,.47,-60,20,90],v:{x:.22,y:-.27,z:-.56,f:-30,e:34,s:.95},vL:{x:.03,y:-.16,z:-.56}});
const YANK=k([28,.29,.30],-8,12,{d:270,s:S1,cr:.10,ln:-.26,tw:.62,sd:.10,hop:.05,ft:'fR',h:0,L:[-104,.52,.86,-80,60,90],v:{x:.27,y:-.28,z:-.54,f:-34,e:26,s:.95},vL:{x:-.34,y:.02,z:-.46}});
/* it shakes in his hands: the deeper it bites the more */
const shiver=a=>(t,o,A)=>{const m=a*(A&&A===WPN.A?.55+.45*SAW.cut:.8),q=Math.sin(t*97),r=Math.sin(t*131+1);o[F.a]+=q*.8*m;o[F.u]+=r*.005*m;o[F.f]+=r*1.1*m;o[F.e]+=q*1.3*m;o[F.o]+=.004*Math.sin(t*113)*m;o[F.vx]+=q*.0020*m;o[F.vy]+=r*.0022*m;};
const sh1=shiver(1),sh2=shiver(1.5);
WPN.add('chainsaw',{n:'Chainsaw',hands:'two',need:{emotor:1,mplate:1},worth:900,dmg:1.6,rate:5,reach:1.6,weight:.8,flex:0,tip:.66,root:.27,trail:0,big:S1,grip:{r:0,l:.19},lh:{p:[-.100,.194,-.004],d:[0,0,1]},fistS:.86,cut:1,star:0,draw,rig,draws,
  carry:{st:CA(),walk:CA(),run:k([30,.30,.44],-34,28,{d:270,s:S1,tw:-.10,v:{x:.28,y:-.26,z:-.56,f:-44,e:30,s:.95}}),bob:1.15,fx(o,c){if(c.own&&SAW.warm>0){const q=Math.sin(c.t*61);o[F.u]+=.0018*q;o[F.e]+=.5*q;o[F.vy]+=.0008*q;}}},
  combo:[{d:.3,hv:0,trail:0,tp:[[0,'carry'],[.3,'carry']]}],
  sawp:{d:1e9,cancel:1e9,hv:0,trail:0,plant:1,tp:[[0,'carry'],[.16,HOLD,'io'],[.24,HOLD],[.36,YANK,'in'],[.46,YANK,'out'],[.66,RUN,'back'],[1e6,RUN]],fx:(t,o,A)=>{if(t>.36)sh2(t,o,A);},at:[[.22,()=>WPN.snd('mechanical-ratchet-heavy',{g:.5,rate:2.1,dur:.22})],[.33,()=>{WPN.snd('cs-rev',{g:.8});WPN.shake(.5);SAW.puff(4);}]]},
  saw:{d:1e9,cancel:1e9,hv:0,trail:0,tp:[[0,'carry'],[.14,RUN,'io'],[1e6,RUN]],fx:(t,o,A)=>{sh1(t,o,A);o[F.a]+=5*Math.sin(t*2.6);o[F.e]+=4*Math.sin(t*3.4);},hit:[{t0:.10,t1:1e9,every:.2,dmg:1,arc:24,kb:.5,stun:.10,stop:0,quiet:1}]},
  sawt:{d:1e9,cancel:1e9,hv:0,trail:0,plant:1,tp:[[0,'carry'],[.20,TREE,'io'],[1e6,TREE]],fx:(t,o,A)=>{sh2(t,o,A);const p=A&&A===WPN.A?SAW.pr:.5+.5*Math.sin(t);o[F.f]+=-10+34*p+4*Math.sin(t*3.1);o[F.o]+=.03*Math.sin(t*3.1);o[F.ln]+=.06*Math.sin(t*3.1);}},
  sawx:{d:.30,cancel:.10,hv:0,trail:0,tp:[[0,'carry'],[.30,'carry','io']]},
  press(A){SAW.auto=null;if(A&&/^saw[pt]?$/.test(A.kind))return true;SAW.go();return true;},
  sound:()=>true,words:['Brrrap!','Vrrrm!'],wordP:.06,onHit(E,o,r){SAW.bite=.3;},stats:()=>[SAW.DPS+' damage a second',WPN.W.chainsaw.reach+' m reach',SAW.T+' s for a tree',Math.round((1-SAW.SLOW)*100)+'% slower while it runs',SAW.STA.cut+' stamina a second']});
{const i=RECIPES.findIndex(r=>r.id==='chainsaw'),r=RECIPES.splice(i,1)[0];r.sec='tools';RECIPES.splice(RECIPES.findIndex(x=>x.id==='drill')+1,0,r);}
/* ---- running it ---- */
const W=WPN.W.chainsaw,tired=()=>(NEED.st??staMax())<=.05&&!buffOn('adrenaline');
SAW.on=()=>{const A=WPN.A;return!!(A&&A.id==='chainsaw'&&(A.kind==='saw'||A.kind==='sawt'||A.kind==='sawp'));};
SAW.go=()=>{if(!WPN.can()||SAW.on())return false;if(tired()){needSwing();return false;}const c=SAW.warm<=0;SAW.min=c?.75:.22;SAW.t=0;SAW.pr=0;WPN.start(c?'sawp':'saw',{face:0});if(!c)WPN.snd('cs-rev',{g:.55,off:.12});return true;};
SAW.stop=()=>{SAW.auto=null;SAW.x=null;SAW.warm=SAW.WARM;if(SAW.on())WPN.start('sawx',{face:WPN.A.face});WPN.snd('cs-off',{g:.42,dur:1.1});};
/* smoke from the pipe, dust and chips where it bites */
SAW.puff=n=>{const p=WPN.tipAt(V(),.13);if(p)WPN.bits('puff',p,n,{spd:.9,size:.07,up:.9,c:'#e9e2d6'});};
const COLS=[0xe9cf9e,0xf3e2bd,0xd8b47c];
const ang=(a,b,up)=>Math.atan2(_p.crossVectors(a,b).dot(up),a.dot(b));
const tree=(dt,A)=>{const S=SAW,up=fp.p.clone().normalize();S.lk=(S.lk||0)-dt;if(!S.x||S.lk<=0){S.lk=.12;const x=toolTarget('axe');if(S.auto&&(!x||x.rec!==S.auto)){if(!S.x||S.miss++>5){S.stop();return false;}}else{S.miss=0;if(!x&&!S.x)return false;if(x&&S.x&&x.rec!==S.x.rec||!S.x){S.pr=0;S.done=0;}S.x=x;}}
  const x=S.x;if(!x||!x.T.o)return false;const H=x.H,o=x.T.o;if(A.kind!=='sawt'){if(A.kind==='sawp'&&A.t<.66)return true;S.pr=S.pr||0;const N=AXE.notches.get(x.T.k);S.done=N?N.n:0;S.pr=Math.max(S.pr,S.done/3);WPN.start('sawt',{face:0});A=WPN.A;}
  const fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),to=H.flat.clone().addScaledVector(up,-H.flat.dot(up)).normalize();A.face=fp.tp?ang(fw,to,up):0;if(H.dist>1.12)WPN.step(Math.min(dt*1.8,H.dist-1.12),to);
  if(A.t<.16)return true;const e=typeof CTW==='object'&&CTW.L.get(o.userData.key),sz=cl(e&&e.o===o?e.sz:1,.75,1.5);S.pr+=dt/(S.T*sz);S.bite=.25;S.tk=(S.tk||0)-dt;
  if(S.tk<=0){S.tk=.07;axeChips(H.p,H.n.clone().addScaledVector(_p.crossVectors(up,H.n),.9).normalize(),H.tu,3,COLS);if(Math.random()<.35)WPN.bits('puff',H.p.clone(),1,{spd:.8,size:.09,up:.3,c:'#ecd3a0'});if(e&&e.o===o){ctShake(e,.16+.22*S.pr,H.n.clone().negate());if(Math.random()<.12)ctShed(e,1);}WPN.shake(.16,Math.random()<.5?1:-1);}
  if(S.pr>=(S.done+1)/3){S.done++;axeImpact({kind:'axe',H,x,key:x.T.k,o,def:x.def});if(S.done>=3){S.x=null;S.pr=0;S.done=0;S.lk=.5;WPN.word(H.p.clone(),'Timber!');if(S.auto)S.stop();else WPN.start('saw',{face:0});}}return true;};
/* ---- the engine you hear: three loops mixed by what it does ---- */
const SN={};let last=0;const tone1=(n,g,rate)=>{const A=audio();if(!A||!SET.vol)g=0;let s=SN[n];if(g<=.001&&!s)return;if(!s){const b=smpLoad(n);if(!b)return;const q=A.createBufferSource(),v=A.createGain();q.buffer=b;q.loop=true;q.loopStart=.1;q.loopEnd=.1+SAW.LOOP[n];v.gain.value=0;q.connect(v).connect(AUB||sfxGain);q.start(0,.1+Math.random()*SAW.LOOP[n]);s=SN[n]={q,v,z:0};}
  s.v.gain.setTargetAtTime(g,A.currentTime,.045);s.q.playbackRate.setTargetAtTime(rate,A.currentTime,.05);if(g<=.001){s.z+=1;if(s.z>30){try{s.q.stop();}catch(e){}s.v.disconnect();delete SN[n];}}else s.z=0;};
const mute=()=>{for(const n in SN){const s=SN[n];try{s.v.gain.value=0;s.q.stop();}catch(e){}s.v.disconnect();delete SN[n];}};setInterval(()=>{if(last&&performance.now()-last>350){last=0;mute();}},200);
const step=dt=>{const S=SAW,A=WPN.A,held=fp&&!fp.inRocket&&!flight&&heldItem()==='chainsaw';let run=S.on();S.warm=held?Math.max(0,S.warm-dt):0;S.bite=Math.max(0,(S.bite||0)-dt);
  if(!held){S.auto=null;S.x=null;}
  if(run){S.t+=dt;S.warm=S.WARM;const want=SWH.on||S.auto||S.t<S.min;if(!want||!WPN.can()||mousePanel()||dlg||tired()){if(tired())needSwing();S.stop();run=false;}
    else{if(S.auto&&S.t>.7&&['KeyW','KeyA','KeyS','KeyD'].some(c=>keys.has(c))){S.stop();return;}const cut=S.bite>0;staUse((cut?S.STA.cut:S.STA.run)*dt*(skillHas('m2')?SKX.swing:1));if(!(S.t>.12&&tree(dt,A))&&S.on()&&A===WPN.A&&(A.kind==='sawt'||A.kind==='sawp'&&A.t>.8))WPN.start('saw',{face:0});
      const B=WPN.A;if(B&&B.kind==='saw'){B.bt=(B.bt||0)+dt;if(B.bt>.6){B.bt=0;B.bossd=0;}}S.pf=(S.pf||0)-dt;if(S.pf<=0){S.pf=.16;S.puff(1);}}}
  run=S.on();const pull=run&&WPN.A.kind==='sawp'&&WPN.A.t<.42;S.rev+=((run&&!pull?1:0)-S.rev)*Math.min(1,dt*(run?14:7));S.cut+=((run&&S.bite>0?1:0)-S.cut)*Math.min(1,dt*12);
  if(held||S.rev>.01){last=performance.now();const w=S.warm>0||run&&!pull?1:0;tone1('cs-idle',w*.30*(1-S.rev),1+.04*Math.sin(WPN.t*3));tone1('cs-saw',S.rev*(1-.65*S.cut)*.42,.94+.10*S.rev+.02*Math.sin(WPN.t*7));tone1('cs-cut',S.rev*S.cut*.50,.97+.05*Math.sin(WPN.t*4.3));}else if(last){last=0;mute();}};
WPN.L.push(dt=>{try{step(dt);}catch(e){if(!SAW.err){SAW.err=e;console.error(e);}}});
{const b0=buffMul;buffMul=function(q){const v=b0(q);return q==='speed'&&SAW.on()?v*SAW.SLOW:v;};}
/* a right click on a tree: it counts as an axe */
{const h0=harvest;harvest=function(x){if(x&&x.rec&&(x.rec.type==='pine'||x.rec.type==='gtree')&&fp&&heldItem()==='chainsaw'){if(SAW.on()){return;}if(SAW.go())SAW.auto=x.rec;return;}return h0(x);};}
}
