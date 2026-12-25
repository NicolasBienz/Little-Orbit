/* ---------- the army (13f2): squads, roles, and what water does to them ----------
   A soldier E (SP.list) is run by E.tick (wzSoldier here; 13f3's big ones bring their own). E.role is his rank's key in SPX.K (13zx-sparta): hop, vet shield and spear · swd goes round the side and leaps · lite sling ·
   bow arrows you can shoot down · bear the banner (the rest is quicker near him) · drm the drum · cap the officer (he falls: they run) · fat runs you over belly first. E.st = what he's doing (WST), E.t seconds of it, E.T how long.
   A squad Q (WZ.Q): {m members, p centre, h heading, mode: patrol · hold · fight · flee · back, home, r how far from home it walks, lv level, reg}. wzSquad({at,roles,lv,...}) makes one. Fighting, every rank has its place round
   you (slots(): the wall in front, bows behind it, swords at your sides) and only a few may strike at a time (Q.tok), each after a warning of at least half a second.
   Water: E.wet 0..1 (soaked: he slips, sneezes, empties his helmet), shield up = what comes from the front runs off it (E.gd, then it drops), spots plume (×3), head, knee (he slips), strap (from behind: the shield's gone).
   wzHit(E,o) does all that; wzDown(E,o) when he's beaten: E.fly = through the air. Thrown things and what lies about are drawn by wzPut(kind,matrix) (WZI, one instanced mesh a kind).
   Hooks for the rest: WZ.on(ev,f): 'down' (E,o), 'hurt' (E) you were hit by, 'gate' (in), 'squad' (Q) a squad all beaten. Numbers: WZN. */
