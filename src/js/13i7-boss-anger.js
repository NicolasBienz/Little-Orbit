/* ---------- the Red Monster's anger: how it shows ----------
   The user's wish: every eye he loses makes him angrier. How angry he is: beAnger() (13i4): BOSS.anger 0..1 from the fight (13i3), else his shut eyes / 7. SAN.a follows it smoothly.
   0: as he always was. From the first eye: his skin goes a deeper, hotter red and veins swell on it, more and thicker each time, beating like a pulse; steam puffs out at both sides of his head; he grinds his teeth
   between roars; spit flies further when he roars. From about half: heat ribbons over his head, the clouds under him turn into a dark thundercloud with little flashes and bolts; his hands tremble. The lids that slant are 13i4's.
   His shape and his own colours stay the user's: everything is painted over the pictures in the shader, and at 0 nothing is changed. All meshes are made with his hall. sanTick runs from bossTick. */
var SAN={a:0,U:{uAng:{value:0},uAt:{value:0},uGr:{value:0}},st:[],stT:[1,1.6],gr:0,grT:2,fl:0,flT:3,b:[],sp:0};
const SAN_N=44,SAN_GLSL=`uniform float uAng,uAt;varying vec3 vAp;
float sH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float sN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sH(i),sH(i+vec3(1.,0.,0.)),f.x),mix(sH(i+vec3(0.,1.,0.)),sH(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(sH(i+vec3(0.,0.,1.)),sH(i+vec3(1.,0.,1.)),f.x),mix(sH(i+vec3(0.,1.,1.)),sH(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
/* a vein: the line where a slow, bent noise crosses its middle; x how much of a vein, thicker with the pulse */
float sV(vec3 p,float w){vec3 q=p*24.+3.0*vec3(sN(p*21.),sN(p*21.+7.),sN(p*21.+19.));float a=abs(sN(q)-.5),b=abs(sN(q*2.1+5.)-.5);return max(1.-smoothstep(w*.45,w,a),.85*(1.-smoothstep(w*.35,w*.8,b)));}
`,SAN_FS=`{float sk=smoothstep(.06,.22,diffuseColor.r-1.6*max(diffuseColor.g,diffuseColor.b))*step(.001,uAng);
  if(sk>.001){float pu=pow(.5+.5*sin(uAt*(5.+5.*uAng)-vAp.y*22.),3.),w=(.020+.042*uAng)*(1.+.40*pu),m=smoothstep(.98-1.05*uAng,1.18-.90*uAng,.25+sN(vAp*9.+3.))*smoothstep(0.,.12,uAng);
    float v=sV(vAp,w)*m,hi=clamp(v-sV(vAp+vec3(.0006,-.0014,-.0003),w)*m,-1.,1.);
    /* a deeper, hotter red; the veins darker with a lit upper edge */vec3 c=diffuseColor.rgb*mix(vec3(1.),vec3(.74,.34,.42),uAng*sk);c=mix(c,vec3(.060,.0,.022),sk*v*(.70+.28*uAng));c+=sk*max(0.,hi)*vec3(.22,.03,.025)*(.5+.5*uAng);diffuseColor.rgb=c;
    sanE=sk*(vec3(.20,.008,.0)*uAng*uAng*(.55+.45*pu)*(1.-v)+vec3(.06,.0,.012)*v*pu*uAng);}}
`;
function sanSkin(m,jaw){if(!m||m.userData.san)return;m.userData.san=1;const f0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(sh,r)=>{f0.call(m,sh,r);Object.assign(sh.uniforms,SAN.U);
    sh.vertexShader='varying vec3 vAp;uniform float uGr;\n'+sh.vertexShader.replace('#include <project_vertex>',(jaw?'transformed.x+=uGr*aJaw;':'')+'vAp=position;\n#include <project_vertex>');
    sh.fragmentShader=SAN_GLSL+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 sanE=vec3(0.);\n'+SAN_FS).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sanE;');};m.customProgramCacheKey=()=>'san'+k0;m.needsUpdate=true;}
