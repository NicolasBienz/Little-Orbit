import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
{
/* floating pictures (sprites) are never aimed at: a raycaster without a camera crashed on them (the icon over a Fabricator) */
THREE.Sprite.prototype.raycast=()=>{};
/* A copy of a thing (clone) takes along only the plain part of its notes (userData). three.js writes all of it out as text and reads it back, other things in there and their pictures included: megabytes for a fridge, and an error for a chicken or a
   fountain (their notes point back at themselves), which stopped the whole game as soon as the Destroy tool touched one */
{let n=0;const P=(v,up)=>{if(v===null||typeof v!=='object')return typeof v==='function'||typeof v==='symbol'?undefined:v;if(ArrayBuffer.isView(v)||++n>20000)return v;if(v.isVector3||v.isVector2||v.isVector4||v.isQuaternion||v.isColor||v.isEuler||v.isMatrix4||v.isMatrix3||v.isBox3)return v.clone();
  const A=Array.isArray(v);if(!A){const p=Object.getPrototypeOf(v);if(p!==Object.prototype&&p!==null)return undefined;}if(up.length>8||up.includes(v))return undefined;up.push(v);let o;if(A){o=new Array(v.length);for(let i=0;i<v.length;i++){const q=P(v[i],up);o[i]=q===undefined?null:q;}}
  else{o={};for(const k in v){const q=P(v[k],up);if(q!==undefined)o[k]=q;}}up.pop();return o;};
 for(const C of[THREE.Object3D,THREE.Material,THREE.Texture]){const f=C.prototype.copy;C.prototype.copy=function(s,...a){const u=s.userData;s.userData={};try{f.call(this,s,...a);}finally{s.userData=u;}n=0;this.userData=u?P(u,[]):{};return this;};}}
/* One thing that goes wrong must never stop the game: every part of a frame (13) runs through this. An error is told once, the rest goes on */
var FERR=new Map();function safe(f,...a){try{return f(...a);}catch(e){const k=f.name||String(f).slice(0,80),n=(FERR.get(k)||0)+1;FERR.set(k,n);if(n===1)console.error(k,e);}}
const V3=THREE.Vector3;
let R=10;const WALL_H=3;
/* ---------- the save store: the only place that reads or writes saved data ----------
   Everything saved goes through STORE, by key ('neon-orbit-...'). It lives in the browser (localStorage); a downloaded version can put real save files
   behind it by setting window.orbitSaves = {get(key) → text or null, set(key,text), del(key), keys()} before the game starts (set must throw if it fails).
   STORE.get(key,def)  what was saved there (parsed), def if nothing is, or if it can't be read: then a copy is kept under key+'-broken', nothing is thrown away
   STORE.set(key,v)    saves v; false if it couldn't be saved (the player is told, once; not with quiet=true, for things that can be made again)
   In the player's account too, on claude.ai: see 04b
   STORE.text / STORE.put   the same with plain text · STORE.del(key) · STORE.keys() */
var SAVED_HERE=window.orbitSaves?'Saved on this computer':'Saved in this browser only';
var CREATIVE=false;/* playing creative mode: 04c */
const STORE=(()=>{let L=null;try{L=window.localStorage;}catch(e){}
  const B=window.orbitSaves||{get:k=>L?L.getItem(k):null,set:(k,t)=>{if(!L)throw new Error('no storage');L.setItem(k,t);},del:k=>{if(L)L.removeItem(k);},keys:()=>L?Object.keys(L):[]};
  let told=false;/* creative mode (04c) is another game: its saves stand beside yours under keys of their own. Shared by both: settings, looks, what you copied, blueprints, the iceberg */
  const SAME=/-settings$|-esc$|-look$|-lotsnap$|-seldef$|-clip$|-bprints?(-|$)|-berg-|-lost$/,K=k=>CREATIVE&&!SAME.test(k)?'neon-orbit-c~'+k.replace('neon-orbit-',''):k;const S={
    text(k){try{const t=B.get(K(k));return t==null?null:t;}catch(e){return null;}},
    get(k,def=null){const t=S.text(k);if(!t)return def;try{const v=JSON.parse(t);return v==null?def:v;}catch(e){console.warn('unreadable save',k,e);try{B.set(K(k)+'-broken',t);}catch(e2){}return def;}},
    put(k,t,quiet){if(S.lock&&!(SAVEG&&SAVEG.behind&&SAME.test(k)))return true;/* 04b: the page is about to start again on another save */try{B.set(K(k),t);return true;}catch(e){console.warn('not saved',k,e);if(!told&&!quiet){told=true;setTimeout(()=>{try{toast('⚠️ Saving failed: there’s no room left for saves'+(window.orbitSaves?'':' in this browser')+'. Free some space so you don’t lose progress',false,9000);}catch(e2){}},0);}return false;}},
    set(k,v,quiet){return S.put(k,JSON.stringify(v),quiet);},
    del(k){try{B.del(K(k));}catch(e){}},keys(){try{return B.keys().filter(k=>k.startsWith('neon-orbit'));}catch(e){return[];}},raw:B/* past the names of creative and the lock: 04d only */};return S;})();
/* ---------- testing ----------
   Nothing is given away in the game itself: endless credits, every skill and every world belong to creative mode (04c). DEV_BUILD gives them to the normal
   game too; only tools/test_build.py turns it on, in its own copy. Accounts from when the game did that get back the credits they really had (profile.devReal, profReal) */
const DEV_BUILD=false;
const DEV_CR=1e9,crFree=()=>CREATIVE||DEV_BUILD;
function profReal(p){if(!DEV_BUILD&&p&&p.devReal!=null){p.credits=p.devReal;delete p.devReal;}return p;}
function devTopUp(){if(!crFree()||typeof profile==='undefined')return;const c=walletGet();if(profile.devReal==null&&!CREATIVE)profile.devReal=c;if(c<DEV_CR/10)walletSet(DEV_CR);}
/* planet sizes: the first three are the farm planet, 50 m and up is the neon city */
const OLD_LEVELS=[{d:20,p:0,th:'earth'},{d:30,p:3000,th:'earth'},{d:40,p:8000,th:'earth'},{d:50,p:20000,th:'cyber'},{d:100,p:45000,th:'cyber'},{d:200,p:90000,th:'cyber'}];
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-US');

/* ---------- renderer ---------- */
const canvas=$('c');/* where it stands on the page, for whoever puts words over the world: asked four times a second or after a change of size. Asking for each word makes the browser lay out the whole page each time */
const CVXR={r:null,t:0,w:0,h:0};function cvRect(){const t=performance.now(),C=CVXR;if(!C.r||t-C.t>250||t<C.t||C.w!==innerWidth||C.h!==innerHeight){C.r=canvas.getBoundingClientRect();C.t=t;C.w=innerWidth;C.h=innerHeight;}return C.r;}
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false);
renderer.toneMapping=THREE.ACESFilmicToneMapping;
/* ---- daylight indoors: every lit material asks a small picture (RM.tex, filled in by 13e2) how much daylight reaches the spot it's drawn at, and which room that is.
   A texel is a third of a tile on one storey of a lot: r = daylight 0..1, g = light bounced round from lamps, b = the room's number (0: outdoors), a = a diagonal wall cuts it.
   Inside, the sky's light is scaled down by it, and a lamp only shines in its own room (its rows at the end of the picture: how much of it gets into every other room).
   uRmA: 4 vec4 for each of the (at most 4) lots near you: up + distance of its floor from the planet's middle, x axis + width, z axis + depth, place in the picture + storeys;
   uRmB: how many lots, 1 = the sun's direct light is dimmed inside too (roofs hidden, or no shadows), light left in a room with none at all, strength of the bounced light */
