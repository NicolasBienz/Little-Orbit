/* ---------- The Maze, above ground: rooms of their own (13h9b to 13h9e) ----------
   The surface's maze (13h) gets rooms with something to do in them. This file: where they are, their doors and gates, and what every kind can use. 13h9c the lairs of the mini bosses, 13h9d the other rooms,
   13h9e chests, mimics and what the monsters are up to.
   - st.mzRm = the rooms of a maze [{t kind, c cells, q the cells' sides with a door [[c,n]...] (the first is the front), s seed, x what has happened there}], planned once from the maze's seed (MZRcarve, called at the end of mzCarve), so a maze
     from an old save gets them too; they keep clear of the landing, the Heart, the halls, the Red Monster and of every chest that already stands there. Closing a room's walls may cut something off: MZRcarve then opens a way.
   - A kind: MZRM.K[t] = {w, h cells, n how many, d doors, min metres from the landing, go: monsters may come in, build(Q): puts it there a step a frame (Q.step(f)), tick(Q,dt)}. Shapes: MZRM.shape(k, K=>…) drawn flat round the room's
     middle, front towards +z, bent to the planet when made. A room is there while you're within 66 m of it (off beyond 84, and while you're in the Depths).
   - Q = a room that is there: {r record, W its frame, g group, hx, hz half its size, in (you're in it), near m}, Q.put(shape,x,z,{a,y,plain,g}) Q.so(x,z,r,h) solid Q.use({x,z,r,t,use}) Q.hit({x,z,y,r,hit}) Q.step(f)
     Q.gates [{g,open,y}], Q.gate(open), Q.plat(x,z,hx,hz,y) something to stand on, Q.rise(tier,o) a chest out of the floor, Q.save().
   - Test: MZRM.go('king') puts you before the first room of a kind; MZRM.check(n) plans n mazes and looks for places you can't reach. */
