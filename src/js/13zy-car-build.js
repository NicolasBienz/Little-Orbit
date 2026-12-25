/* ---------- putting down cars and road things without a fight ----------
   def.weeds = flowers, sticks and pebbles don't stop it: freeOk(…,weeds) (04) lets it stand there and weedsOut(rec) (called where a thing is put down, 06) takes them away in the same undo step.
   Any thing that can't stand somewhere out in the open says why beside the mouse (whyNot → walTag, 12wa5), not only after a click.
   House → Road starts with the road itself (Road, Crossing, Parking bays): the path tool (12w8) with that paint in hand. */
var weedsOut;
{
for(const id of['beetle','racestart','racegate','racecone','carramp','roadsign','roadlight','roadblock'])if(ITEM_BY[id])ITEM_BY[id].weeds=1;
const v=new THREE.Vector3();
weedsOut=rec=>{const d=new THREE.Vector3(...rec.p),r=styRad(rec)*(rec.sz||1);for(const[k,it]of Object.entries(state.items))if(!it.lot&&!it.y&&it!==rec&&WEEDS.has(it.type)&&v.set(...it.p).distanceTo(d)*R<r+radRec(it)-.05){delete state.items[k];removeObj('items',k);}};
const NAME={pine:'A tree',boulder:'A rock',wreck:'Your rocket',wplant:'A plant',stick:'A stick',pebble:'A pebble'};
const whyNot=()=>{const def=ITEM_BY[itemType],me=moving?.key;if(!def)return'';
 if(moving?moving.copy>0&&state.credits<moving.copy:stored(itemType)<=0&&state.credits<(def.price||0))return'Not enough credits';
 if(def.bridge)return hover.why==='short'?'Both ends must reach land':'Bridges go over water';if(def.wet||def.pipe||def.sbelt||def.fac||def.stairs||def.ceil||itemType==='rkpark'||storeHere())return'';
 const r=styRad({type:itemType,...(moving?.rec||{})})*(moving?.rec.sz||1);let b=null,bd=0;
 for(const k in state.items){const it=state.items[k];if(it.lot||it.y||k===me||ITEM_BY[it.type]?.over||def.weeds&&WEEDS.has(it.type))continue;const q=r+radRec(it)-.05-v.set(it.p[0],it.p[1],it.p[2]).distanceTo(hover.dir)*R;if(q>bd){bd=q;b=it;}}
 if(b)return`${NAME[b.type]||ITEM_BY[b.type]?.name||'Something'} is in the way`;if(waterDist(hover.dir)<=r*.6)return'Too close to the water';return'A lot is in the way';};
const u0=updateHover;let k0='',s0='';updateHover=function(){u0.apply(this,arguments);if(tool!=='item'||!hover||!hover.free||!hover.bad||fp){k0='';return;}if(k0!==hoverKey){k0=hoverKey;s0=whyNot();}if(s0)walTag(s0,1);};
/* ---- the road itself where one looks for it ---- */
const IC={},icon=k=>IC[k]||(IC[k]=cv(128,128,(x,w,h)=>{x.drawImage(grassTex.image,0,0,w,h);x.fillStyle='#1b1720';x.fillRect(22,0,84,h);x.fillStyle='#cfc8ba';x.fillRect(26,0,76,h);x.fillStyle='#1b1720';x.fillRect(33,0,62,h);x.fillStyle='#45434b';x.fillRect(35,0,58,h);x.fillStyle='#f4efe2';
 if(k==='road')for(const y of[-12,38,88])x.fillRect(61,y,6,30);else if(k==='zebra')for(let i=0;i<4;i++)x.fillRect(39+i*14,38,8,52);else for(const y of[18,64,110])x.fillRect(35,y-3,58,6);}).toDataURL());
const l0=beltList;beltList=function(){const L=l0.apply(this,arguments);if(BELT.cat==='house'&&BELT.room==='road'&&!BELT.sub&&BELT.view==='cat')L.unshift(...['road','zebra','bays'].map(k=>({key:'paint:'+k,act:'paint:'+k,name:PATH_BY[k].name,price:'Free',sub:'Painted',icon:icon(k),on:tool==='path'&&PB.m===k})));return L;};
const d0=doAct;doAct=function(a){if(typeof a!=='string'||!a.startsWith('paint:'))return d0.apply(this,arguments);const k=a.slice(6);if(tool==='path'&&PB.m===k){setTool('look');return;}setTool('path');pathTick(0);$('pathPan')?.querySelector(`[data-pt="${k}"]`)?.click();canvas.focus();renderTray();};
}
