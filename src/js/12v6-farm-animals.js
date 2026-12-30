/* ---- 12v6 the farm animals and the beehive: 'cow' (milk), 'bull' (beef, shaggy), 'turkey' and 'beehive' (honey), cat 'farm' ----
   They earn like the chicken: `grow` seconds from rec.t0, then money and the ingredient (foodYield, 12v4) through harvest (10) or autoHarvest (12v). Nothing of
   theirs is saved but t0. Models: blender/animals/make_animals.py → models/an_cow|an_bull|an_turkey|an_hive.glb, voices: tools/farm/sounds.py → sounds/an-*.
   · Each is ONE skinned mesh (`anKind(k)`: every part of the model merged, shared by all of its kind, a bone per part at its `pivot`) plus its ink shell. Hoses bend because
     their points hang on two or three bones: legs top → `…k` (knee) → the hoof (AN_SOFT), the neck Body → NeckM → Head, the tail T1..T3. There's also a coarse index (`lo`, `inkLo`) for further off.
   · `anMake(kind,rec)` → group whose anim runs `AN_DO[kind](A,p,dt)`: poses `A.b[bone]` (position, rotation, scale) from what it's doing (`A.mode`, picked by `anIdle`). The coarse one from AN_NEAR m, no ink from
     AN_INK, and from AN_FAR it stands still. A step or two about its spot (`anWalk`), never further than AN_ROAM, so it stays on the squares it covers.
   · The bull and the turkey grow with p: calf (the same model, small, a big head, no horns) and chick (its own parts Chick_*, until AN_HATCH). When t0 is reset by a harvest they turn back into
     a little one in a puff of cloud (`anPuff`); the cow's milk and the honey go down and everybody hops (`A.joy`). Ready = the crops' star over it, the churn foaming over, honey running, a jar.
   · Sounds: one voice at a time on the whole farm (`AN.next`), and the bees' hum from the nearest hive. */
var AN={k:{},next:0,hum:0,n:0};
const AN_NEAR=12,AN_INK=48,AN_FAR=60,AN_ROAM={cow:.24,bull:.24,turkey:.34},AN_HATCH=.28;
const AN_DEF={cow:{name:'Dairy cow',price:400,grow:300,value:45,crop:'milk'},bull:{name:'Highland bull',price:600,grow:900,value:160,crop:'beef'},
  turkey:{name:'Turkey',price:300,grow:900,value:110,crop:'turkey'},beehive:{name:'Beehive',price:250,grow:240,value:35,crop:'honey'}};
Object.assign(RAD,{cow:.85,bull:.9,turkey:.6,beehive:.8});
const anS=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},anSp=u=>u<=0?0:u>=1?1:1-Math.pow(1-u,2)*Math.cos(u*9);/* pops up a little too far, then settles */
/* which bones a part's points hang on when it isn't just its own: (x,y,z) → [bone,weight, ...]. y up, z forward */
const anHose=(u,a,m,b)=>{u=Math.min(1,Math.max(0,u));return[a,(1-u)*(1-u),m,2*u*(1-u),b,u*u];};
function anQuad(z0,neck,tail){const S={};for(const l of['LegFL','LegFR','LegBL','LegBR'])S[l]=(x,y)=>anHose(anS(.02,1,1-(y-.10)/(neck.leg-.10)),'Body',l+'k',l);
  S.Neck=(x,y,z)=>anHose(((z-neck.a[1])*(neck.b[1]-neck.a[1])+(y-neck.a[0])*(neck.b[0]-neck.a[0]))/((neck.b[0]-neck.a[0])**2+(neck.b[1]-neck.a[1])**2),'Body','NeckM','Head');
  S.Tail=(x,y,z)=>{const u=z>-.70&&y>.95?0:Math.min(1,(1.0-y)/.52);return u<.5?['T1',1-u*2,'T2',u*2]:['T2',2-u*2,'T3',u*2-1];};return S;}
const AN_SPEC={
  cow:{model:'an_cow',soft:anQuad(0,{leg:.72,a:[.95,.36],b:[1.17,.62]}),drop:/^$/,
    up:{NeckM:'Body',Head:'Body',T1:'Body',T2:'T1',T3:'T2',Collar:'NeckM',Bell:'Collar',Jaw:'Head',EarL:'Head',EarR:'Head',LidL:'Head',LidR:'Head',Prop_churn:0,Prop_milk:'Prop_churn'},
    at:{Body:[0,.86,0],Head:[0,1.10,.60],NeckM:[0,1.05,.49],T1:[0,1.02,-.60],T2:[0,.86,-.765],T3:[0,.66,-.765],Prop_churn:[.62,0,.42]}},
  bull:{model:'an_bull',soft:anQuad(0,{leg:.70,a:[.98,.40],b:[1.16,.70]}),drop:/^$/,
    up:{NeckM:'Body',Head:'Body',T1:'Body',T2:'T1',T3:'T2',Jaw:'Head',EarL:'Head',EarR:'Head',LidL:'Head',LidR:'Head',Horn:'Head'},
    at:{Body:[0,.86,0],Head:[0,1.08,.68],NeckM:[0,1.06,.55],T1:[0,1.02,-.60],T2:[0,.84,-.765],T3:[0,.62,-.765]}},
  turkey:{model:'an_turkey',drop:/^Chick_/,soft:{LegL:(x,y)=>anHose(anS(.02,1,1-(y-.05)/.26),'Body','LegLk','LegL'),LegR:(x,y)=>anHose(anS(.02,1,1-(y-.05)/.26),'Body','LegRk','LegR'),
      Neck:(x,y)=>anHose((y-.60)/.30,'Body','NeckM','Head')},
    up:{NeckM:'Body',Head:'Body',Jaw:'Head',Snood:'Head',Wattle:'Head',LidL:'Head',LidR:'Head',WingL:'Body',WingR:'Body',...Object.fromEntries([...Array(11)].map((_,i)=>['Fan'+i,'Body']))},
    at:{Body:[0,.46,0],NeckM:[0,.74,.27]}},
  chick:{model:'an_turkey',drop:/^(?!Chick_)/,soft:{},up:{Chick_Head:'Chick_Body',Chick_WingL:'Chick_Body',Chick_WingR:'Chick_Body'},at:{Chick_Body:[0,.09,0]}},
  hive:{model:'an_hive',drop:/^Bee_/,soft:{},up:{Honey:'Hive'},at:{Hive:[0,.39,0]}}};
