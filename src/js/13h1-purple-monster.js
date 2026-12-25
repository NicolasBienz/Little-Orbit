/* ---------- the purple monster's body ----------
   It walks like a spider: every foot stands at its own spot in the world and stays there while the body moves over it; when a foot is left too far behind it
   lifts, arcs over to where the body will be, and comes down (mzLegs). The legs take turns in two threes, but each goes when it needs to. The body has weight:
   it speeds up and slows down, dips and rolls with the feet that are off the ground (E.b springs). Head, jaw and spine still play the model's clips (Idle, Bite, Sting).
   Bones are laid along where their joints should be (mzLay): the matrices are worked out here (matrixAutoUpdate off), so a bone can be stretched along itself,
   which is what the tail does when it strikes (E.tail).
   Parts (MZP): six legs, tail, head, each with its own health (E.part). A part at 0 comes off (mzLose): it's thrown clear and its bones shrink to nothing.
   No head: dead. No tail: no sting. Fewer legs: slower, sagging to the side they're missing from; with 1 or 0 it only drags itself along.
   Any melee weapon (o.melee) takes a leg off in one hit (the user's rule). MZHIT(E,o) is told of every hit that counted. A blow only lands when no wall is in between (mzSees, asked when it lands: mzBonk).
   Dead: mzDead throws the body on its back, wherever it was (E.dd), and it pops. */
/* every hit on a purple monster, in one place, for whoever wants to show something: wrap it. o = {part 'head'|'tail'|'FR'…, leg, dmg, lost (that part came off), kill, weapon (id of a melee weapon, else ''), own (you did it, not a trap or another monster), at (where, world)} */
function MZHIT(E,o){}
var MZP=[{id:'FR',b:['bone_7','bone_8'],hp:2,g:0},{id:'FL',b:['tripo0_Left_Limb_0','tripo0_Left_Limb_1','tripo0_Left_Limb_2'],hp:2,g:1},{id:'MR',b:['tripo0_Right_Limb_0','tripo0_Right_Limb_1','tripo0_Right_Limb_2'],hp:2,g:1},
 {id:'ML',b:['tripo1_Left_Limb_0','tripo1_Left_Limb_1','tripo1_Left_Limb_2','tripo1_Left_Limb_3','tripo1_Left_Limb_4'],hp:2,g:0},{id:'HR',b:['tripo1_Right_Limb_0','tripo1_Right_Limb_1','tripo1_Right_Limb_2','tripo1_Right_Limb_3'],hp:2,g:0},{id:'HL',b:['2_Left_Limb_0','2_Left_Limb_1','2_Left_Limb_2','2_Left_Limb_3'],hp:2,g:1},
 {id:'tail',b:['Tail_0','Tail_1','Tail_2','Tail_3','Tail_4','Telson','Aculeus'],hp:3},{id:'head',b:['tripoSpine_4','Jaw'],hp:6}],MZR=null,MZ_FLY=[];
const _m1=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_q1=new THREE.Quaternion();
const mzName=s=>s.replace(/[:.]/g,'');
/* measured once on the model: each leg's tip, where its foot rests, and which triangles belong to each part */
function mzRig(){if(MZR)return MZR;const R0=MZR={tip:{},rest:{},tris:{}};MZ_TPL.updateMatrixWorld(true);const sk=[];MZ_TPL.traverse(o=>{if(o.isSkinnedMesh)sk.push(o);});const bones=sk[0].skeleton.bones;R0.sk=sk;
  for(const p of MZP){const ids=[];for(const s of sk){const set=new Set();const g=s.geometry,I=g.attributes.skinIndex,W=g.attributes.skinWeight,B=s.skeleton.bones,own=new Set(p.b.map(n=>B.findIndex(b=>mzName(b.name)===mzName(n))));p.b.forEach((n,k)=>{if(!B.some(b=>mzName(b.name)===mzName(n)))console.warn('monster bone?',n);});
      const dom=i=>{let w=0;for(let j=0;j<4;j++)if(own.has(I.getComponent(i,j)))w+=W.getComponent(i,j);return w>.5;},T=[];for(let t=0;t<g.index.count;t+=3){const a=g.index.getX(t),b=g.index.getX(t+1),c=g.index.getX(t+2);if(dom(a)&&dom(b)&&dom(c))T.push(a,b,c);}ids.push(T);}
    R0.tris[p.id]=ids;if(p.g==null)continue;/* the foot: the lowest part of the limb */const P=[],v=new THREE.Vector3();ids.forEach((T,k)=>{const s=sk[k];for(const i of new Set(T)){v.fromBufferAttribute(s.geometry.attributes.position,i);s.applyBoneTransform(i,v);P.push(v.clone().applyMatrix4(s.matrixWorld));}});P.sort((a,b)=>a.y-b.y);const n=Math.max(1,Math.round(P.length*.06)),f=new THREE.Vector3();for(const q of P.slice(0,n))f.add(q);f.multiplyScalar(1/n);
    const last=bones.find(b=>mzName(b.name)===mzName(p.b[p.b.length-1]));R0.tip[p.id]=f.clone().applyMatrix4(last.matrixWorld.clone().invert());R0.rest[p.id]=f;}
  return R0;}
