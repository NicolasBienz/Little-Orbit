/* ---------- the big guns, 4: rockets that fly, smoke, comic explosions ----------
   RKT.fire({k: which rocket (GBG.rockets), p, v (m/s), dmg, R metres, mine:1 the player's own, g fall, turn: how fast a steered one turns, look:()=>direction, w words}) → o; o.on while it flies.
   RKT.boom(p,n,{dmg,R,mine,k,direct}) the bang by itself · RKT.puff({p,v,r0,r1,T,c,g}) one ball of smoke · RKT.star(p,size,T) a spiky flash · RKT.ring(p,n,r,T,c) a smoke ring · RKT.view = the rocket being steered.
   Only what is on ENEMIES gets hurt, and you yourself if it's yours (RKT_SELF, thrown up: a rocket jump). Friends, people and animals only hear it (GUN.heard).
   Drawing: smoke 2 draws, stars 1, rings 1, a rocket 2, whatever is going on; pools of fixed size, nothing is made when a shot goes off (RKT.warm makes it all). */
var RKT=window.RKT={L:[],view:null,on:false},RKT_SELF=15;
{
const V=()=>new THREE.Vector3(),PI=Math.PI,rnd=(a=1,b=0)=>b+(a-b)*Math.random(),pm=a=>(Math.random()*2-1)*a,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,NP=150,NS=14,NR=12,ZER=new THREE.Matrix4().makeScale(0,0,0);
const _a=V(),_b=V(),_c=V(),_n=V(),_p=V(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),_s=V(),_z=new THREE.Vector3(0,0,1),_y=new THREE.Vector3(0,1,0),_col=new THREE.Color(),_c1=new THREE.Color();
const PF=[],ST=[],RG=[];let G=null,pf,pk,st,rg,rkM={},ray=null;
/* cel shaded: two tones and a light from above that never changes, so smoke reads the same day and night */
const VS=`attribute vec3 iC;varying vec3 vC,vN;uniform float uK;void main(){vC=iC;vec3 p=position;mat4 M=modelMatrix*instanceMatrix;float s=length(instanceMatrix[0].xyz);vN=normalize(mat3(M)*normal);vec4 w=M*vec4(p,1.);w.xyz+=vN*uK*min(1.,s*9.);gl_Position=projectionMatrix*viewMatrix*w;}`,
 FS=`varying vec3 vC,vN;uniform vec3 uUp;void main(){float l=dot(normalize(vN),uUp);vec3 c=mix(vC*vec3(.70,.70,.80),vC,smoothstep(-.12,-.02,l));gl_FragColor=vec4(c*1.18+smoothstep(.72,.78,l)*.12,1.);}`;
const lump=()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,v=V(),B=[...Array(9)].map((_,i)=>{const y=1-2*(i+.5)/9,a=i*2.4,r=Math.sqrt(1-y*y);return new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);});for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let k=0;for(const b of B)k=Math.max(k,(v.dot(b)-.66)/.34);v.multiplyScalar(.80+.24*Math.sqrt(Math.max(0,k)));p.setXYZ(i,v.x,v.y,v.z);}const q=mergeVertices(g.deleteAttribute('normal').deleteAttribute('uv')&&g);q.computeVertexNormals();return q;};
const starG=()=>{/* three stars on top of each other: ink, yellow, white */const P=[],C=[],I=[];const one=(r,ri,n,z,c,o)=>{const b=P.length/3;P.push(0,0,z);C.push(...c);for(let i=0;i<n*2;i++){const a=i/n/2*2*PI+o,q=(i%2?ri:r*(i%4?.80:1));P.push(Math.cos(a)*q,Math.sin(a)*q,z);C.push(...c);}for(let i=0;i<n*2;i++)I.push(b,b+1+i,b+1+(i+1)%(n*2));};const h=c=>new THREE.Color(c).toArray();one(1.13,.60,10,0,h('#17100c'),0);one(1,.50,10,.004,h('#ffb21c'),0);one(.72,.38,10,.008,h('#fff6d2'),.05);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;};
RKT.warm=()=>{if(G)return G;G=new THREE.Group();G.name='rockets';const U={uUp:{value:new THREE.Vector3(0,1,0)}};RKT.U=U;const mk=(g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.raycast=()=>{};q.count=0;G.add(q);return q;};
 const lg=lump(),cC=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3);lg.setAttribute('iC',cC);const fm=new THREE.ShaderMaterial({uniforms:{...U,uK:{value:0}},vertexShader:VS,fragmentShader:FS}),im=new THREE.ShaderMaterial({uniforms:{uK:{value:.022}},side:THREE.BackSide,vertexShader:VS,fragmentShader:'void main(){gl_FragColor=vec4(.075,.055,.045,1.);}'});
 pf=mk(lg,fm,NP);pk=mk(lg,im,NP);pk.instanceMatrix=pf.instanceMatrix;pk.userData.ink=1;st=mk(starG(),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false}),NS);
 const tg=new THREE.TorusGeometry(1,.13,7,30);tg.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(NR*3),3));rg=mk(tg,fm,NR);RKT.g=G;return G;};