/* everything of a kind that all its animals share: {full, lo, ink, bones:[{n,up,p}], box, ...} (null until the model is here) */
function anKind(k){if(AN.k[k])return AN.k[k];const S=AN_SPEC[k],sc=MODEL[S.model];if(!sc)return null;
  const bones=[],ix={},bone=(n,p)=>{if(ix[n]!=null)return ix[n];const up=S.up[n];if(up)bone(up,S.at[up]);p=S.at[n]||p||[0,0,0];ix[n]=bones.length;bones.push({n,up:up?ix[up]:-1,p});return ix[n];};
  const parts=[];sc.traverse(o=>{if(o.isMesh&&!S.drop.test(o.name))parts.push(o);});const piv={};for(const o of parts)piv[o.name]=o.userData.pivot;
  for(const n in S.at)bone(n);for(const n in S.up)bone(n,piv[n]);for(const o of parts)if(!/^(Neck|Tail)$/.test(o.name)){const s=/^Leg/.test(o.name);bone(o.name,piv[o.name]);if(s&&S.soft[o.name]){const q=piv[o.name];bone(o.name+'k',[q[0],k==='turkey'?.17:.36,q[2]]);}}
  const P=[],N=[],C=[],I=[],W=[],X=[],Y=[],AS=[];
  for(const o of parts){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,b0=P.length/3,f=S.soft[o.name],own=ix[o.name];
    /* the ink pushes out along normals smoothed over the seams, or it would gape at them */
    const M=new Map(),key=i=>Math.round(p.getX(i)*2e3)+'_'+Math.round(p.getY(i)*2e3)+'_'+Math.round(p.getZ(i)*2e3);for(let i=0;i<p.count;i++){const q=key(i),s=M.get(q)||[0,0,0];s[0]+=n.getX(i);s[1]+=n.getY(i);s[2]+=n.getZ(i);M.set(q,s);}
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=M.get(key(i)),l=Math.hypot(...s)||1;P.push(x,y,z);N.push(n.getX(i),n.getY(i),n.getZ(i));AS.push(s[0]/l,s[1]/l,s[2]/l);C.push(c.getX(i),c.getY(i),c.getZ(i));
      const w=f?f(x,y,z):[o.name,1];for(let q=0;q<4;q++){I.push(q*2<w.length?ix[w[q*2]]:0);W.push(q*2<w.length?w[q*2+1]:0);}}
    const id=g.index?g.index.array:[...Array(p.count).keys()];for(const v of id)X.push(b0+v);
    /* the coarse one: points of a part and colour within a small cube become one */
    const cell=k==='chick'?.02:k==='turkey'?.026:.036,G=new Map(),to=i=>{const q=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v/cell)).join()+'|'+[c.getX(i),c.getY(i),c.getZ(i)].map(v=>Math.round(v*4)).join();if(!G.has(q))G.set(q,i);return G.get(q);};
    for(let i=0;i<id.length;i+=3){const a=to(id[i]),b=to(id[i+1]),d=to(id[i+2]);if(a!==b&&b!==d&&a!==d)Y.push(b0+a,b0+b,b0+d);}}
  const F=(a,n)=>new THREE.Float32BufferAttribute(a,n),full=new THREE.BufferGeometry(),lo=new THREE.BufferGeometry(),ink=new THREE.BufferGeometry(),inkLo=new THREE.BufferGeometry();
  full.setAttribute('position',F(P,3));full.setAttribute('normal',F(N,3));full.setAttribute('color',F(C,3));full.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(I,4));full.setAttribute('skinWeight',F(W,4));full.setIndex(X);
  for(const a in full.attributes)lo.setAttribute(a,full.attributes[a]);lo.setIndex(Y);for(const a of['position','skinIndex','skinWeight'])ink.setAttribute(a,full.attributes[a]);ink.setAttribute('normal',F(AS,3));ink.setIndex(full.index);for(const a in ink.attributes)inkLo.setAttribute(a,ink.attributes[a]);inkLo.setIndex(lo.index);
  full.computeBoundingBox();const box=full.boundingBox,sph=new THREE.Sphere(new V3(0,.7,0),2.1);for(const g of[full,lo,ink,inkLo]){g.boundingBox=box;g.boundingSphere=sph;}
  return AN.k[k]={k,full,lo,ink,inkLo,bones,box,sph,inv:bones.map(b=>new THREE.Matrix4().makeTranslation(-b.p[0],-b.p[1],-b.p[2]))};}
function anMats(){if(AN.m)return AN.m;const d=new Uint8Array([104,104,104,255,184,184,184,255,255,255,255,255]),gr=new THREE.DataTexture(d,3,1);gr.needsUpdate=true;
  const ink=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0105}},fragmentShader:'void main(){gl_FragColor=vec4(.055,.04,.05,1.);}',
    vertexShader:`uniform float uW;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){vec3 objectNormal=normal,transformed=position;\n#ifdef USE_INSTANCING\nmat4 I_=instanceMatrix;\n#else\nmat4 I_=mat4(1.);\n#endif
#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*I_*vec4(transformed+normalize(objectNormal+1e-6)*uW,1.);}`});
  const beeInk=ink.clone(),smallInk=ink.clone();beeInk.uniforms.uW.value=.0042;smallInk.uniforms.uW.value=.0050;
  return AN.m={toon:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gr}),ink,beeInk,smallInk,puff:new THREE.MeshToonMaterial({color:0xfffaf0,gradientMap:gr})};}