function mzModel(){mzRig();const root=new THREE.Group(),inner=SkeletonUtils.clone(MZ_TPL);inner.rotation.y=Math.PI/2;inner.scale.setScalar(MZ_MS);root.add(inner);
  const mixer=new THREE.AnimationMixer(inner),acts={};for(const cl of MZ_TPL.userData.anims||[])acts[cl.name]=mixer.clipAction(cl);const by={};inner.traverse(o=>{if(o.isBone)by[mzName(o.name)]=o;});
  const ch={};for(const p of MZP){ch[p.id]=p.b.map(n=>by[mzName(n)]);if(p.id!=='head')for(const b of ch[p.id])b.matrixAutoUpdate=false;}
  return{root,inner,mixer,acts,ch,feet:MZP.filter(p=>p.g!=null).map(p=>({p,w:null,t:1,from:new THREE.Vector3(),to:new THREE.Vector3(),rest:MZR.rest[p.id].clone().multiplyScalar(MZ_MS).applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2)}))};}
/* lay a chain of bones along new joint places P (world, one more than the bones: the tip). st: also stretch each bone to reach the next joint */
function mzLay(B,tipL,P,st){let pw=B[0].parent.matrixWorld,par=pw.clone();const old=[],W=[];for(const b of B){_m1.compose(b.position,b.quaternion,b.scale);const w=new THREE.Matrix4().multiplyMatrices(W.length?W[W.length-1]:pw,_m1);W.push(w);old.push(new THREE.Vector3().setFromMatrixPosition(w));}
  old.push(tipL.clone().applyMatrix4(W[W.length-1]));
  for(let k=0;k<B.length;k++){const d0=_v1.copy(old[k+1]).sub(old[k]),l0=d0.length()||1e-6;d0.multiplyScalar(1/l0);const d1=_v2.copy(P[k+1]).sub(P[k]),l1=d1.length()||1e-6;d1.multiplyScalar(1/l1);const N=new THREE.Matrix4().makeTranslation(P[k].x,P[k].y,P[k].z).multiply(_m1.makeRotationFromQuaternion(_q1.setFromUnitVectors(d0,d1)));
    if(st){const s=l1/l0-1,{x,y,z}=d0;N.multiply(_m2.set(1+s*x*x,s*x*y,s*x*z,0,s*x*y,1+s*y*y,s*y*z,0,s*x*z,s*y*z,1+s*z*z,0,0,0,0,1));}
    N.multiply(_m2.makeTranslation(-old[k].x,-old[k].y,-old[k].z)).multiply(W[k]);B[k].matrix.copy(par.invert()).multiply(N);par=N.clone();B[k].matrixWorldNeedsUpdate=true;}return W;}
/* its joints as the clips have them (world), tip last */
function mzJoints(B,tipL){let w=B[0].parent.matrixWorld;const o=[];for(const b of B){_m1.compose(b.position,b.quaternion,b.scale);w=new THREE.Matrix4().multiplyMatrices(w,_m1);o.push(new THREE.Vector3().setFromMatrixPosition(w));}o.push(tipL.clone().applyMatrix4(w));return o;}
/* reach: move the joints so the tip is at T, bones keeping their lengths; knees kept up and out */
function mzReach(J,T,up,out){const n=J.length-1,L=[];let tot=0;for(let i=0;i<n;i++){L.push(J[i].distanceTo(J[i+1]));tot+=L[i];}const O=J[0].clone();if(O.distanceTo(T)>tot*.995){const d=T.clone().sub(O).normalize();for(let i=1;i<=n;i++)J[i].copy(J[i-1]).addScaledVector(d,L[i-1]);return J;}
  for(let i=1;i<n;i++)J[i].addScaledVector(up,.18*tot).addScaledVector(out,.08*tot);
  for(let k=0;k<4;k++){J[n].copy(T);for(let i=n-1;i>=0;i--)J[i].sub(J[i+1]).setLength(L[i]).add(J[i+1]);J[0].copy(O);for(let i=1;i<=n;i++)J[i].sub(J[i-1]).setLength(L[i-1]).add(J[i-1]);}return J;}
