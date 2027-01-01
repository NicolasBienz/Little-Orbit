/* ---------- the weather on your own planets ----------
   It belongs to the season (13e3) and, like it, isn't saved: time is cut into pieces of 4 to 7 minutes (wxB(n) = when piece n begins, wxN(t) its number), and which weather a piece has comes from its number (wxType), so it's the same for whoever looks, and moves on
   while you sleep or are away. One runs into the next for 45 to 90 seconds (wxMix): the wind first, then the clouds from the side it blows from, then a few drops, then more. What it leaves lying (snow, wet): sgNow, 13e5-slow-seasons. Mostly fair; rough weather lasts one piece and never follows on itself; winter begins with snow and ends with a clear thaw; after a spring shower or a storm there's a rainbow.
   WX: ov how overcast, rain, snow, wind (1 a breeze), fog, wet, sun (how much of it gets through), flash, wd which way the wind blows, all moved gently by wxTick (called by seasonTick), read by the ground, the grass and
   the trees (13e3, 12p3) and by the light (wxLight, after lightTick: the sky's colour, a weaker sun and a brighter sky, haze, morning mist in autumn).
   What you see is one group on a render layer of its own (WX_L: not on the maps): rain, flakes, splashes, fireflies, curls of wind, lightning, clouds, a rainbow, breath, footprints; each is one instanced draw that's worked
   out on the graphics card. Drops and flakes live in a box that comes along with you but stand still in the world (WXF: the way you walked, unrolled); whatever is under a roof or a floor (cvAt, 00b) isn't drawn.
   Quality: WX_Q. Sounds: sounds/wx-* (tools/weather/sounds.py). In the console: weatherDev('rain'), 'clear' 'cloud' 'wind' 'shower' 'storm' 'drizzle' 'fog' 'snow' 'blizzard' 'rainbow'; weatherDev() is the real one again. */
var WX={on:null,ty:'clear',dev:null,ov:0,rain:0,snow:0,wind:1,fog:0,mist:0,wet:0,sun:1,flash:0,bow:0,inn:0,k:0,wd:new V3(1,0,0),wa:0,t:null,n:null,g:null,job:null,ready:0,T:0,next:9,bolt:9,thun:0,br:2,walk:0,side:1,ph:0,sp:0,ps:0,pp:0,spd:0,qk:'',sky:null,cl:[],life:0,
  icon:()=>WX.k>.02||WX.on?({clear:'',rainbow:''}[WX.ty]??WX.ty):''};
const WX_L=11,WX_SLOT=330;
/* when piece n begins, and which piece a moment belongs to: 4 to 7 minutes each */
const wxB=n=>n*WX_SLOT+(wxRnd(n,41)-.5)*88,wxN=t=>{const n=Math.floor(t/WX_SLOT);return t<wxB(n)?n-1:t>=wxB(n+1)?n+1:n;};
/* how overcast, rain, snow, wind, fog */
const WX_T={clear:[0,0,0,.75,0],rainbow:[.12,0,0,.8,0],cloud:[.34,0,0,1,0],wind:[.16,0,0,2.1,0],shower:[.62,.60,0,1.25,.04],storm:[.92,1,0,1.8,.08],drizzle:[.66,.26,0,.9,.24],fog:[.42,0,0,.35,.85],snow:[.46,0,.36,.7,.08],blizzard:[.72,0,1,1.5,.30]};
/* how often */
const WX_P={spring:{clear:45,cloud:20,shower:25,wind:10},summer:{clear:72,cloud:16,storm:8,shower:4},autumn:{clear:30,wind:25,drizzle:18,fog:15,cloud:12},winter:{clear:35,snow:35,blizzard:15,cloud:15}};
const WX_BAD={shower:1,storm:1,drizzle:1,fog:1,blizzard:1};
const WX_Q={low:{rain:420,snow:700,spl:60,fly:26,cl:70},medium:{rain:1000,snow:1700,spl:120,fly:40,cl:120},high:{rain:1700,snow:3000,spl:200,fly:56,cl:170},ultra:{rain:2400,snow:4400,spl:300,fly:76,cl:190}};
const wxSm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function wxRnd(n,k){let x=Math.imul((n|0)+1,374761393)^Math.imul((k|0)+7,668265263);x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296;}
/* on a friend's planet: the weather of the one he calls his (13zy-co-3visit) */
const wxId=id=>id==='friend'&&typeof COV==='object'&&COV.U?COV.U.h:id;
/* what a piece of the year would have by itself, and what it has after the rule that rough weather doesn't follow on itself */
function wxRaw(id,n){const at=k=>ssnPh(id,(wxB(n+k)+wxB(n+k+1))/2),ph=at(0),i=Math.floor(ph*4)%4,q=k=>Math.floor(at(k)*4)%4,past=(x,p)=>ph>=x&&ph<x+.2&&p<x,p=at(-1);
  if(i===3){if(q(-1)!==3)return'snow';if(q(-2)!==3)return'blizzard';if(q(1)!==3)return'clear';}if(i===0&&q(-1)!==0)return'clear';
  /* there's a thunderstorm in the summer, a wind that takes the leaves and a day of fog in the autumn: with pieces this long, chance alone would leave them out for hours */
  if(wxId(id)==='nhome'||wxRnd(n,77)<.5){if(past(.36,p))return'storm';if(past(.60,p))return'wind';if(past(.68,p))return'fog';}
  const P=WX_P[SSN_DEF[i][0]];let s=0;for(const k in P)s+=P[k];let r=wxRnd(n,wxId(id)==='nhome'?2:1)*s;for(const k in P){r-=P[k];if(r<0)return i===3&&ph>.93&&k!=='clear'?'cloud'/* no new snow into the thaw */:k;}return'clear';}
/* the real weather of a piece, remembered */
var WXR={k:'',m:new Map()};
function wxReal(id,n){const k=ORB.key+(SSN.dev.home||0)+'/'+(SSN.dev.nhome||0);if(WXR.k!==k||WXR.m.size>3000){WXR.k=k;WXR.m.clear();}const e=id+n;let r=WXR.m.get(e);if(r)return r;
  const raw=m=>{const q=id+'r'+m;let v=WXR.m.get(q);if(!v)WXR.m.set(q,v=wxRaw(id,m));return v;};r=raw(n);if(WX_BAD[r]){let k=0;while(k<8&&WX_BAD[raw(n-k-1)])k++;if(k%2)r=r==='blizzard'?'snow':'cloud';}WXR.m.set(e,r);return r;}
function wxType(id,n){return WX.dev||wxReal(id,n);}
window.weatherDev=function(w,now){const A={rain:'shower',sun:'clear',sunny:'clear',thunder:'storm',lightning:'storm',windy:'wind',mist:'fog',heavy:'blizzard',cloudy:'cloud',overcast:'cloud'};if(!w){WX.dev=null;WX.n=null;return'the real weather: '+(SSN.on?wxType(SSN.on,wxN(orbNow())):'(only on your own planets)');}
  w=A[w]||w;if(!WX_T[w])return Object.keys(WX_T).join(', ');WX.dev=w;WX.n=null;if(now)WX.t=null;return w;};
/* f seconds into a piece of kind b that came after a. The wind gets up first; clouds come first and go last; it begins with a few drops or flakes; showers are now harder, now softer */
function wxMix(a,b,f,t){const A=WX_T[a],B=WX_T[b],go=(i,u0,u1,d0,d1)=>A[i]+(B[i]-A[i])*(B[i]>A[i]?wxSm((f-u0)/(u1-u0)):wxSm((f-d0)/(d1-d0))),v=.88+.12*Math.sin(t*.047)*Math.sin(t*.019+1);
  return{ov:go(0,2,78,15,90),rain:go(1,32,92,0,58)*v,snow:go(2,32,95,0,62)*v,wind:go(3,0,50,12,72),fog:go(4,5,88,0,80)};}
