/* ---------- plants you can buy: the kit (house plants 13zx-plants2..., garden plants 13zx-plants5...) ----------
   A plant is a styled thing (12w8b): its pot, support or stand is drawn with the styles' kit; what grows is one shape of its own in three details (NAT.thing), drawn with class Flora (13zx-nature): one draw, one more for the ink near by.
     PLN.add(room, id, name, price, {styles:[{id,name, pot:{r,h,sh}, grow:(F,r,L)=>{}, y: where it grows from, build(K,L,rec): more to it, ...}], fins, w: 'in'|'ever'|'deci'|'gold' (turns but keeps its leaves), wall, ceil, ...})
   grow draws the plant from (0,0,0) up; F.q 0 near, 1 across the room, 2 far (few big leaves then). Colours only here, never in a build.
   Rows everybody knows: p the pot's shape (PLN.POTS), a what it's of, l the leaves (PLN.LV), c the blossom (PLN.BL).
   The material (PLN.mats): veins like the wild plants, light that shines through a leaf from behind, a gloss on waxy ones; w: 'in' hardly moves, 'ever' stands in the wind and stays green, 'deci' has a year: every leaf falls by itself (Flora.fall),
   turns first, and blossoms come and go. Corners of kind 4 = blossom of a tree (its spring), 2 = a flower (till autumn), 5 = a waxy leaf.
   Leaves give way when you walk past and swing back (PLN.sp follows you like a spring). Right click on one with a pot: he waters it (plnWater). Leaves (userData.soft) take no floor and stop nobody: only the pot does.
   Being near a few plants is cosy: plnCosy. */
