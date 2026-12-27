/* ---------- ore that counts, and the glowing vein (13g9l) ----------
   Career points for digging: every piece that lands in the pack gives MGV_PT points per ₵ of raw worth, out of a bank (S.opb {n points left, t when}) that fills by MGV_FILL of a fair minute's points and holds MGV_HOLD minutes: somebody who never takes a contract climbs too, slower.
   The glowing vein: after about 2 minutes underground the first turn (a glowing vein or one of 13g9n's small finds), after a glowing vein the next in 4 to 6 (only minutes in the passages count), one vein 13 to 32 m away on Levels 1 to 3 turns into ore of the next level for MGV_LIFE seconds. It has its own copy of the ore (v.o) with hard 0,
   so every pickaxe and drill takes it. Stones glow in a wave, a halo with turning rays, rising motes, a light, and three glass notes that get louder as you come near. Crystals only become gems and stones only metal (the instances of 13g2 are counted by kind).
   MGV.v = the vein now. Test: mgvDev() starts one at once. */
var mgvPick=f=>f()?240+120*Math.random():0;/* 13g9n: other small finds take turns with it */
var MGV={v:null,t:0,wait:130,k:0,ch:0,frac:0,end:0};
const MGV_PT=.06,MGV_FILL=.6,MGV_HOLD=10,MGV_LIFE=240;
{const V=()=>new THREE.Vector3(),a=V(),b=V(),me=V();
 {const t0=mnTake;mnTake=function(k,n=1){t0(k,n);const o=MN_ORE[k];if(!o||CREATIVE)return;const S=mnS(),now=Date.now(),B=S.opb||(S.opb={n:20,t:now}),m=PW.fair('mining',1).pts*MGV_FILL;B.n=Math.min(m*MGV_HOLD,B.n+Math.max(0,now-B.t)/6e4*m);B.t=now;const p=Math.min(B.n,o.worth*n*MGV_PT);if(!(p>0))return;B.n-=p;S.opf=(S.opf||0)+p;const w=Math.floor(S.opf);if(w>0){S.opf-=w;PW.pts('mining',w);}};}
 const nextOf=v=>{const g=!!MN_ORE[v.ore].gem,L=Object.keys(MN_ORE).filter(k=>MN_ORE[k].lv===v.lv+1&&!!MN_ORE[k].gem===g&&MN_MIX[v.lv+1].includes(k));return L.length?L[Math.floor(Math.random()*L.length)]:null;};
 const again=v=>{const I=MND.im[v.lv];if(I)I.at.set(1e9,0,0);};
 /* ---- what it looks like ---- */
 let G=null;function look(){if(G)return G;G=new THREE.Group();const tx=PLM.glowTex(),sp=(s,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:o,toneMapped:false}));m.scale.setScalar(s);m.raycast=()=>{};G.add(m);return m;};
  G.h=sp(3.4,.5);G.c=sp(1.1,.8);
  /* rays: long thin triangles, two rings turning against each other */const ray=(n,l,w)=>{const P=[],C=[];for(let i=0;i<n;i++){const t=i/n*6.2832+(i%2?.2:0),L=l*(i%2?.62:1);for(const[s,q]of[[-w,1],[w,1],[0,0]]){const r=q?L:.12,u=t+(q?s:0);P.push(Math.cos(u)*r,Math.sin(u)*r,0);C.push(q?0:1,q?0:1,q?0:1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.5,toneMapped:false}));m.raycast=()=>{};G.add(m);return m;};
  G.r1=ray(10,1.9,.10);G.r2=ray(7,1.4,.13);
  /* motes that spiral up */const n=G.n=30,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));G.p=new THREE.Points(g,new THREE.PointsMaterial({map:tx,size:.17,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));G.p.frustumCulled=false;G.p.raycast=()=>{};G.add(G.p);
  G.ring=sp(1,0);G.traverse(o=>{o.userData.lsw=-1;});G.visible=false;return G;}
 const paint=c=>{const g=look(),q=new THREE.Color(c);if(q.getHSL({h:0,s:0,l:0}).s<.45)q.lerp(new THREE.Color(0x8fd0ff),.35);for(const o of[g.h,g.r1,g.r2,g.ring,g.p])o.material.color.copy(q);g.c.material.color.copy(q).lerp(new THREE.Color(0xffffff),.6);g.col=q.getHex();};
 function start(){const lv=MN.lv,L=MND.v[lv]||[];if(!(lv>0&&lv<4))return false;me.copy(fp.p).multiplyScalar(R+fp.y+1);let c=[];for(const v of L){if(v.gone||v.lode||v.o!==MN_ORE[v.ore]||v.L.some(l=>l.hp<l.hp0))continue;const d=v.c.distanceTo(me);if(d<13||d>32)continue;const k=nextOf(v);if(k)c.push([v,k]);}if(!c.length)return false;
  const[v,k]=c[Math.floor(Math.random()*c.length)];MGV.v=v;MGV.was=v.ore;v.ore=k;v.o={...MN_ORE[k],hard:0};v.glow=1;MGV.t=0;MGV.k=0;MGV.ch=.6;MGV.end=0;again(v);paint(v.o.col);if(G.parent!==scene)scene.add(G);
  mnSnd('lum-creak',{g:.5,rate:.7});mnSnd('bass-rumble-short',{g:.45,rate:.9});mnSnd('lum-gliss',{g:.4,rate:.9,at:.5});mnHudSay('Glowing vein · '+v.o.n);return true;}
 function back(){const v=MGV.v;if(v){if(v.glow){v.glow=0;v.ore=MGV.was;v.o=MN_ORE[v.ore];again(v);for(const l of v.L)l.fl=0;}}MGV.v=null;if(G)G.visible=false;}
 MN_BURST.push((l,v)=>{if(v!==MGV.v||MGV.end)return;mnSnd('lum-glass',{rate:mnNote(3+Math.floor(Math.random()*4)),g:.5,dur:.8});for(let i=0;i<5;i++)mnPuff(l.p,l.n,G.col,.05+.05*Math.random(),1.6,.9);
  if(v.gone){/* the last stone: a ring of light, a fountain of sparks, and a tune */MGV.end=1e-3;PW.count('mining','glowveins');try{xpGain(40);}catch(e){}[0,2,4,7].forEach((q,i)=>mnSnd('lum-glass',{rate:mnNote(q),g:.45,at:.12+i*.11,dur:1}));mnSnd('shimmer-short-soft',{g:.6,at:.1});pickSparks(l.p,l.n,v.up,40);const up=v.up;for(let i=0;i<16;i++)mnPuff(v.c,up,i%3?G.col:0xffffff,.05+.08*Math.random(),3,1.3);}});
 {const o={w:V(),d:0,L:[0xffffff,6,11,0],k:'mn-glow'},p0=potLamps;potLamps=function(cp,list){p0(cp,list);const v=MGV.v;if(!v||!(MGV.k>.03)||MN.lv!==v.lv)return;o.w.copy(v.c).addScaledVector(v.n,.9).addScaledVector(v.up,.3);o.d=o.w.distanceTo(cp)*.7;if(o.d>26)return;o.L[0]=G.col;o.L[1]=(6.5+2*Math.sin(MGV.t*2.6))*MGV.k;list.push(o);};}
 MN_TICK.push(function mgvT(dt){dt=Math.min(.05,dt);const v=MGV.v;
  if(!v){if(!MW.inT||!(MN.lv>0&&MN.lv<4)||!fp||fp.y==null||flight||VIT.down)return;MGV.wait-=dt;if(MGV.wait>0||MN.held()||MCG.on||dlg||mousePanel()||MNF.rush||CMPR.st||BOR.st||MNK.st||MSM.k||MN.cg&&MN.cg.in)return;MGV.wait=mgvPick(start)||4;return;}
  if(MN.lv!==v.lv||!MW.inT&&fp&&fp.y>-1){if(!v.gone)MGV.wait=Math.min(MGV.wait,90);return back();}
  MGV.t+=dt;const t=MGV.t;if(!MGV.end&&t>MGV_LIFE)MGV.end=1e-3;
  if(MGV.end){MGV.end+=dt;MGV.k=Math.max(0,1-MGV.end/(v.gone?1.1:3));if(MGV.k<=0)return back();}else MGV.k=t<.5?0:Math.min(1,(t-.5)/1.1);
  const k=MGV.k,e=MGV.end&&v.gone?1:k*(1+.35*Math.sin(Math.min(1,k)*Math.PI)),w=.5+.5*Math.sin(t*2.6);G.visible=k>0;
  G.position.copy(v.c).addScaledVector(v.n,.32);G.h.scale.setScalar((3.0+.7*w)*e);G.h.material.opacity=(.34+.18*w)*k;G.c.scale.setScalar((.8+.25*w)*e);G.c.material.opacity=.6*k;
  for(const[r,s]of[[G.r1,.22],[G.r2,-.31]]){r.quaternion.setFromUnitVectors(a.set(0,0,1),v.n);r.rotateZ(t*s);r.scale.setScalar(e*(1+.10*Math.sin(t*1.7+s*9)));r.material.opacity=(.30+.15*w)*k;}
  if(MGV.end&&v.gone){const q=MGV.end/1.1;G.ring.scale.setScalar(1+9*q);G.ring.material.opacity=.7*(1-q);}else G.ring.material.opacity=0;
  {const[x,y]=v._bx||(v._bx=basisAt(v.up)),P=G.p.geometry.attributes.position,A=P.array;for(let i=0;i<G.n;i++){const s=i*.618%1,f=(t*(.16+.10*s)+s*7)%1,r=(.25+.75*s)*(1-.45*f),q=i*2.4+t*(.7+s);b.set(0,0,0).addScaledVector(x,Math.cos(q)*r).addScaledVector(y,Math.sin(q)*r).addScaledVector(v.up,-.7+2.0*f).addScaledVector(v.n,.35);A[i*3]=b.x;A[i*3+1]=b.y;A[i*3+2]=b.z;}P.needsUpdate=true;G.p.material.opacity=.85*k;G.p.material.size=.12+.06*w;}
  /* light runs through the stones one after another */v.L.forEach((l,i)=>{if(l.hp<=0||l.row&&!v.row)return;l.fl=Math.max(l.fl>.5?l.fl:0,k*(.12+.38*Math.max(0,Math.sin(t*3-i*.9))));mnLumpPut(l);});
  if(!MGV.end&&(MGV.ch-=dt)<0){MGV.ch=2.7;me.copy(fp.p).multiplyScalar(R+fp.y+1);const d=v.c.distanceTo(me),g=Math.pow(Math.max(0,1-d/38),1.5);if(g>.01)[[0,0],[4,.2],[2,.42]].forEach(([q,at])=>mnSnd('lum-glass',{rate:mnNote(q),g:.05+.34*g,at,dur:1.1}));}});
 MN_ENTER.push(()=>{MGV.v=null;if(G)G.visible=false;});MN_LEAVE.push(()=>{back();});
 PW.def('mining',{stats:[{t:'Glowing veins',key:'glowveins'}]});
 globalThis.mgvDev=()=>start();}
