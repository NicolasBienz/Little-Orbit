/* ---------- strip lights: the kit (13zx-led2; the things: 13zx-led3 on walls and ceilings, 13zx-led4 on floors and the light shapes) ----------
   A strip is an 'LED' lamp of the kind 'strip' (13zx-led): its light is the slot n, whatever its colour. Everything that shines on it is ONE mesh in ONE shader program for all strips.

   HOW THE LIGHT IS DRAWN: the shape's uv say what it is (put it with {gr:'u'}): u = metres along it, v = the kind + 8·axis + 64·half + how far across (0 to 1).
     kinds (LST.K): milk a milky cover or neon flex · tape the bare strip with its chips · rope bulbs in a clear hose · pix a tube of pixels · hid light on what's round a hidden strip · spot a round glass (v = from its middle to its rim) · edge the edge of a clear sheet · pane a square of frosted glass (LST.pane)
     axis: 0 = where along itself (u), 1 = where in the world along the model's x, 2 = along its y, 3 to 6 = slantwise over the lot (LST.diag, floors and ceilings): so rainbow and running light go on from one piece to the next, round corners too. One wave is 2 m, a tile. half: moved by half a wave (LST.half: lots with an odd and an even side)
   THE LOOK IS ONE FINISH: 'ls~colour~second colour~mode~speed~brightness' (LST.id), made by finMat when it's first asked for, with its dark twin (lampOffM). Modes: s b c k m of the LEDs, and r rainbow, u running light, t two colours, z sparkle (rows added in styRows).
   THE SOFT LIGHT ON THE WALL (LST.wash): thin cards of added light on the wall, the ceiling and the floor beside a strip, cut where the wall ends and in the wall's own colour. Straight pieces are worked out in the shader, two side by side add up to one longer one; figures (heart, honeycomb) have a small picture of their light (LST.field).
   LENGTH AND PLACE of the wall strip (rec.ln metres): see LST.fit. LST.kin: the strips that belong together (one switch for all, one look for all). LST.round: along all walls of the room. */
