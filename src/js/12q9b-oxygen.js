/* ---------- oxygen ----------
   How long he can keep his head under water, wherever there's water to swim in: OX_LUNG (45) seconds on one breath (the user's rule), plus what's in the
   tanks and helmets he wears (oxTankCap, 13m8). Tank air goes first, then he holds his breath. It only runs while his head is under (oxUnder) and nothing
   has stopped the game (oxPause); in the air everything is full again in OX_FILL seconds. OX.free = seconds he can still breathe under water: in a column of
   air bubbles, in the tent (13m8c), with a snorkel's end above the surface (13m8). At nothing left he loses OX_DMG health a second through hurt() (12q7).
   Nothing is saved: you always start with your lungs full.
   Here too: the bar over the stamina bar (oxHud), the last ten seconds (heartbeat, dark edges, bubbles, puffed cheeks and a blue face: uPuff, uBlue in 12s,
   mouth 7), hands at his throat when there's none left, the gasp when he comes up; and the cartoon bubbles everything under water uses (oxBub).
   Other players' avatars: st.ox {puff, blue, mouth, choke}. T.ogC[0 right, 1 left] = {S,E,W,Q,k}: an arm somebody else wants, over everything (laNow) */
var OX_LUNG=45,OX_FILL=2.5,OX_LAST=10,OX_DMG=8;
var OX={l:OX_LUNG,t:0,cap:0,free:0,un:false,held:0,dry:0,bub:0,br:0,gasp:0,puff:0,blue:0,choke:0,sec:0,hud:0,on:false,full:0,face:null};
/* what gear adds (13m8 replaces these): seconds of air it holds; whether he can breathe where he is; how he breathes: 'lungs', 'tank' (bubbles), 'reb' (none) */
const oxCl=(x,a,b)=>x<a?a:x>b?b:x;
function oxTankCap(){return 0;}
function oxBreathe(){return false;}
function oxMode(){return OX.t>0?'tank':'lungs';}
/* nothing left: true = something else saves him (the lift vest, 13m8) */
function oxEmpty(){return false;}
function oxLeft(){return OX.l+OX.t;}
function oxAll(){return OX_LUNG+OX.cap;}
function oxAdd(s){/* more air from a bottle: first into his lungs, then the tank; what's over is his too, till it's used */const a=Math.min(s,OX_LUNG-OX.l);OX.l+=a;OX.t+=s-a;OX.hud=0;}
function oxFull(){OX.cap=oxTankCap();OX.l=OX_LUNG;OX.t=OX.cap;OX.dry=0;OX.held=0;OX.free=0;OX.hud=0;}
/* the water's height over the ground's zero, here (the same sum as in updateCamera) */
function oxSurf(p){return(MW.on&&MW.inT)?mnSurf(p,fp.y):poolTop(p)??(waterDist(p)>.8||lvDry(p)?-1e4:-.35);}
function oxUnder(){if(!fp||fp.inRocket||fp.board||fp.y==null)return false;if(fp.swim)return!!fp.under;return(fp.lead||(ATL.on&&ATL.ride))&&fp.y<-1?oxSurf(fp.p)-(fp.y+1.6)>.08:false;}
/* times that don't count: menus and panels, scenes, being knocked out */
function oxPause(){return needBusy()||!!fp.dive||!!fp.hs||!!VIT.down||!!ZEN.k||mousePanel();}
/* his mouth, in the world */
const _oxV=new V3();
function oxMouth(out=new V3()){const T=TOON.av;if(fp.tp&&T&&T.head&&T.little)return out.set(-.032,.157,.30).applyMatrix4(T.head.matrixWorld);return out.copy(camera.position).addScaledVector(camera.getWorldDirection(_oxV),.42).addScaledVector(fp.p,-.17);}
/* ---- every frame ---- */
function oxTick(dt){const O=OX;if(!profile||!state)return;if(!fp){if(O.l<OX_LUNG||O.t<O.cap||O.on)oxFull();O.un=false;if(O.on||O.puff||O.choke){O.puff=O.blue=O.choke=0;O.face=null;oxHud(dt);}return;}
  const cap=oxTankCap();if(!O.init){O.init=1;oxFull();}if(cap!==O.cap){if(cap<O.cap||O.t>cap)O.t=Math.min(O.t,cap);O.cap=cap;O.hud=0;}/* a tank put on under water is empty: they fill in the air */
  const un=oxUnder(),lost=O.l<OX_LUNG||O.t<O.cap;if(!un&&!lost&&!O.on&&!O.gasp&&O.puff<.004&&O.blue<.004&&O.choke<.004){O.un=false;O.face=null;return;}
  const stop=oxPause();if(O.free>0&&!stop)O.free=Math.max(0,O.free-dt);const air=!un||O.free>0||oxBreathe();
  if(air){if(lost){let r=oxAll()/OX_FILL*dt;const a=Math.min(r,OX_LUNG-O.l);O.l+=a;r-=a;if(O.t<O.cap)O.t=Math.min(O.cap,O.t+r);}
    if(O.un){/* the first breath: the emptier his lungs, the bigger the gasp */const k=O.held/OX_LUNG;if(k>.2)oxGasp(Math.min(1,k*1.15),un);O.held=0;}O.dry=0;}
  else if(!stop){let d=dt;const a=Math.min(d,O.t);O.t-=a;d-=a;const b=Math.min(d,O.l);O.l-=b;O.held=OX_LUNG-O.l;
    if(O.l<=0){O.dry+=dt;if(O.dry>=1){O.dry-=1;if(!oxEmpty()&&!VIT.down){try{sample('lum-gulp',{g:.55,rate:1.15+.2*Math.random()});}catch(e){}oxBub(oxMouth(),{n:9,sp:.10,s:.035});hurt(OX_DMG,{inv:.3});if(!fp)return;}}}}
  O.un=un&&!air;
  if(!stop){O.gasp=Math.max(0,O.gasp-dt);if(O.un)oxBreath(dt);}
  /* his face */const L=oxLeft(),last=O.un?oxCl((OX_LAST-L)/OX_LAST,0,1):0,md=O.un?oxMode():'',e=Math.min(1,dt*5),t=clock.elapsedTime;
  O.puff+=((md==='lungs'?.42+.10*Math.sin(t*1.9)+.5*last+.07*last*Math.sin(t*31):0)-O.puff)*e;O.blue+=((O.un&&md==='lungs'?oxCl((16-L)/16,0,1):0)-O.blue)*Math.min(1,dt*(O.un?3:1.6));O.choke+=((O.un&&L<=0?1:0)-O.choke)*Math.min(1,dt*7);
  O.face=O.puff>.004||O.blue>.004||O.choke>.004||O.gasp>0||md?{puff:Math.max(0,O.puff),blue:O.blue,choke:O.choke,mouth:O.gasp>0?5:O.choke>.5?5:md==='lungs'?7:null}:null;
  oxHud(dt,last,air,stop);}
{const h0=hpTick;hpTick=function(dt){h0(dt);oxTick(dt);};const w0=hpWake;hpWake=function(){w0();oxFull();};}
/* ---- breath ---- with a mouthpiece: a hiss in, a cloud of bubbles out, every four seconds; holding it, one bubble slips out now and then, and in the last ten seconds more and more of them */
function oxBreath(dt){const O=OX,md=oxMode(),L=oxLeft(),last=oxCl((OX_LAST-L)/OX_LAST,0,1);O.br-=dt;
  if(md==='tank'){if(O.br<=0){O.br=3.3+Math.random()*.9;O.out=1.25;try{sample('lum-hiss',{g:.10,rate:.8});}catch(e){}}if(O.out!=null){const w=O.out;O.out-=dt;if(w>0&&O.out<=0){try{sample('atl-breath-'+(1+Math.floor(Math.random()*3)),{g:.17,rate:.9+.25*Math.random()});}catch(e){}O.puffs=.7;}}
    if(O.puffs>0){O.puffs-=dt;O.bub-=dt;if(O.bub<=0){O.bub=.07;oxBub(oxVent(),{n:2,sp:.05,s:.034});}}}
  else if(md==='lungs'){O.bub-=dt;if(O.bub<=0&&L>0){O.bub=last>0?.75-.5*last+Math.random()*.2:2.6+Math.random()*2;oxBub(oxMouth(),{n:last>0?2+Math.round(last*3):1,sp:.03+.04*last,s:.022+.012*last});if(last>0)try{sample('pop-large-bubble',{g:.10+.10*last,rate:1.5+.5*Math.random()});}catch(e){}}
    /* his heart, once a second at first, twice at the end */
    if(last>0&&L>0){O.beat=(O.beat||0)-dt;if(O.beat<=0){O.beat=1-.45*last;try{sample('impact-medium-soft',{g:.35+.45*last,rate:.55});sample('impact-medium-soft',{at:.2,g:.22+.3*last,rate:.48});}catch(e){}O.thump=1;}}else O.beat=0;}}
