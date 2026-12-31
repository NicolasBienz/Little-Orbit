/* ---------- melee weapons: the engine (WPN) ----------
   One system for every weapon you hit things with. The weapons themselves: 13zx-weapons-a* blades, -b* heavy and cartoon, -c* chains and throws. Try them: tools/weapons/README.md (film strips, a dummy, a table of numbers).

   A WEAPON   WPN.add('ksword',{n:'Knight\'s sword', hands, need:{iron:12,wood:4}, from, dmg, rate, reach, draw or model, carry, combo:[A,B,C], heavy:H, air:J, dash:D, ...})
     hands   'two' both on one handle · 'one' right hand, the left free · 'pair' one in each hand · 'fists' worn on both hands (gloves, knuckles)
     need, from   what it's made of (12's RECIPES) · 'sparta' | 'maze': can be made from the first landing there on. dmg (of one light blow), rate (blows a second), reach (metres from his chest): the numbers in the crafting menu
     draw(K,near,side)   draws it with the tools' kit (tkKit, 13zx-tools): grip at the origin, +y along the handle to the head, +x the way the edge faces, handle .02 thick at the hands. An axe is .62 long, in his hand 1 = `sc` metres (1.75).
                     near 0 = the far version (under 900 triangles). side 1 = the left one of a pair (default: the same). Or model(near,own,side) → a group of your own (own: for first person; ink = meshes with userData.ink)
     parts   {name:{at:[x,y,z],draw(K,near),hang:{len}}}   things that move: g.userData.P[name] is their group; with `hang` it dangles by itself from `at`, drawn from there down (-y), len long
     grip {r:0,l:-.105}   where the right and left fist hold the handle (lh {p:[x,y,z],d:[..]}: the left one on a bar beside it) · tip, root  height of the blade's end and beginning (the trail) · tx how far the tip bends to +x · flex how rubbery (.3) · fy held higher in first person · trail {c:colour, w how much of the blade it covers in third person} · hit.s0 when the trail starts, if not at t0
     carry   {st:KEY, walk:KEY, run:KEY}   how he holds it when nothing happens; bob: how much it goes with his step (1) · fx(o,c) may change the pose every frame (c: {t,ph,amp,run,own,fpv})
     rig(g,near,own,side)   → what hangs on it by a chain or is a whip (13zx-weapons-c0: WPN.rope), kept in the model's userData.rig
     hooks   tick(dt,A) every frame while it's in your hand (A = the stroke or null) · onHit(E,o,r,A) after a hit (r = what the enemy answered: {ko,crit,block}) · mul(E,o,A) → × damage · speed(A) → how fast strokes run · chargeAt: seconds into a combo stroke at which a button still held turns it into the charge (slow weapons; else that comes after the stroke)
             draws(c) after the model has been placed, both views (c: {g,g2,T,own,fpv,v (the pose),A,t,kind}): chains, arcs, wisps · sound(kind,A) your own whoosh ('whoosh') or hit ('hit','ko','wall','charge'); return true = done
   AN ATTACK   {d:seconds, tp:[[0,'carry'],[.09,KEY,'out'],[.16,KEY,'in'],[.26,KEY,'out'],[.5,'carry','io']], hit:[{t0,t1,dmg,kb,up,stun,reach,arc,brk,pull}], cancel, step, move:[t0,t1,metres], at:[[t,fn(A)],...], fx(t,o,A), vol, low, slow, hv}
     tp   the track of keys. Easing = how it gets THERE: 'in' speeding up (the stroke), 'out' slowing down, 'io' both, 'lin', 'back' past it and back, 'spr' wobbling. First person is worked out from the same keys; a key's v:{x,y,z,f,e,d,s} says it itself.
     hit  between t0 and t1 the blade sweeps: whoever its edge passes within reach is hit, once a stroke (each:1 = once for each entry; n: how many times over with `every` seconds). dmg × the weapon's, kb metres a second (away), pull towards him, up lift, stun seconds,
          on = from when it counts, if the edge arrives later than t0 (straight down, straight ahead, up) · rev:1 = the other end of it hits,
          arc = degrees either side of the blade that still count (12), all:1 = all round, brk = × against shields
     cancel  from when the next stroke may start (d). step = metres he steps into it, done by the first hit. Next click is remembered. hv: the stamina it costs (light 5, heavy 14)
   A KEY   WPN.k([deg,out,up], f, e, {d, tw, ln, cr, hop, trn, sd, ft, l, L, s, bn, sy, v})
     [deg,out,up] where his right fist is: degrees round from straight ahead (+ = his right), how far out, how high, in his heights (his chest is .5, the top of his head 1). f, e where the weapon points: degrees to the right of ahead, degrees up (past 90 = over his head to the back)
     d which way the edge looks, as you see it from behind him: 0 right, 90 up, 180 left, 270 down. Left out: that of the next key that has one, so give it on the key where the blow lands
     tw twist of his chest (+ left), ln lean forward, cr crouch 0..1, hop up in the air (heights), trn degrees he has turned round (+ left; whole spins), sd lean to his left, hy head turned (+ left)
     ft his feet: rdy | n | fR | fL | wide | dR | dL (lunges) | tuck | kick, or [Lx,Lz,Lyaw,Rx,Rz,Ryaw,Ly,Ry]  · l moves the left fist along the handle · L:[deg,out,up,f,e,d] the left hand: its own weapon (pair, fists: left out = the mirror image of the right), or, with 'two' and 'one', off the handle (L alone; h:0 without L = the arm goes with his walk)
     Every pose is a row of numbers (WPN.F names → places), so any two can be mixed: a stroke starts from wherever the weapon is right then.
   For fists f, e is where the knuckles point and d where the thumb is (90 up); the model has +y out of the knuckles, +x to the thumb; W.glove:1 = it replaces his glove.
   PLAYING   WPN.A = your stroke {id,kind:'c0'|'c1'..|'charge'|'heavy'|'air'|'dash',t,at (the attack),ch 0..1 how far charged,face,hs hit so far}. Click = the next of the combo; still holding once the blow is through = charge (key W.heavy.hold), let go = heavy.
     WPN.hurt(E,{dmg,dir,kb,up,stun,p,k})  one enemy, for things that fly: does all of it · WPN.near(p,r,fn) enemies within r of a point, none behind a wall · WPN.open(p,E) nothing solid between p and E · WPN.word(p,text) · WPN.bits(kind,p,n,o) kinds star, streak, chip, puff, cut, pow · WPN.push(E,dir,ms,up,stun)
     WPN.cam() {o, d} where you aim · WPN.chest() · WPN.start(kind) · WPN.step(metres) · WPN.shake(k) · WPN.snd(name,{...}) · WPN.tipAt(out,y,left) a place on the blade in the world
   ENEMIES   Everything on `ENEMIES` gets hit({dmg,p,dir,melee,spot,kb,k:'wpn',wpn:{id,kb,up,stun,brk}}). What pushes them is at the end of this file. Other players' avatars: st.held = the key, st.swing = {kind:key,atk,t,face,ch}. */
{
const D=Math.PI/180,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},wrap=a=>a-360*Math.round(a/360),S0=()=>LITTLE.S;
const NM=['a','o','u','f','e','d','tw','ln','cr','hop','trn','sd','hy','bn','sy','sx','s','l','Lh','La','Lo','Lu','Lf','Le','Ld','lx','lz','lw','rx','rz','rw','ly','ry','vx','vy','vz','vf','ve','vs','wx','wy','wz','wf','we','vd'],F={};NM.forEach((n,i)=>F[n]=i);
const N=NM.length,TURN=[F.a,F.f,F.d,F.La,F.Lf,F.Ld];
const EZ={in:u=>Math.pow(u,1.9),out:u=>1-Math.pow(1-u,2.6),io:u=>u*u*(3-2*u),lin:u=>u,back:u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),spr:u=>springK(u,8.5)};
/* his feet, in his heights from the middle of him: left x, z, toes out, right x, z, toes out, left up, right up */
const FT={rdy:[.075,.075,12,-.080,-.070,-38,0,0],n:[.058,0,10,-.058,0,-10,0,0],fR:[.080,-.115,40,-.055,.175,-6,0,0],fL:[.055,.175,6,-.080,-.115,-40,0,0],wide:[.160,.02,38,-.160,.02,-38,0,0],dR:[.085,-.200,50,-.045,.270,-4,0,0],dL:[.045,.270,4,-.085,-.200,-50,0,0],tuck:[.060,.06,8,-.060,.03,-8,.20,.16],kick:[.060,-.10,8,-.05,.16,-4,.10,.03],bL:[.070,-.10,20,-.055,.05,-20,0,0]};
const WPN=window.WPN={W:{},A:null,F,N,FT,EZ,L:[],t:0,idx:0,idleT:9,next:0,hold:0,combo:0};
const k_=WPN.k=(p,f,e,o={})=>{const v=new Float32Array(N).fill(0);v.own=o;v[F.a]=p[0];v[F.o]=p[1];v[F.u]=p[2];v[F.f]=f;v[F.e]=e;v[F.d]=o.d??NaN;for(const n of['tw','ln','cr','hop','trn','sd','hy','bn','l'])v[F[n]]=o[n]||0;v[F.sy]=o.sy??1;v[F.sx]=o.sx??1;v[F.s]=o.s??NaN;
  const ft=o.ft||'rdy',q=typeof ft==='string'?FT[ft]:ft;q.forEach((x,i)=>v[F.lx+i]=x);const L=o.L;v[F.Lh]=o.h??(L?0:1);if(L){for(let i=0;i<6;i++)v[F.La+i]=L[i]??0;}else{v[F.La]=-p[0];v[F.Lo]=p[1];v[F.Lu]=p[2];v[F.Lf]=-f;v[F.Le]=e;v[F.Ld]=o.d!=null?180-o.d:NaN;if(o.h===0)v[F.Lo]=0;}return v;};
/* ---- third person numbers → where it is in first person: x, y, z, f, e (camera space, 12c) ---- */
const fpMap=(a,o,u,f,e,out)=>{const g=Math.abs(wrap(f)),w=g>95?(g-95)/85:0,c=cl(a,-100,100)*D;out[0]=.27*Math.sin(c);out[1]=-.19+(u-.46)*(u>.46?.30:.42)-.45*w*w;out[2]=-(.37+Math.max(-.05,(o-.38)*1.1*Math.max(0,Math.cos(c))));out[3]=f*.62;out[4]=e>90?90+(e-90)*.55:20+.72*e;return out;};
const _f5=[0,0,0,0,0];
/* first person numbers a key gives itself are kept as the difference to what would have been worked out */
const own=(v,W)=>{const o=v.own||{};for(const[q,b,A]of[[o.v,F.vx,[F.a,F.o,F.u,F.f,F.e]],[o.vL,F.wx,[F.La,F.Lo,F.Lu,F.Lf,F.Le]]]){if(!q)continue;fpMap(v[A[0]],v[A[1]],v[A[2]],v[A[3]],v[A[4]],_f5);const m=b===F.vx?F.vx:F.wx;if(q.x!=null)v[m]=q.x-_f5[0];if(q.y!=null)v[m+1]=q.y-_f5[1];if(q.z!=null)v[m+2]=q.z-_f5[2];if(q.f!=null)v[m+3]=q.f-_f5[3];if(q.e!=null)v[m+4]=q.e-_f5[4];if(q.s!=null&&b===F.vx)v[F.vs]=q.s-v[F.s];if(q.d!=null&&b===F.vx)v[F.vd]=wrap(q.d-v[F.d]);}return v;};
const near360=(x,y)=>x+360*Math.round((y-x)/360);
/* two ways to say the same direction (over the top): the one nearer to where it's going */
const nearer=(v,w,a=F.f)=>{const f=v[a],e=v[a+1],d=v[a+2],c=near360(f,w[a]),f2=near360(f+180,w[a]),e2=180-e,x=a===F.f?F.vf:F.wf,b=a-3,fl=Math.abs(f2-w[a])+Math.abs(e2-w[a+1])<Math.abs(c-w[a])+Math.abs(e-w[a+1]);
  /* first person stays exactly where it was: its own numbers take up the difference */
  fpMap(w[b],w[b+1],w[b+2],w[a],w[a+1],_f5);const Fw=_f5[3]+w[x];fpMap(v[b],v[b+1],v[b+2],f,e,_f5);let F0=_f5[3]+v[x],E0=_f5[4]+v[x+1];const Y0=_f5[1];if(fl){F0+=180;E0=180-E0;v[a]=f2;v[a+1]=e2;v[a+2]=near360(-d,w[a+2]);if(a===F.f)v[F.vd]=-v[F.vd];}else{v[a]=c;v[a+2]=near360(d,w[a+2]);}
  fpMap(v[b],v[b+1],v[b+2],v[a],v[a+1],_f5);v[x]=near360(F0,Fw)-_f5[3];v[x+1]=E0-_f5[4];v[x-2]+=Y0-_f5[1];};
