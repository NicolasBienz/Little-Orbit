/* ---------- Little: the player's own character model (blender/little), picked in Customize ----------
   A round-headed cartoon fellow in black with white gloves and red shoes, one hand up in a wave. The model is one piece
   with no skeleton, so he's animated in the vertex shader: his legs swing from the hips as he walks and his feet lift,
   his hanging arm swings, the raised hand waves while he stands, his legs go out in front when he sits and his head turns
   to where you look. His whole body bobs, leans into a swim and flips or spins on a double jump. Hats sit on his head
   (an invisible head the size of the classic one, scaled to his). Model frame (three.js): 1 tall, feet at 0, facing +Z;
   legs split at x = -.035 below the hips (y .42), hanging arm at x < -.17, raised arm at x > .14 */
const LITTLE={S:1.4};/* 20% bigger than he was (1.17), so his strides cover the ground he walks over */
/* his mesh is split at every texture seam with its own normals on each side, so the light jumped at the (jagged) seams:
   smooth normals over all vertices that share a position, seams or not */
function smoothSeamNormals(g){const P=g.attributes.position,I=g.index,n=P.count,key=new Map(),id=new Int32Array(n),acc=[];
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4);let j=key.get(k);if(j==null){j=acc.length/3;key.set(k,j);acc.push(0,0,0);}id[i]=j;}
  const a=new V3(),b=new V3(),c=new V3(),ab=new V3(),ac=new V3(),tri=I?I.count/3:n/3;
  for(let t=0;t<tri;t++){const i0=I?I.getX(t*3):t*3,i1=I?I.getX(t*3+1):t*3+1,i2=I?I.getX(t*3+2):t*3+2;a.fromBufferAttribute(P,i0);b.fromBufferAttribute(P,i1);c.fromBufferAttribute(P,i2);
    ab.subVectors(b,a);ac.subVectors(c,a);ab.cross(ac);for(const i of[i0,i1,i2]){const j=id[i]*3;acc[j]+=ab.x;acc[j+1]+=ab.y;acc[j+2]+=ab.z;}}
  const N=new Float32Array(n*3);for(let i=0;i<n;i++){const j=id[i]*3;a.set(acc[j],acc[j+1],acc[j+2]).normalize();N[i*3]=a.x;N[i*3+1]=a.y;N[i*3+2]=a.z;}
  g.setAttribute('normal',new THREE.BufferAttribute(N,3));}
/* his model is a few separate pieces: body (with legs and arms), head, two shoes, two gloves (and the waving glove's
   fingernail bits). aPart tells the walk which piece a vertex is on: 1 right shoe (-x), 2 left shoe, 3 hanging (right)
   glove, 4 waving (left) glove, 0 the rest. Then a shoe can never be pulled by the glove hanging just above it */
function littleParts(g){const P=g.attributes.position,I=g.index,n=P.count,key=new Map(),id=new Int32Array(n);let m=0;
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4);let j=key.get(k);if(j==null){j=m++;key.set(k,j);}id[i]=j;}
  const par=new Int32Array(m).map((_,i)=>i),fd=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
  const tc=I?I.count:n;for(let t=0;t<tc;t+=3){const a=fd(id[I?I.getX(t):t]),b=fd(id[I?I.getX(t+1):t+1]),c=fd(id[I?I.getX(t+2):t+2]);par[a]=b;par[fd(c)]=fd(b);}
  const box=new Map();for(let i=0;i<n;i++){const c=fd(id[i]);let e=box.get(c);if(!e)box.set(c,e={x0:9,x1:-9,y0:9,y1:-9});const x=P.getX(i),y=P.getY(i);e.x0=Math.min(e.x0,x);e.x1=Math.max(e.x1,x);e.y0=Math.min(e.y0,y);e.y1=Math.max(e.y1,y);}
  const lab=new Map();for(const[c,e]of box){const cx=(e.x0+e.x1)/2,cy=(e.y0+e.y1)/2;
    lab.set(c,e.y1<.2?(cx<-.03?1:2):(cx<-.15&&cy>.15&&cy<.45)?3:(cx>.1&&cy>.45&&e.y1<.8)?4:0);}
  const A=new Float32Array(n);for(let i=0;i<n;i++)A[i]=lab.get(fd(id[i]));g.setAttribute('aPart',new THREE.BufferAttribute(A,1));
  /* aSide: which leg a body vertex below the crotch (y .255) belongs to, found the same way (the two legs only join above
     it), so a vertex on the inside of a knee can't be taken for the other leg. 0 where it doesn't apply */
  const q=new Int32Array(m).map((_,i)=>i),fq=x=>{while(q[x]!==x){q[x]=q[q[x]];x=q[x];}return x;},low=i=>A[i]===0&&P.getY(i)<.255;
  for(let t=0;t<tc;t+=3){const v=[I?I.getX(t):t,I?I.getX(t+1):t+1,I?I.getX(t+2):t+2];if(!v.every(low))continue;const a=fq(id[v[0]]);q[a]=fq(id[v[1]]);q[fq(id[v[2]])]=fq(id[v[1]]);}
  const sx=new Map();for(let i=0;i<n;i++){if(!low(i))continue;const c=fq(id[i]);const e=sx.get(c)||{s:0,k:0};e.s+=P.getX(i);e.k++;sx.set(c,e);}
  const S=new Float32Array(n);for(let i=0;i<n;i++){if(!low(i))continue;const e=sx.get(fq(id[i]));if(e.k>20)S[i]=e.s/e.k<-.028?-1:1;}g.setAttribute('aSide',new THREE.BufferAttribute(S,1));}
/* his left arm was modelled up in a wave (and the waving glove with it). At load the left half of his body above the waist is
   replaced by a mirror copy of the right half, cut cleanly along the middle line (mid), and his left glove by the mirrored
   right one (aPart 4), so both arms are the same and share one set of arm maths in the shader, mirrored about LITTLE_X0 (half
   way between the shoulders). Down at the waist the copy runs smoothly into his own left side */
