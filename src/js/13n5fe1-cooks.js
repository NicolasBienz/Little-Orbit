/* ---------- the restaurant's cooks at work (13n5fe1) ----------
   What a cook of the staff does at the station while his dish is made (job 'cook', step 0), told by how far it is (u 0..1): ACT[station] = [until, pose, what lies there].
     counter  a carrot or tomato cut slice by slice on the board, then stirred in a bowl of the dish's colour · oven  stirs the steaming pot, shakes the pan over the flame, a look into the lit oven; what is baked is rolled out first and goes in · micro  door, light, waits with an eye on it, takes it out
     fetch    a plate that stands ready (r:...) stays as it was
   Things come from the player's own kitchen (KT, kcVeg, 12v8b), one set a station: CKP.get(c) → {g, show(name, k)}; they stand on the worktop straight before him. Only within 22 m, and only while somebody cooks there; the station's own flame, door and light by its kit (12v7). Poses ck*: 13n5a2's, lifted to the height of the player's worktops (.80 m).
   Test: tools/restaurant/lot/tables.py '!cond' */
var CKP={};
{
const cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},NEAR=22,SC=1.18;
/* ================= poses ================= */
const lift=(f,o={})=>(T,a,u,N,Y)=>{f(T,a,u,N,Y);const h=.80/(N.sc||1)-.505-Y*.4;for(const i of[8,20]){T[i+1]+=h;T[i+2]+=o.z??.06;}T[33]+=.04;T[35]-=.04;T[45]+=.12;};
POSE.ckchop=lift(POSE.chop);POSE.ckstir=lift(POSE.stir);POSE.cksalt=lift(POSE.cook);POSE.ckflip=lift(POSE.flip,{z:.10});POSE.ckput=lift(POSE.put,{z:.08});
/* both hands on the pin, to and fro */
POSE.ckroll=(T,a,u,N,Y)=>{const w=Math.sin(a*4.2),h=.80/(N.sc||1)+.07;for(const s of[-1,1])hnd(T,s,.135,h+Y*0,.30+.055*w,[-.25,-.12,1],PDN,.75,.5);body(T,-.02,.20+.05*w,0,0,.12,0,0,-.04);headT(T,.03*Math.sin(a*.7),.20,0);T[45]=-.4;T[46]=.25;mth(T,PPM.smile);};
/* bent down to the oven's window */
POSE.ckpeek=(T,a,u,N,Y)=>{const k=pS(0,.35,u);for(const s of[-1,1])hnd(T,s,.10,pM(.58,.40,k)+Y,pM(.14,.13,k),[-.35,-.75,.5],[-.4,.1,-1],.35,.5);feet(T,.09,.03,.09,-.03,.25);body(T,-.10*k,.44*k,0,0,.12*k,0,0,-.10*k);headT(T,.14*Math.sin(a*.9)*k,-.16*k,.06);T[44]=.3*Math.sin(a*1.3);mth(T,PPM.o,.6);brow(T,.55*k,0);};
/* fingers on the worktop, one eye on the light inside */
POSE.ckwait=(T,a,u,N,Y)=>{const h=.80/(N.sc||1)+.045,r=Math.abs(Math.sin(a*11))*(Math.sin(a*1.1)>-.2?1:0);hnd(T,1,.16,h+.010*r,.24,[-.2,-.25-.1*r,1],PDN,.35+.25*r,.5);hnd(T,-1,.155,.565+Y,.03,[-.6,-.5,.3],[-.4,.2,-1],.35,.7);body(T,-.012,.07,.03*Math.sin(a*.6),.05,.06);headT(T,.12*Math.sin(a*.5),.10,.08);T[44]=.2*Math.sin(a*.8);mth(T,PPM.smile);};
/* ================= the things ================= */
const BAKED=new Set(['f_pizza','f_lasagna','f_applepie','f_roast','f_carrotcake','f_empanadas']);
const tone=id=>{const n=PLATES[id]&&PLATES[id].need||{};return n.fchoc?[0x7a4326,0xa86a44]:n.fpumpkin?[0xf0923a,0xffc070]:n.ftomato?[0xd8361f,0xf0684a]:n.flettuce?[0x7cc04a,0xb4e07a]:n.fegg||n.fcheese||n.fbutter?[0xf6c84a,0xffe79a]:[0xe8b45a,0xf7d58a];};
let steamG=null,steamM=null;
CKP.get=c=>{const L=RSL.ckp||(RSL.ckp=new Map());let S=L.get(c.key);if(S&&S.o===c.o)return S;if(S){S.g.removeFromParent();}const K=Object.create(Cook.prototype);K.own=[];const g=new THREE.Group();S={o:c.o,g,K,P:{},st:c.st};const at=(n,o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);o.visible=false;o.traverse(q=>{q.raycast=()=>{};});g.add(o);S.P[n]=o;return o;};
  if(c.st==='counter'){at('board',KT.board(K),.02,0,.03);for(const[n,v]of[['car',kcCarrot(K)],['tom',kcTomato()]]){at(n,v,.0,.022,.03,.12);v.userData.S.forEach(s=>{s.x0=s.g.position.x;});}const b=at('bowl',KT.bowlB(K),-.01,0,.03);S.fill=K.fill(0xf6c84a);S.fill.userData.set(.070,.098);b.add(S.fill);}
  else if(c.st==='oven'){const p=at('pot',KT.pot(K),0,.032,.0);S.fill=K.fill(0xe8b45a);S.fill.userData.set(.080,.100);p.add(S.fill);at('pan',KT.pan(K),0,.032,0,-.1);/* on the hob's grate, not through it */at('board',KT.board(K),.0,.034,.06);at('pin',KT.pin(K),.0,.074,.06);const d=at('dough',K.make('rdough',q=>{q.add(kcLathe([[0,0],[.100,0],[.106,.006],[.098,.013],[0,.015]],30),0xf6e2b4);}),0,.056,.06);d.userData.dough=1;}
  /* steam: five puffs, shared by all */steamG=steamG||new THREE.IcosahedronGeometry(1,1);steamM=steamM||new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false});if(c.st!=='micro'){S.puff=[0,1,2,3,4].map(i=>{const m=new THREE.Mesh(steamG,steamM);m.raycast=()=>{};m.visible=false;g.add(m);return m;});}
  RSL.root.add(g);L.set(c.key,S);return S;};
