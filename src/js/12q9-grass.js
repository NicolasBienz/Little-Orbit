/* ---------- grass that stands up ----------
   Chunky cartoon blades on the green worlds (Provisional Home, New Home, Pip's), thick round you and thinning out to where the ground's own picture
   takes over. Every tuft has a fixed place: the planet is cut into chunks (GR_C tufts a side on the six faces of a cube), a chunk's tufts are worked out
   once, a couple a frame (grChunk: dry land only, no lots, paths, beds of crops or bridges), and kept. Three draws in all (grPack): full tufts near you,
   tufts of three blades further off (the others have shrunk away by then), and the flowers; filled again when you've walked on a metre. Bending in the wind and away from
   your feet, shrinking to nothing at the edge, and the light (the ground's own: same colours, shadows and lamps) happen on the graphics card.
   GR_Q: how far and how thick for each graphics quality */
var GR_C=8,GR_Q={low:{r:11,s:.42,b:4},medium:{r:16,s:.34,b:5},high:{r:21,s:.30,b:6},ultra:{r:27,s:.27,b:7}};
var GRS={m:null,q:'',R:0,st:null,slots:new Map(),cache:new Map(),t:0,ver:0,sig:'',want:[],feet:new THREE.Vector3(),/* a blanket lies here (13zy-car-picnic): no blades within w metres */mat4:new THREE.Vector4(),n:0};
const grHas=()=>!!state&&!state.mine&&!state.atlV&&!state.bolV&&!state.magV&&!state.mecV&&!state.sparta&&!state.maze&&!state.sky&&theme==='earth';
function grOn(){return grHas()&&!flight&&!(fp&&fp.inRocket&&rkInside&&!rkInside.out)&&$('title').hidden!==false;}
const GR_F=[(u,v)=>[1,v,-u],(u,v)=>[-1,v,u],(u,v)=>[u,1,-v],(u,v)=>[u,-1,v],(u,v)=>[u,v,1],(u,v)=>[-u,v,-1]];
function grHash(a,b,c){let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
/* a tuft: a few curved, tapering blades leaning out, and (for one in thirty) a flower, folded away in the others */
function grGeo(B,fl){const P=[],A=[],I=[];/* A: height 0..1, side, blade number, flower (1 petal, 2 middle) */if(!fl)for(let b=0;b<B;b++){const an=b*2.24,r=.035+.05*((b*7%5)/5),h=.72+.5*((b*3%7)/7),lean=.10+.12*((b*5%4)/4),w=.021+.008*(b%3),cx=Math.cos(an),cz=Math.sin(an),o=P.length/3;
    for(const[t,k]of[[0,1],[.45,.86],[.8,.5]])for(const s of[-1,1]){const l=r+lean*t*t;P.push(cx*l-cz*s*w*k,h*t,cz*l+cx*s*w*k);A.push(t,s,b,0);}P.push(cx*(r+lean),h,cz*(r+lean));A.push(1,0,b,0);I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4,o+3,o+5,o+4,o+4,o+5,o+6);}
  else{const o=P.length/3;P.push(0,1.30,0);A.push(1,0,0,1);/* five round petals, tipped up like a cup, and a middle */for(let k=0;k<20;k++){const a=k/20*6.2832,u=(k%4)/4,r=.030+.034*Math.sqrt(Math.sin(u*3.1416)),e=k%4===0;P.push(Math.cos(a)*(e?.020:r),1.30+(e?0:.018),Math.sin(a)*(e?.020:r));A.push(1,0,0,1);}for(let k=0;k<20;k++)I.push(o,o+1+(k+1)%20,o+1+k);
    {const c=P.length/3;P.push(0,1.345,0);A.push(1,0,0,2);for(let k=0;k<7;k++){const a=k/7*6.2832;P.push(Math.cos(a)*.017,1.325,Math.sin(a)*.017);A.push(1,0,0,2);}for(let k=0;k<7;k++)I.push(c,c+1+(k+1)%7,c+1+k);}
    const q=P.length/3;for(const s of[-1,1])P.push(s*.009,0,0),A.push(0,s,0,3);for(const s of[-1,1])P.push(s*.007,1.31,0),A.push(1,s,0,3);I.push(q,q+1,q+2,q+1,q+3,q+2);}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);return g;}
