/* ---------- The Maze's mini bosses (13h10a): the purple monster's big relatives, two legs, 3 to 5 m tall ----------
   This file: what they share, and the king. 13h10c the others, 13h10b the chest with teeth. The rooms they live in: 13h9c.
   MBS.make(kind,{c room's middle (unit), r metres he may go, f the way he faces (unit tangent), lv 1.., g group}) → B {start(), tick(dt), dead, remove(), name}. MBS.kinds [{id,name}]. MBS.jobs(L): their shapes, a few ms a job.
   - Shape: K = MBS.kind(id): a def's `body(C,X)` generator draws once: bones C.bone(name,parent,[x,y,z]) at rest (arms out at 45°, feet at 0, +z forward, metres), flesh X.sculpt(prims,{h}) = capsules {a,b,r,q} and ellipsoids {c,r,e}
     melted together (CRK's kinds of prims, 13zx-creatures; `cut` takes away), horns and teeth X.horn. Skin, horn, gold, eyes: one material (MBS.mat), the pattern a corner carries: PT.
   - Skeleton: Bod: fk (a bone turned about its pivot) and aim (a bone laid from A to B, its elbow side towards a pole). Arms and legs: two bones reaching for a place; feet (and a gorilla's knuckles) stand still in the world and step when
     they're left behind (limbs). The hip comes down by itself when a leg wouldn't reach.
   - Pose = 40 numbers (PN): h hip offset, hr its pitch yaw roll, s chest, n head, j jaw, L R wrists (metres, his own frame: x to his left, y up, z forward), c fists 0..1, w wrists' bend, e elbows (0 back, 1 out and up), fl fr feet lifted off
     where they stand, y eyes 0 open..1 shut, k knuckles on the ground, t tail 0 hangs..1 over the head. MP(pose) = its mirror.
   - An attack: B.act(name,{T seconds, keys:[[t,pose,ease]], ev:[[t,()=>…]], tick(t,dt), turn until when he still turns after you, step:[[t0,t1,metres a second]], open:[t0,t1] when he takes half as much again, end}).
     Hitting you: B.reach(bone, rest place, radius, damage, {m, up}) while the blow is on (once an attack). MBS.wave = stones thrown up in a ring that runs outwards: jump. No signs on the floor: the body and the sound tell.
   - Being hit: hit({dmg,p,dir,kb,stun}); enough blows quickly = he staggers (poise); half health = second phase (B.ph 1).
   - Rules (the user's): no blow through a wall, a pillar, a closed gate: MBS.sees when it lands (test tools/worlds/maze/throughwalls.js); one blow takes 20 at most (dm). Harder = `pace` (rest between attacks, less = faster), `quick` (speed of the attacks; the earliest blow stays at .6 s or more), `far` (how much faster he's ready again when you keep over 5 m away), `hide` (how much thicker his hide is against guns) and hp in a kind's row, never bigger numbers.
     After a blow that landed: safe 1.3 s, mercy. Hearts at 75, 50, 25 % of his health: 13h10f. */
var MBS=globalThis.MBS||(globalThis.MBS={});
{
const V3=THREE.Vector3,Q4=THREE.Quaternion,M4=THREE.Matrix4,PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},rnd=(a=1,b=0)=>b+(a-b)*Math.random(),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
Object.assign(MBS,{D:MBS.D||{},K:{},live:MBS.live||[],ss,cl,mix,rnd});
const PT=MBS.PT={skin:0,horn:1,rim:2,gold:3,glow:4,wet:5,cloth:6,iron:7,shell:8,wood:9};
const COL=MBS.COL={skin:0x774489,dark:0x40234e,rim:0x33243c,horn:0xc9b58c,claw:0x2a1d30,amber:0xf09a2a,gum:0x7a2440,mouth:0x3a0f22};
/* ================= the sculptor: a net over melted shapes, only the near ones asked at each spot ================= */
function* sculpt(C,prims,{h=.06,soft=.07,color=null,pt=PT.skin,ao=1}={}){
  const Q=prims.map(p=>{const o={k:p.k??.10,cut:!!p.cut,n:p.n,e:0,s:p};if(p.a){o.a=p.a;o.d=[p.b[0]-p.a[0],p.b[1]-p.a[1],p.b[2]-p.a[2]];o.l=o.d[0]**2+o.d[1]**2+o.d[2]**2||1e-9;o.r=p.r;o.q=p.q??p.r;}else{o.c=p.c;o.R=p.r;if(p.e)o.m=new M4().makeRotationFromEuler(new THREE.Euler(...p.e)).elements;}return o;});
  const f=(L,x,y,z)=>{let d=1e3;for(let i=0;i<L.length;i++){const p=L[i];let e;if(p.d){const a=p.a,D=p.d,px=x-a[0],py=y-a[1],pz=z-a[2];let t=(px*D[0]+py*D[1]+pz*D[2])/p.l;t=t<0?0:t>1?1:t;const u=px-D[0]*t,v=py-D[1]*t,w=pz-D[2]*t;e=Math.sqrt(u*u+v*v+w*w)-(p.r+(p.q-p.r)*t);}
      else{let u=x-p.c[0],v=y-p.c[1],w=z-p.c[2];const m=p.m;if(m){const a=m[0]*u+m[1]*v+m[2]*w,b=m[4]*u+m[5]*v+m[6]*w;w=m[8]*u+m[9]*v+m[10]*w;u=a;v=b;}const R=p.R,a=u/R[0],b=v/R[1],c=w/R[2],k0=Math.sqrt(a*a+b*b+c*c),q0=a/R[0],q1=b/R[1],q2=c/R[2],k1=Math.sqrt(q0*q0+q1*q1+q2*q2);e=k1<1e-9?-Math.min(R[0],R[1],R[2]):k0*(k0-1)/k1;}
      p.e=e;const k=p.k;if(p.cut){const q=Math.max(k-Math.abs(d+e),0)/k;d=Math.max(d,-e)+q*q*k*.25;}else{const q=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-q*q*k*.25;}}return d;};
  const lo=[9,9,9],hi=[-9,-9,-9];for(const p of prims){if(p.cut)continue;const r=p.a?Math.max(p.r,p.q??p.r):Math.max(...p.r);for(const c of p.a?[p.a,p.b]:[p.c])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],c[i]-r);hi[i]=Math.max(hi[i],c[i]+r);}}
  const B=4,N=[0,1,2].map(i=>{lo[i]-=h*2.5;return Math.ceil((hi[i]+h*2.5-lo[i])/h/B)*B+1;}),[nx,ny,nz]=N,F=new Float32Array(nx*ny*nz).fill(NaN),id=new Int32Array(nx*ny*nz).fill(-1),at=(i,j,k)=>i+nx*(j+ny*k),hd=B*h*.866,P=[],X=[],cells=[];let n0=0;yield;
  let L=null;const val=(i,j,k)=>{const q=at(i,j,k);let v=F[q];if(v!==v)v=F[q]=f(L,lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);return v;};
  for(let c=0;c<nz-1;c+=B)for(let b=0;b<ny-1;b+=B)for(let a=0;a<nx-1;a+=B){const d=f(Q,lo[0]+(a+2)*h,lo[1]+(b+2)*h,lo[2]+(c+2)*h);if(++n0%60===0)yield;if(Math.abs(d)>hd*1.5+h)continue;L=Q.filter(p=>p.e<p.k+hd*1.5+h);const far=Q.filter(p=>p.e<p.k+hd*1.5+.30);
    for(let k=c;k<c+B;k++)for(let j=b;j<b+B;j++)for(let i=a;i<a+B;i++){let sx=0,sy=0,sz=0,n=0,m=0;const v=[val(i,j,k),val(i+1,j,k),val(i,j+1,k),val(i+1,j+1,k),val(i,j,k+1),val(i+1,j,k+1),val(i,j+1,k+1),val(i+1,j+1,k+1)];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
      for(let q=0;q<8;q++)for(const s of[1,2,4])if(!(q&s)){const r=q|s;if((v[q]<0)!==(v[r]<0)){const t=v[q]/(v[q]-v[r]);sx+=(q&1)+(s===1?t:0);sy+=(q>>1&1)+(s===2?t:0);sz+=(q>>2&1)+(s===4?t:0);n++;}}
      id[at(i,j,k)]=P.length;P.push([lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h,L,far]);cells.push([i,j,k,m]);}}
  yield;const b0=C.P.length/3,quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;a+=b0;b+=b0;c+=b0;d+=b0;s?X.push(a,b,c,a,c,d):X.push(a,c,b,a,d,c);};
  for(const[i,j,k,m]of cells){const s=m&1;if(j&&k&&s!==(m>>1&1))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(i&&k&&s!==(m>>2&1))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(i&&j&&s!==(m>>4&1))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s);}
  const g=[0,0,0],grad=(L,x,y,z,e)=>{g[0]=f(L,x+e,y,z)-f(L,x-e,y,z);g[1]=f(L,x,y+e,z)-f(L,x,y-e,z);g[2]=f(L,x,y,z+e)-f(L,x,y,z-e);const l=Math.hypot(...g)||1;g[0]/=l;g[1]/=l;g[2]/=l;},base=CRK.col(COL.skin),deep=CRK.col(COL.dark);
  for(let i=0;i<P.length;i++){if(i%260===0)yield;let[x,y,z,A,Z]=P[i];for(let q=0;q<2;q++){grad(A,x,y,z,h*.3);const d=f(A,x,y,z)*.85;x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;}grad(A,x,y,z,h*.42);const n=[...g];
    const a1=cl(f(Z,x+n[0]*.09,y+n[1]*.09,z+n[2]*.09)/.09),a2=cl(f(Z,x+n[0]*.26,y+n[1]*.26,z+n[2]*.26)/.26);f(A,x,y,z);const W={};for(const p of A){if(p.cut)continue;const w=1/(Math.max(p.e,0)/soft+.35)**4;if(!(W[p.n]>w))W[p.n]=w;}const E=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),s=E.reduce((a,b)=>a+b[1],0);for(const e of E)e[1]/=s;
    const q=cl(.30+.42*a1+.42*a2)*ao+(1-ao),p=[x,y,z];let c=[0,1,2].map(j=>mix(deep[j]*.55,base[j],q)*(.90+.14*n[1])),S=[pt,q,0,1];if(color){const r=color(p,n,c,q);if(r){c=r.c||r;if(r.s)S=r.s;}}C.v(p,n,c,E,S);}
  for(const x of X)C.X.push(x);C.f=(x,y,z)=>f(Q,x,y,z);C.f.P=prims;}
