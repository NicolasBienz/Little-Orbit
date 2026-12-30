/* ---------- the marmot (12q4) and Cool Ass Monkey (12n): solid, eating out of your hand, more to do ----------
   Both are the user's own models: shape and colours stay, only what they do is here (on top of MMA and MKA, 13zx-creatures4: an act writes a pose, PLAY.run eases it in and out).
   ANK.food(key) → a small thing to hold for something out of the bag (apple, banana, carrot, berry ...), about its middle, as big as in a paw; its scale says how much is left.
   Marmot, new acts: hand (what you gave him, in both paws), root (digs one up and eats it), scratch, yawn, sniff, drink, wave (knows you), ouch. MARMOT.fr = how well he knows you, 0 ... 1, for as long as the game is open. MARMOT.v = his pace (1.15; 3.4 running away).
   Monkey, new acts: hand (out of your hand with his mouth: his hands never leave his pockets), graze (bends down for a stalk and chews it away), straw (lets it hang and wander from side to side), yawn, look. MKA.at(p,v) = where a point of his head or chest is now (the shader's own turns, done again here).
   Test: tools/items/anipets.js ---------- */
{const V=()=>new V3(),_a=V(),_b=V(),_c=V(),_u=V(),rnd=(b,a=0)=>a+Math.random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const EATS=['fapple','fberry','fcarrot','fwheat','fcorn','flettuce','fstraw','fbanana','ftomato','fpepper','fpumpkin'];
/* ---- food ---- */
const mk=(g,c)=>{const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}));m.raycast=()=>{};m.castShadow=true;return m;},ball=(r,c,x=0,y=0,z=0,s)=>{const m=mk(new THREE.SphereGeometry(r,14,10),c);m.position.set(x,y,z);if(s)m.scale.set(...s);return m;},grp=(...L)=>{const g=new THREE.Group();g.add(...L);return g;},tube=(P,r,c)=>mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new V3(...p))),12,r,7),c);
const leaf=(c,x,y,a,l=.03)=>{const m=ball(l,c,x,y,0,[.32,1,.12]);m.rotation.z=a;return m;};
const FD={fapple:()=>grp(ball(.036,0xd8342c,0,0,0,[1,.92,1]),tube([[0,.028,0],[.004,.044,0]],.003,0x5a3a20),leaf(0x5a9a3a,.014,.046,-1.1,.016)),
 fberry:()=>grp(ball(.018,0xc82840),ball(.017,0xb02038,.018,.012,.004),ball(.016,0xd83a50,-.012,.017,.006),leaf(0x5a9a3a,.0,.034,.5,.016)),
 fcarrot:()=>{const c=mk(new THREE.ConeGeometry(.020,.10,12),0xf08030);c.rotation.x=Math.PI;return grp(c,leaf(0x5aa03a,-.008,.068,.3),leaf(0x6fb046,.008,.070,-.3),leaf(0x5aa03a,0,.075,0));},
 fwheat:()=>{const g=grp(tube([[0,-.07,0],[.004,0,0],[0,.03,0]],.003,0xd8b050));for(let i=0;i<7;i++)g.add(ball(.009,0xe8c25a,(i&1?1:-1)*.007,.012+i*.008,0,[.8,1.3,.8]));return g;},
 fcorn:()=>grp(ball(.022,0xf6cc3a,0,.012,0,[1,2.1,1]),leaf(0x7ab04a,-.018,-.012,.35,.04),leaf(0x6aa03a,.018,-.012,-.35,.04)),
 flettuce:()=>grp(ball(.036,0x8cc84e,0,0,0,[1,.85,1]),leaf(0xa8dc68,-.022,.012,.5,.034),leaf(0x9ad25c,.024,.010,-.5,.034)),
 fstraw:()=>grp(ball(.024,0xe0303c,0,0,0,[1,1.2,1]),leaf(0x5a9a3a,-.01,.026,1.1,.014),leaf(0x5a9a3a,.01,.026,-1.1,.014)),
 fbanana:()=>grp(tube([[-.045,.022,0],[-.02,-.004,0],[.018,-.004,0],[.046,.022,0]],.013,0xf6d034),ball(.008,0x6a5018,.049,.026,0)),
 ftomato:()=>grp(ball(.034,0xe03a2c,0,0,0,[1,.85,1]),leaf(0x4a8a34,-.008,.030,1.1,.014),leaf(0x4a8a34,.008,.030,-1.1,.014)),
 fpepper:()=>grp(ball(.028,0xd83028,0,0,0,[1,1.25,1]),tube([[0,.032,0],[.004,.048,0]],.005,0x4a8a34)),
 fpumpkin:()=>grp(ball(.036,0xf09030,0,0,0,[1.1,.8,1.1]),tube([[0,.026,0],[.004,.044,0]],.005,0x6a7a30)),
 root:()=>{const c=mk(new THREE.ConeGeometry(.016,.085,10),0xe8d8b0);c.rotation.x=Math.PI;return grp(c,leaf(0x5a9a3a,-.006,.058,.3,.022),leaf(0x6fb046,.007,.058,-.35,.022));},
 stalk:()=>grp(tube([[0,0,0],[0,.004,.05],[0,-.010,.10]],.0045,0x9ab84a),ball(.014,0xf6d034,0,-.012,.104,[1,.7,1]),ball(.008,0xfaf0d0,0,-.013,.114))};
