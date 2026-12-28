/* ---------- at the surface, in every water (lakes, rivers, pools, the mine, Atlantis) ----------
   WATL.look (after atlLook): while the eye is less than .19 m from the surface the waterline runs through the picture: what is under it is hazy, what is over it clear (`uWl` in farBlur, 00; `WL_CUT`/`WL_GLSL`, 03: the surfaces are cut along the same
   line). Coming up, the water runs off the picture and drops slide down it for 3 s (`uWet`).
   WATL.tick (after splashTick): rings on the water round him: one a stroke while he swims, a slow one each time he treads, and drops from the hand that comes down; a cloud of bubbles when he falls in; when he climbs out he drips for a while.
   One instanced mesh of 16 rings, asleep when none is running; the drops are the splash's own pool (12z6). MOT = 260 specks drifting in lakes and pools (Atlantis has its own). Test: WATL.wet(), WATL.ring(dir,height). */
var WATL={m:null,i:0,t:0,till:0,st:0,side:1,was:null,drip:0,air:0,w:9,un:false,mot:null};
{
const V=new V3(),U3=new V3(),F3=new V3(),N=16;
/* ---- rings ---- */
const mesh=()=>{if(WATL.m)return WATL.m;const g=new THREE.InstancedBufferGeometry(),P=[],I=[],n=72;for(let i=0;i<=n;i++)for(let j=0;j<4;j++)P.push(i/n,j/3,0);for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j;I.push(a,a+4,a+1,a+1,a+4,a+5);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.setAttribute('iN',new THREE.InstancedBufferAttribute(new Float32Array(N*4).fill(-99),4));g.setAttribute('iK',new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));g.instanceCount=N;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uL:{value:1},uW:{value:new THREE.Color()},uD:{value:new THREE.Color()}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  /* iN: the middle's direction, when it began · iK: the water's radius, how far it runs, how long, how strong */
  vertexShader:`attribute vec4 iN,iK;uniform float uT;varying float vV,vA,vX,vK;void main(){float k=(uT-iN.w)/max(iK.z,.01);vK=k;vV=position.y;vX=position.x*6.28318;vA=iK.w;if(k<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec3 n=iN.xyz,a=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),b=cross(n,a);float r=.22+iK.y*(1.-pow(1.-k,1.7)),w=.10+.16*k+.05*iK.y,ds=length(cameraPosition-n*iK.x);w*=mix(.38,1.,smoothstep(1.,3.5,ds));r=max(.02,r+(vV-.5)*w+.02*sin(vX*5.+iN.w*9.)*r+.012*sin(vX*11.-iN.w*5.)*r);
   vec4 q=viewMatrix*vec4(normalize(n*iK.x+(a*cos(vX)+b*sin(vX))*r)*(iK.x+.022),1.);vA*=smoothstep(.12,1.5,length(q.xyz));/* a ring right before the eye was a white band across the picture */gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform float uL;uniform vec3 uW,uD;varying float vV,vA,vX,vK;void main(){float f=(1.-vK)*(1.-vK)*vA,q=vV,w=max(fwidth(vV),.02),br=.6+.4*sin(vX*3.+vK*4.)*sin(vX*7.);float li=smoothstep(.40-w,.46+w,q)*smoothstep(.72+w,.62-w,q),dk=smoothstep(.05,.30,q)*smoothstep(.46+w,.40-w,q);
   float a=max(li*.85*br,dk*.35)*f;if(a<.004)discard;gl_FragColor=vec4(mix(uD*.55,uW,li/max(li+dk,.001))*uL,a);
   #include <colorspace_fragment>
  }`}));m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;m.renderOrder=3;m.visible=false;scene.add(m);return WATL.m=m;};