var PLN={top:new Set(),types:new Set(),sp:new THREE.Vector3(1e4,0,0),sv:new THREE.Vector3(),U:null,wob:[]};
{const{Flora,petals,HEAD,PROF,dirOf,faceOf,roundOf,FV,FC,stalk}=NAT,{ell,rr,ball}=SHP;
/* ---------------- the material ---------------- */
const GL=`attribute vec4 aL;uniform float uCT,uWk;uniform vec3 uCF;uniform vec4 uWob,uSn;vec3 plP(vec3 p,float a){vec3 W=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 X=modelMatrix[0].xyz,Y=modelMatrix[1].xyz,Z=modelMatrix[2].xyz;float S=length(Y);vec3 N=Y/S,ax=abs(N.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),e1=normalize(cross(ax,N)),e2=cross(N,e1);
 float sd=fract(dot(W,vec3(1.7,2.3,1.1))),g=(sin(dot(W,vec3(.31,.23,.27))+uCT*1.1)*.6+sin(dot(W,vec3(.9,.4,-.7))+uCT*2.3)*.25+sin(uCT*5.+sd*9.+dot(p,vec3(7.,3.,5.)))*.12)*uWk,b=a*.5,h=abs(p.y);
 vec3 w=(e1*g+e2*g*.6)*b,q=(modelMatrix*vec4(p,1.)).xyz,df=q-uCF;float up=dot(df,N);df-=N*up;float fd=length(df),pr=smoothstep(.75,.18,fd)*clamp(a*9.,0.,1.)*smoothstep(-.5,.0,up)*smoothstep(2.2,1.6,up);w+=df/max(fd,.05)*pr*min(h*S+.08,.5)*.60;
 w+=N*sin(uCT*5.3+dot(p,vec3(23.,17.,31.)))*.02*b*uWk;if(uWob.w>0.){float k=smoothstep(.9,.3,length(q-uWob.xyz))*uWob.w;w+=(e1*sin(uCT*19.+p.y*4.)+e2*cos(uCT*16.+p.y*5.))*k*min(a*3.,.05);}
 vec3 l=vec3(dot(w,X),dot(w,Y),dot(w,Z))/(S*S);p+=l;p.y-=dot(l.xz,l.xz)/(2.*h+.25)*sign(p.y+.001);return p;}
/* is this corner's leaf or flower there today? uSn: flowers, blossom of trees, how many leaves have fallen */
bool plGone(){float k=aL.z,id=aL.w*.01,ph=fract(sin(dot(floor(modelMatrix[3].xyz*7.),vec3(12.99,78.23,37.72)))*43758.55);if(k>1.5&&k<2.5)return ph>uSn.x-.002;if((k>3.5&&k<4.5)||k>7.5)return id>uSn.y-.002;return id>0.&&id<=uSn.z*1.02;}
`,GONE='if(plGone())gl_Position=vec4(0.,0.,-2.,1.);';
const LEAF=`{float k=max(max(diffuseColor.r,diffuseColor.b),.001);float gr=smoothstep(.0,.16,(diffuseColor.g-max(diffuseColor.r*.94,diffuseColor.b))/max(diffuseColor.g,.001))*step(.5,vL.w);float g=clamp(uSn.w*1.35-fract(vL.w*.37)*.35,0.,1.)*gr;float l=dot(diffuseColor.rgb,vec3(.27,.66,.07));vec3 h=fract(vL.w*.173)<.45?vec3(1.75,.95,.16):fract(vL.w*.173)<.8?vec3(1.85,.62,.13):vec3(1.55,.32,.14);diffuseColor.rgb=mix(diffuseColor.rgb,l*h*1.15,g);}`;
PLN.mats=w=>{const D=PLN.M||(PLN.M={});if(D[w])return D[w];const C=cropInit(),gm=C.grad,SN=PLN.sn||(PLN.sn={in:new THREE.Vector4(1,1,0,0),ever:new THREE.Vector4(1,1,0,0),deci:new THREE.Vector4(1,1,0,0),gold:new THREE.Vector4(1,1,0,0)});
  PLN.uW=PLN.uW||{value:new THREE.Vector4(0,0,0,0)};const U={uCT:C.uT,uWk:w==='in'?{value:.10}:WU.uWd,uCF:{value:PLN.sp},uWob:PLN.uW,uSn:{value:SN[w]}};
  const toon=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});toon.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec4 vL;\n'+GL+'void main() {').replace('#include <begin_vertex>','vL=vec4(aL.xy*.01,(aL.z>3.5&&aL.z<4.5)||aL.z>7.5?2.:aL.z>6.5?1.:aL.z,aL.w);vec3 transformed=plP(position,color.a);').replace('#include <project_vertex>','#include <project_vertex>\n'+GONE);
    sh.fragmentShader='varying vec4 vL;uniform vec4 uSn;\n'+sh.fragmentShader.replace('#include <color_fragment>',NAT.FL_COL.replace('k=vL.z','k=vL.z>4.5?1.:vL.z')+(w==='deci'||w==='gold'?LEAF:''))
      /* light from behind comes through a leaf or petal */.replace('#include <lights_toon_pars_fragment>',THREE.ShaderChunk.lights_toon_pars_fragment.replace('vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;','float plB=vL.z>.5?max(0.,-dot(geometryNormal,directLight.direction)):0.;vec3 irradiance=(getGradientIrradiance(geometryNormal,directLight.direction)+plB*vec3(.34,.40,.10)*(vL.z<2.5&&vL.z>1.5?vec3(1.2,.8,3.):vec3(1.)))*directLight.color;'))
      /* waxy ones: a patch of sky on them */.replace('#include <opaque_fragment>','if(vL.z>4.5){vec3 gn=normalize(vNormal);float s=smoothstep(.955,.985,dot(gn,normalize(vec3(-.28,.62,.73))))*(1.-smoothstep(.55,.9,abs(vL.x)));outgoingLight+=s*.30*(dot(outgoingLight,vec3(.33))+.08);}\n#include <opaque_fragment>');};
  toon.customProgramCacheKey=()=>'plant4'+(w==='deci'||w==='gold'?'d':'');if(w==='in')toon.defines={...toon.defines,NOSNOW:''};
  const ink=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:`attribute vec4 color;varying vec3 vC;\n${GL}void main(){vec4 mv=modelViewMatrix*vec4(plP(position,color.a),1.);float w=clamp(-mv.z*.0011,.0012,.008);mv.xyz+=normalize(normalMatrix*normal)*w;mv.z-=w*.5;vC=color.rgb;gl_Position=projectionMatrix*mv;${GONE}if(aL.z>6.5)gl_Position=vec4(0.,0.,-2.,1.);}`,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC*.10+vec3(.006,.005,.004),1.);}'});
  const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});depth.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec4 color;\n'+GL+'void main() {').replace('#include <begin_vertex>','vec3 transformed=plP(position,color.a);').replace('#include <project_vertex>','#include <project_vertex>\n'+GONE);};depth.customProgramCacheKey=()=>'plantD1';
  return D[w]={toon,ink,depth};};
