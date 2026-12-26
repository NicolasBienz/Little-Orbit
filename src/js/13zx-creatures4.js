/* ---------- things the player's own creatures do ----------
   The monkey (12n), the alien helper (08, 12r), the marmot (12q4) and Little (12s) are the player's own models: nothing here touches their shape or
   colours. This file only gives them more to do. Each has a list of acts (`ACTS`-style functions of seconds into the act) and one runner:
   - `PLAY.run(S,dt,stop)` moves an act on: S.id which, S.t seconds in, S.dur how long, S.k 0..1 how much of it shows (eases in and out, out fast when `stop`)
   - `PLAY.go(S,id,dur)` starts one. Everything is worked out from S.t and scaled by S.k, so an act can be cut off anywhere without a jump
   - `PLAY.built` counts what you put down (from commit), `PLAY.music(p)` = a jukebox playing near p, `PLAY.night(p)` = dark there
   - `PLAY.zz(id,point,up,dt)` lets little z's drift up from someone asleep (call it every frame he sleeps)
   Alien `ALA`: his own pose is worked out as always, then the act's (head turn, where each arm points, body moved and turned about his middle) is mixed
   in; four uniforms do ears, tail, tail curled round him and eyelids (`uLid`: skin drawn over the eyes from the top; he blinks now). Marmot `MMA`: the
   same with his parts. Monkey (13zx4): `MKA`. No skeleton: `mkAct` in his vertex shader comes after his own walk and turns his legs, hips, chest and head about the same
   joints. In JS a pose is plain numbers (`mkZero`): hips moved and turned, chest, head, shoulders, and where each foot stands (`l`/`r`: x,y,z,pitch from
   where it rests); `mkSolve` bends hips and knees to reach it, so feet stay put while he moves above them. His hands never leave his pockets (they
   aren't modelled). Try one: `MKA.go('dance',8)` */
var PLAY={built:0,n:-1,at:0};
PLAY.sm=(a,b,x)=>{const t=x<=a?0:x>=b?1:(x-a)/(b-a);return t*t*(3-2*t);};
PLAY.up=(a,b,c,d,x)=>PLAY.sm(a,b,x)*(1-PLAY.sm(c,d,x));
PLAY.run=(S,dt,stop)=>{if(!S.id)return 0;S.t+=dt;const out=stop||S.out||S.t>=S.dur;if(out)S.out=1;S.k+=out?-dt*(stop?7:3.2):dt*3.6;if(S.k>1)S.k=1;if(S.k<=0){S.k=0;S.id=null;S.out=0;return 0;}return S.k*S.k*(3-2*S.k);};
PLAY.go=(S,id,dur)=>{S.id=id;S.t=0;S.dur=dur;S.out=0;S.n=(S.n||0)+1;if(!S.k)S.k=.001;return true;};
PLAY.night=p=>sunDir.dot(p)<-.12;
PLAY.music=p=>{const J=typeof JB!=='undefined'&&JB.play;if(!J||!J.rec)return false;const o=objs.items.get(Object.keys(state.items).find(k=>state.items[k]===J.rec));return !!o&&o.getWorldPosition(PLAY.v).distanceTo(p)<16;};
PLAY.v=new V3();
{const c0=commit;commit=function(){const r=c0.apply(this,arguments);try{if(state){let n=0;for(const k of['items','walls','floors'])if(state[k])n+=Object.keys(state[k]).length;if(PLAY.st===state&&n>PLAY.n){PLAY.built++;PLAY.at=performance.now();}PLAY.n=n;PLAY.st=state;}}catch(e){}return r;};}

/* ---- Cool Ass Monkey ---- */
var MKA={S:{id:null,t:0,k:0},P:null,U:{uMk:{value:0},uMp:{value:new V3()},uMr:{value:new V3()},uMc:{value:new V3()},uMh:{value:new V3()},uMs:{value:new V3()},uMl:{value:[new THREE.Vector4(),new THREE.Vector4()]}},wait:6,near:false,cd:0,built:0,spin:0,hop:0};
MKA.go=(id,d)=>PLAY.go(MKA.S,id,d);
const MKA_GLSL=`uniform float uMk;uniform vec3 uMp,uMr,uMc,uMh,uMs;uniform vec4 uMl[2];
/* one leg: q = hip swing, knee, foot, sideways */
void mkLegA(inout vec3 p,inout vec3 n,vec4 q,vec3 w,float s){mkRX(p,n,vec3(0.,.06,-.03),q.z*w.z);mkRX(p,n,vec3(0.,.21,0.),q.y*w.y);mkRX(p,n,vec3(0.,.41,0.),-q.x*w.x);mkRZ(p,n,vec3(s*.055,.41,0.),q.w*w.x);}
void mkAct(vec3 o,inout vec3 p,inout vec3 n){if(uMk<.001)return;float y=o.y;vec3 w=vec3(smoothstep(.46,.30,y),smoothstep(.27,.15,y),smoothstep(.075,.035,y));
  float wl=smoothstep(-.03,.03,y<.5?o.x:0.),sh=smoothstep(.46,.72,y),hd=smoothstep(.77,.85,y),ab=smoothstep(.40,.60,y);
  vec3 pl=p,nl=n,pr=p,nr=n;mkLegA(pl,nl,uMl[0],w,1.);mkLegA(pr,nr,uMl[1],w,-1.);p=mix(pr,pl,wl);n=normalize(mix(nr,nl,wl));
  vec3 N=vec3(0.,.79,-.01);mkRZ(p,n,N,uMh.z*hd);mkRX(p,n,N,uMh.x*hd);mkRY(p,n,N,uMh.y*hd);
  /* shoulders: up towards his ears, each its own */
  float so=smoothstep(.60,.72,y)*smoothstep(.82,.76,y)*smoothstep(.05,.11,abs(o.x));p.y+=so*(o.x>0.?uMs.x:uMs.y);
  p.z*=1.+uMs.z*smoothstep(.45,.6,y)*smoothstep(.8,.7,y);
  vec3 C=vec3(0.,.50,0.);mkRZ(p,n,C,uMc.z*ab);mkRX(p,n,C,uMc.x*ab);mkRY(p,n,C,uMc.y*sh);
  vec3 H=vec3(0.,.41,0.);mkRZ(p,n,H,uMr.z);mkRX(p,n,H,uMr.x);mkRY(p,n,H,uMr.y);p+=uMp;}`;
MKA.patch=()=>{const m=MONKEY.m.material,b0=m.userData.b0||(m.userData.b0=m.onBeforeCompile);m.onBeforeCompile=sh=>{b0(sh);Object.assign(sh.uniforms,MKA.U);sh.vertexShader=sh.vertexShader.replace('uniform float uPh,uAmp,uLook,uT;','uniform float uPh,uAmp,uLook,uT;/*A*/').replace('vec3 mkP=position;mkDeform(mkP,objectNormal);','vec3 mkP=position;mkDeform(mkP,objectNormal);mkAct(position,mkP,objectNormal);').replace('void main() {',MKA_GLSL+'\nvoid main() {');};
  m.customProgramCacheKey=()=>'monkeywalk2-acts';m.needsUpdate=true;MKA.done=m;};
/* a pose with nothing in it */
function mkZero(P){P=P||{p:[0,0,0],r:[0,0,0],c:[0,0,0],h:[0,0,0],s:[0,0,0],l:[0,0,0,0],q:[0,0,0,0]};for(const k in P)P[k].fill(0);return P;}
MKA.P=mkZero();MKA.q=new THREE.Quaternion();MKA.e=new THREE.Euler();MKA.v=new V3();
/* the hips and knees that put each ankle where the pose says (his thigh .20, shin .15), scaled by k */
function mkSolve(P,k){const U=MKA.U,A=.20,B=.15;U.uMk.value=k;if(k<=0)return;U.uMp.value.fromArray(P.p).multiplyScalar(k);U.uMr.value.fromArray(P.r).multiplyScalar(k);U.uMc.value.fromArray(P.c).multiplyScalar(k);U.uMh.value.fromArray(P.h).multiplyScalar(k);U.uMs.value.fromArray(P.s).multiplyScalar(k);
  const r=U.uMr.value,o=U.uMp.value;MKA.q.setFromEuler(MKA.e.set(r.x,r.y,r.z,'YXZ')).invert();
  for(let i=0;i<2;i++){const f=i?P.q:P.l,s=i?-1:1,v=MKA.v.set(s*.055+f[0]*k-o.x,.06+f[1]*k-o.y-.41,f[2]*k-o.z).applyQuaternion(MKA.q);v.x-=s*.055;
    const side=Math.atan2(v.x,-v.y),dy=Math.hypot(v.x,v.y)*(v.y>0?-1:1),L=Math.min(.3498,Math.max(.09,Math.hypot(dy,v.z))),fw=Math.atan2(v.z,dy),ca=(A*A+L*L-B*B)/(2*A*L),cb=(A*A+B*B-L*L)/(2*A*B),a=fw+Math.acos(Math.min(1,Math.max(-1,ca))),b=Math.PI-Math.acos(Math.min(1,Math.max(-1,cb)));
    U.uMl.value[i].set(a,b,a-b-r.x+f[3]*k,side);}}