const compile=(A,W,carry)=>{if(A.T)return A.T;const L=A.tp.map(([t,k,ez])=>({t,k:k==='carry'?null:k,ez:EZ[ez]||(typeof ez==='function'?ez:EZ.io),st:ez==='in'}));
  for(const x of L)if(x.k&&!x.k.done){own(x.k,W);x.k.done=1;}
  for(const d of[F.d,F.Ld]){let last=null;for(let i=L.length-1;i>=0;i--){const k=L[i].k;if(!k)continue;if(Number.isNaN(k[d])){if(last!=null)k[d]=last;}else last=k[d];}for(const x of L)if(x.k){if(Number.isNaN(x.k[d]))x.k[d]=last??(d===F.d?180:0);else last=x.k[d];}}
  for(const x of L)if(x.k&&Number.isNaN(x.k[F.s]))x.k[F.s]=W.big||1.15;
  A.tEnd=A.d??L[L.length-1].t;return A.T=L;};
/* how he carries it right now, as numbers. c: {t,ph,amp,run,air,own,fpv} */
const _c0=new Float32Array(N);
const carryV=(W,c,out)=>{const C=W.carry;if(!C.ok){C.ok=1;C.walk=C.walk||C.st;C.run=C.run||C.walk;for(const n of['st','walk','run'])if(!C[n].done){const k=C[n];if(Number.isNaN(k[F.d]))k[F.d]=180;if(Number.isNaN(k[F.Ld]))k[F.Ld]=180-k[F.d];if(Number.isNaN(k[F.s]))k[F.s]=.68;own(k,W);k.done=1;}}
  const a=cl(c.amp*1.4,0,1),r=cl(c.run,0,1)*a;for(let i=0;i<N;i++){const w=C.st[i]+(C.walk[i]-C.st[i])*a;out[i]=w+(C.run[i]-w)*r;}
  const b=C.bob??1,s=Math.sin(c.ph),s2=Math.cos(2*c.ph);out[F.u]+=b*(.010*a*s2+.004*Math.sin(c.t*2.1)*(1-a));out[F.e]+=b*((3+4*r)*a*s2+1.2*Math.sin(c.t*2.1+.6)*(1-a));out[F.a]+=b*(5+5*r)*a*s;out[F.f]+=b*4*a*s;out[F.Lu]+=b*.010*a*s2;out[F.La]+=b*(5+5*r)*a*s;out[F.Le]+=b*3*a*s2;
  if(C.fx)C.fx(out,c);return out;};
/* the pose at time t of an attack. from: the numbers it started from, else the carry pose */
const mix=(a,b,k,o)=>{for(let i=0;i<N;i++)o[i]=a[i]+(b[i]-a[i])*k;for(const i of TURN){const d=b[i]-a[i];if(i===F.d||i===F.Ld)o[i]=a[i]+wrap(d)*k;}return o;};
const _ca=new Float32Array(N),_cb=new Float32Array(N);
const poseAt=(W,at,t,from,car,o,A)=>{const T=compile(at,W);let i=1;while(i<T.length-1&&t>=T[i].t)i++;const p=T[i-1],n=T[i],k=n.ez(cl((t-p.t)/Math.max(1e-4,n.t-p.t),0,1));let a=i===1&&from?from:p.k||car,b=n.k||car;
  /* going back to the carry pose after a spin: that turn counts as none; and the short way round */
  if(!n.k&&p.k||i===1){if(i===1&&a!==b&&(from||!p.k)){_ca.set(a);nearer(_ca,b);if(W.hands==='pair'||W.hands==='fists'||b[F.Lh]<.5)nearer(_ca,b,F.Lf);_ca[F.a]=near360(_ca[F.a],b[F.a]);_ca[F.La]=near360(_ca[F.La],b[F.La]);_ca[F.trn]=near360(_ca[F.trn],b[F.trn]);if(_ca[F.Lh]>.5&&W.hands!=='pair'&&W.hands!=='fists')for(let j=F.La;j<=F.Ld;j++)_ca[j]=b[j];a=_ca;}
    else if(!n.k){_cb.set(b);nearer(_cb,a);if(W.hands==='pair'||W.hands==='fists')nearer(_cb,a,F.Lf);_cb[F.trn]=near360(_cb[F.trn],a[F.trn]);b=_cb;}}
  mix(a,b,k,o);
  /* a foot on its way to another place is lifted */
  for(const[x,z,y]of[[F.lx,F.lz,F.ly],[F.rx,F.rz,F.ry]]){const m=Math.hypot(b[x]-a[x],b[z]-a[z]);o[y]+=Math.sin(Math.PI*k)*Math.min(.07,m*.4);}
  /* the cartoon part: held back and shivering before the blow, stretched while it flies, squashed and wobbling after */
  const fl=W.flex??.3;if(at.hit)for(const h of at.hit){if(h.quiet)continue;const d=t-h.t1,q=t-h.t0;if(q>0&&d<0){const u=q/(h.t1-h.t0);o[F.bn]+=fl*Math.min(1,u*2.2);o[F.sy]*=1+.16*Math.sin(Math.PI*Math.min(1,u*.85+.1));}else if(d>=0&&d<.3){const x=Math.exp(-d*15);o[F.bn]-=fl*1.1*x*Math.cos(d*46+2.4)*-1*Math.min(1,d*40)-fl*x*(1-Math.min(1,d*40));o[F.sy]*=1+.10*x*Math.cos(d*40);}}
  if(at.fx)at.fx(t,o,A);return o;};
WPN.poseAt=poseAt;WPN.carryV=carryV;WPN.compile=compile;
/* the attack a name stands for */
const atkOf=(W,k)=>k==='charge'?W.charge||(W.charge={d:1e9,tp:[[0,'carry'],[.20,W.heavy.hold,'back'],[1e6,W.heavy.hold]],fx:(t,o,A)=>{const c=A&&A.ch||0,q=Math.sin(t*88)*(.25+.75*c);o[F.a]+=q*.9;o[F.f]+=q*1.3;o[F.cr]+=.25*c;if(W.heavy.chargeFx)W.heavy.chargeFx(t,o,A);}}):k[0]==='c'?W.combo[+k.slice(1)]:W[k];
WPN.atk=atkOf;

/* ================= the models ================= */
const GEO=WPN.GEO=new Map(),MAT={};
const fpMat=()=>{if(!MAT.fp){const m=tkMat(0);MAT.fp=m.clone();MAT.fp.onBeforeCompile=m.onBeforeCompile;MAT.fp.customProgramCacheKey=m.customProgramCacheKey;}return MAT.fp;};
WPN.geo=(key,f)=>{let g=GEO.get(key);if(!g){const K=tkKit(key.length*131+key.charCodeAt(0)*7+3);f(K);g=K.done();GEO.set(key,g);}return g;};
/* a drawn shape as mesh + ink. own: with the first-person hands */
WPN.mesh=(G,o={})=>{const g=new THREE.Group(),m=new THREE.Mesh(G.g,o.own?fpMat():tkMat(0)),k=new THREE.Mesh(G.k,tkInkW(o.ink||1.15));m.castShadow=!o.own;k.userData.ink=1;k.castShadow=false;m.frustumCulled=k.frustumCulled=false;for(const x of[m,k])x.raycast=()=>{};g.add(m,k);return g;};
WPN.model=(id,near=1,own=0,side=0)=>{const W=WPN.W[id];if(W.model)return W.model(near,own,side);const n=near?1:0,s=side&&W.draw.length>2?1:0,g=new THREE.Group(),b=WPN.mesh(WPN.geo(id+n+s,K=>W.draw(K,n,s)),{own}),P=g.userData.P={};g.add(b);if((W.flex??.3)>0)g.userData.bend=toolBend(b);
  for(const q in W.parts||{}){const p=W.parts[q];if(!near&&!p.far||p.side!=null&&p.side!==side)continue;const h=new THREE.Group(),m=WPN.mesh(WPN.geo(id+n+q,K=>p.draw(K,n)),{own});h.position.set(...p.at);h.add(m);g.add(h);P[q]=h;if(p.hang)(g.userData.H=g.userData.H||[]).push({h,p,len:p.hang.len||.12,at:new V3(...p.at),m:V(),v:V(),on:0});}
  if(W.rig)g.userData.rig=W.rig(g,n,own,side)/* chains and thongs: 13zx-weapons-c0 */;return g;};
/* things that dangle: a weight on a string, in the world (or in front of the camera), and the part turned to it */
const _h=[...Array(6)].map(V),_hq=[Q(),Q(),Q()],DN=new THREE.Vector3(0,-1,0);
const dangle=(g,dt,up)=>{const H=g.userData.H;if(!H)return;dt=Math.min(dt,.04);g.updateWorldMatrix(true,false);const sc=_h[5].setFromMatrixScale(g.matrixWorld).y;g.matrixWorld.decompose(_h[4],_hq[0],_h[3]);
  for(const x of H){const p=_h[0].copy(x.at);if(g.userData.bend)p.add(bentPt(x.at.y,g.userData.bend.value,_h[1])).sub(_h[2].set(0,x.at.y,0));x.h.position.copy(p);p.applyMatrix4(g.matrixWorld);const L=x.len*sc;if(!x.on||x.m.distanceTo(p)>L*6){x.on=1;x.m.copy(p).addScaledVector(up,-L);x.v.set(0,0,0);}
    x.v.addScaledVector(up,-9*dt).multiplyScalar(Math.pow(.06,dt));x.m.addScaledVector(x.v,dt);const d=_h[1].subVectors(x.m,p),l=d.length()||1e-6;d.multiplyScalar(1/l);const nx=_h[2].copy(p).addScaledVector(d,L);x.v.addScaledVector(d,-x.v.dot(d));x.m.copy(nx);
    d.applyQuaternion(_hq[1].copy(_hq[0]).invert());x.h.quaternion.setFromUnitVectors(DN,d);}};

/* ================= the trail behind the blade ================= a flat swoosh over the whole length of the blade, brightest along its tip's way and gone at its tail. In third person (ink) an inked stroke runs along that edge as well;
   in first person it's the swoosh alone: it stays out of the outline's mask (userData.ink), so the ink goes round the weapon only and the light lies on the blade */
const TN=14,TW=[0,.4,.78,.94,1],TWA=[.10,.52,.86,1,.7],TQ=TW.length;let TRM=null;
const trailMake=(ink)=>{if(!TRM)TRM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,fog:false});const g=new THREE.Group(),G=new THREE.BufferGeometry(),ix=[],n=(TN+1)*TQ;G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));
  for(let i=0;i<TN;i++)for(let j=0;j<TQ-1;j++){const a=i*TQ+j,b=a+TQ;ix.push(a,a+1,b,a+1,b+1,b);}G.setIndex(ix);const m=new THREE.Mesh(G,TRM);m.frustumCulled=false;m.renderOrder=7;m.raycast=()=>{};const sm=ink?smearMake(true):null;g.add(m);if(sm)g.add(sm);else m.userData.ink=1;g.userData={m,sm,smear:1,A:[...Array(TN+1)].map(V),B:[...Array(TN+1)].map(V)};m.userData.trail=1;g.visible=false;return g;};