var LITTLE_X0=-.0255;
function littleArmSwap(g){const X0=LITTLE_X0,YC=.36,I=g.index?Array.from(g.index.array):[...Array(g.attributes.position.count).keys()],n0=g.attributes.position.count,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
  const AT={};for(const[name,a]of Object.entries(g.attributes)){const k=a.itemSize,out=[];for(let i=0;i<a.count;i++)for(let j=0;j<k;j++)out.push(a.getComponent(i,j));AT[name]={k,out};}
  const P=AT.position.out,N=AT.normal.out,A=AT.aPart.out;let cnt=n0;
  /* the body's own piece (with the arms), told from the head and the gloves by which vertices hang together */
  const key=new Map(),id=[];for(let i=0;i<n0;i++){const k=Math.round(P[i*3]*1e4)+','+Math.round(P[i*3+1]*1e4)+','+Math.round(P[i*3+2]*1e4);if(!key.has(k))key.set(k,key.size);id.push(key.get(k));}
  const par=[...Array(key.size).keys()],fd=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};for(let t=0;t<I.length;t+=3){const a=fd(id[I[t]]);par[a]=fd(id[I[t+1]]);par[fd(id[I[t+2]])]=fd(id[I[t+1]]);}
  const lo=new Map(),hi=new Map();for(let i=0;i<n0;i++){const c=fd(id[i]),y=P[i*3+1];lo.set(c,Math.min(lo.get(c)??9,y));hi.set(c,Math.max(hi.get(c)??-9,y));}
  const isB=i=>{const c=fd(id[i]);return A[i]===0&&lo.get(c)<.3&&hi.get(c)>.5;};
  /* the middle line: his belly is a touch to the right of the middle between his shoulders */
  const mid=(x,y)=>X0-.0085*(1-ss(.36,.54,y))*(1-ss(.112,.13,X0-x));
  const cutC=new Map(),seam=new Set();
  const lerp=(a,b,t,on)=>{const k=a<b?a+'_'+b+on:b+'_'+a+on;if(cutC.has(k))return cutC.get(k);for(const q in AT){const{k:m,out}=AT[q];for(let j=0;j<m;j++)out.push(q==='aPart'||q==='aSide'?out[a*m+j]:out[a*m+j]*(1-t)+out[b*m+j]*t);}
    const i=cnt++;if(on==='s'){P[i*3]=mid(P[i*3],P[i*3+1]);N[i*3]=0;seam.add(i);}const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let j=0;j<3;j++)N[i*3+j]/=l;cutC.set(k,i);return i;};
  const clip=(poly,f,on)=>{const o=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if((fa>=0)!==(fb>=0))o.push(lerp(a,b,fa/(fa-fb),on));}return o;};
  const keep=[],cp=[],old=[],tri=(L,p)=>{for(let i=1;i+1<p.length;i++)L.push(p[0],p[i],p[i+1]);};
  for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]];if(T.some(i=>A[i]===4))continue;
    if(T.every(i=>A[i]===3)){keep.push(...T);cp.push(...T);continue;}
    if(!isB(T[0])||T.every(i=>P[i*3+1]<=YC)){keep.push(...T);continue;}
    tri(keep,clip(T,i=>YC+.006-P[i*3+1],'l'));const up=clip(T,i=>P[i*3+1]-YC,'y');if(up.length<3)continue;
    if(T.every(i=>P[i*3+1]<.45&&P[i*3]>X0-.02))old.push(...T);
    const r=clip(up,i=>seam.has(i)?0:mid(P[i*3],P[i*3+1])-P[i*3],'s');tri(keep,r);tri(cp,r);}
  /* the nearest point of his old left side, to run into it smoothly at the waist */
  const v=new V3(),q=new V3(),T3=new THREE.Triangle(),near=p=>{let bd=9,b=null;for(let t=0;t<old.length;t+=3){T3.a.fromArray(P,old[t]*3);T3.b.fromArray(P,old[t+1]*3);T3.c.fromArray(P,old[t+2]*3);T3.closestPointToPoint(p,q);const d=q.distanceToSquared(p);if(d<bd){bd=d;b=[q.clone(),t];}}return b;};
  const map=new Map(),mir=i=>{if(seam.has(i))return i;if(map.has(i))return map.get(i);for(const s in AT){const{k,out}=AT[s];for(let j=0;j<k;j++)out.push(out[i*k+j]);}
    const m=cnt++,y=P[i*3+1],glove=A[i]===3;P[m*3]=2*(glove?X0:mid(P[i*3],y))-P[i*3];N[m*3]*=-1;if(glove)A[m]=4;
    else if(y<.43&&X0-P[i*3]<.128){const w=1-ss(.36,.43,y),b=near(v.fromArray(P,m*3));if(b){const o=old.slice(b[1],b[1]+3),nn=new V3();for(const e of o)nn.add(new V3().fromArray(N,e*3));nn.normalize();v.lerp(b[0],w);P[m*3]=v.x;P[m*3+1]=v.y;P[m*3+2]=v.z;nn.multiplyScalar(w).add(q.fromArray(N,m*3).multiplyScalar(1-w)).normalize();N[m*3]=nn.x;N[m*3+1]=nn.y;N[m*3+2]=nn.z;}}
    map.set(i,m);return m;};
  for(let t=0;t<cp.length;t+=3)keep.push(mir(cp[t]),mir(cp[t+2]),mir(cp[t+1]));
  for(const s in AT)g.setAttribute(s,new THREE.BufferAttribute(new Float32Array(AT[s].out),AT[s].k));g.setIndex(keep);g.computeBoundingSphere();}
loadModel('little','little.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);smoothSeamNormals(o.geometry);littleParts(o.geometry);littleArmSwap(o.geometry);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});
  TOON.tplLittle=sc;if(TOON.cfg.model==='little'&&TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}if(TOON.inv){TOON.inv.root.removeFromParent();TOON.inv=null;}});
/* his strut, done on the vertices (uAmp = how much he's walking, uPh = step phase). Both legs run exactly the same
   motion half a step apart (lp), and his shoes move as solid pieces, so neither foot ever looks bigger than the other.
   Goofy rubber-hose legs: each swings from the hip, and while it swings through it bends up into a soft arc with the
   knee poking forward; the shins wobble and bow outward like noodles; toes flap up as the foot lands. Both arms are
   held out from his sides with loosely bent elbows that bounce on every step (the waving arm comes down for it), chest
   puffed out, leaning back a touch, chin up, the head swaying to his steps. Head centre (-.046,.8,-.077), radius .203.
   The hanging hand (x < -.16, above y .13) and the shoe below it are told apart by height, so each moves only with its own limb */
