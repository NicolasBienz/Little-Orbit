/* ---------- putting down cars and road things without a fight ----------
   def.weeds = flowers, sticks and pebbles don't stop it: freeOk(…,weeds) (04) lets it stand there and weedsOut(rec) (called where a thing is put down, 06) takes them away in the same undo step.
   Any thing that can't stand somewhere out in the open says why beside the mouse (whyNot → walTag, 12wa5), not only after a click. */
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
}