WATL.ring=(d,sf,o={})=>{const m=mesh(),A=m.geometry.attributes,i=WATL.i=(WATL.i+1)%N,l=o.life||1.5,C=splCol(),U=m.material.uniforms;if(!m.visible)WATL.t=1;const t=WATL.t+(o.at||0);V.copy(d).normalize();A.iN.setXYZW(i,V.x,V.y,V.z,t);A.iK.setXYZW(i,R+sf,o.r||1.2,l,o.a||.7);A.iN.needsUpdate=A.iK.needsUpdate=true;WATL.till=Math.max(m.visible?WATL.till:0,t+l);m.visible=true;U.uW.value.set(C[2]);U.uD.value.set(C[1]);U.uL.value=.22+.78*LIT.dayK;};
/* a few drops thrown up at a spot on the water (the pool of 12z6) */
WATL.drops=(p,n,out,up,s=.022)=>{const D=SPL.D||(SPL.D=splDrops()),C=splCol(),t=D.U.uT.value,u=U3.copy(p).normalize();D.U.uL.value=.38+.62*LIT.dayK;['uC','uD','uW'].forEach((k,i)=>D.U[k].value.set(C[i]));
 for(let k=0;k<n;k++){const i=SPL.di=(SPL.di+1)%SPL_N,a=Math.random()*6.283;V.set(Math.cos(a),Math.sin(a*1.7),Math.sin(a));V.addScaledVector(u,-V.dot(u)).normalize().multiplyScalar(out*(.4+.9*Math.random())).addScaledVector(u,up*(.6+.7*Math.random()));
  D.P.setXYZW(i,p.x,p.y,p.z,s*(.6+.9*Math.random()));D.V.setXYZW(i,V.x,V.y,V.z,t+Math.random()*.08);}D.P.needsUpdate=D.V.needsUpdate=true;};
