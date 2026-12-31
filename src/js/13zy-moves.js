/* ---------- dash, crouch and the emote ----------
   All three pose Little through st.mv (MOV): a layer round littleHeld, so what he holds and his attacks stay as they are. mvPre moves the body before his hands are worked out, mvFeet puts his shoes on places
   given in metres round him (the wall ride's leg maths, 12s3).
   · Dash (key 'dash', Left Alt): DSH.go: D metres the way you're walking (standing still: ahead), in the air once a jump and without falling. COST stamina (a swing takes 8); too tired = no dash. Blows miss because you're gone;
     on top of that the frame it starts in takes no damage (DSH.inv, exactly one frame). Third person: he shoots along stretched out, coloured streaks behind him, and skids to a stop on his heels; first person: streaks round the edge, the view leans.
   · Crouch (key 'dive', C): tap = down, tap again = up; held = down while you hold it. Half speed; everything that asks needNotice() spots you from CRH.NOTICE times as far. Running, a jump, a dash, water and seats get him up. In water C dives.
   · Slide (C while running): SLD: on his back, one leg ahead, V0 m/s and slowing down; faster and longer downhill; you steer it a little with the view; as low as crouching. A jump ends it and keeps some of its speed. At its end he's up again, or crouches while C is held.
   · Emote (Y): EMO_T seconds (05). He sees something: squint, a crouch, then he leaps up with his eyes out on stalks, jaw down, tongue out, legs running in the air; lands, his heart beats out of his chest, it all snaps back and he shakes his head. */
var DSH={D:4.4,T:.24,TAIL:.24,CD:.3,COST:22,inv:0,air:0,end:0,fo:0,rx:0},CRH={on:false,k:0,NOTICE:.5,SPEED:.5,EYE:.52,ph:0},SLD={V0:9.2,VE:2.4,FR:7.6,HILL:15,MAX:13,T:4,COST:10,k:0,p:null,fo:0,end:0};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cl=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,k)=>a+(b-a)*k,PI=Math.PI,X_=V(1,0,0);
/* ================= the pose layer ================= */
/* m: k how much; drop, x, z the middle of his body (m); ax/an a lean round an axis; sy stretch; pi, pid, ab, el arms; ub spine; pit, yaw head; feet [right, left]: {p:[x,y,z] (m, ball of the shoe), th heel up, tw toes out}, fk */
const mvPre=(T,m)=>{const U=T.U,k=m.k,S=LITTLE.S,l=(n,v)=>{if(v!=null)U[n].value+=(v-U[n].value)*k;};
  T.mov.position.y-=(m.drop||0)*k;T.mov.position.x+=(m.x||0)*k;T.mov.position.z+=(m.z||0)*k;if(m.ax)T.mov.quaternion.premultiply(Q().setFromAxisAngle(m.ax,m.an*k));
  const sy=mix(1,m.sy||1,k),sx=1/Math.sqrt(sy);T.mov.scale.x*=sx;T.mov.scale.y*=sy;T.mov.scale.z*=sx;
  if(m.pi!=null){l('uPiR',m.pi+(m.pid||0));l('uPiL',m.pi-(m.pid||0));}l('uAbR',m.ab);l('uPit',m.pit);l('uYaw',m.yaw);l('uTw',m.tw);l('uLid',m.lid);if(m.el!=null)laCalm(T,k,m.el,m.ti||0);if(m.feet)U.uAmp.value*=1-k;
  U.uWl.value=Math.max(.001,m.feet?(m.fk==null?k:m.fk):0);U.uUb.value.set(0,0,0);if(m.ub)U.uUb.value.fromArray(m.ub).multiplyScalar(k);T.mvOn=1;};
const mvFeet=(T,m)=>{const U=T.U,S=LITTLE.S;U.uWl.value=Math.max(.001,m.feet?(m.fk==null?m.k:m.fk):0);if(!m.feet)return;T.mov.updateMatrix();const Bi=T.mov.matrix.clone().invert(),Bq=T.mov.quaternion.clone().invert();
  m.feet.forEach((F,i)=>{const s=i?1:-1,H=LW.hip[i],q=V(...F.p).applyMatrix4(Bi);q.y+=.5*S;q.multiplyScalar(1/S);const N=V(0,1,0).applyQuaternion(Bq),Tn=V(s*Math.sin(F.tw==null?.45:F.tw),0,Math.cos(F.tw==null?.45:F.tw)).applyQuaternion(Bq),Xx=V().crossVectors(N,Tn);
    N.applyAxisAngle(Xx,F.th||0);Tn.applyAxisAngle(Xx,F.th||0);const A=q.addScaledVector(N,.11).addScaledVector(Tn,-LW.BALL),d=A.clone().sub(H),L=d.length();if(L>.55)A.copy(H).addScaledVector(d,.55/L);d.copy(A).sub(H);const l=d.length(),dir=d.clone().multiplyScalar(1/Math.max(l,1e-4)),
      kn=V(s*(F.kx==null?.35:F.kx),.12,1);kn.addScaledVector(dir,-kn.dot(dir)).normalize();const bend=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+.018,l3=Math.max(l/3,.055);
    U.uLg.value[i*3].copy(A);U.uLg.value[i*3+1].copy(H).addScaledVector(d,.36).addScaledVector(kn,bend*1.25).add(V(0,-.02,0));U.uLg.value[i*3+2].copy(A).addScaledVector(N,l3).addScaledVector(kn,bend*.55);const r=lwTurn(LW.toe[i],N,Tn);U.uLq.value[i].set(r.x,r.y,r.z,r.w);});};
{const h0=littleHeld;littleHeld=function(T,dt,st){const m=!T.wl&&!st.dv&&st.mv;if(!m||!(m.k>.002)){if(T.mvOn){T.mvOn=0;if(!T.wl){T.U.uWl.value=0;T.U.uUb.value.set(0,0,0);}T.U.uLid.value=0;}if(T.emo)eyes(T,null);return h0(T,dt,st);}
  mvPre(T,m);if(m.ub||m.pit!=null||m.yaw!=null)dvHead(T);const r=h0(T,dt,st);mvFeet(T,m);if(m.eye)eyes(T,m.eye);else if(T.emo)eyes(T,null);return r;};}