/* the mesh with its skeleton: {g, m, k, b: name → bone (its rest place in .p0)} */
const _anR=new THREE.Ray(),_anI=new THREE.Matrix4(),_anP=new V3();
function anBody(kind,rec){const K=(rec&&AN.breed&&AN.breed(kind,rec))||anKind(kind),/* breeds: 13zx-farm */M=anMats(),m=new THREE.SkinnedMesh(K.full,M.toon),k=new THREE.SkinnedMesh(K.ink,kind==='chick'?M.smallInk:M.ink),b={},B=K.bones.map(d=>{const o=new THREE.Bone();o.name=d.n;b[d.n]=o;return o;}),g=new THREE.Group();
  K.bones.forEach((d,i)=>{const u=d.up<0?[0,0,0]:K.bones[d.up].p;B[i].position.set(d.p[0]-u[0],d.p[1]-u[1],d.p[2]-u[2]);B[i].p0=B[i].position.clone();B[i].rest=d.p;(d.up<0?g:B[d.up]).add(B[i]);});
  const sk=new THREE.Skeleton(B,K.inv);m.bind(sk,new THREE.Matrix4());k.bind(sk,new THREE.Matrix4());for(const q of[m,k]){q.boundingBox=K.box;q.boundingSphere=K.sph;g.add(q);}
  k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};m.castShadow=m.receiveShadow=true;
  /* clicking it: a box is plenty (three would bend every triangle on the CPU) */
  m.raycast=(rc,out)=>{_anR.copy(rc.ray).applyMatrix4(_anI.copy(m.matrixWorld).invert());if(!_anR.intersectBox(K.box,_anP))return;const point=_anP.clone().applyMatrix4(m.matrixWorld),distance=rc.ray.origin.distanceTo(point);if(distance>=rc.near&&distance<=rc.far)out.push({distance,point,object:m,face:{a:0,b:1,c:2,normal:new V3(0,1,0),materialIndex:0}});};
  return{g,m,k,K,b};}
const _anE=new THREE.Euler(),_anQ=new THREE.Quaternion();
const anRot=(b,x,y=0,z=0)=>b.quaternion.setFromEuler(_anE.set(x,y,z)),anPos=(b,x,y,z)=>b.position.set(b.p0.x+x,b.p0.y+y,b.p0.z+z);
/* the hose bone halfway along the neck: half of the head's turn and way (arch = how much it bows) */
function anNeck(A,arch=0){const h=A.b.Head,n=A.b.NeckM;_anQ.identity();n.quaternion.copy(h.quaternion).slerp(_anQ,.5);n.position.set((n.p0.x+(h.position.x-h.p0.x)*.5),n.p0.y+(h.position.y-h.p0.y)*.5+arch,n.p0.z+(h.position.z-h.p0.z)*.5+arch*.6);}
const anTo=(A,k,v,dt,s=4)=>A[k]=(A[k]||0)+(v-(A[k]||0))*(1-Math.exp(-dt*s));
/* a step or two about its spot: A.x/z/h where it is, A.w 0..1 how much it's walking, A.ph the steps: L = metres for a whole round of its legs; turning (`wd` m from the middle) takes steps too */
function anWalk(A,dt,sp,L,free,wd=.1){const X=A.to,x0=A.x,z0=A.z,h0=A.h;let mv=0;
  if(X){const dx=X[0]-A.x,dz=X[1]-A.z,d=Math.hypot(dx,dz);if(free&&d>.03){let e=Math.atan2(dx,dz)-A.h;e=Math.atan2(Math.sin(e),Math.cos(e));A.h+=Math.sign(e)*Math.min(Math.abs(e),dt*2.6);if(Math.abs(e)<.7)mv=1;}else if(d>.012)mv=Math.sign(dx*Math.sin(A.h)+dz*Math.cos(A.h))||1;
    if(!free)A.h+=(X[2]-A.h)*(1-Math.exp(-dt*1.6));
    if(d<=(free?.03:.012))A.to=null;else if(mv){const s=Math.min(d,sp*dt);if(free){A.x+=Math.sin(A.h)*s;A.z+=Math.cos(A.h)*s;const r=Math.hypot(A.x,A.z);if(r>A.roam){A.x*=A.roam/r;A.z*=A.roam/r;A.to=null;}}else{A.x+=dx/d*s;A.z+=dz/d*s;}}}
  A.L=L;A.dp=(Math.hypot(A.x-x0,A.z-z0)+Math.abs(A.h-h0)*wd)/L;A.ph+=(mv<0?-1:1)*A.dp;
  anTo(A,'w',mv?1:0,dt,9);}
/* a foot: it stands where it was put down (F.x/z/h, on the ground the animal stands on) until its turn comes (`ph` past .6 of the round) or it's left too far behind, then swings to where it will be needed; an animal that stops
   brings its feet under it one by one. b the foot's bone, s its size, lift how high (in its own size); → how high it is, 0..1 */