const mzLegsLeft=E=>E.part?MZP.reduce((n,p,i)=>n+(p.g!=null&&E.part[i]>0?1:0),0):6,mzHas=(E,id)=>!E.part||E.part[MZP.findIndex(p=>p.id===id)]>0;
/* how fast it can go with the legs it has */
const mzPace=E=>{const n=mzLegsLeft(E);return n<=1?(n?.15:.08)*(E.spd||1):Math.pow(n/6,.75)*(E.spd||1)*(E.cold>0?.45:1);};
function mzLegs(E,dt){const M=E.mdl,root=M.root,up=_mzU.set(0,1,0).applyQuaternion(root.quaternion).clone(),v=E.vel||(E.vel=new THREE.Vector3()),air=E.mode==='jump'&&E.j&&E.j.ph==='fly'||E.mode==='drop',dead=E.dead,Tst=.20,busy=[0,0];let off=0,roll=0;
  for(const F of M.feet)if(F.t<1)busy[F.p.g]++;
  M.feet.forEach((F,i)=>{const alive=!E.part||E.part[i]>0,home=root.localToWorld(F.rest.clone());if(E.wl&&!dead)mzFoot(E.wl,home);if(!F.w)F.w=home.clone();
    if(dead){/* kicks in the air, then the legs curl up */const k=Math.min(1,E.fall/.9),tw=(1-k)*.35+.05,r=F.rest.clone().multiplyScalar(1-.62*k);r.y+=.30+.32*k+tw*Math.sin(E.fall*17+i*2.1);r.z+=tw*Math.cos(E.fall*15+i*1.7);F.w.lerp(root.localToWorld(r),1-Math.exp(-dt*(14+20*k)));F.t=1;}
    else if(air){const q=E.j?E.j.k:.5,r=F.rest.clone();r.x*=1.12;r.z=r.z*.9+(q<.55?-.35:.42)*(q<.55?1:(q-.55)/.45);r.y=.30*Math.sin(Math.PI*Math.min(1,q));F.w.lerp(root.localToWorld(r),Math.min(1,dt*16));F.t=1;}
    else{const ideal=home.clone().addScaledVector(v,Tst*.75);if(E.wl)mzFoot(E.wl,ideal);const far=F.w.distanceTo(home),thr=.30+.05*v.length();if(F.t>=1&&(far>1.25||(far>thr&&(!busy[1-F.p.g]||far>thr*1.9)))){F.t=0;F.from.copy(F.w);busy[F.p.g]++;F.h=.20+.10*Math.random();F.d=Tst*(.85+.3*Math.random());}
      if(F.t<1){F.t=Math.min(1,F.t+dt/F.d);F.to.copy(ideal);const e=F.t*F.t*(3-2*F.t);F.w.copy(F.from).lerp(F.to,e).addScaledVector(up,F.h*Math.sin(Math.PI*Math.pow(F.t,.8)));if(alive){off++;roll+=Math.sign(F.rest.x);}
        if(F.t>=1&&alive&&E.near<14)mzTap(E);}}
    const B=M.ch[F.p.id],tip=MZR.tip[F.p.id];if(!alive){B[0].matrix.compose(B[0].position,B[0].quaternion,_v1.setScalar(.001));for(let k=1;k<B.length;k++)B[k].matrix.compose(B[k].position,B[k].quaternion,B[k].scale);return;}
    const out=home.clone().sub(root.position).addScaledVector(up,-home.clone().sub(root.position).dot(up)).normalize();mzLay(B,tip,mzReach(mzJoints(B,tip),F.w,up,out));});
  return{off,roll};}