/* one leg's motion (sd -1 his right, 1 his left): t 0 at the top of the leg to 1 at the ankle and the whole shoe */
/* the mouth (measured from the light teeth texels): its middle and half sizes, in model units */
const MOUTH_C='vec2(-.068,.722)',MOUTH_R='vec2(.138,.078)';
const LITTLE_LEG=`vec3 lzRot(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
vec3 gLN;   /* the leg's own normal, turned with it (wall riding) */
vec3 littleLeg(vec3 p,float sd,float t,float leg,float fm,float walk,vec3 rN){vec3 r0=p;gLN=rN;
  float lp=uPh+3.14159*(1.-sd)*.5,ls=sin(lp),lc=cos(lp),bow=sin(3.14159*t),low=t*t*(3.-2.*t),lift=max(0.,lc)*walk*leg,y,z;
  /* toes flap up as the foot comes down in front, and point down as it pushes off: the whole shoe turns about its ankle,
     and the bottom of the leg inside it turns with it (else it pokes out of the heel) */
  float f=-.42*ls*walk*fm;y=p.y-.11;z=p.z+.03;p.y=.11+y*cos(f)-z*sin(f);p.z=-.03+y*sin(f)+z*cos(f);
  /* swinging through: the foot comes up and the leg bends into a soft arc, knee forward (his legs are short, about .15
     from crotch to shoe, so the bend stays gentle: a bigger one pinched the leg into a spike) */
  p.y+=lift*.095*low;p.z+=lift*.07*bow;
  /* running (uRun): the foot leaves the ground behind him with the heel kicked up, then the knee drives forward and up
     before the leg reaches out for the next landing */
  float rl=max(0.,lc)*uRun*walk*leg,bk=max(0.,-ls);p.y+=rl*(.11+.08*bk)*low;p.z+=rl*(.08*bow-.08*bk*low);
  /* rubber-hose wobble: the shins bow outward and jiggle side to side and back and forth */
  p.x+=walk*leg*bow*(sd*.018+.022*sin(2.*lp+1.)+.01*sin(uT*13.+sd*2.));p.z+=walk*leg*bow*.015*sin(3.*lp);
  /* long strides from the hip, or both legs out in front when sitting */
  /* jumping: going up, both legs straight down and a little back, feet together; coming down, knees tucked up in front
     and the feet kicked apart, ready to land */
  float jr=clamp(uJv,0.,1.)*uJump,jf=clamp(-uJv*1.4,0.,1.)*uJump;
  p.y+=jf*.06*leg*low;p.z+=jf*.07*leg*bow;p.x+=sd*(.035*jf-.012*jr)*leg*t;
  /* swimming: a frog kick (uKick bends both knees up, uSpread opens them) or a flutter kick (uFlut, the legs opposite) */
  p.z+=uKick*.06*bow*leg;p.x+=sd*uSpread*leg*t;
  vec3 p0=p;float a=-(.62+.18*uRun)*ls*walk*leg-1.45*uSit*leg+(.22*jr-.75*jf)*leg-(uKick+sd*uFlut)*leg;y=p.y-.3;z=p.z;p.y=.3+y*cos(a)-z*sin(a);p.z=y*sin(a)+z*cos(a);
  /* meditating (uZen): sitting cross-legged. Each leg is laid along a curve from its hip out to a raised knee at his own
     side and back in, the shins crossing in front of him, to the ankle on the OTHER side; the leg's round cross-section
     turns with the curve (else a sideways leg goes flat as a ribbon). Each shoe turns about its ankle to point forward
     (a little out) and rolls onto its outer edge, so its sole faces out to the side, as a real foot does under the
     opposite knee; the shin comes in along the rolled shoe's own leg stub. His left foot (sd 1) is a little higher */
  if(uZen>0.&&leg>0.){float u=uZen;
    vec3 H0=vec3(-.0295+sd*.0965,.3,-.0615+sd*.0335),an=vec3(H0.x,.13,H0.z),A0=vec3(H0.x,.11,H0.z),a0=vec3(0.,-1.,0.);
    /* the shoes' long axes as modelled (measured): right toe at 140.7°, left at 63.3° (atan2 z,x); turned to point ahead, 35° out */
    float ya=(.2095-sd*1.2865)*u,cs=cos(ya),sn=sin(ya),rl=-sd*1.75*u;vec3 toe=normalize(vec3(-sd*.574,0.,.819));
    vec3 Ta=vec3(-.028-sd*.10,.32+sd*.015,.19-sd*.02),hop=vec3(0.,sd*.08*sin(3.14159*u),0.);
    /* on the way in the shoes pass each other, his left one lifted over the right */
    vec3 va=A0-an;va=lzRot(vec3(va.x*cs+va.z*sn,va.y,-va.x*sn+va.z*cs),toe,rl);
    vec3 A=mix(A0,Ta+va,u)+hop,Te=lzRot(a0,toe,rl);
    vec3 P1=mix(mix(H0,A0,1./3.),vec3(-.028+sd*.29,.42,.09),u),P2=mix(mix(H0,A0,2./3.),A-Te*.17,u);
    float tt=clamp((.3-p0.y)/.19,0.,1.),it=1.-tt;
    vec3 C=it*it*it*H0+3.*it*it*tt*P1+3.*it*tt*tt*P2+tt*tt*tt*A,Tg=normalize(3.*it*it*(P1-H0)+6.*it*tt*(P2-P1)+3.*tt*tt*(A-P2)+vec3(0.,-1e-4,0.));
    /* the shin twists along its length into the shoe's turn, so it meets the shoe's own stub without pinching */
    vec3 off=p0-mix(H0,A0,tt);{float tw=ya*smoothstep(.35,.78,tt),c3=cos(tw),s3=sin(tw);off.xz=vec2(off.x*c3+off.z*s3,-off.x*s3+off.z*c3);}
    vec3 kx=cross(a0,Tg);float sn2=length(kx),cs2=dot(a0,Tg);
    if(sn2>1e-4){kx/=sn2;off=off*cs2+cross(kx,off)*sn2+kx*dot(kx,off)*(1.-cs2);}
    vec3 d=p0-an;vec3 ps=Ta*u+an*(1.-u)+lzRot(vec3(d.x*cs+d.z*sn,d.y,-d.x*sn+d.z*cs),toe,rl)+hop;
    /* only the sock and shoe ride with the shoe; the shin above bends at the ankle */
    float fz=max(step(.9995,fm),smoothstep(.15,.125,p0.y));
    p=mix(p,mix(C+off,ps,fz),min(1.,leg*3.)*smoothstep(0.,.15,u));}
  /* wall riding (uWl, 12s3): the leg is a rubber hose from its hip to wherever the foot is (uLg: ankle, and two points that shape
     the curve, knee and shin), the shoe turned any way (uLq). The feet are placed in the world, so a planted one doesn't slide */
  if(uWl>0.&&leg>0.){bool rt=sd<0.;vec3 A=rt?uLg[0]:uLg[3],P1=rt?uLg[1]:uLg[4],P2=rt?uLg[2]:uLg[5],a0=vec3(0.,-1.,0.),N=rN;vec4 q=rt?uLq[0]:uLq[1];
    vec3 H0=vec3(-.0295+sd*.0965,.3,-.0615+sd*.0335),A0=vec3(H0.x,.11,H0.z);
    float tt=clamp((.3-r0.y)/.19,0.,1.),it=1.-tt;
    vec3 C=it*it*it*H0+3.*it*it*tt*P1+3.*it*tt*tt*P2+tt*tt*tt*A,Tg=normalize(3.*it*it*(P1-H0)+6.*it*tt*(P2-P1)+3.*tt*tt*(A-P2)+vec3(0.,-1e-4,0.));
    float tw=(rt?.885:-.466)*smoothstep(.35,.85,tt),c3=cos(tw),s3=sin(tw);vec3 off=r0-mix(H0,A0,tt);
    off.xz=vec2(off.x*c3+off.z*s3,-off.x*s3+off.z*c3);N.xz=vec2(N.x*c3+N.z*s3,-N.x*s3+N.z*c3);
    vec3 kx=cross(a0,Tg);float sn2=length(kx),cs2=dot(a0,Tg);if(sn2>1e-4){kx/=sn2;off=off*cs2+cross(kx,off)*sn2+kx*dot(kx,off)*(1.-cs2);N=N*cs2+cross(kx,N)*sn2+kx*dot(kx,N)*(1.-cs2);}
    vec3 d=r0-A0;float fz=max(step(.9995,fm),smoothstep(.15,.125,r0.y)),lw=min(1.,leg*3.);
    p=mix(p,mix(C+off,A+d+2.*cross(q.xyz,cross(q.xyz,d)+q.w*d),fz),lw*uWl);
    gLN=normalize(mix(rN,mix(N,rN+2.*cross(q.xyz,cross(q.xyz,rN)+q.w*rN),fz),lw));}
  return p;}
`;
var LITTLE_MOUTHS=['grin','smile','open','tongue','smirk','oh'];   /* uMouth: index here (0 = the model's own grin) */
const LITTLE_GLSL=`if(aPart<-.5)transformed=mix(vec3(-.046,.8,-.077),transformed,max(smoothstep(.3,.6,uZen),step(.5,uMouth)));
  /* meditating: the open grin (a hollow with teeth in it) is pressed out onto the head's round surface and closes */
  if(uZen>0.){vec3 dh=transformed-vec3(-.046,.8,-.077);float lh=max(length(dh),1e-4);vec2 mq=(transformed.xy-${MOUTH_C})/(${MOUTH_R}*1.12);
    vec2 m4=mq*mq*mq*mq;float mz=max(smoothstep(.35,.75,uZen),step(.5,uMouth))*smoothstep(1.,.9,pow(m4.x+m4.y,.25))*step(transformed.y,.79)*step(.15,dh.z/lh)*step(lh,.203)*step(aPart,.5);
    if(mz>0.){transformed=mix(transformed,vec3(-.046,.8,-.077)+dh/lh*.205,mz);
#ifndef FLAT_SHADED
    vNormal=normalize(mix(vNormal,normalMatrix*(dh/lh),mz));
#endif
    }}
{vec3 o=transformed,p=o;vLo=o;
  float s=sin(uPh),s2=sin(uPh*2.),walk=uAmp*(1.-uSit);
  vec3 hc=vec3(-.046,.8,-.077);float hm=smoothstep(.219,.21,length(o-hc));
  /* the pieces (aPart): shoes and gloves move whole */
  float pRS=step(.5,aPart)*step(aPart,1.5),pLS=step(1.5,aPart)*step(aPart,2.5),pRG=step(2.5,aPart)*step(aPart,3.5),pLG=step(3.5,aPart),shoe=pRS+pLS,bod=1.-shoe-pRG-pLG;
  float la=pRG+bod*smoothstep(-.155,-.18,o.x)*smoothstep(.62,.5,o.y)*smoothstep(.2,.26,o.y)*(1.-hm),xm=mix(.14,.05,smoothstep(.6,.64,o.y)),ra=pLG+bod*smoothstep(-.155,-.18,${(2*-.0255).toFixed(4)}-o.x)*smoothstep(.62,.5,o.y)*smoothstep(.2,.26,o.y)*(1.-hm);   /* the mirror of la (his left arm is the right one mirrored, littleArmSwap) */
  /* which leg: split along the real gap between them (measured on the model); a shoe is wholly on its own side */
  float sc=mix(-.028,-.035,smoothstep(.24,.36,o.y)),sw0=mix(.012,.02,smoothstep(.16,.36,o.y));
  float side=abs(aSide)>.5?aSide:mix(smoothstep(sc-sw0,sc+sw0,o.x)*2.-1.,pLS-pRS,shoe);
  /* each leg swings on its own only below the crotch (about y .26): his seat and hips stay one solid piece instead of being
     dragged apart by each leg's stride */
  float leg=max(shoe,bod*smoothstep(.3,.2,o.y)*(1.-hm)*(1.-la)*(1.-ra));
  /* each leg's whole motion is worked out for both legs and the results blended across the gap between them, so a
     vertex there never gets a phase halfway between the two legs (which flung it off in odd directions) */
  float t=mix(clamp((.3-o.y)/.19,0.,1.),1.,shoe);
  float ws=side*.5+.5;float fm=max(shoe,bod*smoothstep(.2,.135,o.y));vec3 rN=vec3(0.,1.,0.);
#ifndef FLAT_SHADED
  rN=objectNormal;
#endif
  vec3 wN;{vec3 pr=littleLeg(p,-1.,t,leg,fm,walk,rN),nr=gLN;p=mix(pr,littleLeg(p,1.,t,leg,fm,walk,rN),ws);wN=mix(nr,gLN,ws);}float y,z;
  /* the wrists (uWrs): each glove bends back about its cuff, to lay the palm on a wall */
  if(uWl>0.&&pRG+pLG>.5){float a=pRG>.5?-uWrs.x:uWrs.y;vec3 W=vec3(pRG>.5?-.225:.174,.392,-.143),k=vec3(0.,0.,1.);p=W+lzRot(p-W,k,a);wN=lzRot(wN,k,a);}
  /* arms. The hanging one (his right, on the -x side) and the waving one (his left, +x), each about its shoulder */
  float jr=clamp(uJv,0.,1.)*uJump,jf=clamp(-uJv*1.4,0.,1.)*uJump;   /* jumping: going up / coming down */
  float bob=.1*s2;
  /* both arms work the same way, mirrored (his left arm is the right one mirrored at load): first the elbow (where the black
     arm meets the glove's cuff) bends, bringing the glove forward, more while walking, much more while running (a pumping
     arm), and more as the arm swings forward; then the arm swings out to the side (uAbR) and forward or back (uPiR/uPiL)
     about its shoulder, each a rotation of the whole limb, so it stays one smooth piece */
  float eR=(.3*walk+1.15*uRun*uAmp+.35*max(0.,uPiR)+.2*uSwim+uElb.x)*la,eL=(.3*walk+1.15*uRun*uAmp+.35*max(0.,uPiL)+.2*uSwim+uElb.y)*ra,wE=smoothstep(.43,.385,o.y);
  {vec3 E=vec3(-.215,.415,-.143);float a=-eR*wE;y=p.y-E.y;z=p.z-E.z;p.y=E.y+y*cos(a)-z*sin(a);p.z=E.z+y*sin(a)+z*cos(a);
   E=vec3(${(2*-.0255+.215).toFixed(4)},.415,-.143);a=-eL*wE;y=p.y-E.y;z=p.z-E.z;p.y=E.y+y*cos(a)-z*sin(a);p.z=E.z+y*sin(a)+z*cos(a);}
  float jw=2.5*jr+1.9*jf+.25*jf*sin(uT*21.);
  float th=-uAbR*la-(.12+bob)*walk*la-jw*la;float dx=p.x+.15,dy=p.y-.56;p.x=-.15+dx*cos(th)-dy*sin(th);p.y=.56+dx*sin(th)+dy*cos(th);
  float tl=(uAbR+uAbX+(.12+bob)*walk+jw)*ra;dx=p.x-${(2*-.0255+.15).toFixed(4)};dy=p.y-.56;p.x=${(2*-.0255+.15).toFixed(4)}+dx*cos(tl)-dy*sin(tl);p.y=.56+dx*sin(tl)+dy*cos(tl);
  /* running: both arms pump forward and back, each against the leg on its side */
  {float pr=uRun*uAmp*(1.1*sin(uPh)+-.25),pl=uRun*uAmp*(-1.1*sin(uPh)+-.25),pa=-(pr*la+pl*ra);y=p.y-.56;z=p.z;p.y=.56+y*cos(pa)-z*sin(pa);p.z=y*sin(pa)+z*cos(pa);}
  {float pa=-(uPiR*la+uPiL*ra);y=p.y-.56;z=p.z;p.y=.56+y*cos(pa)-z*sin(pa);p.z=y*sin(pa)+z*cos(pa);}
  /* the light on the arms turns with them (without this a raised glove kept the shading it has hanging down, and went grey) */
#ifndef FLAT_SHADED
  if(la+ra>.02){vec3 N=objectNormal;float a1=-(eR+eL)*wE,a2=th+tl,a3=-(uPiR*la+uPiL*ra)-uRun*uAmp*((1.1*sin(uPh)-.25)*la+(-1.1*sin(uPh)-.25)*ra);
    N=vec3(N.x,N.y*cos(a1)-N.z*sin(a1),N.y*sin(a1)+N.z*cos(a1));N=vec3(N.x*cos(a2)-N.y*sin(a2),N.x*sin(a2)+N.y*cos(a2),N.z);N=vec3(N.x,N.y*cos(a3)-N.z*sin(a3),N.y*sin(a3)+N.z*cos(a3));vNormal=normalize(normalMatrix*N);}
  if(uWl>0.&&la+ra>.02){float a1=-(eR+eL)*wE,a2=th+tl,a3=-(uPiR*la+uPiL*ra);wN=lzRot(wN,vec3(1.,0.,0.),a1);wN=lzRot(wN,vec3(0.,0.,1.),a2);wN=lzRot(wN,vec3(1.,0.,0.),a3);}
#endif
  /* chest puffed out */
  p.z+=.035*walk*smoothstep(-.02,.06,o.z)*smoothstep(.44,.52,o.y)*smoothstep(.64,.55,o.y)*smoothstep(.17,.1,abs(o.x))*(1.-la)*(1.-ra)*(1.-hm);
  /* head: chin up, swaying to the steps, and turned to where you look */
  float hw=hm*smoothstep(.58,.64,o.y),h=uYaw*hw+.05*s*walk*hw,x=p.x;z=p.z;p.x=x*cos(h)+z*sin(h);p.z=-x*sin(h)+z*cos(h);
  float rl=(.07*s*walk+uHr)*hw;x=p.x;y=p.y-.62;p.x=x*cos(rl)-y*sin(rl);p.y=.62+x*sin(rl)+y*cos(rl);
  float pt=(-uPit*.45-.2*walk)*hw;y=p.y-.62;z=p.z;p.y=.62+y*cos(pt)-z*sin(pt);p.z=y*sin(pt)+z*cos(pt);
  /* the whole upper body leans back a touch: proud */
  float lb=-.13*walk*smoothstep(.38,.5,o.y);y=p.y-.42;z=p.z;p.y=.42+y*cos(lb)-z*sin(lb);p.z=y*sin(lb)+z*cos(lb);
  /* wall riding: his spine bends and twists (uUb: forward, twist, sideways), a little more at every height, arms and head going along */
  if(uWl>0.){float ub=max(bod*smoothstep(.3,.56,o.y),max(la,ra));vec3 C=vec3(-.0255,.38,-.07),kX=vec3(1.,0.,0.),kY=vec3(0.,1.,0.),kZ=vec3(0.,0.,1.);
    if(hw>0.){wN=lzRot(wN,kY,h);wN=lzRot(wN,kZ,rl);wN=lzRot(wN,kX,pt);}
    p=C+lzRot(lzRot(lzRot(p-C,kY,uUb.y*ub),kX,uUb.x*ub),kZ,uUb.z*ub);wN=lzRot(lzRot(lzRot(wN,kY,uUb.y*ub),kX,uUb.x*ub),kZ,uUb.z*ub);
    /* his arms while riding: rubber hoses along a curve (uAg: shoulder, two points that shape it, wrist; uAq: the glove's turn), so
       whichever way he leans no elbow folds up, and the glove sits exactly where it's put (12s3) */
    {bool rt=o.x<-.0255;vec3 S0=vec3(-.135,.548,-.095),W0=vec3(-.222,.395,-.143);if(!rt){S0.x=-.051-S0.x;W0.x=-.051-W0.x;}
     vec3 a0=W0-S0;float al=length(a0);a0/=al;float tr=dot(o-S0,a0)/al,tt=clamp(tr,0.,1.),gw=rt?pRG:pLG,am=max(gw,bod*(1.-hm)*smoothstep(.0,.24,tr)*smoothstep(.066,.052,length(o-S0-a0*al*tt)));
     if(am>0.){int b=rt?0:4;vec3 A=uAg[b],P1=uAg[b+1],P2=uAg[b+2],W=uAg[b+3],N=rN,d=o-W0;vec4 q=rt?uAq[0]:uAq[1];float it=1.-tt;
      vec3 C2=it*it*it*A+3.*it*it*tt*P1+3.*it*tt*tt*P2+tt*tt*tt*W,Tg=normalize(3.*it*it*(P1-A)+6.*it*tt*(P2-P1)+3.*tt*tt*(W-P2)+vec3(0.,-1e-4,0.)),off=o-(S0+a0*al*tt),kx=cross(a0,Tg);
      float sn2=length(kx),cs2=dot(a0,Tg);if(sn2>1e-4){kx/=sn2;off=off*cs2+cross(kx,off)*sn2+kx*dot(kx,off)*(1.-cs2);N=N*cs2+cross(kx,N)*sn2+kx*dot(kx,N)*(1.-cs2);}
      p=mix(p,mix(C2+off,W+d+2.*cross(q.xyz,cross(q.xyz,d)+q.w*d),gw),am*uWl);wN=normalize(mix(wN,mix(N,rN+2.*cross(q.xyz,cross(q.xyz,rN)+q.w*rN),gw),am));}}
#ifndef FLAT_SHADED
    vNormal=normalize(mix(vNormal,normalMatrix*wN,uWl));
#endif
  }
  if(uGun>.5&&pRG>.5)p=vec3(-.1,.5,-.1);   /* his glove is a finger gun: littleGun (12y) draws that one instead */
  transformed=p;}`;
