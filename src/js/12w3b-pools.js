/* ---------- pools: a lowered part of a lot filled with water (the user's wish) ----------
   state.lots[id].wt = {'i,j':1}: the lowered tiles that hold water (prepLot carries it as F.wt). Water runs through the whole hole: poolSync spreads it to every lowered tile next to a wet one
   and forgets tiles that aren't low any more. It stands POOL_Y m under the lot's own level. poolTop(d) = the water's height over the planet's radius there, null where there's no pool; walking,
   swimming (05), the jump out (06), splashes (12z6), the water shot (12y) and the hoverboard (12u) ask it. The hole is lined with small tiles that catch moving light, with a stone rim round it.
   The tool is Raise & lower (12w3): "Fill with water" and "Drain the water". */
var POOL_Y=-.12;
const poolTiles=(L,i,j)=>{const hs=L&&L.hs||{},out={},q=[[i,j]];while(q.length){const[a,b]=q.pop(),k=a+','+b;if(out[k]||!(hs[k]<0))continue;out[k]=1;q.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);}return out;};
function poolSync(L){if(!L||!L.wt)return;const n={};for(const k in L.wt)if(!n[k])Object.assign(n,poolTiles(L,...k.split(',').map(Number)));if(Object.keys(n).length)L.wt=n;else delete L.wt;}
function poolTop(d){for(const F of LF.values()){if(!F.wt)continue;const g=lotPlaneAt(F,d,POOL_Y);if(g&&F.wt[Math.floor(g.gi)+','+Math.floor(g.gj)])return g.h;}return null;}
/* ---- what it looks like ---- */
var POOL_TEX=null,POOL_L={};
function poolTex(){if(POOL_TEX)return POOL_TEX;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),n=8,s=512/n;x.fillStyle='#e9f4f3';x.fillRect(0,0,512,512);let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=rnd(),L=60+v*13,H=184+rnd()*12;x.fillStyle=`hsl(${H},${46+rnd()*14}%,${L}%)`;x.beginPath();x.roundRect(i*s+3,j*s+3,s-6,s-6,7);x.fill();x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.roundRect(i*s+8,j*s+7,s-22,6,3);x.fill();x.fillStyle='rgba(20,70,90,.16)';x.fillRect(i*s+7,j*s+s-10,s-14,4);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return POOL_TEX=t;}
/* the lining: moving threads of light, only under the water */
function poolLine(){const k=theme==='noir'?'noir':'std';if(POOL_L[k])return POOL_L[k];const m=new THREE.MeshStandardMaterial({map:poolTex(),roughness:.9,envMapIntensity:.4,side:THREE.DoubleSide});if(k==='noir')m.color.set(0x8a8a8a);
  m.onBeforeCompile=s=>{s.uniforms.uPoT=WU.uTime;s.vertexShader='attribute float aW;varying float vPoW;varying vec3 vPoP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPoW=aW;vPoP=position;');
    s.fragmentShader='uniform float uPoT;varying float vPoW;varying vec3 vPoP;\nfloat poC(vec3 p){vec3 q=p;float c=0.;for(int i=0;i<3;i++){float f=float(i);q+=.55*sin(q.yzx*1.7+uPoT*(.55+.13*f)+f*2.1);c+=abs(sin(q.x+q.y*.7+q.z*.9));}return pow(1.-c/3.,3.2);}\n'
      +s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nfloat poU=smoothstep(.0,.05,vPoW);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.97,1.),vec3(.34,.66,.80),clamp(vPoW*.42,0.,1.)),poU);diffuseColor.rgb*=1.+poU*1.3*poC(vPoP*2.3)*${k==='noir'?'.5':'1.'};`);};
  m.customProgramCacheKey=()=>'pool'+k;return POOL_L[k]=m;}
/* the surface: clear, with ripples, the sky in it at a slant and the sun's glint */
const POOL_M=new THREE.ShaderMaterial({uniforms:{uTime:WU.uTime,uSunDir:WU.uSunDir,uHzC:WU.uHzC,uLight:WU.uLight,uNoir:WU.uNoir,...WL_CUT},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
  vertexShader:'varying vec3 vP,vW,vN;void main(){vP=position;vW=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uTime,uNoir;uniform vec3 uSunDir,uHzC,uLight;varying vec3 vP,vW,vN;${WL_GLSL}
   vec3 slope(vec3 p,float t){vec3 q=p*3.1;q+=.6*sin(q.zxy*1.3+t*.9);vec3 a=cos(q+t*vec3(1.1,-1.3,.9));q=p*7.3+a*.7;return a*.6+.4*cos(q.yzx*1.2-t*vec3(1.7,1.2,-1.5));}
   void main(){float fw=length(fwidth(vP)),rf=1.-smoothstep(.06,.45,fw);if(uWlA.w>.5&&wlUn(vW)==gl_FrontFacing)discard;vec3 n=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing){/* from below: the bright moving ceiling */vec3 s=slope(vP,uTime);float b=.5+.5*s.x*s.z;gl_FragColor=vec4(mix(vec3(.30,.66,.78),vec3(.78,.96,1.),b*b)*(.25+.75*max(0.,dot(normalize(vP),normalize(uLight)))),.62);return;}
    vec3 s=slope(vP,uTime);s-=n*dot(s,n);vec3 N=normalize(n+s*.075*rf);float d=max(dot(normalize(vP),normalize(uLight)),0.),fr=.03+.97*pow(1.-max(dot(V,N),0.),5.);
    vec3 Rf=reflect(-V,N),sd=normalize(uSunDir);float gl=pow(max(dot(Rf,sd),0.),420.)*smoothstep(-.05,.15,dot(n,sd))*rf,w=smoothstep(.55,.95,abs(s.x+s.y*.5))*rf;
    if(uNoir>.5){float l=smoothstep(.45,.7,w);gl_FragColor=vec4(vec3(.06)+vec3(.85)*l,.72);return;}
    vec3 c=vec3(.16,.62,.74)*(.22+.85*d)+vec3(.55,.8,.9)*w*.10*(.2+d);c=mix(c,uHzC*1.05,fr*.75)+vec3(1.,.95,.85)*gl*1.5;gl_FragColor=vec4(c,min(1.,.30+w*.10+fr*.60+gl));}`});