const _tc=new THREE.Color();
const trailSet=(g,W,eye,w,inkW)=>{const{m,sm,A,B}=g.userData,P=m.geometry.attributes.position,C=m.geometry.attributes.color;_tc.set(WPL.tint(W)||(W.trail&&W.trail.c)||'#fff3d6');let ln=0;for(let i=0;i<TN;i++)ln+=B[i].distanceTo(B[i+1]);const al=Math.min(1,ln/(w*3))*(sm?.80:.96);
  for(let i=0,q=0;i<=TN;i++){const u=i/TN,k=Math.pow(u,1.4),a=al*Math.pow(1-u,sm?.9:.85),x=A[i],y=B[i];for(let j=0;j<TQ;j++,q++){const z=k+(1-k)*TW[j],h=sm?0:TWA[j]*.45;P.setXYZ(q,x.x+(y.x-x.x)*z,x.y+(y.y-x.y)*z,x.z+(y.z-x.z)*z);C.setXYZW(q,_tc.r+(1-_tc.r)*h,_tc.g+(1-_tc.g)*h,_tc.b+(1-_tc.b)*h,a*(sm?.25+.75*TW[j]:TWA[j]));}}P.needsUpdate=C.needsUpdate=true;if(sm)smearSet(sm,B,eye,w,inkW);g.visible=true;};
WPN.trail={make:trailMake,set:trailSet,N:TN};
/* the stretch of time the trail covers now */
const span=(at,t,fpv)=>{if(!at||!at.hit)return null;for(const h of at.hit){if(h.quiet)continue;const T=fpv?Math.min(.065,h.tail||.065):h.tail||.075,/* a long turn shows it only once it's under way: before that it lay on the ground like a tray */a=Math.max(h.s0??(h.t1-h.t0>.2?h.t0+(h.t1-h.t0)*.22:h.t0-.02),t-T),b=Math.min(t,h.t1+.05);if(b-a>.008)return[b,a];}return null;};

/* ================= third person ================= the same way as 12s2's lhSwing: the weapon goes along its keys in front of the way he faces, his body turns under it, and his arms are worked out from where the fists sit on the handle */
const _v=new Float32Array(N),_v2=new Float32Array(N),_car=new Float32Array(N),_p=[...Array(14)].map(V),_q=[...Array(10)].map(Q),YY=new THREE.Vector3(0,1,0),XX=new THREE.Vector3(1,0,0),_m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_dir=[0,0];
const basis=(a,b,o)=>o.setFromRotationMatrix(_m.makeBasis(a,b,_p[13].crossVectors(a,b)));
const toolQ=(f,e,d,o,tp)=>{_dir[0]=Math.cos(d*D);_dir[1]=Math.sin(d*D);return strokeQ(f,e,_dir,o,tp);};
const cyl=(a,o,u,bq,out)=>out.set(-Math.sin(a*D)*o,u-.5,Math.cos(a*D)*o).applyQuaternion(bq).add(_p[12].set(LITTLE_X0,0,-.05)).multiplyScalar(S0());
/* W.lh {p,d}: the left fist sits off the handle, at p on the model, round a bar that runs along d (the chainsaw) */const lhDir=(W,left,v,o)=>left&&W.lh&&v[F.Lh]>.5?o.set(...W.lh.d):o.set(0,1,0);
const onHandle=(y,v,sc,q,pos,out)=>{bentPt(y,v[F.bn],out).multiplyScalar(sc);out.y*=v[F.sy];return out.applyQuaternion(q).add(pos);};
/* a stroke aimed up or down: the way he faces is tilted, whatever he has turned */
const _qt=Q(),_qt2=Q(),tiltQ=(a,el,b,o)=>o.setFromAxisAngle(YY,a).multiply(_qt2.setFromAxisAngle(XX,-el)).multiply(_qt2.setFromAxisAngle(YY,b));
const FARD=13;
function held(T,dt,st,o,k){const W=WPN.W[k],own=T===TOON.av,U=T.U,M=T.mov,S=S0(),X=T.wp||(T.wp={fw:0,tr:[],arm:[laNew(),laNew()],w:0}),sw=st.swing!==undefined?st.swing:own&&WPN.A&&WPN.A.id===k?WPN.A:null,A=sw&&(sw.at||sw.atk)?sw:null,at=A&&(A.at||atkOf(W,A.atk));
  const C=T.swC||(T.swC={k:0,arm:[laNew(),laNew()]}),cx=X.cx||(X.cx={});cx.t=T.t;cx.ph=T.ph;cx.amp=Math.min(1,U.uAmp.value+(T.air||0)*.6);cx.run=T.run||0;cx.air=T.air||0;cx.own=own;cx.fpv=0;carryV(W,cx,_car);const v=_v;
  if(at)poseAt(W,at,A.t,A.from,_car,v,A);else v.set(_car);
  if(own&&A)A.tpv=1;const w=X.w=Math.min(1,X.w+dt*7*(own?ARMS.draw():1));
  /* the body */
  const yaw=v[F.tw]*.42*(1-0),cr=v[F.cr],my=M.scale.y,q8=1-.055*cr;U.uTw.value=U.uTw.value*(at?.15:1)+v[F.tw]*.62;M.rotation.y+=yaw;M.rotation.x+=v[F.ln]*.8;M.rotation.z+=-v[F.tw]*.12-v[F.sd];M.scale.y*=q8;M.scale.x*=2-q8;M.scale.z*=2-q8;M.position.y+=.5*S*(M.scale.y-my)+(v[F.hop]-.05*cr)*S;
  U.uYaw.value-=yaw*.8-v[F.hy]*D;T.head.rotation.y-=yaw*.8-v[F.hy]*D;if(at){T.root.rotation.y=((A.face||0)+v[F.trn]*D)%6.28318;}
  const jt=A&&A.stop>0?Math.sin(T.t*190)*.006*S:0;
  const EL=at&&A.el||0,bq=_q[0].setFromAxisAngle(YY,-yaw),bt=_q[7].copy(bq).multiply(_q[8].setFromAxisAngle(XX,-v[F.ln]*.8))/* where the weapon points doesn't lean with him */,sc=(o.userData.s0||1)*(W.sc||1.75),fist=W.hands==='fists',two=fist||W.hands==='pair';
  if(EL){tiltQ(-v[F.trn]*D,EL,v[F.trn]*D,_qt);bt.copy(bq).multiply(_qt).multiply(_q[8].setFromAxisAngle(XX,-v[F.ln]*.8));bq.multiply(_qt);M.rotation.x-=EL*.22;T.head.rotation.x-=EL*.35;}
  const g1=o.userData.g,g2=o.userData.g2,H=_p[0],pos=_p[1],posL=_p[2],q=_q[1],qL=_q[2];
  cyl(v[F.a],v[F.o],v[F.u],bq,pos);pos.x+=jt;toolQ(v[F.f],v[F.e],v[F.d],q,1).premultiply(bt);cyl(v[F.La],v[F.Lo],v[F.Lu],bq,posL);toolQ(v[F.Lf],v[F.Le],v[F.Ld],qL,1).premultiply(bt);
  if(w<1){littleHandR(T,_p[11]);pos.lerp(_p[11],1-w);}
  const gr=W.grip||{};o.position.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);
  const put=(g,p,q)=>{g.position.copy(p);g.quaternion.copy(q);g.scale.set(sc*v[F.sx],sc*v[F.sy],sc);if(g.userData.bend)g.userData.bend.value=v[F.bn];};put(g1,pos,q);if(g2&&two)put(g2,posL,qL);
  /* his arms */
  const Fi=lhFists(T),onH=!two&&(v[F.Lh]>.5||!!W.lh)&&W.hands==='two',shutL=two||onH,shut=!!Fi;
  for(let i=0;i<2;i++){const s=i?1:-1,a=C.arm[i],r=laNow(T,i),left=i===1,Tq=left&&two?qL:q,m=_p[3];
    if(left&&!two){if(W.lh)m.set(...W.lh.p).multiplyScalar(sc).applyQuaternion(q).add(pos);else onHandle((gr.l??-.105)+v[F.l],v,sc,q,pos,m);if(v[F.Lo]<.15&&v[F.Lh]<1){/* let go: the arm as it walks */const nw=_p[8].copy(LWA.G);nw.x*=-1;nw.applyQuaternion(r.Q).add(r.W);nw.y-=.5;posL.lerp(nw.multiplyScalar(S),1-v[F.Lo]/.15);}if(v[F.Lh]<1)m.lerp(posL,1-v[F.Lh]);}else onHandle(two&&left?gr.r||0:gr.r||0,v,sc,Tq,left?posL:pos,m);
    const h=_p[4].copy(m).multiplyScalar(1/S);h.y+=.5;const closed=shut&&(left?shutL:true),f=_p[5];
    if(closed){if(fist){f.set(0,1,0).applyQuaternion(Tq);H.set(1,0,0).applyQuaternion(Tq);}else{lhDir(W,left,v,H).applyQuaternion(Tq);f.copy(h).sub(r.S);f.y+=.10;f.addScaledVector(H,-f.dot(H)).normalize();if(W.rev&&W.rev(A,left))H.negate();}
      const G=Fi[i];G.position.copy(m);basis(H,f,G.quaternion);const Wr=_p[6].copy(LH_CUFF);if(i)Wr.z*=-1;Wr.applyQuaternion(G.quaternion).multiplyScalar(1/S).add(h);const pl=_p[7].crossVectors(H,f);if(i)pl.negate();
      const qq=_q[3];basis(pl,f,qq);_p[8].set(-s,0,0);_p[9].set(0,-1,0);qq.multiply(basis(_p[8],_p[9],_q[4]).invert());a.S.copy(r.S);laReach(a,i,Wr,_p[10].set(s*.8,-.7,-.35),null,qq);}
    else{a.S.copy(r.S);const nat=left?1-cl(v[F.Lo]/.15,0,1):0;if(nat>.98){a.E.copy(r.E);a.W.copy(r.W);a.Q.copy(r.Q);}else{laReach(a,i,h.clone(),_p[10].set(s*.9,-.5,-.45),_p[9].set(-s*.8,-.2,.3));if(nat>0){a.E.lerp(r.E,nat);a.W.lerp(r.W,nat);a.Q.slerp(r.Q,nat);}}}
    if(w<1&&!closed){a.E.lerpVectors(r.E,a.E,w);}}
  if(Fi){Fi[0].visible=shut&&!W.glove;Fi[1].visible=shut&&shutL&&!W.glove;}U.uGun.value=shut?(shutL?2:1):0;C.k=1;
  /* his feet: planted while he strikes standing still, else his walk goes on under it */
  const mv=own?(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(c=>keys.has(c))):(st.speed||0)>.3/* 0..1, a walk is .7 */,want=at&&(!mv||at.plant)&&(!(T.air>.3)||at.air)||!at&&W.stance&&!mv&&!(T.air>.1)?1:0;X.fw+=cl(want-X.fw,-dt*9,dt*14);
  legs(T,v,X.fw);
  /* the trail */
  const sp=at?span(at,A.t):null;for(let j=0;j<(two?2:1);j++){let g=X.tr[j];if(!sp||W.trail===0||at.trail===0||j&&at.trail===1){if(g)g.visible=false;continue;}if(!g)g=X.tr[j]=trailMake(true);if(g.parent!==M)M.add(g);
    const T0=v[F.trn],y1=(W.tip||.7)*(at.tipK||1),y0=y1-(y1-(W.root||.15))*(W.trail&&W.trail.w||.62),{A:PA,B:PB}=g.userData;for(let i=0;i<=TN;i++){poseAt(W,at,sp[0]+(sp[1]-sp[0])*i/TN,A.from,_car,_v2,A);const bb=EL?tiltQ(-yaw-T0*D,EL,_v2[F.trn]*D,_q[5]):_q[5].setFromAxisAngle(YY,-yaw+(_v2[F.trn]-T0)*D),b=j?F.La:F.a,pp=cyl(_v2[b],_v2[b+1],_v2[b+2],bb,_p[8]);toolQ(_v2[b+3],_v2[b+4],_v2[b+5],_q[6],1).premultiply(_q[8].setFromAxisAngle(XX,-_v2[F.ln]*.8)).premultiply(bb);
      bentPt(y0,_v2[F.bn],PA[i]).multiplyScalar(sc).applyQuaternion(_q[6]).add(pp);const e=bentPt(y1,_v2[F.bn],PB[i]);e.x+=W.tx||0;e.multiplyScalar(sc);e.y*=_v2[F.sy];e.applyQuaternion(_q[6]).add(pp);}
    M.updateMatrix();T.root.updateWorldMatrix(true,false);const eye=_p[9].copy(camera.position).applyMatrix4(_m2.multiplyMatrices(T.root.matrixWorld,M.matrix).invert());trailSet(g,W,eye,.05*S*(W.smear||1),.009*S);}
  /* near or far shape, and what dangles */
  const u=o.userData,cd=T.root.getWorldPosition(_p[9]).distanceTo(camera.position),far=cd>FARD&&!T.wpNear;if(u.far!==far){u.far=far;for(const g of[g1,g2]){if(!g)continue;g.userData.near.visible=!far;if(far&&!g.userData.fm){g.userData.fm=WPN.model(k,0,0,g===g2?1:0);g.add(g.userData.fm);}if(g.userData.fm)g.userData.fm.visible=far;}}
  if(!far){const up=T===TOON.av&&fp?_p[7].copy(fp.p).normalize():_p[7].set(0,1,0).applyQuaternion(T.root.getWorldQuaternion(_q[7]));for(const g of[g1,g2])if(g&&g.visible)dangle(g.userData.near,dt,up);}
  if(W.draws){const c=X.dc||(X.dc={});c.g=g1;c.g2=g2;c.T=T;c.own=own;c.fpv=0;c.v=v;c.A=A;c.at=at;c.t=T.t;c.kind=A?A.kind||A.atk:null;c.sc=sc;c.dt=dt;W.draws(c);}}