const COL={fapple:0xf4e8c0,fberry:0xc82840,fcarrot:0xf08030,fwheat:0xe8c25a,fcorn:0xf6cc3a,flettuce:0xa8dc68,fstraw:0xe0303c,fbanana:0xfaeaa0,ftomato:0xe03a2c,fpepper:0xd83028,fpumpkin:0xf09030,root:0xe8d8b0,stalk:0x9ab84a};
ANK.food=k=>{const g=(FD[k]||FD.fapple)();return g;};
/* one thing at a time in somebody's paws or mouth */
const hold=(W,par,k,s,p,r)=>{for(const n in W)if(n!==k)W[n].visible=false;if(!k)return null;const m=W[k]||(W[k]=ANK.food(k));if(m.parent!==par)par.add(m);m.visible=s>.03;m.scale.setScalar(Math.max(.01,s));m.position.set(...p);m.rotation.set(...(r||[0,0,0]));return m;};
const sm=PLAY.sm,up=PLAY.up;
/* is somebody in the way there? (r metres round it; not when it leads out of where he already is) */
const clash=(a,b,y,r,me)=>{const p=LIV.room(_a.copy(b).multiplyScalar(R+y+r),r,me);return p>0&&p>=LIV.room(_a.copy(a).multiplyScalar(R+y+r),r,me)-1e-4;};
const away=(d,o)=>{o.copy(d).sub(LIV.you.d||d);o.addScaledVector(d,-o.dot(d));if(o.lengthSq()<1e-8)o.copy(basisAt(d)[0]);return o.normalize();};