/* what he can do: f(P pose, t seconds in, S) */
MKA.A={
  /* 'sup: chin up, twice, the second one smaller */
  nod(P,t){const {up,sm}=PLAY,a=up(.15,.38,.5,.85,t)+.55*up(1.0,1.18,1.25,1.55,t);P.h[0]=-.58*a+.14*up(.02,.14,.15,.3,t);P.h[2]=.16*sm(.1,.5,t)*(1-sm(1.5,1.9,t));P.c[0]=-.20*a;P.s[0]=P.s[1]=.02*a;P.r[2]=.05*sm(0,.4,t);P.p[0]=.018*sm(0,.4,t);},
  /* no idea, man */
  shrug(P,t){const a=PLAY.up(.1,.35,.9,1.4,t);P.s[0]=P.s[1]=.065*a;P.h[2]=-.38*a;P.h[0]=.06*a;P.c[0]=-.06*a;P.p[1]=-.012*a;},
  /* the soles: weight on one leg, the other foot rubs up and down the calf */
  scratch(P,t){const {up}=PLAY,a=up(.1,.6,2.9,3.4,t),w=Math.sin(t*15)*up(.6,.8,2.7,2.9,t);P.p[0]=.045*a;P.r[2]=-.05*a;P.c[2]=.10*a;P.q[0]=.115*a;P.q[1]=(.105+.035*w)*a;P.q[2]=-.045*a;P.q[3]=.55*a;P.h[0]=.28*a;P.h[1]=-.25*a;P.h[2]=.12*a+.03*w;P.l[1]=0;P.p[1]=-.012*a+.004*w;},
  /* an itch between the shoulder blades: he wriggles inside his own fur */
  itch(P,t){const {up}=PLAY,a=up(.05,.4,2.1,2.6,t),w=Math.sin(t*17),v=Math.sin(t*8.5);P.c[1]=.20*w*a;P.c[2]=.09*v*a;P.c[0]=-.12*a;P.s[0]=.03*Math.max(0,w)*a;P.s[1]=.03*Math.max(0,-w)*a;P.r[1]=-.10*w*a;P.h[0]=-.18*a;P.h[2]=-.15*v*a;P.p[1]=(-.02-.01*Math.abs(w))*a;P.h[1]=-.12*w*a;},
  /* up on his toes, back arched, a shiver, and down */
  stretch(P,t){const {up}=PLAY,c=up(0,.45,.5,.95,t),a=up(.7,1.3,2.3,2.8,t),w=Math.sin(t*34)*up(1.3,1.5,2.1,2.3,t);P.p[1]=-.035*c+.030*a;P.l[1]=P.q[1]=.030*a;P.l[3]=P.q[3]=.42*a;P.c[0]=.22*c-.30*a;P.h[0]=.2*c-.34*a;P.s[0]=P.s[1]=.03*a+.004*w;P.r[0]=.08*c-.05*a;P.p[2]=.02*a;P.c[1]=.02*w;P.s[2]=.06*a;},
  /* the sky, for a good while */
  sky(P,t,S){const {up}=PLAY,a=up(.1,1,S.dur-.9,S.dur-.1,t);P.h[0]=-.52*a;P.h[1]=.35*Math.sin(t*.55)*a;P.h[2]=.07*Math.sin(t*.8)*a;P.c[0]=-.17*a;P.r[0]=-.04*a;P.p[0]=.02*Math.sin(t*.7)*a;P.r[2]=.045*Math.sin(t*.7)*a;P.p[2]=.012*a;},
  /* tapping a foot, waiting */
  tap(P,t,S){const {up}=PLAY,a=up(.1,.4,S.dur-.4,S.dur,t),b=Math.max(0,Math.sin(t*13))*up(0,.5,S.dur-.5,S.dur,t);P.p[0]=-.03*a;P.r[2]=.07*a;P.c[2]=-.08*a;P.l[0]=.015*a;P.l[2]=.03*a;P.l[3]=-.40*b;P.h[1]=.4*Math.sin(t*1.1)*a;P.h[2]=-.1*a;},
  /* what was that?! a crouch that goes off like a spring */
  startle(P,t,S){const {up,sm}=PLAY,j=up(.10,.12,.44,.46,t),u=Math.max(0,Math.min(1,(t-.12)/.32)),y=.30*4*u*(1-u)*j,c=up(0,.09,.10,.16,t)+.9*up(.42,.5,.55,.95,t),w=Math.sin(t*40)*up(.5,.55,.8,1.2,t);
    P.p[1]=-.07*c+y;for(const f of[P.l,P.q]){f[1]=y*.96+.05*j*Math.sin(u*Math.PI);f[3]=.5*j;}P.l[0]=.05*j;P.q[0]=-.05*j;P.s[0]=P.s[1]=.05*sm(.05,.15,t)*(1-sm(.8,1.3,t));P.h[0]=-.12*sm(.1,.2,t)*(1-sm(.9,1.4,t));P.c[0]=.12*c-.10*j;P.h[1]=.03*w+.55*up(.75,.9,1.05,1.2,t)-.55*up(1.25,1.4,1.55,1.75,t);},
  /* over something in his way: gathers himself, knees up, lands soft (his place on the ground is moved in monkeyUpdate) */
  hop(P,t,S){const {up}=PLAY,u=S.u||0,j=u>0&&u<1?1:0,y=(S.h||.5)*4*u*(1-u)*j,c=up(0,.16,.18,.24,t)+up(.66,.74,.78,1.0,t);P.p[1]=-.09*c+y;const k=Math.sin(u*Math.PI)*j;P.l[1]=y+.15*k;P.q[1]=y+.11*k;P.l[2]=.09*k;P.q[2]=-.02*k;P.l[3]=P.q[3]=-.25*k;P.c[0]=.20*c+.12*k;P.r[0]=.16*c;P.h[0]=-.15*c+.1*k;P.s[0]=P.s[1]=.02*k;},
  /* sat down: he folds, lands on his seat, legs out in front with the knees up, and looks about. At night his head goes down */
  sit(P,t,S){const {up,sm}=PLAY,a=sm(.0,.75,t)*(1-sm(S.dur-.8,S.dur,t)),z=S.sleep?sm(2,4,t)*(1-sm(S.dur-1.6,S.dur-.9,t)):0,tp=Math.max(0,Math.sin(t*5.2))*(1-z)*up(3,3.4,6.5,7,t%11);
    P.p[1]=-.295*a;P.p[2]=-.15*a;P.r[0]=-.10*a;P.c[0]=(.24+.10*z)*a;P.l[2]=.115*a;P.q[2]=.075*a;P.l[0]=.035*a;P.q[0]=-.035*a;P.l[3]=-.35*tp;P.q[3]=0;const dip=Math.sin(Math.min(1,a)*Math.PI);P.c[0]+=.28*dip;
    P.h[0]=(-.10*(1-z)+(.50+.05*Math.sin(t*1.3))*z)*a;P.h[1]=(.55*Math.sin(t*.6)*Math.sin(t*.23+1)*(1-z)+.1*z)*a;P.h[2]=(.05*Math.sin(t*.5)+.14*z)*a;P.s[2]=.04*Math.sin(t*1.3)*z;},
  /* dancing: four beats of each: the bounce, the side step, the twist, down low and round he goes */
  dance(P,t,S){const {up}=PLAY,B=t*(S.bpm||104)/60,b=B%1,bar=Math.floor(B/4)%4,u=(B%4)/4,dn=Math.pow(.5+.5*Math.cos(b*Math.PI*2),1.3),sw=Math.sin(B*Math.PI),e=up(0,.06,.94,1,u),env=PLAY.sm(0,.5,t);
    P.p[1]=-.055*dn;P.h[0]=.32*dn-.10;P.c[0]=.12*dn-.03;P.p[0]=.045*sw;P.r[2]=-.14*sw;P.c[2]=.24*sw;P.h[2]=-.20*sw;P.s[0]=.035*Math.max(0,sw);P.s[1]=.035*Math.max(0,-sw);
    if(bar===1){const s=Math.sin(B*Math.PI),l=Math.max(0,s),r=Math.max(0,-s);P.p[0]=.06*s*e+.03*sw*(1-e);P.l[0]=(.10*l)*e;P.q[0]=-.10*r*e;P.l[1]=.05*Math.abs(Math.sin(B*Math.PI*2))*l*e;P.q[1]=.05*Math.abs(Math.sin(B*Math.PI*2))*r*e;P.h[1]=.35*s*e;}
    if(bar===2){const w=Math.sin(B*Math.PI*2);P.p[1]=(-.05-.035*Math.sin(u*Math.PI))*e-.02*dn;P.r[1]=.34*w*e;P.c[1]=-.62*w*e;P.h[1]=.28*w*e;P.l[3]=.30*Math.max(0,w)*e;P.q[3]=.30*Math.max(0,-w)*e;P.r[0]=.08*e;}
    if(bar===3){const c=up(.0,.2,.42,.5,u),y=up(.5,.501,.78,.781,u)*4*(u-.5)/.28*(1-(u-.5)/.28),l=up(.76,.8,.82,.98,u);P.p[1]=-.13*c+.22*Math.max(0,y)-.08*l-.02*dn*(1-c);P.l[1]=P.q[1]=.24*Math.max(0,y);P.l[3]=P.q[3]=.35*Math.max(0,y);P.c[0]=.22*c+.1*l;P.h[0]=-.14*c;P.l[0]=.05*c;P.q[0]=-.05*c;}
    for(const k of['p','r','c','h','s','l','q'])for(let i=0;i<P[k].length;i++)P[k][i]*=env;},
  /* backwards, one foot flat and sliding, the other up on its toes (monkeyUpdate moves him by S.v) */
  moon(P,t,S){const {up}=PLAY,a=up(0,.35,S.dur-.35,S.dur,t),u=t*1.55,d=.075;for(const[f,o]of[[P.l,0],[P.q,1]]){const w=(u+o)%2,toe=w<1;const k=w%1,e=k*k*(3-2*k);f[2]=(toe?-d+2*d*e:d-2*d*e)*a;f[3]=toe?.62*Math.sin(Math.PI*Math.min(1,k*1.25))*a:0;f[1]=toe?.022*Math.sin(Math.PI*Math.min(1,k*1.25))*a:0;}
    const q=Math.sin(u*Math.PI);P.p[1]=-.030*a;P.c[0]=.12*a;P.r[0]=.05*a;P.h[0]=(-.08+.10*Math.sin(u*Math.PI*2))*a;P.r[1]=.12*q*a;P.c[1]=-.18*q*a;P.r[2]=.03*q*a;}
};
/* the beat of a spin: the whole of him turns once in the fourth bar of the dance */
MKA.turn=(S)=>{if(S.id!=='dance')return 0;const B=S.t*(S.bpm||104)/60,b=Math.floor(B/4)%4,u=(B%4)/4;return b===3?Math.PI*2*PLAY.sm(.49,.80,u)*S.k:0;};
/* how high the thing right in front of him is; 0 when he can't get over it (too tall, a wall, a lot, no idea) */
MKA.tops=new Map();
MKA.over=(p,f)=>{const q=p.clone().addScaledVector(f,.35/R).normalize();if(fpCross(p,p.clone().addScaledVector(f,2.8/R).normalize(),groundH(p)))return 0;let top=0;for(const k in state.items){const r=state.items[k];if(r.lot||!r.p)continue;const d=Math.acos(Math.min(1,r.p[0]*q.x+r.p[1]*q.y+r.p[2]*q.z))*R;if(d>2.2||d>radOf(r.type)+.9)continue;
    const o=objs.items.get(k),id=r.type+'|'+(r.sz||r.size||1)+'|'+(r.len||0);if(!o||HULL_NO.has(r.type))continue;let h=MKA.tops.get(id);if(h==null){const b=new THREE.Box3(),m=new THREE.Matrix4(),inv=(o.updateWorldMatrix(true,true),o.matrixWorld.clone().invert());o.traverse(x=>{if(!x.isMesh||!x.visible||!x.geometry||x.isInstancedMesh)return;x.geometry.boundingBox||x.geometry.computeBoundingBox();b.union(x.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv,x.matrixWorld)));});h=b.isEmpty()?9:b.max.y;MKA.tops.set(id,h);}
    if(h>.95)return 0;top=Math.max(top,h);}return top;};
