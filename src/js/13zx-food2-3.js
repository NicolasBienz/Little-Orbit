/* ---------- the 24 new dishes on a table and in his hands (13zx-food2-3) ----------
   One shape for both: RSP.own3[id] is the thing (F2[id]) and what is laid beside it; F2.mesh(id) only the thing, with materials of its own whose k says how much is eaten, so in his hands too it's really bitten away and a drink sinks.
   Sizes: a plate in his hands is 1.2 units in radius (12v4), on a table .125 m: ×9.2. The guest's side (+z) is turned to him.
   HOLD: what is held in one hand and brought to his mouth: tip = where he drinks (a straw's end, the rim), yaw, tilt at the start and the end, r and y of the grip. holdOne: third person, standing or at a table; plateVM: first person.
   foodGet answers {f2:1}: nothing to fetch. In a cooking film: whole, plate, food (the thing whole, empty, whole). */
{
const{kit,laid,patch,shape}=RSP.kit,U=9.2,sm=plateSm,PI=Math.PI;
F2.cut={};RSP.own3=RSP.own3||{};
for(const id in FOOD2.P)RSP.own3[id]=(K,lo)=>{F2[id](K);const c=[K.raw.X.length,K.rawG.X.length],L=F2L[id]||{};if(!lo)F2.cut[id]=c;if(L.more)L.more(K);laid(K,L);return K.done();};
/* the thing alone: the same corners, a shorter list of triangles */
const GE=new Map();F2.geo=id=>{let L=GE.get(id);if(L)return L;const S=shape(id,0),c=F2.cut[id];L=[S.g,S.t].map((g,j)=>{if(!g||!c[j])return null;const q=new THREE.BufferGeometry(),b=new THREE.Box3(),v=new V3(),I=g.index.array.slice(0,c[j]),P=g.attributes.position,E=g.attributes.aE;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(I,1));for(const i of I)if(E.getX(i)%10!==3)b.expandByPoint(v.fromBufferAttribute(P,i));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new THREE.Sphere());return q;});GE.set(id,L);return L;};
F2.mesh=id=>{const G=new THREE.Group(),k={value:new THREE.Vector4()},R=RSP.kit.mats();F2.geo(id).forEach((g,j)=>{if(!g)return;const m=(j?R.g:R.o).clone();m.userData={k};patch(m,j);const o=new THREE.Mesh(g,m);o.frustumCulled=false;if(j)o.renderOrder=2;G.add(o);});G.userData.k=k.value;return G;};
/* lemons: a whole one and half of one (his hand, the inventory, shelves, the cooking film) */
F2.raw=f=>{const K=kit(0,31);f(K);const G=new THREE.Group(),S=K.done(),R=RSP.kit.mats(),m=R.o.clone();m.userData={k:{value:new THREE.Vector4()}};patch(m,0);if(S.g){const o=new THREE.Mesh(S.g,m);o.frustumCulled=false;G.add(o);}G.userData.m=m;return G;};
F2.lemon=(K,half)=>{K.s({c:0xffdc2e,g:.62,w:.0018},()=>K.grid(30,18,(u,v)=>{const a=u*Math.PI*2,x=-1+2*v,t=Math.abs(x),r=t>=1?0:t>.80?.30*Math.sqrt(Math.max(0,1-Math.pow((t-.80)/.20,2)))+.13*(1-(t-.8)/.2):Math.sqrt(1-Math.pow(t/.93,2.2))*.98;return[x*.046,.030+Math.sin(a)*r*.030,-Math.cos(a)*r*.030];}));if(half)K.at(.036,.0265,.050,{ry:.25,rx:.95},()=>{K.s({c:0xffdc2e,g:.62,w:.0018},()=>K.ball(0,-.012,0,.028,.024,.028,{seg:22,cf:(u,v)=>0xffdc2e}));K.at(0,.0095,0,()=>F2.q.lemon(K,0,.002,0,.0275));});};
{const l0=lhMake;lhMake=function(k){if(k!=='flemon')return l0(k);const W=F2.raw(K=>F2.lemon(K,1)),G=new THREE.Group();W.scale.setScalar(2.4);W.position.y=-.07;G.add(W);return G;};
 const i0=Cook.prototype.ing;Cook.prototype.ing=function(k,s=.10){if(k!=='flemon')return i0.call(this,k,s);const W=F2.raw(K=>F2.lemon(K)),G=new THREE.Group();W.scale.setScalar(s/.092);G.add(W);G.userData.h=s*.65;return G;};}