const live=()=>{RKT.warm();if(!G.parent)scene.add(G);RKT.on=true;};
const put=(L,max,o)=>{if(L.length>=max)L.shift();o.t=0;o.a=o.a??rnd(6.28);L.push(o);live();return o;};
RKT.puff=o=>put(PF,NP,{v:V(),r0:.05,r1:.2,T:.8,c:0xf3ead6,g:-.4,drag:2.2,...o,p:o.p.clone()});
RKT.star=(p,s,T=.12)=>put(ST,NS,{p:p.clone(),s,T});
RKT.ring=(p,n,r,T=.5,c=0xf3ead6)=>put(RG,NR,{p:p.clone(),n:n.clone(),r,T,c});
/* the shape of a flying rocket, once a kind */
const mesh=k=>{if(rkM[k])return rkM[k];const K=tkKit(9);K.near=true;const D=GBG.rockets[k];D.d(K,GBG.kit(K));const q=K.done();return rkM[k]={g:q.g,k:q.k,free:[]};};
RKT.model=k=>{const M=mesh(k),o=M.free.pop();if(o)return o;const g=new THREE.Group(),a=new THREE.Mesh(M.g,tkMat(0)),b=new THREE.Mesh(M.k,GK.mats().inkOf(.005));b.userData.ink=1;for(const x of[a,b]){x.raycast=()=>{};x.frustumCulled=false;g.add(x);}g.userData.k=k;return g;};
const drop=g=>{g.removeFromParent();rkM[g.userData.k].free.push(g);};
/* ---- what it meets between a and b: somebody, a wall, a thing, the ground ---- */
const H={p:V(),n:V(),foe:null,spot:null};
RKT.meet=(a,b,rad,foes=1)=>{H.foe=null;H.spot=null;let bd=1e9,hit=0;_b.copy(b).sub(a);const L=_b.length();if(L<1e-5)return null;const dir=_b.clone().divideScalar(L);
 if(foes)for(const E of ENEMIES){const c=E.pos();const t=cl(_a.copy(c).sub(a).dot(dir),0,L);_c.copy(a).addScaledVector(dir,t);if(_c.distanceTo(c)>(E.r||.5)+rad+(E.test?1.6:0))continue;if(E.test){const h=E.test(a,b,rad);if(!h)continue;const q=h.p.distanceTo(a);if(q<bd){bd=q;hit=1;H.p.copy(h.p);H.n.copy(h.n);H.foe=E;H.spot=h.spot;}}else if(t<bd){bd=t;hit=1;H.p.copy(_c);H.n.copy(_c).sub(c).normalize();H.foe=E;}}
 if(!ray)ray=new THREE.Raycaster();ray.set(a,dir);ray.far=Math.min(L+rad,bd);const h=ray.intersectObjects([groups.walls,groups.items,groups.floors],true).find(h=>h.object.visible);if(h&&h.distance<bd){bd=h.distance;hit=1;H.foe=null;H.p.copy(h.point);if(h.face)H.n.copy(h.face.normal).transformDirection(h.object.matrixWorld);else H.n.copy(dir).negate();if(H.n.dot(dir)>0)H.n.negate();}
 const far=(q)=>{if(q<Math.min(bd,L+rad)){bd=q;hit=1;H.foe=null;H.p.copy(a).addScaledVector(dir,q);H.n.copy(dir).negate();}};
 try{if(typeof MAG!=='undefined'&&MAG.on)far(magRay(a,dir,L+rad));if(SEA.v>0&&typeof ATL!=='undefined'&&ATL.on)far(atlRay(a,dir,L+rad));if(typeof MZRD!=='undefined'&&MZRD.on){const O={prev:a,vel:_b.clone(),g:{position:b}},q=MZRorb(O,b);if(q&&q.p.distanceTo(a)<bd){bd=q.p.distanceTo(a);hit=1;H.foe=q.foe||null;H.p.copy(q.p);H.n.copy(q.n);}}}catch(e){}
 /* the ground: looked at every half metre of the way */const n=Math.max(1,Math.ceil(Math.min(L,bd)/.5));for(let i=1;i<=n;i++){const q=Math.min(L,bd)*i/n;_c.copy(a).addScaledVector(dir,q);const l=_c.length();_a.copy(_c).divideScalar(l);const gh=Math.max(groundH(_a),poolTop(_a)??-.35);if(l<R+gh+rad*.5){H.foe=null;H.spot=null;H.p.copy(_a).multiplyScalar(R+gh);H.n.copy(_a);return H;}}
 return hit?H:null;};