/* what he feels like doing, standing about */
MKA.pick=(M)=>{const p=M.p,r=Math.random();if(PLAY.night(p)){MKA.S.sleep=1;return MKA.go('sit',40+Math.random()*60);}MKA.S.sleep=0;
  if(r<.20)return MKA.go('sit',9+Math.random()*12);if(r<.34)return MKA.go('scratch',3.4);if(r<.46)return MKA.go('itch',2.6);if(r<.58)return MKA.go('stretch',2.9);if(r<.70)return MKA.go('sky',5+Math.random()*3);if(r<.82)return MKA.go('tap',3.5+Math.random()*2);if(r<.92)return MKA.go('dance',9.23);return MKA.go('moon',3.6);};
{const m0=monkeyUpdate;monkeyUpdate=function(dt){const M=MONKEY,S=MKA.S;if(M.m&&MKA.done!==M.m.material)MKA.patch();
  const on=!!S.id;if(on){M.walk=false;M.t=Math.max(M.t,1.2);M.lookT=Math.max(M.lookT,.3);M.look=0;}
  const p0=MKA.p0||(MKA.p0=new V3());if(M.p)p0.copy(M.p);const walked=M.walk;m0(dt);if(!M.g.visible||!M.p){S.id=null;S.k=0;MKA.U.uMk.value=0;return;}
  const amp=M.U.uAmp.value,you=fp&&!fp.inRocket?fp.p:null,dist=you?you.distanceTo(M.p)*R:99;
  /* something low in his way: he jumps it (his own walk has just turned him round for it) */
  if(!on&&walked&&amp>.4&&M.p.distanceToSquared(p0)<1e-12&&!(MKA.cdH>0)){MKA.cdH=2;const g=groundH(M.p),ax=MKA.v.crossVectors(M.p,M.face).normalize(),top=MKA.over(M.p,M.face);if(top>0)for(let d=1;d<2.7;d+=.28){const q=M.p.clone().applyAxisAngle(ax,d/R).normalize();if(!monkeyOk(q)||Math.abs(groundH(q)-g)>.3)continue;
      MKA.go('hop',1.0);S.from=M.p.clone();S.to=q;S.u=0;S.h=Math.max(.5,(top+.22)/M.h);M.f.copy(M.face);break;}}
  MKA.cdH=(MKA.cdH||0)-dt;MKA.cd-=dt;
  /* he notices things: you coming up to him, something you just built, music */
  const near=dist<3;if(near&&!MKA.near&&MKA.cd<=0&&S.id!=='hop'){MKA.cd=22;const z=S.id==='sit'&&S.sleep;S.id=null;MKA.go(z?'startle':'nod',z?1.8:2);M.walk=false;S.look=1;}MKA.near=dist<(MKA.near?4.2:3);
  if(PLAY.built!==MKA.built){MKA.built=PLAY.built;if(camera.position.distanceTo(M.g.position)<14&&(MKA.cdB||0)<performance.now()&&S.id!=='hop'){MKA.cdB=performance.now()+25000;MKA.go('startle',1.8);M.walk=false;}}
  if((MKA.jt=(MKA.jt||0)-dt)<=0){MKA.jt=1.5;MKA.jb=PLAY.music(M.g.position);if(MKA.jb&&S.id!=='dance'&&S.id!=='hop'){MKA.go('dance',1e9);M.walk=false;}else if(!MKA.jb&&S.id==='dance'&&S.dur>1e8)S.dur=S.t;}
  if(!S.id){if(!M.walk&&amp<.08){MKA.wait-=dt;if(MKA.wait<=0){MKA.wait=4+Math.random()*9;if(near&&Math.random()<.4)MKA.go('shrug',1.5);else MKA.pick(M);}}MKA.U.uMk.value=0;if(!S.id)return;}
  /* the act itself starts once he has stopped walking */
  if(amp>.12&&S.id!=='hop'&&S.id!=='startle'){return;}
  if((S.id==='nod'||S.id==='shrug')&&you&&dist<8)M.f.copy(you).sub(M.p);   /* facing you */
  const k=PLAY.run(S,dt,false),P=mkZero(MKA.P);if(!S.id){MKA.U.uMk.value=0;return;}
  if(S.id==='hop'){S.u=Math.min(1,Math.max(0,(S.t-.2)/.48));M.p.copy(S.from).lerp(S.to,S.u).normalize();S.k=1;}
  if(S.id==='moon'&&S.k>.9&&S.t<S.dur-.35){const q=MKA.v.crossVectors(M.p,M.face).normalize(),n=M.p.clone().applyAxisAngle(q,-.15*1.55*M.h*dt/R);if(monkeyOk(n))M.p.copy(n).normalize();else S.dur=S.t;}
  MKA.A[S.id](P,S.t,S);const kk=S.id==='hop'?1:k;mkSolve(P,kk);
  if(S.id==='hop'||S.id==='moon')M.g.position.copy(M.p).multiplyScalar(R+groundH(M.p));
  const tn=MKA.turn(S);if(tn)M.g.rotateY(tn);};}