/* ================= one skin for all: rest places carry the pattern, so nothing swims when he moves ================= */
MBS.mat=()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0});m.envMapIntensity=.7;m.userData.envSet=1;const U=m.userData.U={uN3:{value:null},uHit:{value:0},uHot:{value:0},uFd:{value:0},uTm:{value:0}};
  m.onBeforeCompile=sh=>{U.uN3.value=mineN3();Object.assign(sh.uniforms,U);sh.vertexShader='attribute vec4 aS;varying vec3 vRp;varying vec2 vRs;flat varying float vPt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;vRs=aS.yz;vPt=aS.x;');
    sh.fragmentShader=`uniform highp sampler3D uN3;uniform float uHit,uHot,uFd,uTm;varying vec3 vRp;varying vec2 vRs;flat varying float vPt;float mN(vec3 p,float s,float fw){return textureLod(uN3,p*s*.125,max(0.,log2(fw*s*8.))).r;}\n`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float pt=floor(vPt+.5),fw=max(1e-5,length(fwidth(vRp))),ht=0.,ro=.5,me=0.;vec3 em=vec3(0.),rp=vRp;
{float a=mN(rp*vec3(1.,.42,1.),7.,fw),b=mN(rp*vec3(1.,.36,1.)+.31,19.,fw),c=mN(rp+.7,46.,fw);
if(uFd>0.&&mN(rp,5.,fw)*.7+c*.3<uFd*1.15-.1)discard;
if(pt<.5){float f1=1.-abs(b*2.-1.),f2=1.-abs(c*2.-1.),wr=smoothstep(.72,1.,f1);/* fibres, folds, dark pores */
 diffuseColor.rgb*=.70+.42*a+.20*b;diffuseColor.rgb*=1.-.30*wr;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.12,1.22),smoothstep(.55,.85,a)*.5);
 float po=smoothstep(.80,.88,mN(rp*vec3(1.,1.4,1.)+2.3,11.,fw));diffuseColor.rgb*=1.-.55*po;ht=b*.9-.5*wr+.35*f2-po*.6;ro=.44+.22*b-.10*a;
 float vn=mN(rp*vec3(1.,.5,1.)+5.1,5.5,fw),v2=smoothstep(.045,.0,abs(vn-.5))*smoothstep(.35,.6,a);em+=vec3(1.,.36,.06)*v2*uHot*(1.1+.6*sin(uTm*5.+rp.y*3.));}
else if(pt<1.5){float s=mN(rp*vec3(1.,.25,1.),60.,fw);diffuseColor.rgb*=.80+.34*s;ro=.34;ht=s*.4;}
else if(pt<2.5){diffuseColor.rgb*=.75+.5*b;ro=.42;ht=b*.8+c*.4;}
else if(pt<3.5){diffuseColor.rgb*=.86+.24*b;me=.85;ro=.26+.18*c;ht=b*.35;}
else if(pt<4.5){em+=diffuseColor.rgb*(1.35+.35*uHot);ro=.2;}
else if(pt<5.5){diffuseColor.rgb*=.75+.5*b;ro=.16;ht=b*.5;}
else if(pt<6.5){float w=mN(rp*vec3(1.,1.,1.),90.,fw);diffuseColor.rgb*=.72+.36*w+.20*a;ro=.95;ht=w*.6;}
else if(pt<7.5){diffuseColor.rgb*=.70+.45*b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.09,.05),smoothstep(.62,.80,a)*.6);me=.7;ro=.36+.30*b;ht=b*.6;}
else if(pt<8.5){float r=.5+.5*sin(vRs.y*30.+b*2.);r=mix(r,.5,smoothstep(.2,.6,fwidth(vRs.y)*30.));diffuseColor.rgb*=.66+.40*r+.18*b;ro=.24;ht=r*.9;}
else{float w=mN(rp*vec3(1.6,.22,1.6),40.,fw);diffuseColor.rgb*=.62+.62*w;ro=.8;ht=w;}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.80,.95),uHit*.55);}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=ro;').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=.0085*smoothstep(.030,.004,fw);if(k>1e-6){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec2 dh=vec2(dFdx(ht),dFdy(ht))*k;vec3 q=abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2);float l=length(q);if(l>1e-10)normal=q/l;}}`)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em+diffuseColor.rgb*.05+vec3(.5,.3,.45)*uHit*.25;');};m.customProgramCacheKey=()=>'mbs1';return m;};
/* ================= a kind: its shape and bones, drawn in slices ================= */
const kit=C=>{const X={C,sculpt:(p,o)=>sculpt(C,p,o)};
  X.set=(p,s=0)=>C.set(p,1,s,1);
  /* a horn, tooth, claw or thorn: from p along d, l long, r thick at its foot, bent towards b */
  X.horn=(w,p,d,l,r,c=COL.horn,{b=null,k=.25,seg=7,sm=0,flat=1,pt=PT.horn}={})=>{d=CRK.nrm(d);b=b?CRK.nrm(b):[0,0,0];const q=t=>[0,1,2].map(i=>p[i]+d[i]*l*t+b[i]*l*k*t*t),c0=CRK.col(c);X.set(pt);C.tube(w,[q(-.08),q(.28),q(.62),q(.88),q(1)],[r,r*.86,r*.52,r*.20,r*.03].map(v=>[v*flat,v]),t=>c0.map(v=>v*(.62+.5*t)),{seg,sm,cap:1});};
  /* thorns lying about on the skin, as on the monster's tail: n of them round the places given */
  X.thorns=(w,S,l,r,c=COL.rim)=>{for(const s of S){const q=C.on(s);X.horn(w,CRK.add(q.p,q.n,-.02),q.n,l*(.6+.8*C.r()),r*(.7+.5*C.r()),c,{b:[0,-1,-.4],k:.3,seg:5,pt:PT.rim});}};
  /* a band round a limb: like the dark rims of its tail */
  X.rim=(w,p,d,R,t=.05,c=COL.rim,pt=PT.rim)=>{d=new V3(...d).normalize();const u=new V3().crossVectors(d,Math.abs(d.y)>.8?new V3(1,0,0):new V3(0,1,0)).normalize(),v=new V3().crossVectors(d,u),n=18,P=[];for(let i=0;i<=n;i++){const a=i/n*2*PI;P.push(new V3(...p).addScaledVector(u,Math.cos(a)*(R[0]||R)).addScaledVector(v,Math.sin(a)*(R[1]||R)).toArray());}X.set(pt);C.tube(w,P,t,c,{seg:6,cap:0,up:d.toArray()});};
  return X;};
/* ---- what the family shares: skull, hands, claws, all drawn once at the king's measures and carried to another place and size ---- */
const HB=[0,3.46,.60],HW=[2.60,1.26,.08];
MBS.hm=o=>{const at=o.at||HB,S=o.s||[1,1,1];return p=>[at[0]+(p[0]-HB[0])*S[0],at[1]+(p[1]-HB[1])*S[1],at[2]+(p[2]-HB[2])*S[2]];};
MBS.headBones=(C,o)=>{const M=MBS.hm(o);C.bone('Neck','Chest',M(o.neck||[0,3.22,.28]));C.bone('Head','Neck',M([0,3.48,.58]));C.bone('Jaw','Head',M([0,3.50,.66]));for(const[s,q]of[[1,'L'],[-1,'R']])C.bone('Eye'+q,'Head',M([s*.215,3.735,1.235]));};
/* the skull: a long smooth dome over a mouth full of teeth. o {at, s [x,y,z] sizes, tl teeth's length, tusk 0..1, dome [prims] more on top, brow, neck false = none} */
MBS.skull=function*(C,X,o={}){const M=MBS.hm(o),S=o.s||[1,1,1],m=Math.cbrt(S[0]*S[1]*S[2]),H=[],hc=(n,a,bb,r,q,k)=>H.push({n,a:M(a),b:M(bb),r:r*m,q:q*m,k:k*m}),he=(n,c,r,k,e,cut)=>H.push({n,c:M(c),r:r.map((v,i)=>v*S[i]),k:k*m,e,cut}),both=f=>{f(1,'L');f(-1,'R');},tl=(o.tl||1)*m;
 if(o.neck!==false)hc('Neck',o.neck?[0,o.neck[1],o.neck[2]]:[0,3.22,.25],[0,3.46,.62],.36*(o.nk||1),.33*(o.nk||1),.10);he('Head',[0,3.76,.80],[.42,.33,.62],.10,[.12,0,0]);he('Head',[0,3.90,.46],[.33,.27,.50],.10,[.35,0,0]);he('Head',[0,3.66,1.22],[.36,.19,.27],.08);for(const d of o.dome||[])he('Head',...d);
 both(s=>{hc('Head',[s*.07,3.86-.04*(o.brow||0),1.36],[s*.36,3.83+.05*(o.brow||0),1.14],.085,.10,.05);he('Head',[s*.34,3.60,.95],[.13,.17,.24],.07);hc('Head',[s*.13,4.06,.75],[s*.15,4.08,.25],.07,.05,.07);he('Head',[s*.10,3.68,1.46],[.05,.04,.05],.03);});
 he('Head',[0,3.50,1.18],[.30,.115,.40],.03,[-.06,0,0],1);both(s=>he('Head',[s*.215,3.735,1.36],[.085,.062,.10],.035,[0,s*.4,s*-.25],1));
 both(s=>hc('Jaw',[s*.31,3.44,.72],[s*.20,3.32,1.28],.135,.115,.07));he('Jaw',[0,3.31,1.30],[.25,.12,.17],.07);he('Jaw',[0,3.30,1.0],[.24,.09,.36],.06);he('Jaw',[0,3.22,1.36],[.10,.08,.09],.05);for(const d of o.jaw||[])he('Jaw',...d);
 const at=o.at||HB,inv=p=>[(p[0]-at[0])/S[0],(p[1]-at[1])/S[1]+HB[1],(p[2]-at[2])/S[2]+HB[2]];
 yield*X.sculpt(H,{h:.040*m,soft:.05*m,color:(p,n)=>{const[x,y,z]=inv(p),in_=y>3.36&&y<3.61&&Math.abs(x)<.31&&z>.75&&z<1.50&&(n[1]>.35&&y<3.47||n[1]<-.35&&y>3.50||z<1.0&&n[2]>.3);return in_?{c:CRK.col(COL.gum).map(v=>v*(.35+.65*ss(.8,1.4,z))),s:[PT.wet,1,0,1]}:null;}});
 /* teeth: long ones and short ones, outside the lips like its cousin's */for(let i=-4;i<=4;i++){const u=i/4,l=[.24,.16,.21,.14][Math.abs(i)%4]*tl;X.horn('Head',M([u*.29,3.575,1.44-.30*u*u]),[u*.18,-1,.10],l,.036*m,COL.horn,{b:[0,0,-1],k:.25});}
 for(let i=-4;i<4;i++){const u=(i+.5)/4,l=[.15,.21,.13,.18][Math.abs(i*3)%4]*tl;X.horn('Jaw',M([u*.26,3.38,1.42-.28*u*u]),[u*.20,1,.14],l,.033*m,COL.horn,{b:[0,0,-1],k:.2});}
 if(o.tusk!==0)both(s=>X.horn('Jaw',M([s*.235,3.37,1.26]),[s*.45,1,.30],.40*m*(o.tusk||1),.062*m,COL.horn,{b:[-s,0,-.4],k:.35,seg:8}));
 X.set(PT.wet);C.tube('Jaw',[[0,3.40,.85],[0,3.43,1.12],[0,3.41,1.34]].map(M),[[.14,.045],[.13,.05],[.07,.03]].map(r=>r.map(v=>v*m)),COL.gum,{seg:8,sm:2});
 /* eyes: little coals under the brow */both((s,q)=>{const e=(o.eye||1)*m;X.set(PT.glow);C.ball('Eye'+q,M([s*.215,3.735,1.300]),[.062*e,.050*e,.045*e],COL.amber,{seg:12,e:[0,s*.4,0]});X.set(PT.wet);C.ball('Eye'+q,M([s*.222,3.735,1.338]),[.018*e,.040*e,.016*e],0x120608,{seg:8,e:[0,s*.4,0]});});yield;};