const _l=new THREE.Vector3(),_m=new THREE.Vector3(),_qq=new THREE.Quaternion(),_Y=new THREE.Vector3(0,1,0);
/* straight before him, on the top; his side is the front */
function place(S,c){const o=c.o;o.updateWorldMatrix(true,false);_l.copy(c.p);o.worldToLocal(_l);const w=S.st==='oven'?.12:.22,back=_l.z<0,r=state.items[c.key],top=S.st==='micro'?.80:(r&&styTopOf(r))||KC_H;/* on the oven the pot stands on its hob */S.hob=S.st==='oven'&&!back;_m.set(S.hob?-.105:Math.max(-w,Math.min(w,_l.x)),top,.02);S.lx=_m.x;S.g.position.copy(o.localToWorld(_m));o.getWorldQuaternion(S.g.quaternion);if(back)S.g.quaternion.multiply(_qq.setFromAxisAngle(_Y,Math.PI));S.g.scale.setScalar(SC);S.placed=c.p;}
const show=(S,...n)=>{for(const k in S.P)S.P[k].visible=n.includes(k);};
const puffs=(S,on,t,x,y,z)=>{if(S.puff)S.puff.forEach((m,i)=>{const q=(t*.55+i*.2)%1;m.visible=on;if(!on)return;m.position.set(x+.03*Math.sin(i*2.4+t),y+.24*q,z+.025*Math.cos(i*1.9+t*.8));m.scale.setScalar(.008+.026*Math.sin(q*Math.PI));});};
/* ================= every frame, after the people have moved ================= */
const kitOf=c=>c.o&&c.o.userData.kit&&c.o.userData.kit.t;
function off(S){if(!S.on)return;S.on=0;show(S);if(S.puff)for(const m of S.puff)m.visible=false;S.g.visible=false;const t=S.kt;if(t){t.fire0=0;t.light=0;t.door=0;S.kt=null;}}
const say=(S,n,p,g,r,every,t)=>{if(t<(S.nx||0))return;S.nx=t+every;RSL.snd(n,p,g,r);};
CKP.tick=(V,dt,t)=>{const busy=CKP.b||(CKP.b=new Set());busy.clear();const cam=camera.position;
  for(const N of V.staff){const j=N.J,c=j&&j.k==='cook'&&!j.step&&j.stn,cm=N.cmd;if(!c||c.cold||!cm||cm.wait==null||cm.go||j.rd||!ACT[c.st])continue;if(N.J!==N.ckJ){N.ckJ=N.J;N.ckT=0;N.ckS=j.secs;}N.ckT+=dt;const u=cl(N.ckT/Math.max(.5,N.ckS));if(N.p.distanceToSquared(cam)>NEAR*NEAR){cm.pose='cook';continue;}if(c.act){c.act(N,cm,u,t,j,c,dt);continue;}
    const S=CKP.get(c);busy.add(S);if(!S.on){S.on=1;S.g.visible=true;S.id=null;}if(S.placed!==c.p)place(S,c);if(S.id!==j.d.id){S.id=j.d.id;S.v0=null;if(S.fill){const[a,b]=tone(S.id);dye(S.fill,a,b);}}/* plates of the owner's batch stand right there: he seasons those, nothing is put into them */if(t>(S.nf||0)){S.nf=t+.4;const F=stkOf(state.items[c.key]);S.full=!!(F&&F.p&&stkN(F)&&Math.abs(F.p[0]-S.lx)<.36);}if(S.full&&c.st!=='micro'){show(S);puffs(S,false,t);cm.pose=u%.4<.28?'cksalt':'ckput';S.kt=kitOf(c)||null;say(S,'ck-clink',S.g.position,.06,1.1,2.3,t);continue;}ACT[c.st](S,N,cm,u,t,j,c);}
  if(RSL.ckp)for(const S of RSL.ckp.values())if(S.on&&!busy.has(S))off(S);};