/* ================= the marmot ================= */
const ME={k:'marmot',i:0},PR={};MARMOT.fr=0;MARMOT.v=1.15;
{const f0=marmotFree;marmotFree=function(a,b,y){return f0(a,b,y)&&!clash(a,b,y,.2,ME);};}
const MA=MMA.A,rig={},LIMB=[['Body',[0,.16,-.02],'Body',[0,.36,0],.165],['Head',[0,.55,.02],'Head',[0,.68,0],.115],['LegR',[-.082,.06,.02],'LegR',[-.082,.10,0],.055],['LegL',[.082,.06,.02],'LegL',[.082,.10,0],.055]];
let rg=null;const mg=()=>{const g=MARMOT.g;return g&&g.parent&&g.visible&&PET.carry!=='marmot'&&g.userData.P&&g.userData.P.Head?g:null;};
const calm=()=>!MARMOT.sing&&(!MMA.S.id||!['hand','ouch','dead'].includes(MMA.S.id));
LIV.add({k:'marmot',on:()=>!!(profile&&profile.marmot&&mg()),n:()=>1,pos:(i,v)=>{const g=mg();if(!g)return false;v.copy(g.position);},
 at:(i,B)=>{const g=mg();if(!g||g.scale.y<.6)return false;const P=g.userData.P;if(rg!==g){rg=g;for(const n of['Body','Head','LegR','LegL']){const w=P[n].w;w.rest=P[n].p.toArray();rig[n]=w;}}
  B.p.copy(MARMOT.p).multiplyScalar(R+(MARMOT.vy??MARMOT.y));B.f.copy(MARMOT.f);B.u.copy(MARMOT.p);B.s=1;B.rig=rig;},limbs:()=>LIMB,stand:false,
 hit:()=>{if(!mg())return;MARMOT.fr=0;MARMOT.sing=null;MMA.S.k=.001;MMA.go('ouch',.75);MARMOT.goal=null;MARMOT.flee=1;ANK.snd('wlPeep',MARMOT.g.position,.4,.55,22);},
 likes:()=>calm()&&!MARMOT.flee&&!(MARMOT.full>performance.now())&&MMA.S.id!=='sleep'?EATS:null,name:()=>'Marmot',mouth:(i,v)=>{const g=mg();if(g)v.set(0,.03,.13).applyMatrix4(g.userData.P.Head.w.matrixWorld);},
 feed:(i,h)=>{if(!mg()||!calm())return false;MARMOT.goal=null;const S=MMA.S;S.k=.001;MMA.go('hand',7);S.food=h.key;S.cr=0;away(MARMOT.p,_b);MARMOT.f.copy(_b).negate();MARMOT.fr=Math.min(1,MARMOT.fr+.25);MARMOT.full=performance.now()+25000;MARMOT.hi=performance.now()+60000;ANK.snd('wlSniff',MARMOT.g.position,.12,1.6,9);}});
/* both paws at his mouth; s = how much is left */
const nib=(P,t,S,k,s,a,c)=>{const n=Math.sin(t*19);P.ak=a;P.r=[-1.76-.05*c*n,0,.60];P.l=[-1.76-.05*c*n,0,-.60];P.m=(.30+.30*n)*c;P.h[0]+=(.16+.05*n*c)*a;P.t[1]=.25*Math.sin(t*3)*a;P.b=[1+.03*a,1-.02*a,1+.03*a];hold(PR,MARMOT.g,k,a>.5?s:0,[0,.475,.235],[-.15,.3*Math.sin(t*1.7),.12]);
 S.cr=(S.cr||0)-1/60;if(c>.7&&S.cr<=0){S.cr=rnd(.5,.22);_c.set(0,.49,.22).applyMatrix4(MARMOT.g.matrixWorld);ANK.bits(_c,MARMOT.p,COL[k]||0xe8c890,2,.35,.006,1.5);if(Math.random()<.5)ANK.snd(k==='fcarrot'||k==='root'||k==='fapple'?'wlCrack':'wlChew',MARMOT.g.position,.07,1.7,9);}};