var MZRM=globalThis.MZRM={K:{},on:[],st:null,plats:[],cd:new Map()};
/* which room a cell of this maze belongs to (built with the walls) */
function MZRcarve(st,C){
 const G=mzGrid(),N=MZ_N,R0=100,V=THREE.Vector3,v=new V(),w=new V(),{open,safe,boss}=C,KD=MZRM.K,plan=!st.mzRm||st.mzRmV!==1,of=new Map(),land=new V(...st.landing),heart=new V(...st.mzHeart),bc=st.mzBoss?new V(...st.mzBoss):null;
 if(plan&&!Object.keys(KD).length)return;const rnd=mzRand((st.mazeSeed^0x3c6ef372)>>>0);for(let i=0;i<5;i++)rnd();
 const cen=c=>{v.set(0,0,0);for(const q of c)v.add(mzCellDir(q,w));return v.clone().normalize();},m=(a,b)=>a.angleTo(b)*R0;
 const wall=r=>{const s=new Set(r.c);for(const c of r.c)for(let k=0;k<4;k++){const n=G.nb[c*4+k],e=mzEdge(c,n);if(s.has(n))open.add(e);else open.delete(e);}for(const[a,b]of r.q)open.add(mzEdge(a,b));},claim=r=>{for(const c of r.c)of.set(c,r);};
 if(plan){const L=st.mzRm=[],items=Object.entries(st.items).filter(([,i])=>i.type!=='mzsafe'&&i.p).map(([,i])=>new V(...i.p)),halls=(st.mzHalls||[]).map(h=>new V(...h)),taken=new Set();st.mzRmV=1;
  const want=[];for(const t in KD)for(let i=0;i<KD[t].n;i++)if(!KD[t].end)want.push([KD[t].w*KD[t].h+rnd()*.9-(i?1.5:0),t]);want.sort((a,b)=>b[0]-a[0]);let soon=3;
  for(const[,t]of want){const D=KD[t];let ok=null;for(let k=0;k<420&&!ok;k++){const turn=Math.floor(rnd()*4),wi=turn&1?D.h:D.w,hj=turn&1?D.w:D.h,f=Math.floor(rnd()*6),i0=1+Math.floor(rnd()*(N-wi-1)),j0=1+Math.floor(rnd()*(N-hj-1)),i1=(i0+wi/2)/N*2-1,j1=(j0+hj/2)/N*2-1;
    /* near a corner of the grid cells are no squares any more */if(Math.abs(i1)>.6&&Math.abs(j1)>.6)continue;const c=[];let good=true;for(let i=-1;i<=wi&&good;i++)for(let j=-1;j<=hj;j++){const q=f*N*N+(i0+i)*N+j0+j,core=i>=0&&j>=0&&i<wi&&j<hj;if(i0+i<0||j0+j<0||i0+i>=N||j0+j>=N){if(core)good=false;continue;}if(boss.has(q)||safe.has(q)||taken.has(q)){good=false;break;}if(core)c.push(q);}if(!good)continue;
    const o=cen(c),half=Math.hypot(wi,hj)*2.8,far=m(o,land);if(far<(D.min||28)+half*.5||m(o,heart)<half+11||bc&&m(o,bc)<BOSS_ROOM+half+3)continue;if(soon>0&&!D.min&&k<200&&far>62)continue;
    if(halls.some(h=>m(o,h)<half+8)||items.some(p=>m(o,p)<half+2)||k<260&&L.some(r=>r.t===t&&m(cen(r.c),o)<75))continue;
    /* the front is the side `turn`: 0 +j, 1 +i, 2 -j, 3 -i; then its right, its left, its back */const sd=[2,0,3,1],mid=s=>{const e=s<2?[s===0?wi-1:0,Math.floor(hj/2)]:[Math.floor(wi/2),s===2?hj-1:0],q=f*N*N+(i0+e[0])*N+j0+e[1];return[q,G.nb[q*4+s]];},q=[];for(const x of(D.d||[0])){const p=mid(sd[(turn+x)%4]);if(!boss.has(p[1]))q.push(p);}
    if(!q.length||mzSideTo(...q[0])!==sd[turn])continue;ok={t,c,q,s:Math.floor(rnd()*1e6),x:{}};if(!D.min&&far<=62)soon--;}
   if(ok){L.push(ok);for(const q of ok.c)taken.add(q);}}
 }
 for(const r of st.mzRm)if(!r.e){wall(r);claim(r);}
 /* what can't be reached any more gets a way: through a plain wall if there's one, else through the wall of a room that isn't a lair */
 {const seen=new Uint8Array(G.C),q=[];const from=c=>{seen[c]=1;q.push(c);while(q.length){const a=q.pop();for(let s=0;s<4;s++){const n=G.nb[a*4+s];if(!seen[n]&&open.has(mzEdge(a,n))){seen[n]=1;q.push(n);}}}};from(mzCellOf(land));
  for(let pass=0;pass<2;pass++)for(let more=true;more;){more=false;for(let c=0;c<G.C;c++){if(seen[c]||boss.has(c))continue;for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(!seen[n]||boss.has(n))continue;const a=of.get(c),b=of.get(n);if(a||b){if(!pass)continue;const r=a||b;if(KD[r.t]&&KD[r.t].lair||r.q.length>5)continue;if(plan)r.q.push(a?[c,n]:[n,c]);}open.add(mzEdge(c,n));from(c);more=true;break;}}}}
 /* the small ones, at dead ends: single chests, and vaults behind a cracked wall */
 if(plan){const E=[],used=Object.values(st.items).filter(i=>i.p&&i.type!=='mzsafe').map(i=>new V(...i.p));for(let c=0;c<G.C;c++){if(of.has(c)||safe.has(c)||boss.has(c))continue;const o=[0,1,2,3].filter(k=>open.has(mzEdge(c,G.nb[c*4+k])));if(o.length===1&&!of.has(G.nb[c*4+o[0]]))E.push([c,G.nb[c*4+o[0]]]);}
  for(const t in KD)if(KD[t].end)for(let i=0;i<KD[t].n;i++)for(let k=0;k<260&&E.length;k++){const[c,n]=E[Math.floor(rnd()*E.length)],o=mzCellDir(c,new V()),l=m(o,land);if(l<24||(i<1&&l>70&&k<150)||used.some(p=>m(p,o)<(k<150?24:14)))continue;used.push(o);st.mzRm.push({t,c:[c],q:[[c,n]],s:Math.floor(rnd()*1e6),x:{},e:1});break;}}
 const crk=new Set();for(const r of st.mzRm)if(r.e){claim(r);if(KD[r.t]&&KD[r.t].crack&&!r.x.o){const e=mzEdge(...r.q[0]);open.delete(e);crk.add(e);}}
 C.rooms=of;of.crk=crk;MZRM.cd.set(st.mazeSeed,of);if(MZRM.cd.size>4)MZRM.cd.delete(MZRM.cd.keys().next().value);}
