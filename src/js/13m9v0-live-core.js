/* ---------- Atlantis: the life in the sea, the base (13m9v0) ----------
   A shoal keeps swimming as fshStep (13m5b) moves it; one fish of it can have a job for a while: it eats, is cleaned, sleeps, chases another, scratches itself, looks at you. S.J[i] is that job, SEAH[name] what it is:
     SEAH.name={go(S,i,J,t)  may it start? sets J up; false: not now
                do(S,i,J,dt,t)  every frame: where to (J.T), and how; false: over        end(S,i,J)  optional}
     What do() can set: T the place it swims to · sp its top speed, g how eagerly (metres a second per metre), ag how quickly it changes its way · F the way it looks, fw how much of that (0: along its way), ft how fast it turns there, mxp how steep it may stand ·
     mo mouth, po pose (13m5a-atlantis-jaws) · am how hard it swims · ro how far it lies on its side, or U its whole back (uw 1) · touch: it may touch the ground · brave 0..1: how little you frighten it · draw(S,i,J,t,L): something in its mouth
   SLV.K[kind] (13m9v1): which jobs a kind has by day and by night and how often; seaMind picks them, three times a second, only for shoals near you.
   Bits (seaBit): crumbs, sand, scales, bubbles, plankton: one draw for all of them. Props (seaProp): shrimps, shells, weed, bite marks ..., asked for again every frame, one draw a sort.
   seaYou: how you come across: calm and still, they let you near and get to know you; fast or loud, they slip off. Test: tools/animals/sea.js. */
