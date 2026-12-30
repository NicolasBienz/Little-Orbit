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
function smoothSeamNormals(g){const P=g.attributes.position,I=g.index,J=I&&I.array,n=P.count,key=new Map(),id=new Int32Array(n),X=new Float64Array(n*3),Q=P.array,w=P.itemSize,raw=!P.normalized&&!P.isInterleavedBufferAttribute;let m=0;
  /* a place as one number (rounded to 1/10000): words for all of them took most of the time */
  for(let i=0;i<n;i++){const x=X[i*3]=raw?Q[i*w]:P.getX(i),y=X[i*3+1]=raw?Q[i*w+1]:P.getY(i),z=X[i*3+2]=raw?Q[i*w+2]:P.getZ(i),a=Math.round(x*1e4)+65536,b=Math.round(y*1e4)+65536,c=Math.round(z*1e4)+65536,k=a>=0&&a<131072&&b>=0&&b<131072&&c>=0&&c<131072?(a*131072+b)*131072+c:a+','+b+','+c;let j=key.get(k);if(j===undefined)key.set(k,j=m++);id[i]=j;}
  const acc=new Float64Array(m*3),tri=J?I.count/3:n/3;
  for(let t=0;t<tri;t++){const i0=J?J[t*3]:t*3,i1=J?J[t*3+1]:t*3+1,i2=J?J[t*3+2]:t*3+2,x=X[i0*3],y=X[i0*3+1],z=X[i0*3+2],bx=X[i1*3]-x,by=X[i1*3+1]-y,bz=X[i1*3+2]-z,cx=X[i2*3]-x,cy=X[i2*3+1]-y,cz=X[i2*3+2]-z,nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx;
    let j=id[i0]*3;acc[j]+=nx;acc[j+1]+=ny;acc[j+2]+=nz;j=id[i1]*3;acc[j]+=nx;acc[j+1]+=ny;acc[j+2]+=nz;j=id[i2]*3;acc[j]+=nx;acc[j+1]+=ny;acc[j+2]+=nz;}
  const N=new Float32Array(n*3);for(let i=0;i<n;i++){const j=id[i]*3,x=acc[j],y=acc[j+1],z=acc[j+2],l=1/(Math.sqrt(x*x+y*y+z*z)||1);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l;}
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
  float f=(-.42*ls*walk+uFt)*fm;y=p.y-.11;z=p.z+.03;p.y=.11+y*cos(f)-z*sin(f);p.z=-.03+y*sin(f)+z*cos(f);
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
{vec3 o=transformed,p=o;vPt=aPart;vLo=o;
  float s=sin(uPh),s2=sin(uPh*2.),walk=uAmp*(1.-uSit);
  vec3 hc=vec3(-.046,.8,-.077);float hm=smoothstep(.219,.21,length(o-hc));/* armour (12s4): 5/6 on an arm, 7 on the head, 8 on the chest */bool aRm=aPart>4.5&&aPart<6.5,aHd=aPart>6.5&&aPart<7.5,aCh=aPart>7.5;if(aHd)hm=1.;else if(aPart>4.5)hm=0.;
  /* holding his breath (12q9b): both cheeks swell up beside his mouth */
  if(uPuff>0.&&hm>0.&&aPart<.5){vec3 n0=normalize(o-hc),kA=o-vec3(-.186,.735,.055),kB=o-vec3(.050,.735,.090);float wA=exp(-dot(kA,kA)*150.),wB=exp(-dot(kB,kB)*150.);p+=n0*(wA+wB)*.052*uPuff*hm;
#ifndef FLAT_SHADED
    vNormal=normalize(vNormal+normalMatrix*((kA*wA+kB*wB)*13.*uPuff));
#endif
  }
  /* the pieces (aPart): shoes and gloves move whole */
  float pRS=step(.5,aPart)*step(aPart,1.5),pLS=step(1.5,aPart)*step(aPart,2.5),pRG=step(2.5,aPart)*step(aPart,3.5),pLG=step(3.5,aPart)*step(aPart,4.5),shoe=pRS+pLS,bod=1.-shoe-pRG-pLG;
  float la=pRG+bod*smoothstep(-.155,-.18,o.x)*smoothstep(.62,.5,o.y)*smoothstep(.2,.26,o.y)*(1.-hm),xm=mix(.14,.05,smoothstep(.6,.64,o.y)),ra=pLG+bod*smoothstep(-.155,-.18,${(2*-.0255).toFixed(4)}-o.x)*smoothstep(.62,.5,o.y)*smoothstep(.2,.26,o.y)*(1.-hm);   /* the mirror of la (his left arm is the right one mirrored, littleArmSwap) */
  if(aCh||aHd){la=0.;ra=0.;}if(aRm){la=aPart<5.5?1.:0.;ra=1.-la;}
  /* which leg: split along the real gap between them (measured on the model); a shoe is wholly on its own side */
  float sc=mix(-.028,-.035,smoothstep(.24,.36,o.y)),sw0=mix(.012,.02,smoothstep(.16,.36,o.y));
  float side=abs(aSide)>.5?aSide:mix(smoothstep(sc-sw0,sc+sw0,o.x)*2.-1.,pLS-pRS,shoe);
  /* each leg swings on its own only below the crotch (about y .26): his seat and hips stay one solid piece instead of being
     dragged apart by each leg's stride */
  float leg=max(shoe,bod*smoothstep(.3,.2,o.y)*(1.-hm)*(1.-la)*(1.-ra));if(aCh)leg*=.45*(1.-uZen);
  /* each leg's whole motion is worked out for both legs and the results blended across the gap between them, so a
     vertex there never gets a phase halfway between the two legs (which flung it off in odd directions) */
  float t=mix(clamp((.3-o.y)/.19,0.,1.),1.,shoe);
  float ws=side*.5+.5;float fm=max(shoe,bod*smoothstep(.2,.135,o.y));vec3 rN=vec3(0.,1.,0.);
#ifndef FLAT_SHADED
  rN=objectNormal;
#endif
  vec3 wN;{vec3 pr=littleLeg(p,-1.,t,leg,fm,walk,rN),nr=gLN;p=mix(pr,littleLeg(p,1.,t,leg,fm,walk,rN),ws);wN=mix(nr,gLN,ws);}float y,z;
  /* chest puffed out */
  p.z+=.035*walk*smoothstep(-.02,.06,o.z)*smoothstep(.44,.52,o.y)*smoothstep(.64,.55,o.y)*smoothstep(.17,.1,abs(o.x))*(1.-la)*(1.-ra)*(1.-hm);
  /* head: chin up, swaying to the steps, and turned to where you look */
  float hw=hm*(aHd?1.:smoothstep(.58,.64,o.y)),h=uYaw*hw+.05*s*walk*hw,x=p.x;z=p.z;p.x=x*cos(h)+z*sin(h);p.z=-x*sin(h)+z*cos(h);
  float rl=(.07*s*walk+uHr)*hw;x=p.x;y=p.y-.62;p.x=x*cos(rl)-y*sin(rl);p.y=.62+x*sin(rl)+y*cos(rl);
  float pt=(-uPit*.45-.2*walk)*hw;y=p.y-.62;z=p.z;p.y=.62+y*cos(pt)-z*sin(pt);p.z=y*sin(pt)+z*cos(pt);
  /* his shoulders turn against his hips with every step (uTw) */
  if(uTw!=0.){float tw=uTw*smoothstep(.34,.54,o.y)*(1.-hw),c9=cos(tw),s9=sin(tw);x=p.x+.0255;z=p.z+.05;p.x=-.0255+x*c9+z*s9;p.z=-.05-x*s9+z*c9;}
  /* the whole upper body leans back a touch: proud */
  float lb=-.13*walk*smoothstep(.38,.5,o.y);y=p.y-.42;z=p.z;p.y=.42+y*cos(lb)-z*sin(lb);p.z=y*sin(lb)+z*cos(lb);
  /* wall riding: his spine bends and twists (uUb: forward, twist, sideways), a little more at every height, arms and head going along */
  if(uWl>0.){float ub=max(bod*smoothstep(.3,.56,o.y),max(la,ra));vec3 C=vec3(-.0255,.38,-.07),kX=vec3(1.,0.,0.),kY=vec3(0.,1.,0.),kZ=vec3(0.,0.,1.);
    if(hw>0.){wN=lzRot(wN,kY,h);wN=lzRot(wN,kZ,rl);wN=lzRot(wN,kX,pt);}
    p=C+lzRot(lzRot(lzRot(p-C,kY,uUb.y*ub),kX,uUb.x*ub),kZ,uUb.z*ub);wN=lzRot(lzRot(lzRot(wN,kY,uUb.y*ub),kX,uUb.x*ub),kZ,uUb.z*ub);
#ifndef FLAT_SHADED
    vNormal=normalize(mix(vNormal,normalMatrix*wN,uWl));
#endif
  }
  /* his arms (12s1): a rubber hose along a curve (uAg: shoulder, two points that shape it, wrist), its round section turning with it; the glove
     goes whole to the wrist, turned by uAq. The curve has everything his body does in it already, so it comes last */
  {bool rt=aRm?aPart<5.5:o.x<-.0255;vec3 S0=vec3(-.135,.548,-.095),W0=vec3(-.222,.395,-.143);if(!rt){S0.x=-.051-S0.x;W0.x=-.051-W0.x;}
   vec3 a0=W0-S0;float al=length(a0);a0/=al;float tr=dot(o-S0,a0)/al,tt=clamp(tr,0.,1.),gw=rt?pRG:pLG,am=max(gw,bod*(1.-hm)*smoothstep(.0,.24,tr)*smoothstep(.050,.043,length(o-S0-a0*al*tt)));if(aRm)am=1.;else if(aCh||aHd)am=0.;
   if(am>0.){int b=rt?0:4;vec3 A=uAg[b],P1=uAg[b+1],P2=uAg[b+2],W=uAg[b+3],N=rN,d=o-W0;vec4 q=rt?uAq[0]:uAq[1];float it=1.-tt;vec3 gN=rN;
    /* fingers closed round a handle (uCurl: right, left; 12v8): they roll about it, the thumb leans in */
    float cu=gw*(rt?uCurl.x:uCurl.y);if(cu>.001){vec3 n0=vec3(rt?1.:-1.,0.,0.);n0=normalize(n0-a0*dot(n0,a0));vec3 m0=cross(n0,a0);if(!rt)m0=-m0;vec3 g=vec3(dot(d,a0),dot(d,n0),dot(d,m0)),h=vec3(dot(rN,a0),dot(rN,n0),dot(rN,m0));
     float f=smoothstep(.095,.165,g.x)*cu,th=2.05*f,k=1.-.38*f,c=cos(th),s=sin(th),x=g.x-.115,y=g.y-.070;g.xy=vec2(.115,.070)+k*vec2(x*c-y*s,x*s+y*c);h.xy=vec2(h.x*c-h.y*s,h.x*s+h.y*c);
     float t2=.75*cu*smoothstep(-.055,-.085,g.z)*(1.-f);c=cos(t2);s=sin(t2);y=g.y;x=g.z+.055;g.yz=vec2(y*c-x*s,-.055+y*s+x*c);h.yz=vec2(h.y*c-h.z*s,h.y*s+h.z*c);
     d=a0*g.x+n0*g.y+m0*g.z;gN=a0*h.x+n0*h.y+m0*h.z;}
    vec3 C2=it*it*it*A+3.*it*it*tt*P1+3.*it*tt*tt*P2+tt*tt*tt*W,Tg=normalize(3.*it*it*(P1-A)+6.*it*tt*(P2-P1)+3.*tt*tt*(W-P2)+vec3(0.,-1e-4,0.)),off=o-(S0+a0*al*tt),kx=cross(a0,Tg);
    float sn2=length(kx),cs2=dot(a0,Tg);if(sn2>1e-4){kx/=sn2;off=off*cs2+cross(kx,off)*sn2+kx*dot(kx,off)*(1.-cs2);N=N*cs2+cross(kx,N)*sn2+kx*dot(kx,N)*(1.-cs2);}
    p=mix(p,mix(C2+off,W+d+2.*cross(q.xyz,cross(q.xyz,d)+q.w*d),gw),am);
#ifndef FLAT_SHADED
    vNormal=normalize(mix(vNormal,normalMatrix*mix(N,gN+2.*cross(q.xyz,cross(q.xyz,gN)+q.w*gN),gw),am));
#endif
   }}
  if(uGun>.5&&pRG>.5||uGun>1.5&&pLG>.5)p=vec3(-.1,.5,-.1);   /* his glove is a finger gun: littleGun (12y) draws that one instead */
  transformed=p;}`;
/* his skin: the texture comes in hundreds of small pieces with jagged, darker edges on black, and the pieces were painted
   in slightly different greys, so seams showed as blocky, pixelly patches all over his body. Every dark, uncoloured texel
   is drawn as one even skin black instead, except on the front of his head (eyes, mouth), so his face, white gloves,
   teeth and red shoes keep their texture exactly; the game's lighting does the shading */
const LITTLE_SKIN=`if(uNoHd>.5&&vLo.y>.578)discard;/* seen through his own eyes (sitting in the bath, on the toilet): no head in the way */
{/* out of breath (12q9b): his face goes blue, from the top of his head down to his neck */vec3 skC=mix(uSkin,vec3(.10,.27,.66),uBlue*.86*smoothstep(.555,.66,vLo.y)*step(vPt,.5));vec3 dn=normalize(vLo-vec3(-.046,.8,-.077));float face=smoothstep(.235,.215,length(vLo-vec3(-.046,.8,-.077)))*smoothstep(.0,.25,dn.z);
  /* a painted highlight on his left shoe read as a white spot: red, like the rest of it */
  if(vLo.x>0.&&vLo.y>.085&&vLo.y<.15&&length(vLo.xz-vec2(.067,-.028))>.068){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.364,0.,.002),smoothstep(.006,.03,min(diffuseColor.g,diffuseColor.b)));}
  /* his shoes in the colour chosen in Customize (uShoe; #a3000f = the red they're painted in, left as it is): the paint's light and dark stay */
  if(vLo.y<.17){vec3 sc=diffuseColor.rgb;float rd=smoothstep(.03,.10,sc.r-max(sc.g,sc.b))*step(.02,distance(uShoe,vec3(.367,0.,.0048)));diffuseColor.rgb=mix(sc,uShoe*min(1.35,sc.r/.364)+min(sc.g,sc.b)*.6,rd);}
  vec3 cc=diffuseColor.rgb;float lm=dot(cc,vec3(.2126,.7152,.0722)),sat=max(cc.r,max(cc.g,cc.b))-min(cc.r,min(cc.g,cc.b));
  /* his skin colour (uSkin, chosen in Customize). On the front of his head only the grey skin texels change: his eyes
     and mouth are drawn in pure black there, and stay black */
  float dk=smoothstep(.16,.11,lm)*smoothstep(.07,.035,sat);/* Nobody's tonic: only his gloves and shoes are left */if(uGone>.5&&(dk>.35||face>.02))discard;float k=dk*((1.-face)+face*smoothstep(.003,.008,lm));
  /* specks where the texture's pieces meet: his body, the back and the top of his head are skin through and through */
  k=max(k,step(vPt,.5)*smoothstep(.215,.235,vLo.y)*max(1.-smoothstep(.0,.02,face),smoothstep(.915,.925,vLo.y)));
  /* his eyes are black but streaked with thin grey lines in the texture, which took the skin colour. On his face, a texel
     mostly surrounded by pure black (11 or more of 16 texels round it, 2 and 4 texels away) is part of an eye or the
     mouth: it's drawn black. Skin beside an eye, or at the edge of a piece of the texture, has at most about half */
  float nb=0.;if(face>.01){for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a))*uTx;
    vec3 c1=texture2D(map,vMapUv+d*2.).rgb,c2=texture2D(map,vMapUv+d*4.).rgb;nb+=step(dot(c1,vec3(.2126,.7152,.0722)),.004)+step(dot(c2,vec3(.2126,.7152,.0722)),.004);}}
  /* the eyes and the mouth are hollows (less than .2 from his head's middle; the skin is at .202-.209): in there, any dark
     texel with black around it is black, so the hollows' walls and the slivers between teeth don't show skin. A big grey
     patch with little black round it (the pie-cut in each eye) keeps the skin colour */
  float ins=face*smoothstep(.2035,.2005,length(vLo-vec3(-.046,.8,-.077)));
  float feat=max(face*smoothstep(10.,11.,nb),ins*smoothstep(1.5,3.5,nb));diffuseColor.rgb=mix(mix(cc,skC,k*(1.-feat)),vec3(.004),feat*smoothstep(.3,.2,lm));
  /* white eyes with a black pie-cut pupil in each, if you pick them in Customize (uEye; black ones are the default on every skin, the user's rule) */
  float eD=uEye;if(eD>.001&&dn.z>.1&&vLo.y>.785){vec2 e=vLo.xy-vec2(-.046,.8);float sd=e.x<-.02?-1.:1.;e-=sd<0.?vec2(-.095,.052):vec2(.057,.054);
    vec2 er=sd<0.?vec2(.0445,.0545):vec2(.0465,.0525);float o=length(e/er),aw=max(fwidth(o),.02),w1=1.-smoothstep(1.-aw,1.+aw,o);vec2 pe=(e-vec2(-.006,-.008))/(er*vec2(.60,.66));float po=length(pe),pw=max(fwidth(po),.03);
    float an=atan(pe.y,pe.x),cut=smoothstep(.36,.30,abs(abs(an)<1.6?9.:an>0.?an-2.85:an+3.43))*smoothstep(.12,.2,po);float pup=(1.-smoothstep(1.-pw,1.+pw,po))*(1.-cut);
    vec3 ec=mix(vec3(.93,.91,.86),vec3(.006),max(pup,smoothstep(.86,.92,o)*smoothstep(.10,.25,dot(skC,vec3(.2126,.7152,.0722)))));diffuseColor.rgb=mix(diffuseColor.rgb,ec,eD*w1);}
  /* half-closed eyes (uLid 0..1, only in a film): a lid of his own skin comes down over each eye, with a line along its edge */
  if(uLid>.001&&dn.z>.1&&vLo.y>.785){vec2 e=vLo.xy-vec2(-.046,.8);float sd=e.x<-.02?-1.:1.;e-=sd<0.?vec2(-.095,.052):vec2(.057,.054);e/=sd<0.?vec2(.0445,.0545):vec2(.0465,.0525);
    float o=length(e),y=1.12-2.2*uLid-.10*e.x*e.x,on=1.-smoothstep(1.06,1.12,o);float sl=dot(skC,vec3(.2126,.7152,.0722));vec3 lc=sl<.25?mix(skC,vec3(.55,.53,.56),.5):skC*.25;
    diffuseColor.rgb=mix(diffuseColor.rgb,skC,on*smoothstep(y-.03,y+.03,e.y));diffuseColor.rgb=mix(diffuseColor.rgb,lc,on*smoothstep(.10,.05,abs(e.y-y))*step(.02,uLid));}
  /* meditating: his grin closes. The open mouth (teeth and all) is painted over with skin, and a calm closed mouth is
     drawn instead, a thin line with the corners turned up a touch, a shade lighter than dark skin (darker than light skin) */
  /* a mouth of his own (Customize, uMouth 1..5), or the calm closed mouth while meditating: the grin (teeth and all) is painted
     over with skin and the new mouth drawn on it. Lines and rims are a shade lighter than dark skin (darker than light skin) so
     they show on any skin; inside the mouth is dark red, the tongue pink, teeth white */
  float zz=smoothstep(.35,.75,uZen),zc=max(zz,step(.5,uMouth))*face;if(zc>0.){vec2 q=vLo.xy-${MOUTH_C};vec2 q4=q/${MOUTH_R};q4*=q4;q4*=q4;float inM=smoothstep(1.06,.96,pow(q4.x+q4.y,.25));
    float sl=dot(skC,vec3(.2126,.7152,.0722));vec3 lc=sl<.25?mix(skC,vec3(.55,.53,.56),.55):skC*.25;
    vec3 col=skC;float ax=abs(q.x);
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
    else if(m>6.5){/* holding his breath: pressed shut, a tight wavy line with a crease at each end */float ly=-.004+.0055*sin(q.x*150.);col=mix(col,lc,max(LIT_LINE(ly,.040,.0075),smoothstep(.0065,.0025,abs(ax-.050+.010*pow(q.y/.02,2.)))*smoothstep(.024,.014,abs(q.y+.002))));}
    else if(m>5.5){/* fed up (his parents in the opening film, 13jb): corners down */float ly=.008-.040*pow(clamp(ax/.08,0.,1.),2.);col=mix(col,lc,LIT_LINE(ly,.084,.008));}
    else{/* oh! a small round open mouth */vec2 e=q-vec2(0.,-.02);float r=length(e*vec2(1.,.82));float ins=smoothstep(.032,.029,r),rim=smoothstep(.004,.0015,abs(r-.032));
      col=mix(mix(col,vec3(.22,.03,.05),ins),lc,rim);}
    #undef LIT_LINE
    /* the skin around it stops at his eyes */vec2 ey=vLo.xy-vec2(-.046,.8);float ed=ey.x<-.02?-1.:1.;ey-=ed<0.?vec2(-.095,.052):vec2(.057,.054);ey/=ed<0.?vec2(.0445,.0545):vec2(.0465,.0525);
    diffuseColor.rgb=mix(diffuseColor.rgb,col,zc*max(inM,step(.5,uMouth)*smoothstep(.15,.12,length(q)))*smoothstep(1.06,1.14,length(ey)));}}`;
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
/* he's the star of the show: however dark it is he keeps at least this much light (HERO, worked out for the exposure in 13e), a soft cool one from
   above, so night and unlit rooms never swallow him, and an edge light that draws his outline against the dark */
var HERO={value:0};const HERO_GLSL=`{float got=dot(totalDiffuse,vec3(.3333))/max(dot(diffuseColor.rgb,vec3(.3333)),.002),need=max(0.,uHero-got)*step(.0001,uHero);
 vec3 hv=normalize(vViewPosition);float rim=pow(1.-saturate(dot(normal,hv)),2.6);outgoingLight+=diffuseColor.rgb*vec3(.90,.95,1.08)*need*(.78+.32*normal.y)+vec3(.62,.74,1.)*rim*need*.30;}
