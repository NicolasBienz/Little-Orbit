/* ---------- the big guns, 8: into the engine (13zx-guns-1) ----------
   Turns GBG.def (shapes), GBG.move (tracks), GBG.num (numbers), GBG.EV (sounds) and GBG.tick into GUN.add. Nothing of a gun's own is written here; a change goes in the file it belongs to.
   Loaded one by one (Quartet, Popcorn): d3's whole reload is cut at the times in STEP into start, one for each place (reload.one is a function of the state: 13zx-guns-1 trackOf) and end. */
{
const D2=Math.PI/180,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,EN=new Set(['in','out','io','lin','back','spr','step']),MECH=/^(reload|empty|rs|ro|re|fire|last)$/;
const NEED={lmgtop:{iron:22,wood:8,copper:6},lmgpan:{iron:26,wood:8,copper:8},lmgbelt:{iron:32,copper:12,wood:6},lmgsaw:{iron:38,copper:14,gold:2},lmgwater:{iron:40,copper:26,gold:3},lmgsix:{iron:60,copper:30,gold:8,crystal:4},rkonce:{iron:14,wood:10,coal:8},rktube:{iron:24,wood:8,coal:10},rkpoint:{iron:22,wood:12,coal:12},rkdrum:{iron:28,copper:14,wood:8},rkshark:{iron:34,copper:12,gold:4},rksteer:{iron:36,copper:20,gold:4,crystal:2},rkfour:{iron:44,copper:24,gold:10}};
/* the value of a line of keys at t */
const at=(L,t)=>{let a=null;for(const b of L){if(b[0]>t+1e-6){if(!a)return b[1];const A=a[1],B=b[1];if(typeof A==='string'||typeof B==='string')return A;const u=(t-a[0])/(b[0]-a[0]),k=u*u*(3-2*u),p=v=>Array.isArray(v)?v:[0,0,0,0,0,0];return typeof A==='number'&&typeof B==='number'?A+(B-A)*k:p(A).map((v,i)=>v+(p(B)[i]-v)*k);}a=b;}return a[1];};
const lastAt=(L,t)=>{let a=L[0];for(const b of L)if(b[0]<=t+1e-6)a=b;return a;};
const slice=(tr,a,b,drop)=>{const k={};for(const n in tr.k){if(drop&&drop(n))continue;const L=tr.k[n],hand=n==='L'||n==='R',f=hand?lastAt(L,a):null,o=[hand?[0,...f.slice(1).filter(q=>!EN.has(q))]:[0,at(L,a)]];for(const e of L)if(e[0]>a+1e-6&&e[0]<=b+1e-6)o.push([+(e[0]-a).toFixed(4),...e.slice(1)]);if(!hand&&o[o.length-1][0]<b-a-1e-4&&L[L.length-1][0]>b)o.push([+(b-a).toFixed(4),at(L,b)]);k[n]=o;}
 return{d:+(b-a).toFixed(4),k,ev:tr.ev.filter(e=>e[0]>=a-1e-6&&e[0]<b-1e-6).map(e=>[+(e[0]-a).toFixed(4),e[1]])};};
/* one track: words become sounds, his lean goes from degrees to the engine's */
const conv=(id,tr,name)=>{if(!tr||tr.cv)return tr;tr.cv=1;if(name){bodyOf(id,tr,name);if(TPO[id]&&name!=='one'&&!STEP[id])tr.tp=TPO[id];}tr.ev=(tr.ev||[]).filter(e=>e[1]!=='shot').map(([t,w])=>[t,w==='magin1'?'one':w==='magin'||w==='case'||typeof w!=='string'?w:w==='steam'?g=>{GBG.say(id,w,{k:near(g)});puff(g,'steam',1);}:w==='backblast'?g=>{GBG.say(id,w,{k:near(g)});blast(g);}:g=>GBG.say(id,w,{k:near(g)})]).sort((a,b)=>a[0]-b[0]);
 if(tr.k.body)tr.k.body=tr.k.body.map(e=>[e[0],{...(e[1].lean!=null?{ln:e[1].lean*D2*1.25,cr:e[1].lean<-6?.18:0}:{}),...e[1]},...e.slice(2)]);return tr;};
const near=g=>g.own?1:g.at?cl(1-g.at.distanceTo(camera.position)/40):.4;
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),rnd=a=>(Math.random()*2-1)*a;
const puff=(g,p,h=1)=>{if(!GUN.point(g,p,_a))return;_b.copy(_a).normalize().multiplyScalar(.7+.5*h).add(_c.set(rnd(.2),rnd(.2),rnd(.2)));GUN.fx.puff(_a,_b,.014+.014*h,.7,'#ffffff',{grow:3.4});};
/* out of the back of the tube: a cone of smoke, wide and short */
/* through your own eyes it's behind you */const blast=g=>{if(g.own&&!fp.tp)return;if(!GUN.point(g,'rear',_a)||!GUN.point(g,'muzzle',_c))return;const nr=g.own&&!fp.tp,z=nr?.55:1;_c.sub(_a).normalize().negate();for(let i=0;i<8;i++){_b.copy(_c).multiplyScalar((1.5+Math.random()*4)*z);_b.x+=rnd(.8)*z;_b.y+=rnd(.8)*z;_b.z+=rnd(.8)*z;GUN.fx.puff(_a,_b,(.05+Math.random()*.05)*z,.45+Math.random()*.45,i<2?'#ffc23a':'#f3efe6',{grow:3,delay:i*.012});}GUN.fx.star(_a,.30*z,.07);};
const flash=(o,g)=>{const nr=g.own&&!fp.tp,z=nr?.5:1;_a.copy(o.from).addScaledVector(o.dir,.05*z);GUN.fx.star(_a,.42*z,.08);for(let i=0;i<7;i++){const a=i/7*6.283;_c.set(0,1,0).cross(o.dir).normalize();_b.copy(_c).multiplyScalar(Math.cos(a)).addScaledVector(_c.cross(o.dir),Math.sin(a)).multiplyScalar(1.5*z).addScaledVector(o.dir,1.1*z);GUN.fx.puff(_a,_b,.055*z,.5,'#f3efe6',{grow:2.6});}return true;};
/* everything that goes on by itself, and the belt */
const tick=(id,D,dt,g)=>{const m=g.m,u=m.userData,k=g.tr&&g.tr.k||{},s=g.bs||(g.bs={rs:9});if(s.id!==id){s.id=id;s.rs=9;s.wait=0;s.spin=0;s.whistle=0;}s.on=g.own?GUN.B.down||GUN.B.q===1:g.rs<.25;s.shot=g.rs<s.rs;s.rs=g.rs;s.n=g.n;s.mag=g.mag;s.t=g.T;s.aim=g.aim>.4;s.puff=(p,h)=>puff(g,p,h);const v=g.own&&RKT.view&&RKT.view.k===id?RKT.view:null;s.view=v;s.bank=v?v.bank||0:0;
 s.free=!!(k.mag||k.saw||k.needle||k.barrels&&g.kind!=='idle'||k.dish||k.eyes)&&g.kind!=='fire';if(GBG.tick[id])GBG.tick[id](dt,m,s);
 if(g.own&&s.wait>.02&&s.on)GUN.B.cool=Math.max(GUN.B.cool,.06);
 if(D.belt&&u.G===gunGeo(id,true)){if(!u.belt){u.belt=GBG.belt(D);m.add(u.belt);}const L=g.tr&&g.tr.k.belt,on=L?at(L,g.t):g.n>0||MECH.test(g.kind||'')?1:0;if(g.kind!=='empty')s.newb=0;else if(L&&on<.02)s.newb=1;u.belt.userData.set(g.kind==='empty'?s.newb?99:0:g.kind==='reload'&&(s.newb2=on<.02?1:g.t<.05?0:s.newb2)?99:Math.max(0,g.n),cl(g.rs*(D.rate||8)*1.15),.010*g.amp*Math.sin(g.ph)+(s.on&&g.rs<.2?.005*Math.sin(g.T*70):0),on);}
 g.humAt=g.own?g.T:-1;};