const _mzU=new THREE.Vector3();
function mzTap(E){const t=performance.now();if(t-(MZ.tapT||0)<45)return;MZ.tapT=t;const k=Math.pow(1-E.near/14,2);try{noise(.025,2100+Math.random()*900,3,.05*k,'bandpass');}catch(e){}}
const MZ_TL=[.34,.34,.34,.32,.30,.28,.26],root_s=M=>Math.min(1,M.root.scale.x/(M.root.userData.sc||M.root.scale.x));
/* the tail: rears up, then its joints fly apart as it shoots out to E.tail.to, and it pulls itself back in */
function mzTail(E,dt){const M=E.mdl,B=M.ch.tail,tipL=_v2.set(0,0,0).clone(),J=mzJoints(B,new THREE.Vector3(0,.08,0));if(!mzHas(E,'tail')){B.forEach((b,k)=>b.matrix.compose(b.position,b.quaternion,k===1?_v1.setScalar(.001):b.scale));return;}
  if(E.dead){/* on its back the tail falls out behind it, flat on the ground */const k=Math.min(1,Math.max(0,E.fall-.12)/.45),e=k*k*(3-2*k),g=E.p.clone(),q=M.root.quaternion,bk=new THREE.Vector3(0,0,-1).applyQuaternion(q);bk.addScaledVector(g,-bk.dot(g)).normalize();const sd=new THREE.Vector3().crossVectors(g,bk),T=J[0].clone(),fl=R+Math.max(0,groundH(g))+.16*(E.sc||1),bend=E.ds>.5?1:-1;
    for(let i=1;i<J.length;i++){const l=(MZ_TL[i-1]||.3)*(E.sc||1)*root_s(M),a=bend*(.12+.16*i)+(1-k)*.4*Math.sin(E.fall*14-i),q0=T.length();T.addScaledVector(bk,l*Math.cos(a)).addScaledVector(sd,l*Math.sin(a));T.setLength(Math.max(fl,Math.min(q0,q0-l*.7)));J[i].lerp(T,e);const jl=J[i].length();if(jl<fl)J[i].setLength(fl);}mzLay(B,new THREE.Vector3(0,.08,0),J,1);return;}
  const X=E.tail,root=M.root,up=_mzU.set(0,1,0).applyQuaternion(root.quaternion).clone();E.sway=(E.sway||Math.random()*9)+dt;
  const n=J.length;if(!X){/* it never hangs still: a slow sway running up it, lagging behind the body */const side=new THREE.Vector3(1,0,0).applyQuaternion(root.quaternion),lag=(E.vel?E.vel.dot(side):0);for(let i=1;i<n;i++){const k=i/n;J[i].addScaledVector(side,(.16*Math.sin(E.sway*2.1-k*2.6)-lag*.05)*k*k).addScaledVector(up,.05*Math.sin(E.sway*3.3-k*2)*k);}mzLay(B,new THREE.Vector3(0,.08,0),J,1);return;}
  /* the strike's own line: from the root up over its back, then straight down the line at the target */
  const S=J[0].clone(),T=X.to,fwd=T.clone().sub(S);fwd.addScaledVector(up,-fwd.dot(up));const d=fwd.length();fwd.normalize();const s=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},rear=s(0,.42,X.t)*(1-s(.5,.6,X.t)),go=s(.5,.64,X.t)*(1-s(.86,1.35,X.t));
  const c=new THREE.CubicBezierCurve3(S,S.clone().addScaledVector(up,1.5).addScaledVector(fwd,-.55),S.clone().lerp(T,.45).addScaledVector(up,1.35+.10*d),T);
  for(let i=1;i<n;i++){const k=i/(n-1),r=J[i].clone().addScaledVector(up,.55*k*rear).addScaledVector(fwd,-.55*k*rear);J[i].copy(r).lerp(c.getPoint(k),go);}mzLay(B,new THREE.Vector3(0,.08,0),J,1);}
/* where a part is, to aim at */
function mzPartPos(E,i){/* no body yet (far off, hit by a trap) */if(!E.mdl)return mzWorld(E).clone().setLength(R+.8);const p=MZP[i],M=E.mdl;if(p.g!=null){const B=M.ch[p.id][Math.min(1,M.ch[p.id].length-1)];return new THREE.Vector3().setFromMatrixPosition(B.matrixWorld).lerp(M.feet[i].w||E.p.clone().multiplyScalar(R),.45);}
  const B=M.ch[p.id];return new THREE.Vector3().setFromMatrixPosition(B[p.id==='tail'?3:0].matrixWorld).addScaledVector(E.p,p.id==='head'?.05:0);}
/* aimable while it's near: one target for each part it still has (grp: a swing only hits one of them) */
function mzAim(E,on){if(on===!!E.aim)return;if(on){E.aim=MZP.map((p,i)=>({grp:E,hd:p.id==='head',pos:()=>mzPartPos(E,i),r:(p.id==='head'?.42:p.id==='tail'?.42:.32)*(E.sc||1),hit:o=>mzHitPart(E,i,o)}));E.aim.forEach((a,i)=>{if(E.part[i]>0)ENEMIES.push(a);});}else{for(const a of E.aim){const i=ENEMIES.indexOf(a);if(i>=0)ENEMIES.splice(i,1);}E.aim=null;}}
function mzHitPart(E,i,o){if(E.dead||!(E.part[i]>0))return;const p=MZP[i],at=mzPartPos(E,i),had=E.part[i];if(p.g!=null&&o.melee)E.part[i]=0;else E.part[i]-=o.dmg||1;E.sq=1;mzGoo(at,8);mzTell(E,i,at);if(E.mode==='wander'||E.mode==='idle')E.mode='chase';E.mad=8;
  if(o.dir&&E.vel)E.vel.addScaledVector(o.dir,1.2);try{tone(300,120,.14,'sawtooth',.05);noise(.12,900,.3,.04,'bandpass');}catch(e){}const lost=E.part[i]<=0;if(lost)mzLose(E,i,o.dir);try{MZHIT(E,{part:p.id,leg:p.g!=null,dmg:Math.min(had,o.dmg||1),lost,kill:!!E.dead,weapon:o.melee||'',own:!o.raw&&!o.trap,at});}catch(e){console.warn(e);}}
