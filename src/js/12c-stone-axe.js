/* ---------- the stone axe: modelled in Blender (blender/make_axe.py -> models/axe.glb) ----------
   A branch haft split at the top, a knapped flint head pushed through the split, and twisted plant-fibre rope lashed
   below, across (figure-eight) and above it. The rope is one continuous tube stored in wrapping order, so the crafting
   animation reveals it along its length and it really wraps on.
   Pivot = the grip. Model axes (three.js): haft +Y, blade edge +X, flat of the blade facing ±Z. */
const AXE={tpl:null,vm:null,tp:null,chop:null,shake:0,notches:new Map(),fx:[]};
{const fb=ASSET.bytes('model/axe');
  if(fb){ASSET.free('model/axe');
    const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
    ld.parse(fb,'',gl=>{const sc=gl.scene;
      sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const m=o.material;if(m)m.envMapIntensity=.6;}});
      /* the rope gets its own pivot on the haft axis, so the crafting animation can loosen and cinch it */
      const rope=sc.getObjectByName('Rope'),root=rope.parent,piv=new THREE.Group();piv.name='RopePivot';root.add(piv);piv.add(rope);
      AXE.tpl=sc;axeReady();},err=>console.warn('axe',err));}}
function axeClone(ownRope,tpl=AXE.tpl){const c=tpl.clone(true);if(ownRope){const r=c.getObjectByName('Rope');r.geometry=r.geometry.clone();}
  c.userData.stone=c.getObjectByName('StoneHead');c.userData.stone0=c.userData.stone.position.clone();c.userData.rope=c.getObjectByName('Rope');c.userData.piv=c.getObjectByName('RopePivot');return c;}
function axeReady(){
  /* first person: swap the old stand-in in the tool slot for the real axe */
  const g=toolVM.axe;g.clear();g.scale.setScalar(1);const a=axeClone();a.scale.setScalar(.6);g.add(a);AXE.vm=g;
  a.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.depthWrite=true;}});g.userData.bend=toolBend(a);
  /* third person: carried in the right hand of your character */
  AXE.tp=axeClone();AXE.tp.scale.setScalar(1.05);AXE.tp.visible=false;
  toolInk(AXE.tp);   /* third person: a shell outline. First person gets a real silhouette outline (toolOutlinePass) */
  if(typeof iconFor==='function')try{iconFor(ITEM_BY.axe);}catch(e){}}

/* cartoon ink outline round a held tool.
   Third person (small on screen): a slightly fatter copy of each part with only its back faces drawn. Its normals are
   smoothed across the tool's hard edges first, so the shell stays closed (no gaps at the corners).
   First person: a true silhouette line (toolOutlinePass): the tool and the gloves are drawn into a mask, and ink goes only
   on background pixels next to the tool's edge, so it hugs the outline with no gap and never covers the tool or the gloves */
const TOOL_INK=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055}},
  vertexShader:`uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*uW,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.07,.05,.04,1.);}`});
const TOOL_INK_W=.006;   // in the tool model's own units (the axe is about .62 long)
function toolInk(root){const ms=[];root.traverse(o=>{if(o.isMesh&&!o.userData.ink&&!o.userData.fpHand&&!/^(Rope|Twig)/.test(o.name))ms.push(o);});root.updateMatrixWorld(true);   // the thin rope and twig stay un-inked
  const rs=new V3().setFromMatrixScale(root.matrixWorld).x;
  for(const m of ms){const ps=new V3().setFromMatrixScale(m.matrixWorld).x/rs,mt=TOOL_INK.clone();mt.uniforms.uW.value=TOOL_INK_W/ps;
    const g=new THREE.BufferGeometry();g.setAttribute('position',m.geometry.attributes.position);if(m.geometry.index)g.setIndex(m.geometry.index);smoothSeamNormals(g);inkThin(g,TOOL_INK_W/ps);
    const k=new THREE.Mesh(g,mt);k.userData.ink=1;k.userData.inkW=TOOL_INK_W/ps;k.frustumCulled=false;k.castShadow=false;m.add(k);}}
/* thinner ink where the part itself is thin (`iw` 0..1 per point): at full width the pickaxe's tip was a blob of it. How thick a part is: measured in slices along its length, or
   (whole: handle and head in one skin, 13zx-tools) across the head, from .05 out */
function inkThin(g,w,whole){const P=g.attributes.position,b=new THREE.Box3().setFromBufferAttribute(P),s=b.getSize(new V3()),a=whole?0:s.x>s.y?(s.x>s.z?0:2):s.y>s.z?1:2,N=28,L=s.getComponent(a)||1,lo=b.min.getComponent(a),v=new V3(),B=[...Array(N+1)].map(()=>new THREE.Box3()),W=new Float32Array(P.count);
  const at=i=>Math.max(0,Math.min(N,(v.fromBufferAttribute(P,i).getComponent(a)-lo)/L*N));for(let i=0;i<P.count;i++){const q=at(i),k=Math.floor(q);B[k].expandByPoint(v);if(k<N)B[k+1].expandByPoint(v);}
  const R=B.map(q=>{if(q.isEmpty())return 1;q.getSize(v);return Math.max(.3,Math.min(1,(v.x+v.y+v.z-v.getComponent(a))/(9*w)));});
  for(let i=0;i<P.count;i++){const q=at(i),k=Math.min(N-1,Math.floor(q)),r=R[k]+(R[k+1]-R[k])*(q-k);W[i]=whole&&Math.abs(v.x)<.05?1:r;}g.setAttribute('iw',new THREE.BufferAttribute(W,1));}