const _sna=new THREE.Vector3(),_snb=new THREE.Vector3(),_snq=new THREE.Quaternion(),_sns=new THREE.Vector3(),_snm=new THREE.Matrix4(),_snc=new THREE.Color(),SAN_C=['#c72a1d','#8f0c12','#4a0c08','#5e0a04','#f3eef8','#4b4260'].map(c=>new THREE.Color(c));
/* a place on his head (model units) in his frame */
const sanAt=(x,y,z,o)=>{const h=BOSS.tpl.hc;return o.set(x-h.x,y-h.y,z-h.z).multiplyScalar(BOSS_S).applyMatrix4(BOSS.piv.matrix);};
function sanMake(){const B=BOSS,S=SAN,g=B.g;S.a=S.sp=0;S.st=[];S.b=[];S.gr=S.fl=0;
  B.hm.children.forEach(o=>{if(o.geometry===B.tpl.head){sanSkin(o.material,true);const k=o.children[0];if(k&&k.material.uniforms&&!k.material.userData.san){const m=k.material;m.userData.san=1;m.uniforms.uGr=S.U.uGr;m.vertexShader='uniform float uGr;\n'+m.vertexShader.replace('p=bossJaw(p,uJaw*aJaw);','p=bossJaw(p,uJaw*aJaw);p.x+=uGr*aJaw;');m.needsUpdate=true;}}
    else if(o.geometry===B.tpl.teeth)S.teeth=o;else if(o.geometry===B.tpl.arcs)S.arcs=o.material;});
  S.hand=null;g.traverse(o=>{if(!S.hand&&o.isInstancedMesh&&o.material.isMeshToonMaterial&&o.material.customProgramCacheKey()==='bosshands')S.hand=o.material;});
  const CM=bossCloudMats();S.cl=CM.body;
  /* steam */const im=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.userData.noShadow=1;g.add(m);return m;};
  const sm=S.sm||(S.sm=new THREE.MeshToonMaterial({color:0xffffff,emissive:0x3a3438,gradientMap:toonGrad}));S.im=CM.geos.slice(0,2).map(q=>{const k=im(q,CM.ink,SAN_N/2),b=im(q,sm,SAN_N/2);k.userData.ink=1;return{b,k};});
  /* heat: wavy ribbons that climb and thin out */const hp=new THREE.PlaneGeometry(1,1,2,22);S.hm=S.hm||new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uK:{value:0},uT:{value:0}},
    vertexShader:'attribute float aI;uniform float uT;varying vec2 vU;varying float vI;void main(){vU=uv;vI=aI;float y=uv.y;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,y,0.,1.);float w=sin(y*9.-uT*5.+aI*2.1)*.34*(.25+y)+sin(y*17.-uT*8.+aI)*.10;c.x+=w+(uv.x-.5)*(.62-.42*y);gl_Position=projectionMatrix*c;}',
    fragmentShader:'uniform float uK,uT;varying vec2 vU;varying float vI;void main(){float e=1.-abs(vU.x*2.-1.),a=smoothstep(0.,.18,vU.y)*smoothstep(1.,.45,vU.y)*smoothstep(0.,.35,e)*(.55+.45*sin(uT*2.3+vI*1.7));gl_FragColor=vec4(mix(vec3(1.,.42,.10),vec3(1.,.80,.42),vU.y)*(.8+.3*e),a*uK*.62);}'});
  hp.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array([...Array(9).keys()]),1));S.heat=new THREE.InstancedMesh(hp,S.hm,9);S.heat.frustumCulled=false;S.heat.visible=false;S.heat.userData.noShadow=1;g.add(S.heat);
  /* bolts: a cartoon zigzag, yellow with ink */const P=[[-.10,.5],[.16,.5],[.02,.12],[.17,.12],[-.10,-.5],[-.02,-.04],[-.17,-.04]],shp=s=>{const q=new THREE.Shape();P.forEach(([x,y],i)=>i?q.lineTo(x*s+(s>1?(x>0?.03:-.03):0),y*s):q.moveTo(x*s+(s>1?(x>0?.03:-.03):0),y*s));return new THREE.ShapeGeometry(q);};
  S.bg=S.bg||[shp(1.16),shp(1)];S.bm=S.bm||[new THREE.MeshBasicMaterial({color:0x1a1424,side:THREE.DoubleSide}),new THREE.MeshBasicMaterial({color:0xffe45c,side:THREE.DoubleSide})];
  S.b=[0,1,2].map(()=>{const o=new THREE.Group();[0,1].forEach(i=>{const m=new THREE.Mesh(S.bg[i],S.bm[i]);m.position.z=i*.03;m.frustumCulled=false;m.userData.noShadow=1;o.add(m);});o.visible=false;o.userData.t=9;g.add(o);return o;});}
