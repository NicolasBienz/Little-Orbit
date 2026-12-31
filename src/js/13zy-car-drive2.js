/* ---------- the car: tyre marks, dust, and its key ----------
   carFx(dt) (every frame while he drives): marks where the tyres slide, one ring of strips (MK) that fade out by themselves; puffs in the smoke's place, sand and grass bits behind the wheels.
   The key 'carkey' (profile.res): there as long as a car of yours stands on a planet of yours (keyTick). Click with it: carCall() brings the car to you, down on a parachute (CAR.fall).
   Away from home it's a copy of yours (rec.tmp) that is never kept in that planet's save: it's gone when you leave (tmpOut), and the one at home has stood there all along. */
var carFx,carCall;
{
const V=()=>new THREE.Vector3(),_a=V(),_b=V(),_c=V(),_d=V();
/* ---- marks ---- */
const N=1200,MK={m:null,i:0,t:0,last:[null,null,null,null],st:null};
const mkMake=()=>{const g=new THREE.BufferGeometry(),P=new THREE.BufferAttribute(new Float32Array(N*12),3),A=new THREE.BufferAttribute(new Float32Array(N*12).fill(-99),3),I=[];for(let i=0;i<N;i++){const k=i*4;I.push(k,k+1,k+2,k+2,k+1,k+3);}P.setUsage(THREE.DynamicDrawUsage);A.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',P);g.setAttribute('aT',A);g.setIndex(I);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'attribute vec3 aT;uniform float uT;varying float vA;varying vec3 vC;void main(){float a=uT-aT.x;vA=aT.y*(1.-smoothstep(9.,18.,a));vC=aT.z<.5?vec3(.035,.03,.03):aT.z<1.5?vec3(.075,.045,.02):aT.z<2.5?vec3(.30,.21,.10):vec3(.36,.46,.60);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vA;varying vec3 vC;void main(){if(vA<.01)discard;gl_FragColor=vec4(vC,vA*.62);}'}));
 m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;m.renderOrder=2;scene.add(m);MK.m=m;};
const mark=(i,k)=>{const A=CAR.api,o=A.wheel(i,_a);const h=A.near(()=>fpGround(o,CAR.y+.1,.36));o.multiplyScalar(R+h+.022);const L=MK.last[i];if(!L){MK.last[i]={p:o.clone(),k};return;}const d=o.distanceTo(L.p);if(d<(GK>2?.26:.14))return;if(d>1.2){L.p.copy(o);L.k=k;return;}
 if(!MK.m)mkMake();const G=MK.m.geometry.attributes,j=MK.i=(MK.i+1)%N,s=_b.crossVectors(_c.copy(o).sub(L.p),A.U).normalize().multiplyScalar(CARM.tw*.5),q=j*4;G.position.setXYZ(q,L.p.x+s.x,L.p.y+s.y,L.p.z+s.z);G.position.setXYZ(q+1,L.p.x-s.x,L.p.y-s.y,L.p.z-s.z);G.position.setXYZ(q+2,o.x+s.x,o.y+s.y,o.z+s.z);G.position.setXYZ(q+3,o.x-s.x,o.y-s.y,o.z-s.z);
 for(let e=0;e<4;e++)G.aT.setXYZ(q+e,MK.t,e<2?L.k:k,GK);G.position.needsUpdate=G.aT.needsUpdate=true;L.p.copy(o);L.k=k;};
const clearMarks=()=>{if(MK.m){MK.m.geometry.attributes.aT.array.fill(-99);MK.m.geometry.attributes.aT.needsUpdate=true;}MK.last=[null,null,null,null];};
let pf=0,GK=0;/* what kind of track: 0 rubber, 1 earth, 2 sand, 3 snow */
carFx=dt=>{hlMove();const A=CAR.api,sp=Math.hypot(CAR.v,CAR.u);if(MK.st!==state){MK.st=state;clearMarks();}
 const lock=CAR.hb>.5&&sp>1.5,k=Math.min(1,Math.max(CAR.slip*1.1,CAR.brk>.8&&CAR.v>4?.45:0,CAR.thr>.8&&CAR.v>0&&CAR.v<1.6?.5:0)),on=CAR.on4>2&&CAR.wet<.1;
 GK={grass:1,sand:2,snow:3}[GND.k]||0;for(let i=0;i<4;i++){const w=GK>1&&sp>.4?Math.max(k,GK>2?.75:.42):i>1?k:CAR.slip>.35||CAR.brk>.8&&CAR.v>4?k*.8:0;if(on&&w>.16)mark(i,w);else MK.last[i]=null;}
 pf-=dt*(on?(k>.25?14*k:sp>5?1.6:0):0);if(pf<=-1){pf=0;const i=2+(Math.random()<.5?0:1);A.wheel(i,_a);_a.multiplyScalar(R+CAR.y+.08);lwPuff(_a,A.U,_d.copy(A.F).multiplyScalar(Math.sign(CAR.v)*(lock?1.2:2)),.10+.13*k);}
 /* coughing in the water */if(CAR.wet>.5&&CAR.thr>.5&&(CAR.cg=(CAR.cg||0)-dt)<0){CAR.cg=.35+Math.random()*.5;_a.set(...CARM.pipe[Math.random()<.5?0:1]).applyQuaternion(CAR.on.o.quaternion).add(CAR.on.o.position);lwPuff(_a,A.U,_d.copy(A.F).multiplyScalar(2),.16);}};
/* ---- its head lamps on the road: two of the lamps every place shares (13e; there are never more lights than before), one just ahead, one further on ---- */
const HL=[[3.1,.8,7,7],[7.6,1.3,15,11]].map(([z,y,i,r],n)=>({z,y,w:V(),d:0,L:[0xffedc8,i,r,0],k:'car-lamp'+n}));
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);const Q=CAR.on;if(!Q||CAR.light<2||!Q.o)return;hlMove();for(const l of HL){l.d=1+l.z*.1;list.push(l);}};}
/* the shared lamps look for their places twice a second only: these two move with the car every frame */
const hlMove=()=>{const Q=CAR.on;if(!Q||CAR.light<2||!Q.o)return;for(const l of HL){l.w.set(0,l.y,l.z).applyQuaternion(Q.o.quaternion).add(Q.o.position);/* along the ground, not off into space: the planet curves away */const h=R+Math.max(CAR.y,-.35)+l.y;l.w.setLength(h);}};
/* ---- the key ---- */
const isCar=r=>!!r&&r.type==='beetle'&&!r.bp,ours=()=>!state.visit||state.visit==='nhome';
INV.push(['carkey','Car key']);HOT_TOOLS.add('carkey');
ICON.carkey=IVI('<path d="M18 13 27.500 22.500l-1 4-4-.300-.300-3-3-.300-.300-3-3-3Z" fill="#c3cad2"/><path d="M4 9.500C4 5 7.500 3 11 3s8 2 8 7-3.500 8.500-8 8.500-7-4.500-7-9Z" fill="#f26a12"/><path d="M7.200 9.800c0-2.500 1.800-4 4-4" stroke="#ffb27a" stroke-width="1.600" fill="none"/><path d="M8 13.200h6.500l-.800-2.600h-4.900Z" fill="#fff6e0"/>');
const give=n=>{profile.res.carkey=n;if(!n){for(let i=0;i<6;i++)if(profile.hot[i]==='carkey')profile.hot[i]=null;}else if(!profile.hot.includes('carkey')){const i=profile.hot.findIndex(k=>!k);if(i>=0)profile.hot[i]='carkey';}hotSig='';renderHot();renderInv();saveProfile();};
const keyTick=()=>{try{if(!fp||intro||flight||CAR.on||!ours()||COV.on)return;let L=null;for(const k in state.items)if(isCar(state.items[k])&&!state.items[k].tmp){L=state.items[k];break;}const at=state.visit||'home',C=profile.carIs;
 if(L){const lk=JSON.stringify(L.lk||null);if(!C||C.w!==at||C.lk!==lk||C.cu!==L.cu){profile.carIs={w:at,lk,cu:L.cu};saveProfile();}if(!(profile.res.carkey>0)){give(1);toast('Car key · click with it on any planet and your car comes to you',true);}}
 else if(C&&C.w===at){profile.carIs=null;if(profile.res.carkey>0)give(0);}}catch(e){if(!window._ckE){window._ckE=1;console.error(e);}}};setInterval(keyTick,2000);
