/* ---------- the hammer, the hoe and the spear: their strikes (the axe and pickaxe are 12c) ----------
   The same cartoon as the axe's: a wind-up that crouches and shivers, a stroke of a few frames that stretches and leaves a smear, a rubbery end. Each goes the way the real tool goes: the hammer up behind the right shoulder and down in front of you,
   the hoe up, down into the ground and PULLED back towards you, the spear drawn back level and thrust straight ahead.
   What they do hasn't changed, nor when: tilling and catching a fish happen on the click (07, 08), the Red Monster's eye at the blow, like the axe's (swtMelee). Those set `spearThrust`, and swtVM (every frame, from spearUpdate) starts a strike when it sees that go up.
   Only what you see and hear of it waits for the blow (SWT.wait): the dug ground, its sound and clods, the speared fish.
   SWT.C = the strike going on {kind,t,tp,face,from}; another player's avatar gets the same through st.held + st.swing {kind,t,face} (12s2). A strike is a track of keys, [time, key, how it gets there], read by swtPose, which 12c's axePose hands
   over to (K.fn); sk(f,e,...) keys as there. In first person `roll` turns the tool in the fists: they hold it as the axe is held (edge to the left), while its face must look down */
const SWT={C:null,last:0,wait:[],kick:{t:9,k:0,y:0},K:{}};
{
const DN=[0,-1],LF=[-1,0],HALF=-Math.PI/2,ein=u=>Math.pow(u,2.2),out3=u=>1-Math.pow(1-u,3),spring=u=>springK(u,8);
const env=(t,a,b)=>t<a||t>b?0:Math.sin(Math.PI*(t-a)/(b-a)),ring=(t,a,d,w)=>t<a?0:Math.exp(-(t-a)*d)*Math.cos((t-a)*w);
/* the pose at time t: between two keys of the track the head goes round its arc (strokeQ), never straight across */
function swtPose(K,t,out){out.jit=0;out.sx=out.sy=1;out.bend=out.wob=out.cr=out.shv=out.roll=0;out.A=out.B='idle';out.k=0;const S=K.s;
  if(t==null||t>=CH.dur){out.p.copy(K.idle.p);out.q.copy(K.idle.q);out.tw=out.ln=0;out.s=S?S.idle:1;return out;}
  const T=K.tr;let i=1;while(i<T.length-1&&t>=T[i][0])i++;const[t1,B,ez]=T[i],[t0,A]=T[i-1],k=ez(Math.max(0,Math.min(1,(t-t0)/(t1-t0)))),fr=i===1&&K.from,a=fr||K[A],b=K[B];
  out.p.lerpVectors(a.p,b.p,k);if(a.f!=null&&b.f!=null)strokeQ(a.f+(b.f-a.f)*k,a.e+(b.e-a.e)*k,[a.dir[0]+(b.dir[0]-a.dir[0])*k,a.dir[1]+(b.dir[1]-a.dir[1])*k],out.q,a.tp);else out.q.slerpQuaternions(a.q,b.q,k);
  const g=(M,d)=>{const x=fr&&M===K.tw?fr.tw:fr&&M===K.ln?fr.ln:fr&&M===K.r?fr.roll:M[A]??d,y=M[B]??d;return x+(y-x)*k;};
  out.tw=g(K.tw,0);out.ln=g(K.ln,0);out.roll=K.r?g(K.r,0):0;out.s=S?(fr?fr.s:S[A]??1.2)+((S[B]??1.2)-(fr?fr.s:S[A]??1.2))*k:1;out.A=A;out.B=B;out.k=k;K.fx(t,out);out.tw+=out.shv*.02;return out;}
const base=(o,tr,m)=>Object.assign(o,{fn:swtPose},tr,m);

/* ---- the hammer ---- */
{const M={s0:.33,s1:.41,s2:.41,hd:.35,tr:[[0,'idle'],[.20,'up',ease],[.33,'cock',easeOut],[.41,'hit',ein],[.455,'hit',ease],[.56,'up1',easeOut],[.66,'hit2',u=>u*u],[1.02,'idle',ease]],
    fx(t,o){o.shv=t>.2&&t<.33?Math.sin(t*150)*(t-.2)/.13:0;o.cr=t<.33?.9*ease(Math.min(1,t/.22)):t<.41?.9-1.5*(t-.33)/.08:-.6*Math.max(0,1-(t-.41)/.04)+1.0*env(t,.42,.58)+.5*env(t,.64,.80);
      o.bend=t<.33?-.7*env(t,0,.21)+.25*Math.max(0,(t-.2)/.13)+.1*o.shv:t<.41?.25+.8*Math.min(1,(t-.33)/.03):-1.0*ring(t,.41,13,58)-.35*env(t,.46,.66)-.3*ring(t,.66,14,50);
      o.sy=t<.33?1-.09*ease(Math.min(1,t/.2)):t<.41?1+.36*env(t,.32,.45):1-.24*ring(t,.41,15,40)-.10*ring(t,.66,16,40);o.sx=1+(t<.41?.35*env(t,.33,.45):.25*Math.exp(-(t-.41)*16));}},
  W={tw:{up:-.30,cock:-.55,hit:.20,up1:.06,hit2:.12},ln:{up:-.14,cock:-.30,hit:.50,up1:.16,hit2:.34}};
 SWT.K.hammer={vm:base({idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),up:sk(-4,78,[.17,-.15,-.37],DN),cock:sk(-9,116,[.20,-.09,-.36],DN),hit:sk(-20,3,[.12,-.22,-.38],DN),up1:sk(-14,40,[.14,-.19,-.37],DN),hit2:sk(-19,8,[.125,-.225,-.375],DN),
    r:{up:HALF,cock:HALF,hit:HALF,up1:HALF,hit2:HALF},s:{idle:.66,up:1.05,cock:1.15,hit:1.42,up1:1.15,hit2:1.15},off:new V3(.035,-.025,0)},M,W),
  tp:base({cyl:1,sc:1,L:-.085,R:.035,idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),up:sk(-6,84,[52,.40,.72],DN,1),cock:sk(-14,140,[64,.40,.90],DN,1),hit:sk(-4,7,[4,.47,.52],DN,1),up1:sk(-6,24,[14,.42,.48],DN,1),hit2:sk(-4,-8,[6,.45,.45],DN,1)},M,W)};}