/* ---- light under water (Atlantis, 13m): the sun gets dimmer and bluer with depth and is broken up into bright lines by the waves (a tiling picture of caustics, two of them
   sliding over each other). l: the radius of the water's surface (0: off), time, how strong the lines are, how much finer they are (0: the sea; lakes and pools 1.5) */
const SEA={l:new Float32Array(4),tex:null},SEA_GLSL=`
uniform vec4 uSeaL;uniform sampler2D uCau[1];
vec3 seaSun(vec3 w,vec3 L){float dp=uSeaL.x-length(w);if(uSeaL.x<.5||dp<=0.)return vec3(1.);vec3 a=normalize(cross(L,vec3(.31,.74,.6))),b=cross(L,a);vec2 q=(vec2(dot(w,a),dot(w,b))+dot(w,L)*vec2(.34,.21)/* a little askew, or a wall that lies along the light gets nothing but long stripes */)*(1.+uSeaL.w);float t=uSeaL.y*(1.+.5*uSeaL.w);
 float c=min(texture2D(uCau[0],q*.115+t*vec2(.011,.017)).r,texture2D(uCau[0],q*.093+vec2(.37,.61)-t*vec2(.015,.009)).r);return exp(-dp*vec3(.030,.013,.010))*mix(1.,.42+3.6*c,uSeaL.z*exp(-dp*.024));}
vec3 seaAmb(vec3 w){float dp=uSeaL.x-length(w);if(uSeaL.x<.5||dp<=0.)return vec3(1.);return exp(-dp*vec3(.019,.0085,.0065))*vec3(.96,1.,1.02);}
`;
{/* the caustics: the classic folded-sine pattern, which repeats exactly every 2 pi */const n=256,D=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const px=(i/n*6.28318)%6.28318-250,py=(j/n*6.28318)%6.28318-250;let ix=px,iy=py,c=1;for(let k=0;k<5;k++){const t=1.7*(1-3.5/(k+1)),a=px+Math.cos(t-ix)+Math.sin(t+iy),b=py+Math.sin(t-iy)+Math.cos(t+ix);ix=a;iy=b;c+=1/Math.hypot(px/(Math.sin(ix+t)/.005),py/(Math.cos(iy+t)/.005));}c/=5;c=1.17-Math.pow(c,1.4);D[j*n+i]=Math.min(255,Math.pow(Math.abs(c),8)*255);}
  const t=SEA.tex=new THREE.DataTexture(D,n,n,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;}