var LST={on:new Set(),K:{milk:0,tape:1,rope:2,pix:3,hid:4,spot:5,edge:6,pane:7},SP:{s:.5,n:1,q:2},far:26,sp:null,ver:-1};
{const PI=Math.PI,TAU=PI*2,C3=c=>new THREE.Color(c),PALE=C3(0xfff4e4),F3=(a,n)=>new THREE.Float32BufferAttribute(a,n),{V}=SHP;
/* ================= the look as one finish ================= */
const MD={s:0,b:0,c:0,k:0,m:0,r:1,u:2,t:3,z:4},NEW={r:'Rainbow',u:'Running light',t:'Two colours',z:'Sparkle'},own=L=>L.lx&&NEW[L.lx];
LST.id=L=>{const c=L.n,m=L.lx&&(LED.MODE[L.lx]||NEW[L.lx])?L.lx:'s',b=LED.BR[L.lb]?L.lb:'n',d=m==='t'?L.n2||'ldneu':c,v='bcrutz'.includes(m)&&LST.SP[L.lv]?L.lv:'n',id=['ls',c,d,m,v,b].join('~');if(!DFIN[id]){const f=DFIN[c];finAdd(id,f.name,'n',f.c,{ld:1,lst:1,fx:m,br:LED.BR[b],i:1,e:f.e,base:c,b2:d,sp:LST.SP[v]});}return id;};
{const l0=LED.look;LED.look=(def,L)=>{if(!LST.on.has(def.id)||!L.n)return l0(def,L);const id=LST.id(L);return{...L,n:id,led:id};};}
{const c0=LED.ck;LED.ck=id=>{const f=DFIN[id];return f.lst?f.fx==='r'||f.fx==='c'||f.fx==='t'&&!/^ld(wrm|neu|col)$/.test(f.b2)||!/^ld(wrm|neu|col)$/.test(f.base)?1:0:c0(id);};}
/* what it gives as a whole just now: for the pool's light and the room */
const N=new Map();
{const n0=LED.now;LED.now=id=>{const f=DFIN[id];if(!f.lst)return n0(id);const t=LED.T.value;let q=N.get(id);if(!q)N.set(id,q={c:C3(f.c),e:LED.body(id),p:C3(0),c0:C3(f.c),d:C3(DFIN[f.b2].c),hs:C3(f.c).getHSL({}),k:1,t:-1});if(q.t===t)return q;q.t=t;const b=f.br,s=t*f.sp;q.k=b;
   if(f.fx==='b')q.k=b*(.30+.70*Math.pow(.5-.5*Math.cos(s*TAU/5.6),1.25));
   else if(f.fx==='c')hue(q.c,q.hs.h+s/26);
   else if(f.fx==='k')q.k=b*(.80+.12*Math.sin(t*5.1)*Math.sin(t*3.3+1)+.08*Math.sin(t*9.7+2)*Math.sin(t*4.1));
   else if(f.fx==='m'){const[a,n]=LED.beat();q.k=b*(.46+.62*a);if(q.hs.s>.35)q.c.setHSL((q.hs.h+(n%4)*.045-.06+1)%1,q.hs.s,q.hs.l);}
   else if(f.fx==='r')hue(q.c,.5-s*.12).lerp(PALE,.45);else if(f.fx==='u')q.k=b*.62;else if(f.fx==='t')q.c.copy(q.c0).lerp(q.d,.5);else if(f.fx==='z')q.k=b*.75;
   if(f.fx==='c'||f.fx==='m')LED.em(q.c,q.e);q.p.copy(q.c).lerp(PALE,.55);return q;};}
const _h=C3(0),hue=(c,h)=>{h=((h%1)+1)%1;c.setHSL(h,1,.5);_h.setHSL((h+.02*Math.sin(h*TAU*3)+1)%1,1,.5);return c.lerp(_h,.5);};
/* ================= the rows ================= */
{const r0=styRows;styRows=function(def,st){const R=r0(def,st);if(R.lst||!LST.on.has(def.id))return R;R.lst=1;for(let i=R.length;i--;)if(/^l[xbv]$|^n2$/.test(R[i][0]))R.splice(i,1);const M={...LED.MODE,...NEW},d=st.d||{},at=R.findIndex(r=>r[0]==='n'),n=R.splice(at,1);
   R.unshift(...n,['n2','Second colour',FSETS.LED,d.n2||'ldpin'],['lx','Mode',Object.keys(M),d.lx||'s',M,1],['lv','Speed',['s','n','q'],'n',{s:'Slow',n:'Normal',q:'Fast'},1],['lb','Brightness',Object.keys(LED.BRI),d.lb||'n',LED.BRI,1]);return R;};}
{const h0=styHid;styHid=function(def,L,k){if(LST.on.has(def.id)){const m=L.lx||'s';if(k==='n2')return m!=='t';if(k==='lv')return!'bcrutz'.includes(m);if(k==='n')return m==='r';const st=def.sty.by[L.s];if(st.hid&&st.hid.includes(k))return true;}return h0(def,L,k);};}
/* ================= the shader ================= */
const GL=`
uniform vec3 uL1,uL2,uHu[13];uniform vec4 uLm,uLn;uniform float uLt;
float lsW(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 lsHue(float h){h=fract(h)*12.;int i=int(h);return mix(uHu[i],uHu[i+1],h-float(i));}
float lsH(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
vec3 lsTint(vec3 e){return mix(e/max(.1,max(e.r,max(e.g,e.b))),vec3(1.),.10);}
/* what a milky cover is made of: off (and where a running light is not just now) nearly white with a breath of its colour; on, daylight takes the colour too, or it would be pale by day */
vec3 lsBody(vec4 q){return uLm.w>.5?mix(vec3(.62),.34*lsTint(q.rgb),lsW(.05,.75,q.a)):mix(vec3(.80),uL1,.12);}
/* its colour and how bright at p, metres along the wave; n: which lamp of the strip */
vec4 lsAt(float p,float n){float t=uLt*uLm.y,m=uLm.x;if(m<.5)return uLn;if(m<1.5)return vec4(lsHue(p*.5-t*.12),uLn.a);
 if(m<2.5){float x=fract(p*.5-t*.35);return vec4(uL1,uLn.a*(.12+1.25*x*x*x*(1.-lsW(.90,1.,x))));}
 if(m<3.5)return vec4(mix(uL1,uL2,lsW(.22,.78,.5-.5*cos(6.28318*(p*.5-t*.05)))),uLn.a);
 float h=lsH(n),q=.5+.5*sin(t*(1.1+h*1.6)+h*41.);q*=q;return vec4(uL1,uLn.a*(.36+1.25*q*q*q));}
`,AX=`float lsAx(float a,vec3 q){vec3 w=(modelMatrix*vec4(q,1.)).xyz,X=normalize(modelMatrix[0].xyz),Y=normalize(modelMatrix[1].xyz),Z=normalize(modelMatrix[2].xyz);return dot(w,a<1.5?X:a<2.5?Y:a<3.5?X+Z:a<4.5?X-Z:a<5.5?Z-X:-X-Z);}
`,VS=`
varying vec4 vLs;varying float lsO;uniform float uPx;
`+AX,VM=`
{float c=floor(uv.y),b=floor(c/64.);c-=b*64.;float a=floor(c/8.);lsO=floor(dot(modelMatrix[3].xyz,vec3(3.1,5.3,7.7))*7.);vLs=vec4(uv.x,(fract(uv.y)-.01)/.98,uv.x,c-a*8.);if(a>.5)vLs.z=lsAx(a,transformed)+b;
 /* from far it is thinner than a pixel and would fall apart into dots: it never gets thinner than two and a half */
 if(vLs.w<4.5){float nd=max(0.,-mvPosition.z*uPx/projectionMatrix[1][1]-.0075);if(nd>0.){mvPosition.xyz+=normalize(transformedNormal)*nd;gl_Position=projectionMatrix*mvPosition;}}}
`,FM=`
{float u=vLs.x,v=clamp(vLs.y,0.,1.),K=floor(vLs.w+.5),io=floor(lsO+.5),nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),w=abs(v*2.-1.),fv=lsW(.10,.34,fwidth(v));if(K<4.5){w=mix(w,.58,fv);nv=mix(nv,.75,fv);}vec3 D=vec3(.80),E=vec3(0.),W=vec3(1.25,1.1,.85);float ro=.34;
 if(K<.5||K>2.5&&K<3.5){/* a milky cover: pale in the middle, full colour towards its edges. pixels: five centimetres each */
  float pp=vLs.z,n=0.,sep=0.;if(K>2.5){n=floor(u*20.);pp+=(n+.5)/20.-u;float f=fwidth(u)*20.,x=abs(fract(u*20.)-.5)*2.;sep=lsW(.80-f,1.,x)*(1.-lsW(.5,1.6,f))*.62;}else n=floor(u*12.);
  vec4 q=lsAt(pp,n+io);float h=(1.-w*w)*(.25+.75*nv);h*=h;E=mix(q.rgb,W,.13*h)*q.a*(.70+.44*h)*(1.-sep);D=lsBody(q)*(1.-.55*sep);}
 else if(K<1.5){/* the bare strip under its clear skin: a chip every 2.5 cm, a resistor between, every 10 cm a place to cut */
  float P=.025,f=fwidth(u)/P,k=1.-lsW(.30,.75,f),n=floor(u/P),x=(u/P-n-.5)*P,y=(v-.5)*.0165,aa=fwidth(u)*.7+.00004,ay=fwidth(v)*.0165*.7+.00004;vec4 q=lsAt(vLs.z+x*-1.,n+io);
  float g=mod(n,4.),chip=lsW(aa,-aa,abs(x)-.0040)*lsW(ay,-ay,abs(y)-.0040),dt=length(vec2(x,y)),eye=lsW(aa,-aa,dt-.0030);
  float x2=u-floor(u/P+.5)*P,n2=mod(floor(u/P+.5),4.),res=(n2>.5&&n2<3.5?1.:0.)*lsW(aa,-aa,abs(x2)-.0019)*lsW(ay,-ay,abs(y-(n2>1.5&&n2<2.5?-.0021:.0021))-.0011),rb=res*lsW(aa,-aa,abs(x2)-.0012);
  float cut=n2<.5?1.:0.,pad=cut*lsW(aa,-aa,abs(abs(x2)-.0024)-.0014)*lsW(ay,-ay,abs(mod(y+.0062,.0031)-.00155)-.00085)*step(abs(y),.0060),line=cut*lsW(aa,-aa,abs(x2)-.00022);
  float tr=.5+.5*sin(y*2600.),pcb=lsW(ay,-ay,abs(y)-.0066);
  D=mix(vec3(.62,.64,.66),vec3(.90,.89,.86)-.05*tr,pcb);D=mix(D,vec3(.95),chip);D=mix(D,vec3(.93,.80,.34),eye*.85);D=mix(D,vec3(.06),res);D=mix(D,vec3(.62,.62,.6),(res-rb));D=mix(D,vec3(.72,.38,.16),pad);D=mix(D,vec3(.10),line*.8);D=mix(vec3(.80,.78,.72),D,k);ro=.16;
  float a=exp(-dt*dt/.0000085),b=exp(-dt*dt/.00009);vec3 e=q.rgb*(.12+.55*b*pcb+chip*.8)+mix(q.rgb,W,.42)*(a*2.6+eye*.8);E=mix(mix(q.rgb,W,.06)*1.06*(1.-w*w*.45),e,k)*q.a;D=mix(D,D*lsTint(q.rgb),.55*uLm.w);}
 else if(K<2.5){/* a clear hose with little bulbs in it */
  float P=.05,f=fwidth(u)/P,k=1.-lsW(.30,.75,f),n=floor(u/P),x=(u/P-n-.5)*P;vec4 q=lsAt(vLs.z-x,n+io);float y=.5*sqrt(max(0.,1.-nv*nv)),b=exp(-x*x/.00010)*exp(-y*y/.030),s=exp(-x*x/.0005);
  D=mix(vec3(.62),lsBody(q),.55)*(.72+.28*nv);D=mix(D,vec3(.45,.42,.38),exp(-pow(abs(abs(v-.5)-.07)/.016,2.))*.5*k);ro=.12;
  E=mix(mix(q.rgb,W,.06)*(.50+.55*nv),q.rgb*(.34+.60*s)*(.5+.5*nv)+mix(q.rgb,W,.40)*b*2.2,k)*q.a;}
 else if(K<4.5){/* the light round a strip you don't see: brightest beside it (v = 0) */
  vec4 q=lsAt(vLs.z,floor(u*12.)+io);E=mix(q.rgb,W,.10*exp(-v*6.))*q.a*(1.05*exp(-v*3.2)+.10*(1.-v));D=vec3(.86);ro=.8;}
 else if(K<5.5){/* a round glass */
  vec4 q=lsAt(vLs.z,floor(u*7.)+io);float h=exp(-v*v*2.6);E=mix(q.rgb,W,.14*h)*q.a*(.62+.55*h)*(1.-.5*lsW(.86,1.,v));D=lsBody(q)*(1.-.3*lsW(.86,1.,v));ro=.22;}
 else if(K>6.5){/* a square of frosted glass, lit from its edges, with a net of fine dots printed on it. u: which one, and how far across */
  vec2 c=vec2(fract(u),v)-.5;vec4 q=lsAt(vLs.z,floor(u)*3.+io);float h=1.-min(1.,dot(c,c)*3.2),f=fwidth(v)*26.,o=length(fract(vec2(fract(u),v)*26.)-.5),e=lsW(.24+f,.24-f,o)*(1.-lsW(.25,.8,f)),r=max(abs(c.x),abs(c.y));
  E=mix(q.rgb,W,.05+.05*h)*q.a*(.44+.20*h+.16*e+.16*lsW(.40,.5,r));D=mix(lsBody(q),vec3(.9),.18*e);ro=.24;}
 else{/* the edge of a clear sheet that catches the light */
  vec4 q=lsAt(vLs.z,floor(u*12.)+io);E=q.rgb*q.a*.45;D=vec3(.75,.82,.82);ro=.1;}
 float air=.88+.12*nv;diffuseColor.rgb=D*air;roughnessFactor=ro;totalEmissiveRadiance=E*uLm.w;}
`;
/* the rainbow: twelve steps of hue as light to send, evened out like LED.now */const HU=[...Array(13)].map((_,i)=>{const q=LED.em(hue(C3(0),i/12),C3(0));return new THREE.Vector3(q.r,q.g,q.b);});
/* half of two and a half pixels, as a part of the picture's height */const PX={get value(){return 2.5/renderer.domElement.height;}};
const unis=(id,on)=>{const f=DFIN[id],v=c=>{const q=on?LED.body(c):C3(DFIN[c].c);return new THREE.Vector3(q.r,q.g,q.b);},a=v(f.base);return{uHu:{value:HU},uL1:{value:a},uL2:{value:v(f.b2)},uLm:{value:new THREE.Vector4(MD[f.fx]||0,f.sp,0,on)},uLn:{value:new THREE.Vector4(a.x,a.y,a.z,f.br)},uLt:LED.T,uPx:PX};},
 live=(m,id,U)=>{if('bckm'.includes(DFIN[id].fx))m.onBeforeRender=()=>{const q=LED.now(id);U.uLn.value.set(q.e.r,q.e.g,q.e.b,q.k);};return m;},
 make=(id,on)=>{const f=DFIN[id],U=unis(id,on),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.34,emissive:on?0xffffff:0,emissiveIntensity:on?1:0});m.name=on?'fin_'+id:'ls_off';m.userData.noInk=1;m.userData.iso=1;m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VS+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+VM);s.fragmentShader=`varying vec4 vLs;varying float lsO;
`+GL+s.fragmentShader.replace('#include <emissivemap_fragment>',FM);};m.customProgramCacheKey=()=>'ledstrip';return on?live(m,id,U):m;};
{const f0=finMat;finMat=function(id){const f=DFIN[id];if(!f||!f.lst)return f0(id);let m=DFM.get(id);if(!m){m=make(id,1);DFM.set(id,m);lampOffM.set(m,make(id,0));}return m;};}
/* ================= shapes that shine ================= */
/* P: the outline from one side round the front to the other [[across, out], ...]; normals smooth over soft bends */
const prof=P=>{const n=P.length,S=[],len=[0];for(let i=0;i+1<n;i++){const a=P[i+1][0]-P[i][0],b=P[i+1][1]-P[i][1],l=Math.hypot(a,b)||1e-9;S.push([-b/l,a/l]);len.push(len[i]+l);}const out=[];for(let i=0;i<n;i++){const a=S[i-1]||S[i],b=S[i]||S[i-1],v=len[i]/len[n-1];if(a[0]*b[0]+a[1]*b[1]>.55){const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);out.push([P[i],[x/l,y/l],v]);}else out.push([P[i],a,v],[P[i],b,v]);}return out;},
 mk=(p,n,u,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',F3(p,3));g.setAttribute('normal',F3(n,3));g.setAttribute('uv',F3(u,2));g.setIndex(I);return g;};
LST.code=(k,axis=0,half=0)=>LST.K[k]+8*axis+64*(half?1:0);
/* the axis for what lies on a floor or a ceiling: slantwise over the lot, whichever way it is turned */LST.diag=rec=>{const r=rec&&rec.lot?rec.rot||0:0;return r%1?1:[3,5,6,4][r]||3;};
/* straight, along x, ln long, its middle at 0 */
LST.bar=(ln,P,code,o={})=>{const Q=prof(P),p=[],n=[],u=[],I=[],m=Q.length,h=ln/2,vv=v=>code+.01+.98*(o.v?o.v[0]+(o.v[1]-o.v[0])*v:v);for(const[q,N,v]of Q)for(const s of[-1,1]){p.push(s*h,q[0],q[1]);n.push(0,N[0],N[1]);u.push(s*h+h+(o.u||0),vv(v));}
  for(let i=0;i+1<m;i++){if(Q[i][0]===Q[i+1][0])continue;const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2);}
  if(o.ends!==0)for(const s of[-1,1]){const b=p.length/3,c=[0,0];for(const q of P){c[0]+=q[0]/P.length;c[1]+=q[1]/P.length;}p.push(s*h,c[0],c[1]);n.push(s,0,0);u.push(s*h+h,vv(.5));P.forEach((q,i)=>{p.push(s*h,q[0],q[1]);n.push(s,0,0);u.push(s*h+h,vv(i/(P.length-1)));if(i)s>0?I.push(b,b+1+i,b+i):I.push(b,b+i,b+1+i);});}return mk(p,n,u,I);};