/* ---- the hoe: chop, bite, pull, flick ---- */
{const M={s0:.32,s1:.40,s2:.40,hd:.57,tr:[[0,'idle'],[.19,'up',ease],[.32,'cock',easeOut],[.40,'hit',ein],[.49,'hit',ease],[.72,'pull',ease],[.80,'lift',easeOut],[1.02,'idle',ease]],
    fx(t,o){o.shv=t>.19&&t<.32?Math.sin(t*150)*(t-.19)/.13:0;const bite=t>.4?Math.exp(-(t-.4)*20)*Math.sin((t-.4)*85):0;
      o.cr=t<.32?.85*ease(Math.min(1,t/.2)):t<.4?.85-1.3*(t-.32)/.08:.75*ring(t,.42,10,20)*Math.min(1,(t-.4)/.04)+.55*env(t,.47,.8)-.35*env(t,.74,.95);
      /* small numbers: the same bend is far more at the end of a handle this long */o.bend=.42*(t<.32?-.7*env(t,0,.2)+.2*Math.max(0,(t-.19)/.13)+.1*o.shv:t<.4?.2+.8*Math.min(1,(t-.32)/.03):-1.1*bite-1.0*env(t,.46,.76)+.8*env(t,.74,.92));
      o.sy=t<.32?1-.08*ease(Math.min(1,t/.2)):1+.22*env(t,.31,.42)-.14*Math.exp(-Math.max(0,t-.4)*14)*(t>.4?1:0)+.07*env(t,.48,.74);o.sx=1+.2*env(t,.32,.45);o.jit=bite;}},
  W={tw:{up:-.24,cock:-.42,hit:.12,pull:-.20,lift:-.12},ln:{up:-.12,cock:-.26,hit:.42,pull:.04,lift:-.10}};
 SWT.K.hoe={vm:base({idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),up:sk(-4,72,[.16,-.17,-.38],DN),cock:sk(-9,106,[.19,-.10,-.37],DN),hit:sk(-24,15,[.15,-.23,-.40],DN),pull:sk(-24,4,[.20,-.23,-.20],DN),lift:sk(-10,40,[.15,-.20,-.33],DN),
    r:{up:HALF,cock:HALF,hit:HALF,pull:HALF,lift:HALF*.7},s:{idle:.62,up:.95,cock:1,hit:1.2,pull:1.15,lift:.9},off:new V3(.035,-.045,0)},M,W),
  tp:base({cyl:1,sc:1,L:-.13,R:.06,idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),up:sk(-6,72,[34,.40,.66],DN,1),cock:sk(-10,122,[42,.38,.84],DN,1),hit:sk(-3,-12,[4,.46,.60],DN,1),pull:sk(-6,-46,[26,.27,.66],DN,1),lift:sk(0,-6,[22,.34,.48],DN,1)},M,W)};}