/* ---------------- drawing ---------------- */
const mix=(a,b,k)=>FC(a).clone().lerp(FC(b),k),mul=(a,k)=>FC(a).clone().multiplyScalar(k);
/* leaves: green as it is, or another kind of the same plant. A colour set is [root, tip, edge] */
const LV={own:'Green',dark:'Dark',lime:'Lime',cream:'Cream edges',pink:'Pink edges'};
const tone=(c,l)=>{const[a,b]=c;return l==='dark'?[mul(a,.62),mix(mul(b,.60),'#2a5a4a',.25)]:l==='lime'?[mix(a,'#9ccc34',.45),mix(b,'#d6ee58',.50)]:l==='cream'?[a,b,'#f4eec8']:l==='pink'?[FC('#7a2c4c'),FC('#d8688c'),'#f4a4ba']:[FC(a),FC(b)];};
const YEL=[FC('#b8942c'),FC('#ecd04a'),null];
/* a leaf by its turn and lean */
const lf=(F,p,y,t,len,wid,c,o={})=>F.leaf(p,dirOf(y,t),faceOf(y,t),len,wid,c[0],c[1],c[2]&&F.q<2?{ce:c[2],...o}:o);
/* a new leaf, still rolled up */
const roll=(F,p,D,len,w,c)=>F.lathe(p,D,[[w*.5,0],[w,len*.25],[w*.9,len*.6],[w*.45,len*.88],[w*.05,len]],[c[0],c[1],c[1],mix(c[1],'#d8f080',.5),'#d8f080'],{sg:F.q?4:7});
/* a stem that goes where you say: from p, by turn and lean, bending, len long; its end and way */
const arch=(F,p,y,t,len,w,c0,c1,bend=.4,n)=>{n=F.q===0?n||6:F.q===1?4:2;const P=[p.clone()],q=p.clone();for(let j=1;j<=n;j++){const k=(j-.5)/n;q.addScaledVector(dirOf(y,t+bend*k*k*1.33),len/n);P.push(q.clone());}const e=F.stem(P,w,w*.62,c0,c1);e.t=t+bend;e.P=P;return e;};
/* a frond: a rib with leaflets both sides. o: n leaflets a side, ll their length, lw width, droop, v their angle to the rib */
const frond=(F,p,y,t0,L,c,o={})=>{const N=o.N||9,P=[p.clone()],q=p.clone(),dr=o.droop??1.2;for(let j=1;j<=N;j++){const k=j/N;q.addScaledVector(dirOf(y,t0+dr*k*k),L/N);P.push(q.clone());}
  if(F.q===2){const m=P[0].clone();/* narrower and darker than it is: it has no gaps */F.leaf(P[0],dirOf(y,t0),faceOf(y,t0),L,(o.ll||.2)*1.0,mul(c[0],.72),mul(c[1],.72),{bend:dr*.9,prof:PROF.long,seg:12,lite:1,kind:o.kd||1});return P[N];}
  F.stem(P.filter((_,i)=>!(i%(F.q?3:1))||i===N),o.w||.007,.0025,o.rc||mix(c[0],'#a8a060',.35),c[1]);const n=F.q?Math.ceil((o.n||18)*.55):o.n||18,s0=o.s0??.18;
  for(let k=0;k<n;k++){const g=s0+(1-s0)*(k+.5)/n,f=g*N,a=Math.min(N-1,f|0),b=P[a].clone().lerp(P[a+1],f-a),T=P[a+1].clone().sub(P[a]).normalize(),tt=t0+dr*g*g,U=faceOf(y,tt),S=FV().crossVectors(T,U).normalize(),l=(o.ll||.2)*Math.pow(Math.sin(Math.PI*Math.min(1,.22+.74*g)),.7),va=o.v??.9;
    for(const s of[-1,1]){const D=T.clone().multiplyScalar(Math.cos(va)).addScaledVector(S,s*Math.sin(va)).addScaledVector(U,o.vee??.18).normalize();F.leaf(b,D,U,l,(o.lw||.03)*(F.q?1.8:1),c[0],c[1],{ce:c[2],prof:o.prof||PROF.long,seg:F.q?2:3,lite:1,bend:o.lb??.5,fold:.35,kind:o.kd||1});}}
  return P[N];};