const RM={S:256,n:0,a:new Float32Array(64),b:new Float32Array([0,0,.06,1]),px:new Uint8Array(256*256*4)};
for(let r=0;r<256;r++)RM.px.set([0,255,199,133],(255*256+r)*4);/* row 255, g b a: the colour of the lamps' glow in every room; warm, unless there are coloured LEDs in it (13zx-led); row 254, g: how much of it is coloured */
RM.tex=new THREE.DataTexture(RM.px,RM.S,RM.S);RM.tex.minFilter=RM.tex.magFilter=THREE.NearestFilter;RM.tex.generateMipmaps=false;RM.tex.needsUpdate=true;
if(renderer.capabilities.isWebGL2){const C=THREE.ShaderChunk,rep=(k,a,b)=>{if(!C[k].includes(a))console.warn('room light: '+k);C[k]=C[k].replace(a,b);};
  for(const k of['lambert','phong','standard','physical','toon'])Object.assign(THREE.ShaderLib[k].uniforms,{uRmA:{value:RM.a},uRmB:{value:RM.b},uRmT:{value:[RM.tex]},uSeaL:{value:SEA.l},uCau:{value:[SEA.tex]}});
  C.lights_pars_begin+=SEA_GLSL+`
uniform vec4 uRmA[16];uniform vec4 uRmB;uniform highp sampler2D uRmT[1];float rmId=0.;
vec3 rmLook(vec3 P){for(int i=0;i<4;i++){if(float(i)>=uRmB.x)break;vec4 a=uRmA[i*4],b=uRmA[i*4+1],c=uRmA[i*4+2],d=uRmA[i*4+3];vec3 q=P-a.xyz*a.w;float Y=dot(q,a.xyz);vec2 S=vec2(b.w,c.w),g=vec2(dot(q,b.xyz),dot(q,c.xyz))*1.5+S*.5;float l=max(0.,floor((Y-.06)/3.));if(d.w>.5){/* storeys of 3, 4 or 5 m (04, SH): packed three to a digit */float y=Y-.06,m=d.w;l=0.;for(int s=0;s<6;s++){float e=3.+floor(mod(m+.01,3.));if(y<e)break;y-=e;m=floor((m+.01)/3.);l+=1.;}}
  if(g.x<=0.||g.y<=0.||g.x>=S.x||g.y>=S.y||Y<-3.||l>=d.z)continue;ivec2 o=ivec2(d.xy)+ivec2(0,int(l)*int(S.y)),k=ivec2(g);vec4 t=texelFetch(uRmT[0],o+k,0);
  /* a diagonal wall through this square: the other half belongs to the square beside it */float ta=floor(t.a*255.+.5);if(ta==128.||ta==255.){vec2 f=fract(g);if(ta<200.?f.x>f.y:f.x+f.y<1.){int kx=k.x+(ta<200.?1:-1);if(kx>=0&&kx<int(S.x))t=texelFetch(uRmT[0],o+ivec2(kx,k.y),0);}}
  /* a curved wall through it: the line it takes and which square has the other side are in row 247 (12wa3 cvSquares) */else if(ta>.5){vec4 z=floor(texelFetch(uRmT[0],ivec2(int(ta),247),0)*255.+.5);if(dot(fract(g)-.5,(z.xy-128.)/127.)>z.z/255.)t=texelFetch(uRmT[0],o+k+ivec2(int(mod(z.w,3.))-1,int(z.w/3.)-1),0);}
  /* smoothed over the squares of the same room */vec2 h=g-.5,s=vec2(0.);ivec2 m=ivec2(floor(h));h-=floor(h);float W=0.;for(int j=0;j<4;j++){int jx=j-(j/2)*2,jy=j/2;ivec2 e=m+ivec2(jx,jy);if(e.x<0||e.y<0||e.x>=int(S.x)||e.y>=int(S.y))continue;vec4 u=texelFetch(uRmT[0],o+e,0);if(abs(u.b-t.b)>.002)continue;float z=(jx==1?h.x:1.-h.x)*(jy==1?h.y:1.-h.y);W+=z;s+=u.rg*z;}
  s=W>.05?s/W:t.rg;rmId=floor(t.b*255.+.5);return vec3(s,rmId>.5?1.:0.);}return vec3(1.,0.,0.);}
#if NUM_POINT_LIGHTS > 0
float rmLamp(PointLight L){if(uRmB.x<.5||abs(L.decay-1.25)>.004)return 1.;float n=floor(fract(L.distance)*1000.+.5);if(n<.5||n>8.5)return 1.;return texelFetch(uRmT[0],ivec2(int(rmId),256-int(n)),0).r;}
#endif
/* the light of a coloured LED (13zx-led): a red-brown wall would swallow blue whole, so it is taken for greyer than it is, by k */vec3 rmTone(vec3 c,float k){return mix(c,vec3(dot(c,vec3(.34,.50,.16))+.02),k);}
`;
  rep('lights_fragment_begin','vec3 geometryNormal = normal;','vec3 geometryNormal = normal;\nvec3 rmW=vec3(1.,0.,0.),rmT=vec3(1.,.78,.52),rmD=material.diffuseColor,seaP=vec3(0.);float rmC=0.;if(uSeaL.x>.5)seaP=cameraPosition-vViewPosition*mat3(viewMatrix);if(uRmB.x>.5){rmW=rmLook(cameraPosition+(normal*.16-vViewPosition)*mat3(viewMatrix));if(rmW.y>.004){rmT=texelFetch(uRmT[0],ivec2(int(rmId),255),0).gba;rmC=texelFetch(uRmT[0],ivec2(int(rmId),254),0).g*.6;}}float rmK=mix(uRmB.z,1.,rmW.x);');
  rep('lights_fragment_begin','getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color*=rmLamp(pointLight);material.diffuseColor=rmTone(rmD,clamp((pointLight.decay-1.25)*400.,0.,1.)*.6);');
  rep('lights_fragment_begin','#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )','material.diffuseColor=rmD;\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )');
  rep('lights_fragment_begin','getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color*=mix(1.,mix(min(1.,rmW.x*3.),rmW.x*.4,uRmB.y),rmW.z);\n\t\t#else\n\t\tdirectLight.color*=rmK;\n\t\t#endif\n\t\tif(uSeaL.x>.5)directLight.color*=UNROLLED_LOOP_INDEX==0?seaSun(seaP,directionalLight.direction*mat3(viewMatrix)):seaAmb(seaP);');
  C.lights_fragment_end='vec3 seaK=uSeaL.x>.5?seaAmb(seaP):vec3(1.);\n#if defined( RE_IndirectDiffuse )\n\tirradiance*=seaK;iblIrradiance*=seaK;irradiance=irradiance*rmK+rmT*rmW.y*uRmB.w;iblIrradiance*=rmK;\n#endif\n#if defined( RE_IndirectSpecular )\n\tradiance*=rmK*seaK;clearcoatRadiance*=rmK;\n#endif\n'+C.lights_fragment_end+'\n#if defined( RE_IndirectDiffuse )\n\tif(rmC>0.)reflectedLight.indirectDiffuse+=rmT*(rmW.y*uRmB.w*RECIPROCAL_PI)*(rmTone(material.diffuseColor,rmC)-material.diffuseColor);\n#endif\n';}
