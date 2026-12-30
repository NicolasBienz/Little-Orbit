/* ---------- the third-person camera in the water ---------- the user's wish (29 Dec): it goes under with him instead of staying stuck over the surface. First person asks none of this.
   SWC.put(cp,eye,U,dt) (updateCamera, 05, before its rays): cp = where the camera wants to be, moved to where it may be. true: done, false: no water here, the old rule (over the ground and the surface) holds.
   There are two places and never one between them: over the surface (at least UP over it) or under it (at least DN below). SWC.k 0..1 = over..under, eased along. Under: as soon as his head is (hE), or when he swims at the top and you look up
   (the camera, 3.4 m behind him, sinks by itself then). Over: his head is out and the camera wants to be over the surface.
   Kept from the bed, the banks and a pool's walls (groundH along the line from his head): first higher, then nearer (SWC.L, in quickly and out gently). When the surface presses it down it goes further back instead, so he never fills the picture.
   SWC.ray (with 05's other rays): bridges and jetties, and what stands in the water (the grids of 13zy-stand-on). SWC.end: after the rays had their say, out of the band round the surface once more.
   SWC.un(head): is the eye under? In third person the camera counts (weather, muffled sound, the class `under`), in first his head; the haze, the light and the line of the water go by the camera anyway (LKU, ATL, WATL). His breath goes by his head (oxUnder).
   Test: tools/items/swimcam.js */
