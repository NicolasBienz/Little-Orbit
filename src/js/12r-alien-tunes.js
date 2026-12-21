/* ---------- the alien helper's travelling tune: while he floats from place to place he bobs his head to the beat
   and whistles a little tune, with ♪ notes rising off him. You hear him louder the closer you are. When he stops,
   so does the music ---------- */
const AT={U:{uNod:{value:0},uAmp:{value:0},uIdle:{value:0},uHeadM:{value:new THREE.Matrix3()},uArmRM:{value:new THREE.Matrix3()},uArmLM:{value:new THREE.Matrix3()},uNeck:{value:new THREE.Vector2(.27,.36)}},prev:new V3(),beat:0,nextNote:0,step:0,notes:[],on:0};
const AT_BPM=112,AT_BEAT=60/AT_BPM;
/* the tune: [semitones above G5 (null = rest), length in beats]: his own little song, three phrases (A, B, a minor-ish bridge) that
   come round again. It carries on where it left off when he pauses (he moves in short darts); after 10 s of quiet it starts over */
const AT_TUNE=[[0,.5],[2,.5],[4,1],[7,1],[4,.5],[2,.5],[0,1],[-3,.5],[-1,.5],[0,2],
  [2,.5],[4,.5],[5,1],[9,1],[7,.5],[5,.5],[4,1.5],[2,.5],[4,2],
  [7,.5],[9,.5],[11,1],[12,1],[11,.5],[9,.5],[7,1],[4,.5],[5,.5],[7,2],
  [9,.5],[7,.5],[5,.5],[4,.5],[2,1],[5,1],[4,1],[2,1],[0,1.5],[null,.5],
  [-3,.5],[0,.5],[4,1],[2,.5],[0,.5],[-1,1],[0,.75],[2,.25],[4,.5],[2,.5],[-1,2],
  [-3,.5],[0,.5],[4,1],[7,.5],[5,.5],[4,1],[2,1],[4,.5],[2,.5],[0,2],[null,1]];
/* head bob: the model's head (above the neck, about half way up) nods forward on each beat and tips side to side
   every other beat; it's done on the vertices, since the model is one piece */
/* his pose (alienPose): the head turns on the neck, each arm swings from its shoulder. Weights from the rest position
   (model units): the head is everything above the neck (y .33 to .42 blends), an arm is a capsule from the side of the
   chest out to the paw, fading in along it so the arm bends instead of breaking. Normals turn with them */
const AP_GLSL=`uniform mat3 uHeadM,uArmRM,uArmLM;uniform vec2 uNeck;
const vec3 AP_SR=vec3(-.08,.23,.14),AP_HR=vec3(-.19,.21,.28),AP_SL=vec3(.1,.19,.14),AP_HL=vec3(.22,.17,.27),AP_NK=vec3(0.,.36,.02);
float apArm(vec3 p,vec3 s,vec3 h){vec3 d=h-s;float t=clamp(dot(p-s,d)/dot(d,d),0.,1.4),rr=length(p-s-d*min(t,1.));return smoothstep(0.,.5,t)*smoothstep(.115,.07,rr)*smoothstep(.34,.3,p.y);}
vec3 apPose(vec3 p0,vec3 p,bool dir){float wr=apArm(p0,AP_SR,AP_HR),wl=apArm(p0,AP_SL,AP_HL),wh=smoothstep(uNeck.x,uNeck.y,p0.y)*(1.-max(wr,wl));
  if(dir)return normalize(mix(mix(mix(p,uArmRM*p,wr),uArmLM*p,wl),uHeadM*p,wh));
  vec3 q=mix(p,AP_SR+uArmRM*(p-AP_SR),wr);q=mix(q,AP_SL+uArmLM*(q-AP_SL),wl);return mix(q,AP_NK+uHeadM*(q-AP_NK),wh);}`;