const legs=(T,v,w)=>{const U=T.U;if(T.wl||T.stp&&T.stp.k>0){T.wpLeg=0;return;}if(w<.002){if(T.wpLeg){T.wpLeg=0;U.uWl.value=0;}return;}T.wpLeg=1;U.uWl.value=w*w*(3-2*w);U.uUb.value.set(0,0,0);U.uHr.value=0;const M=T.mov,S=S0();M.updateMatrix();const Mi=_m2.copy(M.matrix).invert(),Bq=_q[8].copy(M.quaternion).invert();
  for(let li=0;li<2;li++){const s=li?1:-1,b=li?F.lx:F.rx,x=v[b],z=v[b+1],yw=v[b+2]*D,y=v[li?F.ly:F.ry],th=Math.max(0,Math.min(.75,(-z-.09)*5))+(y>.02?Math.min(.5,y*2):0),H=LW.hip[li];
    const Nn=_p[3].set(Math.sin(yw)*Math.sin(th),Math.cos(th),Math.cos(yw)*Math.sin(th)).applyQuaternion(Bq),Tb=_p[4].set(Math.sin(yw)*Math.cos(th),-Math.sin(th),Math.cos(yw)*Math.cos(th)).applyQuaternion(Bq);Nn.normalize();Tb.addScaledVector(Nn,-Tb.dot(Nn)).normalize();
    const A=_p[5].set((LITTLE_X0+x+Math.sin(yw)*.06)*S,y*S,(-.05+z+Math.cos(yw)*.06)*S).applyMatrix4(Mi);A.y+=.5*S;A.multiplyScalar(1/S).addScaledVector(Nn,.105).addScaledVector(Tb,-LW.BALL);
    const HA=_p[6].copy(A).sub(H),l=HA.length(),dir=_p[7].copy(HA).multiplyScalar(1/Math.max(l,1e-4)),kn=_p[8].set(s*.35+Math.sin(yw)*.5,.15,.9).applyQuaternion(Bq);kn.addScaledVector(dir,-kn.dot(dir)).normalize();const bd=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+.015,l3=Math.max(l/3,.05),G=U.uLg.value;
    G[li*3].copy(A);G[li*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bd*1.2);G[li*3+2].copy(A).addScaledVector(Nn,l3).addScaledVector(kn,bd*.6);const q=lwTurn(LW.toe[li],Nn,Tb,_q[9]);U.uLq.value[li].set(q.x,q.y,q.z,q.w);}};
const heldMake=(k)=>{const W=WPN.W[k],o=new THREE.Group(),mk=s=>{const g=new THREE.Group(),n=WPN.model(k,1,0,s);g.add(n);g.userData.near=n;g.userData.bend=n.userData.bend;o.add(g);return g;};o.userData.g=mk(0);if(W.hands==='pair'||W.hands==='fists')o.userData.g2=mk(1);o.userData.wpn=k;
  /* shown by itself (the bag, the crafting panel): a pair crossed */const sc=W.sc||1.75;o.userData.g.scale.setScalar(sc);if(o.userData.g2){o.userData.g2.scale.setScalar(sc);const c=W.hands==='fists'?.13:.10;o.userData.g.position.x=-c;o.userData.g2.position.x=c;o.userData.g.rotation.z=-.38;o.userData.g2.rotation.z=.38;}return o;};
{const l0=lhMake;lhMake=function(k){return WPN.W[k]?heldMake(k):l0(k);};
 const h0=littleHeld;littleHeld=function(T,dt,st){const k0=st.held!==undefined?st.held:T===TOON.av?lhLocal():null,W=k0&&WPN.W[k0],s=W&&st.swing?{...st,swing:null}:st;h0(T,dt,s);const H=T.held,o=H&&H.o;if(W&&H.k===k0&&o&&o.visible&&!T.wl&&!T.useR&&!st.dv){held(T,dt,st,o,k0);T.wpOn=1;return;}
  if(T.wpOn){T.wpOn=0;if(T.wp){T.wp.w=0;T.wp.fw=0;for(const g of T.wp.tr)if(g)g.visible=false;}if(T.wpLeg){T.wpLeg=0;if(!T.wl)T.U.uWl.value=0;}if(T.swC)T.swC.k=0;if(T.U.uGun.value===1||T.U.uGun.value===2)if(!(T.gun&&T.gun.visible))T.U.uGun.value=0;if(T.fists)for(const x of T.fists)x.visible=false;}
  else if(T.wp)T.wp.w=0;};}

/* ================= first person ================= the weapon in front of the camera, the user's fists on it, rubber arms from below */
const VM=WPN.VM={g:null,H:null,arm:null,it:{},tr:[],id:null,e:0};
const vmMake=()=>{if(VM.g)return true;if(!DRILL.fist||typeof drawnMat!=='function')return false;const g=VM.g=new THREE.Group();VM.H=[uvFist(),uvFist()];VM.H[1].children.forEach(c=>c.scale.z=-1);VM.arm=[0,1].map(()=>{const a=new THREE.Mesh(invhHose(),ARM_M),k=new THREE.Mesh(a.geometry,INK_ARM);a.add(k);return a;});for(const h of[...VM.H,...VM.arm]){h.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});g.add(h);}g.visible=false;vmCam.add(g);return true;};
{const t0=tkVMShown;window.tkVMShown=()=>VM.g&&VM.g.visible?VM.g:t0();}
let FY=0/* W.fy: held higher in first person */,FIN=1/* 0..1: how much of it: the trail keeps its wide arc and only meets the blade at its end */;const fpOne=(v,b,off,pos,q)=>{const f=Math.abs(wrap(v[F.trn]))<.5?v[b+3]:wrap(v[b+3]+v[F.trn]);fpMap(v[b],v[b+1],v[b+2],f,v[b+4],_f5);{/* spinning, it goes behind him all the way round: no jump from one side to the other */const h=Math.abs(wrap(f));_f5[3]+=wrap(f)*.38*ss(100,180,h)*Math.min(1,Math.abs(wrap(v[F.trn]))/40);}const kx=Math.min(1,vmCam.aspect/1.6);pos.set((_f5[0]+v[off])*kx,_f5[1]+FY+v[off+1]+v[F.hop]*.12-v[F.cr]*.012-v[F.ln]*.03,_f5[2]+v[off+2]);let ff=_f5[3]+v[off+3],ee=_f5[4]+v[off+4];/* swung out to the side it would hang past the edge of the picture: it leans out only so far, the hand comes in a little and the tip up (not while he spins, nor where it points over his back) */if(FIN){const a=Math.abs(ff),k=ss(26,72,a)*(1-Math.min(1,Math.abs(wrap(v[F.trn]))/40)*ss(104,112,a))*(1-ss(72,104,ee))*FIN;if(k>0){const g=Math.sign(ff);ff=g*(a+(Math.min(a,40+(a-40)*.22)-a)*k);if(g*pos.x>0)pos.x*=1-.42*k;pos.y+=k*Math.max(0,-.155-pos.y)*.8;ee+=k*Math.max(0,42-ee)*.85;}}/* never out of the picture: it slows down towards its lower edge */{const m=pos.z*.68,h=pos.y-m;if(h<.05)pos.y=m+.05*Math.exp(h/.05-1);}toolQ(ff,ee,v[b+5]+(b===F.a?v[F.vd]:0),q,0);};
WPN.fpTick=(dt,id)=>fpTick(dt,id);const fpTick=(dt,id)=>{const W=id&&WPN.W[id];if(!W){if(VM.g){VM.g.visible=false;VM.e=0;VM.id=null;}return;}if(!vmMake())return;FY=W.fy||0;FIN=W.hands!=='fists'?1:0;const g=VM.g;let I=VM.it[id];if(!I){I=VM.it[id]={g:WPN.model(id,1,1,0)};g.add(I.g);if(W.hands==='pair'||W.hands==='fists'){I.g2=WPN.model(id,1,1,1);g.add(I.g2);}}
  if(VM.id!==id){VM.id=id;VM.e=0;}for(const k in VM.it){VM.it[k].g.visible=k===id;if(VM.it[k].g2)VM.it[k].g2.visible=k===id;}g.visible=true;ARM_M.uniforms.uCol.value.copy(fpArmRgb());VM.e=Math.min(1,VM.e+dt*4.5*ARMS.draw());
  const A=WPN.A&&WPN.A.id===id?WPN.A:null,at=A&&A.at,cx=VM.cx||(VM.cx={}),mv=fp&&!fp.swim?cl((VM.sp||0)/3,0,1):0;cx.t=WPN.t;VM.ph=(VM.ph||0)+dt*(4+5*mv);cx.ph=VM.ph;VM.amp=(VM.amp||0)+(mv-(VM.amp||0))*Math.min(1,dt*8);cx.amp=VM.amp*.8;cx.run=NEED.run?1:0;cx.air=0;cx.own=true;cx.fpv=1;VM.run=(VM.run||0)+(cx.run-(VM.run||0))*Math.min(1,dt*6);cx.run=VM.run;
  carryV(W,cx,_car);const v=_v;if(at)poseAt(W,at,A.t,A.from,_car,v,A);else v.set(_car);const pos=_p[0],q=_q[0],posL=_p[1],qL=_q[1],two=W.hands==='pair'||W.hands==='fists',fist=W.hands==='fists';fpOne(v,F.a,F.vx,pos,q);fpOne(v,F.La,F.wx,posL,qL);
  const dn=.42*Math.pow(1-VM.e,2),j=A&&A.stop>0?Math.sin(WPN.t*170)*.006:0;pos.y-=dn;posL.y-=dn;pos.x+=j;const sz=.6*(v[F.s]+v[F.vs])*(W.fs||1),put=(m,p,q)=>{m.position.copy(p);m.quaternion.copy(q);m.scale.set(sz*v[F.sx],sz*v[F.sy],sz);if(m.userData.bend)m.userData.bend.value=v[F.bn];};put(I.g,pos,q);if(I.g2)put(I.g2,posL,qL);
  const gr=W.grip||{},onH=W.hands==='two';for(let i=0;i<2;i++){const s=i?-1:1,h=VM.H[i],arm=VM.arm[i],left=i===1,Tq=left&&two?qL:q,m=_p[2],vis=!!(!W.glove&&!!(left?two||onH&&(v[F.Lh]>.12||!!W.lh)||v[F.Lh]<.5&&W.leftFp:true));h.visible=vis;arm.visible=vis||!!W.glove;
    if(left&&!two){if(W.lh)m.set(...W.lh.p).multiplyScalar(sz).applyQuaternion(q).add(pos);else onHandle((gr.l??-.105)+v[F.l],v,sz,q,pos,m);if(v[F.Lh]<1){if(v[F.Lo]<.15&&!W.leftFp)posL.set(-.34,-.62,-.30);m.lerp(posL,1-v[F.Lh]);}}else onHandle(gr.r||0,v,sz,Tq,left?posL:pos,m);
    const sh=_p[3].set(s*.34,-.52,-.06),y=_p[4],x=_p[5];if(fist){x.set(0,1,0).applyQuaternion(Tq);y.set(1,0,0).applyQuaternion(Tq);}else{lhDir(W,left,v,y).applyQuaternion(Tq);x.copy(m).sub(sh);x.z-=.10;x.addScaledVector(y,-x.dot(y));if(x.lengthSq()<1e-5)x.set(0,0,-1);x.normalize();if(W.rev&&W.rev(A,left))y.negate();}
    h.position.copy(m);basis(x,y,h.quaternion);h.scale.setScalar(sz/.6*(W.fistS||.92));h.updateMatrix();const w0=_p[6].set(h.userData.x0+.012,0,0).applyMatrix4(h.matrix),L=w0.distanceTo(sh)*.42,b=_p[7].copy(w0).addScaledVector(x,-L),c=_p[8].copy(sh),xk=cl((-m.x*s-.02)/.10,0,1)/* reaching across: the arm stays low instead of standing in front of whoever he hits */;b.y-=Math.max(0,b.y-w0.y+.02)*.9*xk;c.y+=L*.55*(1-.85*xk);c.z-=.04;invhHoseSet(arm.geometry,w0,b,c,sh,.033*sz/.6,.040);}
  /* the trail */
  const sp=at?span(at,A.t,1):null;for(let i=0;i<(two?2:1);i++){let t=VM.tr[i];if(!sp||W.trail===0||at.trail===0||i&&at.trail===1){if(t)t.visible=false;continue;}if(!t){t=VM.tr[i]=trailMake(false);g.add(t);}const y1=(W.tip||.7)*(at.tipK||1),y0=W.root||.15,{A:PA,B:PB}=t.userData;
    for(let n=0;n<=TN;n++){poseAt(W,at,sp[0]+(sp[1]-sp[0])*n/TN,A.from,_car,_v2,A);const pp=_p[8],qq=_q[3];FIN=W.hands!=='fists'?Math.pow(n/TN,3):0;fpOne(_v2,i?F.La:F.a,i?F.wx:F.vx,pp,qq);const z=.6*(_v2[F.s]+_v2[F.vs])*(W.fs||1);bentPt(y0,_v2[F.bn],PA[n]).multiplyScalar(z).applyQuaternion(qq).add(pp);const e=bentPt(y1,_v2[F.bn],PB[n]);e.x+=W.tx||0;e.multiplyScalar(z);e.y*=_v2[F.sy];e.applyQuaternion(qq).add(pp);}
    trailSet(t,W,_p[9].set(0,0,0),.045*(W.smear||1),0);}
  if(VM.tr[1]&&!two)VM.tr[1].visible=false;
  dangle(I.g,dt,_p[7].set(0,1,0).applyQuaternion(_q[4].copy(vmCam.quaternion)));if(I.g2)dangle(I.g2,dt,_p[7]);
  if(W.draws){const c=VM.dc||(VM.dc={});c.g=I.g;c.g2=I.g2;c.T=null;c.own=true;c.fpv=1;c.v=v;c.A=A;c.at=at;c.t=WPN.t;c.kind=A?A.kind:null;c.sc=sz;c.dt=dt;W.draws(c);}};