/* the real weather at any time */
function wxAt(id,t){const n=wxN(t);return wxMix(wxReal(id,n-1),wxReal(id,n),t-wxB(n),t);}
/* what it should be like at time t */
function wxWant(id,t){const n=wxN(t);if(WX.n!==n){WX.n=n;WX.a=wxType(id,n-1);WX.b=wxType(id,n);}const f=t-wxB(n),w=wxMix(WX.a,WX.b,f,t);
  w.bow=WX.b==='rainbow'?1:!WX_BAD[WX.b]&&(WX.a==='shower'||WX.a==='storm')&&!WX.dev?wxSm((f-38)/40)*(1-wxSm((f-170)/60)):0;w.dry=f;return w;}
/* ================= where drops and flakes are ================= */
var WXF={u:new V3(0,1,0),e1:new V3(1,0,0),e2:new V3(0,0,1),x:0,y:0,R:0},_wxA=new V3(),_wxB=new V3(),_wxC=new V3(),_wxQ=new THREE.Quaternion(),_wxK=new THREE.Color();
function wxWalk(p){const F=WXF,u=_wxA.copy(p).normalize(),c=F.u.dot(u);if(F.R!==R||c<.9){F.R=R;F.u.copy(u);const b=basisAt(u);F.e1.copy(b[0]).addScaledVector(u,-b[0].dot(u)).normalize();F.e2.crossVectors(F.e1,u).normalize();return;}
  const ch=_wxB.copy(u).sub(F.u).length();if(ch<1e-7)return;const th=2*Math.asin(Math.min(1,ch/2)),d=_wxB.copy(u).addScaledVector(F.u,-c).normalize();F.x+=d.dot(F.e1)*th*R;F.y+=d.dot(F.e2)*th*R;_wxQ.setFromUnitVectors(F.u,u);F.e1.applyQuaternion(_wxQ);F.u.copy(u);F.e1.addScaledVector(u,-F.e1.dot(u)).normalize();F.e2.crossVectors(F.e1,u);}
const wxFr=x=>x-Math.floor(x);
/* shared by all of them. uB: the near box, the far box, how high it is, where it begins; uO: how far along you are in each (as a share of the box); uW: the wind, metres a second along e1, e2;
   uFl: how far things have fallen, in boxes: at 1 m/s, and what the wind adds to it. Always added up, never time × speed: with that every flake went back up when the wind let go */
