/* ---------- clothes in first person: sleeves and gloves ---------- (13zy-cl-1fp; notes/clothes.md, "First person")
   Every bare arm in first person is a hose or a tube whose uv.x runs from the hand (0) to the shoulder (1) and wears ARM_M (12m) or has userData.arm; every glove is a material whose uCol was his white (#fffdf3).
   Nobody has to ask for anything: right before the hands are drawn (vmRenderPass, invhDraw, and CLO.fpTick for the hands in the world) CLO.fpDress(root) goes through what is visible there and hangs a sleeve on each arm (a child of its own, same points, pushed out in the shader) and colours each glove.
   What the sleeve looks like is read from the garment itself (CLO.fpOf(geo): how far down the arm it reaches, the fabric that covers most of the forearm, the one at its edge), so a new garment needs nothing. A garment or style can say it by hand: fp:{t, f, c} (t 0 shoulder..1 wrist, f, c places in its fabric list), fp:0 = no sleeve.
   The cloth is drawn by the kit's own shader (CLO.FS): the same weave and pattern as on his body, flat as a drawing like the hands. While a bandage is wound the sleeve is rolled up. A long glove goes up over the arm the same way, a wristband sits on it. */
{
const HOSE=.44,SC=1.12;/* the length of such an arm, and how much bigger it is than his (1 = his height) */
const zero=()=>new THREE.Vector4();
const mkU=()=>({a:{value:[zero(),zero(),zero()]},b:{value:[zero(),zero(),zero()]}});
const FSF=()=>CLO.FS.replace('flat varying vec4 vF0,vF1,vF2;varying vec4 vCu;varying vec3 vPo,vLo;varying float vPt;','varying vec3 vViewPosition;vec4 vF0,vF1,vF2,vCu;vec3 vPo;');
const OUT='vec3 fin(vec3 c,vec3 N,vec3 G){float l=dot(G,normalize(vec3(.35,.80,.45)));c*=1.12*mix(.80,1.,smoothstep(-.22,-.10,l))*(1.+.55*dot(N-G,normalize(vec3(.2,.8,.5))));return pow(clamp(c,0.,1.),vec3(1./2.2));}\n';
/* a sleeve: U = {uR: [from, to, how wide the edge is, how far out], uE: [edge's extra, folds, ..]} */
const matS=()=>{const X=mkU(),U={uA:X.a,uB:X.b,uR:{value:new THREE.Vector4(0,2,.07,.008)},uE:{value:new THREE.Vector4(.002,1,0,0)},uHero:{value:0},uNoHd:{value:0}};
 const m=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`uniform vec4 uR,uE;varying vec3 vViewPosition;varying vec3 vNo;varying vec2 vU;void main(){vU=uv;float e=smoothstep(uR.x+uR.z+.012,uR.x+uR.z-.002,uv.x),a=uv.y*6.2832;vec3 p=position+normal*(uR.w+uE.x*e+uE.y*(1.-e)*.0035*(sin(uv.x*46.+2.*sin(a))*.6+sin(a*3.+uv.x*19.)*.5)*smoothstep(0.,.2,uv.x));vNo=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(p,1.);vViewPosition=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:FSF()+OUT+`uniform vec4 uA[3],uB[3],uR,uE;varying vec3 vNo;varying vec2 vU;void main(){if(vU.x<uR.x||vU.x>uR.y)discard;vec3 V=normalize(vViewPosition),G=normalize(vNo);bool in_=dot(G,V)<0.&&!gl_FrontFacing;float w=fwidth(vU.x),e=uR.x+uR.z;bool ed=vU.x<e;
   vF0=ed?uB[0]:uA[0];vF1=ed?uB[1]:uA[1];vF2=ed?uB[2]:uA[2];float a=vU.y*6.2832,r=.036;vCu=vec4(vU.y*6.2832*r/${SC.toFixed(3)},-vU.x*${(HOSE/SC).toFixed(4)},1.,0.);vPo=vec3(cos(a)*r,vU.x*${(HOSE/SC).toFixed(4)},sin(a)*r);vec3 N=G;vec3 c=cloth(N,V);
   float k=1.-smoothstep(w*.8,w*2.2+.002,abs(vU.x-e));/* the seam above the edge */c=fin(c,N,G);c*=1.-.62*k;c=mix(c,vec3(.082,.063,.051),1.-smoothstep(.005,.007+w,vU.x-uR.x));if(uR.y<1.)c=mix(c,vec3(.082,.063,.051),1.-smoothstep(.005,.007+w,uR.y-vU.x));if(in_)c*=.42;gl_FragColor=vec4(c,1.);}`,extensions:{derivatives:true}});return m;};
const inkS=U=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:`uniform vec4 uR,uE;varying float vX;void main(){vX=uv.x;float e=smoothstep(uR.x+uR.z+.012,uR.x+uR.z-.002,uv.x),a=uv.y*6.2832;vec3 p=position+normal*(uR.w+uE.x*e+uE.y*(1.-e)*.0035*(sin(uv.x*46.+2.*sin(a))*.6+sin(a*3.+uv.x*19.)*.5)*smoothstep(0.,.2,uv.x)+.0045*(.75+.4*sin(uv.x*61.)*sin(a*2.+uv.x*37.)));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform vec4 uR;varying float vX;void main(){if(vX<uR.x-.004||vX>uR.y+.004)discard;gl_FragColor=vec4(.08,.06,.05,1.);}`});
/* ---- what the garment itself says ---- */
const area=(P,a,b,c)=>{const x=P.getX(b)-P.getX(a),y=P.getY(b)-P.getY(a),z=P.getZ(b)-P.getZ(a),u=P.getX(c)-P.getX(a),v=P.getY(c)-P.getY(a),w=P.getZ(c)-P.getZ(a);return Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u);};
CLO.fpOf=g=>{if(g.fp!==undefined)return g.fp;const A=g.g.attributes,B=A.aBs,P=A.position,W=A.aCf,Pt=A.aPart,I=g.g.index,T=[],top=(m)=>{let b=-1,v=0;for(const k in m)if(m[k]>v){v=m[k];b=+k;}return b;};
 const arm=i=>{const p=Pt.getX(i);if(p>.5&&p<8.5&&!(p>4.5&&p<6.5))return null;const q=CLO.m.toArm(B.getX(i),B.getY(i),B.getZ(i));return Math.hypot(q[1],q[2])<.075&&(W.getW(i)>.6||p>4.5)?q[0]:null;};let t1=0;for(let i=0;i<g.n;i++){const t=arm(i);T.push(t);}
 /* how far down: where the last tenth of its surface ends (a cuff link doesn't count) */const H=new Float32Array(26),mn_={},ed={},gl={},gc={};let gt=0,ga=0,gmax=0;const tri=(i,f)=>f(I.getX(i),I.getX(i+1),I.getX(i+2));
 for(let i=0;i<I.count;i+=3)tri(i,(a,b,c)=>{if(W.getY(a)>5)return;const s=area(P,a,b,c),t=T[a];if(t!=null){H[Math.max(0,Math.min(25,Math.floor(t*20)))]+=s;}const p=Pt.getX(a);if(p>2.5&&p<4.5){const q=CLO.m.toArm(P.getX(a),P.getY(a),P.getZ(a))[0],f=W.getX(a);ga+=s;(q<1.05?gc:gl)[f]=((q<1.05?gc:gl)[f]||0)+s;if(q<1.0){gt+=s;gmax=Math.max(gmax,1-q);}}});
 const full=Math.max(...H.slice(4,14),1e-9);for(let k=25;k>=0;k--)if(H[k]>full*.25){t1=(k+1)/20;break;}
 let te=0;for(let i=0;i<g.n;i++)if(T[i]!=null&&T[i]<=t1+.03)te=Math.max(te,T[i]);
 for(let i=0;i<I.count;i+=3)tri(i,(a,b,c)=>{if(W.getY(a)>5||T[a]==null)return;const s=area(P,a,b,c),f=W.getX(a),t=(T[a]+T[b]+T[c])/3;if(t>te-.10)ed[f]=(ed[f]||0)+s;if(t>.3&&t<te-.12)mn_[f]=(mn_[f]||0)+s;});
 const f=top(mn_),c=top(ed);return g.fp={t:f<0?0:te,f,c:c<0?f:c,gf:top(gl),gc:top(gc),gt:gt>ga*.02?gmax:0,ga};};
/* ---- what he has on his arms now ---- */
const S={k:'',sl:null,gl:null,wr:null};CLO.fpS=S;
const fabs=(g,cols,i,X)=>{const u=CLO.fabU(g,cols);['uF0','uF1','uF2'].forEach((n,j)=>X.value[j].copy(u[n].value[Math.max(0,i)]));};
const piece=(w,sl)=>{const q=w&&w[sl],f=q&&CLO.find(q[0],q[1]);if(!f||f[0].slot!==sl||f[0].old)return null;const g=CLO.geo(f[0].id,f[1].id),h=f[1].fp??f[0].fp,o={...CLO.fpOf(g),...(h&&typeof h==='object'?h:{})};if(h===0)o.t=0;return{g,o,cols:f[1].c.map((v,i)=>(q[2]&&q[2][i])||v)};};
const mats={};const M=n=>mats[n]||(mats[n]=(()=>{const m=matS();return{m,k:inkS(m.uniforms),on:0};})());
CLO.fpLook=()=>{const T=TOON.av||TOON.inv,st={},w=typeof fp!=='undefined'&&fp?CLO.wearNow(T||{own:1},st):CLO.me.wear,k=(typeof profile!=='undefined'&&profile&&profile.armor&&T&&T.armK?'a':'')+JSON.stringify(w||0);if(k===S.k)return S;S.k=k;S.sl=S.gl=S.wr=null;for(const n in mats)mats[n].on=0;if(k[0]==='a')return S;
 const hd=CLO.hidden(w);let b=null;for(const sl of['top','full','coat']){if(hd.has(sl))continue;const p=piece(w,sl);if(p&&p.o.t>.60&&(!b||p.o.t>b.p.o.t-.06))b={sl,p};}
 if(b){const X=M('sl'),{g,o,cols}=b.p,U=X.m.uniforms,co=b.sl==='coat';X.on=1;fabs(g,cols,o.f,U.uA);fabs(g,cols,o.c,U.uB);S.sl=X;S.u0=Math.max(.012,(.99-o.t)*1.55);U.uR.value.set(S.u0,2,.085,co?.0135:.0085);U.uE.value.set(o.c!==o.f?.0008:.0014,co?1.3:.8,0,0);}
 const G=piece(w,'gloves');if(G&&G.o.gf>=0){S.gl={g:G.g,cols:G.cols,f:G.o.gf};S.gu={value:[zero(),zero(),zero()]};fabs(G.g,G.cols,G.o.gf,S.gu);if(G.o.gt>.12){const X=M('gl'),U=X.m.uniforms;X.on=1;fabs(G.g,G.cols,G.o.gc<0?G.o.gf:G.o.gc,U.uA);fabs(G.g,G.cols,G.o.gc<0?G.o.gf:G.o.gc,U.uB);U.uR.value.set(-.02,Math.min(.6,G.o.gt*1.4),.0,b&&b.sl==='coat'?.006:.013);U.uE.value.set(0,.5,0,0);S.gs=X;}else S.gs=null;}else S.gs=null;
 return S;};
/* ---- the arms ---- */
const isArm=o=>o.userData.arm||o.material===ARM_M||o.geometry.userData.hose&&o.geometry.attributes.uv&&!o.userData.slv&&o.material.side!==THREE.BackSide&&o.material!==INK_ARM;
const shell=(o,X,n)=>{const L=o.userData.slvs||(o.userData.slvs={});let s=L[n];if(!X){if(s)s.visible=false;return;}if(!s){s=L[n]=new THREE.Mesh(o.geometry,X.m);const k=new THREE.Mesh(o.geometry,X.k);for(const q of[s,k]){q.frustumCulled=false;q.raycast=()=>{};q.userData.slv=1;q.userData.fpHand=o.userData.fpHand;q.layers.mask=o.layers.mask;}s.add(k);o.add(s);}if(s.geometry!==o.geometry){s.geometry=o.geometry;s.children[0].geometry=o.geometry;}if(!o.geometry.attributes.uv){s.visible=false;return;}s.visible=true;};
/* ---- the gloves ---- the material keeps its own shader; only its colour becomes the cloth */
const WH=new THREE.Color('#fffdf3'),WH2=new THREE.Color('#fffdf3').convertLinearToSRGB(),near=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)<.006;
const glove=m=>{const U=m.uniforms;if(!U||!U.uCol||!m.isShaderMaterial)return;let q=m.userData.glv;if(q===undefined)q=m.userData.glv=near(U.uCol.value,WH)||near(U.uCol.value,WH2)?{v:m.vertexShader,f:m.fragmentShader,c:U.uCol.value.clone(),on:0}:0;if(!q)return;const on=!!S.gl;
 if(on){U.uGf=S.gu;}if(q.on===on)return;q.on=on;if(!on){m.vertexShader=q.v;m.fragmentShader=q.f;m.needsUpdate=true;return;}if(!q.v2){const f=q.f.replace(/^#define[^\n]*\n/,'');q.v2=q.v.replace('void main(){','varying vec3 vPg,vViewPosition;void main(){vPg=position;vViewPosition=-(modelViewMatrix*vec4(position,1.)).xyz;');
   const i=f.indexOf('void main(){');q.f2=(q.f.match(/^#define[^\n]*\n/)||[''])[0]+FSF()+OUT+'varying vec3 vPg;uniform vec4 uGf[3];'+f.slice(0,i)+'void main(){vec3 gN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));gN=-gN*sign(gN.z+1e-6)*-1.;vec3 gO=abs(normalize(cross(dFdx(vPg),dFdy(vPg))));vF0=uGf[0];vF1=uGf[1];vF2=uGf[2];vec3 gp=vPg/1.12;vCu=vec4(gO.x>gO.y&&gO.x>gO.z?gp.zy:gO.y>gO.z?gp.xz:gp.xy,1.,0.);vPo=gp;vec3 gG=gN;vec3 gCl=fin(cloth(gN,normalize(vViewPosition)),gN,gG);'+f.slice(i+12).replace(/\buCol\b/g,'gCl');}
 m.vertexShader=q.v2;m.fragmentShader=q.f2;m.needsUpdate=true;};
const go=o=>{if(!o.visible)return;if(o.isMesh&&!o.userData.slv){const m=o.material;if(isArm(o)){shell(o,S.sl,'sl');shell(o,S.gs,'gl');}else if(m&&m.isShaderMaterial)glove(m);}for(const c of o.children)go(c);};
CLO.fpDress=root=>{if(!root)return;const A=S.sl||S.gl||S.was;go(root);S.was=!!(S.sl||S.gl);if(S.sl){const b=typeof UVM!=='undefined'&&UVM.g&&UVM.g.visible&&UVM.k==='bandage'&&typeof VIT!=='undefined'&&VIT.use,U=S.sl.m.uniforms.uR.value,t=b?.72:S.u0;U.x+=(t-U.x)*(Math.abs(t-U.x)<.003?1:.16);}return A;};
let bad=0;const safe_=f=>{if(bad)return;try{f();}catch(e){bad=1;console.error('clothes, first person',e);}};
{const v0=vmRenderPass;vmRenderPass=function(m){if(!m)safe_(()=>{CLO.fpLook();CLO.fpDress(vmCam);});return v0.apply(this,arguments);};}
{const d0=invhDraw;invhDraw=function(){safe_(()=>{CLO.fpLook();CLO.fpDress(INVH.sc);});return d0.apply(this,arguments);};}
/* hands that stand in the world: the finger on the cockpit's keys (13j), the telephone (13zy-phone-use), others that ask CLO.fpAdd(root) */
const RT=new Set();CLO.fpAdd=g=>{RT.add(g);};
CLO.fpTick=()=>{if(!RT.size)return;safe_(()=>{CLO.fpLook();for(const g of RT)if(g.parent&&g.visible)CLO.fpDress(g);});};
}