/* along a line in the picture plane [[x, y], ...] (13zx-led4 rounds its corners first: LST.soft) */
LST.bend=(L,closed,P,code,o={})=>{const Q=prof(P),m=Q.length,k=L.length,N=closed?k+1:k,p=[],n=[],u=[],I=[],D=[0],T=[];for(let i=1;i<N;i++)D.push(D[i-1]+Math.hypot(L[i%k][0]-L[i-1][0],L[i%k][1]-L[i-1][1]));const all=D[N-1],f=o.wave===0?1:closed?Math.max(1,Math.round(all/2))*2/all:1;
  for(let i=0;i<N;i++){const a=closed?L[(i-1+k)%k]:L[Math.max(0,i-1)],q=L[i%k],b=closed?L[(i+1)%k]:L[Math.min(k-1,i+1)],e=(r,s)=>{const x=s[0]-r[0],y=s[1]-r[1],l=Math.hypot(x,y);return l<1e-9?null:[x/l,y/l];},s=e(a,q)||e(q,b),t=e(q,b)||s,x=s[0]+t[0],y=s[1]+t[1],l=Math.hypot(x,y)||1,c=Math.max(.35,l/2);T.push([-y/l/c,x/l/c,-y/l,x/l]);}
  for(let i=0;i<N;i++){const q=L[i%k],t=T[i];for(const[a,nn,v]of Q){p.push(q[0]+t[0]*a[0],q[1]+t[1]*a[0],a[1]);n.push(t[2]*nn[0],t[3]*nn[0],nn[1]);u.push((o.u||0)+D[i]*f,code+.01+.98*v);}}
  for(let i=0;i+1<N;i++)for(let j=0;j+1<m;j++){if(Q[j][0]===Q[j+1][0])continue;const a=i*m+j,b=a+m;I.push(a,b,b+1,a,b+1,a+1);}
  if(!closed&&o.ends!==0)for(const e of[0,N-1]){const b=p.length/3,q=L[e],t=T[e],s=e?1:-1,nx=t[3]*s,ny=-t[2]*s,c=[0,0];for(const r of P){c[0]+=r[0]/P.length;c[1]+=r[1]/P.length;}p.push(q[0]+t[0]*c[0],q[1]+t[1]*c[0],c[1]);n.push(nx,ny,0);u.push((o.u||0)+D[e]*f,code+.5);P.forEach((r,i)=>{p.push(q[0]+t[0]*r[0],q[1]+t[1]*r[0],r[1]);n.push(nx,ny,0);u.push((o.u||0)+D[e]*f,code+.01+.98*i/(P.length-1));if(i)s>0?I.push(b,b+1+i,b+i):I.push(b,b+i,b+1+i);});}
  const g=mk(p,n,u,I);g.userData.len=all;g.userData.wf=f;return g;};