/* the noise the ripples are made of, a slice a frame, on worlds with water */
let nj=null;const noise=()=>{if(WU.uWn.value)return;if(MINE_N3){WU.uN3.value=MINE_N3;WU.uWn.value=1;return;}if(!state||!state.water||!state.water.sea&&!(state.water.lakes||[]).length&&!(state.water.rivers||[]).length)return;nj=nj||mineN3Job();const t=performance.now();while(performance.now()-t<2&&!nj.next().done);};
/* ---- round him ---- */
WATL.tick=dt=>{noise();const m=WATL.m;if(m&&m.visible){WATL.t+=dt;m.material.uniforms.uT.value=WATL.t;if(WATL.t>WATL.till)m.visible=false;}
 if(!fp||fp.y==null||flight||fp.inRocket||fp.dive||fp.hs){WATL.was=null;return;}const sw=!!fp.swim,was=WATL.was;WATL.was=sw;
 if(was&&!sw&&!fp.lead&&!fp.board){/* out he comes */WATL.drip=1.6;const sf=oxSurf(fp.p);if(sf>-1e3&&fp.vy>0){WATL.ring(fp.p,sf,{r:1.7,a:.9});WATL.drops(F3.copy(fp.p).multiplyScalar(R+sf+.05),12,1.1,2.2,.03);}}
 if(WATL.drip>0){WATL.drip-=dt;WATL.st-=dt;if(!sw&&WATL.st<0){WATL.st=.05+.16*(1.6-WATL.drip);F3.copy(fp.p).multiplyScalar(R+fp.y+.35+.9*Math.random()).addScaledVector(fp.f,fp.tp?0:.35);if(SPL.D)SPL.D.U.uSf.value=R+groundH(fp.p)+.02;WATL.drops(F3,1,.25,.1,.016);}if(sw)WATL.drip=0;return;}
 /* the air he took down with him comes up past his eyes as he sinks */if(WATL.air>0){WATL.air-=dt;WATL.at=(WATL.at||0)-dt;if(sw&&WATL.at<0&&fp.y<-1.9){WATL.at=.06;F3.copy(fp.p).multiplyScalar(R+fp.y+.9+.5*Math.random()).addScaledVector(fp.f,.75+.6*Math.random());V.crossVectors(fp.f,fp.p).normalize();F3.addScaledVector(V,(Math.random()-.5)*1.1);oxBub(F3,{n:2+(WATL.air*2.5|0),sp:.10,s:.017,j:.35});}}
 if(!sw||fp.under||SET.gfx==='low'&&!fp.tp)return;const sf=oxSurf(fp.p);if(sf<-1e3)return;const mv=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k));WATL.st-=dt;if(WATL.st>0)return;
 if(mv){WATL.st=keys.has('ShiftLeft')?.36:.55;const s=WATL.side=-WATL.side;/* where the hand comes down */F3.crossVectors(fp.f,fp.p).normalize().multiplyScalar(.34*s).addScaledVector(fp.f,.62).addScaledVector(fp.p,R+sf);if(SPL.D)SPL.D.U.uSf.value=R+sf;WATL.drops(F3,4,.55,1.1,.018);WATL.ring(F3,sf,{r:.75,life:1.1,a:.75});WATL.ring(fp.p,sf,{r:1.7,life:1.7,a:.5});}
 else{WATL.st=1.15;WATL.ring(fp.p,sf,{r:1.5,life:2.1,a:.62});WATL.ring(fp.p,sf,{r:1.0,life:2.0,a:.34,at:.25});}};
{const s0=splashTick;splashTick=function(dt){s0(dt);safe(WATL.tick,dt);};}
/* falling in: the air he takes down with him */
{const w0=waterSplash;waterSplash=function(d,h,sf){const s=w0(d,h,sf);if(s>.8&&fp&&fp.p.dot(d)/d.length()>.9995)WATL.air=Math.min(1.6,.5+s*.5);if(s>.8)try{const p=d.clone().normalize().multiplyScalar(R+(sf??SPL_SURF)-.35);oxBub(p,{n:Math.min(40,Math.round(9*s)),sp:.22*s,s:.03,j:1.6,at:.35,v:p.clone().normalize().multiplyScalar(-1.2)});}catch(e){}return s;};}
/* ---- the winged fish shy away ---- from him when he moves near them, further from a splash or when one of them is hit; stand still and they come close again. WATL.scare(place, metres) */
WATL.scare=(p,r)=>{for(const F of fishes){if(F.gone||F.st!=='swim'||(F.calm||0)>performance.now()||F.m.position.distanceToSquared(p)>r*r)continue;V.copy(F.m.position).sub(p);V.addScaledVector(F.p,-V.dot(F.p));if(V.lengthSq()<1e-6)V.copy(F.f);V.normalize();const a=Math.atan2(U3.crossVectors(F.f,V).dot(F.p),F.f.dot(V))+(Math.random()-.5)*.7;
 F.turnT=Math.max(-2.8,Math.min(2.8,a*2.4));F.turn=F.turnT*.8;F.vT=2.3+Math.random()*.9;F.dart=.9+.5*Math.random();F.tT=F.dart+.5;F.seekT=F.dart;F.yT=Math.max(groundH(F.p)+.25,F.y-.3);F.calm=performance.now()+2600;if(Math.random()<.5)try{oxBub(F.m.position,{n:3,sp:.07,s:.016});}catch(e){}}};