var WZ={Q:[],L:{},on(e,f){(WZ.L[e]=WZ.L[e]||[]).push(f);},emit(e,...a){for(const f of WZ.L[e]||[])try{f(...a);}catch(x){console.warn('war',e,x);}},t:0,say:0,pk:[],mark:[],me:null,C:null,vol:0,near:0,seen:0};
/* health, damage by role */
const WZN={hop:[5,9],vet:[8,11],swd:[6,11],lite:[3.5,7],bow:[3.5,8],bear:[6,6],drm:[5,5],cap:[15,14],fat:[13,15],rec:[8,0]};
const wzHpK=lv=>1+.22*(lv-1),wzDmgK=lv=>Math.min(2.3,1.1+.19*(lv-1));
function wzGate(inS){WZ.emit('gate',inS);}
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=Math.sin,TAU=Math.PI*2,_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_u=V(),_x=V(),_z=V(),_n=V(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=V(),_Y=V(0,1,0),rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)];
const snd=(p,n,g=1,rate=1,reach=34,at=0,dur=0,off=0)=>{const k=p?hearK(p,reach):1;if(k>.03)busIn('foe',()=>sample(n,{g:g*k,rate,at,dur,off}));};window.wzFoeSnd=snd;
/* metres along the ground between two directions; the place x to the right, z ahead of d looking along h */
const dist=window.wzDist=(a,b)=>{const c=a.dot(b);return c>.9999?a.distanceTo(b)*R:Math.acos(Math.max(-1,c))*R;};
const at=window.wzAt=(d,h,x,z,out=V())=>{_x.crossVectors(h,d).normalize();return out.copy(d).addScaledVector(_x,x/R).addScaledVector(h,z/R).normalize();};
const toward=window.wzToward=(a,b,out)=>{out.copy(b).addScaledVector(a,-b.dot(a));const l=out.length();if(l<1e-7){out.set(0,0,0);return 0;}out.divideScalar(l);return dist(a,b);};
/* ================= things in the air and on the ground, one draw a kind ================= */
const WZI=window.WZI={K:{}};
const KIND=window.wzKind=(k,draw,n=24,{ink=1,mat=null,lo=0}={})=>{WZI.K[k]={draw,cap:n,ink,mat,n:0,im:null,lo};};
window.wzPut=(k,M)=>{const o=WZI.K[k];if(!o||o.n>=o.cap)return;if(!o.im){const g=o.mat?o.draw():zxSmooth(zxGeo('wzk|'+k,o.draw)),A=o.im=new THREE.InstancedMesh(g,o.mat?o.mat():bkMat(),o.cap);A.frustumCulled=false;A.raycast=()=>{};A.castShadow=!o.mat;A.receiveShadow=!o.mat;if(o.mat)A.userData.noShadow=1;scene.add(A);if(o.ink){const I=o.ik=new THREE.InstancedMesh(g,zxInk(),o.cap);I.instanceMatrix=A.instanceMatrix;I.userData.ink=1;I.frustumCulled=false;I.raycast=()=>{};scene.add(I);}}o.im.setMatrixAt(o.n++,M);};
const flush=()=>{for(const k in WZI.K){const o=WZI.K[k];if(!o.im)continue;o.im.count=o.n;o.im.visible=o.n>0;if(o.n)o.im.instanceMatrix.needsUpdate=true;if(o.ik){o.ik.count=o.n;o.ik.visible=o.n>0;}o.n=0;}};
/* from a place and two directions */
const put=window.wzPutAt=(k,p,fwd,up,s=1)=>{_z.copy(fwd).normalize();_x.crossVectors(up,_z);if(_x.lengthSq()<1e-6)_x.set(1,0,0);_x.normalize();_u.crossVectors(_z,_x);_m.makeBasis(_x,_u,_z);if(s!==1)_m.scale(_s.set(s,s,s));_m.setPosition(p);wzPut(k,_m);};
KIND('arrow',K=>{K.tube([[0,0,-.42],[0,0,.30]],.012,6,cW(0xc89a5e));/* a sucker at the end, like a toy's */K.push();K.mv(0,0,.30);K.rx(Math.PI/2);K.lathe([[.012,0],[.022,.02],[.024,.05],[.050,.085],[.056,.10],[.040,.094],[.001,.075]],14,bm(BM.satin,0xe0463a),{cap:0});K.pop();for(let i=0;i<3;i++){K.push();K.rz(i/3*TAU);K.box(.006,.06,.13,cS(i?0xfff2dc:0xe0463a),{y:.012,z:-.34});K.pop();}},40);
KIND('stone',K=>K.ball(0,0,0,.10,.085,.095,bm(BM.rock,0xa8a094),{seg:12,fn:(x,y,z)=>1+.12*S(x*7+y*3)}),20);
KIND('canteen',K=>{const B=bm(BM.leather,0x9a5a2e);K.ball(0,.15,0,.13,.15,.075,B,{seg:16});K.lathe([[.030,.28],[.034,.30],[.034,.34],[.020,.345]],12,cB(0xe0ac44),{cap:0});K.ball(0,.36,0,.022,.026,.022,cW(0xc89a5e),{seg:8});K.ring(.135,.012,cS(0x5a3018),{n:22,seg:6});K.tube([[.03,.29,0],[.17,.27,0],[.18,.10,0],[.12,.05,0]],.009,6,bm(BM.leather,0x5a3018));K.ball(0,.15,.072,.05,.06,.012,bm(BM.satin,0x4ab0f2),{seg:12});},26);
KIND('coin',K=>{K.push();K.rx(Math.PI/2);K.lathe([[.001,-.014],[.10,-.014],[.112,-.008],[.112,.008],[.10,.014],[.001,.014]],20,cB(0xf2c040),{cap:0});K.pop();for(const s of[1,-1]){K.push();K.mv(0,0,s*.014);K.box(.02,.10,.01,cB(0xc88a20),{y:-.05});K.box(.07,.018,.01,cB(0xc88a20),{y:-.04});K.box(.07,.018,.01,cB(0xc88a20),{y:.022});K.pop();}},50);
KIND('bread',K=>{K.ball(0,.08,0,.17,.085,.10,bm(BM.food,0xd8923e),{seg:16});for(let i=-1;i<2;i++)K.tube([[i*.08-.03,.150,-.05],[i*.08+.03,.150,.05]],.012,5,cS(0xf6d8a0));},8);
KIND('shield',K=>{K.push();K.rx(Math.PI/2);K.lathe([[.001,.09],[.15,.085],[.30,.05],[.36,.01],[.41,.0],[.41,-.02],[.34,-.01]],30,cB(0xc88a3c),{cap:0});K.ring(.27,.012,cS(0xb3241c),{n:30,seg:5,y:.062});K.pop();K.ball(0,0,.10,.07,.07,.03,cS(0xb3241c),{seg:12});},14);
KIND('helm',K=>{K.lathe([[.15,-.13],[.165,-.08],[.168,.04],[.13,.13],[.06,.175],[.002,.185]],22,cB(0xc88a3c),{cap:0});K.ball(0,-.02,.150,.08,.022,.03,cS(0x140c0a),{seg:10});K.box(.02,.12,.02,cS(0x140c0a),{y:-.13,z:.155});K.tube([[0,.10,-.17],[0,.24,-.08],[0,.27,.05],[0,.19,.15]],[.020,.050,.055,.02],8,bm(BM.plush,0xb3241c));},10);
/* the warning on the ground: a ring that closes as the thing comes down */
{let rm=null;const mat=()=>rm||(rm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,side:THREE.DoubleSide,vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vU;void main(){float r=length(vU),a=atan(vU.y,vU.x);float w=smoothstep(.86,.88,r)*smoothstep(1.,.98,r),d=step(.5,fract(a*2.546));float i=smoothstep(.80,.82,r)*step(r,1.);if(i<.5&&r>.12)discard;vec3 c=i>.5?mix(vec3(.05,.02,.05),d>.5?vec3(.85,.05,.02):vec3(1.,.85,.6),w):vec3(.85,.05,.02);gl_FragColor=vec4(c,1.);}'}));KIND('ring',()=>{const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);return g;},14,{ink:0,mat});}
window.wzRing=(d,r,y=.05)=>{const u=_e.copy(d).normalize(),[x]=basisAt(u);_z.copy(x);_x.crossVectors(u,_z);_m.makeBasis(_x,u,_z);_m.scale(_s.set(r,1,r));_m.setPosition(_a.copy(u).multiplyScalar(R+Math.max(y,groundH(u)+y)));wzPut('ring',_m);};
/* ================= his body, for water that comes flying ================= */
const LOW=new Set(['slip','rec2','slide','trip']);
const body=E=>{const k=(E.P?E.P.k:1),lo=LOW.has(E.st);E.bk=k;return lo?.75:1.68*k*(E.role==='fat'||E.role==='vet'?.86:1);};
const aimAt=E=>(O,D,out)=>{const h=body(E),b=_n.copy(E.p),base=R+(E.alt||0);/* the point of his middle line nearest the ray */let bt=.6,bd=1e9;for(let i=0;i<7;i++){const y=.22+(h+.12-.22)*i/6,q=_e.copy(b).multiplyScalar(base+y).sub(O),l=q.length(),c=q.dot(D)/l;if(1-c<bd){bd=1-c;bt=y;}}return(out||V()).copy(b).multiplyScalar(base+bt);};
const RES={p:V(),n:V(),spot:null};
const testOf=E=>(a,b,rad)=>{const h=body(E),base=R+(E.alt||0),r=(E.role==='fat'?.52:.36)*E.bk+rad;/* nearest: his middle line against the way it flew */_a.copy(E.p).multiplyScalar(base+.25);_b.copy(E.p).multiplyScalar(base+h-.05);_c.copy(_b).sub(_a);_d.copy(b).sub(a);_x.copy(_a).sub(a);const A=_c.lengthSq(),B=_c.dot(_d),C=_d.lengthSq()||1e-9,D=_c.dot(_x),F=_d.dot(_x),W=A*C-B*B;let s=W>1e-9?_zcl((B*F-C*D)/W):0,t=_zcl((B*s+F)/C);s=_zcl((B*t-D)/A);_a.addScaledVector(_c,s);_b.copy(a).addScaledVector(_d,t);if(_a.distanceTo(_b)>r)return null;
  RES.p.copy(_b);RES.n.copy(_b).sub(_a).normalize();const y=(.25+(h-.30)*s)/h;RES.spot=LOW.has(E.st)?null:y>.985?'plume':y>.80?'head':y<.34?'knee':null;RES.p.addScaledVector(RES.n,-.02);return RES;};
/* does his shield stand between? */
const covers=(E,dir,spot,y)=>{if(E.noSh||!E.sh||E.open>0||E.wet>=1||spot==='plume'||spot==='head'||spot==='knee')return false;if(!E.up)return false;return dir.dot(E.h)<-.42;};
/* ================= hit ================= */
const SAY={hit:['Hey!','My good tunic!','That\'s cold!','Not the sandals!','I just ironed this!','Blub!'],soak:['ACHOO!','I\'m a sponge!','It\'s in my ears!','Squelch…'],block:['Ha! Missed!','Raincoat!','Polished this morning!'],plume:['My feathers!','NOT THE HAIR!'],knee:['Whoops!','My knee!'],strap:['My shield!','Who tied this?!'],
  see:['There! The wet one!','Intruder!','Halt! Who drips there?','Get them!'],flee:['The captain\'s down! Run!','I left soup on the stove!','Mummy!','Every man for himself!'],wall:['Shield wall!','Shoulder to shoulder!','Close up!'],charge:['Chaaarge!','For Sparta!','Raaaah!'],lost:['Where\'d they go?','Must\'ve been a duck.','Back to marching…'],miss:['Woah-oh-oh!','Too fast!'],bub:['Put me down!','Wheee— I mean, help!','I can see my tent!'],
  march:['Left! Right!','Are we there yet?','My feet hurt…','I haven\'t slept in weeks…','Who keeps crowing?','Yaaawn…','Left! No, other left!'],pick:['Sling \'em!','Heads up!'],cheer:['Haha!','Got them!']};
window.WZSAY=SAY;
const say=window.wzSay=(E,k,p=1)=>{if(WZ.say>0||Math.random()>p)return;const d=E.P?.62:.9,w=_a.copy(E.p).multiplyScalar(R+(E.alt||0)+2.15);if(w.distanceTo(camera.position)>26)return;WZ.say=1.5+Math.random();wzWord(w,Array.isArray(SAY[k])?pick(SAY[k]):k,'say');};
const go=window.wzGo=(E,st,T=1e9)=>{E.st=st;E.t=0;E.T=T;E.hitMe=0;};
window.wzHit=function(E,o){if(E.dead)return null;let m=1,crit=false;const Q=E.sq,big=E.role==='cap'||E.role==='fat',spot=o.spot,dir=o.dir||E.h;WZ.fightT=0;
  if(E.st==='bub'&&o.k!=='bubble'){/* the bubble bursts: down he comes, twice as wet */m=2;crit=true;E.fallV=0;go(E,'drop');_a.copy(E.p).multiplyScalar(R+E.alt+.9);wzBurst(_a,_u.copy(E.p),{big:1});wzWord(_a,'POP!','crit');snd(_a,'pop-large-bubble',.9,1.1);}
  if(!o.burst&&o.k!=='bubble'&&covers(E,dir,spot)){const thru=o.k==='gun'?wzThru(o):0;E.gd-=(o.dmg||1)*(o.k==='can'?1.5:o.k==='hydrant'?1.6:o.k==='gun'?.55:1);E.P&&(E.P.push=1);E.kv.addScaledVector(dir,(o.kb||.3)*1.1);snd(o.p||E.api.pos(),'ck-clink',.35,.62+Math.random()*.08,30);if(E.gd>0){if(Math.random()<.12)say(E,'block',.6);if(!thru){if(Q&&Q.mode!=='fight')alert(Q,E);return{block:1};}m*=thru;}
    else{E.gd=E.gd0;E.open=2.2;go(E,'stag',1.1);wzWord(o.p,'CLANG!','crit');snd(o.p,'mechanical-lock-heavy',.7,1.5);}}
  if(o.burst&&E.sh&&!E.noSh&&E.up&&!(E.open>0)&&dir.dot(E.h)<-.3)m*=.6;
  if(spot==='plume'){m*=3;crit=true;}else if(spot==='head'){if(o.k==='gun'){m*=2;crit=true;}else m*=1.5;}
  /* from behind, at the shield's strap */if(E.sh&&!E.noSh&&!o.burst&&o.k!=='bubble'&&dir.dot(E.h)>.35&&spot!=='knee'&&(E.strp=(E.strp||0)+1)>1){E.noSh=1;if(E.P)wzDrop2(E,'shield');say(E,'strap');crit=true;wzWord(o.p,'Snip!','crit');}
  if(E.wet>=1)m*=1.25;
  const dmg=(o.dmg||1)*m;E.hp-=dmg;E.flash=1;if(o.k!=='gun'&&o.k!=='boom')E.wet=Math.min(1.2,(E.wet||0)+(o.dmg||1)*(.20+(o.k==='hydrant'?.10:0)));E.dry=0;
  const kb=(o.kb||.3)*(E.role==='fat'?.45:big?.6:1);E.kv.addScaledVector(dir,kb*3.4);E.kv.addScaledVector(E.p,-E.kv.dot(E.p));if(kb>1.1&&E.hp>0&&!big&&(E.alt||0)<.1){E.fallV=2.2+kb;E.alt=.06;go(E,'drop');}
  if(E.P){E.P.stag=.45;E.P.sd=Math.random()<.5?-1:1;}
  if(E.hp<=0){down(E,o,crit);return{ko:1,crit};}
  if(Q&&Q.mode!=='fight'&&Q.mode!=='flee')alert(Q,E);
  if(o.k==='bubble'&&E.st!=='bub'){if(big&&E.hp>E.maxHp*.5){return{};}E.fallV=0;go(E,'bub',4);say(E,'bub');return{};}
  if(E.st==='bub'||E.st==='drop')return{crit};
  if(spot==='knee'&&(E.slT||0)<WZ.t){E.slT=WZ.t+4;go(E,'slip',1.7);wzWord(o.p,'SLIP!','');snd(o.p,'whoosh-fast-soft',.6,1.4);say(E,'knee',.4);return{crit:1};}
  if(E.wet>=1&&(E.skT||0)<WZ.t){E.skT=WZ.t+5;go(E,pick(['sneeze','empty','slip']),2);if(E.st==='slip')E.T=1.7;say(E,'soak',.8);if(E.st==='sneeze')snd(o.p,'drg-sneeze',.5,1.5,30,1.1);}
  else if(!E.wind&&Math.random()<.35)say(E,crit&&spot==='plume'?'plume':'hit',.35);
  if(crit&&spot==='plume')wzWord(o.p,'PLUME!','crit');
  return{crit};};
/* ================= beaten ================= he flies, or falls; coins, a canteen; the counter */
const down=(E,o,crit)=>{E.dead=true;E.fall=0;E.wind=0;const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);const kb=o.kb||.3,P=E.P,air=(E.alt||0)>.4;if(P){P.die=0;P.dk=Math.floor(Math.random()*3);P.stag=0;P.pf=0;}
  if(kb>.45||air||o.k==='hydrant'){E.fly=1;E.fallV=Math.min(8,2.6+kb*2.4);E.alt=Math.max(.06,E.alt||0);E.spin=(Math.random()<.5?-1:1)*rnd(3,7);E.kv.addScaledVector(o.dir||E.h,1.5+kb*2);}
  needKill(false,.08);const w=_b.copy(E.p).multiplyScalar(R+(E.alt||0)+1.5).clone();snd(w,pick(['bol-laugh1','bol-laugh2','atl-snarl']),0,1);snd(w,'pop-large-out',.5,.8);snd(w,'ck-clink',.45,.5+.1*Math.random(),40,.35);
  const lv=E.lv||1,mul=wzComboMul()*buffMul('loot'),cr=Math.round(({cap:22,fat:16,vet:12,swd:11,bear:12,drm:9}[E.role]||8)*(1+.2*(lv-1))*mul*(crit?1.25:1));wzPay(Math.round(cr*rkK()),w);wzCombo(cr);xpGain(Math.round(2.5+.8*lv));
  /* what he leaves */if(WZG.tank<wzMax()*.98&&wzHave().length>1&&Math.random()<(WZG.tank<40?.7:.34))drop('canteen',E.p);if(hpNow()<hpMax()*.75&&Math.random()<.16)drop('bread',E.p);
  if(P&&P.lo<2&&!E.noSh&&E.sh&&Math.random()<.5)wzDrop2(E,'shield');if(crit&&o.spot)wzDrop2(E,'helm');
  const Q=E.sq;if(Q){const L=Q.m.filter(e=>!e.dead);if(E.role==='cap'&&L.length&&Q.mode!=='flee')rout(Q,L);else if(L.length===1&&Q.n>3&&L[0].role!=='cap'&&Math.random()<.6)rout(Q,L);if(!L.length&&!Q.done){Q.done=1;WZ.emit('squad',Q);}}
  WZ.emit('down',E,o);};window.wzDownE=down;
/* money straight into the purse, written beside the crosshair as one number */
/* what a beaten soldier is worth grows with your rank */const rkK=window.wzRk=()=>1+.3*(PW.rank('sparta')-1);
window.wzPay=(cr,w,quiet)=>{if(!cr)return;state.credits=(state.credits||0)+cr;const e=$('credits');if(e&&!CREATIVE)e.textContent='₵ '+fmt(state.credits);if(w&&!quiet&&!CREATIVE)wzWord(w,'+₵'+fmt(cr),'ko');WZ.earn=(WZ.earn||0)+cr;};
/* his captain's down: arms up and away */
const rout=(Q,L)=>{Q.mode='flee';Q.t=0;Q.T=rnd(7,5);for(const E of L){if(E.st==='bub'||E.st==='drop')continue;go(E,'flee',Q.T);E.fd=rnd(1.2,-1.2);}WZ.say=0;say(L[0],'flee');snd(L[0].api.pos(),'an-gobble',.35,1.3,40);};window.wzRout=rout;
/* a shield or a helmet spinning away */
const DEB=[];window.wzDrop2=(E,k)=>{const u=E.p,p=u.clone().multiplyScalar(R+(E.alt||0)+(k==='helm'?1.7:1.1)),v=u.clone().multiplyScalar(rnd(5.5,3.5)).addScaledVector(_a.randomDirection(),2.2);DEB.push({k,p,v,q:new THREE.Quaternion().random(),w:_b.randomDirection().multiplyScalar(rnd(11,5)).clone(),t:0});if(DEB.length>14)DEB.shift();};
const debTick=dt=>{for(let i=DEB.length-1;i>=0;i--){const o=DEB[i];o.t+=dt;const l=o.p.length();_u.copy(o.p).divideScalar(l);const g=R+Math.max(0,groundH(_u))+.10;if(l>g+.01||o.v.dot(_u)>0){o.v.addScaledVector(_u,-13*dt);o.p.addScaledVector(o.v,dt);_q.setFromAxisAngle(_a.copy(o.w).normalize(),o.w.length()*dt);o.q.premultiply(_q);if(o.p.length()<g){o.p.setLength(g);const n=o.v.dot(_u);o.v.addScaledVector(_u,-n*1.45).multiplyScalar(.55);o.w.multiplyScalar(.5);if(n<-1.5)snd(o.p,'ck-clink',.3,.55,26);if(Math.abs(n)<1){o.v.set(0,0,0);}}}if(o.t>5){DEB.splice(i,1);continue;}const s=o.t>4.5?(5-o.t)*2:1;_m.compose(o.p,o.q,_s.set(s,s,s));wzPut(o.k,_m);}};
/* ---- what lies about, and comes to you when you're near ---- */
const drop=window.wzDropAt=(k,d,n=1)=>{for(let i=0;i<n;i++){const u=d.clone();WZ.pk.push({k,p:u.clone().multiplyScalar(R+Math.max(0,groundH(u))+.6),v:u.clone().multiplyScalar(rnd(5,3)).addScaledVector(_a.randomDirection(),1.6),t:0,s:0});}while(WZ.pk.length>40)WZ.pk.shift();};
const GET={canteen(w){const M=wzMax();WZG.tank=Math.min(M,WZG.tank+M*.32);snd(null,'ck-pour',.5,1.5,0,0,.35,.4);snd(null,'lum-gulp',.4,1.2);},bread(w){heal(14);snd(null,'bol-sip',.4,1.2);},coin(w,o){wzPay(o.cr||5,w);snd(null,'ck-ding',.25,1.8);}};window.WZGET=GET;
const pkTick=(dt,me)=>{const mp=me?_c.copy(me).multiplyScalar(R+(fp.y||0)+.9).clone():null;for(let i=WZ.pk.length-1;i>=0;i--){const o=WZ.pk[i];o.t+=dt;const l=o.p.length();_u.copy(o.p).divideScalar(l);const g=R+Math.max(0,groundH(_u))+.12;
   if(!o.fly){if(l>g||o.v.dot(_u)>0){o.v.addScaledVector(_u,-12*dt);o.p.addScaledVector(o.v,dt);if(o.p.length()<g){o.p.setLength(g);o.v.addScaledVector(_u,-o.v.dot(_u)*1.4).multiplyScalar(.4);if(o.v.lengthSq()<.6)o.v.set(0,0,0);}}if(mp&&o.t>.45&&o.p.distanceTo(mp)<(o.k==='canteen'&&WZG.tank>wzMax()*.96?0:3.4))o.fly=.01;if(o.t>40){WZ.pk.splice(i,1);continue;}}
   else{if(!mp){o.fly=0;continue;}o.fly+=dt;_a.copy(mp).sub(o.p);const d=_a.length();if(d<.45){GET[o.k](mp.clone(),o);WZ.pk.splice(i,1);continue;}o.p.addScaledVector(_a.divideScalar(d),Math.min(d,(4+o.fly*22)*dt));}
   const [x]=basisAt(_u);_z.copy(x).applyAxisAngle(_u,o.t*2.2);_a.copy(o.p).addScaledVector(_u,.10+.06*S(o.t*3));put(o.k,_a.clone(),_z.clone(),_u.clone(),(o.t>36&&o.t%.4<.2?.01:1.35));}};
/* ================= the enemy's shots ================= */
/* an arc from p that reaches q in T seconds */
const lob=(p,q,T,g)=>{_u.copy(q).normalize();return V().copy(q).sub(p).divideScalar(T).addScaledVector(_u,g*T/2);};
const strikeMe=window.wzStrikeMe=(E,dmg,dir,{kick=3,up=2.5,big=0}={})=>{if(!fp||WZ.C&&(WZ.C.ign||!WZ.C.out))return false;const SF=WZ.soft?WZ.soft():[1,1];if(!hurt(dmg*SF[0]*wzDmgK(E&&E.lv||1),{big,mild:.12}))return false;kick*=SF[1];up*=.5+.5*SF[1];if(dir){_a.copy(dir).addScaledVector(fp.p,-dir.dot(fp.p));if(_a.lengthSq()>1e-6){fp.kick=_a.normalize().multiplyScalar(kick*2.2).clone();}}fp.vy=Math.max(fp.vy||0,up);WZG.shake=Math.max(WZG.shake,.5);WZG.combo&&(WZG.comboT=Math.min(WZG.comboT,2));WZ.emit('hurt',E);if(E&&E.sq&&Math.random()<.3)say(E,'cheer');return true;};
const mePt=(y=1)=>V().copy(fp.p).multiplyScalar(R+(fp.y||0)+y);
/* k 'arrow' or 'stone': where you'll be, not quite right */
window.wzThrow=(E,k,p,T=1.1,o={})=>{const q=mePt(k==='arrow'?1.0:.8),v=WZ.C.vel;q.addScaledVector(v,T*.75*rnd(1,.2));const sp=o.sp??(.55+.03*dist(E.p,fp.p));q.addScaledVector(_a.randomDirection(),sp*.6);const g=k==='arrow'?9:11,s=wzShot({p,v:lob(p,q,T,g),k:'own',g,r:k==='arrow'?.16:.14,T:T+1.6,by:1});s.E=E;s.kind=k;s.dmg=WZN[E.role]?WZN[E.role][1]:8;s.land=o.ring?q.clone():null;s.T0=T;
  if(k==='arrow'){s.api={pos:()=>s.p.clone(),r:.30,hit(){s.shot=1;wzWord(s.p,'Plip!','');WZ.emit('arrow');snd(s.p,'pop-large-in',.5,1.5);return{};}};ENEMIES.push(s.api);}
  s.tick=(s,dt)=>{if(s.stuck){s.stuck-=dt;s.v.set(0,0,0);if(s.stuck<=0)return true;put(k,s.p.clone(),s.dir,_u.copy(s.p).normalize().clone());return false;}
    let end=!!s.shot;/* a ruin in the way stops it */if(!end&&s.q0&&wzCover(s.q0,s.p)){end=true;s.p.copy(s.q0);snd(s.p,'impact-light-soft',.4,.9,24);}(s.q0||(s.q0=V())).copy(s.p);if(!end&&fp&&!WZ.C.ign&&WZ.C.out){const m=mePt(0),u=_u.copy(fp.p),h=_a.copy(s.p).sub(m),y=h.dot(u);h.addScaledVector(u,-y);if(y>-.1&&y<1.65&&h.length()<.42){strikeMe(E,s.dmg,_b.copy(s.v).normalize().clone(),{kick:1.6,up:1.4});snd(s.p,k==='arrow'?'pop-large-in':'impact-light-soft',.7,k==='arrow'?1.2:.9);end=true;}}
    const l=s.p.length();_u.copy(s.p).divideScalar(l);if(!end&&l<R+Math.max(0,groundH(_u))+.04){if(k==='arrow'){s.stuck=3;s.g=0;s.dir=_a.copy(s.v).normalize().clone();s.p.setLength(R+Math.max(0,groundH(_u))+.12);snd(s.p,'pop-large-in',.4,1.5,22);const i=ENEMIES.indexOf(s.api);if(i>=0)ENEMIES.splice(i,1);wzPutAt(k,s.p.clone(),s.dir,_u.clone());return false;}end=true;spxDust({p:_u.clone(),h:basisAt(_u)[0]},3,.5,.05);snd(s.p,'impact-light-soft',.4,.8,24);}
    if(s.land&&!end)wzRing(s.land,.5+.7*Math.max(0,1-s.t/s.T0));
    if(end){const i=s.api?ENEMIES.indexOf(s.api):-1;if(i>=0)ENEMIES.splice(i,1);return true;}
    put(k,s.p.clone(),_a.copy(s.v).normalize().clone(),_u.copy(s.p).normalize().clone());return false;};return s;};
/* ================= making them ================= */
const RT={};
window.wzMake=(role,p,lv=1,{h=null,tick=null,m=null,r=.6}={})=>{const o=SPX.K[role]||{},N=WZN[role]||[3,8],hp=N[0]*wzHpK(lv);const E={p:p.clone(),h:(h||V().randomDirection()).clone(),m:m||spModel(false),wz:1,role,lv,hp,maxHp:hp,ph:Math.random()*6,mode:'wander',fall:0,flash:0,dead:false,st:'idle',t:0,T:1e9,kv:V(),alt:0,fallV:0,wet:0,open:0,sh:!!o.sh,gd0:(role==='vet'?5.5:4)*wzHpK(lv),noSh:0,up:0,cool:rnd(2.5,.5),mv:V(),turnT:0,sp:0};
  E.gd=E.gd0;E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.api={pos:()=>E.p.clone().multiplyScalar(R+(E.alt||0)+(LOW.has(E.st)?.45:1.1)),r,hit:o=>wzHit(E,o),E};if(!m){E.api.test=testOf(E);E.api.aim=aimAt(E);}E.tick=tick||soldier;ENEMIES.push(E.api);SP.list.push(E);if(!m){E.role0=role;E.mk=()=>spxBody(E,role);}return E;};
window.wzRemove=E=>{const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);const j=SP.list.indexOf(E);if(j>=0)SP.list.splice(j,1);if(SP.g&&E.m.parent)SP.g.remove(E.m);if(E.off)E.off(E);E.gone=1;};
/* a squad: roles in the order of its marching column */
window.wzSquad=({at:d,roles,lv=1,mode='patrol',r=26,reg=null,h=null,see=1,call=1})=>{const u=d.clone().normalize(),hd=(h||V().randomDirection()).clone();hd.addScaledVector(u,-hd.dot(u)).normalize();const Q={m:[],p:u.clone(),h:hd,mode,m0:mode,home:u.clone(),r,lv,reg,n:roles.length,t:0,T:1,tok:0,see,call,aw:0,id:WZ.Q.length,wp:null,c:V()};
  roles.forEach((k,i)=>{const p=wzAt(u,hd,(i%2?.8:-.8),-Math.floor(i/2)*1.7);const E=wzMake(k,p,lv,{h:hd});E.sq=Q;E.i=i;Q.m.push(E);});WZ.Q.push(Q);return Q;};
