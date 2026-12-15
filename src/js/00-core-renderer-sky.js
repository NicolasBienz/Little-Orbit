import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
{
const V3=THREE.Vector3;
let R=10;const WALL_H=3;
/* TESTING ONLY: endless credits while the game is being made. Set to false for release: your account then gets back
   the credits it really had when this was first switched on (kept in profile.devReal) */
const DEV_CREDITS=true,DEV_CR=1e9;
function devTopUp(){if(!DEV_CREDITS||typeof profile==='undefined')return;const c=walletGet();if(profile.devReal==null)profile.devReal=c;if(c<DEV_CR/10)walletSet(DEV_CR);}
/* planet sizes: the first three are the farm planet, 50 m and up is the neon city */
const OLD_LEVELS=[{d:20,p:0,th:'earth'},{d:30,p:3000,th:'earth'},{d:40,p:8000,th:'earth'},{d:50,p:20000,th:'cyber'},{d:100,p:45000,th:'cyber'},{d:200,p:90000,th:'cyber'}];
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-US');

/* ---------- renderer ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false);
renderer.toneMapping=THREE.ACESFilmicToneMapping;
let lotSnap=(()=>{try{return localStorage.getItem('neon-orbit-lotsnap')==='1';}catch(e){return false;}})();
const scene=new THREE.Scene();scene.background=new THREE.Color();
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,7000);
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
/* distance haze: things far away (other planets) go softly out of focus, more the farther they are; the moon and everything nearby stay sharp */
for(const rt of[composer.renderTarget1,composer.renderTarget2]){rt.depthTexture=new THREE.DepthTexture(innerWidth,innerHeight);rt.depthTexture.type=THREE.UnsignedIntType;}composer.setSize(innerWidth,innerHeight);
const farBlur=new ShaderPass({uniforms:{tDiffuse:{value:null},tDepth:{value:null},uNear:{value:.1},uFar:{value:7000},uRes:{value:new THREE.Vector2(innerWidth,innerHeight)},uOn:{value:1},uStart:{value:70},uSpan:{value:420},uMax:{value:5},uNoir:{value:0},uT:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`#include <packing>
 uniform sampler2D tDiffuse,tDepth;uniform float uNear,uFar,uOn,uStart,uSpan,uMax,uNoir,uT;uniform vec2 uRes;varying vec2 vUv;
 float dist(vec2 uv){float d=texture2D(tDepth,uv).x;if(d>=1.)return 1e9;return -perspectiveDepthToViewZ(d,uNear,uFar);}
 float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
 /* the noir look (only on the noir planet): grey ink-on-paper tones, bold black lines wherever depth jumps (silhouettes), film grain, a soft vignette */
 vec4 noir(vec4 c,float z){vec2 px=1.4/uRes;float e=0.,el=0.,g0=lum(c.rgb),zc=min(z,9000.);
  for(int i=0;i<4;i++){vec2 o=i==0?vec2(px.x,0.):i==1?vec2(-px.x,0.):i==2?vec2(0.,px.y):vec2(0.,-px.y);float zz=min(dist(vUv+o),9000.);e=max(e,abs(zz-zc)/max(min(zc,zz),.4));el=max(el,abs(lum(texture2D(tDiffuse,vUv+o).rgb)-g0));}
  float edge=max(smoothstep(.08,.2,e),smoothstep(.22,.4,el)*.7);float g=smoothstep(.04,.9,g0);g=floor(g*5.+.5)/5.*.35+g*.65;g=mix(g,.03,edge);
  float n=fract(sin(dot(vUv*uRes+uT*61.,vec2(12.9898,78.233)))*43758.5453);g+=(n-.5)*.05;vec2 v=vUv-.5;g*=1.-.45*dot(v,v)*1.6;return vec4(vec3(g)*vec3(1.,.985,.95),c.a);}
 void main(){vec4 c=texture2D(tDiffuse,vUv);float z=dist(vUv);
  if(!(uOn<.5||z<uStart||z>2500.)){float r=clamp((z-uStart)/uSpan,0.,1.)*uMax;vec4 acc=c;float w=1.;
   for(int i=0;i<12;i++){float a=float(i)*2.39996,rr=sqrt(float(i)+.5)/3.5*r;vec2 o=vec2(cos(a),sin(a))*rr/uRes;float zz=dist(vUv+o);if(zz<uStart)continue;acc+=texture2D(tDiffuse,vUv+o);w+=1.;}c=acc/w;}
  gl_FragColor=uNoir>.5?noir(c,z):c;}`});
farBlur.render=function(r,wb,rb,dt,m){this.uniforms.tDepth.value=rb.depthTexture;this.uniforms.uT.value=(this.uniforms.uT.value+.37)%100;this.uniforms.uNear.value=camera.near;this.uniforms.uFar.value=camera.far;this.uniforms.uOn.value=(typeof scope!=='undefined'&&scope)?0:1;ShaderPass.prototype.render.call(this,r,wb,rb,dt,m);};
composer.addPass(farBlur);

const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.95,0.55,0.78);composer.addPass(bloom);composer.addPass(new OutputPass());
const amb=new THREE.AmbientLight(0xffffff,1);scene.add(amb);
const sun=new THREE.DirectionalLight(0xffffff,2);scene.add(sun,sun.target);
const rim=new THREE.DirectionalLight(0xffffff,.6);scene.add(rim,rim.target);
/* ---------- a small sun the planet circles, and a little moon ---------- */
const DAY_SEC=480,MOON_SEC=170;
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
function skyUpdate(){const t=performance.now()/1000,a=t/DAY_SEC*Math.PI*2+.7,m=t/MOON_SEC*Math.PI*2;
  sunDir.set(Math.cos(a),.32*Math.sin(a),Math.sin(a)).normalize();
  moonDir.set(Math.cos(m),.45*Math.sin(m+.6),Math.sin(m)).normalize();
  const Rr=Math.max(R,3);sunBall.position.copy(sunDir).multiplyScalar(Rr*30);sunBall.scale.setScalar(Rr*1.15);
  sunGlow.position.copy(sunBall.position);sunGlow.scale.setScalar(Rr*7);
  moon.position.copy(moonDir).multiplyScalar(Rr*3.4);moon.scale.setScalar(Rr*.24);moon.rotation.y=-m;}