var SLV={K:{},t:0,n:0,y:{calm:0,still:0,know:0,on:false,p:new V3(),f:new V3(),v:0,hand:null,bad:-99},tuft:[],scar:[],st:[],pr:null,g:null,bit:null,off:0,cnt:0},SEAH={};
const _l1=new V3(),_l2=new V3(),_l3=new V3(),_l4=new V3(),_l5=new V3(),_l6=new V3(),_l7=new V3(),_lF=new V3(),_lU=new V3(),SEAU=[0,0,0];
const slvE=(a,b,k,dt)=>a+(b-a)*Math.min(1,k*dt),slvS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
/* a level pair of directions at n, into a and b (never the shared _fB/_fC: those belong to the shoals' own step) */
function seaLevel(n,a,b){if(Math.abs(n.y)<.9)a.set(n.z,0,-n.x).normalize();else a.set(0,-n.z,n.y).normalize();b.crossVectors(n,a);return a;}
/* ---- bits ---- kind: 0 crumb of coral, 1 sand, 2 weed, 3 bubble, 4 scale, 5 plankton, 6 shell, 7 soft food, 8 something red */
const SEA_BITS=300;
function seaBit(kind,p,v,o={}){let B=SLV.bit;if(!B){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const N=SEA_BITS,at=(n,k,f)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*k).fill(f),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a;};
   B=SLV.bit={i:0,n:0,P:at('iP',4,0),V:at('iV',4,-99),K:at('iK',4,0)};g.instanceCount=N;
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:FSH_T,uL:{value:1}},vertexShader:`attribute vec4 iP,iV,iK;uniform float uT;varying vec2 vQ;varying vec4 vK;varying float vA,vR;
    void main(){float a=uT-iV.w;if(a<-2000.)a+=4000.;float l=iK.y,q=a/l;vQ=position.xy;vK=iK;vR=iK.w;vA=step(0.,a)*smoothstep(1.,.6,q);vec3 u=normalize(iP.xyz);float dr=iK.x<1.5&&iK.x>.5?1.6:2.4;
     vec3 c=iP.xyz+iV.xyz*(1.-exp(-a*dr))/dr+u*iK.z*a;if(iK.x>2.5&&iK.x<3.5)c+=vec3(sin(a*7.+iK.w*30.),cos(a*6.+iK.w*50.),sin(a*5.+iK.w*70.))*.02;
     float s=vA>0.?iP.w*(iK.x>.5&&iK.x<1.5?.6+2.2*min(1.,q*1.6):1.):0.;vec4 v=viewMatrix*vec4(c,1.);float r=iK.w*6.3+a*(iK.w-.5)*5.;vec2 e=vec2(position.x*cos(r)-position.y*sin(r),position.x*sin(r)+position.y*cos(r));v.xy+=e*s;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float uL;varying vec2 vQ;varying vec4 vK;varying float vA,vR;void main(){if(vA<=0.)discard;float r=length(vQ),k=vK.x,al=1.;vec3 c;float e=r+.18*sin(atan(vQ.y,vQ.x)*3.+vR*20.);
     if(k<.5){if(e>.85)discard;c=mix(vec3(.93,.86,.74),vec3(.98,.62,.55),step(.6,vR));}else if(k<1.5){if(r>1.)discard;c=vec3(.80,.74,.58);al=.42*smoothstep(1.,.15,r);}
     else if(k<2.5){if(abs(vQ.y)>.38||e>1.)discard;c=mix(vec3(.24,.46,.14),vec3(.52,.70,.26),vR);}else if(k<3.5){if(r>1.)discard;float w=smoothstep(.62,.95,r)*(1.-smoothstep(.95,1.,r));c=vec3(.80,.96,1.);al=.16+.75*w+.9*(1.-smoothstep(.10,.20,length(vQ-vec2(-.35,.4))));}
     else if(k<4.5){if(e>.9)discard;c=vec3(.75,.86,.95)*(.7+.9*abs(sin(vR*40.+gl_FragCoord.x*.05)));}else if(k<5.5){if(r>1.)discard;c=mix(vec3(1.,.80,.55),vec3(.80,1.,.85),step(.5,vR));al=.9*smoothstep(1.,.3,r);}
     else if(k<6.5){if(e>.85)discard;c=mix(vec3(.90,.84,.72),vec3(.62,.44,.32),vR);}else if(k<7.5){if(e>.9)discard;c=vec3(.92,.76,.48);}else{if(e>.85)discard;c=vec3(.95,.42,.30);}
     gl_FragColor=vec4(c*(.18+.82*uL)*(.75+.25*(1.-r)),al*vA);}`});
   B.m=new THREE.Mesh(g,m);B.m.frustumCulled=false;B.m.raycast=()=>{};B.m.renderOrder=3;B.m.userData.noShadow=1;ATL.g.add(B.m);}
  const n=o.n||1,sp=o.sp??.1,E=Math.random;for(let k=0;k<n;k++){const i=B.i=(B.i+1)%SEA_BITS;B.n=Math.min(SEA_BITS,B.n+1);const w=o.w||0;B.P.setXYZW(i,p.x+(E()-.5)*w,p.y+(E()-.5)*w,p.z+(E()-.5)*w,(o.s||.012)*(.6+.8*E()));B.V.setXYZW(i,(v?v.x:0)+(E()-.5)*2*sp,(v?v.y:0)+(E()-.5)*2*sp,(v?v.z:0)+(E()-.5)*2*sp,FSH_T.value+(o.at||0));B.K.setXYZW(i,kind,(o.l||2.4)*(.7+.6*E()),o.up??(kind===3?.32:kind===1?-.012:kind===5?0:-.10),E());}
  B.d=1;SLV.last=FSH.t;}