MBS.hw=(wr,k,s)=>p=>[s*(wr[0]+(p[0]-HW[0])*k),wr[1]+(p[1]-HW[1])*k,wr[2]+(p[2]-HW[2])*k];
MBS.handBones=(C,s,q,wr,k)=>{const M=MBS.hw(wr,k,s);C.bone('Hd'+q,'Lo'+q,M(HW));C.bone('Fa'+q,'Hd'+q,M([2.86,.92,.12]));C.bone('Fb'+q,'Fa'+q,M([3.03,.70,.14]));C.bone('Tm'+q,'Hd'+q,M([2.62,1.10,.30]));};
/* a hand of three fingers and a thumb; the arm must come along (.617,-.787). fl fingers' length, cw claws */
MBS.hand=function*(C,X,s,q,wr,k=1,{fl=1,cw=1,th=1}={}){const M=MBS.hw(wr,k,s),G=[],F=(p)=>{const t=Math.max(0,(p[0]-2.86)/.29);return[p[0]+.29*t*(fl-1),p[1]-.40*t*(fl-1),p[2]];},gc=(n,a,b,r,w,kk)=>G.push({n,a:M(F(a)),b:M(F(b)),r:r*k*th,q:w*k*th,k:kk*k});gc('Lo'+q,[2.44,1.47,.06],[2.60,1.26,.08],.185,.185,.08);G.push({n:'Hd'+q,c:M([2.72,1.10,.10]),r:[.20*k*th,.27*k,.29*k],k:.09*k,e:[0,0,s*.65]});
 for(let i=0;i<3;i++){const z=.12+(i-1)*.20,p=[2.86,.92,z],c=[3.03,.70,z*1.02];gc('Hd'+q,[2.80,1.0,z],p,.13,.128,.05);gc('Fa'+q,p,c,.122,.112,.035);gc('Fb'+q,c,[3.15,.52,z*1.04],.110,.092,.03);G.push({n:'Fa'+q,c:M([2.905,.94,z]),r:[.10*k*th,.10*k*th,.095*k*th],k:.03*k});}
 gc('Tm'+q,[2.62,1.12,.28],[2.62,.92,.46],.115,.10,.05);gc('Tm'+q,[2.62,.92,.46],[2.70,.78,.52],.10,.085,.03);yield*X.sculpt(G,{h:.043*Math.sqrt(k*th),soft:.05*k});
 for(let i=0;i<3;i++)X.horn('Fb'+q,M(F([3.17,.50,.12+(i-1)*.208])),[s*.5,-.85,0],.22*k*cw,.062*k*th,COL.claw,{b:[-s,-.3,0],k:.5});X.horn('Tm'+q,M([2.71,.77,.53]),[s*.35,-.9,.2],.17*k*cw,.052*k*th,COL.claw,{b:[-s,-.3,0],k:.4});yield;};
MBS.claws=(X,n,s,p,k=1)=>{for(let i=0;i<3;i++)X.horn(n,[s*(p[0]+(i-1)*.185*k),p[1],p[2]],[s*(i-1)*.2,-.05,1],.15*k,.055*k,COL.claw,{b:[0,-1,0],k:.4});};
/* bones of a whole one from its rig (R), with r.hip r.spine r.chest */
MBS.bones=(C,D,o={})=>{const r=D.rig,m=(p,s)=>[p[0]*s,p[1],p[2]];C.bone('Hip',null,r.hip);C.bone('Spine','Hip',r.spine);C.bone('Chest','Spine',r.chest);MBS.headBones(C,o);for(const[s,q]of[[1,'L'],[-1,'R']]){C.bone('Sh'+q,'Chest',m([r.sh[0]*.45,r.sh[1],r.sh[2]],s));C.bone('Up'+q,'Sh'+q,m(r.sh,s));C.bone('Lo'+q,'Up'+q,m(r.el,s));MBS.handBones(C,s,q,r.wr,r.hk||1);C.bone('Th'+q,'Hip',m(r.hp,s));C.bone('Sn'+q,'Th'+q,m(r.kn,s));C.bone('Ft'+q,'Sn'+q,m(r.an,s));}if(D.tail)for(let i=0;i<7;i++)C.bone('T'+i,i?'T'+(i-1):'Hip',D.tail.at0(i,7));};
/* cloth: a skirt of flaps round the hips, or any sheet: rings of points */
MBS.sheet=(C,w,R,color,{pt=PT.cloth,shade=.5}={})=>{const X=C.X,c=CRK.col(color);C.set(pt,1,0,1);const id=[],n=R[0].length;for(let i=0;i<R.length;i++)id.push(R[i].map((p,j)=>{const a=R[Math.min(R.length-1,i+1)][j],b=R[Math.max(0,i-1)][j],u=R[i][Math.min(n-1,j+1)],v=R[i][Math.max(0,j-1)],N=CRK.nrm(CRK.cross(CRK.sub(a,b),CRK.sub(u,v)));return C.v(p,N,c.map(q=>q*(1-shade*.5+shade*.5*Math.sin(j*1.9))),typeof w==='function'?w(p,i/(R.length-1),j/(n-1)):[[w,1]]);}));for(let i=0;i<R.length-1;i++)for(let j=0;j<n-1;j++)X.push(id[i][j],id[i+1][j+1],id[i][j+1],id[i][j],id[i+1][j],id[i+1][j+1]);};
MBS.kind=function(id){const D=MBS.D[id];if(!D)return null;let K=MBS.K[id];if(!K){K=MBS.K[id]={id,ok:0};K.go=(function*(){const C=CRK.make({seed:D.seed||11}),X=kit(C);yield*D.body(C,X);yield;K.B=C.B;K.ix=C.ix;K.n=C.B.length;K.g=C.done();yield;const t=K.g.index.count/3,[a,b]=yield*MBS.thin(K.g,D.lod||(t>25e3?[2e4,6200]:[Math.min(t,7000),2600]),K,D.keep);K.g0=MBS.whole?K.g:null;K.g=a;K.lo=b;K.g.userData.ink=null;K.ok=1;K.go=null;})();}return K;};
MBS.work=(id,ms)=>{const K=MBS.kind(id);if(!K||K.ok)return true;const t=performance.now();do{K.go.next();}while(!K.ok&&performance.now()-t<ms);return!!K.ok;};
MBS.jobs=L=>{L.push(()=>mineN3());for(const id in MBS.D)for(let i=0;i<260;i++)L.push(()=>MBS.work(id,5));};
/* ================= the skeleton ================= */
const _a=new V3(),_b=new V3(),_c=new V3(),_x=new V3(),_z=new V3(),_m=new M4(),_n=new M4(),_q=new Q4(),_e=new THREE.Euler();
const basis=(d,pole,o)=>{_z.copy(pole).addScaledVector(d,-pole.dot(d));if(_z.lengthSq()<1e-8)_z.set(d.y,d.z,d.x).addScaledVector(d,-(d.y*d.x+d.z*d.y+d.x*d.z));_z.normalize();_x.crossVectors(d,_z);return o.makeBasis(_x,d,_z);};
class Bod{constructor(K){this.K=K;this.ix=K.ix;this.W=K.B.map(()=>new M4());this.p=K.B.map(b=>new V3(...b.p));this.A={};}
  /* a bone turned (YXZ) about its pivot, moved and scaled, hanging on its parent */
  fk(n,x=0,y=0,z=0,s=null,t=null){const i=this.ix[n];if(i==null)return;const u=this.K.B[i].up,p=this.p[i],W=this.W[i];_m.makeRotationFromEuler(_e.set(x,y,z,'YXZ'));if(s!=null)_m.scale(s.isVector3?s:_a.set(s,s,s));_m.setPosition(p.x+(t?t.x:0),p.y+(t?t.y:0),p.z+(t?t.z:0));_m.multiply(_n.makeTranslation(-p.x,-p.y,-p.z));u<0?W.copy(_m):W.multiplyMatrices(this.W[u],_m);}
  ax(n,axis,a,s){const i=this.ix[n];if(i==null)return;const p=this.p[i];_m.makeRotationAxis(axis,a);if(s!=null)_m.scale(_a.set(s,s,s));_m.setPosition(p);_m.multiply(_n.makeTranslation(-p.x,-p.y,-p.z));this.W[i].multiplyMatrices(this.W[this.K.B[i].up],_m);}
  /* a bone laid from A towards B; tip = where its end is at rest, pole0 the side its elbow is on at rest; st: stretched to reach B */
  aim(n,tip,pole0,A,B,pole,st=1){const i=this.ix[n],p=this.p[i];let R=this.A[n];if(!R){const d=tip.clone().sub(p),l=d.length();R=this.A[n]={l,inv:basis(d.multiplyScalar(1/l),pole0,new M4()).transpose()};}const d=_b.copy(B).sub(A),l=d.length()||1e-6;d.multiplyScalar(1/l);const W=this.W[i];basis(d,pole,W);if(st)W.scale(_a.set(1,l/R.l,1));W.multiply(R.inv);W.setPosition(A);W.multiply(_n.makeTranslation(-p.x,-p.y,-p.z));}
  at(n,v,o=new V3()){const i=this.ix[n];return(v.isVector3?o.copy(v):o.set(...v)).applyMatrix4(this.W[i]);}
  piv(n,o=new V3()){const i=this.ix[n];return o.copy(this.p[i]).applyMatrix4(this.W[i]);}}