/* the cone's own stand, where nobody holds it */F2.stand=s=>{const G=F2.raw(F2L.f_icecream.more);G.scale.setScalar(s);return G;};
/* k when `left` (0..1) is left; at the end the plate is dirty */
FOOD2.rim=.92;/* so far from the middle the thumbs of both hands reach over the rim; `low`: the fingers stay under it, in thick gloves too (12v4) */const kOf=left=>left>=.999?0:.03+(1-left)*.94;
{const p0=plateMake;plateMake=function(k,then){if(!FOOD2.P[k])return p0(k,then);const G=new THREE.Group(),T=new THREE.Group(),m=F2.mesh(k),f=new THREE.Group();m.scale.setScalar(U);T.add(m);G.add(T);G.userData.food=f;f.userData.f2=m.userData.k;G.userData.f2=T;const B=F2.geo(k)[0].boundingBox,h=B.max.y*U;G.userData.wide=Math.max(0,B.max.x*U-FOOD2.rim);G.userData.low=.032;if(!HOLD[k])T.scale.setScalar(Math.min(1,Math.max(.8,1.45/h)));return G;};
 const l0=plateLeft;plateLeft=function(G,left){const v=G.userData.food&&G.userData.food.userData.f2;if(v){v.x=kOf(left);return;}return l0(G,left);};
 const g0=foodGet;foodGet=function(f,then){return FOOD2.P['f_'+f]?{f2:1}:g0(f,then);};
 /* the plate with its near side to him */const h0=littleHeld;littleHeld=function(T,...a){const r=h0(T,...a),o=T.plate&&T.plate.o;if(o&&o.userData.f2&&!o.userData.one)o.userData.f2.rotation.y=PI;return r;};}
for(const n of['whole','food','plate']){const c0=Cook.prototype[n];Cook.prototype[n]=function(s=.125){if(!FOOD2.P[this.dish])return c0.call(this,s);const G=new THREE.Group(),m=F2.mesh(this.dish);m.scale.setScalar(s*U);if(n==='plate')m.userData.k.x=1;G.add(m);if(this.dish==='f_icecream')G.add(F2.stand(s*U));G.userData.k=m.userData.k;return G;};}
/* ================= in one hand ================= */
const v3=(x,y,z)=>new V3(x,y,z),HOLD=FOOD2.hold;Object.assign(HOLD,{
 f_smoothie:{tip:v3(-.032,.178,-.014),yaw:1.95,t:[.10,.16],r:.040,y:.045,st:1},f_lemonade:{tip:v3(-.026,.190,-.012),yaw:2.0,t:[.10,.16],r:.036,y:.060,st:1},f_shake:{tip:v3(.034,.196,-.010),yaw:-1.86,t:[.10,.16],r:.030,y:.062,st:1},
 f_hotchoc:{tip:v3(0,.082,.044),yaw:PI/2,ty:1,t:[.35,1.05],r:.066,y:.030},f_cappu:{tip:v3(0,.066,.047),yaw:PI/2,ty:1,t:[.35,1.05],r:.068,y:.024},f_icecream:{tip:v3(0,.150,.02),yaw:0,t:[.42,.55],r:.024,y:.060,ice:1}});