/* ---- props ---- small models, built once each: a list of rings along a line (loft), or a sheet */
function seaPropGeo(id){const P=[],C=[],I=[],c0=new THREE.Color(),sin=Math.sin,cos=Math.cos,PI=Math.PI;const pt=(x,y,z,c,m=1)=>{P.push(x,y,z);c0.set(c).multiplyScalar(m);C.push(c0.r,c0.g,c0.b);return P.length/3-1;};
  /* rings: [x,y,z, r (or [rx,ry]), colour, dark], the line runs in the y-z plane */const loft=(R_,seg=8)=>{let L=null;R_.forEach((q,j)=>{const a=R_[Math.max(0,j-1)],b=R_[Math.min(R_.length-1,j+1)],ty=b[1]-a[1],tz=b[2]-a[2],l=Math.hypot(ty,tz)||1,ny=tz/l,nz=-ty/l,rx=Array.isArray(q[3])?q[3][0]:q[3],ry=Array.isArray(q[3])?q[3][1]:q[3],row=[];for(let k=0;k<seg;k++){const t=k/seg*2*PI;row.push(pt(q[0]+cos(t)*rx,q[1]+sin(t)*ry*ny,q[2]+sin(t)*ry*nz,q[4],(q[5]??1)*(.72+.28*(.5+.5*sin(t)))));}if(L)for(let k=0;k<seg;k++){const k2=(k+1)%seg;I.push(L[k],row[k],row[k2],L[k],row[k2],L[k2]);}L=row;});};
  const blade=(x,z,a,h,w,b,c1,c2,n=5)=>{let L=null;for(let i=0;i<=n;i++){const t=i/n,ww=w*(1-t*t)*(.5+.5*Math.min(1,t*4))+.0005,y=h*t*(1-.15*b*t),o=b*h*t*t,cx=x+cos(a)*o,cz=z+sin(a)*o,A=pt(cx-sin(a)*ww,y,cz+cos(a)*ww,t<.5?c1:c2,.7+.5*t),B=pt(cx+sin(a)*ww,y,cz-cos(a)*ww,t<.5?c1:c2,.6+.5*t);if(L)I.push(L[0],L[1],B,L[0],B,A);L=[A,B];}};
  if(id==='shrimp'){/* 1 long, head to +z */const R_=[];for(let j=0;j<=14;j++){const t=j/14,a=-1.9*t*t,y=.16*sin(PI*Math.min(1,t*1.15))-(t>.8?(t-.8)*.9:0),r=.105*Math.pow(sin(PI*(.10+.80*(1-t*.85))),.7)*(1-.45*t);R_.push([0,y,.42-t*.86,[r*.8,r*(j%2?1:1.10)],j%2?'#f58a5c':'#ffd2b0',1]);}R_.unshift([0,.02,.52,.012,'#ff9a70']);loft(R_,9);
   for(const s of[-1,1]){loft([[s*.03,.05,.44,.010,'#ff7a50'],[s*.09,.20,.60,.007,'#ff7a50'],[s*.16,.22,.86,.003,'#ffb090']],4);pt(0,0,0,'#000');loft([[s*.055,.075,.40,.004,'#201010'],[s*.062,.078,.415,.026,'#201010'],[s*.062,.078,.445,.004,'#404040']],6);for(let k=0;k<5;k++)loft([[s*.04,.0,.26-k*.09,.012,'#ff9a70'],[s*.10,-.10,.29-k*.09,.008,'#ffb890'],[s*.11,-.17,.24-k*.09,.003,'#ffd0b0']],4);}blade(0,-.44,-PI/2,.14,.06,1.2,'#ff8a5c','#ff6a48',3);}
  else if(id==='shell'){/* one half of a cockle: the hinge at the origin, opening to +z, bulging to +y, 1 wide */const n=9,m=26,G=[];for(let i=0;i<=n;i++){const t=i/n,row=[];for(let k=0;k<=m;k++){const a=(k/m-.5)*2.75,rb=.5+.5*cos(k/m*PI*2*11),r=(.52+.03*rb)*sin(PI/2*t),y=.27*cos(PI/2*t)*(1+.09*rb)*(1-Math.pow(1-t,5)*.75);const bn=.5+.5*sin(t*15);row.push(pt(sin(a)*r*.98,y,.5*(1-cos(a))*0+cos(a)*r*.94+.02,bn>.55?'#c98a5a':'#f3e2c4',(.72+.34*rb)*(t<.1?.8:1)));}G.push(row);}for(let i=0;i<n;i++)for(let k=0;k<m;k++)I.push(G[i][k],G[i+1][k],G[i+1][k+1],G[i][k],G[i+1][k+1],G[i][k+1]);
   /* its rim is thick and white inside */for(let k=0;k<m;k++){const a=G[n][k],b=G[n][k+1],f=j=>pt(P[j*3]*.88,P[j*3+1]+.005,P[j*3+2]*.88,'#fff6ea');const c=f(a),d=f(b);I.push(a,c,d,a,d,b);}}
  else if(id==='meat'){loft([[0,-.10,.05,.01,'#ffb8a0'],[0,-.06,.05,[.22,.2],'#ffb8a0'],[0,.0,.05,[.34,.30],'#ffcdb4'],[0,.07,.05,[.27,.24],'#ff9f8a'],[0,.11,.05,.02,'#ff9f8a']].map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]]),12);}
  else if(id==='tuft'){for(let i=0;i<22;i++){const a=i*2.4,q=.30*Math.sqrt(i/22);blade(cos(a)*q,sin(a)*q,a+.4*sin(i*7),.75+.4*(i*37%10)/10,.045,.5+.3*sin(i*5),i%3?'#2f5a1c':'#3a6a22',i%3?'#7fae3a':'#a4c552',4);}}
  else if(id==='blade'){for(let i=0;i<5;i++)blade((i-2)*.05,.02*sin(i*4),i*1.3,.8+.3*(i%3)/2,.036,.35,'#2a5a20','#86c04e',6);}
  else if(id==='chunk'){const g=new THREE.IcosahedronGeometry(.5,2),A=g.attributes.position;const w=new Map();for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),k=1+.16*sin(x*11+z*7)+.12*sin(y*13+x*5),h=sin(x*23)*sin(y*19+z*17),key=x.toFixed(3)+y.toFixed(3)+z.toFixed(3);let j=w.get(key);if(j==null)w.set(key,j=pt(x*k,y*k*.85,z*k,'#ffffff',.80+.2*h));I.push(j);}}
  else if(id==='scar'){/* a bite in a coral: two rows of white scratches, y is out of the coral */for(const s of[-1,1])for(let k=0;k<5;k++){const x=(k-2)*.16,z=s*.17+.06*cos(k-2),a=pt(x-.06,.0,z-.13,'#fff8ea'),b=pt(x+.06,.0,z-.13,'#fff8ea'),c=pt(x+.05,-.02,z+.13,'#ffffff'),d=pt(x-.05,-.02,z+.13,'#ffffff');I.push(a,d,c,a,c,b);}}
  else if(id==='snail'){/* a top shell, tip to +y */const R_=[];for(let j=0;j<=26;j++){const t=j/26,w=.5+.5*Math.abs(sin(t*PI*5));R_.push([0,0,0,0]);R_[j]=[t,w];}const n=14;let L=null;for(const[t,w]of R_){const row=[],r=(.46*(1-t)+.012)*(.86+.16*w);for(let k=0;k<n;k++){const a=k/n*2*PI;row.push(pt(cos(a)*r,-.30+t*.95,sin(a)*r,(k+Math.round(t*20))%5<2?'#8a4a34':'#f0d8b4',.62+.42*w));}if(L)for(let k=0;k<n;k++){const k2=(k+1)%n;I.push(L[k],row[k],row[k2],L[k],row[k2],L[k2]);}L=row;}}
  else if(id==='eggs'){for(let i=0;i<46;i++){const a=i*2.4,q=.46*Math.sqrt(i/46),x=cos(a)*q,z=sin(a)*q;loft([[x,.0,z,.012,'#ff8a2a'],[x,.05,z,.030,'#ffa040'],[x,.12,z,.032,'#ffb860'],[x,.155,z,.006,'#4a2a20']].map(r=>[r[0],r[1],r[2]+r[1]*.0001,r[3],r[4]]),5);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
const SEA_PCAP={shrimp:24,shell:24,meat:10,tuft:60,blade:20,chunk:30,scar:60,snail:20,eggs:10,bubble:16,ring:8};
/* put one where and how: p in the world, f its z, u its y, s its size, c a colour (white: as it is) */
function seaProp(id,p,f,u,s,c){const P=SLV.pr||(SLV.pr={});let q=P[id];if(!q){const see=id==='bubble'||id==='ring';let g,m;if(see){g=id==='ring'?new THREE.TorusGeometry(.5,.055,8,40):new THREE.SphereGeometry(.5,28,18);m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:FSH_T,uL:{value:1}},vertexShader:'uniform float uT;varying vec3 vN,vV;varying float vY;void main(){vec3 p=position*(1.+.018*sin(uT*2.3+position.y*9.)+.014*sin(uT*3.1+position.x*11.));vec4 v=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vV=normalize(-v.xyz);vY=position.y;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float uL;varying vec3 vN,vV;varying float vY;void main(){vec3 n=normalize(vN);float f=1.-abs(dot(n,vV)),h=pow(max(0.,dot(reflect(-vV,n),normalize(vec3(.3,.9,.4)))),40.);vec3 c=mix(vec3(.62,.86,.92),vec3(.95,1.,1.),f);gl_FragColor=vec4(c*(.25+.75*uL),.05+.50*f*f*f+.7*h);}'});}
   else{g=seaPropGeo(id);m=SLV.pm||(SLV.pm=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.62,side:THREE.DoubleSide}));m.envMapIntensity=.6;m.userData.envSet=1;}
   const n=SEA_PCAP[id]||16,im=new THREE.InstancedMesh(g,m,n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(!see){im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);im.castShadow=false;im.receiveShadow=true;}else{im.renderOrder=3;im.userData.noShadow=1;}im.count=0;im.visible=false;im.frustumCulled=false;im.raycast=()=>{};im.userData.lsw=LIT.sw;ATL.g.add(im);q=P[id]={im,n:0,cap:n};}
  if(q.n>=q.cap)return;const i=q.n++,e=q.im.instanceMatrix.array,o=i*16,x=_lU.crossVectors(u,f).normalize(),X=x.x,Y=x.y,Z=x.z,z=_lF.crossVectors(x,u);e[o]=X*s;e[o+1]=Y*s;e[o+2]=Z*s;e[o+3]=0;e[o+4]=u.x*s;e[o+5]=u.y*s;e[o+6]=u.z*s;e[o+7]=0;e[o+8]=z.x*s;e[o+9]=z.y*s;e[o+10]=z.z*s;e[o+11]=0;e[o+12]=p.x;e[o+13]=p.y;e[o+14]=p.z;e[o+15]=1;
  if(q.im.instanceColor){const A=q.im.instanceColor.array;if(c){_lpc.set(c);A[i*3]=_lpc.r;A[i*3+1]=_lpc.g;A[i*3+2]=_lpc.b;}else A[i*3]=A[i*3+1]=A[i*3+2]=1;}}