let shy=0;const near=dt=>{for(const F of fishes)if(F.dart>0&&F.vT>1.5&&F.tT<F.dart+.35)F.turnT*=Math.exp(-dt*5);/* once turned away: straight on */if((shy-=dt)>0||!fishes.length||!fp||fp.y==null||flight||fp.inRocket)return;shy=.2;const wt=fp.y<-.45;if(!wt&&fp.y>.4)return;F3.copy(fp.p).multiplyScalar(R+fp.y+.9);const q=WATL.sp||(WATL.sp=F3.clone()),v=q.distanceTo(F3)/.2;q.copy(F3);if(v<12&&v>.5)WATL.scare(F3,wt?Math.min(3.4,1.6+v*.45):1.9);};
{const f0=fishUpdate;fishUpdate=function(dt,t){safe(near,dt);return f0(dt,t);};}
{const w0=waterSplash;waterSplash=function(d,h,sf){const s=w0(d,h,sf);if(fishes.length)WATL.scare(d.clone().normalize().multiplyScalar(R-.8),2.5+s*1.4);return s;};}
{const k0=FKL.kill;FKL.kill=function(F,o){const p=F&&F.m.position.clone(),r=k0(F,o);if(r)WATL.scare(p,5);return r;};}
/* ---- specks in the water ---- */
const motes=()=>{if(WATL.mot)return WATL.mot;const n=260,B=11,P=new Float32Array(n*3),S=new Float32Array(n);for(let i=0;i<n*3;i++)P[i]=Math.random()*B;for(let i=0;i<n;i++)S[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aS',new THREE.BufferAttribute(S,1));
 const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uC:{value:new THREE.Color()},uPx:{value:1},uSf:{value:10}},transparent:true,depthWrite:false,vertexShader:`attribute float aS;uniform float uT,uPx,uSf;varying float vS,vA;void main(){float B=${B}.;vec3 q=position+vec3(sin(uT*.23+aS*40.),sin(uT*.19+aS*71.),cos(uT*.21+aS*93.))*.4,p=mod(q-cameraPosition,vec3(B))-B*.5+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uPx*(.7+1.6*aS*aS)*6./max(-v.z,.4),1.,uPx*5.);vS=aS;vA=step(length(p),uSf-.03)*smoothstep(.25,.8,-v.z)*smoothstep(5.5,3.5,length(v.xyz));}`,
  fragmentShader:'uniform vec3 uC;varying float vS,vA;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.25,.04,dot(q,q))*vA;if(a<.01)discard;gl_FragColor=vec4(uC*(.6+.7*vS),a*.6);}'}));o.frustumCulled=false;o.raycast=()=>{};o.userData.noShadow=1;o.renderOrder=2;o.visible=false;scene.add(o);return WATL.mot=o;};
/* ---- the line and the drops on the picture ---- */
WATL.wet=()=>{WATL.w=0;};
WATL.look=()=>{const F=farBlur.uniforms,on=F.uUw.value.w>0,W=F.uWl.value,A=WL_CUT.uWlA.value,cl=camera.position.length(),sf=SEA.v,t=performance.now()/1000;
 const y=on?cl-sf:9,near=on&&y>-.30&&y<.20;W.x=near?1:0;A.w=near?1:0;if(near){W.y=y;W.z=t%600;W.w=MW.on&&MW.inT?.45:LIT.dayK;WL_CUT.uWlT.value=W.z;camera.getWorldDirection(F3);A.set(F3.x,F3.y,F3.z,1);const B=WL_CUT.uWlB.value;U3.copy(camera.position).divideScalar(cl);B.set(U3.x,U3.y,U3.z,y);}
 /* up out of the water with a wet picture */if(on&&y<-.06){WATL.un=true;WATL.w=9;}else if(WATL.un&&(!on||y>.03)){WATL.un=false;if(!flight&&fp&&!fp.inRocket&&fp.board!=='sub')WATL.w=0;}
 const w=F.uWet.value;if(WATL.w<3.2){w.x=1-WATL.w/3.2;w.y=WATL.w;WATL.w+=Math.min(.1,Math.max(0,t-(WATL.lt||t)));}else w.x=0;WATL.lt=t;
 const lk=LKU.on&&y<.02&&SET.gfx!=='low',o=lk?motes():WATL.mot;if(o){o.visible=lk;if(lk){const Q=o.material.uniforms;Q.uT.value=t%5000;Q.uSf.value=sf;Q.uPx.value=renderer.getPixelRatio()*Math.max(.7,innerHeight/900);Q.uC.value.copy(F.uUwT.value).multiplyScalar(1.1).addScalar(.02);}}};
{const a0=atlLook;atlLook=function(){a0();WATL.look();};}
}