/* a ribbed body (cacti, pumpkins): rows [radius, height], ribs, how deep; spines on the ribs */
const ribbed=(F,p,A,rows,ribs,dp,c0,c1,o={})=>{const q=F.q,sg=q===2?Math.min(ribs,8):ribs*(q?2:o.sg||4),[X,Z]=roundOf(A),b0=F.n,n=rows.length;c0=FC(c0);c1=FC(c1);const f=a=>q===2?0:Math.pow(.5+.5*Math.cos(a*ribs),.8);
  for(let j=0;j<n;j++){const[R,h]=rows[j],a0=rows[Math.max(0,j-1)],a1=rows[Math.min(n-1,j+1)],tr=a1[0]-a0[0],th=a1[1]-a0[1],l=Math.hypot(tr,th)||1;for(let i=0;i<sg;i++){const a=i/sg*6.28318,k=1-dp*(1-f(a)),e=.02,d1=(1-dp*(1-f(a+e))-k)/e,ca=Math.cos(a),sa=Math.sin(a),r=R*k;let nx=ca*k+sa*d1,nz=sa*k-ca*d1;const m=Math.hypot(nx,nz);nx/=m;nz/=m;const u=th/l,w=-tr/l,cc=mix(c0,c1,(q===2?.6:f(a))*.75+.25*j/n);
      F.v(p.x+(X.x*ca+Z.x*sa)*r+A.x*h,p.y+(X.y*ca+Z.y*sa)*r+A.y*h,p.z+(X.z*ca+Z.z*sa)*r+A.z*h,(X.x*nx+Z.x*nz)*u+A.x*w,(X.y*nx+Z.y*nz)*u+A.y*w,(X.z*nx+Z.z*nz)*u+A.z*w,cc,1);}}
  for(let j=0;j<n-1;j++)for(let i=0;i<sg;i++){const a=b0+j*sg+i,b=b0+j*sg+(i+1)%sg;F.I.push(a,b,a+sg,b,b+sg,a+sg);}
  if(q===2||o.sp===0)return;const step=o.step||.045,L=o.sp||.022;for(let i=0;i<ribs;i++){if(q&&i&1)continue;const a=i/ribs*6.28318,ca=Math.cos(a),sa=Math.sin(a);let y=step*(.4+.5*(i&1)),H=rows[n-1][1];for(;y<H*.985;y+=step*(q?2:1)){let j=1;while(j<n-1&&rows[j][1]<y)j++;const u=(y-rows[j-1][1])/(rows[j][1]-rows[j-1][1]||1),R=rows[j-1][0]+(rows[j][0]-rows[j-1][0])*u;if(R<.008)continue;
      const O=X.clone().multiplyScalar(ca).addScaledVector(Z,sa),P=p.clone().addScaledVector(O,R*.99).addScaledVector(A,y);star(F,P,O,A,L,o.sc||'#f6ecd0',q?2:4);}}};
/* a tuft of spines at P, pointing out along O */
const star=(F,P,O,A,L,c,n=4)=>{const S=FV().crossVectors(O,A).normalize(),cc=FC(c),w=L*.055;for(let i=0;i<n;i++){const a=i/n*6.283+.6,D=O.clone().multiplyScalar(i?.55:1).addScaledVector(S,Math.cos(a)*(i?.8:0)).addScaledVector(A,Math.sin(a)*(i?.8:0)).normalize(),E=FV().crossVectors(D,Math.abs(D.y)<.9?FV(0,1,0):FV(1,0,0)).normalize(),G=FV().crossVectors(D,E),b=F.n,l=L*(i?.8:1.1);
  for(let k=0;k<3;k++){const q=k*2.094,m=E.clone().multiplyScalar(Math.cos(q)).addScaledVector(G,Math.sin(q));F.v(P.x+m.x*w,P.y+m.y*w,P.z+m.z*w,m.x,m.y,m.z,cc,.8);}F.v(P.x+D.x*l,P.y+D.y*l,P.z+D.z*l,D.x,D.y,D.z,cc,1);for(let k=0;k<3;k++)F.I.push(b+k,b+(k+1)%3,b+3);}};