/* the parachute: twelve panels in two colours, its strings, its edge scalloped */
let CH=null;const chute=()=>{if(CH)return CH;const g=new THREE.Group(),n=12,mt=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,side:THREE.DoubleSide}),Q=[mt(0xf26a12),mt(0xfff6e0)],ink=new THREE.MeshBasicMaterial({color:0x141a2b});
 for(let i=0;i<n;i++){const s=new THREE.SphereGeometry(2.5,6,10,i/n*6.2832,6.2832/n,0,1.25),P=s.attributes.position;for(let j=0;j<P.count;j++){const x=P.getX(j),y=P.getY(j),z=P.getZ(j),u=s.attributes.uv.getX(j),v=1-s.attributes.uv.getY(j),b=1+.07*Math.sin(u*Math.PI)*v;P.setXYZ(j,x*b,y*.82+.16*Math.sin(u*Math.PI)*v*v,z*b);}s.computeVertexNormals();const m=new THREE.Mesh(s,Q[i%2]);m.castShadow=true;g.add(m);
  const a=i/n*6.2832,r=2.5*Math.sin(1.25),y=2.5*Math.cos(1.25)*.82,p=new THREE.Vector3(-Math.cos(a)*r,y,Math.sin(a)*r),q=new THREE.Vector3(Math.sign(-Math.cos(a)||1)*.5,-2.6,Math.sin(a)*.7),d=q.clone().sub(p),c=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,d.length(),5),ink);c.position.copy(p).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(c);}
 g.traverse(o=>{o.raycast=()=>{};});return CH=g;};
