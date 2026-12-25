/* ---------- fountains: the water kit ----------
   Everything that flies is worked out in the shaders from one clock (FNT.U.uT): a bit of water that left its nozzle `age` seconds ago is where its throw has brought it, and it was thrown as hard as the show said back then. So pulses climb a jet,
   arcs swing like a whip and what's in the air still comes down when it's switched off; the processor does nothing per drop. A fountain is at most three draws: films (ropes, sheets, bells, water running over things), drops (each little picture holds
   several, plus mist and splashes) and basins. All measures in metres of the thing at size 1, y up; a fountain that's scaled runs slower or faster by itself.
   W, the water builder a style's `water(W,L,rec)` gets. Basins first: what's thrown looks for the basin it lands in by itself (rings, foam, splashes come with it), else it lands on y 0.
    basin({x,y,z, r | w,d,c corner | P outline [[x,z]..], r0 hole, dep, fl floor pattern 0 stone 1 mosaic 2 pebbles 3 slabs 4 metal, drain, coins 0..1, still}) → number of the basin
    jet(x,y,z,h,dx,dz,{r thickness, j place in the show (none: always on), n drops, br how ragged 0..1, sp spray, clear: laminar like glass})  h how high, dx dz how far away it lands (at the basin found)
    arch(x,y,z,vx,vy,vz,o) the same thrown with a speed
    fan(x,y,z,h,w,{a which way it faces, lean}) · bell(x,y,z,r radius where it lands,{h rise, out}) · sheet(P points along the edge [[x,y,z]..],{v speed outwards, n(i) or dir [x,z], thr threads 0..1})
    spill(basin,{n lobes (0: all round), w share of the rim, v, thr}) over a round basin's rim · cling(P path [[x,y,z]..],w,{N(i) normal, v speed}) water on a surface · skin(r(y) profile [[r,y]..] from the top,{v}) all round a turned shape
    boil(x,y,z,r,h) a spring welling up · mist(x,y,z,r,h,n,{bow}) · spray(x,y,z,r,n,s) splashes · imp(b,x,z,{ring,s,j,d}) a place where water lands · aim jets: {aim:1} follow FNT's target
   ---------- */