/* a round glass facing +z; u: its place in the wave */
LST.disc=(r,u,code,o={})=>{const n=o.n||28,p=[0,0,o.z||0],N=[0,0,1],U=[u,code+.01],I=[],b=o.b??.18;for(let j=1;j<=3;j++)for(let i=0;i<=n;i++){const a=i/n*TAU,k=[0,.55,.9,1][j],z=[0,.86,.30,0][j]*(o.h||0),s=[0,.35,.8,1][j]*b*2,l=Math.hypot(s,1);p.push(Math.cos(a)*r*k,Math.sin(a)*r*k,z+(o.z||0)-(o.h||0));N.push(Math.cos(a)*s/l,Math.sin(a)*s/l,1/l);U.push(u,code+.01+.98*k);if(i<n){const q=1+(j-1)*(n+1)+i;if(j===1)I.push(0,q,q+1);else I.push(q-n-1,q,q+1,q-n-1,q+1,q-n);}}return mk(p,N,U,I);};
/* a square of glass facing +z, its corner at x y; i: which one (a whole number) */
LST.pane=(x,y,w,h,z,i,code)=>mk([x,y,z,x+w,y,z,x+w,y+h,z,x,y+h,z],[0,0,1,0,0,1,0,0,1,0,0,1],[i+.01,code+.01,i+.99,code+.01,i+.99,code+.99,i+.01,code+.99],[0,1,2,0,2,3]);
/* the outlines strips are made of: d a half round (neon flex) r wide, f how far it stands out; flat a cover w wide that bulges by h */
LST.D=(r,f,n=9)=>[[-r,0],...[...Array(n)].map((_,i)=>{const a=-PI/2+PI*i/(n-1);return[Math.sin(a)*r,f-r+Math.cos(a)*r];}),[r,0]];
LST.flat=(w,h,z=0,n=7)=>[...Array(n)].map((_,i)=>{const a=i/(n-1)*2-1;return[a*w/2,z+h*Math.sqrt(Math.max(0,1-a*a*a*a))];});
/* a line of corners [[x, y, radius], ...] with every corner bent to its radius; closed or not. st: metres a step */
LST.soft=(P,closed,r0=.03,st=.02)=>{const n=P.length,O=[],add=q=>{const l=O[O.length-1];if(!l||Math.hypot(l[0]-q[0],l[1]-q[1])>1e-5)O.push(q);};for(let i=0;i<n;i++){const q=P[i],a=P[(i-1+n)%n],b=P[(i+1)%n],r=q[2]??r0;if(!closed&&(i===0||i===n-1)||!r){add([q[0],q[1]]);continue;}const u=[a[0]-q[0],a[1]-q[1]],v=[b[0]-q[0],b[1]-q[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);u[0]/=lu;u[1]/=lu;v[0]/=lv;v[1]/=lv;const c=Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])),h=Math.acos(c)/2;if(h>PI/2-.01){add([q[0],q[1]]);continue;}
   const d=Math.min(r/Math.tan(h),lu*.5,lv*.5),R=d*Math.tan(h),m=[u[0]+v[0],u[1]+v[1]],lm=Math.hypot(...m),cx=q[0]+m[0]/lm*R/Math.sin(h),cy=q[1]+m[1]/lm*R/Math.sin(h),A=[q[0]+u[0]*d-cx,q[1]+u[1]*d-cy],sw=PI-2*h,sg=u[0]*v[1]-u[1]*v[0]>0?-1:1,k=Math.max(3,Math.ceil(sw/.24));for(let j=0;j<=k;j++){const t=sg*sw*j/k;add([cx+A[0]*Math.cos(t)-A[1]*Math.sin(t),cy+A[0]*Math.sin(t)+A[1]*Math.cos(t)]);}}
  return O;};
