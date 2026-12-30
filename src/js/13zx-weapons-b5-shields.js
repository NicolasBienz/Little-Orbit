/* ---------- shields (WPN) ----------
   Four shields, held like any melee weapon (13zx-weapons-0 is the manual of strokes and poses). A shield stands upright in his fist: +y up, its face looks along +z, the grip at the origin (that's `d:180` in every pose).
     shround  Round shield: planks, a steel rim and boss · quick, its edge cuts · held: spins round with it          shriot   Riot shield: you see through its window · shoves · held: a rush that takes everybody along
     shtower  Tower shield: steel, a slit to look through · slow and heavy · held: rammed into the ground             shenergy Energy shield: a frame on his wrist, the field opens when he guards or strikes · held: the field bursts
   W.shd {st,...}   makes the guard (13zx-weapons-d-guard) a shield's: what comes from the front is stopped completely, and costs st × its damage in stamina, nothing for just holding it up. gp = the pose, clang(par) = what it sounds and looks like.
   What you see through (window, field) are meshes of their own, made in `rig`; SHLD.field(colour) is the field's material. Looks: at the end (WPL.add, 13zx-weapons-l0). */
var SHLD={ids:['shround','shriot','shtower','shenergy'],F:{}};
{
const k=WPN.k,P=tkP,PI=Math.PI,S=Math.sin,C=Math.cos,cl=(x,a,b)=>x<a?a:x>b?b:x,V=(...a)=>new THREE.Vector3(...a),rr=(a,b)=>a+Math.random()*(b-a);
const ST=P('steel','#c3cad3',.75,.2),SD=P('steel','#59616c',.35,.4),HIDE=P('leather','#5b3420',.4,.3),DK=P('rubber','#23262d',.1,.2);
/* face something along +z */const fr=(K,x,y,z,f)=>K.at(x,y,z,f,PI/2,0,0);
/* a piece of a bent plate: x0..x1, y0..y1, cut to the outline hw(y) = half its width; z(x,y) its middle, th half as thick */
const plate=(K,x0,x1,y0,y1,z,th,m,ns,nt,hw,o={})=>K.sheet((s,t)=>{const y=y0+(y1-y0)*s,h=hw?hw(y):9,x=Math.max(-h,Math.min(h,x0+(x1-x0)*t));return[x,y,th,z(x,y)];},ns,nt,m,{cr:30,...o});
/* the bar he holds, and its two feet on the plate */
const grip=(K,near,h,z,m,mm)=>{K.haft([[-h,.0125,.0125,0,0],[0,.0145,.0145,0,0],[h,.0125,.0125,0,0]],m,{n:near?8:2,seg:near?12:6});if(near)K.wind(-h*.72,h*.72,.0036,P('rope','#c7a164',.1,.3));for(const s of[1,-1]){K.tube([[0,s*h*.92,0],[0,s*h*1.08,z*.45],[0,s*h*1.02,z]],[.013,.007],near?8:4,mm,{n:near?8:2});if(near)fr(K,0,s*h*1.02,z-.004,()=>K.lathe([[.022,-.003],[.022,.003]],14,mm,{}));}};
/* a strap over the forearm */const strap=(K,near,x,y,w,z,m)=>K.tube([[x-w,y,z],[x-w*.8,y,z-.045],[x,y,z-.062],[x+w*.8,y,z-.045],[x+w,y,z]],[.022,.0035],near?8:4,m,{n:near?14:5,ref:[0,1,0]});
/* ================= the round one ================= */
const RR=.235,rz=(x,y)=>.074-.52*(x*x+y*y);
const round=(K,near)=>{const n=7,w=RR*2/n;
 for(let i=0;i<n;i++){const x0=-RR+i*w+.0012,x1=x0+w-.0024,yh=x=>Math.sqrt(Math.max(1e-6,RR*RR-x*x))*.985,m=P('wood',i%2?'#a63a2b':'#e6c27c',.35+.05*(i%3),.1+.12*i);
  K.sheet((s,t)=>{const x=x0+(x1-x0)*t,y=(2*s-1)*yh(x),e=Math.abs(2*t-1);return[x,y,.0085-.002*e*e,rz(x,y)];},near?12:4,near?4:1,m,{cr:30,uv:p=>[p[0],p[1]],ink:0});}
 /* rim, with its nails */fr(K,0,0,rz(RR,0),()=>{K.ring(RR,.0145,ST,{n:near?48:18,seg:near?9:5});if(near)K.round(16,()=>K.at(RR,.013,0,()=>K.rivet(.0072,SD)));});
 /* a cross of iron bands */for(const a of[PI/4,-PI/4])K.at(0,0,0,()=>{for(const s of[1,-1])K.tube([[0,s*.07,rz(0,.07)+.010],[0,s*.15,rz(0,.15)+.010],[0,s*.226,rz(0,.226)+.010]],[.013,.0032],near?6:4,SD,{n:near?8:2,ref:[1,0,0]});if(near)for(const s of[1,-1])for(const y of[.11,.165])fr(K,0,s*y,rz(0,y)+.012,()=>K.rivet(.0068,ST));},0,0,a);
 /* the boss */fr(K,0,0,rz(0,0)+.004,()=>{K.lathe([[.082,0],[.082,.007],[.062,.012],[.056,.030],[.040,.047],[.018,.056]],near?30:9,ST,{dome:.25});if(near)K.round(8,()=>K.at(.071,.009,0,()=>K.rivet(.0062,SD)));K.at(0,.055,0,()=>K.lathe([[.015,0],[.010,.014],[.0015,.030]],near?12:5,ST,{}));});
 /* behind: two battens and his grip */if(near)for(const y of[.115,-.115]){K.at(0,y,rz(.05,y)-.018,()=>K.box(.34,.030,.014,P('wood','#7a4c28',.3,.4),{ch:.003,uv:p=>[p[1],p[0]]}));for(const x of[-.13,0,.13])K.at(x,y,rz(.05,y)-.025,()=>K.rivet(.006,SD),-PI/2);}
 grip(K,near,.072,.056,P('wood','#6b4022',.5,.2),SD);if(near)strap(K,near,.115,0,.030,.052,HIDE);};
/* ================= the riot shield ================= */
const Rz=(x,y)=>.066-1.05*x*x,Rw=y=>{const t=.300-y,b=y+.295,c=.045,f=q=>q>=c?0:c-Math.sqrt(Math.max(0,c*c-(c-q)*(c-q)));return .165-Math.max(f(t),f(b));},WX=.128,WY0=.072,WY1=.232;
const riot=(K,near)=>{const B=P('enamel','#3d5f8f',.14,.2),B2=P('enamel','#1d2b42',.1,.3),Y=P('enamel','#ffc93a',.12,.5),W=P('enamel','#eef1f5',.1,.6),n=near?10:4;
 plate(K,-.17,.17,-.295,WY0,Rz,.0065,B,near?12:4,n,Rw);plate(K,-.17,.17,WY1,.300,Rz,.0065,B,near?8:3,n,Rw);for(const s of[1,-1])plate(K,s>0?WX:-.17,s>0?.17:-WX,WY0,WY1,Rz,.0065,B,near?4:1,near?3:1,Rw);
 /* a thick rubber edge all round */{const L=[],y=[-.295,-.284,-.262,-.18,-.06,.06,.18,.267,.289,.300];for(const q of y)L.push([Rw(q),q,Rz(Rw(q),q)]);for(const q of[...y].reverse())L.push([-Rw(q),q,Rz(Rw(q),q)]);K.tube(L,.0105,near?8:4,DK,{loop:1,n:near?64:22});}
 /* the window's frame, its screws */{const z=.006,q=(x,y)=>[x,y,Rz(x,y)+z],L=[q(-WX,WY0),q(-WX*.5,WY0-.002),q(0,WY0-.003),q(WX*.5,WY0-.002),q(WX,WY0),q(WX+.003,(WY0+WY1)/2),q(WX,WY1),q(WX*.5,WY1+.002),q(0,WY1+.003),q(-WX*.5,WY1+.002),q(-WX,WY1),q(-WX-.003,(WY0+WY1)/2)];K.tube(L,.0095,near?8:4,SD,{loop:1,n:near?56:18});if(near)for(const x of[-WX,0,WX])for(const y of[WY0,WY1])fr(K,x,y,Rz(x,y)+.014,()=>K.screw(.0070,ST));}
 /* the stripes below: yellow and black, leaning */{const y0=-.105,y1=-.055;plate(K,-.158,.158,y0,y1,(x,y)=>Rz(x,y)+.007,.0022,Y,1,near?14:5,null,{ink:0});if(near)for(let i=-3;i<=3;i++)K.sheet((s,t)=>{const x=i*.045+(s-.5)*.036+(t-.5)*.020,y=y0+(y1-y0)*s;return[x,y,.0014,Rz(x,y)+.0098];},2,2,B2,{ink:0});}
 plate(K,-.15,.15,-.040,-.022,(x,y)=>Rz(x,y)+.007,.0018,W,1,near?12:4,null,{ink:0});
 /* a ribbed knee pad at the bottom */for(let i=0;i<(near?4:2);i++)K.tube([[-.12,-.150-i*.032,Rz(.12)+.006],[-.06,-.150-i*.032,Rz(.06)+.010],[0,-.150-i*.032,Rz(0)+.011],[.06,-.150-i*.032,Rz(.06)+.010],[.12,-.150-i*.032,Rz(.12)+.006]],[.010,.006],near?7:4,B2,{n:near?14:4,ref:[0,1,0]});
 /* two lamps over the window */for(const s of[1,-1])fr(K,s*.075,.268,Rz(.075)+.004,()=>{K.lathe([[.021,0],[.021,.014],[.017,.018]],near?18:7,SD,{dome:0});K.at(0,.017,0,()=>K.lathe([[.0155,0],[.013,.004]],near?14:6,P('glow',s>0?'#ff5648':'#5fc8ff',.3,.1,near?.5:0),{ink:0,dome:.3}));});
 grip(K,near,.062,.052,DK,SD);if(near){K.at(0,-.075,.050,()=>K.box(.20,.060,.012,P('rubber','#3b414c',.1,.5),{ch:.004}));strap(K,near,.075,-.075,.030,.046,P('cloth','#c93a2e',0,.3));}};
/* ================= the tower ================= */
const Tz=(x,y)=>.074-1.35*x*x,Tw=y=>y>.27?.178-.060*Math.pow((y-.27)/.085,2):.178,TY0=-.365,TY1=.355,SY0=.158,SY1=.226,SX=.115;
const tower=(K,near)=>{const A=P('steel','#8f9aa8',.45,.2),A2=P('steel','#6a7482',.3,.5),RD=P('enamel','#b8322b',.35,.4),G=P('gold','#e8b84a',.8,.2),n=near?12:4;
 plate(K,-.19,.19,TY0,SY0,Tz,.0095,A,near?14:4,n,Tw);plate(K,-.19,.19,SY1,TY1,Tz,.0095,A,near?10:3,n,Tw);for(const s of[1,-1])plate(K,s>0?SX:-.19,s>0?.19:-SX,SY0,SY1,Tz,.0095,A,1,near?3:1,Tw);
 /* the frame round it */{const y=[TY0,-.25,-.10,.05,.18,.27,.315,TY1],L=[];for(const q of y)L.push([Tw(q),q,Tz(Tw(q),q)]);const t=Tw(TY1);L.push([t*.5,TY1+.012,Tz(t*.5)],[0,TY1+.016,Tz(0)],[-t*.5,TY1+.012,Tz(t*.5)]);for(const q of[...y].reverse())L.push([-Tw(q),q,Tz(Tw(q),q)]);L.push([-.09,TY0-.002,Tz(.09)],[0,TY0-.003,Tz(0)],[.09,TY0-.002,Tz(.09)]);K.tube(L,[.016,.016],near?8:4,A2,{loop:1,n:near?76:26});}
 /* the slit he looks through: thick lips */for(const y of[SY0,SY1])K.tube([-1,-.5,0,.5,1].map(q=>[q*(SX+.012),y,Tz(q*SX)+.010]),[.007,.008],near?8:4,A2,{n:near?16:4,ref:[0,1,0]});for(const s of[1,-1])K.tube([[s*(SX+.006),SY0-.004,Tz(SX)+.010],[s*(SX+.006),SY1+.004,Tz(SX)+.010]],.010,near?8:4,A2,{n:1});
 /* two bands across with bolts, and a red chevron in gold between them */for(const y of[.085,-.265]){K.tube([-1,-.66,-.33,0,.33,.66,1].map(q=>[q*.170,y,Tz(q*.170)+.012]),[.020,.0065],near?8:4,A2,{n:near?18:6,ref:[0,1,0]});if(near)for(const x of[-.145,-.075,0,.075,.145])fr(K,x,y,Tz(x)+.018,()=>K.rivet(.0105,ST));}
 {const ch=(w,o,m,d)=>{for(const s of[1,-1])K.sheet((q,t)=>{const x=s*.128*q,y=-.045-.62*Math.abs(x)+w*(t-.5)+.0;return[x,y,.003,Tz(x)+d];},near?8:3,1,m,{ink:o});};ch(.108,1,G,.011);ch(.076,0,RD,.0150);}
 fr(K,0,-.020,Tz(0)+.014,()=>{K.lathe([[.036,0],[.036,.010],[.026,.018]],near?22:8,G,{dome:.2});});
 /* spikes it stands on */for(const s of[-1,0,1])K.at(s*.110,TY0-.006,Tz(s*.110),()=>K.lathe([[.018,.006],[.014,-.012],[.0015,-.042]].reverse(),near?10:5,ST,{}));
 /* corner plates */if(near)for(const s of[1,-1])for(const y of[TY0+.035,.250])fr(K,s*.142,y,Tz(.142)+.009,()=>{K.box(.044,.010,.044,SD,{ch:.003});K.at(0,.006,0,()=>K.rivet(.0085,ST));});
 grip(K,near,.080,.056,SD,A2);if(near){for(const x of[-.105,.105])K.at(x,-.09,Tz(x)-.018,()=>K.box(.024,.46,.012,A2,{ch:.003}));strap(K,near,.088,-.03,.032,.050,HIDE);strap(K,near,.088,.045,.032,.050,HIDE);}};
/* ================= the energy shield's frame ================= */
const FZ=.070;
const frame=(K,near)=>{const B=P('enamel','#eef2f6',.12,.2),D=P('carbon','#2a3140',.3,.3),CY=P('glow','#3fe4ff',.55,.1,near?.35:0),cu=P('bronze','#d9833f',.9,.1);
 grip(K,near,.060,.040,DK,SD);
 /* the projector: a six-sided case with a lit ring and a core */fr(K,0,0,.040,()=>{K.lathe([[.066,-.006],[.072,.002],[.072,.014],[.056,.024]],6,B,{dome:.05,cr:20});K.lathe([[.050,.022],[.050,.029],[.041,.031]],near?24:8,D,{dome:0});K.at(0,.030,0,()=>K.ring(.040,.0042,CY,{n:near?30:9,seg:near?7:4,ink:0}));K.at(0,.026,0,()=>K.lathe([[.026,0],[.022,.012],[.010,.018]],near?18:7,CY,{dome:.3,ink:0}));if(near)K.round(6,()=>K.at(.061,.020,0,()=>K.rivet(.0048,SD)),PI/6);});
 /* three arms it's thrown from */for(let i=0;i<3;i++)K.at(0,0,0,()=>{K.tube([[0,.060,.048],[0,.098,.052],[0,.128,.064]],u=>[.013-.004*u,.008],near?8:4,D,{n:near?8:2});K.at(0,.128,.064,()=>K.ball(.0125,CY,{seg:near?12:5,lat:near?7:3,ink:near?1:0}));if(near)K.at(0,.088,.058,()=>K.box(.012,.030,.006,B,{ch:.002}),.10);},0,0,i*PI*2/3+PI);
 /* power cells along his wrist, copper caps, and a cable */for(const s of[1,-1]){K.at(s*.044,-.030,.012,()=>{K.lathe([[.0125,-.040],[.0125,.040]],near?12:5,CY,{ink:1,dome:0});for(const e of[1,-1])K.at(0,e*.040,0,()=>K.lathe([[.0150,-.007],[.0150,.007]],near?12:5,cu,{dome:.1}));});if(near)K.tube([[s*.044,.018,.012],[s*.050,.040,.020],[s*.036,.052,.036]],.0042,6,DK,{n:10});}};
/* ---- what you look through ---- */
SHLD.field=c=>{let m=SHLD.F[c];if(m)return m;m=SHLD.F[c]=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(c)},uT:TGL.U.uGT,uH:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false,
 vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vP;uniform vec3 uC;uniform float uT,uH;void main(){float r=length(vP);vec2 u=vP*7.5,s=vec2(1.,1.7320508),h=s*.5;vec2 a=mod(u,s)-h,b=mod(u-h,s)-h,g=dot(a,a)<dot(b,b)?a:b;vec2 id=u-g;g=abs(g);float e=.5-max(g.x,dot(g,h));
  float w=.030+fwidth(e),l=1.-smoothstep(w*.45,w,e),q=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453),fl=.5+.5*sin(uT*2.2+q*6.2832);float wave=exp(-pow((r-fract(uT*.45)*1.15)*9.,2.)),rim=smoothstep(.86,.985,r),hit=uH*exp(-pow((r-(1.-uH)*1.1)*6.,2.));
  float al=.13+.10*fl*(1.-l)+.50*l*(.55+.45*wave)+.16*wave+.80*rim+.75*hit;al*=1.-smoothstep(.985,1.,r)*.6;gl_FragColor=vec4(mix(uC,vec3(1.),clamp(.55*rim+.30*l*wave+.6*hit,0.,.85)),clamp(al,0.,.95));
  #include <colorspace_fragment>
 }`});return m;};
const own1=m=>{m.userData.ink=1;m.castShadow=false;m.frustumCulled=false;m.renderOrder=3;m.raycast=()=>{};return m;};
const G={},geo=(n,f)=>G[n]||(G[n]=f());
const bent=()=>geo('win',()=>{const g=new THREE.PlaneGeometry(WX*2,WY1-WY0,12,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setXYZ(i,x,p.getY(i)+(WY0+WY1)/2,Rz(x));}g.computeVertexNormals();return g;});
const winM=()=>SHLD.win||(SHLD.win=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 /* clear, a little blue, two streaks of light and some scratches */fragmentShader:`varying vec2 vP;void main(){float d=vP.x*.8+vP.y,a=.13+.26*smoothstep(.012,.0,abs(d-.175)-.014)+.18*smoothstep(.008,.0,abs(d-.225)-.004);float s=smoothstep(.0012,.0,abs(vP.y-.13-vP.x*.35))*step(.02,vP.x)*step(vP.x,.07)+smoothstep(.0012,.0,abs(vP.y-.17+vP.x*.6))*step(-.09,vP.x)*step(vP.x,-.05);gl_FragColor=vec4(mix(vec3(.62,.80,.95),vec3(1.),smoothstep(.14,.3,a)),a+.35*s);
 #include <colorspace_fragment>
 }`}));
const disc=n=>geo('fld'+n,()=>{const g=new THREE.CircleGeometry(1,n?56:20),q=new THREE.RingGeometry(.001,1,n?56:20,n?8:2),p=q.attributes.position;g.dispose();for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));p.setZ(i,-.34*r*r);}return q;});
const FCOL={neon:'#ff3fb4',bronze:'#ffb13d',crystal:'#b58bff'};
/* ================= poses ================= */
const LB=[-26,.27,.52,-20,60,0],K0=o=>{const{p,f=0,e=86,...q}=o;return k(p,f,e,{d:180,s:1.3,L:LB,...q});};
const carry=(s,y=0)=>({st:k([50,.27,.42+y],42,84,{d:180,h:0,v:{x:.235,y:-.215+y*.2,z:-.48,f:30,e:80,s}}),walk:k([52,.27,.42+y],46,82,{d:180,h:0,v:{x:.235,y:-.225+y*.2,z:-.48,f:30,e:78,s}}),run:k([64,.27,.44+y],66,74,{d:180,h:0,ln:.10,v:{x:.26,y:-.25+y*.2,z:-.48,f:44,e:70,s}}),bob:.9});
/* hiding behind it */
const gp=(s,v,o={})=>k([7,.36,.52],0,88,{d:180,cr:.75,ln:.06,ft:'fR',L:[-20,.26,.50,-10,70,0],s,...o,v:{x:.02,y:-.15,z:-.48,f:0,e:88,...v}});
/* a shove: drawn back to his shoulder, straight out, held there a moment */
const V0={x:.10,y:-.22,z:-.34,f:12,e:84},V1={x:.0,y:-.13,z:-.62,f:0,e:88};
const shove=(t0,t1,d,o)=>({tp:[[0,'carry'],[t0,K0({p:[34,.25,.54],f:16,e:88,tw:-.62,ln:-.10,cr:.5,ft:'fL',v:{...V0,...o.v0}}),'out'],[t1,K0({p:[1,.58,.56],f:0,e:86,tw:.42,ln:.34,cr:.2,ft:'dR',v:{...V1,...o.v1}}),'in'],[t1+.09,K0({p:[1,.55,.56],f:0,e:86,tw:.40,ln:.30,cr:.25,ft:'dR',v:{...V1,...o.v1}}),'io'],[d,'carry','io']],hit:[{t0:t1-.05,t1:t1+.06,on:t1-.02,arc:30,...o.hit}],cancel:o.cancel||t1+.20,step:o.step??.45});
/* edge first, flat through the air: from f a to b */
const edge=(a,b,d,o)=>({tp:[[0,'carry'],[.11*d,k([a*.9,.34,.56],a,10,{d:a<0?0:180,tw:-a*.010,cr:.4,ft:a<0?'fR':'fL',L:LB,v:{x:a*.0030,y:-.18,z:-.44,f:a*.5,e:22}}),'out'],[.21*d,k([0,.54,.55],0,4,{d:a<0?0:180,tw:0,ln:.2,ft:'fR',L:LB,v:{x:0,y:-.15,z:-.56,f:0,e:20}}),'in'],[.30*d,k([b*.9,.36,.58],b,14,{d:a<0?0:180,tw:-b*.010,ln:.08,cr:.2,ft:b>0?'fL':'fR',L:LB,v:{x:b*.0030,y:-.19,z:-.46,f:b*.5,e:24}}),'out'],[.72*d,'carry','io']],hit:[{t0:.12*d,t1:.27*d,arc:14,...o}],cancel:.40*d,step:.3});
/* running: his shoulder behind it, whoever is in the way goes along */
const charge=(m,T,hit,o={})=>({tp:[[0,'carry'],[.08,K0({p:[6,.40,.52],f:0,e:84,tw:.25,ln:.42,cr:.6,ft:'fR',v:{x:.02,y:-.19,z:-.50,f:0,e:86,...o.v}}),'out'],[T*.5,K0({p:[4,.44,.54],f:0,e:84,tw:.30,ln:.48,cr:.5,ft:'fL',v:{x:.01,y:-.17,z:-.55,f:0,e:86,...o.v}}),'io'],[T,K0({p:[1,.58,.58],f:0,e:88,tw:.42,ln:.30,cr:.2,ft:'dR',v:{x:0,y:-.13,z:-.64,f:0,e:88,...o.v}}),'in'],[T+.34,'carry','io']],move:[.02,T,m],hit:[{t0:.05,t1:T+.04,arc:34,stun:.7,...hit}],cancel:T+.16,plant:0});
const hold=(v={})=>K0({p:[46,.24,.52],f:24,e:88,tw:-.80,ln:-.12,cr:.8,ft:'dL',v:{x:.14,y:-.22,z:-.32,f:16,e:84,...v}});
const snd=(n,g,r,at)=>WPN.snd(n,{g,rate:r*rr(.94,1.06),at:at||0});
const stats=id=>()=>{const w=WPN.W[id],n=x=>+x.toFixed(1);return['100 % stopped from the front',n(w.shd.st*10/3)+' stamina for 10 damage stopped',n(w.dmg)+' damage',n(w.rate)+' a second',n(w.reach)+' m reach'];};
const add=(id,W)=>{WPN.add(id,{hands:'one',flex:0,trail:0,cut:0,grip:{r:0,l:0},tip:.24,root:.02,stats:stats(id),...W});};
/* the round shield: quick */
add('shround',{n:'Round shield',need:{mplate:1,wood:20,rope:2},worth:750,dmg:1.6,rate:1.9,reach:1.45,weight:.5,draw:round,hv:3,star:1,steel:1,powC:'#ffe7b0',pow:.95,words:['Bonk!','Clang!','Tonk!'],
 shd:{st:.9},gp:()=>gp(1.38,{y:-.205}),clang:p=>{snd('ck-chop',.42,p?1.25:.78);snd(p?'mz-anvil':'kn-impact-metal-medium-003',p?.6:.3,.9);},
 sound:(kd,A,big)=>{if(kd==='hit'||kd==='ko'){snd('ck-chop',.44,.8);snd('kn-impact-metal-medium-003',.28,1);snd('impact-medium-soft',.42,1.15);if(kd==='ko'||big)snd('impact-heavy-soft',.4,1);return true;}},
 carry:carry(.80),combo:[shove(.09,.16,.50,{hit:{kb:5.5,stun:.35},cancel:.30}),edge(-78,72,1,{kb:3.2,dmg:1.25,stun:.3}),shove(.13,.21,.66,{hit:{kb:8,up:1.6,dmg:1.5,stun:.7},step:.7})],
 heavy:{charge:.35,max:.8,d:.86,hold:k([-84,.33,.56],-88,10,{d:0,tw:.9,cr:.8,ft:'fR',L:LB,v:{x:-.20,y:-.18,z:-.40,f:-44,e:22}}),
  tp:[[0,'carry'],[.05,k([-70,.40,.56],-70,6,{d:0,tw:.5,cr:.6,ft:'n',L:LB,v:{x:-.18,y:-.17,z:-.46,f:-40,e:20}}),'out'],[.42,k([60,.48,.56],62,6,{d:0,tw:-.4,cr:.4,ft:'n',L:LB,trn:-360,v:{x:.18,y:-.17,z:-.50,f:34,e:20}}),'io'],[.86,'carry','io']],hit:[{t0:.06,t1:.40,all:1,dmg:2.6,kb:7,up:2,stun:.8,reach:1.15}],at:[[.06,()=>snd('whoosh-medium-hard',.5,1.2)],[.24,()=>snd('whoosh-medium-hard',.4,1.4)]],cancel:.56,plant:1},
 dash:charge(3.0,.36,{dmg:1.5,kb:8,up:1.6}),
 air:{air:1,d:.6,tp:[[0,'carry'],[.08,k([10,.30,.98],0,120,{d:180,tw:-.1,ln:-.1,ft:'tuck',L:LB,v:{x:.02,y:.0,z:-.46,f:0,e:110}}),'out'],[.17,k([2,.56,.40],0,24,{d:180,ln:.6,ft:'kick',L:LB,v:{x:0,y:-.22,z:-.56,f:0,e:40}}),'in'],[.36,k([2,.52,.38],0,18,{d:180,ln:.5,ft:'tuck',L:LB,v:{x:0,y:-.24,z:-.54,f:0,e:36}}),'out'],[.6,'carry','io']],hit:[{t0:.10,t1:.24,arc:28,dmg:1.9,kb:5,stun:.6,high:.8}],at:[[.08,()=>{fp.vy=Math.min(fp.vy,-4);}]],land:()=>WPN.ground(.6,.5),cancel:.30}});
/* the riot shield: long shoves that push a crowd */
add('shriot',{n:'Riot shield',need:{mplate:1,pscreen:1},worth:1100,dmg:1.9,rate:1.5,reach:1.55,weight:.6,draw:riot,hv:4,star:0,steel:0,powC:'#cfe6ff',pow:1,words:['Shove!','Thud!','Back!'],
 rig(g,near){const m=own1(new THREE.Mesh(bent(),winM()));g.add(m);return null;},
 shd:{st:.7},gp:()=>gp(1.42,{x:.0,y:-.132,z:-.48}),clang:p=>{snd('impact-medium-soft',.5,p?1.6:1.15);snd('foley-plastic-slide',.35,p?1.5:1.1);if(p)snd('mechanical-latch-heavy',.4,1.6);},
 sound:(kd,A,big)=>{if(kd==='hit'||kd==='ko'){snd('impact-medium-soft',.55,.95);snd('impact-deep-hard',.24,1.5);if(kd==='ko'||big)snd('impact-heavy-soft',.45,.95);return true;}},
 carry:carry(.74,.02),combo:[shove(.12,.20,.62,{hit:{kb:7.5,stun:.4,arc:38},step:.6,v1:{y:-.10}}),
  /* from below, under his chin */{tp:[[0,'carry'],[.13,K0({p:[16,.30,.34],f:4,e:70,ln:.30,cr:1.1,tw:-.3,ft:'fL',v:{x:.04,y:-.34,z:-.44,f:4,e:72}}),'out'],[.22,K0({p:[2,.52,.74],f:0,e:104,ln:-.02,cr:-.2,tw:.2,ft:'dR',v:{x:0,y:-.04,z:-.58,f:0,e:98}}),'in'],[.32,K0({p:[2,.48,.74],f:0,e:104,ln:-.04,cr:-.1,tw:.2,ft:'dR',v:{x:0,y:-.05,z:-.55,f:0,e:98}}),'io'],[.72,'carry','io']],hit:[{t0:.16,t1:.27,on:.18,arc:32,kb:4,up:4.2,dmg:1.3,stun:.7}],cancel:.44,step:.4}],
 heavy:{charge:.4,max:.9,d:1.0,hold:hold({y:-.18}),tp:[[0,'carry'],[.08,K0({p:[4,.46,.52],f:0,e:84,tw:.2,ln:.46,cr:.6,ft:'fR',v:{x:.01,y:-.13,z:-.52,f:0,e:86}}),'out'],[.46,K0({p:[1,.58,.56],f:0,e:86,tw:.4,ln:.42,cr:.4,ft:'dR',v:{x:0,y:-.10,z:-.62,f:0,e:88}}),'io'],[.60,K0({p:[1,.56,.56],f:0,e:86,tw:.4,ln:.34,cr:.4,ft:'dR',v:{x:0,y:-.10,z:-.60,f:0,e:88}}),'io'],[1.0,'carry','io']],move:[.04,.44,3.6],hit:[{t0:.05,t1:.50,arc:52,dmg:2.4,kb:12,up:1.4,stun:1.1}],at:[[.03,()=>snd('whoosh-medium-hard',.5,.85)]],cancel:.70,plant:0},
 dash:charge(3.6,.44,{dmg:1.3,kb:9.5,up:1.2,arc:44},{v:{y:-.12}})});
/* the tower: slow, and nothing gets past it */
add('shtower',{n:'Tower shield',need:{mplate:2,sframe:1},worth:1700,dmg:2.6,rate:1.0,reach:1.6,weight:.95,draw:tower,hv:7,brk:3,star:1,steel:1,powC:'#ffe9c0',pow:1.2,words:['CLANG!','Boom!','Wham!'],
 shd:{st:.4},gp:()=>gp(1.16,{x:.0,y:-.136,z:-.46},{p:0,cr:1.0,ft:'wide'}),clang:p=>{snd('impact-deep-hard',.45,p?1.2:.8);snd(p?'mz-anvil':'kn-impact-metal-heavy-001',p?.6:.38,p?.8:.75);snd('impact-heavy-soft',.3,1.1);},
 sound:(kd,A,big)=>{if(kd==='hit'||kd==='ko'){snd('impact-deep-hard',.5,.85);snd('kn-impact-metal-heavy-001',.36,.75);snd('impact-heavy-soft',.45,big?.8:1);return true;}},
 carry:carry(.62,.03),combo:[shove(.20,.31,.98,{hit:{kb:10,stun:.8,arc:34},step:.55,cancel:.58,v1:{y:-.16}}),
  /* its foot down on his toes */{tp:[[0,'carry'],[.24,K0({p:[8,.34,.86],f:0,e:80,ln:-.16,cr:-.2,tw:-.1,ft:'fR',v:{x:.02,y:.05,z:-.48,f:0,e:82}}),'out'],[.35,K0({p:[2,.50,.42],f:0,e:96,ln:.34,cr:.9,ft:'wide',v:{x:0,y:-.30,z:-.56,f:0,e:92}}),'in'],[.52,K0({p:[2,.48,.42],f:0,e:94,ln:.30,cr:.9,ft:'wide',v:{x:0,y:-.29,z:-.55,f:0,e:91}}),'io'],[1.05,'carry','io']],hit:[{t0:.28,t1:.40,on:.31,arc:26,kb:3,dmg:1.6,stun:1.2}],at:[[.35,()=>WPN.ground(.75,.7)]],cancel:.66,step:.3}],
 heavy:{charge:.55,max:1.2,d:1.25,hold:K0({p:[10,.30,1.02],f:0,e:88,ln:-.20,cr:-.3,ft:'wide',v:{x:.02,y:.08,z:-.46,f:0,e:88}}),tp:[[0,'carry'],[.10,K0({p:[3,.48,.40],f:0,e:92,ln:.36,cr:1.2,ft:'wide',v:{x:0,y:-.32,z:-.54,f:0,e:90}}),'in'],[.55,K0({p:[3,.46,.40],f:0,e:91,ln:.28,cr:1.1,ft:'wide',v:{x:0,y:-.31,z:-.54,f:0,e:90}}),'io'],[1.25,'carry','io']],hit:[{t0:.07,t1:.13,arc:40,dmg:2.6,kb:9,up:3,stun:1.4}],at:[[.10,A=>{const p=WPN.ground(.8,1);if(p)WPF.wave(p,2.2+1.8*A.ch,{A,dmg:2.4+2*A.ch,kb:7,up:4,stun:1.3,crater:1});snd('cinematic-slam-massive',.4,1.1);}]],cancel:.85,plant:1},
 dash:charge(2.6,.52,{dmg:1.8,kb:13,up:2.6,stun:1.2,arc:38},{v:{y:-.17}})});
/* the energy shield: light; the field opens for a guard and for every blow */
add('shenergy',{n:'Energy shield',need:{pcell:2,mchip:1},worth:2600,dmg:1.7,rate:2.4,reach:1.65,weight:.25,draw:frame,hv:3,star:0,steel:0,powC:'#a8f4ff',cutC:'#d8fbff',pow:1.05,words:['Bzzt!','Zap!','Voom!'],
 rig(g,near){const c=WPL.cur&&WPL.cur.L&&FCOL[WPL.cur.L.id]||'#3fd8ff',m=own1(new THREE.Mesh(disc(near),SHLD.field(c)));m.position.z=FZ;m.scale.setScalar(.285);/* by itself (the bag, the crafting list) it's open */g.add(m);g.userData.P.field=m;return null;},
 draws(c){const g=c.g&&(c.g.userData.near||c.g),A=c.A,kd=c.kind,want=!A||kd==='gdown'?0:kd==='heavy'?(A.t<.10?1:A.t<.50?1+1.15*Math.sin(PI*cl((A.t-.10)/.40,0,1)):0):kd==='charge'?.45+.25*(A.ch||0)+.05*S(c.t*50):1;
  const u=c.g.userData;u.fo=(u.fo||0)+(want-(u.fo||0))*Math.min(1,(c.dt||.016)*(want>.5?26:13));for(const n of[g,c.g.userData.fm]){const f=n&&n.userData.P&&n.userData.P.field;if(!f)continue;f.visible=u.fo>.03;const s=.285*u.fo*(kd==='guard'&&c.own?1+.10*GRD.kick:1);f.scale.set(s,s,s);if(c.own)f.material.uniforms.uH.value=GRD.kick;}},
 shd:{st:.6},gp:()=>gp(1.35,{y:-.155,z:-.47},{cr:.5}),clang:p=>{snd('wp-zap',.4,p?1.6:1.1);if(p)snd('wp-zap-big',.3,1.5);},
 sound:(kd,A,big)=>{if(kd==='whoosh'){snd('whoosh-fast-soft',.26,1.5);snd('wp-zap',.12,.8);return true;}if(kd==='charge'){snd('wp-zap-long',.22,.9);return true;}if(kd==='hit'||kd==='ko'){snd(big?'wp-zap-big':'wp-zap',.42,1.1);snd('impact-light-soft',.4,1);return true;}},
 carry:carry(.84),combo:[shove(.06,.12,.40,{hit:{kb:5,stun:.4},cancel:.23}),shove(.07,.13,.42,{hit:{kb:5,dmg:1.1,stun:.4},cancel:.24,v0:{x:-.06,f:-10}}),shove(.10,.17,.58,{hit:{kb:9,up:2.4,dmg:1.6,stun:.8},step:.6})],
 heavy:{charge:.4,max:1.0,d:.90,hold:hold(),tp:[[0,'carry'],[.10,K0({p:[1,.54,.60],f:0,e:88,tw:.2,ln:.12,cr:.5,ft:'wide',v:{x:0,y:-.12,z:-.56,f:0,e:88}}),'in'],[.46,K0({p:[1,.52,.60],f:0,e:88,tw:.2,ln:.06,cr:.4,ft:'wide',v:{x:0,y:-.12,z:-.54,f:0,e:88}}),'io'],[.90,'carry','io']],hit:[{t0:.10,t1:.24,all:1,dmg:3.0,kb:11,up:2.4,stun:1.4,reach:1.6}],at:[[.10,A=>{snd('wp-zap-big',.42,.8);snd('transform-stretch',.3,1.2);const p=WPN.chest(V());WPN.bits('streak',p,14,{c:'#d8fbff',spd:8,size:.18});}]],cancel:.58,plant:1},
 dash:charge(3.4,.34,{dmg:1.4,kb:8,up:1.8})});
/* ================= looks ================= */
SHLD.looks=()=>{const A=WPL.add;
 A('shround','bronze','Spartan',{map:{metal:null,wood:P('enamel','#8e1518',.12,.2)},more(K,near,part){if(part!=='body')return;for(const s of[1,-1]){const L=[];for(let i=0;i<=6;i++){const u=i/6,x=s*.170*u,y=.200-.335*u;L.push([x,y,rz(x,y)+.011]);}K.tube(L,[.0175,.0045],near?8:4,WPL.P.BRZ,{n:near?14:4,ref:[1,0,0]});}}});
 A('shround','toy','Bottle cap',{map:{wood:P('paint','#ff5a4a',0,.2)},more(K,near,part){if(part!=='body')return;K.at(0,0,rz(RR,0),()=>{for(let i=0;i<(near?22:10);i++)K.at(0,0,0,()=>K.at(RR+.010,0,-.004,()=>K.ball(.0165,P('paint','#ffffff'),{seg:near?9:4,lat:near?6:3})),0,0,i/(near?22:10)*2*PI);});K.at(0,0,rz(0,0)+.088,()=>WPL.fx.star(K,.040,P('paint','#ffd23c'),.006));}});
 A('shriot','neon','Neon',{more(K,near,part){if(part!=='body')return;for(const[d,m]of[[.013,WPL.P.CY],[-.012,WPL.P.PK]]){const q=(x,y)=>[x,y,Rz(x,y)+.014],a=WX+.0+d,b0=WY0-d,b1=WY1+d;K.tube([q(-a,b0),q(0,b0),q(a,b0),q(a,(b0+b1)/2),q(a,b1),q(0,b1),q(-a,b1),q(-a,(b0+b1)/2)],.0034,near?6:4,m,{loop:1,n:near?48:16,ink:0});}}});
 A('shriot','ink','Newsreel',{more(K,near,part){if(part!=='body'||!near)return;for(let i=0;i<9;i++)for(const s of[1,-1])K.at(s*.146,-.24+i*.055,Rz(.146)+.010,()=>K.box(.014,.022,.003,WPL.P.INK,{ch:.002,ink:0}));}});
 A('shtower','crystal','Crystal wall',{more(K,near,part){if(part!=='body')return;const F=WPL.fx;for(const s of[1,-1]){F.gems(K,near,[s*.150,.300,.045],[s*.6,1,.15],.022,.105,s>0?WPL.P.IC:WPL.P.VI,5);F.gems(K,near,[s*.150,-.310,.055],[s*.9,-.5,.35],.018,.080,s>0?WPL.P.VI:WPL.P.IC,4);}}});
 A('shtower','wax','Church door',{more(K,near,part){if(part!=='body')return;for(const s of[1,-1]){K.at(s*.105,TY1+.004,.052,()=>K.lathe([[.017,-.01],[.016,.045]],near?12:5,WPL.P.WAX,{}));WPL.fx.flame(K,near,[s*.105,TY1+.050,.052],.045);}}});
 A('shenergy','neon','Pink static',{});A('shenergy','bronze','Sun disc',{});A('shenergy','crystal','Prism',{});};
}