const _lpc=new THREE.Color();
/* ---- what grows near ---- ids: names of species (13m4). Gives a list, nearest first */
function seaPlants(p,r,ids,max=12){const F=ATLF,L=[];if(!F.sp.length)return L;const on=SLV.sx||(SLV.sx={});const key=ids.join();let set=on[key];if(!set)set=on[key]=new Set(ids.map(n=>F.sp.findIndex(s=>s.id===n)));const x0=Math.floor((p.x-r)/12),x1=Math.floor((p.x+r)/12),y0=Math.floor((p.y-r)/12),y1=Math.floor((p.y+r)/12),z0=Math.floor((p.z-r)/12),z1=Math.floor((p.z+r)/12);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const C=F.cells.get(x+'|'+y+'|'+z);if(!C)continue;for(const b of C)if(set.has(b.s)){const d=b.p.distanceToSquared(p);if(d<r*r)L.push([d,b]);}}L.sort((a,b)=>a[0]-b[0]);if(L.length>max)L.length=max;return L.map(q=>q[1]);}
/* a point on a plant's surface (A) and the way out of it there (N); the shapes of 13m4 at size 1. side: that way round it, if given */
const SEA_GRIP={brain:[.47,.36],barrel:[.50,.62],tubes:[.24,.55],fan:[.10,.55],stag:[.26,.42],table:[.62,.42],lettuce:[.40,.36],anem:[.20,.24],urchin:[.12,.12],sgrass:[.12,.35],ribbon:[.08,.5],kelp:[.10,2.5],star:[.05,.06]};
function seaGrip(b,A,N,side){const id=ATLF.sp[b.s].id,g=SEA_GRIP[id]||[.3,.3];seaLevel(b.u,_l6,_l7);let a=Math.random()*6.283;if(side){a=Math.atan2(side.dot(_l7),side.dot(_l6))+(Math.random()-.5)*1.3;}const c=Math.cos(a),s=Math.sin(a);
  if(id==='brain'){const e=.12+Math.random()*.85,q=Math.cos(e),y=Math.sin(e);A.copy(b.p).addScaledVector(_l6,c*q*g[0]*b.sc).addScaledVector(_l7,s*q*g[0]*b.sc).addScaledVector(b.u,y*g[1]*b.sc);N.set(0,0,0).addScaledVector(_l6,c*q/g[0]).addScaledVector(_l7,s*q/g[0]).addScaledVector(b.u,y/g[1]).normalize();}
  else if(id==='table'){const r=Math.sqrt(Math.random())*g[0]*b.sc;A.copy(b.p).addScaledVector(_l6,c*r).addScaledVector(_l7,s*r).addScaledVector(b.u,(.34+.09*Math.random())*b.sc);N.copy(b.u).addScaledVector(_l6,c*.35).addScaledVector(_l7,s*.35).normalize();}
  else{const h=g[1]*(.45+.65*Math.random());A.copy(b.p).addScaledVector(_l6,c*g[0]*b.sc).addScaledVector(_l7,s*g[0]*b.sc).addScaledVector(b.u,h*b.sc);N.copy(_l6).multiplyScalar(c).addScaledVector(_l7,s).addScaledVector(b.u,.35).normalize();}return A;}
