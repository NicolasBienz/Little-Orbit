/* ---------- the seasons ----------
   Provisional Home and New Home have a year: once round the sun (13d). The year is long on purpose (ORB.T0, 13d) and everything in it goes slowly. Nothing of it is saved: ssnPh(id) reads the time of year off the angle at which the planet stands on its ring (0 the first day of spring,
   .25 summer, .5 autumn, .75 winter; summer is when the side where the houses are leans towards the sun), so every view of it agrees, and sleeping moves it on (profile.skyT).
   season(id) → {ph, i 0..3, k how far into it 0..1, key, name, next, left (seconds), leaf, blossom, and the numbers of SSN_Y: gold fresh dull ice litter petals flowers grass, and what the weather has left lying (13e5-slow-seasons: snow melt thaw wet)}; null on every other world.
   What comes of it, all from uniforms, so nothing is rebuilt:
   · the ground, the standing grass (12q9) and the water: WU.uSe uSf uSg uWx uWd, and SSN_* put into the shaders of 03 and 12q9 from here: ssnGrass the colour, ssnGround what lies on it (leaves, petals, puddles, snow),
     ssnWater the ice along the shore and the rings of the rain · snow and wet on everything else: SNW (00b) · trees: ctWhen (12p3) · wild plants: ssnLeaf, blossoms go one plant after the other
   · cvTick: what is under a roof, worked out for the lots near you (SNW.tex for the shaders; in JS skyTop(dir) = the topmost thing there, cvOver(p) = how far under cover a place is)
   · copies seen from afar and the globes on the rocket's screen: ssnMini · the badge by the planet's name: ssnBadge
   The weather, its light, rain, sounds: 13e4. In the console: seasonDev('winter'), 'spring' 'summer' 'autumn' or 0..1; seasonDev() is the real one again. */
var SSN={dev:{},S:null,on:null,t:9,ft:9,late:0,bl:{value:1},se:null,sig:'',far:{},err:0};
/* where the trees stand, as a picture of the whole ball folded flat (an octahedron), filled by sgTreeTick (13e5-slow-seasons): r how near a tree is, g how early it is in the year; plain: for a ball seen from afar */
var SGT={S:256,px:new Uint8Array(256*256*2),tex:null,plain:null,sig:'',job:null,t:9};
SGT.tex=new THREE.DataTexture(SGT.px,256,256,THREE.RGFormat,THREE.UnsignedByteType);SGT.plain=new THREE.DataTexture(new Uint8Array([56,128,56,128,56,128,56,128]),2,2,THREE.RGFormat,THREE.UnsignedByteType);for(const t of[SGT.tex,SGT.plain]){t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;}
const SSN_DEF=[['spring','Spring',.13],['summer','Summer',.38],['autumn','Autumn',.64],['winter','Winter',.88]];
/* through the year: [when it begins, [[time since then, value]...]], joined smoothly */
const SSN_Y={gold:[.44,[[0,0],[.20,1],[.34,.75],[.42,0],[1,0]]],fresh:[.98,[[0,0],[.08,1],[.15,1],[.27,0],[1,0]]],dull:[.70,[[0,0],[.12,1],[.30,1],[.37,0],[1,0]]],
  ice:[.80,[[0,0],[.08,1],[.16,1],[.22,0],[1,0]]],litter:[.545,[[0,0],[.055,.06],[.11,.27],[.155,.60],[.20,.86],[.24,1],[.30,.95],[.38,.55],[.48,0],[1,0]]],petals:[.10,[[0,0],[.06,1],[.10,.8],[.15,0],[1,0]]],
  flowers:[.015,[[0,0],[.075,1],[.50,1],[.61,0],[1,0]]],grass:[0,[[0,.74],[.14,1.08],[.25,1],[.48,1],[.64,.88],[.80,.62],[.95,.60],[1,.74]]]};
const ssnHome=id=>id==='home'||id==='nhome'||id==='friend'/* a friend's planet: it stands where his does (13zy-co-3visit) */;
/* the world you're on, if it has a year */
function ssnHere(){if(!state||theme!=='earth')return null;const id=ctWid(state);return ssnHome(id)?id:null;}
function ssnPh(id,t=orbNow()){const o=orbAll()[id];if(!o)return .30;t=orbT(id,t);const x=(o.ph+_orbA(t/o.T)-Math.atan2(-o.ax.z,-o.ax.x))/(2*Math.PI)+.375+(SSN.dev[id]||0);return x-Math.floor(x);}
/* where the planet's axis comes out of it, in its own frame */
function ssnAx(id){const o=orbAll()[id];if(!o)return new V3(0,1,0);return o.ssnA||(o.ssnA=o.ax.clone().applyQuaternion(o.q0.clone().invert()).normalize());}
function season(id=ssnHere()||'nhome',t=orbNow()){if(!ssnHome(id))return null;const ph=ssnPh(id,t),i=Math.floor(ph*4)%4,k=ph*4-Math.floor(ph*4),o=orbAll()[id],D=SSN_DEF[i],N=SSN_DEF[(i+1)%4],S={id,ph,i,k,key:D[0],name:D[1],nextKey:N[0],next:N[1],left:o?(1-k)*o.T/4:0,stop:(s=>!!s&&!s.e)(orbS(id)),
    leaf:ctCurve(CT_YEAR.count,ph)*ctCurve(CT_YEAR.size,ph),blossom:ctCurve(CT_YEAR.bloom,ph)};for(const n in SSN_Y)S[n]=ctCurve(SSN_Y[n][1],ph-SSN_Y[n][0]+1);S.autumn=S.gold;const G=sgNow(id,t);S.snow=G.d;S.melt=G.m;S.thaw=G.th;S.wet=G.w;/* under a late tree, under an early one */S.lit0=ctCurve(SSN_Y.litter[1],ph-.045-SSN_Y.litter[0]+1);S.lit1=ctCurve(SSN_Y.litter[1],ph+.045-SSN_Y.litter[0]+1);return S;}
window.seasonDev=function(w){const L=['home','nhome'];if(w==null||w===''){SSN.dev={};SSN.t=SSN.ft=9;return'the real season';}const p=typeof w==='number'?w:(SSN_DEF.find(d=>d[0]===String(w).toLowerCase())||[])[2];if(p==null)return'spring, summer, autumn, winter or 0..1';
  for(const id of L){SSN.dev[id]=0;SSN.dev[id]=p-ssnPh(id);}SSN.t=SSN.ft=9;if(typeof WX!=='undefined'){WX.n=null;WX.t=null;}return season(ssnHere()||'nhome').name;};
