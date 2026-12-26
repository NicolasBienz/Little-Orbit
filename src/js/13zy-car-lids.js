/* ---------- the car's two lids (the car: 13zx-car, C.set({hood,lid,belt}); his pose: 13zy-car-cabin, whose words are used here) ----------
   Right click standing before its nose: the front lid, and under it the boot (the engine is behind): 8 places for materials, food, seeds and medicine. They're kept like a fridge's (12v5: FR_BOX.beetle, profile.fridges[rec.fid]),
   so copying, undoing, selling or a blueprint can neither lose nor double them: a car that's gone gives everything back to the bag. Tools and weapons stay in the bag. Food in it goes on ageing.
   Right click behind it: the engine lid. The engine runs while it's open; R = he pulls the throttle. Out of it (the user's rule): Esc, E, left click, right click, Space, walking, or the button Close in #lidB (the usual tip is hidden in scenes). A press while the lid still goes up counts too (H.quit).
   Both are home scenes (12q61: fp.hs) of the kind 'lid': H.w 'hood'|'lid', H.ph in | open | out, H.t seconds in it. carLid(key,w) starts one, carLidShut() ends it nicely.
   Everything is told in the car's frame as if he stood before the nose; behind it, it's the same turned round (H.s = -1). */
var carLid,carLidShut,carLidAt;
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},rnd=(a,b)=>a+Math.random()*(b-a);
const _a=V(),_b=V(),_c=V(),_q=new THREE.Quaternion();
/* z where he stands, the lid's hinge [y,z], its edge at rest [y,z], how far it opens (radians), the sill he leans on [y,z] */
const L={hood:{s:1,z:2.24,hg:[.98,.62],ed:[.60,1.655],op:1.0,sill:[.44,1.74],cy:.95},lid:{s:-1,z:-2.60,hg:[.98,-1.42],ed:[.47,-1.775],op:1.0,sill:[.40,-1.83],cy:.85}};
const NOT=new Set(['fabricator','computer','dvbottle','fspoiled']);
FR_BOX.beetle={n:'Boot',own:1,age:1,sl:8,ok:k=>!HOT_TOOLS.has(k)&&!NOT.has(k)&&!RECIPES.some(r=>r.id===k&&r.one),/* the picnic: 13zy-car-picnic */top:()=>'<button class="frPic" data-pic="1">Picnic</button><button class="frPic" data-carup="1">Upgrades</button>',full:'The boot is full · it holds 8 kinds of things',mine:'Your things',none:'Nothing in your bag.',back:'Everything from the boot is in your bag'};
const toW=(o,p)=>o.copy(p).applyQuaternion(H0.o.quaternion).add(H0.o.position);let H0=null;
const isLid=()=>fp&&fp.hs&&fp.hs.k==='lid'?fp.hs:null;
/* which lid he stands at: {key,w} or null */
carLidAt=()=>{const key=carNear();if(!key)return null;const r=state.items[key],o=objs.items.get(key);if(!r||r.tmp||r.taxi||!o.userData.car)return null;_a.copy(fp.p).multiplyScalar(R+(fp.y||0)).sub(o.position).applyQuaternion(_q.copy(o.quaternion).invert());if(Math.abs(_a.x)>.95||_a.z>3.15||_a.z<-3.3)return null;return _a.z>1.7?{key,w:'hood'}:_a.z<-1.85?{key,w:'lid'}:null;};
const gnd=(x,z)=>{toW(_a,_b.set(x,0,z));const l=_a.length();_a.divideScalar(l);let h;try{h=fpGround(_a,l-R,.6);}catch(e){h=0;}return cl(h-(l-R),-.35,.35);};
const newP=()=>({hip:[0,0,0],yaw:0,lean:0,roll:0,sy:1,ub:[0,0,0],head:[0,0],mouth:null,press:0,free:1,hands:[0,1].map(()=>({p:V(),u:V(),f:V(),v:HANDS.open,pole:V(),w:0})),feet:[0,1].map(()=>({b:V(),n:V(0,1,0),t:V(0,0,1),out:.40,bend:.08,ku:0,kz:1}))});
carLid=(key,w)=>{const o=objs.items.get(key),rec=state.items[key],D=L[w];if(!o||!rec||!fp||fp.hs)return false;const C=o.userData.car;H0={o};const g=gnd(0,D.z),Sp=toW(V(),_b.set(0,g,D.z)),l=Sp.length();try{if(fpBlocked(_c.copy(Sp).divideScalar(l),l-R)>.05){toast('No room to stand there · move the car first');return false;}}catch(e){}
 const U=o.position.clone().normalize(),me=fp.p.clone().multiplyScalar(R+fp.y);stlThaw();document.body.classList.add('diving');HS.on=1;HS.cam=null;
 fp.hs=H0={k:'lid',w,D,s:D.s,ph:'in',t:0,tt:0,o,key,C,rec,U,S0:me,Sp,f0:fp.f.clone(),g,snd:{},walk:Math.min(.8,Math.max(.16,me.distanceTo(Sp)/2.4)),P:newP(),k:'lid',op:0,vo:0,dip:0,rev:0,rpm:0,bl:0,sh:V(),q0:o.quaternion.clone(),p0:o.position.clone()};fp.vy=0;fp.board=null;hsAv();return true;};