/* the elbow of a two-boned limb from A reaching for T (T is pulled in if it's too far, a little stretch allowed) */
const elbow=(A,T,l1,l2,pole,o,st=1.04)=>{const d=_b.copy(T).sub(A);let l=d.length();const m=(l1+l2)*st;if(l>m){T.copy(A).addScaledVector(d,m/l);l=m;}const k=Math.max(1,l/(l1+l2)*1.0005);l1*=k;l2*=k;d.normalize();const a=(l1*l1-l2*l2+l*l)/(2*l||1e-6),h=Math.sqrt(Math.max(0,l1*l1-a*a));_c.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return o.copy(A).addScaledVector(d,a).addScaledVector(_c,h);};
/* ================= poses ================= */
const PN={h:[0,3],hr:[3,3],s:[6,3],n:[9,3],j:[12,1],L:[13,3],R:[16,3],c:[19,2],w:[21,2],e:[23,2],fl:[25,3],fr:[28,3],y:[31,1],k:[32,1],t:[33,1],x:[34,4]},NP=38;
MBS.pose=(base,o)=>{const P=new Float32Array(NP);if(base)P.set(base);for(const k in o){const[i,n]=PN[k];n===1?P[i]=o[k]:P.set(o[k],i);}return P;};
MBS.MP=p=>{const o=p.slice(),sw=(a,b)=>{const t=o[a];o[a]=o[b];o[b]=t;};for(const i of[0,4,5,7,8,10,11])o[i]*=-1;for(let k=0;k<3;k++){sw(13+k,16+k);sw(25+k,28+k);}for(const i of[13,16,25,28])o[i]*=-1;sw(19,20);sw(21,22);sw(23,24);return o;};
const E=MBS.E={l:x=>x,s:x=>x*x*(3-2*x),i:x=>x*x*x,o:x=>1-(1-x)**3,b:x=>{const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2;},h:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2};
/* ================= noise, dust, stones ================= */
const snd=MBS.snd=(n,p,o={})=>{try{busIn('foe',()=>MZRN.at_(n,p,{far:34,...o}));}catch(e){}};
const jolt=MBS.jolt=(p,k,far=14)=>{if(!fp)return;const d=_a.copy(fp.p).multiplyScalar(R).distanceTo(p);VIT.shake=Math.max(VIT.shake||0,k*cl(1.2-d/far));};
let PUF=null;const PL=[];
MBS.puff=(p,n=6,s=.35,v=1.6,c=0x9b9088)=>{const u=p.clone().normalize();for(let i=0;i<n&&PL.length<90;i++){const d=new V3().randomDirection();d.addScaledVector(u,-d.dot(u)).normalize();PL.push({p:p.clone().addScaledVector(d,s*.5),v:d.multiplyScalar(v*(.5+Math.random())).addScaledVector(u,.5+Math.random()*.8),s:s*(.6+.7*Math.random()),t:0,l:.7+.6*Math.random(),c,a:Math.random()*6});}};
/* the wave: a ring of floor stones that jump up as it runs outwards */
const WV=MBS.WV=[];let WM=null;const WN=54;
MBS.wave=(p,o={})=>{const u=p.clone().normalize();if(o.B&&!mzClear2(o.B.p,1.3,u,.7,.8,.1))u.copy(o.B.p);/* his fist came down behind a wall: the wave stays on his side */const x=new V3(u.y,u.z,u.x).cross(u).normalize(),z=new V3().crossVectors(x,u);WV.push({u,x,z,r:o.r0||.9,v:o.v||8.5,max:o.max||12,dmg:o.dmg||15,B:o.B,hit:0,A:Array.from({length:WN},(_,i)=>({a:(i+.5*Math.random())/WN*2*PI,s:.24+.22*Math.random(),y:Math.random()*6,j:Math.random()*.35,off:0}))});};
MBS.fx=dt=>{tossTick(dt);MBS.hearts(dt);const G=state&&state.maze?scene:null;if(!PUF){PUF=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.62,depthWrite:false}),90);WM=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x8a847c,roughness:.95,flatShading:true}),WN*4);for(const m of[PUF,WM]){m.count=0;m.frustumCulled=false;m.raycast=()=>{};}PUF.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','{float q=abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a*=smoothstep(.05,.95,q);}\n#include <opaque_fragment>');};PUF.material.opacity=.8;PUF.userData.noShadow=1;WM.castShadow=true;PUF.setColorAt(0,new THREE.Color(1,1,1));}
  if(G&&!PUF.parent){G.add(PUF);G.add(WM);}let n=0;const cc=new THREE.Color();for(let i=PL.length-1;i>=0;i--){const o=PL[i];o.t+=dt;if(o.t>o.l){PL.splice(i,1);continue;}o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-2.4*dt));const k=o.t/o.l,s=o.s*(.5+1.1*Math.sqrt(k))*(1-k*k);_m.compose(o.p,_q.setFromAxisAngle(_a.copy(o.p).normalize(),o.a),_b.set(s,s*.8,s));PUF.setMatrixAt(n,_m);PUF.setColorAt(n++,cc.setHex(o.c));}PUF.count=n;if(n){PUF.instanceMatrix.needsUpdate=true;PUF.instanceColor.needsUpdate=true;}
  n=0;for(let i=WV.length-1;i>=0;i--){const w=WV[i];w.t=(w.t||0)+dt;w.r+=w.v*dt*Math.min(1,.22+w.t*1.7);/* slow at first: time to jump, also close to him */if(w.r>w.max){WV.splice(i,1);continue;}const fade=ss(w.max,w.max-2.5,w.r);
    for(const s of w.A){if(s.off)continue;const r=w.r-s.j,a=r/R;_a.copy(w.x).multiplyScalar(Math.cos(s.a)).addScaledVector(w.z,Math.sin(s.a));_b.copy(w.u).multiplyScalar(Math.cos(a)).addScaledVector(_a,Math.sin(a)).normalize();if((s.k=(s.k||0)+1)%4===0&&mazePen(_b,.1)>0){s.off=1;continue;}const y=(.22+.16*Math.sin(s.y+w.r*3))*fade,q=s.s*fade*(1+.05*w.r);_c.copy(_b).multiplyScalar(R+y);_m.compose(_c,_q.setFromAxisAngle(_a,s.y+w.r*2.2),_b.set(q,q*.75,q));if(n<WN*4)WM.setMatrixAt(n++,_m);}
    w.d=(w.d||0)+dt;if(w.d>.07){w.d=0;for(let q=0;q<3;q++){const a=Math.random()*2*PI;_a.copy(w.x).multiplyScalar(Math.cos(a)).addScaledVector(w.z,Math.sin(a));const p=w.u.clone().multiplyScalar(Math.cos(w.r/R)).addScaledVector(_a,Math.sin(w.r/R)).multiplyScalar(R+.15);MBS.puff(p,1,.42,.6);}}
    if(!w.hit&&fp&&!VIT.down&&!(w.B&&w.B.clk<(w.B.safe||0))){const d=w.u.angleTo(fp.p)*R;if(Math.abs(d-w.r)<.5&&(fp.y||0)-Math.max(0,groundH(fp.p))<.34&&mzClear2(w.u,.7,fp.p,.7,0,.2)){w.hit=1;const v=fp.p.clone().sub(w.u).normalize();if(hurt(dm(w.dmg)))MZRN.shove(v,1.6,4.6);if(w.B){w.B.got++;w.B.safe=w.B.clk+1.3;w.B.mercy=.8;}}}}
  WM.count=n;if(n)WM.instanceMatrix.needsUpdate=true;};
/* thrown stones: o {p,v,r,dmg,B} */
const TS=[];MBS.rockGeo=()=>MBS.rg||(MBS.rg=(()=>{const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=.86+.22*Math.sin(x*4.1+y*2.7)*Math.cos(z*3.7-y);P.setXYZ(i,x*k,y*k*.85,z*k);}g.computeVertexNormals();return g;})());
MBS.rock=(g,r)=>{const m=new THREE.Mesh(MBS.rockGeo(),WM.material);m.scale.setScalar(r);m.castShadow=true;m.raycast=()=>{};g.add(m);return m;};
/* the user's rule: no blow through a wall, a pillar, a door. Asked when it lands, from his middle to yours, not from the fist (an arm is long enough to be on the other side) */
MBS.sees=B=>!!fp&&mzClear2(B.p,(B.y||0)+1.3,fp.p,(fp.y||0)+1,Math.min(B.D&&B.D.rad||.6,1.2),.2);
MBS.toss=o=>{if(o.by&&!mzClear2(o.by.p,1.5,o.m.position.clone().normalize(),1.5,.4,.05))o.m.position.normalize().lerp(o.by.p,.9).normalize().multiplyScalar(R+1.6);TS.push({t:0,ax:new V3().randomDirection(),...o});};
const tossTick=dt=>{for(let i=TS.length-1;i>=0;i--){const o=TS[i],p=o.m.position,u=_a.copy(p).normalize();o.t+=dt;o.v.addScaledVector(u,-(o.g||13)*dt);p.addScaledVector(o.v,dt);o.m.rotateOnWorldAxis(o.ax,dt*6);const y=p.length()-R;let end=y<o.r*.5||o.t>5||y<8&&mazePen(p.clone().normalize(),o.r*.5)>0;if(fp&&!VIT.down&&!o.hit&&!(o.by&&o.by.clk<(o.by.safe||0))){const h=cl(p.dot(fp.p)-R-(fp.y||0),.2,1.6);if(_b.copy(fp.p).multiplyScalar(R+(fp.y||0)+h).distanceTo(p)<o.r+.4&&mzClear2(p.clone().normalize(),y,fp.p,(fp.y||0)+h,0,.2)){o.hit=1;end=true;const f=o.v.clone();if(GRD.missile(p,o.v,()=>{if(hurt((o.by&&!o.by.D?MBS.dm:dm)(o.dmg))){if(o.by&&o.by.mercy!=null)o.by.safe=o.by.clk+1.3;MZRN.shove(f.normalize(),o.sh??1.8,o.up);}})&&GRD.send(p,o.v,o.by,o.g||13)){o.back=1;o.t=0;end=false;}}}
  if(o.back&&!end&&GRD.home(p,o.v,o.by,Math.max(3,o.dmg*.5)))end=true;
  if(end&&o.end){o.end(p,o);TS.splice(i,1);}else if(end){for(let k=0;k<12;k++)MZRN.bit('rock',p,.10+.16*Math.random(),null,3);MBS.puff(p,6,.5,2);snd('impact-deep-hard',p,{g:.8,rate:.8});jolt(p,.4,10);o.m.parent&&o.m.parent.remove(o.m);TS.splice(i,1);}}};