/* weed that grows where fish graze: shorter with every bite, back after some minutes. And the marks of teeth in a coral, paler and paler */
function seaTuft(A,N){let b=null,bd=.07;for(const q of SLV.tuft){const d=q.p.distanceTo(A);if(d<bd){bd=d;b=q;}}if(b)return b;if(SLV.tuft.length>=54)SLV.tuft.shift();b={p:A.clone(),u:N.clone(),k:.05,s:.075+.05*Math.random(),f:seaLevel(N,new V3(),_l7).clone(),t:0};SLV.tuft.push(b);return b;}
function seaScar(A,N,s){if(SLV.scar.length>=56)SLV.scar.shift();const f=seaLevel(N,new V3(),_l7).clone();SLV.scar.push({p:A.clone().addScaledVector(N,.006),u:N.clone(),f:f.applyAxisAngle(N,Math.random()*3),s,t:FSH.t});}
/* ---- you, as they see you ---- */
function seaYou(T,dt){const Y=SLV.y,v=FSH.pv||0;Y.on=true;Y.p.set(T[0],T[1],T[2]);if(fp)Y.f.copy(fp.f);Y.v=v;Y.still=v<.35?Y.still+dt:Math.max(0,Y.still-dt*4);if(fp&&fp.cr>.4)Y.still=Math.max(Y.still,1.5);const bad=FSH.t-Y.bad<20;if(v>4||bad)Y.know=Math.max(0,Y.know-dt*(bad?.10:.02));
  const want=bad?0:Math.min(1,Y.still/2.5)*(.55+.45*Y.know)+(v<1.3?.35*Y.know:0);Y.calm=slvE(Y.calm,Math.min(1,want),want>Y.calm?.9:5,dt);T[3]*=1-.62*Y.calm;T[4]*=1-.80*Y.calm;return T;}
