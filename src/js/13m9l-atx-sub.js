/* ---------- Atlantis: the submarine for two (13m9l) ----------
   ASB is the boat: p (its middle, from the planet's), q (its turn: +z ahead, +y up, +x its left), P (its moving parts by name: Prop, Rud, Elev, ThL, ThR, Hatch, Peri, LmL, LmR, Arm0 > Arm1 > Arm2 > Wri > ClA/ClB, Yoke, Lev, Ned0..2).
   Models from blender/sub/make_sub.py (its header names everything), fetched when you're on Atlantis: dive_sub (near, from outside), dive_subin (the cabin in full, only while he sits in it), dive_sublo (middle distance and far).
   Nobody gets it for free: subGot() = it's yours (atxS().sub === 9); before that she's a wreck to be found and mended (13m9p, A.wr). subDev(1) in the console puts one at the jetty for a look, subDev(0) takes it away. */
var ASB={G:null,p:new THREE.Vector3(),q:new THREE.Quaternion(),P:{},L:{},lv:'',dev:0,put:0,arm:[0,0,0,0,.25],lamp:0,peri:0,hatch:0,rud:0,elev:0,yoke:0,lev:0,ned:[0,0,0],spin:0,rpm:0,bob:0,inside:0};
/* the mooring: beside the jetty, its nose to the open sea [x, z on the island, yaw]; how deep it lies: its middle over the water */
const SUB_AT=[12.35,25.6,.16],SUB_FL=-.12,SUB_NEAR=17,SUB_MID=46,SUB_FAR=150;
const subGot=()=>atxS().sub===9||CREATIVE,subHere=()=>!!(ATL.on&&ATX.made&&(ASB.dev||subGot()||atxS().sub>0));
function subDev(on=1){ASB.dev=on?1:0;ASB.put=0;return on?'at the jetty':'gone';}
const _suA=new THREE.Vector3(),_suB=new THREE.Vector3(),_suC=new THREE.Vector3(),_suD=new THREE.Vector3(),_suQ=new THREE.Quaternion(),_suQ2=new THREE.Quaternion(),_suM=new THREE.Matrix4();
/* a place on the boat → the world, and back */
const subW=(x,y,z,out=new THREE.Vector3())=>out.set(x,y,z).applyQuaternion(ASB.q).add(ASB.p),subIn=(p,out=new THREE.Vector3())=>out.copy(p).sub(ASB.p).applyQuaternion(_suQ2.copy(ASB.q).invert());
/* ---- what it's made of ---- which part hangs on which */
const SUB_ON={Arm1:'Arm0',Arm2:'Arm1',Wri:'Arm2',ClA:'Wri',ClB:'Wri'},SUB_INK=['B','Hatch','Arm1','Arm2','LmL','LmR']/* the rest is too thin for a line: 45,000 triangles near by in all */;
function subMake(P,ink){const M=ogMats(),G=new THREE.Group(),D={};G.userData.D=null;for(const n in P){const X=P[n],f=n[0],k=n.slice(2);let h=G;if(X.pv){h=D[k];if(!h){h=D[k]=new THREE.Group();h.position.copy(X.pv);h.name=k;h.ax=X.ax;}}
    const o=new THREE.Mesh(X.g,n==='x_Shine'?subWhite():f==='g'&&/^Lm/.test(k)?subBulb():f==='s'?subSkin():M[f]||M.s);o.name=n;o.castShadow=f==='s'&&k!=='t'&&k!=='I';o.receiveShadow=f==='m'||f==='s';o.userData.lsw=1e9;if(f==='x'){o.renderOrder=n==='x_Shine'?5:4;o.userData.noShadow=1;o.castShadow=false;}h.add(o);if(ink&&f!=='g'&&f!=='x'&&SUB_INK.includes(k)){const i=new THREE.Mesh(X.i,ogInk(ink));i.userData.ink=1;o.add(i);}}
  for(const k in D){const u=D[SUB_ON[k]];D[k].r0=D[k].position.clone();}for(const k in D){const u=SUB_ON[k]&&D[SUB_ON[k]];if(u){D[k].position.sub(u.r0);u.add(D[k]);}else G.add(D[k]);}
  G.traverse(o=>{o.raycast=()=>{};});return{G,D};}