Object.assign(MA,{
 /* he stretches for it, takes it in both paws, smells it, eats it, licks his chops and looks at you */
 hand(P,t,S){const T=S.dur,r=up(0,.35,.45,.8,t),a=up(.15,.5,T-1.1,T-.6,t),sn=up(.7,.85,1.25,1.4,t),c=up(1.4,1.6,T-1.5,T-1.2,t);nib(P,t,S,S.food,1-.97*sm(1.5,T-1.3,t),a,c);P.b[1]+=.07*r;P.h[0]+=-.32*r*a+.10*sn*Math.sin(t*26);P.r[0]+=.55*r;P.l[0]+=.55*r;P.h[0]-=.24*up(T-1.2,T-.9,T-.4,T,t);P.m=Math.max(P.m,.4*up(T-1.1,T-.95,T-.6,T-.4,t)*(.5+.5*Math.sin(t*16)));},
 /* nose down, paws going like a mill, earth flying; a tug, and there it is; up on his seat and eat */
 root(P,t,S){const T=S.dur,d=up(.1,.45,2.3,2.45,t),q=up(2.3,2.4,2.62,2.72,t),a=sm(2.65,2.95,t)*(1-sm(T-.6,T-.1,t)),n=Math.sin(t*21);
  if(t>2.6)nib(P,t,S,'root',1-.97*sm(3.3,T-.9,t),a,up(3.2,3.4,T-1,T-.7,t));else{P.ak=Math.max(d,q);P.r=[-1.15+.5*n*d,0,.22];P.l=[-1.15-.5*n*d,0,-.22];hold(PR,MARMOT.g,q>.2?'root':null,q,[0,.12+.25*sm(2.4,2.7,t),.30]);S.cr=(S.cr||0)-1/60;if(d>.8&&S.cr<=0){S.cr=.11;_c.set(rnd(.05,-.05),.04,.24).applyMatrix4(MARMOT.g.matrixWorld);ANK.bits(_c,MARMOT.p,[0x5a3a22,0x6a4a2c,0x6f9a44],2,.8,.011,1.3);if(Math.random()<.4)ANK.snd('wlGrass',MARMOT.g.position,.10,1.5,9);}}
  const l=Math.max(d,q*(1-sm(2.5,2.7,t)));P.L[0]=.62*l-.22*q;P.z=-.05*l;P.h[0]+=(.25+.07*n)*d-.1*q;P.b[1]*=1-.04*l;P.t[0]=.45*d;P.t[1]+=.3*n*d;P.L[1]=.04*n*d;},
 /* behind the ear, his head pushed into the paw; the foot on that side can't help thumping along */
 scratch(P,t,S){const a=up(.1,.5,S.dur-.5,S.dur-.05,t),e=up(.5,.6,S.dur-.7,S.dur-.5,t),n=Math.sin(t*30)*e,m=Math.max(0,Math.sin(t*15))*e;P.L[1]=.10*a;P.h[2]=-.38*a+.06*n;P.h[0]=.12*a;P.h[1]=.30*a;P.ak=a;P.l=[-2.55+.20*n,0,-.42];P.r=[-.35,0,-.25];P.lk=a;P.q=-.65*m;P.p=0;P.m=.14*a;P.B[0]=.02*n;P.t[1]=.4*n;},
 /* arms out, head back, a mouth like a barn door */
 yawn(P,t,S){const a=up(.1,.9,1.6,2.3,t),w=Math.sin(t*30)*up(1,1.1,1.5,1.6,t);P.ak=a;P.r=[-2.1,0,-.95+.03*w];P.l=[-2.1,0,.95-.03*w];P.h[0]=-.42*a;P.m=1.05*up(.3,.9,1.5,2,t);P.b=[1-.05*a,1+.11*a,1-.05*a];P.B[0]=-.10*a;P.t[0]=-.2*a;P.h[2]=.05*w;},
 /* nose to the ground, along something only he can smell */
 sniff(P,t,S){const a=up(.1,.5,S.dur-.5,S.dur-.05,t),n=Math.sin(t*23);P.L[0]=.66*a;P.z=-.05*a;P.h[0]=(.10+.05*n)*a;P.h[1]=.55*Math.sin(t*1.5)*a;P.ak=a;P.r=[-.75,0,.12];P.l=[-.75,0,-.12];P.t[0]=.4*a;P.t[1]=.35*Math.sin(t*6)*a;P.L[1]=.05*Math.sin(t*1.5)*a;P.m=.05;S.cr=(S.cr||.8)-1/60;if(S.cr<=0){S.cr=rnd(2.4,1.2);ANK.snd('wlSniff',MARMOT.g.position,.07,1.7,8);}},
 /* down at the water on his front paws: laps, lifts his head, swallows */
 drink(P,t,S){const a=up(.1,.7,S.dur-.7,S.dur-.05,t),c=t%3.1,l=up(.1,.4,2.0,2.35,c),n=Math.sin(t*17);P.L[0]=(.80*l+.35*(1-l))*a;P.z=-.07*a;P.h[0]=(.32*l+.05*n*l-.42*(1-l))*a;P.m=(.18+.14*n)*l*a;P.ak=a;P.r=[-1.0-.2*l,0,.10];P.l=[-1.0-.2*l,0,-.10];P.t[0]=.35*a;S.cr=(S.cr||.5)-1/60;if(l>.9&&a>.9&&S.cr<=0){S.cr=.62;_c.set(0,.1,.45).applyMatrix4(MARMOT.g.matrixWorld);ANK.ring(_c.clone().normalize(),.22,1);ANK.snd('wlDrip',MARMOT.g.position,.10,1.3,9);}},
 /* he knows you: hat, well, paw high and to and fro */
 wave(P,t,S){const a=up(.1,.4,S.dur-.45,S.dur-.05,t),n=Math.sin(t*11);P.ak=a;P.r=[-2.75,0,-.35+.42*n];P.l=[-.25,0,-.3];P.b=[1-.03*a,1+.05*a,1-.03*a];P.h[0]=-.14*a;P.h[2]=-.12*a+.04*n*a;P.m=.55*a*(.6+.4*Math.sin(t*7));P.y=.03*Math.abs(Math.sin(t*5.5))*a;P.t[1]=.5*Math.sin(t*9)*a;},
 /* straight up, everything out */
 ouch(P,t,S){const u=cl(t/.55),y=4*u*(1-u),a=up(0,.06,.55,.72,t);P.y=.30*y;P.ak=a;P.r=[-2.5,0,-.7];P.l=[-2.5,0,.7];P.lk=a;P.p=-.6;P.q=.5;P.m=1.1*a;P.h[0]=-.3*a;P.b=[1-.10*y,1+.14*y,1-.10*y];P.t[0]=-.6*a;}});