/* his skin: the texture comes in hundreds of small pieces with jagged, darker edges on black, and the pieces were painted
   in slightly different greys, so seams showed as blocky, pixelly patches all over his body. Every dark, uncoloured texel
   is drawn as one even skin black instead, except on the front of his head (eyes, mouth), so his face, white gloves,
   teeth and red shoes keep their texture exactly; the game's lighting does the shading */
const LITTLE_SKIN=`{vec3 dn=normalize(vLo-vec3(-.046,.8,-.077));float face=smoothstep(.235,.215,length(vLo-vec3(-.046,.8,-.077)))*smoothstep(.0,.25,dn.z);
  vec3 cc=diffuseColor.rgb;float lm=dot(cc,vec3(.2126,.7152,.0722)),sat=max(cc.r,max(cc.g,cc.b))-min(cc.r,min(cc.g,cc.b));
  /* his skin colour (uSkin, chosen in Customize). On the front of his head only the grey skin texels change: his eyes
     and mouth are drawn in pure black there, and stay black */
  float dk=smoothstep(.16,.11,lm)*smoothstep(.07,.035,sat),k=dk*((1.-face)+face*smoothstep(.003,.008,lm));
  /* his eyes are black but streaked with thin grey lines in the texture, which took the skin colour. On his face, a texel
     mostly surrounded by pure black (11 or more of 16 texels round it, 2 and 4 texels away) is part of an eye or the
     mouth: it's drawn black. Skin beside an eye, or at the edge of a piece of the texture, has at most about half */
  float nb=0.;if(face>.01){for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a))*uTx;
    vec3 c1=texture2D(map,vMapUv+d*2.).rgb,c2=texture2D(map,vMapUv+d*4.).rgb;nb+=step(dot(c1,vec3(.2126,.7152,.0722)),.004)+step(dot(c2,vec3(.2126,.7152,.0722)),.004);}}
  /* the eyes and the mouth are hollows (less than .2 from his head's middle; the skin is at .202-.209): in there, any dark
     texel with black around it is black, so the hollows' walls and the slivers between teeth don't show skin. A big grey
     patch with little black round it (the pie-cut in each eye) keeps the skin colour */
  float ins=face*smoothstep(.2035,.2005,length(vLo-vec3(-.046,.8,-.077)));
  float feat=max(face*smoothstep(10.,11.,nb),ins*smoothstep(1.5,3.5,nb));diffuseColor.rgb=mix(mix(cc,uSkin,k*(1.-feat)),vec3(.004),feat*smoothstep(.3,.2,lm));
  /* meditating: his grin closes. The open mouth (teeth and all) is painted over with skin, and a calm closed mouth is
     drawn instead, a thin line with the corners turned up a touch, a shade lighter than dark skin (darker than light skin) */
  /* a mouth of his own (Customize, uMouth 1..5), or the calm closed mouth while meditating: the grin (teeth and all) is painted
     over with skin and the new mouth drawn on it. Lines and rims are a shade lighter than dark skin (darker than light skin) so
     they show on any skin; inside the mouth is dark red, the tongue pink, teeth white */
  float zz=smoothstep(.35,.75,uZen),zc=max(zz,step(.5,uMouth))*face;if(zc>0.){vec2 q=vLo.xy-${MOUTH_C};vec2 q4=q/${MOUTH_R};q4*=q4;q4*=q4;float inM=smoothstep(1.06,.96,pow(q4.x+q4.y,.25));
    float sl=dot(uSkin,vec3(.2126,.7152,.0722));vec3 lc=sl<.25?mix(uSkin,vec3(.55,.53,.56),.55):uSkin*.25;
    vec3 col=uSkin;float ax=abs(q.x);
    /* a line: y(x) curve, half-length w, thickness t */
    #define LIT_LINE(yy,w,t) (smoothstep(t,t*.45,abs(q.y-(yy)))*smoothstep(w,w-.012,ax))
    float m=uMouth*(1.-zz);
    if(zz>.5||m<.5){float ly=-.008+.012*pow(clamp(ax/.075,0.,1.),2.);col=mix(col,lc,LIT_LINE(ly,.08,.005));}
    else if(m<1.5){/* smile: a wide closed smile, corners up, little dimples */float ly=-.012+.034*pow(clamp(ax/.09,0.,1.),2.);
      float dm=smoothstep(.006,.003,length(vec2(ax-.093,q.y-.024)));col=mix(col,lc,max(LIT_LINE(ly,.095,.0065),dm));}
    else if(m<2.5||m<3.5){/* open smile (D shape); with a tongue (3) */float top=-.004+.012*pow(clamp(ax/.085,0.,1.),2.),bot=-.062+.07*pow(clamp(ax/.085,0.,1.),2.);
      float ins=smoothstep(.0,.003,top-q.y)*smoothstep(.0,.003,q.y-bot)*step(ax,.085);float rim=max(LIT_LINE(top,.088,.006),LIT_LINE(bot,.088,.006));
      vec3 c2=vec3(.22,.03,.05);if(m>2.5){float tg=smoothstep(.034,.03,length((q-vec2(.012,-.05))*vec2(1.,1.25)));c2=mix(c2,vec3(.93,.36,.42),tg);}
      else{float th=step(top-.016,q.y)*step(ax,.06);c2=mix(c2,vec3(.96,.94,.9),th);}
      col=mix(mix(col,c2,ins),lc,rim);}
    else if(m<4.5){/* smirk: one side up */float t=clamp((q.x+.07)/.14,0.,1.),ly=-.016+.04*t*t;col=mix(col,lc,LIT_LINE(ly,.075,.006));
      col=mix(col,lc,smoothstep(.006,.003,length(vec2(q.x-.078,q.y-.028))));}
    else{/* oh! a small round open mouth */vec2 e=q-vec2(0.,-.02);float r=length(e*vec2(1.,.82));float ins=smoothstep(.032,.029,r),rim=smoothstep(.004,.0015,abs(r-.032));
      col=mix(mix(col,vec3(.22,.03,.05),ins),lc,rim);}
    #undef LIT_LINE
    diffuseColor.rgb=mix(diffuseColor.rgb,col,zc*max(inM,step(.5,uMouth)*smoothstep(.15,.12,length(q))));}}`;