/* ---- the climate of the trees on your own planets ---- */
{const w0=ctWhen;ctWhen=id=>{if(!ssnHome(id))return w0(id);const S=season(id);return{ph:S.ph,wind:typeof WX!=='undefined'&&id===SSN.on?WX.wind:1,snow:S.snow};};}
/* ================= the ground, the grass, the water ================= */
Object.assign(WU,{uSe:{value:new THREE.Vector4()},uSf:{value:new THREE.Vector4(0,1,0,0)},uSg:{value:new THREE.Vector4()},uWx:{value:new THREE.Vector4(1,0,1,1)},uWd:{value:1},uSt:{value:new THREE.Vector4()},uTm:{value:SGT.plain}});
/* uSe: gold, fresh, winter-dull, snow · uSf: the axis, wet · uSg: fallen leaves, petals, ice, how hard it rains just now · uWx: how much of the sun gets through, flash, flowers, how high the grass is · uWd: wind
   uSt: fallen leaves under a late tree, under an early one, thawing (the snow's edges are sharp), melting just now · uTm: where the trees stand (SGT, 13e5-slow-seasons), read by ssnTree(direction) → how near one is, how early it is in the year */
const SSN_U=`uniform vec4 uSe,uSf,uSg,uWx,uSt;uniform highp sampler2D uTm;
vec2 ssnTree(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 q=n.xz;if(n.y<0.)q=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);return texture2D(uTm,q*.5+.5).rg;}
`;
const SSN_RING=`vec2 ssnQ(vec3 p){vec3 a=abs(p);return a.x>a.y&&a.x>a.z?p.yz:a.y>a.z?p.xz:p.xy;}
/* rings where the drops fall: a cell gets one now and then, somewhere else every time */
float ssnRg(vec2 c,float t,float k){vec2 i=floor(c),f=fract(c)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7))+k)*43758.5453),tt=t*(.95+.5*fract(h*57.31))+h*9.,u=fract(tt),m=floor(tt);if(fract(h*13.7+m*.37)>uSg.w*1.05)return 0.;
 vec2 o=(vec2(fract(sin(h*91.+m*3.7)*437.5),fract(sin(h*47.+m*5.1)*917.3))-.5)*.46;float r=length(f-o),e=1.-u;return(smoothstep(.050,.0,abs(r-u*.40))+.6*smoothstep(.034,.0,abs(r-u*.22)))*e*e;}
float ssnRing(vec2 q,float t){return ssnRg(q*2.3,t,0.)+ssnRg(q*3.7+17.3,t*1.2,7.);}
`;
const SSN_GRASS=`${SNT_GLSL}/* the grass through the year. g: its summer colour, m1 m2: the meadow's two slow noises */
vec3 ssnGrass(vec3 g,float m1,float m2){if(uSe.x+uSe.y+uSe.z<.003)return g;float l=dot(g,vec3(.27,.66,.07));g=mix(g,l*vec3(.80,1.36,.20),uSe.y*.62);
 float t=smoothstep(.0,.34,uSe.x*1.15-.80*m2);g=mix(g,l*mix(vec3(1.62,1.06,.19),vec3(1.34,.56,.15),smoothstep(.47,.62,m1)*.8),t*.86);return mix(g,l*mix(vec3(1.12,.92,.46),vec3(.92,.70,.36),smoothstep(.42,.60,m2)),uSe.z*.80);}
`;
const SSN_GROUND=`${SSN_RING}/* a fallen leaf (kd 0) or petal (1), at most one to a cell: its colour, and how much of this spot it covers */
vec4 ssnLit(vec2 q,float den,float kd,float aa){vec2 i=floor(q);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);if(h>den)return vec4(0.);float k=fract(sin(dot(i,vec2(269.5,183.3)))*43758.5453),k2=fract(k*57.31),k3=fract(k*913.7);
 float a=k*47.,cs=cos(a),sn=sin(a),z=.27+.08*k3;vec2 f=fract(q)-.5-(vec2(k2,k3)-.5)*.28;f=vec2(f.x*cs-f.y*sn,f.x*sn+f.y*cs)/z;aa/=z;float e;vec3 c;
 if(kd<.5){e=.60*(1.-f.x*f.x)*(1.-.30*f.x)-abs(f.y);if(f.x<-.80)e=max(e,min(.085-abs(f.y),(f.x+1.42)*.8));c=k2<.36?vec3(.86,.46,.05):k2<.64?vec3(.78,.24,.04):k2<.84?vec3(.60,.10,.04):vec3(.46,.24,.07);c*=.80+.32*step(0.,f.y);c*=1.-.45*smoothstep(.055+aa,.015,abs(f.y))*step(f.x,.72);}
 else{float r=length(f*vec2(1.,1.35));e=.66-r;c=k2<.5?vec3(1.,.93,.92):vec3(.98,.56,.68);c*=.86+.18*smoothstep(-.5,.5,f.x);}
 return vec4(mix(vec3(.10,.045,.025),c,kd>.5?1.:smoothstep(.02,.09+aa,e)),smoothstep(0.,.04+aa,e));}
/* what lies on the ground: gc the ground as it is, lit; p metres on the ball, w where it is, d the sun on it, wd metres to the water, pa a painted path */
vec3 ssnGround(vec3 gc,vec3 p,vec3 w,vec3 n,float d,float wd,float fw,float pa){float lk=.45+.9*d;vec2 q=ssnQ(p),tm=uSg.x+uSt.y+uSe.w>.002?ssnTree(n):vec2(0.);
 if(uSt.y>.002&&wd>.1){/* under each tree what it has let go, and later what the wind has carried off from there */float ph=smoothstep(.42,.64,fbm3(p*.42+vec3(31.))),un=mix(uSt.x,uSt.y,tm.y)*smoothstep(0.,.75,tm.x),den=min(.95,un*(.55+.35*ph)+uSg.x*uSg.x*(.04+.42*ph))*(1.-.45*pa),nr=1.-smoothstep(.022,.065,fw);if(nr>0.){vec4 a=ssnLit(q*3.3,den,0.,fw*3.3);gc=mix(gc,a.rgb*lk,a.a*nr);a=ssnLit(q*4.4+7.7,den*.8,0.,fw*4.4);gc=mix(gc,a.rgb*lk,a.a*nr);if(un>.02){a=ssnLit(q.yx*2.7+3.3,un*.85,0.,fw*2.7);gc=mix(gc,a.rgb*lk,a.a*nr);a=ssnLit(q.yx*3.9+11.9,un*.7,0.,fw*3.9);gc=mix(gc,a.rgb*lk,a.a*nr);}}gc=mix(gc,mix(vec3(.62,.27,.05),vec3(.56,.25,.07)*(.80+.40*vn3(p*5.3)),min(1.,un*1.5))*lk,min(.7,den*.30+un*.40*smoothstep(.28,.72,vn3(p*3.7)))*(1.-.62*pa)*(1.-nr));}
 if(uSg.y>.01&&wd>.1){float den=uSg.y*(.04+.46*smoothstep(.48,.66,fbm3(p*.50+vec3(57.)))),nr=1.-smoothstep(.010,.034,fw);if(nr>0.){vec4 a=ssnLit(q*7.1,den,1.,fw*7.1);gc=mix(gc,a.rgb*lk,a.a*nr);a=ssnLit(q*9.3+3.1,den*.8,1.,fw*9.3);gc=mix(gc,a.rgb*lk,a.a*nr);}gc=mix(gc,vec3(.95,.72,.76)*lk,den*.24*(1.-nr));}
 float wt=uSf.w;if(wt>.01){gc*=1.-.30*wt*smoothstep(-.1,.3,wd);
  /* puddles in the hollows: the sky in them, a dark line round them, rings while it rains */
  float f1=fbm3(p*.36+vec3(41.)),th=mix(.80,.610,wt),pu=smoothstep(th,th+.010+fw*.04,f1)*smoothstep(.5,1.,wd);if(fw<.5&&f1>th-.03){vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(V,n),0.),3.),rg=uSg.w>.01&&fw<.05?ssnRing(q,uTime)*(1.-smoothstep(.015,.05,fw)):0.;
   vec3 m=mix(gc*.46,uHzC*(.42+.55*min(1.,dot(uHzC,vec3(.4)))),clamp(.30+.66*fr,0.,.92))+vec3(.42,.46,.48)*rg*(.35+.65*uWx.x);m*=1.-.30*smoothstep(th+.05,th+.01,f1);gc=mix(gc*(1.-.40*smoothstep(th-.022,th,f1)*(1.-pu)),m,pu*(1.-smoothstep(.2,.5,fw)));}}
 if(uSe.w>.002){float fn=1.-smoothstep(.05,.40,fw),nz=0.;if(fn>0.)nz=((vn3(p*2.3)-.5)*.13+(vn3(p*7.1)-.5)*.06)*fn;float k=uSe.w*1.12-snT(p,n,uSf.xyz)-.20*tm.x*(1.-uSe.w)/* under the trees last, and there it goes first */-.16*pa*(1.-uSe.w*.6)-(pa>.01?pRd*pa*(.80+.45*vn3(p*1.7+vec3(21.))):0.)/* roads are driven clear, with a bank of it along the kerb */+nz,sh=smoothstep(.02,.24+nz,wd),c=smoothstep(0.,.016+fw*.10,k)*sh;
  /* the first of it: a thin dust, denser and denser, that lets the ground through. When it thaws the edge is sharp and dark with water */float du=clamp((k+.30)/.30,0.,1.)*smoothstep(.0,.14,uSe.w)*(1.-uSt.z),dn=0.;if(du>0.){float g=fn>0.?mix(.5,.62*vn3(p*21.)+.38*vn3(p*47.),fn):.5;dn=mix(du*du*.55,smoothstep(g-.10,g+.14,du*1.04-.10),fn*.85)*.80*sh;}
  if(c>0.||dn>0.||k>-.05){vec3 L=normalize(uLight),tl=L-n*dot(L,n);
   /* soft drifts: brighter where they face the sun */float dr=(vn3(p*.80+tl*.42)-vn3(p*.80))*1.5*(1.-smoothstep(.6,2.,fw))+(vn3(p*2.6+tl*.30)-vn3(p*2.6))*.65*fn,dd=clamp(d-dr*.55*smoothstep(0.,.25,d),0.,1.);
   vec3 s=mix(vec3(.33,.42,.64),vec3(.96,.955,.94),dd);s=mix(s*vec3(.72,.82,.98),s,smoothstep(0.,.10,k));if(uLmN>0)s+=lampL(w,n)*.55;
   if(fw<.012){/* glitter */vec3 g=p*30.,gi=floor(g);float h=hh3(gi);if(h>.975){float t=sin(h*917.+dot(cameraPosition,vec3(2.1,3.7,2.9))*1.6);s+=vec3(.75,.85,1.)*smoothstep(.34,.0,length(fract(g)-.5))*smoothstep(.55,1.,t)*(.15+.85*d)*(1.-fw*80.);}}
   gc=mix(gc*(1.-(.16+.34*uSt.z)*smoothstep(.002,.05,uSe.w)*smoothstep(-.045-.05*uSt.z,-.004,k)*(1.-c)*sh),s,max(c,dn));}}
 return gc;}
`;
const SSN_WATER=`${SSN_RING}/* the lake: e its colour, out ia how solid the ice is here */
vec3 ssnWater(vec3 e,vec3 p,float d,float wd,float dp,float fw,float fr,out float ia){ia=0.;float nr=1.-smoothstep(.02,.09,fw);if(uSg.w>.01&&nr>0.)e+=ssnRing(ssnQ(p),uTime)*nr*vec3(.30,.36,.40)*(.35+.65*uWx.x);
 if(uSg.z>.004){float a=wNoise(p*1.05),b=wNoise(p*3.9+vec3(9.)),E=uSg.z*(.34+.95*a+.26*b)+.30+wd,g=smoothstep(.2,.8,a*.6+b*.4);ia=smoothstep(0.,.022+fw*.6,E);
  vec3 ic=mix(vec3(.46,.68,.86),vec3(.86,.93,.98),g)*(.42+.60*d);float cr=smoothstep(.030+fw,.0,abs(wNoise(p*1.7+vec3(3.))-.5))*(1.-smoothstep(.1,.4,fw));ic=mix(ic,vec3(.98)*(.46+.58*d),cr*.6);ic=mix(ic,uHzC,fr*.40);
  ic=mix(ic,vec3(1.)*(.48+.58*d),smoothstep(.10,.03,E)*.85);e=mix(e*(1.-.40*smoothstep(-.16,0.,E)*(1.-ia)),ic,ia);ia*=.94;}
 return e;}
`;
{const rep=(m,k,a,b)=>{if(!m[k].includes(a)){console.warn('seasons: no place for',a.slice(0,60));return;}m[k]=m[k].replace(a,()=>b);},F='fragmentShader';
  rep(planetMat,F,' vec3 grassTone(vec3 p,vec3 n,float fw){',SSN_U+SSN_GRASS+' vec3 grassTone(vec3 p,vec3 n,float fw){');
  rep(planetMat,F,'  return g;}\n /* Atlantis: the sea floor','  return ssnGrass(g,m1,m2);}\n /* Atlantis: the sea floor');
  rep(planetMat,F,' void main(){vec3 n=normalize(vP);float dk=0.;',SSN_GROUND+' void main(){vec3 n=normalize(vP);float dk=0.;');
  rep(planetMat,F,'d=max(dot(tn,normalize(uLight)),0.)*psh;','d=max(dot(tn,normalize(uLight)),0.)*psh*uWx.x;');
  rep(planetMat,F,'  gl_FragColor=vec4(gc,wd<.45&&uSea<.5?.98:1.);}','  if(uSe.w+uSf.w+uSg.x+uSg.y>.004)gc=ssnGround(gc,vP,vW,n,d,wd,fw,pth.a);\n  gc*=1.+.6*uWx.y;\n  gl_FragColor=vec4(gc,wd<.45&&uSea<.5?.98:1.);}');
  rep(waterMat,F,' void main(){vec3 n=normalize(vP);float wd=waterD(n);',SSN_U+SSN_WATER+' void main(){vec3 n=normalize(vP);float wd=waterD(n);');
  rep(waterMat,F,'d=max(dot(n,normalize(uLight)),0.),sh=','d=max(dot(n,normalize(uLight)),0.)*uWx.x,sh=');
  rep(waterMat,F,'  vec3 c=mix(vec3(.02,.06,.09),','  float ia=0.;if(uSg.z+uSg.w>.004&&uCof<.5)e=ssnWater(e,vP,d,wd,dp,fw,fr,ia);\n  vec3 c=mix(vec3(.02,.06,.09),');
  rep(waterMat,F,'gl=glit(','gl*=smoothstep(.25,.85,uWx.x);gl=glit(');/* no glitter under a grey sky */
  rep(waterMat,F,',1.-uEarth));}',',1.-uEarth));gl_FragColor.a=max(gl_FragColor.a,ia);}');
  /* the standing grass: height, snow on it (most tufts are under it), fewer flowers, the wind */
  const g0=grMat;grMat=function(){const m=g0(),V='vertexShader';rep(m,V,'attribute vec4 aB,iP,iQ;',SSN_U+SNT_GLSL+'uniform float uWd;varying float vSn;attribute vec4 aB,iP,iQ;');
    rep(m,V,'sn=sin(iQ.x);','sn=sin(iQ.x);h*=uWx.w;vSn=0.;if(uSe.w>.002){vSn=smoothstep(-.03,.06,uSe.w*1.12-snT(n*uR,n,uSf.xyz)-.20*ssnTree(n).x*(1.-uSe.w));h*=mix(1.,smoothstep(0.,.05,.13-iQ.w)*1.25,vSn);}if(aB.w>.5)h*=smoothstep(.003,.05,uWx.z-(iQ.z-.972)*35.7*.95);');
    rep(m,V,'vec2 w=vec2(g,g*.6)*h*.42*t2;','g=clamp(g*uWd+.55*(uWd-1.),-2.,2.);vec2 w=vec2(g,g*.6)*h*.42*t2;');
    rep(m,F,'varying vec3 vTi,vRt;varying vec4 vB;','varying vec3 vTi,vRt;varying vec4 vB;varying float vSn;');rep(m,F,'*planetShadow(vRt,n)','*planetShadow(vRt,n)*uWx.x');
    rep(m,F,' if(vB.w>.5&&vB.w<1.5){',' c*=1.-.24*uSf.w;if(vSn>.01&&vB.w<.5){float s=smoothstep(.62,.30,t)*vSn;c=mix(c,mix(vec3(.33,.42,.64),vec3(.96,.955,.94),d),s*.94);}\n if(vB.w>.5&&vB.w<1.5){');return m;};}