const X0=-.034*1.4,Z0=-.05*1.4;/* where the middle of him is over his origin */
const foot=(x,y,z,th,tw,kx)=>({p:[X0+x,y,Z0+z],th,tw,kx});
/* ================= the dash ================= */
const dpose=(u,q,lx,lz)=>{/* u 0..1 while he flies, q 0..1 the skid after it; lx, lz the way he goes, to his left and ahead */
  const go=ss(0,.16,u)*(1-ss(.0,.5,q)),sk=ss(0,.35,q)*(1-ss(.5,1,q)),back=lz<-.3,k=ss(0,.08,u)*(1-ss(.62,1,q)),A=(back?.50:.98-.18*Math.abs(lx))*go-.42*sk,ax=V(lz,0,-lx).normalize();
  /* the shoe in front reaches out, the other trails far behind; then both dig in ahead of him */
  const f=(i)=>{const s=i?1:-1,lead=lx>.4?i===1:lx<-.4?i===0:i===0,a=lead?.40:-.66,h=lead?.16:.30,side=.13*s*(1-.6*Math.abs(lx)),d=a*go+(lead?.42:.24)*sk;return foot(side+lx*d,h*go,lz*d,lead?-.35*go-.45*sk:.95*go*(back?-.4:1)-.45*sk,.3);};
  const sy=1+.30*go-.17*Math.sin(cl(q*1.6)*PI)-.2*Math.sin(cl(u/.12)*PI)*(1-go);
  return{q:['d',u,q,lx,lz],k,drop:.10*go+.10*sk,x:lx*.12*go,z:lz*.12*go,ax,an:A,sy,pi:back?1.5*go+.9*sk:-1.25*lz*go+.9*sk,pid:.25*sk,ab:.15+.55*Math.abs(lx)*go+.75*sk,el:.1+.3*sk,ub:[.10*go*lz-.12*sk,0,-.16*lx*go],pit:back?0:.9*go*Math.max(0,lz),yaw:0,feet:[f(0),f(1)],fk:k};};