LST.lenOf=(L,closed)=>{let s=0;for(let i=closed?0:1;i<L.length;i++){const a=L[(i-1+L.length)%L.length];s+=Math.hypot(L[i][0]-a[0],L[i][1]-a[1]);}return s;};
/* ================= the soft light beside it =================
   Cards just over the wall, the ceiling, the floor. They light what is there as real light would: the card works out how much light falls on that spot already (the usual shader, as if it were white) and multiplies the picture by (1 + its own light / that), so dark lines stay dark and bricks stay bricks.
   aW: along, across (both metres), how far the strip is from this surface, half its length (< 0: a figure, uv = its picture; along > 5: its wave goes by the axis, not by its own length) · aC: LST.tint of the surface · aP: axis, half */
const WVS=`attribute vec4 aW;attribute vec3 aC;attribute vec2 aP;varying vec4 lsw;varying vec3 lsc;varying float lsp;varying vec2 lsu;
`+AX,WFS=`varying vec4 lsw;varying vec3 lsc;varying float lsp;varying vec2 lsu;uniform sampler2D uTx;uniform vec2 uK;`+GL,WM_=`{float I,d,p=lsp,s=1.;if(lsw.w>0.){float r2=lsw.y*lsw.y+lsw.z*lsw.z,x=lsw.x+lsw.w,y=lsw.x-lsw.w;d=sqrt(r2);I=max(0.,.07*lsw.z/r2-.07*lsw.z/(lsw.z*lsw.z+.36));I/=1.+1.5*I;/* a line's light round its ends: two side by side add up to one longer one */I*=.5*(x/sqrt(x*x+r2)-y/sqrt(y*y+r2));}
 else{vec4 t=texture2D(uTx,lsu);I=t.r;d=.08;if(lsw.x<5.){p=atan(t.b,t.g)/3.14159265;s=clamp(length(t.gb)/max(t.r,.0001),0.,1.);}I/=1.+1.5*I;}
 vec4 q=lsAt(p,0.);if(uLm.x>3.5)q=vec4(uL1,uLn.a*.72);else if(uLm.x>.5&&uLm.x<1.5)q.rgb=mix(vec3(.55,.42,.55),q.rgb*mix(1.,.55/(.18+dot(q.rgb,vec3(.21,.72,.07))),.6),s*(1.-lsW(.05,.5,d)*.45));else if(uLm.x>1.5&&uLm.x<2.5)q.a=mix(q.a,uLn.a*.48,1.-s*(1.-lsW(.05,.45,d)));
 vec3 li=q.rgb*mix(vec3(1.),lsc,uK.y)*(q.a*I*uK.x),S=1.+min(li/max(outgoingLight,vec3(.004)),vec3(90.));gl_FragColor=vec4(S,LSF*max(li.r,max(li.g,li.b))/max(S.r,max(S.g,S.b)));}`.replace('LSF','.035');