/* ================= wild plants: greens turn with the grass, blossoms come and go one plant after another ================= */
SSN.se=WU.uSe;
const SSN_LEAF=`uniform vec4 uSe;uniform float uBl;vec3 ssnLeaf(vec3 c){/* blue and purple flower heads go brown and dry */if(uBl<.99)c=mix(c,dot(c,vec3(.4,.5,.3))*vec3(1.25,.92,.55),(1.-uBl)*smoothstep(1.08,1.3,c.b/max(c.g,.001)));float k=smoothstep(.02,.20,(c.g-max(c.r*.94,c.b))/max(c.g,.001));if(k<=0.||uSe.x+uSe.y+uSe.z<.003)return c;float l=dot(c,vec3(.27,.66,.07));vec3 g=mix(c,l*vec3(.92,1.34,.24),uSe.y*.45);g=mix(g,l*vec3(1.66,.92,.17),uSe.x*.78);g=mix(g,l*vec3(1.16,.82,.42),uSe.z*.80);return mix(c,g,k);}
`;
/* m: a plant's material; hide: GLSL that's true for the corners that belong to blossoms ('' none) */
function ssnPlant(m,hide,leaf=true){if(m.userData.ssn)return;m.userData.ssn=1;const own=m.isShaderMaterial,GONE=`if((${hide||'false'})&&fract(sin(dot(floor(modelMatrix[3].xyz*7.),vec3(12.99,78.23,37.72)))*43758.55)>uBl-.002)gl_Position=vec4(0.,0.,-2.,1.);`;
  if(own){m.uniforms.uBl=SSN.bl;m.vertexShader='uniform float uBl;\n'+m.vertexShader.replace(/\}\s*$/,GONE+'}');return;}
  const b0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=function(sh,r){b0.call(this,sh,r);sh.uniforms.uBl=SSN.bl;sh.uniforms.uSe=SSN.se;if(hide)sh.vertexShader='uniform float uBl;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+GONE);
    if(leaf)sh.fragmentShader=SSN_LEAF+sh.fragmentShader.replace('#include <alphamap_fragment>','diffuseColor.rgb=ssnLeaf(diffuseColor.rgb);\n#include <alphamap_fragment>');};m.customProgramCacheKey=()=>k0+(hide||'')+':ssn';}