/* the streaks he leaves: seven ribbons from where he was to where he is, in the colours of what made them */
let RB=null;const RN=14,RIB=[/* right (m), up, ahead, half width, colour 0 skin 1 white 2 shoe */[-.05,1.22,-.05,.20,0],[-.05,.86,-.05,.15,0],[-.05,.58,-.05,.12,0],[-.30,.66,0,.075,1],[.24,.62,0,.075,1],[-.17,.12,.02,.085,2],[.10,.14,.02,.085,2]];
const ribNew=()=>{const p=[],a=[],ix=[];RIB.forEach((r,n)=>{for(let i=0;i<=RN;i++)for(const s of[-1,1]){a.push(i/RN,s,n);p.push(0,0,0);}for(let i=0;i<RN;i++){const b=n*(RN+1)*2+i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,3));g.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uA:{value:V()},uB:{value:V()},uR:{value:RIB.map(()=>V())},uW:{value:RIB.map(r=>r[3])},uC:{value:RIB.map(()=>new THREE.Color())},uT:{value:0},uF:{value:0}},
    vertexShader:`attribute vec3 a;uniform vec3 uA,uB,uR[7];uniform float uW[7],uF;uniform vec3 uC[7];varying vec2 vS;varying vec3 vC;varying float vN;
void main(){int n=int(a.z+.5);vec3 off=vec3(0.);float w=0.;vec3 c=vec3(0.);for(int i=0;i<7;i++){if(i==n){off=uR[i];w=uW[i];c=uC[i];}}float s=mix(uF,1.,a.x);vec3 q=normalize(mix(uA,uB,s))*mix(length(uA),length(uB),s)+off;vec3 d=normalize(uB-uA+vec3(1e-5)),e=normalize(cameraPosition-q);
vec3 sd=normalize(cross(d,e)+vec3(1e-6));float en=max(0.,(a.x-.8)/.2);q+=sd*a.y*w*(.35+.65*sqrt(a.x))*sqrt(max(.04,1.-en*en));vS=vec2(a.x,a.y);vC=c;vN=a.z;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader:`uniform float uT;varying vec2 vS;varying vec3 vC;varying float vN;float h(float x){return fract(sin(x*91.7+vN*37.1)*437.5);}
void main(){float y=vS.y*3.5,i=floor(y),b=h(i),t=smoothstep(b*.75,b*.75+.18,vS.x);float gap=smoothstep(.5,.38,abs(fract(y)-.5));float al=t*mix(1.,gap,1.-vS.x*.7)*(1.-uT)*.92*smoothstep(1.,.93,abs(vS.y));if(al<.02)discard;
vec3 c=mix(vC,vec3(.012,.010,.014),smoothstep(.86,.90,abs(vS.y))*step(.4,vS.x));gl_FragColor=vec4(c,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.raycast=()=>{};o.renderOrder=3;scene.add(o);return o;},ribs=()=>RB||(RB=ribNew());
/* D {a from, b to, dir, t} · up, fw how he stands · T his figure's uniforms (a friend's: 13zy-co-4people) */
const ribPut=(o,D,up,fw,T)=>{const U=o.material.uniforms;U.uA.value.copy(D.a);U.uB.value.copy(D.b).addScaledVector(D.dir,-.1);const f=fw.clone().addScaledVector(up,-fw.dot(up)).normalize(),r=V().crossVectors(up,f);
  RIB.forEach((q,i)=>U.uR.value[i].set(0,0,0).addScaledVector(r,q[0]).addScaledVector(up,q[1]*.86).addScaledVector(f,q[2]));
  const u=(D.t-DSH.T*.45)/(DSH.T*.55+DSH.TAIL);U.uF.value=ss(0,1,u)*.97;U.uT.value=ss(.35,1,u);if(T&&T.uSkin){U.uC.value.forEach((c,i)=>RIB[i][4]===0?c.copy(T.uSkin.value):RIB[i][4]===1?c.setRGB(.86,.85,.82):c.copy(T.uShoe.value));}};
const ribTick=D=>{const o=ribs(),L=D.t<DSH.T,B=fp.p.clone().multiplyScalar(R+fp.y);if(L)D.b=B;o.visible=fp.tp&&!fp.inRocket&&D.b.distanceTo(D.a)>.15;if(o.visible)ribPut(o,D,fp.up||fp.p,fp.f,TOON.av&&TOON.av.U);};window.dashRibs={make:ribNew,put:ribPut};
/* first person: streaks round the edge of the picture */
let FX=null;const fxEl=()=>{if(FX)return FX;FX=document.createElement('canvas');FX.width=640;FX.height=360;FX.setAttribute('aria-hidden','true');FX.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;opacity:0;display:none';const x=FX.getContext('2d');x.translate(320,180);
  for(let i=0;i<120;i++){const a=i/120*6.283+Math.random()*.05,r0=205+Math.random()*120,w=.004+Math.random()*.013;x.fillStyle=i%5?'rgba(255,255,255,.85)':'rgba(20,16,24,.7)';x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0*.62);x.lineTo(Math.cos(a-w)*420,Math.sin(a-w)*420);x.lineTo(Math.cos(a+w)*420,Math.sin(a+w)*420);x.fill();}
  document.body.appendChild(FX);return FX;};
const canDash=()=>!!fp&&!fp.inRocket&&!fp.dive&&!fp.sit&&!fp.hs&&!fp.board&&!fp.swim&&!fp.wr&&!fp.roll&&!fp.dash&&!fp.kick&&fp.emote==null&&!flight&&!scope&&!dlg&&!CIN.on&&!NEED.trip&&!VIT.down&&!(BOSS&&BOSS.grab)&&!(ZEN.k>0)&&!intro&&!LOTCAM.on&&$('inv').hidden&&$('menuWrap').hidden&&$('diary').hidden&&$('pins').hidden&&!mousePanel();
DSH.go=()=>{if(!canDash())return false;const now=performance.now(),inAir=!!fp.jy;if(now-DSH.end<DSH.CD*1000||inAir&&DSH.air)return false;
  if(NEED.st==null)NEED.st=staMax();if(!buffOn('adrenaline')&&(NEED.tired||NEED.st<DSH.COST/3)){NEED.wait=Math.max(NEED.wait,.3);staShake();if(now-(NEED.saidT||0)>2500){NEED.saidT=now;toast('Out of breath · wait a moment');}return false;}
  staUse(DSH.COST);crUp();const up=fp.p,fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=V().crossVectors(fw,up).normalize(),K=(...c)=>c.some(q=>keys.has(q))?1:0;let f=K('KeyW','ArrowUp')-K('KeyS','ArrowDown'),s=K('KeyD','ArrowRight')-K('KeyA','ArrowLeft');if(!f&&!s)f=1;
  const l=Math.hypot(f,s);f/=l;s/=l;if(inAir)DSH.air=1;DSH.inv=1;
  fp.dash={t:0,dir:fw.multiplyScalar(f).addScaledVector(rt,s).normalize(),lx:-s,lz:f,a:fp.p.clone().multiplyScalar(R+fp.y),b:fp.p.clone().multiplyScalar(R+fp.y),fx:1};fp.flipT=null;
  try{sample('whoosh-fast-soft',{g:.85,rate:1.35});sample('swish-medium',{g:.4,rate:.8});}catch(e){}
  if(!inAir){const g=fp.p.clone().multiplyScalar(R+fp.y+.05);for(let i=0;i<4;i++)lwPuff(g.clone().add(V().randomDirection().multiplyScalar(.18)),fp.p,fp.dash.dir,.10+.05*Math.random());}
  return true;};
const flown=t=>{const u=cl(t/DSH.T);return DSH.D*(1-(1-u)*(1-u)*(1-.35*u));};
const dashTick=dt=>{const o=RB;if(!fp){if(o)o.visible=false;return;}if(!fp.jy)DSH.air=0;const D=fp.dash;if(!D){if(o)o.visible=false;return;}
  if(D.fx===1)D.fx=2;else DSH.inv=0;/* one frame, no more */const stop=fp.inRocket||flight||fp.sit||fp.board||VIT.down||NEED.trip||BOSS&&BOSS.grab;if(stop){fp.dash=null;DSH.inv=0;DSH.end=performance.now();if(o)o.visible=false;return;}
  const a=flown(D.t);D.t+=dt;let L=flown(D.t)-a;if(D.t<DSH.T+dt&&!fp.swim&&!fp.wr){fp.vy=Math.max(0,Math.min(fp.vy,.4));while(L>1e-4){const s=Math.min(.22,L);L-=s;D.dir.addScaledVector(fp.p,-D.dir.dot(fp.p)).normalize();const p=fp.p.clone();fpNudge(D.dir.clone().multiplyScalar(s));/* up a slope or stairs in one frame: his feet follow each step */if(!fp.jy){const g=fpGround(fp.p,fp.y,.42);if(g>fp.y)fp.y=g;}if(p.distanceToSquared(fp.p)<1e-14){/* along the wall instead */const x=V().crossVectors(D.dir,fp.p);for(const q of[1,-1]){fpNudge(D.dir.clone().multiplyScalar(.5).addScaledVector(x,q).normalize().multiplyScalar(s*.6));if(p.distanceToSquared(fp.p)>1e-14)break;}if(p.distanceToSquared(fp.p)<1e-14)break;}}}
  if(!D.sk&&D.t>DSH.T){D.sk=1;if(!fp.jy){const g=fp.p.clone().multiplyScalar(R+fp.y+.04).addScaledVector(D.dir,.3);for(let i=0;i<3;i++)lwPuff(g.clone().add(V().randomDirection().multiplyScalar(.12)),fp.p,D.dir.clone().negate(),.08);try{sample('foley-fabric-slide',{g:.4,rate:1.5,dur:.2});}catch(e){}}}
  ribTick(D);if(D.t>=DSH.T+DSH.TAIL){fp.dash=null;DSH.end=performance.now();if(o)o.visible=false;}};
{const h0=hurt;hurt=function(d,o){if(DSH.inv&&fp&&!VIT.down&&!(VIT.inv>0)){DSH.inv=0;hpPop('Dodged',true);return false;}return h0(d,o);};}
/* ================= crouching ================= */
const canCr=()=>!!fp&&!fp.inRocket&&!fp.dive&&!fp.sit&&!fp.hs&&!fp.board&&!fp.swim&&!fp.wr&&!fp.roll&&!fp.jy&&!flight&&!scope&&!dlg&&!CIN.on&&!NEED.trip&&!VIT.down&&!(MAG.on&&(DRG.on||LXS.fly||MAG.gli))&&!ATL.ride&&!LOTCAM.on;
const crUp=()=>{if(fp)fp.slide=null;CRH.on=false;CRH.hold=0;CRH.up=0;};
/* under something low he can't get up: he does once he's out from under it */const lid=()=>{const u=fp&&!flight?headLid(fp.p,fp.y,fp.y+1.75):1e9;return u-(fp?fp.y:0);},crTry=()=>{if(lid()<1.5)CRH.up=1;else crUp();};
CRH.tick=dt=>{if(CRH.on&&(!fp||fp.inRocket||fp.swim||fp.sit||fp.board||fp.wr||fp.roll||fp.hs||fp.dive||flight||VIT.down||NEED.trip||fp.emote!=null||BOSS&&BOSS.grab))crUp();
  const L=fp&&!fp.inRocket&&!fp.sit&&!fp.swim?lid():9;if(CRH.on&&!fp.slide&&(CRH.up||fp.vy>1||NEED.ran)&&L>=1.5)crUp();
  CRH.k+=((CRH.on?1:0)-CRH.k)*Math.min(1,dt*13);if(CRH.k<.004)CRH.k=0;/* his eyes stay under what's over him */CRH.dk=(CRH.dk||0)+(Math.max(0,Math.min(.75,1.72-L))-(CRH.dk||0))*Math.min(1,dt*13);if(CRH.dk<.004)CRH.dk=0;if(fp)fp.cr=Math.max(CRH.EYE*CRH.k,CRH.dk);};
{const n0=needNotice;needNotice=function(){return n0()*(CRH.on?CRH.NOTICE:1);};const b0=buffMul;buffMul=function(k){return b0(k)*(k==='speed'&&CRH.on?CRH.SPEED:1);};}
const cpose=(st,dt,C=CRH)=>{const v=(st.speed||0)*3,k=C.k,w=cl(v/.9),f=v/1.05;C.ph=((C.ph||0)+dt*Math.max(f,w>.05?.9:0))%1;const ph=C.ph,br=.012*Math.sin(clock.elapsedTime*2.2);
  /* sneaking: each foot is lifted high and set down on its toes */const ft=i=>{const s=i?1:-1,u=(ph+i*.5)%1,sw=u>.5?(u-.5)*2:0,L=.27*w,z=u<=.5?L*(1-4*u):mix(-L,L,ss(0,1,sw)),y=.13*Math.sin(sw*PI)*w;return foot(s*.155,y,z+(i?-.05:.06)*(1-w),u>.5?.55*Math.sin(sw*PI)*w:.10*w,.42,.7);};
  const bob=.02*Math.cos(ph*4*PI)*w;return{q:['c',k],k,drop:.235+bob+br,z:-.07,sy:.90,ub:[.62+.03*Math.sin(ph*4*PI)*w,.10*Math.sin(ph*2*PI)*w,0],pit:(st.headPitch||0)+1.15,pi:.70,pid:.28*Math.sin(ph*2*PI)*w,ab:.12,el:1.35,ti:.25,feet:[ft(0),ft(1)],fk:k};};
/* ================= the slide ================= */
SLD.go=()=>{if(!canCr()||fp.dash||!(NEED.run||NEED.ran)||performance.now()-SLD.end<250)return false;const up=fp.p,fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=V().crossVectors(fw,up).normalize(),K=(...c)=>c.some(q=>keys.has(q))?1:0;let f=K('KeyW','ArrowUp')-K('KeyS','ArrowDown'),s=K('KeyD','ArrowRight')-K('KeyA','ArrowLeft');if(f<=0&&!s)return false;const l=Math.hypot(f,s);
  staUse(SLD.COST);fp.slide={t:0,v:SLD.V0,a0:Math.atan2(s/l,f/l),dir:fw.multiplyScalar(f/l).addScaledVector(rt,s/l).normalize(),y:fp.y,d:0,side:s<0?-1:1};CRH.on=true;CRH.up=0;CRH.hold=0;fp.flipT=null;
  try{sample('foley-fabric-slide',{g:.75,rate:.8});sample('foley-paper-slide',{g:.35,rate:.55});sample('foley-wood-slide',{g:.35});}catch(e){}return true;};
const slOver=(D,keep)=>{fp.slide=null;SLD.end=performance.now();if(keep){fp.kick=D.dir.clone().multiplyScalar(Math.min(6,D.v*.6));crUp();}else if(!keys.has('KeyC'))crTry();else CRH.hold=performance.now()-400;};
const slTick=dt=>{const D=fp&&fp.slide;if(!D)return;if(!canCr()&&!fp.jy||!CRH.on||VIT.down){fp.slide=null;return;}if(fp.vy>1)return slOver(D,1);D.t+=dt;
  /* the view steers it */const f=fp.f.clone().applyAxisAngle(fp.p,-D.a0);D.dir.addScaledVector(f,Math.min(1,dt*1.6)).addScaledVector(fp.p,-D.dir.dot(fp.p)).normalize();let L=D.v*dt,go=0;const y0=fp.y;
  while(L>1e-4){const s=Math.min(.16,L);L-=s;D.dir.addScaledVector(fp.p,-D.dir.dot(fp.p)).normalize();const p=fp.p.clone();fpNudge(D.dir.clone().multiplyScalar(s));const m=p.distanceTo(fp.p)*R;go+=m;if(!fp.jy){const g=fpGround(fp.p,fp.y,.42);if(g>fp.y||fp.y-g<.3)fp.y=g;}if(m<s*.3){D.v*=.35;break;}}
  const sl=go>.01?Math.max(-1,Math.min(1,(fp.y-y0)/go)):0;D.v=Math.min(SLD.MAX,D.v-(SLD.FR+SLD.HILL*sl)*dt);D.d+=go;if(D.d>.55&&!fp.jy){D.d=0;const g=fp.p.clone().multiplyScalar(R+fp.y+.05).addScaledVector(D.dir,.25);for(let i=0;i<2;i++)lwPuff(g.clone().add(V().randomDirection().multiplyScalar(.14)),fp.p,D.dir.clone().negate(),.07+.04*Math.random());}
  if(D.v<SLD.VE||D.t>SLD.T)slOver(D);};
{const s0=fpStep;fpStep=function(...a){if(fp&&fp.slide)return;return s0(...a);};}
/* a: which way he goes, seen from where he looks */
const spose=(k,a,t,v)=>{const sh=.012*Math.sin(t*46)*cl(v/9),lx=-Math.sin(a),lz=Math.cos(a),ax=V(lz,0,-lx).normalize(),L=(x,y,z,th,tw,kx)=>foot(x*lz+z*lx,y,z*lz-x*lx,th,tw,kx);
  return{q:['s',k,a,t,v],k,drop:.30+sh,x:-.14*lx,z:-.14*lz,ax,an:-.92+.05*Math.sin(t*9),sy:1.04,ub:[.42,0,.10],pit:.62,yaw:0,pi:-.55,pid:.75,ab:.42,el:.35,ti:.1,feet:[L(.12,.10+sh,.66,-.95,.2,.1),L(-.13,.03,.30,-.25,.5,.9)],fk:k};};
/* ================= the emote ================= */
const INK_=new THREE.MeshBasicMaterial({color:0x0b090c,side:THREE.BackSide}),mk=(g,m,o=.012)=>{const a=new THREE.Mesh(g,m);if(o){const b=new THREE.Mesh(g,INK_);b.userData.hull=o;a.add(b);}return a;};
const hull=a=>{const b=a.children[0],o=b.userData.hull;b.scale.set(1+o/a.scale.x,1+o/a.scale.y,1+o/a.scale.z);};
const heartG=(d,n)=>{const s=new THREE.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-.35,-.55,-1.05,-.1,-1.0,.42);s.bezierCurveTo(-.95,.98,-.2,1.02,0,.48);s.bezierCurveTo(.2,1.02,.95,.98,1.0,.42);s.bezierCurveTo(1.05,-.1,.35,-.55,0,-.9);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:n>0,bevelThickness:n,bevelSize:n*.8,bevelSegments:4,curveSegments:16});g.translate(0,0,-d/2);return g;};
const TN=16,TK=14,eyeB=[[-.141,.850],[.011,.852]];
const build=T=>{const S=LITTLE.S,E=T.emo={g:new THREE.Group(),e:[]},wh=new THREE.MeshStandardMaterial({color:0xf6f1e6,roughness:.32,envMapIntensity:.35}),bk=new THREE.MeshStandardMaterial({color:0x08070a,roughness:.25,envMapIntensity:.4}),rd=new THREE.MeshStandardMaterial({color:0xd01f2c,roughness:.35,envMapIntensity:.35}),pk=new THREE.MeshStandardMaterial({color:0xf0707e,roughness:.4,envMapIntensity:.3}),dk=new THREE.MeshStandardMaterial({color:0x2a0509,roughness:.8,envMapIntensity:.1});
  E.g.scale.setScalar(S);E.g.position.y=-.5*S;const sp=new THREE.SphereGeometry(1,28,20),hg=heartG(.12,.05);
  for(const[x,y]of eyeB){const g=new THREE.Group(),b=mk(sp,wh),n=mk(new THREE.CylinderGeometry(1,.62,1,20,1,true).rotateX(PI/2).translate(0,0,.5),wh),p=new THREE.Mesh(hg,bk),c=new THREE.Mesh(sp,wh);g.position.set(x,y,-.077+.158);p.add(c);c.position.set(-.42,.42,.16);c.scale.set(.2,.24,.08);g.add(n,b,p);g.userData={b,n,p};E.g.add(g);E.e.push(g);}
  const j=E.jaw=new THREE.Group();j.position.set(-.046,.742,.10);const m=E.m=mk(sp,dk),t=E.t=mk(new THREE.BoxGeometry(1,1,1,3,2,1),wh,.006);j.add(m,t);
  /* the tongue: one soft strip, bent anew every frame */E.tg=new THREE.Group();E.tm=[0,1].map(o=>{const g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((TN+1)*TK*3),3));for(let i=0;i<TN;i++)for(let k=0;k<TK;k++){const a=i*TK+k,b=i*TK+(k+1)%TK;ix.push(a,b,a+TK,b,b+TK,a+TK);}for(let k=1;k<TK-1;k++)ix.push(TN*TK,TN*TK+k,TN*TK+k+1);g.setIndex(ix);const q=new THREE.Mesh(g,o?INK_:pk);q.frustumCulled=false;E.tg.add(q);return q;});j.add(E.tg);E.g.add(j);
  const h=E.h=new THREE.Group();h.position.set(-.03,.47,.01);E.hm=mk(heartG(.55,.22),rd,.013);E.sp=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(91)].map((_,k)=>V(Math.cos(k/90*PI*10)*.03,Math.sin(k/90*PI*10)*.03,k/90))),180,.007,6),bk);h.add(E.hm,E.sp);E.g.add(h);
  E.g.traverse(o=>{o.castShadow=false;o.raycast=()=>{};});try{snwOff(E.g);heroWear(E.g);}catch(e){}T.mov.add(E.g);return E;};