window.wzDisband=Q=>{for(const E of Q.m)if(!E.dead&&!E.gone)wzRemove(E);const i=WZ.Q.indexOf(Q);if(i>=0)WZ.Q.splice(i,1);Q.done=1;};
/* ================= a squad thinks ================= */
const alert=window.wzAlert=(Q,E,quiet)=>{if(Q.mode==='fight'||Q.mode==='flee')return;Q.mode='fight';Q.t=0;Q.lost=0;Q.wall=0;Q.next=rnd(2.2,1.2);Q.side=Math.random()<.5?-1:1;for(const F of Q.m){if(F.dead)continue;F.mode='chase';if(F.P)F.P.alarm=.6;F.cool=rnd(2.6,.9);if(F.st==='idle')go(F,'form');}
  if(!quiet){WZ.say=0;say(E||Q.m.find(e=>!e.dead),'see');const w=(E||Q.m[0]).api.pos();snd(w,'bol-squawk',.35,.8,40);
   /* they shout for the others */if(Q.call)for(const G of WZ.Q)if(G!==Q&&G.mode!=='fight'&&G.mode!=='flee'&&G.call&&dist(G.p,Q.p)<34){G.wake=rnd(3,1.2);}}};
/* where each stands while they fight: you're in the middle, F = from you to them */
const SLOT={hop:1,vet:1,fat:1,cap:3,bear:3,drm:3,bow:4,lite:4,swd:2};
const squad=(Q,dt,C)=>{const L=Q.m;Q.t+=dt;let n=0;Q.c.set(0,0,0);for(const E of L)if(!E.dead){Q.c.add(E.p);n++;}if(!n){Q.gone=1;return;}Q.c.normalize();Q.n1=n;const me=C.me,dm=me?dist(Q.c,me):1e9;Q.dm=dm;Q.near=dm<95||dist(Q.c,C.cam)<95;if(!Q.near&&Q.mode!=='fight')return;
  if(Q.wake){Q.wake-=dt;if(Q.wake<=0){Q.wake=0;if(C.can&&dm<60)alert(Q,null,1);}}
  if(Q.mode==='patrol'||Q.mode==='hold'||Q.mode==='back'){/* do they see you? in front of them far, behind only near */if(C.can&&(Q.lk=(Q.lk||0)-dt)<0){Q.lk=.2;const hush=C.quiet;for(const E of L){if(E.dead)continue;const d=toward(E.p,me,_a),f=_a.dot(E.h),s=(f>.35?22:f>-.2?12:6)*Q.see*needNotice()*hush;if(d<s){E.spot=(E.spot||0)+.2*(d<s*.5?3:1.2)/Math.max(.35,1-.3*(Q.lv>4));if(E.spot>.5){alert(Q,E);break;}}else E.spot=Math.max(0,(E.spot||0)-.1);}}
   if(Q.mode==='hold')return;
   /* marching from point to point round home */if(!Q.wp||dist(Q.p,Q.wp)<2||Q.stuck>3){Q.stuck=0;if(Q.rest>0){Q.rest-=dt;return;}Q.rest=Math.random()<.4?rnd(7,3):0;for(let k=0;k<12;k++){const a=rnd(TAU),q=rnd(Q.r,Q.r*.35);const w=at(Q.home,Q.h,S(a)*q,Math.cos(a)*q,V());if(waterDist(w)>3){Q.wp=w;break;}}Q.wp=Q.wp||Q.home.clone();Q.mode='patrol';}
   const d=toward(Q.p,Q.wp,_a);Q.h.lerp(_a,Math.min(1,dt*1.4));Q.h.addScaledVector(Q.p,-Q.h.dot(Q.p)).normalize();const lag=dist(Q.c,Q.p);if(lag<5){Q.p.addScaledVector(Q.h,1.35*dt/R).normalize();}else Q.stuck=(Q.stuck||0)+dt;if(waterDist(Q.p)<1.5)Q.wp=null;if(dm<24&&Math.random()<dt*.10)say(pick(L.filter(e=>!e.dead)),'march');return;}
  if(Q.mode==='flee'){if(Q.t>Q.T){Q.mode='back';Q.p.copy(Q.c);Q.wp=Q.home.clone();for(const E of L)if(!E.dead){E.mode='wander';if(E.st==='flee')go(E,'idle');}}return;}
  /* fighting */if(!C.can||dm>46){Q.lost+=dt;if(Q.lost>(C.can?5:2.2)){Q.mode='back';Q.p.copy(Q.c);Q.wp=Q.home.clone();for(const E of L)if(!E.dead){E.mode='wander';if(!BUSY.has(E.st))go(E,'idle');}WZ.say=0;say(pick(L.filter(e=>!e.dead)),'lost');}return;}Q.lost=0;
  let shields=0,cap=null,ban=0,drm=0,atk=0;for(const E of L){if(E.dead)continue;if(E.sh&&!E.noSh&&SLOT[E.role]===1&&!BUSY.has(E.st))shields++;if(E.role==='cap')cap=E;if(E.role==='bear')ban=1;if(E.role==='drm')drm=1;if(ATK.has(E.st))atk++;}Q.ban=ban;Q.drm=drm&&L.some(e=>e.role==='drm'&&e.st==='form');Q.cap=cap;Q.atk=atk;
  /* F: from you to them, turning slowly so you can get round them */toward(me,Q.c,_b);if(!Q.F||Q.t<.05)Q.F=_b.clone();else{Q.F.lerp(_b,Math.min(1,dt*.7));Q.F.addScaledVector(me,-Q.F.dot(me)).normalize();}
  const want=shields>1?(Q.push>0?2.6:5.2):4.4;Q.D=Q.D==null?Math.max(want,dm):Q.D+(want-Q.D)*Math.min(1,dt*(.30+.12*Q.lv*.3+(ban?.15:0)));if(Q.push>0)Q.push-=dt;
  if(shields>2&&!Q.wall){Q.wall=1;say(cap||L.find(e=>!e.dead&&e.sh),'wall');snd(L[0].api.pos(),'impact-medium-soft',.5,.8,34,.2);}
  /* the officer points, and they come */if(cap&&!BUSY.has(cap.st)&&(Q.ord=(Q.ord??6)-dt)<0&&dm<18){Q.ord=rnd(11,8);go(cap,'order',1.1);WZ.say=0;say(cap,'charge');snd(cap.api.pos(),'bol-horn',.4,1.25,44);Q.push=3.2;Q.next=.7;}
  /* who's next? */Q.next-=dt*(Q.drm?1.5:1)*(ban?1.2:1);const most=(Q.push>0?3:Q.lv>5?2:1)+(shields>3?1:0);if(Q.next<=0&&WZ.near<4){Q.next=rnd(1.7,.8)/(1+.04*Q.lv);const R_=L.filter(E=>!E.dead&&E.st==='form'&&E.cool<=0&&(SLOT[E.role]<3||E.role==='bow'||E.role==='lite'||E.role==='cap'));let best=null,bs=1e9;for(const E of R_){const d=dist(E.p,me),rg=E.role==='bow'||E.role==='lite';if(rg?d<6||d>36:d>11)continue;const s=(rg?4:d)+rnd(3)+(E.role==='cap'?4:0);if(s<bs){bs=s;best=E;}}if(best){const rg=best.role==='bow'||best.role==='lite';if(rg?WZ.vol<=0:atk<most){start(best,C);if(rg)WZ.vol=.55;}}}};