/* ---- the spear ---- */
{const M={s0:.31,s1:.38,s2:.38,sw:.34,hd:.72,tr:[[0,'idle'],[.17,'up',ease],[.31,'cock',easeOut],[.38,'hit',ein],[.50,'hit',ease],[.68,'back',easeOut],[1.02,'idle',ease]],
    fx(t,o){o.shv=t>.17&&t<.31?Math.sin(t*150)*(t-.17)/.14:0;o.cr=t<.31?.9*ease(Math.min(1,t/.2)):t<.38?.9-1.4*(t-.31)/.07:-.5*Math.exp(-(t-.38)*12);
      /* the shaft hums after the thrust */o.bend=.30*(t<.38?-.5*env(t,0,.17)+.15*o.shv:Math.exp(-(t-.38)*7)*Math.sin((t-.38)*62));
      o.sy=t<.31?1-.10*ease(Math.min(1,t/.2)):t<.38?.90+.55*(t-.31)/.07:1+.45*Math.exp(-(t-.38)*13)*Math.cos((t-.38)*24);o.sx=1-.18*env(t,.30,.44);}},
  W={tw:{up:-.45,cock:-.95,hit:.62,back:.1},ln:{up:.04,cock:-.10,hit:.34,back:.08}};
 SWT.K.spear={vm:base({idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),up:sk(-10,16,[.21,-.19,-.34],LF),cock:sk(-13,9,[.27,-.19,-.20],LF),hit:sk(-9,11,[.07,-.15,-.62],LF),back:sk(-4,24,[.16,-.20,-.36],LF),
    s:{idle:.62,up:.9,cock:1,hit:1.5,back:.85},off:new V3(.035,-.06,0)},M,W),
  tp:base({cyl:1,sc:1,L:.20,R:-.05,idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),up:sk(-6,14,[62,.34,.52],LF,1),cock:sk(-8,5,[112,.40,.56],LF,1),hit:sk(-2,17,[16,.52,.54],LF,1),back:sk(-4,16,[46,.36,.48],LF,1)},M,W)};}

/* ---- starting one, and the blow ---- */
const cur=(C,K)=>{const P=swtPose(K,C.t,{p:new V3(),q:new THREE.Quaternion()});return{p:P.p,q:P.q,tw:P.tw,ln:P.ln,s:P.s,roll:P.roll};};
const start=kind=>{const C=SWT.C,k=SWT.K[kind];/* clicked again: before the blow it's the same strike, after it the next one starts from where the tool is */if(C&&C.kind===kind){if(!C.hit)return;}
  const N={kind,t:0,tp:!!fp.tp,face:0,hit:false,whoosh:false,from:null};if(C&&C.kind===kind){N.t=.03;N.from={vm:cur(C,Object.assign(k.vm,{from:C.from&&C.from.vm})),tp:cur(C,Object.assign(k.tp,{from:C.from&&C.from.tp}))};}
  const at=SWT.wait.length&&SWT.wait[SWT.wait.length-1].p;if(at){const up=fp.p.clone().normalize(),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),to=at.clone().sub(playerFeet());to.addScaledVector(up,-to.dot(up));if(to.length()>.15){to.normalize();N.face=Math.atan2(new V3().crossVectors(fw,to).dot(up),fw.dot(to));}}
  SWT.C=N;};