/* a blow, a shot, a tool near p: everything within reach jumps, and they don't trust you for a while */
function seaBang(p,r=7){if(!ATL.on)return;SLV.y.bad=FSH.t;SLV.y.know*=.6;fshScare(p,r,1.2);}
/* a place on a fish's way that's inside you: pushed out of your body, more ahead of you than behind, so a shoal opens like a curtain and closes again */
function seaRound(x,y,z,L,jb){const Y=SLV.y;if(!Y.on)return false;const r=.46+L*(L>.5?.22:.5)+(jb&&jb.o==='you'?-.12:0),ux=Y.p.x,uy=Y.p.y,uz=Y.p.z;let dx=x-ux,dy=y-uy,dz=z-uz;const l=Math.sqrt(ux*ux+uy*uy+uz*uz),h=(dx*ux+dy*uy+dz*uz)/l,k=Math.max(-.55,Math.min(.55,h))/l;dx-=ux*k;dy-=uy*k;dz-=uz*k;const q=Math.sqrt(dx*dx+dy*dy+dz*dz);if(q>=r||q<1e-5)return false;const w=(r-q)*.6/q;SEAU[0]=dx*w;SEAU[1]=dy*w;SEAU[2]=dz*w;return true;}
/* ---- jobs ---- */
const slvJ=(S,i)=>{const A=S.J||(S.J=new Array(S.n));return A[i]||(A[i]={on:false,T:new V3(),F:new V3(),U:new V3(),A:new V3(),N:new V3(),B:new V3(),C:new V3()});};
function seaStart(S,i,h,o){const H=SEAH[h];if(!H||S.dead[i])return false;let J=slvJ(S,i);if(J.on)return false;const K=S.k||(S.k=fshKind(S.kind)),big=S.L[i]>.6;
  J.on=false;J.h=h;J.ph=0;J.k=0;J.t0=FSH.t;J.t1=FSH.t+30;J.sp=K.v0*1.5;J.g=2.2;J.ag=big?2.4:5;J.fw=0;J.ft=big?2.4:6;J.mxp=.8;J.am=1;J.mo=0;J.po=0;J.ro=0;J.uw=0;J.brave=0;J.touch=false;J.air=false;J.pf=0;J.draw=null;J.o=null;J.oi=0;J.n=0;J.pr=null;J.b=null;J.w=0;const j=i*3;J.T.set(S.P[j],S.P[j+1],S.P[j+2]);J.F.set(S.F[j],S.F[j+1],S.F[j+2]);if(o)Object.assign(J,o);
  if(H.go&&H.go(S,i,J,FSH.t)===false)return false;J.on=true;S.nj=(S.nj||0)+1;return true;}