/* ---- the bang ---- */
const WORDS={rktube:['BOOM!','KA-BOOM!'],rkpoint:['SPLAT!','KA-PLOMP!'],rkfour:['TA-DAA!','BA-DUMM!'],rksteer:['COO-BOOM!','SPECIAL DELIVERY!'],rkdrum:['POP!','POP-POP!'],rkonce:['THE END!','KA-BLAMMO!'],rkshark:['CHOMP!','GULP-BOOM!']};
const COL=[0xfff0b8,0xffc23a,0xf5862a,0xd9482b];
RKT.boom=(p,n,o={})=>{const k=o.k||'rktube',Rm=o.R||3.5,s=Rm/3.5,up=_n.copy(p).normalize().clone(),near=cl(p.distanceTo(camera.position)/4,.35,1);
 RKT.star(p.clone().addScaledVector(n,.25),1.9*s*near,.16);RKT.star(p.clone().addScaledVector(n,.3),1.1*s*near,.26);
 /* fire first, in the middle; smoke round it, slower; a ring along the ground; crumbs in high arcs */
 for(let i=0;i<9;i++){_a.set(pm(1),pm(1),pm(1)).normalize();RKT.puff({p:_c.copy(p).addScaledVector(_a,.25*s).addScaledVector(n,.2),v:_a.clone().multiplyScalar(rnd(4.6,2.4)*s).addScaledVector(n,1.6*s),r0:.16*s*near,r1:rnd(.55,.34)*s*near,T:rnd(.42,.26),c:COL[i%4],g:-1.2,drag:5});}
 for(let i=0;i<13;i++){const a=i/13*2*PI+rnd(.3);_a.set(Math.cos(a),0,Math.sin(a)).applyQuaternion(_q.setFromUnitVectors(_y,n));RKT.puff({p:_c.copy(p).addScaledVector(_a,.45*s).addScaledVector(n,.12),v:_a.clone().multiplyScalar(rnd(4.4,3.0)*s).addScaledVector(n,rnd(1.4,.3)*s),r0:.14*s,r1:rnd(.62,.40)*s*near,T:rnd(1.15,.70),c:i%3?0xfffaf0:0xd8d2cc,g:-.7,drag:3.6});}
 for(let i=0;i<8;i++){_a.set(pm(1),pm(1),pm(1)).normalize();RKT.puff({p,v:_a.clone().multiplyScalar(rnd(4.5,2)).addScaledVector(n,rnd(6.5,3.5)),r0:.07*s,r1:.035,T:rnd(.95,.6),c:i%2?0x5b4a3c:0x8c7a63,g:9.5,drag:.15});}
 RKT.ring(p.clone().addScaledVector(n,.15),n,2.3*s,.42,0xfff4d8);
 if(typeof wzWord==='function'){const w=WORDS[k]||WORDS.rktube;wzWord(p.clone().addScaledVector(up,1.1),w[Math.floor(rnd(w.length))],'crit');}
 const hk=typeof hearK==='function'?Math.max(.12*(p.distanceTo(camera.position)<90),hearK(p,60)):1;if(hk>.01)try{RKT.snd(k,hk,s);}catch(e){}
 /* everybody within reach: whoever it met gets all of it, the rest less the further off */
 const skip=o.direct||null;if(skip)strike(skip,{dmg:o.dmg||16,p:H.p.clone(),dir:(o.dir||n).clone(),k:'rocket',spot:o.spot,kb:2.4,burst:1});
 if(o.dmg)for(const E of ENEMIES.slice()){if(E===skip||!E.hit)continue;const c=E.pos().clone(),d=Math.max(0,c.distanceTo(p)-(E.r||.5)*.6);if(d>Rm||E.grp&&skip&&E.grp===skip.grp)continue;const f=1-.65*d/Rm;strike(E,{dmg:o.dmg*f,p:c,dir:c.clone().sub(p).normalize(),k:'rocket',spot:null,kb:2.4*f,burst:1});}
 if(o.mine&&fp&&!fp.inRocket&&!fp.sit){const me=_p.copy(fp.p).multiplyScalar(R+(fp.y||0)+.8),d=me.distanceTo(p);VIT.shake=Math.max(VIT.shake||0,.55*cl(1-d/16));
  if(d<Rm*.95){/* rocket jump */const f=1-.45*d/Rm,u=fp.p.clone();fp.vy=Math.max(fp.vy||0,0)*.4+10.5*f*Math.sqrt(FPG.g||1);fp.dj=0;fp.rkj=1;const aw=me.clone().sub(p);aw.addScaledVector(u,-aw.dot(u));if(aw.lengthSq()>.02)fp.kick=aw.normalize().multiplyScalar(4.6*f);if(!CREATIVE)hurt(Math.round(RKT_SELF*f),{big:0,inv:.3});}}
 if(window.GUN&&GUN.heard)GUN.heard(p,30);if(GBG.onBoom)GBG.onBoom(p,Rm,o);};