/* ================= what stays free of snow: whatever is alive or in somebody's hands ================= */
/* the paint all machines and dishes share (machMats, 12zs) stays as it is, what he holds or wears of it gets its twin: marked itself, every machine lost its snow and had its shader built anew, in the middle of the first cooking film */
var SNWT=new Map();
function snwTwin(m){if(!m||m!==MACH.metal&&!(MACH.mats&&m===MACH.mats.toon))return m;let t=SNWT.get(m);if(!t){t=m.clone();t.defines={...t.defines,NOSNOW:''};SNWT.set(m,t);}return t;}
function snwOff(o){if(o)o.traverse(m=>{if(!m.material)return;if(!Array.isArray(m.material))m.material=snwTwin(m.material);for(const x of Array.isArray(m.material)?m.material:[m.material])if(/^Mesh(Toon|Standard|Physical|Lambert|Phong)/.test(x.type)&&!(x.defines&&x.defines.NOSNOW!=null)){x.defines={...x.defines,NOSNOW:''};x.needsUpdate=true;}});return o;}
{const n0=newToon;newToon=function(){const T=n0.apply(this,arguments);if(T&&T.root)snwOff(T.root);return T;};}
const ssnLive=()=>[avatar,typeof alien!=='undefined'?alien:null,typeof MONKEY!=='undefined'&&MONKEY?MONKEY.g:null,typeof MARMOT!=='undefined'&&MARMOT?MARMOT.g:null].filter(o=>o&&o.isObject3D);
for(const m of[cloudMat])m.defines={...m.defines,NOSNOW:''};
/* once everything has been read in: the files after this one */
function ssnLate(){if(typeof CRK!=='undefined'&&CRK.mat){const m0=CRK.mat;CRK.mat=function(){const m=m0.apply(this,arguments);m.defines={...m.defines,NOSNOW:''};return m;};}
  if(typeof NAT!=='undefined'&&NAT.floraMats)try{const M=NAT.floraMats(),P='aL.z>1.5&&aL.z<2.5';ssnPlant(M.toon,P);ssnPlant(M.ink,P);}catch(e){console.warn('plants',e);}}