function anFoot(A,b,ph,s,lift,ex=0,ey=0){const c=Math.cos(A.h),n=Math.sin(A.h),X=b.rest[0]*s,Z=b.rest[2]*s,hx=A.x+c*X+n*Z,hz=A.z-n*X+c*Z,L=A.L||1,dp=A.dp||0;let F=b.ft;if(!F||Math.hypot(F.x-hx,F.z-hz)>L)F=b.ft={x:hx,z:hz,h:A.h,u:-1,vx:0,vz:0,px:hx,pz:hz,i:0};
  /* F.v: how far its place under the body goes in one round */if(dp>1e-5){const k=Math.min(1,dp*12),q=Math.max(L,Math.hypot(hx-F.px,hz-F.pz)/dp)/L;F.vx+=((hx-F.px)/dp/q-F.vx)*k;F.vz+=((hz-F.pz)/dp/q-F.vz)*k;F.i=0;}else F.i++;F.px=hx;F.pz=hz;
  const go=F.i<4,off=Math.hypot(F.x-hx,F.z-hz),f=ph-Math.floor(ph);A.up=A.up||0;
  if(F.u<0&&(go?(f>=.6&&off>.1*L)||off>.38*L:A.up<=0&&(off>.02*s||Math.abs(F.h-A.h)>.12))){F.u=0;F.tx=null;F.fx=F.x;F.fz=F.z;F.fh=F.h;A.up++;}
  let up=0;if(F.u>=0){F.u=Math.min(1,F.u+Math.max(dp/.4,go?0:.045));const e=anS(0,1,F.u),k=go?(1-F.u)*.4+.3:0;if(F.u<.75||F.tx==null){F.tx=hx+F.vx*k;F.tz=hz+F.vz*k;}F.x=F.fx+(F.tx-F.fx)*e;F.z=F.fz+(F.tz-F.fz)*e;F.h=F.fh+(A.h-F.fh)*e;up=Math.sin(F.u*Math.PI);if(F.u>=1){F.u=-1;up=0;A.up--;}}
  const dx=F.x-A.x,dz=F.z-A.z;anPos(b,(c*dx-n*dz)/s-b.rest[0],up*lift+ey,(n*dx+c*dz)/s-b.rest[2]+ex);anRot(b,up*.7+(ey>.02?.5:0),F.h-A.h);return up;}
function anLeg(A,n,ph,s,lift,ex=0,ey=0){const b=A.b[n],k=A.b[n+'k'];anFoot(A,b,ph,s,lift,ex,ey);const x=b.position.x-b.p0.x,y=b.position.y-b.p0.y,z=b.position.z-b.p0.z;anPos(k,x*.4,y*.55,z*.4+y*.55);}
function anLids(A,dt,shut=0){A.bl-=dt;if(A.bl<-.16){A.bl=1.6+Math.random()*4.5;if(Math.random()<.2)A.bl=.12;}const c=Math.max(shut,A.bl<0?Math.sin(-A.bl/.16*Math.PI):0);for(const n of['LidL','LidR'])A.b[n].scale.set(c>.03?1:0,Math.max(.001,c),c>.03?1:0);}
function anIdle(A,dt,list){A.tm-=dt;A.mt+=dt;if(A.tm>0)return;let s=0;for(const m of list)s+=m[1];let r=Math.random()*s;for(const m of list)if((r-=m[1])<=0){A.mode=m[0];A.tm=m[2]+Math.random()*(m[3]||m[2]);A.mt=0;break;}
  if(A.mode==='step'){const a=Math.random()*Math.PI*2,d=A.roam*Math.sqrt(Math.random());A.to=[Math.sin(a)*d,Math.cos(a)*d,(Math.random()-.5)*.6];}A.ly=(Math.random()-.5)*1.5;}
/* one voice at a time, and only near you */
function anVoice(A,name,rate=1,g=.5,reach=16){if(!fp||A.far>reach)return false;const n=performance.now()/1000;if(n<AN.next)return false;const k=hearK(A.g.getWorldPosition(new V3()),reach);if(k<.01)return false;AN.next=n+5+Math.random()*9;busIn('npc',()=>sample(name,{rate:rate*(.94+Math.random()*.12),g:g*k}));return true;}
function anSay(A,dt,f){A.vo-=dt;if(A.vo<0){A.vo=18+Math.random()*50;if(f()&&A.b.Jaw)A.talk=1.5;}if(A.talk>0)A.talk-=dt;}
/* a cartoon puff of cloud, gone in a moment */
function anPuff(A,y,r){const H=new THREE.Group();A.g.add(H);if(A.lf&&A.lf.on)FLF.over(A,H,0);const M=anMats(),L=[],G=AN.pg||(AN.pg=new THREE.IcosahedronGeometry(1,2));for(let i=0;i<9;i++){const a=i*2.4,m=new THREE.Mesh(G,M.puff),k=new THREE.Mesh(G,TOOL_INK);k.scale.setScalar(1.07);m.scale.setScalar(.001);k.userData.ink=1;m.add(k);m.raycast=k.raycast=()=>{};m.userData.noShadow=k.userData.noShadow=1;H.add(m);L.push([m,Math.sin(a),Math.cos(a),(i%3-1)*.6,.7+.5*((i*37)%10)/10]);}
  A.puff={t:0,L,y,r};}