/* its parts and how they're doing, over it for a moment after each hit */
function mzTell(E,i,at){let el=MZ.tell;if(!el){el=MZ.tell=document.createElement('div');el.id='mzTell';document.body.appendChild(el);}const n={head:'Head',tail:'Tail'}[MZP[i].id]||'Leg',m=MZP[i].hp*(E.k||1),h=Math.max(0,E.part[i]);el.innerHTML=`<b>${n}</b><i><u style="width:${100*h/m}%"></u></i>`;MZ.tellA=at;MZ.tellT=1.1;el.classList.add('on');}
function mzTellTick(dt){const el=MZ.tell;if(!el||!(MZ.tellT>0))return;MZ.tellT-=dt;if(MZ.tellT<=0||!MZ.on){el.classList.remove('on');return;}const v=MZ.tellA.clone().addScaledVector(MZ.tellA.clone().normalize(),.45).project(camera);if(v.z>1){el.classList.remove('on');return;}el.style.left=(v.x+1)/2*innerWidth+'px';el.style.top=(1-v.y)/2*innerHeight+'px';}
/* a part comes off: its own triangles, as they are at this moment, thrown clear */
function mzLose(E,i,dir){const p=MZP[i],M=E.mdl,at=mzPartPos(E,i);if(M){M.root.updateMatrixWorld(true);const g=new THREE.Group(),sk=[];M.inner.traverse(o=>{if(o.isSkinnedMesh)sk.push(o);});sk.forEach((s,k)=>{const T=MZR.tris[p.id][k];if(!T||!T.length)return;const mp=new Map(),P=[],UV=[],ix=[],v=new THREE.Vector3(),u=s.geometry.attributes.uv;for(const a of T){let q=mp.get(a);if(q==null){q=mp.size;mp.set(a,q);v.fromBufferAttribute(s.geometry.attributes.position,a);s.applyBoneTransform(a,v);v.applyMatrix4(s.matrixWorld).sub(at);P.push(v.x,v.y,v.z);UV.push(u.getX(a),u.getY(a));}ix.push(q);}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));G.setIndex(ix);G.computeVertexNormals();const o=new THREE.Mesh(G,s.material);o.castShadow=true;g.add(o);});
    g.position.copy(at);MZ.g.add(g);const up=E.p.clone(),d=at.clone().sub(E.p.clone().multiplyScalar(R)).normalize();MZ_FLY.push({g,t:0,v:d.multiplyScalar(2.2).addScaledVector(up,3.6).addScaledVector(dir||up,1.2),ax:new THREE.Vector3().randomDirection(),r0:R+.12});}
  if(E.aim){const k=ENEMIES.indexOf(E.aim[i]);if(k>=0)ENEMIES.splice(k,1);}mzGoo(at,22);try{noise(.18,700,1,.12,'lowpass');tone(180,60,.3,'sawtooth',.07);}catch(e){}
  if(p.id==='head'){mzDie(E);return;}if(p.id==='tail'){E.tail=null;if(E.mode==='sting')E.mode='chase';}}
function mzDie(E){if(E.dead)return;needKill();xpKill(40);E.dead=true;E.fall=0;E.tail=null;mzAim(E,false);if(E.mdl)mzPlay(E,'Idle',{ts:.2});if(!E.hall)MZ.respawn.push(performance.now()/1000+45);try{tone(220,60,.6,'sawtooth',.06);}catch(e){}}
/* purple drops */
var MZG_G=null,MZG_P=[];
function mzGoo(at,n){if(!MZG_G){MZG_G=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x9b3fe0,roughness:.25,emissive:0x2a0846}),90);MZG_G.frustumCulled=false;MZG_G.raycast=()=>{};MZG_G.count=0;scene.add(MZG_G);}const up=at.clone().normalize();for(let i=0;i<n&&MZG_P.length<90;i++)MZG_P.push({p:at.clone(),v:new THREE.Vector3().randomDirection().multiplyScalar(1+2.2*Math.random()).addScaledVector(up,1.5+1.5*Math.random()),s:.03+.05*Math.random(),t:0});}
function mzBits(dt){if(MZG_G){let n=0;for(let i=MZG_P.length-1;i>=0;i--){const o=MZG_P[i];o.t+=dt;if(o.t>1.1){MZG_P.splice(i,1);continue;}const l=o.p.length();if(l>R+.03){o.v.addScaledVector(o.p,-9*dt/l);o.p.addScaledVector(o.v,dt);}_m1.makeScale(o.s*(1.1-o.t),o.s*(1.1-o.t),o.s*(1.1-o.t)).setPosition(o.p);MZG_G.setMatrixAt(n++,_m1);}MZG_G.count=n;MZG_G.instanceMatrix.needsUpdate=true;}
  for(let i=MZ_FLY.length-1;i>=0;i--){const o=MZ_FLY[i];o.t+=dt;if(o.t>4.5){MZ.g.remove(o.g);o.g.children.forEach(m=>m.geometry.dispose());MZ_FLY.splice(i,1);continue;}const p=o.g.position,l=p.length();if(l>o.r0||o.v.dot(p)>0){o.v.addScaledVector(p,-11*dt/l);p.addScaledVector(o.v,dt);o.g.rotateOnWorldAxis(o.ax,dt*6);if(p.length()<o.r0)p.setLength(o.r0);}else if(o.v.lengthSq()>.05){/* a couple of bounces, still twitching */const u=p.clone().normalize(),vn=o.v.dot(u);o.v.addScaledVector(u,-1.45*vn).multiplyScalar(.5);}else o.g.rotateOnWorldAxis(p.clone().normalize(),Math.sin(o.t*30)*.05*Math.max(0,2.5-o.t));if(o.t>3.7)o.g.scale.setScalar(Math.max(.01,(4.5-o.t)/.8));}
  mzTellTick(dt);}