/* ================= what's under cover ================= */
var CVR={L:new Map(),job:null,t:0,sig:'',use:[]};
/* one lot: for every third of a tile how high (over the lot) the topmost floor, ceiling or roof above the ground storey is; -99 none. kind 1 flat, 2 a roof */
function*cvLot(id,F,roofs,ver){const W=F.w*3,H=F.h*3,top=new Float32Array(W*H).fill(-99),kd=new Uint8Array(W*H),mx=maxLv()+1;let any=false;
  for(let j=0;j<F.h;j++){for(let i=0;i<F.w;i++){let left=9;for(let l=mx;l>0&&left;l--){let f=state.floors[fk(id,i,j,l)]||null;const c=state.floors[fk(id,i,j,l-1)+'|c'];if(f&&(f.bp||overStairs(f)))f=null;const q=f||(c&&!c.bp&&!overStairs(c)?c:null);if(!q)continue;const hv=floorHalf(q);
        for(let y=0;y<3;y++)for(let x=0;x<3;x++){const n=(j*3+y)*W+i*3+x;if(top[n]>-90||hv&&(hv.f?/* a curve: under cover if any of it is, or snow lay along the wall inside */![[.5,.5],[.05,.05],[.95,.05],[.05,.95],[.95,.95]].some(q=>hv.f((x+q[0])/3,(y+q[1])/3)):/* a diagonal: the thirds it runs through are under cover on both sides, or it would rain in along the wall */hv.d===2?x!==y&&x>y!==hv.top:x+y!==2&&x+y<2!==hv.top))continue;top[n]=LY(F,l)+.04;kd[n]=1;left--;any=true;}}}if(j%4===3)yield;}
  for(const r of roofs){const c0=itemC(r),d=roofDims(r),t=(r.rot||0)*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t),b=lotY(r),rx=Math.hypot(d.W/2+d.ov,d.D/2+d.ov)/T*3;
    for(let q=Math.max(0,Math.floor(c0[1]*3-rx));q<Math.min(H,c0[1]*3+rx);q++)for(let a=Math.max(0,Math.floor(c0[0]*3-rx));a<Math.min(W,c0[0]*3+rx);a++){const u=((a+.5)/3-c0[0])*T,v=((q+.5)/3-c0[1])*T,h=roofAt(r,u*cs-v*sn,u*sn+v*cs);if(h==null)continue;const n=q*W+a;if(b+h+.05>top[n]){top[n]=b+h+.05;kd[n]=2;any=true;}}yield;}
  CVR.L.set(id,{F,W,H,top,kd,any,ver});}
/* machines run warm: no snow on them or right beside them. In the picture (only there, not in CVR.top: the rain still falls on them) a third of a tile under a machine has a cover a metre over its top, while there's snow on this world.
   cvWarm(id,F,W,H) → [[cell, height] …], kept until a machine is put, moved or taken there. The types: BROOMS.factory's machines and whatever gives or takes electricity in the factory */