/* where a tank's breath comes out (13m8 knows the mouthpiece better) */
/* the tank's cloud, twenty bubbles a breath: in first person at the edge of what you see, left and right in turn, or they hide what you look at */
function oxVent(){const p=oxMouth();if(!fp.tp)p.addScaledVector(_oxV.cross(fp.p).normalize(),OX.vs=OX.puffs>.65?-(OX.vs>0?.47:-.47):OX.vs||.47);return p;}
/* up for air: a real gasp (the breath drawn in at the start of the dragon's sneeze, back at its own speed) */
function oxGasp(k,well){OX.gasp=.35+.65*k;try{sample('drg-sneeze',{off:.4,dur:1.0,rate:1.9-.15*k,g:.5+1.1*k});if(well)sample('pop-large-bubble',{g:.5,rate:.8});}catch(e){}}
/* ---- the bar ---- lungs on the left, the tank on the right (as long as what each can hold), what's left of both in seconds */
function oxHudMake(){let el=$('oxB');if(el)return el;el=document.createElement('div');el.id='oxB';el.setAttribute('role','meter');el.setAttribute('aria-label','Oxygen');
  el.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#14112b" stroke-linecap="round"><circle cx="18" cy="21.500" r="14.800" fill="#46c8f0" stroke-width="3"/><path d="M8.400 24.500a10.200 10.200 0 0 0 14 6.300" stroke="#1f93cf" stroke-width="3.200" fill="none"/><path d="M8.800 18.200a10.200 10.200 0 0 1 7.400-6.300" stroke="#fff" stroke-width="3.600" fill="none"/><circle cx="21.600" cy="12.600" r="1.900" fill="#fff" stroke="none"/><circle cx="33" cy="7.600" r="5" fill="#a5ecff" stroke-width="2.600"/><circle cx="31.600" cy="6.300" r="1.200" fill="#fff" stroke="none"/></g></svg><div class="b"><i class="l"></i><i class="t"></i><u></u><span></span><svg class="tk" viewBox="0 0 12 18" aria-hidden="true"><path d="M4.200 1.600h3.600M6 1.600v2.600" stroke="#14112b" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="2" y="4.200" width="8" height="12.600" rx="3.600" fill="#fff2c4" stroke="#14112b" stroke-width="1.700"/><path d="M4.500 8v5" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/></svg></div>`;
  document.body.appendChild(el);const v=document.createElement('div');v.id='oxV';v.setAttribute('aria-hidden','true');document.body.appendChild(v);return el;}