/* a hanging or climbing shoot along points, leaves by turns: f(p, t, side, i) draws one */
const shoot=(F,P,w,c0,c1,n,f)=>{const Q=F.q===2?[P[0],P[P.length>>1],P[P.length-1]]:F.q===1&&P.length>6?P.filter((_,i)=>i%2===0||i===P.length-1):P;F.stem(Q,w,w*.55,c0,c1);n=F.q===2?Math.ceil(n*.35):F.q===1?Math.ceil(n*.7):n;const N=P.length-1;for(let i=0;i<n;i++){const t=(i+.6)/n,g=t*N,a=Math.min(N-1,g|0);f(P[a].clone().lerp(P[a+1],g-a),t,i&1?1:-1,i,P[a+1].clone().sub(P[a]).normalize());}};
/* rolling and turned bark */
const trunk=(F,P,w0,w1,c0='#7a5a3c',c1='#a07c54')=>{F.stem(P,w0,w1,c0,c1);};
Object.assign(PLN,{mix,mul,LV,tone,YEL,lf,roll,arch,frond,ribbed,star,shoot,trunk});
/* ---------------- pots ---------------- */
/* turned shape whose radius may change round it: P [[radius, height]...] from the middle of the foot outside up, over the rim and down inside; f(turn, t up the wall) a factor */
const lat=(P,sg,f)=>{const p=[],uv=[],I=[];let l=0,n=0;const ring=(r,y,u)=>{for(let i=0;i<=sg;i++){const a=i/sg*6.28318,k=f?f(a,y):1;p.push(Math.sin(a)*r*k,y,Math.cos(a)*r*k);uv.push(i/sg*Math.max(.05,P.reduce((s,q)=>Math.max(s,q[0]),0))*6.283,u);}n++;};
  for(let j=0;j<P.length;j++){if(j)l+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);ring(P[j][0],P[j][1],l);if(j&&j<P.length-1){const a=Math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0]),b=Math.atan2(P[j+1][1]-P[j][1],P[j+1][0]-P[j][0]);let d=Math.abs(b-a);if(d>Math.PI)d=6.28318-d;if(d>.62){ring(P[j][0],P[j][1],l);continue;}}if(j<P.length-1){}}
  /* faces between rings, but not between the two of a sharp edge */const at=k=>p[k*(sg+1)*3+1],w=sg+1;for(let j=0;j<n-1;j++){let same=true;for(let i=0;i<w&&same;i+=3){const a=(j*w+i)*3,b=a+w*3;if(Math.abs(p[a]-p[b])+Math.abs(p[a+1]-p[b+1])+Math.abs(p[a+2]-p[b+2])>1e-7)same=false;}if(same)continue;for(let i=0;i<sg;i++){const a=j*w+i,b=a+1;I.push(a,b,a+w,b,b+w,a+w);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();/* the seam */const N=g.attributes.normal;for(let j=0;j<n;j++){const a=j*w,b=a+sg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),q=Math.hypot(x,y,z)||1;N.setXYZ(a,x/q,y/q,z/q);N.setXYZ(b,x/q,y/q,z/q);}return g;};