var CVW={t:null,L:new Map(),set(){if(this.t)return this.t;const s=this.t=new Set(Object.keys(PWR_GIVE).filter(k=>k!=='hmill'&&k!=='fwind'));for(const i of ITEMS)if(i.fac||/^(b(drill|pump|smelt|fab|refi|comb|manu)|freactor|fbatt|mcnest|dcomp|dctrl|dsrv)$/.test(i.id)||/^(gam|balhalf|balfull)/.test(i.id)/* what one plays on */)s.add(i.id);return s;}};
function cvWarm(id,F,W,H){const S=CVW.set(),N=itemsNear('warm',r=>S.has(r.type),1500),K=[];let sg='';for(let i=0;i<N.r.length;i++){const r=N.r[i];if(r.lot!==id||r.bp||state.items[N.k[i]]!==r)continue;const o=objs.items.get(N.k[i]);if(!o)continue;const e=o.matrixWorld.elements;K.push([r,o]);sg+=r.type+(r.sz||1)+'/'+[e[0],e[2],e[12],e[13],e[14]].map(v=>v.toFixed(2)).join()+(o.userData.cvH?'':'?');}
  const c=CVW.L.get(id);if(c&&c.sg===sg&&c.F===F&&(c.no<=0||c.no>60))return c.C;const C=[],U=F.c,b=R-(F.s||0),A=new V3(),B=new THREE.Box3(),M=new THREE.Matrix4();let no=0;for(const[r,o]of K){o.updateWorldMatrix(true,true);const f=footBox(r);let top=o.userData.cvH;if(top==null){/* how high it is, once it's drawn */top=0;const inv=o.matrixWorld.clone().invert();o.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||!m.visible||!m.geometry.attributes.position)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();B.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv,m.matrixWorld));if(isFinite(B.max.y)&&B.max.y<14)top=Math.max(top,B.max.y);});if(top<.2)no=1;else o.userData.cvH=top;}
    const y0=A.setFromMatrixPosition(o.matrixWorld).dot(U)-b,x0=A.dot(F.ex)/T+F.w/2,z0=A.dot(F.ez)/T+F.h/2,g=Math.hypot(Math.max(-f.x0,f.x1),Math.max(-f.z0,f.z1))/T+.4,s=o.getWorldScale(new V3()).y;for(let j=Math.max(0,Math.floor((z0-g)*3));j<Math.min(H,(z0+g)*3);j++)for(let i=Math.max(0,Math.floor((x0-g)*3));i<Math.min(W,(x0+g)*3);i++){lp(F,(i+.5)/3,(j+.5)/3,y0,A);o.worldToLocal(A).multiplyScalar(s);const e=T/6;if(A.x>f.x0-e&&A.x<f.x1+e&&A.z>f.z0-e&&A.z<f.z1+e)C.push([j*W+i,y0+top*s+1]);}}
  CVW.L.set(id,{F,sg,C,no:no?(c&&c.sg===sg?c.no+1:1):0});return C;}
/* the six lots nearest you, worked out again a little at a time when something was built */
function cvTick(){if(CVR.job){const t0=performance.now();let r;do r=CVR.job.next();while(!r.done&&performance.now()-t0<1.2);if(!r.done)return;CVR.job=null;CVR.t=0;}
  const now=performance.now();if(now-CVR.t<250)return;CVR.t=now;const ver=ROOM.ver+'/'+DMV,p=fp?new V3().copy(fp.p).multiplyScalar(R):camera.position,N=[];
  for(const id of CVR.L.keys())if(!LF.has(id))CVR.L.delete(id);
  for(const[id,F]of LF){const d=lp(F,F.w/2,F.h/2,1).distanceTo(p)-Math.hypot(F.w,F.h);if(d<70)N.push([d,id,F]);}N.sort((a,b)=>a[0]-b[0]);N.length=Math.min(N.length,6);
  for(const[,id,F]of N){const c=CVR.L.get(id);if(c&&c.ver===ver&&c.F===F)continue;const roofs=[];for(const it of Object.values(state.items))if(it.type==='roof'&&it.lot===id&&!it.bp)roofs.push(it);CVR.job=cvLot(id,F,roofs,ver);if(c)c.F=F;break;}
  const L=N.map(q=>[q[1],CVR.L.get(q[1])]).filter(q=>q[1]&&q[1].F.w*3===q[1].W&&q[1].F.h*3===q[1].H),cold=!!(SSN.S&&SSN.S.snow>.002),warm=cold?L.map(([id,c])=>cvWarm(id,c.F,c.W,c.H)):[],sig=L.map(q=>q[0]+q[1].ver+R).join('|')+(cold?'*'+warm.map(C=>C.length+(C.length?'/'+C.reduce((a,q)=>(a*31+q[0]*7+q[1]*10|0),7):'')).join():'');if(sig===CVR.sig)return;CVR.sig=sig;
  const P=SNW.px,S=SNW.S,A=SNW.l;A.fill(0);P.fill(0);let x=0,y=0,row=0,n=0;CVR.use=[];for(const[id,c]of L){if(x+c.W>S){x=0;y+=row;row=0;}if(x+c.W>S||y+c.H>S)continue;const F=c.F;A.set([F.c.x,F.c.y,F.c.z,R-(F.s||0),F.ex.x,F.ex.y,F.ex.z,c.W,F.ez.x,F.ez.y,F.ez.z,c.H,x,y,0,0],n*16);
    if(c.any)for(let j=0;j<c.H;j++)for(let i=0;i<c.W;i++){const h=c.top[j*c.W+i];if(h>-90)P[(y+j)*S+x+i]=Math.max(1,Math.min(255,Math.round((h+CV_O)*CV_K)));}const wm=cold&&warm[L.findIndex(q=>q[0]===id)];if(wm)for(const[q,h]of wm){const i=(y+Math.floor(q/c.W))*S+x+q%c.W;P[i]=Math.max(P[i],Math.min(255,Math.ceil((h+CV_O)*CV_K)));}CVR.use.push(id);x+=c.W;row=Math.max(row,c.H);n++;}SNW.tex.needsUpdate=true;}
/* how far below the topmost roof or floor over it a place (world) is, metres; less than 0: under the open sky */
function cvOver(w){for(const[id,F]of LF){const c=CVR.L.get(id);if(!c||!c.any||c.F!==F)continue;const q=_cvA.copy(w).addScaledVector(F.c,-(R-(F.s||0))),a=Math.floor(q.dot(F.ex)*1.5+c.W/2),b=Math.floor(q.dot(F.ez)*1.5+c.H/2);if(a<0||b<0||a>=c.W||b>=c.H)continue;const Y=q.dot(F.c),h=c.top[b*c.W+a];if(Y<-6)continue;return h>-90?h-Y:-9;}return-9;}
var _cvA=new V3(),_cvB=new V3();
/* the topmost thing in direction d: how high it is over the ball (radius R), and what: 0 ground, 1 water, 2 a roof or a floor, 3 nothing lands here: a place under cover, close to a wall, where that line comes in under the edge of the roof (or a hand's width outside: the splash would show through the wall) */
function skyTop(d){for(const[id,F]of LF){const c=CVR.L.get(id);if(!c||c.F!==F)continue;const m=d.dot(F.c);if(m<.6)continue;const g=lotPlaneAt(F,d,0);if(!g||g.gi<-1||g.gj<-1||g.gi>F.w+1||g.gj>F.h+1)continue;
    if(c.any){/* the line from the middle of the planet leans against the lot's upright: guess a height, look again where it meets that one */const at=h=>{const q=lotPlaneAt(F,d,h);if(!q)return-99;const a=Math.floor(q.gi*3),b=Math.floor(q.gj*3);return a<0||b<0||a>=c.W||b>=c.H?-99:c.top[b*c.W+a];};
      let mt=9;if(c.mt==null){for(let i=0;i<c.top.length;i++)if(c.top[i]>mt)mt=c.top[i];c.mt=mt;}for(let h=c.mt;h>=0;h-=h>3?3:h||1){const t=at(h);if(t<-90)continue;const u=at(t);if(u>-90&&Math.abs(u-t)<.5)return[lotPlaneAt(F,d,u).h,2];}
      const y=groundH(d),yl=_cvB.copy(d).multiplyScalar(R+y).dot(F.c)-(R-(F.s||0));/* over the lot's flat floor, as top is */for(let k=0;k<5;k++){const a=Math.floor(g.gi*3+(k===1?.45:k===2?-.45:0)),b=Math.floor(g.gj*3+(k===3?.45:k===4?-.45:0));if(a>=0&&b>=0&&a<c.W&&b<c.H&&c.top[b*c.W+a]>yl+.3)return[y,3];}}
    if(g.gi>=0&&g.gj>=0&&g.gi<F.w&&g.gj<F.h){const w=poolTop(d);return w!=null?[w,1]:[groundH(d),0];}}
  const wd=waterDist(d,state.water);if(wd<0&&bedDepth(wd,d)>.36)return[-.35,1];return[groundH(d),0];}