/* what else he may feel like: the first act list stays, these come in between */
const near0={at:0,w:null};
{const p0=marmotPose;marmotPose=function(P,dt,st){const S=MMA.S,g=MARMOT.g,his=g&&g.userData.P===P,id0=S.id,n0=S.n;p0(P,dt,st);if(!his)return;
  const now=performance.now(),comp=compWith('marmot'),free=!st.held&&PET.carry!=='marmot'&&CSEAT.k!=='marmot';if(!S.id||!['hand','root'].includes(S.id))hold(PR,g,null);
  /* he has just chosen one of his old ones: half of the time it's a new one instead (never the same twice) */
  if(S.id&&S.n!==n0&&S.t<.05&&['eat','sun','watch','wash'].includes(S.id)&&free){const wasSleep=near0.sl;near0.sl=0;if(wasSleep){MMA.go('yawn',2.4);}else if(near0.last===S.id||Math.random()<.5){const L=['root','scratch','yawn','sniff','sniff'].filter(k=>k!==near0.last);const k=L[Math.floor(Math.random()*L.length)];MMA.go(k,{root:7.5,scratch:2.6,yawn:2.4,sniff:rnd(5,3)}[k]);S.cr=0;}near0.last=S.id;}
  if(S.id==='sleep')near0.sl=1;
  /* down at the lake: he drinks when he gets there */
  if(near0.w&&free&&!comp){if(MARMOT.p.distanceTo(near0.w)*R<.22&&!S.id&&!MARMOT.walk){ANK.wetward(MARMOT.p,_b);if(_b.lengthSq()>.1){MARMOT.f.copy(_b);MMA.go('drink',rnd(8,6));S.cr=.8;}near0.w=null;near0.at=now+90000;}else if(now>near0.t)near0.w=null;}
  /* an old friend comes along */
  if(MARMOT.fr>=.5&&free&&!S.id&&!st.sing&&LIV.you.on&&!(MARMOT.hi>now)){const d=MARMOT.p.distanceTo(LIV.you.d)*R;if(d<4.5&&d>1&&LIV.you.v<4.2){MARMOT.hi=now+90000;MARMOT.goal=null;MARMOT.f.copy(away(MARMOT.p,_b).negate());MMA.go('wave',2.4);}}
  if(MARMOT.flee&&S.id==='ouch'&&S.t>.62||MARMOT.flee&&!S.id){if(MARMOT.flee===1){MARMOT.flee=2;MARMOT.fleeT=now+4500;S.id=null;S.k=0;away(MARMOT.p,_u);for(let i=0;i<8;i++){const q=ANK.off(MARMOT.p,_b.copy(_u).applyAxisAngle(MARMOT.p,rnd(1,-1)*i*.3),rnd(8,5),V());if(waterDist(q)>.5){MARMOT.goal=q;MARMOT.t=3;break;}}}}
  if(MARMOT.flee===2){MMA.wait=Math.max(MMA.wait,3);if(!MARMOT.goal||now>MARMOT.fleeT){MARMOT.flee=0;MARMOT.goal=null;if(!S.id)MMA.go('watch',4.2);}}
  MARMOT.v=MARMOT.flee===2?3.4:1.15;};}