/* ================= playing ================= */
const can=()=>fp&&!fp.inRocket&&!fp.dive&&!fp.sit&&!fp.hs&&!fp.board&&!fp.swim&&!fp.wr&&!fp.roll&&!flight&&!scope&&!dlg&&!NEED.trip&&!VIT.down&&!VIT.use;
WPN.can=can;
const airH=()=>fp.y!=null?fp.y-groundH(_p[10].copy(fp.p).normalize()):0;
const cost=v=>{if(NEED.st==null)NEED.st=staMax();if(NEED.st<Math.min(8/3,v/3))return needSwing();staUse(v*(skillHas('m2')?SKX.swing:1));return true;};
const snap=(W,A,out,c)=>{/* the pose right now, to start the next one from */c=c||fp.tp&&TOON.av&&TOON.av.wp&&TOON.av.wp.cx||VM.cx||{t:0,ph:0,amp:0,run:0,air:0};carryV(W,c,_car);const at=A&&(A.at||A.atk&&atkOf(W,A.atk));if(at)poseAt(W,at,A.t,A.from,_car,out,A);else out.set(_car);out[F.bn]=0;out[F.sy]=out[F.sx]=1;return out;};
/* the same of any figure T with weapon id that is in stroke A: a friend's next stroke starts there (13zy-co-4people) */WPN.snapOf=(T,id,A)=>WPN.W[id]&&T.wp&&T.wp.cx?snap(WPN.W[id],A,new Float32Array(N),T.wp.cx):null;
const FR=[new Float32Array(N),new Float32Array(N)];let fri=0;
const _fw=V(),_up=V(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V();
const look=()=>{_up.copy(fp.p).normalize();_fw.copy(fp.f).addScaledVector(_up,-fp.f.dot(_up)).normalize();return _fw;};
WPN.chest=(o=V())=>o.copy(fp.p).normalize().multiplyScalar(R+(fp.y!=null?fp.y:groundH(fp.p))+.95);
WPN.cam=()=>{aimCenter();return{o:ray.ray.origin.clone(),d:ray.ray.direction.clone()};};
/* who he turns to in third person: the enemy nearest to where you look */
let FT_E=null;const faceTo=(W,far)=>{FT_E=null;if(!fp.tp)return 0;look();const ch=WPN.chest(_a);let b=1e9,f=0;for(const E of ENEMIES){if(E.nof)continue;const v=_b.copy(E.pos()).sub(ch),h=v.dot(_up);v.addScaledVector(_up,-h);const d=v.length()-(E.r||.5);const hh=Math.abs(h),hr=(E.r||.5)+1.15;if(d>far||hh>hr&&Math.hypot(v.length(),h)-(E.r||.5)>W.reach+.25)continue;v.normalize();const an=Math.atan2(_c.crossVectors(_fw,v).dot(_up),_fw.dot(v)),s=Math.abs(an)+d*.16+(hh>hr&&fp.pitch<.3?.35:0);if(Math.abs(an)<1.25&&s<b){b=s;f=an;FT_E=E;}}return f;};
WPN.start=(kind,o={})=>{const id=heldItem(),W=WPN.W[id];if(!W)return false;const at=atkOf(W,kind);if(!at)return false;if(kind!=='charge'&&!cost(at.hv??(kind==='heavy'?14:kind[0]==='c'?W.hv||4:7)))return false;hotUse(id);
  const old=WPN.A,fr=FR[fri^=1];snap(W,old,fr);const mv=at.move,A={id,kind,atk:kind,at,W,t:0,ch:o.ch||0,face:o.face??faceTo(W,W.reach+(at.step||0)+(mv?mv[2]:0)+.7),from:fr,hs:new Map(),n:0,stop:0,tp:!!fp.tp,who:0,w0:false,ei:0,ps:0,cx:null,el:0,tgt:null};A.tgt=o.face!=null?old&&old.tgt||null:FT_E;A.el=old?old.el||0:wantEl(A)*.5;compile(at,W);WPN.A=A;WPN.idleT=0;WPN.hits=0;if(at.start)at.start(A);return true;};
WPN.end=()=>{const A=WPN.A;WPN.A=null;WPN.idleT=0;if(A&&A.W.over)A.W.over(A);};
/* a click */
WPN.press=()=>{const id=heldItem(),W=WPN.W[id];if(!W)return false;if(!can())return!!(fp&&(fp.swim||fp.wr));const A=WPN.A;WPN.hold=0;if(W.press&&W.press(A))return true;if(A&&A.id===id&&A.kind!=='charge'){WPN.next=.42;return true;}if(A&&A.kind==='charge')return true;go(W);return true;};
/* NEED.run is only up inside a frame, a click comes between two */const running=()=>NEED.run||!!fp&&!fp.board&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(c=>keys.has(c))&&needRunOK();
const go=W=>{WPN.next=0;const up=airH();if(up>.28&&W.air&&!(WPN.airN>=(W.airs||2))){WPN.airN=(WPN.airN||0)+1;return WPN.start('air');}if(running()&&W.dash&&(!WPN.A||WPN.A.kind!=='dash')){WPN.idx=0;return WPN.start('dash');}
  if(WPN.idleT>.7&&!WPN.A)WPN.idx=0;const i=WPN.idx%W.combo.length;if(!WPN.start('c'+i))return false;WPN.idx=i+1;return true;};
{const t0=toolClick;toolClick=function(){const id=fp&&!fp.inRocket&&!flight?heldItem():null;return id&&WPN.W[id]&&WPN.press()||t0();};}
/* a step along the ground, never through anything */
const _s1=V(),_s2=V();
WPN.step=(m,dir)=>{const n=Math.max(1,Math.ceil(Math.abs(m)/.12)),up=_s1;for(let i=0;i<n;i++){up.copy(fp.p).normalize();const d=_s2.copy(dir||look());d.addScaledVector(up,-d.dot(up)).normalize();const to=up.clone().addScaledVector(d,m/n/R).normalize(),y=fp.y!=null?fp.y:groundH(to);if(fpBlocked(to,y)>0.02&&fpBlocked(to,y)>=fpBlocked(up,y))return false;if(groundH(to)<-.3&&waterDist(to)<0)return false;fp.p.copy(to);}return true;};
const faceDir=(A,o=_d)=>o.copy(look()).applyAxisAngle(_up,A.face||0);
WPN.dir=(A=WPN.A)=>faceDir(A||{face:0},V());
/* a place on the blade, in the world */
WPN.tipAt=(out,y,left)=>{const W=WPN.W[heldItem()];if(!W)return null;y=y??W.tip;let g=null;if(fp.tp){const o=TOON.av&&TOON.av.held&&TOON.av.held.o;g=o&&(left?o.userData.g2:o.userData.g);if(!g)return null;g.updateWorldMatrix(true,false);return bentPt(y,g.userData.bend?g.userData.bend.value:0,out).applyMatrix4(g.matrixWorld);}
  const I=VM.it[heldItem()];g=I&&(left?I.g2:I.g);if(!g)return null;vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();g.updateWorldMatrix(true,false);bentPt(y,g.userData.bend?g.userData.bend.value:0,out).applyMatrix4(g.matrixWorld);const d=Math.max(.5,_a.copy(out).applyMatrix4(vmCam.matrixWorldInverse).z*-2.2);out.project(vmCam);out.z=.5;out.unproject(camera).sub(camera.position).normalize();return out.multiplyScalar(d).add(camera.position);};

/* ---- hitting ---- */
/* no blow through a wall, however near he stands behind it: is it open from the point p to E? (E.wall: a wall that is meant to be hit) */
const _o1=V(),_o2=V();
WPN.open=(p,E)=>{if(E.wall)return true;const q=E.pos(),y0=p.length()-R,y1=q.length()-R,a=_o1.copy(p).normalize(),b=_o2.copy(q).normalize(),m=a.angleTo(b)*R;/* from him backwards: the solid thing he stands in himself (an urn, a stone) doesn't count, nor what is lower than the blow */let own=true;for(let x=m;x>.25;x-=.15){const k=x/m,u=_p[12].copy(a).lerp(b,k).normalize(),y=Math.max(y0,y0+(y1-y0)*k)+.45;if(MZ.on?mazePen(u,.02,y)>0:fpBlocked(u,y)>.32){if(!own)return false;}else own=false;}return true;};
/* how far it is free that way, up to m metres: what starts in front of him doesn't start behind a wall */
WPN.upTo=(m,dir)=>{const a=_o1.copy(fp.p).normalize(),y=(fp.y||0)+.6;for(let x=.2;x<m;x+=.2)if(fpBlocked(_o2.copy(a).addScaledVector(dir,x/R).normalize(),y)>.32)return Math.max(.1,x-.3);return m;};
WPN.near=(p,r,fn)=>{for(const E of ENEMIES.slice()){const d=E.pos().distanceTo(p)-(E.r||.5);if(d<=r&&WPN.open(p,E))fn(E,d);}};
WPN.hurt=(E,o)=>{const p=o.p||E.pos().clone(),kb=o.kb||0,x={dmg:(o.dmg||1)*buffMul('dmg'),p,dir:o.dir||look().clone(),melee:o.id||heldItem()||'wpn',k:'wpn',kb:kb/3.4,spot:o.spot,wpn:{id:o.id,kb,up:o.up||0,stun:o.stun||0,brk:o.brk||1}};let r=null;try{r=ARMS.hit(x.melee,E,x);}catch(e){console.warn(e);}if(!r||!r.ko){const X=E.E||E.grp||E;if(X.dead||X.hp<=0){r=r&&typeof r==="object"?r:{};r.ko=1;}}WPN.push(E,x.dir,kb,o.up||0,o.stun||0,r);if(WPN.onAny)WPN.onAny(E,x,r);return r;};
/* nothing solid between him and there (long reaches, things thrown) */
WPN.clear=(q,pad=.5)=>{const a=fp.p.clone().normalize(),b=q.clone().normalize(),m=a.angleTo(b)*R,n=Math.ceil(m/.3),y0=(fp.y||0)+.95,y1=q.length()-R;for(let i=1;i<n;i++){if(m*(1-i/n)<pad)break;const p=a.clone().lerp(b,i/n).normalize();if(fpBlocked(p,y0+(y1-y0)*i/n)>0)return false;}return true;};
const hitOne=(A,E,h,yaw)=>{const W=A.W,ch=WPN.chest(_a),c=E.pos(),dir=_b.copy(c).sub(ch);dir.addScaledVector(_up,-dir.dot(_up));const dl=dir.length();if(dl>.05)dir.multiplyScalar(1/dl);else dir.copy(faceDir(A));const p=c.clone().addScaledVector(dir,-(E.r||.5)*.8);let spot=null;if(E.test){const f=ch.clone(),to=c.clone().addScaledVector(dir,.4);try{const q=E.test(f,to,.12);if(q){spot=q.spot;p.copy(q.p);}}catch(e){}}
  const sg=Math.sign(A.sw||1),o={id:A.id,p,spot,dmg:W.dmg*(h.dmg||1)*(A.kind==='heavy'?.55+.6*A.ch:1),dir:dir.clone(),kb:h.kb??2.5,up:h.up||0,stun:h.stun||0,brk:h.brk||W.brk||1};
  if(h.pull)o.dir.negate(),o.kb=h.pull*Math.min(1,Math.max(0,dl-.9));else if(h.side)o.dir.addScaledVector(_c.crossVectors(_up,dir),h.side*sg).normalize();
  if(W.mul)o.dmg*=W.mul(E,o,A)||1;const r=WPN.hurt(E,o);A.n++;A.last=E;if(W.onHit)W.onHit(E,o,r,A);
  /* what you see and hear of it */
  const big=(h.dmg||1)>1.3||A.kind==='heavy',ko=r&&r.ko,bl=r&&r.block,wt=W.weight||.5;A.stop=Math.max(A.stop,(h.stop??(.045+.035*wt)*WPN.feelOf(A.id).stop)+(big?.015:0)+(ko?.015:0));
  WPN.marks(E,p,{W,id:A.id,big,ko,bl,dir:o.dir,roll:A.roll,stun:h.stun||0,up:o.up||0});/* 13zx-weapons-d-feel: the table of what each kind of weapon does where it lands */
  if(fp){WPN.shake((big?1.1:.65)*(.6+.6*wt));}const k=ko?'ko':bl?'block':'hit';if(!(W.sound&&W.sound(k,A,big)))WPN.thud(k,W,big);if(!bl)WPN.matSnd(E,big);
  if((big||ko)&&Math.random()<(W.wordP??.35)&&W.words)WPN.word(p,W.words[Math.floor(Math.random()*W.words.length)],ko?'crit':'');return r;};
WPN.hitOne=hitOne;
const yawOf=(E,A)=>{const v=_b.copy(E.pos()).sub(_a),h=v.dot(_up);v.addScaledVector(_up,-h);const d=v.length();v.multiplyScalar(1/Math.max(d,1e-4));return[Math.atan2(_c.crossVectors(_fw,v).dot(_up),_fw.dot(v))/D,d,h];};
/* the same, seen along a stroke that's tilted up or down by A.el (looking up at a monster on the wall) */
const yawEl=(E,A)=>{const f=faceDir(A,_e),v=_b.copy(E.pos()).sub(_a),h=v.dot(_up);v.addScaledVector(_up,-h);const x=f.dot(v),s=_c.crossVectors(f,v).dot(_up),c=Math.cos(A.el),n=Math.sin(A.el),x2=x*c+h*n;return[(Math.atan2(s,x2)+(A.face||0))/D,Math.hypot(x2,s),h*c-x*n];};
/* how far a stroke tilts: where you look; in third person towards the one he goes for. Up to 65 degrees up, 40 down; small angles stay level */
const wantEl=A=>{const q=e=>Math.sign(e)*Math.max(0,Math.abs(e)-.16),E=A.tgt;if(fp.tp&&E&&ENEMIES.includes(E)){WPN.chest(_a);_up.copy(fp.p).normalize();const v=_b.copy(E.pos()).sub(_a),h=v.dot(_up),d=v.addScaledVector(_up,-h).length();return cl(q(Math.atan2(h,Math.max(.3,d))*(Math.abs(h)>(E.r||.5)?1:.5)),-.7,1.13);}return cl(fp.tp?q(fp.pitch):fp.pitch,-.7,1.13);};
const _w1=new Float32Array(N);
const askBoss=A=>{if(A.bossd||!fp)return;A.bossd=1;if(bossMelee(true)){A.stop=.07;WPN.shake(1.1);WPN.thud('hit',A.W,true);}};/* the Red Monster's eye: once a stroke, at arm's reach */
const sweep=(A,t0,t1)=>{const W=A.W;if(!A.at.hit)return;look();WPN.chest(_a);const fd=A.face/D;for(let hi=0;hi<A.at.hit.length;hi++){const h=A.at.hit[hi],a=Math.max(t0,h.on??h.t0),b=Math.min(t1,h.t1);if(b<a||t1<(h.on??h.t0)||t0>h.t1)continue;
    askBoss(A);
    const cx=fp.tp&&TOON.av.wp&&TOON.av.wp.cx||VM.cx;if(cx)carryV(W,cx,_car);poseAt(W,A.at,a,A.from,_car,_w1,A);const y0=-_w1[F.f]+_w1[F.trn],la=-_w1[F.Lf]+_w1[F.trn];poseAt(W,A.at,b,A.from,_car,_w1,A);const y1=-_w1[F.f]+_w1[F.trn],lb=-_w1[F.Lf]+_w1[F.trn];A.sw=y1-y0||A.sw;const eb=_w1[F.e];A.roll=Math.atan2(_w1[F.e]-A.e0||0,-(y1-y0)||.01);A.e0=eb;/* a blow from above (or from below) isn't there before the blade is: it waits for it, at the latest until the end of its window */if(b<h.t1-1e-3&&!h.all&&!h.L){poseAt(W,A.at,h.t1,A.from,_car,_w1,A);const e1=_w1[F.e];if(eb>Math.max(38,e1+25)||eb<Math.min(-38,e1-25))continue;}
    const L=h.rev?[[y0+180,y1+180]]:h.L?[[la,lb]]:h.both?[[y0,y1],[la,lb]]:[[y0,y1]],reach=W.reach*ARMS.reach(W.id)*(h.reach||1)*(1+.16*Math.max(0,Math.sin(A.el)))/* arms stretched up */,best=new Map();
    for(const E of ENEMIES.slice()){const key=(E.grp||E);const n=A.hs.get(h.each||h.every?key:key)||0;const id=h.each?hi+1:1;if(h.every){const lt=A['l'+hi]||(A['l'+hi]=new Map());if((lt.get(key)??-9)>A.t-h.every)continue;}else if(n&id&&!h.each||h.each&&(n>>hi&1))continue;
      const r=E.r||.5;let ok=false,ye,d,ht;for(let tl=0;tl<2&&!ok;tl++){if(tl&&!(Math.abs(A.el)>.1))break;[ye,d,ht]=tl?yawEl(E,A):yawOf(E,A);if(Math.abs(ht)>r+(tl?.75:1.15)+(h.high||0)||d-r>reach||d-r>2.7&&!WPN.clear(E.pos())||!WPN.open(_a,E))continue;const wd=Math.max(h.arc||12,Math.atan2(r+.3,Math.max(.25,d))/D);ok=!!h.all||d<.45;if(!ok)for(const[p,q]of L){const lo=Math.min(p,q)-wd+fd,hi2=Math.max(p,q)+wd+fd;const y=ye+360*Math.ceil((lo-ye)/360);if(y<=hi2){ok=true;break;}}}if(!ok)continue;
      if(E.grp){const s=Math.abs(wrap(ye-fd))+d*8+Math.abs(ht)*9,q=best.get(key);if(!q||s<q[1])best.set(key,[E,s]);}else best.set(key,[E,0]);}
    for(const[key,[E]]of best){if(h.max&&A.n>=h.max)break;if(h.every)A['l'+hi].set(key,A.t);else A.hs.set(key,(A.hs.get(key)||0)|(h.each?1<<hi:1));hitOne(A,E,h);if(!fp||!WPN.A)return;look();WPN.chest(_a);}
    /* a wall in the way: sparks, and it stops */
    if(!A.wall&&!A.n&&b>=h.t1-1e-3&&!h.all&&!A.at.air){const f=faceDir(A),yy=(fp.y||0)+.9;for(const d of[.6,.95]){const p=_e.copy(fp.p).normalize().addScaledVector(f,reach*d/R).normalize();if(fpBlocked(p,yy)>0){const q=p.clone().multiplyScalar(R+yy).addScaledVector(f,-.12);A.wall=1;A.stop=.05;WPN.bits('streak',q,9,{c:'#ffd98a',spd:5.5,size:.15,dir:f.clone().negate()});WPN.shake(.5);if(!(W.sound&&W.sound('wall',A)))WPN.thud('wall',W);break;}}}}};

/* ---- what pushes the enemies there are ---- */
const PU=[];
/* the ground in front of him takes a blow: dust, chips, a thud. m metres ahead, k how hard */
WPN.ground=(m,k=1)=>{if(!fp||airH()>.35)return null;const A=WPN.A,f=faceDir(A||{face:0},_e);m=WPN.upTo(m,f);const p=fp.p.clone().normalize().addScaledVector(f,m/R).normalize();if(waterDist(p)<0)return null;p.multiplyScalar(R+Math.max(groundH(p),fp.y??0)+.05);WPN.bits('puff',p,3+Math.round(4*k),{spd:1.6*k+.6,size:.13+.10*k,up:.5});WPN.bits('chip',p,Math.round(5*k),{spd:2,up:2.6,size:.045+.02*k,c:'#8c7458'});WPN.shake(.5+.6*k,0);WPN.snd('impact-medium-soft',{g:.3+.2*k,rate:.95-.2*k});return p;};
WPN.push=(E,dir,ms,up,stun,r)=>{if(r&&r.ko)return;const X=E.E||E.grp||E,own=E.push;if(own){own.call(E,dir,ms,up,stun);return;}if(X&&X.K&&X.kb&&X.kb.s!=null){/* Lumbra (13oa) */X.kb.s=X.K.heavy?0:ms*1.15;if(stun&&!X.K.heavy)X.frz=Math.max(X.frz||0,stun);return;}
  if(X&&X.kv){/* War Zone (13f2): its own push; a stun is a stagger *//* hit while he draws back: it takes him longer, a second blow breaks it off (once in 3 s) */if(!(stun>.25)&&X.st==='wind'&&X.hp>0&&!X.dead&&X.role!=='cap'&&X.role!=='fat'&&typeof wzGo==='function'){if(WPN.t-(X.wbT??-9)>1.5)X.wbN=0;X.wbT=WPN.t;if(++X.wbN>1&&WPN.t-(X.wbB??-9)>3){X.wbB=WPN.t;X.wind=0;wzGo(X,'stag',.6);}else X.t=Math.max(0,X.t-.25);}if(stun>.25&&X.hp>0&&!X.dead&&X.st!=='drop'&&X.st!=='bub'&&typeof wzGo==='function'&&X.role)wzGo(X,'stag',stun*(X.role==='cap'||X.role==='fat'?.5:1));return;}
  if(X&&X.part){/* the purple monsters (13h) */const big=(X.sc||1)>1.4;X.wst=Math.max(X.wst||0,(stun||0)*(big?.5:1)+.12);PU.push({E:X,d:dir.clone(),v:ms*(big?.45:1),k:'mz',t:0});if(up>1)X.wup=Math.max(X.wup||0,up);}};
const pushTick=dt=>{for(let i=PU.length-1;i>=0;i--){const p=PU[i];p.t+=dt;p.v*=Math.pow(.012,dt);if(p.v<.25||p.E.dead||!MZ.on){PU.splice(i,1);continue;}const d=p.d.clone().addScaledVector(p.E.p,-p.d.dot(p.E.p));if(d.lengthSq()>1e-6&&!mzStep(p.E,p.v*dt,d.normalize()))p.v*=.3;}};
/* a stunned monster stands and wobbles: the Maze doesn't move it meanwhile */
{const m0=mazeTick;mazeTick=function(dt){let L=null;if(MZ.mons)for(let i=MZ.mons.length-1;i>=0;i--){const E=MZ.mons[i];if(E.wst>0&&!E.dead&&E.mdl&&E.mode!=='wall'&&E.mode!=='drop'){E.wst-=dt;if(E.wst<=0){E.atkT=Math.max(E.atkT||0,performance.now()/1000+.25);continue;}(L=L||[]).push(E);MZ.mons.splice(i,1);}}try{return m0(dt);}finally{if(L)for(const E of L){MZ.mons.push(E);if(E.mode==='attack'||E.mode==='sting'||E.mode==='jump')E.mode='chase';E.sp=0;try{mzPlay(E,'Idle',{ts:.25});mzPose(E,dt);}catch(e){}}}};}
/* steel doesn't make a soldier wet, and a heavy weapon breaks a shield sooner */
if(window.wzHit){const h0=window.wzHit;window.wzHit=function(E,o){if(!o.wpn)return h0(E,o);const w=E.wet||0,b=o.wpn.brk||1;E.wet=-9;if(b>1&&E.gd>0)E.gd-=o.dmg*(b-1);const r=h0(E,o);E.wet=w;return r;};}

/* ---- sounds and the view ---- */
/* the same sound again at once (three kunais, a row of fists) gets quieter each time, so many together are no louder than one good blow. LVL evens the loud recordings out: python3 tools/weapons/loud.py */const SND={},LVL={'whoosh-medium-hard':.6,'bol-boom1':.24,'ck-clink':.62,'lum-ignite':.65,'lum-hiss':.6,'cinematic-slam-massive':3.2,'wp-whip1':.7,'wp-whip2':.7};WPN.snd=(n,o={})=>{const t=WPN.t+(o.at||0),q=SND[n]||(SND[n]={t:-9,k:0});q.k=t-q.t<.09&&t>=q.t?q.k+1:0;q.t=t;if(q.k>4)return;const g=(o.g??1)*(LVL[n]||1)*Math.pow(.45,q.k);if(WPN.sndLog)WPN.sndLog(n,g,o);try{sample(n,{...o,g});}catch(e){}};const rr=(a,b)=>a+Math.random()*(b-a);
WPN.whoosh=(W,h)=>{const w=W.weight??.5;WPN.snd(w>.7?'whoosh-medium-hard':'whoosh-fast-soft',{rate:(w>.7?1.25-.35*w:1.55-.6*w)*rr(.94,1.07),g:.34+.24*w});if(W.steel!==0&&w<.75)WPN.snd('swish-hard',{rate:1.45-.45*w,g:.16});};
WPN.thud=(k,W,big)=>{const w=W.weight??.5;if(k==='block'){WPN.snd('kn-impact-metal-medium-003',{g:.42,rate:.85*rr(.95,1.05)});WPN.snd('mechanical-lock-heavy',{g:.30,rate:1.7});return;}if(k==='wall'){WPN.snd('kn-impact-metal-light-000',{g:.45,rate:.95*rr(.9,1.1)});WPN.snd('impact-light-soft',{g:.4,rate:1.2});return;}
  WPN.snd('impact-deep-hard',{g:(big?.42:.27)+.12*w,rate:(1.75-.7*w)*rr(.94,1.06)});if(W.steel!==0)WPN.snd('ck-chop',{g:big?.5:.38,rate:(1.35-.45*w)*rr(.92,1.08)});else WPN.snd('impact-medium-soft',{g:.4,rate:1.1*rr(.9,1.1)});if(k==='ko'||big)WPN.snd('impact-heavy-soft',{g:.42,rate:rr(.95,1.1),at:.012});};
const KK={t:9,k:0,x:0,y:0};WPN.shake=(k,x)=>{KK.t=0;KK.k=k;KK.x=x??-Math.sign(WPN.A&&WPN.A.sw||1);KK.y=WPN.A?Math.sin(WPN.A.roll||0):0;};
{const v0=vitKick;vitKick=function(cam){v0(cam);if(KK.t>.45||!fp||SET.shake===false)return;const e=Math.exp(-KK.t*12)*KK.k*(fp.tp?.38:1);cam.rotateZ(.026*e*KK.x*Math.sin(KK.t*42+.6));cam.rotateY(.016*e*KK.x*Math.cos(KK.t*36));cam.rotateX(.016*e*(KK.y||.4)*Math.cos(KK.t*40));};}

/* ---- comic words ---- */
const WD=[];WPN.word=(p,s,c='')=>{let w=WD.find(w=>!w.on);if(!w){if(WD.length>=8)w=WD.reduce((a,b)=>a.t>b.t?a:b);else{w={e:document.createElement('b'),p:V()};w.e.className='wzW';w.e.setAttribute('aria-hidden','true');document.body.appendChild(w.e);WD.push(w);}}w.on=1;w.t=0;w.p.copy(p);w.e.textContent=s;w.e.className='wzW '+c;w.a=rr(-9,9);};
const wordTick=dt=>{for(const w of WD){if(!w.on)continue;w.t+=dt;if(w.t>.95||!fp){w.on=0;w.e.style.display='none';continue;}_a.copy(w.p).addScaledVector(_b.copy(w.p).normalize(),.35+w.t*.6).project(camera);if(_a.z>1||Math.abs(_a.x)>1.1){w.e.style.display='none';continue;}const k=w.t<.1?w.t/.1*1.3:w.t<.2?1.3-(w.t-.1)*3:w.t>.75?1-(w.t-.75)/.2:1;w.e.style.display='block';w.e.style.transform=`translate(${((_a.x+1)/2*innerWidth).toFixed(1)}px,${((1-_a.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-50%) rotate(${w.a.toFixed(1)}deg) scale(${Math.max(0,k).toFixed(3)})`;}};

/* ---- bits: flat inked shapes that fly and turn to you: stars, sparks, chips, puffs, the cut itself, the burst of a hit ---- one draw a shape */
const BN=48,BI={},INKC=[.09,.07,.06];
const shape=(P,ink,k)=>{/* a flat outline with its ink round it; the middle takes the piece's colour */const pos=[],col=[],ix=[],n=P.length;const ring=(s,c,z)=>{const b=pos.length/3;pos.push(0,0,z);col.push(...c);for(const[x,y]of P){const l=Math.hypot(x,y)||1;pos.push(x+x/l*s,y+y/l*s,z);col.push(...c);}for(let i=0;i<n;i++)ix.push(b,b+1+i,b+1+(i+1)%n);};ring(ink,INKC,0);ring(0,[1,1,1],.004);if(k){for(let i=0;i<P.length;i++);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);return g;};
const starP=(n,a,b,j=0)=>[...Array(n*2)].map((_,i)=>{const r=(i%2?b:a)*(1+j*Math.sin(i*7.3)),q=i/(n*2)*6.2832+Math.PI/2;return[Math.cos(q)*r,Math.sin(q)*r];});
const BS={star:()=>shape(starP(5,1,.46),.22),streak:()=>shape([[1.6,0],[.2,.16],[-1,0],[.2,-.16]],.13),chip:()=>shape([[.9,.1],[.2,.7],[-.8,.4],[-.6,-.5],[.3,-.7]],.2),puff:()=>shape([...Array(16)].map((_,i)=>{const a=i/16*6.2832,r=1+.13*Math.sin(a*5);return[Math.cos(a)*r,Math.sin(a)*r];}),.12),cut:()=>shape([[1,0],[.55,.045],[0,.075],[-.55,.045],[-1,0],[-.55,-.045],[0,-.075],[.55,-.045]],.035),pow:()=>shape(starP(9,1,.50,.16),.07)};
const bim=k=>{if(BI[k])return BI[k];const m=new THREE.InstancedMesh(BS[k](),MAT.b||(MAT.b=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false,fog:false})),BN);m.frustumCulled=false;m.raycast=()=>{};m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.setColorAt(0,_tc.set('#fff'));m.renderOrder=6;m.userData.noHz=1;scene.add(m);return BI[k]={m,L:[...Array(BN)].map(()=>({on:0,p:V(),v:V(),c:new THREE.Color(),s:.1,r:0,w:0,t:0,T:1,g:0})),n:0,live:0};};
WPN.bits=(k,p,n=1,o={})=>{const B=bim(k);if(B.m.parent!==scene)scene.add(B.m);const up=_d.copy(p).normalize();for(let i=0;i<n;i++){const b=B.L[B.n++%BN];b.on=1;b.t=0;b.k=k;b.p.copy(p);const sp=o.spd||0;b.v.set(rr(-1,1),rr(-1,1),rr(-1,1)).normalize().multiplyScalar(sp*rr(.5,1.1));if(o.dir)b.v.addScaledVector(o.dir,sp*.7);if(o.up)b.v.addScaledVector(up,o.up*rr(.6,1.1));b.c.set(o.c||(k==='star'?'#ffd23e':k==='puff'?'#efe6d6':'#ffffff'));b.s=(o.size||.12)*rr(.8,1.2);b.r=o.roll??rr(-3,3);b.w=k==='star'?rr(-9,9):0;b.T=(o.life||(k==='pow'?.15:k==='cut'?.17:k==='streak'?.26:k==='puff'?.5:.6))*rr(.85,1.15);b.g=o.g??(k==='star'||k==='chip'?9:0);b.o=o;}B.live=1;};
const _bm=new THREE.Matrix4(),_bq=Q(),_bs=V(),_rx=V(),_ry=V();
const bitTick=dt=>{for(const k in BI){const B=BI[k];if(!B.live)continue;let n=0;_bq.copy(camera.quaternion);_rx.set(1,0,0).applyQuaternion(_bq);_ry.set(0,1,0).applyQuaternion(_bq);for(const b of B.L){if(!b.on)continue;b.t+=dt;if(b.t>=b.T){b.on=0;continue;}const u=b.t/b.T;if(b.g)b.v.addScaledVector(_d.copy(b.p).normalize(),-b.g*dt);if(k==='puff'||k==='streak')b.v.multiplyScalar(Math.pow(.03,dt));b.p.addScaledVector(b.v,dt);let s=b.s,sx=1,sy=1,r=b.r+b.w*b.t;
      if(k==='pow'){s*=u<.35?.5+u/.35*.6:1.1-.25*(u-.35);if(u>.6)sy=sx=1-(u-.6)/.4*.9;}else if(k==='cut'){sx=u<.3?.35+u/.3*.75:1.1;sy=u<.3?1:Math.max(.02,1-(u-.3)/.7);}else if(k==='streak'){r=Math.atan2(b.v.dot(_ry),b.v.dot(_rx));s*=1-u*u;sx=1+b.v.length()*.12;}else if(k==='puff')s*=(.5+.9*Math.sqrt(u))*(u>.55?1-(u-.55)/.45:1);else s*=u>.7?1-(u-.7)/.3:1;
      _hq[2].setFromAxisAngle(_h[0].set(0,0,1),r).premultiply(_bq);_bm.compose(b.p,_hq[2],_bs.set(s*sx,s*sy,s));if(k==='pow'||k==='cut'){/* in front of what was hit */_h[1].copy(camera.position).sub(b.p).normalize().multiplyScalar(.45).add(b.p);_bm.setPosition(_h[1]);}B.m.setMatrixAt(n,_bm);B.m.setColorAt(n++,b.c);}
    B.m.count=n;B.m.visible=n>0;B.m.instanceMatrix.needsUpdate=true;if(B.m.instanceColor)B.m.instanceColor.needsUpdate=true;if(!n)B.live=0;}};