const BUSY=new Set(['stag','slip','sneeze','empty','bub','drop','rec','rec2','slide','wind','lunge','leap','belly','shoot','order','trip','flee']),ATK=new Set(['wind','lunge','leap','belly']);
/* the warning before a blow */
const start=(E,C)=>{const k=E.role;E.cool=rnd(3.6,2.2);E.wind=1;if(k==='bow'||k==='lite'){go(E,'wind',k==='bow'?1.05:.95);return;}go(E,'wind',Math.max(.5,(k==='fat'?.95:k==='swd'?.62:k==='cap'?.7:.66)-.015*E.lv));if(Math.random()<.4)say(E,'charge',.6);snd(E.api.pos(),k==='fat'?'an-bull':'whoosh-medium-soft',k==='fat'?.35:.4,k==='fat'?1.3:.8,26);};
/* one soldier, one frame. true = take him off the list */
const slotOf=(E,Q,me)=>{if(!Q.F)return _c.copy(E.p);const g=SLOT[E.role]||1,F=Q.F;let k=0,n=0;for(const e of Q.m)if(!e.dead&&(SLOT[e.role]||1)===g){if(e===E)k=n;n++;}const c=k-(n-1)/2;if(g===1)return at(me,F,-c*.92,Q.D+Math.abs(c)*.12,_c);if(g===2){const s=(k%2?-1:1)*Q.side,a=s*(1.35+.25*Math.floor(k/2));return at(me,F,S(a)*6.2,Math.cos(a)*6.2,_c);}if(g===3)return at(me,F,-c*1.9,Q.D+3.4,_c);return at(me,F,-c*2.3,Math.max(Q.D+7,E.role==='bow'?17:13),_c);};
const walk=(E,to,v,dt,face)=>{const d=toward(E.p,to,_a);if(d<.12){E.sp*=.7;return d;}const s=Math.min(v,d*3.2);if(E.det>0){E.det-=dt;_a.applyAxisAngle(E.p,E.dtA);}_d.copy(_a);const p0=_e.copy(E.p).clone();if(!spMove(E,_d,s*dt)||dist(p0,E.p)<s*dt*.2){if(!(E.det>0)){E.det=.7;E.dtA=(E.sd2||1)*1.2;E.sd2=-(E.sd2||1);}}E.sp+=(s-E.sp)*Math.min(1,dt*10);if(face)turn(E,face,dt,7);else{E.h.lerp(_d,Math.min(1,dt*7));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();}return d;};
const turn=(E,to,dt,k=6)=>{toward(E.p,to,_a);if(_a.lengthSq()<.5)return;E.h.lerp(_a,Math.min(1,dt*k));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();};
const hitsMe=(E,reach,C)=>{if(E.hitMe||!C.can||dist(E.p,C.me)>reach)return false;/* you can jump over it */return Math.abs((fp.y||0)-(E.alt||0))<1.25&&!wzCover(_a.copy(E.p).multiplyScalar(R+(E.alt||0)+.9),mePt(.9));};
function soldier(E,dt,near,dc){const C=WZ.C,Q=E.sq;let me=C.me;if(E.wet>0&&(E.dry=(E.dry||0)+dt)>2.5)E.wet=Math.max(0,E.wet-dt*.12);
  /* thrown about */const kv=E.kv.length();if(kv>.05){spMove(E,_d.copy(E.kv).divideScalar(kv),kv*dt);E.kv.multiplyScalar(Math.exp(-dt*(E.alt>.05?.7:5.5)));E.kv.addScaledVector(E.p,-E.kv.dot(E.p));}
  if(E.alt>0&&E.st!=='bub'&&!E.tow){E.fallV-=15*dt;E.alt+=E.fallV*dt;if(E.alt<=0){E.alt=0;const v=E.fallV;E.fallV=0;if(near){spxDust(E,5,.8,.05);snd(E.api.pos(),'impact-medium-soft',.6,1.1,34);}if(E.st==='drop')go(E,'rec2',1.5);if(E.st==='leap')land(E,C);if(E.dead&&v<-5&&E.fly===1){E.fly=2;E.alt=.02;E.fallV=-v*.32;}}}
  if(E.dead){if(near)spPose(E,dt,0);else E.fall=9;E.fd2=(E.fd2||0)+dt;if(E.fall>2.2||E.fd2>9){SP.g.remove(E.m);E.gone=1;return true;}return false;}
  if(!near&&!(Q&&Q.near&&Q.mode==='fight')&&!E.awake){return false;}
  E.t+=dt;E.cool-=dt;E.open=Math.max(0,E.open-dt);E.sp=E.sp||0;let sp=0;const T=E.t,st=E.st,fight=Q&&Q.mode==='fight'&&me;E.up=fight&&(st==='form'||st==='idle')?1:0;if(E.gd<E.gd0&&!E.flash)E.gd=Math.min(E.gd0,E.gd+dt*.35);const quick=(Q&&Q.ban?1.2:1)*(Q&&Q.drm?1.15:1)*(1+.02*E.lv);
  const done=T>=E.T;
  switch(st){
   case'form':if(!fight){go(E,'idle');break;}{const to=slotOf(E,Q,me).clone(),g=SLOT[E.role]||1,far=dist(E.p,to);walk(E,to,(far>4?4.3:2.2)*quick,dt,me);sp=E.sp;if(E.role==='drm'&&E.sp<.6)E.drum=(E.drum||0)+dt;}break;
   case'idle':if(E.act){E.act(E,dt,C);sp=E.sp||0;break;}if(Q&&(Q.mode==='patrol'||Q.mode==='back')){const to=at(Q.p,Q.h,(E.i%2?.85:-.85)*(Q.n<3&&Q.n1<2?0:1),1.6-Math.floor(E.i/2)*1.7,_c).clone(),far=dist(E.p,to);walk(E,to,far>5?3.6:far>1.2?2:1.42,dt,far<1.2?at(E.p,Q.h,0,5,_n).clone():null);sp=E.sp;}else if(fight)go(E,'form');else if(E.post){const d=dist(E.p,E.post);if(d>.4){walk(E,E.post,1.5,dt);sp=E.sp;}else{E.sp=0;if(E.ph0)turn(E,E.ph0,dt,2);}}break;
   case'wind':{if(!fight){go(E,'idle');E.wind=0;break;}const rg=E.role==='bow'||E.role==='lite',cm=!rg&&T>E.T-.32;/* the last third of a second he has made up his mind: step aside and he misses */if(!cm){turn(E,me,dt,8);if(!rg)E.aim=(E.aim||V()).copy(me);}if(done){if(!rg&&E.aim)me=E.aim;E.wind=0;if(rg){const p=E.p.clone().multiplyScalar(R+1.45).addScaledVector(E.h,.5);wzThrow(E,E.role==='bow'?'arrow':'stone',p,(E.role==='bow'?.62:.75)+dist(E.p,me)*.028,{ring:E.role==='lite'});snd(p,E.role==='bow'?'move-spring':'whoosh-fast-soft',.4,E.role==='bow'?1.7:1,36);go(E,'shoot',.6);}
       else if(E.role==='fat'){toward(E.p,me,_a);E.mv.copy(_a);go(E,'belly',1.25);}else if(E.role==='swd'){const d=Math.min(6.5,dist(E.p,me));toward(E.p,me,_a);E.kv.copy(_a).multiplyScalar(d/.62);E.fallV=4.65;E.alt=.02;go(E,'leap',2);snd(E.api.pos(),'whoosh-medium-hard',.5,1.1,28);}else{toward(E.p,me,_a);E.mv.copy(_a);/* the officer stands behind the others: he runs as far as it takes, 8 m at most */E.lT=E.role==='cap'?Math.max(.34,Math.min(.62,(dist(E.p,me)-.6)/12)):.34;go(E,'lunge',.21+E.lT);if(E.P)E.P.thr=.5;snd(E.api.pos(),'whoosh-fast-soft',.6,.8,28);}me=C.me;}}break;
   case'lunge':{if(T<(E.lT||.34)){spMove(E,_d.copy(E.mv).addScaledVector(E.p,-E.mv.dot(E.p)).normalize(),Math.min(11,Math.max(2,(E.role==='cap'?12:10)))*dt*quick);sp=4;if(T>.08&&hitsMe(E,1.4,C)){E.hitMe=1;strikeMe(E,WZN[E.role][1],E.h.clone(),{kick:E.role==='cap'?4:2.6});}}if(done){E.open=1.0;go(E,'rec',.95);}}break;
   case'leap':sp=0;if(T>1.6)land(E,C);break;
   case'belly':{if(T>.12){/* he can't turn any more */spMove(E,_d.copy(E.mv).addScaledVector(E.p,-E.mv.dot(E.p)).normalize(),8.4*dt);E.h.copy(_d);sp=5;if(near&&Math.random()<dt*14)spxDust(E,2,.6,.05,-.4);if(hitsMe(E,1.35,C)){E.hitMe=1;strikeMe(E,WZN.fat[1],E.h.clone(),{kick:6,up:4.4,big:0});snd(E.api.pos(),'impact-heavy-soft',.8,1.1);}}if(done){if(E.hitMe){go(E,'rec',.8);}else{E.kv.copy(E.h).multiplyScalar(5);go(E,'slide',2.4);say(E,'miss');snd(E.api.pos(),'transform-stretch',.4,1.2,30);}E.open=2.4;}}break;
   case'order':if(me)turn(E,me,dt);if(done)go(E,fight?'form':'idle');break;
   case'bub':E.alt+=(1.7+.18*S(T*2.4)-E.alt)*Math.min(1,dt*1.6);E.open=1;_a.copy(E.p).multiplyScalar(R+E.alt+.85).addScaledVector(_u.copy(E.p),0);WZ.bub=WZ.bub||[];WZ.bub.push(_a.clone());if(done){E.fallV=0;go(E,'drop');wzBurst(_a,_u,{big:.7});snd(_a,'pop-large-bubble',.6,1.3);}break;
   case'drop':E.open=1;if(E.alt<=0)go(E,'rec2',1.5);break;
   case'flee':{if(!me){go(E,'idle');break;}toward(E.p,me,_a);_d.copy(_a).negate().applyAxisAngle(E.p,E.fd*S(T*1.7));E.h.lerp(_d,Math.min(1,dt*5)).normalize();if(!spMove(E,_d,4.6*dt))E.fd=-E.fd;sp=4.6;if(near&&Math.random()<dt*5)spxDust(E,1,.4,.05,-.3);if(done)go(E,'idle');}break;
   case'cheer':if(done)go(E,'idle');break;
   default:/* stag, slip, sneeze, empty, rec, rec2, slide, shoot, trip */E.open=Math.max(E.open,.1);if(st==='shoot'||st==='rec')E.wind=0;if(done){E.wind=0;if(st==='empty'||st==='sneeze')E.wet=.35;go(E,fight?'form':'idle');}}
  if(BUSY.has(E.st)&&!ATK.has(E.st))E.wind=0;
  E.ph+=dt*sp*3.2;/* water runs off him */if(near&&E.wet>.3&&dc<22&&Math.random()<dt*9*E.wet){_a.copy(E.p).multiplyScalar(R+E.alt+rnd(1.5,.5)).addScaledVector(_b.randomDirection(),.32);_b.set(0,0,0);wzShot({p:_a,v:_b,k:'bit',g:9,r:rnd(.03,.018),T:.5});}
  if(near)spPose(E,dt,sp);return false;}