function anPuffTick(A,dt){const F=A.puff;if(!F)return;F.t+=dt;const u=F.t/.75;if(u>=1){F.L[0][0].parent.removeFromParent();A.puff=null;return;}const e=1-(1-u)**3;for(const[m,x,z,y,s]of F.L){m.position.set(x*F.r*(.35+.9*e),F.y*(1+y*.7*e)+.25*e,z*F.r*(.35+.9*e));m.scale.setScalar(Math.max(.001,F.r*.55*s*Math.min(1,u*7)*(1-u**2.2)));}}
/* cow and bull: a = the model's own numbers */
function anCattle(A,p,dt,o){const b=A.b,T=A.T+=dt,gr=o.calf?anS(0,1,p):1,s=o.calf?.46+.54*gr:1;A.s=s;
  anIdle(A,dt,o.calf?[['chew',3,3,4],['graze',3,5,6],['look',2,2,3],['step',2.4,3],['toss',2,1.5,.6],['paw',1.2,1.8,.6]]:[['chew',4,3,5],['graze',4,6,7],['look',2.4,2,3],['step',2,3],['toss',.5,1.5,.5]]);
  if(A.joy>0&&A.mode==='graze')A.tm=0;anWalk(A,dt,.16,.46*s,false,.38*s);
  const gz=anTo(A,'gz',A.mode==='graze'&&A.joy<=0?1:0,dt,2.3),lk=anTo(A,'lk',A.mode==='look'?A.ly:0,dt,3),tl=anTo(A,'tl',A.talk>.25?1:0,dt,9),q=A.mode==='toss'&&A.mt<1.5?A.mt/1.5:0,ts=q?Math.sin(q*Math.PI)**.7:0;
  const j=A.joy>0?A.joy:0,hop=j?Math.abs(Math.sin(j*Math.PI*1.9))*Math.min(1,j*1.5):0,br=Math.sin(T*1.7),st=Math.sin(A.ph*Math.PI*4)*A.w;
  A.r.position.set(A.x,hop*.20*s,A.z);A.r.rotation.y=A.h;A.r.scale.setScalar(s*(j?1+.03*Math.sin(j*20):1));
  anPos(b.Body,Math.sin(A.ph*Math.PI*2)*.018*A.w,.006*br+.016*st-gz*.045-(j?.04*(1-hop):0),0);anRot(b.Body,gz*.10-.05*hop-ts*.05,lk*.06,Math.sin(A.ph*Math.PI*2)*.035*A.w);b.Body.scale.set(1+.008*br,1+.014*br+.05*hop,1);
  /* the head: down to the grass, up for a look, and a shake with a toss */
  const cr=gz*(.5+.5*Math.sin(T*3.1)),hs=o.calf?1.42-.42*gr:1;
  anRot(b.Head,gz*(.92+.10*cr)-ts*.45-tl*.38+.035*Math.sin(T*1.7+1)+(ts&&q>.5?.25*Math.sin(q*30)*(1-q):0),lk+gz*.22*Math.sin(T*.45),(ts?.42*Math.sin(q*Math.PI*5):0)+.05*Math.sin(T*.8)+lk*-.12);
  anPos(b.Head,gz*.05*Math.sin(T*.45),-gz*(o.dn-.03*cr)+ts*.07+tl*.05+.012*Math.sin(T*1.7+.6),gz*.17+tl*.03);b.Head.scale.setScalar(hs);anNeck(A,gz*.03);
  /* chewing the cud: down, across, up */
  const ch=(A.mode==='toss'?0:1)*(tl>.4?0:1),c=T*(gz>.5?7:5.2);anPos(b.Jaw,.020*Math.sin(c)*ch,-.020*(1+Math.cos(c))*.5*ch-tl*.035,0);anRot(b.Jaw,.10*(1+Math.cos(c))*.5*ch+tl*.42);
  A.er-=dt;if(A.er<0){A.er=.8+Math.random()*3.5;A.es=Math.random()<.5?1:-1;A.et=.3;}A.et-=dt;const fl=A.et>0?Math.sin(A.et/.3*Math.PI*3)*.45:0;
  anRot(b.EarL,0,A.es>0?fl:0,-.05+.06*br-ts*.3-hop*.5);anRot(b.EarR,0,A.es<0?fl:0,.05-.06*br+ts*.3+hop*.5);
  const sw=Math.sin(T*2.1+Math.sin(T*.6)),am=.30+.28*Math.sin(T*.37)+(j?.6:0);anRot(b.T1,-.05-(j?.5:0),0,sw*am*.6);anRot(b.T2,0,0,Math.sin(T*2.1-.8)*am);anRot(b.T3,0,0,Math.sin(T*2.1-1.6)*am*1.3);
  if(b.Bell)anRot(b.Bell,-gz*.7+.12*Math.sin(T*3+1)*(.3+A.w+gz*.5),0,.16*Math.sin(T*3.3)*(.25+A.w+ts*3+j));if(b.Collar)anRot(b.Collar,0,0,ts*.1);
  if(b.Horn){const h=o.calf?anS(.22,.95,p):1;b.Horn.scale.set(Math.max(.001,h),Math.max(.001,h),Math.max(.001,h));}
  const paw=A.mode==='paw'&&A.mt<1.8?A.mt/1.8:0,pw=paw?Math.max(0,Math.sin(paw*Math.PI*5)):0;
  for(const[n,h]of[['LegFL',0],['LegBR',.05],['LegFR',.5],['LegBL',.55]]){const z=n[3]==='F';anLeg(A,n,A.ph+h,s,.085,n==='LegFR'&&paw?.10-.20*(paw*2.5%1):hop*(z?.10:-.12),n==='LegFR'&&paw?pw*.10:0);}
  anLids(A,dt,Math.max(gz*.45,tl*.7,j>0?.0:0));}