/* is there no wall between a and b (directions, with their heights over the ground)? asked of what you'd bump into, so closed doors, turning walls and pillars count too. s0, s1: metres left out at either end */
function mzClear2(a,ya,b,yb,s0=.5,s1=.35){if(!MZ.on)return true;const d=a.angleTo(b)*R;if(d<=s0+s1)return true;const q=_v1.clone(),n=Math.ceil((d-s0-s1)/.22);for(let i=0;i<=n;i++){const k=(s0+(d-s0-s1)*i/n)/d;q.copy(a).lerp(b,k).normalize();if(mazePen(q,.02,Math.max(0,ya+(yb-ya)*k))>0)return false;}return true;}
/* can what this one does reach you: from its head to your chest */
function mzSees(E){if(!fp)return false;const w=mzWorld(E),y=w.length()-R;return mzClear2(w.normalize(),y+1.0*(E.sc||1),fp.p,(fp.y||0)+1.0,E.wl?.75:.5);}
/* where you'll be in t seconds, going on as you are (MZ.pv: your speed over the ground, smoothed) */
function mzLead(t){return fp.p.clone().multiplyScalar(R).addScaledVector(MZ.pv||new THREE.Vector3(),t).normalize();}
function mzTrack(dt){if(!fp){MZ.pl=null;return;}const p=fp.p.clone().multiplyScalar(R);if(MZ.pl&&dt>0){const v=p.clone().sub(MZ.pl).multiplyScalar(1/dt);if(v.length()<30)(MZ.pv||(MZ.pv=new THREE.Vector3())).lerp(v,Math.min(1,dt*10));}MZ.pl=p;}
/* as far as it can go from a towards b without meeting a wall */
function mzClip2(a,b,max){let ang=Math.min(a.angleTo(b),max/R);const ax=new THREE.Vector3().crossVectors(a,b).normalize();for(;ang>.8/R;ang-=.5/R){const q=a.clone().applyAxisAngle(ax,ang).normalize();if(!mzNoGo(mzCellOf(q))&&mzLine(a,q)&&mazePen(q,.9)<=0)return q;}return null;}
/* the attacks. Leap: it crouches facing where you will be, then flies there in one go. Sting: the tail rears up, aims a little ahead of you, shoots out up to 8 m */
function mzAttack(E,dt,now,me,dme,ign){
  if(E.mode==='jump'){const J=E.j;J.t+=dt;if(J.ph==='crouch'){J.k=0;if(me&&!ign&&J.t<.34){J.aim=mzLead(.42-J.t+J.T*.9);const t=J.aim.clone().addScaledVector(E.p,-J.aim.dot(E.p));if(t.lengthSq()>1e-9)E.h.lerp(t.normalize(),Math.min(1,dt*12)).normalize();}
      if(J.t>.42){/* you're on a low hand: up at you, and over */const hi=E.hall&&fp&&fp.y>1.3;if(hi&&J.aim){const g=E.p.angleTo(J.aim);J.aim=E.p.clone().applyAxisAngle(new THREE.Vector3().crossVectors(E.p,J.aim).normalize(),Math.min(g*1.9,16/R)).normalize();}const to=J.aim&&mzClip2(E.p,J.aim,hi?16:13);if(!to){E.mode='chase';E.j=null;E.jumpT=now+1.2;return;}J.ph='fly';J.t=0;J.y0=E.wl?E.wl.y:0;if(E.wl){E.hop=J.y0;E.wl=null;E.wt=.3+Math.random();}J.from=E.p.clone();J.to=to;const d=to.angleTo(E.p)*R;J.T=.38+.045*d;J.h=hi?Math.min(4.6,fp.y+.5):.9+.16*d;J.ax=new THREE.Vector3().crossVectors(J.from,to).normalize();J.ang=J.from.angleTo(to);mzPlay(E,'Bite',{once:true,fade:.08,ts:1.1});try{noise(.35,700,.6,.09,'bandpass');tone(140,320,.25,'sawtooth',.05);}catch(e){}}}
    else if(J.ph==='fly'){const k=J.k=Math.min(1,J.t/J.T);E.p.copy(J.from).applyAxisAngle(J.ax,J.ang*k).normalize();E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.hop=J.h*4*k*(1-k)*(J.y0?.6:1)+(J.y0||0)*(1-k*k);if(!E.hitDone&&me&&!ign&&E.p.angleTo(me)*R<1.35&&Math.abs(E.hop-(fp.y||0))<1.6){E.hitDone=true;mzBonk(E,'Leap');}
      if(k>=1){E.hop=0;E.cell=mzCellOf(E.p);E.to=-1;J.ph='land';J.t=0;E.b.vy=-3.4;if(E.near<16)try{sample('impact-medium-soft',{rate:.7,g:.5*(1-E.near/16)});}catch(e){}if(!E.hitDone&&me&&!ign&&E.p.angleTo(me)*R<2.1&&(fp.y||0)<1.3){E.hitDone=true;mzBonk(E,'Leap');}}}
    else if(J.t>.38){E.mode='chase';E.j=null;E.jumpT=now+2.6+Math.random()*1.6;}return;}
  if(E.mode==='sting'){const X=E.tail;if(!X){E.mode='chase';return;}X.t+=dt;if(X.t<.48&&me&&!ign){const q=mzLead(.14+.48-X.t);const l=mzClip2(E.p,q,8.2)||E.p.clone().addScaledVector(E.h,2/R).normalize();X.to.copy(l).multiplyScalar(R+(X.t<.3?.9:Math.max(.35,Math.min(2.2,(fp.y||0)+.8))));const t=l.addScaledVector(E.p,-l.dot(E.p));if(t.lengthSq()>1e-9)E.h.lerp(t.normalize(),Math.min(1,dt*9)).normalize();}
    if(!X.snd&&X.t>.5){X.snd=1;try{noise(.16,2600,1,.1,'bandpass');tone(700,1500,.12,'sawtooth',.04);}catch(e){}}
    if(!E.hitDone&&X.t>.57&&X.t<.82&&fp&&!ign){const y=fp.p.clone().multiplyScalar(R+(fp.y||0)+.9);if(y.distanceTo(X.to)<1.15){E.hitDone=true;mzBonk(E,'Sting');}}
    if(X.t>=1.4){E.tail=null;E.mode='chase';E.atkT=now+.5;E.stT=now+1.6+Math.random();}return;}}