function land(E,C){E.kv.multiplyScalar(.2);if(hitsMe(E,1.7,C)){E.hitMe=1;strikeMe(E,WZN.swd[1],E.h.clone(),{kick:3});}E.open=1.2;go(E,'rec',.9);}
/* ================= the whole army, a frame ================= */
let lp=null;
window.wzArmyTick=(dt,now,me,out,ign)=>{WZ.t+=dt;wzBitsTick(dt);WZ.say-=dt;WZ.vol-=dt;WZ.fightT=(WZ.fightT||0)+dt;const C=WZ.C=WZ.C||{vel:V(),cam:V()};if(me){if(lp&&dt>0){_a.copy(me).sub(lp).multiplyScalar(R/dt);if(_a.lengthSq()<400)C.vel.lerp(_a,Math.min(1,dt*6));else C.vel.set(0,0,0);}lp=(lp||V()).copy(me);}else lp=null;
  C.me=me;C.out=out;C.ign=ign;C.can=!!me&&out&&!ign&&!fp.sit&&!VIT.down;C.cam.copy(camera.position).normalize();C.quiet=WZ.hush?WZ.hush():1;WZ.me=me;let a=0;for(const E of SP.list)if(ATK.has(E.st)&&!E.dead)a++;WZ.near=a;WZ.fight=0;
  for(let i=WZ.Q.length-1;i>=0;i--){const Q=WZ.Q[i];squad(Q,dt,C);if(Q.mode==='fight')WZ.fight++;if(Q.gone)WZ.Q.splice(i,1);}
  if(typeof wzFrontTick==='function')wzFrontTick(dt,me,C);debTick(dt);pkTick(dt,me);
  flush();};