const POTS={clay:'Flowerpot',cyl:'Straight',ball:'Round',cone:'Tapered',flute:'Fluted',sq:'Square',legs:'On legs',urn:'Urn',wick:'Basket'};
const poly=(n,k=1)=>a=>{const q=6.28318/n,b=((a+q/2)%q)-q/2,c=Math.cos(q/2)/Math.cos(b);return 1-(1-c)*k;};
/* one pot: r its outer radius at the top, h how high; returns how high the soil is and its radius. o.dish 0: no saucer, o.chips: 'bark' | 'peb' | 'moss' | '' on the soil */
const pot=(K,g,sh,r,h,m,o={})=>{const x=o.x||0,y0=o.y||0,z=o.z||0,t=Math.min(.018,r*.12),G=K.grp(g,x,y0,z),sg=o.sg||(r<.09?22:r<.16?30:38);let y=0,ri=r-t,sy=h-Math.max(.012,h*.10);const inn=[[ri,h],[ri-.002,sy-.02]];
  const put=(P,f,q=sg)=>K.put(G,lat(P,q,f),m,0,y,0,{gr:'r'});
  if(sh==='clay'){const d=o.dish===0?0:.012;if(d){K.put(G,lat([[0,0],[r*.80,0],[r*.90,.004],[r*.96,.026],[r*.91,.027],[r*.84,.012],[0,.012]],sg),m,0,0,0,{gr:'r'});y=d;h-=d;sy-=d;}const c=h*.24;put([[0,0],[r*.66,0],[r*.69,.006],[r*.90,h-c],[r*.995,h-c+.002],[r,h-c+.008],[r+.004,h-.010],[r,h-.002],[r-.004,h],[ri,h-.001],[ri-.004,sy-.02]]);}
  else if(sh==='cyl')put([[0,0],[r*.93,0],[r*.97,.006],[r*.98,.012],[r,h-.012],[r,h-.004],[r-.004,h],[ri+.002,h],[ri,h-.006],[ri-.002,sy-.02]]);
  else if(sh==='ball'){const P=[[0,0],[r*.62,0]];for(let i=0;i<=11;i++){const u=i/11,a=-.95+1.75*u;P.push([r*1.12*Math.cos(a),h*(.02+.92*u)]);}const e=P[P.length-1][0];P.push([e+.006,h*.97],[e+.003,h],[e-t*.7,h],[e-t,h*.95],[e-t+.004,sy-.02]);put(P);ri=e-t;}
  else if(sh==='cone')put([[0,0],[r*.50,0],[r*.53,.006],[r*.995,h-.014],[r,h-.004],[r-.005,h],[ri,h],[ri-.006,sy-.02]]);
  else if(sh==='flute'){const n=Math.max(12,Math.round(r*110));put([[0,0],[r*.72,0],[r*.76,.008],[r*.96,h-.030],[r*.98,h-.018],[r,h-.012],[r,h-.003],[r-.004,h],[ri,h],[ri-.004,sy-.02]],(a,yy)=>yy>h-.031||yy<.004?1:1-.035*Math.pow(Math.abs(Math.sin(a*n/2)),.7),n*4);}
  else if(sh==='sq'){const f=a=>{const c=Math.abs(Math.cos(a+.7854)),s=Math.abs(Math.sin(a+.7854));return Math.pow(Math.pow(c,9)+Math.pow(s,9),-1/9)*.90;};put([[0,0],[r*.80,0],[r*.83,.006],[r*.97,h-.030],[r*1.03,h-.028],[r*1.04,h-.004],[r*1.03,h],[ri,h],[ri-.004,sy-.02]],a=>f(a-.7854+.7854),48);ri*=.93;}
  else if(sh==='legs'){const e=h*.34,w=K.b||K.fin('walnut');y=e;const H=h-e;put([[0,0],[r*.90,0],[r*.97,.010],[r,.026],[r,H-.004],[r-.004,H],[ri,H],[ri-.002,sy-e-.02]]);for(let i=0;i<4;i++){const a=i*1.5708+.785,c=Math.cos(a),s=Math.sin(a);K.rod(G,[[c*r*1.10,0,s*r*1.10],[c*r*1.03,e*.6,s*r*1.03],[c*r*1.012,h*.70,s*r*1.012]],u=>Math.max(.006,r*.045)*(.7+.5*u),w,{n:4,s:8});}for(const q of[0,1])K.tube(G,q?[-r*.72,e-.010,-r*.72]:[-r*.72,e-.022,r*.72],q?[r*.72,e-.010,r*.72]:[r*.72,e-.022,-r*.72],Math.max(.005,r*.035),w);}
  else if(sh==='urn')put([[0,0],[r*.62,0],[r*.62,h*.05],[r*.50,h*.07],[r*.34,h*.13],[r*.30,h*.18],[r*.36,h*.22],[r*.62,h*.28],[r*.82,h*.40],[r*.90,h*.55],[r*.86,h*.72],[r*.84,h*.80],[r*.90,h*.86],[r*1.02,h*.92],[r*1.05,h*.97],[r*1.03,h],[ri*.92,h*.985],[ri*.86,sy-.02]]);
  else{/* a basket: rounds of cane, a plaited rim, two ears */const n=Math.max(6,Math.round(h/.024)),P=[[0,0],[r*.76,0]];for(let i=0;i<n;i++){const u=i/n,R=r*(.80+.26*Math.sin(u*2.5)),q=h*.94/n;P.push([R,u*h*.94+q*.12],[R+.006,u*h*.94+q*.5],[R,u*h*.94+q*.88]);}P.push([ri,h*.95],[ri-.004,sy-.02]);put(P,(a,yy)=>1+.018*Math.sin(a*14+(Math.round(yy/(h*.94/n)-.5)&1)*Math.PI),56);K.put(G,new THREE.TorusGeometry(r*.955,Math.max(.007,r*.05),8,36),m,0,h*.955,0,{rx:Math.PI/2,gr:'r'});for(const s of[-1,1])K.rod(G,[[s*r*.93,h*.93,-r*.24],[s*r*1.06,h*1.10,-r*.14],[s*r*1.06,h*1.10,r*.14],[s*r*.93,h*.93,r*.24]],Math.max(.005,r*.036),m,{n:14,s:8});}
  const yy=sy+(sh==='clay'?y:0);if(o.fill!==0){K.put(G,NAT.heap(ri*2.0,ri*2.0,(a,b,e)=>yy-.010+Math.min(.022,r*.10)*(1-e*e)+NAT.clod(a+x*7,b+z*3,Math.min(.010,r*.06)),{round:1,nx:r<.1?8:12,nz:r<.1?8:12}),K.fin('soil'),0,0,0,{gr:'h'});chips(K,G,o.chips??(r>.12?'bark':'peb'),ri,yy,o.n);}
  return{y:y0+yy+Math.min(.012,r*.09),r:ri,G};};