/* meditating, his mouth closes: a thin patch of skin shaped like his grin, lying just on the head's round surface over
   the mouth (the grin is a hollow with teeth, and the model has a crack in it that paint can't hide). It goes through
   the same shader (aPart -1), so it moves with his head; it shrinks to nothing inside his head unless he meditates.
   Its texture coordinates point at a plain skin texel from the back of his head; the closed mouth line is drawn on it */
function littleMouthPatch(g){if(LITTLE.patch!==undefined)return LITTLE.patch;LITTLE.patch=null;
  const P=g.attributes.position,UV=g.attributes.uv;if(!UV)return null;const hc=[-.046,.8,-.077],R=.2085,C=[-.068,.722],RR=[.138,.078*1.12];
  let su=null;for(let i=0;i<P.count&&!su;i++){if(P.getZ(i)-hc[2]<-.19&&Math.abs(P.getY(i)-hc[1])<.03)su=[UV.getX(i),UV.getY(i)];}if(!su)return null;
  const N=72,M=36,pos=[],nrm=[],uv=[],ap=[],as=[],idx=[],id=(i,j)=>i*(M+1)+j;
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const qx=(i/N)*2-1,qy=(j/M)*2-1,x=C[0]+qx*RR[0],y=C[1]+qy*RR[1],dx=x-hc[0],dy=y-hc[1],dz=Math.sqrt(Math.max(0,R*R-dx*dx-dy*dy));
    pos.push(x,y,hc[2]+dz);nrm.push(dx/R,dy/R,dz/R);uv.push(su[0],su[1]);ap.push(-1);as.push(0);}
  const ins=(qx,qy)=>Math.pow(qx**4+qy**4,.25)<=1;
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const qx=((i+.5)/N)*2-1,qy=((j+.5)/M)*2-1;if(!ins(qx,qy))continue;idx.push(id(i,j),id(i+1,j),id(i+1,j+1),id(i,j),id(i+1,j+1),id(i,j+1));}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
  G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('aPart',new THREE.Float32BufferAttribute(ap,1));G.setAttribute('aSide',new THREE.Float32BufferAttribute(as,1));G.setIndex(idx);
  return LITTLE.patch=G;}