/* asked by 13zx-maze when it lays the walls: is this cell in a room (wide floor, an arch at its doors)? is this side one of their doors? */
function MZRMcell(st,c){const m=MZRM.cd.get(st.mazeSeed),r=m&&m.get(c);return!!r&&!r.e;}
/* a room with a floor of its own: no old slabs there */function MZRMown(st,c){const m=MZRM.cd.get(st.mazeSeed),r=m&&m.get(c);return!!r&&!!(MZRM.K[r.t]&&MZRM.K[r.t].floor);}
/* a cracked wall: 13h9e draws it and breaks it, nobody else puts one there */function MZRMcrk(st,e){const m=MZRM.cd.get(st.mazeSeed);return!!m&&!!m.crk&&m.crk.has(e);}
function MZRMany(st,c){const m=MZRM.cd.get(st.mazeSeed);return!!m&&m.has(c);}
{
const V3=THREE.Vector3,PI=Math.PI,_a=new V3(),_b=new V3(),_c=new V3(),X=MZRM,at=(...a)=>MZRN.at_(...a),snd=(n,g=.5,o={})=>{try{sample(n,{g,...o});}catch(e){}};X.snd=snd;
/* the monsters stay out of these */
const nogo=st=>{const s=new Set();for(const r of st.mzRm||[])if(!r.e&&!(X.K[r.t]&&X.K[r.t].go))for(const c of r.c)s.add(c);return s;};
/* ================= shapes: flat, bent when made ================= */
const SH=X.SH={};X.shape=(k,f)=>{SH[k]=f;};
const bend=g=>{const P=g.attributes.position,n=P.count,r=[];const Q=g.attributes.normal,v=new V3(),u=new V3(),q=new THREE.Quaternion(),up=new V3(0,1,0);for(let i=0;i<n;i++){v.set(P.getX(i),0,P.getZ(i));const y=P.getY(i);v.y=R0;u.copy(v).normalize();P.setXYZ(i,u.x*(R0+y),u.y*(R0+y)-R0,u.z*(R0+y));if(!Q.isInterleavedBufferAttribute){q.setFromUnitVectors(up,u);v.set(Q.getX(i),Q.getY(i),Q.getZ(i)).applyQuaternion(q);Q.setXYZ(i,v.x,v.y,v.z);}}g.boundingSphere=null;g.boundingBox=null;g.computeBoundingSphere();return g;},R0=100;
const geo=X.geo=k=>{const g=zxGeo('mzs|'+k,SH[k]);if(!g.userData.bent){g.userData.bent=1;bend(g);if(k==='goo'){/* soft waves instead of flat squares */const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){if(Math.abs(N.getY(i))<.8||P.getY(i)>.33)continue;const x=P.getX(i),z=P.getZ(i),s=Math.sign(N.getY(i)),a=.16*Math.sin(z*1.9+x*.6),b=.16*Math.sin(x*1.7-z*.8),l=Math.hypot(a,1,b);N.setXYZ(i,s*a/l,s/l,s*b/l);}}}return g;};
const mesh=X.mesh=(k,plain)=>{const g=geo(k),m=plain?zxMesh(g):zxInked(g);m.castShadow=false;m.traverse(o=>{if(o.isMesh)o.castShadow=false;});return m;};
{const j0=MZRN.jobs;MZRN.jobs=L=>{if(j0)j0(L);for(const k in SH)L.push(()=>zxSmooth(geo(k)));};}
/* ================= the gate of a lair, and the house over it ================= */
MZRN.shape('sgate',K=>{const I=cM(0x4a4244),B=cM(0x6a6064),Z=cB(0xb08a48);for(let i=-4;i<=4;i++){K.tube([[i*.47,.42,0],[i*.47,3,0],[i*.47,6.3,0]],.075,7,I);K.push();K.mv(i*.47,0,0);K.lathe([[.001,-.02],[.095,.32],[.06,.46]],7,B,{cap:0});K.pop();}for(const y of[.8,1.9,3.0,4.1,5.2]){K.box(4.3,.15,.13,I,{y,b:.02,bot:1});for(let i=-4;i<=4;i++)for(const s of[1,-1])K.ball(i*.47,y+.075,s*.075,.055,.055,.035,B,{seg:6});}for(const s of[1,-1]){K.push();if(s<0)K.ry(PI);K.mv(0,2.62,.12);K.push();K.rx(PI/2);K.lathe([[.66,0],[.66,.06],[.55,.10],[.001,.10]],22,Z,{cap:0});K.pop();for(const e of[1,-1])K.ball(e*.2,.08,.11,.11,.13,.05,cS(0x181014),{seg:9});for(let i=-2;i<3;i++)K.box(.12,.20,.06,cS(0xf4ecd4),{x:i*.14,y:-.40,z:.11,b:.02});K.pop();}});
MZRN.shape('shouse',K=>{const S=()=>bm(BM.rock,K.pick(MZX_ST)),L=5.4;for(let j=0;j<5;j++){let x=-L/2;const y=7.0+j*1.02;while(x<L/2-.05){let l=1.0+K.r(.5);if(L/2-x-l<.5)l=L/2-x;K.rt(.1,.9);K.box(l-.03,1.0,1.98,S(),{x:x+l/2,y,b:.06,bot:1});x+=l;}}
 K.box(5.9,.30,2.3,bm(BM.rock,0x5e5a58),{y:6.86,b:.06,bot:1});K.box(5.9,.34,2.3,bm(BM.rock,0x5e5a58),{y:12.1,b:.06,bot:1});for(const z of[.85,-.85])for(let i=0;i<4;i++){K.rt(.1,.9);K.box(.86,.92,.52,S(),{x:-2.35+i*1.566,y:12.44,z,b:.06,bot:1});}
 for(const s of[1,-1]){for(const x of[-2.3,2.3])K.tube([[x,6.9,s*1.0],[x,7.9,s*1.18],[x,8.6,s*1.0]],.16,8,cM(0x4a4244));K.push();if(s<0)K.ry(PI);K.mv(0,9.55,1.0);K.push();K.rx(PI/2);K.lathe([[1.52,-.05],[1.52,.10],[1.36,.18],[1.30,.10],[.001,.10]],34,cB(0xb08a48),{cap:0});K.pop();K.push();K.rx(PI/2);K.lathe([[1.29,.13],[.001,.13]],30,cS(0x3a2450),{cap:0});K.pop();K.pop();}});