const AN_DO={
  cow(A,p,dt){anCattle(A,p,dt,{dn:.60});const b=A.b,T=A.T,f=anS(.72,1,p),sh=A.joy>0?A.joy:0,C=b.Prop_churn;A.mk=A.mk==null?f:A.mk+(f-A.mk)*(1-Math.exp(-dt*6));
    b.Prop_milk.scale.setScalar(Math.max(.001,A.mk*(p>=1?1+.05*Math.sin(T*5):1)));C.position.y=C.p0.y+(sh?Math.abs(Math.sin(sh*9))*.10*Math.min(1,sh):0);anRot(C,0,0,p>=1?.03*Math.sin(T*9):0);C.scale.set(1,1+(p>=1?.03*Math.sin(T*9):0),1);
    anSay(A,dt,()=>anVoice(A,Math.random()<.65?'an-moo':'an-moo2',1,.42,17));},
  bull(A,p,dt){anCattle(A,p,dt,{dn:.56,calf:1});anSay(A,dt,()=>p<.4?anVoice(A,'an-moo',1.55,.3,13):anVoice(A,'an-bull',1.25-.27*p,.45,17));},
  turkey(A,p,dt){const T=A.T+=dt,ck=p<AN_HATCH;if(A.ck!==ck){if(A.ck!=null&&!ck){anPuff(A,.35,.34);A.pop2=0;}A.ck=ck;if(ck&&!A.C){A.C=anBody('chick',A.rec);A.r.add(A.C.g);}A.B.g.visible=!ck;if(A.C)A.C.g.visible=ck;}
    const j=A.joy>0?A.joy:0,hop=j?Math.abs(Math.sin(j*Math.PI*2.4))*Math.min(1,j*1.5):0;
    if(ck){const b=A.C.b,u=p/AN_HATCH,s=(1.0+.65*u)*(A.pop!=null&&A.pop<1?anSp(A.pop=Math.min(1,A.pop+dt*1.6)):1);anIdle(A,dt,[['step',4,1.6,1.4],['peck',3,1.6,1.4],['look',2,1,1.2],['flap',1.4,1]]);anWalk(A,dt,.34,.12*s,true,.05*s);
      const pk=anTo(A,'pk',A.mode==='peck'?.5+.5*Math.sin(T*13):0,dt,16),fl=A.mode==='flap'||j?1:0;A.r.position.set(A.x,hop*.16*s,A.z);A.r.rotation.y=A.h;A.C.g.scale.setScalar(s);
      anPos(b.Chick_Body,0,Math.abs(Math.sin(A.ph*Math.PI*2))*.018*A.w,0);anRot(b.Chick_Body,pk*.55,0,Math.sin(A.ph*Math.PI*2)*.14*A.w);b.Chick_Body.scale.set(1,1+.03*Math.sin(T*4)+.10*hop,1);anRot(b.Chick_Head,pk*.6-hop*.2,A.mode==='look'?A.ly*.6:0,.10*Math.sin(T*1.3));
      for(const[n,d]of[['Chick_WingL',1],['Chick_WingR',-1]])anRot(b[n],0,0,d*(fl?.7+.6*Math.sin(T*34):.05));for(const[n,h]of[['Chick_LegL',0],['Chick_LegR',.5]])anFoot(A,b[n],A.ph+h,s,.03);
      anSay(A,dt,()=>anVoice(A,'an-peep',1,.28,9));return;}
    const b=A.b,gr=anS(AN_HATCH,1,p),s=(.62+.23*gr)*(A.pop2!=null&&A.pop2<1?anSp(A.pop2=Math.min(1,A.pop2+dt*1.6)):1);A.pop=null;
    anIdle(A,dt,[['step',3,2.5,2],['strut',3+3*gr,5,4],['peck',2.4,2.2,2],['look',1.6,1.4,1.5]]);anWalk(A,dt,A.mode==='strut'?.10:.20,.27*s,true,.12*s);
    const fan=anTo(A,'fan',A.mode==='strut'||p>=1||j?1:.16,dt,3.4)*(.45+.55*gr),pk=anTo(A,'pk',A.mode==='peck'&&A.mt>.3?.62+.38*Math.sin(T*8):0,dt,12),tk=anTo(A,'tk',A.talk>.5?1:0,dt,9),pf=A.mode==='strut'?1:0,pu=anTo(A,'pu',pf,dt,3),st=Math.sin(A.ph*Math.PI*4)*A.w;
    A.r.position.set(A.x,hop*.16,A.z);A.r.rotation.y=A.h;A.B.g.scale.setScalar(s);
    anPos(b.Body,0,.010*Math.sin(T*2.2)+.014*st-pk*.04,0);anRot(b.Body,pk*.42-pu*.16,0,Math.sin(A.ph*Math.PI*2)*.09*A.w);b.Body.scale.set(1+.05*pu+.01*Math.sin(T*2.2),1+.03*pu+.05*hop,1+.04*pu);
    /* the head goes with each step: held still, then thrust forward */
    const hb=(A.ph*2%1+1)%1,th=(hb<.35?hb/.35:1-(hb-.35)/.65)*A.w;anPos(b.Head,0,-pk*.44+pu*.02+tk*.05,pk*.17-pu*.10+.055*th+tk*.09);anRot(b.Head,pk*.85-tk*.25+pu*.10,(A.mode==='look'?A.ly:0)*Math.min(1,A.mt*4),.07*Math.sin(T*1.1)+(tk?.12*Math.sin(T*36)*tk:0));anNeck(A,.02*pu);
    anRot(b.Jaw,tk*(.35+.3*Math.sin(T*36)));anRot(b.Snood,.10*Math.sin(T*3)+tk*.2*Math.sin(T*30),0,.22*Math.sin(T*2.6)+st*.25+tk*.4*Math.sin(T*33));anRot(b.Wattle,.12*Math.sin(T*2.9+1)-pk*.6,0,.18*Math.sin(T*3.1)+tk*.5*Math.sin(T*31));
    for(const[n,d]of[['WingL',1],['WingR',-1]])anRot(b[n],pu*.32,0,d*(.04+.12*pu+(j?.8+.6*Math.sin(T*30):0)));
    for(let i=0;i<11;i++){const f=b['Fan'+i],a=(i-5)/5*1.42;/* a as built; folded they lie together, back and down */f.quaternion.setFromEuler(_anE.set(-(1-fan)*1.25,0,0)).multiply(_anQ.setFromAxisAngle(AN_Z,(a)*(1-fan)*.86+.025*Math.sin(T*(pf?17:3)+i*.9)*fan));f.scale.setScalar(.62+.38*fan);}
    for(const[n,h]of[['LegL',0],['LegR',.5]])anLeg(A,n,A.ph+h,s,.075,-hop*.05);
    anLids(A,dt,pu*.35);anSay(A,dt,()=>anVoice(A,'an-gobble',1.35-.35*gr,.42,16));},
  beehive(A,p,dt){const T=A.T+=dt,b=A.b,j=A.joy>0?A.joy:0,f=anS(.25,1,p),w=p>=1?1:0;A.hn=A.hn==null?f:A.hn+(f-A.hn)*(1-Math.exp(-dt*5));A.jr=A.jr==null?anS(.86,.9,p):Math.min(1,Math.max(0,A.jr+(p>.88?dt*2:-dt*4)));
    b.Hive.scale.set(1+.006*Math.sin(T*7)*(1+w)-(j?.03*Math.sin(j*18):0),1+.008*Math.sin(T*7+2)*(1+w)+(j?.05*Math.sin(j*18):0),1+.006*Math.sin(T*7)*(1+w));
    b.Honey.scale.set(A.hn>.02?1:0,Math.max(.001,A.hn*(1+w*.03*Math.sin(T*3))),A.hn>.02?1:0);b.Jar.scale.setScalar(Math.max(.001,p>.88?anSp(A.jr):A.jr));b.Jar.position.y=b.Jar.p0.y+(w?Math.abs(Math.sin(T*3.2))*.05:0);b.Jar.rotation.z=w?.06*Math.sin(T*6.4):0;
    anBees(A,j);}};