const LITTLE_UNI='uniform float uPh,uAmp,uT,uWave,uSit,uYaw,uPit,uJump,uJv,uSwim,uAbR,uAbL,uAbX,uPiR,uPiL,uKick,uSpread,uFlut,uZen,uRun,uArmDn,uMouth,uGun,uWl,uHr;uniform vec3 uLg[6],uUb;uniform vec4 uLq[2];uniform vec2 uElb,uWrs;uniform vec3 uAg[8];uniform vec4 uAq[2];\nattribute float aPart,aSide;\nvarying vec3 vLo;\n';
/* his shadow is cast by the same moving body */
function littleDepth(U){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.defines={FLAT_SHADED:''};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=LITTLE_UNI+sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);};m.customProgramCacheKey=()=>'littleD11';return m;}
function newLittle(C){const L=TOON.tplLittle;if(!L)return null;const S=LITTLE.S,T={little:1};
  const root=new THREE.Group(),mov=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(mov);mov.add(hips);hips.add(body);body.add(head);
  const U={uPh:{value:0},uAmp:{value:0},uT:{value:0},uWave:{value:1},uSit:{value:0},uYaw:{value:0},uPit:{value:0},uJump:{value:0},uJv:{value:0},uSwim:{value:0},uAbR:{value:0},uAbL:{value:0},uAbX:{value:0},uPiR:{value:0},uPiL:{value:0},uKick:{value:0},uSpread:{value:0},uFlut:{value:0},uZen:{value:0},uRun:{value:0},uArmDn:{value:1},uMouth:{value:LITTLE_MOUTHS.indexOf(C?.mouth||TOON.cfg.mouth||'grin')>0?LITTLE_MOUTHS.indexOf(C?.mouth||TOON.cfg.mouth||'grin'):0},uGun:{value:0},uWl:{value:0},uHr:{value:0},uLg:{value:[...Array(6)].map(()=>new V3())},uUb:{value:new V3()},uLq:{value:[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)]},uElb:{value:new THREE.Vector2()},uWrs:{value:new THREE.Vector2()},uAg:{value:[...Array(8)].map(()=>new V3())},uAq:{value:[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)]},uSkin:{value:new THREE.Color(C?.lskin||TOON.cfg.lskin||'#28272b')},uTx:{value:1/1024}};
  L.traverse(o=>{if(!o.isMesh)return;const iw=o.material.map?.image?.width;if(iw)U.uTx.value=1/iw;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.6,metalness:0,envMapIntensity:.3});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=LITTLE_UNI+sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);
      sh.fragmentShader='uniform vec3 uSkin;uniform float uTx,uZen,uMouth;\nvarying vec3 vLo;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+LITTLE_SKIN);};
    m.customProgramCacheKey=()=>'little12';const k=new THREE.Mesh(o.geometry,m);k.scale.setScalar(S);k.castShadow=true;k.customDepthMaterial=littleDepth(U);mov.add(k);const pg=littleMouthPatch(o.geometry);if(pg){const k2=new THREE.Mesh(pg,m);k2.scale.setScalar(S);mov.add(k2);}});
  /* a head the size of the classic one, where his is, for hats: his head is .2 across, its middle .81 up */
  const hk=.2*S/.29;head.scale.setScalar(hk);head.position.y=.81*S-.27*hk;
  dressToon(body,head,{...C,top:'none'});
  /* hands (for anything that reaches for them) and stand-in arms, hidden: his are part of the model */
  const gl=[[.17,.3],[-.3,.3]].map(([x,y])=>{const g=new THREE.Group();g.position.set(x*S,y*S,.04);root.add(g);return g;}),sh=[0,1].map(()=>new THREE.Group());
  const arms=[makeHose(.026,'#111'),makeHose(.026,'#111')],legs=[makeHose(.03,'#111'),makeHose(.03,'#111')];[...arms,...legs].forEach(h=>{h.visible=false;root.add(h);});
  root.traverse(o=>{o.frustumCulled=false;});
  Object.assign(T,{root,mov,hips,body,head,U,eyes:[],smile:new THREE.Group(),oh:new THREE.Group(),gl,sh,arms,legs,t:0,ph:0,amp:0,sit:0,swim:0,jv:0,airT:0,blink:0,nextBlink:2,look:new THREE.Vector2(),lookT:new THREE.Vector2(),nextLook:1.5,air:0,land:0,sq:1,sqv:0});
  return T;}
/* swimming. Three strokes, blended as he goes from one to the other:
   - under water: breaststroke, lying flat. Arms out in front glide, sweep out to the sides, tuck in under his chin
     and shoot forward again; the legs frog kick as the arms shoot out. Slower when he's just hanging there
   - at the surface, still: a gentle upright breaststroke to stay afloat, arms sculling out and in at chest height,
     a slow frog kick, bobbing
   - at the surface, moving: front crawl with his head up: arms windmill half a turn apart, the body rolls with them,
     the legs flutter kick
   Angles go to the shader (arms: uAb raises an arm out to the side, uPi swings it forward; legs: uKick, uSpread, uFlut) */