carLidShut=()=>{const H=isLid();if(H&&H.ph==='open'){H.ph='out';H.t=0;H.snd={};if(FR.fid&&FR.fid===H.rec.fid)frClose();}};
/* a point on the lid's edge as it stands now, x across */
const edge=(o,H,x,up=0)=>{const D=H.D,a=-H.s*H.op*D.op,y=D.ed[0]-D.hg[0],z=D.ed[1]-D.hg[1]+H.s*up,c=Math.cos(a),s=Math.sin(a);return o.set(x,D.hg[0]+y*c-z*s,D.hg[1]+y*s+z*c);};
const put=(h,x,y,z,u,f,v,w,k)=>{/* one hand, k of the way there from where it was told to be before */if(w!=null)h.w=Math.max(h.w*(1-w),w);h.p.set(x,y,z);h.u.set(...u);h.f.set(...f);h.v=v;h.pole.set(k||0,-.6,.3);};
/* ---- the engine's sound: the car's own idling recording, faster when he pulls the throttle ---- */
let SN=null;const engOn=()=>{const A=audio();if(!A||SN)return;const b=smpLoad('car-on850'),b2=smpLoad('car-on1900');if(!b)return;const out=A.createGain();out.gain.value=0;out.connect(sfxGain);const mk=(q,len)=>{if(!q)return null;const s=A.createBufferSource(),v=A.createGain();s.buffer=q;s.loop=true;s.loopStart=.06;s.loopEnd=.06+len;v.gain.value=0;s.connect(v).connect(out);s.start(0,.06);return{s,v};};SN={A,out,a:mk(b,1.694127),b:mk(b2,1.705261)};};
const engSet=H=>{if(!SN){if(H.run)engOn();return;}const t=SN.A.currentTime,k=H.rpm;SN.out.gain.setTargetAtTime(H.run?.23+.10*k:0,t,.05);SN.a.v.gain.setTargetAtTime(Math.cos(k*PI/2),t,.03);SN.a.s.playbackRate.setTargetAtTime(1+k*.9,t,.03);if(SN.b){SN.b.v.gain.setTargetAtTime(Math.sin(k*PI/2),t,.03);SN.b.s.playbackRate.setTargetAtTime(.55+k*.85,t,.03);}};
const engOff=()=>{const E=SN;if(!E)return;SN=null;const t=E.A.currentTime;E.out.gain.setTargetAtTime(0,t,.05);for(const q of[E.a,E.b])if(q)try{q.s.stop(t+.5);}catch(e){}setTimeout(()=>{try{E.out.disconnect();}catch(e){}},900);};
const puff=(H,n,big)=>{for(const p of CARM.pipe)for(let i=0;i<n;i++)lwPuff(toW(V(),_b.set(...p)),_c.set(0,.4,-1).applyQuaternion(H.o.quaternion).clone(),V(rnd(-.2,.2),.3,-1-i*.5).applyQuaternion(H.o.quaternion),big||.11);};
/* the car on its springs: d down, r nodding; it hangs between where it stood and where it's pushed */
const rock=(H,dt)=>{const S=H.sh;S.y+=(-S.x*190-S.y*8)*dt;S.x+=S.y*dt;S.x=cl(S.x,-.05,.05);const o=H.o,jt=H.run?Math.sin(H.tt*62)*(.0012+.0016*(1-H.rpm)):0;o.position.copy(H.p0).addScaledVector(H.U,S.x*.35+jt);o.quaternion.copy(H.q0).multiply(_q.setFromAxisAngle(_a.set(1,0,0),-H.s*S.x*.45+jt*.6));};
const calm=H=>{H.o.position.copy(H.p0);H.o.quaternion.copy(H.q0);H.op=0;try{H.C.set({hood:0,lid:0});}catch(e){}engOff();if(H.box){H.box.removeFromParent();H.box=null;}};
/* ---- what's in the boot, seen in it: on the suitcase, beside the wheel ---- */
const SEE=[[-.30,.735,.96],[-.18,.735,.96],[-.05,.735,.96],[.25,.60,1.04],[.12,.595,1.02],[-.33,.595,1.10],[.34,.575,1.16],[.10,.525,.85]];
const show=(H,t)=>{if(H.w!=='hood')return;if(!H.box){H.box=new THREE.Group();H.o.add(H.box);H.ver=-1;}if(H.ver!==FR.v||H.try&&t>H.try){H.ver=FR.v;H.try=H.rec.fid&&!frFill(H.box,H.rec.fid,(i,W)=>W.position.set(...SEE[i]))?t+.4:0;}};
/* how far he leans in, how deep in the knees: the engine's lid is no higher than his nose */const LN=H=>H.s>0?.40:.30,DN=H=>H.s>0?0:.17;
/* ---- the scene, one frame ---- */
const tick=dt=>{const H=isLid(),T=hsAv();if(!H||!T)return;dt=Math.min(dt,.05);const o=objs.items.get(H.key);if(!o||!state.items[H.key]||VIT.down||flight){hsStop();return;}if(o!==H.o){H.o=o;H.C=o.userData.car;H.box=null;H.p0.copy(o.position);H.q0.copy(o.quaternion);if(!H.C){hsStop();return;}}
 hsShow();HS.film=1;H0=H;const t=(H.t+=dt),D=H.D,s=H.s,P=H.P,once=(k,f)=>{if(!H.snd[k]){H.snd[k]=1;try{f();}catch(e){console.warn(e);}}};H.tt+=dt;
 const A=H.ph==='in'?H.walk:0,fT=hsD(o,0,0,-s),look=o.localToWorld(V(0,D.cy,s*1.55));/* the panel takes the right half of the picture: the boot moves over to the left */if(H.w==='hood'&&H.ph!=='out'&&HS.cam&&HS.cam.H===H&&innerWidth>innerHeight)look.addScaledVector(_c.crossVectors(H.U,HS.cam.d).normalize(),.80);
 if(H.ph==='in'&&t<A){const st={speed:0,air:false,vy:0,swim:false};hsWalk(H,H.S0,H.Sp,H.f0,fT,t/A,st);toonAnim(T,dt,st);if(!LOTCAM.on)hsCam(H,dt,look,2.7,s>0?1.35:1.05,cam(H));return;}
 const u=t-A,c=H.tt;let lean=0,dn=0,back=0,pat=0,want=1,k0=130,d0=9;const h=P.hands;
 P.mouth=null;P.roll=0;P.lean=0;P.head[0]=0;P.head[1]=0;P.ub[0]=P.ub[1]=P.ub[2]=0;P.sy=1;h[0].w=h[1].w=0;
 /* how each hand is told: x to its own side of the car as he faces it: his right hand (0) is at -x*s... */const X=i=>(i?1:-1)*-s;
 const grip=(i,x,w)=>{edge(_c,H,X(i)*x,.015);const a=H.op;put(h[i],_c.x,_c.y-.012,_c.z+s*.02,[-X(i)*1,.1,0],[0,.75-.9*a,-s*(.65+.35*a)],handGrip(.016),w,X(i)*.7);},sill=(i,w)=>put(h[i],X(i)*.33,D.sill[0]+.045,D.sill[1]+s*.03,[-X(i),0,.1],[X(i)*.1,-.25,-s],HANDS.palm,w,X(i)*.9);
 if(H.ph==='in'){/* finds the catch, pulls, pulls harder, and up it flies */
  want=u<.52?0:1;const tug=ss(.24,.30,u)*(1-ss(.34,.38,u))+1.5*ss(.38,.46,u)*(1-ss(.50,.54,u));if(u<.52){H.op=.035*tug;H.vo=0;}
  once('latch',()=>0);if(u>.22)once('l1',()=>{sample('mechanical-latch-light',{rate:.8,g:.3});});if(u>.40)once('l2',()=>sample('car-spring',{rate:1.2,g:.06}));if(u>.52)once('pop',()=>{H.vo=4.2;H.sh.y=.55;carNoise('latch');carNoise('open');sample('car-spring',{at:.1,rate:.85,g:.09});sample('impact-medium-soft',{at:.30,rate:.8,g:.25});if(H.w==='lid'){H.run=0;}});
  const g=ss(.02,.18,u)*(1-ss(.92,1.06,u));grip(0,.10,g);grip(1,.10,g);back=.20*tug-.0;lean=.34*ss(0,.16,u)*(1-ss(.5,.7,u))+LN(H)*ss(1.0,1.3,u);dn=.16*ss(0,.16,u)*(1-ss(.48,.62,u))+DN(H)*ss(1.0,1.3,u);P.sy=1-.05*tug+.10*ss(.52,.62,u)*(1-ss(.66,.86,u));P.mouth=u>.24&&u<.52?4:u<.9&&u>.52?5:1;P.head[1]=.25-.75*ss(.5,.6,u)*(1-ss(.8,1.05,u));P.ub[2]=.06*tug*Math.sin(u*70);
  if(u>1.02)for(const i of[0,1])sill(i,ss(1.02,1.22,u));
  if(H.w==='lid'&&u>.80){once('key',()=>{carNoise('starter');});const q=u-.80;if(q<.55)H.sh.y+=Math.sin(q*53)*dt*9;else once('catch',()=>{carNoise('catch');H.run=1;H.sh.y=.5;puff(H,2,.13);});H.bl+=dt*(q<.55?9:0);}
  if(u>1.45){H.ph='open';H.t=0;H.snd={};if(H.w==='hood')frOpen({rec:H.rec});}}
 else if(H.ph==='open'){lean=LN(H);dn=DN(H);P.mouth=1;for(const i of[0,1])sill(i,1);
  if(H.w==='hood'){/* he looks over his things; a hand goes in with every one that moves */if(FR.fid!==H.rec.fid&&t>.2){carLidShut();return tick(0);}if(H.n!==FR.v){if(H.n!=null&&t>.2)H.dip=H.dip>.35?H.dip:1,H.arm=H.arm?0:1;H.n=FR.v;}H.dip=Math.max(0,H.dip-dt*2.1);const q=Math.sin(PI*Math.min(1,1-H.dip))*(H.dip>0?1:0),i=H.arm||0,e=h[i];
   if(q>0){e.p.x+=(X(i)*.20-e.p.x)*q;e.p.y+=(.78+.16*Math.sin(PI*q)-e.p.y)*q;e.p.z+=(1.18-e.p.z)*q;e.f.set(0,-.7,-1);e.v=q>.6?handGrip(.03):HANDS.open;}lean+=.16*q;P.head[0]=.34*Math.sin(c*.9)*(1-q)+X(i)*-.1*q;P.head[1]=.32+.08*Math.sin(c*1.7)+.15*q;P.ub[1]=.10*Math.sin(c*.9);}
  else{/* the engine: he nods along with it; the throttle under his right hand */H.rev=Math.max(0,H.rev-dt);const on=H.rev>0?1:0;H.rpm+=((on?1:0)-H.rpm)*Math.min(1,dt*(on?9:4));if(H.was&&!on){H.was=0;sample('car-pop'+(Math.random()<.5?1:2),{rate:rnd(.9,1.15),g:.17});puff(H,3,.15);H.jp=1;H.sh.y+=.3;}
   H.jp=Math.max(0,(H.jp||0)-dt*2.2);const w=ss(0,.18,H.rev>0?1.1-H.rev:0)*(H.rev>0?1:0),e=h[0];H.th=(H.th||0)+(w-(H.th||0))*Math.min(1,dt*12);const q=H.th;if(q>.01){e.p.x+=(X(0)*.10-e.p.x)*q;e.p.y+=(.66+.02*Math.sin(c*60)*H.rpm-e.p.y)*q;e.p.z+=(-1.66-e.p.z)*q;e.f.lerp(_a.set(0,-.2,1),q).normalize();e.v=q>.6?HANDS.pinch:HANDS.open;}
   const b=Math.sin(c*2*PI*1.9);P.hip[1]=0;dn+=.012*b*(1-H.rpm);P.head[1]=.30+.10*b*(1-H.rpm)-.55*Math.sin(PI*H.jp)+.02*Math.sin(c*58)*(1+H.rpm);P.head[0]=.22*Math.sin(c*.7)*(1-H.rpm);P.ub[2]=.05*Math.sin(c*PI*1.9);P.mouth=H.jp>.25?5:H.rpm>.5?4:1;back=.12*Math.sin(PI*H.jp);lean-=.22*Math.sin(PI*H.jp);
   if(Math.random()<dt*(2.5+9*H.rpm))puff(H,1,.07+.05*H.rpm);}
  if(t>.35&&H.quit||t>.35&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].some(k=>keys.has(k)))carLidShut();}
 else{/* takes hold of the edge, down with it, leans on it till it clicks, wipes his gloves */
  H.rpm+=(0-H.rpm)*Math.min(1,dt*6);if(H.w==='lid')once('off',()=>{carNoise('off');H.run=0;H.sh.y+=.35;});const e=ss(.24,.52,u),f=u<.24?1:Math.max(0,1-Math.pow(cl((u-.24)/.26,0,1),1.7));want=f;H.op=u<.24?H.op:Math.min(H.op,f);
  if(u>.50)once('slam',()=>{carNoise('slam');H.sh.y=-1.0;const p=o.localToWorld(V(0,D.ed[0],D.ed[1]));for(let i=0;i<4;i++)lwPuff(p,H.U.clone(),hsD(o,(i-1.5)*.7,.1,s*.5),.07);});
  const g=1-ss(.60,.72,u);grip(0,.13,ss(0,.18,u)*g);grip(1,.13,ss(0,.18,u)*g);if(u<.18)for(const i of[0,1]){const k=ss(0,.18,u);put(_t,X(i)*.33,D.sill[0]+.045,D.sill[1]+s*.03,[-X(i),0,.1],[X(i)*.1,-.25,-s],HANDS.palm,1,X(i)*.9);h[i].p.lerp(_t.p,1-k);h[i].u.lerp(_t.u,1-k).normalize();h[i].f.lerp(_t.f,1-k).normalize();h[i].w=1;}
  lean=LN(H)*(1-ss(0,.2,u))+.36*ss(.28,.50,u)*(1-ss(.60,.80,u));dn=DN(H)*(1-ss(0,.2,u))+.20*ss(.28,.50,u)*(1-ss(.56,.74,u));P.sy=1+.08*ss(.05,.22,u)*(1-ss(.26,.4,u))-.06*ss(.46,.52,u)*(1-ss(.54,.72,u));P.head[1]=-.45*ss(.02,.2,u)*(1-ss(.26,.5,u))+.25*ss(.4,.5,u)*(1-ss(.6,.8,u));P.mouth=u>.46&&u<.62?4:1;
  /* clap, clap: the dust off his gloves */const w=ss(.74,.86,u)*(1-ss(1.24,1.38,u));if(w>0){const a=.10*Math.abs(Math.cos((u-.86)*2*PI*2.6)),y=H.g+.72,z=D.z-s*.36;for(const i of[0,1]){const j=i?1:-1;put(h[i],X(i)*(.022+a),y+j*.05*Math.sin((u-.86)*2*PI*2.6),z,[0,1,0],[0,.45,-s],HANDS.flat,w,X(i)*.9);}P.head[1]=.2*w;for(const[n,at]of[['c1',.955],['c2',1.15]])if(u>at)once(n,()=>{sample('impact-light-soft',{rate:1.7,g:.22});lwPuff(o.localToWorld(V(0,y,z)),H.U.clone(),hsD(o,rnd(-.4,.4),.5,0),.045);});}
  if(u>1.42){calm(H);const B=H.Sp,l=B.length();fp.p.copy(B).divideScalar(l);fp.y=l-R;fp.gnd=fp.y;fp.vy=0;fp.f.copy(fT).addScaledVector(fp.p,-fT.dot(fp.p)).normalize();lastP.copy(fp.p);const TT=TOON.av;H0=null;hsDone(H);if(TT)toonAnim(TT,.001,{speed:0,air:false,vy:0,swim:false});return;}}
 /* the lid on its struts: up with a swing */if(!(H.ph==='in'&&u<.52)&&H.ph!=='out'){for(let i=0;i<2;i++){const e=dt/2;H.vo+=((want-H.op)*k0-H.vo*d0)*e;H.op=cl(H.op+H.vo*e,0,1.09);}}
 if(H.run)H.bl+=dt*(26+50*H.rpm);H.C.set(H.w==='hood'?{hood:H.op}:{lid:H.op,belt:H.bl%(2*PI)});rock(H,dt);engSet(H);if(H.op>.02||H.ph!=='out')show(H,c);
 /* his body: bends at the hips, backside out */
 P.yaw=s>0?PI:0;P.lean=lean*.55;P.ub[0]=lean*.9;P.hip[0]=0;P.hip[1]=H.g+.42-dn;P.hip[2]=D.z+s*(back+.10*lean+.35*dn-.06);
 for(const i of[0,1]){const F=P.feet[i],j=X(i);F.b.set(j*.15,H.g,D.z-s*(.14-(i?.0:.10)));F.n.set(0,1,0);F.t.set(j*.25,0,-s).normalize();}
 P.own=false;carFig(T,dt,P);carSeat(avatar,{quaternion:H.q0,position:H.p0},P);avatar.scale.setScalar(1);if(!LOTCAM.on)hsCam(H,dt,look,2.7,s>0?1.35:1.05,cam(H));};