function grMat(){const f=planetMat.fragmentShader,head=f.slice(0,f.indexOf(' void main(){'));
  return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:Object.assign({},WU,{uEye:{value:new THREE.Vector3()},uFeet:{value:GRS.feet},uRug:{value:GRS.mat4},uFar:{value:20},uDkG:{value:0}}),
    vertexShader:`attribute vec4 aB,iP,iQ;uniform float uTime,uFar,uR,uPOn;uniform highp samplerCube uPm;uniform vec3 uEye,uFeet;uniform vec4 uRug;varying vec3 vP,vW,vTi,vRt;varying vec4 vB;
void main(){vec3 n=iP.xyz,ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),e1=normalize(cross(ax,n)),e2=cross(n,e1);vec3 base=n*(uR+iP.w);float ds=distance(base,uEye),k=1.-smoothstep(uFar*.55,uFar,ds+iQ.z*uFar*.25),h=iQ.y*k,cs=cos(iQ.x),sn=sin(iQ.x);
 /* none on a painted path (12w8) */if(uPOn>.5){vec4 pm=texture(uPm,n);if(pm.b*2.55-1.28>mix(-.07,.10,pm.a))h=0.;}
 if(uRug.w>0.)h*=smoothstep(uRug.w*.92,uRug.w*1.12,distance(base,uRug.xyz));if(aB.z>2.5)h*=1.-smoothstep(uFar*.24,uFar*.36,ds);if(k<=.001||h<=.001){gl_Position=vec4(0.,0.,2.,0.);return;}
 vec3 p=position;p.xz*=mix(1.,1.35,smoothstep(uFar*.2,uFar*.7,ds));vec2 q=vec2(p.x*cs-p.z*sn,p.x*sn+p.z*cs)*(.75+iQ.y*1.1)*min(1.,k*1.6);
 /* wind: slow gusts rolling over the ground, and a quick shiver in each blade */
 float t2=aB.x*aB.x,g=sin(dot(base,vec3(.31,.23,.27))+uTime*1.1)*.6+sin(dot(base,vec3(.9,.4,-.7))+uTime*2.3)*.25+sin(uTime*5.+iQ.x*9.+aB.z)*.12;vec2 w=vec2(g,g*.6)*h*.42*t2;
 /* pressed aside round your feet */vec3 df=base-uFeet;float fd=length(df);vec2 away=vec2(dot(df,e1),dot(df,e2))/max(fd,.05);float pr=smoothstep(.62,.12,fd);w+=away*pr*.26*aB.x;
 vec3 W=base+e1*(q.x+w.x)+e2*(q.y+w.y)+n*(p.y*h*(1.-.55*pr)-dot(w,w)*.7);
 vRt=base+n*.10+(W-base)*.25;vP=n*uR;vW=W;vB=aB;vTi=vec3(iQ.z,iQ.w,k);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
    fragmentShader:head+`varying vec3 vTi,vRt;varying vec4 vB;
void main(){vec3 n=normalize(vP);float d=max(dot(n,normalize(uLight)),0.)*planetShadow(vRt,n)/* the shadow where the tuft stands: worked out for every bit of a thin blade it came out speckled */,lk=.45+.9*d;vec3 gr=grassTone(vP,n,0.)*lk;
 float t=vB.x;vec3 c=gr*mix(.62,1.42,t)*mix(vec3(1.),vec3(1.16,1.08,.72),t*(.35+.65*vTi.y));c*=.92+.16*fract(vB.z*.37+vTi.y*3.);
 /* two flat tones, like a drawn blade: one half of it a little darker */c*=1.-.14*step(0.,vB.y)*step(.5,abs(vB.y)+.5);
 if(vB.w>.5&&vB.w<1.5){float q=fract(vTi.y*7.);c=(q<.45?vec3(.92,.92,.88):q<.75?vec3(.95,.72,.12):vec3(.88,.42,.62))*lk;}else if(vB.w>1.5&&vB.w<2.5)c=vec3(.95,.66,.08)*lk;
 if(uLmN>0)c+=c/lk*lampL(vW,n)*.55;/* alpha .98 marks grass for the corner shading (aoMat, 00), which leaves it out */gl_FragColor=vec4(c,.98);}`,blending:THREE.NoBlending});}
/* one chunk's tufts: [dir xyz, height over the plain, turn, size, lot, hue] each */
function grChunk(key,f,ci,cj,N){const D=new Float32Array(GR_C*GR_C*8),v=new THREE.Vector3(),mid=new THREE.Vector3(...GR_F[f]((ci+.5)*GR_C/N*2-1,(cj+.5)*GR_C/N*2-1)).normalize(),rad=GR_C*2*R/N*1.6+1,near=[],lots=[],W=state.water;
  for(const[k,it]of Object.entries(state.items)){if(it.lot||it.type==='stick'||it.type==='pebble'||it.type==='wplant')continue;const p=new THREE.Vector3(...it.p),dd=p.distanceTo(mid)*R;const path=/^p(dirt|rock|brick)$/.test(it.type),grow=!!ITEM_BY[it.type]?.grow,r=path?1.2:BR[it.type]?(BR[it.type][4]?BR[it.type][0]/2+1.6:2.2):grow?(cropTree(it.type)?.35:1.05):it.type==='wreck'?.7:it.type==='rkpark'?rkparkRad(it)*1.15+.5:/^bal(half|full)$/.test(it.type)?radOf(it.type):ITEM_BY[it.type]?.fnt?styRad(it)*(it.sz||1)*.95:Math.min(.6,radOf(it.type)*.5);if(dd<rad+r)near.push([p,r,path||BR[it.type]?new THREE.Vector3(...it.f):null,path?[.62,1.08]:BR[it.type]?[(BR[it.type][4]||1.5)/2+.05,BR[it.type][0]/2+(BR[it.type][3]||.3)]:null,it.type==='rkpark'?[it,new THREE.Vector3(...it.f)]:/^bal(half|full)$/.test(it.type)?[it]:null]);}
  for(const F of LF.values())if(F.c.angleTo(mid)*R<rad+Math.hypot(F.w,F.h)*T/2+1)lots.push(F);
  /* connectors on the ground: no grass comes up through their floor */if(!GRS.fs)GRS.fs=Object.values(state.fills||{}).filter(f=>f.levels.includes(0)).map(f=>fillShape(f)).filter(Boolean);const fills=GRS.fs.filter(S=>(S.mid=S.mid||S.at(.5,.5,0).normalize()).angleTo(mid)*R<rad+20);let any=false;
  for(let b=0;b<GR_C;b++)for(let a=0;a<GR_C;a++){const o=(b*GR_C+a)*8,i=ci*GR_C+a,j=cj*GR_C+b,h1=grHash(i,j,f*7+1),h2=grHash(i,j,f*7+2),h3=grHash(i,j,f*7+3),h4=grHash(i,j,f*7+4);v.set(...GR_F[f]((i+.5+(h1-.5)*.95)/N*2-1,(j+.5+(h2-.5)*.95)/N*2-1)).normalize();
    const wd=W&&(W.lakes.length||W.rivers.length)?waterDist(v):99;if(wd<.55||(wd<1.5&&h3>(wd-.4)/1.1)||GRS.no&&GRS.no(v))continue;let ok=true;
    for(const F of lots){const L=lotLocal(F,v);if(L&&Math.abs(L.X)<F.w*T/2+.14&&Math.abs(L.Z)<F.h*T/2+.14){ok=false;break;}}if(!ok)continue;
    for(const S of fills){const u=fillUV(S,v);if(u&&u[0]>-.03&&u[0]<1.03&&u[1]>-.05&&u[1]<1.05){ok=false;break;}}if(!ok)continue;
    for(const[p,r,dir,bx,pk]of near){const x=p.distanceTo(v)*R;if(x>r+1.2)continue;if(pk){if(!pk[1]?BAL.onCourt(pk[0],v,.12):rkpOnDeck(p,pk[1],pk[0],v,.2)){ok=false;break;}continue;}if(bx){const q=v.clone().sub(p).multiplyScalar(R),z=dir.clone().addScaledVector(p,-dir.dot(p)).normalize(),s=new THREE.Vector3().crossVectors(p,z);if(Math.abs(q.dot(s))<bx[0]&&Math.abs(q.dot(z))<bx[1]){ok=false;break;}}else if(x<r){ok=false;break;}}if(!ok)continue;
    /* thick and thin patches */const lush=.5+.5*Math.sin(v.x*R*.55+Math.sin(v.z*R*.4)*1.7)*Math.sin(v.z*R*.5+Math.sin(v.y*R*.45)*1.6);if(h4>.55+.6*lush)continue;
    D[o]=v.x;D[o+1]=v.y;D[o+2]=v.z;D[o+3]=lots.length?Math.min(0,groundH(v))-.012:-.012;D[o+4]=h1*6.2832;D[o+5]=(.13+.13*h3)*(.75+.5*lush)*(wd<2.5?.7:1);D[o+6]=h4<.0?0:grHash(i,j,f*7+5);D[o+7]=h2;any=true;}
  if(!any)return null;const n=[];for(let o=0;o<D.length;o+=8)if(D[o+5]>0)for(let k=0;k<8;k++)n.push(D[o+k]);const E=new Float32Array(n);E.mid=mid;return E;}
function grBuild(){const Q=GR_Q[GFX.q]||GR_Q.medium;for(const m of GRS.ms||[]){scene.remove(m);m.geometry.dispose();}
  GRS.N=Math.max(1,Math.round(2*R/Q.s/GR_C*.9))*GR_C;if(!GRS.mat)GRS.mat=grMat();GRS.mat.uniforms.uFar.value=Q.r;const cs=GR_C*2*R/GRS.N*.62,n=Math.ceil(Math.PI*((Q.r+cs*1.6)/cs)**2*1.25);GRS.nSlot=n;
  GRS.ms=[[Q.b,0,Math.ceil(n*.5)*64],[3,0,n*64],[0,1,n*4]].map(([b,f,c])=>{const g=grGeo(b,f);for(const k of['iP','iQ']){const a=new THREE.InstancedBufferAttribute(new Float32Array(c*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=0;
    const m=new THREE.Mesh(g,GRS.mat);m.userData.cap=c;m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;m.userData.lsw=-1;scene.add(m);return m;});
  GRS.m=GRS.ms[0];GRS.slots.clear();GRS.cache.clear();GRS.q=GFX.q;GRS.R=R;GRS.st=state;GRS.p=null;}
function grPack(ce){const Q=GRS.mat.uniforms.uFar.value,n=[0,0,0],cs=GR_C*2*R/GRS.N*.85,A=GRS.ms.map(m=>[m.geometry.attributes.iP.array,m.geometry.attributes.iQ.array,m.userData.cap]);
  for(const D of GRS.slots.values()){if(!D)continue;const dx=D.mid.x*R-ce.x,dy=D.mid.y*R-ce.y,dz=D.mid.z*R-ce.z,w=Math.sqrt(dx*dx+dy*dy+dz*dz)<Q*.36+cs+1.2?0:1;
    for(let i=0;i<D.length;i+=8)for(const k of D[i+6]>.972?[w,2]:w?[1]:[0]){const[P,S,c]=A[k];if(n[k]>=c)continue;const o=n[k]++*4;for(let j=0;j<4;j++){P[o+j]=D[i+j];S[o+j]=D[i+4+j];}}}
  GRS.ms.forEach((m,k)=>{const g=m.geometry;g.instanceCount=n[k];for(const a of[g.attributes.iP,g.attributes.iQ]){if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,n[k]*4);}a.needsUpdate=true;}});}
/* something on the ground was built, moved or taken away: look again at every chunk near you */
function grDirty(){GRS.fs=null;GRS.cache.clear();GRS.p=null;}
{const c0=commit;commit=function(){const r=c0.apply(this,arguments);grDirty();return r;};}
/* ready: behind the title it's worked out for where you'll land (titleJob, 13pa), not shown */
function grassTick(dt,ready){const on=grOn()||ready;if(!on||(!ready&&!fp&&camera.position.length()>R+45)){for(const m of GRS.ms||[])m.visible=false;return;}if(!GRS.m||GRS.q!==GFX.q||GRS.R!==R||GRS.st!==state)grBuild();const Q=GR_Q[GRS.q]||GR_Q.medium;for(const m of GRS.ms)m.visible=!ready;
  const eye=fp?camera.position.clone():camera.position.clone(),c=(fp?fp.p:cam.f).clone().normalize(),ce=c.clone().multiplyScalar(R),E=GRS.mat.uniforms;/* from high up (building) it's thinned from the spot you look at */E.uEye.value.copy(fp?eye:ce);GRS.feet.copy(fp&&(fp.y||0)<.6?c.clone().multiplyScalar(R+(fp.y||0)):new THREE.Vector3());E.uFar.value=Q.r;
  /* which chunks are in reach (looked at again after every metre) */
  if(!GRS.p||GRS.p.distanceTo(ce)>1){GRS.p=ce.clone();const N=GRS.N,nc=N/GR_C,L=[],v=new THREE.Vector3(),lim=Q.r+GR_C*2*R/N*.8,cl=Math.cos(Math.min(3.1,lim/R));for(let f=0;f<6;f++){const w=GR_F[f](0,0);if(w[0]*c.x+w[1]*c.y+w[2]*c.z<Math.cos(Math.min(3.14,lim/R+.96)))continue;for(let i=0;i<nc;i++)for(let j=0;j<nc;j++){const q=GR_F[f]((i+.5)/nc*2-1,(j+.5)/nc*2-1);v.set(q[0],q[1],q[2]).normalize();const d=v.dot(c);if(d>cl)L.push([d,f*1e6+i*1e3+j,f,i,j]);}}
    L.sort((a,b)=>b[0]-a[0]);L.length=Math.min(L.length,GRS.nSlot);const S=new Map();GRS.want=[];for(const x of L){const D=GRS.cache.get(x[1]);if(D===undefined)GRS.want.push(x);S.set(x[1],D===undefined?GRS.slots.get(x[1]):D);}GRS.slots=S;GRS.dirty=1;}
  /* fill in, nearest first, two milliseconds a frame */
  const t0=performance.now();let k=0;while(GRS.want.length&&(k++<2||performance.now()-t0<2)){const[,key,f,i,j]=GRS.want.shift(),D=grChunk(key,f,i,j,GRS.N);GRS.cache.set(key,D);if(GRS.cache.size>2500)GRS.cache.delete(GRS.cache.keys().next().value);GRS.slots.set(key,D);GRS.dirty=1;}
  GRS.t+=dt;if(GRS.dirty&&(!GRS.want.length||GRS.t>.12&&!ready)){GRS.t=0;GRS.dirty=0;grPack(ce);}}