function sanPuff(side,k){const L=SAN.st;if(L.length>=SAN_N)L.shift();const s=side?1:-1;sanAt(side?.126:-.102,.402,-.105,_sna);L.push({p:_sna.clone().add(_snb.randomDirection().multiplyScalar(.18)),v:new THREE.Vector3(s*(5.5+3*k+Math.random()*2),1.6+Math.random()*1.2,(Math.random()-.5)*1.6),t:0,d:.75+.35*Math.random()+.3*k,s:.55+.5*k+.25*Math.random(),y:Math.random()*6.28,c:L.n=((L.n||0)+1)%2});}
/* the light in his hall: the angrier he is, the lower and redder the day over it, as under a thundercloud; only while you're in there, and never so dark that a golden hand is hard to see */
{const l0=lightTick;lightTick=function(dt){l0(dt);const S=SAN,on=BOSS.live&&!BOSS.gone&&S.a>.01&&typeof bossInRoom==='function'&&fp&&bossInRoom()?bossSm(.05,1,S.a):0;S.lt=(S.lt||0)+(on-(S.lt||0))*Math.min(1,dt*1.5);const k=S.lt;if(k<.004)return;
  sun.color.lerp(_snc.set(0xff8a52),.62*k);const q=k*(.35+.65*(LIT.dayK??1));/* by night it's dark enough already */sun.intensity*=1-.38*q;LIT.hemi.color.lerp(_snc.set(0xc0566a),.60*k);LIT.hemi.intensity*=1-.22*q;amb.intensity*=1-.25*q;scene.background.lerp(_snc.set(0x5b2230),.80*k);if(S.fl>.02)scene.background.lerp(_snc.set(0xd9c8ff),.22*S.fl*k);};}
function sanTick(dt){const S=SAN,B=BOSS,U=S.U;if(!B.g||!S.im)return;const dead=!!B.dead,want=dead?0:beAnger(),awake=!dead&&B.mode!=='sleep';S.a+=(want-S.a)*Math.min(1,dt*(want>S.a?2.4:1.2));if(S.a<.002&&!want)S.a=0;const a=S.a,t=B.t;
  U.uAng.value=a;U.uAt.value=t;const roar=B.roar?bossSm(0,.25,B.roar.t)*(1-bossSm(B.roar.d-.45,B.roar.d,B.roar.t)):0,k=p=>hearK(_snb.copy(p).applyMatrix4(B.g.matrixWorld),46);
  /* colours: hands, clouds */
  if(S.hand){S.hand.color.copy(SAN_C[0]).lerp(SAN_C[1],a*.9);S.hand.emissive.copy(SAN_C[2]).lerp(SAN_C[3],a);}if(S.arcs)S.arcs.color.copy(SAN_C[0]).lerp(SAN_C[1],a*.9);
  const dk=Math.min(1,Math.max(0,(a-.1)/.8));S.cl.color.copy(SAN_C[4]).lerp(SAN_C[5],dk);S.fl=Math.max(0,S.fl-dt*5.5);S.cl.emissive.setRGB(.42,.40,.85).multiplyScalar(.55*S.fl*(.6+.4*Math.sin(t*90))*dk);
  /* flashes and bolts out of the cloud */
  if(awake&&a>.3&&(S.flT-=dt)<0){S.flT=(4.6-3.6*a)*(.5+Math.random());S.fl=1;const n=a>.75?2:1;for(let i=0;i<n;i++){const o=S.b.find(b=>b.userData.t>.4);if(!o)break;const an=(Math.random()-.5)*3.6+(fp?Math.atan2(fp.p.dot(B.X),fp.p.dot(B.F)):0),y=1.6+Math.random()*5.2,r=12.9-.50*y;o.position.set(Math.sin(an)*r,y,Math.cos(an)*r);o.rotation.set(0,an,(Math.random()-.5)*.9);o.userData.t=0;o.userData.s=1.7+1.5*Math.random();}
    busIn('foe',()=>sample('wx-thunder'+(1+Math.floor(Math.random()*4)),{rate:1.5+Math.random()*.4,g:(.10+.12*a)*k(_sna.set(0,5,8)),dur:1.1}));}
  for(const o of S.b){const D=o.userData;D.t+=dt;const u=D.t/.26;o.visible=u<1&&!(D.t>.09&&D.t<.12);if(o.visible)o.scale.set(D.s*(1.15-.5*u),D.s*(.6+.6*Math.min(1,u*5)),1);}
  /* steam at the sides of his head: pairs of quick bursts, from the second eye on; both sides together with a roar */
  if(awake&&a>.1)for(const i of[0,1]){S.stT[i]-=dt*(1+2*roar);if(S.stT[i]<0){const n=S.stN=(S.stN||0)+1;S.stB=S.stB||[0,0];if(!S.stB[i]){S.stB[i]=2+Math.round(4*a);busIn('foe',()=>sample('lum-hiss',{rate:1.1+.3*Math.random(),g:(.20+.35*a)*k(_sna.set(i?6:-6,18,0)),dur:.35+.4*a}));}sanPuff(i,a);S.stT[i]=--S.stB[i]>0?.075:(3.4-2.5*a)*(.6+.8*Math.random());}}
  const cnt=[0,0];S.st=S.st.filter(p=>(p.t+=dt)<p.d);for(const p of S.st){const u=p.t/p.d;p.v.multiplyScalar(Math.exp(-dt*3.2));p.v.y+=dt*2.6;p.p.addScaledVector(p.v,dt);const s=p.s*(.35+1.15*Math.min(1,u*3.2))*(1-dvS(.55,1,u));_snm.compose(p.p,_snq.setFromAxisAngle(_snb.set(0,1,0),p.y+u*1.5),_sns.setScalar(Math.max(.001,s)));const c=p.c;if(cnt[c]<SAN_N/2){S.im[c].b.setMatrixAt(cnt[c],_snm);S.im[c].k.setMatrixAt(cnt[c],_snm);cnt[c]++;}}
  S.im.forEach((m,i)=>{for(const x of[m.b,m.k]){x.count=cnt[i];x.instanceMatrix.needsUpdate=true;}});
  /* heat */const hk=awake?dvS(.38,.95,a):0;S.heat.visible=hk>.01;if(hk>.01){S.hm.uniforms.uK.value=hk;S.hm.uniforms.uT.value=t;for(let i=0;i<9;i++){const q=(i+.5)/9*2-1;sanAt(.012+q*.105,.470-.055*Math.abs(q),-.10-.05*Math.cos(i*2.4),_sna);_snm.makeScale(1,3.6+1.3*Math.sin(i*1.9),1).setPosition(_sna);S.heat.setMatrixAt(i,_snm);}S.heat.instanceMatrix.needsUpdate=true;}
  /* grinding his teeth: the jaw shoved from side to side, shut tight, a crunch at each turn */
  if(awake&&a>.1&&!roar&&!B.grab){if(S.gr>0){S.gr-=dt;const w=t*(9+5*a),s=Math.sin(w),e=Math.min(1,S.gr*5);U.uGr.value=.0085*(.6+.4*a)*Math.sign(s)*Math.pow(Math.abs(s),.4)*e;B.jaw.value+=(-.085+.02*Math.abs(Math.cos(w))-B.jaw.value)*e;if(S.teeth)S.teeth.position.x=-U.uGr.value*.35;const n=Math.floor(w/Math.PI);if(n!==S.grN){S.grN=n;busIn('foe',()=>sample('foley-wood-slide',{rate:.42+.1*Math.random(),g:(.25+.3*a)*k(_sna.set(0,15,5)),dur:.28}));}}
    else if((S.grT-=dt)<0){S.gr=.8+.9*a;S.grT=(4.6-2.4*a)*(.7+.6*Math.random());}}else S.gr=0;
  if(S.gr<=0){U.uGr.value*=Math.exp(-dt*18);if(S.teeth)S.teeth.position.x=-U.uGr.value*.35;}
  /* a roar throws spit, more and further each time */
  if(roar>.4&&a>.05&&(S.sp+=dt*(6+34*a))>1){while(S.sp>1){S.sp--;sanAt(.008+(Math.random()-.5)*.085,.322-.03*Math.random(),-.045,_sna);beDropAdd(_sna,_snb.set((Math.random()-.5)*7,1.5+Math.random()*3.5,6+Math.random()*(4+9*a)),.05+.15*Math.pow(Math.random(),2)*(.5+a),BE_DC[Math.random()<.7?0:1],1.5);}}}