var FNT={U:null,M:null,G9:9.8,on:new Map(),geo:new Map(),
  /* the shows: rec.fs or the look's `show` */SHOW:{steady:'Steady',wave:'Wave',pop:'Leaping',rand:'Playful',rise:'Grand rise',sway:'Swaying',medley:'All in turn',music:'With the music',step:'When stepped on',geyser:'Now and then'},
  LAMP:{off:[0,0,0],warm:[1,.62,.26],white:[.85,.95,1.05],blue:[.10,.42,1.3],pink:[1.25,.18,.75],green:[.15,1.1,.45],rain:null,slow:null}};
{const C=THREE,PI=Math.PI,TAU=PI*2,G9=FNT.G9,rnd=(s)=>()=>(s=(s*16807)%2147483647)/2147483647;
const U=FNT.U={uT:{value:40},uS:{value:1},uOn:{value:new C.Vector2(1,-99)},uSh:{value:0},uNj:{value:1},uIce:{value:0},uBnd:{value:0},uW:{value:new V3()},uSu:{value:new C.Color()},uSk:{value:new C.Color()},uGr:{value:new C.Color()},uBk:{value:new C.Color()},uLd:{value:new V3(.4,.8,.3)},uLm:{value:new C.Vector4()},uLc:{value:new C.Color()},uTi:{value:new C.Color(.2,.55,.6)},uFl:{value:new C.Color(.6,.55,.5)},uCam:{value:new V3()},
  uIa:{value:Array.from({length:20},()=>new C.Vector4())},uIb:{value:Array.from({length:20},()=>new C.Vector4())},uIn:{value:0},uLp:{value:Array.from({length:8},()=>new C.Vector4())},uStp:{value:Array.from({length:4},()=>new C.Vector4(0,0,-99,0))},uMu:{value:new C.Vector4(0,1,0,0)},uNo:{value:new Float32Array(16)},uAim:{value:new V3()},uCau:{value:SEA.tex},uCo:{value:new C.Vector4(0,0,-99,0)},uLf:{value:new C.Vector2()}};
const COM=`
uniform float uT,uS,uSh,uNj,uIce,uBnd;uniform vec2 uOn;uniform vec3 uW,uSu,uSk,uGr,uBk,uLd,uLc,uTi,uFl,uCam,uAim;uniform vec4 uLm,uStp[4],uMu;uniform float uNo[16];
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float TT(){return uIce>.5?37.:uT/uS;}
float onA(float te){if(uIce>.5)return 1.;float k=te-uOn.y;return uOn.x>.5?smoothstep(0.,1.4,k):1.-smoothstep(0.,.7,k);}
/* how hard jet j was thrown at the time te: 0..1 of its height */
float sh1(float m,float j,float t){float q=j/uNj;
 if(m<.5)return .97+.03*sin(t*1.3+j*2.);
 if(m<1.5)return .16+.84*pow(.5+.5*sin(t*1.7-q*12.566),1.6);
 if(m<2.5){float k=fract(t*.42-q*2.);return smoothstep(0.,.03,k)*(1.-smoothstep(.17,.20,k));}
 if(m<3.5){float s=t*1.25+h1(j)*7.,i=floor(s),k=fract(s);return step(.52,h1(i*1.7+j*3.1))*smoothstep(0.,.05,k)*(1.-smoothstep(.55+.4*h1(i+j),1.,k))*(.45+.55*h1(i*3.+j));}
 if(m<4.5){float k=fract(t/11.);float a=smoothstep(q*.30,q*.30+.14,k)*.34+smoothstep(.45,.72,k)*.66;return a*(1.-smoothstep(.90,.93,k))*(.93+.07*sin(t*9.));}
 if(m<5.5)return .74+.16*sin(t*.9+q*6.283);
 /* with the music: the note being played says which jet leaps, the beat lifts them all */
 float b=(t*uS-uMu.x)/uMu.y;if(uMu.z<.5||b<0.)return .10+.05*sin(t*2.+j);float i=mod(floor(b),16.),k=fract(b),n=uNo[int(i)];float nj=fract((n+5.)/17.)*uNj,d=abs(j-nj);d=min(d,uNj-d);float bt=1.-fract(b*.25);
 return .14+.30*bt*bt+(n>-50.?.62*exp(-d*d*.45)*smoothstep(0.,.06,k)*(1.-.75*k):0.);}
float shw(float j,float t){float m=uSh;if(m>8.5){/* a geyser: gurgles, a few tries, then all it has */float c=mod(t*uS,24.);return max(.05+.04*vn(vec2(t*3.,j)),max(.30*smoothstep(.0,.25,c-9.)*smoothstep(1.,.3,c-9.)+.42*smoothstep(0.,.25,c-11.6)*smoothstep(1.3,.4,c-11.6),smoothstep(13.6,14.5,c)*smoothstep(22.5,18.5,c)*(.82+.18*vn(vec2(t*2.6,j+4.)))));}if(m>7.5)return 0.;else if(m>5.5&&m<6.5){m=mod(floor(t/13.),6.);float k=fract(t/13.);return sh1(m,j,t)*smoothstep(0.,.03,k)*(1.-smoothstep(.95,.98,k));}else if(m>6.5)m=6.;return sh1(m,j,t);}
/* the throw of jet j (<0: not in the show; 900..: answers steps; 950..: aimed) */
float amp(float j,vec3 P,float te){float a=onA(te);if(j<-.5)return a;if(j>949.)return a*uAim.y;if(j>899.){float b=0.;for(int i=0;i<4;i++){float k=te-uStp[i].z,d=distance(P.xz,uStp[i].xy);b=max(b,exp(-d*d*2.6)*smoothstep(0.,.05,k-d*.25)*(1.-smoothstep(.5,.9,k-d*.25)));}return a*max(b,shw(j-900.,te));}return a*shw(j,te);}
vec3 thr(vec3 P,vec3 V,float j,float te,out float a){a=amp(j,P,te);if(j>949.)return vec3(uAim.x,V.y,uAim.z)*sqrt(a);vec3 v=V*vec3(sqrt(a));float m=uSh>5.5&&uSh<6.5?mod(floor(te/13.),6.):uSh;if(j>-.5&&j<900.&&(abs(m-5.)<.5||(uSh>6.5&&uMu.z>.5))){vec2 d=length(P.xz)>.05?normalize(P.xz):vec2(0.,1.);float s=sin(te*(uSh>6.5?3.14159/uMu.y*.25*uS:1.5)+j/uNj*(mod(uNj,2.)<.5?0.:3.14))*.21*v.y;v.xz+=vec2(-d.y,d.x)*s;}return v;}
vec3 fly(vec3 P,vec3 v,float t,float w){return P+v*t+vec3(0.,-4.9*t*t,0.)+uW*(w*t*t);}
vec3 bend(vec3 p){p.y-=dot(p.xz,p.xz)*uBnd;return p;}
vec3 lampC(float j,float t){if(uLm.x<.5)return vec3(0.);if(uLm.x<1.5)return uLc;float h=uLm.x<2.5?j/uNj+t*.05:t*.045;vec3 c=clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);return c*c*1.25+.05;}
vec3 lampA(float j,float y,float t){return lampC(j,t)*uLm.y*(.20+.95*exp(-max(y-uLm.z,0.)*uLm.w*1.4));}
/* what a mirror would see: ground, sky, the sun */
vec3 envC(vec3 d){float s=max(dot(d,uLd),0.);return mix(uGr*.35+uSk*.42,mix(uBk*1.12,uBk*.82,clamp(d.y,0.,1.)),smoothstep(-.12,.10,d.y))+uSu*(pow(s,420.)*9.+pow(s,24.)*.10);}
/* white water: lit from everywhere, shining when the sun is behind it */
vec3 foamC(vec3 N,vec3 V){float l=dot(N,uLd),b=pow(max(dot(-V,uLd),0.),5.);return uSk*(1.42+.30*N.y)+uGr*.12+uSu*(.34+.34*max(l*.6+.4,0.)+1.1*b);}
`;
const FV=`attribute vec3 aV,aE,aG;attribute vec4 aA,aB;varying vec3 vP,vN;varying vec4 vA;varying vec4 vB;varying float vK,vS;
void main(){float T=TT(),age=aA.x,te=T-age,a,j=aB.x,K=aA.w;vec3 p=position,N,v=aV;vK=K;vS=aB.w;
 if(K<1.5){float a2,a3;v=thr(position,aV,j,te,a);p=fly(position,v,age,.10);vec3 q=fly(position,thr(position,aV,j,te-.02,a2),age+.02,.10),o=fly(position,thr(position,aV,j,te+.02,a3),max(age-.02,0.),.10);vec3 t=normalize(q-o+vec3(0.,1e-5,0.)),s=length(aV.xz)<.02?vec3(1.,0.,0.):normalize(vec3(-aV.z,0.,aV.x)),b=normalize(cross(t,s));s=cross(b,t);
  float sp=length(v+vec3(0.,-9.8*age,0.)),r=aA.z*sqrt(clamp(length(v)/max(sp,.3),.8,4.5))*smoothstep(.015,.10,a);if(K<.5)r*=1.+aB.z*(age*1.5+.5*(vn(vec2(te*34.,j))-.5)+.7*age*(vn(vec2(te*19.,aA.y*1.6+j))-.5));
  if(uIce>.5)r=r*(1.35+.6*vn(vec2(te*9.,aA.y+j)))+.004;
  N=cos(aA.y)*s+sin(aA.y)*b;p+=N*r;if(a<.012)p=position;}
 else if(K<2.5){v=thr(position,aV,j,te,a);p=fly(position,v,age,.05);vec3 dp=aE+aG*sqrt(a)*age,dt=v+vec3(0.,-9.8*age,0.);N=normalize(cross(dp,dt)+vec3(0.,1e-6,0.));float rp=(vn(vec2(aB.w*5.,te*3.))-.5)*min(age*.12,.035)*(uIce>.5?1.6:1.);p+=N*rp;if(a<.012)p=position;}
 else if(K<3.5){N=aE;a=onA(te);p+=N*(.002+.006*vn(vec2(aB.w*30.,te*8.))*a);}
 else{/* a spring */a=onA(T);float r=aA.z,q=aA.x;vec2 c=vec2(cos(aA.y),sin(aA.y))*q;float h=(1.-q*q)*(1.-q*q)*(.62+.5*vn(c*2.6+T*vec2(.7,-1.9)))+.26*(vn(c*5.+vec2(-T*2.3,T))-.5)*(1.-q);p=position+vec3(c.x*r,h*aV.y*a,c.y*r);N=normalize(vec3(c.x*1.2*aV.y/r,1.,c.y*1.2*aV.y/r)+.5*vec3(vn(c*6.+T*2.)-.5,0.,vn(c*6.-T*2.)-.5));age=q;}
 vA=vec4(age,te,j,a);vB=aB;vP=p;vN=N;gl_Position=projectionMatrix*modelViewMatrix*vec4(bend(p),1.);}`;
const FF=`varying vec3 vP,vN;varying vec4 vA,vB;varying float vK,vS;
void main(){if(vA.w<.012)discard;float age=vA.x,te=vA.y,K=vK;if(K<2.5&&vP.y<vB.y-.012)discard;vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 float T=max(vB.z,0.),f,al=1.,cut=0.,px=max(fwidth(vS),1e-5);
 vec3 lam=lampA(max(vA.z>899.?vA.z-900.:vA.z,0.),vP.y,te);
 if(K<.5){/* a frothy jet */float n=vn(vec2(vS*9.+vA.z*7.,te*26.)),m=vn(vec2(vS*5.+vA.z,te*9.));f=clamp(.50+T*(.7+age*1.3)+.55*(n-.5),0.,1.);float st=vn(vec2(vS*15.+vA.z*5.,te*7.));f=clamp(f-.55*smoothstep(.55,.85,st),.12,1.);cut=.10+smoothstep(.15,1.,age*T*1.9)*.85;al=smoothstep(cut-.16,cut+.16,mix(n,m,.45)*.8+st*.2+.10);N=normalize(N+(.5+.6*T)*(vec3(n,m,st)-.5));}
 else if(K<1.5){f=.05;N=normalize(N+.03*vec3(sin(te*60.),0.,cos(te*47.)));}
 else if(K<2.5){/* a sheet: threads first show as streaks, then it tears */float L=vB.z,u=vS;u+=.012*(vn(vec2(u*11.,te*4.))-.5)*age*8.;float n1=vn(vec2(u*41.,te*2.6)),n2=vn(vec2(u*118.,te*6.)),n3=vn(vec2(u*13.,te*9.));float w=.46*n1+.34*n2+.20*n3;cut=smoothstep(.10,1.05,age*L)*.80;al=smoothstep(cut-.10,cut+.12,w+.10);f=clamp(.08+.75*smoothstep(.46,.78,w)*min(1.,.3+age*3.*L)+age*L*.45+.7*smoothstep(.09,0.,vP.y-vB.y),0.,1.);N=normalize(N+.55*vec3(n1-.5,.5*(n3-.5),n2-.5));}
 else if(K<3.5){/* clinging to stone */float n1=vn(vec2(vS*34.,te*5.)),n2=vn(vec2(vS*90.,te*9.)),n3=vn(vec2(vS*13.,te*2.2));f=.05+.62*smoothstep(.62,.95,n1*.6+n2*.25+n3*.3);al=.32+.68*smoothstep(.28,.5,n3*.6+n1*.4+T);N=normalize(N+.45*vec3(n1-.5,n2-.5,n3-.5));al*=vB.z<0.?1.:1.;}
 else{float q=age;f=smoothstep(.45,.95,vn(vP.xz*vec2(38.)+TT()*vec2(2.,-3.))*.6+.55*(1.-q)*vn(vP.xz*17.-TT()*3.));al=1.-smoothstep(.72,1.,q);}
 float nv=max(dot(N,V),0.),F=.03+.97*pow(1.-nv,4.);vec3 R=reflect(-V,N),X=refract(-V,N,.80);
 if(uIce>.5){/* frozen where it stood */float n=vn(vec2(vS*19.+vA.z*3.,te*13.)),m=vn(vec2(vS*61.,te*41.));if(al<.30)discard;N=normalize(N+.5*vec3(n-.5,m-.5,.5-n));nv=max(dot(N,V),0.);F=.05+.95*pow(1.-nv,3.);vec3 c=.78*(uSk*2.5+uSu*(.30+.75*max(dot(N,uLd),0.)+.9*pow(max(dot(-V,uLd),0.),3.)))*mix(vec3(.46,.70,.86),vec3(.93,.98,1.),clamp(.25+.9*n*m+F*.6,0.,1.));c+=lam*.55;float A=mix(.80,.96,F);gl_FragColor=vec4(c*A+envC(reflect(-V,N))*F*.55+uSu*pow(max(dot(reflect(-V,N),uLd),0.),60.)*.5,A);return;}
 vec3 clr=(envC(X)*.6+uSk*.9)*mix(vec3(1.),uTi*1.35,.22),c=foamC(N,V)*mix(vec3(1.),uTi*.5+.55,.35);
 float A=al*mix((K>.5&&K<1.5?.20:.13)+.45*F,.90,f);
 vec3 col=mix(clr*.95,c,f)*A+(envC(R)*F*.75+uSu*pow(max(dot(R,uLd),0.),90.)*.9)*al;
 col+=lam*(K>.5&&K<1.5?.26+.8*F+1.5*smoothstep(.90,1.,sin(te*5.)):(K>1.5?.07+f*.62+F*.25:.22+f*.8))*al*mix(.7,1.,A);
 gl_FragColor=vec4(col,A);}`;
/* drops: aQ the corner; iA jet, landing height, size, spray; iS seed, life, kind (0 drops 1 mist 2 splash 3 fine spray), how long its water flew before */
const DV=`attribute vec2 aQ;attribute vec3 iP,iV;attribute vec4 iA,iS;varying vec2 vQ;varying vec4 vD;varying vec3 vP;varying float vJ;varying vec2 vW;varying vec3 vM;flat varying vec3 vU;
void main(){float T=TT(),L=iS.y,c=T/L+iS.x,n=floor(c),age=fract(c)*L,te=T-age,k=iS.z,a;vec3 r=vec3(h1(n*1.3+iS.x*91.),h1(n*2.1+iS.x*57.),h1(n*.7+iS.x*133.))*2.-1.;
 vec3 v=thr(iP,iV,iA.x,te-iS.w,a),p;float s=iA.z*(.55+.65*h1(iS.x*77.+n)),al=1.;vQ=aQ;vJ=iA.x;
 if(uIce>.5&&k!=1.)a=0.;
 if(k>.5&&k<1.5){a=onA(T-1.);p=iP+vec3(r.x,0.,r.z)*iA.w+vec3(0.,iV.y*(.15+.85*age/L)*(.6+.4*r.y),0.)+uW*age*.55;s=iA.z*(.55+.9*age/L);al=sin(3.14159*age/L)*a*(uIce>.5?.4:1.);}
 else if(k>1.5&&k<2.5){/* thrown up where water lands */float q=length(r.xz)+.01;p=iP+vec3(r.x,0.,r.z)*iA.w*.5;v=vec3(r.x*.55,(.75+.45*r.y)*iV.y,r.z*.55)*sqrt(a+.001);p=fly(p,v,age,.35);}
 else{v+=r*iA.w*length(v)*vec3(1.,.55,1.);p=fly(iP,v,age,.10+.55*h1(iS.x*19.)*iA.w*5.);}
 vec3 w=v+vec3(0.,-9.8*age,0.)+uW*age;if(k!=1.&&(p.y<iA.y||a<.03))s=0.;if(k<.5)s*=smoothstep(.02,.35,age/L)*(1.+age*.9);if(k>2.5)s*=1.+age;
 vP=p;vec4 m=modelViewMatrix*vec4(bend(p),1.);vec3 d=mat3(modelViewMatrix)*w;vec2 e=d.xy;float el=length(e);e=el>.01?e/el:vec2(0.,1.);float st=k==1.?0.:min(el*.045,1.6);vec2 q=aQ*s;q.y*=1.+st;m.xy+=k==1.?q:vec2(e.y,-e.x)*q.x*(k<.5?.8:1.)+e*q.y;
 vD=vec4(iS.x+n*.37,k,al,te);vW=vec2(1.+st,length(mat3(modelViewMatrix)[0])*s/max(-m.z,.05));vM=m.xyz;vU=normalize(mat3(modelViewMatrix)*uLd);gl_Position=projectionMatrix*m;}`;
const DF=`varying vec2 vQ,vW;varying vec4 vD;varying vec3 vP;varying float vJ;varying vec3 vM;flat varying vec3 vU;
void main(){vec3 V=normalize(uCam-vP);float k=vD.y;vec3 lam=lampA(max(vJ>899.?vJ-900.:vJ,0.),vP.y,vD.w);
 if(k>.5&&k<1.5){float d=dot(vQ,vQ);if(d>1.)discard;float n=vn(vQ*2.2+vD.x*31.)*.7+vn(vQ*5.+vD.x*17.)*.3,A=(1.-d)*(1.-d)*(.04+.12*n)*vD.z;vec3 c=foamC(vec3(0.,1.,0.),V)*1.05;
  /* (wider than a real one, or nobody would see it) the bow stands 42 degrees round the point opposite the sun, the fainter one at 51 the other way round */float g=degrees(acos(clamp(-dot(normalize(vM),vU),-1.,1.))),x=(g-38.6)/3.9,y=(56.-g)/4.6;vec3 B=vec3(0.);if(x>-.2&&x<1.2)B=vec3(smoothstep(.45,.8,x)*(1.-smoothstep(1.,1.2,x))+.35*smoothstep(-.2,0.,x)*(1.-smoothstep(.05,.2,x)),smoothstep(.15,.45,x)*(1.-smoothstep(.65,.95,x)),smoothstep(-.2,.12,x)*(1.-smoothstep(.3,.55,x)));if(y>0.&&y<1.)B+=.28*vec3(smoothstep(.5,.8,y)*(1.-smoothstep(.9,1.,y)),smoothstep(.2,.5,y)*(1.-smoothstep(.6,.9,y)),smoothstep(0.,.2,y)*(1.-smoothstep(.3,.6,y)));
  gl_FragColor=vec4(c*A+B*uSu*(1.-d)*(1.-d)*.34*vD.z+lam*A*1.1,A);return;}
 /* several drops in each little picture */float A=0.,H=0.;vec2 g=vec2(0.);float N=k<.5?9.:k>2.5?8.:5.;for(int i=0;i<9;i++){if(float(i)>=N)break;float a=vD.x*13.7+float(i)*2.4;vec2 c=vec2(h1(a)-.5,h1(a+1.7)-.5)*1.45;float r=(.055+.15*pow(h1(a+4.1),2.))*(k>2.5?.8:1.);vec2 q=(vQ-c)*vec2(1.,.72*vW.x);r=max(r,.0022/max(vW.y,1e-4));float d=length(q)/r;if(d<1.){float z=1.-smoothstep(.55,1.,d);if(z>A){A=z;g=q/r;}}}
 if(A<.02)discard;vec3 Nn=normalize(vec3(g.x,-g.y,sqrt(max(0.,1.-dot(g,g)))));float hi=smoothstep(.55,.9,dot(Nn,normalize(vec3(-.35,-.55,.75))));vec3 c=foamC(vec3(0.,.7,0.),V);A*=.72;gl_FragColor=vec4((c*(.78+.35*g.y*-1.)+hi*(uSu*.55+uSk*.4))*A+lam*A*.95,A);}`;
/* basins: what you see through the surface (floor, wall, coins, lamps, dancing light) is worked out where the bent look meets it */
const BV=`uniform vec4 uIa[20],uIb[20];uniform int uIn;attribute vec4 aA,aB;attribute vec2 aO;varying vec3 vP;varying vec4 vA,vB;varying vec2 vO;flat varying vec4 vI[5];
/* how hard each landing hits just now: once a corner, not once a pixel */void main(){float T=TT();for(int i=0;i<20;i++){float k=0.;if(i<uIn&&abs(uIb[i].x-aB.x)<.4)k=uIa[i].w*amp(uIb[i].y,vec3(uIa[i].x,0.,uIa[i].y),T-uIb[i].z);vI[i/4][i%4]=k;}vP=position;vA=aA;vB=aB;vO=aO;gl_Position=projectionMatrix*modelViewMatrix*vec4(bend(position),1.);}`;
const BF=`uniform vec2 uLf;uniform vec4 uIa[20],uIb[20],uLp[8],uCo;uniform int uIn;uniform sampler2D uCau;varying vec3 vP;varying vec4 vA,vB;varying vec2 vO;flat varying vec4 vI[5];
/* a drain's swirl, the wind and the rings of everything that lands: (slope x, slope z, foam) */
vec3 wav(vec2 p){float T=TT(),on=uIce>.5?0.:1.;vec3 s=vec3(0.);if(vB.w<.5){vec2 q=p*7.;s.x+=.05*(vn(q+T*vec2(.9,.3))-.5);s.y+=.05*(vn(q*1.1+31.-T*vec2(.4,.8))-.5);q=p*19.;s.x+=.05*(vn(q-T*vec2(1.3,-.6))-.5);s.y+=.05*(vn(q+57.+T*vec2(.8,1.5))-.5);}
 for(int i=0;i<20;i++){if(i>=uIn)break;float k=vI[i/4][i%4]*on;if(k<.01)continue;vec4 a=uIa[i];vec2 d=p-a.xy;float r=length(d),q=abs(r-a.z);if(q>1.6)continue;vec2 n=d/max(r,.001)*(a.z>0.&&r<a.z?-1.:1.);float sc=.55+.45*vB.z,kk=46./sc;
  float w=q*kk-T*13./sc;s.xy+=n*cos(w)*k*exp(-q*3.2/sc)*smoothstep(0.,.03,q)*.55;s.xy+=n*cos(q*kk*.43-T*7.6/sc+1.)*k*exp(-q*1.7/sc)*.22;
  float bo=smoothstep(.20*sc,.01,q+.05*(vn(p*30.+T*2.)-.5));s.z=max(s.z,bo*min(1.,k*1.6)*(.30+.55*vn(p*34.+vec2(T*3.,-T*2.))+.45*vn(p*83.-T*2.)));}
 float c=T*uS-uCo.z;if(c<3.&&abs(uCo.w-vB.x)<.4){vec2 d=p-uCo.xy;float q=length(d),f=q-c*.6;s.xy+=d/max(q,.01)*cos(f*60.)*exp(-f*f*60.)*(1.-c/3.)*.6;}
 return s;}
vec3 flr(vec2 p,float dep,out float gl){float k=vA.w;vec3 c=uFl;gl=0.;vec2 w=vec2(fwidth(p.x)+fwidth(p.y));float fd=clamp(1.-(w.x-.01)/.03,0.,1.);
 if(k<.5)c*=.80+.34*vn(p*9.)*fd+.12*vn(p*31.);else if(k<1.5){vec2 q=p/.045,i=floor(q),f=abs(fract(q)-.5);float e=smoothstep(.38,.47,max(f.x,f.y)),h=h2(i);c=mix(mix(c,uTi*1.1,step(.55,h)*.75)*(.72+.5*h1(h*9.)),vec3(.55),e*.7);c=mix(uFl*.75+uTi*.2,c,fd);}
 else if(k<2.5){vec2 q=p/.075,i=floor(q);float b=9.;float id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y);vec2 o=vec2(h2(g),h2(g+7.3));float d=length((g+.2+.6*o-q)*vec2(1.,.8+.4*o.x));if(d<b){b=d;id=h2(g+3.1);}}c*=mix(.80,(.55+.75*id)*(1.05-b*.9),fd);c=mix(c,c*vec3(.85,.95,1.05),step(.6,id)*fd);}
 else if(k<3.5){vec2 q=p/vec2(.42,.28);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);c*=(.78+.35*h2(floor(q)))*(1.-.45*smoothstep(.46,.49,max(f.x,f.y))*fd);}
 else c*=.85+.2*vn(vec2(p.x*160.,p.y*3.))*fd;
 /* coins */float cn=fract(vB.y);if(cn>.01){vec2 q=p/.085,i=floor(q);vec2 o=vec2(h2(i+1.7),h2(i+9.1));if(h2(i+4.4)<cn){vec2 d=(fract(q)-.28-.44*o)*.085;float r=length(d)/.0125;if(r<1.){float g=h2(i+2.2);vec3 m=g<.45?vec3(1.,.70,.25):g<.75?vec3(.85,.42,.22):vec3(.86,.88,.90);c=m*(.75+.35*smoothstep(.95,.80,r)*smoothstep(.62,.72,r)+.2*step(r,.5));gl=1.;}else if(r<1.6)c*=.62+.38*smoothstep(1.,1.6,r);}}
 /* fish: the whole part of coins says how many */float fN=floor(vB.y);if(fN>.5&&uIce<.5){float t=TT();for(int i=0;i<7;i++){float fi=float(i);if(fi>=fN)break;float h=h1(fi*7.3+1.),g=h1(fi*3.1+5.),sp=.16+.14*h,a=(g<.5?-1.:1.)*t*sp+fi*2.4,ra=vB.z*(.26+.40*fract(h*5.7+fi*.31)+.07*sin(t*.31+fi*2.));vec2 q=vec2(cos(a),sin(a))*ra,di=vec2(-sin(a),cos(a))*(g<.5?-1.:1.);
  vec2 e=w*0.+p-q;float x=dot(e,di),y=dot(e,vec2(-di.y,di.x)),L=.13+.07*g;y+=.030*sin(t*(4.+3.*h)-x*16.+fi)*smoothstep(L*.6,-L*1.3,x);float u=x/L,bw=L*.27*sqrt(max(0.,1.-u*u))*(u<0.?1.+u*.45:1.),tl=u<-.80&&u>-1.55?L*.30*(-u-.72):0.,fn=abs(u-.25)<.22?L*.42*(1.-abs(u-.25)/.22*.6)*step(bw,abs(y)):0.;
  vec2 e2=e-vec2(.05,.04);float sh2=length(vec2(dot(e2,di),dot(e2,vec2(-di.y,di.x))*2.6))/L;c*=1.-.35*smoothstep(1.,.5,sh2);
  float ph=vn(vec2(u*2.2+fi*5.,y/L*3.));vec3 k1=h<.33?vec3(1.,.42,.08):h<.66?vec3(.95,.93,.88):vec3(1.,.72,.16),k2=h<.33?vec3(1.,.90,.80):h<.66?vec3(.95,.25,.08):vec3(.12,.11,.12);vec3 f=mix(k1,k2,smoothstep(.52,.60,ph));float ay=abs(y);if(ay<bw)c=f*(1.15-.5*ay/max(bw,.001));else if(ay<tl||ay<fn)c=mix(c,f,.62);if(length(vec2(u-.74,ay/L-.12))<.055)c=vec3(.03);}}
 return c;}
void main(){vec3 V=normalize(uCam-vP);float T=TT(),ed=vA.x,dep=vA.y;vec2 p=vP.xz;vec3 s=wav(p);float px=fwidth(p.x)+fwidth(p.y),far=clamp(1.-(px-.02)/.08,.12,1.);s.xy*=far;vec3 N=normalize(vec3(-s.x,1.,-s.y));if(dot(N,V)<.02)N=normalize(N+V*.05);
 float nv=max(dot(N,V),.02),F=.045+.955*pow(1.-nv,4.6);
 if(uIce>.5){/* ice, with cracks, bubbles and blown snow */float n=vn(p*3.1),m=vn(p*9.7+4.),cr=abs(vn(p*2.3+8.)-.5),c2=abs(vn(p*5.1+21.)-.5);float k=smoothstep(.014,.0,cr)*.8+smoothstep(.012,0.,c2)*.45,sn=smoothstep(.56,.70,n*.55+m*.25+.12*vn(p*27.)+.30*smoothstep(.30,0.,ed));vec3 l=uSk*2.3+uSu*(.20+.75*max(uLd.y,0.));vec3 c=mix(vec3(.30,.52,.62)*(.8+.4*m),vec3(.72,.86,.94),clamp(k+.25*n,0.,1.));c=mix(c,vec3(.93,.95,.98),sn);c*=l;c+=lampC(0.,T)*uLm.y*.30*(1.-.6*sn);gl_FragColor=vec4(c+envC(reflect(-V,vec3(0.,1.,0.)))*F*.8*(1.-sn),.98);return;}
 vec3 X=refract(-V,N,.75);float t=dep/max(-X.y,.12);vec2 sh=X.xz*t;float o=dot(sh,vO);float wall=o>ed?1.:0.,q=wall>.5?ed/max(o,1e-4):1.;vec2 fp_=p+sh*q;float d=dep*q,gl;
 vec3 c=flr(fp_,dep,gl);if(wall>.5)c=uFl*(.92+.25*vn(vec2(dot(p,vec2(-vO.y,vO.x))*14.,d*22.)))*(1.-.35*d/dep);
 float t2=T;vec2 cq=fp_*(.95/max(.35,sqrt(vB.z)))+s.xy*.05;float cu=min(texture2D(uCau,cq+t2*vec2(.021,.013)).r,texture2D(uCau,cq*.83+.37-t2*vec2(.013,.022)).r);cu=mix(.12,cu,far);
 float day=max(uLd.y,0.);vec3 li=uSk*2.3+uSu*day*(.45+3.6*cu)*(1.-.3*wall)+uSk*cu*1.2;li*=1.-.32*smoothstep(.10,0.,max(ed-0.,0.))*step(wall,.5);
 vec3 lm=lampC(0.,T)*uLm.y;for(int i=0;i<8;i++){if(uLp[i].w<.5||abs(uLp[i].w-1.-vB.x)>.4)continue;float e=distance(fp_,uLp[i].xz);vec3 lc=lampC(uLp[i].y,T)*uLm.y;li+=lc*(2.6*exp(-e*e*14.)+1.5*exp(-e*1.9))*(.65+1.9*cu);if(e<.032&&gl<.5)c=mix(c,vec3(1.),.6);}
 c=c*li+gl*uSu*.05;float ab=d*1.25+length(sh)*q*.35;c*=exp(-ab*(1.-uTi)*.95);c+=uTi*(uSk*.75+uSu*day*.22)*(1.-exp(-ab*1.7));c+=lm*(uTi*.5+.25)*.20*(1.-exp(-ab*2.));
 vec3 rf=envC(reflect(-V,N));/* the jets stand on their heads in it */vec3 R=reflect(-V,normalize(vec3(-s.x*.35,1.,-s.y*.35)));for(int i=0;i<8;i++){vec4 a=uLp[i];if(a.w<.5)continue;vec2 d2=a.xz-p;float al=dot(d2,normalize(R.xz+1e-4));if(al>0.){vec2 n=d2-normalize(R.xz+1e-4)*al;float hh=al*R.y/max(length(R.xz),.02);rf+=(uSk*.5+uSu*.12+lampC(a.y,T)*uLm.y*.6)*exp(-dot(n,n)*160.)*smoothstep(1.4,.2,hh)*.6;}}
 float fo=clamp(s.z,0.,1.)*(vB.w>.5?.0:1.)+.55*smoothstep(.035,.0,ed+.02*(vn(p*26.+T*.6)-.5))*smoothstep(.45,.75,vn(p*17.+vec2(T*.35,-T*.2)));
 if(vB.w>1.5){/* a slow swirl to the drain */vec2 e=p-uCo.xy*0.;float a=atan(e.y,e.x),r=length(e);fo+=.30*smoothstep(.62,.85,vn(vec2(a*1.6+T*.55+1.4/(r+.15),r*9.+T*.3)))*smoothstep(vB.z,.1,r);}
 fo=clamp(fo,0.,1.)*mix(.55,1.,far);vec3 fc=uSk*1.6+uSu*(.25+.42*day)+lm*.45;
 c=mix(c*(1.-F)+rf*F,fc,fo*.86);
 /* autumn leaves (uLf.x) and spring blossom (uLf.y) drifting on it */float lv=max(uLf.x,uLf.y);if(lv>.02&&vB.z>.3){for(int i=0;i<9;i++){float fi=float(i),h=h1(fi*5.1+vB.x*3.+2.),g=h1(fi*8.7+vB.x+7.);if(h>lv)continue;float a=T*(.05+.05*g)*(g<.5?-1.:1.)+fi*2.4,ra=vB.z*(.35+.55*fract(g*7.3+fi*.27))+.03*sin(T*.5+fi);vec2 q=p-vec2(cos(a),sin(a))*ra;float b=a*2.+h*6.+.4*sin(T*.7+fi);q=mat2(cos(b),sin(b),-sin(b),cos(b))*q;bool le=uLf.x>uLf.y;q/=le?vec2(.085,.050):vec2(.030,.023);float k=le?abs(q.y)-(1.-q.x*q.x)*(.75+.25*abs(sin(q.x*9.))):length(q)-1.;if(abs(q.x)<1.05&&k<0.){vec3 m=le?(g<.4?vec3(.80,.28,.05):g<.7?vec3(.86,.55,.08):vec3(.55,.16,.06)):vec3(.98,.72,.80);if(le&&abs(q.y)<.09)m*=.6;c=m*(uSk*2.2+uSu*(.15+.8*day))+lm*.05;}}}
 gl_FragColor=vec4(c,.98);}`;
const bl={transparent:true,depthWrite:false,blending:C.CustomBlending,blendSrc:C.OneFactor,blendDst:C.OneMinusSrcAlphaFactor,blendSrcAlpha:C.ZeroFactor,blendDstAlpha:C.OneFactor,side:C.DoubleSide},mk=(n,v,f,o)=>{const m=new C.ShaderMaterial({uniforms:U,vertexShader:'precision highp float;'+COM+v,fragmentShader:'precision highp float;'+COM+f,...o});m.name=n;return m;};
FNT.M={film:mk('fntfilm',FV,FF,bl),drop:mk('fntdrop',DV,DF,bl),pool:mk('fntpool',BV,BF,{side:C.FrontSide})};

/* ================= the builder ================= */
function fntW(seed=11){const R=rnd(seed),F={p:[],V:[],E:[],G:[],A:[],B:[],I:[]},D={P:[],V:[],A:[],S:[]},Bs=[],Q={p:[],A:[],B:[],O:[],I:[]},imp=[],lamps=[];let top=.2,wid=.2,nj=0;
 const grow=(x,y,z)=>{top=Math.max(top,y);wid=Math.max(wid,Math.hypot(x,z));},vtx=(P,v,A,B,E=[0,0,0],G=[0,0,0])=>{F.p.push(...P);F.V.push(...v);F.A.push(...A);F.B.push(...B);F.E.push(...E);F.G.push(...G);return F.p.length/3-1;},grid=(o,nu,nt)=>{for(let j=0;j<nt;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;F.I.push(a,b,c,b,d,c);}};
 const inB=(b,x,z)=>b.has(x-b.x,z-b.z),fall=(y,vy,yl)=>{const q=vy*vy+2*G9*(y-yl);return q<0?-1:(vy+Math.sqrt(q))/G9;};
 /* where a throw comes down */const land=(P,v)=>{let T=fall(P[1],v[1],0),y=0,b=-1;Bs.forEach((k,i)=>{const t=fall(P[1],v[1],k.y);if(t<=.02&&P[1]<=k.y+.001&&v[1]<=0)return;if(t>0&&t<T&&inB(k,P[0]+v[0]*t,P[2]+v[2]*t)){T=t;y=k.y;b=i;}});return{T:Math.max(T,.05),y,b,x:P[0]+v[0]*T,z:P[2]+v[2]*T};};
 const drops=(P,v,j,L,n,s,sp,k=0,T,dl=0)=>{for(let i=0;i<n;i++){D.P.push(...P);D.V.push(...v);D.A.push(j,L,s,sp);D.S.push(R(),T*(1+.12*R()),k,dl);}};
 const W={Bs,imps:imp,R,
  basin(o){const b={x:0,z:0,y:0,dep:.2,fl:0,coins:0,...o};let P;if(o.P)P=o.P;else if(o.w){const c=Math.min(o.c??.02,o.w/2-.001,o.d/2-.001);P=[];for(const[sx,sz,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){const a=(a0+i/5)*PI/2;P.push([sx*(o.w/2-c)+Math.cos(a)*c,sz*(o.d/2-c)+Math.sin(a)*c]);}/* straight sides in pieces: the ball is round */const Z=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.5));for(let k=0;k<n;k++)Z.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n]);});P=Z;}else{const n=Math.max(20,Math.min(72,Math.round(o.r*30+14)));P=Array.from({length:n},(_,i)=>[Math.cos(i/n*TAU)*o.r,Math.sin(i/n*TAU)*o.r]);}
   const n=P.length,rm=Math.max(...P.map(p=>Math.hypot(...p)));b.rm=rm;b.has=(x,z)=>{if(o.r0&&Math.hypot(x,z)<o.r0)return false;let c=false;for(let i=0,j=n-1;i<n;j=i++){const[a,q]=P[i],[e,f]=P[j];if((q>z)!==(f>z)&&x<(e-a)*(z-q)/(f-q)+a)c=!c;}return c;};
   const id=Bs.push(b)-1,st=b.still?1:b.drain?2:0,ed=(x,z)=>{let d=9,ox=0,oz=1;for(let i=0;i<n;i++){const[a,q]=P[i],[e,f]=P[(i+1)%n],ux=e-a,uz=f-q,t=Math.max(0,Math.min(1,((x-a)*ux+(z-q)*uz)/(ux*ux+uz*uz+1e-9))),dx=a+ux*t-x,dz=q+uz*t-z,l=Math.hypot(dx,dz);if(l<d-1e-6){d=l;const m=Math.hypot(ux,uz)||1;ox=uz/m;oz=-ux/m;}}if((ox*x+oz*z)<0&&!o.P){ox=-ox;oz=-oz;}return[d,ox,oz];};
   const area=P.reduce((s,p,i)=>{const q=P[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1];},0),fl=area<0?-1:1,nr=Math.max(4,Math.min(12,Math.ceil(rm/.35))),in0=o.r0?o.r0/rm:0,o0=Q.p.length/3;for(let k=0;k<=nr;k++)for(let i=0;i<n;i++){const u=k===0&&!o.r0?.0001:in0+(1-in0)*Math.pow(k/nr,.8),x=P[i][0]*u,z=P[i][1]*u,e=ed(x,z);Q.p.push(b.x+x,b.y,b.z+z);Q.A.push(o.r0?Math.min(e[0],Math.hypot(x,z)-o.r0):e[0],b.dep,0,b.fl);Q.B.push(id,b.coins,rm,st);const l=Math.hypot(x,z);if(k===0||!e[0]&&0)Q.O.push(0,0);else Q.O.push(e[1]*fl*(o.P?1:fl),e[2]*fl*(o.P?1:fl));}
   for(let k=0;k<nr;k++)for(let i=0;i<n;i++){const a=o0+k*n+i,q=o0+k*n+(i+1)%n,c=a+n,d=q+n;fl>0?Q.I.push(a,q,c,q,d,c):Q.I.push(a,c,q,q,c,d);}grow(b.x+rm,b.y,b.z);return id;},
  imp(b,x,z,o={}){if(imp.length<20)imp.push([x,z,o.ring||0,o.s??.5,b,o.j??-1,o.d||0]);},
  lamp(b,x,z,j=0){if(lamps.length<8)lamps.push([x,j,z,b+1]);},
  vel(y,h,dx,dz,yl=0){const vy=Math.sqrt(2*G9*Math.max(h,.001)),T=fall(y,vy,yl);return[dx/T,vy,dz/T];},
  jet(x,y,z,h,dx=0,dz=0,o={}){let v=W.vel(y,h,dx,dz),L=land([x,y,z],v);if(L.b>=0||o.yl!=null)v=W.vel(y,h,dx,dz,o.yl??L.y);return W.arch(x,y,z,...v,o);},
  arch(x,y,z,vx,vy,vz,o={}){const P=[x,y,z],v=[vx,vy,vz],L=land(P,v),r=o.r||.02,j=o.j??-1,br=o.clear?0:o.br??.6,up=vy/G9,flat=Math.hypot(vx,vz)*L.T,tall=flat<.5*vy*vy/G9*.9+.02&&!o.clear,T=tall?Math.min(L.T,up*1.08+.02):L.T*1.02,sd=o.sd||(r>.02?8:6),n=Math.max(8,Math.min(o.clear?30:22,Math.round(T*26)));if(j>=0&&j<950)nj=Math.max(nj,j%900+1);
   const o0=F.p.length/3;for(let k=0;k<=n;k++)for(let i=0;i<=sd;i++)vtx(P,v,[T*k/n,i/sd*TAU,r,o.clear?1:0],[j,L.y,br/Math.max(.35,T),i/sd]);grid(o0,sd,n);
   const N=o.n??(o.clear?0:Math.round(16+75*Math.min(1.5,L.T)*Math.min(1.5,r/.02)));if(N)drops(P,v,j,L.y,N,o.ds||Math.max(.022,r*2.1),o.sp??(.05+.07*br),0,L.T*1.05);if(N>24)drops(P,v,j,L.y,Math.round(N*.4),r*1.2+.014,(o.sp??(.05+.07*br))*2.1,3,L.T*1.1);
   const s=Math.min(1,r*22);if(L.b>=0){if(!o.noimp)W.imp(L.b,L.x,L.z,{s:o.is??s,j,d:L.T});}if(!o.nospl)W.spray(L.x,L.y,L.z,r*3+(tall?h_(v)*.05:0),o.ns??Math.round(5+s*9),Math.max(.010,r*.75),{j,d:L.T,v:.9+vy*.12,L:L.y});grow(L.x,y+vy*vy/2/G9*1.05,L.z);return L;},
  spray(x,y,z,r,n,s,o={}){const vy=o.v||1.1;drops([x,y,z],[0,vy,0],o.j??-1,(o.L??y)-.002,n,s,r,2,2*vy/G9*1.25,o.d||0);},
  mist(x,y,z,r,h,n=10,o={}){drops([x,y,z],[0,h,0],-1,-9,n,o.s||r*.6,r,1,o.T||3.6);grow(x+r,y+h,z);},
  /* a film of nu × nt; P(u), V(u) */film(P,Vf,nu,o={}){const j=o.j??-1,o0=F.p.length/3,Ps=[],Vs=[];for(let i=0;i<=nu;i++){Ps.push(P(i/nu));Vs.push(Vf(i/nu));}let T=0;const L=Ps.map((p,i)=>land(p,Vs[i]));for(const l of L)T=Math.max(T,l.T);const yl=Math.min(...L.map(l=>l.y));T*=1.01;const nt=o.nt||Math.max(7,Math.min(18,Math.round(T*22)));let s=0;const S=Ps.map((p,i)=>s+=i?Math.max(Math.hypot(...p.map((q,k)=>q-Ps[i-1][k])),Math.hypot(...p.map((q,k)=>q+Vs[i][k]*T*.6-Ps[i-1][k]-Vs[i-1][k]*T*.6))):0);
   for(let k=0;k<=nt;k++)for(let i=0;i<=nu;i++){const a=Math.max(0,i-1),b=Math.min(nu,i+1),d=1/(b-a);vtx(Ps[i],Vs[i],[T*k/nt,0,0,2],[j,o.yl??L[i].y,(o.thr??.6)/T,S[i]+(o.u0||0)],Ps[b].map((q,m)=>(q-Ps[a][m])*d),Vs[b].map((q,m)=>(q-Vs[a][m])*d));}grid(o0,nu,nt);
   const N=o.n??Math.round(s*18);for(let i=0;i<N;i++){const k=Math.floor(R()*nu),l=L[k];drops(Ps[k],Vs[k],j,l.y,1,o.ds||.022,.05,0,l.T*1.05);if(i%2===0)drops([l.x,l.y,l.z],[0,.8+.3*Math.sqrt(T),0],j,l.y-.002,1,.013,.05,2,.24,l.T);}for(const l of L)grow(l.x,Math.max(...Ps.map((p,i)=>p[1]+Math.max(0,Vs[i][1])**2/2/G9)),l.z);return{L,T};},
  fan(x,y,z,h,w,o={}){const a=o.a||0,vy=Math.sqrt(2*G9*h),c=Math.cos(a),s=Math.sin(a),T=2*vy/G9,q=W.film(u=>[x+(u-.5)*.05*c,y,z-(u-.5)*.05*s],u=>{const e=(u-.5)*2,k=e*w/2/T,f=vy*(1-.28*e*e),l=(o.lean||0)/T;return[k*c+l*s,f,-k*s+l*c];},16,{thr:.85,n:34,...o});const m=q.L;for(const i of[2,8,14])if(m[i].b>=0)W.imp(m[i].b,m[i].x,m[i].z,{s:.45,j:o.j??-1,d:m[i].T});return q;},
  bell(x,y,z,r,o={}){const yl=o.yl??Bs.reduce((q,b)=>b.y<y-.02&&b.y>q&&inB(b,x+r*.97,z)?b.y:q,0),vy=Math.sqrt(2*G9*(o.h??.06)),r0=o.r0||.03,T=fall(y,vy,yl),vr=(r-r0)/T;const q=W.film(u=>{const a=u*TAU;return[x+Math.cos(a)*r0,y,z+Math.sin(a)*r0];},u=>{const a=u*TAU;return[Math.cos(a)*vr,vy,Math.sin(a)*vr];},36,{thr:.42,n:Math.round(20+r*50),...o});const b=q.L[0].b;if(b>=0)W.imp(b,x,z,{ring:r,s:.42,j:o.j??-1,d:T});return q;},
  sheet(P,o={}){const C3=P.map(p=>new V3(...p)),v=o.v??.45,nu=o.nu||Math.max(6,Math.round(P.length>2?P.length*3:C3[0].distanceTo(C3[1])*14)),at=u=>{const k=Math.min(P.length-1.0001,u*(P.length-1)),i=Math.floor(k);return C3[i].clone().lerp(C3[i+1],k-i).toArray();},dir=u=>{if(typeof o.dir==='function')return o.dir(u);if(o.dir)return o.dir;const a=at(Math.max(0,u-.02)),b=at(Math.min(1,u+.02)),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];};const q=W.film(at,u=>{const d=dir(u),k=o.vv?o.vv(u):1;return[d[0]*v*k,o.vy||0,d[1]*v*k];},nu,{thr:.7,...o}),n=Math.min(o.ni||6,20-imp.length);if(!o.noimp)for(let i=0;i<n;i++){const l=q.L[Math.round((i+.5)/n*nu)];if(l.b>=0)W.imp(l.b,l.x,l.z,{s:o.is??.4,j:o.j??-1,d:l.T});}return q;},
  spill(b,o={}){const B=Bs[b],r=(o.r||B.rm)+(o.over??.03),y=o.y??B.y,n=o.n||0,v=o.v??.35,q=[];if(!n){const f=W.film(u=>[B.x+Math.cos(u*TAU)*r,y,B.z+Math.sin(u*TAU)*r],u=>[Math.cos(u*TAU)*v,0,Math.sin(u*TAU)*v],Math.max(28,Math.min(72,Math.round(r*46))),{thr:.75,...o}),l=f.L[0];if(l.b>=0){const c=Bs[l.b];W.imp(l.b,B.x,B.z,{ring:Math.hypot(l.x-B.x,l.z-B.z),s:o.is??.35,d:l.T});}return[f];}
   const sp=TAU/n*(o.w||.45);for(let i=0;i<n;i++){const a=(o.a0||0)+i/n*TAU,f=W.film(u=>{const e=a+(u-.5)*sp;return[B.x+Math.cos(e)*r,y,B.z+Math.sin(e)*r];},u=>{const e=a+(u-.5)*sp,k=v*(.75+.5*Math.sin(PI*u));return[Math.cos(a+(u-.5)*sp*.6)*k,0,Math.sin(a+(u-.5)*sp*.6)*k];},Math.max(5,Math.round(sp*r*22)),{thr:.6,u0:i*3.7,...o,n:o.nd??8}),l=f.L[f.L.length>>1];if(l.b>=0&&n<=12)W.imp(l.b,l.x,l.z,{s:o.is??.4,d:l.T});q.push(f);}return q;},
  cling(P,w,o={}){const c=new C.CatmullRomCurve3(P.map(p=>new V3(...p)),false,'centripetal'),l=c.getLength(),n=o.nt||Math.max(4,Math.round(l*16)),nu=o.nu||4,v=o.v||.7,o0=F.p.length/3,u0=R()*9;for(let k=0;k<=n;k++){const t=k/n,p=c.getPointAt(t),g=c.getTangentAt(t),N=new V3(...(o.N?o.N(t,p):[0,0,1])).normalize(),S=new V3().crossVectors(g,N).normalize(),ww=typeof w==='function'?w(t):w;for(let i=0;i<=nu;i++){const e=i/nu-.5,q=p.clone().addScaledVector(S,e*ww).addScaledVector(N,(o.lift||.003)-(o.cv||0)*e*e*ww);vtx(q.toArray(),[0,0,0],[t*l/v,0,0,3],[-1,-9,o.wet??.15,u0+e*ww],N.clone().addScaledVector(S,e*(o.cv||.4)).normalize().toArray());}}grid(o0,nu,n);const q=c.getPointAt(1);if(o.end!==0)W.fallEnd(q,typeof w==='function'?w(1):w,l/v,o);},
  fallEnd(q,w,d,o){const L=land([q.x,q.y+.001,q.z],[0,0,0]);if(L.b>=0)W.imp(L.b,q.x,q.z,{s:Math.min(.5,.12+w),d:d+L.T});W.spray(q.x,L.y,q.z,w*.6,o.ns??5,.010,{d:d+L.T,v:.5+(q.y-L.y)*.6,L:L.y});},
  skin(P,o={}){const n=o.nu||Math.max(16,Math.min(48,Math.round(Math.max(...P.map(p=>p[0]))*60+12))),o0=F.p.length/3,v=o.v||.6,X=o.x||0,Z=o.z||0,a0=o.a0||0,ar=o.arc||TAU;let d=0;P.forEach((p,k)=>{const a=P[Math.max(0,k-1)],b=P[Math.min(P.length-1,k+1)];if(k)d+=Math.hypot(p[0]-P[k-1][0],p[1]-P[k-1][1]);const tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,nr=-ty/l,ny=tx/l;for(let i=0;i<=n;i++){const e=a0+i/n*ar,c=Math.cos(e),s=Math.sin(e),q=p[0]+nr*.003;vtx([X+c*q,p[1]+ny*.003,Z+s*q],[0,0,0],[d/v,0,0,3],[-1,-9,o.wet??.12,e*Math.max(p[0],.02)],[c*nr,ny,s*nr]);}});grid(o0,n,P.length-1);},
  boil(x,y,z,r,h){const nu=20,nt=7,o0=F.p.length/3;for(let k=0;k<=nt;k++)for(let i=0;i<=nu;i++)vtx([x,y+.002,z],[0,h,0],[k/nt,i/nu*TAU,r,4],[-1,-9,0,i/nu]);grid(o0,nu,nt);const b=Bs.findIndex(b=>Math.abs(b.y-y)<.03&&inB(b,x,z));if(b>=0)W.imp(b,x,z,{ring:r*.8,s:.45});W.spray(x,y+h*.6,z,r*.6,Math.round(6+r*30),.012,{v:.7+h*3,L:y});grow(x,y+h*2,z);},
  done(){const A=(a,n)=>new C.BufferAttribute(new Float32Array(a),n),H=new C.Sphere(new V3(0,top/2,0),Math.hypot(wid*1.15,top/2+.1)+.1),O={imp,lamps,nj:Math.max(1,nj),top,wid,Bs,lay:lamps.length&&Bs.length?Bs[lamps[0][3]-1].y:0};
   if(F.p.length){const g=O.film=new C.BufferGeometry();g.setAttribute('position',A(F.p,3));g.setAttribute('aV',A(F.V,3));g.setAttribute('aA',A(F.A,4));g.setAttribute('aB',A(F.B,4));g.setAttribute('aE',A(F.E,3));g.setAttribute('aG',A(F.G,3));g.setIndex(F.I);g.boundingSphere=H;}
   const n=D.A.length/4;if(n){/* mixed, so that fewer of them is still all of the fountain */const o=[...Array(n).keys()];for(let i=n-1;i>0;i--){const k=Math.floor(R()*(i+1));[o[i],o[k]]=[o[k],o[i]];}const pk=(a,s)=>{const r=new Float32Array(n*s);o.forEach((q,i)=>{for(let k=0;k<s;k++)r[i*s+k]=a[q*s+k];});return new C.InstancedBufferAttribute(r,s);};
    const g=O.drop=new C.InstancedBufferGeometry();g.setAttribute('position',A([0,0,0,0,0,0,0,0,0,0,0,0],3));g.setAttribute('aQ',A([-1,-1,1,-1,1,1,-1,1],2));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',pk(D.P,3));g.setAttribute('iV',pk(D.V,3));g.setAttribute('iA',pk(D.A,4));g.setAttribute('iS',pk(D.S,4));g.instanceCount=O.n=n;g.boundingSphere=H;}
   if(Q.p.length){const g=O.pool=new C.BufferGeometry();g.setAttribute('position',A(Q.p,3));g.setAttribute('aA',A(Q.A,4));g.setAttribute('aB',A(Q.B,4));g.setAttribute('aO',A(Q.O,2));g.setIndex(Q.I);g.computeBoundingSphere();}return O;}};
 const h_=v=>v[1]*v[1]/2/G9;return W;}