function alienNodPatch(m){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,AT.U);sh.vertexShader='uniform float uNod,uAmp,uIdle;\n'+AP_GLSL+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=apPose(position,objectNormal,true);').replace('#include <begin_vertex>',`#include <begin_vertex>
    /* his idle: breathing, ears that flap (and now and then twitch), a swishing tail, a wobbly antenna. Model units: 1 tall,
       feet at 0, facing +z; the ears stick out past |x| .3 at head height, the tail out the back, the antenna on top */
    {float t=uIdle;vec3 q=transformed;
     float bodyW=smoothstep(.05,.18,q.y)*(1.-smoothstep(.4,.5,q.y));transformed.xz*=1.+bodyW*.035*sin(t*2.4);transformed.y*=1.+bodyW*.015*sin(t*2.4+1.);
     float sd=q.x<0.?-1.:1.,ear=smoothstep(.27,.42,abs(q.x))*smoothstep(.42,.52,q.y)*(1.-smoothstep(.18,.3,q.z));
     float fl=(sin(t*2.6+sd*.9)*.2+pow(abs(sin(t*.55+sd*.4)),30.)*.55)*ear*sd;vec2 pq=vec2(transformed.x-sd*.27,transformed.y-.62);
     transformed.x=sd*.27+pq.x*cos(fl)-pq.y*sin(fl);transformed.y=.62+pq.x*sin(fl)+pq.y*cos(fl);
     float tail=smoothstep(-.2,-.32,q.z)*(1.-smoothstep(.36,.5,q.y));transformed.x+=tail*(sin(t*3.1)*.6+sin(t*17.)*pow(abs(sin(t*1.3)),10.)*1.4)*(-.2-q.z)*.45;/* quick squirrel flicks now and then */transformed.y+=tail*cos(t*3.1)*(-.2-q.z)*.15;
     float ant=smoothstep(.8,.95,q.y);transformed.x+=ant*sin(t*3.6)*(q.y-.8)*.25;transformed.z+=ant*cos(t*2.9)*(q.y-.8)*.15;}
    {float w=smoothstep(.42,.62,transformed.y)*uAmp,b=abs(sin(uNod*3.14159)),a=w*.16*b,s=w*.07*sin(uNod*1.5708);
     float y=transformed.y-.5,z=transformed.z;transformed.y=.5+y*cos(a)-z*sin(a);transformed.z=y*sin(a)+z*cos(a);
     float x=transformed.x;y=transformed.y-.5;transformed.x=x*cos(s)-y*sin(s);transformed.y=.5+x*sin(s)+y*cos(s);}
    transformed=apPose(position,transformed,false);`);};m.customProgramCacheKey=()=>'alien-nod-idle-pose';return m;}
/* ---- driving the pose: the head looks round in quick squirrel flicks, drifts a little, and turns to you when you're near
   (and cocks to one side now and then); the arms breathe, swing when he travels, hammer when he works, come up to his
   mouth when he grooms, up to his chest when he sits up, and he waves when you come up to him ---- */
var AP={hy:0,hp:0,hr:0,qr:new THREE.Quaternion(),ql:new THREE.Quaternion(),wave:0,waveCd:0,near:false,cock:0,cockT:2,hmBase:null,hmQ:null};
const _apE=new THREE.Euler(),_apM4=new THREE.Matrix4(),_apV=new V3(),_apQ=new THREE.Quaternion(),AP_X=new V3(1,0,0),AP_Y=new V3(0,1,0),AP_Z=new V3(0,0,1);
const AP_REST_R=new V3(-.19,.21,.28).sub(new V3(-.08,.23,.14)).normalize(),AP_REST_L=new V3(.22,.17,.27).sub(new V3(.1,.19,.14)).normalize();
function apEase(cur,tgt,k){return cur+(tgt-cur)*k;}
function alienPose(dt,t,working){const U=alien.userData,b=U.body;if(!b)return;const k=1-Math.exp(-dt*12),k2=1-Math.exp(-dt*7);
  /* where you are, seen from him */
  let ly=null,lp=0,dist=99;if(fp&&camera){const head=_apV.copy(alien.position).addScaledVector(alien.position.clone().normalize(),.36*ALIEN_H);dist=camera.position.distanceTo(head);
    if(dist<5.5){b.updateMatrixWorld(true);const L=b.worldToLocal(camera.getWorldPosition(new V3())).divideScalar(ALIEN_H);ly=Math.atan2(L.x,L.z);lp=-Math.atan2(L.y-.55,Math.hypot(L.x,L.z));}}
  const near=ly!=null&&Math.abs(ly)<2.2;
  /* a wave when you come up to him (not too often, not while he works) */
  AP.waveCd-=dt;if(near&&!AP.near&&AP.waveCd<=0&&!working&&dist<4.5){AP.wave=1.8;AP.waveCd=25;}AP.near=near;AP.wave=Math.max(0,AP.wave-dt);
  /* now and then he cocks his head, curious */
  AP.cockT-=dt;if(AP.cockT<=0){AP.cockT=2+Math.random()*4;AP.cock=Math.random()<.5?0:(Math.random()<.5?-1:1)*(.18+Math.random()*.14);}
  const mv=SQ.mv||0,drift=1-mv;
  let ty=(SQ.look||0)*.75,tp=.04*Math.sin(t*1.1)*drift,tr=(SQ.tilt||0)*.8+AP.cock*drift;
  if(near&&!working&&SQ.mode!=='dart'&&SQ.mode!=='groom'){ty=Math.max(-.75,Math.min(.75,ly));tp=Math.max(-.45,Math.min(.35,lp));}
  if(working){ty=.0;tp=.25+.06*Math.sin(t*7);}
  if(SQ.mode==='groom'){tp=.3;ty=.1*Math.sin(t*3);}
  ty+=(.07*Math.sin(t*.7)+.035*Math.sin(t*1.9+1))*drift;tr+=.05*Math.sin(t*.6+1)*drift;
  AP.hy=apEase(AP.hy,ty,k);AP.hp=apEase(AP.hp,tp,k);AP.hr=apEase(AP.hr,tr,k2);
  /* the body takes the rest of a look-round (the head already turned most of it) */
  AT.U.uHeadM.value.setFromMatrix4(_apM4.makeRotationFromEuler(_apE.set(AP.hp,AP.hy,AP.hr,'YXZ')));
  /* arms: each paw is pointed somewhere from its shoulder (a direction in his body frame, right arm; the left mirrors x), the
     arm turning by the shortest way from its rest direction. His arms are short and his head big, so poses stay below and
     beside it */
  const dirs=[[-1,AP_REST_R],[1,AP_REST_L]].map(([sx,rest],i)=>{const d=rest.clone(),ph=t*2.4+i*.6;
    d.applyAxisAngle(AP_X,(.07*Math.sin(ph)+.04*Math.sin(t*1.6+i*2))*drift);d.applyAxisAngle(AP_Z,sx*.05*Math.sin(ph+.4)*drift);
    if(mv>.05)d.applyAxisAngle(AP_X,.5*Math.sin(t*10+i*Math.PI)*mv);
    if((AT.on||0)>.05)d.applyAxisAngle(AP_Y,-sx*.35*AT.on*Math.abs(Math.sin((AT.beat||0)*Math.PI)));
    const tgt=(x,y,z,w)=>{const v=new V3(sx<0?x:-x,y,z).normalize();d.lerp(v,w).normalize();};
    if(SQ.mode==='groom'&&!working)tgt(.25,.6+.12*Math.sin(t*24+i*3),.75,1);
    else if(SQ.mode==='stand'&&!working)tgt(.45,.3,.85,1);
    if(working&&i===0){const h=Math.abs(Math.sin(t*7));tgt(-.45,-.25+.95*h,.85-.3*h,1);}
    if(i===1&&AP.wave>0&&!working){const e=Math.min(1,AP.wave/.3,(1.8-AP.wave)/.25);tgt(-.85,.55+.1*Math.sin(t*15),.2+.14*Math.sin(t*15),e);}
    return d;});
  const ka=1-Math.exp(-dt*16);
  for(const[i,rest,Q,u]of[[0,AP_REST_R,AP.qr,AT.U.uArmRM],[1,AP_REST_L,AP.ql,AT.U.uArmLM]]){Q.slerp(_apQ.setFromUnitVectors(rest,dirs[i]),ka);u.value.setFromMatrix4(_apM4.makeRotationFromQuaternion(Q));}
  /* the hammer stays in his right paw */
  const hm=U.hm;if(hm){if(!AP.hmBase){AP.hmBase=hm.position.clone();AP.hmQ=hm.quaternion.clone();}const S=new V3(-.08,.23,.14).multiplyScalar(ALIEN_H),q=AP.qr;
    hm.position.copy(AP.hmBase).sub(S).applyQuaternion(q).add(S);hm.quaternion.copy(q).multiply(AP.hmQ);}}
/* the same head turn for things riding on his head (the antenna's glow) */
function alienHeadPt(v){const P=new V3(0,.36,.02);return v.sub(P).applyMatrix3(AT.U.uHeadM.value).add(P);}
/* a whistled note: a pure tone with a little vibrato, sliding up into pitch */
function whistle(f,dur,vol){const A=audio();if(!A||!SET.vol||vol<.002)return;const t=A.currentTime,o=A.createOscillator(),v=A.createGain(),lfo=A.createOscillator(),lg=A.createGain();
  o.type='sine';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);lfo.frequency.value=5.8;lg.gain.value=f*.012;lfo.connect(lg);lg.connect(o.frequency);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.03);v.gain.setValueAtTime(vol,t+Math.max(.04,dur-.06));v.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(v);v.connect(sfxGain);o.start(t);lfo.start(t);o.stop(t+dur+.02);lfo.stop(t+dur+.02);}
const AT_NOTE_TEX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='bold 48px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.lineWidth=5;x.strokeStyle='rgba(20,40,20,.8)';x.strokeText('♪',32,34);x.fillStyle='#e9ffd9';x.fillText('♪',32,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
function alienTunes(dt){const a=typeof alien!=='undefined'&&alien;if(!a||!a.visible){AT.U.uAmp.value=0;AT.on=0;return;}
  /* travelling? (sideways speed, not the bobbing) */
  const p=a.position,up=p.clone().normalize(),d=p.clone().sub(AT.prev);AT.prev.copy(p);d.addScaledVector(up,-d.dot(up));const moving=dt>0&&d.length()/dt>.3&&d.length()<1;
  AT.on=moving?Math.min(1,AT.on+dt*3):Math.max(0,AT.on-dt*.6);/* he keeps whistling a moment after he stops */AT.U.uAmp.value=AT.on;
  /* the antenna's glow rides on the nodding head (the same turn the shader gives the model) */
  {const tip=a.userData.tip;if(tip){if(!tip.userData.base)tip.userData.base=tip.position.clone();const b=tip.userData.base.clone().divideScalar(ALIEN_H),w=AT.on,
     an=w*.16*Math.abs(Math.sin(AT.beat*Math.PI)),sn=w*.07*Math.sin(AT.beat*Math.PI/2);let y=b.y-.5,z=b.z;b.y=.5+y*Math.cos(an)-z*Math.sin(an);b.z=y*Math.sin(an)+z*Math.cos(an);
     const x=b.x;y=b.y-.5;b.x=x*Math.cos(sn)-y*Math.sin(sn);b.y=.5+x*Math.sin(sn)+y*Math.cos(sn);tip.position.copy(alienHeadPt(b).multiplyScalar(ALIEN_H));}}
  if(AT.on<=0){AT.quiet=(AT.quiet||0)+dt;if(AT.quiet>10){AT.step=0;AT.nextNote=0;}return;}AT.quiet=0;
  AT.beat+=dt/AT_BEAT;AT.U.uNod.value=AT.beat;
  /* how loud: fades out by 14 m from the camera */
  const dist=camera.getWorldPosition(new V3()).distanceTo(p),vol=.07*Math.pow(Math.max(0,1-dist/14),2)*AT.on;
  AT.nextNote-=dt;if(AT.nextNote<=0&&(moving||AT.on>.35)){const[n,len]=AT_TUNE[AT.step%AT_TUNE.length];AT.step++;const dur=len*AT_BEAT;AT.nextNote=dur;
    if(n!=null){whistle(783.99*Math.pow(2,n/12),dur*.92,vol);
      /* a note floats up off him every so often */
      if(AT.step%2===0){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:AT_NOTE_TEX,transparent:true,depthWrite:false}));const side=new V3().randomDirection();side.addScaledVector(up,-side.dot(up)).normalize();
        s.position.copy(p).addScaledVector(up,ALIEN_H*1.05).addScaledVector(side,.18);s.scale.setScalar(.22);scene.add(s);AT.notes.push({s,t:0,up:up.clone(),side});}}}
  for(const N of AT.notes){N.t+=dt;N.s.position.addScaledVector(N.up,dt*.45).addScaledVector(N.side,dt*.12*Math.sin(N.t*5));N.s.material.opacity=Math.max(0,1-N.t/1.6);}
  for(let i=AT.notes.length-1;i>=0;i--)if(AT.notes[i].t>1.6){const N=AT.notes[i];N.s.removeFromParent();N.s.material.dispose();AT.notes.splice(i,1);}}