function oxTime(s){s=Math.ceil(s-.02);return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:s+' s';}
function oxHud(dt,last=0,air=true,stop=false){const O=OX,L=oxLeft(),A=Math.max(oxAll(),L),full=L>=A-.05,show=!!fp&&(!full||O.un);O.full=full?O.full+dt:0;
  if(!show&&!O.on)return;const el=oxHudMake();if(!show){if(O.full>.7){O.on=false;el.classList.remove('on','low','out','pop');$('oxV').style.opacity=0;}else el.classList.add('pop');}else if(!O.on){O.on=true;O.hud=0;el.classList.add('on');}
  if(show)el.classList.remove('pop');O.hud-=dt;if(O.hud<=0||O.sec!==Math.ceil(L)){O.hud=.1;O.sec=Math.ceil(L);const b=el.querySelector('.b'),tk=A-OX_LUNG;b.style.width=Math.round(Math.min(360,184+tk*.62))+'px';b.style.setProperty('--c',100*OX_LUNG/A+'%');b.children[0].style.width=100*O.l/A+'%';b.children[1].style.width=100*O.t/A+'%';b.children[3].textContent=oxTime(L);
    el.classList.toggle('two',tk>0);el.classList.toggle('low',O.un&&L<=Math.max(OX_LAST,ATL.on&&fp&&!fp.inRocket?3-fp.y/2:0)&&L>0/* on Atlantis red as soon as the way up (2 m a second) gets longer than the air */);el.classList.toggle('out',O.un&&L<=0);el.classList.toggle('fill',air&&!full);el.setAttribute('aria-valuenow',Math.ceil(L));el.setAttribute('aria-valuemax',A);el.setAttribute('aria-valuetext',oxTime(L));}
  if(O.thump>0)O.thump=Math.max(0,O.thump-dt*2.2);const v=$('oxV'),q=O.un&&!stop?Math.min(1,last*.62+.30*(O.thump||0)*last+(L<=0?.38:0)):0;O.vq=(O.vq||0)+(q-(O.vq||0))*Math.min(1,dt*8);v.style.opacity=O.vq<.004?0:O.vq.toFixed(3);}
