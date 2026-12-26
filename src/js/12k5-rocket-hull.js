/* ---------- the rocket's skin: sheet metal ----------
   The hull is a tube, so its skin is one picture wrapped round it (across = the angle, up = the height). The picture is drawn once by the graphics card at the
   start (RKH_GLSL, in strips, one a tick: rkBakeTick), read back and used by every renderer (game, Customize, profile, Diary) as a normal texture with mipmaps.
     red, green  which way the metal leans (plates that overlap, rivets, dents, hatches), stored as signed square roots
     blue        light and shade: .75 = as painted, less = seams, shadow under an edge, soot, streaks, stencils, more = the lit edge
     alpha       wear: where it passes .66 the paint is off and metal shows. Paint edges, seams and rivets wear first
   A second, small one does the same for the fins (across = how far out). Colours stay in the shader: body and paint come from RK_DEFU / profile.rkLook.
   Heights in the picture are those of the two-deck rocket; the shorter ones skip the part from .93 to 1.78 (RKH_SKIP). There are ring seams at both heights.
     rkHullMat(kind)      the hull's material (asked for in 02)       rkMetalSkin(sh)   heat and soot on the engine bell (every Metal part)
     rkHullParts(sc,kind) real rungs, hinges, handle, fuel cap       rkBakeAll()       draw the pictures now (tests)
   Polished straps come with the levels: uRkLv 4 steel strap, 6 a second one, 9 brass ones. RK_DEFU has no lv = 0.
   Pictures of every level: tools/rocket/hull.js */