FNT.W=fntW;
/* ================= hung on a thing ================= */
const m4=new C.Matrix4(),v3=new V3(),v4=new V3(),PI1=1/PI;
/* the numbers of the fountain that's about to be drawn */
function set(o,cam,m,out){const S=o.userData.S,env=out?FNT.belt:S.shot?FNT.day:FNT.env,w=o.matrixWorld,s=w.getMaxScaleOnAxis(),O=S.O;m4.copy(w).invert();U.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(m4);U.uLd.value.copy(env.sun).transformDirection(m4);U.uW.value.copy(env.wind).transformDirection(m4).multiplyScalar(env.wk*(S.cov?.15:1));
 const T=U.uS.value=Math.sqrt(s);U.uOn.value.set(S.on?1:0,S.t0/T);U.uSh.value=S.show;U.uNj.value=O.nj;U.uIce.value=S.ice?1:0;U.uBnd.value=S.bend*s;U.uTi.value.copy(S.tint);U.uFl.value.copy(S.floor);const k=S.cov?.5:1;U.uSu.value.copy(env.su).multiplyScalar(k*k);U.uSk.value.copy(env.sk).multiplyScalar(k);U.uGr.value.copy(env.gr).multiplyScalar(k);U.uBk.value.copy(env.bk).multiplyScalar(k);
 const l=S.lamp,n=env.night;U.uLm.value.set(l==='off'?0:l==='rain'?2:l==='slow'?3:1,(.02+.98*Math.max(n,S.cov?.5:0))*(S.on?1:.35),O.lay,1.1/Math.max(.5,O.top));if(FNT.LAMP[l])U.uLc.value.setRGB(...FNT.LAMP[l]);
 if(m===FNT.M.pool){U.uIn.value=O.imp.length;O.imp.forEach((q,i)=>{U.uIa.value[i].set(q[0],q[1],q[2],q[3]);U.uIb.value[i].set(q[4],q[5],q[6],0);});for(let i=0;i<8;i++){const q=O.lamps[i];q?U.uLp.value[i].set(...q):U.uLp.value[i].w=0;}U.uCo.value.copy(S.coin);}
 for(let i=0;i<4;i++)U.uStp.value[i].copy(S.stp[i]).setZ(S.stp[i].z/T);U.uAim.value.copy(S.aim);if(m===FNT.M.drop){v3.setFromMatrixPosition(w);const d=v3.distanceTo(v4.setFromMatrixPosition(cam.matrixWorld))/Math.max(.6,O.top*s);o.geometry.instanceCount=S.few?Math.min(O.n,40):Math.max(6,Math.round(O.n*Math.min(1,Math.pow(Math.max(.02,1.25-d/26),1.4)*1.05)));}
 m.uniformsNeedUpdate=true;}