/* q: x how far the eyes are out, w their size, a look, j jaw open 0..1, tg tongue 0..1, h heart out, hb its beat */
const eyes=(T,q)=>{const E=T.emo,M=T.U.uMouth;/* the painted grin makes room for the open mouth */if(E&&E.mo!=null&&!(q&&q.j>.02)){M.value=E.mo;E.mo=null;}if(!q){if(E)E.g.visible=false;return;}const e=E||build(T);if(e.g.parent!==T.mov)T.mov.add(e.g);e.g.visible=true;const t=q.t||0;
  e.e.forEach((g,i)=>{const on=q.x>.004;g.visible=on;if(!on)return;const{b,n,p}=g.userData,s=i?1:-1,x=q.x*(1+.10*Math.sin(t*19+i*1.7)*q.wob),r=.047+.045*q.w,bul=1+.16*q.w*Math.sin(t*23+i);g.rotation.set(-.10*q.w+.04*Math.sin(t*15+i),s*.10,s*.05*Math.sin(t*17)*q.wob);
    b.position.z=x;b.scale.set(r*.92/bul,r*1.12*bul,r*.92);n.scale.set(r*.62,r*.74,Math.max(.01,x));p.position.set(-s*.008*q.w,-.004,x+r*.88);const ps=r*.40*(1+.35*q.hb);p.scale.set(ps,ps*1.12,r*.35);hull(b);hull(n);});
  const j=q.j;e.jaw.visible=j>.02;if(j>.02&&e.mo==null)e.mo=M.value;if(j>.02)M.value=1;if(e.jaw.visible){e.m.scale.set(.074+.014*j,.012+.105*j,.030+.014*j);e.m.position.set(0,-.090*j,-.012+.012*j);hull(e.m);e.t.scale.set(.092,.030,.03);e.t.position.set(0,-.004,.018);e.t.visible=j>.3;hull(e.t);
    e.tg.visible=q.tg>.02;if(e.tg.visible){let py=-.085*j,pz=.0,a=.5;const P=[];for(let k=0;k<=TN;k++){const u=k/TN,Ls=.36/TN*q.tg;a=mix(.35,1.62,ss(0,.34,u))-2.3*ss(.72,1.05,u);if(k){pz+=Math.cos(a)*Ls;py-=Math.sin(a)*Ls;}P.push([.10*u*u*Math.sin(t*13-u*5)*q.tg,py,pz,(.040+.012*ss(.4,.8,u))*Math.sqrt(Math.max(.02,1-Math.pow(u,7)))*(.55+.45*q.tg),a]);}
    e.tm.forEach((m,o)=>{const A=m.geometry.attributes.position;P.forEach((c,i)=>{for(let k=0;k<TK;k++){const h=k/TK*2*PI,w=c[3]+(o?.008:0),th=.011+(o?.008:0),cx=Math.cos(h)*w,cy=Math.sin(h)*th*(1-.55*Math.exp(-Math.pow(Math.cos(h)*3.2,2))*(Math.sin(h)>0?1:0));A.setXYZ(i*TK+k,c[0]+cx,c[1]+cy*Math.cos(c[4])-(o&&i===TN?.008*Math.sin(c[4]):0),c[2]+cy*Math.sin(c[4])+(o&&i===TN?.008*Math.cos(c[4]):0));}});A.needsUpdate=true;m.geometry.computeVertexNormals();});}}
  e.h.visible=q.h>.01;if(e.h.visible){const s=.080*(.6+.4*q.h)*(1+.42*q.hb);e.hm.position.z=.06+.20*q.h;e.hm.scale.set(s,s,s*.75);e.sp.scale.set(1,1,Math.max(.01,.05+.20*q.h));hull(e.hm);}};