/* ================= every frame ================= */
const _lp=V();
const tick=dt=>{WPN.t+=dt;KK.t+=dt;WPN.idleT+=dt;WPN.next=Math.max(0,WPN.next-dt);if(fp){VM.sp=(VM.sp||0)*.8+.2*_lp.distanceTo(fp.p)*R/Math.max(dt,.004);_lp.copy(fp.p);if(fp.y==null||airH()<.05)WPN.airN=0;}
  const id=fp&&!fp.inRocket&&!flight?heldItemTP():null,W=id&&WPN.W[id];let A=WPN.A;if(A&&(A.id!==id||!can()&&!A.at.air)){WPN.A=null;A=null;WPN.next=0;}
  if(A){A.el+=(wantEl(A)-A.el)*Math.min(1,dt*18);let left=dt;if(A.stop>0){const s=Math.min(A.stop,left);A.stop-=s;left-=s;}
    if(left>0){const t0=A.t,at=A.at,sp=(W.speed?W.speed(A):1)*ARMS.spd(W,A);A.t+=left*sp;const h0=at.hit&&at.hit[0];
      if(A.kind==='charge'){const hv=W.heavy,mn=hv.charge||.35,mx=hv.max||1;WPN.hold+=left;const c=cl((WPN.hold-.12)/mx,0,1);if(A.ch<1&&c>=1){WPN.shake(.3);WPN.snd('impact-light-hard',{g:.6,rate:1.2});const p=WPN.tipAt(_a);if(p)WPN.bits('star',p.clone(),4,{spd:1.6,up:1,size:.08});}A.ch=c;if(!A.snd&&c>.12){A.snd=1;if(!(W.sound&&W.sound('charge',A)))WPN.snd('reverse-whoosh-short-soft',{g:.4,rate:.8});}
        if(hv.whileCharge)hv.whileCharge(A,left);if(!SWH.on||mousePanel()){if(WPN.hold>=mn)WPN.start('heavy',{ch:c,face:A.face});else go(W);}else if(WPN.hold>6)WPN.start('heavy',{ch:1});}
      else{
        if(h0&&t0<h0.t0-.02&&A.t>=h0.t0-.02&&!A.w0){A.w0=1;if(!(W.sound&&W.sound('whoosh',A)))WPN.whoosh(W,h0);}
        if(at.step&&h0){const e=h0.t0+.02,k0=EZ.io(cl(t0/e,0,1)),k1=EZ.io(cl(A.t/e,0,1));if(k1>k0){let m=at.step*(k1-k0);/* never into who he's hitting */look();WPN.chest(_a);const f=faceDir(A,_e);for(const E of ENEMIES){const[y,d]=yawOf(E,A);if(Math.abs(wrap(y-A.face/D))<40&&d-(E.r||.5)<.55){m=0;break;}}if(m>0)WPN.step(m,f);}}
        if(at.move){const[a,b,m]=at.move,k0=EZ.io(cl((t0-a)/(b-a),0,1)),k1=EZ.io(cl((A.t-a)/(b-a),0,1));if(k1>k0){let q=m*(k1-k0);/* he doesn't run past somebody close before the blow has begun */if(h0&&m>0&&!A.n&&A.t<(h0.on??h0.t0)){look();WPN.chest(_a);for(const E of ENEMIES){if(E.nof)continue;const[y,d,h]=yawOf(E,A);if(Math.abs(wrap(y-A.face/D))<40&&Math.abs(h)<(E.r||.5)+1.15&&d-(E.r||.5)<.45){q=0;break;}}}if(q)WPN.step(q,faceDir(A,_e));}}
        if(at.at)for(;A.ei<at.at.length&&A.t>=at.at[A.ei][0];){if(!at.hit&&at.at[A.ei][0]>.08)askBoss(A);at.at[A.ei++][1](A);}
        if(W.chargeAt&&t0<W.chargeAt&&A.t>=W.chargeAt&&SWH.on&&W.heavy&&/^c\d/.test(A.kind)&&can()&&airH()<.12){/* slow ones: still held when it's drawn back = it stays up there and gathers strength */WPN.hold=.12;WPN.start('charge');return;}
        if(WPN.A===A)sweep(A,t0,A.t);
        if(WPN.A===A){/* a jump or running off cuts the rest short */const c=at.cancel??at.tEnd*.7,air=airH()>.12;if(at.air&&!air&&A.t>.05&&at.land&&!A.ld){A.ld=1;at.land(A);if(WPN.A!==A)return;}
          if(A.t>=c){if(WPN.next>0){go(W);}else if(SWH.on&&W.heavy&&A.kind!=='heavy'&&!air&&can()&&A.hold0!==false){WPN.hold=.12;WPN.start('charge');}else if(A.t>=at.tEnd||air&&!at.air)WPN.end();}}}}}
  if(W&&W.tick)W.tick(dt,WPN.A);pushTick(dt);wordTick(dt);bitTick(dt);for(const f of WPN.L)f(dt);
  const fpv=W&&!fp.tp&&!fp.dive&&!fp.hs&&!fp.roll&&!fp.sit&&!scope&&!camBlendOn()&&!wgShown()&&!VIT.use;WPN.fpTick(dt,fpv?id:null);};
{const s0=spearUpdate;spearUpdate=function(dt){try{tick(dt);}catch(e){if(!WPN.err){WPN.err=e;console.error(e);}}return s0(dt);};}