const AN_Z=new V3(0,0,1);
/* the bees: seven, each on its own round (out of the door, to a flower, a rest on it, about the hive, home), worked out from the clock */
const AN_FLOW=[[-.62,.31,.42],[-.74,.23,.10],[-.52,.28,-.50],[.66,.33,-.34],[.72,.25,.02],[-.44,.21,.64],[.18,.25,.70],[.36,.25,-.66]],AN_DOOR=[0,.52,.44],AN_NB=7;
function anBeeAt(i,t,out){const T0=11+i*1.3,c=t/T0+i*.37,n=Math.floor(c),u=c-n,h=k=>cropHash(i*13+n,k),F=AN_FLOW[Math.floor(h(1)*8)],G=AN_FLOW[(Math.floor(h(1)*8)+3)%8],D=AN_DOOR;let s=1;
  const go=(A,B,k,up,sw)=>{const e=anS(0,1,k),m=Math.sin(k*Math.PI);out.set(A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e+up*m,A[2]+(B[2]-A[2])*e);
      const r=Math.hypot(out.x,out.z),need=.62*m;if(r<need){const q=need/Math.max(.05,r);out.x*=q;out.z*=q;}out.x+=Math.sin(k*19+i)*.05*m*sw;out.y+=Math.sin(k*27+i*2)*.05*m*sw;},on=X=>out.set(X[0],X[1]+.035+.008*Math.sin(t*5+i),X[2]);
  if(u<.20)go(D,F,u/.20,.35,1);else if(u<.36)on(F);else if(u<.50)go(F,G,(u-.36)/.14,.55,1);else if(u<.64)on(G);
  else if(u<.86){const k=(u-.64)/.22,a0=Math.atan2(G[0],G[2]),a1=Math.PI*2*(a0>0?1:-1)*1,a=a0+(a1-a0)*k,r=.72+(k>.8?-(k-.8)*1.2:0);out.set(Math.sin(a)*r,G[1]+.06+(1.05+.12*Math.sin(k*9)-G[1])*Math.sin(Math.min(1,k*1.6)*Math.PI/2)-(k>.6?(k-.6)*.9:0),Math.cos(a)*r);}
  else if(u<.93){const k=(u-.86)/.07,y=G[1]+.06+(1.05+.12*Math.sin(9)-G[1])-.36;out.set(0,y+(D[1]-y)*anS(0,1,k),.48+(D[2]-.48)*k);}else{out.set(...D);s=0;}
  if(u<.02)s=u/.02;if(u>.92&&s)s=Math.max(0,(.93-u)/.01);return s;}
const _anA=new V3(),_anB=new V3(),_anM=new THREE.Matrix4(),_anW=new THREE.Matrix4(),_anO=new THREE.Object3D();
function anBeeMesh(A){if(!AN.bee){const sc=MODEL.an_hive;sc.traverse(o=>{if(o.name==='Bee_Body'){const g=o.geometry,k=new THREE.BufferGeometry();k.setAttribute('position',g.attributes.position);if(g.index)k.setIndex(g.index);smoothSeamNormals(k);AN.bee={...AN.bee,b:g,k};}if(o.name==='Bee_Wing'){const g=o.geometry.clone(),p=o.userData.pivot;g.translate(-p[0],-p[1],-p[2]);AN.bee={...AN.bee,w:g,p};}});}
  const M=anMats(),mk=(g,m,n,ink)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.raycast=()=>{};q.userData.noShadow=1;q.castShadow=false;if(ink)q.userData.ink=1;A.B.g.add(q);return q;};
  A.be={b:mk(AN.bee.b,M.toon,AN_NB),k:mk(AN.bee.k,M.beeInk,AN_NB,1),w:mk(AN.bee.w,M.toon,AN_NB*2)};}