function mzStart(E,mode){E.mode=mode;E.hitDone=false;E.clipT=0;if(mode==='jump')E.j={ph:'crouch',t:0,k:0,T:.7,aim:null};else if(mode==='sting'){E.tail={t:0,to:E.p.clone().multiplyScalar(R+.8)};mzPlay(E,'Idle',{ts:1.6});try{noise(.4,1400,2,.05,'bandpass');}catch(e){}}}
/* the whole body for this frame */
/* dead: thrown up a little, over onto its back about its own middle, down to the ground (also out of a leap or off a wall), a last kick, and it pops */
var MZ_DC=.62,MZ_DB=.52;/* its middle over the feet, and how high the middle lies when it's on its back (metres at size 1) */
function mzDead(E,dt){const M=E.mdl,root=M.root,sc=E.sc||1;let D=E.dd;if(!D){const u=root.position.lengthSq()>1?root.position.clone().normalize():E.p.clone(),q0=root.userData.q0?root.quaternion.clone():null,f=E.h.clone().addScaledVector(u,-E.h.dot(u)).normalize(),x=new THREE.Vector3().crossVectors(u,f).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,u,f));
    if(!root.userData.q0){root.position.copy(mzWorld(E));}D=E.dd={q0:q0||q.clone(),q1:q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(E.ds>.5?1:-1)*Math.PI*.97)),c:null,v:(E.vel?E.vel.clone():new THREE.Vector3()).clampLength(0,4).multiplyScalar(.5),vy:3.2,s:sc,n:0};
    D.v.addScaledVector(u,-D.v.dot(u));const n=new THREE.Vector3(0,1,0).applyQuaternion(D.q0);D.c=root.position.clone().addScaledVector(n,MZ_DC*sc);const o=n.addScaledVector(u,-n.dot(u));if(o.length()>.4){/* off the wall it was on */D.v.addScaledVector(o.normalize(),3.4);D.vy=1.4;}root.userData.q0=1;}
  const u=D.c.clone().normalize(),st=Math.min(dt,.05),k=Math.min(1,E.fall/.55),e=k*k*(3-2*k),lie=(MZ_DC+(MZ_DB-MZ_DC)*e)*sc;
  const np=D.c.clone().addScaledVector(D.v,st),y0=D.c.length()-R,a=mazePen(np.clone().normalize(),.75,y0),b=mazePen(u,.75,y0);if(a>0&&a>=b)D.v.set(0,0,0);else D.c.copy(np);
  D.vy-=17*st;const un=D.c.clone().normalize(),fl=Math.max(0,groundH(un))+lie;let y=y0+D.vy*st;if(y<=fl){y=fl;if(D.vy<-2.2&&D.n<2){D.n++;D.vy*=-.32;if(D.n===1&&E.near<18)try{sample('impact-medium-soft',{rate:.75,g:.45*(1-E.near/18)});}catch(e){}}else D.vy=0;D.v.multiplyScalar(Math.pow(.004,st));}D.c.setLength(R+y);
  root.quaternion.copy(D.q0).slerp(D.q1,e);
  /* the end: it swells for a moment and pops into drops */const z=Math.max(0,E.fall-1.75),s=z<=0?1:z<.14?1+1.3*z:Math.max(.001,1.18*(1-(z-.14)/.12));if(z>.2&&!D.pop){D.pop=1;if(E.near<60)mzGoo(D.c.clone(),20);if(E.near<24)try{sample('pop-large-out',{rate:.75,g:.6*(1-E.near/24)});}catch(e){}}
  root.userData.sc=sc;root.scale.setScalar(sc*s);root.position.copy(D.c).addScaledVector(new THREE.Vector3(0,1,0).applyQuaternion(root.quaternion),-MZ_DC*sc*s);}