/* ================= a room comes and goes ================= */
const frame=r=>{const o=new V3();for(const c of r.c)o.add(mzCellDir(c,_a));o.normalize();const[a,b]=r.q[0],S=MZRN.side(a,mzSideTo(a,b)),z=S.z.clone().addScaledVector(o,-S.z.dot(o)).normalize(),x=new V3().crossVectors(o,z);let hx=0,hz=0;const G=mzGrid(),s=new Set(r.c);for(const c of r.c)for(let k=0;k<4;k++)if(!s.has(G.nb[c*4+k]))for(const P of G.cor[c*4+k]){_a.copy(P).multiplyScalar(R0/P.dot(o));hx=Math.max(hx,Math.abs(_a.dot(x)));hz=Math.max(hz,Math.abs(_a.dot(z)));}return{W:{o,x,z},hx,hz};};
const loc=X.loc=(Q,p,out={})=>{const d=p.dot(Q.W.o),k=R0/d;out.x=p.dot(Q.W.x)*k;out.z=p.dot(Q.W.z)*k;return out;};
function make(r){const D=X.K[r.t];if(!D)return null;const F=frame(r),Q={r,D,...F,g:new THREE.Group(),q:[],th:[],sol:[],en:[],pl:[],lamps:[],gates:[],t:0,in:false,near:99,d:F.W.o.clone(),ws:state};scene.add(Q.g);
 Q.step=f=>{Q.q.push(f);};
 Q.put=(k,x=0,z=0,o={})=>{const m=(o.g||(SH[k]?mesh:MZRN.mesh))(k,o.plain);MZRN.set(m,Q.W,x,z,o.y||0,o.a||0);if(o.s)m.scale.setScalar(o.s);Q.g.add(m);return m;};
 Q.so=(x,z,rr,h=2)=>{const e=new THREE.Object3D();e.position.copy(MZRN.at(Q.W,x,z));Q.sol.push({g:e,r:rr,h});MZRN.solids.push(Q.sol[Q.sol.length-1]);return Q.sol[Q.sol.length-1];};
 Q.unso=s=>{for(const L of[Q.sol,MZRN.solids]){const i=L.indexOf(s);if(i>=0)L.splice(i,1);}};
 Q.use=o=>{const h=MZRN.add({p:o.p||MZRN.at(Q.W,o.x||0,o.z||0),r:o.r||2.2,t:o.t,use:o.use});Q.th.push(h);return h;};
 Q.hit=o=>{const p=o.p||MZRN.at(Q.W,o.x||0,o.z||0,o.y==null?1:o.y),e={r:o.r||.5,wall:o.wall,pos:o.pos||(()=>p.clone()),hit:o.hit};ENEMIES.push(e);Q.en.push(e);return e;};
 Q.unhit=e=>{for(const L of[Q.en,ENEMIES]){const i=L.indexOf(e);if(i>=0)L.splice(i,1);}};
 Q.plat=(x,z,hx,hz,y,o={})=>{const p={Q,x,z,hx,hz,y,...o};Q.pl.push(p);X.plats.push(p);return p;};
 Q.lamp=(x,z,y=2.6)=>{const l={w:MZRN.at(Q.W,x,z,y),k:'mzs'+r.c[0]+'_'+Q.lamps.length};Q.lamps.push(l);};
 Q.at=(x,z,y=0)=>MZRN.at(Q.W,x,z,y);Q.save=()=>{X.sv=2;};
 Q.gate=o=>{for(const g of Q.gates){if(g.open===o)continue;g.open=o;g.v=0;const p=g.g.position;if(o){MZ.open.add(g.e);if(g.box.parent)g.box.parent.remove(g.box);at('mechanical-ratchet-heavy',p,{g:.8,rate:.9,far:70});}else{MZ.open.delete(g.e);MZ.wg.add(g.box);at('mechanical-latch-heavy',p,{g:.9,rate:.7,far:70});}}};
 Q.rise=(tier,o={})=>rise(Q,tier,o);
 if(D.lair)for(const[a,b]of r.q)Q.step(()=>gate(Q,a,b));D.build(Q);return Q;}