/* the same soft patches as snT in 00b: has the snow come (or gone) here? */
function snTJ(d,ax){const x=d.x*R,y=d.y*R,z=d.z*R,s=Math.sin,a=s(x*.83+1.9*s(z*.47+1))*s(y*.71+1.6*s(x*.53+2)),b=s(z*1.9+1.3*s(y*1.3))*s(x*2.1+1.2*s(z*1.7+.7));return .05+.45*(.5+.34*a+.16*b)+.40*(1-Math.abs(d.dot(ax)));}
/* how deep the snow is where d points: 0 none .. 1 */
function snowAt(d){const S=SSN.S;return SSN.on&&S&&S.snow>.002?Math.max(0,Math.min(1,(S.snow*1.12-snTJ(d,ssnAx(SSN.on))-.20*sgTreeAt(d)*(1-S.snow))/.12)):0;}
/* ================= copies seen from afar ================= */
function ssnMini(U,id){if(!U||!U.uSe)return;const S=season(id);if(!S){U.uSe.value.set(0,0,0,0);U.uSf.value.set(0,1,0,0);U.uSg.value.set(0,0,0,0);U.uWx.value.set(1,0,1,1);U.uSt.value.set(0,0,0,0);return;}const a=ssnAx(id);U.uSe.value.set(S.gold,S.fresh,S.dull,S.snow);U.uSf.value.set(a.x,a.y,a.z,0);U.uSg.value.set(S.litter,S.petals,S.ice,0);U.uWx.value.set(1,0,S.flowers,S.grass);U.uSt.value.set(S.lit0,S.lit1,S.thaw,S.melt);U.uTm.value=SGT.plain;}
{const g0=miniGround;miniGround=function(g,st){g0.apply(this,arguments);ssnMini(g.userData.U,ctWid(st));g.userData.ssnId=ctWid(st);};}
function ssnFar(){for(const m of minis.values())if(ssnHome(m.id))ssnMini(m.g.userData.U,m.id);
  for(const id of['home','nhome']){const G=GLB.m.get(id);if(G&&G.U)ssnMini(G.U,id);/* the trees and things on the globe are painted when it's made: again after a while */const ph=Math.floor(ssnPh(id)*24);if(SSN.far[id]!=null&&SSN.far[id]!==ph)GLB.rev[id]=(GLB.rev[id]||0)+1;SSN.far[id]=ph;}}
/* ================= every frame ================= */
function seasonTick(dt){if(!SSN.late){SSN.late=1;ssnLate();}SSN.t+=dt;SSN.ft+=dt;const id=ssnHere();if(SSN.on!==id){SSN.on=id;SSN.t=9;CVR.sig='-';}
  if(SSN.ft>1){SSN.ft=0;try{ssnFar();}catch(e){if(!SSN.err++)console.warn('far seasons',e);}ssnBadge();}
  const W=typeof WX!=='undefined'?WX:null;sgTick(dt,id);if(W){if(id)wxTick(dt,id);else wxOff();}
  if(!id){if(SSN.S){SSN.S=null;ssnMini(WU,'-');WU.uWd.value=1;SSN.bl.value=1;SNW.a.fill(0);}return;}
  if(SSN.t>.15||!SSN.S){SSN.t=0;const S=SSN.S=season(id),a=ssnAx(id);WU.uSe.value.set(S.gold,S.fresh,S.dull,S.snow);WU.uSf.value.set(a.x,a.y,a.z,W?W.wet:0);WU.uSg.value.set(S.litter,S.petals,S.ice,WU.uSg.value.w);WU.uWx.value.z=S.flowers;WU.uWx.value.w=S.grass;WU.uSt.value.set(S.lit0,S.lit1,S.thaw,S.melt);WU.uTm.value=SGT.tex;SSN.bl.value=S.flowers;for(const o of ssnLive())snwOff(o);}
  if(W){WU.uSf.value.w=W.wet;WU.uSg.value.w=W.rain;WU.uWx.value.x=W.sun;WU.uWx.value.y=W.fk||0;WU.uWd.value=W.gust||1;}
  const A=SNW.a;A[0]=SSN.S.snow;A[1]=W?W.wet:0;A[2]=R;A[3]=SSN.S.thaw;const ax=ssnAx(id);A[4]=ax.x;A[5]=ax.y;A[6]=ax.z;cvTick();}
{const g0=grassTick;grassTick=function(dt){try{seasonTick(dt);}catch(e){if(!window._ssErr){window._ssErr=1;console.error(e);}}return g0(dt);};}
/* the cockpit is a scene of its own round the same middle: no snow in there */
{const r0=riPass;riPass=function(){const a=SNW.a[0],b=SNW.a[1];SNW.a[0]=SNW.a[1]=0;try{return r0.apply(this,arguments);}finally{SNW.a[0]=a;SNW.a[1]=b;}};}
/* ================= the badge by the planet's name =================
   A ring in the colours of the four seasons with a bead on it for where in the year you are (so you see what's coming), this season's picture in the middle, and a small one of the weather when it isn't simply fine */