/* ================= in the bag, on the bench ================= */
/* damage to one enemy of the held (full), the running and the jumping stroke, measured (tools/weapons/dummy.js WPLAY): for the crafting menu, so you know they're there */
const ALSO={ksword:[8.1,4.5,4.5],daggers:[6.5,2.1,1.4],claymore:[12.3,6.2,6.7],flamberge:[10.9,6.8,6.5],estoc:[11.4,3.8,3],katana:[7.7,3.6,3.8],nodachi:[12.7,7.6,7.8],oniblade:[8.3,2.9,3.7],daisho:[10.1,3.5,3.5],scythe:[23.5,8.4,8.8],poleaxe:[19.9,7.4,7.1],mace:[10.2,5.1,5.1],bhammer:[29.3,16.1,22.7],gloves:[7.4,3.6,3],knuckles:[16.4,5.3,5.3],cbat:[11,3.6,4.5],pencil:[5.9,2.5,3.4],nunchucks:[8.2,1.8,2.9],mangual:[17,9.6,15],whip:[6,6,6],taser:[15.6,3,5.6],kunai:[11.9,3.1,3.9],shuriken:[8.1,4,1.6]};
WPN.add=(id,W)=>{const nw=!WPN.W[id];W.id=id;WPN.W[id]=W;if(!nw)return W;WPN.ids=Object.keys(WPN.W);ICON[id]=`<img class="icf" src="${ASSET.uri('ic_'+id)}" alt="" draggable="false">`;if(!INV.find(x=>x[0]===id))INV.push([id,W.n]);HOT_ORDER.push(id);HOT_TOOLS.add(id);profile.res[id]=profile.res[id]||0;RESN[id]=W.n.toLowerCase();ITEM_WORTH[id]=W.worth||200;
  if(W.need)RECIPES.push({id,name:W.n,need:W.need,one:W.many?0:1,quick:1,sec:'weapons',from:W.from,n:W.many});CRAFT_STAT[id]=()=>{const w=WPN.W[id],n=x=>+x.toFixed(1);return w.stats?w.stats():[n(w.dmg)+' damage',n(w.rate)+' a second',n(w.reach)+' m reach',...(ALSO[id]||[]).map((q,i)=>q?['Held ','Running ','Jumping '][i]+q:'').filter(Boolean)];};return W;};
