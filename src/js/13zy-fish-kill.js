/* ---------- fish die when you hit them with anything that does damage (the user's rule of 28 Dec: no spear needed) ----------
   Home's winged fish (08) and the small fish of Atlantis (13m5: FKL.SEA). While you hold a tool or a weapon (or the bare hand's water shot), the fish near you stand in ENEMIES (`en`, refilled every .3 s), so axe, pickaxe, every melee weapon,
   guns, throws and blasts hit them by themselves. Hammer, hoe, spear and drill have no blow of their own there, and while you swim most weapons rest: then a left click strikes the nearest fish in front (FKL.strike).
   FKL.kill(F): the fish's place is empty for 5 to 10 minutes, its body turns belly up, floats to the surface (`DEAD`) and comes to you once you're within 3.2 m; bag full: it goes on floating, 3 minutes at most.
   What you get: the same bag item as before, its key with '_d' at the end (dead: hangs still in the hands, FHD.life 0) + 2 food; in Atlantis 1 'ffish'. A right click on a live fish strikes with what you hold; with a spear in the bag it still reaches 6 m. */
var FKL={dead:[],en:[],t:0};
{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),SEA=FKL.SEA=new Set(['sardine','clown','btang','ytang','angel','butter','idol','anthias','parrot','grouper','barra','tuna','puffer','lion','lantern','angler']),TOOL=new Set(['axe','pickaxe','hammer','hoe','spear','drill','chainsaw']);
const armed=FKL.armed=()=>{const h=heldItem();if(!h)return wgCanShoot()?'water':null;if(TOOL.has(h))return'melee';const k=wrmKind(h);return k==='gun'||k==='melee'||k==='throw'?k:null;};
const chest=()=>fp.p.clone().multiplyScalar(R+(fp.y||0)+1);
/* a blade goes out level from his chest and a fish lies lower: near you it counts as if it were just under the surface */
const near=(q,o)=>{if(!fp)return q;const k=armed(),hd=heldItem();if(k!=='melee'||hd==='kunai'||hd==='shuriken')return q;const c=chest(),up=fp.p,v=q.clone().sub(c),h=v.dot(up),d=v.addScaledVector(up,-h).length();return d<3.2&&h<-1&&h>-3?o.copy(q).addScaledVector(up,-1-h):q;};
const ball=(q,r)=>(a,b,rad)=>{const d=b.clone().sub(a),l=d.lengthSq()||1e-9,t=Math.max(0,Math.min(1,q().clone().sub(a).dot(d)/l)),p=a.clone().addScaledVector(d,t);return p.distanceTo(q())<r+rad?{p,n:p.clone().sub(q()).normalize(),spot:''}:null;};
const entry=(pos,hit,r)=>{const o=V();return{r,nof:1,fishy:1,pos:()=>near(pos(),o),test:ball(pos,r),hit};};
const clear=()=>{for(const E of FKL.en){const i=ENEMIES.indexOf(E);if(i>=0)ENEMIES.splice(i,1);}FKL.en.length=0;};
/* ---- the body ---- */
const redo=()=>{saveProfile();hotSig='';renderHot();try{renderInv();}catch(e){}};
const puff=p=>{try{oxBub(p.clone(),{n:7,sp:.22});}catch(e){}try{sample('impact-light-soft',{g:.4,rate:1.5});sample('props-splash',{g:.25,rate:1.35});}catch(e){}};
FKL.kill=(F,o={})=>{if(!F||F.gone)return null;const m=F.m,i=m.userData.fk||0,b=fishMake(i);b.scale.copy(m.scale);b.position.copy(m.position);b.quaternion.copy(m.quaternion);b.userData.fk=i;b.traverse(q=>{q.raycast=()=>{};});scene.add(b);
 F.gone=Date.now()+(300+Math.random()*300)*1000;m.visible=false;puff(m.position);
 FKL.dead.push({m:b,g:F.g||0,t:0,p:F.p.clone(),y:F.y,f:F.f.clone(),k:o.dir?Math.min(1.6,o.kb||1):0,d:(o.dir||F.f).clone(),st:state,w:Math.random()*9});return{ko:1};};
const take=D=>{const k=fishCatch(D,1);if(!k){D.wait=D.t+4;return false;}profile.res.food=(profile.res.food||0)+2;redo();toast(`Caught a ${nameOf(k).toLowerCase()} · +2 food`,true);return true;};
const off=i=>{scene.remove(FKL.dead[i].m);FKL.dead.splice(i,1);};
const M4=new THREE.Matrix4(),flo=dt=>{for(let i=FKL.dead.length-1;i>=0;i--){const D=FKL.dead[i];D.t+=dt;if(D.st!==state||D.t>180){off(i);continue;}const up=D.p,bed=groundH(D.p),wet=waterDist(D.p)<0,top=wet?-.36:bed+.06;
  if(D.k>.02){D.d.addScaledVector(up,-D.d.dot(up)).normalize();const n=D.p.clone().addScaledVector(D.d,D.k*dt/R).normalize();if(waterDist(n)<0||!wet)D.p.copy(n);D.k*=Math.exp(-3*dt);}
  const u=ss01(.05,.8,D.t);D.y+=(top+.025*Math.sin(D.t*1.9+D.w)-D.y)*Math.min(1,dt*(1+1.6*u));D.f.addScaledVector(up,-D.f.dot(up)).normalize().applyAxisAngle(up,.10*dt);
  const x=V().crossVectors(up,D.f).normalize(),m=D.m;m.quaternion.setFromRotationMatrix(M4.makeBasis(x,up,D.f)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI*u+.10*Math.sin(D.t*1.6+D.w)));m.position.copy(D.p).multiplyScalar(R+D.y);
  if(m.userData.pose)m.userData.pose({ph:D.t*7*(1-u),amp:.09*(1-u),turn:.15,fold:.25+.4*u,flap:.1,flop:u,look:[0,0],bl:1});
  if(!fp||fp.inRocket||D.t<.75||D.t<(D.wait||0))continue;const c=chest(),l=m.position.distanceTo(c);
  if(D.go){D.go+=dt/.32;m.position.lerp(c,Math.min(1,D.go*D.go));m.scale.multiplyScalar(1-.25*Math.min(1,D.go)*Math.min(1,dt*10));if(D.go>=1){D.go=0;if(take(D))off(i);}}else if(l<3.2)D.go=.01;}};