let suWh=null,suBu=null,suSk=null;/* paint and brass: 13m8's cartoon shine, but never so dark where the horizon stands in it (the big window's ring is flat and looks straight ahead) */
var subSkin=()=>{if(!suSk){suSk=ogMats().s.clone();suSk.onBeforeCompile=sh=>{sh.fragmentShader=ogShiny(sh.fragmentShader).replace('mix(.40,1.32,','mix(.76,1.20,');};suSk.customProgramCacheKey=()=>'subskin';}return suSk;};
const subWhite=()=>suWh||(suWh=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false})),subBulb=()=>suBu||(suBu=new THREE.MeshBasicMaterial({color:0x8a8468}));
function subGet(){const A=ASB;if(A.G)return true;const n=ogGet('sub'),l=ogGet('sublo');if(!n||!l)return false;A.G=new THREE.Group();A.G.matrixAutoUpdate=false;A.G.visible=false;const N=subMake(n,.011),M=subMake({s_Mid:l.s_Mid,s_Prop:l.s_Prop}),F=subMake({s_Far:l.s_Far});A.L={near:N,mid:M,far:F};A.P=N.D;for(const k in A.L){A.L[k].G.visible=false;A.G.add(A.L[k].G);}return true;}
/* the cabin in full takes the place of the plain one */
function subCabin(on){const A=ASB;if(!A.G)return;let C=A.L.cab;if(on&&!C){const p=ogGet('subin');if(!p)return;C=A.L.cab=subMake(p,.006);A.G.add(C.G);for(const k in C.D)A.P['c'+k]=C.D[k];}on=!!(on&&C);if(C)C.G.visible=on;A.full=on;const N=A.L.near;for(const o of N.G.children)if(/^[msg]_I$/.test(o.name))o.visible=!on;for(const k of['Yoke','Lev','Ned0','Ned1','Ned2','Peri'])if(N.D[k])N.D[k].visible=!on;}
/* ---- its moving parts, from the numbers in ASB ---- */
const subTurn=(k,a)=>{for(const n of[k,'c'+k]){const o=ASB.P[n];if(o)o.quaternion.setFromAxisAngle(o.ax,a);}};
function subPose(dt){const A=ASB,P=A.P;A.spin=(A.spin+A.rpm*dt)%6.28318;subTurn('Prop',A.spin);const m=A.L.mid.D.Prop;if(m)m.quaternion.setFromAxisAngle(m.ax,A.spin);subTurn('ThL',A.spin*1.7);subTurn('ThR',-A.spin*1.7);subTurn('Rud',A.rud);subTurn('Elev',A.elev);subTurn('Hatch',-A.hatch*2.05);subTurn('Yoke',A.yoke);subTurn('Lev',A.lev*.75);for(let i=0;i<3;i++)subTurn('Ned'+i,-2.2+4.4*A.ned[i]);
  for(const n of['Peri','cPeri']){const o=P[n];if(o){o.position.y=o.r0.y-.42*(1-A.peri);o.quaternion.setFromAxisAngle(o.ax,A.look||0);}}const a=A.arm;subTurn('Arm0',a[0]);subTurn('Arm1',a[1]);subTurn('Arm2',a[2]);subTurn('Wri',a[3]);subTurn('ClA',-a[4]);subTurn('ClB',a[4]);}
/* ---- where it lies ---- */
function subMoor(out,q){const d=seaXZ(SUB_AT[0],SUB_AT[1]),F=seaFrame(d,SUB_AT[2]);out.copy(d).multiplyScalar(ATL_R-.35+SUB_FL);q.setFromRotationMatrix(_suM.makeBasis(F.x,F.o,F.z));}
var subRest;subRest=function(dt){const A=ASB;A.bob+=dt;subMoor(A.p,A.q);const u=_suA.copy(A.p).normalize(),t=A.bob,s=1+2*(typeof ASTO!=='undefined'?ASTO.k||0:0);A.p.addScaledVector(u,(.045*Math.sin(t*.9)+.02*Math.sin(t*2.1+1))*s);A.q.multiply(_suQ.setFromAxisAngle(LA.X,.022*Math.sin(t*.8+.6)*s)).multiply(_suQ.setFromAxisAngle(LA.Z,.03*Math.sin(t*.63)*s));}
/* ---- what stops you: a round body and its two tanks ---- how deep a point is inside (metres), 0 = outside */
function subPen(p,r=.24){const v=subIn(p,_suB);if(Math.abs(v.x)>2.2||v.z<-3.2||v.z>2.3||v.y<-1.9||v.y>1.9)return 0;const z=Math.max(-1.6,Math.min(.75,v.z)),R=v.z<-.4?1.22-.42*Math.min(1,(-.4-v.z)/1.6):1.22;let e=R+r-Math.hypot(v.x,v.y,v.z-z);if(v.y>0)e=Math.max(e,.52+r-Math.hypot(v.x,Math.max(0,v.y-1.45),v.z+.55));e=Math.max(e,.30+r-Math.hypot(Math.abs(v.x)-1.1,v.y+.84,v.z-Math.max(-1.1,Math.min(.6,v.z))));return Math.max(0,e);}
{const b0=fpBlocked;fpBlocked=function(d,y=-1e9){const p=b0(d,y);if(p>0||!ASB.on||ASB.inside||y<-1e8)return p;const l=d.length()||1;let e=0;if(Math.abs((R+y)-ASB.p.length())>4||d.dot(ASB.p)<.99*l*ASB.p.length())return p;for(const h of[.35,1.05])e=Math.max(e,subPen(_suA.copy(d).multiplyScalar((R+y+h)/l)));return e;};}
/* ---- every frame ---- */
function subShow(){const A=ASB,d=A.p.distanceTo(camera.position),h=A.lv?1.08:1;let v=A.inside||d<(A.wr?44:SUB_NEAR)*(A.lv==='near'?1.12:1)?'near':d<SUB_MID*(A.lv==='mid'?1.1:1)?'mid':d<SUB_FAR?'far':'';if(v!==A.lv){A.lv=v;for(const k of['near','mid','far'])A.L[k].G.visible=k===v;A.G.visible=!!v;if(v!=='near')subCabin(0);}if(!v)return;A.G.matrix.compose(A.p,A.q,_suC.set(1,1,1));A.G.matrixWorldNeedsUpdate=true;}
ATX.tick.push(dt=>{const A=ASB,on=subHere();if(!on){if(A.on){A.on=0;if(A.G)A.G.visible=false;A.lv='';}return;}if(!subGet())return;if(A.G.parent!==ATX.G)ATX.G.add(A.G);A.on=1;if(!A.sail)subRest(dt);subShow();if(A.lv==='near'||A.lv==='mid')subPose(dt);});