let lotSnap=(()=>{try{const v=STORE.text('neon-orbit-lotsnap');return v==='1'||v==='grid'?'grid':v==='mid'?'mid':false;}catch(e){return false;}})();
const scene=new THREE.Scene();scene.background=new THREE.Color();
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,7000);
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
/* distance haze: things far away (other planets) go softly out of focus, more the farther they are; the moon and everything nearby stay sharp */
for(const rt of[composer.renderTarget1,composer.renderTarget2]){rt.depthTexture=new THREE.DepthTexture(innerWidth,innerHeight);rt.depthTexture.type=THREE.UnsignedIntType;}composer.setSize(innerWidth,innerHeight);
/* ambient occlusion from the depth buffer (13e): half resolution, a spiral of samples round each pixel in a world-size
   radius, counted when they rise above the surface (normal rebuilt from the depth of the nearer neighbours, so edges hold) */
const aoMat=new THREE.ShaderMaterial({uniforms:{tDepth:{value:null},tCol:{value:null},uNear:{value:.1},uFar:{value:7000},uR:{value:.75},uN:{value:12},uStr:{value:1},uInvP:{value:new THREE.Vector2(1,1)},uTx:{value:new THREE.Vector2(1/1024,1/1024)},uMode:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`#include <packing>
 uniform sampler2D tDepth,tCol;uniform float uNear,uFar,uR,uN,uStr,uMode;uniform vec2 uInvP,uTx;varying vec2 vUv;
 float vz(vec2 uv){float d=texture2D(tDepth,uv).x;if(d>=1.)return 1e9;return -perspectiveDepthToViewZ(d,uNear,uFar);}
 vec3 vp(vec2 uv,float z){vec2 n=uv*2.-1.;return vec3(n.x*uInvP.x*z,n.y*uInvP.y*z,-z);}
 /* blades of grass (12q9 marks them in the alpha) neither get nor give this shading: they are thinner than its half-size picture, and it broke up into crawling specks */
 bool grs(vec2 uv){return abs(texture2D(tCol,uv).a-.98)<.006;}
 void main(){/* on the depth buffer's own texel centres: a half-res pixel falls exactly between two depth texels, and which one a nearest lookup picks flips row by row (striped bands) */
  vec2 uv0=(floor(vUv/uTx)+.5)*uTx;float z=vz(uv0);if(z>260.||grs(uv0)){gl_FragColor=vec4(1.);return;}vec3 P=vp(uv0,z);
  vec2 ox=vec2(uTx.x,0.),oy=vec2(0.,uTx.y);vec3 pr=vp(uv0+ox,vz(uv0+ox))-P,pl=P-vp(uv0-ox,vz(uv0-ox)),pu=vp(uv0+oy,vz(uv0+oy))-P,pd=P-vp(uv0-oy,vz(uv0-oy));
  vec3 dx=abs(pr.z)<abs(pl.z)?pr:pl,dy=abs(pu.z)<abs(pd.z)?pu:pd;vec3 N=normalize(cross(dx,dy));if(!(dot(N,N)>.5))N=vec3(0.,0.,1.);if(dot(N,P)>0.)N=-N;
  if(uMode>.5){gl_FragColor=uMode<1.5?vec4(N*.5+.5,1.):vec4(fract(P*.5),1.);return;}
  float rad=uR*clamp(z*.04,.35,2.5);vec2 sc=vec2(rad/(z*uInvP.x),rad/(z*uInvP.y))*.5;float k=min(1.,.08/max(sc.y,1e-5));sc*=k;rad*=k;
  /* nine turns and nine distances, laid out 3 x 3: the 3 x 3 blur in farBlur then averages exactly all of them (a free-running pattern left combs along every edge) */
  vec2 t3=mod(floor(gl_FragCoord.xy),3.);float t9=t3.x+3.*t3.y,ign=(mod(t9*4.,9.)+.5)/9.,jr=(mod(t9*2.+4.,9.)+.5)/9.,ao=0.;
  for(int i=0;i<16;i++){if(float(i)>=uN)break;float a=(float(i)+ign)*2.39996+ign*6.2832,r=(float(i)+jr*.9+.05)/uN;vec2 q=uv0+vec2(cos(a),sin(a))*r*sc;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;/* off screen: no data, not occlusion */q=(floor(q/uTx)+.5)*uTx;float zq=vz(q);if(zq>1e8||grs(q))continue;
   vec3 v=vp(q,zq)-P;float vv=dot(v,v),vn=dot(v,N);float f=max(0.,1.-vv/(rad*rad));ao+=f*max(0.,vn-.003*z-.01)/(vv+.03*rad*rad);}
  ao=clamp(1.-uStr*ao*rad*3.6/uN,0.,1.);ao=ao*ao;gl_FragColor=vec4(ao,ao,ao,1.);}`});
const aoQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),aoMat),aoCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);let aoRT=null,postFrame=0;
const SUB_INS='bool subIns(vec3 b){float r=length(b.xy);return b.z>-1.28&&b.z<1.16?r<1.19-.10*max(0.,-b.z-.2)-.25*max(0.,b.z-.75):b.z>=1.16&&(length(vec2(r,(b.z-1.16)*1.28))<.83||b.z<1.28&&r<.98);}';/* inside the submarine's hull, in the boat's metres (13m9l) */
/* a broken pixel (NaN, + or - infinity) spreads through the glow into a big black square on the screen. Looked at bit by bit: some graphics drivers throw a comparison with NaN away. Used wherever a picture is read before it is spread (here and in the bloom) */
const PX_OK='vec3 pxOk(vec3 c){uvec3 b=floatBitsToUint(c)&0x7f800000u;return clamp(vec3(b.x==0x7f800000u?0.:c.x,b.y==0x7f800000u?0.:c.y,b.z==0x7f800000u?0.:c.z),0.,2e4);}';
const farBlur=new ShaderPass({uniforms:{tDiffuse:{value:null},tDepth:{value:null},uNear:{value:.1},uFar:{value:7000},uRes:{value:new THREE.Vector2(innerWidth,innerHeight)},uOn:{value:1},uStart:{value:70},uSpan:{value:420},uMax:{value:5},uNoir:{value:0},uT:{value:0},
  tAO:{value:null},uAOOn:{value:0},uAOStr:{value:1},uAOR:{value:.75},uAOTx:{value:new THREE.Vector2(1/512,1/512)},uInvP:{value:new THREE.Vector2(1,1)},
  uHazeC:{value:new THREE.Color()},uHazeK:{value:0},uHazeMax:{value:.4},uHazeZ:{value:200},uSunUV:{value:new THREE.Vector3()},uShaftK:{value:0},uShaftC:{value:new THREE.Color(1,.9,.7)},uShaftN:{value:0},uDbg:{value:0},/* under water (13m): which way is up + how thick the water is; the colour straight ahead, overhead, below; the sun's direction + how strong its rays are */uUw:{value:new THREE.Vector4()},uUwC:{value:new THREE.Color()},uUwT:{value:new THREE.Color()},uUwB:{value:new THREE.Color()},uUwL:{value:new THREE.Vector4()},uUwS:{value:0},/* the waterline across the picture (13zz5b): on, height of the eye over the surface, time, light · drops on the picture: how wet, seconds since he came up */uWl:{value:new THREE.Vector4()},uWet:{value:new THREE.Vector4(0,9,0,0)},/* from inside the submarine with your eye over the water (13m9n): up + how high, view → boat */uSbV:{value:new THREE.Vector4()},uSbM:{value:new THREE.Matrix4()}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`#include <packing>
 uniform sampler2D tDiffuse,tDepth,tAO;uniform float uNear,uFar,uOn,uStart,uSpan,uMax,uNoir,uT,uAOOn,uAOStr,uHazeK,uHazeMax,uHazeZ,uShaftK,uShaftN;uniform vec2 uRes,uAOTx;uniform vec3 uHazeC,uSunUV,uShaftC;uniform float uDbg,uUwS;uniform vec4 uUw,uUwL,uWl,uWet;uniform vec3 uUwC,uUwT,uUwB;uniform vec2 uInvP;uniform vec4 uSbV;uniform mat4 uSbM;varying vec2 vUv;
 ${SUB_INS}${PX_OK}
 float wh(float x){return fract(sin(x*127.1)*43758.5453);}float wn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(wh(i),wh(i+1.),f);}
 float dist(vec2 uv){float d=texture2D(tDepth,uv).x;if(d>=1.)return 1e9;return -perspectiveDepthToViewZ(d,uNear,uFar);}
 float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
 /* the occlusion, blurred over 3×3 half-resolution texels, keeping to texels at about the same depth */
 float aoAt(vec2 uv,float z){float s=0.,w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=vec2(float(i),float(j))*uAOTx;float a=texture2D(tAO,uv+o).r,zz=dist(uv+o);float ww=exp(-abs(zz-z)/(z*.04+.04));s+=a*ww;w+=ww;}return s/max(w,1e-4);}
 /* the noir look (only on the noir planet): grey ink-on-paper tones, bold black lines wherever depth jumps (silhouettes), film grain, a soft vignette */
 vec4 noir(vec4 c,float z){vec2 px=(uNoir>1.5?.9+1.5*smoothstep(26.,3.,z):1.4)/uRes;float e=0.,el=0.,g0=lum(c.rgb),zc=min(z,9000.);
  for(int i=0;i<4;i++){vec2 o=i==0?vec2(px.x,0.):i==1?vec2(-px.x,0.):i==2?vec2(0.,px.y):vec2(0.,-px.y);float zz=min(dist(vUv+o),9000.);e=max(e,abs(zz-zc)/max(min(zc,zz),.4));el=max(el,abs(lum(texture2D(tDiffuse,vUv+o).rgb)-g0));}
  float edge=max(smoothstep(.08,.2,e),smoothstep(.22,.4,el)*(uNoir>1.5?0.:.7));if(uNoir>1.5)edge*=1.-smoothstep(.86,.97,g0);float g=smoothstep(.04,.9,g0);if(uNoir<1.5)g=floor(g*5.+.5)/5.*.35+g*.65;else{g=g0*1.12;g*=1.+.018*sin(uT*37.)*sin(uT*11.);}g=mix(g,.03,edge);
  float n=fract(sin(dot(vUv*uRes+uT*61.,vec2(12.9898,78.233)))*43758.5453);g+=(n-.5)*.05;vec2 v=vUv-.5;g*=1.-.45*dot(v,v)*1.6;/* the one colour there is: what's painted pure magenta comes out red (13s9d) */if(c.g<.10*c.r&&c.b>.85*c.r&&c.b<1.18*c.r&&c.r>.45)return vec4(vec3(.80,.07,.05)*(1.-.8*edge)*(.92+(n-.5)*.1),c.a);return vec4(vec3(g)*vec3(1.,.985,.95),c.a);}
 /* water on the picture after coming up: a sheet that runs off at once, then drops that slide down and shrink. xy: where to look instead, z: light, w: dark */
 vec4 wetAt(vec2 u){vec2 as=vec2(uRes.x/uRes.y,1.),o=vec2(0.);float t=uWet.y,li=0.,dk=0.,sh=smoothstep(.55,0.,t);o+=sh*.016*vec2(sin(u.y*9.+t*21.+sin(u.x*7.)*1.4),cos(u.x*11.-t*17.));
  for(int l=0;l<2;l++){float n=l==0?5.:10.;vec2 g=u*as*n;float cx=floor(g.x),s1=wh(cx*3.7+float(l)*17.);g.y+=s1*3.+t*(.05+.55*s1*s1)*(l==0?1.:.5);vec2 id=floor(g),f=fract(g)-.5;float r1=wh(id.x*1.7+id.y*9.13+float(l)*31.),r2=wh(id.x*5.3+id.y*3.71+7.);if(r1>(l==0?.34:.26))continue;
   vec2 q=f-(vec2(r2,wh(r2*91.))-.5)*.46;float r=(.09+.17*r2)*smoothstep(0.,.45,uWet.x*1.45-r1);q.y*=q.y>0.?.72:1.08;q.x*=1.+.05*sin(q.y*21.+r1*20.);float d=length(q)/max(r,1e-3);if(r<.012||d>1.)continue;
   o-=q/as/n*(1.2+1.5*d*d);float w=.9*fwidth(g.y)/r;dk+=smoothstep(.74-w,1.,d)*.55;li+=smoothstep(.20+w,.20-w,length(q/r-vec2(-.34,.38)))*.9+smoothstep(.95,.70,d)*smoothstep(.45,.75,d)*smoothstep(.1,-.8,q.y/r)*.35;}
  return vec4(o,li,dk);}
 void main(){vec2 uv=vUv;vec4 wt=vec4(0.);if(uWet.x>.001){wt=wetAt(vUv);uv=abs(vUv+wt.xy);uv=clamp(1.-abs(1.-uv),.001,.999);/* mirrored at the rim: held there it drew streaks */}vec4 c=texture2D(tDiffuse,uv);float z=dist(uv);c.rgb=pxOk(c.rgb);
  if(!(uOn<.5||z<uStart||z>2500.)){float r=clamp((z-uStart)/uSpan,0.,1.)*uMax;vec4 acc=c;float w=1.;
   for(int i=0;i<12;i++){float a=float(i)*2.39996,rr=sqrt(float(i)+.5)/3.5*r;vec2 o=vec2(cos(a),sin(a))*rr/uRes;float zz=dist(vUv+o);if(zz<uStart)continue;acc.rgb+=pxOk(texture2D(tDiffuse,vUv+o).rgb);w+=1.;}c=acc/w;}
  /* occlusion darkens corners and contacts; bright glowing things (neon, lamps) are left as they are */
  /* under water only as far as the haze lets you see it */if(uAOOn>.5&&z<260.&&z*uUw.w<1.5){float a=aoAt(uv,z);c.rgb*=mix(1.,a,(1.-smoothstep(1.,3.,lum(c.rgb)))*uAOStr*smoothstep(1.5,.8,z*uUw.w));}
  /* air: far ground fades a little towards the sky's colour (not the sky itself, not other planets) */
  if(uUw.w>0.){/* under water everything fades into the blue with distance, lighter overhead and darker below; rays of light fan out from where the sun is */vec3 e=vec3((uv*2.-1.)*uInvP,-1.),v=normalize(e);float h=dot(v,uUw.xyz),zz=min(z,900.)*length(e);vec3 fc=h>0.?mix(uUwC,uUwT,h*h*(1.6-.6*h)):mix(uUwC,uUwB,min(1.,-h*1.5));
   float s=dot(v,uUwL.xyz);if(uUwL.w>.002){vec3 a=normalize(cross(uUwL.xyz,vec3(.3,.9,.2))),b=cross(uUwL.xyz,a),q=v-uUwL.xyz*s;float an=atan(dot(q,a),dot(q,b)),r=length(q);float ry=wn(an*7.+uUwS*.11)*wn(an*15.-uUwS*.17+3.)*1.6+.5*wn(an*31.+uUwS*.2);ry*=smoothstep(.0,.35,r);float g=smoothstep(-.35,1.,s);fc+=uUwT*uUwL.w*g*g*(.30*ry*ry*1.7+.9*pow(max(s,0.),18.));}
   fc=mix(fc,c.rgb,exp(-zz*uUw.w));if(uWl.x>.5){/* the eye is at the surface: only what lies under the line is in the water, with a bright edge where it clings to the glass */float hh=uWl.y+h*length(e)*.24+.007*sin(e.x*6.+uWl.z*2.1)+.003*sin(e.x*17.-uWl.z*3.3),aa=max(fwidth(hh)*.8,1e-4);c.rgb=mix(fc,c.rgb,smoothstep(-aa,aa,hh));
    float b=smoothstep(.017,.004,abs(hh+.004));c.rgb=mix(c.rgb,c.rgb*.62+uUwT*.10,b);c.rgb+=(uUwT*.9+.05*uWl.w)*smoothstep(.0045,.0,abs(hh-.004));}else c.rgb=fc;}
  bool sb=false;if(uSbV.w>0.&&uUw.w<=0.){/* what the window shows below the waterline: the sea, not the air */vec3 e=vec3((vUv*2.-1.)*uInvP,-1.);float dn=-dot(e,uSbV.xyz);if(dn>.0005){float t=uSbV.w/dn;vec3 q=(uSbM*vec4(e*t,1.)).xyz;vec3 w=(uSbM*vec4(e*min(z,900.),1.)).xyz;if(z>t&&subIns(q)&&!(length(w.xy)<1.26&&w.z<1.32&&w.z>-1.5)){sb=true;float l=length(e);vec3 fc=mix(uUwC,uUwB,min(1.,dn/l*1.5));c.rgb=mix(fc,c.rgb*vec3(.72,.95,.98),exp(-(min(z,900.)-t)*l*.05));}}}
  if(uUw.w<=0.&&z<uHazeZ&&!sb){float h=(1.-exp(-z*uHazeK))*uHazeMax;c.rgb=mix(c.rgb,uHazeC,h);}
  /* light shafts: march towards the sun on screen, gathering bright sky; anything in the way leaves a darker ray */
  if(uShaftK>0.&&uSunUV.z>.5&&uShaftN>.5){vec2 dl=uSunUV.xy-vUv;float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),acc=0.;
   for(int i=0;i<28;i++){if(float(i)>=uShaftN)break;float t=(float(i)+ign)/uShaftN;vec2 p=vUv+dl*t;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)continue;float sk=dist(p)>uHazeZ*1.5?1.:0.;acc+=sk*min(lum(pxOk(texture2D(tDiffuse,p).rgb)),3.)*(1.-.5*t);}
   acc/=uShaftN;float fall=exp(-length(dl*vec2(uRes.x/uRes.y,1.))*2.4);c.rgb+=uShaftC*acc*fall*uShaftK;}
  if(uWet.x>.001)c.rgb=c.rgb*(1.-min(.6,wt.w))+(uHazeC*.55+.10)*wt.z;
  c.a=1.;gl_FragColor=uNoir>.5?noir(c,z):c;gl_FragColor.rgb=pxOk(gl_FragColor.rgb);if(uDbg>.5)gl_FragColor=vec4(vec3(z<260.?aoAt(vUv,z):1.),1.);if(uDbg>1.5)gl_FragColor=vec4(texture2D(tAO,vUv).rgb,1.);if(uDbg>2.5)gl_FragColor=vec4(fract(z*.5),fract(z*.05),z>1e8?1.:0.,1.);if(uDbg>3.5)gl_FragColor=vec4(z/100.,fract(z),texture2D(tDepth,vUv).x>.999?1.:0.,1.);}`});
farBlur.render=function(r,wb,rb,dt,m){const U=this.uniforms;U.tDepth.value=rb.depthTexture;U.uT.value=(U.uT.value+.37)%100;U.uNear.value=camera.near;U.uFar.value=camera.far;U.uOn.value=(typeof scope!=='undefined'&&scope&&!scope.near)||SPC.out>.5?0:1;
  if(U.uAOOn.value>.5){const w=Math.max(1,rb.width>>1),h=Math.max(1,rb.height>>1);if(!aoRT||aoRT.width!==w||aoRT.height!==h){if(aoRT)aoRT.dispose();aoRT=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,type:THREE.HalfFloatType});}
    const A=aoMat.uniforms;A.tDepth.value=rb.depthTexture;A.tCol.value=rb.texture;A.uNear.value=camera.near;A.uFar.value=camera.far;A.uInvP.value.copy(U.uInvP.value);A.uTx.value.set(1/rb.width,1/rb.height);A.uR.value=U.uAOR.value;
    r.setRenderTarget(aoRT);r.render(aoQuad,aoCam);U.tAO.value=aoRT.texture;U.uAOTx.value.set(1/w,1/h);}
  if((postFrame++%15)===0&&typeof litMeasure==='function')try{litMeasure(rb.texture);}catch(e){}
  ShaderPass.prototype.render.call(this,r,wb,rb,dt,m);};