/* ---- his face and hands ---- */
{const n0=laNow;laNow=function(T,i){const o=n0(T,i),a=T.ogC&&T.ogC[i];if(a&&a.k>0){for(const n of['S','E','W'])o[n].lerp(a[n],a.k);o.Q.slerp(a.Q,a.k);}return o;};}
/* put one of his hands at W (his own space, heights), k = how much of it */
function ogHand(T,i,k,W,pole,palm,Q,dir){const C=T.ogC||(T.ogC=[null,null]),a=C[i]||(C[i]=Object.assign(laNew(),{k:0}));a.k=k;if(k<=0)return a;const s=i?1:-1,m=v=>v.clone().multiply(new V3(s,1,1));a.S.copy(lwMir(LWA.S,!i));laReach(a,i,W,m(pole),palm?m(palm):null,Q||null,dir?m(dir):null);return a;}
function ogFree(T){if(T.ogC)for(const a of T.ogC)if(a)a.k=0;}
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);const X=st.ox!==undefined?st.ox:T===TOON.av?OX.face:null,U=T.U;U.uPuff.value=X?X.puff:0;U.uBlue.value=X?X.blue:0;
  const mo=X?X.mouth:null;if(mo!=null){if(T.oxM==null)T.oxM=U.uMouth.value;U.uMouth.value=mo;}else if(T.oxM!=null){U.uMouth.value=T.oxM;T.oxM=null;}
  const c=X?X.choke:0;if(c>.01){/* none left: upright, thrashing, both hands at his throat */const t=T.t;T.oxCh=1;T.mov.rotation.x*=1-.72*c;T.mov.rotation.z+=.11*Math.sin(t*21)*c;U.uKick.value+=(.4+.35*Math.sin(t*14)-U.uKick.value)*c;U.uFlut.value+=(.55*Math.sin(t*16)-U.uFlut.value)*c;U.uYaw.value+=.24*Math.sin(t*18)*c;U.uPit.value+=(.5-U.uPit.value)*c;dvHead(T);
    for(let i=0;i<2;i++){const s=i?1:-1;ogHand(T,i,c,new V3(LITTLE_X0+s*(.082+.006*Math.sin(t*27)),.578+.008*Math.sin(t*22+i),.075),new V3(1,-.55,.05),new V3(-.9,.1,-.35),null,new V3(-.35,.75,.25));}}
  else if(T.oxCh){T.oxCh=0;ogFree(T);}};}
/* ---------- bubbles ----------
   Cartoon ones: an ink rim, a white crescent and a glint, drawn as discs that face you. All their motion is worked out on the graphics card from when and where
   each was let go, so they cost nothing while they rise. oxBub(where, {n how many, sp how far apart, s size, up how fast, life, side how far they weave, v a push})
   lets some go; they burst at the surface. A column that never ends (13m8c): oxbMat(true), iP.w = where in its life each one starts */
var OXB={m:null,N:260,i:0,till:0,t:0,U:{uT:{value:0},uC:{value:new THREE.Color(.10,.40,.50)},uL:{value:1}}};
const OXB_VS=`attribute vec4 iP,iU,iS;attribute vec3 iV;uniform float uT;varying vec2 vQ;varying float vA,vS;
void main(){
#ifdef LOOP
 float a=fract(uT/iS.x+iP.w);
#else
 float a=(uT-iP.w)/iS.x;
#endif
 vQ=position.xy;vS=iS.w;vA=1.;if(a<0.||a>=1.||iU.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float t=a*iS.x,pop=smoothstep(.955,1.,a);vec3 e=normalize(cross(iU.xyz,vec3(.31,.2,.93))),f=cross(iU.xyz,e);
 vec3 c=iP.xyz+iU.xyz*(iS.y*(t-.22*(1.-exp(-t*4.))))+iV*(1.-exp(-t*3.2))/3.2;float w=iS.z*smoothstep(0.,.5,t);
 c+=e*sin(t*3.1+iS.w*41.)*w+f*cos(t*2.6+iS.w*23.)*w;
 float s=iU.w*(smoothstep(0.,.16,t)*(1.+.35*exp(-t*9.)*sin(t*30.)))*(1.+.30*a)*(1.+.75*pop),q=.13*sin(t*(9.-4.*iS.w)+iS.w*50.)*exp(-t*.25)+.04*sin(t*6.);
 vec4 v=modelViewMatrix*vec4(c,1.);vec3 uv=normalMatrix*iU.xyz;vec2 g=normalize(uv.xy+vec2(1e-4,0.));vec2 p=position.xy*s;
 /* squashed along the way it rises */float k=dot(p,g);p+=g*k*q;vec2 h=vec2(-g.y,g.x);p-=h*dot(p,h)*q;v.xy+=p;vA=1.-pop;gl_Position=projectionMatrix*v;}`;
