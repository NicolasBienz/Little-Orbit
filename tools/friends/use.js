/* Tests of what is used together (13zy-co-5use): load it in both pages of serve.py, after tools/party/two.js (LIVE) and tools/friends/world.js. tools/friends/use.py does all of it.
   COP isn't needed: while it is missing a stand-in tells where everybody is (kind 'tp', ten times a second); HOSTILE=[p,y] = the place this page lies about.
   Host: USEhouse() = one furnished house on New Home (after tools/items/lot.js).   USEo(key, gi, gj, f) he stands at gi, gj and looks at that thing (f 0..1 how high up on it) · USEdoor(key, gi, gj) the same for a door · USEat(gi, gj, ti, tj, h) at a spot · USErc() a right click · USEtip() what the sign says · USEsum() what both pages must agree on, as text. */
(()=>{const W=window;W.CO_TEST=1;
if(typeof COP==='undefined'){const P=new Map();W.COP={at:id=>{const a=P.get(id);return a&&performance.now()-a.t<4000?a:null;}};CO.kind('tp',{from:'any',pass:1,clean:d=>Array.isArray(d)&&d.length===5&&d.every(Number.isFinite)?d:null,do:(d,by)=>P.set(by,{p:new THREE.Vector3(d[0],d[1],d[2]),y:d[3],sit:d[4],t:performance.now()})});let n=0;
  CO.tick.push(dt=>{if((n+=dt)<.1||!fp||fp.inRocket||flight)return;n=0;const h=W.HOSTILE,p=h?h[0]:fp.p;CO.send('tp',[p.x,p.y,p.z,h?h[1]:fp.y||0,fp.sit?1:0],{u:1});});CO.when('leave',id=>P.delete(id));}
if(!W.TOASTS){W.TOASTS=[];const t0=toast;toast=(...a)=>{W.TOASTS.push(String(a[0]));return t0(...a);};}
if(!W.SND){W.SND=[];const s0=sample;sample=(n,o)=>{W.SND.push([n,+((o&&o.g)??1).toFixed(3)]);if(W.SND.length>200)W.SND.shift();return s0(n,o);};}
W.USEhouse=()=>{for(let q=0;q<10;q++)for(const[i,j,d]of[[q,0,0],[q,10,0],[0,q,1],[10,q,1],[q,5,0]]){const k=wk('tst',i,j,d,0);state.walls[k]={lot:'tst',i,j,d,l:0,style:Object.keys(WALL_BY)[0]};}
  const D=(i,j,d,type)=>{state.doors[wk('tst',i,j,d,0)]={type,x:0};};D(2,5,0,'dplank' in DOOR_BY?'dplank':'dsix');D(4,10,0,'dsix');D(8,10,0,'dgarage');D(6,5,0,'pocket');D(0,7,1,'adglass');state.windows={[wk('tst',1,10,0,0)]:{type:'cottagewin'},[wk('tst',6,10,0,0)]:{type:'cottagewin'}};
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)state.floors[fk('tst',i,j,0)]={lot:'tst',i,j,l:0,style:Object.keys(FLOOR_BY)[0]};
  const K={};const p=(n,...a)=>K[n]=PUT(...a);p('lamp','mlampf',1.5,6.5);p('lamp2','mlampt',1.5,8.5);p('juke','jukebox',3.5,6.2);p('radio','radio',5.5,6.5);p('rec','recplayer',7.5,6.5);p('box','musbox',9.2,6.5);p('tv','tvset',1.5,1.5);p('sofa','sofa2',1.5,3.6);p('chair','chair',4.5,3.5);p('piano','piano',7.5,2);p('guitar','guitar',5,1.5);p('night','nightstand',9.3,8.5,2);p('cup','cupboard',9.3,3.5);p('bell','lubells',4.5,8.5);p('screen','xscreen',4.5,1);p('fnt','ftplaza',5,13);p('vac','robovac',8.5,8.5);p('bath','bathtub',7,8.4);p('fridge','fridge',3,1);
  W.K_=K;return DONE();};
W.USEkeys=()=>{const K={};for(const k in state.items){const r=state.items[k];if(r.lot==='tst')K[r.type]=k;}W.K_=K;return J_(K);};const J_=JSON.stringify;
/* out of the rocket after the landing */W.USEout=()=>{SET.vol=.6;step(1,.05);for(let i=0;i<200&&fp.dive;i++)step(1,.1);for(let i=0;i<9&&rkInside;i++){exitRocketQuiet();step(1,.1);}for(let i=0;i<200&&fp.dive;i++)step(1,.1);return J_([!!fp.dive,fp.inRocket]);};
/* frames without the drawing */const step=(n,d)=>{const r=renderer.render;renderer.render=()=>{};try{STEP(n,d);}finally{renderer.render=r;}};
const look=(t)=>{const u=fp.p.clone(),e=camera.position,v=t.clone().sub(e),up=v.dot(u);fp.f.copy(v).addScaledVector(u,-up).normalize();fp.pitch=Math.atan2(up,v.addScaledVector(u,-up).length());step(1,.02);
  /* a small planet tilts the view a little: put right what is left */const a=()=>{aimCenter();const w=t.clone().sub(ray.ray.origin).normalize();return Math.asin(Math.max(-1,Math.min(1,w.dot(u))))-Math.asin(Math.max(-1,Math.min(1,ray.ray.direction.dot(u))));};for(let i=0;i<4;i++){const q=a();if(Math.abs(q)<.01)break;fp.pitch+=q;step(1,.02);}};
const go=(a,b,t)=>{if(fp.sit)sofaStand();fp.p.copy(L_(a,b)).normalize();fp.y=null;fp.vy=0;fp.tp=false;step(2,.03);look(t);look(t);return'ok';};
W.USEat=(a,b,c,d,h=1)=>go(a,b,L_(c,d,h));
/* k: a key; f 0..1 how high up on it; or part: a function of the object -> the point */
W.USEo=(k,a,b,f=.5)=>{const o=objs.items.get(k),B=new THREE.Box3();o.updateMatrixWorld(true);const Q=o.matrixWorld.clone().invert();o.traverse(m=>{if(!m.isMesh||!m.visible||!m.geometry)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();B.union(m.geometry.boundingBox.clone().applyMatrix4(Q.clone().multiply(m.matrixWorld)));});const c=B.getCenter(new THREE.Vector3());c.y=B.min.y+(B.max.y-B.min.y)*f;go(a,b,o.localToWorld(c.clone()));
  /* nothing answers in the middle: he looks round on it */const h=B.max.y-B.min.y,w=Math.min(1.2,B.max.x-B.min.x),d=Math.min(1.2,B.max.z-B.min.z);for(const y of[0,-.3,.3,-.15,.15])for(const x of[0,-.3,.3])for(const z of[0,-.3,.3]){if(USEtip())return'ok';look(o.localToWorld(new THREE.Vector3(c.x+x*w,c.y+y*h,c.z+z*d)));}return'no sign';};
/* the vacuum answers at its dock */W.USEvac=()=>{for(const h of[.08,.2,.03])for(const[x,y]of[[-1.1,0],[0,-1.1],[-1.2,-.5],[-.8,-.8]]){const r=state.items[K_.robovac];go(r.gx+x,r.gy+y,L_(r.gx,r.gy,h));if(/vacuum/i.test(USEtip()))return'ok';}return'no sign';};
W.USEdoor=(k,a,b)=>{const o=doorObj(k),B=new THREE.Box3().setFromObject(o),c=B.getCenter(new THREE.Vector3()),w=B.getSize(new THREE.Vector3());go(a,b,c);for(const y of[0,-.25,.25])for(const x of[0,-.3,.3,-.45,.45])for(const z of[0,-.3,.3,-.45,.45]){const A=useAim(1);if(A&&A.key===k)return'ok';look(c.clone().add(new THREE.Vector3(x*w.x,y*w.y,z*w.z)));}return'missed it';};
W.USEshut=()=>{for(const k in state.doors)if(COU.T.has('d|'+k))clickDoor(doorObj(k));return'ok';};
W.USErc=()=>{const A=useAim(1),p=pokeAt();fpInteract('key');return J_([A&&(A.type||'door'),p&&p.r.type]);};
W.USEtip=()=>{bpTipT=0;const e=$('bpTip');updateBpTip(0);return e.classList.contains('on')?e.textContent.trim():'';};
W.L_=(a,b,y=0)=>lp(LF.get('tst'),a,b,y);
/* a door as everybody has it (one that's only open for somebody near counts as shut) */W.USEopen=k=>COU.T.has('d|'+k)+'';
W.USEsum=()=>J_({doors:Object.keys(state.doors).map(k=>k.slice(4)+':'+(openDoors.has(k)?doorAuto.has(k)?'auto':'open'+doorSide.get(k):'shut')+(state.doors[k].stay?' stays':'')),win:Object.keys(state.windows).map(k=>state.windows[k].op||0),
  it:Object.entries(state.items).filter(([k,r])=>r.lot==='tst').map(([k,r])=>r.type+':'+J_([r.sw,r.tv,r.off,r.fof,r.song,r.lk&&r.lk.p,r.lk&&r.lk.sh])).sort(),lit:[...ROOM.lamps].map(([k,q])=>k+q.on).sort(),T:COU.stat().T.sort(),fr:[...opnTick.on].flatMap(([k,A])=>[...A.f].filter(q=>q[1].to).map(q=>k+q[0])).sort()});
W.USEmus=()=>{const s=COU.stat();return J_({jb:s.jb,clock:CO.now(),key:JB.play&&Object.keys(state.items).find(k=>state.items[k]===JB.play.rec),RP:s.RP,seat:s.seat0,w:s.wait});};
return'ok';})()