/* the first army, when there's no front yet (13f4 brings its own) */
window.wzArmyNew=()=>{WZ.Q.length=0;WZ.pk.length=0;DEB.length=0;if(typeof wzFrontNew==='function')return wzFrontNew();for(let i=0;i<16;i++)wzSquad({at:spRandomSpot(),roles:pick([['hop','hop','hop','bow','lite'],['cap','hop','vet','vet','bear','bow'],['swd','swd','fat','lite'],['hop','hop','drm','hop','bow','bow']]),lv:1+i%4});};
window.wzArmyOff=()=>{if(typeof wzFrontOff==='function')wzFrontOff();WZ.Q.length=0;WZ.pk.length=0;DEB.length=0;flush();};
/* ================= how it all looks ================= (from spxPose, 13zx-sparta; T, sT, wT as there). Returns how fast his legs go */
const hit1=t=>t<=0||t>=1?0:t<.28?S(t/.28*1.5708):Math.pow(1-(t-.28)/.72,2)*(3-2*(1-(t-.28)/.72));
window.wzPose=function(E,P,dt,sp,T,sT,wT,m,o,G){const t=E.t,st=E.st,u=E.T<1e8?_zcl(t/E.T):0,h=m.b.h??1,sd=P.sd||1;P.push=Math.max(0,(P.push||0)-dt*4);if(E.nap>.01){const n=E.nap,w=S(WZ.t*1.5);T.hx+=(.42+.10*w)*n;T.lx+=.10*n+.04*w*n;T.lid=Math.max(T.lid||0,1.05*n);T.mo=.22*(1+w)*n;T.rz+=.05*S(WZ.t*.8)*n;}if(P.push>0&&o.sh){T.lx-=.18*P.push;T.rz-=.10*P.push;T.bz-=.08*P.push;T.lid=.8*P.push;}
  /* the shield's gone: that hand is empty */if(E.noSh&&o.sh&&!P.ns){P.ns=1;wzNoShield(P);}
  if(E.role==='drm')wzDrumPose(E,P,T,sT,wT,m,st);
  switch(st){
  case'wind':{const k=Math.min(1,t/.22),j=S(t*46)*.012;if(E.role==='bow'){/* he draws */P.H(T,-1,.04,.10,.96);wT[0]=-1.5+.10;wT[1]=0;wT[2]=1.5;const q=Math.min(1,t/.75);P.H(T,1,-.12,.12,.80-.72*q);T.rbx=1;T.rby=.3;T.rbz=-.6;sT[0]=-1.5;sT[1]=-.2;sT[2]=2.6;T.ri=T.rf=.8;T.tw=.42*q;T.hy=-.40*q;T.lid=.35;T.lx=-.06*q;T.ex=.2;T.mo=.1;T.bx+=j;}
     else if(E.role==='lite'){/* the sling goes round over his head */const a=t*17;P.H(T,-1,.42+.18*Math.cos(a),.92,.14+.18*S(a));T.qby=.4;wT[0]=-1.5+.5*S(a);wT[1]=a%TAU;T.hx=-.2;T.lx=-.08;T.mo=.6;T.lid=0;T.by=.02*S(a*.5);}
     else if(E.role==='fat'){/* he paws the ground like a bull */const q=S(t*15);T.gz=-.12+.16*Math.max(0,q);T.gy=.08*Math.max(0,-q);T.lx=.42*k;T.hx=-.35;T.bz=-.18*k;P.H(T,1,.72,-.42,-.25);P.H(T,-1,.72,-.30,-.30);T.mo=.8;T.br=-.8;T.ba=1;T.sq=-.06*k;T.lid=.1;}
     else if(E.role==='swd'){T.by=-.20*k;T.sq=-.10*k;T.lx=.34*k;T.hx=-.30;T.fz=.16;T.gz=-.20;P.H(T,-1,.55,.10,-.60);wT[0]=-2.3;T.mo=.7;T.ba=1;}
     else{/* spear or sword drawn right back, up on one leg */P.H(T,-1,.42,.34,-.62*k);wT[0]=.08;T.tw=-.55*k;T.lx=-.16*k;T.bz=-.14*k;T.hy=.35*k;T.hx=-.06;T.fy=.16*k;T.fz=.12*k;T.mo=1;T.ba=1;T.br=-.8;T.lid=0;T.bx+=j;if(o.wp==='sword'){P.H(T,-1,.30,.86,-.16);wT[0]=-2.7;}}
     return 0;}
  case'lunge':{T.fz=.30;T.gz=-.34;T.fx*=1.1;T.by=-.12;T.lx+=.16;T.bz+=.06;return t<.3?1.5:0;}
  case'leap':{const a=_zcl(t/.62);T.fz=.22;T.fy=.20;T.gz=-.20;T.gy=.10;T.sq=.08;P.H(T,-1,.34,1.0-1.3*Math.max(0,a-.72)/.28,.10+.6*a);wT[0]=-2.6+2.4*Math.max(0,a-.72)/.28;T.lx=.05+.35*a;T.mo=1;T.lid=0;T.ba=1;P.H(T,1,.70,.15,-.1);return 0;}
  case'belly':{const a=Math.min(1,t/.2);T.lx=-.30*a;T.bz=.20*a;T.hx=.12;P.H(T,1,.85,.12,-.30);P.H(T,-1,.85,.20,-.35);T.mo=1;T.ba=1;T.lid=0;T.by=.05*Math.abs(S(t*18));wT[0]=-1.4;return 5;}
  case'slide':{/* on his belly, arms and legs out, looking up at you */const a=Math.min(1,t/.16),e=t>1.75?_zcl((t-1.75)/.5):0,q=a*(1-e);G.rotation.x=1.42*q;G.position.y=.24*q;T.hx=-.75*q;P.H(T,1,.80,.62,.25);P.H(T,-1,.80,.62,.25);T.fy=.10*Math.max(0,S(t*9))*q;T.gy=.10*Math.max(0,-S(t*9))*q;T.fa=T.ga=.9*q;T.lid=t>1?.45:-.1;T.mo=.8*(1-u);T.br=1;T.ex=S(t*20)*.4;return 0;}
  case'slip':{/* both feet from under him, down on his back, legs in the air */const a=_zcl(t/.26),e=t>1.15?_zcl((t-1.15)/.5):0,q=a*a*(1-e);G.rotation.x=-1.42*q;G.position.y=.52*S(Math.min(1,t/.34)*Math.PI)*.8+.16*q;T.fz=.36*q*(1+.5*S(t*23));T.gz=.36*q*(1-.5*S(t*23));T.fy=.26*q;T.gy=.22*q;P.H(T,1,.85,.25+.5*S(t*21)*(1-e),.1);P.H(T,-1,.85,.25-.5*S(t*21)*(1-e),.1);wT[0]=-1.5;T.mo=1;T.br=1.3;T.lid=-.1;T.ex=S(t*26)*.7;T.hx=.35*q;return 0;}
  case'drop':{T.fz=.2*S(t*15);T.gz=-T.fz;T.fy=T.gy=.05;P.H(T,1,.8,.5+.4*S(t*18),0);P.H(T,-1,.8,.5-.4*S(t*18),0);wT[0]=-1.5;T.mo=1;T.lid=-.1;T.br=1.4;G.rotation.x=-.5*Math.min(1,t*2);return 0;}
  case'rec2':{/* on his behind, stars round his head, up again */const e=t>.95?_zcl((t-.95)/.5):0,q=1-e;T.by=-.42*q*h;T.fz=.34*q+.02;T.gz=.32*q;T.fy=T.gy=.04*q;T.fa=T.ga=-.6*q;T.lx=.10*q+.12*S(t*5)*q;T.lz=.12*S(t*5+1.5)*q;T.hz=.25*S(t*5)*q;P.H(T,1,.50,-.62,-.05);P.H(T,-1,.50,-.62,-.05);wT[0]=-1.5;wT[1]=.5;T.ex=S(t*9);T.ey=Math.cos(t*9);T.lid=.35;T.mo=.4;return 0;}
  case'bub':{G.rotation.z=.25*S(t*1.7);G.rotation.x=.35*S(t*1.1+1);T.fz=.24*S(t*9);T.gz=-.24*S(t*9);T.fy=T.gy=.10;P.H(T,1,.62,.25*S(t*7),.5);P.H(T,-1,.62,-.25*S(t*7),.5);T.rbx=T.qbx=1;T.ri=T.rf=T.qi=.0;wT[0]=-1.5;T.mo=.8;T.br=1.2;T.lid=0;T.sq=.03*S(t*5);return 0;}
  case'sneeze':{const n=t>1.05&&t<1.35?hit1((t-1.05)/.3):0,w=_zcl(t/1.0)*(t<1.05?1:0);T.hx=-.42*w+.85*n;T.lx=-.18*w+.50*n;T.lid=t<1.05?.4*w:1.05;T.mo=t<1.05?.8*w:n;T.br=1.2*w;T.by=.16*n;T.fy=T.gy=.15*n;T.sq=.05*w-.16*n;P.H(T,1,.30,-.2,.4);if(n>.5&&!E.sz){E.sz=1;E.kv.addScaledVector(E.h,-3);}if(t<.5)E.sz=0;if(t>1.4){T.hy=S(t*24)*.3*(2-t)*1.6;T.lid=.2;}return 0;}
  case'empty':{/* helmet off, turned over, out it comes, on again */const q=S(_zcl(t/E.T)*Math.PI),k=Math.min(1,q*1.8);T.hx=.55*k;T.hz=.55*k*sd;P.H(T,1,-.05,.62*k-.5*(1-k),.40);P.H(T,-1,.30,-.5,.3);T.rbx=1;T.rby=-.2;sT[0]=-1.0;sT[1]=.4;sT[2]=2.8;T.lx=.18*k;T.mo=.15;T.lid=.5;T.sm=-.8;T.by=.015*S(t*22)*k;if(k>.7&&P.lo<2&&Math.random()<dt*34){P.at('head',.16*sd,.06,.08,_a);_b.copy(E.h).multiplyScalar(.5);wzShot({p:_a,v:_b,k:'bit',g:10,r:rnd(.05,.03),T:.55});}return 0;}
  case'stag':{T.lx=-.30*(1-u);T.tw=.5*sd*(1-u);P.H(T,1,.95,.25,-.1);P.H(T,-1,.8,.1,-.1);T.mo=1;T.br=1.3;T.lid=-.1;T.fz=.16*(1-u);T.gz=-.16*(1-u);T.hx=-.25*(1-u);return 0;}
  case'rec':{const q=S(Math.min(1,t/E.T)*Math.PI);T.lx=.34*q;T.hx=.18*q;P.H(T,1,.55,-.60,.05);P.H(T,-1,.45,-.40,.45);wT[0]=-.3;T.mo=.6+.3*S(t*13);T.lid=.45;T.br=.5;T.sq=.03*S(t*13);return 0;}
  case'shoot':{if(E.role==='bow'){P.H(T,-1,.04,.10,.96);wT[0]=-1.4;wT[2]=1.5;P.H(T,1,.62,.18,-.30);T.tw=.35*(1-u);T.hy=-.3*(1-u);}else{P.H(T,-1,.10,.20-.5*u,.95);T.lx=.3*(1-u);T.tw=.6*(1-u);}T.mo=.5;return 0;}
  case'order':{const q=Math.min(1,t/.18);P.H(T,-1,.05,.42*q,.95);wT[0]=-.10;wT[1]=0;T.lx=.12*q;T.mo=1.1*(.5+.5*S(t*20));T.hx=-.18;T.ba=1;T.sq=.05*S(Math.min(1,t*3)*Math.PI);P.H(T,1,.8,.35*q,-.2);return 0;}
  case'flee':{const q=S(t*13);P.H(T,1,.42,.98,.12*q);P.H(T,-1,.42,.98,-.12*q);T.rby=T.qby=.4;wT[0]=-1.5+.4*q;wT[1]=.6;sT[0]=-1.5;sT[1]=.6*q;T.lx=-.12;T.hx=-.2;T.hy=.5*S(t*2.1);T.mo=1;T.br=1.4;T.lid=-.1;T.ba=-.6;return 5;}
  case'cheer':{const q=Math.abs(S(t*7));T.by=.16*q;T.fy=T.gy=.15*q;P.H(T,1,.40,.98,.1);P.H(T,-1,.40,.98,.1);wT[0]=-1.5;T.mo=1;T.sm=1;T.ba=-.4;return 0;}
  case'form':if(E.role==='bear'){P.H(T,-1,.22,.05+.05*S(P.t*3),.42);wT[0]=-1.35+.22*S(P.t*2.4);}break;
  }return sp;};