function gate(Q,a,b){const S=MZRN.side(a,mzSideTo(a,b)),g=new THREE.Group();MZRN.set(g,S);const m=MZRN.mesh('sgate');m.scale.x=(S.len-1.2)/4.4;g.add(m);m.position.y=6.55;const h=MZRN.mesh('shouse');h.scale.x=S.len/5.6;g.add(h);const s=Q.D.sign&&MZRN.mesh(Q.D.sign);if(s)for(const k of[1,-1]){const e=k>0?s:s.clone();e.position.set(0,9.55,k*1.14);if(k<0)e.rotation.y=PI;g.add(e);}Q.g.add(g);
 const box=new THREE.Mesh(BX||(BX=new THREE.BoxGeometry(5.6,8,.5)));box.visible=false;box.position.copy(g.position).addScaledVector(S.o,4);box.quaternion.copy(g.quaternion);box.updateMatrixWorld();Q.gates.push({g,m,box,e:mzEdge(a,b),S,open:true,y:6.55,v:0});}
let BX=null;
function gatesTick(Q,dt){for(const g of Q.gates){if(g.open){if(g.y<6.55){g.y=Math.min(6.55,g.y+dt*2.6);g.m.position.y=g.y+.02*Math.sin(Q.t*60);}continue;}if(g.y>0||g.v){g.v-=26*dt;g.y+=g.v*dt;if(g.y<=0){const hard=-g.v>4;g.y=0;g.v=hard?-g.v*.16:0;if(hard){const p=g.g.position;at('impact-deep-hard',p,{g:1,rate:.8,far:70});at('impact-heavy-soft',p,{g:.8,rate:.7,far:70,at:.03});for(let i=0;i<14;i++)MZRN.bit('rock',MZRN.at(g.S,(Math.random()-.5)*4.4,(Math.random()-.5)*.8,.1),.10+Math.random()*.14,g.S.o,2.6);if(Q.near<16&&fp&&(fp.y||0)<.1&&!(fp.vy>0)){fp.vy=1.5;}}}g.m.position.y=g.y;}}}
/* a chest grinds up out of the floor; o: {x,z,loot,then,p tip} */
function rise(Q,tier,o){const C=MZRN.chest(tier>0),x=o.x||0,z=o.z||0;MZRN.set(C.g,Q.W,x,z,-1.5,o.a||0);Q.g.add(C.g);const p=Q.at(x,z),u=p.clone().normalize();let t=o.now?1:0;const S=Q.so(x,z,.62,.8);if(!t)at('mechanical-slider-heavy',p,{g:.7,rate:.6,far:40});const T={C,tick(dt){C.tick(dt);if(t<1){t=Math.min(1,t+dt*.55);C.g.position.copy(p).addScaledVector(u,-1.5*(1-t)*(1-t));if(Math.random()<dt*22)MZRN.bit('rock',Q.at(x+(Math.random()-.5)*1.5,z+(Math.random()-.5)*1.2,.05),.06+Math.random()*.08,u,1.6);if(t>=1){at('impact-medium-soft',p,{g:.7,rate:.8,far:40});}}else if(!T.th&&!C.open){C.g.position.copy(p);T.th=Q.use({p,r:2.5,t:'Open',use(){if(C.open)return;C.open=true;T.th.off();snd('mechanical-latch-heavy',.6);const L=o.loot||X.loot(tier);MZRN.after(()=>{X.give(L,p.clone().setLength(R0+.8),o.name);if(o.then)o.then();},260);}});}},S};(Q.tk||(Q.tk=[])).push(T);return T;}
/* what a chest up here gives: tier 0 plain, 1 good, 2 great. Better the more lairs you have beaten */
X.lv=()=>{const l=MZRN.S().lair||{};let n=0;for(const k in l)n+=l[k];return n;};
X.loot=(tier=0,k=1)=>{const r=Math.random,x=(typeof buffMul==='function'?buffMul('loot'):1)*(1+.04*Math.min(15,X.lv()))*k,o={credits:Math.round((120+170*r())*[1,2.1,4][tier]*x/10)*10},add=(id,n)=>{n=Math.floor(n*x+r());if(n>0)o[id]=(o[id]||0)+n;};
 add('iron',[2,4,8][tier]*(.7+.6*r()));add('gold',[1,2.4,5][tier]*(.6+.8*r()));if(tier||r()<.4)add('crystal',[1,1.8,4][tier]*(.6+.8*r()));if(r()<[.05,.22,.75][tier])add('starmetal',1);if(MZRN.S().runs||PW.n('maze','runs')>0)add('mzamber',[.6,1.5,3.5][tier]);if(r()<.35)add('bandage',1);if(r()<.18+.1*tier)add('potion',1);
 /* now and then a whole weapon (13zx-weapons) */if(typeof WPN!=='undefined'&&WPN.ids&&r()<[.03,.09,.28][tier]){/* the plainer ones first */const cost=i=>{const n=WPN.W[i].need||{};let c=0;for(const k in n)c+=n[k]*({starmetal:40,crystal:6,gold:4,iron:2}[k]||1);return c;},L=WPN.ids.filter(i=>!((profile.res||{})[i]>0)).sort((p,q)=>cost(p)-cost(q));if(L.length)o[L[Math.floor(Math.pow(r(),[2.4,1.5,1][tier])*L.length)]]=1;}return o;};