let none=null;const noTx=()=>none||(none=new THREE.DataTexture(new Uint8Array(4),1,1)),WM=new Map();
/* its material: one a look and picture */const washMat=(id,tx,k)=>{const key=id+'|'+(tx?tx.uuid:'')+'|'+k;let m=WM.get(key);if(!m){const U={...finMat(id).userData.U,uTx:{value:tx||noTx()},uK:{value:new THREE.Vector2(k*.85,LED.ck(id))}};m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.SrcColorFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-1/* no slope factor: seen flat it would lie over strips that are only 5 mm high */});m.name='ls_wash';m.userData.noInk=1;
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=WVS+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nlsw=aW;lsc=aC;lsu=uv;lsp=aW.x;if(aP.x>.5)lsp=lsAx(aP.x,transformed)+aP.y;');q.fragmentShader=WFS+q.fragmentShader.replace('#include <opaque_fragment>',WM_).replace(/#include <(tonemapping|colorspace|fog|premultiplied_alpha|dithering)_fragment>/g,'');};m.customProgramCacheKey=()=>'ledwash';live(m,id,U);lampOffM.set(m,SHP.zl.gone());WM.set(key,m);}return m;};
/* cards: [{o corner, a, b its two sides (x y z, metres), x: [from, to] along a, d: [from, to] across along b, h: how far the strip is from it, hl half its length (-1: a figure, its picture over the whole card), c LST.tint of what it lies on, k how strong, n: where that faces, ax, half, P: only this convex piece of it, corners in 0..1}] → one shape */
const cards=L=>{const p=[],w=[],c=[],q=[],I=[],u=[],n=[];for(const e of L){const b=p.length/3;if(e.skin){/* a wall's own shapes (13zx-led2c) */const s=e.skin;for(const x of s.p)p.push(x);for(const x of s.n)n.push(x);for(const x of s.w)w.push(x);for(const x of s.c)c.push(x);for(const x of s.u)u.push(x);for(let i=0;i<s.p.length;i+=3)q.push(s.ax,s.half);for(const i of s.I)I.push(b+i);continue;}const E=e.P||[[0,0],[1,0],[1,1],[0,1]],k=e.k??1,N=[e.a[1]*e.b[2]-e.a[2]*e.b[1],e.a[2]*e.b[0]-e.a[0]*e.b[2],e.a[0]*e.b[1]-e.a[1]*e.b[0]],s=e.n&&N[0]*e.n[0]+N[1]*e.n[1]+N[2]*e.n[2]<0?-1:1,l=s/Math.hypot(...N);for(const[i,j]of E){p.push(e.o[0]+e.a[0]*i+e.b[0]*j,e.o[1]+e.a[1]*i+e.b[1]*j,e.o[2]+e.a[2]*i+e.b[2]*j);n.push(N[0]*l,N[1]*l,N[2]*l);w.push(e.x[0]+(e.x[1]-e.x[0])*i,e.d[0]+(e.d[1]-e.d[0])*j,e.h,e.hl);c.push(...e.c.map(v=>v*k));q.push(e.ax||0,e.half?1:0);u.push(i,j);}for(let i=2;i<E.length;i++)s>0?I.push(b,b+i-1,b+i):I.push(b,b+i,b+i-1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',F3(p,3));g.setAttribute('normal',F3(n,3));g.setAttribute('aW',F3(w,4));g.setAttribute('aC',F3(c,3));g.setAttribute('aP',F3(q,2));g.setAttribute('uv',F3(u,2));g.setIndex(I);g.computeBoundingSphere();return g;};
const CG=new Map();LST.cardG=L=>{if(L.some(e=>e.skin)){const g=cards(L);g.userData.skin=1;return g;}const k=JSON.stringify(L,(_,v)=>typeof v==='number'?Math.round(v*1e3)/1e3:v);let g=CG.get(k);if(!g){if(CG.size>500)CG.clear();CG.set(k,g=cards(L));}return g;};
/* the light of a figure on the surface behind it. lines: [{p: [[x, y], ...], c: closed, u0, f}], h how far in front it is → {tx, x0, y0, x1, y1} */
const FD=new Map();LST.field=(key,lines,h,o={})=>{let e=FD.get(key);if(e)return e;const S=[],m=o.m??.42;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const l of lines){const n=l.p.length,all=LST.lenOf(l.p,l.c),f=l.f??(l.c?Math.max(1,Math.round(all/2))*2/all:1);let u=l.u0||0;for(let i=0;i<(l.c?n:n-1);i++){const a=l.p[i],b=l.p[(i+1)%n],d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(d/Math.max(.03,h*.9)));for(let j=0;j<k;j++){const t=(j+.5)/k,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,q=(u+d*t*f)*PI;S.push(x,y,d/k,Math.cos(q),Math.sin(q));x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}u+=d*f;}}
  x0-=m;x1+=m;y0-=m;y1+=m;const W=Math.max(24,Math.min(128,Math.round((x1-x0)/.028))),H=Math.max(16,Math.min(128,Math.round((y1-y0)/.028))),A=new Uint16Array(W*H*4),B=new Float32Array(W*H*3),hf=THREE.DataUtils.toHalfFloat,hh=h*h,one=hf(1),sx=(x1-x0)/W,sy=(y1-y0)/H,m2=m*m,z=1/Math.pow(hh+m2,1.5);
  for(let k=0;k<S.length;k+=5){const X=S[k],Y=S[k+1],D=S[k+2],i0=Math.max(0,Math.floor((X-m-x0)/sx)),i1=Math.min(W-1,Math.ceil((X+m-x0)/sx)),j0=Math.max(0,Math.floor((Y-m-y0)/sy)),j1=Math.min(H-1,Math.ceil((Y+m-y0)/sy));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X-x0-sx*(i+.5),dy=Y-y0-sy*(j+.5),q=dx*dx+dy*dy;if(q>=m2)continue;const e=D*.035*h*(1/((hh+q)*Math.sqrt(hh+q))-z),t=(j*W+i)*3;B[t]+=e;B[t+1]+=e*S[k+3];B[t+2]+=e*S[k+4];}}
  for(let i=0;i<W*H;i++){A[i*4]=hf(B[i*3]);A[i*4+1]=hf(B[i*3+1]);A[i*4+2]=hf(B[i*3+2]);A[i*4+3]=one;}
  const tx=new THREE.DataTexture(A,W,H,THREE.RGBAFormat,THREE.HalfFloatType);tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;FD.set(key,e={tx,x0,y0,x1,y1});return e;};