/* now and then he sets off for the water, if there is some near by */
{const t0=marmotTick;marmotTick=function(dt){t0(dt);const g=MARMOT.g;if(!g||!profile||!profile.marmot||profile.marmot.stay||compWith('marmot')||PET.carry==='marmot'||MMA.S.id||near0.w||MARMOT.flee||!MARMOT.p)return;const now=performance.now();if(now<near0.at)return;near0.at=now+20000;if(ANK.ice()||PLAY.night(MARMOT.p))return;const w=ANK.shore(MARMOT.p,.12,9);if(!w||w.distanceTo(MARMOT.home)*R>12)return;near0.w=w;near0.t=now+16000;MARMOT.goal=w.clone();MARMOT.t=1;};}

/* ================= Cool Ass Monkey ================= */
const MK={k:'cam',i:0},PM={},E1=new THREE.Euler(),Q1=new THREE.Quaternion();MKA.fr=0;
/* a point of his at rest (y over .6: chest or head) → where the pose has it, in his own metres at size 1; q = how he is turned there */
MKA.at=(p,o,q)=>{const U=MKA.U,k=U.uMk.value,v=o.copy(p),hd=sm(.77,.85,p.y),rx=(c,a)=>{const s=Math.sin(a),e=Math.cos(a),y=v.y-c[1],z=v.z-c[2];v.y=c[1]+y*e-z*s;v.z=c[2]+y*s+z*e;},ry=(c,a)=>{const s=Math.sin(a),e=Math.cos(a),x=v.x-c[0],z=v.z-c[2];v.x=c[0]+x*e+z*s;v.z=c[2]-x*s+z*e;},rz=(c,a)=>{const s=Math.sin(a),e=Math.cos(a),x=v.x-c[0],y=v.y-c[1];v.x=c[0]+x*e-y*s;v.y=c[1]+x*s+y*e;};
 const N=[0,.79,-.01],C=[0,.5,0],H=[0,.41,0],M=MONKEY.U;ry(N,M.uLook.value*hd);rx([0,.42,0],.07*M.uAmp.value);if(k>.001){const h=U.uMh.value,c=U.uMc.value,r=U.uMr.value;rz(N,h.z*hd);rx(N,h.x*hd);ry(N,h.y*hd);rz(C,c.z);rx(C,c.x);ry(C,c.y);rz(H,r.z);rx(H,r.x);ry(H,r.y);v.add(U.uMp.value);if(q)q.set(h.x*hd+c.x+r.x,h.y*hd+c.y+r.y+M.uLook.value*hd,h.z*hd+c.z+r.z);}else if(q)q.set(0,M.uLook.value*hd,0);return v;};