const SSN_ICO={
 spring:'<g stroke="#2b1a22" stroke-width="2.6" stroke-linejoin="round">'+[0,72,144,216,288].map(a=>`<path d="M32 31C24.5 25 25.5 15.500 32 15.500S39.500 25 32 31Z" fill="#ff9fc4" transform="rotate(${a} 32 32)"/>`).join('')+'<circle cx="32" cy="32" r="4.600" fill="#ffd84a"/></g>',
 summer:'<g stroke="#3a2408" stroke-width="2.600" stroke-linejoin="round"><path d="'+[...Array(16)].map((_,i)=>{const a=i*Math.PI/8,r=i%2?12.6:18.2;return(i?'L':'M')+(32+Math.sin(a)*r).toFixed(1)+' '+(32-Math.cos(a)*r).toFixed(1);}).join('')+'Z" fill="#ffb52e"/><circle cx="32" cy="32" r="9" fill="#ffe14f"/></g>',
 autumn:'<g stroke="#3a1a0a" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M32 14.500L35.800 21.500L41.500 19.500L40.600 26.500L48 28.500L43 33L45 39L36.500 38.200L33.500 43L33.500 49.500M32 14.500L28.200 21.500L22.500 19.500L23.400 26.500L16 28.500L21 33L19 39L27.500 38.200L33.500 43" fill="#f0832a"/><path d="M32.300 21V42M32.500 33L39.500 27M32.500 33L25 27" fill="none" stroke-width="1.900"/></g>',
 winter:'<g fill="none" stroke-linecap="round"><g stroke="#16304a" stroke-width="6.400">'+[0,60,120].map(a=>`<path d="M32 15V49M26.500 19.500L32 24.500L37.500 19.500M26.500 44.500L32 39.500L37.500 44.500" transform="rotate(${a} 32 32)"/>`).join('')+'</g><g stroke="#ffffff" stroke-width="2.700">'+[0,60,120].map(a=>`<path d="M32 15V49M26.500 19.500L32 24.500L37.500 19.500M26.500 44.500L32 39.500L37.500 44.500" transform="rotate(${a} 32 32)"/>`).join('')+'</g></g>'};
const SSN_SKY={spring:'#aee6ff',summer:'#62c3ff',autumn:'#ffdca8',winter:'#7fb6e8'},SSN_COL={spring:'#7ddb5a',summer:'#ffd23f',autumn:'#f07c2c',winter:'#a9dcff'};
const WX_CLD='<path d="M17 44a9 9 0 0 1-.5-18A13 13 0 0 1 41 22.500a10.500 10.500 0 0 1 6 21.500Z" ',WX_ICO={
 cloud:WX_CLD+'fill="#e8eef6"/>',shower:WX_CLD+'fill="#c8d4e2"/><path d="M22 49l-3 7M32 49l-3 7M42 49l-3 7" stroke="#5cc4ff" stroke-width="4.500"/>',drizzle:WX_CLD+'fill="#d4dce6"/><path d="M26 49l-2 5M38 49l-2 5" stroke="#8ad4ff" stroke-width="4.500"/>',
 storm:WX_CLD+'fill="#8f9db4"/><path d="M34 40L26 51H33L29 61L42 47H35L39 40Z" fill="#ffd23f"/>',snow:WX_CLD+'fill="#e8eef6"/><g fill="#fff"><circle cx="22" cy="52" r="3.600"/><circle cx="33" cy="57" r="3.600"/><circle cx="43" cy="51" r="3.600"/></g>',blizzard:WX_CLD+'fill="#c4d0e0"/><g fill="#fff"><circle cx="18" cy="51" r="3.800"/><circle cx="28" cy="57" r="3.800"/><circle cx="37" cy="51" r="3.800"/><circle cx="47" cy="57" r="3.800"/></g>',
 fog:'<path d="M12 22H46M18 33H54M10 44H42" stroke="#e8eef6" stroke-width="7"/>',wind:'<path d="M10 27H38a7 7 0 1 0-6.500-9.500M10 38H49a7.500 7.500 0 1 1-7 10M10 49H28" stroke="#e8f6ff" stroke-width="5.500" fill="none"/>'};
function ssnArc(a0,a1,r){const P=a=>(32+Math.sin(a*6.28319)*r).toFixed(2)+' '+(32-Math.cos(a*6.28319)*r).toFixed(2);return`M${P(a0)}A${r} ${r} 0 0 1 ${P(a1)}`;}
function ssnSvg(S,w){return`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0b1220"/><g fill="none" stroke-width="5.200">${SSN_DEF.map((d,i)=>`<path d="${ssnArc(i/4+.006,(i+1)/4-.006,26.600)}" stroke="${SSN_COL[d[0]]}" opacity="${i===S.i?1:.62}"/>`).join('')}</g><circle cx="32" cy="32" r="22" fill="${SSN_SKY[S.key]}"/><g transform="translate(32 32) scale(.98) translate(-32 -32)">${SSN_ICO[S.key]}</g><g class="bead"><circle cx="32" cy="5.400" r="5" fill="#fff" stroke="#0b1220" stroke-width="2.400"/></g></svg>${w&&WX_ICO[w]?`<svg class="wx" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0b1220"/><circle cx="32" cy="32" r="27" fill="#3b6ea8"/><g stroke="#0b1220" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" transform="translate(32 34) scale(.80) translate(-31 -38)">${WX_ICO[w]}</g></svg>`:''}`;}
function ssnBadge(){const S=SSN.on?season(SSN.on):null,w=S&&typeof WX!=='undefined'?WX.icon():'',sig=S?S.key+'|'+w:'';for(const[id,host]of[['ssnB','minimap'],['ssnB2','invMap']]){let b=$(id);const h=$(host);if(!h)continue;if(!b){b=document.createElement('div');b.id=id;b.className='ssnB';b.setAttribute('role','img');h.appendChild(b);}
    b.hidden=!S;if(!S)continue;if(b.dataset.s!==sig){b.dataset.s=sig;b.innerHTML=ssnSvg(S,w);}const g=b.querySelector('.bead');if(g)g.setAttribute('transform',`rotate(${(S.ph*360).toFixed(1)} 32 32)`);const m=Math.max(1,Math.round(S.left/60)),t=S.stop?`${S.name} · orbit stopped`:`${S.name} · ${S.next.toLowerCase()} in ${m} min`;if(b.title!==t){b.title=t;b.setAttribute('aria-label',t);}}}