const strike=(E,o)=>{if(typeof buffMul==='function')o.dmg*=buffMul('dmg');try{return ARMS.hit(ARMS.blast(),E,o,typeof wzStrike==='function'?wzStrike:null);}catch(e){console.warn(e);}};
RKT.snd=(k,h,s)=>{sample('bol-boom'+(Math.random()<.5?1:2),{g:.55*h,rate:rnd(1.08,.94)/Math.sqrt(s)});sample('impact-deep-hard',{g:.5*h,rate:.7});if(k==='rkdrum')sample('pop-large-out',{g:.4*h,rate:.7});};
/* ---- flying ---- */
RKT.fire=o=>{const D=GBG.rockets[o.k],r={k:o.k,p:o.p.clone(),v:o.v.clone(),q:o.p.clone(),t:0,T:o.T||6,dmg:16,R:3.5,g:0,spin:o.k==='rkpoint'?9:2.5,s:0,roll:rnd(6),wob:o.k==='rkonce'?1:.35,...o};r.p=o.p.clone();r.v=o.v.clone();r.sp=r.v.length();r.on=true;r.m=RKT.model(o.k);r.len=D.len;live();G.add(r.m);if(r.turn)RKT.view=r;RKT.L.push(r);aim(r);return r;};
const aim=r=>{r.m.position.copy(r.p);_a.copy(r.v).normalize();_q.setFromUnitVectors(_z,_a);/* upright: birds and sharks don't fly on their backs */_b.copy(r.p).normalize();const y=_b.addScaledVector(_a,-_b.dot(_a));if(y.lengthSq()>1e-4){y.normalize();_c.crossVectors(y,_a);_m.makeBasis(_c,y,_a);_q.setFromRotationMatrix(_m);}
 const face=r.k==='rksteer'||r.k==='rkshark',w=Math.sin(r.t*17+r.roll)*.05*r.wob;_q2.setFromAxisAngle(_z,face?Math.sin(r.t*6)*.22+(r.bank||0):r.t*r.spin+r.roll);r.m.quaternion.copy(_q).multiply(_q2);r.m.rotateX(w);const k=r.t<.12?1.35-2.9*r.t:1;const z=1+.6*cl(r.t*6);/* bigger in the air than in the tube, or nobody sees its face */r.m.scale.set(z/Math.sqrt(k),z/Math.sqrt(k),z*k);};