const OXB_FS=`uniform vec3 uC;uniform float uL;varying vec2 vQ;varying float vA,vS;
void main(){float r=length(vQ);if(r>1.||vA<=.02)discard;float w=fwidth(r)*1.1,k=smoothstep(.34,.10,w);/* far off: no rim, no glints, just a pale dot */
 float ink=smoothstep(.885-w,.885+w*.4,r)*k,rim=smoothstep(.30,.92,r),L=.28+.72*uL;
 vec3 col=mix(uC*1.35+vec3(.02,.05,.06)*L,vec3(.62,.93,1.)*L,rim*.62+(1.-k)*.35);
 float cr=smoothstep(.76+w,.76-w,r)*smoothstep(.70-w,.70+w,length(vQ-vec2(.17,-.17)))*smoothstep(-.05,.35,vQ.y-vQ.x);
 float dt=smoothstep(.115+w,.115-w,length(vQ-vec2(.40,-.42)))+smoothstep(.06+w,.06-w,length(vQ-vec2(.54,-.17)));
 float hi=clamp(cr+dt*.8,0.,1.)*k;col=mix(col,vec3(1.)*(.35+.65*uL),hi);col=mix(col,vec3(.012,.03,.07),ink*.86);
 gl_FragColor=vec4(col,mix(mix(.50,.86,rim),1.,max(ink,hi))*vA);}`;
function oxbMat(loop){return new THREE.ShaderMaterial({uniforms:OXB.U,vertexShader:OXB_VS,fragmentShader:OXB_FS,defines:loop?{LOOP:1}:{},transparent:true,depthWrite:true});}
/* a mesh of n bubbles: attributes iP (from, w when), iU (up, w size), iS (life, speed, weave, chance), iV (a push at the start) */
function oxbMesh(n,loop){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,0,2,3]);for(const[k,c]of[['iP',4],['iU',4],['iS',4],['iV',3]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*c),c);if(!loop)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=n;
  const m=new THREE.Mesh(g,oxbMat(loop));m.frustumCulled=false;m.renderOrder=3;m.raycast=()=>{};m.userData.noShadow=1;return m;}
function oxBub(p,o={}){if(!p)return;const O=OXB;if(!O.m){O.m=oxbMesh(O.N,false);scene.add(O.m);O.m.onBeforeRender=()=>{};}const A=O.m.geometry.attributes,n=o.n||1,sp=o.sp??.05,s=o.s||.03,up=p.clone().normalize(),h=p.length()-R,sf=o.top!=null?o.top:(state&&state.water?oxSurf(up):-1e4),sp0=o.up||.85;
  for(let k=0;k<n;k++){const i=O.i=(O.i+1)%O.N,sc=s*(.55+.75*Math.random()),v=sp0*(.8+.5*Math.random())*(.75+4*Math.min(.12,sc)),dep=sf-h,life=dep>0?Math.min(o.life||5,Math.max(.12,dep/v)):Math.min(o.life||1.1,1.1);
    A.iP.setXYZW(i,p.x+(Math.random()-.5)*2*sp,p.y+(Math.random()-.5)*2*sp,p.z+(Math.random()-.5)*2*sp,O.t+(o.at||0)*Math.random());A.iU.setXYZW(i,up.x,up.y,up.z,sc);A.iS.setXYZW(i,life,v,(o.side??.045)*(.5+Math.random()),Math.random());const V=o.v,j=o.j||0;A.iV.setXYZ(i,(V?V.x:0)+(Math.random()-.5)*j,(V?V.y:0)+(Math.random()-.5)*j,(V?V.z:0)+(Math.random()-.5)*j);
    O.till=Math.max(O.till,O.t+(o.at||0)+life);}
  for(const k in A)if(k[0]==='i')A[k].needsUpdate=true;O.m.visible=true;}
/* their clock and the colour of the water round them */
function oxbTick(dt){const O=OXB;if(!O.m&&!O.loop)return;O.t+=dt;if(O.t>3600&&O.t>O.till){O.t=0;O.till=0;if(O.m){O.m.geometry.attributes.iS.array.fill(.001);O.m.geometry.attributes.iS.needsUpdate=true;}}O.U.uT.value=O.t;if(O.m)O.m.visible=O.t<O.till;
  if(ATL.on&&ATL.under)O.U.uC.value.copy(farBlur.uniforms.uUwC.value);else O.U.uC.value.setRGB(.10,.36,.47);O.U.uL.value=LIT.dayK;}
{const h0=hpTick;hpTick=function(dt){h0(dt);oxbTick(dt);};}