/* the tubes: beside his cheek, never in it (thicker ones further out) */const TP=(x,y)=>({tp:{p:[x,y,.19]},ready:{p:[x-.01,y-.02,.15]},rt:{p:[x-.01,y-.02,.11]}}),TPS={rktube:TP(-.225,.445),rkpoint:TP(-.215,.445),rkfour:TP(-.265,.430),rksteer:TP(-.250,.430),rkdrum:TP(-.20,.445),rkonce:TP(-.225,.440),rkshark:TP(-.255,.435)};
/* his body while his hands work: he looks at what he's doing [turn, down], sways, and dips with everything that goes in or shuts */
const HARD={magin:.16,one:.10,lidshut:.16,beltin:.08,clack:.10,magout:.06,cylshut:.16,boltfwd:.10,slap:.16,chomp:.18,pat:.05,shoulder:.12},EYES={lmgpan:[.10,.26],lmgbelt:[.12,.30],lmgtop:[.06,.18],lmgsaw:[.16,.30],lmgwater:[.10,.24],lmgsix:[.05,.28],rktube:[.05,.20],rkpoint:[.10,.10],rkfour:[.12,.14],rksteer:[.12,.16],rkdrum:[.14,.24],rkonce:[.10,.12],rkshark:[.14,.18]};
const OWNB={rkonce:[[.18,{cr:.20,ln:.10,tw:.10}],[.42,{cr:-.02,ln:-.26,tw:-.35,hp:-.25,sd:.05}],[.95,{hp:.12,hy:.10,tw:.05}],[1.30,{hp:.16,hy:.10,tw:.25,cr:.10}],[1.92,{hp:.16,hy:.10,tw:-.20,cr:.16}],[2.45,{hp:.05,hy:.15}],[2.78,{hp:-.10,hy:.25,tw:.18}],[3.2,{hp:.10}],[3.75,{cr:.14}],[4.3,{}]]};
const bodyOf=(id,tr,name)=>{if(!tr||tr.k.body)return tr;if(OWNB[id]&&name==='reload'){tr.k.body=OWNB[id];return tr;}const[hy,hp]=EYES[id],d=tr.d,L=[],hit=tr.ev.filter(e=>typeof e[1]==='string'&&HARD[e[1]]).map(e=>[e[0],HARD[e[1]]]),first=name!=='one'&&name!=='end',lst=name!=='one'&&name!=='start',base=k=>({hy,hp,cr:.05,tw:.05*k,ln:.03,sd:.012*k});let k=1;L.push([0,first?{}:base(1)]);if(first)L.push([Math.min(.32,d*.6),base(1)]);
 for(const[t,c]of hit){const p=L[L.length-1][0];if(t-.12<p+.05||t+.22>d-(lst?.35:0))continue;L.push([t-.12,{...base(k),cr:.0,hp:hp-.05}],[t+.02,{...base(k),cr:.05+c,hp:hp+.10,ln:.03+c*.4},'in']);k=-k;L.push([t+.20,base(k),'back']);}
 if(lst){const p=Math.max(L[L.length-1][0]+.05,d-.55);L.push([Math.min(p,d-.2),{...base(k),hp:hp*.6}],[d-.12,{cr:.10,hp:.02}],[d,{}]);}else L.push([d,base(1)]);tr.k.body=L;return tr;};