var RKH_Y0=-.36,RKH_H=2.84,RKH_SKIP=.85,RKH_M={},RKH_N={value:0};
var RKH=(()=>{const t=()=>{const x=new THREE.DataTexture(new Uint8Array([128,128,191,90]),1,1);x.needsUpdate=true;return{value:x};};return{hull:t(),fin:t(),drum:t(),st:0,job:null};})();
/* what stands on the hull: [text, angle, height, letter height] in stencil letters; the picture is 8 lines of 1024 x 64 */
var RKH_TX=[['LITTLE ORBIT',-1.06,.66,.047],['No 7',1.08,.675,.072],['NO STEP',-1.38,.36,.034],['RESCUE',2.46,.875,.036],['FUEL',-1.66,.805,.034],['HOT',.26,.118,.036],['LO-30',-1.16,1.41,.11],['LIFT HERE',1.95,1.34,.034]];
var RKH_GLSL=`precision highp float;varying vec2 vUv;uniform sampler2D uTx;uniform float uFinP;uniform vec4 uT[8];uniform float uTw[8];
const float TAU=6.2831853,R0=.424;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
/* noise that closes round the hull: per = how many cells across */
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
float fb(vec2 p,float per){return vn(p,per)*.5+vn(p*2.+7.,per*2.)*.28+vn(p*4.+3.,per*4.)*.15+vn(p*8.+1.,per*8.)*.07;}
float bx(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float ln(float d,float w){return 1.-smoothstep(w*.55,w,abs(d));}
float wrapA(float a){return a-TAU*floor(a/TAU+.5);}
/* the tube's radius (measured on the model) */
float rad(float y){return y<1.75?R0:y<2.?mix(.419,.359,smoothstep(1.72,2.04,y)):max(.04,.359-(y-2.)*.79);}
/* o.x height, o.y shade (0 = as painted, + light, - dark), o.z wear */
void rivet(vec2 q,float r,inout vec3 o){float d=length(q);if(d>r*2.4)return;o.x+=r*.62*sqrt(max(0.,1.-d*d/(r*r)));o.y-=.42*(1.-smoothstep(r*1.02,r*1.5,d))*smoothstep(r*.72,r,d);o.y+=.10*(1.-smoothstep(r*.2,r*.8,length(q+vec2(r*.25,-r*.3))));o.z+=.05*(1.-smoothstep(r,r*2.,d));}
void screw(vec2 q,inout vec3 o){float d=length(q);if(d>.02)return;o.y-=.4*ln(d-.0095,.0042);o.x-=.003*(1.-smoothstep(.007,.009,d));o.y-=.45*(1.-smoothstep(.0014,.003,abs(q.x*.8+q.y*.6)))*step(d,.008);}
void panel(vec2 q,vec2 b,float r,inout vec3 o){float d=bx(q,b,r);if(d>.05)return;o.y-=.62*ln(d,.0062);o.x+=.0035*(1.-smoothstep(-.008,0.,d))-.006*ln(d,.007);o.y+=.10*ln(d+.0085,.005)*step(q.y,b.y);o.y-=.13*(1.-smoothstep(0.,.03,d))*step(0.,d)*step(q.y,0.);o.z+=.13*(1.-smoothstep(0.,.02,abs(d)));}
vec3 plates(vec2 p){float a=(p.x-.5)*TAU,y=RKH_Y0f+p.y*RKH_Hf,r=rad(y),s=a*r;vec3 o=vec3(0.,0.,0.);vec2 np=vec2(p.x*20.,y*7.5);
 /* ring seams: height, how many plates in the course above it, rivets on the ring */
 float Y[9];Y[0]=-.40;Y[1]=.025;Y[2]=.27;Y[3]=.93;Y[4]=1.20;Y[5]=1.78;Y[6]=2.05;Y[7]=2.24;Y[8]=2.6;
 float N[8];N[0]=8.;N[1]=6.;N[2]=5.;N[3]=8.;N[4]=6.;N[5]=8.;N[6]=6.;N[7]=4.;
 float M[9];M[0]=40.;M[1]=48.;M[2]=40.;M[3]=48.;M[4]=40.;M[5]=48.;M[6]=36.;M[7]=20.;M[8]=8.;
 float yb=Y[0],yt=Y[1],n=N[0],mb=M[0],mt=M[1],id=0.;
 for(int i=1;i<8;i++){if(y>=Y[i]){yb=Y[i];yt=Y[i+1];n=N[i];mb=M[i];mt=M[i+1];id=float(i);}}
 float up=y-yb,dn=yt-y,cw=TAU/n,ci=floor(a/cw+.5),ca=a-ci*cw,dl=(ca+cw*.5)*r,dr=(cw*.5-ca)*r;float pid=id*17.+mod(ci+n,n);
 /* windows: a doubled plate round each, no seams across it */
 float w1=bx(vec2(a*R0,y-.56),vec2(.262,.268),.10),w2=bx(vec2(a*R0,y-1.5),vec2(.258,.255),.10),w=min(w1,w2),cl=smoothstep(-.004,.004,w);
 /* each plate a little different: bulged, dented, brushed */
 vec2 sz=vec2(cw*r,yt-yb);float edge=min(min(dl,dr),min(up,dn));
 o.x+=.0055*smoothstep(0.,.07,edge)+(fb(np*.55+pid*3.,1e4)-.5)*.0;o.x+=(fb(np*.6,12.)-.5)*.011;
 for(int k=0;k<3;k++){float e=pid*5.3+float(k)*2.1;vec2 c=vec2((h1(e)-.5)*cw*.7*r,yb+(.2+.6*h1(e+.7))*sz.y);float R=.02+.05*h1(e+1.3);float d=length((vec2(ca*r,y)-c)*vec2(1.,.7+.6*h1(e+2.)))/R;o.x-=R*.11*exp(-d*d*2.)*step(.35,h1(e+3.1));}
 o.y+=(h1(pid+.37)-.5)*.055;
 /* the plate above lies over the one below, the right one over the left one */
 o.x+=cl*(.0068*exp(-up/.03)+.0045*exp(-dl/.022));
 o.y-=cl*(.66*max(ln(up,.0058),ln(min(dl,dr),.0048)*.9)+.24*exp(-dn/.012)+.13*exp(-dr/.012));
 o.y+=cl*(.17*ln(up-.0085,.0062)+.10*ln(dl-.0075,.0055));
 o.z+=cl*.15*exp(-min(up,min(dl,dr))/.014);
 /* rivets beside every seam */
 {float q=TAU/mb,x=(fract(a/q)-.5)*q*r;float k=cl*step(min(q*r,.03),.031)*step(.02,q*r);vec3 t=vec3(0.);rivet(vec2(x,up-.026),.0088,t);o+=t*k;
  q=TAU/mt;x=(fract(a/q)-.5)*q*r;k=cl*step(.02,q*r);t=vec3(0.);rivet(vec2(x,dn-.024),.0088,t);o+=t*k;
  float ny=max(2.,floor((sz.y-.05)/.062)),yy=(y-yb-.026)/(sz.y-.05)*ny,ry=(fract(yy+.5)-.5)*(sz.y-.05)/ny;t=vec3(0.);if(yy>.5&&yy<ny-.5&&n*r>1.){rivet(vec2(dl-.024,ry),.0078,t);rivet(vec2(dr-.022,ry),.0078,t);}o+=t*cl;
  /* rain and rust run down from them */
  float c=floor(a/q),L=.05+.22*h1(c*1.7+id*9.),D=dn-.024,wd=.004+.006*D/L;float st=h1(c*3.1+id*5.)>.42?1.:0.;if(D>0.&&D<L)o.y-=cl*st*.21*(1.-D/L)*(1.-smoothstep(wd*.4,wd,abs(x+(vn(vec2(y*30.,c),1e4)-.5)*.006)));}
 {float c=floor(p.x*150.),L=.10+.35*h1(c+id*3.3),k=step(.80,h1(c*2.3+id));float x=(fract(p.x*150.)-.5);if(dn<L)o.y-=.13*k*cl*(1.-dn/L)*(1.-smoothstep(.15,.5,abs(x)));}
 /* the window plates */
 {float d=abs(w);if(w<.05){o.y-=.6*ln(w,.0055);o.x+=.006*(1.-smoothstep(-.006,.002,w));o.y+=.13*ln(w+.008,.005);o.y-=.16*smoothstep(0.,.001,w)*(1.-smoothstep(0.,.022,w));
   vec2 q=vec2(a*R0,y-(y<1.1?.56:1.5));float an=atan(q.y,q.x);for(int k=0;k<20;k++){float t=(float(k)+.5)/20.*TAU;vec2 u=vec2(cos(t),sin(t));float m=1./max(abs(u.x)/.24,abs(u.y)/.245);m=min(m,.283);rivet(q-u*m,.0078,o);}}}
 /* the service door (hinges and handle are real: rkHullParts), hatches, screws */
 vec2 q=vec2(wrapA(a-2.46)*R0,y-.64);panel(q,vec2(.135,.185),.03,o);{float d=bx(q,vec2(.098,.148),.02);o.x+=.004*(1.-smoothstep(-.012,0.,d));o.y-=.2*ln(d,.004);}
 q=vec2(wrapA(a-1.08)*R0,y-.555);panel(q,vec2(.062,.046),.012,o);screw(abs(q)-vec2(.050,.034),o);
 q=vec2(wrapA(a-1.95)*R0,y-1.46);panel(q,vec2(.14,.085),.016,o);screw(vec2(abs(q.x)-.125,abs(q.y)-.07),o);screw(vec2(abs(q.x)-.042,abs(q.y)-.07),o);
 q=vec2(wrapA(a+1.95)*R0,y-1.45);panel(q,vec2(.075,.11),.03,o);screw(abs(q)-vec2(.058,.09),o);
 q=vec2(wrapA(a+.98)*R0,y-.13);panel(q,vec2(.05,.05),.012,o);
 q=vec2(wrapA(a-.86)*r,y-1.90);panel(q,vec2(.058,.042),.012,o);screw(abs(q)-vec2(.046,.030),o);
 q=vec2(wrapA(a+2.36)*r,y-1.92);panel(q,vec2(.07,.05),.012,o);screw(abs(q)-vec2(.058,.038),o);
 /* the fuel flap's round frame */
 q=vec2(wrapA(a+1.66)*R0,y-.70);{float d=length(q)-.072;if(d<.05){o.y-=.6*ln(d,.0058);o.y-=.45*ln(d+.018,.004);o.x+=.005*(1.-smoothstep(-.006,0.,d));for(int k=0;k<8;k++){float t=(float(k)+.5)*.7854;rivet(q-vec2(cos(t),sin(t))*.0625,.0058,o);}}}
 /* louvred vents */
 for(int k=0;k<2;k++){vec2 c=k==0?vec2(1.62,.70):vec2(1.16,1.38);q=vec2(wrapA(a-c.x)*R0,y-c.y);float d=bx(q,vec2(.078,.082),.014);panel(q,vec2(.078,.082),.014,o);if(d<-.012){float t=fract((q.y+.07)/.028),i=smoothstep(.066,.058,abs(q.x));o.x+=i*.010*(1.-t)*smoothstep(0.,.12,t);o.y-=i*(.75*(1.-smoothstep(.0,.24,t))*step(.02,t)+.2*smoothstep(.8,1.,t));o.y+=i*.12*ln(t-.36,.09);}}
 /* a patch somebody welded on, and one bolted over it */
 q=vec2(wrapA(a-2.36)*R0,y-1.10);{float c=cos(.12),z=sin(.12);q=mat2(c,z,-z,c)*q;}{float d=bx(q,vec2(.09,.055),.01);if(d<.03){o.x+=.006*(1.-smoothstep(-.005,0.,d));o.y-=.5*ln(d,.005);o.x+=.004*ln(d-.006,.008)*(.5+.5*sin((q.x+q.y)*420.));for(int k=0;k<4;k++)rivet(abs(q)-vec2(.03+.05*float(k/2),.04),.0068,o);}}
 /* soot licking up from the engine, dirt gathering low on each plate, brushed lines along the sheet */
 float fl=vn(vec2(p.x*34.,1.),34.)*.7+vn(vec2(p.x*90.,3.),90.)*.3;float so=1.-smoothstep(-.02,.10+.30*fl*fl,y+(fb(np*2.,40.)-.5)*.08);o.y-=so*(.42+.2*fb(np*1.5,30.));
 o.y-=cl*.09*exp(-up/.05)*fb(np*1.2,24.);o.y+=(fb(np,20.)-.5)*.10;
 o.y+=(vn(vec2(p.x*26.,y*330.),26.)-.5)*.030;
 o.z+=.10+.60*fb(np*1.7+11.,34.)+.10*vn(vec2(p.x*60.,y*160.),60.)-.03;o.z+=.10*(1.-smoothstep(-.05,.18,y));
 {float k=vn(vec2(p.x*9.+31.,y*3.),9.);o.z+=.10*smoothstep(.62,.9,k);}
 /* long scratches */
 for(int k=0;k<14;k++){float e=float(k)*3.7+1.;float L=.05+.13*h1(e),A=(h1(e+1.)-.5)*TAU,yy=h1(e+2.)*2.2,g=(h1(e+3.)-.5)*2.;vec2 c=vec2(wrapA(a-A)*r,y-yy);vec2 u=vec2(sin(g),cos(g));float t=dot(c,u);if(abs(t)<L){float d=abs(c.x*u.y-c.y*u.x+.004*sin(t*30.));float wd=.0030*(1.-abs(t)/L);o.y-=.16*(1.-smoothstep(wd*.5,wd+.0012,d));o.z+=.30*(1.-smoothstep(wd*.4,wd+.0010,d))*step(.55,h1(e+4.));}}
 /* stencilled words, a little worn */
 for(int k=0;k<8;k++){vec4 T=uT[k];vec2 c=vec2(wrapA(a-T.x)*r/T.z+.5*uTw[k],(y-T.y)/T.z+.5);if(c.x>0.&&c.x<uTw[k]&&c.y>0.&&c.y<1.){float v=texture2D(uTx,vec2(c.x/16.,1.-(float(k)+1.-c.y)/8.)).r;o.y-=.60*v*smoothstep(.30,.42,fb(np*6.+5.,120.)+.05);}}
 return o;}
vec3 fins(vec2 p){float x=.38+p.x*.70,y=-.36+p.y*1.36;vec3 o=vec3(0.);vec2 np=vec2(x*7.5,y*7.5);
 /* sheets that lean outwards and down like the fin's edge, pressed ribs between the seams */
 float u=y+(x-.38)*1.15,Y=.36,g=(fract(u/Y+.10)-.5)*Y,up=fract(u/Y+.10)*Y/1.52,dn=(Y/1.52-up),i=floor(u/Y+.10);float x0=.60+.13*mod(i,2.),dx=x-x0;
 o.x+=.0045*smoothstep(0.,.05,min(up,dn))+(fb(np*.8,1e4)-.5)*.006+.0062*exp(-up/.028);
 o.y-=.62*ln(up,.0055)+.22*exp(-dn/.012);o.y+=.15*ln(up-.0085,.006);o.y-=.5*ln(dx,.0045);o.x+=.004*exp(-abs(dx)/.02)*step(0.,dx);
 float v=(x*1.-(y)*1.15)/1.52,q=.058;float rx=(fract(v/q)-.5)*q;rivet(vec2(rx,up-.024),.0084,o);rivet(vec2(rx,dn-.022),.0084,o);
 rivet(vec2(dx-.022,(fract(y/.06)-.5)*.06),.0072,o);
 {float d=abs(up-Y/3.04)-.0;float k=smoothstep(.05,.09,abs(dx));float b=(1.-smoothstep(.010,.026,d));o.x+=.007*b*k;o.y-=.26*k*ln(d-.024,.006);o.y+=.05*b*k;}
 o.y-=.16*exp(-abs(dn-.024)/.03)*step(.6,vn(vec2(v*30.,i),1e4));
 o.y+=(fb(np,1e4)-.5)*.11+(vn(vec2(x*9.,y*330.),1e4)-.5)*.03;
 o.y-=.42*(1.-smoothstep(-.34,-.05+.12*vn(vec2(x*20.,2.),1e4),y));o.y-=.20*(1.-smoothstep(.43,.50,x));
 o.z+=.09+.62*fb(np*1.8+4.,1e4)+.15*exp(-min(up,dn)/.014)+.11*(1.-smoothstep(-.33,-.18,y))+.05*smoothstep(.6,.8,x);
 return o;}
/* a barrel (boosters, nose cap): two hoops, a weld, rivets, streaks; across = round it, up = its whole height */
vec3 drum(vec2 p){float s=p.x*.68,y=p.y*.62;vec3 o=vec3(0.);vec2 np=vec2(p.x*8.,p.y*7.);o.x+=(fb(np*.7,1e4)-.5)*.007;
 for(int k=0;k<3;k++){float c=.075+.235*float(k),d=y-c;o.y-=.6*ln(d,.0055);o.x+=.0055*exp(-max(d,0.)/.02)*step(0.,d);o.y+=.14*ln(d-.008,.0055);o.y-=.2*exp(-max(-d,0.)/.012)*step(d,0.);float q=.68/16.,x=(fract(s/q)-.5)*q;rivet(vec2(x,d-.022),.0072,o);
  float n=floor(s/q),L=.05+.10*h1(n+float(k)*7.),D=c-y;if(D>0.&&D<L)o.y-=.22*step(.4,h1(n*3.+float(k)))*(1.-D/L)*(1.-smoothstep(.002,.007,abs(x)));}
 {float x=(fract(p.x*2.)-.5)*.34;o.y-=.45*ln(x,.004);o.x+=.003*(1.-smoothstep(.004,.010,abs(x)))*(.5+.5*sin(y*500.));rivet(vec2(x-.018,(fract(y/.05)-.5)*.05),.006,o);}
 o.y+=(fb(np,1e4)-.5)*.10;o.y-=.40*(1.-smoothstep(.0,.06+.09*vn(vec2(p.x*24.,1.),24.),y));
 o.z+=.09+.62*fb(np*1.6+9.,1e4);return o;}
vec3 H(vec2 p){return uFinP>1.5?drum(p):uFinP>.5?fins(p):plates(p);}
void main(){vec2 sz=uFinP>1.5?vec2(.68,.62):uFinP>.5?vec2(.70,1.36):vec2(TAU*R0,RKH_Hf);float e=.0014;vec3 o=H(vUv),X=H(vUv+vec2(e/sz.x,0.)),Y=H(vUv+vec2(0.,e/sz.y));vec2 t=-vec2(X.x-o.x,Y.x-o.x)/e;t=clamp(t,-1.,1.);
 gl_FragColor=vec4(.5+.5*sign(t)*sqrt(abs(t)),clamp(.75+o.y,0.,1.),clamp(o.z,0.,1.));}`.replace(/RKH_Y0f/g,'('+RKH_Y0.toFixed(3)+')').replace(/RKH_Hf/g,RKH_H.toFixed(3));