const dm0=n=>Math.min(20,MZRD.on&&MZRN.dmg?MZRN.dmg(n):n),dm=n=>mzBig(dm0(n));/* one blow never takes more than 20 (the user's rule), also in later rounds and deep down: harder through speed; Normal and Hard (13h0) multiply after that: dm for a boss, MBS.dm for mimics and little ones */MBS.dm=n=>mzFoe(dm0(n));
/* nobody walks through them: you slide off, gently */
MBS.apart=(p,m)=>{if(!fp||VIT.down||(fp.y||0)>2.2)return;const d=fp.p.angleTo(p)*R;if(d>=m)return;const v=_a.copy(fp.p).sub(p);v.addScaledVector(p,-v.dot(p));if(v.lengthSq()<1e-10)v.set(p.y,p.z,p.x).cross(p);v.normalize();const q=_b.copy(fp.p).addScaledVector(v,Math.min(m-d,.09)/R).normalize();if(mazePen(q,.38)<=Math.max(0,mazePen(fp.p,.38)))fp.p.copy(q);};
/* ================= one of them ================= */
class Boss{
 constructor(id,o){const D=this.D=MBS.D[id];this.id=id;this.o=o;this.name=D.name;this.c=o.c.clone().normalize();this.r=o.r||11;this.lv=o.lv||1;this.dead=false;this.max=this.hp=Math.round(mzHp(D.hp||130)*(1+.28*(this.lv-1)));this.pow=1+.10*(this.lv-1);this.f0=o.f.clone();this.p=this.c.clone();this.h=o.f.clone();this.v=new V3();this.kb=new V3();this.y=0;this.vy=0;this.st='wait';this.ph=0;this.t=0;this.clk=rnd(9);this.cd=1;this.got=0;this.poise=0;this.imm=0;this.sp={};this.root=new THREE.Group();this.root.matrixAutoUpdate=false;o.g.add(this.root);this.P=MBS.pose(null,{});this.from=this.P.slice();this.mw=new M4();this.iw=new M4();this.last='';this.fd=0;this.bar=0;if(MBS.K[id]&&MBS.K[id].ok)this.build();D.wait&&D.wait(this);MBS.live.push(this);}
 build(){const K=this.K=MBS.kind(this.id),D=this.D;this.B=new Bod(K);const mt=this.mt=D.mt||(D.mt=MBS.mat());const m=this.mesh=new THREE.SkinnedMesh(K.g,mt),sk=this.sk=new THREE.Skeleton(K.B.map(()=>new THREE.Bone()),K.B.map(()=>new M4()));sk.update=()=>{};if(!sk.boneTexture)sk.computeBoneTexture();m.bindMode='detached';m.bind(sk,new M4());m.frustumCulled=false;m.receiveShadow=true;m.userData.noShadow=m.userData.recvShadow=1;m.raycast=()=>{};this.root.add(m);
  /* the light shape: his shadow always (layer 2: the sun sees it, you don't), himself from 14 m on, and the ink */const lo=this.mlo=new THREE.SkinnedMesh(K.lo,mt);lo.bindMode='detached';lo.bind(sk,new M4());lo.frustumCulled=false;lo.castShadow=lo.receiveShadow=true;lo.layers.set(2);lo.raycast=()=>{};this.root.add(lo);const ik=D.ik||(D.ik=CRK.inkMat(D.inkW||.022)),k2=this.ink=new THREE.SkinnedMesh(K.lo,ik);k2.bindMode='detached';k2.bind(sk,new M4());k2.frustumCulled=false;k2.raycast=()=>{};k2.userData.ink=1;k2.userData.noShadow=1;this.root.add(k2);
  const r=D.rig,V=a=>new V3(...a);this.J={};for(const s of['L','R']){const q=s==='L'?1:-1,x=a=>new V3(a[0]*q,a[1],a[2]);this.J[s]={q,sh:x(r.sh),el:x(r.el),wr:x(r.wr),kk:x(r.kk),hp:x(r.hp),kn:x(r.kn),an:x(r.an),toe:x(r.toe),hin:x(r.hin).multiplyScalar(1),ap:V(r.ap||[0,0,-1]),lp:V([0,0,1])};if(s==='R')this.J.R.hin.negate(),this.J.R.hin.set(r.hin[0],-r.hin[1],-r.hin[2]);}
  const J=this.J.L;this.l={ua:J.sh.distanceTo(J.el),la:J.el.distanceTo(J.wr),ul:J.hp.distanceTo(J.kn),ll:J.kn.distanceTo(J.an)};
  /* feet, and fists that carry weight */this.F=['L','R'].map((s,i)=>({s,foot:1,hm:this.J[s].an.clone().setY(0),w:null,t:1,g:i,hh:this.J[s].an.y,yaw:0}));this.H=['L','R'].map((s,i)=>({s,foot:0,hm:new V3(),w:null,t:1,g:1-i,hh:D.kn||.5,yaw:0}));
  if(D.tail){const n=D.tail.n;this.T=Array.from({length:n+1},()=>new V3());this.Tv=this.T.map(()=>new V3());this.T0=0;}D.made&&D.made(this);}
 /* ---- where things are ---- */
 place(){const u=this.p;_x.crossVectors(u,this.h).normalize();_z.crossVectors(_x,u);this.mw.makeBasis(_x,u,_z).setPosition(_a.copy(u).multiplyScalar(R+this.gy()+this.y));this.iw.copy(this.mw).invert();this.root.matrix.copy(this.mw);this.root.matrixWorldNeedsUpdate=true;}
 gy(){return this.flr||0;}
 wp(x,y,z,o=new V3()){return o.set(x,y,z).applyMatrix4(this.mw);}
 bone(n,v){return this.B.at(n,v).applyMatrix4(this.mw);}
 mid(o=new V3()){return o.copy(this.p).multiplyScalar(R+this.y+(this.D.mid||1.6));}
 me(){return fp&&!VIT.down?fp.p:null;}
 dist(){return fp?this.p.angleTo(fp.p)*R:99;}
 ang(){if(!fp)return 0;const v=_a.copy(fp.p).sub(this.p);v.addScaledVector(this.p,-v.dot(this.p));_x.crossVectors(this.p,this.h);return Math.atan2(v.dot(_x),v.dot(this.h));}
 dir(){const v=fp.p.clone().sub(this.p);v.addScaledVector(this.p,-v.dot(this.p));return v.lengthSq()<1e-12?this.h.clone():v.normalize();}
 lead(t){return mzLead(t);}
 turn(a){this.h.applyAxisAngle(this.p,a);this.h.addScaledVector(this.p,-this.h.dot(this.p)).normalize();}
 /* one move over the ground; true if something stood in the way */
 go(v,dt,rad){const l=v.length()*dt;if(l<1e-7)return false;const d=_b.copy(v).normalize(),ax=new V3().crossVectors(this.p,d).normalize(),q=this.p.clone().applyAxisAngle(ax,l/R).normalize(),r=rad||this.D.rad||1.1;if((mazePen(q,r)>mazePen(this.p,r)+1e-4&&mazePen(q,r)>0)||(q.angleTo(this.c)*R>this.r&&q.angleTo(this.c)>this.p.angleTo(this.c)))return true;this.h.applyAxisAngle(ax,l/R);this.p.copy(q);this.h.addScaledVector(this.p,-this.h.dot(this.p)).normalize();return false;}
 slide(v,dt){if(!this.go(v,dt))return;for(const a of[.7,-.7,1.3,-1.3])if(!this.go(v.clone().applyAxisAngle(this.p,a).multiplyScalar(.6),dt))return;}
 /* a jump through the air to a place, h high, T seconds, then f */
 leap(to,T,h,f){/* never over or through a wall: he comes down before it */{const n=Math.ceil(this.p.angleTo(to)*R/.25),w=(this.D.rad||1.1)*.6,m=Math.max(0,mazePen(this.p,w)),b=this.p.clone(),q=new V3();for(let i=1;i<=n;i++){q.copy(this.p).lerp(to,i/n).normalize();if(mazePen(q,w)>m+.02)break;b.copy(q);}to=b;}const ax=new V3().crossVectors(this.p,to);if(ax.lengthSq()<1e-12)ax.copy(this.h).cross(this.p);this.jp={a:this.p.clone(),ax:ax.normalize(),g:this.p.angleTo(to),t:0,T,h,y0:this.y,f};}
 /* the furthest place on the way to `to` he fits in */
 fit(to,max=13,rad){const g=Math.min(max/R,this.p.angleTo(to)),ax=new V3().crossVectors(this.p,to).normalize();for(let a=g;a>.4/R;a-=.5/R){const q=this.p.clone().applyAxisAngle(ax,a).normalize();if(mazePen(q,rad||this.D.rad)<=0&&q.angleTo(this.c)*R<=this.r)return q;}return this.p.clone();}
 /* ---- doing something ---- */
 act(n,A){this.st='act';this.A=A;this.an=n;this.at=0;this.ei=0;this.hitOnce=0;this.from.set(this.P);this.last=n;A.keys=A.keys||[];}
 idle(cd){this.st='fight';this.A=null;this.cd=(cd??(this.ph?rnd(1.3,.35):rnd(1.8,.5))*(this.D.pace||1))+(this.mercy||0);this.mercy=0;}/* mercy: he lets you get up after a blow that landed */
 play(dt){const A=this.A,t0=this.at,t=this.at=t0+dt*(A.rate||1)*(A.att?(this.D.quick||1)*(this.ph?1.14:1):1);while(A.ev&&this.ei<A.ev.length&&A.ev[this.ei][0]<=t){A.ev[this.ei++][1]();if(this.A!==A)return this.tg;}
  let a=this.from,ta=0,out=this.tg=this.tg||new Float32Array(NP);const K=A.keys;let i=0;while(i<K.length&&K[i][0]<=t){a=K[i][1];ta=K[i][0];i++;}if(i<K.length){const k=(K[i][2]||E.s)((t-ta)/Math.max(1e-4,K[i][0]-ta)),b=K[i][1];for(let q=0;q<NP;q++)out[q]=a[q]+(b[q]-a[q])*k;}else out.set(a);
  if(A.step)for(const[s,e,v]of A.step)if(t>=s&&t<e)this.slide(_c.copy(this.h).multiplyScalar(v).clone(),dt);if(fp&&t<(A.turn??0)&&!this.blind)this.face(dt,A.tr||3);if(A.tick)A.tick(t,dt);if(this.A===A&&t>=A.T){const e=A.end;if(e)e();else this.idle();}return out;}
 face(dt,k){const a=this.ang(),m=k*dt;this.turn(cl(a,-m,m));return Math.abs(a);}
 /* a blow lands on you if this spot of him is that near */
 reach(b,v,rad,dmg,o={}){if(this.hitOnce&&!o.any||!fp||VIT.down||this.st==='stun'||this.A&&this.A.open&&this.at>this.A.open[0]+.25&&this.at<this.A.open[1]+.3)return false;/* open = safe to go near */const q=this.bone(b,v),u=fp.p,y0=R+(fp.y||0),h=cl(q.dot(u)-y0,.2,1.6),d=_a.copy(u).multiplyScalar(y0+h).distanceTo(q);if(d>rad+.34)return false;return this.bonk(dmg,o,q);}
 bonk(dmg,o={},q){if(this.clk<(this.safe||0)||!MBS.sees(this))return false;this.hitOnce=1;if(!hurt(dm(dmg*this.pow),{big:dmg>=20}))return false;/* never two blows in a row */this.safe=this.clk+1.3;this.mercy=1.1;this.got++;const v=o.dir||fp.p.clone().sub(this.p).normalize();MZRN.shove(v,o.m??2.2,o.up??3.6);if(q)MZRN.pop(q,o.w||['BAM','THUD','WHAM'][Math.floor(Math.random()*3)],'#ff9a5a');snd('impact-heavy-soft',q||this.mid(),{g:.8,rate:.8});return true;}
 /* ---- being hit ---- */
 aimOn(on){if(on===!!this.aim)return;if(on){const S=this.D.hits;this.aim=S.map(([b,v,r,k])=>({grp:this,r,pos:()=>this.B?this.bone(b,v):this.mid(),hit:o=>this.hit(o,k||1,b),boss:1}));ENEMIES.push(...this.aim);}else{for(const a of this.aim){const i=ENEMIES.indexOf(a);if(i>=0)ENEMIES.splice(i,1);}this.aim=null;}}
 isOpen(){const A=this.A;return this.st==='stun'||!!(A&&A.open&&this.at>A.open[0]&&this.at<A.open[1]);}
 /* a thick hide: what is above what he can take at once hardly gets through, so the biggest gun needs its 40 seconds too. It loosens while he's open; blows by hand wear it down less */
 take(o,d){const m=this.max,c=o.melee?.55:/^(gun|rocket|boom)$/.test(o.k||'')?this.D.hide||1:1,a=this.arm??(this.arm=m*.08),y=Math.min(d,a/c);this.arm=a-y*c;const z=(d-y)*.015;o.thick=!o.melee&&d-y>y;const h0=this.hp;this.hp-=y+z;if(this.hp>0)for(const f of[.75,.5,.25])if(h0>m*f&&this.hp<=m*f){MBS.heart(this);break;}return y+z;}
 hit(o,k,b){if(this.dead||this.hp<=0||this.st==='wait'&&!this.on)return false;const D=this.D,dir=o.dir?o.dir.clone().addScaledVector(this.p,-o.dir.dot(this.p)).normalize():this.dir().negate(),p=o.p?o.p.clone():this.mid();if(D.guard){const g=D.guard(this,o,dir,p);if(g)return g;}
  const op=this.isOpen(),d0=(o.dmg||1)*k*(op?1.5:1)*(this.st==='enter'?.4:1);const d=this.take(o,d0),nw=performance.now(),fast=nw-(this.lh||0)<140;if(!fast)this.lh=nw;this.fl=Math.max(this.fl||0,Math.min(1,.35+d));this.idleT=0;if(!fast)mzGoo(p,Math.min(14,3+Math.round(d*2)));/* the body gives way where it was struck */_x.crossVectors(this.p,this.h);const s=Math.min(1.5,.35+d*.14);this.kick('fp',-dir.dot(this.h)*s*3.4);this.kick('fr',dir.dot(_x)*s*3);this.kick('fj',s*3);this.kick('fy',(Math.random()-.5)*s*3);
  if(!fast)snd('impact-medium-soft',p,{g:.6,rate:.75+Math.random()*.2});if(performance.now()-(this.vo||0)>900){this.vo=performance.now();snd(D.cry||'atl-snarl',this.mid(),{g:.45,rate:(D.pitch||.6)*(1.1+Math.random()*.2)});}
  const kb=Math.min(6,(o.kb||0)*.32*(D.light||1));if(kb>.2)this.kb.addScaledVector(dir,kb);this.poise+=d;const N=D.poise||20;
  if(this.hp<=0){this.fall(dir);return{ko:1,crit:op};}
  if(!this.ph&&this.hp<this.max*.5&&this.st!=='enter'&&!this.y){this.ph=1;this.poise=0;D.rage(this);return{crit:op};}
  if(o.stun>0&&this.imm<=0&&this.st!=='enter'){this.stun(Math.min(2.2,.6+o.stun*.7),1);return{crit:1};}
  if(this.poise>N&&this.imm<=0&&this.st!=='enter'&&this.st!=='stun'&&!this.y&&!(this.A&&this.A.hard)){this.poise=0;this.imm=5;D.flinch(this,dir);}return o.thick&&!op?{block:1}:{crit:op};}
 kick(k,v){const s=this.sp[k]||(this.sp[k]=[0,0]);s[1]+=v;}
 spring(k,w,z,dt){const s=this.sp[k]||(this.sp[k]=[0,0]);for(let n=Math.ceil(dt/.02),h=dt/n;n--;){s[1]+=(-s[0]*w*w-s[1]*2*z*w)*h;s[0]+=s[1]*h;}return s[0];}
 stun(T,soft){this.imm=soft?7:3;this.D.stun(this,T);}
 fall(dir){this.hp=0;this.aimOn(false);this.st='die';this.A=null;try{needKill(1);xpKill(160);ARMS.boss(1);}catch(e){}this.D.die(this,dir);}
 /* ---- every frame ---- */
 start(){this.on=1;this.bar=1;if(this.B){this.D.enter(this);this.aimOn(true);}else this.late=1;}
 tick(dt){if(this.off)return;dt=Math.min(dt,.05);this.clk+=dt;if(!this.B){if(!MBS.work(this.id,4))return;this.build();if(this.late){this.late=0;this.start();}}
  const D=this.D;this.t+=dt;this.imm-=dt;this.poise=Math.max(0,this.poise-dt*2.2);this.arm=Math.min(this.max*.08,(this.arm??99)+dt*this.max/70*(this.isOpen()?1.6:1));this.fl=Math.max(0,(this.fl||0)-dt*7);
  const me=this.me(),ign=!me||typeof playerIgnored==='function'&&playerIgnored();let tg,gait=null,V=null;
  if(this.jp){const j=this.jp;j.t+=dt;const k=Math.min(1,j.t/j.T);this.p.copy(j.a).applyAxisAngle(j.ax,j.g*k).normalize();this.h.addScaledVector(this.p,-this.h.dot(this.p)).normalize();this.y=4*j.h*k*(1-k)+j.y0*(1-k);if(k>=1){this.jp=null;this.y=0;this.vy=0;this.sit=0;j.f&&j.f();}}
  else if(this.y>0||this.vy>0){this.vy-=dt*(this.gv||16);this.y+=this.vy*dt;if(this.y<=0){this.y=0;this.vy=0;const l=this.land;this.land=null;if(l)l();}}
  if(this.A)tg=this.play(dt);
  if(!this.A){if(this.st==='fight'){if(ign){tg=D.base(this);this.cd=Math.max(this.cd,.8);this.idleT=(this.idleT||0)+dt;if(this.idleT>3.5&&this.on&&!VIT.down){this.idleT=0;D.taunt(this);}}
     else{const d=this.dist();this.cd-=dt*(d>5?this.D.far||1:1);const a=this.face(dt,D.tr||2.2);if(this.cd<=0&&(a<.5||this.cd<-1.5)){D.think(this,d,a);}if(!this.A){tg=D.base(this);const w=D.walk(this,d,a)||0,z=D.side?D.side(this,d):0;if(w||z){V=_c.copy(this.h).multiplyScalar(w).addScaledVector(_x.crossVectors(this.p,this.h),z).clone();this.slide(V,dt);gait=1;}}else tg=this.play(1e-4);}}
   else tg=D.base(this);}
  if(this.kb.lengthSq()>.02){this.go(this.kb,dt);this.kb.multiplyScalar(Math.exp(-5*dt));}
  this.v.lerp(this.mv||V||_c.set(0,0,0),1-Math.exp(-(this.mv?14:6)*dt));
  const P=this.P,k=1-Math.exp(-dt*(this.A?this.A.rk||26:9));for(let i=0;i<NP;i++)P[i]+=(tg[i]-P[i])*k;
  if(!this.y&&this.st!=='die'&&this.st!=='wait')MBS.apart(this.p,(this.D.rad||1.1)*.95);
  this.place();this.pose(dt);this.mt.userData.U.uHit.value=this.fl*this.fl;this.mt.userData.U.uHot.value=damp(this.mt.userData.U.uHot.value,this.ph&&this.hp>0?1:0,2,dt);this.mt.userData.U.uFd.value=this.fd;const fr=camera.position.distanceTo(_a.setFromMatrixPosition(this.mw)),far=this.mesh.visible?fr>15:fr>13.5;this.ink.visible=this.fd<=0&&fr<45;if(this.mesh.visible===far){this.mesh.visible=!far;far?this.mlo.layers.enable(0):this.mlo.layers.disable(0);}this.mt.userData.U.uTm.value=this.clk%60;D.tick&&D.tick(this,dt);}
 /* feet: each stands where it stands until it's left behind */
 limb(F,dt,home,fast){const G=this.gy(),L=this.lm=(this.lm||{b:[0,0]});if(!F.w){F.w=home.clone();F.yaw=0;F.hd=this.h.clone();}const far=F.w.distanceTo(home),sp=this.v.length()+(this.rv||0),thr=(this.D.thr||.42)+.06*sp;
  if(F.t>=1&&(far>thr*3||far>thr&&!L.b[1-F.g]||F.hd.dot(this.h)<.82&&!L.b[1-F.g])){F.t=0;F.from=F.w.clone();F.f0=F.hd.clone();F.d=(this.D.sT||.36)*(sp>3?.62:1);L.b[F.g]++;}
  if(F.t<1){F.t=Math.min(1,F.t+dt/F.d);const k=E.s(F.t);_a.copy(home).addScaledVector(this.v,F.d*.62);F.w.copy(F.from).lerp(_a,k);F.w.setLength(R+G+Math.sin(PI*Math.pow(F.t,.85))*(this.D.lift||.34)*cl(.5+far*.7,.4,1.3));F.hd.copy(F.f0).lerp(this.h,k).normalize();if(F.t>=1){L.b[F.g]--;F.w.setLength(R+G);this.stomp(F);}}}
 stomp(F){const w=this.D.wt??1,d=this.dist();if(d<26){snd('impact-deep-hard',F.w,{g:.42*w*(F.foot?1:.7),rate:.52+Math.random()*.08,far:26});jolt(F.w,.16*w,11);}if(d<18)MBS.puff(F.w,2,.26*w,.8);this.kick('by',-.9*w);}
 pose(dt){const P=this.P,B=this.B,D=this.D,r=D.rig,air=this.y>.05||this.sit||this.ball,G=v=>v.applyMatrix4(this.iw),t=this.clk,br=Math.sin(t*(this.brs||1.7)),bk=this.brk??1;
  /* springs: a knock runs through him, every step lands in the hips */const fp_=this.spring('fp',11,.32,dt),fr=this.spring('fr',11,.32,dt),fy=this.spring('fy',12,.35,dt),by=this.spring('by',14,.4,dt)*.10,fj=this.spring('fj',9,.3,dt);
  let hx=P[0],hy=P[1]+by+.018*br*bk,hz=P[2];/* feet first, in his own frame */
  const an=[];this.F.forEach((F,i)=>{const o=25+i*3,J=this.J[F.s],hm=_a.copy(F.hm);hm.x*=D.wide||1;hm.x+=hx*.6;hm.z+=hz*.55;if(air||this.nofeet){const q=new V3(J.an.x+P[o],J.an.y+P[o+1],J.an.z+P[o+2]);F.now=F.now?F.now.lerp(q,1-Math.exp(-12*dt)):q;an.push(F.now.clone());F.w=null;F.t=1;if(this.lm)this.lm.b=[0,0];F.pt=.35;F.hdl=0;}
   else{this.limb(F,dt,hm.applyMatrix4(this.mw).setLength(R+this.gy()));const q=G(F.w.clone());q.y+=F.hh;q.x+=P[o];q.y+=P[o+1];q.z+=P[o+2];F.pt=F.t<1?.5*Math.sin(PI*F.t):0;F.pt+=cl(P[o+1])*.4;_b.copy(F.hd).transformDirection(this.iw);F.hdl=Math.atan2(_b.x,_b.z);F.now=(F.now||q.clone()).copy(q);an.push(q);}});
  /* the hip comes down if a leg wouldn't reach */const H0=B.p[B.ix.Hip],L=(this.l.ul+this.l.ll)*1.0;if(!air)for(const i of[0,1]){const J=this.J[i?'R':'L'],a=an[i],d=Math.hypot(J.hp.x+hx-a.x,J.hp.z+hz-a.z);hy=Math.min(hy,a.y+Math.sqrt(Math.max(.05,L*L-d*d))-J.hp.y);}
  B.fk('Hip',P[3]+fp_*.25,P[4]+fy*.2,P[5]+fr*.25,null,_c.set(hx,hy,hz));const bh=1+.022*br*bk;B.fk('Spine',P[6]*.5+fp_*.3,P[7]*.5+fy*.3,P[8]*.5+fr*.3);B.fk('Chest',P[6]*.5+fp_*.35-.02*br*bk,P[7]*.5+fy*.4,P[8]*.5+fr*.35,_x.set(bh,1,bh).clone());
  if(this.ball)this.F.forEach((F,i)=>{const J=this.J[F.s];an[i]=B.at('Hip',[J.an.x,J.hp.y-.18,J.hp.z+.62]);F.pt=0;F.hdl=0;});
  /* the head keeps looking at you, as far as a neck goes */let ly=0,lp=0;if(this.eye!==0&&fp&&this.st!=='die'){const q=this.look=(this.look||new V3(0,2,5));const m=G(_a.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.4)).clone(),h=B.piv('Neck');m.sub(h);const yw=Math.atan2(m.x,m.z)-P[4]-P[7],lk=this.eye??1;ly=cl(yw,-.95,.95)*(Math.abs(yw)>2.4?0:1)*lk;lp=cl(-Math.atan2(m.y,Math.hypot(m.x,m.z)),-.4,.55)*lk*.7;}this.ly=damp(this.ly||0,ly,6,dt);this.lp=damp(this.lp||0,lp,6,dt);
  const hd=this.ball?0:D.hold??1;B.fk('Neck',(P[9]-(P[3]+P[6])*hd)*.5+this.lp*.4+fp_*.4,P[10]*.5+this.ly*.45,P[11]*.5-fr*.3);B.fk('Head',(P[9]-(P[3]+P[6])*hd)*.5+this.lp*.6+fp_*.3,P[10]*.5+this.ly*.55+fy*.3,P[11]*.5-fr*.4);B.fk('Jaw',Math.max(0,P[12]+Math.abs(fj)*.35+.03*(1+br)*bk),0,0);
  this.bl=(this.bl??2)-dt;if(this.bl<-.14)this.bl=rnd(4.5,1.2);const ey=Math.max(P[31],this.bl<0?1:0);for(const s of['L','R'])B.fk('Eye'+s,0,0,0,_x.set(1,Math.max(.06,1-ey),1).clone());
  /* legs */this.F.forEach((F,i)=>{const J=this.J[F.s],A=B.at('Hip',J.hp),T=an[i],q=J.q,pole=new V3(q*(D.kne||.35)+F.hdl*.6,.15,1);const k=elbow(A,T,this.l.ul,this.l.ll,pole,new V3(),1.03);B.aim('Th'+F.s,J.kn,J.lp,A,k,pole);B.aim('Sn'+F.s,J.an,J.lp,k,T,pole);const y=F.hdl,p=F.pt+(air?.5:0),tp=new V3(T.x+Math.sin(y)*Math.cos(p),T.y-Math.sin(p),T.z+Math.cos(y)*Math.cos(p));B.aim('Ft'+F.s,_x.set(J.an.x,J.an.y,J.an.z+1).clone(),new V3(0,1,0),T,tp,new V3(0,1,0),0);});
  /* arms */['L','R'].forEach((s,i)=>{const J=this.J[s],q=J.q,o=13+i*3,F=this.H[i],kn=P[32],T=new V3(P[o],P[o+1],P[o+2]);if(kn>.5&&!air){F.hm.set(P[o]+hx*.5,0,P[o+2]);this.limb(F,dt,F.hm.clone().applyMatrix4(this.mw).setLength(R+this.gy()));const w=G(F.w.clone());w.y+=F.hh;T.lerp(w,ss(.5,.95,kn));}else F.w=null;if(this.ball)B.at('Chest',[q*J.sh.x*q*.9,J.sh.y-.45,J.sh.z+.95],T);
   const c0=B.at('Chest',J.sh),e=P[23+i],rs=T.y-c0.y;/* the shoulder rises with the arm */B.fk('Sh'+s,0,0,q*cl(rs*.16,-.16,.42));const A=B.at('Sh'+s,J.sh),pole=new V3(q*mix(.75,1.1,e),mix(-.10,.75,e),mix(-1,-.25,e)).applyEuler(_e.set(0,P[4]+P[7],0,'YXZ')),el=elbow(A,T,this.l.ua,this.l.la,pole,new V3());
   B.aim('Up'+s,J.el,J.ap,A,el,pole);B.aim('Lo'+s,J.wr,J.ap,el,T,pole);const d=T.clone().sub(el).normalize(),bn=P[21+i];if(kn>.5&&!air)d.lerp(_a.set(q*-.12,-1,.10),.85*kn).normalize();else if(bn)d.addScaledVector(pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),-bn).normalize();const kk=T.clone().add(d);B.aim('Hd'+s,J.kk,J.ap,T,kk,pole,0);
   const cu=P[19+i];B.ax('Fa'+s,J.hin,cu*1.45);B.ax('Fb'+s,J.hin,cu*1.75);B.ax('Tm'+s,J.hin,cu*.9);});
  if(this.T)this.tail(dt);D.pose&&D.pose(this,dt);const O=this.sk.boneMatrices,W=B.W;for(let i=0;i<W.length;i++)O.set(W[i].elements,i*16);this.sk.boneTexture.needsUpdate=true;}
 /* the tail: a chain in the world, each joint after its place on the curve, the end the laziest */
 tail(dt){const D=this.D.tail,n=D.n,T=this.T,B=this.B,k0=this.P[33],t=this.clk;for(let i=0;i<=n;i++){const u=i/n,a=D.at(u,k0,t,this),g=(D.world?tw(B,D,a,u):B.at('Hip',a)).applyMatrix4(this.mw);if(this.hold&&i&&!D.world)g.copy(T[0]).sub(_b.copy(this.h).multiplyScalar(u*this.D.tail.L)).addScaledVector(_x.crossVectors(this.p,this.h),Math.sin(u*4)*.5).setLength(R+.3);if(i===0||!this.T0){T[i].copy(g);continue;}const v=this.Tv[i],w=mix(20,8.5,u)*(this.ts||1);v.addScaledVector(_a.copy(g).sub(T[i]),w*w*dt).multiplyScalar(Math.exp(-1.15*w*dt));T[i].addScaledVector(v,dt);const l=T[i].length();if(l<R+.12)T[i].multiplyScalar((R+.12)/l);}this.T0=1;
  const Q=T.map(p=>p.clone().applyMatrix4(this.iw)),pole=new V3(0,0,1);for(let i=0;i<n;i++)B.aim('T'+i,_x.set(...D.at0(i+1,n)).clone(),new V3(1,0,0),Q[i],Q[i+1],_z.set(1,0,0).clone());}
 remove(){this.off=1;this.aimOn(false);this.bar=0;const i=MBS.live.indexOf(this);if(i>=0)MBS.live.splice(i,1);if(this.root.parent)this.root.parent.remove(this.root);if(this.sk)this.sk.dispose();this.D.gone&&this.D.gone(this);}}
