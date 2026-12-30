/* ---------- The Maze: marks for what you hit, and the beam over the hall of the Red Monster (13zx-maze-marks) ----------
   MZHIT(m,{part,dmg,kill,weapon,p,block})  one place that hears of every hit of yours on a purple monster, a mini boss or a mimic. part 'head' = a red CRITICAL out of the head (drawn letters, 4 of them at most; a gun's burst keeps
            the same one jumping), any hit = a short white mark at the crosshair, a kill = a bigger red one. Hung on mzHitPart, MBS bosses and mimics here; whoever calls MZHIT itself inside those isn't counted twice.
   The beam: one mesh, one draw. A column of dark red energy over the hall, six arms winding round it, bubbles and lightning; its far end leans over the planet towards you, so it's in the sky wherever you are, and its foot is where he lives.
            Shape and boiling are in the vertex shader (uB foot, uAx the way it leans, uLn how far); alpha 0 with colour = light only (premultiplied). Beats twice like a heart. Fades from BEAM_FAR to BEAM_NEAR m from the middle of the hall. */
{
const V3=THREE.Vector3,V=()=>new V3(),NEAR=46,FAR=125,NOW=()=>performance.now()/1000,_a=V(),_b=V(),_c=V();
/* ---- the letters, drawn by hand ---- */
const LT=['M27 9C18 1 5 8 5 24C5 41 18 47 28 38','M40 45L39 6C60 1 64 22 41 25L61 45','M72 7L73 44','M82 9L111 6M97 8L95 45','M120 6L121 45','M154 10C144 1 131 9 131 25C131 41 145 47 155 38','M162 45L174 5L189 44M167 31L184 30','M198 5L198 43L219 41'];
const WORD=`<svg viewBox="-8 -8 240 68">${['#17101c 21','#fff4dc 14.5','#e2182c 8.6'].map(s=>{const[c,w]=s.split(' ');return`<g stroke="${c}" stroke-width="${w}">${LT.map((d,i)=>`<path d="${d}" transform="translate(0 ${[3,-2,2,-3,1,-2,3,-1][i]}) rotate(${[-5,3,-3,4,-4,3,-3,5][i]} ${15+i*28} 25)"/>`).join('')}</g>`}).join('')}<path d="M17 13C12 15 10 20 10 24M102 11l7-1M175 13l-3 9" stroke="#ff9a8a" stroke-width="2.6"/></svg>`;
const WS=[];let mk=null,mkT=0,mkK=0,sT=0,busy=0;
const word=(m,p)=>{const n=NOW();let w=WS.find(w=>w.on&&w.m===m&&n-w.t0<.5);if(w){w.k=1;w.t=Math.min(w.t,.16);w.p.copy(p);return;}w=WS.find(w=>!w.on);if(!w){if(WS.length>=4)w=WS.reduce((a,b)=>a.t>b.t?a:b);else{w={e:document.createElement('div'),p:V()};w.e.className='mzCr';w.e.setAttribute('aria-hidden','true');w.e.innerHTML=WORD;document.body.appendChild(w.e);WS.push(w);}}
 Object.assign(w,{on:1,t:0,t0:n,m,k:0,a:(Math.random()<.5?-1:1)*(5+Math.random()*5)});w.p.copy(p);};
const words=dt=>{for(const w of WS){if(!w.on)continue;w.t+=dt;w.k*=Math.exp(-14*dt);if(w.t>.8||!fp){w.on=0;w.e.style.display='none';continue;}_a.copy(w.p).addScaledVector(_b.copy(w.p).normalize(),.55+.7*(1-Math.exp(-w.t*5))).project(camera);if(_a.z>1||Math.abs(_a.x)>1.15){w.e.style.display='none';continue;}
  const t=w.t,k=(t<.09?t/.09*1.35:1+.35*Math.exp(-(t-.09)*13)*Math.cos((t-.09)*34))+w.k*.22,far=Math.max(.55,Math.min(1.1,7/Math.max(3,_c.copy(w.p).distanceTo(camera.position)))),y=Math.max(70,(1-_a.y)/2*innerHeight);w.e.style.display='block';w.e.style.opacity=t>.58?Math.max(0,1-(t-.58)/.22).toFixed(2):'1';
  w.e.style.transform=`translate(${((_a.x+1)/2*innerWidth).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(w.a+9*Math.exp(-t*6)*Math.sin(t*38)).toFixed(1)}deg) scale(${(k*far).toFixed(3)})`;}};
/* ---- the mark at the crosshair ---- */
const mark=(kill,crit)=>{const n=NOW();if(!kill&&(n-mkT<.05||mkK&&n-mkT<.3))return;mkT=n;mkK=kill;if(!mk){mk=document.createElement('div');mk.id='mzMk';mk.setAttribute('aria-hidden','true');mk.innerHTML='<svg viewBox="-24 -24 48 48">'+[['#17101c',1],['',0]].map(([c,o])=>`<g class="${o?'o':'i'}"><path d="M8 7L17 16.5M-8 7L-17 16.5M8-7L17-16.5M-8-7L-17-16.5"/></g>`).join('')+'</svg>';document.body.appendChild(mk);}
 mk.className='';void mk.offsetWidth;mk.className='on'+(kill?' kill':crit?' crit':'');};
const snd=(n,o)=>{if(typeof sample==='function')busIn('foe',()=>sample(n,o));};
/* the name is declared in 13h1 (empty, for a maze without marks): this gives it its work */MZHIT=window.MZHIT=function(m,o={}){if(o.own===false)return;busy++;if(o.block)return;const n=NOW(),hd=o.part==='head',p=o.p||o.at||(m&&m.p?_c.copy(m.p).setLength(R+1.2):null);
 if(hd&&p)word(m,p);mark(!!o.kill,hd);
 if(o.kill){snd('gc-snap',{rate:.72,g:.5});snd('data-number-land',{rate:.9,g:.35,at:.03});}else if(hd&&n-sT>.09){sT=n;snd('ck-crack',{rate:.78+Math.random()*.16,g:.5});snd('impact-heavy-soft',{rate:1.3,g:.28});}};
/* the common mark of the guns and the War Zone (13f1): here it would be a second one on top */
{const w0=window.wzMark;if(w0)window.wzMark=k=>{if(state&&state.maze&&k!=='block'&&NOW()-mkT<.06)return;w0(k);};}
/* ---- where hits are known ---- */
const mine=o=>o&&!o.raw&&!o.trap;
{const h0=mzHitPart;mzHitPart=function(E,i,o){if(E.dead||!mine(o))return h0(E,i,o);const b=busy,hd=MZP[i].id==='head',p=hd?mzPartPos(E,i).clone():null;E.mkL=NOW();E.mkI=1;let r;try{r=h0(E,i,o);}finally{E.mkI=0;}if(busy===b)MZHIT(E,{part:MZP[i].id,dmg:o.dmg,kill:E.dead,weapon:o.melee||o.k,p});return r;};
 /* dead of what you did a moment ago (fire, falling off the wall) */const d0=mzDie;mzDie=function(E){const w=!E.dead;d0(E);if(w&&E.dead&&!E.mkI&&NOW()-(E.mkL||-9)<4)MZHIT(E,{part:'',kill:true});};}
if(typeof MBS!=='undefined'&&MBS.make){const M0=MBS.make,wrap=B=>{if(!B||B.mkW||!B.hit)return B;B.mkW=1;const f=B.hit;B.hit=function(o,k,b){const g=busy,bn=typeof b==='string'?b:'',p=bn==='Head'?this.bone('Head',[0,.5,.2]).clone():null,h0=this.hp,r=f.call(this,o,k,b);if(r&&busy===g&&mine(o))MZHIT(this,{part:bn==='Head'?'head':bn||(r.crit&&!bn?'head':''),dmg:h0-this.hp,kill:h0>0&&this.hp<=0,weapon:o.melee||o.k,block:r.block,p:p||(this.wp?this.wp(0,1,.2).clone():null)});return r;};return B;};
 MBS.make=(...a)=>wrap(M0(...a));const m0=MBS.mimic;if(m0)MBS.mimic=(...a)=>wrap(m0(...a));}
/* ================= the beam ================= */
const BM_={m:null,k:0,ax:V(),on:0};window.MZBEAM=BM_;
const shape=()=>{const P=[],K=[],I=[];/* position = (along 0..1, round 0..1, which), k = kind: 0 the column, 1 an arm, 2 lightning, 3 the light round it */
 const strip=(kind,id,nu,nv)=>{const b=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(i/nu,j/nv,id);K.push(kind);}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,c=a+nv+1;I.push(a,c,a+1,a+1,c,c+1);}};
 strip(3,0,40,2);strip(0,0,90,20);for(let i=0;i<6;i++)strip(1,i,70,6);for(let i=0;i<4;i++)strip(2,i,60,1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('kd',new THREE.Float32BufferAttribute(K,1));g.setIndex(I);return g;};