function seaStop(S,i,J){if(!J.on)return;J.on=false;S.nj--;const H=SEAH[J.h];if(H.end)H.end(S,i,J);S.wJ=S.wJ||new Float32Array(S.n);S.wJ[i]=FSH.t+1+3*Math.random();}
function seaJob(S,i,J,dt,t){J.k+=dt;const fe=S.fe[i];if(fe>.36+J.brave*.6||t>J.t1||SEAH[J.h].do(S,i,J,dt,t)===false){const f=fe>.36+J.brave*.6;seaStop(S,i,J);if(f&&SEAH[J.h].fled)SEAH[J.h].fled(S,i,J,t);return false;}return true;}
const slvP=(S,i,v)=>v.set(S.P[i*3],S.P[i*3+1],S.P[i*3+2]),slvF=(S,i,v)=>v.set(S.F[i*3],S.F[i*3+1],S.F[i*3+2]);
/* the mouth of fish i: half its length ahead of its middle */
const seaMouth=(S,i,v)=>v.set(S.P[i*3]+S.F[i*3]*S.L[i]*.5,S.P[i*3+1]+S.F[i*3+1]*S.L[i]*.5,S.P[i*3+2]+S.F[i*3+2]*S.L[i]*.5);
/* a bite as a curve: x 0..1 of it → how open; and the chewing after it */
const seaBite=x=>x<.38?slvS(0,.38,x):x<.58?1-slvS(.44,.58,x):0,seaChew=(k,f=9)=>Math.max(0,Math.sin(k*f))*.28*Math.max(0,1-k*.35);
const slvNear=p=>p.distanceTo(camera.position);
/* a sound of theirs: quiet, only close by, never two at once */
function seaSay(name,p,far=9,gap=.35){const t=FSH.t;if(t<(SLV.sayT||0)&&t>(SLV.sayT||0)-9)return;const d=slvNear(p);if(d>far)return;SLV.sayT=t+gap;cue(name,{g:Math.pow(1-d/far,1.4),rate:.9+.2*Math.random()});}
cues({/*cues*/
seaNip:'pop-small-in .16 r1.5 ~.15',                            /* a small mouth */
seaScrape:'writing-chalk-tick .30 r1.3 ~.12 + kn-impact-mining-001|kn-impact-mining-002 .05 r1.9 @.02',   /* a parrotfish's beak on coral */
seaCrack:'ck-crack .30 r1.2 ~.1',                               /* a shell between teeth */
seaGulp:'lum-gulp .30 r.9 ~.1',                                 /* a big mouth, all at once */
seaSnap:'gd-chomp .30 r1.1 ~.08',
seaBub:'pop-small-bubble .22 r1.2 ~.2 + pop-small-bubble .14 r1.6 ~.2 @.12',
seaBreath:'atl-breath-1|atl-breath-2|atl-breath-3 .10 r2.1 ~.08',  /* a turtle at the surface */
seaPuff:'foley-fabric-touch .20 r.8 ~.1'/* sand */
/*cues*/});
/* ---- three times a second: who starts what ---- */
function seaMind(S,t){const C=SLV.K[S.kind];if(!C||!S.on)return;const N=SLV.n>.6,L=N&&C.night||C.day,max=Math.max(1,Math.ceil(S.n*(N&&C.night?1:C.max||.3)));if(C.mind)C.mind(S,t);if((S.nj||0)>=max)return;const m=S.n>30?3:1;for(let q=0;q<m;q++){const i=Math.floor(Math.random()*S.n);if(S.dead[i]||S.J&&S.J[i]&&S.J[i].on||S.wJ&&t<S.wJ[i]||S.fe[i]>.15)continue;_l1.set(S.P[i*3],S.P[i*3+1],S.P[i*3+2]);if(slvNear(_l1)>26)continue;
   let w=0;for(const h of L)w+=typeof h[1]==='function'?(h.w=h[1](S,i,t)):(h.w=h[1]);const idle=N?0:C.idle??1.2;let x=Math.random()*(w+idle);for(const h of L){x-=h.w;if(x<0){seaStart(S,i,h[0],h[2]);break;}}}}