/* a click at one of the Red Monster's eyes (bossMelee, 13i): the strike starts now, the eye is hit at the blow, if one is in reach then. Nothing is hit when the strike is cut short or he's thrown off meanwhile */
window.swtMelee=()=>{const h=heldItem();if(!SWT.K[h])return false;if(SWT.C&&SWT.C.kind===h&&!SWT.C.hit||fp.dive||fp.sit||!needSwing())return true;hotUse(h);start(h);SWT.C.boss={fl:BOSS.fling};spearThrust=SWT.last=.35;return true;};
const land=()=>{for(const w of SWT.wait.splice(0))w.go();};
/* the hammer comes down on the ground in front of him: a dull thud and a little dust (nothing else happens: it's only a swing) */
const thump=C=>{const up=fp.p.clone().normalize();if(fp.swim||fp.y!=null&&fp.y-groundH(up)>.25)return;const f=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),p=up.clone().multiplyScalar(R).addScaledVector(f,.85).normalize();if(waterDist(p)<0)return;p.multiplyScalar(R+groundH(p));
  noise(.14,420,1,.28,'lowpass');tone(120,60,.16,'sine',.14);pickDust(p,p.clone().normalize(),4,.4);};
const tick=dt=>{const C=SWT.C;SWT.kick.t+=dt;if(!C){if(SWT.wait.length)land();return;}const K=SWT.K[C.kind].vm;if(!fp||heldItemTP()!==C.kind||fp.inRocket||fp.dive||fp.sit){land();SWT.C=null;return;}
  C.t+=dt;if(C.boss&&(BOSS.fling!==C.boss.fl&&BOSS.fling||VIT.down||BOSS.koT>0))C.boss=null;if(!C.whoosh&&C.t>=K.s0){C.whoosh=true;toolWhoosh();}if(!C.hit&&C.t>=K.s1){C.hit=true;const w=SWT.wait.length;land();SWT.kick.t=0;SWT.kick.k=C.kind==='spear'?.5:w?1:.6;SWT.kick.y=C.kind==='spear'?1:0;if(C.boss&&bossMelee(true)){SWT.kick.k=1.2;AXE.shake=.04;}else if(C.kind==='hammer')thump(C);}if(C.t>=CH.dur)SWT.C=null;};
/* the view goes with it: a nod down for the hammer and the hoe, a push for the spear */
{const v0=vitKick;vitKick=function(cam){v0(cam);const q=SWT.kick;if(q.t>.5||!fp||SET.shake===false)return;const e=Math.exp(-q.t*10)*q.k*(fp.tp?.4:1);if(q.y)cam.rotateX(.010*e*Math.sin(q.t*44));else{cam.rotateX(-.026*e*Math.cos(q.t*30));cam.rotateZ(.008*e*Math.sin(q.t*40));}};}

/* ---- first person: called by spearUpdate (08) with what you hold there; the hands are the axe's (12m) ---- */
const _y=new V3(0,1,0),_r=new THREE.Quaternion(),VM=k=>k==='spear'?spearVM:toolVM[k];
window.swtVMs=()=>['hammer','hoe','spear'].map(k=>[VM(k),SWT.K[k].vm,'#4f321e']);
window.swtHand=k=>SWT.K[k]?VM(k):null;
window.swtVM=(dt,held)=>{if(spearThrust>SWT.last){const h=fp&&heldItemTP();if(SWT.K[h])start(h);}SWT.last=spearThrust;tick(dt);
  for(const k in SWT.K){const g=VM(k);g.visible=held===k;if(!g.visible)continue;const C=SWT.C&&SWT.C.kind===k&&!SWT.C.tp?SWT.C:null,K=SWT.K[k].vm;K.from=C&&C.from?C.from.vm:null;toolVMPose(g,C,K);
    const r=_pv.roll||0,c=Math.cos(r)**2,m=g.children[0].children.find(o=>!o.userData.fpHand);g.quaternion.multiply(_r.setFromAxisAngle(_y,-r));if(m)m.rotation.y=r;const s=_pv.s;g.scale.x=s*(1+(_pv.sx-1)*c);g.scale.z=s*(1+(_pv.sx-1)*(1-c));}};