var WXU=null;const _wxE0=new THREE.Vector3();
const WX_V=`uniform vec3 uU,uE1,uE2;uniform vec4 uB,uO;uniform vec2 uW,uFl;uniform float uRr,uT,uPx,uSz,uAl;
${CVR_GLSL}vec3 wxAt(vec2 p,float h){float r=max(length(p),1e-4),a=r/uRr;return(uU*cos(a)+(uE1*p.x+uE2*p.y)/r*sin(a))*(uRr+h);}
`;
/* ---- how each looks ---- */
const WX_SH={
/* a drop on its way down: a stroke, bright where it's going, thin and blue behind */
rain:[`uniform vec4 uHl;uniform float uWy;attribute vec4 aS;varying vec2 vQ;varying float vA;
void main(){float fr=step(.66,fract(aS.w*7.31)),L=mix(uB.x,uB.y,fr),v=9.5+3.5*fract(aS.w*3.7);vec2 p=(fract(aS.xy-mix(uO.xy,uO.zw,fr)+.5)-.5)*L,s=uW/v;float h=uB.w+uB.z*fract(aS.z-uFl.x*v-uB.w/uB.z),l=mix(.40,.80,fr)*(.7+.6*fract(aS.w*31.7))*uSz;vec3 U=wxAt(p-s*l,h+l);
 gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;vA=0.;vec3 A=wxAt(p,h);if(cvAt(A).x>0./* nor one that leans in through a wall with the wind */||cvAt(U).x>0.||length(A)<uWy||distance(A,uHl.xyz)<uHl.w)return;vec3 a=(viewMatrix*vec4(A,1.)).xyz,b=(viewMatrix*vec4(U,1.)).xyz;float d=-.5*(a.z+b.z);if(d<.3||a.z>-.12||b.z>-.12)return;
 vec2 t=b.xy/-b.z-a.xy/-a.z,n=normalize(vec2(-t.y,t.x)+vec2(1e-6,0.));float w=max(mix(.0062,.0095,fr)*uSz,d*uPx*.8);vec3 q=mix(a,b,position.y);q.xy+=n*position.x*w*(1.-.65*position.y);
 vA=uAl*smoothstep(.4,1.4,d)*(1.-smoothstep(.34,.5,length(p)/L));gl_Position=projectionMatrix*vec4(q,1.);}`,
 `uniform vec3 uC1,uC2;varying vec2 vQ;varying float vA;void main(){float a=vA*(1.-smoothstep(.45,1.,abs(vQ.x)))*(1.-vQ.y*vQ.y)*smoothstep(0.,.04,vQ.y);if(a<.004)discard;gl_FragColor=vec4(mix(uC1,uC2,smoothstep(.0,.75,vQ.y)),a);}`],
/* a flake: a round puff with a cool rim, or, near enough to see it, a little six-armed star */
flake:[`attribute vec4 aS;varying vec2 vQ;varying vec3 vK;
void main(){float fr=step(.62,fract(aS.w*7.31)),L=mix(uB.x,uB.y,fr),v=.70+.65*fract(aS.w*3.7);vec2 sw=.24*vec2(sin(uT*1.1+aS.w*40.),cos(uT*.87+aS.z*53.));vec2 p=(fract(aS.xy-mix(uO.xy,uO.zw,fr)+.5)-.5)*L+sw;float h=uB.w+uB.z*fract(aS.z-uFl.x*v-uFl.y-uB.w/uB.z);
 gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;vK=vec3(0.);vec3 A=wxAt(p,h);if(cvAt(A).x>0.)return;vec3 a=(viewMatrix*vec4(A,1.)).xyz;float d=-a.z;if(d<.4)return;float s=max((.021+.024*fract(aS.w*13.3))*mix(1.,2.1,fr)*uSz,d*uPx*.95),an=aS.w*40.+uT*(fract(aS.w*5.1)-.5)*2.4,c=cos(an),n=sin(an);
 a.xy+=vec2(position.x*c-position.y*n,position.x*n+position.y*c)*s;vK=vec3(step(.55,fract(aS.w*17.)),s/(d*uPx),uAl*smoothstep(.45,1.2,d)*(1.-smoothstep(.36,.5,length(p)/L)));gl_Position=projectionMatrix*vec4(a,1.);}`,
 `uniform vec3 uC1,uC2;varying vec2 vQ;varying vec3 vK;void main(){float r=length(vQ),a=1.-smoothstep(.74,.98,r);vec3 c=mix(uC1,uC2,smoothstep(.42,.86,r));
 if(vK.x>.5&&vK.y>4.5){float an=abs(mod(atan(vQ.y,vQ.x)+.5236,1.0472)-.5236);vec2 q=r*vec2(cos(an),sin(an)),w=q-vec2(.46,0.);float d1=max(q.y-.085,q.x-.88),t=clamp(dot(w,vec2(.5,.866)),0.,.32),d=min(min(d1,length(w-vec2(.5,.866)*t)-.075),r-.20),e=1.3/vK.y;a=1.-smoothstep(.07,.07+e,d);c=mix(uC1,uC2,smoothstep(-.02,.02+e,d));}
 if(a*vK.z<.004)discard;gl_FragColor=vec4(c,a*vK.z);}`],
/* where a drop lands: a ring that opens and four drops that jump up */
splash:[`uniform vec4 uHl;attribute vec4 aP,aK;varying vec2 vQ;varying vec3 vK;
void main(){float u=(uT-aP.w)/(.36+.16*fract(aK.y*7.));gl_Position=vec4(0.,0.,-2.,1.);vQ=vec2(position.x,position.y*.8+.2);vK=vec3(u,aK.y,0.);if(u<0.||u>1.||uHl.w>0.&&distance(aP.xyz,uHl.xyz)<uHl.w*1.5/* the submarine has sailed over it since */)return;vec3 up=normalize(aP.xyz),V=cameraPosition-aP.xyz;float d=length(V);V/=d;vec3 X=normalize(cross(up,V)),Y=cross(V,X);vK.z=max(dot(up,V),.12);
 vec3 P=aP.xyz+(X*vQ.x+Y*vQ.y)*aK.x*uSz+V*.05;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 `uniform vec3 uC1,uC2;uniform float uAl;varying vec2 vQ;varying vec3 vK;void main(){float u=vK.x,r=length(vec2(vQ.x,vQ.y/vK.z)),a=smoothstep(.13,.04,abs(r-.12-.74*u))*(1.-u)*.75;for(int i=0;i<4;i++){float k=fract(vK.y*(7.3+float(i)*3.17));vec2 c=vec2((float(i)-1.5)*.40*(.35+1.1*u)*(.8+.4*k),(1.9+1.5*k)*u*(1.-u)*1.15);a=max(a,smoothstep(.115,.055,length(vQ-c)*(1.+.5*u)));}
 a*=uAl;if(a<.006)discard;gl_FragColor=vec4(uC1,a);}`],
/* a firefly: a green-gold spark that wanders and glows now and then */
fly:[`attribute vec4 aS;varying vec2 vQ;varying float vA;
void main(){vec2 p=(fract(aS.xy-uO.xy+.5)-.5)*uB.x+vec2(sin(uT*.31+aS.w*50.)+.4*sin(uT*1.13+aS.x*70.),cos(uT*.27+aS.z*40.)+.4*cos(uT*.97+aS.y*60.))*.9;float h=.28+1.35*aS.z+.22*sin(uT*.7+aS.w*30.),b=pow(max(0.,sin(uT*(.75+.8*aS.w)+aS.w*60.)),2.);
 gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;vA=uAl*b*(1.-smoothstep(.34,.5,length(p)/uB.x));vec3 A=wxAt(p,h);if(vA<.01||cvAt(A).x>0.)return;vec3 a=(viewMatrix*vec4(A,1.)).xyz;if(a.z>-.5)return;a.xy+=position.xy*max(.17,-a.z*uPx*5.);gl_Position=projectionMatrix*vec4(a,1.);}`,
 `varying vec2 vQ;varying float vA;void main(){float r=length(vQ);vec3 c=vec3(.62,1.,.12)*exp(-r*r*9.)*.42+vec3(1.9,2.0,.72)*smoothstep(.20,.08,r);gl_FragColor=vec4(c*vA*smoothstep(1.,.7,r),1.);}`],
/* the wind, drawn: a line that comes past and curls up at its end */
curl:[`attribute vec4 aS;uniform vec2 uWn;varying vec2 vQ;varying float vA;vec2 cv(float s,float k){if(s<.60){float t=s/.60;return vec2((t-1.)*6.2,.34*sin(t*6.5+k*6.3)*(1.-t)*(1.-t));}float t=(s-.60)/.40,a=t*8.4,r=.50*(1.-.66*t);return vec2(sin(a)*r,.50-cos(a)*r);}
void main(){float c=uT/(3.6+1.6*aS.z)+aS.w,n=floor(c),f=fract(c),k=fract(sin(n*12.9898+aS.x*78.233)*43758.5453),k2=fract(k*57.3),u=f*1.75,s=position.y;vec2 o=(fract(vec2(k,k2)+aS.xy-uO.zw+.5)-.5)*uB.y,q=cv(s,k),q2=cv(min(1.,s+.012),k)-cv(max(0.,s-.012),k);float h0=uB.w+uB.z*.42+1.1+2.6*fract(k*13.7);
 vA=uAl*smoothstep(u-.75,u-.35,s)*(1.-smoothstep(u-.03,u,s))*smoothstep(0.,.10,s)*(1.-smoothstep(.28,.48,length(o)/uB.y));gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;vec3 A=wxAt(o+uWn*q.x,h0+q.y),B=wxAt(o+uWn*(q.x+q2.x),h0+q.y+q2.y);if(cvAt(A).x>0.){vA=0.;}
 vec3 a=(viewMatrix*vec4(A,1.)).xyz,b=(viewMatrix*vec4(B,1.)).xyz;float d=-a.z;vec2 t=b.xy/max(.1,-b.z)-a.xy/max(.1,d),m=normalize(vec2(-t.y,t.x)+vec2(1e-6,0.));a.xy+=m*position.x*max(.030*(.35+.65*sin(3.14159*clamp((s-u+.75)/.75,0.,1.))),d*uPx*1.1);vA*=smoothstep(1.2,2.6,d);gl_Position=projectionMatrix*vec4(a,1.);}`,
 `uniform vec3 uC1;varying vec2 vQ;varying float vA;void main(){float a=vA*(1.-smoothstep(.55,1.,abs(vQ.x)));if(a<.004)discard;gl_FragColor=vec4(uC1,a);}`],
/* breath: a small round puff, white with a blue edge */
puff:[`attribute vec4 aP,aK;varying vec2 vQ;varying float vA;
void main(){float u=(uT-aP.w)/1.5;gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;vA=0.;if(u<0.||u>1.)return;vec3 P=aP.xyz+aK.xyz*(1.-exp(-u*2.6))*.42+uU*u*.10;vec3 a=(viewMatrix*vec4(P,1.)).xyz;a.xy+=position.xy*aK.w*(.35+.95*sqrt(u));vA=uAl*smoothstep(0.,.12,u)*pow(1.-u,1.3);gl_Position=projectionMatrix*vec4(a,1.);}`,
 `uniform vec3 uC1,uC2;varying vec2 vQ;varying float vA;void main(){float r=min(min(length(vQ-vec2(-.26,-.06))-.40,length(vQ-vec2(.24,-.10))-.42),length(vQ-vec2(.02,.24))-.44),a=smoothstep(.03,-.06,r)*vA;if(a<.004)discard;gl_FragColor=vec4(mix(uC1,uC2,smoothstep(-.16,-.02,r)*.75),a*.72);}`],
/* a shoe's print in the snow, seen from above: blue in the hollow, a lit rim on the far side */
print:[`attribute vec4 aP,aK;varying vec2 vQ;varying vec2 vL;varying float vA;uniform vec3 uSd;
void main(){vec3 up=normalize(aP.xyz),f=aK.xyz,x=normalize(cross(up,f));float age=uT-aP.w;vQ=position.xy;vA=uAl*smoothstep(0.,.08,age)*(1.-smoothstep(30.,48.,age))*step(-.5,age);vL=vec2(dot(uSd,x)*sign(aK.w),dot(uSd,f));vec4 q=viewMatrix*vec4(aP.xyz+x*position.x*.088*sign(aK.w)+f*position.y*.155+up*.012,1.);q.z+=.02;gl_Position=vA<.01?vec4(0.,0.,-2.,1.):projectionMatrix*q;}`,
 `uniform vec3 uC1,uC2;varying vec2 vQ,vL;varying float vA;float sh(vec2 q){vec2 a=(q-vec2(-.04,.30))/vec2(.60,.58),b=(q-vec2(.02,-.58))/vec2(.46,.34);return min(length(a)-1.,length(b)-1.)*.4;}
void main(){float d=sh(vQ),e=fwidth(d)+.01,i=1.-smoothstep(-e,e,d),r=(1.-smoothstep(.02,.16,d))*(1.-i),l=clamp(-(sh(vQ+vL*.12)-d)*5.,-1.,1.);vec3 c=mix(uC2,uC1,.5+.5*l);float a=vA*(i*(.80+.16*smoothstep(-.02,-.2,d))+r*.45*abs(l));if(a<.004)discard;gl_FragColor=vec4(mix(c,uC2*(.86+.28*max(0.,-l)),i),a);}`],
/* lightning: one crooked stroke down the sky, inked like everything else */
bolt:[`uniform vec3 uBp;uniform float uBs;varying vec2 vQ;void main(){vec3 V=normalize(cameraPosition-uBp),X=normalize(cross(uU,V));vQ=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(uBp+X*position.x*uBs*.42+uU*position.y*uBs,1.);}`,
 `uniform vec2 uZ[8];uniform float uAl,uGr;varying vec2 vQ;float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
void main(){vec2 p=vec2(vQ.x*.42,vQ.y);float k=(1.-vQ.y)*.5,w=mix(.030,.007,k),d=9.;d=min(d,sg(p,uZ[0],uZ[1]));d=min(d,sg(p,uZ[1],uZ[2]));d=min(d,sg(p,uZ[2],uZ[3]));d=min(d,sg(p,uZ[3],uZ[4]));d=min(d,sg(p,uZ[4],uZ[5]));d=min(d,sg(p,uZ[5],uZ[6]));float b=sg(p,uZ[3],uZ[7]);d=min(d,b+w*.45);
 float on=1.-smoothstep(uGr,uGr+.04,k),c=smoothstep(w+.004,w-.002,d),i=smoothstep(w+.016,w+.010,d),g=exp(-d*16.)*.55;float a=max(i,g)*on*uAl;if(a<.004)discard;gl_FragColor=vec4(mix(mix(vec3(.62,.66,1.5),vec3(.02,.02,.06),i),vec3(3.2,3.0,2.0),c),a);}`],
/* the rainbow: flat bands like paint, melting away towards its feet */
bow:[`uniform vec3 uBp,uBx;uniform float uBs;varying vec2 vQ;void main(){vQ=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(uBp+uBx*position.x*uBs+uU*position.y*uBs,1.);}`,
 `uniform float uAl;varying vec2 vQ;void main(){float r=length(vQ),t=(.985-r)/.205;if(t<0.||t>1.)discard;float x=t*6.,i=min(5.,floor(x)),f=x-i,e=fwidth(x)*1.2+.10;vec3 C[7];C[0]=vec3(1.,.16,.20);C[1]=vec3(1.,.46,.08);C[2]=vec3(1.,.86,.14);C[3]=vec3(.30,.86,.26);C[4]=vec3(.14,.62,1.);C[5]=vec3(.52,.30,.95);C[6]=C[5];int n=int(i);vec3 c=C[0],d=C[1];if(n==1){c=C[1];d=C[2];}else if(n==2){c=C[2];d=C[3];}else if(n==3){c=C[3];d=C[4];}else if(n>=4){c=n==4?C[4]:C[5];d=C[5];}
 c=mix(c,d,smoothstep(1.-e,1.,f));float a=uAl*smoothstep(0.,.05,t)*smoothstep(1.,.93,t)*smoothstep(-.10,.42,vQ.y);gl_FragColor=vec4(c*1.15,a*.62);}`]};
/* a rain cloud: broad and low, bulging underneath (that's the side you see) */
function wxCloudGeo(sd){const B=[[0,0,0,.66]];for(let i=0;i<7;i++){const a=i/7*6.283+wxRnd(sd,i)*.6,r=.80+.30*wxRnd(sd,i+9);B.push([Math.cos(a)*r*1.35,-.04+.14*wxRnd(sd,i+20),Math.sin(a)*r*.85,.40+.18*wxRnd(sd,i+30)]);}for(let i=0;i<4;i++)B.push([(wxRnd(sd,i+40)-.5)*1.9,-.24-.10*wxRnd(sd,i+44),(wxRnd(sd,i+50)-.5)*1.1,.32+.10*wxRnd(sd,i+54)]);for(let i=0;i<3;i++)B.push([(wxRnd(sd,i+60)-.5)*1.4,.34+.16*wxRnd(sd,i+64),(wxRnd(sd,i+70)-.5)*.7,.36+.12*wxRnd(sd,i+74)]);
  const f=(x,y,z)=>{let d=1e9;for(const b of B){const dx=x-b[0],dy=y-b[1],dz=z-b[2],e=Math.sqrt(dx*dx+dy*dy+dz*dz)-b[3],h=Math.max(.14-Math.abs(d-e),0)/.14;d=Math.min(d,e)-h*h*.035;}return d;},g=mergeVertsLite(new THREE.IcosahedronGeometry(1,11)),P=g.attributes.position,v=new V3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();let lo=0,hi=2.6;for(let k=0;k<15;k++){const m=(lo+hi)/2;if(f(v.x*m,v.y*m,v.z*m)<0)lo=m;else hi=m;}P.setXYZ(i,v.x*lo,v.y*lo,v.z*lo);}g.computeVertexNormals();return g;}
/* made once, a piece a frame, on the first landing on a planet that has weather */
function*wxMake(){const U=WXU={uU:{value:WXF.u},uE1:{value:WXF.e1},uE2:{value:WXF.e2},uB:{value:new THREE.Vector4(10,24,12,0)},uO:{value:new THREE.Vector4()},uW:{value:new THREE.Vector2()},uFl:{value:new THREE.Vector2()},uWn:{value:new THREE.Vector2(1,0)},uRr:{value:40},uT:{value:0},uPx:{value:.002},uSz:{value:1},uC1:{value:new THREE.Color(1,1,1)},uC2:{value:new THREE.Color(.5,.6,.8)},uSd:{value:sunDir},/* no rain below this height (the sea) nor inside this ball (a cabin) */uWy:{value:0},uHl:{value:new THREE.Vector4()},uCvL:{value:SNW.l},uCvT:{value:[SNW.tex]}};
  const g=WX.g=new THREE.Group();g.visible=false;WX.M={};const quad=(y0)=>{const b=new THREE.InstancedBufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute([-1,y0,0,1,y0,0,1,1,0,-1,1,0],3));b.setIndex([0,1,2,0,2,3]);b.instanceCount=0;return b;};
  const add=(n,geo,n2,o={})=>{const[v,f]=WX_SH[n2||n],m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,...o,uniforms:{...U,uAl:{value:1},uC1:{value:new THREE.Color(1,1,1)},uC2:{value:new THREE.Color(.5,.6,.8)},...(o.uniforms||{})},vertexShader:WX_V+v,fragmentShader:f}),q=new THREE.Mesh(geo,m);q.frustumCulled=false;q.raycast=()=>{};q.userData={noShadow:1};q.layers.set(WX_L);q.visible=false;q.renderOrder=o.ro||6;q.matrixAutoUpdate=false;g.add(q);return WX.M[n]=q;};
  const at=(b,k,a)=>{const x=new THREE.InstancedBufferAttribute(a,4);x.setUsage(THREE.DynamicDrawUsage);b.setAttribute(k,x);return x;},seeds=(n,k)=>{const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=wxRnd(i,k);return a;};
  {const b=quad(0);at(b,'aS',seeds(WX_Q.ultra.rain,11));add('rain',b);}{const b=quad(-1);at(b,'aS',seeds(WX_Q.ultra.snow,12));add('flake',b);}yield;
  {const b=quad(-1);at(b,'aP',new Float32Array(WX_Q.ultra.spl*4).fill(-99));at(b,'aK',new Float32Array(WX_Q.ultra.spl*4));add('splash',b);}{const b=quad(-1);at(b,'aS',seeds(WX_Q.ultra.fly,13));add('fly',b,null,{blending:THREE.AdditiveBlending,uniforms:{uB:{value:new THREE.Vector4()},uO:{value:new THREE.Vector4()}}});}
  {const b=new THREE.InstancedBufferGeometry(),P=[],I=[];for(let i=0;i<=72;i++){P.push(-1,i/72,0,1,i/72,0);if(i<72)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setIndex(I);b.instanceCount=0;at(b,'aS',seeds(7,14));add('curl',b);}
  {const b=quad(-1);at(b,'aP',new Float32Array(48).fill(-99));at(b,'aK',new Float32Array(48));b.instanceCount=12;add('puff',b,null,{ro:7});}{const b=quad(-1);at(b,'aP',new Float32Array(64*4).fill(-999));at(b,'aK',new Float32Array(64*4));b.instanceCount=64;add('print',b,null,{ro:2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});}yield;
  {const Q=new THREE.PlaneGeometry(2,2);add('bolt',Q,null,{ro:3,uniforms:{uBp:{value:new V3()},uBs:{value:20},uGr:{value:1},uZ:{value:Array.from({length:8},()=>new THREE.Vector2())}}});add('bow',Q,null,{ro:2,uniforms:{uBp:{value:new V3()},uBx:{value:new V3(1,0,0)},uBs:{value:26}}});}
  /* clouds */const cm=WX.cm=new THREE.MeshToonMaterial({color:0xaeb8c8,gradientMap:CLOUD_TOON});cm.defines={...cm.defines,NOSNOW:''};cm.onBeforeCompile=cloudMat.onBeforeCompile;cm.customProgramCacheKey=()=>'wxcloud';WX.CI=[];
  for(let v=0;v<3;v++){const G=wxCloudGeo(v+3);for(const[m,ink]of[[cloudInk,1],[cm,0]]){const q=new THREE.InstancedMesh(G,m,28);q.count=0;q.frustumCulled=false;q.raycast=()=>{};q.userData={noShadow:1,noRecv:1};q.layers.set(WX_L);g.add(q);(WX.CI[v]=WX.CI[v]||[])[ink]=q;}yield;}
  for(let i=0;i<190;i++){const y=1-2*(i+.5)/190,r=Math.sqrt(1-y*y),a=i*2.39996+wxRnd(i,70)*.5;WX.cl.push({d:new V3(Math.cos(a)*r,y+(wxRnd(i,71)-.5)*.04,Math.sin(a)*r).normalize(),s:.8+.55*wxRnd(i,72),h:wxRnd(i,73),y:wxRnd(i,74)*6.28,o:wxRnd(i,75)});}
  scene.add(g);camera.layers.enable(WX_L);yield;try{for(const k in WX.M)WX.M[k].visible=true;renderer.compile(g,camera,scene);}catch(e){}for(const k in WX.M)WX.M[k].visible=false;}
/* ================= every frame (from seasonTick) ================= */
function wxTick(dt,id){const t=orbNow(),W=WX;if(W.on!==id||W.t==null||Math.abs(t-W.t)>25)W.on=id,W.snap=1;const w=wxWant(id,t),S=SSN.S||season(id),el=Math.max(dt,Math.abs(t-(W.t??t)))/* asleep, the clock runs faster than the frames */;W.t=t;W.ty=W.b;
  const mv=(k,v,r)=>{const d=v-W[k],m=el*r;W[k]=W.snap?v:W[k]+Math.max(-m,Math.min(m,d));};mv('ov',w.ov,.12);mv('rain',w.rain,.16);mv('snow',w.snow,.14);mv('wind',w.wind,.30);mv('fog',w.fog,.10);mv('bow',w.bow,.14);
  if(ssnHome(id))W.wet=S.wet||0;/* what has fallen and not yet dried (sgNow) */else if(W.snap)W.wet=W.rain>.03?1:0;else W.wet=Math.max(0,Math.min(1,W.wet+dt*(W.rain>.03?.045+.09*W.rain:-1/45)));if(W.snap)W.mt=0;W.snap=0;
  W.T+=dt;const T=W.T,gT=CTU.uCT?CTU.uCT.value:T,gu=.86+.20*Math.sin(gT*.43)*Math.sin(gT*.171+1)+.10*Math.sin(gT*1.31);/* by the trees' clock: a gust takes their leaves (12p3) */W.gust=W.wind*gu;W.sun=1-.64*W.ov;W.flash=Math.max(0,W.flash-dt*(W.flash>.5?3.2:1.5));
  /* how much of all this there is for you: none in the menu, less and less as you fly up out of the air */const cr=camera.position.length();W.k=intro?0:1-THREE.MathUtils.smoothstep(cr,R*1.45+8,R*2.4+14);W.sun=1-(1-W.sun)*W.k;W.fk=W.flash*W.k;
  /* the wind goes round the planet, a little to one side or the other */const p=fp?_wxC.copy(fp.p):_wxC.copy(cam.f).normalize(),ax=ssnAx(id);W.wa=.5*Math.sin(t*.011)+.3*Math.sin(t*.037+2);_wxA.crossVectors(ax,p);if(_wxA.lengthSq()<.01)_wxA.copy(basisAt(p)[0]);W.wd.copy(_wxA.normalize()).applyAxisAngle(p,W.wa);if(CTW.fx&&CTW.fx.wd)CTW.fx.wd.value.copy(W.wd).multiplyScalar(1.15);
  wxSky(S);const see=!intro&&!flight&&!(fp&&(fp.inRocket||fp.dive))&&!(typeof LND!=='undefined'&&LND.on)&&W.k>.5;
  if(!W.ready){if(see||fp){if(!W.job)W.job=wxMake();const t0=performance.now();let r;do r=W.job.next();while(!r.done&&performance.now()-t0<2);if(r.done){W.ready=1;W.job=null;}}return;}
  const wet=fp?!!(SWC.un(fp.under)||ATL.on&&ATL.under):false,sb=ATL.on&&ASB.me&&ASB.lv?ASB.p:null;if(WXU){WXU.uWy.value=ATL.on?ATL_R-.45:0;if(sb)WXU.uHl.value.set(sb.x,sb.y,sb.z,1.75);else WXU.uHl.value.w=0;}W.g.visible=see&&!wet;wxHear(dt,see,wet,p);if(!W.g.visible){W.walk=0;return;}
  const eye=camera.position,foc=fp?eye:_wxB.copy(cam.f).multiplyScalar(R),dist=fp?0:cam.dist;wxWalk(foc);const F=WXF,U=WXU,q=WX_Q[GFX.q]||WX_Q.high,M=W.M,build=fp?0:1,zoom=build?Math.max(1,Math.min(3.4,dist/11)):1;
  const day=LIT.dayK,lit=(.16+.84*day)*(1-.25*W.ov)+W.fk*.6,wx=W.wd.dot(F.e1),wy=W.wd.dot(F.e2),L1=10*zoom,L2=24*zoom,H=11*zoom,low=build?-1:cr-R-4.2;
  /* which way it drifts */W.dr=W.dr||[0,0,0,0];const rw=1.7*W.gust,sw=1.15*W.gust;W.dr[0]+=wx*rw*dt;W.dr[1]+=wy*rw*dt;W.dr[2]+=wx*sw*dt;W.dr[3]+=wy*sw*dt;
  U.uRr.value=R;U.uT.value=T%4000;U.uPx.value=2*Math.tan(camera.fov*Math.PI/360)/Math.max(200,renderer.domElement.height);U.uSz.value=Math.pow(zoom,.75);U.uB.value.set(L1,L2,H,low);U.uWn.value.set(wx,wy);
  const snowy=W.snow>.01,dx=snowy?W.dr[2]:W.dr[0],dy=snowy?W.dr[3]:W.dr[1];{/* where you are among them is added up too, so that zooming doesn't sweep them about */const X=F.x-dx,Y=F.y-dy,O=W.po||(W.po={x:X,y:Y,s:snowy,o:[0,0,0,0],f:0,g:0});let ax=X-O.x,ay=Y-O.y;if(O.s!==snowy||Math.abs(ax)>L1||Math.abs(ay)>L1)ax=ay=0;O.x=X;O.y=Y;O.s=snowy;const o=O.o;o[0]=wxFr(o[0]+ax/L1);o[1]=wxFr(o[1]+ay/L1);o[2]=wxFr(o[2]+ax/L2);o[3]=wxFr(o[3]+ay/L2);U.uO.value.set(...o);
   if(W.rain<.004&&W.snow<.004)O.f=O.g=0;O.f+=dt/H;O.g=wxFr(O.g+.12*sw*dt/H);U.uFl.value.set(O.f,O.g);}U.uW.value.set(wx,wy).multiplyScalar(snowy?sw:rw);
  const show=(k,n,al)=>{const o=M[k];o.visible=n>0&&al>.004;if(o.visible){if(o.geometry.isInstancedBufferGeometry)o.geometry.instanceCount=n;o.material.uniforms.uAl.value=al;}return o.visible;};
  /* rain */if(show('rain',Math.round(q.rain*Math.min(1,W.rain*(build?.7:1))),W.rain>.01?Math.min(1,.30+W.rain*2)*(build?.42:.62):0)){const u=M.rain.material.uniforms;u.uC1.value.setRGB(.86,.94,1.0).multiplyScalar(lit*1.05+.05);u.uC2.value.setRGB(.36,.50,.68).multiplyScalar(lit*.9+.05);}
  /* flakes */if(show('flake',Math.round(q.snow*Math.min(1,W.snow*(build?.7:1))),W.snow>.01?Math.min(1,.35+W.snow*2)*(build?.75:.95):0)){const u=M.flake.material.uniforms;u.uC1.value.setRGB(1.,1.,1.).multiplyScalar(lit*1.05+.06);u.uC2.value.setRGB(.50,.62,.82).multiplyScalar(lit*.95+.05);}
  /* fireflies: warm, still summer nights */{const s=wxSm(1-Math.abs(S.ph-.385)/.13)*wxSm((.35-day)/.3)*(1-Math.min(1,W.rain*4+W.snow*9))*(1-wxSm((W.wind-1.3)/.6));if(show('fly',q.fly,s)){const L=18;M.fly.material.uniforms.uB.value.set(L,L,H,low);M.fly.material.uniforms.uO.value.set(wxFr(F.x/L),wxFr(F.y/L),0,0);}}
  /* curls of wind */if(show('curl',GFX.q==='low'?3:build?4:6,build?0:.80*wxSm((W.wind-1.32)/.5)*(1-W.inn)))M.curl.material.uniforms.uC1.value.setRGB(.95,.98,1.).multiplyScalar(lit+.05);
  wxSplash(dt,q,lit,build,zoom);wxClouds(T,q,build,lit);wxBolt(dt,build);wxBow(day);sgDrip(dt,S,lit,build);wxFeet(dt,S,lit,p);wxBreath(dt,S,lit,day);}
/* ---- drops landing: new places every frame, most of them where you look ---- */
function wxSplash(dt,q,lit,build,zoom){const W=WX,o=W.M.splash,N=q.spl;if(W.rain<.02){if(o.visible&&(W.sp0=(W.sp0||0)+dt)>.7)o.visible=false;W.spd=0;return;}W.sp0=0;o.visible=true;const b=o.geometry,A=b.attributes.aP,K=b.attributes.aK,T=WXU.uT.value;b.instanceCount=N;o.material.uniforms.uAl.value=(build?.55:.85);o.material.uniforms.uC1.value.setRGB(.84,.93,1.).multiplyScalar(lit+.06);
  W.spd=Math.min(14,W.spd+dt*N/.46*Math.min(1,W.rain*1.2));let n=Math.floor(W.spd);W.spd-=n;n=Math.min(n,Math.ceil(N/16));const f=camera.getWorldDirection(_wxC),u=WXF.u;f.addScaledVector(u,-f.dot(u));if(f.lengthSq()>1e-4)f.normalize();
  while(n-->0){const i=W.sp=(W.sp+1)%N,a=Math.random()*6.283,r=7.5*zoom*Math.sqrt(Math.random()),fw=build?0:4.6;const d=_wxB.copy(u).multiplyScalar(R).addScaledVector(WXF.e1,Math.cos(a)*r).addScaledVector(WXF.e2,Math.sin(a)*r).addScaledVector(f,fw).normalize(),h=skyTop(d);if(h[1]===3)continue;/* not in a cabin */{const c=WXU.uHl.value;if(c.w>0&&_wxE0.set(c.x,c.y,c.z).angleTo(d)*R<c.w+.3)continue;}
    A.setXYZW(i,d.x*(R+h[0]+.015),d.y*(R+h[0]+.015),d.z*(R+h[0]+.015),T+Math.random()*.03);K.setXYZW(i,(.062+.055*Math.random())*(h[1]===1?1.35:1),Math.random(),h[1],0);A.needsUpdate=K.needsUpdate=true;}}
/* ---- low, grey clouds. They all drift with the wind at one calm pace, WX_DR radians a second, whatever the weather does (the angle is added up: time × wind made the whole sky race when the wind changed).
   The weather comes with them: upwind of you it's already what it will be here in a while (WX_FR seconds a radian), downwind still what it was, so they swell up over the horizon on the side the wind blows from,
   come over you and thin out the same way ---- */
const WX_DR=.0085,WX_FR=40,WX_LEAD=38/* s the clouds are ahead of the grey sky and the rain */,WX_FT=new Float32Array(9);
function wxClouds(T,q,build,lit){const W=WX,cnt=[0,0,0],D=ssnHome(W.on)&&!W.dev&&!build;let mx=0;for(let i=0;i<9;i++){const at=W.t-(i-4)*.4*WX_FR,v=build?0:D?Math.max(wxAt(W.on,at).ov,wxAt(W.on,at+WX_LEAD).ov)+(W.ov-wxAt(W.on,W.t).ov):W.ov;WX_FT[i]=v;if(v>mx)mx=v;}if(mx<.03){for(const c of W.CI)c[0].visible=c[1].visible=false;return;}
  const up=WXF.u,ax=ssnAx(W.on),dw=_wxA.crossVectors(ax,up);if(dw.lengthSq()<1e-4)dw.copy(WXF.e1);dw.normalize();const top=Math.min(1,W.rain*.9+W.snow*.35+Math.max(0,W.ov-.5)*.5);W.cm.color.setRGB(.93-.62*top,.95-.55*top,1.-.42*top);
  _wxQ.setFromAxisAngle(ax,T*WX_DR);const lim=Math.cos(Math.min(1.5,Math.acos(R/(R+17))+.42)),N=Math.min(q.cl,190),st=190/N,sz=Math.sqrt(4*Math.PI*(R+17)**2/N/40);
  for(let i=0;i<N;i++){const c=W.cl[Math.floor(i*st)],d=_wxB.copy(c.d).applyQuaternion(_wxQ),cu=d.dot(up);if(cu<lim)continue;const x=Math.max(0,Math.min(7.999,Math.atan2(d.dot(dw),cu)/.4+4)),j=Math.floor(x),ov=WX_FT[j]+(WX_FT[j+1]-WX_FT[j])*(x-j),g=wxSm((ov*1.55-c.o)/.42);if(g<.02)continue;const v=i%3;if(cnt[v]>=28)continue;const s=sz*c.s*g;dummy.position.copy(d).multiplyScalar(R+15.5+5*c.h);dummy.quaternion.setFromUnitVectors(_wxC.set(0,1,0),d);dummy.rotateY(c.y);/* it thins out from above */dummy.scale.set(s,s*(.40+.30*g),s);dummy.updateMatrix();for(const m of W.CI[v])m.setMatrixAt(cnt[v],dummy.matrix);cnt[v]++;}
  for(let v=0;v<3;v++)for(const m of W.CI[v]){m.visible=cnt[v]>0;m.count=cnt[v];m.instanceMatrix.needsUpdate=true;}}
/* ---- lightning: far off, one soft flash, then the thunder ---- */
function wxBolt(dt,build){const W=WX,o=W.M.bolt,U=o.material.uniforms;W.bolt+=dt;if(W.ty==='storm'&&W.rain>.6){W.next-=dt;if(W.next<=0){W.next=8+9*Math.random();W.bolt=0;W.flash=1;const f=camera.getWorldDirection(_wxC),u=WXF.u;f.addScaledVector(u,-f.dot(u)).normalize().applyAxisAngle(u,(Math.random()-.5)*1.5);const far=34+26*Math.random();U.uBs.value=far*.46;U.uBp.value.copy(u).multiplyScalar(R+far*.34).addScaledVector(f,far);
      let x=(Math.random()-.5)*.2;for(let i=0;i<7;i++){U.uZ.value[i].set(x,1-i*.31-(i?Math.random()*.06:0));x+=(i%2?-1:1)*(.14+.13*Math.random())*(W.next%2>1?1:-1);}const z=U.uZ.value[3];U.uZ.value[7].set(z.x+(z.x>0?.20:-.20),z.y-.34);const at=.5+far*.03+Math.random()*.6;W.thun=at;W.tk=1-(far-34)/60;if((W.zap||Math.random()<WX_HIT)&&wxCanHit())wxHit(U);}}
  o.visible=W.bolt<.55&&!build;if(o.visible){U.uGr.value=Math.min(1.1,W.bolt/.07);U.uAl.value=W.bolt<.22?1:Math.max(0,1-(W.bolt-.22)/.32);}
  /* close by: 1 or 2, far off: 3 or 4, in turn. Quiet, like the rain (the user's rule) */if(W.thun>0&&(W.thun-=dt)<=0){W.tn=(W.tn||0)+1;busIn('wx',()=>sample('wx-thunder'+((W.tk>.8?1:3)+W.tn%2),{g:.42*W.tk*(1-.45*W.inn),rate:.92+.14*Math.random()}));}}
/* ---- once in thousands of strokes it hits you ("Kachow!", 12i): out in the open only. It never knocks you out. WX.zap=1 (tests): the next stroke does ---- */
const WX_HIT=1/3000;
function wxCanHit(){const W=WX;return!!fp&&!fp.inRocket&&!fp.dive&&!fp.under&&!fp.hs&&!flight&&!dlg&&!intro&&!VIT.down&&!NEED.trip&&!(typeof CIN!=='undefined'&&CIN.on)&&W.inn<.12;}
function wxHit(U){const W=WX,u=fp.p.clone().normalize(),me=u.clone().multiplyScalar(R+fp.y),Z=U.uZ.value,x0=Z[6].x,s=9;W.zap=0;for(const z of Z)z.x-=x0;U.uBs.value=s;U.uBp.value.copy(me).addScaledVector(u,1.15-Z[6].y*s);W.flash=1;W.thun=.05;W.tk=1;
  busIn('sfx',()=>sample('wp-zap-big',{g:.5}));hurt(Math.min(25,Math.max(0,(profile.hp||0)-3)));fp.vy=0;fp.kick=null;if(fp.board)try{boardOff();}catch(e){}
  if(!fp.sit&&!fp.swim)NEED.trip={t:0,dir:fp.f.clone(),v:.6,thud:false};
  const any=()=>new V3().randomDirection(),top=me.clone().addScaledVector(u,1.0);for(let i=0;i<4;i++)pickSparks(top,any(),u,7);usePuff('#fff0a0');
  /* he smokes for a while */let n=0;const iv=setInterval(()=>{if(!fp||++n>20||!state){clearInterval(iv);return;}const v=fp.p.clone().normalize();drillPuff(v.clone().multiplyScalar(R+fp.y+(NEED.trip?.35:.95)).addScaledVector(any(),.18),v.multiplyScalar(.8).addScaledVector(any(),.3),n%3?0x3a3a40:0x6a6a72,.05+.05*Math.random(),1);},200);
  setTimeout(()=>achieve('kachow'),1500);}
/* ---- the rainbow stands opposite the sun and keeps its distance ---- */
function wxBow(day){const W=WX,o=W.M.bow,U=o.material.uniforms,al=W.bow*wxSm((day-.45)/.4)*(1-.55*W.ov);o.visible=al>.01;if(!o.visible)return;const u=WXF.u,f=_wxB.copy(sunDir).addScaledVector(u,-sunDir.dot(u)).negate();if(f.lengthSq()<.0025)f.copy(W.bd||WXF.e1);f.normalize();W.bd=(W.bd||new V3()).copy(f);const D=Math.min(46,R*1.15),s=D*.60;U.uBs.value=s;U.uBp.value.copy(u).multiplyScalar(R-s*.24).addScaledVector(f,D);U.uBx.value.crossVectors(u,f).normalize();U.uAl.value=al;}
/* ---- steps in the snow ---- (quiet: 5 dB lower than at first, the user's wish) */
function wxFeet(dt,S,lit,p){const W=WX,o=W.M.print,b=o.geometry,A=b.attributes.aP,K=b.attributes.aK,on=S.snow>.05;o.visible=on;if(!on)return;const U=o.material.uniforms;U.uAl.value=wxSm(S.snow*2);U.uC1.value.setRGB(.95,.96,.98).multiplyScalar(lit);U.uC2.value.setRGB(.18,.27,.50).multiplyScalar(lit);
  if(!fp||fp.sit||fp.swim||fp.jy||fp.board||fp.wr||fp.vy){W.walk=0;W.pw=null;return;}const pw=W.pw||(W.pw=fp.p.clone()),d=pw.distanceTo(fp.p)*R;pw.copy(fp.p);if(d>1.5)return;W.walk+=d;const v=d/Math.max(dt,1e-3);let foot=false;
  if(avatar.visible&&TOON.av&&d>1e-4){const c=Math.cos(TOON.av.ph);foot=c*(W.pc||1)<0;W.pc=c;W.side=Math.sin(TOON.av.ph)>0?1:-1;}else if(W.walk>(v>3.6?1.0:.68)){W.walk=0;W.side=-W.side;foot=true;}if(!foot||v<.25)return;
  const f=_wxC.copy(fp.f).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize(),x=_wxA.crossVectors(fp.p,f).normalize(),q=_wxB.copy(fp.p).multiplyScalar(R).addScaledVector(x,W.side*-.10).addScaledVector(f,.17).normalize(),h=groundH(q),k=snowAt(q);if(k<.35||Math.abs(fp.y-h)>.22||cvOver(_wxA.copy(q).multiplyScalar(R+h+.1))>0||waterDist(q,state.water)<.1)return;
  const i=W.pp=((W.pp||0)+1)%64;A.setXYZW(i,q.x*(R+h),q.y*(R+h),q.z*(R+h),WXU.uT.value);K.setXYZW(i,f.x,f.y,f.z,-W.side);A.needsUpdate=K.needsUpdate=true;W.sn=((W.sn||0)+1+Math.floor(Math.random()*2))%4;sample('wx-snow'+(W.sn+1),{g:(v>3.6?.23:.165)*(.6+.4*k),rate:.92+.18*Math.random()});}
/* ---- his breath in the cold ---- */
function wxBreath(dt,S,lit,day){const W=WX,o=W.M.puff,cold=Math.max(S.snow,S.dull*(1-day)*.8);o.visible=cold>.2&&!(GAM&&GAM.on&&GAM.on.view==='fp');/* not over the table he plays at */if(!o.visible||!fp||fp.sit&&fp.sit.bed)return;const U=o.material.uniforms;U.uAl.value=.85*wxSm(cold*1.6)*(1-W.inn*.9);U.uC1.value.setRGB(1.,1.,1.).multiplyScalar(lit+.05);U.uC2.value.setRGB(.55,.66,.86).multiplyScalar(lit+.05);
  W.br-=dt;if(W.br>0)return;const run=fp.run||keys.has('ShiftLeft');W.br=run?1.3+Math.random()*.3:2.9+Math.random()*1.2;const A=o.geometry.attributes.aP,K=o.geometry.attributes.aK,m=_wxB,f=_wxC;let sz=.115;
  if(avatar.visible&&TOON.av&&TOON.av.mov&&typeof LITTLE!=='undefined'&&TOON.av.little){const s=LITTLE.S;TOON.av.mov.updateWorldMatrix(true,false);m.set(-.066*s,.225*s,.150*s);TOON.av.mov.localToWorld(m);f.set(0,-.05,1).transformDirection(TOON.av.mov.matrixWorld);}else{camera.getWorldDirection(f);m.copy(camera.position).addScaledVector(f,.62).addScaledVector(WXF.u,-.26);sz=.085;}
  for(let j=0;j<3;j++){const i=W.ps=((W.ps||0)+1)%12;A.setXYZW(i,m.x,m.y,m.z,WXU.uT.value+j*.10);K.setXYZW(i,f.x*(1-.2*j)+(Math.random()-.5)*.2,f.y*(1-.2*j)+(Math.random()-.5)*.2,f.z*(1-.2*j)+(Math.random()-.5)*.2,sz*(1-.18*j));}A.needsUpdate=K.needsUpdate=true;}
/* ================= the sky's colour and the light ================= */
var WXC={sky:SKY.clone(),s:[0x86ccff,0x5fb2ff,0x9cc8ee,0xa9cdf0].map(c=>new THREE.Color(c)),sun:[[1.01,1,.97],[1.04,1,.94],[1.07,.97,.85],[.95,.98,1.06]],grey:new THREE.Color(0x97a9bc),dark:new THREE.Color(0x6d8096),white:new THREE.Color(0xc4d3e2),ball:sunBall.material.color.clone(),cloud:new THREE.Color(0xffffff),a:new THREE.Color(),b:new THREE.Color()};
const wxYear=ph=>{const x=(ph*4+3.5)%4,i=Math.floor(x);return[i,(i+1)%4,wxSm(x-i)];};
function wxSky(S){const W=WX,k=W.k,[a,b,m]=wxYear(S.ph);WXC.a.copy(WXC.s[a]).lerp(WXC.s[b],m);/* grey over the clouds: lighter for snow and fog, darker in a storm */WXC.b.copy(WXC.grey).lerp(WXC.dark,Math.min(1,Math.max(0,W.rain-.6)*2)).lerp(WXC.white,Math.min(.8,W.snow*.45+W.fog*.6));WXC.a.lerp(WXC.b,Math.min(.92,W.ov*1.05));SKY.copy(WXC.sky).lerp(WXC.a,k);
  const g=Math.min(1,W.rain*.8+W.snow*.25+Math.max(0,W.ov-.4)*.6)*k;cloudMat.color.setRGB(1-.42*g,1-.37*g,1-.28*g);}
function wxLight(){const W=WX,S=SSN.S;if(!SSN.on||!S||!W.on){if(W.lit){W.lit=0;SKY.copy(WXC.sky);cloudMat.color.set(0xffffff);sunBall.material.color.copy(WXC.ball);sunGlow.material.opacity=1;}return;}if(theme!=='earth')return;W.lit=1;const k=W.k,o=W.ov*k,F=farBlur.uniforms,[a,b,m]=wxYear(S.ph),A=WXC.sun[a],B=WXC.sun[b],L=(i)=>1+(A[i]+(B[i]-A[i])*m-1)*k;
  sun.color.r*=L(0);sun.color.g*=L(1);sun.color.b*=L(2);sun.intensity*=1-.62*o;const day=LIT.dayK;LIT.hemi.intensity*=1+.30*o*day+1.3*W.fk;amb.intensity*=1+.22*o+.7*W.fk;if(S.snow>.01)LIT.hemi.groundColor.lerp(WXC.b.setRGB(.62,.70,.86),S.snow*.8*k);
  if(W.fk>.01)scene.background.lerp(WXC.b.setRGB(.70,.78,1.),W.fk*.42);starMat.opacity*=1-.88*o;sunBall.material.color.copy(WXC.ball).lerp(WXC.b.copy(scene.background).multiplyScalar(1.22),Math.min(1,o*1.35));sunGlow.material.opacity=1-Math.min(1,o*1.3);
  /* mist: on autumn mornings by itself, before the sun is well up */let mi=0;if(S.gold>.05&&fp){if((W.mt=(W.mt||0)+1)%30===1)W.lh=localHour(fp.p);const h=W.lh||12;mi=wxSm((h-4)/1.4)*(1-wxSm((h-6.4)/1.8))*Math.min(1,S.gold*1.3)*.34;}W.mist=mi;
  const f=Math.min(1,Math.max(W.fog,mi)+W.snow*.14+W.rain*.05)*k*(1-W.inn*.75)*(fp?1:.28)/* you still see what you build */;F.uShaftK.value*=1-Math.min(1,o*1.2);if(f>.004){F.uHazeK.value=Math.max(F.uHazeK.value,.004)+.060*f;F.uHazeMax.value+=(.90-F.uHazeMax.value)*Math.min(1,f*1.6);F.uHazeC.value.copy(scene.background).lerp(WXC.b.setRGB(1,1,1),.15+.10*day);}}
{const l0=lightTick;lightTick=function(dt){l0(dt);try{wxLight();}catch(e){if(!window._wxLe){window._wxLe=1;console.error(e);}}};}
/* ================= what you hear ================= */
var WSN={};
/* a loop that is only there while it can be heard; f: how much of its brightness gets through a wall */
function wxLoop(n,g,f=18000,rate=1){const A=actx;if(!A)return;let q=WSN[n];const t=A.currentTime;if(g<.006||!SET.vol){if(q){q.v.gain.setTargetAtTime(0,t,.35);try{q.s.stop(t+2);}catch(e){}delete WSN[n];}return;}
  if(!q){const b=smpLoad(n);if(!b)return;const s=A.createBufferSource(),l=A.createBiquadFilter(),v=A.createGain();s.buffer=b;s.loop=true;s.loopStart=.03;s.loopEnd=b.duration-.03;l.type='lowpass';l.Q.value=.3;l.frequency.value=f;v.gain.value=0;s.connect(l);l.connect(v);v.connect(wxGain);s.start(0,Math.random()*Math.max(.05,b.duration-.1));q=WSN[n]={s,l,v};}
  q.v.gain.setTargetAtTime(g,t,.25);q.l.frequency.setTargetAtTime(Math.min(f,A.sampleRate*.45),t,.2);q.s.playbackRate.setTargetAtTime(rate,t,.3);}
function wxQuiet(){for(const n in WSN)wxLoop(n,0);}
function wxHear(dt,see,under,p){const W=WX;if((W.ht=(W.ht||0)+dt)<.12)return;const el=W.ht;W.ht=0;if(!see||!fp){W.inn=0;const g=see?.35:0;wxLoop('wx-rain',W.rain>.01?g*(.024*Math.min(1,W.rain/.15)+.06*W.rain):0);wxLoop('wx-pour',0);wxLoop('wx-wind',g*Math.max(0,W.wind-1.2)*.3);wxLoop('bol-birds',0);wxLoop('bol-cricket',0);return;}
  const w=_wxB.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.1),c=cvOver(w),to=under?1:c>.2?(roomAt(w)?1:.45):0;W.inn+=(to-W.inn)*Math.min(1,el*3);const i=W.inn,op=(a,b)=>a*Math.pow(b/a,i),S=SSN.S||season(here())||{flowers:0,gold:0,ph:0},day=LIT.dayK,u=under?.12:1;
  /* real recordings: soft rain, and a downpour over it when it rains hard. Loud as the wind, no more (the user's rule) */const rk=(1-.42*i)*u,hv=wxSm((W.rain-.5)/.5);wxLoop('wx-rain',W.rain>.01?(.024*Math.min(1,W.rain/.15)+.06*W.rain)*(1-.3*hv)*rk:0,op(17000,950));wxLoop('wx-pour',.095*hv*rk,op(17000,900));wxLoop('wx-wind',Math.max(0,W.gust-1.02)*.34*(1-.55*i)*u+(W.snow>.5?.05:0),op(15000,600),.86+.14*Math.min(2,W.gust));
  /* spring mornings have birds, summer nights crickets; both come and go */const T=W.T,slow=(s)=>wxSm((Math.sin(T*.061+s)+Math.sin(T*.023+s*2)+.5)/1.3),fair=(1-Math.min(1,W.rain*5))*(1-Math.min(1,Math.max(0,W.wind-1.2)*1.6));
  wxLoop('bol-birds',.055*fair*wxSm((day-.5)/.3)*(S.flowers*(1-S.gold)*(S.ph<.30?1:.45))*slow(0)*(1-.8*i)*u,op(16000,900));wxLoop('bol-cricket',.040*fair*wxSm((.4-day)/.3)*wxSm(1-Math.abs(S.ph-.40)/.16)*slow(2)*(1-.8*i)*u,op(16000,900));}
/* off to a world without weather */
function wxOff(){const W=WX;if(!W.on)return;W.on=null;W.t=null;W.k=0;if(W.g)W.g.visible=false;wxQuiet();for(const k of['ov','rain','snow','fog','mist','wet','flash','fk','bow','inn'])W[k]=0;W.wind=W.gust=1;W.sun=1;SKY.copy(WXC.sky);cloudMat.color.set(0xffffff);sunBall.material.color.copy(WXC.ball);sunGlow.material.opacity=1;}