/* how far up it is, how much is left, the little nod of each mouthful */
const drink=(t,D)=>{let left=1,nod=0;if(D.ice){const a=plateAt(t);left=a.left;nod=a.nod;}else{left=1-.96*sm(.45,2.0,t);for(const b of PLATE_BITE)nod=Math.max(nod,.5*Math.max(0,1-Math.abs(t-b)/.2));}return{e:sm(0,.38,t)*(1-sm(PLATE_DUR-.42,PLATE_DUR,t)),left,nod};};
const _q=new THREE.Quaternion(),_y=new V3(0,1,0),X_=new V3(1,0,0);
/* turned and tipped towards him who drinks: s -1 he looks along +z (third person), 1 along -z (first) */
const pose=(D,a,s)=>{const q=new THREE.Quaternion().setFromAxisAngle(X_,s*(D.t[0]+(D.t[1]-D.t[0])*(1-a.left))*a.e*(D.ice?a.e*(.7+.3*a.nod):1));return q.multiply(_q.setFromAxisAngle(_y,(s<0?PI:0)+D.yaw));};
/* the place that touches his mouth; on a mug it is the rim on his side, however it is turned */
const tipOf=(D,q)=>D.ty?D.tip.clone().applyAxisAngle(_y,-D.yaw).applyQuaternion(q):D.tip.clone().applyQuaternion(q);
const HP=F2.HP={m:1.85,rest:[-.075,.345,.265],mouth:[-.005,.690,.105]};
FOOD2.holdOne=function(T,dt,st,q,o,eat,h0){const D=HOLD[T.plate.k],S=LITTLE.S,x0=LITTLE_X0,A=T.arm,a=eat?drink(eat.t,D):{e:0,nod:0,left:1},w=HP.m,run=T.run||0,rot=pose(D,a,-1);let P=v3(x0+HP.rest[0],HP.rest[1]-D.y*w-.01*run,HP.rest[2]);laCalm(T,1,0,0);
 let tb=0;if(q){T.mov.updateMatrix();const Mi=T.mov.matrix.clone().invert(),p=v3((x0-.10)*S,q.tab.y-(q.fl||0)+.012,q.tab.d+.17).applyMatrix4(Mi);p.y+=.5*S;P=p.multiplyScalar(1/S);tb=1-a.e;if(tb>.01)rot.premultiply(new THREE.Quaternion().slerp(T.mov.quaternion.clone().invert(),tb));}
 if(a.e>0){const M=v3(x0+HP.mouth[0],HP.mouth[1]-(D.st?0:.022)-.006*a.nod,HP.mouth[2]).sub(tipOf(D,rot).multiplyScalar(w));P.lerp(M,a.e);P.x-=.03*Math.sin(PI*a.e);}
 const g=v3(0,D.y*w,0).applyQuaternion(rot).add(P),r=D.r*w;/* the right hand at its side; the left lies on the table, or hangs */
 laHand(A[0],1,v3(g.x-r-.040,g.y-.035,g.z-.095),v3(-1,-.6,-.35),v3(1,.0,-.05),v3(-.02,.42,1));
 if(q){const t=v3((x0+.23)*S,q.tab.y-(q.fl||0)+.055,q.tab.d+.09).applyMatrix4(T.mov.matrix.clone().invert());t.y+=.5*S;laHand(A[1],1,t.multiplyScalar(1/S),v3(.9,-.35,-.6),v3(0,-1,0),v3(-.45,-.05,1));}
 T.U.uPit.value+=(D.st?.10*a.e:D.ice?.10*a.e+.16*a.nod:-.10*a.e*(1-a.left))+.05*a.nod;h0(T,dt,{...st,held:null,use:null,swing:null,gun:null});if(!o)return;if(o.parent!==T.mov)T.mov.add(o);o.userData.one=1;o.visible=true;plateLeft(o,a.left);o.scale.setScalar(w/U*S);o.position.set(P.x,P.y-.5,P.z).multiplyScalar(S);o.quaternion.copy(rot);};
/* first person: the glass low on the right, up to the middle */
{const v0=plateVM;plateVM=function(dt,held){v0(dt,held);const g=PVM.g;if(!g)return;const D=HOLD[PVM.k],one=!!(D&&g.visible);if(PVM.L.visible===one){PVM.L.visible=PVM.arm[1].visible=!one;}if(!one)return;
  const X=VIT.use,eat=X&&X.k===PVM.k?X:null,a=eat?drink(eat.t,D):{e:0,nod:0,left:1},t=performance.now()/1000,go=keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')?1:0,P=PVM.P,o=PVM.set[PVM.k],w=1.35;if(o)plateLeft(o,a.left);
  const rot=pose(D,a,1),p=v3(.20,-.225-D.y*w+.004*Math.sin(t*2.2)+.009*go*Math.sin(t*9)-.30*(1-PVM.e),-.50),M=v3(.012,D.ice?-.085:D.st?-.035:-.118,D.st?-.36:D.ice?-.30:-.20).sub(tipOf(D,rot).multiplyScalar(w));P.position.copy(p.lerp(M,a.e));P.position.y-=.008*a.nod;P.quaternion.copy(rot);P.scale.setScalar(w/U);P.updateMatrix();
  const H=PVM.R,q=v3(0,D.y*w,0).applyQuaternion(rot).add(P.position),up=v3(0,1,0).applyQuaternion(rot);H.position.set(q.x+D.r*w+.012,q.y-.004,q.z+.012);H.quaternion.copy(_pvB(v3(-.62,.10,-.62),up));H.updateMatrix();const v=UVM.arm;UVM.arm=PVM.arm;try{uvArm(0,H,v3(.42,-.52-.2*(1-PVM.e),-.10));}finally{UVM.arm=v;}};}
}