X.give=(o,p,name='Chest')=>{const u=p.clone().normalize();for(let i=0;i<14;i++)MZRN.bit('gold',p,.10+.05*Math.random(),u,2.6);snd('ck-clink',.5);if(CREATIVE&&o.credits){o={...o};delete o.credits;}lootGive(o);lootCard(name,o,40);xpGain(40);PW.count('maze','schests');};
/* ================= every frame ================= */
const drop=Q=>{if(X.dropped)X.dropped(Q);try{Q.D.off&&Q.D.off(Q);}catch(e){console.error(e);}for(const t of Q.th)t.off();for(const s of Q.sol.slice())Q.unso(s);for(const e of Q.en.slice())Q.unhit(e);for(const p of Q.pl){const i=X.plats.indexOf(p);if(i>=0)X.plats.splice(i,1);}for(const l of Q.lamps){const i=MZX.lamps.indexOf(l);if(i>=0)MZX.lamps.splice(i,1);}for(const g of Q.gates){if(!g.open&&MZ.open&&Q.ws===state&&!MZRD.on)MZ.open.add(g.e);if(g.box.parent)g.box.parent.remove(g.box);}scene.remove(Q.g);Q.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own&&o.geometry)o.geometry.dispose();});};
X.off=()=>{for(const Q of X.on)drop(Q);X.on=[];};
const _l={};let wait=0;
X.tick=dt=>{if(X.sv>0&&(X.sv-=dt)<=0)try{save();}catch(e){}if(!MZ.on||!state.maze||MZRD.on||!fp){if(X.on.length)X.off();if(!MZ.on)X.st=null;return;}
 if(X.st!==state){X.off();X.st=state;X.cen=(state.mzRm||[]).map(r=>frame(r).W.o);MZ.noGo=nogo(state);wait=.5;}
 if((wait-=dt)<0){wait=.35;for(let i=X.on.length-1;i>=0;i--)if(X.on[i].d.angleTo(fp.p)*R0>84){drop(X.on[i]);X.on.splice(i,1);}
  if(!X.on.some(Q=>Q.q.length)){let b=-1,bd=66;const L=state.mzRm||[];for(let i=0;i<L.length;i++){const d=X.cen[i].angleTo(fp.p)*R0;if(d<bd&&!X.on.some(Q=>Q.r===L[i])){bd=d;b=i;}}if(b>=0){const Q=make(L[b]);if(Q)X.on.push(Q);}}}
 for(const Q of X.on){if(Q.q.length){try{Q.q.shift()(Q);}catch(e){console.error('room '+Q.r.t,e);}if(!Q.q.length&&MZX.lamps)for(const l of Q.lamps)MZX.lamps.push(l);continue;}
  Q.t+=dt;Q.near=Q.d.angleTo(fp.p)*R0;if(Q.lamps.length&&!MZX.lamps.includes(Q.lamps[0]))for(const l of Q.lamps)MZX.lamps.push(l);loc(Q,fp.p,_l);Q.px=_l.x;Q.pz=_l.z;const was=Q.in;Q.in=!fp.inRocket&&fp.p.dot(Q.d)>0&&Q.r.c.includes(mzCellOf(fp.p));if(Q.in&&!Q.r.x.f){Q.r.x.f=1;if(Q.D.name)PW.count('maze','rooms');}
  if(Q.gates.length)gatesTick(Q,dt);if(Q.tk)for(const t of Q.tk)t.tick(dt);if(Q.D.tick&&Q.near<60)try{Q.D.tick(Q,dt,was);}catch(e){if(!Q.err){Q.err=1;console.error('room '+Q.r.t,e);}}}};
{const t0=mazeTick;mazeTick=function(dt){t0(dt);X.tick(dt);};
 const b0=mzBuild;mzBuild=function(st){X.off();X.st=null;b0(st);MZ.noGo=nogo(st);};}