/* his hands tremble: only the picture of them, what you stand on stays put */
{const d0=bossHandsDraw;bossHandsDraw=function(){const a=SAN.a,H=BOSS.hands,k=a>.3&&!BOSS.dead?.012+.055*(a-.3)/.7:0;if(!k)return d0();const t=BOSS.t*47,O=[];for(const h of H){if(h.held)continue;const i=h.i,s=k*(.5+.25*h.z)*(.55+.45*Math.sin(BOSS.t*1.7+i*2.3));O.push([h,h.P.x,h.P.y,h.P.z]);h.P.x+=s*Math.sin(t+i*1.9);h.P.y+=s*.7*Math.sin(t*1.13+i*2.7);h.P.z+=s*Math.cos(t*.91+i*.7);}
    try{d0();}finally{for(const[h,x,y,z]of O)h.P.set(x,y,z);}};}
{const s0=bossSetup;bossSetup=function(st){s0(st);if(BOSS.live)try{sanMake();}catch(e){console.error('boss anger',e);}};}
{const t0=bossTick;bossTick=function(dt){t0(dt);if(BOSS.live&&BOSS.g&&!BOSS.gone)try{sanTick(Math.min(dt,.05));}catch(e){if(!SAN.err){SAN.err=1;console.error('anger',e);}}};}
