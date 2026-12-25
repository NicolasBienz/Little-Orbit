/* ---------- the car: its mirrors, from the driver's seat ----------
   The model's mirrors are dark in here, so in first person a pane lies on each: the one inside and the two on the doors. Medium and up they share one small picture (CMQ) of what's behind, taken from the rear window: the middle of it inside, its
   two ends in the wings (cut: from .. to of its width). Taken every 3rd frame (2nd on Ultra), four times a second while the car stands; no shadows or effects of its own, the car itself left out, nothing at all while no pane is in view or he isn't
   in first person. On Low the panes paint sky, ground and road themselves, moving with the car (uL: how far it has rolled, how it turns, how it's tipped, 1 on a road). */
var CARMIR={n:0,ms:0};
{
const CMQ={medium:{e:3,far:45},high:{e:3,far:70},ultra:{e:2,far:110}},W=256,H=96,V3=THREE.Vector3;
/* [middle, turn about x, y, half width, half height, which cut, its door] */
const AT=[[[0,1.292,.2145],-.10,.06,.105,.025,[.20,.80],null],[[.7125,.980,.448],0,-.10,.077,.0425,[.62,1],'doorL'],[[-.7125,.980,.448],0,.10,.077,.0425,[0,.38],'doorR']];
const U={t:{value:null},on:{value:0},uL:{value:new THREE.Vector4()},sky:{value:new THREE.Color()},gr:{value:new THREE.Color()}};
const mat=(cut,k)=>{const m=new THREE.ShaderMaterial({uniforms:{...U,cut:{value:new THREE.Vector2(...cut)},in_:{value:k}},side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D t;uniform float on,in_;uniform vec4 uL;uniform vec3 sky,gr;uniform vec2 cut;varying vec2 v;
void main(){vec2 p=vec2(mix(cut.x,cut.y,v.x),v.y);vec3 c;
 if(on>.5)c=texture2D(t,p).rgb;
 else{float x=(p.x-.5)*2.,h=.56-.10*x*x+uL.z+uL.y*x*.12,d=max(.012,h-p.y),z=.10/d;/* the ground runs away behind */float a=x*z*2.6+uL.y*z*z*.5,b=z*3.+uL.x;
  vec3 g=gr*(.86+.14*step(.5,fract(b*.5)));g=mix(g,vec3(.045,.042,.05),uL.w*(1.-smoothstep(.86,.94,abs(a))));g=mix(g,vec3(.62,.58,.5),uL.w*(1.-smoothstep(.03,.06,abs(a)))*step(.5,fract(b*.42)));
  c=mix(mix(g,sky,smoothstep(.10,.0,d)*.6),sky*(.92+.25*p.y),smoothstep(-.006,.006,p.y-h));}
 /* the glass: a little dark, darker at its rim; inside, the frame of the rear window round the view */
 vec2 q=abs(v-.5)*2.;float r=max(q.x,q.y);if(in_>.5){vec2 e=max(abs(v-vec2(.5,.52))*2.-vec2(.80,.50),0.)/vec2(.12,.34);float f=smoothstep(.85,1.05,length(e));c=mix(c,vec3(.020,.017,.016),f);}
 c*=vec3(.90,.94,.95)*(1.-.35*smoothstep(.86,1.,r));gl_FragColor=vec4(c,1.);}`});return m;};
/* the glass's shape: round corners, uv.x = 1 on the car's left, so the picture isn't the wrong way round */
const shape=(w,h,r)=>{const P=[0,0,0],T=[.5,.5],I=[],n=28;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**r*w,y=Math.sign(s)*Math.abs(s)**r*h;P.push(x,y,0);T.push(.5+x/w/2,.5+y/h/2);I.push(0,1+i,1+(i+1)%n);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeBoundingSphere();return g;};
let S=null,rt=null,cam=null,t=9,fr=null;const _m=new THREE.Matrix4(),_s=new THREE.Sphere();
const make=()=>S=AT.map(([p,ax,ay,w,h,cut,door],i)=>{const m=new THREE.Mesh(shape(w,h,i?.52:.30),mat(cut,i?0:1));m.rotation.set(ax,ay,0,'XYZ');m.position.set(...p);m.raycast=()=>{};m.userData.noShadow=1;m.userData.lsw=1e9;m.name='car-mirror';m.userData.home={p:m.position.clone(),q:m.quaternion.clone(),door};return m;});
const lay=Q=>{if(!S)make();for(const m of S){const h=m.userData.home,D=h.door&&Q.C.P[h.door];m.position.copy(h.p);m.quaternion.copy(h.q);if(D&&D.parent===Q.o){m.position.sub(D.position);D.add(m);}else Q.o.add(m);}S.o=Q.o;};
const off=()=>{if(S&&S.o){for(const m of S)m.removeFromParent();S.o=null;}if(rt&&!(SET.gfx in CMQ)){rt.dispose();rt=null;}};
const snap=(Q,K)=>{if(!rt){rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});cam=new THREE.PerspectiveCamera(38,W/H,.15,60);cam.layers.set(0);}
 const o=Q.o;cam.far=K.far;cam.position.set(0,1.16,-1.95).applyMatrix4(o.matrixWorld);cam.up.set(0,1,0).transformDirection(o.matrixWorld);/* the smaller the planet, the lower its horizon */const dip=Math.min(.40,Math.acos(R/(R+1.16))+.075);cam.lookAt(new V3(0,1.16-Math.sin(dip)*4,-1.95-Math.cos(dip)*4).applyMatrix4(o.matrixWorld));cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const r0=renderer.getRenderTarget(),tm=renderer.toneMapping,vis=o.visible,au=scene.matrixWorldAutoUpdate,sh=renderer.shadowMap.needsUpdate;o.visible=false;/* too small to see in there: blades of grass, the clouds' outlines */const hid=[...(GRS.ms||[]),...CLOUD_IM.map(I=>I.ink)].filter(m=>m.visible);for(const m of hid)m.visible=false;scene.matrixWorldAutoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(rt);renderer.clear();
 try{renderer.render(scene,cam);}finally{renderer.setRenderTarget(r0);renderer.toneMapping=tm;o.visible=vis;for(const m of hid)m.visible=true;scene.matrixWorldAutoUpdate=au;renderer.shadowMap.needsUpdate=sh;}U.t.value=rt.texture;CARMIR.n++;};
const GC={hard:0x5d8a34,grass:0x5d8a34,sand:0xd0b47c,snow:0xeef4fa,wet:0x4f7a30};let dist=0,wT=0,gk='';
carMirrors=dt=>{const Q=CAR.on;if(!Q||!fp||fp.tp||Q.ph!=='drive'||flight||CIN.on||!Q.C.real||Q.C.lost){off();return;}if(!S||S.o!==Q.o)lay(Q);const K=CMQ[SET.gfx];t+=dt;
 /* is any of them in the picture? */camera.updateMatrixWorld();fr=(fr||new THREE.Frustum()).setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let see=false;for(const m of S){m.updateWorldMatrix(true,false);if(fr.intersectsSphere(_s.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld)))see=true;}if(!see)return;
 if(K&&renderer.capabilities.isWebGL2){if(++CARMIR.k%K.e&&U.on.value)return;if(Math.abs(CAR.v)<.1&&Math.abs(CAR.w)<.05&&t<.25&&U.on.value)return;t=0;U.on.value=1;const a=performance.now();snap(Q,K);CARMIR.ms=performance.now()-a;return;}
 U.on.value=0;dist=(dist-CAR.v*dt*.9+1e4)%1e4;U.uL.value.set(dist%100,(CAR.w||0)*(CAR.v<0?-1:1)*.25,(CAR.th||0)*.5,GND.k==='hard'?1:0);if((wT-=dt)<0){wT=.3;const p=GND.k==='hard'?pathAtDir(CAR.p):null;gk=GND.k;U.gr.value.setHex(GC[gk]||GC.grass).multiplyScalar(.30+.55*Math.max(0,sunDir?CAR.p.dot(sunDir):1));if(scene.background&&scene.background.isColor)U.sky.value.copy(scene.background);}};
CARMIR.k=0;window.carMirDev={U,S:()=>S,rt:()=>rt,snap:()=>snap(CAR.on,CMQ.medium)};
}
var carMirrors;