/* through the air, beaten: round and round, then down on his back and gone in a puff */
window.wzFlyPose=function(E,P,T,sT,wT,m,dt){const t=(E.ft=(E.ft||0)+dt),air=E.alt>.03;if(air){P.die=0;E.rx=(E.rx||0)-dt*Math.abs(E.spin)*1.1;P.g.rotation.x=E.rx;P.g.position.y=.5*(1-Math.cos(E.rx))*.9;T.fz=.25*S(t*14);T.gz=-T.fz;P.H(T,1,.95,.35*S(t*17),.1);P.H(T,-1,.95,-.35*S(t*17),.1);wT[0]=-1.5;T.mo=1;T.br=1.4;T.lid=-.1;T.ba=-.7;}
  else{const L=P.die,k=Math.PI*2;/* the last bit of the turn, flat on his back */if(E.r1==null)E.r1=E.rx||0;const to=-1.5-k*Math.round((-E.r1-1.5)/k+.25);E.rx=E.r1+(to-E.r1)*_zcl(L/.16);P.g.rotation.x=E.rx;P.g.position.y=.12;P.H(T,1,.86,.10,-.02);P.H(T,-1,.88,.16,0);wT[0]=-1.5;wT[1]=1.2;T.fx=m.hw+.1;T.gx=-m.hw-.13;T.mo=.5;T.lid=L>.8?1.05:.2;T.ex=S(t*24)*.8*(L<.8?1:0);T.fy=.07*Math.max(0,S(L*11))*(L<1.5?1:0);if(L>2.5){const z=_zcl((L-2.5)/.32);if(!P.pf){P.pf=1;spxPuff(E,0);snd(E.api.pos(),'appear-poof',.35,1.2,26);}P.g.scale.set(P.k*(1-z)*(1+.25*S(z*3)),P.k*Math.max(.001,1-z),P.k*(1-z)*(1+.25*S(z*3)));if(z>=1)E.fall=3;}}};
/* his shield hangs on a bone of its own: closed up into it, it's gone */
window.wzNoShield=P=>{P.o2={...P.o2,sh:0};P.sc('shd',.001,.001,.001);};
window.wzDrumPose=(E,P,T,sT,wT,m,st)=>{if(st!=='form'&&st!=='idle')return;const a=(E.drum||P.t)*7.6,q=Math.max(0,S(a)),r=Math.max(0,-S(a));P.H(T,1,.12,-.30+.45*q,.60);P.H(T,-1,.12,-.30+.45*r,.60);T.rbx=T.qbx=1;T.ri=T.rf=T.rt=.9;sT[0]=-.6-.7*q;sT[1]=.2;wT[0]=-.6-.7*r;wT[1]=-.2;T.hx=.10*S(a*2);T.by=.02*S(a*2);const n=Math.floor(a/Math.PI);if(n!==E.dn){E.dn=n;if(E.sp<1.5)snd(E.api.pos(),'impact-deep-hard',.34,1.35+.2*(n%4===3?1:0),44);}};
}