/* hangs the cards on a model: never a shadow, never picked, gone from far and while it's off. k how strong */
LST.wash=(g,G,L,list,k=1,tx=null)=>{if(STY.thin||!list||!list.length)return null;const id=L.led;if(!id)return null;const m=washMat(id,tx,k),o=new THREE.Mesh(LST.cardG(list),m),D=new THREE.LOD();o.name='wash';o.userData.ink=o.userData.soft=o.userData.noShadow=1;o.castShadow=false;o.receiveShadow=true;o.raycast=()=>{};o.renderOrder=2;D.addLevel(o,0);D.addLevel(new THREE.Object3D(),LST.far);g.add(D);G.userData.wash=o;return o;};
/* the light of a figure (F: LST.field) on what it lies on. kind 'c' ceiling (drawn with y = z), 'f' floor (y = -z), 'w' wall: L a list of pieces of that wall; ax: its wave goes by this axis; at: its middle */
LST.fig=(rec,F,kind,h,ax,k=1)=>{const w=F.x1-F.x0,d=F.y1-F.y0,x=ax?[9,9]:[0,0],C=[],up=kind==='c'?-1:1;for(const e of LST.lay(rec,F.x0,F.x1,...(kind==='c'?[F.y0,F.y1]:[-F.y1,-F.y0]),kind)){C.push(kind==='c'?{o:[F.x0,e.y,F.y0],a:[w,0,0],b:[0,0,d],x,d:[0,0],h,hl:-1,c:e.c,k,n:[0,up,0],ax:ax||0,half:0,...(e.P?{P:e.P}:{})}:{o:[F.x0,e.y,-F.y0],a:[w,0,0],b:[0,0,-d],x,d:[0,0],h,hl:-1,c:e.c,k,n:[0,up,0],ax:ax||0,half:0,...(e.P?{P:e.P.map(p=>[p[0],1-p[1]])}:{})});}return C;};
/* the same for one straight line along x, ln long */
LST.lineOn=(rec,kind,ln,h,ax,k=1)=>{const hl=ln/2,X=hl+.36,W=.6;return LST.lay(rec,-X,X,-W,W,kind).map(e=>({o:[-X,e.y,-W],a:[2*X,0,0],b:[0,0,2*W],x:[-X,X],d:[-W,W],h,hl,c:e.c,k,n:[0,kind==='c'?-1:1,0],ax:ax||0,half:0,...(e.P?{P:e.P}:{})}));};
{const p0=lampParts;lampParts=function(o){const had=o.userData.bulbs,L=p0(o),w=o.userData.wash;if(!had&&w)L.push([w,w.material]);return L;};}
/* a box nobody sees: what the hand feels for on a thin strip */
const padM=new THREE.MeshBasicMaterial();padM.visible=false;const padG=new THREE.BoxGeometry(1,1,1);LST.pad=(g,w,h,d,x,y,z)=>{const o=new THREE.Mesh(padG,padM);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=false;o.userData.ink=o.userData.noShadow=1;o.name='pad';g.add(o);return o;};
/* the same along lines: r how far to each side of them */LST.padL=(g,lines,r=.07,t=.05)=>{const l=lines.map(q=>LST.bend(q.p,q.c,[[-r,0],[-r,t],[r,t],[r,0]],0)),o=new THREE.Mesh(l.length>1?mergeGeometries(l):l[0],padM);o.castShadow=false;o.userData.ink=o.userData.noShadow=1;o.name='pad';g.add(o);return o;};
/* and what a closed line goes round: a sheet right on the floor, the ceiling or the wall, met from its front only. So a table in a ring, a picture in a frame and what you see from above through a frame on the ceiling are nearer and win */LST.padIn=(g,lines,z=.0015)=>{const l=lines.filter(q=>q.c).map(q=>new THREE.ShapeGeometry(new THREE.Shape(q.p.map(p=>new THREE.Vector2(p[0],p[1])))));if(!l.length)return null;const o=new THREE.Mesh(l.length>1?mergeGeometries(l):l[0],padM);o.position.z=z;o.castShadow=false;o.userData.ink=o.userData.noShadow=1;o.name='pad';g.add(o);return o;};
/* ================= the light it gives ================= */
const lumOf=c=>.2126*c.r+.7152*c.g+.0722*c.b,kLum=c=>Math.min(1.75,Math.max(1,Math.pow(.45/Math.max(.02,lumOf(c)),.32))),LL=new Map(),_c=C3(0);
{const s0=styLampOf;styLampOf=function(rec){if(!LST.on.has(rec.type))return s0(rec);const d=ITEM_BY[rec.type],L=styLook(d,rec),st=d.sty.by[L.s],a=styV(st.lamp??d.sty.lamp,rec,d);if(!a||!L.n)return undefined;const id=LST.id(L),key=id+'|'+a.join();let q=LL.get(key);if(!q){const f=DFIN[id];if(LL.size>600)LL.clear();_c.copy(LED.now(id).c);const kl=f.fx==='r'||f.fx==='c'?1.15:kLum(_c);_c.lerp(PALE,.10);q=[_c.getHex(),a[1]*kl*f.br,a[2]*(f.br>1?1.12:f.br<1?.88:1),a[3],0,a[5]||0,a[6]||0];q.led=id;q.ck=LED.ck(id);if('bckmr'.includes(f.fx))q.fx=id;LL.set(key,q);}return q;};}
/* a coloured light shows on brown wood and red bricks too: they are taken for greyer than they are (as rmTone, 00). By how much for this one, worked out from the middle colour of its picture */
const TC=new Map();LST.tint=m=>{if(!m)return[1,1,1];let c=TC.get(m);if(c)return c;const s=m.map?styMean(m.map.image):[1,1,1];if(!s)return[1,1,1];c=[m.color.r*s[0],m.color.g*s[1],m.color.b*s[2]];const g=.34*c[0]+.50*c[1]+.16*c[2]+.02;c=c.map(v=>Math.round(Math.max(.6,Math.min(3.2,(v*.4+g*.6)/Math.max(.02,v)))*100)/100);TC.set(m,c);return c;};
}