/* ---- third person: 12s2 asks for the swing and plays it with these keys ---- */
{const l0=lhLocalSwing;lhLocalSwing=function(){const C=SWT.C;return C&&C.tp?{kind:C.kind,t:C.t,face:C.face,from:C.from&&C.from.tp}:l0();};
 const s0=lhSwing;lhSwing=function(T,o,K,sw){const k=SWT.K[sw.kind];if(k){K=k.tp;K.from=sw.from||null;}s0(T,o,K,sw);
  /* swimming it isn't in his hand before and after: it pops out of his fist and back */if(T.swim>.4){const c=x=>Math.max(0,Math.min(1,x));o.scale.multiplyScalar(Math.max(.001,(sw.from?1:ease(c((sw.t-.05)/.08)))*(1-ease(c((sw.t-.79)/.08)))));}};}

/* ---- striking while he swims: his tool comes out for it (12s2) and he rears up out of his stroke, or he'd strike straight down past himself; then he lies flat again ---- */
{const w0=littleSwim,up=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};littleSwim=function(T,dt,st){w0(T,dt,st);if(!st.swim)return;const own=T===TOON.av,k=st.held!==undefined?st.held:own?lhLocal():null;if(!LH_TOOL[k])return;const s=st.swing!==undefined?st.swing:own?lhLocalSwing():null;
  if(!s||s.kind!==k||s.t==null||s.t>=CH.dur)return;const f=1-.85*(s.from?1:up(0,.2,s.t))*(1-up(.74,CH.dur,s.t)),q=T.sw;q.pitch*=f;q.head*=f;q.roll*=f;};}

/* ---- what waits for the blow ---- */
const hush=f=>{/* its sounds too */const s=sfx,L=[];sfx=(...a)=>{L.push(a);};try{f();}finally{sfx=s;}return L;};
{const a0=toolAirSwing;toolAirSwing=function(){const h=fp&&heldItem();if(!SWT.K[h])return a0();if(fp.inRocket||fp.dive||fp.sit)return;if(spearThrust<=0)spearThrust=.35;};
 const h0=hoeDig;hoeDig=function(){const n=tilled[tilled.length-1],L=hush(h0),t=tilled[tilled.length-1];if(!t||t===n){for(const a of L)sfx(...a);return;}const p=t.d.clone().normalize();p.multiplyScalar(R+groundH(p));t.m.visible=false;
   SWT.wait.push({p,go(){t.m.visible=true;for(const a of L)sfx(...a);const up=p.clone().normalize(),me=fp?playerFeet().sub(p):new V3(1,0,0);me.addScaledVector(up,-me.dot(up)).normalize();
     axeChips(p.clone().addScaledVector(up,.05),me.multiplyScalar(.7).addScaledVector(up,.5),up,16,[0x5a3b22,0x6e4a2a,0x46301c,0x7a9a45]);sample('impact-medium-soft',{rate:.8,g:.4});}});};
 const f0=spearFish;spearFish=function(F){const was=F.gone,m=F.m.clone();const fk=F.m.userData.fk,L=hush(()=>f0(F));if(!F.gone||F.gone===was){for(const a of L)sfx(...a);return;}
   m.userData={};m.traverse(o=>{if(o!==m)o.userData={ink:o.userData.ink};});m.visible=true;scene.add(m);SWT.wait.push({p:m.position.clone(),go(){scene.remove(m);for(const a of L)sfx(...a);wgSplash(m.position,m.position.clone().normalize());m.userData.fk=fk;fishCaught(m);}});};}
}