const _t={p:V(),u:V(),f:V(),v:null,pole:V(),w:0};
/* seen from his side and a little from behind the lid's edge: his face and what's under it */const cam=H=>H.s>0?PI/2+.62:-PI/2+.75;
{const u0=hsUpdate;hsUpdate=function(dt){return isLid()?tick(dt):u0(dt);};
 const s0=hsStop;hsStop=function(){const H=isLid();if(H){if(FR.fid&&FR.fid===H.rec.fid)frClose();calm(H);H0=null;}return s0();};
 const i0=fpInteract;fpInteract=function(how){const H=isLid();if(H&&!dlg){if(H.ph==='open'&&H.w==='lid')carLidShut();return;}if(fp&&how!=='click'&&!dlg&&!fp.hs&&!CAR.on&&!fp.sit&&!NEED.trip&&!VIT.down&&!(PET&&PET.carry)){const a=carLidAt();if(a){carLid(a.key,a.w);return;}}return i0(how);};
 const t0=updateBpTip0;updateBpTip0=function(el){const H=isLid(),rc='<kbd class="rc" aria-label="Right click"></kbd>';if(H){el.classList.remove('on');return;}
  if(!CAR.on&&fp&&!fp.hs){const a=carLidAt();if(a){const F=a.w==='hood'&&frOf(state.items[a.key].fid),n=F?F.s.filter(Boolean).length:0;el.innerHTML=a.w==='hood'?`<b>Boot</b> · ${n} of ${FR_BOX.beetle.sl}<div class="keys"><span>${rc}Open</span></div>`:`<b>Engine</b><div class="keys"><span>${rc}Open</span></div>`;el.classList.add('on');return;}}return t0(el);};
 /* the ways out, whatever else listens to these keys */
 const eng=()=>{const H=isLid();return H&&H.w==='lid'&&!dlg&&!mousePanel()?H:null;},out=e=>{const H=eng();if(!H)return false;if(e){e.preventDefault();e.stopImmediatePropagation();}H.quit=1;return true;},rev=H=>{if(H.ph==='open'&&!H.quit){H.rev=1.1;H.was=1;}};
 keysFirst(e=>{/* before 12q61, which eats every key but Escape in a scene */if(e.type!=='keydown')return;const H=eng();if(!H||e.repeat)return;if(e.code==='Escape'||e.code==='KeyE'||e.code==='Space')out(e);else if(e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();rev(H);}});
 addEventListener('pointerdown',e=>{const H=eng();if(!H)return;if(e.target.closest&&e.target.closest('#lidB [data-rev]')){e.preventDefault();e.stopImmediatePropagation();rev(H);}else if(e.button===0||e.button===2)out(e);},true);
 document.addEventListener('pointerlockchange',()=>{/* Escape while the mouse is caught only tells this */if(!document.pointerLockElement&&document.hasFocus())out();});
 let bar=null;const b0=bolTick;bolTick=function(dt){const r=b0(dt),H=eng(),on=!!H&&H.ph!=='out'&&!H.quit;if(on&&!bar){bar=document.createElement('div');bar.id='lidB';bar.innerHTML='<button data-rev="1"><kbd>R</kbd>Rev</button><button data-x="1"><kbd>Esc</kbd>Close</button>';document.body.appendChild(bar);bar.addEventListener('click',e=>{/* by keyboard */if(!e.detail){const H=eng();if(H)e.target.closest('[data-rev]')?rev(H):out();}});}if(bar&&bar.hidden===on)bar.hidden=!on;return r;};
 if(typeof lotCamWanted==='function'){const w0=lotCamWanted;lotCamWanted=function(){return isLid()?false:w0();};}}
}