const CAP=[[0,.12,0,0,.5,0,.15],[0,.62,0,0,.62,0,.15],[0,.9,0,0,.9,0,.14]],HP=new V3(0,.60,0),HD=new V3(0,.90,.01),MO=new V3(0,.845,.125),mon=()=>MONKEY.g.visible&&MONKEY.p&&!flight;
{const m0=monkeyOk;monkeyOk=function(d){if(!m0(d))return false;const M=MONKEY;return!M.p||!clash(M.p,d,groundH(d),.13,MK);};}
LIV.add({k:'cam',on:mon,n:()=>1,pos:(i,v)=>{v.copy(MONKEY.g.position);},at:(i,B)=>{if(!mon())return false;const g=MONKEY.g;B.p.copy(g.position);B.f.set(0,0,1).applyQuaternion(g.quaternion);B.s=MONKEY.h;},
 caps:()=>{const p=MKA.U.uMk.value>.001?MKA.U.uMp.value:_c.set(0,0,0),c=CAP[0],hy=.41+p.y;c[0]=p.x*.5;c[2]=p.z*.5;c[1]=Math.max(.12,.12+p.y*.2);MKA.at(HP,_a);c[3]=(p.x+_a.x)/2;c[4]=(hy+_a.y)/2;c[5]=(p.z+_a.z)/2;CAP[1][0]=CAP[1][3]=_a.x;CAP[1][1]=CAP[1][4]=_a.y;CAP[1][2]=CAP[1][5]=_a.z;MKA.at(HD,_a);CAP[2][0]=CAP[2][3]=_a.x;CAP[2][1]=CAP[2][4]=_a.y;CAP[2][2]=CAP[2][5]=_a.z;return CAP;},stand:false,
 hit:()=>{if(!mon()||MKA.S.id==='hop')return;MKA.fr=0;MKA.S.k=.001;MKA.S.food=null;MKA.go('startle',1.2);MKA.run=performance.now()+5000;ANK.snd('wlSquawk',MONKEY.g.position,.20,.7,20);},
 likes:()=>mon()&&!(MKA.full>performance.now())&&!(MKA.run>performance.now())&&!['hop','hand','startle'].includes(MKA.S.id)&&!(MKA.S.id==='sit'&&MKA.S.sleep)?EATS:null,name:()=>MONKEY.name,mouth:(i,v)=>{MKA.at(MO,v).applyMatrix4(MONKEY.g.matrixWorld);},
 feed:(i,h)=>{if(!mon())return false;const S=MKA.S;S.k=.001;MKA.go('hand',6.4);S.food=h.key;S.cr=0;MKA.full=performance.now()+25000;MKA.cd=30;MKA.fr=Math.min(1,MKA.fr+.25);MONKEY.f.copy(away(MONKEY.p,_b).negate());MONKEY.walk=false;}});