var SWC={UP:.35,DN:.32,k:0,to:0,T:.4,H:false,L:null,px:0,act:false,t:-9,hE:0,S:0,over:false,out:9,dt:.02,c:null,sl:false,hl:null,E:0,lp:0};
{
const V=new V3(),D=new V3(),A=new V3(),B=new V3(),N=9,sm=k=>k*k*(3-2*k),g=new Float64Array(N+1),q=new Float64Array(N+1);
/* the ground, and what isn't: in the mine the rock is 05's rays' business, over a jetty's deck its underside is the ray's */
const ground=(d,h)=>{if(MW.on&&MW.inT)return-1e4;let y;if(BERG.f){/* the iceberg is ground for who is over it, the bed counts for who is under it: here that's the camera, not his feet (13c2) */const y0=fp.y;fp.y=h-.9;try{y=groundH(d);}finally{fp.y=y0;}}else y=groundH(d);if(y>h+.1){const b=bridgeAt(d);if(b!=null&&b===y)y=ATL.on?-atlDepth(d):-bedDepth(waterDist(d),d);}return y;};
const surf=(d,s)=>MW.on&&MW.inT?s:poolTop(d)??s;
/* the underside of the iceberg over a place, if he's below it: metres over the ball; 9: no ice */const iceUnder=(p,E)=>{const q=bergXZ(p),t=q&&q.r<12&&BERG.P?bergTopH(q,BERG.P.up):null;return t&&E-R<(t[0]+t[1])/2?t[1]:9;};
const air=()=>{/* out of the water near a bank: back to its place on land no quicker than in the water */if(SWC.act)SWC.out=SWC.L!=null&&fp.camL!=null?fp.camL:9;SWC.act=false;SWC.k=SWC.to=0;SWC.H=false;SWC.L=null;SWC.c=null;SWC.px=0;SWC.over=false;return false;};
SWC.un=head=>fp&&fp.tp&&fp.emote==null&&!fp.inRocket?ATL.on?ATL.under:LKU.on&&camera.position.length()<R+(SWC.act?SWC.S:oxSurf(fp.p))/* not SEA.v: it is 0 for half of every frame (13m atlTick) */:head;
SWC.put=(cp,eye,U,dt)=>{SWC.dt=dt;
 const S=oxSurf(fp.p),E=eye.length(),hE=E-R-S,now=clock.elapsedTime,fresh=now-SWC.t>.25||now<SWC.t;SWC.t=now;
 if(S<-1e3||fp.inRocket||CAR.on||S-(fp.y||0)<.02&&SWC.k<=0&&!SWC.sl)return air();
 const wet=(fp.swim||!!ATL.ride||SWC.to&&!SWC.sl&&fp.y-S<-.5&&cp.length()-R-S<.1/* he shoots out up to his belt while you look up: no up and down of the camera for that */)&&!fp.board;SWC.H=hE<(SWC.H?.02:-.08);if(!wet&&!SWC.H&&(fresh||SWC.k<=0&&!SWC.sl))return air();
 if(!SWC.act&&!fresh){SWC.hl=camera.position.length()-R-S;SWC.E=E;if(SWC.hl<0)SWC.k=SWC.to=1;/* in Atlantis it may be under already while he is still in the air */}
 SWC.act=true;SWC.S=S;SWC.hE=hE;
 /* the way there: up along him, and away from him */const hC=cp.length()-R-S;D.copy(cp).sub(eye);const len=D.length();D.addScaledVector(U,-D.dot(U));let l=D.length();if(l<.05){D.copy(fp.f).addScaledVector(U,-fp.f.dot(U)).multiplyScalar(fp.front?1:-1);l=.05;}D.normalize();
 /* over or under? */
 const down=fp.swim&&fp.vy<-.3&&hE<.17;let to=SWC.H||down?1:wet?+(hC<(SWC.to?.10:-.10)):0;
 if(to&&!SWC.H&&!down&&!SWC.to){/* no room to look at him from below: it stays over the water */V.copy(eye).addScaledVector(D,1.3);const n=V.length();V.divideScalar(n);if(ground(V,S)-S>-.95)to=0;}
 const hiT=Math.max(hC,SWC.UP),loT=Math.min(hC,-SWC.DN);
 if(to!==SWC.to){SWC.to=to;SWC.T=Math.max(.36,(hiT-loT)*1.5/6.8);SWC.x=!fresh;}
 SWC.k=fresh?to:to>SWC.k?Math.min(to,SWC.k+dt/SWC.T):Math.max(to,SWC.k-dt/SWC.T);if(!to&&SWC.k<=0&&!wet&&!SWC.H&&!SWC.sl)return air();
 const e=sm(SWC.k),cap=e>=1?-SWC.DN:e<=0?1e9:hiT+(-SWC.DN-hiT)*e;let h=hiT+(loT-hiT)*e;
 /* under the ice it goes deeper than he is, eased along: he swims right under it, and level with him there is only ice */{let c=9;if(BERG.f&&hE<-.3)for(let i=0;i<=8;i++){V.copy(eye);if(i)V.addScaledVector(A.copy(D).applyAxisAngle(U,i>4?(i&1?-.5:.5):0),l*(i>4?i<7?.4:1:i/4));c=Math.min(c,iceUnder(V,E));}
  const t=c<9?c-S-.7:hE+1.2;if(fresh||SWC.c==null)SWC.c=c<9?t:9;else if(SWC.c>8&&c<9)SWC.c=Math.max(t,Math.min(9,h));SWC.c=SWC.c>8?9:SWC.c<t?Math.min(t,SWC.c+3*dt):Math.max(t,SWC.c-3.5*dt);if(c>=9&&SWC.c<9&&(SWC.c>=h||hE>-.3)){SWC.c=9;SWC.sl=true;}h=Math.min(h,SWC.c);}
 /* pressed flat by the surface, it goes further back instead of into him */if(fp.emote==null){const want=Math.min(2.5,len),v=h-hE;l=Math.max(l,Math.sqrt(Math.max(0,want*want-v*v)));}
 /* the ground on the way out: higher over a bump ... */
 for(let i=1;i<=N;i++){V.copy(eye).addScaledVector(D,l*i/N).normalize();q[i]=surf(V,S)-S;g[i]=ground(V,S+Math.min(h,0))-S;h=Math.max(h,Math.min(cap,hE+(g[i]+.32-hE)*N/i));}
 h+=Math.max(0,g[N]+.35-h,q[N]+SWC.UP-h)*(1-e);h-=Math.max(0,h-q[N]+SWC.DN)*Math.max(0,e*4-3);
 /* ... and nearer where that would take it out of the water */
 const at=s=>Math.min(hE+(h-hE)*s,Math.max(cap,-.6));let lim=1;for(let i=1;i<=N;i++){const m=at(i/N)-g[i]-.2;if(m<0){/* where exactly: a pool's wall is a step */let a=(i-1)/N,b=i/N;for(let n=0;n<5;n++){const c=(a+b)/2;V.copy(eye).addScaledVector(D,l*c).normalize();if(at(c)-ground(V,S+Math.min(h,0))+S-.2<0)b=c;else a=c;}lim=a;break;}}
 if(!fresh&&Math.abs(E-SWC.E)>.6){SWC.sl=true;SWC.E=E;SWC.lp=.8;}SWC.lp-=dt;/* the ice pushed him up on top: the camera follows, it doesn't leap */
 let far=lim<1?Math.max(.12,l*lim-.24):l;
 /* a bank a little to the side, where it will be when you turn: nearer already */if(e>=1)for(const w of[-.42,-.2,.2,.42]){A.copy(D).applyAxisAngle(U,w);for(let i=1;i<=6;i++){V.copy(eye).addScaledVector(A,l*i/6).normalize();if(at(i/6)-ground(V,S+Math.min(h,0))+S-.1<0){let a=(i-1)/6,b=i/6;for(let n=0;n<4;n++){const c=(a+b)/2;V.copy(eye).addScaledVector(A,l*c).normalize();if(at(c)-ground(V,S+Math.min(h,0))+S-.1<0)b=c;else a=c;}far=Math.min(far,l*a-.1+Math.abs(w)*2.2);break;}}}far=Math.max(.12,far);SWC.L=fresh||SWC.L==null?far:SWC.L>far?Math.max(far,SWC.L-(e<1?5:7)*dt):Math.min(far,SWC.L+Math.min(6*dt,Math.max(.2,far-SWC.L)*Math.min(1,dt*5)));let f=Math.min(1,SWC.L/l);
 for(let n=0;;n++){h=at(f);V.copy(eye).addScaledVector(D,l*f).normalize();const y=ground(V,S+Math.min(h,0))-S+.14;if(e<1||SWC.sl){/* on its way: over the bank first, then down */const m=(SWC.L>far?4.5:6)*dt+Math.min(.4,Math.abs(E-SWC.E));if((e>0||SWC.sl)&&!fresh&&SWC.hl!=null){const w=Math.max(SWC.hl-m,Math.min(SWC.hl+m,h));SWC.sl=e>0&&e<1||w!==h;h=w;}else SWC.sl=false;if(h<y){h=y;SWC.sl=e>0;}break;}if(h>=y)break;if(y-h<.2||n>7){h=Math.max(h,Math.min(y,Math.max(cap,-.3)));break;}f*=.88;}SWC.L=Math.min(SWC.L,l*f);SWC.hl=h;SWC.E=E;
 cp.copy(V).multiplyScalar(R+S+h);if(SWC.lp>0&&fp.camL!=null)fp.camL=Math.max(fp.camL,cp.distanceTo(eye));return true;};
/* from his head to the camera: a bridge's planks and posts, what stands on the bottom of a pool or a lake */
let list=[],lt=-9;const hit=[];
SWC.ray=(eye,dir,len)=>{if(!SWC.act&&SWC.out<len){SWC.out+=6*Math.min(.05,SWC.dt);return Math.min(len,SWC.out);}if(!SWC.act)return len;frnTick();const now=clock.elapsedTime;let best=len;
 if(now-lt>.3||now<lt){lt=now;list=[];for(const it of bridgeItems()){if(A.set(...it.p).distanceTo(fp.p)*R>(BR[it.type][0]||4)*.5+6)continue;for(const k in state.items)if(state.items[k]===it){const o=objs.items.get(k);if(o)list.push(o);break;}}}
 for(const o of list){hit.length=0;tpRay.set(eye,dir);tpRay.far=best;tpRay.intersectObject(o,true,hit);if(hit[0])best=Math.min(best,hit[0].distance-.25);hit.length=0;A.copy(eye).addScaledVector(dir,len);tpRay.set(A,B.copy(dir).negate());tpRay.far=len;tpRay.intersectObject(o,true,hit);for(const x of hit)if(x.object.visible)best=Math.min(best,len-x.distance-.25);}
 A.copy(eye).addScaledVector(dir,len*.5);const al=A.length();frnNear(V.copy(A).normalize(),Math.max(fp.y,al-R),(o,it)=>{const G=o.userData.frn;if(!G)return;const M=o.matrixWorld;_swI.copy(M).invert();for(let s=.3;s<best;s+=.12){B.copy(eye).addScaledVector(dir,s).applyMatrix4(_swI);if(B.y<0||B.y>G.top)continue;const a=Math.floor((B.x+G.r)/G.C),b=Math.floor((B.z+G.r)/G.C);if(a<0||b<0||a>=G.n||b>=G.n)continue;const n=b*G.n+a,u=Math.min(63,Math.floor(B.y/G.S));if(u<32?G.lo[n]>>>u&1:G.hi[n]>>>u-32&1){best=Math.max(.3,s-.25);break;}}});
 /* the ice, a wall of the city: also a little to the side, where the camera will be when you turn, so it's nearer in time */
 if(ATL.on||BERG.f){A.copy(eye).normalize();for(const w of[-.45,-.22,.22,.45]){B.copy(dir).applyAxisAngle(A,w);const b=B.clone();let n=len;if(BERG.f)n=Math.min(n,SWC.ice(eye,b,len));if(ATL.on)n=Math.min(n,atlRay(eye,b,len));if(n<len)best=Math.min(best,n+Math.abs(w)*2.2);A.copy(eye).normalize();}}
 return Math.max(.3,best);};
/* 05's own way in is at once; in the water it may take a moment */
SWC.in=nl=>SWC.act?Math.max(nl,fp.camL-7*SWC.dt):nl;
/* bergRay (13c2), but his own head may be a hand deep in the ice: what the line starts in doesn't count */
SWC.ice=(o,dir,len)=>{if(!SWC.act)return bergRay(o,dir,len);if(!BERG.G||!bergStill())return len;const q0=bergXZ(o);if(!q0||q0.r>20)return len;let was=true;for(let s=.05;s<=len;s+=.18){const p=A.copy(o).addScaledVector(dir,s),l=p.length(),q=bergXZ(p),h=q&&bergTopH(q,BERG.P.up),x=!!h&&l-R<h[0]+.12&&l-R>h[1];if(x&&!was&&s>1.1)return Math.max(.3,s-.3);was=x;}return len;};
const _swI=new THREE.Matrix4(),V4_=new THREE.Vector4();
/* the rays may have drawn it up or down the line, right to the surface */
SWC.end=(cp,dt)=>{if(!SWC.act)return;let d=0;const n=cp.length(),h=n-R-SWC.S;if(SWC.k>=1&&!SWC.sl)d=Math.min(0,-.2-h);else if(SWC.k<=0)d=Math.max(0,.2-h);SWC.px+=(d-SWC.px)*Math.min(1,dt*12);if(Math.abs(SWC.px)>.002)cp.setLength(n+SWC.px);
 /* down through the surface with the camera: the air that goes with it, past the lens */const u=n+SWC.px-R-SWC.S<0;if(u!==SWC.over){SWC.over=u;if(SWC.x&&u){V.copy(cp).addScaledVector(A.copy(tpEye).sub(cp).normalize(),.9);oxBub(V,{n:16,sp:.42,s:.02,j:.5,at:.18});if(!ATL.on)try{sample('pop-large-in',{g:.28,rate:.75});}catch(e){}}}};
/* where it looks: past his shoulder as on land, but he stays in the picture when there's no room to go down far enough behind him */
SWC.look=(cp,to,eye,U)=>{if(!SWC.act||fp.front||GUN.sh>.01)return to;A.copy(to).sub(cp).normalize();B.copy(eye).addScaledVector(U,-.35).sub(cp).normalize();const a=Math.acos(Math.max(-1,Math.min(1,A.dot(B)))),m=camera.fov*Math.PI/360*.45;if(a>m)to.copy(cp).add(B.lerp(A,m/a).normalize());return to;};
/* ---- weed and corals (13m4, 13zx-lakes) ---- what stands between the lens and him, or right before the lens, thins out into dots: SWC.eyeU = his middle, w how much. Per dot of the picture, nothing to work out here */
SWC.eyeU={value:new THREE.Vector4(0,0,0,0)};
{const f0=atlFloraMat,see=m=>{const c0=m.onBeforeCompile;m.onBeforeCompile=sh=>{c0(sh);sh.uniforms.uSwE=SWC.eyeU;sh.vertexShader='varying vec3 vSwP;\n'+sh.vertexShader.replace('#include <project_vertex>','vSwP=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  sh.fragmentShader='uniform vec4 uSwE;varying vec3 vSwP;\n'+sh.fragmentShader.replace('void main() {',`void main() {
   if(uSwE.w>.01){vec3 a=uSwE.xyz-cameraPosition,p=vSwP-cameraPosition;float t=dot(p,a)/max(dot(a,a),.01),r=mix(.22,.80,clamp(t,0.,1.)),d=length(p-a*t),k=max((1.-smoothstep(r*.55,r,d))*(1.-smoothstep(.72,.90,t))*step(0.,t),1.-smoothstep(.45,1.1,length(p)))*uSwE.w*.93;
    if(k>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}`);};m.customProgramCacheKey=()=>'atlflora3';};
 atlFloraMat=function(){const n=!ATLF.mat,m=f0();if(n)see(m);return m;};if(ATLF.mat)see(ATLF.mat);}
{const u0=updateCamera,E=SWC.eyeU.value;updateCamera=function(dt){u0(dt);const on=!!fp&&fp.tp&&!fp.inRocket&&!flight&&fp.y<-.6;E.w+=((on?1:0)-E.w)*Math.min(1,dt*6);if(on)E.set(tpEye.x,tpEye.y,tpEye.z,E.w).addScaledVector(V4_.set(fp.p.x,fp.p.y,fp.p.z,0),-.5);};}
}
