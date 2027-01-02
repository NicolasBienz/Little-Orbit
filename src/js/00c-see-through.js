/* ---------- see-through: whatever stands between the camera and the play ----------
   Every ordinary material asks seeK() (in clipping_planes_fragment) whether its pixel lies in the way, and leaves most of it out as fine dots: no second set of materials, works for joined walls, trees, fences and boards alike. Nothing is asked while SEE.on is 0.
   SEE.a, 16 vec4:  0 how much (0..1), width, height of the picture, number of keeps · 1-4 back from the picture to the world · 5 up where he stands, height of that ground along it · 6 a plane: what lies beyond it goes, wherever it is (side view; 0 = none) · 7-10 what must stay visible: place, radius of the free tunnel to the camera · 11-15 what never goes: foot, radius (height 2 m)
   Set by BPL (13zy-ball-3play, see()); only for the game's own camera. */
const SEE={a:new Float32Array(64),on:0,m:new THREE.Matrix4(),v:new THREE.Vector4()};
if(renderer.capabilities.isWebGL2){const C=THREE.ShaderChunk;
 for(const k of['basic','lambert','phong','standard','physical','toon','matcap'])Object.assign(THREE.ShaderLib[k].uniforms,{uSee:{value:SEE.a}});
 C.clipping_planes_pars_fragment+=`
uniform vec4 uSee[16];
float seeK(){vec4 c=mat4(uSee[1],uSee[2],uSee[3],uSee[4])*vec4(gl_FragCoord.xy/uSee[0].yz*2.-1.,gl_FragCoord.z*2.-1.,1.);vec3 P=c.xyz/c.w,U=uSee[5].xyz;float h=dot(P,U)-uSee[5].w;if(h<.10)return 0.;
 for(int i=11;i<11+int(uSee[0].w);i++){vec3 q=P-uSee[i].xyz;float y=dot(q,U);if(y>-.3&&y<2.&&length(q-U*y)<uSee[i].w)return 0.;}
 float k=dot(uSee[6].xyz,uSee[6].xyz)>.5?smoothstep(0.,.5,dot(P,uSee[6].xyz)-uSee[6].w)*smoothstep(.10,.5,h):0.;
 for(int i=7;i<11;i++){float r=abs(uSee[i].w);if(r<.01)continue;vec3 a=uSee[i].xyz-cameraPosition,p=P-cameraPosition;float l=length(a),t=dot(p,a)/l;if(t>l-.30)continue;k=max(k,(1.-smoothstep(r*.72,r,length(p-a*(t/l))))*smoothstep(.30,.60,l-t)*smoothstep(.10,.40,h));}
 return k*uSee[0].x;}
`;
 C.clipping_planes_fragment+=`
if(uSee[0].x>.004){float sk=seeK();if(sk>.01&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<sk*.92)discard;}
`;
 /* only in the picture itself: not in mirrors, maps, shadows, thumbnails */
 const b0=scene.onBeforeRender,a0=scene.onAfterRender;
 scene.onBeforeRender=function(r,s,c,t,...z){b0.call(this,r,s,c,t,...z);const a=SEE.a;if(SEE.on<.004||c!==camera){a[0]=0;return;}r.getCurrentViewport(SEE.v);a[0]=SEE.on;a[1]=SEE.v.z;a[2]=SEE.v.w;SEE.m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert().toArray(a,4);};
 scene.onAfterRender=function(...z){SEE.a[0]=0;a0.apply(this,z);};}