/* a place for it in front of him: room for the whole outline, flat enough, dry */
const room=(P=fp.p,D=fp.f,Y=fp.y,L=null)=>{const A=CAR.api,sv=CAR.y;P=P.clone();D=D.clone();for(const[r,a]of L||[[4,0],[4,.6],[4,-.6],[5.5,0],[5.5,.5],[5.5,-.5],[4,1.3],[4,-1.3],[7,0],[7,.4],[7,-.4],[4.5,2.2],[4.5,-2.2],[4.5,3.1],[9,0],[9,.5],[9,-.5]]){const f=D.clone().applyAxisAngle(P,a),d=P.clone().applyAxisAngle(_b.crossVectors(P,f).normalize(),r/R).normalize();
  for(const t of[1.57,.8,2.4,0]){CAR.p.copy(d);CAR.f.copy(f).applyAxisAngle(P,L?t-1.57-a:t);A.frame();const g=fpGround(d,Y+1.5,.4);CAR.y=g;CAR.th=CAR.ph=0;A.fresh();let ok=Math.abs(g-Y)<4&&!(A.surfAt()-g>.15);if(ok)ok=A.near(()=>{let lo=9e9,hi=-9e9;for(const[x,z]of[...CARM.wheel,[0,1.7],[0,-1.8],[0,0],[.6,0],[-.6,0]]){const q=A.groundAt(x,z);lo=Math.min(lo,q);hi=Math.max(hi,q);if(A.penAt(x,z)>0)return false;}return hi-lo<.8;});if(ok)return true;}}CAR.y=sv;return false;};
CAR.unjam=()=>{const p=CAR.p.clone(),f=CAR.f.clone(),y=CAR.y,L=[];for(const q of[.5,1,1.6,2.3,3.2,4.5,6,8])for(let i=0;i<8;i++)L.push([q,i*.785]);if(room(p,f,y,L))return true;CAR.p.copy(p);CAR.f.copy(f);CAR.y=y;CAR.api.frame();return false;};
carCall=()=>{if(!fp||CAR.on||CAR.fall||fp.inRocket||fp.swim||fp.sit||fp.board||flight||dlg||fp.dive)return false;if(ATL.on||MW.on&&MW.inT||UP.on||CIN.on){toast('No room for a car here');return false;}
 CAR.me=null;if(!room()){toast('No room for a car here');return false;}
 let key=null;for(const k in state.items)if(isCar(state.items[k])&&!state.items[k].taxi&&(state.items[k].tmp||ours())){key=k;break;}
 if(!key&&ours()&&!(profile.carIs))return false;let rec;if(key){rec=state.items[key];removeObj('items',key);if(rec.lot){for(const n of['lot','i','j','l','gx','gy','rot'])delete rec[n];delete state.items[key];key=null;}}else{rec={type:'beetle',tmp:1};try{const l=JSON.parse(profile.carIs&&profile.carIs.lk||'null');if(l)rec.lk=l;if(profile.carIs&&profile.carIs.cu)rec.cu=profile.carIs.cu;}catch(e){}}
 key=key||'car'+Date.now().toString(36);const A=CAR.api;A.frame();rec.p=A.U.toArray();rec.f=A.F.toArray();delete rec.at;rec.dr=(rec.dr||0)+1;state.items[key]=rec;addObj('items',key,rec);const o=objs.items.get(key);if(!o)return false;stlThaw();
 CAR.me=key;A.fresh();CAR.fall={key,rec,o,C:o.userData.car,t:0,g:CAR.y,h:14,st:state,ph:0};CAR.v=CAR.u=CAR.w=0;CAR.vt=CAR.vp=CAR.vy=0;const c=chute();c.visible=true;c.scale.setScalar(.1);scene.add(c);fall(0);try{sample('celebration-popper',{g:.16,rate:.7});}catch(e){}return true;};