const spring=(t,f,d)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(f*t);
const epose=t=>{const A=.42,B=.56,L=1.50,H1=1.66,H2=2.10,C=2.56,E=EMO_T,beat=[H1,H2].reduce((s,h)=>s+(t>h&&t<h+.36?Math.sin((t-h)/.36*PI):0),0);
  const look=ss(0,.16,t)*(1-ss(A-.06,A,t)),cr=ss(A-.10,A+.06,t)*(1-ss(B-.05,B+.03,t)),out=t<C?spring(t-B,21,4.6)*ss(B,B+.05,t):Math.max(0,1-(t-C)/.13),up=t>B&&t<L?Math.sin(Math.pow((t-B)/(L-B),.62)*PI):0,air=ss(B,B+.06,t)*(1-ss(L-.08,L,t)),land=t>L?Math.exp(-(t-L)*7)*Math.sin((t-L)*22+.4):0,
    snap=t>C+.11?Math.exp(-(t-C-.11)*7)*Math.cos((t-C-.11)*30):0,shake=ss(C+.12,C+.2,t)*(1-ss(E-.42,E-.14,t)),k=ss(0,.10,t)*(1-ss(E-.22,E,t)),st=ss(L,L+.1,t)*(1-ss(C-.05,C+.1,t));
  const run=t*17,ft=i=>{const s=i?1:-1,a=run+i*PI;return foot(s*(.12+.05*st+.04*cr),air*(.02+up*.36+.12+.10*Math.sin(a)),air*.26*Math.cos(a)+(i?-.04:.04)*(1-air),air*(.2+.5*Math.max(0,-Math.cos(a))),.45,.4);};
  const el=mix(mix(.35,.25,air),1.25,st);
  return{q:['e',t],k,drop:.05*look+.17*cr-up*.36*1-.02*air+.12*Math.max(0,land)+.02*beat,z:.06*look-.03*st,ax:X_,an:.10*look-.12*air-.10*st+.14*beat*0,sy:1-.05*look-.16*cr+.24*air*Math.exp(-(t-B)*3)-.18*land-.12*snap+.05*beat,
    pi:.25*look-.55*cr+air*(1.15+.18*Math.sin(t*31))+st*.55,pid:air*.12*Math.sin(t*27),ab:.05+air*1.05+st*.62,el,ti:.4*st,ub:[.22*look+.20*cr-.10*air-.14*st+.10*beat,0,0],pit:-.25*look-.1*st,yaw:shake*.62*Math.sin((t-C)*25),lid:.52*look+(t>C+.12?.0:0),feet:[ft(0),ft(1)],fk:k,
    eye:{t,x:.30*Math.max(0,out)+(t>H1&&t<C?.05*beat:0),w:cl(out*1.0),wob:t<C?.25+.75*Math.exp(-(t-B)*1.6):0,j:t<C+.05?ss(B-.02,B+.07,t)*(1+.10*Math.sin(t*20)*air):1-ss(C+.05,C+.14,t),tg:ss(B+.04,B+.22,t)*(1-ss(C-.10,C+.04,t)),h:ss(H1-.06,H1+.03,t)*(1-ss(C-.02,C+.1,t))*(.42+.58*beat),hb:beat}};};
