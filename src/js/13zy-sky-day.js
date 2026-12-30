/* ---------- the daytime sky: deeper overhead, light along the horizon, warm where the sun goes down ----------
   SKD.m = one dome behind everything, as the one of the stars (13zy-space): it has only directions, lies at the far end of the depth for every camera, never writes depth. One draw call, no texture.
   It paints no sky of its own: it shades scene.background as that stands in this frame (time of day and height 13e, season and weather 13e4, a boss's anger 13i7), so whoever changes the sky goes on setting that colour.
   SKD.W[world] = [overhead, horizon]: the two colours that belong to the plain day sky (SKY as it is without a season); what is painted is background × colour ÷ plain sky. A world without a line has the first one,
   one with 0 has no dome (Lumbra, Inkwell and the Maze have skies of their own). Clouds, fog and snow take the shading away (all one grey), night too (13zy-space takes over).
   A render with scene.background = null (pictures of planets, the map) gets none. */
var SKD={W:{home:[0x5aaef6,0xdff2ff],sparta:[0x3d8fe6,0xffe9c4],atlantis:[0x2a90ee,0xcdf9fb],pip:[0x5aaef6,0xffeef4],magic:0,noir:0,maze:0},k:0};
{
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},BASE=WXC.sky.clone(),_c=new THREE.Color();
const U={uB:{value:new THREE.Color()},uZ:{value:new V3(1,1,1)},uH:{value:new V3(1,1,1)},uG:{value:new THREE.Vector4()},uUp:{value:new V3(0,1,0)},uSun:{value:new V3(0,1,0)},uDip:{value:0},uA:{value:0}};
const m=SKD.m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:U,
  vertexShader:'uniform float uA;varying vec3 vW;void main(){vW=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*10.,1.);p.z=p.w;gl_Position=uA<.004?vec4(2.,2.,2.,1.):p;}',
  fragmentShader:`uniform vec3 uB,uZ,uH,uUp,uSun;uniform vec4 uG;uniform float uDip,uA;varying vec3 vW;
    void main(){vec3 d=normalize(vW);float s=dot(d,uUp),h=(s+uDip)/(1.+uDip);/* 0 = where the ground ends, 1 = straight up */
      vec3 k=mix(uH,vec3(1.),smoothstep(-.02,.34,h));k=mix(k,uZ,smoothstep(.18,1.,h));vec3 c=uB*k;
      /* the sun low: a warm band along the ground, strongest under the sun */vec3 a=d-uUp*s,b=uSun-uUp*dot(uSun,uUp);float t=dot(a,b)/max(.02,length(a)*length(b))*.5+.5,e=max(0.,h);
      c=mix(c,uG.rgb*(1.15-.5*min(1.,e*2.2)),uG.w*min(1.,exp(-e*e*14.)*(.22+.78*t*t*t)+.42*exp(-e*e*3.)*t*t));
      float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;c*=1.+n*.012;/* no steps in it */
      gl_FragColor=vec4(c,uA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
m.frustumCulled=false;m.renderOrder=-61;m.raycast=()=>{};m.layers.enable(5);m.userData.noShadow=1;m.visible=false;scene.add(m);
m.onBeforeRender=(r,s)=>{U.uA.value=s.background===null?0:SKD.k;U.uB.value.copy(scene.background||BASE);};
const mul=(o,h,k)=>{_c.set(h);o.set(1+(_c.r/BASE.r-1)*k,1+(_c.g/BASE.g-1)*k,1+(_c.b/BASE.b-1)*k);};
SKD.tick=()=>{const w=here(),t=SKD.W[w]===undefined?SKD.W.home:SKD.W[w],l=camera.position.length(),on=t&&theme==='earth'&&!SPC.film&&!(intro&&intro.op)&&!(flight&&flight.boom&&flight.boom.burst)&&!(farBlur.uniforms.uUw.value.w>0);SKD.k=on?1-ss(R*1.6,R*3.2,l):0;m.visible=SKD.k>.004;if(!m.visible)return;
  const up=U.uUp.value.copy(camera.position).divideScalar(l||1),W=typeof WX!=='undefined'&&WX.on&&SSN.on?WX:null,g=W?cl(1-W.k*Math.max(W.ov*1.05,W.fog*1.4,W.fk||0,(W.snow||0)*.5)):w==='atlantis'&&typeof ASTO!=='undefined'?1-.8*cl(ASTO.k||0)/* its storms, 13m9k */:1,q=R/Math.max(l,R+.01);
  U.uDip.value=Math.sqrt(Math.max(0,1-q*q));mul(U.uZ.value,t[0],g);mul(U.uH.value,t[1],g*(.35+.65*LIT.dayK));U.uSun.value.copy(sunDir);
  const e=up.dot(sunDir)+(fp?U.uDip.value*.85:0),dusk=ss(-.24,-.02,e)*(1-ss(.08,.40,e)),b=(.22+.78*LIT.dayK)*1.05,y=ss(-.05,.28,e);/* red right at the ground, then orange, then pale gold */U.uG.value.set(b,b*(.33+.36*y),b*(.12+.30*y),dusk*g*.92);};
{const l0=lightTick;lightTick=function(dt){try{l0(dt);}finally{safe(SKD.tick);}};}
}