const NO=`float h3(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const VS=`attribute float kd;uniform vec3 uB,uAx;uniform float uT,uLn,uR,uBt;varying vec3 vP;varying float vK,vU,vF,vV;`+NO+`
vec3 path(float u){float a=uLn*pow(u,1.25),h=-1.5+185.*(1.-pow(1.-u,1.6));return(uB*cos(a)+uAx*sin(a))*(uR+h);}
void main(){float u=position.x,v=position.y,id=position.z;vec3 c=path(u),t=normalize(path(u+.012)-path(max(0.,u-.012))),e=normalize(cross(t,normalize(cross(uB,uAx)))),f=cross(t,e),q;
 float w=12.5*(1.+.5*exp(-u*22.))*(1.-.35*u)*(1.-.75*smoothstep(.62,1.,u))*(1.+.13*uBt*sin(u*9.-uT*3.)+.10*uBt);vK=kd;vU=u;vV=v;float a=v*6.28318;
 if(kd<.5){vec3 d=e*cos(a)+f*sin(a);float n=n3(vec3(cos(a)*1.7,sin(a)*1.7,u*26.-uT*1.9)),b=n3(vec3(cos(a)*3.6,sin(a)*3.6,u*58.-uT*3.4));q=c+d*w*(.50+.62*n+.55*smoothstep(.55,.85,b))*smoothstep(1.,.93,u);vF=abs(dot(d,normalize(cameraPosition-q)));vP=vec3(cos(a)*1.9,sin(a)*1.9,u*27.-uT*2.4);}
 else if(kd<1.5){float s=id*1.047,g=s+u*(9.+id*.7)-uT*(.55+.07*id),r=12.5*(.95+.28*sin(u*11.+id*2.1-uT*1.3)+3.4*smoothstep(.55,1.,u)*smoothstep(.55,1.,u)*(1.+.3*sin(id*4.+uT*.7)));vec3 d=e*cos(g)+f*sin(g),sd=normalize(cross(t,d));float lw=5.2*smoothstep(0.,.05,u)*sqrt(smoothstep(1.,.45,u))*(.65+.5*n3(vec3(u*24.-uT*2.4,id,0.)));q=c+d*(r+cos(a)*lw)+sd*sin(a)*lw;vF=abs(dot(normalize(d*cos(a)+sd*sin(a)),normalize(cameraPosition-q)));vP=vec3(a,id*3.,u*30.-uT*2.6);}
 else if(kd<2.5){float tk=floor(uT*9.+id*2.7),st=u*60.,j=h3(vec3(floor(st+.01),id,tk)),g=j*2.6+id*1.57+u*7.;vec3 d=e*cos(g)+f*sin(g),k=c+d*w*(1.1+.9*h3(vec3(floor(st+.01),tk,id)));vec3 s=normalize(cross(t,normalize(cameraPosition-k)));float on=step(.45,h3(vec3(id,tk,3.)))*smoothstep(.16,.0,abs(u-.1-.62*h3(vec3(tk,id,7.))));q=k+s*(v-.5)*1.5*on;vF=on;vP=vec3(0.);}
 else{vec3 s=normalize(cross(t,normalize(cameraPosition-c)));q=c+s*(v-.5)*w*7.;vF=1.-abs(v-.5)*2.;vP=vec3(v*3.,u*9.-uT*.5,0.);}
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const FS=`uniform float uK,uBt,uT;varying vec3 vP;varying float vK,vU,vF,vV;`+NO+`
void main(){float end=smoothstep(1.,.80,vU);vec3 c;float a;
 if(vK<.5){float n=n3(vP)*.65+n3(vP*2.3+4.)*.35,e=1.-vF;n+=e*.24-.05*uBt;c=n<.40?vec3(.07,.0,.012):n<.56?vec3(.20,.002,.016):n<.70?vec3(.46,.01,.02):n<.78?vec3(.86,.05,.03):vec3(1.4,.34,.13);a=.95*end;}
 else if(vK<1.5){float n=n3(vP)+(.5-vF)*.35;c=n<.36?vec3(.13,.0,.014):n<.62?vec3(.42,.008,.02):n<.78?vec3(.80,.04,.03):vec3(1.3,.26,.1);a=.92*end;}
 else if(vK<2.5){if(vF<.02)discard;c=vec3(1.9,.62,.42)*vF;a=.5*vF;}
 else{float g=vF*vF*(3.-2.*vF);g*=g*(.7+.6*n3(vP));c=vec3(.62,.03,.03)*g*(.55+.35*uBt)*smoothstep(1.,.3,vU);a=.34*g*smoothstep(1.,.4,vU);}
 float hole=n3(vP*1.4+9.)*.8+.2;if(vK<1.5)a*=smoothstep(hole-.12,hole+.12,uK*1.25);else a*=uK;c*=vK<1.5?a:uK;if(max(a,c.r)<.004)discard;gl_FragColor=vec4(c,a);}`;
const build=()=>{const m=new THREE.Mesh(shape(),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uB:{value:V()},uAx:{value:V()},uT:{value:0},uLn:{value:0},uR:{value:100},uBt:{value:0},uK:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;m.castShadow=false;m.renderOrder=6;m.name='mzBeam';return m;};
const beam=dt=>{const st=state&&state.maze?state:null,on=st&&st.mzBoss&&fp&&!(typeof MZRD!=='undefined'&&MZRD.on)&&!(BOSS&&BOSS.st===st&&(BOSS.dead||BOSS.done));let m=BM_.m;
 if(!on){if(m&&m.visible){BM_.k-=dt*.6;if(!st||BM_.k<=0||MZRD.on){m.visible=false;BM_.k=0;}else m.material.uniforms.uK.value=BM_.k;}if(!st&&m){scene.remove(m);m.geometry.dispose();m.material.dispose();BM_.m=null;}return;}
 _a.set(...st.mzBoss).normalize();_b.copy(fp.p).normalize();const th=_a.angleTo(_b),d=th*R,want=Math.max(0,Math.min(1,(d-NEAR)/(FAR-NEAR)));BM_.k+=(want-BM_.k)*(1-Math.exp(-1.6*dt));if(want===0&&BM_.k<.02)BM_.k=0;
 if(!m){m=BM_.m=build();scene.add(m);BM_.k=want;BM_.ax.set(0,0,0);}m.visible=BM_.k>.004;if(!m.visible)return;const U=m.material.uniforms;/* the way it leans: towards you, turning slowly */_c.copy(_b).addScaledVector(_a,-_b.dot(_a));if(_c.lengthSq()>1e-4){_c.normalize();if(BM_.ax.lengthSq()<.5)BM_.ax.copy(_c);BM_.ax.lerp(_c,1-Math.exp(-2*dt));BM_.ax.addScaledVector(_a,-BM_.ax.dot(_a));if(BM_.ax.lengthSq()<1e-3)BM_.ax.copy(_c);BM_.ax.normalize();}
 U.uB.value.copy(_a);U.uAx.value.copy(BM_.ax);U.uR.value=R;U.uLn.value=Math.max(0,th-.42)*1.02;U.uT.value=(U.uT.value+dt)%600;const q=(U.uT.value/1.25)%1,b=x=>Math.exp(-Math.pow((q-x)/.055,2));U.uBt.value=b(.12)+.65*b(.32);U.uK.value=BM_.k;};
{const t0=mazeTick;mazeTick=dt=>{t0(dt);words(dt);if(state&&state.maze||BM_.m)beam(dt);};}
}