/* what lies on the soil: bark or pebbles (small, only near) */
const chips=(K,g,k,r,y,n)=>{if(!k)return;n=n??Math.round(6+r*46);const f=K.grp(K.fine,0,0,0),q=new THREE.Vector3();g.updateMatrixWorld(true);q.setFromMatrixPosition(g.matrixWorld);f.position.copy(q);const M=k==='bark'?['doak','walnut','cocoa']:k==='moss'?['plmoss']:['stlim','grgry','stsan'];for(let i=0;i<n;i++){const a=i*2.4+K.rnd()*.5,e=.25+.70*Math.sqrt((i+.5)/n),x=Math.cos(a)*r*e*.95,z=Math.sin(a)*r*e*.95,Y=y+.002+Math.min(.022,r*.1)*(1-e*e),s=.6+.7*K.rnd(),m=K.fin(M[i%M.length]);
   if(k==='bark')K.box(f,.026*s,.007,.015*s,m,x,Y+.002,z,{b:.002,rx:(K.rnd()-.5)*.5,ry:K.rnd()*3,rz:(K.rnd()-.5)*.5});else K.put(f,ball(.0085*s,7,5),m,x,Y,z);}};
/* a name on a stick */
const tag=(K,x,y,z,ry=.3)=>{K.box(K.fine,.007,.10,.002,K.fin('birch'),x,y+.03,z,{ry,rz:.08,b:.0006});K.box(K.fine,.036,.020,.003,K.fin('birch'),x-.004,y+.082,z,{ry,rz:.08,b:.001});for(let i=0;i<2;i++)K.box(K.fine,.022-.006*i,.0016,.001,K.fin('ebon'),x-.004+Math.sin(ry)*.0022,y+.086-.007*i,z+Math.cos(ry)*.0022,{ry,rz:.08,b:.0002});};
/* a little watering can somebody forgot */
const can=(K,x,y,z,ry=0,s=1,m)=>{const g=K.grp(K.F,x,y,z,0,ry,0);g.scale.setScalar(s);m=m||K.fin('engrn');K.put(g,lat([[0,0],[.062,0],[.066,.004],[.066,.010],[.063,.014],[.055,.105],[.057,.110],[.054,.112],[.050,.106],[.055,.03],[0,.03]],26),m,0,0,0,{gr:'r'});K.rod(g,[[.058,.030,0],[.095,.060,0],[.130,.125,0]],u=>.013-.005*u,m,{n:8});K.put(g,lat([[0,.0],[.007,0],[.022,.026],[.023,.030],[0,.032]],16),m,.128,.120,0,{rz:-.62,gr:'r'});K.rod(g,[[-.052,.095,0],[-.075,.150,0],[-.02,.185,0],[.045,.150,0],[.054,.102,0]],.0055,m,{n:20});return g;};
finAdd('plmoss','Moss','s',0x6f9a3a,{r:1,tx:[.30,(x,w,r,f)=>{const F=FTX.FB(r,8,4),W=FTX.WO(r,30),a=[0,0,0],c=[0x86,0xb0,0x44],d=[0x3e,0x66,0x24];return FTX.pix(x,w,(u,v,o)=>{const k=F(u,v);W(u,v,a);const h=.6*k+.4*(1-Math.min(1,a[0]*1.4));FTX.mix(o,d,c,Math.min(1,h*1.15),.85+.3*a[2]);o[3]=h;});}],n:3});
Object.assign(PLN,{lat,POTS,pot,chips,tag,can,poly});
/* ---------------- making an item ---------------- */
const geo=(key,q,f,limp,o)=>NAT.cached('pln|'+key+'|'+q,()=>{const F=new Flora(q,limp);F.und=1.12;if(o.hang)F.hang=1;if(o.fall)F.fall=1;f(F,NAT.rng(o.seed||.271));return F.geo();});
PLN.geo=geo;
const POTF='stclay,CER,ENA,STO,GRA,WIC,MET,W,P';
PLN.rows={p:(d='clay')=>['p','Pot',POTS,d],a:(d='stclay',n='Made of')=>['a',n,POTF,d],l:(d='own',L)=>['l','Leaves',L?Object.fromEntries(L.map(k=>[k,LV[k]])):LV,d]};
/* room: the list in the build menu. o: as above, and rad (open ground), limp (how far the wind moves it), near */
PLN.L={houseplants:[],gardenplants:[]};
PLN.add=(room,id,name,price,o)=>{const it={id,name,cat:'home',th:'earth',price};if(o.wall)it.wall=1;if(o.ceil){it.ceil=1;it.over=1;}if(!ITEM_BY[id]){ITEMS.push(it);ITEM_BY[id]=it;PLN.L[room].push(id);}PLN.types.add(id);RAD[id]=o.rad||.4;if(o.table){STATUES.add(id);PLN.top.add(id);}if(o.sz)SIZE_OPT[id]={min:o.sz[0],max:o.sz[1],h:o.sz[2]||1};if(o.soft)HULL_NO.add(id);if(o.cost)BPCOST[id]=o.cost;
  const w0=o.w||'in',pots=s=>s.pot&&(s.pot.sh?{sh:s.pot.sh}:null);
  styled(id,{near:o.near||6,ink:o.ink??.0055,fins:o.fins,grain:o.grain,key:o.key,rad:o.rad,no:o.no,
    styles:o.styles.map(s=>{const st={...s};delete st.pot;delete st.grow;delete st.anim;delete st.after;
      st.build=(K,L,rec)=>{if(s.pot){const P=pot(K,K.F,s.pot.sh||L.p||'clay',s.pot.r,s.pot.h,s.pot.m?K.fin(s.pot.m):K.a,{...s.pot,G:0});}if(s.build)s.build(K,L,rec);};return st;}),
    after(g,rec,L,G){const s=o.styles.find(q=>q.id===L.s)||o.styles[0],w=s.w||w0,M=PLN.mats(w),lk=['l','c','t','v','n','k'].filter(q=>L[q]!=null).map(q=>q+L[q]).join('.'),y=typeof s.y==='function'?s.y(L):s.y??(s.pot?soilY(s.pot,L):0);
      if(s.grow){const key=[id,s.id,lk,s.gk?s.gk(L,rec):''].join('|');NAT.hang(G,g,rec,[{far:s.far||o.far||[2.8,9],inkD:s.inkD||5,geo:q=>geo(key,q,(F,r)=>s.grow(F,r,L,rec),s.limp??o.limp??14,{hang:s.hang||o.hang,fall:w==='deci'||w==='gold',seed:s.seed}),mat:M.toon,ink:M.ink,depth:M.depth}]);
        const t=g.children[g.children.length-1];t.position.y=y;t.traverse(m=>{if(m.isMesh)m.userData.soft=1;});}
      const an=s.anim||o.anim;if(an&&!STY.thin){const a0=G.userData.anim,f=an(G.userData.parts,rec,L,G);G.userData.anim=q=>{if(a0)a0(q);if(f)f(q);};}
      if(s.solid||o.solid)G.userData.solid=true;if(s.after)s.after(g,rec,L,G);}});return it;};