function mzPose(E,dt){const M=E.mdl,root=M.root,b=E.b;M.mixer.update(dt);let up,f,wall=false;
  if(E.dead){mzDead(E,dt);M.inner.position.set(0,0,0);M.inner.rotation.set(0,Math.PI/2,0);M.inner.scale.setScalar(MZ_MS);if(!mzHas(E,'head'))M.ch.head[0].scale.setScalar(.001);root.updateMatrixWorld(true);mzLegs(E,dt);mzTail(E,dt);return;}
  if(E.wl){const W=E.wl;wall=true;up=W.up.clone();f=W.f.clone();root.position.copy(W.P);(E.vel||(E.vel=new THREE.Vector3())).copy(f).multiplyScalar(E.sp||0);}
  else{up=E.p.clone();f=E.h.clone().addScaledVector(up,-E.h.dot(up)).normalize();root.position.copy(up).multiplyScalar(R+Math.max(0,groundH(up))+(E.hop||0));}
  const x=new THREE.Vector3().crossVectors(up,f).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,f));
  if(E.mode==='drop'){const D=E.drop,k=Math.min(1,D.t/D.T),e=k*k*(3-2*k);if(!D.q0)D.q0=root.quaternion.clone();root.quaternion.copy(D.q0).slerp(q,e);const h=root.position.length()+D.y*(1-k*k);root.position.lerpVectors(D.P,root.position,Math.min(1,k*1.25)).setLength(h);}
  else if(!root.userData.q0)root.quaternion.copy(q);else if(wall)root.quaternion.slerp(q,1-Math.exp(-dt*24));else root.quaternion.slerp(q,1-Math.exp(-dt*(E.j&&E.j.y0?8:14)));root.userData.q0=1;
  /* springs: how high it carries itself, and its lean forward (pt) and to the side (rl) */
  const n=mzLegsLeft(E),J=E.j,cr=J&&J.ph==='crouch'?Math.min(1,J.t/.3):0,low=n<=1?.62:(6-n)*.05,sp=E.vel?E.vel.length():0,side=E.part?MZP.reduce((s,p,i)=>s+(p.g!=null&&E.part[i]<=0?Math.sign(M.feet[i].rest.x):0),0):0;E.t=(E.t||Math.random()*9)+dt;
  const Y=-(low+.22*cr+.030*(b.off||0)*Math.min(1,sp))+.022*Math.sin(E.t*2.2)-(E.mode==='sting'?.10:0),P=(J&&J.ph==='fly'?(J.k<.5?-.42:.34):0)+.16*cr+Math.min(.12,sp*.022),RL=.10*side/2-.035*(b.roll||0);
  for(const[k,vk,to,w]of[['y','vy',Y,17],['pt','vp',P,13],['rl','vr',RL,13]]){b[vk]+=((to-b[k])*w*w-b[vk]*2*.55*w)*Math.min(dt,.03);b[k]+=b[vk]*Math.min(dt,.03);}
  M.inner.position.set(0,b.y,0);M.inner.rotation.set(0,Math.PI/2,0);M.inner.quaternion.premultiply(_q1.setFromEuler(new THREE.Euler(b.pt,0,b.rl)));
  E.sq=Math.max(0,E.sq-dt*4);const s=1+.10*Math.sin(E.sq*10)*E.sq;M.inner.scale.set(MZ_MS*s,MZ_MS*(2-s),MZ_MS*s);if(!mzHas(E,'head')){const h=M.ch.head[0];h.scale.setScalar(.001);}
  root.updateMatrixWorld(true);const g=mzLegs(E,dt);b.off=g.off;b.roll=g.roll;mzTail(E,dt);}