const emoSnd=()=>{cue('emoUp',{at:.5});cue('emoHorn',{at:.56});cue('emoHorn',{at:1.14,g:.8});for(const h of[1.66,2.10])cue('heart',{at:h,g:1.3});cue('emoBack',{at:2.40});for(let i=0;i<5;i++)cue('emoFlap',{at:2.74+i*.10});};
window.emotePose=epose;/* the others at a party, 13zx-party-4-net */
/* a pose by its name: every pose carries q = [which, what it was made from], so a friend's computer (13zy-co-4people) makes the same one for its figure. C = that figure's own crouch {k, ph} */
window.movePose=(q,C,st,dt)=>q[0]==='d'?dpose(q[1],q[2],q[3],q[4]):q[0]==='s'?spose(q[1],q[2],q[3],q[4]):q[0]==='c'?(C.k=q[1],cpose(st,dt,C)):epose(q[1]);
window.emoteGo=()=>{if(!fp||fp.emote!=null||fp.dash||CIN.on)return;crUp();fp.emote=0;try{emoSnd();}catch(e){}};
/* ================= into his body, and every frame ================= */
{const z0=zenSt;zenSt=function(st){const r=z0(st);if(!fp||r.zen||r.dv||r.wr||r.lie||r.bath||r.trip!=null)return r;const D=fp.dash;
  if(D){r.mv=dpose(cl(D.t/DSH.T),cl((D.t-DSH.T)/DSH.TAIL),D.lx,D.lz);r.speed=0;r.run=0;r.air=false;r.flip=null;}
  else if(SLD.k>.01&&!r.sit&&!r.swim&&SLD.p){r.mv=spose(SLD.k,SLD.p.a0,SLD.p.t,SLD.p.v);r.speed=0;r.run=0;r.air=false;r.flip=null;}
  else if(fp.emote!=null&&!r.sit&&!r.swim&&!r.board){r.mv=epose(fp.emote);r.speed=0;r.run=0;r.air=false;r.held=null;r.gun=null;}
  else if(CRH.k>0&&!r.sit&&!r.swim&&!r.air&&r.roll==null){r.mv=cpose(r,Math.min(.05,clock._mv||.016));r.run=0;}return r;};}
{const u0=updateCamera;updateCamera=function(dt){const d=Math.min(dt,.05);clock._mv=dt;safe(dashTick,d);safe(slTick,d);if(fp&&fp.slide)SLD.p=fp.slide;SLD.k+=((fp&&fp.slide?1:0)-SLD.k)*Math.min(1,d*(fp&&fp.slide?16:11));if(SLD.k<.01)SLD.k=0;safe(CRH.tick,d);const D=fp&&fp.dash,tp=!!fp&&fp.tp;if(DSH.fo){camera.fov-=DSH.fo;DSH.fo=0;camera.updateProjectionMatrix();}const r=u0(dt);if(SLD.fo){camera.fov-=SLD.fo;SLD.fo=0;}{const w=SLD.p?SLD.k*cl(SLD.p.v/9):0;if(w>0){SLD.fo=(tp?4:9)*w;camera.fov+=SLD.fo;if(!tp)camera.rotateZ(.045*w*SLD.p.side);}if(w>0||SLD.was)camera.updateProjectionMatrix();SLD.was=w>0;}
  if(D){const e=ss(0,.05,D.t)*(1-ss(DSH.T*.5,DSH.T+DSH.TAIL,D.t));DSH.fo=(tp?7:15)*e*(D.lz<-.3?-.5:1);camera.fov+=DSH.fo;camera.updateProjectionMatrix();if(!tp){camera.rotateZ(D.lx*.09*e);camera.rotateX(-.05*e*D.lz);}}
  const f=!tp&&D?1-ss(DSH.T*.6,DSH.T+DSH.TAIL,D.t):0;if(f>0||FX&&FX._on){const el=fxEl();el._on=f>0;el.style.display=f>0?'block':'none';el.style.opacity=f*.8;el.style.transform=`scale(${1.35-.3*f})`;}return r;};}