const fall=dt=>{const Q=CAR.fall,A=CAR.api;if(!Q)return;if(state!==Q.st||!fp||flight||!state.items[Q.key]||objs.items.get(Q.key)!==Q.o){if(CH)CH.removeFromParent();CAR.fall=null;return;}
 Q.t+=dt;const c=CH,sw=Math.exp(-Q.t*.25)*.22;if(!Q.ph){const v=3+9*Math.exp(-Q.t*2.2);Q.h-=v*dt;CAR.th=Math.sin(Q.t*2.1)*sw;CAR.ph=Math.cos(Q.t*1.7)*sw;CAR.y=Q.g+Math.max(.12,Q.h);if(Q.h<=.12){Q.ph=1;Q.t1=0;CAR.vy=-4.6;CAR.vt=.8;CAR.vp=-1.1;for(let i=0;i<4;i++){A.wheel(i,_a);_a.multiplyScalar(R+Q.g+.05);lwPuff(_a,A.U,_d.copy(A.X).multiplyScalar(i%2?-2:2),.17);}try{sample('impact-heavy-soft',{g:.35,rate:.8});}catch(e){}CAR.landT=0;CAR.land=1;}}
 else{Q.t1+=dt;const n=Math.max(1,Math.min(5,Math.ceil(dt/.0125)));for(let i=0;i<n;i++)A.stepStill(dt/n);}
 A.frame();A.quat(Q.o.quaternion,A.U,A.F);Q.o.position.copy(A.U).multiplyScalar(R+CAR.y);Q.o.userData.hzD=null;if(Q.o.userData.hzOff){Q.o.userData.hzOff=0;}Q.o.visible=true;Q.C.set({sus:CAR.sus,steer:0});
 /* the chute opens, hangs over it, and once it's down sinks to one side */const k=Math.min(1,Q.t/.7),e=Q.ph?Math.min(1,Q.t1/1.3):0,s=Math.min(1,k*k*(3-2*k)+.12*Math.sin(k*3.14));c.quaternion.copy(Q.o.quaternion);c.rotateZ(e*1.25);c.position.copy(Q.o.position).addScaledVector(A.U,(1.3+2.7*s)*(1-e*.55)).addScaledVector(A.X,-e*2.6);c.scale.set(s*(1+.03*Math.sin(Q.t*5)),s*(1-e*.85),s);c.visible=e<1;
 if(Q.ph&&Q.t1>1.7)CAR.fallEnd();};
CAR.fallEnd=()=>{const Q=CAR.fall;if(!Q)return;CAR.fall=null;if(CH)CH.removeFromParent();if(!Q.ph)CAR.y=Q.g;CAR.vy=0;CAR.api.settle(Q);CAR.me=null;ITMV++;if(!Q.rec.tmp)save();};
{const u0=updateCamera;updateCamera=function(dt){u0(dt);MK.t+=dt;if(MK.m)MK.m.material.uniforms.uT.value=MK.t;if(CAR.landT!=null)CAR.landT+=dt;if(CAR.fall)try{fall(dt);}catch(e){console.error('car',e);CAR.fall=null;}};
 const t0=toolClick;toolClick=function(){if(fp&&!fp.inRocket&&!flight&&heldItem()==='carkey'){carCall();return true;}return t0();};
 /* a borrowed one doesn't stay behind: gone when he leaves, never in the save */
 const tmpOut=st=>{let n=0;if(st&&st.items)for(const k in st.items)if(st.items[k]&&st.items[k].tmp&&st.items[k].type==='beetle'){delete st.items[k];n++;}return n;};
 const e0=enterWorld;enterWorld=function(st,k){if(CAR.on)carDrop();if(CAR.fall)CAR.fallEnd();if(state&&state!==st)tmpOut(state);tmpOut(st);return e0.apply(this,arguments);};
 /* the end of a flight writes the world he left by itself (14) */const a0=arrive;arrive=function(){if(CAR.on)carDrop();if(CAR.fall)CAR.fallEnd();tmpOut(state);return a0.apply(this,arguments);};
 const s0=save;save=function(){let T=null;for(const k in state.items)if(state.items[k].tmp&&state.items[k].type==='beetle'){(T=T||{})[k]=state.items[k];delete state.items[k];}try{return s0.apply(this,arguments);}finally{if(T)Object.assign(state.items,T);}};}
}