/* ---- z's ---- */
PLAY.zs=[];
PLAY.zz=(id,p,up,dt)=>{const Z=PLAY.zs;if(!PLAY.zt){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='bold 50px Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle='#1b1a26';x.strokeText('z',32,30);x.fillStyle='#fff';x.fillText('z',32,30);PLAY.zt=new THREE.CanvasTexture(c);PLAY.zt.colorSpace=THREE.SRGBColorSpace;}
  if(camera.position.distanceToSquared(p)>400)return;PLAY.zn=PLAY.zn||{};if((PLAY.zn[id]=(PLAY.zn[id]||0)-dt)>0)return;PLAY.zn[id]=1.25;let z=Z.find(z=>z.t>=2.6);if(!z){if(Z.length>8)return;z={s:new THREE.Sprite(new THREE.SpriteMaterial({map:PLAY.zt,transparent:true,depthWrite:false})),p:new V3(),u:new V3(),d:new V3(),t:0};z.s.raycast=()=>{};Z.push(z);}
  z.t=0;z.p.copy(p);z.u.copy(up);z.d.crossVectors(up,camera.position).normalize();scene.add(z.s);};
PLAY.zTick=dt=>{for(const z of PLAY.zs){if(z.t>=2.6)continue;z.t+=dt;if(z.t>=2.6){z.s.removeFromParent();continue;}const u=z.t/2.6;z.s.position.copy(z.p).addScaledVector(z.u,.42*u).addScaledVector(z.d,.07*Math.sin(u*7)+.10*u);z.s.scale.setScalar(.11+.15*u);z.s.material.opacity=Math.min(1,u*6)*(1-PLAY.sm(.65,1,u));}};

/* ---- the alien ---- */
var ALA={S:{id:null,t:0,k:0},U:{uLid:{value:0},uEar:{value:0},uTail:{value:0},uCurl:{value:0}},wait:7,cd:0,blink:2,near:false,built:0,work:false,ry:0,rz:0,q:new THREE.Quaternion(),q2:new THREE.Quaternion(),e:new THREE.Euler(),m:new THREE.Matrix4(),v:new V3(),c:new V3(),P:{b:[0,0,0],r:[0,0,0],s:[1,1,1],h:[0,0,0],a:[0,0,0],d:[0,0,0],ak:0,lid:0,ear:0,tail:0,curl:0}};
ALA.go=(id,d)=>PLAY.go(ALA.S,id,d);
ALA.patch=()=>{let m=null;alien.userData.body.traverse(o=>{if(o.isMesh&&o.material.isMeshPhysicalMaterial)m=o.material;});if(!m)return;const b0=m.userData.b0||(m.userData.b0=m.onBeforeCompile);
  m.onBeforeCompile=sh=>{b0(sh);Object.assign(sh.uniforms,ALA.U);
    sh.vertexShader='uniform float uEar,uTail,uCurl;varying vec3 vLidN;\n'+sh.vertexShader.replace('transformed=apPose(position,transformed,false);',`
    {vec3 q=position;float sd=q.x<0.?-1.:1.,ear=smoothstep(.27,.42,abs(q.x))*smoothstep(.42,.52,q.y)*(1.-smoothstep(.18,.3,q.z)),f=uEar*ear*sd;vec2 e=vec2(transformed.x-sd*.27,transformed.y-.62);
     transformed.x=sd*.27+e.x*cos(f)-e.y*sin(f);transformed.y=.62+e.x*sin(f)+e.y*cos(f);
     /* the tail: swung to one side, or curled round him, more and more towards its tip */
     float tl=max(0.,-.16-q.z)*(1.-smoothstep(.36,.5,q.y)),g=tl*(uTail*3.2+uCurl*8.5);vec2 r=vec2(transformed.x,transformed.z+.16);transformed.x=r.x*cos(g)+r.y*sin(g);transformed.z=-.16-r.x*sin(g)+r.y*cos(g);transformed.y-=tl*uCurl*.55;}
    transformed=apPose(position,transformed,false);vLidN=normalMatrix*(uHeadM*normalize(position-vec3(0.,.52,.05)));`);
    /* eyelids: from the top down over whatever on his face isn't skin, a dark edge where the lid ends */
    sh.fragmentShader='uniform float uLid;varying vec3 vLidN;float lidK=0.;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(uLid>.01){float ly=mix(.70,.33,uLid),fc=smoothstep(.02,.07,vSkP.z)*step(vSkP.y,.72)*step(.30,vSkP.y);lidK=fc*(1.-skinK)*smoothstep(ly-.004,ly+.004,vSkP.y);
      float ln=fc*(1.-skinK)*(1.-smoothstep(.004,.012,abs(vSkP.y-ly-.006)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.64,.095),lidK);diffuseColor.rgb*=1.-.75*ln;
      normal=normalize(mix(normal,normalize(vLidN),lidK));roughnessFactor=mix(roughnessFactor,.45,lidK);skinK=max(skinK,lidK);}`);};
  m.customProgramCacheKey=()=>'alien-skin-acts';m.needsUpdate=true;ALA.done=m;};
/* b moved, r turned (about his middle), s stretched, h head, a/d where the right/left arm points (out, up, forward), ak how much of the arms is the act's */
ALA.A={
  /* job done! two leaps with his paws in the air, the second one with a full turn */
  cheer(P,t){const {up}=PLAY,L=(a)=>{const u=(t-a)/.5;return u>0&&u<1?4*u*(1-u):0;},y=.26*L(.18)+.42*L(.86),c=up(0,.12,.14,.22,t)+up(.62,.76,.80,.90,t)+.8*up(1.3,1.4,1.45,1.7,t),w=Math.sin(t*22);
    P.b[1]=y-.05*c;P.s[1]=1-.16*c+.14*(L(.18)+L(.86))*.6;P.s[0]=P.s[2]=1+.08*c-.04*L(.86);P.r[1]=Math.PI*2*PLAY.sm(.86,1.36,t);const a=up(.12,.26,2.0,2.4,t);P.ak=a;P.a=[.55,1.0+.12*w,.25];P.d=[.55,1.0-.12*w,.25];P.h[0]=-.22*a;P.h[2]=.14*Math.sin(t*9)*a;P.lid=.42*a;P.ear=.45*a+.12*w*a;P.tail=.6*w*a;},
  /* chasing his own tail: he spots it, goes round and round after it, and ends up dizzy */
  tail(P,t){const {sm,up}=PLAY,s=up(.55,1.1,2.7,3.15,t),tot=t<.55?0:Math.PI*2*(4.2*sm(.55,3.2,t)),z=up(3.0,3.3,4.6,5.1,t);
    P.r[1]=tot-tot*0;P.r[2]=.26*s+.13*z*Math.sin(t*5.2);P.r[0]=.12*s+.10*z*Math.cos(t*5.2);P.h[1]=.85*up(.1,.3,3.0,3.3,t);P.h[0]=.22*up(.15,.4,2.9,3.2,t);P.tail=1.0*up(.2,.7,3.0,3.4,t);P.ak=up(.3,.6,3,3.3,t);P.a=[.2,.1,1];P.d=[1,.15+.25*Math.sin(t*20),.1];P.b[1]=.04*s*Math.sin(t*12)-.05*z;P.lid=.55*z;P.h[2]=.22*z*Math.sin(t*5.2+1);P.ear=.25*s-.5*z;if(z)P.h[0]+=.10*z;},
  startle(P,t){const {up,sm}=PLAY,u=(t-.08)/.36,y=u>0&&u<1?4*u*(1-u):0,a=up(.05,.13,.55,1.1,t),w=Math.sin(t*46)*up(.4,.45,.6,1.1,t);P.b[1]=.34*y+.03*w*0;P.b[0]=.008*w;P.s[1]=1+.16*y-.10*up(.42,.48,.5,.7,t);P.ak=a;P.a=[.9,.65,.3];P.d=[.9,.65,.3];P.h[0]=-.20*a;P.ear=.75*a;P.tail=.0;P.lid=0;P.b[2]=-.14*sm(.08,.44,t)*(1-sm(1.0,1.5,t));P.h[2]=.05*w;},
  /* curled up just off the ground, tail round him, breathing slowly; an ear twitches now and then */
  sleep(P,t,S){const {sm}=PLAY,a=sm(0,1.4,t)*(1-sm(S.dur-1.2,S.dur,t)),b=Math.sin(t*1.35),tw=Math.pow(Math.max(0,Math.sin(t*.43)),60)*Math.sin(t*50);P.b[1]=(-.47+.018*b)*a;P.r[0]=.10*a;P.r[2]=.16*a;P.s[0]=1+.025*b*a;P.s[2]=1+.035*b*a;P.s[1]=1-.05*a+.015*b*a;P.h[0]=(.24+.03*b)*a;P.h[2]=.16*a;P.h[1]=.18*a;P.ak=a;P.a=[-.15,.05,1];P.d=[-.10,.12,1];P.ear=-.85*a+.3*tw*a;P.curl=a;P.lid=sm(.3,1.1,t)*(1-sm(S.dur-1,S.dur-.3,t));},
  /* a big stretch: long as he gets, ears back, eyes shut, then a shake from top to tail */
  stretch(P,t){const {up}=PLAY,a=up(.15,.9,1.6,2.0,t),w=Math.sin(t*30)*up(2.0,2.1,2.5,2.8,t);P.s[1]=1+.16*a;P.s[0]=P.s[2]=1-.07*a;P.b[1]=.05*a;P.r[0]=-.20*a;P.h[0]=-.30*a;P.ak=Math.max(a,0);P.a=[.4,1,.05];P.d=[.4,1,.05];P.lid=up(.2,.7,2.5,2.8,t);P.ear=-.45*a+.6*w;P.h[1]=.35*w;P.r[1]=.16*w;P.tail=.7*w;},
  /* head over heels, just because he floats */
  flip(P,t){const {sm,up}=PLAY,u=sm(.25,1.05,t),c=up(0,.2,.22,.35,t)+.7*up(1.0,1.12,1.15,1.4,t),m=Math.sin(u*Math.PI);P.r[0]=Math.PI*2*u;P.b[1]=.30*m-.05*c;P.s[1]=1-.14*c;P.s[0]=P.s[2]=1+.07*c-.05*m;P.ak=up(.1,.3,1.5,1.8,t);P.a=u<1?[.2,-.1,1]:[.7,.8,.4];P.d=P.a;P.lid=.4*up(1.0,1.2,1.7,2,t);P.ear=-.4*m+.3*up(1,1.15,1.6,1.9,t);P.curl=.5*m;},
  /* the beat: he rocks from side to side, one paw up, then the other */
  dance(P,t,S){const B=t*(S.bpm||112)/60,s=Math.sin(B*Math.PI),b=Math.abs(Math.cos(B*Math.PI)),bar=Math.floor(B/8)%2,e=PLAY.sm(0,.4,t);P.b[0]=.10*s*e;P.b[1]=(.07*b-.03)*e;P.r[2]=-.26*s*e;P.s[1]=1+.07*(b-.5)*e;P.h[2]=.20*s*e;P.h[0]=(.12-.2*b)*e;P.ak=e;const l=Math.max(0,s),r=Math.max(0,-s);P.a=bar?[.5,.9,.3+.3*s]:[.6,-.2+1.2*r,.5];P.d=bar?[.5,.9,.3-.3*s]:[.6,-.2+1.2*l,.5];if(bar)P.r[1]=Math.PI*2*PLAY.sm(0,1,((B%8)-5)/2);P.ear=.25*s*e;P.tail=.8*s*e;P.lid=.35*e;}
};
ALA.zero=()=>{const P=ALA.P;P.b.fill(0);P.r.fill(0);P.s.fill(1);P.h.fill(0);P.ak=P.lid=P.ear=P.tail=P.curl=0;return P;};
/* mixes the act into the pose he already has */
ALA.put=(P,k)=>{const U=alien.userData,b=U.body,c=ALA.c.set(0,.40*ALIEN_H,0),sm=PLAY.sm;
  ALA.q.setFromEuler(ALA.e.set(P.r[0]*(Math.abs(P.r[0])>1?1:k),P.r[1]*(Math.abs(P.r[1])>1?1:k),P.r[2]*k,'YXZ'));b.quaternion.premultiply(ALA.q);
  b.scale.set(1+(P.s[0]-1)*k,1+(P.s[1]-1)*k,1+(P.s[2]-1)*k);
  b.position.copy(c).sub(ALA.v.copy(c).multiply(b.scale).applyQuaternion(ALA.q));b.position.x+=P.b[0]*k;b.position.y+=P.b[1]*k;b.position.z+=P.b[2]*k;
  AT.U.uHeadM.value.setFromMatrix4(ALA.m.makeRotationFromEuler(ALA.e.set(AP.hp*(1-k)+P.h[0]*k,AP.hy*(1-k)+P.h[1]*k,AP.hr*(1-k)+P.h[2]*k,'YXZ')));
  if(P.ak>0)for(let i=0;i<2;i++){const d=i?P.d:P.a,rest=i?AP_REST_L:AP_REST_R;ALA.v.set(i?d[0]:-d[0],d[1],d[2]).normalize();ALA.q.setFromUnitVectors(rest,ALA.v);ALA.q2.copy(i?AP.ql:AP.qr).slerp(ALA.q,P.ak*k);(i?AT.U.uArmLM:AT.U.uArmRM).value.setFromMatrix4(ALA.m.makeRotationFromQuaternion(ALA.q2));
    if(!i&&U.hm&&AP.hmBase){const S=ALA.v.set(-.08,.23,.14).multiplyScalar(ALIEN_H);U.hm.position.copy(AP.hmBase).sub(S).applyQuaternion(ALA.q2).add(S);U.hm.quaternion.copy(ALA.q2).multiply(AP.hmQ);}}
  ALA.U.uEar.value=P.ear*k;ALA.U.uTail.value=P.tail*k;ALA.U.uCurl.value=P.curl*k;ALA.U.uLid.value=Math.max(ALA.lid||0,P.lid*k);};
{const a0=alienUpdate;alienUpdate=function(dt,t){const S=ALA.S,U=alien.userData,b=U.body;if(ALA.on){b.position.set(0,0,0);b.rotation.set(0,ALA.ry,ALA.rz);ALA.on=0;}
  PLAY.zTick(dt);const was=S.id;if(was&&SQ.mode!=='dart'){SQ.mode='freeze';SQ.t=Math.max(SQ.t,.25);SQ.lookT=Math.max(SQ.lookT,.2);SQ.look=0;SQ.tilt=0;}
  a0(dt,t);if(!alien.visible||!state){S.id=null;S.k=0;return;}if(!ALA.done){ALA.patch();}
  ALA.ry=b.rotation.y;ALA.rz=b.rotation.z;
  /* he blinks, sometimes twice */
  ALA.blink-=dt;if(ALA.blink<-.2)ALA.blink=Math.random()<.2?.12:1.6+Math.random()*3.6;ALA.lid=ALA.blink<0?Math.sin(Math.min(1,-ALA.blink/.2)*Math.PI):0;ALA.U.uLid.value=ALA.lid;
  const q=state.alien&&alienHere()&&state.alien.q,work=!!(q&&q.length),carried=PET&&PET.carry==='alien',busy=carried||CSEAT.k==='alien'||work||SQ.mv>.25&&S.id!=='startle'||SQ.mode==='dart',p=alien.position,dist=fp&&!fp.inRocket?camera.position.distanceTo(p):99;
  ALA.cd-=dt;
  /* the last thing on his list is done */
  if(ALA.work&&!work&&!carried&&ALA.st===state&&dist<60)ALA.go('cheer',2.5);ALA.work=work;ALA.st=state;
  if(PLAY.built!==ALA.built){ALA.built=PLAY.built;if(!busy&&!S.id&&dist<14&&(ALA.cdB||0)<performance.now()){ALA.cdB=performance.now()+40000;ALA.go('cheer',2.5);}}
  const near=dist<4;if(near&&!ALA.near&&S.id==='sleep'){S.k=1;ALA.go('startle',1.6);ALA.cd=12;}ALA.near=near;
  if(!busy&&(ALA.jt=(ALA.jt||0)-dt)<=0){ALA.jt=1.5;const j=PLAY.music(p);if(j&&(!S.id||S.id==='sleep'))ALA.go('dance',1e9);else if(!j&&S.id==='dance'&&S.dur>1e8)S.dur=S.t;}
  if(!S.id){ALA.U.uEar.value=ALA.U.uTail.value=ALA.U.uCurl.value=0;if(!busy&&dist<60){ALA.wait-=dt;if(ALA.wait<=0){ALA.wait=7+Math.random()*12;const r=Math.random();ALA.v.copy(p).normalize();if(PLAY.night(ALA.v)&&!near)ALA.go('sleep',40+Math.random()*60);else ALA.go(...(r<.3?['tail',5.2]:r<.6?['stretch',2.9]:r<.85?['flip',2.1]:['dance',8.6]));}}if(!S.id)return;}
  const k=PLAY.run(S,dt,busy&&S.id!=='cheer'||carried);if(!S.id){ALA.U.uEar.value=ALA.U.uTail.value=ALA.U.uCurl.value=0;return;}
  const P=ALA.zero();ALA.A[S.id](P,S.t,S);ALA.put(P,k);ALA.on=1;
  if(S.id==='sleep'&&S.t>3&&S.k>.9){ALA.v.copy(p).normalize();PLAY.zz('alien',ALA.c.copy(p).addScaledVector(ALA.v,.12),ALA.v,dt);}};}

/* ---- the marmot ----
   On top of marmotPose: L lean of the whole of him (rotX, rotZ about his feet), y up, z along, b body scale, h head, r/l arms (x,z), p/q legs, t tail (x,y), m mouth */
var MMA={S:{id:null,t:0,k:0},wait:9,near:false,P:{L:[0,0],y:0,z:0,yaw:0,b:[1,1,1],B:[0,0],h:[0,0,0],r:[0,0,0],l:[0,0,0],p:0,q:0,t:[0,0],m:0,ak:0,lk:0,f:0},q:new THREE.Quaternion(),e:new THREE.Euler(),v:new V3(),lp:null,sp:0};
MMA.go=(id,d)=>PLAY.go(MMA.S,id,d);
MMA.zero=()=>{const P=MMA.P;for(const k in P){if(typeof P[k]==='number')P[k]=0;else P[k].fill(k==='b'?1:0);}return P;};
/* a dandelion to nibble */
MMA.flower=()=>{if(MMA.fl)return MMA.fl;const g=new THREE.Group(),add=(q,c)=>{const m=new THREE.Mesh(q,new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true}));g.add(m);return m;};const st=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0,-.13,0),new V3(.006,-.06,.008),new V3(0,0,0)]),6,.0055,5);add(st,0x6fae3a);
  const P=[];for(let r=0;r<3;r++)for(let i=0;i<13-r*3;i++){const c=new THREE.ConeGeometry(.0075,.042-r*.006,4);c.translate(0,.021,0);c.scale(1,1,.45);c.rotateX(1.32-r*.42);c.rotateY((i/(13-r*3))*Math.PI*2+r*.3);c.translate(0,.002+r*.005,0);P.push(c.toNonIndexed());}add(mergeGeometries(P),0xffcf2e);const cup=new THREE.ConeGeometry(.013,.022,7);cup.rotateX(Math.PI);cup.translate(0,-.006,0);add(cup,0x5b9a33);
  g.children.forEach(m=>m.castShadow=false);return MMA.fl=g;};
MMA.A={
  /* a dandelion, held in both paws, nibbled down from the top */
  eat(P,t,S){const {up,sm}=PLAY,a=up(.2,.8,S.dur-.9,S.dur-.2,t),c=up(.9,1.2,S.dur-1.4,S.dur-1,t),n=Math.sin(t*19),g=Math.max(0,Math.sin(t*1.25));P.ak=a;P.r=[-1.78-.10*c*n*.4+.25*g,0,.62];P.l=[-1.78-.10*c*n*.4+.25*g,0,-.62];P.h[0]=(.20+.07*n*c-.26*g)*a;P.h[1]=.4*Math.sin(t*.8)*g*a;P.m=(.35+.3*n)*c*(1-g*.7);P.B[0]=.05*a;P.f=a*(1-.62*sm(1,S.dur-1.2,t));P.t[1]=.25*Math.sin(t*3)*a;P.b[1]=1-.03*a;P.b[0]=P.b[2]=1+.03*a;},
  /* flat on his back in the sun, paws behind his head, one foot keeping time */
  sun(P,t,S){const {sm}=PLAY,a=sm(.1,1.0,t)*(1-sm(S.dur-1.1,S.dur-.1,t)),b=Math.sin(t*1.7),dip=Math.sin(a*Math.PI);P.L[0]=-1.46*a;P.y=.155*a+.05*dip;P.z=.38*a;P.b=[1+.03*b*a+.03*a,1,1+.05*b*a];P.ak=a;P.r=[-2.75,0,.75];P.l=[-2.75,0,-.75];P.lk=a;P.p=-.45-.0*a;P.q=-.30+.28*Math.sin(t*4.6)*sm(1.4,2,t);P.h[0]=.30*a;P.h[1]=.28*Math.sin(t*.45)*a;P.h[2]=.08*Math.sin(t*.8)*a;P.t[0]=.3*a;},
  /* playing dead: a paw to the heart, a wobble, over he goes, legs in the air, a twitch, one look to see if you're still there, and up */
  dead(P,t,S){const {sm,up}=PLAY,T=S.dur,w=up(.15,.35,.95,1.2,t),f=sm(1.0,1.42,t),o=1-sm(T-.75,T-.1,t),a=f*o,bo=.045*Math.max(0,Math.sin((t-1.42)*13))*Math.exp(-Math.max(0,t-1.42)*7)*(t>1.42?1:0),tw=up(2.4,2.42,2.7,2.75,t)*Math.sin(t*52),pk=up(T-2.0,T-1.75,T-1.15,T-.95,t);
    P.L[0]=-1.55*a;P.L[1]=.17*Math.sin(t*9)*w*(1-f);P.y=.155*a+bo+.03*Math.sin(a*Math.PI);P.z=.36*a;P.ak=Math.max(w,f)*o;P.r=[-1.55*(1-f)-1.45*f,0,.8*(1-f)+.12*f];P.l=[-.3*(1-f)-1.45*f,0,-1.1*(1-f)-.12*f];P.lk=a;P.p=-.62+.30*tw;P.q=-.48-.22*tw;P.h[0]=(-.30*w*(1-f)-.22*f)*o+.62*pk;P.h[1]=.35*Math.sin((t-T+2)*7)*pk;P.h[2]=.22*f*o*(1-pk);P.m=.8*w*(1-f)+.55*f*o*(1-pk);P.t[0]=-.3*a;},
  /* on the lookout, as tall as he goes: left, right, left */
  watch(P,t,S){const {up,sm}=PLAY,a=up(.1,.5,S.dur-.5,S.dur-.05,t),st=[0,.75,-.7,.35,-.85,0],u=Math.min(4.999,t/S.dur*5),i=Math.floor(u),x=st[i]+(st[i+1]-st[i])*sm(.0,.16,u-i);P.b=[1-.05*a,1+.10*a,1-.05*a];P.h[1]=x*a;P.h[0]=-.10*a;P.y=.0;P.ak=a;P.r=[-.95,0,.35];P.l=[-.95,0,-.35];P.B[0]=-.05*a;P.t[1]=.3*Math.sin(t*2)*a;},
  /* washing: both paws round and round over his face, then behind the ears */
  wash(P,t,S){const {up}=PLAY,a=up(.1,.5,S.dur-.5,S.dur-.05,t),n=t*11,e=Math.floor(t/1.4)%3;P.ak=a;P.r=[-2.15+.26*Math.sin(n),0,.50];P.l=[-2.15+.26*Math.sin(n+(e===1?Math.PI:0)),0,-.50];if(e===2){P.l=[-.6,0,-.2];P.r[0]=-2.5+.3*Math.sin(n);P.h[2]=-.24*a;P.h[1]=.2*a;}P.h[0]=(.20+.08*Math.sin(n+1))*a;P.B[0]=.08*a;},
  /* asleep on his tummy, chin on the ground */
  sleep(P,t,S){const {sm}=PLAY,a=sm(.1,1.2,t)*(1-sm(S.dur-1.2,S.dur-.1,t)),b=Math.sin(t*1.4);P.L[0]=1.38*a;P.y=.150*a;P.z=-.30*a;P.b=[1+.04*b*a+.04*a,1,1+.05*b*a];P.ak=a;P.r=[-2.2,0,.55];P.l=[-2.2,0,-.55];P.lk=a;P.p=.15;P.q=.15;P.h[0]=-.55*a;P.h[1]=.5*a;P.h[2]=.25*a;P.t[0]=.25*a;},
  dance(P,t,S){const B=t*2,s=Math.sin(B*Math.PI),b=Math.abs(Math.cos(B*Math.PI)),a=PLAY.sm(0,.4,t),bar=Math.floor(B/8)%2;P.y=.05*(1-b)*a;P.L[1]=-.16*s*a;P.h[2]=.18*s*a;P.h[0]=(.10*b-.12)*a;P.ak=a;P.r=bar?[-2.6+.25*s,0,.35]:[-1.2+1.0*s,0,.3];P.l=bar?[-2.6-.25*s,0,-.35]:[-1.2-1.0*s,0,-.3];P.lk=a;P.p=-.55*Math.max(0,s);P.q=-.55*Math.max(0,-s);P.b=[1+.03*b,1-.05*b*a,1+.03*b];P.yaw=bar?Math.PI*2*PLAY.sm(0,1,((B%8)-5)/2.5):0;P.t[1]=.6*s*a;P.m=.3*(1-b)*a;}
};
/* n eased by k towards v */
MMA.put=(P,g,k)=>{const Q=g.userData.P,set=(X,x,y,z,e)=>{if(X){const r=X.w.rotation;r.x+=(x-r.x)*e;r.y+=(y-r.y)*e;r.z+=(z-r.z)*e;}},m=1,e=P.ak*k,f=P.lk*k;
  set(Q.ArmR,...P.r,e);set(Q.ArmL,...P.l,e);set(Q.LegR,P.p,0,0,f);set(Q.LegL,P.q,0,0,f);if(Q.Head){const r=Q.Head.w.rotation;r.x+=P.h[0]*k;r.y=r.y*(1-k)+P.h[1]*k;r.z+=P.h[2]*k;}if(Q.Tail){Q.Tail.w.rotation.x+=P.t[0]*k;Q.Tail.w.rotation.y+=P.t[1]*k;}
  if(Q.Body){Q.Body.w.rotation.x+=P.B[0]*k;Q.Body.w.scale.set(1+(P.b[0]-1)*k,1+(P.b[1]-1)*k,1+(P.b[2]-1)*k);/* taller: his head and arms go up with him */const up=(P.b[1]-1)*k;for(const[n,h]of[['Head',.36],['ArmR',.3],['ArmL',.3]])if(Q[n])Q[n].w.position.y+=h*up*m;}
  if(Q.Mouth&&P.m){const o=Math.max(.05,P.m*k);if(o>Q.Mouth.w.scale.y)Q.Mouth.w.scale.set(.55+.5*o,o,.7+.3*o);}
  if(P.f>0||MMA.fl){const F=MMA.flower();if(P.f*k>.05){if(F.parent!==g)g.add(F);F.visible=true;const y=.565+.05*(1-P.f);F.position.set(0,y-.075,.215);F.rotation.set(-.25,0,0);F.scale.setScalar(.35+.9*P.f*k);}else F.visible=false;}
  MMA.v.set(0,P.y*k,P.z*k).applyQuaternion(g.quaternion).multiplyScalar(g.scale.y);g.position.add(MMA.v);g.quaternion.multiply(MMA.q.setFromEuler(MMA.e.set(P.L[0]*k,P.yaw*(k>.5?1:k),P.L[1]*k,'YXZ')));};
{const p0=marmotPose;marmotPose=function(P,dt,st){p0(P,dt,st);const S=MMA.S,g=MARMOT.g;if(!g||g.userData.P!==P)return;
  const p=MARMOT.p,carried=st.held||PET.carry==='marmot',busy=carried||CSEAT.k==='marmot'||st.walk>.05||!!st.sing||g.scale.y<.9;if(MMA.fl&&!S.id)MMA.fl.visible=false;
  /* how fast you come at him, and from how far */
  const you=fp&&!fp.inRocket?fp.p:null,dist=you?you.distanceTo(p)*R:99,v=MMA.ld==null?0:(MMA.ld-dist)/Math.max(dt,.004);MMA.ld=dist;MMA.sp+=(v-MMA.sp)*Math.min(1,dt*6);
  const comp=compWith('marmot');if(!busy&&!comp&&dist<3.2&&MMA.sp>4.2&&S.id!=='dead'&&(MMA.cd||0)<performance.now()){MMA.cd=performance.now()+30000;MARMOT.goal=null;S.k=.001;MMA.go('dead',6.2);}
  /* on his way somewhere: music near him, or having walked long enough, stops him (his walks follow each other with hardly a pause) */
  if(st.walk>.05&&!carried&&!comp&&MARMOT.goal&&dist>3){MMA.wait-=dt*.5;if((MMA.jt=(MMA.jt||0)-dt)<=0){MMA.jt=1.5;if(PLAY.music(g.position)){MARMOT.goal=null;MARMOT.t=3;MMA.jt=.2;}}if(MMA.wait<=0){MARMOT.goal=null;MARMOT.t=2;}}
  if(!busy&&(MMA.jt=(MMA.jt||0)-dt)<=0){MMA.jt=1.5;const j=PLAY.music(g.position);if(j&&S.id!=='dance'&&S.id!=='dead')MMA.go('dance',1e9);else if(!j&&S.id==='dance'&&S.dur>1e8)S.dur=S.t;}
  if(!S.id){if(!busy){MMA.wait-=dt;if(MMA.wait<=0){MMA.wait=3+Math.random()*8;const r=Math.random(),day=sunDir.dot(p);if(PLAY.night(p)&&!comp)MMA.go('sleep',45+Math.random()*50);else if(r<.3)MMA.go('eat',7);else if(r<.5&&day>.25)MMA.go('sun',12+Math.random()*10);else if(r<.75)MMA.go('watch',4.2);else MMA.go('wash',4.2);}}if(!S.id)return;}
  if(!carried&&!comp){MARMOT.goal=null;MARMOT.t=Math.max(MARMOT.t,.6);MARMOT.yt=Math.max(MARMOT.yt,4);}
  const k=PLAY.run(S,dt,busy);if(!S.id)return;const A=MMA.zero();MMA.A[S.id](A,S.t,S);MMA.put(A,g,k);
  if(S.id==='sleep'&&S.t>2.5&&S.k>.9){MMA.v.copy(g.position).addScaledVector(p,.22);PLAY.zz('marmot',MMA.v,p,dt);}};}

/* ---- Little, left standing for a while (third person only; gone the moment you do anything) ----
   LIA.A: what his arms (r right, l left: raised to the side, swung forward, elbow, turned in, wrist), body (b: lean x, y, z; y up), legs (kick, one more than the other, spread) and head (h: turn, nod) do; m = mouth */
var LIA={S:{id:null,t:0,k:0},idle:0,next:9,wet:0,K:{r:[0,0,0,0,0],l:[0,0,0,0,0],rk:0,lk:0,b:[0,0,0],y:0,s:0,kick:0,flut:0,sp:0,h:[0,0],m:-1}};
LIA.go=(id,d)=>PLAY.go(LIA.S,id,d);
LIA.zero=()=>{const P=LIA.K;P.r.fill(0);P.l.fill(0);P.b.fill(0);P.h.fill(0);P.rk=P.lk=P.y=P.s=P.kick=P.flut=P.sp=0;P.m=-1;return P;};
LIA.A={
  /* both arms up over his head, up on his toes, leaning left, then right */
  stretch(P,t){const {up}=PLAY,a=up(.1,.9,2.6,3.3,t),s=up(1.0,1.4,1.6,1.9,t)-up(1.8,2.1,2.3,2.6,t);P.rk=P.lk=a;P.r=[.12,2.85,.18,.2,0];P.l=[.12,2.85,.18,.2,0];P.b=[-.10*a,0,.17*s];P.s=.05*a;P.h=[0,-.30*a];P.m=up(.9,1.1,2.3,2.6,t)>.5?5:-1;},
  /* tired: a big yawn behind his hand */
  yawn(P,t){const {up}=PLAY,a=up(.2,.8,2.0,2.6,t);P.rk=a;P.r=[-.42,1.66,1.22,.25,0];P.lk=a*.6;P.l=[.05,-.1,.2,0,0];P.b=[-.09*a,0,0];P.s=.03*a;P.h=[.10*a,-.34*a];P.m=up(.45,.6,2.0,2.2,t)>.5?5:-1;},
  /* hands on his hips, one foot tapping */
  tap(P,t,S){const {up}=PLAY,a=up(.1,.5,S.dur-.5,S.dur,t),b=Math.max(0,Math.sin(t*13.5))*a;P.rk=P.lk=a;P.r=[.62,-.42,1.55,1.25,0];P.l=[.62,-.42,1.55,1.25,0];P.kick=.24*b;P.flut=.24*b;P.b=[0,0,.045*a];P.h=[.35*Math.sin(t*.9)*a,.03*a-.02*b];P.sp=.012*a;},
  /* cold: arms wrapped round himself, knees together, shaking */
  shiver(P,t,S){const {up}=PLAY,a=up(.1,.45,S.dur-.6,S.dur,t),w=Math.sin(t*52)*(.6+.4*Math.sin(t*3.1));P.rk=P.lk=a;P.r=[-.10,.74+.02*w,1.75,1.0,0];P.l=[-.10,.66-.02*w,1.75,1.0,0];P.b=[.11*a,.035*w*a,.012*w*a];P.y=-.008*a;P.s=-.03*a;P.h=[.05*w*a,.16*a];P.sp=-.012*a;P.kick=.05*a+.02*w*a;},
  /* his nails: held up, turned this way and that, rubbed on his chest, one more look */
  nails(P,t,S){const {up}=PLAY,a=up(.2,.7,S.dur-.7,S.dur-.1,t),rub=up(1.9,2.2,3.1,3.4,t),w=Math.sin(t*17);P.rk=a;P.r=[.02-.14*rub,.62+.08*rub+.05*w*rub,1.95+.05*rub+.07*w*rub,.35+.5*rub,.35*Math.sin(t*2.2)*(1-rub)];P.b=[-.03*a,.06*a,-.03*a];P.h=[(-.26+.10*rub)*a,(.20-.12*rub)*a];P.lk=a;P.l=[.55,-.40,1.5,1.2,0];P.m=1;},
  /* rocking on his heels, hands behind his back */
  rock(P,t,S){const {up}=PLAY,a=up(.1,.6,S.dur-.6,S.dur,t),s=Math.sin(t*2.6);P.rk=P.lk=a;P.r=[-.12,-.62,.22,1.5,0];P.l=[-.12,-.62,.22,1.5,0];P.b=[.075*s*a,0,0];P.y=.006*Math.abs(s)*a;P.h=[.45*Math.sin(t*.7)*a,-.12*a];P.m=1;},
  /* scratching his head: where was he going? */
  head(P,t,S){const {up}=PLAY,a=up(.15,.6,S.dur-.6,S.dur-.1,t),w=Math.sin(t*18)*up(.7,.9,2.0,2.2,t%2.6);P.rk=a;P.r=[.62,2.05+.05*w,1.5+.10*w,.35,0];P.h=[.22*a+.25*Math.sin(t*1.1)*a,-.10*a];P.b=[0,0,-.03*a];},
  /* an unhurried look round */
  look(P,t,S){const {up,sm}=PLAY,a=up(.1,.6,S.dur-.5,S.dur,t),x=-sm(.4,1.0,t)+2*sm(1.9,2.7,t);P.h=[.85*x*a,-.05*a];P.b=[0,.22*x*a,0];P.rk=a*sm(2.2,2.8,t);P.r=[.10,1.95,1.15,.55,0];}
};
/* how the act's angles go into his arms: i 0 right 1 left */
LIA.put=(T,P,k)=>{const U=T.U,A=T.arm;for(let i=0;i<2;i++){const e=(i?P.lk:P.rk)*k;if(e<=0||!A)continue;const q=i?P.l:P.r,a=A[i],pi=i?U.uPiL:U.uPiR;a.el+=(q[2]-a.el)*e;a.tw+=(q[3]-a.tw)*e;a.wr+=(q[4]-a.wr)*e;pi.value+=(q[1]-pi.value)*e;}
  /* raised to the side: one number for both, plus what the left has more */
  const eR=P.rk*k,eL=P.lk*k,ab=U.uAbR.value,R0=ab+(P.r[0]-ab)*eR,L0=ab+U.uAbX.value+(P.l[0]-ab-U.uAbX.value)*eL;U.uAbR.value=R0;U.uAbX.value=L0-R0;LIA.abx=1;
  U.uKick.value+=P.kick*k;U.uFlut.value+=P.flut*k;U.uSpread.value+=P.sp*k;T.mov.rotation.x+=P.b[0]*k;T.mov.rotation.y+=P.b[1]*k;T.mov.rotation.z+=P.b[2]*k;const sc=P.s*k;T.mov.scale.y*=1+sc;T.mov.scale.x*=1-sc*.4;T.mov.position.y+=(P.y+.5*sc)*LITTLE.S;};
{const l0=littleAnim,h0=littleHeld;
 littleAnim=function(T,dt,st,...r){if(T!==TOON.av||!fp)return l0(T,dt,st,...r);const S=LIA.S,U=T.U;if(LIA.abx){U.uAbX.value=0;LIA.abx=0;}
  /* anything at all going on: the act is dropped at once */
  if(st.swim)LIA.wet=45;else LIA.wet=Math.max(0,LIA.wet-dt);const free=fp.tp&&!CIN.on&&!(st.speed>.02)&&!st.air&&!st.swim&&!st.sit&&!st.lie&&!st.bath&&!st.wr&&!st.zen&&!st.board&&!st.inv&&!st.gun&&!st.use&&st.flip==null&&st.roll==null&&st.trip==null&&st.eat==null&&st.emote==null&&!st.dv&&!st.swing&&!fp.hs&&!fp.dive&&!PET.carry&&!VIT.use&&!VIT.down&&!(T.wl&&T.wl.on)&&!AXE.chop&&!PICK.mine&&!(DRILL&&DRILL.on);
  if(!free){LIA.idle=0;LIA.next=LIA.wet>0?1.6:9;}else LIA.idle+=dt;
  if(free&&!S.id&&LIA.idle>LIA.next){LIA.next=LIA.idle+9+Math.random()*9;const held=heldItem(),r=Math.random(),low=needs().rest<35;
    if(LIA.wet>0){LIA.go('shiver',3.4);LIA.next=LIA.idle+6;}else if(low&&r<.6)LIA.go('yawn',2.8);else if(held)LIA.go(...(r<.5?['look',4.2]:['hold',3.5]));
    else LIA.go(...(r<.17?['stretch',3.4]:r<.33?['tap',3.6]:r<.5?['nails',5]:r<.67?['rock',5.5]:r<.8?['head',3]:r<.9?['yawn',2.8]:['look',4.2]));if(LIA.last===S.id&&!held&&!LIA.wet)LIA.go('look',4.2);LIA.last=S.id;}
  const k=PLAY.run(S,dt,!free);if(!S.id){if(LIA.mo!=null){U.uMouth.value=LIA.mo;LIA.mo=null;}LIA.P=null;return l0(T,dt,st,...r);}
  const P=LIA.zero();LIA.A[S.id](P,S.t,S);if(st.held||heldItem()){P.rk=0;}LIA.P=P;LIA.kk=k;const y=st.headYaw,p=st.headPitch;st.headYaw=(y||0)+P.h[0]*k;st.headPitch=(p||0)+P.h[1]*k;
  if(P.m>=0&&k>.5){if(LIA.mo==null)LIA.mo=U.uMouth.value;U.uMouth.value=P.m;}else if(LIA.mo!=null){U.uMouth.value=LIA.mo;LIA.mo=null;}
  l0(T,dt,st,...r);st.headYaw=y;st.headPitch=p;};
 littleHeld=function(T,dt,st,...r){h0(T,dt,st,...r);if(LIA.P&&T===TOON.av&&LIA.S.id)LIA.put(T,LIA.P,LIA.kk);};}
LIA.A.hold=(P,t,S)=>{LIA.A.tap(P,t,S);P.rk=0;};
/*NEXT*/