/* the bowl's two colours */
const _a=new THREE.Color(),_b=new THREE.Color(),_c=new THREE.Color();
function dye(m,a,b){const C=m.geometry.attributes.color,P=m.geometry.attributes.position;_a.set(a);_b.set(b);for(let i=0;i<P.count;i++){const u=Math.hypot(P.getX(i),P.getZ(i)),t=Math.atan2(P.getZ(i),P.getX(i)),w=.5+.5*Math.sin(t*3+u*7);_c.copy(_a).lerp(_b,sm(.45,.75,w)*(1-u*.4));C.setXYZ(i,_c.r,_c.g,_c.b);}C.needsUpdate=true;}
const ACT={
 counter(S,N,cm,u,t,j){const need=PLATES[S.id]&&PLATES[S.id].need||{},v=need.ftomato?'tom':'car',q=u<.52?u/.52:1;
  if(u<.52){cm.pose='ckchop';show(S,'board',v);const L=S.P[v].userData.S,n=L.length;/* from the right end on, each cut slice falls over a little further off */L.forEach((s,i)=>{const k=sm(0,.10,q-(n-1-i)/(n+1));s.g.position.x=s.x0+k*(.012+.010*(i-n/2)*.6);s.g.rotation.z=-k*(.35+.12*(i%3));});say(S,'ck-chop',S.g.position,.22,1.1,.44,t);}
  else{cm.pose='ckstir';show(S,'bowl');S.fill.userData.set(.040+.030*sm(.52,.75,u)+.002*Math.sin(t*9),.062+.036*sm(.52,.75,u),-t*2.9);say(S,'ck-whisk',S.g.position,.16,1,1.1,t);}puffs(S,false,t);},
 oven(S,N,cm,u,t,j,c){const bake=BAKED.has(S.id),K=kitOf(c);S.kt=K||null;
  if(bake){if(u<.42){cm.pose='ckroll';show(S,'board','dough','pin');const w=Math.sin((N.pa||t)*4.2);S.P.pin.position.z=.06+.045*Math.sin(t*4.2);S.P.pin.rotation.x=t*3;S.P.dough.scale.set(.75+.35*u/.42,1.4-.5*u/.42,.7+.4*u/.42);puffs(S,false,t);say(S,'foley-fabric-slide',S.g.position,.12,.9,.75,t);}
    else{show(S);const d=u<.55||u>.93;cm.pose=d?'ckput':u<.80?'ckpeek':'ckwait';if(K){K.door=d?1:0;K.light=1;}puffs(S,d&&u>.9,t,0,.02,.22);}return;}
  if(K)K.fire0=u<.94?.8:0;if(u<.5){cm.pose=u>.38&&u<.46?'cksalt':'ckstir';show(S,'pot');S.fill.userData.set(.080+.002*Math.sin(t*12),.100,-t*2.4);puffs(S,true,t,0,.13,0);say(S,'ck-pops',S.g.position,.08,.8,1.4,t);}
  else{cm.pose='ckflip';show(S);puffs(S,true,t,.04,.16,.05);say(S,'bol-fry',S.g.position,.16,1,1.3,t);}},
 micro(S,N,cm,u,t,j,c){const K=kitOf(c);S.kt=K||null;const d=u<.18||u>.86;cm.pose=d?'ckput':'ckwait';if(K){K.door=d?1:0;K.light=1;}if(!d)say(S,'ck-hum',S.g.position,.10,1,1.6,t);else if(u>.86&&S.dg!==j){S.dg=j;RSL.snd('ck-timer',S.g.position,.2,1);}}};
{const l0=rstLate;rstLate=function(V){if(V===RSL.V&&V.staff)CKP.tick(V,RSL.dt||.016,RSL.t);return l0(V);};
 const t0=rstTick;rstTick=function(V,dt,t){if(V===RSL.V)RSL.dt=dt;return t0(V,dt,t);};
 const s0=rslStop;rslStop=function(){if(RSL.ckp){for(const S of RSL.ckp.values()){off(S);S.g.removeFromParent();for(const o of S.K.own)o.dispose&&o.dispose();}RSL.ckp=null;}return s0.apply(this,arguments);};}
}