/* ---- every frame, round the shoals' own tick ---- */
{const t0=fshTick;fshTick=function(dt,t){if(!FSH.ready||SLV.off)return t0(dt,t);SLV.t=t;SLV.y.on=false;const c=camera.position,h=typeof sunDir!=='undefined'?(c.x*sunDir.x+c.y*sunDir.y+c.z*sunDir.z)/(c.length()||1):1;SLV.n=1-slvS(-.10,.14,h);
   const near=SLV.y.p;let k=0;for(const S of FSH.sc){S.byU=S.on&&(S.at||S.c).distanceToSquared(near)<(S.rad+4)*(S.rad+4)||S.nj>0;if(S.on&&t>(S.mt||0)){S.mt=t+.28+.14*Math.random();if((S.at||S.c).distanceToSquared(c)<900+S.rad*S.rad)seaMind(S,t);}}
   for(const f of SLV.pre||[])f(dt,t);t0(dt,t);if(!FSH.g.visible)return;for(const f of SLV.post||[])f(dt,t);seaSend(dt,t);};}
function seaSend(dt,t){const c=camera.position;for(const q of SLV.tuft){q.k=Math.min(1,q.k+(q.t?dt/240:dt*1.5));if(q.k>.05&&q.p.distanceToSquared(c)<500){const s=q.s*(.35+.65*q.k);seaProp('tuft',q.p,q.f,q.u,s);}}
  for(let i=SLV.scar.length-1;i>=0;i--){const q=SLV.scar[i],a=(t-q.t)/150;if(a>1||a<0){SLV.scar.splice(i,1);continue;}if(q.p.distanceToSquared(c)<400)seaProp('scar',q.p,q.f,q.u,q.s*(1-a*a));}
  const L=.12+.88*LIT.dayK,P=SLV.pr;if(P)for(const id in P){const q=P[id];if(q.n||q.im.count){q.im.count=q.n;q.im.visible=q.n>0;if(q.n){q.im.instanceMatrix.clearUpdateRanges();q.im.instanceMatrix.addUpdateRange(0,q.n*16);q.im.instanceMatrix.needsUpdate=true;if(q.im.instanceColor)q.im.instanceColor.needsUpdate=true;if(q.im.material.uniforms)q.im.material.uniforms.uL.value=L;}}q.n=0;}
  const B=SLV.bit;if(B){B.m.visible=t-SLV.last<9;B.m.material.uniforms.uL.value=L;if(B.d){B.d=0;B.P.needsUpdate=B.V.needsUpdate=B.K.needsUpdate=true;}}}
