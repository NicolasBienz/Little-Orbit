/* ---------- your own people (13f5) ---------- recruits in blue: freed from the Pits, they stand guard at places you took, push the cart and come along
   wzFriend({at,h,lv,post stands there,follow i comes along,jail,haul,role,man}) = a soldier of 13f2's kind that isn't an enemy (E.ally): he throws water balloons at what comes near and can't be hurt. wzFree(E) out of the cage.
   Those who come along are kept in PW.S('sparta').men [{n name, x soldiers beaten}]; S.go how many you take (0..2). Their level (1..5) is how hard and how often they throw. */
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=Math.sin,_a=V(),_b=V(),_u=V(),rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)];
const NAMES=['Pistachio','Lunk','Bobble','Teaspoon','Gus','Marbles','Doorstop','Noodle','Biscuit','Wobbly','Turnip','Flapjack','Socks','Pudding'];
const TALK=['Behind you! No, wait, that\'s a bush.','My first war!','I had a nap in 1928. Lovely.','Do we get lunch?','Which end is the wet one?','I\'m helping!','Left foot, other left foot…'];
window.wzMenLv=m=>1+Math.min(4,Math.floor(Math.sqrt((m.x||0)/6)));
const foeNear=(p,r)=>{let b=null,bd=r;for(const E of SP.list){if(E.dead||E.ally||E.boss||E.gone||E.role==='lock'||E.role==='tower'||E.st==='bub')continue;if(E.mode!=='chase'&&!(E.sq&&E.sq.mode==='fight')&&E.role!=='cat')continue;const d=wzDist(E.p,p);if(d<bd){bd=d;b=E;}}return b;};
const walk=(E,to,v,dt)=>{const d=wzToward(E.p,to,_a);if(d<.35)return 0;const s=Math.min(v,d*2.6);wzSteer(E,_a.clone(),s,dt,7);return s;};
const face=(E,to,dt)=>{wzToward(E.p,to,_a);if(_a.lengthSq()>.5){E.h.lerp(_a,Math.min(1,dt*6));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();}};
const throwW=(E,F)=>{const p=E.p.clone().multiplyScalar(R+(E.alt||0)+1.35).addScaledVector(E.h,.4),q=F.api.pos(),T=.35+p.distanceTo(q)*.035,u=E.p,v=q.clone().sub(p).divideScalar(T).addScaledVector(u,4.5*T*1);const l=E.man?wzMenLv(E.man):Math.min(4,1+Math.floor(E.lv/3)),s=wzShot({p,v,k:'own',g:9,r:.10,T:T+.4,by:1});s.F=F;s.tick=(s,dt)=>{wzPutAt('ballB',s.p.clone(),_a.copy(s.v).normalize().clone(),_u.copy(s.p).normalize().clone());if(s.t>=T||F.dead||F.gone){if(!F.dead&&!F.gone){const n=F.sq&&F.sq.mode;F.api.hit({dmg:.8*wzHpK(E.lv)*(.6+.35*l),p:s.p.clone(),dir:_b.copy(s.v).normalize().clone(),k:'friend',spot:null,kb:.3,burst:1});if(F.dead&&E.man){E.man.x=(E.man.x||0)+1;PW.save();}}wzBurst(s.p,_u.copy(s.p).normalize().clone(),{big:.35});return true;}return false;};wzFoeSnd(p,'whoosh-fast-soft',.35,1.2,26);};
function tick(E,dt,near,dc){const C=WZ.C,me=C.me;E.t+=dt;let sp=0;if(E.st==='shoot'&&E.t>.55)wzGo(E,'idle');if(E.st==='cheer'&&E.t>E.T)wzGo(E,'idle');if(E.gone)return true;if(!near&&E.fol==null&&!E.push2)return false;
  if(E.alt>0&&!E.jail){E.fallV-=14*dt;E.alt=Math.max(0,E.alt+E.fallV*dt);if(!E.alt)E.fallV=0;}
  if(E.jail){if(me&&E.st==='idle'&&wzDist(me,E.p)<16&&(E.ct=(E.ct||0)-dt)<0){E.ct=rnd(5,3);wzGo(E,'cheer',1.6);if(Math.random()<.5)wzSay(E,pick(['Over here!','The lock! Hit the lock!','They only feed us soup!','Psst! Wet one!']),1);face(E,me,1);}}
  else if(E.push2!=null){sp=E.push2;}
  else if(E.fol!=null&&me){const n=E.fol,to=wzAt(me,fp.f,n?-1.6:1.6,-1.7-.3*n),d=wzDist(E.p,to);if(d>34){E.p.copy(to);E.alt=2;E.fallV=0;}const F=C.out&&!C.ign?foeNear(E.p,20):null;if(d>(F?6:2.2)||E.mvn&&d>.7){E.mvn=1;sp=walk(E,to,d>7?6.6:d>3?4.4:2.2,dt);}else{E.mvn=0;if(F)face(E,F.p,dt);}shootAt(E,F,dt);if(C.vel.length()<.3&&!F&&(E.tk=(E.tk??20)-dt)<0){E.tk=rnd(50,25);wzSay(E,pick(TALK),1);}}
  else{const F=foeNear(E.p,15);if(E.post&&wzDist(E.p,E.post)>.6)sp=walk(E,E.post,2,dt);else if(F)face(E,F.p,dt);else if(E.ph0)face(E,E.ph0,dt*.4);shootAt(E,F,dt);if(E.act){const v=E.act(E,dt,C);if(v>0)sp=v;}}
  E.sp=sp;E.ph+=dt*sp*3.2;if(near)spPose(E,dt,sp);return false;}