/* things to stand on: flat tops you land on, whose sides stop you */
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){let h=g0(d,y,tol);if(!X.plats.length||y>1e8||!MZ.on)return h;for(const p of X.plats){if(p.y<=h||p.y>y+tol)continue;loc(p.Q,d,_l);if(p.r?Math.hypot(_l.x-p.x,_l.z-p.z)<p.r+.12:Math.abs(_l.x-p.x)<p.hx+.12&&Math.abs(_l.z-p.z)<p.hz+.12)h=p.y;}return h;};
 const p0=mazePen;mazePen=function(d,rad,y){let pen=p0(d,rad,y);if(!MZ.on||MZRD.on)return pen;const k=rad||.38,yy=y==null||y<-1e8?0:y;for(const p of X.plats){if(yy>p.y-.40||p.thin)continue;loc(p.Q,d,_l);const q=p.r?p.r+k-.1-Math.hypot(_l.x-p.x,_l.z-p.z):Math.min(p.hx+k-.1-Math.abs(_l.x-p.x),p.hz+k-.1-Math.abs(_l.z-p.z));if(q>pen)pen=q;}for(const Q of X.on)if(Q.pen&&Q.near<40){const q=Q.pen(loc(Q,d,_l),k,yy);if(q>pen)pen=q;}return pen;};}