MBS.Boss=Boss;MBS.Bod=Bod;MBS.elbow=elbow;MBS.toRig=(B,sk)=>{const O=sk.boneMatrices,W=B.W;for(let i=0;i<W.length;i++)O.set(W[i].elements,i*16);sk.boneTexture.needsUpdate=true;};
MBS.make=(id,o)=>new Boss(MBS.D[id]?id:'king',o);
Object.defineProperty(MBS,'kinds',{configurable:true,get:()=>Object.keys(MBS.D).filter(id=>!MBS.D[id].hid).map(id=>({id,name:MBS.D[id].name}))});
/* his health on top, as for the great bosses (13l) */
if(!MBS.bar0){MBS.bar0=bossBar;bossBar=F=>{if(!F){const B=MBS.live.find(b=>b.on&&b.bar&&fp&&b.dist()<40);if(B)F=B.hp<=0?{id:'mbs'+B.id,won:1}:{id:'mbs'+B.id,name:B.name,sub:'',hp:Math.max(0,B.hp),max:B.max};}return MBS.bar0(F);};}
/* its root sits on the hips, the rest goes where it's told, however he bends */
function tw(B,D,a,u){const k=(1-u)*(1-u),q=B.at('Hip',D.p);return q.set(a[0]+(q.x-D.p[0])*k,a[1]+(q.y-D.p[1])*k,a[2]+(q.z-D.p[2])*k);}
/* a tail that can do things: its end goes where pose.x says ([x,y,z] in his frame, [3] how high it swings over); o.w = how far it keeps to his right when it comes to the front, so that it doesn't go through him */
MBS.tailWhip=o=>({n:7,L:o.L,p:o.p,at0:(i,n)=>[0,o.p[1]-.22*o.L*i/n,o.p[2]-.975*o.L*i/n],world:1,at(u,k,t,B){const P=B.P,x=P[34]+.12*Math.sin(t*1.9),y=P[35]+.10*Math.sin(t*2.6),z=P[36],h=P[37],a=(1-u)**3,b=3*u*(1-u)**2,c=3*u*u*(1-u),d=u**3,p=o.p;const w=o.w?-(b+c)*o.w*mix(1.7,1,ss(.5,3,h))*ss(-.6,1.2,z):0;return[w+b*(x*.35)+c*x*1.05+d*x,a*p[1]+b*(p[1]+.2+h*.25)+c*(y+h)+d*y,a*p[2]+b*(p[2]-o.L*.42)+c*(z-(z>0?.2:.5))+d*z];}});
/* what they share when it goes badly: staggering, dizzy, dying. S {hip its height, th thickness lying down, ax ay arms, n name of the head's spot for stars} on the pose B0 */
MBS.stock=(D,B0,S)=>{const P=o=>MBS.pose(B0,{k:0,...o,...(S.grip&&o.c?{c:[1,o.c[1]]}:{})}),E=MBS.E,cry=(B,n,g,r)=>MBS.snd(n,B.mid(),{g,rate:(D.pitch||.6)*r,far:60}),ax=S.ax,ay=S.ay,off=B=>{B.mv=null;B.ball=0;B.ts=1;D.drop&&D.drop(B);},x=D.tail&&D.tail.world?{x:[.9,.5,-S.L*.75||-2,.2]}:{};
 D.flinch=(B,dir)=>{off(B);const f=P({h:[0,-.06,-.40],hr:[-.15,0,0],s:[-.28,.3,0],n:[-.3,-.3,.2],j:.8,L:[ax,ay+.3,.3],R:[-ax,ay-.3,.8],c:[.3,.3],y:.8});B.act('flinch',{T:.85,rk:30,keys:[[.12,f,E.o],[.35,f],[.85,B0]],step:[[0,.25,-3]],open:[0,.7]});cry(B,D.cry||'atl-snarl',.7,1.1);};
 D.stun=(B,T)=>{off(B);const diz=s=>P({h:[s*.2,-S.hip*.24,-.15],hr:[.22,0,s*.12],s:[.30,0,-s*.2],n:[.2,0,s*.35],j:.5,L:[ax*.8,ay*.45,.8],R:[-ax*.8,ay*.45,.8],c:[.15,.15],y:.55,...x}),K=[[.18,P({h:[0,0,-.4],hr:[-.22,0,0],s:[-.35,0,0],n:[-.4,0,0],j:.9,L:[ax,ay+.9,.2],R:[-ax,ay+.9,.2],c:[.2,.2],y:1}),E.o]];let t=.18,s=1;while(t<T-.5){t+=.55;K.push([t,diz(s),E.s]);s=-s;}K.push([T,B0]);B.act('stun',{T,rk:20,keys:K,ev:[[.05,()=>cry(B,'an-gobble',.5,1.3)]],tick(q,dt){MBS.stars(B,'Head',S.top,dt);},end(){B.idle(.2);}});B.st='stun';};
 D.die=B=>{off(B);B.jp=null;if(B.y)B.vy=0;const a=P({h:[0,0,-.4],hr:[-.22,0,0],s:[-.35,.2,0],n:[-.5,0,0],j:1.1,L:[ax,ay+1.2,.2],R:[-ax*.8,ay+.9,.6],c:[.1,.1]}),kn=P({h:[0,-S.hip*.52,-.1],hr:[.05,0,0],s:[.2,0,.12],n:[.1,0,.2],j:.5,L:[ax*.75,ay*.35,.8],R:[-ax*.3,ay+.6,.9],c:[.2,.3],y:.4,fl:[.05,0,-.35],fr:[-.05,0,-.35]}),q=S.back?-1:1,fl=P({h:[0,S.th-S.hip,.3*q],hr:[1.42*q,0,.05],s:[.14*q,0,.06],n:[0,.5,0],j:.7,L:[ax*1.05,.3,q*S.hip*1.0],R:[-ax*.95,.3,q*S.hip*1.2],c:[.1,.1],y:1,fl:[.12,q>0?0:.05,-.78*S.hip*q],fr:[-.12,q>0?0:.05,-.68*S.hip*q],...(D.tail&&D.tail.world?{x:[S.back?1.5:.5,.2,-(S.L||2)*(S.back?.35:.8),.1]}:{t:0})});
  B.act('die',{T:3.3,hard:1,rk:22,keys:[[.22,a,E.o],[.75,a],[1.2,kn,E.i],[1.85,kn],[2.2,fl,E.i],[3.3,fl]],ev:[[.02,()=>cry(B,'atl-roar',1,1.25)],[1.15,()=>{const p=B.wp(0,.1,.2);MBS.jolt(p,.5,18);MBS.puff(p,8,.5,2);MBS.snd('impact-deep-hard',p,{g:1,rate:.65});}],[1.6,()=>cry(B,'atl-breath-2',.8,1.2)],[2.18,()=>{D.fell&&D.fell(B);const p=B.wp(0,.1,1.6*q);MZRN.at_('cinematic-slam-massive',p,{g:.85,far:60});MBS.jolt(p,.9,22);MBS.puff(p,18,.7,4);}]],end(){B.dead=true;B.A={T:1e9,keys:[[0,fl]]};B.at=0;B.ei=0;B.from.set(fl);B.gone=.01;}});B.st='die';B.hold=1;};
 D.think=D.think||((B,d,a)=>{const br=B.got>(B.brag||0);B.brag=B.got;if(br&&Math.random()<.3&&d>3){D.taunt(B);return;}const L=D.moves.map(([n,w])=>[n,Math.max(0,w(d,B))*(n===B.last2?.25:1)]);let s=0;for(const x of L)s+=x[1];if(s<=0){B.cd=.3;return;}let r=Math.random()*s;for(const x of L)if((r-=x[1])<=0){B.last2=x[0];D.M[x[0]](B);return;}});
 D.rage=D.rage||(B=>{off(B);B.jp=null;B.y=0;MBS.snd('atl-roar',B.mid(),{g:1,rate:(D.pitch||.6)*.85,far:70});D.taunt(B);B.A.hard=1;});};