const chew=(P,t,c)=>{const n=Math.sin(t*13);P.h[0]+=.045*n*c;P.h[2]+=.05*Math.sin(t*6.5)*c;P.s[0]+=.006*n*c;P.s[1]+=.006*n*c;};
Object.assign(MKA.A,{
 /* leans over, takes it with his teeth, straightens up as if nothing had happened, chews with his whole head; a slow nod: not bad */
 hand(P,t,S){const T=S.dur,r=up(.05,.5,.7,1.15,t),c=up(1.2,1.5,T-1.7,T-1.4,t),n=up(T-1.2,T-.95,T-.85,T-.5,t);P.c[0]=.42*r-.08*c-.12*n;P.r[0]=.12*r;P.p[2]=-.02*r;P.h[0]=-.30*r-.10*c-.34*n;P.h[2]=.12*c;P.r[2]=.04*c;P.p[0]=.015*c;P.l[3]=-.25*Math.max(0,Math.sin(t*6))*c;chew(P,t,c);S.left=t<.55?0:1-sm(1.4,T-1.6,t);},
 /* all the way down from the hips, legs straight, for a dandelion: bites it off, up again, and the stalk goes in bit by bit */
 graze(P,t,S){const T=S.dur,d=up(.1,.8,1.35,2.0,t),g=up(.9,1.0,1.2,1.3,t),c=up(2.1,2.4,T-.9,T-.5,t);P.r[0]=1.05*d;P.p[2]=-.10*d;P.p[1]=-.05*d;P.c[0]=.75*d-.06*c;P.h[0]=-.30*d+.22*g*Math.sin(t*40)*.3-.05*c;P.l[0]=.02*d;P.q[0]=-.02*d;P.h[1]=.3*Math.sin(t*.9)*c;P.r[2]=.04*c;P.p[0]=.015*c;chew(P,t,c);S.food='stalk';S.left=t<1.15?0:1-.95*sm(2.4,T-.9,t);},
 /* a stalk in the corner of his mouth, from left to right and back, weight on one leg, all the time in the world */
 straw(P,t,S){const T=S.dur,a=up(.1,.6,T-.6,T-.1,t);P.p[0]=.035*a;P.r[2]=-.06*a;P.c[2]=.09*a;P.c[0]=-.10*a;P.h[0]=(-.14+.02*Math.sin(t*5))*a;P.h[1]=.35*Math.sin(t*.7)*a;P.h[2]=-.10*a;P.q[2]=.05*a;P.q[3]=.10*a;S.food='stalk';S.left=t<.1||t>T-.25?0:1;S.sw=Math.sin(t*.9)*.7;S.bob=.25*Math.sin(t*5);},
 yawn(P,t,S){const a=up(.1,.9,1.5,2.2,t),w=Math.sin(t*28)*up(1,1.1,1.4,1.5,t);P.h[0]=-.50*a;P.h[2]=.10*a+.03*w;P.c[0]=-.20*a;P.s[0]=P.s[1]=.05*a+.004*w;P.s[2]=.09*a;P.p[1]=.012*a;P.l[1]=P.q[1]=.012*a;P.l[3]=P.q[3]=.18*a;},
 /* leans out to one side, then the other: what's going on over there? */
 look(P,t,S){const T=S.dur,a=up(.1,.4,T-.4,T,t),s=sm(.2,.5,t)-2*sm(T*.45,T*.45+.35,t);P.p[0]=.05*s*a;P.r[2]=-.10*s*a;P.c[2]=-.16*s*a;P.h[1]=.55*s*a;P.h[2]=.14*s*a;P.h[0]=-.06*a;P.p[1]=-.008*a;P.q[1]=.03*Math.max(0,s)*a;P.l[1]=.03*Math.max(0,-s)*a;P.q[3]=.4*Math.max(0,s)*a;P.l[3]=.4*Math.max(0,-s)*a;}});
{const p0=MKA.pick;let last='';MKA.pick=M=>{const S=MKA.S,slept=S.sleep;if(PLAY.night(M.p))return p0(M);let k='';if(slept)k='yawn';else if(Math.random()<.52){const L=['graze','graze','straw','straw','yawn','look'].filter(x=>x!==last);k=L[Math.floor(Math.random()*L.length)];}if(!k){p0(M);last=MKA.S.id;return;}S.sleep=0;last=k;S.cr=0;return MKA.go(k,{graze:7.5,straw:rnd(14,8),yawn:2.4,look:3}[k]);};}
{const m0=monkeyUpdate,Hq=V();monkeyUpdate=function(dt){const M=MONKEY,S=MKA.S;
  /* somebody hit him: he's off, faster than he would admit */if(MKA.run>performance.now()&&M.p&&!S.id){M.walk=true;M.t=Math.max(M.t,.6);if(LIV.you.on&&M.p.distanceTo(LIV.you.d)*R<9)M.f.lerp(away(M.p,_b),Math.min(1,dt*3));dt*=1.7;}
  const g0=S.id;m0(dt);if(!M.g.visible)return;const s=S.id&&S.food&&['hand','graze','straw'].includes(S.id)&&S.k>.05?S.left||0:0;if(s<=0){hold(PM,M.g,null);}else{const st=S.food==='stalk',o=MKA.at(MO,_a,Hq);hold(PM,M.g,S.food,s*(st?1.25:1.5),[o.x,o.y-(st?0:.01),o.z],[Hq.x+(st&&S.id==='straw'?S.bob:0),Hq.y+(st?(S.id==='straw'?S.sw:.5):0),Hq.z]);
   S.cr=(S.cr||0)-dt;if(s<.97&&s>.06&&S.cr<=0){S.cr=rnd(.6,.3);_c.copy(o).applyMatrix4(M.g.matrixWorld);ANK.bits(_c,M.p,COL[S.food]||0xe8c890,1,.3,.005,1.4);if(Math.random()<.5)ANK.snd('wlChew',M.g.position,.07,1.5,9);}}
  /* after a meal from a friend: a few steps for you */if(g0==='hand'&&!S.id&&MKA.fr>=.5&&!(MKA.cdD>performance.now())){MKA.cdD=performance.now()+120000;MKA.go('dance',4.7);}};}
}