const TPO={rktube:[.05,-.03,.10],rkfour:[.02,-.02,.05]};
const STEP={rkfour:{n:4,t:i=>.30+.62*i,own:'r'},rkdrum:{n:6,t:i=>.72+.40*i,own:'c'}};
for(const id of GBG.ord){const D=GBG.def[id],M=GBG.move[id],N=GBG.num[id],rk=!!GBG.rockets[id],EV=GBG.EV,snd={shot:EV[id+'.shot'],magin:EV[id+'.magin']||EV.magin,round:EV.magin1,click:EV.click};
 /* rockets that sit in the gun: there while he has one, and while he's putting one in */if(rk&&D.parts.rocket)D.parts.rocket.o.show=(n,g)=>n>0||!!g&&/^(reload|empty)$/.test(g.kind||'');
 const T={};for(const n of['fire','last','draw','away','look'])T[n]=conv(id,M[n],n==='look'?n:undefined);T.idle=conv(id,M.idle.fidget);
 const st=STEP[id];if(st){const W=M.reload,drop=n=>new RegExp('^'+st.own+'\\d$').test(n),one=[];for(let i=0;i<st.n;i++)one.push(conv(id,slice(W,st.t(i),st.t(i+1),n=>drop(n)&&n!==st.own+i||n==='v0'||n==='v1'||n==='v2'||id==='rkdrum'&&drop(n)),'one'));const f=g=>one[Math.min(st.n-1,g.n)];f.d=st.t(1)-st.t(0);
  T.reload={start:conv(id,slice(W,0,st.t(0),drop),'start'),one:f,end:conv(id,slice(W,st.t(st.n),W.d,drop),'end')};for(let i=0;i<st.n;i++)D.parts[st.own+i].o.show=(n,g)=>n>i||!!g&&g.kind==='ro'&&g.n===i&&st.own==='r';if(id==='rkdrum')D.parts.cup.o.show=(n,g)=>!!g&&g.kind==='ro';}
 else{T.reload=conv(id,M.reload,'reload');T.empty=conv(id,M.empty,'empty');for(const n of['reload','empty']){const R=T[n],mg=(R.ev.find(e=>e[1]==='magin')||[R.d])[0];R.cut=Math.max(mg+.30,R.d-.55);}}
 /* what stays open after the last round */const open={};for(const n in T.last.k){const L=T.last.k[n],v=L[L.length-1][1];if(typeof v==='number'&&v&&!/trigger|mag|belt|saw|cyl/.test(n))open[n]=v;}
 const h=M.hold,r=M.run.pose;GK.geo.delete(id);GK.geo.delete(id+'~');delete GK.extra[id];
 GUN.add(id,{n:N.n,cls:rk?'bazooka':'mg',need:NEED[id],price:N.price,rank:N.rank,dmg:N.dmg,rate:N.rate,auto:N.auto,mag:N.mag,ammo:N.ammo,load:st?'one':N.load,reach:N.reach,pierce:rk?0:1,spread:N.spread,slow:1-N.slow,push:rk?0:.18,R:N.R,
  kick:rk?{up:N.kick.up,side:N.kick.side,back:N.kick.back,settle:.6,keep:.1,shove:id==='rkonce'||id==='rkdrum'?.12:.26}:{up:N.kick.up,side:N.kick.side,back:.014,settle:.4,keep:.30,pat:N.kick.pattern.map(q=>[1,q])},
  aim:{fov:N.aim.fov,d:rk?.40:.34},fl:rk?1.8:1.15,case:{r:.0085,l:.034},open:Object.keys(open).length?open:null,make:D.make,belt:D.belt,pack:D.pack?K=>{K.near=true;GBG.lean(K);K.at(...D.pack.at,()=>D.pack.d(K,GBG.kit(K)));}:null,
  hold:{fp:{p:h.fp,r:[1,2,0],s:.92},...(rk?{tp:TPS[id].tp,ready:TPS[id].ready}:{}),run:{fp:{p:[h.fp[0]+r[0],h.fp[1]+r[1],h.fp[2]+r[2]],r:[r[3],r[4],r[5]]},tp:rk?TPS[id].rt:null}},tick(dt,g){tick(id,D,dt,g);},snd,...T,
  ...(rk?{flash,shot(o){const to=_a.copy(o.eye||o.from).addScaledVector(o.dir,40),dir=to.sub(o.from).normalize().clone();const q=GBG.launch(id,o.from.clone().addScaledVector(dir,.12),dir,{mine:!!o.own,...(o.own?{}:{dmg:0})});if(q.turn){if(o.own)q.look=()=>_b.copy(DIRV());else q.turn=0;}return true;}}:{})});}
const _d=new THREE.Vector3(),DIRV=()=>camera.getWorldDirection(_d);
/* sounds that last: while the gun is in his hands, and rockets on their way */
{const t0=wgTick;wgTick=function(dt){t0(dt);const g=GUN.S,id=g&&g.id;GBG.hum(g&&g.D&&GBG.def[id]?id:null,g&&g.bs,1);};}
}
