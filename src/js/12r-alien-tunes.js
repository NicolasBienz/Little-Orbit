/* ---------- the alien helper's travelling tune: while he floats from place to place he bobs his head to the beat
   and whistles a little tune, with ♪ notes rising off him. You hear him louder the closer you are. When he stops,
   so does the music ---------- */
const AT={U:{uNod:{value:0},uAmp:{value:0},uIdle:{value:0}},prev:new V3(),beat:0,nextNote:0,step:0,notes:[],on:0};
const AT_BPM=112,AT_BEAT=60/AT_BPM;
/* the tune: [semitones above G5 (null = rest), length in beats]: a cheery 8-bar whistle */
const AT_TUNE=[[0,.5],[4,.5],[7,1],[4,.5],[5,.5],[7,1],[9,.5],[7,.5],[5,.5],[4,.5],[2,1],[null,1],
  [0,.5],[4,.5],[7,1],[12,1],[11,.5],[9,.5],[7,1],[5,.5],[4,.5],[2,.5],[4,.5],[0,1.5],[null,.5]];
/* head bob: the model's head (above the neck, about half way up) nods forward on each beat and tips side to side
   every other beat; it's done on the vertices, since the model is one piece */
function alienNodPatch(m){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,AT.U);sh.vertexShader='uniform float uNod,uAmp,uIdle;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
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
     float x=transformed.x;y=transformed.y-.5;transformed.x=x*cos(s)-y*sin(s);transformed.y=.5+x*sin(s)+y*cos(s);}`);};m.customProgramCacheKey=()=>'alien-nod-idle';return m;}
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
  AT.on=moving?Math.min(1,AT.on+dt*3):Math.max(0,AT.on-dt*2);AT.U.uAmp.value=AT.on;
  /* the antenna's glow rides on the nodding head (the same turn the shader gives the model) */
  {const tip=a.userData.tip;if(tip){if(!tip.userData.base)tip.userData.base=tip.position.clone();const b=tip.userData.base.clone().divideScalar(ALIEN_H),w=AT.on,
     an=w*.16*Math.abs(Math.sin(AT.beat*Math.PI)),sn=w*.07*Math.sin(AT.beat*Math.PI/2);let y=b.y-.5,z=b.z;b.y=.5+y*Math.cos(an)-z*Math.sin(an);b.z=y*Math.sin(an)+z*Math.cos(an);
     const x=b.x;y=b.y-.5;b.x=x*Math.cos(sn)-y*Math.sin(sn);b.y=.5+x*Math.sin(sn)+y*Math.cos(sn);tip.position.copy(b.multiplyScalar(ALIEN_H));}}
  if(AT.on<=0){AT.step=0;AT.nextNote=0;return;}
  AT.beat+=dt/AT_BEAT;AT.U.uNod.value=AT.beat;
  /* how loud: fades out by 14 m from the camera */
  const dist=camera.getWorldPosition(new V3()).distanceTo(p),vol=.07*Math.pow(Math.max(0,1-dist/14),2)*AT.on;
  AT.nextNote-=dt;if(AT.nextNote<=0&&moving){const[n,len]=AT_TUNE[AT.step%AT_TUNE.length];AT.step++;const dur=len*AT_BEAT;AT.nextNote=dur;
    if(n!=null){whistle(783.99*Math.pow(2,n/12),dur*.92,vol);
      /* a note floats up off him every so often */
      if(AT.step%2===0){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:AT_NOTE_TEX,transparent:true,depthWrite:false}));const side=new V3().randomDirection();side.addScaledVector(up,-side.dot(up)).normalize();
        s.position.copy(p).addScaledVector(up,ALIEN_H*1.05).addScaledVector(side,.18);s.scale.setScalar(.22);scene.add(s);AT.notes.push({s,t:0,up:up.clone(),side});}}}
  for(const N of AT.notes){N.t+=dt;N.s.position.addScaledVector(N.up,dt*.45).addScaledVector(N.side,dt*.12*Math.sin(N.t*5));N.s.material.opacity=Math.max(0,1-N.t/1.6);}
  for(let i=AT.notes.length-1;i>=0;i--)if(AT.notes[i].t>1.6){const N=AT.notes[i];N.s.removeFromParent();N.s.material.dispose();AT.notes.splice(i,1);}}