FNT.env={sun:new V3(.4,.8,.3),wind:new V3(1,0,0),wk:.5,su:new C.Color(3,2.8,2.5),sk:new C.Color(.55,.62,.7),gr:new C.Color(.12,.2,.08),bk:new C.Color(.35,.6,.9),night:0};
FNT.day={...FNT.env,wk:.2,su:new C.Color(.95,.90,.82),sk:new C.Color(.42,.47,.55),bk:new C.Color(.45,.68,.95)};/* for the pictures on the buttons */
FNT.belt={...FNT.day,su:new C.Color(.60,.56,.50),sk:new C.Color(.27,.33,.41)};
/* light, wind and clock of this moment, once a frame */
FNT.tick=t=>{U.uT.value=(t+(FNT.skip||0))%3600;const E=FNT.env;E.sun.copy(sunDir).normalize();E.su.copy(sun.color).multiplyScalar(sun.intensity*PI1);const h=LIT.hemi;if(h){E.sk.copy(h.color).multiplyScalar(h.intensity*PI1).add(tc.copy(amb.color).multiplyScalar(amb.intensity*PI1));E.gr.copy(h.groundColor).multiplyScalar(h.intensity*PI1*.8);}if(scene.background&&scene.background.isColor)E.bk.copy(scene.background);E.night=1-LIT.dayK;
 if(typeof WX!=='undefined'&&WX.wd){E.wind.copy(WX.wd);E.wk=.35+.5*(WX.wind||1);}
 const P=JB.play;if(P){const s=JB_SONGS[P.rec.song|0],b=30/s.bpm;U.uMu.value.set(U.uT.value-(P.A.currentTime-(P.end-.3-2*s.n.split(' ').length*b)),b,1,0);s.n.split(' ').forEach((n,i)=>U.uNo.value[i]=n==='.'?-99:+n);}else U.uMu.value.z=0;};