const shootAt=(E,F,dt)=>{E.cool-=dt;if(!F||E.cool>0||E.st!=='idle')return;const l=E.man?wzMenLv(E.man):2;E.cool=rnd(2.4,1.7)-.18*l;wzGo(E,'shoot',.55);face(E,F.p,.2);throwW(E,F);};
window.wzFriend=o=>{const E=wzMake(o.role||'rec',o.at,o.lv||1,{h:o.h,tick});const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);E.ally=1;E.role=o.role||'rec';E.jail=o.jail;E.man=o.man;E.fol=o.follow;if(o.post&&!o.jail){E.post=E.p.clone();E.ph0=wzAt(E.p,E.h,0,30);}if(o.act)E.act=o.act;return E;};
window.wzFree=E=>{E.jail=0;wzGo(E,'cheer',2.4);wzSay(E,pick(['Free! And hungry!','I owe you a sandwich!','Fresh air! Smells of socks!']),1);const M=wzMen();if(M.length<6){const used=new Set(M.map(m=>m.n)),n=pick(NAMES.filter(n=>!used.has(n)));M.push({n,x:0});const s=PW.S('sparta');if(s.go==null)s.go=1;PW.save();toast(n+' joins you',true);}setTimeout(()=>{if(E.gone||!SP.live)return;E.act=(E,dt)=>{};wzBring();E.post=wzAt(E.p,E.h,rnd(2,-2),3.5);E.ph0=wzAt(E.p,E.h,0,40);},2600);};
window.wzMen=()=>{const s=PW.S('sparta');return s.men||(s.men=[]);};
/* those who come along are with you */
window.wzBring=()=>{const s=PW.S('sparta'),M=wzMen(),n=Math.min(M.length,s.go||0,PW.rank('sparta')>=5?2:1);for(const E of[...SP.list])if(E.fol!=null)wzRemove(E);if(!fp||fp.inRocket&&!SP.live)return;for(let i=0;i<n;i++){const m=M[i],E=wzFriend({at:wzAt(fp.p,fp.f,i?-1.6:1.6,-1.8),h:fp.f,follow:i,man:m,lv:wzMenLv(m)});E.nm=m.n;}};
wzKind('ballB',K=>{K.ball(0,0,0,.11,.115,.12,bm(BM.satin,0x4ab0f2),{seg:16});K.ball(0,0,-.12,.03,.03,.03,bm(BM.satin,0x2f78b8),{seg:8});},12);
}