function littleSwim(T,dt,st){const sw=T.sw||(T.sw={br:0,tr:0,cr:0,ph:0,pitch:0,yaw:0,roll:0,bob:0,head:0}),U=T.U,on=st.swim?1:0,mv=Math.min(1,(st.speed||0)*1.6);
  const k=Math.min(1,dt*5),tb=on*(st.under?1:0),tt=on*(st.under?0:1)*(1-mv),tc=on*(st.under?0:1)*mv;
  sw.br+=(tb-sw.br)*k;sw.tr+=(tt-sw.tr)*k;sw.cr+=(tc-sw.cr)*k;const W=sw.br+sw.tr+sw.cr;
  sw.ph+=dt*(sw.br*(st.under&&mv<.2?.45:.8)+sw.tr*.55+sw.cr*.85)/Math.max(.001,W)*Math.min(1,W*3);
  const u=sw.ph%1,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},PI=Math.PI;
  /* breaststroke (arms swung forward by pi = straight out past his head as he lies flat): glide → sweep out to the sides →
     hands tucked in under his chin → shoot forward again. The legs frog kick as the arms shoot */
  let bAb,bPi,bKick,bSp;
  if(u<.35){const t=ss(0,.35,u);bAb=t*PI*.5;bPi=PI-t*PI*.5;bKick=0;bSp=0;}
  else if(u<.55){const t=ss(.35,.55,u);bAb=PI*.5-t*1.3;bPi=PI*.5+t*1.0;bKick=t*.9;bSp=t*.05;}
  else if(u<.75){const t=ss(.55,.75,u);bAb=(PI*.5-1.3)*(1-t);bPi=PI*.5+1.0+t*(PI*.5-1.0);bKick=.9*(1-t);bSp=.05*(1-t);}
  else{bAb=0;bPi=PI;bKick=0;bSp=0;}
  /* treading: arms forward at chest height (swung forward 1.3, half out) sculling apart and together; slow frog kick */
  const q=Math.sin(u*PI*2),tAb=.55+.45*q,tPi=1.25,tKick=.35+.3*Math.sin(u*PI*2+1.3),tSp=.04+.03*Math.sin(u*PI*2+1.3);
  /* crawl: each arm windmills forward over the top: swung from overhead (pi) down past the hip and round again */
  const cPiR=PI-u*PI*2,cPiL=PI-((u+.5)%1)*PI*2,cAb=.25;
  const n=1/Math.max(1e-3,W),b=sw.br*n,t=sw.tr*n,c=sw.cr*n,on2=Math.min(1,W);
  U.uSwim.value=on2;U.uAbR.value=on2*(b*bAb+t*tAb+c*cAb);U.uAbL.value=on2*(b*bAb+t*tAb+c*cAb);
  U.uPiR.value=on2*(b*bPi+t*tPi+c*cPiR);U.uPiL.value=on2*(b*bPi+t*tPi+c*cPiL);
  U.uKick.value=on2*(b*bKick+t*tKick);U.uSpread.value=on2*(b*bSp+t*tSp);U.uFlut.value=on2*c*.35*Math.sin(u*PI*8);
  /* the body: flat for both strokes that travel, upright treading; the crawl rolls side to side; he bobs */
  sw.pitch=on2*(b*1.45+t*.22+c*1.3);sw.roll=on2*c*.3*Math.sin(u*PI*2);sw.yaw=0;
  sw.bob=on2*(t*.03*Math.sin(u*PI*2+2)+b*.02*Math.sin(u*PI*2));
  /* in the crawl his head stays up out of the water, looking ahead; flat under water he looks a little ahead too */
  sw.head=on2*(c*2.3+b*1.2);}