const tc=new C.Color();
/* the water of a model: called from a style's after() */
FNT.mount=(g,O,o)=>{const S={O,on:o.on!==0,t0:-99,show:o.show||0,ice:o.ice||0,bend:o.bend||0,tint:new C.Color(o.tint??0x4fa8b4),floor:new C.Color(o.floor??0xb5a68c),lamp:o.lamp||'off',cov:0,few:0,coin:new C.Vector4(0,0,-99,0),stp:Array.from({length:4},()=>new C.Vector4(0,0,-99,0)),aim:new V3(0,0,0),M:[]};
 for(const[k,ro]of[['pool',0],['film',2],['drop',3]]){if(!O[k])continue;const m=new C.Mesh(O[k],FNT.M[k]);m.renderOrder=ro;m.userData={S,noShadow:1,fnt:k,noSnap:1};m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.onBeforeRender=(r,sc,cam)=>{/* the build belt and other pictures have a renderer of their own, see-through and with no exposure: the day's light there, and the water counts in the picture's alpha (in the world that is a mark, 00) */const out=r!==renderer,M=FNT.M[k];if(M.transparent){M.blendSrcAlpha=out?C.OneFactor:C.ZeroFactor;M.blendDstAlpha=out?C.OneMinusSrcAlphaFactor:C.OneFactor;}set(m,cam,M,out);};g.add(m);S.M.push(m);}g.userData.fnt=S;return S;};
}
function fntFrame(dt,t){try{FNT.tick(t);if(FNT.play)FNT.play(dt,t);}catch(e){if(!FNT.err){FNT.err=1;console.error(e);}}}