/* ---- the small fish of the sea ---- */
let last=-9;const seaKill=(S,i,p)=>{const t=performance.now()/1000;if(S.dead[i]||t-last<.3)return null;last=t;S.dead[i]=FSH.t+300;puff(p);try{fshScare(p,5,1);}catch(e){}profile.res.ffish=(profile.res.ffish||0)+1;redo();toast('Caught a fish',true);return{ko:1};};
/* ---- who stands near enough to be hit ---- */
const fill=()=>{clear();if(!fp||fp.inRocket||flight||!armed())return;const far=armed()==='melee'?7:30,c=chest();
 if(state.water&&state.water.sea){if(typeof FSH==='undefined'||!FSH.ready)return;const L=[];for(const S of FSH.sc){if(!S.on||!SEA.has(S.kind)||S.c.distanceTo(c)>S.rad+far+4)continue;for(let i=0;i<S.n;i++){if(S.dead[i])continue;const j=i*3,d=(S.P[j]-c.x)**2+(S.P[j+1]-c.y)**2+(S.P[j+2]-c.z)**2;if(d<far*far)L.push([d,S,i]);}}
  L.sort((a,b)=>a[0]-b[0]);for(const[,S,i]of L.slice(0,14)){const q=V(),pos=()=>q.set(S.P[i*3],S.P[i*3+1],S.P[i*3+2]);FKL.en.push(entry(pos,()=>seaKill(S,i,pos()),Math.max(.25,S.L[i]*.5)));}}
 else for(const F of fishes)if(!F.gone&&F.m.visible&&F.m.position.distanceTo(c)<far)FKL.en.push(entry(()=>F.m.position,h=>FKL.kill(F,{dir:h.dir,kb:h.kb}),.42));
 ENEMIES.push(...FKL.en);};
/* the nearest fish in front, within arm's reach */
FKL.strike=(reach=2.6)=>{if(!fp)return false;FKL.t=0;fill();const c=chest(),d=camera.getWorldDirection(V());let b=null,bd=reach;for(const E of FKL.en){const p=E.pos().clone().sub(c),h=p.dot(fp.p),flat=fp.swim?p:p.addScaledVector(fp.p,-h),l=flat.length()-E.r;if(Math.abs(h)>3||l>bd)continue;const f=fp.swim?d:d.clone().addScaledVector(fp.p,-d.dot(fp.p)).normalize();if(l>.35&&flat.normalize().dot(f)<.72)continue;b=E;bd=l;}
 if(!b)return LIV.strike(reach);/* no fish: another animal (11c) */const r=b.hit({dmg:2,dir:d.clone(),kb:1});if(r&&typeof MZHIT==='undefined')try{sample('impact-deep-hard',{g:.25,rate:1.7});}catch(e){}return!!r;};
let busy=0;const soon=(ms,own)=>{const n=performance.now();if(n<busy)return;busy=n+430;if(!own)toolWhoosh();setTimeout(()=>{if(fp&&!fp.inRocket&&!dlg)FKL.strike();},ms);};
{const f0=fpInteract;fpInteract=function(how){if(how==='click'&&fp&&!fp.inRocket&&!fp.sit&&!dlg&&armed()==='melee'){const h=heldItem();if(fp.swim||h==='hammer'||h==='hoe'||h==='spear'||h==='drill')soon(fp.swim?130:h==='spear'?230:390,!fp.swim);}return f0(how);};}
for(const X of[typeof WPN!=='undefined'?WPN:null,typeof GUN!=='undefined'?GUN:null])if(X&&X.press){const p0=X.press;X.press=function(...a){if(fp&&fp.swim&&X===WPN&&heldItem()&&WPN.W[heldItem()])soon(130);return p0.apply(this,a);};}
/* a right click on one */
{const s0=spearFish;spearFish=function(F){if(profile.res.spear>0)return s0(F);/* on its point, 13zx-toolswing */const a=armed();if(a!=='melee'&&a!=='throw')toast('Hit it with any tool or weapon');else if(!FKL.strike())toast('Step closer to hit it');};}
{const l0=FHD.life;FHD.life=f=>f&&f.d?0:l0(f);}
FKL.tick=dt=>{if(FKL.dead.length)flo(dt);if((FKL.t-=dt)<0){FKL.t=.3;if(FKL.en.length||fp)fill();}};
}