function littleAnim(T,dt,st){const S=LITTLE.S,U=T.U,sp=st.swim?0:(st.speed||0);T.t+=dt;
  /* a single jump (not the double jump's flip): the walk stops while he's in the air and the jump pose takes over */
  const jumping=!!st.air&&!st.wr&&st.flip==null&&st.roll==null&&!st.swim&&!st.sit;T.air+=((jumping?1:0)-T.air)*Math.min(1,dt*(jumping?16:st.wr?9:22));
  if(jumping){T.airT=(T.airT||0)+dt;}else{if((T.airT||0)>.12&&!st.swim&&st.flip==null){T.land=1;T.landA=st.wr?.4:1;}T.airT=0;}
  T.jv+=((jumping?Math.max(-1,Math.min(1,(st.vy||0)/5)):0)-(T.jv||0))*Math.min(1,dt*12)||0;
  T.amp+=((sp>.05&&!jumping&&!(st.air&&!st.swim)?Math.min(1,sp/3+.35):0)-T.amp)*Math.min(1,dt*(jumping?14:8));T.ph+=dt*(2.25+sp*2.3)*1.5*(1+.5*(T.run||0))*(sp>.05&&!jumping?1:0);
  T.run=(T.run||0)+((st.run||0)-(T.run||0))*Math.min(1,dt*6);   /* running (st.run, from how fast you're going): blends in the run */
  T.sit+=((st.sit?1:0)-T.sit)*Math.min(1,dt*10);T.swim+=((st.swim?1:0)-T.swim)*Math.min(1,dt*4);
  littleSwim(T,dt,st);
  const walk=T.amp*(1-T.sit)*(1-T.swim),s=Math.sin(T.ph),c=Math.cos(T.ph);
  U.uPh.value=T.ph;U.uRun.value=T.run*(1-T.air)*(1-T.swim);U.uAmp.value=T.amp*(1-T.swim)*(1-T.air);U.uJump.value=T.air;U.uJv.value=T.jv||0;U.uT.value=T.t;const G=0;   /* no wave: both hands stay down (the user's wish) */
  U.uWave.value=G*(1-T.sit)*(1-T.swim);U.uArmDn.value=(1-G)*(1-T.sit)*(1-T.swim);
  /* walking like an old cartoon (the user's Mickey reference): the arms swing wide against the legs, further forward
     (nearly level) than back; uPiR/uPiL swing an arm forward about its shoulder. The run's own pump (shader) takes over as he speeds up */
  {const ws=Math.min(1,walk*1.5)*(1-T.run)*(1-T.air),sw=v=>v>0?1.15*v:.6*v;U.uPiR.value+=ws*(sw(s)+.1);U.uPiL.value+=ws*(sw(-s)+.1);}U.uSit.value=T.sit;
  /* standing about, he's never quite still: his head drifts a little (slow, uneven turns and nods) */
  {const iw=Math.max(0,1-walk*2)*(1-T.air)*(1-T.swim)*(1-(st.zen||0)),t=T.t;T.hdY=(.07*Math.sin(t*.41)+.035*Math.sin(t*1.07+1))*iw;T.hdP=(.04*Math.sin(t*.63+2)+.018*Math.sin(t*1.31))*iw;}
  U.uYaw.value=(st.headYaw||0)+T.hdY;U.uPit.value=(st.headPitch||0)+T.sw.head+T.hdP;
  /* double jumps, posed for Little himself (the body's turn is further down): uAb raises an arm out to the side, uPi swings
     it forward; uKick brings both knees up, uFlut one more than the other, uSpread opens the legs.
     somersault: arms thrown up, then a tight tuck (knees to his chest, arms hugging them), opening out with arms wide to land
     spin: arms straight out like a skater, one knee up (passé)  · star: arms flung out wide, a little up, and legs wide: a big X in mid-air */
  {const f=st.roll==null&&st.flip!=null?Math.min(1,Math.max(0,st.flip)):null;
    if(f!=null){const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},env=sm(0,.1,f)*(1-sm(.82,1,f)),dj=st.dj||TOON.cfg.dj||'flip';
      const set=(k,v,w)=>{U[k].value+=(v-U[k].value)*w;};
      /* his left arm's side raise only works through the swim gate (uSwim); there uAbL .38 is where it hangs, so it takes the right arm's angle + .38 */
      if(U.uSwim.value<.01)U.uAbL.value=.38;U.uSwim.value=Math.max(U.uSwim.value,env);
      if(dj==='spin'){set('uAbR',1.45,env);set('uAbL',1.83,env);set('uPiR',.12,env);set('uPiL',.12,env);set('uKick',.25,env);set('uFlut',-.55,env);}
      else if(dj==='star'){const b=sm(0,.25,f)*(1-sm(.7,1,f));set('uAbR',1.75,b);set('uAbL',2.1,b);set('uPiR',-.1,b);set('uPiL',-.1,b);set('uSpread',.1,b);set('uKick',0,b);}
      else{const tk=sm(.12,.3,f)*(1-sm(.68,.86,f)),up=sm(0,.08,f)*(1-sm(.1,.24,f)),out=sm(.7,.9,f)*(1-sm(.92,1,f));
        set('uPiR',2.7,up);set('uPiL',2.7,up);set('uPiR',.95,tk);set('uPiL',.95,tk);set('uAbR',.15,tk);set('uAbL',.53,tk);
        set('uAbR',1.25,out);set('uAbL',1.63,out);set('uKick',1.45,tk);set('uSpread',.035,tk);T.tuck=tk;}
      U.uArmDn.value*=1-env;U.uWave.value*=1-env;}
    if(f==null||(st.dj||TOON.cfg.dj||'flip')!=='flip')T.tuck=0;}
  /* meditating (Esc menu, 12x): the raised arm comes down, arms held out to his sides with the hands at his knees, legs in the lotus pose (uZen) */
  {const z=st.zen||0;if(z>0){U.uSwim.value+=(1-U.uSwim.value)*z;U.uAbR.value+=(1.0-U.uAbR.value)*z;U.uAbL.value+=(1.8-U.uAbL.value)*z;U.uPiR.value+=(.3-U.uPiR.value)*z;U.uPiL.value+=(.3-U.uPiL.value)*z;U.uWave.value*=1-z;U.uArmDn.value*=1-z;U.uSit.value*=1-z;U.uPit.value+=(-.1-U.uPit.value)*z;}U.uZen.value=z;}
  /* the whole body: a springy bounce on each step (highest as the legs pass), his weight shifting side to side,
     leaning into a swim, and turning about his middle for a double jump */
  const mid=.5*S,flip=st.roll!=null?st.roll:st.flip;const Rn=T.run*(1-T.air),pc=Math.pow(Math.abs(c),1.5);const q2=2*T.ph,bn=Math.pow(.5+.5*Math.cos(q2-.45),.8);   /* each step: down just after the heel lands, up just after the legs pass */
  T.mov.position.set(Math.sin(T.ph)*.015*S*walk,mid+((1-Rn)*(bn*.08+.005)+Rn*((1-pc)*.1+0))*S*walk,0);   /* running: lowest as a foot takes his weight, up in the air between steps (both feet off the ground) */
  T.mov.rotation.set(T.sw.pitch+.35*Rn*walk-.09*(1-Rn)*walk*Math.sin(q2),T.sw.yaw,-s*.07*walk*(1-T.air)+T.sw.roll);T.mov.position.y+=T.sw.bob*S;
  /* rubber-hose stretch on the way up, round at the top, squash on landing that springs back with a wobble */
  {const up=Math.max(0,T.jv||0)*T.air,dn=Math.max(0,-(T.jv||0))*T.air;if(T.land>0)T.land=Math.max(0,T.land-dt/.42);
   const L=T.land>0?Math.sin((1-T.land)*Math.PI*2.2)*T.land*(T.landA||1):0,sy=1+.3*up-.06*dn-.32*L,sx=1-.14*up+.05*dn+.24*L;
   const wq=(1-Rn)*walk*(1-T.air)*(bn-.5)*2;T.mov.scale.set(sx*(1-.022*wq),sy*(1+.045*wq),sx*(1-.022*wq));T.mov.position.y=mid*sy+(T.mov.position.y-mid)*(1-T.air);}if(flip!=null){const k=Math.min(1,Math.max(0,flip))*Math.PI*2;if(st.roll==null&&(st.dj||TOON.cfg.dj)==='star'){/* star jump: he bursts wide and flat in mid-air, then snaps back */const b=Math.sin(Math.min(1,Math.max(0,flip))*Math.PI);T.mov.scale.x*=1+.12*b;T.mov.scale.z*=1+.06*b;T.mov.scale.y*=1-.06*b;T.mov.rotation.z+=.25*Math.sin(k*2);}
   else if((st.dj||TOON.cfg.dj)==='spin'&&st.roll==null)T.mov.rotation.y=k;else{T.mov.rotation.x-=k;const tk=T.tuck||0;T.mov.scale.y*=1-.1*tk;T.mov.scale.x*=1+.04*tk;}}
  T.mov.children.forEach(o=>{if(o.isMesh)o.position.y=-mid;});T.hips.position.y=-mid;
  /* the hat follows his head the way the shader moves it: yaw, sway, chin up, and the lean back from the hips */
  /* breathing: his whole body swells a touch and settles, every 3 s or so, feet kept on the ground; a faint sway */
  {const ib=Math.max(0,1-walk*2)*(1-T.air)*(1-T.swim)*(st.flip==null?1:0),br=Math.sin(T.t*2.1)*ib,dy=.014*br;
    T.mov.scale.y*=1+dy;T.mov.scale.x*=1-.005*br;T.mov.scale.z*=1+.008*br;T.mov.position.y+=mid*dy;T.mov.rotation.z+=.012*Math.sin(T.t*.7)*ib;}
  const WL=littleWall(T,dt,st);   /* riding a wall (12s3): body, legs, arms, spine; and how his head moves with it */
  /* tripping over (12q6): he stumbles, falls flat on his face with his arms flung out ahead, his legs bounce up, and he pushes himself back up */
  if(st.trip!=null){const q=tripPose(st.trip),a=q.a,k=Math.min(1,st.trip/.08)*(1-q.up),set=(n,v)=>{U[n].value+=(v-U[n].value)*k;};
    T.mov.rotation.x+=a;T.mov.position.z+=mid*Math.sin(a);T.mov.position.y+=mid*(Math.cos(a)-1)+.24*q.down+q.hop;
    const fl=q.fl*Math.sin(st.trip*34);set('uPiR',2.5*q.down+(1.1+.9*fl)*(1-q.down));set('uPiL',2.5*q.down+(1.1-.9*fl)*(1-q.down));set('uAbR',.35+.7*q.fl);set('uKick',-.25*q.down-.75*q.kick);set('uSpread',.05*q.down);set('uPit',.9*q.down);U.uFlut.value+=.25*q.kick*Math.sin(st.trip*30);}
  if(st.bath){U.uPiR.value+=.8;U.uPiL.value+=.8;U.uAbR.value-=.12;}   /* in the bath: hands in front of him, under the foam */
  /* asleep: flat on his back, hands on his tummy, breathing slowly */
  T.lie=(T.lie||0)+((st.lie?1:0)-(T.lie||0))*Math.min(1,dt*7);if(T.lie>.004){const L=T.lie*T.lie*(3-2*T.lie),b=Math.sin(T.t*1.5);T.mov.rotation.x-=Math.PI/2*L;T.mov.position.y+=(-mid+.25)*L;T.mov.position.z-=.16*L;T.mov.scale.z*=1+.035*b*L;
    for(const[n,v]of[['uPiR',.55],['uPiL',.55],['uAbR',-.22],['uKick',.06],['uSpread',.03],['uYaw',.12*Math.sin(T.t*.3)],['uPit',.25]])U[n].value+=(v-U[n].value)*L;}
  /* eating: the hand comes up to his mouth and he chews */
  if(!WL){const e=st.eat!=null?Math.sin(Math.min(1,st.eat/.62)*Math.PI)**.6:0;U.uElb.value.x=1.25*e;if(e>0){U.uPiR.value+=(1.75-U.uPiR.value)*e;U.uAbR.value+=(-.42-U.uAbR.value)*e;T.hdP+=.22*Math.abs(Math.sin(st.eat*15))*e;U.uPit.value+=.22*Math.abs(Math.sin(st.eat*15))*e;}}
  {const W=walk*(1-T.sit),h=U.uYaw.value+.05*s*W,rl=.07*s*W+U.uHr.value,hp=(st.headPitch||0)+(T.hdP||0)+(-.1-(st.headPitch||0))*(st.zen||0)+(WL?WL.pit:0),pt=-hp*.45-.2*W,lb=-.13*W;
    const rx=(q,ang,cy,cz)=>{const y=q[1]-cy,z=q[2]-cz;return[q[0],cy+y*Math.cos(ang)-z*Math.sin(ang),cz+y*Math.sin(ang)+z*Math.cos(ang)];};
    let q=[-.046,.8,-.077];q=[q[0]*Math.cos(rl)-(q[1]-.62)*Math.sin(rl),.62+q[0]*Math.sin(rl)+(q[1]-.62)*Math.cos(rl),q[2]];q=rx(q,pt,.62,0);q=rx(q,lb,.42,0);
    T.head.rotation.set(pt+lb,h,rl,'YXZ');if(WL){const v=new V3(...q);littleUb(U,v);q=v.toArray();T.head.quaternion.premultiply(littleUbQ(U));}
    const off=new V3(0,-.27*T.head.scale.y,0).applyQuaternion(T.head.quaternion);
    T.head.position.set(q[0]*S+off.x,q[1]*S+off.y,q[2]*S+off.z);T.head.userData.pos0=1;}littleHeld(T,dt,st);}