composer.addPass(farBlur);

const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.6,0.5,0.82);{const m=bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace('void main()',PX_OK+'void main()').replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv );texel=vec4(pxOk(texel.rgb),1.);');}composer.addPass(bloom);composer.addPass(new OutputPass());
/* anti-aliasing (SMAA) on the finished picture: the composer's buffers have no multisampling, so every edge (shorelines,
   outlines, silhouettes) came out jagged. Off on the Low setting (13e gfxApply) */
const smaa=new SMAAPass(innerWidth*renderer.getPixelRatio(),innerHeight*renderer.getPixelRatio());composer.addPass(smaa);
const amb=new THREE.AmbientLight(0xffffff,1);scene.add(amb);
const sun=new THREE.DirectionalLight(0xffffff,2);scene.add(sun,sun.target);
const rim=new THREE.DirectionalLight(0xffffff,.6);scene.add(rim,rim.target);
/* ---------- a small sun the planet circles, and a little moon ---------- */
const MOON_SEC=170;/* the sun is the middle of every world's orbit (13d) */
const glowTexC=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.18,'rgba(255,225,150,.85)');g.addColorStop(.45,'rgba(255,170,80,.25)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.MeshBasicMaterial({color:new THREE.Color(4,3.4,2.2),fog:false}));
const sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexC,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
scene.add(sunBall,sunGlow);
const moonTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#9a9690';x.fillRect(0,0,512,256);
  const id=x.getImageData(0,0,512,256),d=id.data;for(let i=0;i<512*256;i++){const n=(Math.random()-.5)*22;d[i*4]+=n;d[i*4+1]+=n;d[i*4+2]+=n;}x.putImageData(id,0,0);
  for(let k=0;k<9;k++){x.fillStyle=`rgba(70,68,66,${.25+Math.random()*.25})`;x.beginPath();x.ellipse(Math.random()*512,40+Math.random()*176,30+Math.random()*60,20+Math.random()*40,Math.random()*3,0,6.3);x.fill();}
  for(let k=0;k<160;k++){const cx=Math.random()*512,cy=Math.random()*256,r=1.5+Math.pow(Math.random(),3)*22;x.fillStyle='rgba(55,52,50,.55)';x.beginPath();x.arc(cx,cy,r,0,6.3);x.fill();x.strokeStyle='rgba(205,200,192,.6)';x.lineWidth=Math.max(1,r*.18);x.beginPath();x.arc(cx-r*.12,cy-r*.12,r,3.4,5.9);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const moon=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),new THREE.MeshStandardMaterial({map:moonTex,bumpMap:moonTex,bumpScale:2,roughness:1,metalness:0}));scene.add(moon);
const sunDir=new V3(1,0,0),moonDir=new V3(0,0,1);
function skyUpdate(){const S=orbSun(),d=S.length(),m=((orbNow()/MOON_SEC)%1)*Math.PI*2;sunDir.copy(S).divideScalar(d);sunBall.position.copy(S);sunBall.scale.setScalar(SUN_R);
  /* its glow: wide on the near worlds, still a clear star on the far ones */sunGlow.position.copy(S);sunGlow.scale.setScalar(d*.20+SUN_R*2.6);
  moonDir.set(Math.cos(m),.45*Math.sin(m+.6),Math.sin(m)).normalize();const Rr=Math.max(R,3);
  moon.position.copy(moonDir).multiplyScalar(Rr*3.4);moon.scale.setScalar(Rr*.24);moon.rotation.y=-m;}