const end=(r,h)=>{r.on=false;drop(r.m);if(RKT.view===r)RKT.view=null;if(h!==0)RKT.boom(h?h.p.clone():r.p.clone(),h?h.n.clone():_n.copy(r.p).normalize().clone(),{dmg:r.dmg,R:r.R,mine:r.mine,k:r.k,direct:h&&h.foe,spot:h&&h.spot,dir:r.v.clone().normalize()});if(r.done)r.done(h);};
RKT.stop=()=>{for(const r of RKT.L)if(r.on)end(r,0);RKT.L.length=0;PF.length=ST.length=RG.length=0;if(G){for(const m of[pf,pk,st,rg])m.count=0;G.removeFromParent();}RKT.on=false;};
RKT.tick=dt=>{if(!RKT.on)return;dt=Math.min(dt,.05);
 for(let i=RKT.L.length-1;i>=0;i--){const r=RKT.L[i];if(!r.on){RKT.L.splice(i,1);continue;}r.t+=dt;r.q.copy(r.p);const up=_n.copy(r.p).normalize();
  if(r.turn&&r.look){/* it follows where you look, no quicker than a bird can */const d=r.look(),a=_a.copy(r.v).normalize(),an=a.angleTo(d);if(an>1e-3){const x=_b.crossVectors(a,d).normalize();r.bank=(r.bank||0)+(cl(-x.dot(up)*an*2.2,-.9,.9)-(r.bank||0))*Math.min(1,dt*6);r.v.applyAxisAngle(x,Math.min(an,r.turn*dt)).setLength(r.sp);}}
  else if(r.g)r.v.addScaledVector(up,-r.g*dt);
  r.p.addScaledVector(r.v,dt);const h=r.t>.02?RKT.meet(r.q,r.p,.07):null;if(h){RKT.L.splice(i,1);end(r,h);continue;}if(r.t>r.T){RKT.L.splice(i,1);end(r,null);continue;}aim(r);
  /* smoke, a ball every so many centimetres of the way */const st0=r.k==='rkdrum'?.55:.30;r.s+=r.v.length()*dt;let n=0;while(r.s>st0&&n++<7){r.s-=st0;_a.copy(r.v).normalize();_c.copy(r.p).addScaledVector(_a,-r.len*.6-r.s);/* through your own eyes the first of it is small and soon gone, or it hides what you shot at */const w=r.mine&&typeof fp!=='undefined'&&fp&&!fp.tp?Math.min(1,.22+Math.max(0,_c.distanceTo(camera.position)-1)/11):1;RKT.puff({p:_c,v:_a.clone().multiplyScalar(-1.1).add(_b.set(pm(.3),pm(.3),pm(.3))),r0:.085*w,r1:(r.k==='rkdrum'?.13:rnd(.31,.20))*w,T:(r.k==='rkdrum'?.45:rnd(1.0,.7))*(.35+.65*w),c:r.k==='rksteer'?0xf2f8ff:0xfffaf0,hot:.13,g:-.35});}}
 /* smoke */const U=RKT.U.uUp.value;U.copy(camera.position).normalize();let c=0;const ca=pf.geometry.attributes.iC.array;for(let i=PF.length-1;i>=0;i--){const o=PF[i];o.t+=dt;if(o.t>=o.T){PF.splice(i,1);continue;}const e=Math.exp(-o.drag*dt);o.v.multiplyScalar(e);_n.copy(o.p).normalize();o.v.addScaledVector(_n,-o.g*dt);o.p.addScaledVector(o.v,dt);const f=o.t/o.T,r=(o.r0+(o.r1-o.r0)*(1-(1-f)**3))*(f>.55?Math.sqrt(1-((f-.55)/.45)**2):1);_q.setFromAxisAngle(_s.set(Math.cos(o.a),Math.sin(o.a),.4).normalize(),o.a+o.t*.8);_m.compose(o.p,_q,_s.setScalar(Math.max(r,.001)));pf.setMatrixAt(c,_m);_col.set(o.c);if(o.hot&&o.t<o.hot)_col.lerp(_c1.set(o.t<o.hot*.4?0xffe08a:0xff9a2a),1-(o.t/o.hot)**3);_col.toArray(ca,c*3);c++;}
 pf.count=pk.count=c;pf.instanceMatrix.needsUpdate=true;pf.geometry.attributes.iC.needsUpdate=true;
 c=0;for(let i=ST.length-1;i>=0;i--){const o=ST[i];o.t+=dt;if(o.t>=o.T){ST.splice(i,1);continue;}const f=o.t/o.T,s=o.s*(f<.3?.55+1.5*f:1-.9*((f-.3)/.7)**2);_q.copy(camera.quaternion).multiply(_q2.setFromAxisAngle(_z,o.a+f*.5));st.setMatrixAt(c++,_m.compose(o.p,_q,_s.setScalar(s)));}st.count=c;st.instanceMatrix.needsUpdate=true;
 c=0;const ra=rg.geometry.attributes.iC.array;for(let i=RG.length-1;i>=0;i--){const o=RG[i];o.t+=dt;if(o.t>=o.T){RG.splice(i,1);continue;}const f=o.t/o.T,r=o.r*(1-(1-f)**2.4),th=o.r*(1-f)*1.1;rg.setMatrixAt(c,_m.compose(o.p,_q.setFromUnitVectors(_z,o.n),_s.set(r,r,th)));_col.set(o.c).toArray(ra,c*3);c++;}rg.count=c;rg.instanceMatrix.needsUpdate=true;rg.geometry.attributes.iC.needsUpdate=true;
 if(!RKT.L.length&&!PF.length&&!ST.length&&!RG.length){RKT.on=false;G.removeFromParent();}};
/* it runs with everything else that flies */
{const t0=wgTick;wgTick=function(dt){t0(dt);RKT.tick(dt);};}
}
