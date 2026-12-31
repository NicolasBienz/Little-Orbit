/* ---------- snow and rain on things ----------
   One more term in three's own light chunk (like the light in rooms, RM in 00), so every lit material can wear it: snow lying on whatever faces up, with a blue edge, and dark and shiny
   in the rain. The ground, the grass and the water are the planet's own shaders: they do the same in 13e3, with the same snT, so the snow's edge runs on over a lot's stones.
   SNW.a: [snow 0..1, wet 0..1, the planet's radius, thawing 0..1 (slopes towards the sun go first)] [the planet's axis, -] [the planet's middle, -] [- - - -]; all 0 on worlds without seasons, and then it costs nothing.
   SNW.l, SNW.tex: what's under cover. For each of the (at most 6) lots nearest you: up + distance of its floor from the planet's middle, x axis + width, z axis + depth (in thirds of a
   tile), its place in the picture. The picture holds for every third of a tile how high the topmost roof or floor over it is (filled by 13e3, cvTick); also read by the rain (13e4).
   Never on: skinned figures (vSnS), materials with the define NOSNOW (snwOff, 13e3), anything in a room, and whatever isn't on the planet itself (previews, your own hands, the cockpit). */
var SNW={a:new Float32Array(16),l:new Float32Array(96),S:192,px:null,tex:null};
SNW.px=new Uint8Array(SNW.S*SNW.S);SNW.tex=new THREE.DataTexture(SNW.px,SNW.S,SNW.S,THREE.RedFormat,THREE.UnsignedByteType);SNW.tex.minFilter=SNW.tex.magFilter=THREE.NearestFilter;SNW.tex.unpackAlignment=1;SNW.tex.needsUpdate=true;
/* the picture's numbers: 0 nothing overhead, else sixths of a metre above 4 m below the lot */
const CV_K=6,CV_O=4;
const CVR_GLSL=`uniform vec4 uCvL[24];uniform highp sampler2D uCvT[1];
/* x: how far below the topmost roof or floor of its third of a tile a place is (metres; less than 0: above it, under the open sky). y: 1 on a lot */
vec2 cvAt(vec3 P){for(int i=0;i<6;i++){vec4 a=uCvL[i*4];if(a.w<1.)break;vec4 b=uCvL[i*4+1],c=uCvL[i*4+2],d=uCvL[i*4+3];vec3 q=P-a.xyz*a.w;vec2 g=vec2(dot(q,b.xyz),dot(q,c.xyz))*1.5+vec2(b.w,c.w)*.5;float Y=dot(q,a.xyz);if(g.x<0.||g.y<0.||g.x>=b.w||g.y>=c.w||Y<-6.)continue;
 float h=texelFetch(uCvT[0],ivec2(d.xy+floor(g)),0).r*255.;return vec2(h<.5?-9.:h/${CV_K}.-${CV_O}.-Y,1.);}return vec2(-9.,0.);}
`;
/* how much snow a place needs in the air of the year before it's white (0..1): first and longest at the poles, in soft patches (p metres, n up, ax the planet's axis). Mirrored by snTJ in 13e3 */
const SNT_GLSL=`float snT(vec3 p,vec3 n,vec3 ax){float a=sin(p.x*.83+1.9*sin(p.z*.47+1.))*sin(p.y*.71+1.6*sin(p.x*.53+2.)),b=sin(p.z*1.9+1.3*sin(p.y*1.3))*sin(p.x*2.1+1.2*sin(p.z*1.7+.7));return .05+.45*(.5+.34*a+.16*b)+.40*(1.-abs(dot(n,ax)));}
`;
{const C=THREE.ShaderChunk,rep=(k,a,b)=>{if(!C[k].includes(a)){console.warn('snow: no place in',k);return;}C[k]=C[k].replace(a,b);};
  for(const k of['lambert','phong','standard','physical','toon'])Object.assign(THREE.ShaderLib[k].uniforms,{uSnw:{value:SNW.a},uCvL:{value:SNW.l},uCvT:{value:[SNW.tex]}});
  C.shadowmap_pars_vertex+='\nvarying float vSnS;\n';C.shadowmap_vertex+='\nvSnS=0.;\n#ifdef USE_SKINNING\nvSnS=1.;\n#endif\n';
  C.lights_pars_begin+=`
uniform vec4 uSnw[4];varying float vSnS;
${CVR_GLSL}${SNT_GLSL}float snH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float snN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(snH(i),snH(i+vec3(1,0,0)),f.x),mix(snH(i+vec3(0,1,0)),snH(i+vec3(1,1,0)),f.x),f.y),mix(mix(snH(i+vec3(0,0,1)),snH(i+vec3(1,0,1)),f.x),mix(snH(i+vec3(0,1,1)),snH(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* P a place, N which way it faces → x snow, y how far in from the snow's edge, z the dark line just outside it, w wet */
vec4 snwAt(vec3 P,vec3 N){vec3 Q=P-uSnw[2].xyz;float r=length(Q),R=uSnw[0].z;vec3 u=Q/max(r,1e-4);float up=dot(N,u);if(r<R-4.||r>R+34.||up<-.25)return vec4(0.);
 vec2 cv=cvAt(P);if(cv.x>.75||(cv.y<.5&&r<R-.31))return vec4(0.);float open=1.-smoothstep(.45,.75,cv.x),w=uSnw[0].y*open*smoothstep(-.15,.55,up);if(uSnw[0].x<.004||up<.12)return vec4(0.,0.,0.,w);
 float nz=(snN(Q*4.7)-.5)+.45*(snN(Q*11.3)-.5),k=smoothstep(-.08,.20,uSnw[0].x*1.12-snT(u*R,u,uSnw[1].xyz)-.10*nz-(cv.y>.5&&abs(cv.x)<.45?.20*(1.-uSnw[0].x):0.)/* a roof is warm: white later, clear sooner */),e=mix(1.14,.50,k),q=up+nz*.24,f=max(.035,fwidth(q));
 if(uSnw[0].w>.01){float a=dot(uSnw[1].xyz,u);q-=uSnw[0].w*.26*max(0.,dot(N,normalize(u*a-uSnw[1].xyz))*sign(a));}float so=smoothstep(.004,.08,uSnw[0].x);
 float s=smoothstep(e,e+f,q)*open*so;return vec4(s,smoothstep(e,e+.34,q),smoothstep(e-.13,e-.01,q)*(1.-s)*open*so,w);}
`;
  rep('lights_fragment_begin','float rmK=mix(uRmB.z,1.,rmW.x);',`float rmK=mix(uRmB.z,1.,rmW.x);
#ifndef NOSNOW
if(uSnw[0].x+uSnw[0].y>.004&&vSnS<.5){vec4 sn=snwAt(cameraPosition-vViewPosition*mat3(viewMatrix),geometryNormal*mat3(viewMatrix))*(1.-rmW.z);
 material.diffuseColor*=1.-.30*sn.w*(1.-sn.x);
 #ifdef STANDARD
 material.roughness=mix(mix(material.roughness,min(material.roughness,.22),sn.w*.85),.80,sn.x);material.specularColor=mix(material.specularColor,vec3(.03),sn.x);
 #endif
 material.diffuseColor=mix(material.diffuseColor*(1.-.45*sn.z),mix(vec3(.50,.64,.90),vec3(.86,.90,.96),sn.y),sn.x);rmD=material.diffuseColor;/* 00 goes back to rmD after a coloured lamp: with the snow on it */}
#endif`);}