CRAFT_SECS.splice(1,0,['weapons','Weapons','#ff8f6b','<path d="M23.500 4.500 12 16M23.500 4.500l-1 5L11.500 20 8 16.500 18.500 5.500Z"/><path d="m6.500 13.500 8 8M8.500 19.500 4.500 23.500" fill="none"/>']);
{const l0=craftLocked;craftLocked=function(c){return c.sec==='weapons'&&c.from&&!been(c.from)||l0(c);};const t0=craftSkillTxt;craftSkillTxt=function(c){return c.sec==='weapons'&&c.from?'Land on '+(c.from==='sparta'?'the War Zone':'the Maze')+' first':t0(c);};}
/* the ready-made tab bar gets its button too (12v4 draws it before this file) */
/* the section in the order you can get them: open ones first, then by what they're worth (a batch as a whole) */
{const s0=craftSections,v=c=>{const W=WPN.W[c.id];return(c.from?c.from==='sparta'?1e5:2e5:0)+W.worth*(W.many||1);};craftSections=function(L){const l=L.filter(c=>c.sec==='weapons').sort((a,b)=>v(a)-v(b));return s0(L.filter(c=>c.sec!=='weapons').concat(l));};}
{const d=$('craftTabs');if(d&&!d.querySelector('[data-s="weapons"]')){const[id,n,col,art]=CRAFT_SECS[1],b=document.createElement('button');b.dataset.s=id;b.title=n;b.setAttribute('aria-label',n);b.style.setProperty('--c',col);b.innerHTML=secSvg(art);d.insertBefore(b,d.children[2]||null);}}
}