/* one tick of the work: set up and compile, then a strip a time, then the two textures. true = finished */
function rkBakeTick(){if(RKH.st===2)return true;const R=renderer;let J=RKH.job;
  if(!J){const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#fff';x.font='700 58px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif';x.textBaseline='middle';
    const tw=RKH_TX.map(([t],i)=>{const w=x.measureText(t).width;x.fillText(t,4,i*64+34);return(w+8)/64;});x.fillStyle='#000';
    /* stencil bridges */RKH_TX.forEach((t,i)=>{x.fillRect(0,i*64+31,tw[i]*64,3.5);});
    const tx=new THREE.CanvasTexture(cv),small=matchMedia('(pointer:coarse)').matches||R.capabilities.maxTextureSize<4096||RKH.slow,W=small?1024:2048;
    const m=new THREE.ShaderMaterial({uniforms:{uTx:{value:tx},uFinP:{value:0},uT:{value:RKH_TX.map(t=>new THREE.Vector4(t[1],t[2],t[3],0))},uTw:{value:tw}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:RKH_GLSL,depthTest:false,depthWrite:false,toneMapped:false});
    const s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);const c=new THREE.Camera();
    J=RKH.job={W,m,s,c,tx,q,i:0,ok:false,t0:performance.now(),parts:[{w:W,h:W,k:0},{w:W/4,h:W/2,k:1},{w:W/4,h:W/4,k:2}].map(p=>({...p,buf:new Uint8Array(p.w*p.h*4),y:0}))};
    J.rows=W/16;J.rt=new THREE.WebGLRenderTarget(W,J.rows,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
    try{R.compileAsync(s,c).then(()=>{J.ok=true;if(J.end)m.dispose();else J.cd=true;},()=>{J.ok=true;});}catch(e){J.ok=true;}return false;}
  if(!J.ok&&performance.now()-J.t0<8000)return false;
  const p=J.parts[J.i];if(p){const n=Math.min(J.rows,p.h-p.y),uv=J.q.geometry.attributes.uv,a=p.y/p.h,b=(p.y+J.rows)/p.h,u=J.W/p.w,t0=performance.now();uv.setXY(0,0,b);uv.setXY(1,u,b);uv.setXY(2,0,a);uv.setXY(3,u,a);uv.needsUpdate=true;J.m.uniforms.uFinP.value=p.k;
    const o=R.getRenderTarget(),ac=R.autoClear;R.autoClear=false;R.setRenderTarget(J.rt);R.render(J.s,J.c);R.readRenderTargetPixels(J.rt,0,0,p.w,n,p.buf.subarray(p.y*p.w*4,(p.y+n)*p.w*4));R.setRenderTarget(o);R.autoClear=ac;
    /* a machine that draws slowly gets the pictures at half the size (the second strip tells: the first may still wait for the program) */
    if(J.i===0&&p.y===n&&J.W>1024&&!RKH.all&&performance.now()-t0>90){RKH.slow=1;J.end=true;J.rt.dispose();RKH.job=null;return false;}
    p.y+=n;if(p.y>=p.h)J.i++;return false;}
  J.parts.forEach(p=>{const t=new THREE.DataTexture(p.buf,p.w,p.h);t.wrapS=p.k===1?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(RKH.slow?2:8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;try{R.initTexture(t);}catch(e){}const U=[RKH.hull,RKH.fin,RKH.drum][p.k];U.value.dispose();U.value=t;});
  J.rt.dispose();J.tx.dispose();/* three still looks at the program while it waits for it */J.end=true;if(J.cd)J.m.dispose();J.q.geometry.dispose();RKH.job=null;RKH.st=2;return true;}
function rkBakeRun(){if(RKH.st)return;RKH.st=1;const go=()=>{let d=true;try{d=rkBakeTick();}catch(e){console.warn('rocket skin',e);RKH.st=2;}if(!d)setTimeout(go,24);};
  /* the stencil letters want the game's own font */(document.fonts&&document.fonts.load?document.fonts.load('700 58px Fredoka').catch(()=>0):Promise.resolve()).then(()=>setTimeout(go,30));}
function rkBakeAll(){if(RKH.st===2)return;RKH.all=1;if(!RKH.job)rkBakeTick();RKH.job.ok=true;for(let i=0;i<99&&!rkBakeTick();i++);}
/* ---- the hull's shader ---- */
/* the drawn light and shade over a colour, and the light that moves over the relief: the same on hull, fins and barrels */
var RKH_COAT=`  float sh=skT.b-.75,dk=(1.-smoothstep(.03,.12,dot(col,vec3(.333))));vec3 ld=col*(1.+max(sh,0.)*1.5)+max(sh,0.)*.05;float sd2=clamp(-sh*1.34,0.,1.);
  ld=mix(ld,mix(ld*vec3(.62,.52,.45),INK,smoothstep(.15,.75,sd2)),smoothstep(0.,.62,sd2)*(1.-dk));ld+=dk*sd2*vec3(.10,.105,.115);
`,RKH_LIT=`{vec3 L=vec3(-.5,.8,.6)*.35;
#if NUM_DIR_LIGHTS>0
    L+=directionalLights[0].direction*min(1.5,dot(directionalLights[0].color,vec3(.333)));
#endif
    L=normalize(L);float rf=dot(skNb-skNs,L);outgoingLight*=1.+clamp(rf*1.25,-.55,.6);
    vec3 Hv=normalize(L+normalize(vViewPosition));float sp=pow(max(dot(normalize(mix(skNs,skNb,.6)),Hv),0.),14.);outgoingLight+=outgoingLight*sp*(.06+1.1*skM);}`;
var RKH_VARY='varying vec3 vHP,vHR,vHU;\n';
function rkSkinVert(sh){sh.vertexShader=RKH_VARY+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHP=position;vHR=normalMatrix*vec3(position.x,0.,position.z);vHU=normalMatrix*vec3(0.,1.,0.);');}
function rkSkinShader(sh,U,kind){const old=kind==='junk'||kind==='patched',tall=kind==='big';rkSkinVert(sh);
  sh.uniforms.uRkBody=U.body;sh.uniforms.uRkPaint=U.paint;sh.uniforms.uRkLv=U.lv||RKH_N;sh.uniforms.uSkin=RKH.hull;sh.uniforms.uFinT=RKH.fin;
  sh.fragmentShader=RKH_VARY+sh.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRkBody,uRkPaint;uniform float uRkLv;uniform sampler2D uSkin,uFinT;
vec4 skT;float skF,skM;vec3 skNs,skNb;
float aa(float e,float x){float w=max(fwidth(x),1e-4)*.75;return smoothstep(e-w,e+w,x);}
float bnd(float y,float c,float h){return h-abs(y-c);}`)
  .replace('#include <color_fragment>',`{vec3 vc=vColor.rgb,P=vHP,CREAM=uRkBody,RED=uRkPaint,INK=vec3(.05,.04,.035);float rr=length(P.xz),ang=atan(P.x,P.z);
  /* the wrapped picture; the slopes are worked out by hand so that the join at the back doesn't show */
  vec2 uv=vec2(ang/6.2831853+.5,(P.y${tall?'':`+(P.y>.93?${RKH_SKIP}:0.)`}-(${RKH_Y0.toFixed(3)}))/${RKH_H.toFixed(3)}),dx=dFdx(P.xz),dy=dFdy(P.xz);
  float r2=max(rr*rr,1e-5);vec2 gx=vec2((P.z*dx.x-P.x*dx.y)/r2/6.2831853,dFdx(P.y)/${RKH_H.toFixed(3)}),gy=vec2((P.z*dy.x-P.x*dy.y)/r2/6.2831853,dFdy(P.y)/${RKH_H.toFixed(3)});
  vec2 fv=vec2((rr-.38)/.70,(P.y+.36)/1.36),fx=dFdx(fv),fy=dFdy(fv);
  skF=step(.434,rr)*step(P.y,.5);skT=skF>.5?textureGrad(uFinT,fv,fx,fy):textureGrad(uSkin,uv,gx,gy);
  float wob=(skT.a-.42)*.012,lum=dot(vc,vec3(.333)),hole=0.;vec3 col;float pd;
${old?`  /* the wreck and the patched one: paint, rust and holes come from the model */
  float red=vc.r-max(vc.g,vc.b)+wob*3.,wr=fwidth(red)*1.6+.004;float isRed=max(aa(.27,red),skF*${kind==='patched'?'1.':'0.'});
  float dv=clamp((.46-lum)/.26,0.,1.)*(1.-isRed)+(skT.a-.42)*.7,wd=fwidth(dv)*1.6+.004,rust=aa(.8,dv);
  col=mix(CREAM,RED,isRed);vec3 RU=mix(vec3(.34,.13,.055),vec3(.66,.33,.13),smoothstep(.25,.6,skT.a+(skT.b-.75)));col=mix(col,RU,rust);
  col=mix(col,INK,max((1.-smoothstep(wr*.5,wr,abs(red-.27)))*(1.-skF),1.-smoothstep(wd*.5,wd,abs(dv-.8)))*.85);hole=(1.-aa(.07,lum))*(1.-skF*${kind==='patched'?'1.':'0.'});pd=.27-red;pd=abs(pd)*.12;
  float wear=skT.a+.13*(1.-smoothstep(0.,.03,pd))+.045;`:`  pd=${tall?'max(max(bnd(P.y,1.,.052),bnd(P.y,1.62,.034)),P.y-2.05)':'max(bnd(P.y,.772,.038),P.y-1.205)'}+wob;
  float isRed=max(aa(0.,pd),skF),wr=fwidth(pd)*1.5+.0035;col=mix(CREAM,RED,isRed);col=mix(col,INK,(1.-smoothstep(wr*.5,wr,abs(pd)))*(1.-skF)*.88);
  float wear=skT.a+.13*(1.-smoothstep(0.,.022,abs(pd)))*(1.-skF);rust_:;`.replace('rust_:;','float rust=0.;')}
  /* small enamel plates: yellow by the hot end, the paint's colour round the fuel flap, a blue one by the door */
  {float s=ang*rr;vec2 q=vec2(s-.26*.424,P.y-.118);vec2 d=abs(q)-vec2(.066,.031);float e=max(d.x,d.y),k=(1.-aa(0.,e))*(1.-skF)*${old?'0.':'1.'};float hz=aa(.5,fract((q.x+q.y)*44.))*aa(.0,abs(q.x)-.043);vec3 yl=mix(vec3(.98,.72,.08),INK,hz);col=mix(col,yl,k);
   float ed=fwidth(e)*1.2+.0028;col=mix(col,INK,(1.-smoothstep(ed*.5,ed,abs(e)))*(1.-skF)*${old?'0.':'.9'});
   float f=length(vec2((ang+1.66)*.424,P.y-.70))-.063;col=mix(col,RED,(1.-aa(.010,abs(f)))*${old?'0.':'1.'});
   q=vec2((ang-2.08)*.424,P.y-.885);d=abs(q)-vec2(.05,.022);e=max(d.x,d.y);col=mix(col,vec3(.10,.30,.62),(1.-aa(0.,e))*${old?'0.':'1.'});col=mix(col,vec3(.95,.93,.85),(1.-aa(.0035,abs(e+.008)))*${old?'0.':'1.'});}
  /* polished straps that come with the levels */
  float st=0.,br=0.;${old?'':`{float a1=bnd(P.y,.27,.021)*step(3.5,uRkLv)+(uRkLv>3.5?0.:-1.),a2=bnd(P.y,${tall?'1.20':'.93'},.021)+(uRkLv>5.5?0.:-1.),a3=max(bnd(P.y,${tall?'1.555':'.70'},.0085),bnd(P.y,${tall?'1.080':'.84'},.0085))+(uRkLv>8.5?0.:-1.);
   float sd=max(max(a1,a2),a3);st=aa(0.,sd)*(1.-skF)*smoothstep(.255,.262,min(length(vec2(ang*rr,P.y-.56)),length(vec2(ang*rr,P.y-${tall?'1.5':'9.'}))));br=step(0.,a3);float ws=fwidth(sd)*1.4+.0025;col=mix(col,INK,(1.-smoothstep(ws*.5,ws,abs(sd)))*step(-.5,sd)*(1.-skF)*.8);}`}
  /* where the paint is off: a dark rim, then bare metal, blued and browned by the heat low down */
  float m0=aa(.615,wear),m1=aa(.66,wear);col=mix(col,mix(col*.45,INK,.35),m0*(1.-m1)*.85);skM=max(m1*(1.-rust),st);
  vec3 MT=mix(vec3(.40,.415,.44),vec3(.80,.52,.16),br*st);float ht=1.-smoothstep(-.12,.17,P.y+(skT.a-.42)*.2);MT=mix(MT,mix(vec3(.62,.42,.20),vec3(.26,.30,.50),smoothstep(.45,.95,ht)),ht*.85*(1.-st));col=mix(col,MT,skM);
  /* the drawn light and shade; on a dark coat the lines are drawn light instead, or they'd be gone */
${RKH_COAT}  col=mix(ld,INK*.6,hole);skT.rg=mix(skT.rg,vec2(.5),hole);
  diffuseColor.rgb=col;}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 U=normalize(vHU),rd=vHR-dot(vHR,U)*U;float rl=length(rd);if(rl>1e-4){rd/=rl;
    /* the tube's own roundness instead of the model's flat faces */
    if(skF<.5){float ny=clamp(dot(normal,U),-.999,.999);vec3 Na=normalize(rd*sqrt(1.-ny*ny)+U*ny);normal=normalize(mix(normal,Na,smoothstep(.6,.9,dot(normalize(normal-U*ny+1e-5),rd))));}
    skNs=normal;vec2 e=skT.rg*2.-1.;e*=abs(e);vec3 T=skF>.5?rd:normalize(cross(U,rd));vec3 B=normalize(U-normal*dot(U,normal)+1e-5);
    skNb=normalize(normal+(T*e.x+B*e.y)*1.5);normal=normalize(mix(normal,skNb,.55));}else{skNs=skNb=normal;}}`)
  .replace('#include <opaque_fragment>',`${RKH_LIT}
#include <opaque_fragment>`);}
function rkHullMat(kind){if(RKH_M[kind])return RKH_M[kind];const m=RK_TOON({vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=function(sh){rkSkinShader(sh,(this&&this.userData&&this.userData.rk)||RK_DEFU,kind);};m.customProgramCacheKey=()=>'rkskin-'+kind;rkBakeRun();return RKH_M[kind]=m;}
/* new fins (geometry x = out from the hull, y = height; r0 = where x 0 is) and barrels (by their own uv: once round, once up) */
function rkPartSkin(m,mode,r0=0){m.userData.skin=1;const pre=m.onBeforeCompile,key=m.customProgramCacheKey?m.customProgramCacheKey():'',U={value:r0};
  m.onBeforeCompile=function(sh,q){if(pre)pre.call(this,sh,q);sh.uniforms.uSkP=mode==='fin'?RKH.fin:RKH.drum;sh.uniforms.uSkR=U;
    sh.vertexShader='varying vec2 vSk;uniform float uSkR;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvSk=${mode==='fin'?'vec2((position.x+uSkR-.38)/.70,(position.y+.36)/1.36)':'uv'};`);
    sh.fragmentShader='varying vec2 vSk;uniform sampler2D uSkP;\nvec4 skT;float skM;vec3 skNs,skNb;float aa(float e,float x){float w=max(fwidth(x),1e-4)*.75;return smoothstep(e-w,e+w,x);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {skT=texture2D(uSkP,vSk);vec3 col=diffuseColor.rgb,INK=vec3(.05,.04,.035);float m0=aa(.615,skT.a),m1=aa(.66,skT.a);col=mix(col,mix(col*.45,INK,.35),m0*(1.-m1)*.85);skM=m1;col=mix(col,vec3(.40,.415,.44),skM);
${RKH_COAT}  diffuseColor.rgb=ld;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),pn=cross(q0,q1);vec2 s0=dFdx(vSk),s1=dFdy(vSk);vec3 a=cross(q1,normal),b=cross(normal,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float dt=max(dot(T,T),dot(B,B));skNs=skNb=normal;
   if(dt>0.){float k=inversesqrt(dt);T*=k;B*=k;vec2 e=skT.rg*2.-1.;e*=abs(e);skNb=normalize(normal+(T*e.x+B*e.y)*1.5*(dot(pn,normal)<0.?-1.:1.));normal=normalize(mix(normal,skNb,.55));}}`)
     .replace('#include <opaque_fragment>',`${RKH_LIT}\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>key+'|rkpart-'+mode;rkBakeRun();return m;}
function rkDrumMat(c,U){const m=RK_TOON({color:c});if(U){m.onBeforeCompile=sh=>{sh.uniforms.uFin=U.fin;rkFinishInject(sh);};m.customProgramCacheKey=()=>'rkfinish';}return rkPartSkin(m,'drum');}
/* the engine bell and other bare parts: turned rings, heat colours and soot below the hull */
function rkMetalSkin(sh){rkSkinVert(sh);sh.fragmentShader=RKH_VARY+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(vHP.y<.0&&length(vHP.xz)<.43){float y=vHP.y,t=clamp((-y)/.27,0.,1.),g=fract(y/.045),w=fwidth(y/.045);vec3 c=diffuseColor.rgb;
    vec3 h=mix(mix(vec3(.21,.21,.225),vec3(.25,.15,.065),smoothstep(.2,.55,t)),mix(vec3(.13,.075,.085),vec3(.045,.055,.09),smoothstep(.68,.95,t)),smoothstep(.5,.74,t));diffuseColor.rgb=mix(c,h,.94);
    float k=1.-smoothstep(.4,1.,w);diffuseColor.rgb*=1.-k*.55*(1.-smoothstep(.06,.06+w+.06,abs(g-.5)))+k*.22*(1.-smoothstep(.05,.14,abs(g-.68)));diffuseColor.rgb*=1.-.6*smoothstep(.82,1.,t);}`);}
/* ---- real pieces on the hull: a ladder at the back, hinges and handle of the door, the fuel cap ---- */
function rkHullParts(sc,kind){if(kind!=='intact'&&kind!=='big')return;const hull=sc.getObjectByName('Hull');if(!hull)return;const prof=rkProfile(sc),G=[],V3_=(a,y,o)=>{const r=prof(y)+o;return new V3(r*Math.sin(a),y,r*Math.cos(a));};
  const put=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');G.push(g);},ST=[.50,.51,.54],DK=[.20,.20,.23],BR=[.62,.42,.14];
  const tube=(pts,r,c,n=8)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.1),n,r,6,false),c);
  const at=(g,a,y,o,c)=>{g.rotateY(a);const p=V3_(a,y,o);g.translate(p.x,p.y,p.z);put(g,c);};
  /* ladder: bent rungs, each on two feet */
  const la=-2.52,y1=kind==='big'?1.92:1.06;for(let y=.13;y<y1;y+=.1185){const w=.075/prof(y);tube([V3_(la-w,y,-.004),V3_(la-w,y,.034),V3_(la-w*.72,y,.044),V3_(la+w*.72,y,.044),V3_(la+w,y,.034),V3_(la+w,y,-.004)],.0085,ST,14);
    for(const s of[-1,1])at(new THREE.CylinderGeometry(.016,.018,.008,10).rotateX(Math.PI/2),la+s*w,y,.003,DK);}
  /* the service door: two hinges, a lever on a plate */
  for(const y of[.53,.75]){at(new THREE.CylinderGeometry(.0105,.0105,.062,10),2.46-.150/.424,y,.009,ST);for(const s of[-1,1])at(new THREE.BoxGeometry(.034,.036,.007),2.46-(.150+s*.022)/.424,y,.004,ST);}
  {const a=2.46+.088/.424;at(new THREE.CylinderGeometry(.022,.024,.012,14).rotateX(Math.PI/2),a,.64,.007,DK);tube([V3_(a,.64,.006),V3_(a,.64,.03),V3_(a-.02,.625,.034),V3_(a-.03,.575,.034)],.0082,BR,10);}
  /* the fuel cap: knurled, with a bar to turn it, and its hinge */
  {const a=-1.66;at(new THREE.CylinderGeometry(.036,.040,.018,18).rotateX(Math.PI/2),a,.70,.010,BR);at(new THREE.BoxGeometry(.058,.013,.012),a,.70,.023,ST);at(new THREE.CylinderGeometry(.0085,.0085,.05,8),a-.075/.424,.70,.009,ST);}
  /* lifting eyes just under the nose */
  for(const a of[.62,-.62,2.9]){const y=kind==='big'?1.99:1.14;tube([V3_(a,y-.022,-.004),V3_(a,y-.022,.026),V3_(a,y,.036),V3_(a,y+.022,.026),V3_(a,y+.022,-.004)],.0075,ST,10);}
  const m=new THREE.Mesh(mergeGeometries(G),RK_LADM());m.name='Ladder';m.castShadow=true;sc.add(m);const ink=new THREE.Mesh(m.geometry,RK_INKT());ink.userData.ink=1;ink.raycast=()=>{};m.add(ink);}
/* their metal, and a thinner ink line than the big shapes have */
function RK_LADM(){return RKH_M.lad||(RKH_M.lad=RK_TOON({vertexColors:true,color:new THREE.Color(1.3,1.3,1.3)}));}
function RK_INKT(){if(RKH_M.ink)return RKH_M.ink;const m=new THREE.MeshBasicMaterial({color:0x0b0908,side:THREE.BackSide});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.0045;');};m.customProgramCacheKey=()=>'rkinkthin';return RKH_M.ink=m;}
