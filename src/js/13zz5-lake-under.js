/* ---------- under water in lakes, rivers and pools (every world but Atlantis, which has its own: 13m) ----------
   When the camera is below the surface: haze and rays in farBlur (`uUw`, the same as the sea's), moving light on the bed and on everything in the water (`SEA`), and the surface from below (LKU.top): the world above shows through
   it overhead, at a slant it mirrors the water. Before, the page's picture was tinted and BLURRED by a CSS filter, which looked like a low resolution; body.lk switches that off. Lakes only: a pool draws its own ceiling (12w3b), the mine's water too.
   With the eye within .19 m over the surface it is on as well: the line runs through the picture then (13zz5b). */
var LKU={on:false,top:null};
{
const V=new V3(),C=new THREE.Color(),D2=new V3();
const top=()=>{if(LKU.top)return LKU.top;const m=new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:true/* the haze ends at the surface: what stands over the water is seen through it, not lost in it */,uniforms:Object.assign({},waterMat.uniforms,{uSkyC:{value:new THREE.Color()},uDeepC:{value:new THREE.Color()},uSunW:{value:new V3()},uDayK:{value:1}}),
 vertexShader:'varying vec3 vP,vWp,vCen;void main(){vP=position;vWp=(modelMatrix*vec4(position,1.)).xyz;vCen=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
 fragmentShader:`${WG}${WL_GLSL}${WRIP_GLSL}varying vec3 vP,vWp,vCen;uniform vec3 uSkyC,uDeepC,uSunW;uniform float uDayK;
  void main(){if(uWlA.w>.5&&!wlUn(vWp))discard;vec3 n=normalize(vP);float dp=wDepth(waterD(n),n)-WL;if(dp<=0.)discard;vec3 q=n*uR,I=normalize(vWp-cameraPosition),u=normalize(vWp-vCen);float t=uTime,fw=length(fwidth(q)),r1=1.-smoothstep(.15,.7,fw),r2=1.-smoothstep(.05,.25,fw);
   vec3 g=wRip(q,fw)*1.5;g-=u*dot(g,u);
   vec3 dn=normalize(-u+g*.42);float c=dot(-I,dn),w=smoothstep(.60,.71,c);vec3 T=refract(I,dn,1.33);float s=max(dot(T,uSunW),0.);
   vec3 mir=uDeepC*(.85+.5*wNoise(q*1.1-t*.3)),sky=uSkyC*1.1+vec3(1.,.93,.78)*(pow(s,500.)*18.+pow(s,30.)*.6)*uDayK;vec3 col=mix(mir,sky,w)+uSkyC*.45*exp(-pow((c-.655)/.04,2.));
   float edge=smoothstep(.16,.0,dp);col=mix(col,uSkyC,edge*.5);gl_FragColor=vec4(col,mix(.97,.42+.4*min(1.,length(g)*1.6),w));}`});
 const o=LKU.top=new THREE.Mesh(new THREE.SphereGeometry(1,160,80),m);o.frustumCulled=false;o.raycast=()=>{};o.userData.noShadow=1;o.renderOrder=2;o.visible=false;scene.add(o);return o;};
/* how high the water stands over the ball where the camera is; null = no water there */
const surf=d=>{if(!state||!state.water||state.water.sea)return null;if(MW.on&&MW.inT){const m=mnSurf(d,fp.y);return m>-1e3?[m,1]:null;}const p=poolTop(d);if(p!=null)return[p,1];return lvDry(d)||waterDist(d)>-.02?null:[-.35,0];};
const off=()=>{if(!LKU.on)return;LKU.on=false;POOL_M.depthWrite=false;document.body.classList.remove('lk');SEA.v=0;SEA.l[3]=0;farBlur.uniforms.uUw.value.w=0;if(LKU.top)LKU.top.visible=false;};
LKU.look=()=>{/* its shader is made while you walk about, not at the first dive */if(!LKU.wm&&TRD.ready&&fp&&!fp.inRocket&&!flight&&!ATL.on){LKU.wm=1;gpuAsk(top());}if(ATL.on||flight||!fp||fp.inRocket)return off();const cl=camera.position.length(),d=V.copy(camera.position).divideScalar(cl),y=cl-R,s=y<.2&&y>-9||MW.on&&MW.inT||LF.size&&y<2&&fp.swim?surf(d):null;if(!s||y>s[0]+.19)return off();
 const F=farBlur.uniforms,D=Math.max(0,s[0]-y),day=LIT.dayK,mine=MW.on&&MW.inT/* no day down there: the teal its own lamps and crystals give */,k=mine?.30:.06+.94*day,noir=WU.uNoir.value>.5,cof=WU.uCof.value>.5,des=WU.uDesert.value>.5,see=document.body.classList.contains('dvsee')?.55:1,a=Math.exp(-D*.10);
 WU.uBedD.value=.36+.64*day;if(!LKU.on){LKU.on=true;document.body.classList.add('lk');}
 const c=(u,r,g,b,q=1)=>noir?u.value.setScalar((r+g+b)/3*k*q+.01):cof?u.value.setRGB((r+g)*.30*k*q,(r+g)*.15*k*q,(r+g)*.07*k*q):u.value.setRGB(r*k*q*(des?.6:1)+.002,g*k*q*(des?.7:1)+.005,b*k*q+.012);
 c(F.uUwC,.075,.36,.38,a);c(F.uUwT,.30,.72,.72,a);c(F.uUwB,.030,.16,.17,a);
 const up=D2.copy(d).transformDirection(camera.matrixWorldInverse);F.uUw.value.set(up.x,up.y,up.z,(cof?.6:mine?.085:s[1]?.045:.085)*see);const day2=mine?0:day*a*Math.max(0,Math.min(1,d.dot(sunDir)*2.2+.25));up.copy(sunDir).transformDirection(camera.matrixWorldInverse);F.uUwL.value.set(up.x,up.y,up.z,day2*.8);
 const t=performance.now()/1000;F.uUwS.value=t%600;F.uSbV.value.w=0;F.uHazeK.value=0;F.uShaftK.value=0;F.uInvP.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);SEA.v=R+s[0];SEA.l[1]=t%2000;SEA.l[2]=1;SEA.l[3]=1.5;
 POOL_M.depthWrite=!!s[1]&&y<s[0]-.02;const O=top(),U=O.material.uniforms;O.visible=!s[1];O.scale.setScalar(R-.35);U.uSkyC.value.copy(scene.background).multiplyScalar(.95);U.uDeepC.value.copy(F.uUwC.value);U.uSunW.value.copy(sunDir);U.uDayK.value=day;};
{const a0=atlLook;atlLook=function(){a0();LKU.look();};}
}
