/* ---------- putting down cars and road things without a fight ----------
   def.weeds = flowers, sticks and pebbles don't stop it: freeOk(…,weeds) (04) lets it stand there and weedsOut(rec) (called where a thing is put down, 06) takes them away in the same undo step.
   Any thing that can't stand somewhere out in the open says why beside the mouse (whyNot → walTag, 12wa5), not only after a click.
   House → Road starts with the road itself (Road, Crossing, Parking bays): the path tool (12w8) with that paint in hand.
   def.road = how a thing takes its place on a road that's painted there: 'over' (gates, road bridges: its middle, square across it), 'on' (the ramp: along it, where you point), 'side' (signs, lights: beside the kerb, facing who comes along on that side). roadSnap(def,dir,want) → {dir,f} or null;
   R still turns it: 'over' and 'on' look whichever way is nearer to what you'd turned it to, 'side' by eighths from there. */
var weedsOut,roadSnap;
{
/* (some of them are defined in files after this one) */queueMicrotask(()=>{for(const id of['beetle','racestart','racegate','racecone','carramp','roadsign','roadlight','roadblock',/* fields and farm animals too: a new planet has a tuft every few steps, a first field fitted nowhere */...Object.keys(SEED_T),'apple','banana','cocoa','chicken','cow','bull','turkey','beehive'])if(ITEM_BY[id])ITEM_BY[id].weeds=1;});
const v=new THREE.Vector3();
weedsOut=rec=>{const d=new THREE.Vector3(...rec.p),r=styRad(rec)*(rec.sz||1);for(const[k,it]of Object.entries(state.items))if(!it.lot&&!it.y&&it!==rec&&WEEDS.has(it.type)&&v.set(...it.p).distanceTo(d)*R<r+radRec(it)-.05&&NTA.put(k,it)/* they step aside (13zy-nature-aside) */)removeObj('items',k);};
const NAME={pine:'A tree',boulder:'A rock',wreck:'Your rocket',wplant:'A plant',stick:'A stick',pebble:'A pebble'};
const whyNot=()=>{const def=ITEM_BY[itemType],me=moving?.key;if(!def)return'';
 if(moving?moving.copy>0&&state.credits<moving.copy:stored(itemType)<=0&&state.credits<(def.price||0))return'Not enough credits';
 if(def.bridge)return hover.why==='short'?'Both ends must reach land':'Bridges go over water';if(def.wet||def.pipe||def.sbelt||def.fac||def.stairs||def.ceil||itemType==='rkpark'||storeHere())return'';
 const r=styRad({type:itemType,...(moving?.rec||{})})*(moving?.rec.sz||1);let b=null,bd=0;
 for(const k in state.items){const it=state.items[k];if(it.lot||it.y||k===me||ITEM_BY[it.type]?.over||def.weeds&&WEEDS.has(it.type)||natGives(it))continue;const q=r+radRec(it)-.05-v.set(it.p[0],it.p[1],it.p[2]).distanceTo(hover.dir)*R;if(q>bd){bd=q;b=it;}}
 if(b){const N=NAME[b.type]||ITEM_BY[b.type]?.name||'Something';return`${N} ${/s$/.test(N)?'are':'is'} in the way`;}if(waterDist(hover.dir)<=r*.6)return'Too close to the water';return'A lot is in the way';};
const u0=updateHover;let k0='',s0='';updateHover=function(){u0.apply(this,arguments);if(tool!=='item'||!hover||!hover.free||!hover.bad||fp){k0='';return;}if(k0!==hoverKey){k0=hoverKey;s0=whyNot();}if(s0){hover.tell=s0;walTag(s0,1);}};
/* ---- the road itself where one looks for it ---- */
const IC={},icon=k=>IC[k]||(IC[k]=cv(128,128,(x,w,h)=>{x.drawImage(grassTex.image,0,0,w,h);x.fillStyle='#1b1720';x.fillRect(22,0,84,h);x.fillStyle='#cfc8ba';x.fillRect(26,0,76,h);x.fillStyle='#1b1720';x.fillRect(33,0,62,h);x.fillStyle='#45434b';x.fillRect(35,0,58,h);x.fillStyle='#f4efe2';
 if(k==='road')for(const y of[-12,38,88])x.fillRect(61,y,6,30);else if(k==='zebra')for(let i=0;i<4;i++)x.fillRect(39+i*14,38,8,52);else for(const y of[18,64,110])x.fillRect(35,y-3,58,6);}).toDataURL());
const l0=beltList;beltList=function(){const L=l0.apply(this,arguments);if(BELT.cat==='house'&&BELT.room==='road'&&!BELT.sub&&BELT.view==='cat')L.unshift(...['road','zebra','bays'].map(k=>({key:'paint:'+k,act:'paint:'+k,name:PATH_BY[k].name,price:'Free',sub:'Painted',icon:icon(k),on:tool==='path'&&PB.m===k})));return L;};
const d0=doAct;doAct=function(a){if(typeof a!=='string'||!a.startsWith('paint:'))return d0.apply(this,arguments);const k=a.slice(6);if(tool==='path'&&PB.m===k){setTool('look');return;}setTool('path');pathTick(0);$('pathPan')?.querySelector(`[data-pt="${k}"]`)?.click();canvas.focus();renderTray();};
/* ---- onto the road ---- */
queueMicrotask(()=>{for(const[id,k]of[['racestart','over'],['racegate','over'],['carramp','on'],['roadsign','side'],['roadlight','side'],['roadblock','on'],['roadbridge','over']])if(ITEM_BY[id])ITEM_BY[id].road=k;});
const S0={x:new THREE.Vector3(),t:new THREE.Vector3(),p:new THREE.Vector3()};
roadSnap=(def,dir,want)=>{if(!def.road||!pathOk()||!state.paths)return null;let b=null,bd=1e9,bi=0,bu=0;
 for(const s of state.paths){if(s.e||!PATH_BY[s.m]||PATH_BY[s.m].mk>1||s.w<2)continue;const C=pathComp(s,R);if(C.dot)continue;const m=C.hw+(def.road==='side'?1.3:.7);
  for(let i=0;i<C.n;i++){const A=C.P[i],B=C.P[i+1];v.subVectors(B,A);const l=v.lengthSq()||1e-12,u=Math.max(0,Math.min(1,S0.p.subVectors(dir,A).dot(v)/l)),d=S0.p.copy(A).addScaledVector(v,u).distanceTo(dir)*R;if(d<m&&d-C.hw<bd){bd=d-C.hw;b=C;bi=i;bu=u;}}}
 if(!b)return null;/* a bridge slides along the road to the nearest place where both ends reach land */if(def.bridge){const r=styRad({type:def.id}),l0=b.U[bi]+bu*(b.U[bi+1]-b.U[bi]);for(let j=0;j<17;j++){const l=l0+(j&1?1:-1)*Math.ceil(j/2)*.5;if(l<0||l>b.L)continue;let i=0;while(i<b.n-1&&b.U[i+1]<l)i++;const u=(l-b.U[i])/Math.max(1e-6,b.U[i+1]-b.U[i]),d=b.P[i].clone().lerp(b.P[i+1],u).normalize(),f=b.T[i].clone().lerp(b.T[i+1],u);if(bridgeOk(d,r,f.addScaledVector(d,-f.dot(d)).normalize(),def.id)){bi=i;bu=u;break;}}}
 const c=S0.p.copy(b.P[bi]).lerp(b.P[bi+1],bu).normalize().clone(),t=S0.t.copy(b.T[bi]).lerp(b.T[bi+1],bu);t.addScaledVector(c,-t.dot(c)).normalize();if(!def.bridge){const a=pathAtDir(c),e=a&&a.D>0?a:pathAtDir(S0.x.copy(c).addScaledVector(t,.6/R).normalize());/* (0 just where a loop closes) */if(!e||e.D<=0)return null;}/* rubbed out there */
 const x=S0.x.crossVectors(c,t).normalize(),off=v.copy(dir).sub(c).dot(x)*R,out=def.road==='side'?(off<0?-1:1)*Math.max(b.hw+.42,Math.abs(off)):def.road==='on'?Math.max(-b.hw+.2,Math.min(b.hw-.2,Math.abs(off)<.5?0:off)):0;
 const d=c.clone().multiplyScalar(R).addScaledVector(x,out).normalize(),f=t.clone();
 /* they drive on the right: who passes a sign on the left of t (x) comes the other way */if(def.road==='side'){if(out<0)f.negate();f.addScaledVector(d,-f.dot(d)).normalize().applyAxisAngle(d,rot*Math.PI/4);}else{if(f.dot(want)<0)f.negate();f.addScaledVector(d,-f.dot(d)).normalize();}
 return{dir:d,f};};
}