/* how high the soil of a pot is (as pot() makes it) */
const soilY=(p,L)=>{const h=p.h;return(p.y||0)+h-Math.max(.012,h*.10)+Math.min(.012,p.r*.09)-.004;};PLN.soilY=soilY;
/* the rooms of the build menu: once all the files are in (13zx-plants9) */
PLN.menu=()=>{const B=BROOMS.house,i=B.findIndex(r=>r[0]==='garden');for(const[k,n]of[['gardenplants','Garden plants'],['houseplants','House plants']]){const r=B.find(q=>q[0]===k);if(r)r[2]=PLN.L[k];else if(PLN.L[k].length)B.splice(i+1,0,[k,n,PLN.L[k]]);}};
/* ---------------- every frame ---------------- you brush past them; the year */
PLN.tick=dt=>{const C=CRP;if(!C||!C.feet)return;dt=Math.min(.04,Math.max(0,dt));const S=PLN.sp,W=PLN.sv,t=_pl;if(fp&&!fp.inRocket)t.copy(fp.p).multiplyScalar(R+groundH(fp.p)+(fp.y||0));else t.set(1e4,0,0);
  if(S.distanceToSquared(t)>9){S.copy(t);W.set(0,0,0);}else{for(let i=0;i<2;i++){W.addScaledVector(_pm.copy(t).sub(S),dt*.5*150);W.multiplyScalar(Math.exp(-dt*.5*9));S.addScaledVector(W,dt*.5);}}
  if(PLN.uW&&PLN.uW.value.w>0)PLN.uW.value.w=Math.max(0,PLN.uW.value.w-dt*.8);
  if(PLN.sn){const s=typeof season==='function'&&ssnHere()?SSN.S||season():null;for(const k of['ever','deci','gold']){const v=PLN.sn[k];if(!s)v.set(1,1,0,0);else v.set(s.flowers,s.blossom,k==='deci'?1-Math.min(1,s.leaf):0,k!=='ever'?s.gold:0);}}};
const _pl=new THREE.Vector3(),_pm=new THREE.Vector3();
}