`;
/* the same for what he wears (its own copies: the materials are shared with the world) */
function heroWear(g){const M=heroWear.m=heroWear.m||new Map();g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material.lights&&!o.material.isMeshToonMaterial&&!o.material.isMeshStandardMaterial||o.material.isShaderMaterial||o.material.userData.hero)return;const a=o.material;let b=M.get(a);if(!b){b=a.clone();b.userData.hero=1;const f=a.onBeforeCompile,k=a.customProgramCacheKey();
  b.onBeforeCompile=(sh,r)=>{f&&f.call(a,sh,r);sh.uniforms.uHero=HERO;const T=sh.fragmentShader.includes('totalDiffuse')?'':'vec3 totalDiffuse=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;';sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',HERO_GLSL.replace('{float got','{'+T+'float got')+'#include <opaque_fragment>').replace('void main() {','uniform float uHero;\nvoid main() {');};b.customProgramCacheKey=()=>'hero|'+k;M.set(a,b);}o.material=b;});}
const LITTLE_UNI='uniform float uPuff,uFt,uPh,uAmp,uT,uWave,uSit,uYaw,uPit,uJump,uJv,uSwim,uAbR,uAbL,uAbX,uPiR,uPiL,uKick,uSpread,uFlut,uZen,uRun,uArmDn,uMouth,uGun,uWl,uHr,uTw;uniform vec3 uLg[6],uUb;uniform vec4 uLq[2];uniform vec2 uElb,uWrs,uCurl;uniform vec3 uAg[8];uniform vec4 uAq[2];\nattribute float aPart,aSide;\nvarying vec3 vLo;varying float vPt;\n';
/* his shadow is cast by the same moving body */
function littleDepth(U){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.defines={FLAT_SHADED:''};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=LITTLE_UNI+sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);};m.customProgramCacheKey=()=>'littleD17';return m;}
function newLittle(C){const L=TOON.tplLittle;if(!L)return null;const S=LITTLE.S,T={little:1};
  const root=new THREE.Group(),mov=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(mov);mov.add(hips);hips.add(body);body.add(head);
  const U={uPuff:{value:0},uFt:{value:0},uBlue:{value:0},uPh:{value:0},uAmp:{value:0},uT:{value:0},uWave:{value:1},uSit:{value:0},uYaw:{value:0},uPit:{value:0},uJump:{value:0},uJv:{value:0},uSwim:{value:0},uAbR:{value:0},uAbL:{value:0},uAbX:{value:0},uPiR:{value:0},uPiL:{value:0},uKick:{value:0},uSpread:{value:0},uFlut:{value:0},uZen:{value:0},uRun:{value:0},uArmDn:{value:1},uMouth:{value:LITTLE_MOUTHS.indexOf(C?.mouth||TOON.cfg.mouth||'grin')>0?LITTLE_MOUTHS.indexOf(C?.mouth||TOON.cfg.mouth||'grin'):0},uEye:{value:(C?.leye||TOON.cfg.leye)==='white'?1:0},uGun:{value:0},uNoHd:{value:0},uGone:{value:0},uLid:{value:0},uWl:{value:0},uHr:{value:0},uTw:{value:0},uLg:{value:[...Array(6)].map(()=>new V3())},uUb:{value:new V3()},uLq:{value:[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)]},uElb:{value:new THREE.Vector2()},uWrs:{value:new THREE.Vector2()},uCurl:{value:new THREE.Vector2()},uAg:{value:[...Array(8)].map(()=>new V3())},uAq:{value:[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)]},uSkin:{value:new THREE.Color(C?.lskin||TOON.cfg.lskin||'#28272b')},uShoe:{value:new THREE.Color(C?.lshoe||TOON.cfg.lshoe||'#a3000f')},uTx:{value:1/1024}};
  L.traverse(o=>{if(!o.isMesh)return;const iw=o.material.map?.image?.width;if(iw)U.uTx.value=1/iw;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.6,metalness:0,envMapIntensity:.3});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=LITTLE_UNI+sh.vertexShader.replace('void main() {',LITTLE_LEG+'void main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);
      sh.uniforms.uHero=HERO;sh.fragmentShader='uniform vec3 uSkin,uShoe;uniform float uTx,uZen,uMouth,uNoHd,uGone,uEye,uBlue,uLid;\nvarying vec3 vLo;varying float vPt;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+LITTLE_SKIN).replace('#include <opaque_fragment>',HERO_GLSL+'#include <opaque_fragment>').replace('void main() {','uniform float uHero;\nvoid main() {');};
    m.customProgramCacheKey=()=>'little22';const k=new THREE.Mesh(o.geometry,m);k.scale.setScalar(S);k.castShadow=true;k.customDepthMaterial=littleDepth(U);mov.add(k);const pg=littleMouthPatch(o.geometry);if(pg){const k2=new THREE.Mesh(pg,m);k2.scale.setScalar(S);mov.add(k2);}});
  /* a head the size of the classic one, where his is, for hats: his head is .2 across, its middle .81 up */
  const hk=.2*S/.29;head.scale.setScalar(hk);head.position.y=.81*S-.27*hk;
  dressToon(body,head,{...C,top:'none'});heroWear(head);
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
  let bKick=0,bSp=0;if(u>.35&&u<.75){const t=u<.55?ss(.35,.55,u):1-ss(.55,.75,u);bKick=.9*t;bSp=.05*t;}
  /* treading: arms forward at chest height (swung forward 1.3, half out) sculling apart and together; slow frog kick */
  const tKick=.35+.3*Math.sin(u*PI*2+1.3),tSp=.04+.03*Math.sin(u*PI*2+1.3);
  const n=1/Math.max(1e-3,W),b=sw.br*n,t=sw.tr*n,c=sw.cr*n,on2=Math.min(1,W);
  U.uSwim.value=on2;T.swK=on2;   /* the arms: laSwim (12s1) */
  U.uKick.value=on2*(b*bKick+t*tKick);U.uSpread.value=on2*(b*bSp+t*tSp);U.uFlut.value=on2*c*.35*Math.sin(u*PI*8);
  /* the body: flat for both strokes that travel, upright treading; the crawl rolls side to side; he bobs */
  sw.pitch=on2*(b*1.45+t*.22+c*1.3);sw.roll=on2*c*.3*Math.sin(u*PI*2);sw.yaw=0;
  /* at the surface his head is out of the water (his eyes are lower than the camera's 1.6 m: without the lift he swam right under it) */sw.bob=on2*(t*(.40+.03*Math.sin(u*PI*2+2))+c*(.34+.03*Math.sin(u*PI*4))+b*.02*Math.sin(u*PI*2));
  /* in the crawl his head stays up out of the water, looking ahead; flat under water he looks a little ahead too */
  sw.head=on2*(c*2.3+b*1.2);}
function littleAnim(T,dt,st){const S=LITTLE.S,U=T.U,sp=st.swim?0:(st.speed||0);T.t+=dt;
  /* a single jump (not the double jump's flip): the walk stops while he's in the air and the jump pose takes over */
  const jumping=!!st.air&&!st.wr&&st.flip==null&&st.roll==null&&!st.swim&&!st.sit;T.air+=((jumping?1:0)-T.air)*Math.min(1,dt*(jumping?16:st.wr?9:22));
  if(jumping){T.airT=(T.airT||0)+dt;}else{if((T.airT||0)>.12&&!st.swim&&st.flip==null){T.land=1;T.landA=st.wr?.4:1;}T.airT=0;}
  T.jv+=((jumping?Math.max(-1,Math.min(1,(st.vy||0)/5)):0)-(T.jv||0))*Math.min(1,dt*12)||0;
  T.amp+=((sp>.05&&!jumping&&!(st.air&&!st.swim)?Math.min(1,sp/3+.35):0)-T.amp)*Math.min(1,dt*(jumping?14:8));T.ph+=dt*(2.25+sp*2.3)*1.5*(1+.5*(T.run||0))*(sp>.05&&!jumping?1:0);
  T.run=(T.run||0)+((st.run||0)-(T.run||0))*Math.min(1,dt*6);   /* running (st.run, from how fast you're going): blends in the run */
  T.sit=st.sitK!=null?st.sitK:T.sit+((st.sit?1:0)-T.sit)*Math.min(1,dt*10);T.swim+=((st.swim?1:0)-T.swim)*Math.min(1,dt*4);
  littleSwim(T,dt,st);
  const walk=T.amp*(1-T.sit)*(1-T.swim),s=Math.sin(T.ph),c=Math.cos(T.ph);
  U.uPh.value=T.ph;U.uRun.value=T.run*(1-T.air)*(1-T.swim);U.uAmp.value=T.amp*(1-T.swim)*(1-T.air);U.uJump.value=T.air;U.uJv.value=T.jv||0;U.uT.value=T.t;const G=0;   /* no wave: both hands stay down (the user's wish) */
  U.uWave.value=G*(1-T.sit)*(1-T.swim);U.uArmDn.value=(1-G)*(1-T.sit)*(1-T.swim);
  laWalk(T,dt,st,walk);U.uSit.value=T.sit;
  /* standing about, he's never quite still: his head drifts a little (slow, uneven turns and nods) */
  {const iw=Math.max(0,1-walk*2)*(1-T.air)*(1-T.swim)*(1-(st.zen||0)),t=T.t;T.hdY=(.07*Math.sin(t*.41)+.035*Math.sin(t*1.07+1))*iw;T.hdP=(.04*Math.sin(t*.63+2)+.018*Math.sin(t*1.31))*iw;}
  U.uYaw.value=(st.headYaw||0)+T.hdY;U.uPit.value=(st.headPitch||0)+T.sw.head+T.hdP;
  /* double jumps, posed for Little himself (the body's turn is further down): uAb raises an arm out to the side, uPi swings
     it forward; uKick brings both knees up, uFlut one more than the other, uSpread opens the legs.
     somersault: arms thrown up, then a tight tuck (knees to his chest, arms hugging them), opening out with arms wide to land
     spin and star: 12s8 (ljPose, ljBody) */
  {const f=st.roll==null&&st.flip!=null?Math.min(1,Math.max(0,st.flip)):null;
    if(f!=null){const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},env=sm(0,.1,f)*(1-sm(.82,1,f)),dj=st.dj||TOON.cfg.dj||'flip';
      const set=(k,v,w)=>{U[k].value+=(v-U[k].value)*w;};
      /* his left arm's side raise only works through the swim gate (uSwim); there uAbL .38 is where it hangs, so it takes the right arm's angle + .38 */
      if(dj==='flip'){if(U.uSwim.value<.01)U.uAbL.value=.38;U.uSwim.value=Math.max(U.uSwim.value,env);}
      if(dj==='spin'||dj==='star')ljPose(T,U,dj,f);
      else{const tk=sm(.12,.3,f)*(1-sm(.68,.86,f)),up=sm(0,.08,f)*(1-sm(.1,.24,f)),out=sm(.7,.9,f)*(1-sm(.92,1,f));
        set('uPiR',2.7,up);set('uPiL',2.7,up);set('uPiR',.95,tk);set('uPiL',.95,tk);set('uAbR',.15,tk);set('uAbL',.53,tk);
        set('uAbR',1.25,out);set('uAbL',1.63,out);set('uKick',1.45,tk);set('uSpread',.035,tk);T.tuck=tk;}
      U.uArmDn.value*=1-env;U.uWave.value*=1-env;}
    if(f==null)T.djP=null;if(f==null||(st.dj||TOON.cfg.dj||'flip')!=='flip')T.tuck=0;}
  /* meditating (Esc menu, 12x): the raised arm comes down, arms held out to his sides with the hands at his knees, legs in the lotus pose (uZen) */
  {const z=st.zen||0;if(z>0){U.uSwim.value+=(1-U.uSwim.value)*z;U.uAbR.value+=(.58-U.uAbR.value)*z;U.uAbL.value+=(1.8-U.uAbL.value)*z;U.uPiR.value+=(.55-U.uPiR.value)*z;U.uPiL.value+=(.55-U.uPiL.value)*z;U.uWave.value*=1-z;U.uArmDn.value*=1-z;U.uSit.value*=1-z;U.uPit.value+=(-.1-U.uPit.value)*z;}U.uZen.value=z;}
  /* the whole body: a springy bounce on each step (highest as the legs pass), his weight shifting side to side,
     leaning into a swim, and turning about his middle for a double jump */
  if(st.flip!=null||(st.zen||0)>0)for(const a of T.arm){const w=Math.max(st.zen||0,st.flip!=null?.8:0);a.tw*=1-w;a.el+=(.34-a.el)*w;a.wr*=1-w;}
  const mid=.5*S,flip=st.roll!=null?st.roll:st.flip;const Rn=T.run*(1-T.air),pc=Math.pow(Math.abs(c),1.5);const q2=2*T.ph,bn=Math.pow(.5+.5*Math.cos(q2-.45),.8);   /* each step: down just after the heel lands, up just after the legs pass */
  T.mov.position.set(Math.sin(T.ph)*.015*S*walk,mid+((1-Rn)*(bn*.08+.005)+Rn*((1-pc)*.1+0))*S*walk,0);   /* running: lowest as a foot takes his weight, up in the air between steps (both feet off the ground) */
  T.mov.rotation.set(T.sw.pitch+(st.lean||0)+.35*Rn*walk-.09*(1-Rn)*walk*Math.sin(q2),T.sw.yaw,-s*.07*walk*(1-T.air)+T.sw.roll);T.mov.position.y+=T.sw.bob*S;
  /* rubber-hose stretch on the way up, round at the top, squash on landing that springs back with a wobble */
  {const up=Math.max(0,T.jv||0)*T.air,dn=Math.max(0,-(T.jv||0))*T.air;if(T.land>0)T.land=Math.max(0,T.land-dt/.42);
   const L=T.land>0?Math.sin((1-T.land)*Math.PI*2.2)*T.land*(T.landA||1):0,sy=1+.3*up-.06*dn-.32*L,sx=1-.14*up+.05*dn+.24*L;
   const wq=(1-Rn)*walk*(1-T.air)*(bn-.5)*2;T.mov.scale.set(sx*(1-.022*wq),sy*(1+.045*wq),sx*(1-.022*wq));T.mov.position.y=mid*sy+(T.mov.position.y-mid)*(1-T.air);}if(flip!=null){const k=Math.min(1,Math.max(0,flip))*Math.PI*2;const dj=st.dj||TOON.cfg.dj;if(st.roll==null&&(dj==='star'||dj==='spin'))ljBody(T,dj,Math.min(1,Math.max(0,flip)));else{T.mov.rotation.x-=k;const tk=T.tuck||0;T.mov.scale.y*=1-.1*tk;T.mov.scale.x*=1+.04*tk;}}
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
  if(st.trip!=null)laCalm(T,Math.min(1,st.trip/.08)*(1-tripPose(st.trip).up),.3);
  if(st.bath){U.uPiR.value+=.8;U.uPiL.value+=.8;U.uAbR.value-=.12;}   /* in the bath: hands in front of him, under the foam */
  /* asleep: flat on his back, hands on his tummy, breathing slowly */
  T.lie=(T.lie||0)+((st.lie?1:0)-(T.lie||0))*Math.min(1,dt*7);if(T.lie>.004){const L=T.lie*T.lie*(3-2*T.lie),b=Math.sin(T.t*1.5);T.mov.rotation.x-=Math.PI/2*L;T.mov.position.y+=(-mid+.25)*L;T.mov.position.z-=.16*L;T.mov.scale.z*=1+.035*b*L;
    for(const[n,v]of[['uPiR',.55],['uPiL',.55],['uAbR',-.22],['uKick',.06],['uSpread',.03],['uYaw',.12*Math.sin(T.t*.3)],['uPit',.25]])U[n].value+=(v-U[n].value)*L;}
  if(T.lie>.004)laCalm(T,T.lie,.75,.5);
  /* eating: the hand comes up to his mouth and he chews */
  if(!WL){const e=st.eat!=null?Math.sin(Math.min(1,st.eat/.62)*Math.PI)**.6:0;U.uElb.value.x=1.25*e;if(e>0){laCalm(T,e,0,.25,0);U.uPiR.value+=(1.75-U.uPiR.value)*e;U.uAbR.value+=(-.42-U.uAbR.value)*e;T.hdP+=.22*Math.abs(Math.sin(st.eat*15))*e;U.uPit.value+=.22*Math.abs(Math.sin(st.eat*15))*e;}}
  {const W=walk*(1-T.sit),h=U.uYaw.value+.05*s*W,rl=.07*s*W+U.uHr.value,hp=(st.headPitch||0)+(T.hdP||0)+(-.1-(st.headPitch||0))*(st.zen||0)+(WL?WL.pit:0),pt=-hp*.45-.2*W,lb=-.13*W;
    const rx=(q,ang,cy,cz)=>{const y=q[1]-cy,z=q[2]-cz;return[q[0],cy+y*Math.cos(ang)-z*Math.sin(ang),cz+y*Math.sin(ang)+z*Math.cos(ang)];};
    let q=[-.046,.8,-.077];q=[q[0]*Math.cos(rl)-(q[1]-.62)*Math.sin(rl),.62+q[0]*Math.sin(rl)+(q[1]-.62)*Math.cos(rl),q[2]];q=rx(q,pt,.62,0);q=rx(q,lb,.42,0);
    T.head.rotation.set(pt+lb,h,rl,'YXZ');if(WL){const v=new V3(...q);littleUb(U,v);q=v.toArray();T.head.quaternion.premultiply(littleUbQ(U));}
    const off=new V3(0,-.27*T.head.scale.y,0).applyQuaternion(T.head.quaternion);
    T.head.position.set(q[0]*S+off.x,q[1]*S+off.y,q[2]*S+off.z);T.head.userData.pos0=1;}littleHeld(T,dt,st);laPut(T);armorTick(T,st);}