/* on the map once you've been there */
PW.mark('maze',()=>{if(MZRD.on||!X.on.length)return null;const L=[];for(const Q of X.on)if(Q.r.x.f&&!Q.in&&!Q.r.x.done&&Q.D.ic)L.push({at:Q.d.clone().multiplyScalar(R0+3.4),ic:Q.D.ic,c:Q.D.c||'#b06aff',far:70});return L;});
/* ================= tests ================= */
X.go=(t,n=0)=>{const L=(state.mzRm||[]).filter(r=>r.t===t),r=L[n];if(!r)return'none';const S=MZRN.side(r.q[0][0],mzSideTo(...r.q[0])),q=mzCellDir(r.q[0][1],new V3());MZRN.stand(q.multiplyScalar(R0),S.o);return JSON.stringify({n:L.length,q:r.q.length});};
X.check=n=>{let bad=0;const c={};for(let i=0;i<n;i++){const s=mazeNew(),C=mzCarve(s),G=mzGrid(),q=[mzCellOf(new V3(...s.landing))],seen=new Set(q);while(q.length){const a=q.pop();for(let k=0;k<4;k++){const b=G.nb[a*4+k];if(!seen.has(b)&&C.open.has(mzEdge(a,b))){seen.add(b);q.push(b);}}}let miss=0;for(let a=0;a<G.C;a++)if(!seen.has(a)&&!(s.mzRm.some(r=>r.t==='vault'&&r.c[0]===a)))miss++;if(miss)bad++;for(const r of s.mzRm)c[r.t]=(c[r.t]||0)+1/n;}for(const k in c)c[k]=+c[k].toFixed(1);return JSON.stringify({bad,c});};
}