var POOL_RIM=new THREE.MeshStandardMaterial({color:0xd8cfbd,roughness:.8});
{const l0=makeLot;makeLot=function(rec,key){const g=l0(rec,key),F=LF.get(key);if(!F||!F.wt||!F.hs)return g;const wet=(i,j)=>!!F.wt[i+','+j],L=Object.keys(F.wt).map(k=>k.split(',').map(Number)).filter(([i,j])=>i>=0&&j>=0&&i<F.w&&j<F.h&&lvH(F,i,j)<0);if(!L.length)return g;
  const add=(o,own=1)=>{o.userData.own=own;g.add(o);return o;},pos=[],nor=[],uv=[],aw=[],idx=[],ex=F.ex,ez=F.ez,rims=[];
  const quad=(P,n)=>{const k=pos.length/3;for(const[p,u,v,y]of P){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(u,v);aw.push(POOL_Y-y);}idx.push(k,k+1,k+2,k,k+2,k+3);};
  for(const[i,j]of L){const h=lvH(F,i,j);{const y=h+.015;quad([[0,0],[0,1],[1,1],[1,0]].map(([a,b])=>[lp(F,i+a,j+b,y),(i+a)*T,(j+b)*T,y]),F.c);}
    for(const[di,dj,a,b,c,d]of[[1,0,1,0,1,1],[-1,0,0,1,0,0],[0,1,1,1,0,1],[0,-1,0,0,1,0]]){const out=i+di<0||j+dj<0||i+di>=F.w||j+dj>=F.h,q=out?0:lvH(F,i+di,j+dj);
      if(q>h+.01){/* split at the water line, so the light stops there */const n=ex.clone().multiplyScalar(-di).addScaledVector(ez,-dj),U=(u,v)=>(di?j+v:i+u)*T,ys=[h,Math.min(q,POOL_Y),q].filter((y,k,A)=>!k||y>A[k-1]+.001);for(let k=0;k+1<ys.length;k++){const lo=ys[k]+.015,hi=ys[k+1]+.015;quad([[lp(F,i+a,j+b,lo),U(a,b),lo,lo],[lp(F,i+c,j+d,lo),U(c,d),lo,lo],[lp(F,i+c,j+d,hi),U(c,d),hi,hi],[lp(F,i+a,j+b,hi),U(a,b),hi,hi]],n);}}
      if(!wet(i+di,j+dj)&&q>=0)rims.push([i,j,di,dj,q]);}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('aW',new THREE.Float32BufferAttribute(aw,1));G.setIndex(idx);add(new THREE.Mesh(G,poolLine())).receiveShadow=true;
  /* the rim: a flat stone edge, a touch over the water, its corners closed */
  const W=.24/T,O=.05/T,rg=[],RP=[],RN=[],RI=[];const box=(x0,y0,x1,y1,b,t)=>{const V=(x,y,z)=>lp(F,x,y,z),f=(A,n)=>{const k=RP.length/3;for(const p of A){RP.push(p.x,p.y,p.z);RN.push(n.x,n.y,n.z);}RI.push(k,k+1,k+2,k,k+2,k+3);},e=.012/T;
    f([V(x0+e,y0+e,t),V(x0+e,y1-e,t),V(x1-e,y1-e,t),V(x1-e,y0+e,t)],F.c);for(const[p,q,n]of[[[x0,y0],[x1,y0],ez.clone().negate()],[[x1,y1],[x0,y1],ez],[[x0,y1],[x0,y0],ex.clone().negate()],[[x1,y0],[x1,y1],ex]]){f([V(...p,b),V(...p,t-.012),V(...q,t-.012),V(...q,b)],n);const s=([x,y])=>[Math.min(x1-e,Math.max(x0+e,x)),Math.min(y1-e,Math.max(y0+e,y))];f([V(...p,t-.012),V(...s(p),t),V(...s(q),t),V(...q,t-.012)],F.c.clone().add(n).normalize());}};
  const corner=new Set();for(const[i,j,di,dj,q]of rims){const t=q+.075,b=q-.04;if(di){const x=di>0?i+1:i;box(di>0?x-O:x-W,j,di>0?x+W:x+O,j+1,b,t);}else{const y=dj>0?j+1:j;box(i,dj>0?y-O:y-W,i+1,dj>0?y+W:y+O,b,t);}
    /* an outside corner of the pool: the square between two runs */for(const s of[0,1]){const ii=di?i+(di>0?1:0):i+s,jj=dj?j+(dj>0?1:0):j+s,sx=di||(s?1:-1),sy=dj||(s?1:-1);if(!wet(di?i:i+sx,di?j+sy:j)&&!wet(i+(di||sx),j+(dj||sy))){const k=ii+','+jj+sx+sy;if(!corner.has(k)){corner.add(k);box(Math.min(ii,ii+sx*W),Math.min(jj,jj+sy*W),Math.max(ii,ii+sx*W),Math.max(jj,jj+sy*W),b,t);}}}}
  if(RI.length){const Q=new THREE.BufferGeometry();Q.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));Q.setAttribute('normal',new THREE.Float32BufferAttribute(RN,3));Q.setIndex(RI);POOL_RIM.side=THREE.DoubleSide;const o=add(new THREE.Mesh(Q,POOL_RIM));o.castShadow=o.receiveShadow=true;}
  const w=add(new THREE.Mesh(lotGeo(F,L,POOL_Y,true),POOL_M));w.renderOrder=1;w.raycast=()=>{};return g;};}