/* ================= the keys ================= */
addEventListener('keydown',e=>{const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]'))return;const alt=e.code==='AltLeft'||e.raw==='AltLeft'||e.raw==='AltRight';
  if(alt)e.preventDefault();else if(e.altKey&&fp&&!e.ctrlKey&&/^(Key|Arrow|Space|Digit)/.test(e.code))e.preventDefault();/* Alt + D or an arrow is the browser's otherwise */
  if(!fp||e.repeat||e.ctrlKey&&e.code!=='AltLeft'||e.metaKey)return;if(e.code==='AltLeft'){DSH.go();return;}
  if(e.code==='KeyC'){if(fp.slide)return;if(CRH.on){crTry();return;}if(!canCr()||mousePanel()||!$('inv').hidden||!$('menuWrap').hidden||!$('pins').hidden||!$('diary').hidden)return;if(SLD.go())return;CRH.on=true;CRH.hold=performance.now();try{sample('foley-fabric-slide',{g:.3,rate:1.2,dur:.2});}catch(x){}}});
addEventListener('keyup',e=>{if(e.code==='AltLeft'||e.raw==='AltLeft')e.preventDefault();if(e.code==='KeyC'&&CRH.on&&CRH.hold&&performance.now()-CRH.hold>380)crTry();if(e.code==='KeyC')CRH.hold=0;});
}