const TO={rt:null,mA:new THREE.MeshBasicMaterial({color:0xff0000}),mH:new THREE.MeshBasicMaterial({color:0x00ff00}),mS:new THREE.MeshBasicMaterial({color:0xff0000,side:THREE.DoubleSide}),sz:new THREE.Vector2(),cc:new THREE.Color(),
  cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene:new THREE.Scene(),mat:new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
  uniforms:{tM:{value:null},px:{value:new THREE.Vector2()},r:{value:3}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float r;varying vec2 vUv;
    void main(){vec4 c=texture2D(tM,vUv);if(c.r>.02||c.g>.5)discard;float h=0.;
      for(int i=0;i<24;i++){float a=float(i)*.2618;vec2 o=vec2(cos(a),sin(a))*px;h=max(h,texture2D(tM,vUv+o*r).r);h=max(h,texture2D(tM,vUv+o*r*.6).r);h=max(h,texture2D(tM,vUv+o*r*.3).r);}
      if(h<.05)discard;gl_FragColor=vec4(.07,.05,.04,smoothstep(.05,.6,h));}`})};
TO.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),TO.mat));
function toolOutlinePass(){const g=typeof AXE!=='undefined'&&AXE.vm&&AXE.vm.visible?AXE.vm:typeof PICK!=='undefined'&&PICK.vm&&PICK.vm.visible?PICK.vm:tkVMShown();if(!g)return;
  renderer.getDrawingBufferSize(TO.sz);if(!TO.rt||TO.rt.width!==TO.sz.x||TO.rt.height!==TO.sz.y){if(TO.rt)TO.rt.dispose();TO.rt=new THREE.WebGLRenderTarget(TO.sz.x,TO.sz.y);}
  /* the mask: the tool red, the gloves and arms green, drawn in the same order as the view (gloves on top of the tool) */
  const ca=renderer.getClearAlpha();renderer.getClearColor(TO.cc);const ac=renderer.autoClear;renderer.autoClear=false;
  renderer.setRenderTarget(TO.rt);renderer.setClearColor(0x000000,0);renderer.clear(true,true,true);vmRenderPass([TO.mA,TO.mH]);renderer.setRenderTarget(null);
  renderer.setClearColor(TO.cc,ca);renderer.autoClear=ac;
  /* the ink: background pixels within a few pixels of the tool */
  TO.mat.uniforms.tM.value=TO.rt.texture;TO.mat.uniforms.px.value.set(1/TO.sz.x,1/TO.sz.y);TO.mat.uniforms.r.value=Math.max(3,4*renderer.getPixelRatio());   // about as thick as the gloves' ink
  renderer.autoClear=false;renderer.render(TO.scene,TO.cam);renderer.autoClear=ac;}
/* ---------- orientation keys: H = direction of the haft (grip -> head), E = direction the edge faces ---------- */
const _ax={m:new THREE.Matrix4(),x:new V3(),y:new V3(),z:new V3()};
function axeQ(H,E,out=new THREE.Quaternion()){const y=_ax.y.copy(H).normalize(),x=_ax.x.copy(E).addScaledVector(y,-E.dot(y)).normalize(),z=_ax.z.crossVectors(x,y);
  return out.setFromRotationMatrix(_ax.m.makeBasis(x,y,z));}
const vk=(p,H,E)=>({p:new V3(...p),q:axeQ(new V3(...H),new V3(...E))});
/* ---------- the swing (axe and pickaxe): an old cartoon's, from the right across to the left ----------
   A stroke is given by where the tool's head is as you see it: f = degrees round from straight ahead (+ = right), e = degrees
   up. Between two such keys the head really travels round that arc (not a straight blend), and the edge always faces the way it's
   moving, so the hands turn with it and the arms follow. In order:
     wind   from rest to `up`, the head trailing on the bending handle
     beat   on to `cock`, as far right and behind as it goes, crouched and shivering
     swing  all the way across in a few frames, stretched, a smear behind the head; CONTACT is the end of it (toolImpact)
     then   a tree or rock stops it dead ('stuck': squashed, the head fast in the wood while the handle wobbles, then a tug frees it),
            or it carries on through to `thru`, far on the left, hangs there, and springs back to rest with a bounce */
const _sf=new V3(),_se=new V3(),_sh=new V3();
function strokeQ(f,e,dir,out,tp){f*=Math.PI/180;e*=Math.PI/180;const cf=Math.cos(f),sf=Math.sin(f),ce=Math.cos(e),se=Math.sin(e),m=tp?-1:1;   // tp: the character's own space, x and z the other way round
  _sh.set(m*sf*ce,se,-m*cf*ce);_sf.set(m*cf*ce,0,m*sf*ce);_se.set(-m*sf*se,ce,m*cf*se);return axeQ(_sh,_sf.multiplyScalar(dir[0]).addScaledVector(_se,dir[1]),out);}
const sk=(f,e,p,dir,tp)=>({p:new V3(...p),q:strokeQ(f,e,dir,new THREE.Quaternion(),tp),f,e,dir,tp});
const AX_DIR=[-1,-.12],PK_DIR=[-1,-.95];
/* first person (camera space: +x right, +y up, -z forward) */
const AXE_VM={idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),   // held across the body (replaced by the hands' grip, 12m)
  up:sk(60,54,[.20,-.17,-.37],AX_DIR),cock:sk(86,50,[.26,-.15,-.36],AX_DIR),hit:sk(-4,27,[.02,-.19,-.37],AX_DIR),thru:sk(-84,46,[-.27,-.16,-.35],AX_DIR),back:sk(26,42,[.12,-.19,-.37],AX_DIR),
  /* sizes (cartoon): smaller while you just hold it, so it doesn't fill the screen; it grows as you wind up and shrinks
     back as it settles. off: shifts the resting pose a little down and right */
  s:{idle:.66,up:1.05,cock:1.15,hit:1.4,back:1,thru:1.25},off:new V3(.035,-.025,0),head:.36};
/* third person, the classic character (character space: +x = the character's left, +y up, +z forward; right hand = -x) */
const AXE_TP={idle:vk([-.31,.6,.1],[0,.82,.57],[0,-.57,.82]),
  up:sk(95,38,[-.5,.82,-.02],AX_DIR,1),cock:sk(130,34,[-.52,.9,-.12],AX_DIR,1),hit:sk(0,6,[-.1,.8,.42],AX_DIR,1),thru:sk(-95,10,[.24,.78,.3],AX_DIR,1),back:sk(30,30,[-.26,.8,.34],AX_DIR,1)};
/* timing (seconds). up = wind-up and beat together; contact is at up+swing whatever comes after, and the whole takes dur */
const CH={up:.34,swing:.09,hold:.15,yank:.15,settle:.29,thru:.1,wind:.21};CH.dur=CH.up+CH.swing+CH.hold+CH.yank+CH.settle;
const ease=k=>k*k*(3-2*k),easeIn=k=>k*k*k,easeOut=k=>1-Math.pow(1-k,3);
const backOut=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);   // overshoots a little past 1, then settles: a cartoon pop
/* a rubbery settle 0..1: off slowly, past the mark, back, and still by the end (fr = how many wobbles) */
const springK=(v,fr=9)=>{v=Math.pow(Math.max(0,Math.min(1,v)),1.25);return v>=1?1:1-Math.exp(-6.2*v)*Math.cos(fr*v);};
const SW_TW={idle:0,up:-.62,cock:-1,hit:.34,thru:1.05,back:.1},SW_LN={idle:0,up:-.06,cock:-.12,hit:.18,thru:.06,back:.04};   /* body twist (+ = to his left) and lean at each key */
/* where the tool is at time t of a swing, for a set of keys; out.A, out.B, out.k name the keys it is between. The cartoon part: out.sx
   (longer the way it's moving), out.sy (along the handle), out.bend (the handle bending: 1 = the head trailing as far as it goes, -1 = whipped
   ahead), out.wob (stuck: radians the handle swings about the head), out.cr (crouched, 0..1, below 0 = stretched up), out.shv (shiver) */
function axePose(K,t,out,stuck){if(K.fn)return K.fn(K,t,out);/* the hammer, hoe and spear: 13zx-toolswing */const T0=CH.wind,T1=CH.up,T2=T1+CH.swing,S=K.s;let A='idle',B='idle',k=0,sz=null;out.jit=0;out.sx=out.sy=1;out.bend=out.wob=out.cr=out.shv=0;
  if(t==null||t>=CH.dur){out.p.copy(K.idle.p);out.q.copy(K.idle.q);out.tw=out.ln=0;out.s=S?S.idle:1;out.A=out.B='idle';out.k=0;return out;}
  if(t<T0){const u=t/T0;B='up';k=ease(Math.pow(u,.85));sz=backOut(Math.min(1,u/.8));out.bend=-.75*Math.sin(Math.PI*Math.pow(u,.8));out.cr=k*.8;out.sy=1-.07*k;}
  else if(t<T1){const u=(t-T0)/(T1-T0);A='up';B='cock';k=easeOut(u);out.shv=Math.sin(t*150)*u;out.bend=.22*u+.1*out.shv;out.cr=.8+.2*u;out.sy=.93-.03*u;out.sx=1+.04*u;}
  else if(t<T2){const u=(t-T1)/CH.swing,q=Math.sin(Math.PI*Math.min(1,.12+u*.8));A='cock';B='hit';k=Math.pow(u,1.45);   // speeding up all the way to contact
    out.sx=1+.5*q;out.sy=.9+.32*Math.min(1,u*1.6);out.bend=.22+.78*Math.min(1,u*2);out.cr=1-1.5*u;}
  else if(stuck){const d=t-T2,T3=T2+CH.hold,T4=T3+CH.yank;out.cr=.9*Math.exp(-d*9)*Math.cos(d*26);
    if(t<T3){A=B='hit';k=1;const e=Math.exp(-d*11);out.jit=e*Math.sin(d*95);out.wob=.3*e*Math.sin(d*72+.5);out.bend=-1.05*e*Math.cos(d*72);out.sy=1-.26*Math.exp(-d*16)*Math.cos(d*58);out.sx=1+.2*Math.exp(-d*18);}
    else if(t<T4){const u=(t-T3)/CH.yank;A='hit';B='back';k=u<.3?-.045*Math.sin(u/.3*Math.PI):backOut((u-.3)/.7);out.bend=-.45*Math.sin(Math.PI*u);out.sy=1+.1*Math.sin(Math.PI*u);}
    else{const u=(t-T4)/(CH.dur-T4);A='back';k=springK(u,7);out.bend=.3*Math.exp(-5*u)*Math.sin(u*14);sz=ease(u);}}
  else{const T3=T2+CH.thru,d=t-T2;out.sx=1+.26*Math.exp(-d*22);out.sy=1+.2*Math.exp(-d*14);
    if(t<T3){const u=d/CH.thru;A='hit';B='thru';k=1-Math.pow(1-u,2);out.bend=1-1.75*ease(u);out.cr=-.5+.9*u;}
    else{const u=(t-T3)/(CH.dur-T3);A='thru';k=springK(Math.max(0,(u-.08)/.92),8.6);out.bend=-.75*Math.exp(-6.5*u)*Math.cos(u*24);out.cr=.4*Math.exp(-6*u)*Math.cos(u*13);sz=ease(u);}}
  /* the stroke is one round sweep, lowest at contact: its height eases into and out of that point */
  const a=K[A],b=K[B],ke=A==='cock'?1-Math.pow(1-k,2):A==='hit'&&B==='thru'?k*k:k;out.p.lerpVectors(a.p,b.p,k);if(a.f!=null){if(K.cyl)out.p.z=a.p.z+(b.p.z-a.p.z)*ke;else out.p.y=a.p.y+(b.p.y-a.p.y)*ke;}
  if(a.f!=null&&b.f!=null)strokeQ(a.f+(b.f-a.f)*k,a.e+(b.e-a.e)*ke,a.dir,out.q,a.tp);else out.q.slerpQuaternions(a.q,b.q,k);
  const m=(o)=>(o[A]||0)+((o[B]||0)-(o[A]||0))*k;out.tw=m(SW_TW)+out.shv*.02;out.ln=m(SW_LN);out.s=S?(S[A]??S.hit)+((S[B]??S.hit)-(S[A]??S.hit))*(sz!=null?sz:k):1;out.A=A;out.B=B;out.k=k;return out;}
const _pv={p:new V3(),q:new THREE.Quaternion()},_pt={p:new V3(),q:new THREE.Quaternion()};

/* ---------- the handle bends like rubber hose ----------
   In the tool's own space (grip at the origin, +y handle, +x the way it's swung), from BEND_Y0 (above the hands) up: the head trails or whips
   ahead by U.uB.value × BEND_X at BEND_Y1, and leans over with the curve. toolBend(root) gives every part of a tool (and its ink) its own copy of
   its material that does this, all reading the one number it returns */
const BEND_Y0=.175,BEND_Y1=.36,BEND_X=.12;
const BEND_GLSL=`uniform float uB;uniform mat4 uBM,uBI;vec3 toolBent(vec3 p){vec3 q=(uBM*vec4(p,1.)).xyz;float h=max(0.,q.y-${BEND_Y0.toFixed(3)}),L=${(BEND_Y1-BEND_Y0).toFixed(3)},m=uB*${BEND_X.toFixed(3)},c=min(h,L*1.15)/L,sl=2.*m*c/L,x=q.x;
  q.x-=m*(h<L*1.15?c*c:c*c+(h/L-c)*2.*c);q.y+=x*sl*.8-abs(sl)*h*.12;return (uBI*vec4(q,1.)).xyz;}
`;
function toolBend(root,B={value:0}){const inv=new THREE.Matrix4();root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();const ms=[];root.traverse(o=>{if(o.isMesh&&!o.userData.fpHand)ms.push(o);});
  for(const o of ms){const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),U={uB:B,uBM:{value:M},uBI:{value:M.clone().invert()}};
    if(o.userData.ink){const w=o.userData.inkW||o.material.uniforms.uW.value;if(!o.geometry.attributes.iw)inkThin(o.geometry,w,true);o.material=TOOL_INK_B.clone();Object.assign(o.material.uniforms,U);o.material.uniforms.uW.value=w;continue;}
    const put=m0=>{const m=m0.clone(),f=m0.onBeforeCompile,key=m0.customProgramCacheKey();/* what the material already does to its shader stays (13zx-tools) */m.onBeforeCompile=(sh,r)=>{f.call(m,sh,r);Object.assign(sh.uniforms,U);sh.vertexShader=BEND_GLSL+sh.vertexShader.replace('#include <project_vertex>','transformed=toolBent(transformed);\n#include <project_vertex>');};m.customProgramCacheKey=()=>'toolbend'+key;return m;};
    o.material=put(o.material);o.userData.maskM=put(TO.mA);}
  return B;}
const TOOL_INK_B=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055},uB:{value:0},uBM:{value:null},uBI:{value:null}},
  vertexShader:BEND_GLSL+`attribute float iw;uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(toolBent(position+normalize(normal)*uW*iw),1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.02,.015,.012,1.);}`});
/* a point on the handle's line at height y (tool space), bent */
function bentPt(y,b,out){const h=Math.max(0,y-BEND_Y0)/(BEND_Y1-BEND_Y0),c=Math.min(h,1.15);return out.set(-b*BEND_X*(c*c+2*c*(h-c)),y-Math.abs(b)*BEND_X*h*c*.24,0);}

/* ---------- the smear: where the head has just been, drawn as one cream swoosh with two loose strokes beside it ----------
   Flat ribbons that always face you, thickest at the head and running out to nothing. smearSet(g, points (head first), eye, half width); in
   third person each has its own ink ribbon behind it, in first person the tool's outline (toolOutlinePass) goes round it */
const SMEAR_N=16,SMEAR_R=[[0,1,0],[1.32,.13,.10],[-1.30,.10,.22]];   /* each stroke: how far to the side, how wide, where it starts (0 = at the head, 1 = the tail's end) */
var SMEAR_M=null;
function smearMake(ink){if(!SMEAR_M)SMEAR_M={c:new THREE.MeshBasicMaterial({color:0xfff3d6,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false,toneMapped:false,fog:false}),k:new THREE.MeshBasicMaterial({color:0x15100d,side:THREE.DoubleSide,depthWrite:false,transparent:true,toneMapped:false,fog:false})};
  const g=new THREE.Group(),mk=(m,o)=>{const G=new THREE.BufferGeometry(),n=SMEAR_R.length*(SMEAR_N+1)*2,ix=[];G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
      for(let r=0;r<SMEAR_R.length;r++)for(let i=0;i<SMEAR_N;i++){const a=(r*(SMEAR_N+1)+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}G.setIndex(ix);const M=new THREE.Mesh(G,m);M.frustumCulled=false;M.castShadow=false;M.renderOrder=o;M.raycast=()=>{};g.add(M);return M;};
  if(ink)g.userData.k=mk(SMEAR_M.k,8);g.userData.c=mk(SMEAR_M.c,9);g.userData.smear=1;g.visible=false;return g;}
const _sm=[...Array(6)].map(()=>new V3());
function smearSet(g,pts,eye,W,inkW=0,back=.05){if(!pts||pts.length<3){g.visible=false;return;}g.visible=true;const[p,tg,sd,ey,q,ls]=_sm,n=pts.length-1;let ln=0;for(let i=0;i<n;i++)ln+=pts[i].distanceTo(pts[i+1]);W*=Math.min(1,ln/(W*4));/* thin while it's short */
  for(const nm of['k','c']){const M=g.userData[nm];if(!M)continue;const P=M.geometry.attributes.position,ex=nm==='k'?inkW:0;let j=0;
    for(const[off,wd,st]of SMEAR_R)for(let i=0;i<=SMEAR_N;i++){const u=i/SMEAR_N,x=(st+(1-st)*u)*n,a=Math.min(n-1,Math.floor(x));p.lerpVectors(pts[a],pts[a+1],x-a);tg.subVectors(pts[Math.min(n,a+1)],pts[a]);if(a>0)tg.add(q.subVectors(pts[a],pts[a-1]));
        ey.subVectors(eye,p).normalize();sd.crossVectors(ey,tg).normalize();if(i&&sd.dot(ls)<0)sd.negate();ls.copy(sd);const taper=Math.pow(1-u,.8)*Math.sqrt(Math.min(1,u*(st?5:7)+(st?0:.12))),fan=1-.45*(st+(1-st)*u);
        const c=off*W*fan,w=wd*W*taper+(ex?ex*(taper>0?1:0)*(1-u*.6):0);p.addScaledVector(ey,-back-(ex?.004:0));
        P.setXYZ(j++,p.x+sd.x*(c+w),p.y+sd.y*(c+w),p.z+sd.z*(c+w));P.setXYZ(j++,p.x+sd.x*(c-w),p.y+sd.y*(c-w),p.z+sd.z*(c-w));}
    P.needsUpdate=true;}}
/* the stretch of time (in the swing) the smear covers now, or null: its tail catches the head up once the stroke is over */
function smearSpan(t,stuck,K){const T1=K&&K.s0||CH.up,T2=K&&K.s1||T1+CH.swing,end=K&&K.s2||(stuck?T2:T2+CH.thru*.75),a=Math.max(T1+.03,t-.062),b=Math.min(t,end);return b-a>(t>end?.024:.006)?[b,a]:null;}

/* called every frame from spearUpdate with what you're holding in first person */
function axeVM(dt,held){AXE.shake*=Math.pow(.0005,dt);swKick.t+=dt;if(VMSM.g)VMSM.g.visible=false;const g=AXE.vm;if(!g)return;
  if(AXE.chop)axeTick(dt);
  g.visible=held==='axe';if(!g.visible)return;
  toolVMPose(g,AXE.chop,AXE_VM);}
/* the held tool in first person, resting or somewhere along its swing: size, stretch, bend, and the head held still while it's stuck fast */
const _hv=[...Array(4)].map(()=>new V3()),_wq=new THREE.Quaternion(),_zx=new V3(0,0,1),_ps={p:new V3(),q:new THREE.Quaternion()};
function toolHeadAt(P,y,out){return bentPt(y,P.bend,out).multiplyScalar(.6*P.s).multiply(_hv[3].set(P.sx,P.sy,1)).applyQuaternion(P.q).add(P.p);}
/* in a narrow window the wide ends of the stroke come in, so you still see the tool there */
function vmFit(P,K){P.p.x=K.idle.p.x+(P.p.x-K.idle.p.x)*Math.min(1,vmCam.aspect/1.6);return P;}
function toolVMPose(g,C,K){const t=C&&!C.tp?C.t:null,stuck=C&&C.stuck,P=vmFit(axePose(K,t,_pv,stuck),K),bob=t==null?Math.sin(performance.now()/400)*.008:0;
  if(P.wob||(stuck&&P.A==='hit'&&P.B==='hit')){/* the head stays where it bit; the handle and the hands swing about it */const at=_hv[0].set(0,.36*.6*K.s.hit,0).applyQuaternion(P.q).add(P.p);P.q.multiply(_wq.setFromAxisAngle(_zx,P.wob));P.p.add(at.sub(toolHeadAt(P,.36,_hv[1])));}
  g.position.copy(P.p);g.position.y+=bob+P.shv*.0035;g.position.x+=P.shv*.004;g.quaternion.copy(P.q);g.scale.set(P.s*P.sx,P.s*P.sy,P.s);
  if(g.userData.bend)g.userData.bend.value=P.bend;
  if(!VMSM.g){VMSM.g=smearMake(false);vmCam.add(VMSM.g);}VMSM.on=true;const sp=t==null?null:smearSpan(t,stuck,K);if(!sp){VMSM.g.visible=false;return;}
  const pts=[];for(let i=0;i<=12;i++)pts.push(toolHeadAt(vmFit(axePose(K,sp[0]+(sp[1]-sp[0])*i/12,_ps,false),K),K.hd||.36,new V3()));smearSet(VMSM.g,pts,_hv[2].set(0,0,0),.075*(K.sw||1));}
var VMSM={g:null,on:false};


/* third person: hook from toonAnim before the limbs are placed (body twist/lean while swinging) */
/* which stone tool is swinging in third person: the axe, or the pickaxe (12f) */
function swingTP(){if(heldItemTP()==='pickaxe'&&typeof PICK!=='undefined'&&PICK.tp)return{C:PICK.mine,K:PICK_TP,A:PICK.tp};return{C:AXE.chop,K:AXE_TP,A:AXE.tp};}
function axeBody(T){if(T!==TOON.av)return;const S=swingTP(),C=S.C,t=C&&C.tp?C.t:null;
  const P=axePose(S.K,t,_pt,C&&C.stuck);T.body.rotation.y=P.tw;if(t!=null){T.hips.rotation.x+=P.ln;T.root.rotation.y=C.face||0;}else T.root.rotation.y*=.8;}
/* ...and for each hand: i = 1 is the right hand. Moves the hand along the swing and carries the axe in it */
function axeHand(T,i,hand){if(T!==TOON.av)return;const S=swingTP(),A=S.A,held=heldItemTP();
  const on=!!A&&!!fp&&!fp.dive&&!fp.inRocket&&(held==='axe'||held==='pickaxe');
  for(const B of[AXE.tp,typeof PICK!=='undefined'?PICK.tp:null]){if(!B)continue;if(B.parent!==T.root)T.root.add(B);B.visible=on&&B===A;}if(!on)return;
  const C=S.C,t=C&&C.tp?C.t:null,P=axePose(S.K,t,_pt,C&&C.stuck);
  if(i===1){if(t!=null)hand.copy(P.p).add(_v[6].set(P.jit*.01,0,0));else hand.lerp(_v[6].copy(P.p),.5);
    A.position.copy(hand);A.quaternion.copy(P.q);}
  else if(t!=null){/* free arm swings out to the left and back for balance, out of the way of the swing */const k=Math.min(1,t/CH.up);hand.lerp(_v[6].set(.44,.78-.1*k,-.04),Math.min(1,t*3));}}
function heldItemTP(){try{return heldItem();}catch(e){return null;}}

/* ---------- chopping a pine: three bites fell it ---------- */
const AXE_HITS=3,AXE_REACH=1.6;
function treeObjOf(rec){for(const[k,v]of Object.entries(state.items))if(v===rec)return{k,o:objs.items.get(k)};return null;}
function playerFeet(){const up=fp.p.clone().normalize();return up.multiplyScalar(R+(fp.y!=null?fp.y:groundH(up)));}
/* aim at the trunk: a ray from your chest to the tree's axis, against the bark only (not the needles) */
function trunkHit(o){const tb=o.getWorldPosition(new V3()),tu=tb.clone().normalize(),feet=playerFeet(),up=feet.clone().normalize();
  const eyeH=camera.getWorldPosition(new V3()).sub(feet).dot(up),chest=feet.clone().addScaledVector(up,fp.tp?.78:Math.max(.5,Math.min(1.2,eyeH-.2))),h=Math.max(.35,Math.min(1.1,chest.clone().sub(tb).dot(tu))),axis=tb.clone().addScaledVector(tu,h);
  const dir=axis.clone().sub(chest),flat=dir.clone().addScaledVector(tu,-dir.dot(tu));
  const bark=[];o.traverse(m=>{if(m.isMesh&&m.visible&&!/^Leaves/.test(m.name))bark.push(m);});
  /* in first person you chop where you aim, if the crosshair is on the trunk within reach; otherwise at chest height */
  let hit=null;
  if(!fp.tp){const cd=camera.getWorldDirection(new V3()),rc=new THREE.Raycaster(camera.getWorldPosition(new V3()),cd,0,3.2),h=rc.intersectObjects(bark,false)[0];
    if(h){const hh=h.point.clone().sub(tb).dot(tu);if(hh>.2&&hh<2.3)hit=h;}}
  if(!hit)hit=new THREE.Raycaster(chest,dir.clone().normalize(),0,dir.length()+.5).intersectObjects(bark,false)[0];
  if(hit){const n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld):dir.clone().negate().normalize();
    const d=hit.point.clone().sub(feet);d.addScaledVector(up,-d.dot(up));
    return{p:hit.point.clone(),n:n.addScaledVector(tu,-n.dot(tu)).normalize(),dist:d.length(),tu,tb,flat,chest};}
  const rr=.1,p=axis.clone().addScaledVector(flat.clone().normalize(),-rr);return{p,n:flat.clone().normalize().negate(),dist:flat.length()-rr,tu,tb,flat,chest};}
/* start a swing with the axe or the pickaxe, whatever you're looking at. `want`: you pressed E on this one (so it can tell you to
   step closer if the stroke ends short of it) */
function toolSwing(kind,want){const ax=kind==='axe',on=ax?AXE.chop:PICK.mine;if(on){if(on.t>CH.up+CH.swing)on.next=true;/* clicked again while it settles: straight into the next */return true;}if(!needSwing())return true;const tp=!!fp.tp,x=toolTarget(kind);
  hotUse(kind);const C={kind,t:0,tp,face:0,hit:false,stuck:false,want:want||null};
  if(x){/* something to hit in front of you: turn to it (third person) and take the small step that lands the head on it */
    const H=x.H;if(tp){const up=fp.p.clone().normalize(),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),to=H.flat.clone().addScaledVector(up,-H.flat.dot(up)).normalize();
      C.face=Math.atan2(new V3().crossVectors(fw,to).dot(up),fw.dot(to));}
    const reach=tp?(ax?.82:.85):(ax?1.0:1.05);
    if(H.dist>reach){const up=fp.p.clone().normalize(),dir=H.p.clone().sub(playerFeet());dir.addScaledVector(up,-dir.dot(up)).normalize();
      C.from=up;C.to=up.clone().applyAxisAngle(new V3().crossVectors(up,dir).normalize(),(H.dist-reach)/R).normalize();}}
  if(ax)AXE.chop=C;else PICK.mine=C;tone(ax?300:260,ax?520:480,.2,'sine',.02,.04);return true;}
/* the tree (axe) or boulder (pickaxe) you're looking at, if it's close enough to hit. One right in front of you counts too: in
   third person the crosshair looks past his shoulder, and in first person it can pass just over a low boulder */
function toolTarget(kind){const type=kind==='axe'?'pine':'boulder',reach=kind==='axe'?AXE_REACH:PICK_REACH;
  const on=(rec,def)=>{const T=treeObjOf(rec);if(!T?.o)return null;const H=kind==='axe'?trunkHit(T.o):rockHit(T.o);return H.dist<=reach?{rec,def,T,H}:null;};
  aimCenter();const r=ripeAt(4.5);if(r&&r.rec.type===type){const q=on(r.rec,r.def);if(q)return q;}
  let best=null;const cone=fp.tp?.76:.93,feet=playerFeet(),up=feet.clone().normalize(),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize();
  for(const rec of Object.values(state.items)){if(rec.type!==type||rec.bp||!rec.p)continue;const def=ITEM_BY[type],d=new V3(...rec.p).normalize();if(d.dot(up)<Math.cos(4/R)||growP(rec,def.grow)<1)continue;
    const v=d.multiplyScalar(R).sub(feet);v.addScaledVector(up,-v.dot(up));if(v.normalize().dot(fw)<cone)continue;const q=on(rec,def);if(q&&(!best||q.H.dist<best.H.dist))best=q;}
  return best;}
/* enemies the tool's head reaches at the end of the stroke: in front of you, within arm's length of their hitbox */
var MELEE_REACH=1.75,MELEE_DMG=2;
function meleeHit(kind){const feet=playerFeet(),up=feet.clone().normalize(),chest=feet.clone().addScaledVector(up,1),look=(fp.tp?fp.f:camera.getWorldDirection(new V3())).clone();look.addScaledVector(up,-look.dot(up)).normalize();
  let n=0;/* something with parts (grp): only the part you're facing best */const ey=fp.tp?chest:camera.position,lk=fp.tp?look:camera.getWorldDirection(new V3()),best=new Map();for(const E of ENEMIES)if(E.grp){const v=E.pos().sub(ey),d=v.length(),a=v.angleTo(lk)+d*.12;const b=best.get(E.grp);if(!b||a<b[1])best.set(E.grp,[E,a]);}
  for(const E of ENEMIES.slice()){if(E.grp&&best.get(E.grp)?.[0]!==E)continue;const p=E.pos(),r=E.r||.5,v=p.clone().sub(chest),h=v.dot(up);if(Math.abs(h)>r+1.1)continue;v.addScaledVector(up,-h);const d=v.length();if(d-r>MELEE_REACH)continue;
    if(d>.4&&Math.acos(Math.max(-1,Math.min(1,v.dot(look)/d)))>Math.atan2(r+.35,d))continue;
    try{E.hit({dmg:MELEE_DMG*buffMul('dmg'),p,dir:look.clone(),melee:kind});n++;}catch(e){console.warn(e);}}
  if(n){AXE.shake=.03;try{noise(.09,520,1,.35,'lowpass');tone(190,80,.12,'square',.07);sample('impact-deep-hard',{g:.35,rate:1.6});}catch(e){}}return n;}
/* the end of the stroke: whatever is there now takes the hit */
function toolImpact(C){C.hit=true;if(!fp)return;
  if(typeof bossMelee==='function'&&bossMelee(true)){AXE.shake=.04;swKickGo(1);return;}
  if(meleeHit(C.kind)){swKickGo(.8);return;}
  const x=toolTarget(C.kind);if(x){C.stuck=true;swKickGo(1);Object.assign(C,{x,key:x.T.k,o:x.T.o,H:x.H});(C.kind==='axe'?axeImpact:pickImpact)(C);return;}
  swKickGo(-.45);if(C.want)toast(C.kind==='axe'?'Step closer to the tree to chop it':'Step closer to the boulder to mine it');}
/* the view is thrown by it: a hit jolts it to the left and back with a wobble, a miss (k below 0) only sways after the tool */
var swKick={t:9,k:0};function swKickGo(k){swKick.t=0;swKick.k=k;}
{const v0=vitKick;vitKick=function(cam){v0(cam);const t=swKick.t,k=swKick.k;if(t>.5||!fp||SET.shake===false)return;const a=(fp.tp?.35:1)*Math.abs(k);
  if(k>0){const e=Math.exp(-t*11)*a;cam.rotateZ(.034*e*Math.sin(t*38+.5));cam.rotateY(.022*e*Math.cos(t*34));cam.rotateX(-.012*e*Math.cos(t*46));}
  else{const e=Math.sin(Math.PI*Math.min(1,t/.42))*a;cam.rotateZ(.03*e);cam.rotateY(.016*e);}};}
/* one frame of a swing; returns true once it's over */
function toolSwingTick(C,dt){const t0=C.t;C.t+=dt;if(t0<CH.up&&C.t>=CH.up)toolWhoosh();if(C.to&&fp&&C.t<=CH.up+CH.swing+.02){const k=ease(Math.min(1,C.t/(CH.up+CH.swing)));fp.p.copy(C.from).lerp(C.to,k).normalize();}
  if(!C.hit&&C.t>=CH.up+CH.swing)toolImpact(C);return C.t>=CH.dur;}
/* a left click with the axe or pickaxe in hand always swings it */
function toolClick(){if(!fp||fp.inRocket||fp.dive||fp.sit||flight)return false;const h=heldItem();if(h==='hoverboard')return boardRide();if(h==='axe'&&AXE.tpl||h==='pickaxe'&&PICK.tpl)return toolSwing(h);return false;}
/* over: the next one follows at once if you clicked meanwhile or are still holding the button down */
var SWH={on:false};addEventListener('pointerdown',e=>{if(e.button===0&&e.target===canvas)SWH.on=true;},true);for(const n of['pointerup','pointercancel','blur'])addEventListener(n,e=>{if(n!=='pointerup'||e.button===0)SWH.on=false;},true);
function toolNext(C){if((C.next||SWH.on)&&fp&&!fp.inRocket&&!fp.dive&&!fp.sit&&!flight&&!dlg&&!mousePanel()&&heldItem()===C.kind)toolSwing(C.kind);}
function axeTick(dt){const C=AXE.chop;if(toolSwingTick(C,dt)){AXE.chop=null;toolNext(C);}}
function axeImpact(C){const{H,x,key,o}=C;
  sfx('chop');noise(.06,2600,1,.25,'highpass');AXE.shake=.03;
  axeChips(H.p,H.n,H.tu,20,[0xe9cf9e,0xd8b47c,0xf3e2bd,0x5b4330]);
  const N=AXE.notches.get(key)||{n:0};N.n++;AXE.notches.set(key,N);
  if(N.n<AXE_HITS){axeNotch(o,N,H);return;}
  /* felled */
  AXE.notches.delete(key);if(N.mesh){N.mesh.parent?.remove(N.mesh);N.mesh.geometry.dispose();}
  axeFell(o,H);const R_=profile.res,d=x.def;R_.wood+=d.value;R_.leaves++;x.rec.t0=Date.now();saveProfile();save();renderInv();
  setTimeout(()=>toast(`Timber! +${d.value} wood`,true),450);}

/* ---------- the chopping mark: a notch that deepens with every bite, curved onto the trunk ---------- */
let NOTCH_TEX=null;
function notchTex(){if(NOTCH_TEX)return NOTCH_TEX;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
  /* a horizontal V cut: the upper face in shadow, the lower face bright fresh wood with grain, ragged torn bark around it */
  const lens=(rx,ry,j)=>{x.beginPath();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=1+j*(Math.sin(a*5)*.05+Math.sin(a*11+1)*.035+Math.sin(a*23+2)*.02);x.lineTo(128+Math.cos(a)*rx*r,64+Math.sin(a)*ry*r*(Math.sin(a)>0?1.0:.9));}x.closePath();};
  lens(122,58,1);x.fillStyle='#3a2716';x.fill();                                   // torn bark lip
  lens(112,50,.7);x.save();x.clip();
  let g=x.createLinearGradient(0,14,0,64);g.addColorStop(0,'#8a6038');g.addColorStop(1,'#4a2e16');x.fillStyle=g;x.fillRect(0,0,256,64);   // upper face, in shadow
  g=x.createLinearGradient(0,64,0,118);g.addColorStop(0,'#b5834a');g.addColorStop(.3,'#e0ad6c');g.addColorStop(1,'#c99a5e');x.fillStyle=g;x.fillRect(0,64,256,64); // lower face, catching the light
  x.globalAlpha=.35;for(let i=0;i<26;i++){x.strokeStyle=i%3?'#9c6c3a':'#f0c88e';x.lineWidth=1+Math.random()*1.5;x.beginPath();const y=66+Math.random()*50;x.moveTo(0,y);x.bezierCurveTo(80,y+Math.random()*6-3,170,y+Math.random()*6-3,256,y+Math.random()*4-2);x.stroke();}
  for(let i=0;i<14;i++){x.strokeStyle='#6e4c2c';x.lineWidth=1;x.beginPath();const y=20+Math.random()*40;x.moveTo(0,y);x.lineTo(256,y+Math.random()*8-4);x.stroke();}
  x.globalAlpha=1;x.fillStyle='rgba(30,18,8,.85)';x.fillRect(0,61,256,5);            // the dark crease where the faces meet
  for(let i=0;i<40;i++){x.fillStyle=`rgba(${60+Math.random()*40},${40+Math.random()*25},20,.7)`;const a=Math.random()*Math.PI*2;x.fillRect(128+Math.cos(a)*(100+Math.random()*14),64+Math.sin(a)*(40+Math.random()*10),3+Math.random()*5,2+Math.random()*3);}
  x.restore();
  NOTCH_TEX=new THREE.CanvasTexture(c);NOTCH_TEX.colorSpace=THREE.SRGBColorSpace;NOTCH_TEX.anisotropy=4;return NOTCH_TEX;}
function axeNotch(o,N,H){/* geometry in the tree's own space: an arc around the trunk axis, at the bite */
  if(!N.lp){N.lp=o.worldToLocal(H.p.clone());const r=Math.hypot(N.lp.x,N.lp.z);N.r=r;N.th=Math.atan2(N.lp.x,N.lp.z);}
  const k=N.n/AXE_HITS,w=.14+.14*k,hh=.065+.07*k,r=N.r+.006,S=10,pos=[],uv=[],idx=[];
  for(let j=0;j<=1;j++)for(let i=0;i<=S;i++){const s=i/S-.5,th=N.th+s*w/Math.max(r,.04),bulge=1;
    pos.push(Math.sin(th)*r*bulge,N.lp.y+(j-.5)*hh,Math.cos(th)*r*bulge);uv.push(i/S,j);}
  for(let i=0;i<S;i++){const a=i,b=i+1,c=S+2+i,d=S+1+i;idx.push(a,b,c,a,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  if(!N.mesh){N.mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:notchTex(),transparent:true,alphaTest:.05,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide}));o.add(N.mesh);}
  else{N.mesh.geometry.dispose();N.mesh.geometry=geo;}}

/* ---------- wood chips and splinters flying off the bite ---------- */
const CHIP_GEO=new THREE.BoxGeometry(1,1,1),CHIP_M=new Map();
function chipMat(c){if(!CHIP_M.has(c))CHIP_M.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.9}));return CHIP_M.get(c);}
function axeChips(p,n,up,count,cols){for(let i=0;i<count;i++){const m=new THREE.Mesh(CHIP_GEO,chipMat(cols[i%cols.length]));
    const long=Math.random()<.35;m.scale.set(long?.016:.045,long?.09:.016,long?.016:.032).multiplyScalar(.7+Math.random()*.6);m.position.copy(p).addScaledVector(n,.02);
    m.quaternion.random();const side=new V3().crossVectors(up,n).normalize();
    const v=n.clone().multiplyScalar(1.2+Math.random()*1.8).addScaledVector(up,.6+Math.random()*1.6).addScaledVector(side,(Math.random()-.5)*2.4);
    scene.add(m);AXE.fx.push({m,v,w:new V3().randomDirection().multiplyScalar(8+Math.random()*14),t:0,life:.9+Math.random()*.6});}}
function axeFxTick(dt){for(let i=AXE.fx.length-1;i>=0;i--){const F=AXE.fx[i];F.t+=dt;
    if(F.fall){fellStep(F,dt);if(F.done){scene.remove(F.piv);AXE.fx.splice(i,1);}continue;}
    const up=F.m.position.clone().normalize(),gr=groundH(up)+R;
    if(F.m.position.length()>gr+.01){F.v.addScaledVector(up,-9.8*dt);F.m.position.addScaledVector(F.v,dt);F.m.rotateOnAxis(_v[7].copy(F.w).normalize(),F.w.length()*dt);}
    else{F.m.position.copy(up.multiplyScalar(gr+.005));F.v.set(0,0,0);F.w.multiplyScalar(.5);}
    if(F.t>F.life)F.m.scale.multiplyScalar(Math.pow(.002,dt));
    if(F.t>F.life+.7){scene.remove(F.m);AXE.fx.splice(i,1);}}}

/* ---------- timber! the tree topples away from you, crashes down and breaks up into a puff of needles and chips ---------- */
function axeFell(o,H){const top=o.children.find(c=>c.isGroup&&c.children.length)||o.children[0];if(!top)return;
  o.updateMatrixWorld(true);const piv=new THREE.Group(),tb=o.getWorldPosition(new V3());piv.position.copy(tb);o.getWorldQuaternion(piv.quaternion);
  const copy=top.clone(true);copy.position.copy(top.position);copy.quaternion.copy(top.quaternion);copy.scale.copy(top.scale);piv.add(copy);scene.add(piv);
  const away=H.flat.clone().normalize(),axisW=new V3().crossVectors(H.tu,away).normalize(),axisL=axisW.clone().applyQuaternion(piv.quaternion.clone().invert());
  AXE.fx.push({fall:true,piv,q0:piv.quaternion.clone(),axisL,t:0,tu:H.tu,away,tb,h:Math.max(1.2,3*top.scale.y)});
  tone(180,120,.6,'sawtooth',.03);noise(1.1,500,.5,.12,'lowpass');}
function fellStep(F,dt){const T1=1.25,k=Math.min(1,F.t/T1),a=1.5*k*k*k+(F.t>T1?Math.max(0,.08*Math.exp(-(F.t-T1)*7)*Math.sin((F.t-T1)*22)):0);
  F.piv.quaternion.copy(F.q0).multiply(new THREE.Quaternion().setFromAxisAngle(F.axisL,a));
  if(F.t>=T1&&!F.thud){F.thud=1;noise(.5,300,1,.5,'lowpass');tone(90,40,.4,'sine',.4);AXE.shake=.05;
    const land=F.tb.clone().addScaledVector(F.away,F.h*.6).normalize();const p=land.multiplyScalar(R+groundH(land)+.15);
    axeChips(p,F.tu,F.away,18,[0x3d6b2d,0x2f5a26,0x5b4330,0xd8b47c]);}
  if(F.t>T1+.45){const s=Math.max(0,1-(F.t-T1-.45)/.35);F.piv.scale.setScalar(Math.max(.001,s));if(s<=0)F.done=true;}}

/* ---------- crafting: haft, then the stone seated in the split, then the rope really wraps on, cinches, and the axe lands ---------- */
function craftAxe(done,kind='axe'){const NAME=kind[0].toUpperCase()+kind.slice(1);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe6eeff,0x4a3a2a,1.25));
  const key=new THREE.DirectionalLight(0xfff1dc,2.8);key.position.set(1.5,2.5,3);sc.add(key);const rim=new THREE.DirectionalLight(0xbfd4ff,1.4);rim.position.set(-2,1.5,-2.5);sc.add(rim);
  const cm=new THREE.PerspectiveCamera(32,360/270,.02,20);
  const holder=new THREE.Group();sc.add(holder);const a=axeClone(true,tkCraft(kind));holder.add(a);
  const stone=a.userData.stone,s0=a.userData.stone0,rope=a.userData.rope,piv=a.userData.piv,ropeM=tkRopeM();
  const idx=rope.geometry.index,SEG=48,nSeg=Math.floor(idx.count/SEG),P=rope.geometry.attributes.position;
  rope.geometry.setDrawRange(0,0);stone.visible=false;
  /* the free end of the rope, feeding onto the wrap from off to the side */
  let feed=null;const feedEnd=new V3(.55,-.5,.35);
  const tipAt=c=>{const v=new V3(),t=new V3();let n=0;for(let k=Math.max(0,c-SEG);k<c;k++){t.fromBufferAttribute(P,idx.getX(k));v.add(t);n++;}return n?v.multiplyScalar(1/n).applyMatrix4(rope.matrixWorld):null;};
  const qFlat=axeQ(new V3(1,0,0),new V3(0,1,0)),qHero=axeQ(new V3(.55,.83,0),new V3(-.83,.55,.0));
  const camFar=[new V3(.0,.02,1.32),new V3(0,0,0)],camNear=[new V3(.19,.16,.62),new V3(.19,.05,0)],camFin=[new V3(0,.03,1.12),new V3(0,.02,0)];
  const T={drop:.6,stone:[.6,1.45],wrap:[1.55,4.35],cinch:[4.35,4.85],fin:[4.85,5.9],end:6.5};
  const msg=m=>{if($('craftT').textContent!==m)$('craftT').textContent=m;};
  let t=0,last=performance.now(),tick=0,clack=0,cinched=0,landed=0;
  const step=()=>{const now=performance.now();t+=Math.min(.05,(now-last)/1000);last=now;
    /* 1. the haft drops in, lying flat */
    const kd=Math.min(1,t/T.drop);holder.quaternion.copy(qFlat);holder.position.set(-.17,.45*(1-easeOut(kd))-(kd>=1?.012*Math.exp(-(t-T.drop)*9)*Math.sin((t-T.drop)*30):0),0);
    if(t<T.drop)msg('Laying out the haft…');
    /* 2. the stone swings in and slides into the split */
    if(t>=T.stone[0]){stone.visible=true;const k=Math.min(1,(t-T.stone[0])/(T.stone[1]-T.stone[0])),e=easeOut(k);
      stone.position.copy(s0).add(_v7.set(.012+.33*(1-e),.05*(1-e),.22*(1-e)*(1-e)));stone.rotation.set(0,(1-e)*2.4,(1-e)*.8);
      if(k>=1&&!clack){clack=1;tone(900,500,.06,'square',.06);noise(.05,2500,1,.2,'highpass');}
      if(t<T.stone[1])msg('Seating the stone…');}
    /* 3. the rope wraps on, loose at first */
    const kw=Math.max(0,Math.min(1,(t-T.wrap[0])/(T.wrap[1]-T.wrap[0]))),ew=kw<.08?kw*kw/.16:kw>.92?1-(1-kw)*(1-kw)/.16:kw;
    const loose=t<T.cinch[0]?1.13:1;
    if(t>=T.wrap[0]&&t<T.cinch[0]){piv.scale.set(loose,1,loose);const c=Math.max(1,Math.floor(ew*nSeg))*SEG;rope.geometry.setDrawRange(0,c);msg('Lashing it with rope…');
      holder.updateMatrixWorld(true);const tip=tipAt(c);
      if(tip){const mid=tip.clone().lerp(feedEnd,.5).add(_v7.set(0,-.12,.05)),curve=new THREE.QuadraticBezierCurve3(tip,mid,feedEnd);
        if(feed){feed.geometry.dispose();feed.geometry=new THREE.TubeGeometry(curve,40,.0031,7,false);}else{feed=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.0031,7,false),ropeM);sc.add(feed);}}
      if((tick+=1)%9===0)noise(.07,1800+Math.random()*900,.8,.06,'bandpass');}
    if(t>=T.cinch[0]&&feed){sc.remove(feed);feed.geometry.dispose();feed=null;rope.geometry.setDrawRange(0,Infinity);}
    /* 4. cinch: the binding pulls tight and drags the stone home */
    if(t>=T.cinch[0]){const k=Math.min(1,(t-T.cinch[0])/(T.cinch[1]-T.cinch[0])),e=easeOut(k),over=Math.sin(k*Math.PI)*.025;
      const s=1.13-.13*e-over;piv.scale.set(s,1,s);stone.position.copy(s0).add(_v7.set(.012*(1-e),0,0));stone.rotation.set(0,0,.05*Math.sin(k*Math.PI*3)*(1-k));
      if(!cinched){cinched=1;tone(150,70,.3,'sawtooth',.06);noise(.25,900,1,.15,'bandpass');}if(t<T.cinch[1])msg('Cinching it tight…');}
    /* 5. the finished axe swings up and lands with a thunk */
    let cf=t<T.wrap[0]?0:t<T.wrap[0]+.6?ease((t-T.wrap[0])/.6):t<T.cinch[1]?1:t<T.fin[0]+.6?1-ease((t-T.cinch[1])/.6):0;
    if(t>=T.fin[0]){const k=Math.min(1,(t-T.fin[0])/(T.fin[1]-T.fin[0]));
      holder.quaternion.slerpQuaternions(qFlat,qHero,ease(Math.min(1,k*1.4)));
      const drop=k<.62?-.12*Math.sin(k/.62*Math.PI)*.6:0,bounce=k>=.62?-.03*Math.exp(-(k-.62)*14)*Math.abs(Math.sin((k-.62)*28)):0;
      const kh=ease(Math.min(1,k*1.4));holder.position.set(-.17+.03*kh,-.12*kh+drop+bounce,0);
      if(k>=.62&&!landed){landed=1;tone(110,55,.25,'sine',.35);noise(.12,600,1,.25,'lowpass');sfx('craft');msg(NAME+' crafted!');tkCraftLand(a,kind);}}
    const kf=t<T.fin[0]?0:ease(Math.min(1,(t-T.fin[0])/.8)),A0=_v6.lerpVectors(camFar[0],camFin[0],kf),L0=_v8.lerpVectors(camFar[1],camFin[1],kf);
    cm.position.lerpVectors(A0,camNear[0],cf);cm.lookAt(_v7.lerpVectors(L0,camNear[1],cf));
    craftR.render(sc,cm);
    if(t<T.end)requestAnimationFrame(step);else{$('craft').hidden=true;rope.geometry.dispose();if(feed)feed.geometry.dispose();done();}};
  requestAnimationFrame(step);}
const _v6=new V3(),_v7=new V3(),_v8=new V3();