/* where he waits: z metres back from the middle, less in the smaller halls of the Depths (B.r under 11) */
MBS.back=(B,z)=>B.p.copy(B.c).addScaledVector(B.f0,-(B.r<11?Math.min(z,B.r*.5):z)/R).normalize();
MBS.vanish=(B,dt)=>{if(B.gone){B.gone+=dt;if(B.gone>4)B.fd=cl((B.gone-4)/2.6);if(B.gone>4&&Math.random()<dt*18&&B.fd<1)mzGoo(B.wp(rnd(.8,-.8),.3,rnd(3)),1);if(B.fd>=1)B.root.visible=false;}};
/* dust, waves and stones run with the maze's own clock */
MBS.tick=dt=>{if(MBS.live.length||PL.length||WV.length||TS.length||PUF&&PUF.count+WM.count)MBS.fx(Math.min(dt,.05));};
MBS.stars=(B,n,v,dt,k)=>{/* stars that circle over a dizzy head */B.sn=(B.sn||0)+dt;if(B.sn>.09){B.sn=0;const c=B.bone(n,v),u=c.clone().normalize(),x=_a.crossVectors(u,B.h).clone(),a=B.clk*5.5;for(const q of[0,PI])MZRN.bit('spark',c.clone().addScaledVector(x,Math.cos(a+q)*.55).addScaledVector(B.h,Math.sin(a+q)*.55),.13,u,.35);}};
}