function anBees(A,j){if(!A.be)anBeeMesh(A);const t=A.T+A.bs,E=A.be,W=AN.bee.p;for(let i=0;i<AN_NB;i++){let s=anBeeAt(i,t,_anA);anBeeAt(i,t+.05,_anB);
    if(j>0&&i<5){/* honey taken: five of them dance a ring over the hive */const a=t*5+i*1.257,k=Math.min(1,j*2,(1.7-j)*4);_anA.lerp(_anW1.set(Math.sin(a)*.34,1.28+.06*Math.sin(t*9+i),Math.cos(a)*.34),k);_anB.set(_anA.x+Math.cos(a),_anA.y,_anA.z-Math.sin(a));s=Math.max(s,k);}
    const dx=_anB.x-_anA.x,dz=_anB.z-_anA.z,v=Math.hypot(dx,dz);if(v>.004)A.bh[i]=Math.atan2(dx,dz);_anO.position.copy(_anA);_anO.rotation.set(Math.max(-.5,Math.min(.5,-(_anB.y-_anA.y)*2)),A.bh[i]||0,.12*Math.sin(t*6+i),'YXZ');_anO.scale.setScalar(Math.max(.0001,s*1.25));_anO.updateMatrix();
    E.b.setMatrixAt(i,_anO.matrix);E.k.setMatrixAt(i,_anO.matrix);const f=.5*Math.sin(t*70+i*2);for(const d of[1,-1]){_anM.makeRotationZ(f+.25).setPosition(W[0],W[1],W[2]);if(d<0)_anM.premultiply(_anW.makeScale(-1,1,1));E.w.setMatrixAt(i*2+(d<0?1:0),_anM.premultiply(_anO.matrix));}}
  E.b.instanceMatrix.needsUpdate=E.k.instanceMatrix.needsUpdate=E.w.instanceMatrix.needsUpdate=true;
  /* the hum comes from the nearest hive, in lengths that run into each other */
  const n=performance.now()/1000;if(fp&&A.far<9&&n>AN.hum){const k=hearK(A.g.getWorldPosition(_anA),8);if(k>.02){AN.hum=n+3.0;busIn('npc',()=>sample('an-bees',{g:.16*k}));}}}
const _anW1=new V3();
/* the thing itself */
const AN_TOP={cow:1.98,bull:1.95,turkey:1.32,beehive:1.45};
function anMake(kind,rec){const g=new THREE.Group(),D=AN_DEF[kind];let run=null;g.userData.anim=()=>{if(run)run();};/* there from the start: at boot the model comes later, and only things with an anim are ever called */
  useModel(AN_SPEC[kind==='beehive'?'hive':kind].model,()=>{const B=anBody(kind==='beehive'?'hive':kind,rec),r=new THREE.Group(),h=n=>rec?cropHash((rec.t0||0)%1e5+n*7.7,n):.5;g.add(r);r.add(B.g);
    /* what stands beside the cow doesn't walk with it */
    if(B.b.Prop_churn)g.add(B.b.Prop_churn);
    const A={g,r,B,rec,b:B.b,T:h(1)*50,bs:h(2)*400,x:0,z:0,h:0,ph:0,w:0,mode:'chew',tm:h(3)*4,mt:0,bl:h(4)*3,er:h(5)*3,es:1,et:0,vo:4+h(6)*30,talk:0,ly:0,joy:0,far:0,roam:AN_ROAM[kind]||0,bh:[]};g.userData.an=A;let last=0,n=0,star=null;
    const pose=dt=>{const p=growP(rec,D.grow);if(A.p!=null&&A.p>.9&&p<.2){A.joy=1.7;if(kind==='bull')anPuff(A,.75,.80);if(kind==='turkey'){anPuff(A,.45,.45);A.pop=0;}A.vo=.5;AN.next=Math.min(AN.next,performance.now()/1000+.3);}A.p=p;if(A.joy>0)A.joy-=dt;
      AN_DO[kind](A,p,dt);const rd=!!(rec&&rec.t0)&&p>=1;if(rd&&!star){const C=cropInit();star=new THREE.Mesh(C.star,C.starM);star.raycast=()=>{};star.userData.noShadow=1;star.userData.ink=1;g.add(star);}
      if(star){star.visible=rd;if(rd){const T=A.T,y=T*3,s=1.15+.06*Math.sin(T*6);if(A.lf&&A.lf.on)FLF.over(A,star,AN_TOP[kind]+.07*Math.sin(y));/* it goes with the animal (13zx-farmlife) */else star.position.set(A.x,AN_TOP[kind]+.07*Math.sin(y),A.z);star.rotation.y=T*1.7;star.scale.set(s,2.3-s,s);}}};
    pose(0);
    run=()=>{const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;n++;const d=A.far=camera.position.distanceTo(A.lf&&A.lf.on&&A.wp||g.getWorldPosition(_anP)),ink=d<AN_INK,lo=d>AN_NEAR;
      if(B.k.visible!==ink){B.k.visible=ink;if(A.be)A.be.k.visible=ink;}if(A.C){A.C.k.visible=ink;}for(const Q of A.C?[B,A.C]:[B]){const G=lo?Q.K.lo:Q.K.full;if(Q.m.geometry!==G){Q.m.geometry=G;Q.k.geometry=lo?Q.K.inkLo:Q.K.ink;}}
      if(A.puff)anPuffTick(A,dt);if(d>AN_FAR&&n%45!==1)return;/* from 9 m every second frame, from 25 every third */if(d>9&&n%(d>25?3:2)||n&3&&FLF.away(A,d)){last=now-dt;return;}pose(dt);};});
  return g;}
for(const n of['an_cow','an_bull','an_turkey','an_hive'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry=o.geometry.clone();/* four equal legs share one */o.geometry.applyMatrix4(o.matrixWorld);});
  sc.traverse(o=>{o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();});
  const id={an_cow:'cow',an_bull:'bull',an_turkey:'turkey',an_hive:'beehive'}[n];setTimeout(()=>{try{iconFor(ITEM_BY[id]);renderTray();}catch(e){}},0);});
for(const id in AN_DEF){const it={id,cat:'farm',th:'earth',...AN_DEF[id],make(rec){return anMake(id,rec);}};ITEMS.push(it);ITEM_BY[id]=it;}