/* ---- the tool ---- */
function poolHover(P){const F=P.F,L=state.lots[P.lot],i=cl(Math.floor(P.gi),0,F.w-1),j=cl(Math.floor(P.gj),0,F.h-1),fill=LVT==='water',t=Object.keys(poolTiles(L,i,j)).map(k=>k.split(',').map(Number)),wet=!!(L.wt&&L.wt[i+','+j]),ok=t.length&&wet!==fill&&!storeBlocks(P.lot),k='pl'+P.lot+i+','+j+LVT+wet;if(k===hoverKey)return;hoverKey=k;clearGhost();
  setHL(F,i,j,i,j,!ok);if(t.length){hl.geometry.dispose();hl.geometry=lvBy(F,t,.07);}
  setHint(!t.length?(fill?'Lower the ground first, then fill the hole':'No water here'):fill?(wet?'Already full of water':`Fill with water · ${t.length} tile${t.length>1?'s':''} · ${(Math.max(...t.map(q=>-lvH(F,...q)))+POOL_Y).toFixed(2)} m deep`):wet?`Drain the water · ${t.length} tile${t.length>1?'s':''}`:'No water here');}
function poolClick(P){if(storeBlocks(P.lot))return toast('You can only build on your own lot');const L=state.lots[P.lot],F=P.F,i=cl(Math.floor(P.gi),0,F.w-1),j=cl(Math.floor(P.gj),0,F.h-1),t=poolTiles(L,i,j),n=Object.keys(t).length,fill=LVT==='water',wet=!!(L.wt&&L.wt[i+','+j]);
  if(!n)return toast(fill?'Lower the ground first, then fill the hole':'There\'s no water here');if(fill===wet)return toast(fill?'This one is already full':'There\'s no water here');
  begin();changed();if(fill)L.wt={...(L.wt||{}),...t};else{const w={...L.wt};for(const k in t)delete w[k];if(Object.keys(w).length)L.wt=w;else delete L.wt;}rebuild();commit();hoverKey='~';try{sample('props-splash',{g:.5,rate:fill?.8:.6});}catch(e){}toast(fill?'Filled with water':'Drained',true);}
function poolModel(k){const g=new THREE.Group(),M=PIECE_M,b=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q);};b(2,1.1,.4,M.stone,0,.55,-.8);b(.4,1.1,1.6,M.stone,-.8,.55,.0);b(.4,1.1,1.6,M.stone,.8,.55,0);b(1.2,k==='water'?.9:.2,1.4,k==='water'?POOL_MW:M.stoneC,0,k==='water'?.45:.1,.1);return g;}
var POOL_MW=new THREE.MeshStandardMaterial({color:0x58c4e4,roughness:.2});
