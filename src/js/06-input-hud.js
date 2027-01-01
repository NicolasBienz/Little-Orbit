let rotSel=null;   // the selected thing when the right button went down
/* what was selected when the left button went down: clicking that same thing again deselects it */
let downSel=null;const sameSel=o=>!!(o&&downSel&&downSel.kind===o.userData.kind&&downSel.key===o.userData.key);
/* ---------- input ---------- */
const keys=new Set();let flyTo=null;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  if(intro)return;
  /* remember what was selected: a right click on it turns it (on release, if the mouse didn't drag the camera) */
  rotSel=e.button===2&&!fp&&tool==='pick'&&popSel&&popSel.kind==='items'?{...popSel}:null;
  downSel=e.button===0&&!fp&&tool==='pick'?popSel?{...popSel}:selLot?{kind:'lots',key:selLot}:null:null;
  if(fp&&!$('inv').hidden){if(invHold){invHold=null;$('heldStack').hidden=true;renderBag();renderHot();}return;}
  if(fp&&e.button===1){e.preventDefault();aimCenter();const pn=pickPin();if(pn){removePin(pn.userData.key);toast('Pin removed');}else{const d=pickSphere();if(d)addPin(d);}return;}
  if(fp&&fp.inRocket&&!fp.tp&&!flight){if(document.pointerLockElement!==canvas){lockPointer();return;}if(!ENG.cine&&e.button===2&&(RI.deck||!screenHit(innerWidth/2,innerHeight/2)))useClick();else if(!ENG.cine&&e.button!==1)screenClick(innerWidth/2,innerHeight/2,e.button);return;}
  if(fp&&(fp.inRocket||flight)){if(e.button===2){useClick();return;}fpDrag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};return;}
  if(fp&&LOTCAM.on&&!fp.inRocket){lotCamDown(e);return;}
  if(fp){fpDrag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};if(document.pointerLockElement!==canvas)lockPointer();else if(e.button===2)useClick();else if(e.button===0)leftUse();return;}
  /* the handles of a selected belt (12zt1e) */if((e.button===0||e.button===2)&&tool==='pick'&&BHN.key){const h=bhnPick(e,e.button===2?q=>q.k!=='+':null),d=h&&bhnStart(h,e,e.button===2?'turn':'move');if(d){closePop();canvas.focus();try{canvas.setPointerCapture(e.pointerId);}catch(x){}pointer={x:e.clientX,y:e.clientY};drag=d;hoverKey='~';return;}}
  /* the handles of a roof, stairs, a wall, a room (13zy-grip) */{const d=GRIP.down(e);if(d){canvas.focus();try{canvas.setPointerCapture(e.pointerId);}catch(x){}pointer={x:e.clientX,y:e.clientY};drag=d;canvas.style.cursor='grabbing';hoverKey='~';return;}}
  /* grabbing a selected sofa's end arrow keeps it selected (its menu closes, its arrows stay) */
  if(e.button===0&&tool==='pick'&&SOFA.sel){aim({x:e.clientX,y:e.clientY});const s=pickSofaArrow();if(s){const k=SOFA.sel;closePop();SOFA.sel=k;sofaShowHandles();canvas.focus();canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY};drag=sofaDragStart(s);if(drag){canvas.style.cursor='grabbing';hoverKey='~';return;}}}
  /* a sky bridge's bends (13zy-sky-edit) */if(e.button===0&&tool==='pick'&&SKE.id){const d=SKE.down(e);if(d){canvas.focus();try{canvas.setPointerCapture(e.pointerId);}catch(x){}pointer={x:e.clientX,y:e.clientY};drag=d;canvas.style.cursor='grabbing';hoverKey='~';return;}}
  if(e.button===0&&tool==='pick'&&WSEL.key){aim({x:e.clientX,y:e.clientY});const ws=pickWinArrow();if(ws){const k=WSEL.key;closePop();winSelect(k);canvas.focus();canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY};drag=winDragStart(ws);if(drag){canvas.style.cursor='grabbing';hoverKey='~';return;}}}
  const keepW=e.button!==0||e.altKey;closePop(keepW);canvas.focus();try{canvas.setPointerCapture(e.pointerId);}catch(err){}pointer=btHold(e)||{x:e.clientX,y:e.clientY};aim(pointer);
  /* hold the right button on the selected thing and move the mouse: it turns (12w8d) */if(e.button===2&&rotSel&&turnOver(rotSel.key,e)){const t=turnStart(rotSel.key,e);if(t){drag=t;return;}}
  if(e.button===0&&tool==='pick'&&(selLot||PULL.lv)){const side=pickArrow();if(side==='move'||side==='turn'){const g0=pickSphere();if(g0){drag={type:'lotmove',turn:side==='turn',lot:selLot,orig:JSON.parse(JSON.stringify(state.lots[selLot])),g0,ok:true,t:0};canvas.style.cursor='grabbing';hoverKey='~';return;}}if(side&&side!=='move'&&side!=='turn'){drag={type:'resize',lot:selLot||PULL.lv.lot,lv:!selLot,side,k:0};canvas.style.cursor='grabbing';hoverKey='~';return;}}
  if(e.button===0&&tool==='pick'){const r=ripeAt();if(r&&!clickable()){toast('Gather and harvest in the world · press B or Go back to world');return;}}
  if(e.button===0&&tool==='pick'&&selWall&&!e.altKey){const side=pickWallArrow();if(side){const r=wallRun(selWall.key),g=r&&gridAt(r.lot);
      if(r&&g){drag={type:'wallrun',r,mode:side==='move'?(r.d>1||wallSplits(r)?'move':'box'):side,g0:g,sx:e.clientX,sy:e.clientY,moved:false,door:null,sel:true};wallSelG.visible=false;canvas.style.cursor=side==='move'?'move':'ew-resize';return;}}}
  if(e.button===0&&tool==='pick'&&!e.altKey){const wo=/* a thing in front of the wall is what you meant */clickable()?.userData.kind==='items'?null:pickWall();if(wo&&!pickPin()){const key=wo.userData.key,r=wallRun(key),g=r&&gridAt(r.lot);
      if(r&&g){const par=runPar(r,g),mode=par-r.a<.4?'start':r.b-par<.4?'end':'move';drag={type:'wallrun',r,mode,g0:g,sx:e.clientX,sy:e.clientY,moved:false,door:(o=>o?.userData.kind==='doors'||o?.userData.kind==='windows'?o:null)(clickable())};canvas.style.cursor=mode==='move'?'move':'ew-resize';return;}}}
  if(e.button===0&&(tool==='look'||tool==='pick')&&!e.altKey){drag={type:'pan',x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,obj:tool==='pick'?clickable():(o=>o?.userData.kind==='lots'?o:null)(clickable())};canvas.style.cursor='grabbing';return;}
  if(e.button===2&&tool==='lot'){const dir=pickSphere();if(dir){drag={type:'lotturn',dir,rot0:lotRot,sx:e.clientX,sy:e.clientY};return;}}
  if(e.button===2){/* the end of the belt in hand turns (12zt1e) */const t=btTurnDown(e);if(t){drag=t;return;}}
  if(e.button===2||e.button===1||(e.button===0&&e.altKey)){drag={type:'cam',x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,btn:e.button};return;}
  if(e.button!==0)return;
  if(tool==='delete'){const fh=ray.intersectObject(fillG,true)[0];if(fh&&fh.distance<groundT()+2){const id=fh.object.userData.key;begin();changed();state.credits+=Math.floor(fillCost(state.fills[id])/2)+fillPaid(state.fills[id]);delete state.fills[id];rebuild();commit();toast('Connector removed',true);return;}
    const sh=ray.intersectObject(skyG,true)[0];if(sh&&sh.distance<groundT()+2){const id=sh.object.userData.key,P=skyPaths.get(id);const pdOf=state.bridges[id]?.pd||0;begin();changed();delete state.bridges[id];const back=P?Math.floor(Math.max(pdOf,Math.ceil(P.len))*SKY_PRICE/2):0;state.credits+=back;rebuild();commit();toast(`Sky bridge removed · +₵${fmt(back)}`,true);return;}
    begin();drag={type:'del'};hoverKey='~';updateHover();return;}
  if(tool==='floor'){const fh=ray.intersectObject(fillG,true).find(h=>h.object.userData.tile!=null);if(fh&&fh.distance<groundT()+2){begin();changed();drag={type:'fillpaint'};paintFill(fh.object);return;}}
  if(tool==='drain'){const d=pickSphere();if(!d||!openWaterPop(d,e.clientX,e.clientY))toast('Click a lake or a river');return;}
  if(tool==='connect'){if(fillEdit)return;const L=lotUnder();if(!L)return toast(fillPick?'Click the other building':'Click the side of a building');const F=LF.get(L.lot),edge=edgeAt(F,L.d);
    if(!fillPick){fillPick={lot:L.lot,edge};hoverKey='~';setHint();return toast('Now click the side of the other building that faces it',true);}
    if(L.lot===fillPick.lot){fillPick={lot:L.lot,edge};hoverKey='~';return toast('Picked another side · now click the other building');}
    const f={a:fillPick,b:{lot:L.lot,edge},levels:[0],floor:avail(FLOOR_BY[floorStyle])?floorStyle:'oak',wall:(WALLS.find(x=>x.th===theme)||WALLS[0]).id};fillPick=null;
    if(!fillShape(f))return toast('Those two sides don\'t face each other (or are over 30 m apart) · pick the sides that look straight at each other');openFillPanel(f,null);setHint();return;}
  if(tool==='skybridge'){const k=pickDoorAny();if(!k)return toast(skyFrom?'Click the door it should connect to':'Click a door to start the bridge');
    if(!skyFrom){skyFrom=k;hoverKey='~';setHint();return toast('Now click the door on the other building',true);}
    if(k===skyFrom){skyFrom=null;clearGhost();setHint();return toast('Bridge cancelled');}
    const P=skyPath(skyFrom,k);if(!P)return toast('Those doors are too close or too far apart for a bridge');
    if(Object.values(state.bridges||{}).some(b=>(b.a===skyFrom&&b.b===k)||(b.a===k&&b.b===skyFrom)))return toast('Those doors are already connected');
    const cost=Math.ceil(P.len)*SKY_PRICE;if(state.credits<cost)return toast(`Not enough credits · this bridge costs ₵${fmt(cost)}`);
    begin();changed();state.credits-=cost;state.bridges=state.bridges||{};state.bridges['B'+Date.now().toString(36)]=skyStyle==='log'?{a:skyFrom,b:k,style:'log'}:{a:skyFrom,b:k};skyFrom=null;clearGhost();rebuild();commit();doneTool();toast(`Sky bridge built · ${P.len.toFixed(1)} m · ₵${fmt(cost)}`,true);return;}
  hoverKey='~';updateHover();
  if(tool==='lot'){if(!hover?.rec)return;const{rec,bad}=hover,cost=lotPrice(rec.w,rec.h);
    if(bad)return toast(crHave()<cost?`Not enough credits · this lot costs ₵${fmt(cost)}`:lotWhy(rec)||'No room for a lot here');
    begin();changed();crTake(cost);const cleared=clearNature(rec);const lid='L'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);state.lots[lid]=rec;rebuild();commit();toast('Lot laid'+(CREATIVE?'':` · ₵${fmt(cost)}`)+(cleared?` · cleared ${cleared} natural thing${cleared>1?'s':''}`:''),true);/* chosen at once, with its arrows: pull a side to make it bigger or smaller */setTool('pick');selectLot(lid);return;}
  if(tool==='pin'){const pn=pickPin();if(pn){removePin(pn.userData.key);toast('Pin removed');return;}const dir=pickSphere();if(!dir)return;addPin(dir);return;}
  if(tool==='path'){pathDown(e);return;}
  if(tool==='select'){const dir=pickSphere();if(!dir)return;selArea=null;drag={type:'select',B:selBasis(dir),b:dir};return;}
  if(tool==='cell'){cellPut();return;}
  if(tool==='paste'){if(!hover?.plan)return;if(hover.plan.bad)return toast(hover.plan.bad==='lock'?`Not unlocked yet: ${clipLocked(clip).slice(0,3).join(', ')}`:hover.plan.bad==='money'?`You need ${clipTxt()} for this`:'Not enough open, dry ground here');applyPaste(hover.plan);hoverKey='~';return;}
  /* the level above the top storey is only for roofs */if(lvl>=maxLv()&&(['wall','floor','door','window','skybridge','connect'].includes(tool)||(tool==='item'&&!ITEM_BY[itemType]?.roof&&!ITEM_BY[itemType]?.chim)))return toast('Only a roof goes up here · go down a level to build');
  const P=pickLot()||(tool==='wall'?pickLotEdge():null)||(tool==='wall'?pickEdge():null);
  if(tool==='wall'&&EASE.rm&&EASE.rm.sh)return roomPaint(EASE.rm);
  if(tool==='wall'){if(!P)return toast(`${isFence({style:wallStyle})?'Fences':'Walls'} go on a lot · lay one with the Lot tool`);{const q=wallPt(P);drag={type:'wall',lot:P.lot,si:q[0],sj:q[1],rm:EASE.rm};}drag.ci=drag.si;drag.cj=drag.sj;hoverKey='';updateHover();}
  else if(tool==='level'){lvDown(P);}
  else if(tool==='roof'){if(!P)return toast('Roofs go on a lot · point at a building');drag={type:'roof',lot:P.lot,si:cl(Math.floor(P.gi),0,P.F.w-1),sj:cl(Math.floor(P.gj),0,P.F.h-1)};drag.ci=drag.si;drag.cj=drag.sj;hoverKey='';updateHover();}
  else if(tool==='floor'){if(!P)return toast('Floors go on a lot · lay one with the Lot tool');drag={type:'floor',lot:P.lot,si:cl(Math.floor(P.gi),0,P.F.w-1),sj:cl(Math.floor(P.gj),0,P.F.h-1)};drag.ci=drag.si;drag.cj=drag.sj;hoverKey='';updateHover();}
  else if(tool==='window'){if(!hover?.key)return toast('Windows go in a wall');const{key}=hover,wd=WIN_BY[windowType];state.windows=state.windows||{};
    if(!state.walls[key]||isFence(state.walls[key]))return toast('Windows go in a wall');const old=state.windows[key];if(old&&old.type===windowType){/* a click on one like it selects it, to stretch, copy or sell it */const x=pointer?pointer.x:innerWidth/2,y=pointer?pointer.y:innerHeight/2;setTool('pick');openPop({userData:{kind:'windows',key}},x,y);return;}const fs=stored(windowType)>0,wp=wd.price||0;
    if(!fs&&state.credits<wp)return toast(`Not enough credits · ${wd.name} costs ₵${fmt(wp)}`);
    if((doorsOn(key)||[]).some(q=>!q.own))return toast('There is a door in the way');if(winUps(state.walls[key]).length)return toast('There is a window in the way');begin();changed();if(old)stash(old.type,1,old);let gd='';if(state.doors[key]){stash(state.doors[key].type);delete state.doors[key];gd=' · the door there is in your storage';}
    state.windows[key]={...winHand(windowType),type:windowType};if(fs){state.storage[windowType]--;lookOut(state.windows[key]);}else{state.credits-=wp;if(wp)toast(`${wd.name} fitted · ₵${fmt(wp)}`+gd,true);}if(gd&&(fs||!wp))toast(`${wd.name} fitted`+gd,true);
    wallRedraw(key);commit();renderTray();keepPlacing();}
  else if(tool==='door')doorPlace();
  else if(tool==='item'){/* Customize on, one in your hand, and you click one that stands where this can't go: that one's look */
    if(CUZ.on&&!moving&&!ITEM_BY[itemType].fac&&(!hover||hover.bad)){const o=clickable(),r=o&&o.userData.kind==='items'&&state.items[o.userData.key];if(r&&!r.bp&&styMore(ITEM_BY[r.type])){setTool('pick');openPop(o,e.clientX,e.clientY);return;}}
    if(btDown(P))return;if(!hover)return;if(pipeDown())return;const it=ITEM_BY[itemType],fs=stored(itemType)>0;
    let key,rec;
    if(hover.why==='notyours'||(hover.free&&storeHere()))return toast(storeMine()?'You can only build on your own lot':'Buy a lot first · walk up to a FOR SALE sign and right click');
    if(hover.free&&it.wall)return toast(it.name+' hangs on a wall · point at a wall');
    if(hover.wall!=null){if(hover.bad)return toast(HANG_SAY[hover.why]||'Not enough credits');}
    if(hover.free){if(hover.say)return toast(hover.say);if(it.stairs)return toast('Stairs go on a lot');if(it.pipe||it.sbelt)return toast(`${it.name}s go on a lot`);if(it.fac)return toast(`${it.name} · it goes on a lot`);if(hover.bad&&hover.why==='onepark')return toast('There is already a rocket parking lot on this planet · only one per planet');if(hover.bad&&itemType==='rkpark'&&hover.why)return toast(hover.why==='water'?'The parking lot can\'t go over water':`No room there · ${hover.why} is in the way`);if(hover.bad)return toast(it.bridge&&hover.why==='short'?'Too short here · both ends must reach land':it.bridge?'Bridges go across a lake or river · put the middle over the water':it.wet&&waterDist(hover.dir)>-.3?'Water plants go in a lake, a river or a filled pool':hover.tell||(waterDist(hover.dir)<radOf(itemType)*.6?'That spot is in the water':'Too close to something else'));
      key='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);rec={type:itemType,p:hover.dir.toArray(),f:hover.f.toArray()};if(hover.top)rec.y=hover.top;if(itemType==='rkpark'&&!moving)rec.pk=RKP.pk;}
    else{if(it.bridge)return toast('Bridges go across a lake or river, not on a lot');
      rec={...hover.rec,l:lvl,type:itemType,rot:hover.wall!=null?hover.wall:it.fac&&hover.rec.rot!=null?hover.rec.rot:it.stairs?Math.round(rot/2)%4:(rot/2)%4};if(hover.top)rec.y=hover.top;if(it.chim&&!moving){const q=chimStart(rec);if(q>1)rec.sz=q;}key=itemKeyFor(rec);
      if(hover.bad&&(moving||fs||state.credits>=(it.price||0))&&!(it.stairs&&lvl>=maxLv()-1))return toast(hover.say?hover.say:hover.why==='wet'?'Water plants go in a lake, a river or a filled pool':hover.why==='ground'?`${it.name}s go on the ground`:hover.why==='freeonly'?'The rocket parking lot goes on open ground, not on a lot':hover.why==='edge'?'It has to fit on the lot':hover.why&&hover.why!=='poor'&&hover.wall==null?`No room there · ${hover.why} is in the way`:it.stretch?'The sofa doesn\'t fit there · a wall or something else is in the way':'It can\'t go there');
      if(state.items[key]&&!ceilAway(key))return toast(hover.top?'Something already stands there':'That spot is taken');
      if(it.stairs&&lvl>=maxLv()-1)return toast('No storey above this one');}
    if(rec.lot&&ITEM_BY[rec.type]?.stretch)rec._snap=1;
    if(moving?.copy>0&&state.credits<moving.copy)return toast(`Not enough credits · ${it.name} costs ₵${fmt(moving.copy)}`);
    if(moving){const keep={...moving.rec};for(const f of['p','f','lot','i','j','l','rot','y','gx','gy','hy','wt'])delete keep[f];rec={...keep,...rec,t0:keep.t0??rec.t0};if(rec.t0==null)delete rec.t0;if(rec._snap){delete rec._snap;sofaSnapRec(rec);}
      const mv=moving,cp=mv.copy!=null;if(cp){begin();copyPut(mv,rec);}else pending=moving.snap;changed();moving=null;if(rec.type==='rkpark')rkpClearNature(new V3(...rec.p),new V3(...rec.f),rec);if(it.weeds&&!rec.lot)weedsOut(rec);state.items[key]=rec;addObj('items',key,rec);if(it.fac)facPlaced(rec,hover.cut);if(rec.y)styMakeRoom(rec.lot?key.replace(/\|t$/,''):tableUnder(new V3(...rec.p)));topsCarry(mv.tops||[],mv.rec,key,rec);seatsCarry(mv.seats||[],mv.rec,rec);commit();if(cp){moving={...mv,rec:JSON.parse(JSON.stringify(mv.rec))};renderTray();keepPlacing();return;}toast(`${it.name} moved`,true);setTool('pick');return;}
    if(rec._snap){delete rec._snap;sofaSnapRec(rec);}if(it.grow)rec.t0=Date.now();if(cropTree(it.id))rec.yt=1;if(it.cat==='wild')rec.placed=1;if(it.sty){const lk=styNew(it).lk;if(lk)rec.lk=lk;}
    const ip=it.price||0;if(!fs&&state.credits<ip)return toast(`Not enough credits · ${it.name} costs ₵${fmt(ip)}`);
    begin();changed();if(rec.type==='rkpark'&&!rec.lot){const n=rkpClearNature(new V3(...rec.p),new V3(...rec.f),rec);if(n)setTimeout(()=>toast(`Cleared ${n} natural thing${n>1?'s':''} under the parking lot`,true),600);}if(SEED_T[itemType]){delete rec.dna;if(fs)cropUnstash(rec,state.storage[itemType]);dnaOf(rec);}if(fs){state.storage[itemType]--;lookOut(rec);}else{state.credits-=ip;if(ip)toast(`${it.name} · ₵${fmt(ip)}`,true);}if(it.weeds&&!rec.lot)weedsOut(rec);state.items[key]=rec;addObj('items',key,rec);if(it.fac)facPlaced(rec,hover.cut);if(rec.y)styMakeRoom(rec.lot?key.replace(/\|t$/,''):tableUnder(new V3(...rec.p)));commit();if(fs)renderTray();keepPlacing();}
});
/* after placing something from the catalog it stays in your hand, so you can put down another straight away; Ctrl or
   clicking it in the catalog again puts it away */
function keepPlacing(){const it=ITEM_BY[itemType];/* no money for another one: the hand is empty again */if(tool==='item'&&!moving&&it&&stored(itemType)<=0&&it.price>0&&state.credits<it.price){setTool('pick');renderTray();return;}hoverKey='~';updateHover();setHint();}
canvas.addEventListener('pointermove',e=>{
  if(fp&&fp.inRocket&&!fpDrag&&!fp.tp)screenHover(e.clientX,e.clientY);
  if(fp){if(fpDrag&&document.pointerLockElement!==canvas){if(flight){domeLook(e.clientX-fpDrag.x,e.clientY-fpDrag.y);fpDrag.x=e.clientX;fpDrag.y=e.clientY;return;}if(fp.inRocket){rocketLook(e.clientX-fpDrag.x,e.clientY-fpDrag.y);fpDrag.x=e.clientX;fpDrag.y=e.clientY;return;}if(scope){scopeLook(e.clientX-fpDrag.x,e.clientY-fpDrag.y);fpDrag.x=e.clientX;fpDrag.y=e.clientY;return;}fpLook(e.clientX-fpDrag.x,e.clientY-fpDrag.y);fpDrag.x=e.clientX;fpDrag.y=e.clientY;}return;}
  if(drag?.type==='turn'){pointer={x:e.clientX,y:e.clientY};turnMove(drag,e);return;}
  if(drag?.type==='beltturn'){btTurnMove(drag,e);return;}
  if(drag?.type==='beltpt'){bhnMove(drag,e);return;}
  if(drag?.type==='grip'){pointer={x:e.clientX,y:e.clientY};aim(pointer);GRIP.move(drag,e);return;}
  if(drag?.type==='resize'){pointer={x:e.clientX,y:e.clientY};aim(pointer);resizePreview();return;}
  if(drag?.type==='path'){pointer={x:e.clientX,y:e.clientY};pathMove(e);return;}
  if(drag?.type==='pipe'){pointer={x:e.clientX,y:e.clientY};aim(pointer);pipeMove();return;}
  if(drag?.type==='sofa'){pointer={x:e.clientX,y:e.clientY};aim(pointer);sofaDragMove(drag);return;}
  if(drag?.type==='skyedit'){pointer={x:e.clientX,y:e.clientY};aim(pointer);SKE.move(drag);return;}
  if(drag?.type==='winsize'){pointer={x:e.clientX,y:e.clientY};aim(pointer);winDragMove(drag);return;}
  if(drag?.type==='lotmove'){pointer={x:e.clientX,y:e.clientY};aim(pointer);lotMovePreview(drag);return;}
  if(drag?.type==='wallrun'){pointer={x:e.clientX,y:e.clientY};aim(pointer);if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>4)drag.moved=true;drag.e=e;if(drag.moved)showWallRunPlan(drag);return;}
  if(drag?.type==='lotturn'){const st=Math.PI/36,n=Math.round((e.clientX-drag.sx)*.6/5);const r=drag.rot0+n*st;if(r!==lotRot){lotRot=r;hoverKey='~';}
    const deg=((Math.round(lotRot/st)*5)%360+360)%360;setHint(`Turning the new lot · ${deg}° · let go, then click to place it`);pointer={x:drag.sx,y:drag.sy};return;}
  if(drag?.type==='fillpaint'){pointer={x:e.clientX,y:e.clientY};aim(pointer);const fh=ray.intersectObject(fillG,true).find(h=>h.object.userData.tile!=null);if(fh)paintFill(fh.object);return;}
  if(drag?.type==='cam'){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;cam.t.applyAxisAngle(cam.f,-dx*.005).normalize();cam.pitch=Math.max(.12,Math.min(1.45,cam.pitch+dy*.005));}
  /* left-drag in Look mode grabs the ground: the planet follows the mouse */
  /* press on a thing and drag: it comes with you (the same as Move), and letting go puts it down */
  if(drag?.type==='pan'&&tool==='pick'&&drag.obj?.userData.kind==='items'&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6){const k=drag.obj.userData.key;
    if(state.items[k]){drag=null;canvas.style.cursor='';closePop();startMove(k);if(moving){moving.drag=true;pointer={x:e.clientX,y:e.clientY};hoverKey='~';updateHover();}return;}}
  if(drag?.type==='pan'){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    const mpp=2*cam.dist*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/canvas.clientHeight;camMove(dy*mpp*1.4/R,-dx*mpp/R);flyTo=null;}
  pointer=btHold(e)||{x:e.clientX,y:e.clientY};
});
canvas.addEventListener('pointerup',e=>{
  /* letting go of a thing you were dragging: place it there, the same as clicking (if it can't go there it stays with you) */
  if(!fp&&moving?.drag&&tool==='item'&&e.button===0){moving.drag=false;canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,bubbles:true}));return;}
  if(fp){if(fpDrag&&document.pointerLockElement!==canvas&&Math.hypot(e.clientX-fpDrag.sx,e.clientY-fpDrag.sy)<5){if(fp.inRocket)screenClick(e.clientX,e.clientY);else fpInteract('click');}fpDrag=null;return;}
  if(!fp&&BT.pull&&e.button===0&&btPull(e))return;/* a belt pulled from one opening to the next */
  if(drag?.type==='grip'){const d=drag;drag=null;rotSel=null;GRIP.up(d);return;}
  if(drag?.type==='beltpt'){const d=drag;drag=null;rotSel=null;bhnEnd(d,e);return;}
  if(drag?.type==='beltturn'){const d=drag;drag=null;if(btTurnEnd(d,e))return;drag={type:'cam',btn:2,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};}
  if(drag?.type==='turn'){const d=drag;drag=null;if(turnEnd(d,e)){rotSel=null;return;}drag={type:'cam',btn:2,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};/* no turn by hand: the ordinary right click, below */}
  /* a middle click that didn't drag drops a pin there (or removes the pin you clicked) */
  if(drag?.type==='cam'&&drag.btn===1&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5){drag=null;aim({x:e.clientX,y:e.clientY});const pn=pickPin();if(pn){removePin(pn.userData.key);toast('Pin removed');}
    /* a middle click on a thing marks it on the map; on open ground it drops a pin there */
    else{const o=clickable();if(o&&o.userData.kind!=='pins'){const sel={kind:o.userData.kind,key:o.userData.key},d=objDir(sel),nm=sel.kind==='lots'?'Lot':popInfo(sel)?.def?.name;if(d){addPin(d,nm);toast(`📍 ${nm||'It'} marked on the map`,true);}}
      else{const d=pickSphere();if(d)addPin(d);}}return;}
  /* a right click that didn't drag turns an item or stairs you're placing by 90°; on the thing you have selected it turns
     that 45° (and it stays selected); anywhere else it puts the tool back */
  if(drag?.type==='cam'&&drag.btn===2&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5&&tool!=='look'){drag=null;
    if(rotSel){const k=rotSel.key;rotSel=null;aim({x:e.clientX,y:e.clientY});const o=clickable();if(o&&o.userData.kind==='items'&&o.userData.key===k){const nk=rotateItem(k);const o2=objs.items.get(nk||k);if(o2)openPop(o2,e.clientX,e.clientY);return;}}if(tool==='cell'){CELL.turn();updateHover();return;}if(tool==='item'){if(btBack()||pipeOut())return;ROTH=1;rot=(rot+(ITEM_BY[itemType]?.stairs||ITEM_BY[itemType]?.quarter?2:1))%8;hoverKey='~';updateHover();return;}   /* 45° a turn (stairs 90°) */setTool('look');return;}
  if(drag?.type==='wallrun'){const d=drag;drag=null;wallsHide();canvas.style.cursor='';clearGhost();hoverKey='~';setHint();if(d.moved){applyWallRun(d);const s=d.plan&&!d.plan.bad&&d.plan.segs[0];if(s&&state.walls[segKey(s)])selectWall(segKey(s));else if(selWall)showWallSel();}
    else if(d.door&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5){deselectLot();deselectWall();if(!sameSel(d.door))openPop(d.door,e.clientX,e.clientY);}
    else if(!d.sel&&selWall&&runSegs(d.r).some(s=>segKey(s)===selWall.key))deselectWall();/* a second click on the wall lets it go */
    else{selectWall(segKey(runSegs(d.r)[0]));if(d.sel)showWallSel();}return;}
  if(drag?.type==='fillpaint'){drag=null;commit();hoverKey='~';return;}
  if(drag?.type==='lotturn'){const d=drag;drag=null;setHint();if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5){setTool('look');}return;}
  if(drag?.type==='resize'){const d=drag;drag=null;canvas.style.cursor='';clearGhost();setHint();applyResize(d.lot,d.side,d.k||0);return;}
  if(drag?.type==='path'){drag=null;pathUp();return;}
  if(drag?.type==='pipe'){const d=drag;drag=null;pipeUp(d);return;}
  if(drag?.type==='sofa'){const d=drag;drag=null;canvas.style.cursor='';sofaDragEnd(d);return;}
  if(drag?.type==='skyedit'){const d=drag;drag=null;canvas.style.cursor='';SKE.up(d);return;}
  if(drag?.type==='winsize'){const d=drag;drag=null;canvas.style.cursor='';winDragEnd(d);return;}
  if(drag?.type==='lotmove'){const d=drag;drag=null;canvas.style.cursor='';lotMoveEnd(d);return;}

  if(drag?.type==='pan'){const d=drag;drag=null;canvas.style.cursor='';if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5){
    if(tool==='pick'){aim({x:e.clientX,y:e.clientY});if(SKE.click())return;const fh=ray.intersectObject(fillG,true)[0];if(fh&&fh.distance<groundT()+2){const id=fh.object.userData.key;closePop();return openFillPanel(state.fills[id],id);}}
  if(tool!=='pick'){if(d.obj?.userData.kind==='lots'){setTool('pick');selectLot(d.obj.userData.key);openPop(d.obj,e.clientX,e.clientY);}else deselectLot();return;}deselectWall();if(sameSel(d.obj)&&!bscMore(d.obj)&&!(d.obj.userData.kind==='lots'&&PULL.click())){deselectLot();return;}if(CUZ.on&&(!d.obj||d.obj.userData.kind==='lots')){deselectLot();closePop();return;}if(!d.obj&&!lvl){const w=pickSphere(),o=w&&waterDist(w)<0&&!ray.intersectObjects([groups.lots,groups.floors],true).some(h=>h.distance<groundT())&&openWaterPop(w,e.clientX,e.clientY);if(o){deselectLot();return;}}if((!d.obj||d.obj.userData.kind==='lots')&&PULL.click())return;if(d.obj?.userData.kind==='lots')selectLot(d.obj.userData.key);else deselectLot();if(d.obj){const wr=state.items[d.obj.userData.key];if(wr?.type==='wreck'){if(!wr.land)toast('Your rocket is stuck in the water · build a boat and push it ashore first');else openPop(d.obj,e.clientX,e.clientY);}else openPop(d.obj,e.clientX,e.clientY);}}return;}
  if(drag?.type==='del'){const G=drag.gone,n=G?airFloors(G):0;if(n){houseRedo();commit();toast(`The floor above went too · ${n} tile${n>1?'s':''}`,true);}drag=null;pending=null;hoverKey='~';updateHover();return;}
  if(drag?.type==='cam'){drag=null;pending=null;return;}finishDrag();});
canvas.addEventListener('pointerleave',()=>{if(!drag){pointer=null;clearGhost();hoverKey='';hl.visible=marker.visible=foot.visible=selBox.visible=false;}});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(btWheel(e)||cvWheel(e))return;if(e.shiftKey&&!fp&&tool==='item'&&ITEM_BY[itemType]?.wall){hangStep((e.deltaY||e.deltaX)>0?-1:1);return;}if(tool==='path'&&!fp&&e.shiftKey){pathSize((e.deltaY||e.deltaX)>0?-.2:.2);return;}if(fp&&LOTCAM.on){LOTCAM.dist=Math.max(4,Math.min(18,LOTCAM.dist*Math.pow(1.0012,e.deltaY)));return;}if(scope){scope.fov=Math.max(1.2,Math.min(25,scope.fov*Math.pow(1.0015,e.deltaY)));return;}if(fp&&!intro){hotSelect(((profile.hotSel||0)+(e.deltaY>0?1:-1)+6)%6);return;}if(fp||intro)return;if(tool==='item'&&itemType==='rkpark'){rkpWheel(e.deltaY);return;}cam.dist=Math.max(6,Math.min(maxDist(),cam.dist*Math.pow(1.0015,e.deltaY)));},{passive:false});
canvas.addEventListener('dblclick',e=>{if(fp||intro)return;aim({x:e.clientX,y:e.clientY});if(GRIP.room.dbl(e))return;const d=pickSphere();if(d)flyTo=d;});
addEventListener('keydown',e=>{
  /* Esc closes whatever inventory or storage is open first, before it would open the Esc menu */
  if(e.code==='Escape'&&!$('rinv').hidden){$('rinvX').click();return;}
  if(e.code==='Escape'&&!$('inv').hidden&&$('menuWrap').hidden){e.preventDefault();closeInv();return;}
  if((e.code==='Escape'||e.code==='KeyJ')&&!$('diary').hidden){e.preventDefault();closeDiary();return;}
  if(e.code==='Escape'&&!$('rocket').hidden){$('rkX').click();return;}
  if(e.code==='Escape'&&!$('menuWrap').hidden){closeMenu();return;}
  if((e.code==='Tab'||e.code==='Escape')&&!$('pins').hidden){e.preventDefault();togglePins();return;}
  {const t=e.target.closest&&e.target.closest('input,textarea');/* a slider or a tick box you've just used keeps only its own keys (arrows, space...): the rest go on working */if(t&&!(/^(range|checkbox|radio)$/.test(t.type)&&!/^(Arrow|Home|End|Page|Space|Tab|Enter)/.test(e.code)))return;}
  const k=e.code;keys.add(k);
  if(intro&&intro.menu||!$('title').hidden||!$('tiCredits').hidden){if(k==='Escape'){if(!$('tiCredits').hidden)tiCredClose();else if(!$('menuWrap').hidden)closeMenu();else if(!$('custom').hidden)custClose(false);}return;}
  if(intro){if(k==='Escape')endIntro();return;}
  if(k==='Escape'&&!$('menuWrap').hidden){closeMenu();return;}
  if(k==='KeyI'&&!e.ctrlKey){/* over the Esc menu or the Tab menu too: they close and it opens (the user's wish) */let m=false;if(!$('menuWrap').hidden){closeMenu();m=true;}if(!$('pins').hidden){pinTab('map');$('pins').hidden=true;m=true;}m||$('inv').hidden?openInv():closeInv();return;}
  if(k==='KeyJ'&&!e.ctrlKey){openDiary();return;}
  if(k==='Tab'){if(HS.ask)return;/* the bed's question: Tab goes round its buttons */e.preventDefault();togglePins();return;}
  if(k==='KeyB'&&$('worlds').hidden&&$('pins').hidden){if(state.visit==='store'&&!storeMine())return toast('Buy a lot first · walk up to a FOR SALE sign and right click');if(state.visit&&state.visit!=='nhome'&&state.visit!=='store'&&!mcfBuild())return toast(state.visit==='mecharis'?'Take your plot on the works first':`You're visiting ${worldName(here())} · you can only build at home`);if(fp)buildHere();else backHere();return;}
  if(k==='KeyF'&&!e.ctrlKey&&!intro){toggleFriends();return;}
  if(k==='Escape'&&fillEdit){closeFillPanel();return;}
  if(flight){if(k==='KeyP')togglePerson();return;}
  if(fp&&scope){if(k==='Escape')MAPX.esc=performance.now();if(k==='Escape'||k==='Use'||k==='KeyT')exitScope();return;}
  if(fp&&fp.inRocket){if(!$('rocket').hidden){if(k==='Escape'){$('rocket').hidden=true;lockPointer();}return;}if(k==='Use'){if(rkInside&&rkInside.out)exitRocket();else riUse();}else if(k==='KeyE')openCraft();else if(k==='Escape')openMenu();/* never out of the rocket (the user's rule) */else if(k==='KeyP')togglePerson();else if(k==='Space'){e.preventDefault?.();if(RI.tgt==='ladder'||RI.tgt==='down')rkClimb();}return;}
  if(fp&&(k==='ControlLeft'||k==='ControlRight')){e.preventDefault();armCtrlGuard(true);return;}/* Ctrl only dives (05): the roll it did on land is gone (the user, Dec 26) */
  if(fp&&e.ctrlKey&&['KeyS','KeyD','KeyF','KeyP','KeyA','KeyE','KeyG','KeyH','KeyJ','KeyK','KeyL','KeyO','KeyU','KeyB'].includes(k))e.preventDefault();
  if(fp){if(k==='Escape'){openMenu();return;}{const hk=/^Digit([1-6])$/.exec(k);if(hk)hotSelect(+hk[1]-1);}if(k==='KeyT'){enterScope();return;}if(k==='KeyY')emoteGo();if(k==='Use')fpInteract('key');if(k==='KeyE'){if(!e.repeat&&!e.ctrlKey&&!fp.hs&&!fp.dive&&!VIT.down&&!dlg)openCraft();return;}if(k==='KeyP')togglePerson();if(k==='KeyM'){mapBig=!mapBig;$('minimap').classList.toggle('big',mapBig);}if(k==='Space'){e.preventDefault();if(NEED.trip||(fp.sit&&fp.sit.bed))return;const gh=groundH(fp.p),floatY=(poolTop(fp.p)??-.35)+.22-1.6;if(fp.swim){if(fp.y>floatY-.25){fp.vy=7.2;cue('swimKick');}}else if(fp.wr){/* off the wall (each further jump before landing is a little weaker) */wrEnd('jump');sfx('jump');}
    else if(fp.y<=Math.max(gh,fp.gnd??gh)+.02){fp.vy=(bossSJ()||FPG.j*(fp.y<-.65?5.6:5))*(skillHas('e3')?SKX.jump:1)*buffMul('jump');fp.dj=0;sfx('jump');}
    else if(!fp.dj){/* double jump, with a somersault */fp.dj=1;fp.vy=FPG.j*(Math.max(fp.vy,0)*.3+4.8)*(skillHas('e3')?SKX.jump:1)*buffMul('jump');fp.flipT=0;cue('jump',{rate:1.25});}}return;}
  if((e.ctrlKey||e.metaKey)&&(k==='KeyY'||(k==='KeyZ'&&e.shiftKey))){e.preventDefault();redo();return;}
  if((e.ctrlKey||e.metaKey)&&k==='KeyZ'){e.preventDefault();if(tool==='item'&&!fp&&BT.on)btBack();/* a belt being laid: its last piece */else undo();return;}
  if(btKey(k,e)||hangKey(k,e)){e.preventDefault();return;}
  if(k==='KeyR'&&!e.ctrlKey){if(tool==='pick'&&selLot&&!drag){lotTurnBy(selLot,(e.shiftKey?1:-1)*5);return;}if(tool==='lot')lotRot+=(e.shiftKey?-1:1)*Math.PI/36;else if(tool==='wall'&&WSZ.curve===1)cvBendTo(null);else if(tool==='paste')pasteRot+=Math.PI/12;else if(tool==='cell')CELL.turn(e.shiftKey?-1:1);else{rot=(rot+(hover?.free?1:2))%8;ROTH=1;}hoverKey='~';}
  if(k==='KeyC'&&!e.ctrlKey)toggleCut();
  if(k==='KeyV'&&!e.ctrlKey)toggleAll();
  if(!fp&&(k==='ControlLeft'||k==='ControlRight')&&(!moving||moving.copy!=null)&&(tool==='item'||tool==='door'||tool==='window')){setTool('look');toast('Done placing',true);return;}
  if(k==='KeyG'&&!e.ctrlKey){SET.hex=!SET.hex;saveSet();hexRefresh();toast(SET.hex?'Grids on · G hides them':'Grids off',true);}
  if(k==='PageUp'||k==='BracketRight'){e.preventDefault();setLvl(lvl+1);}
  if(k==='PageDown'||k==='BracketLeft'){e.preventDefault();setLvl(lvl-1);}
  if(k==='Escape'&&GRIP.on){GRIP.cancel();drag=null;return;}
  if(k==='Escape'&&PULL.on){PULL.stop();drag=null;canvas.style.cursor='';if(selLot)showArrows();if(selWall)showWallSel();return;}if(k==='Escape'&&GRIP.room.at){GRIP.room.off();return;}if(k==='Escape'&&(popSel||selLot||selWall||PULL.lv)){closePop();deselectLot();deselectWall();return;}
  if(k==='Escape'){if(drag){if(drag.type==='path')pathCancel();drag=null;pending=null;clearGhost();setHint();}else if(tool!=='look'&&tool!=='pick'||moving)setTool('look');else openMenu();}
  const dg={Digit1:'look',Digit2:'lot',Digit3:'wall',Digit4:'floor',Digit5:'delete',Digit6:'select'}[k];if(dg){tab='build';setTool(dg);}
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='ControlLeft'||e.code==='ControlRight')armCtrlGuard(false);});
/* Ctrl+W closes the browser tab and no web page can stop that. While Ctrl is held in the game (rolling, diving), ask before the page
   is left, so a slip onto W while holding Ctrl doesn't throw away your session */
let ctrlGuard=false;function armCtrlGuard(on){ctrlGuard=on;}
addEventListener('blur',()=>armCtrlGuard(false));
addEventListener('beforeunload',e=>{if(ctrlGuard&&fp){e.preventDefault();e.returnValue='';}});
addEventListener('blur',()=>keys.clear());

/* ---------- levels ---------- */
function updLvl(){$('lvlN').textContent=lvl>=maxLv()?'Roof level':`Level ${lvl+1} of ${maxLv()}`;$('lvlDn').disabled=lvl===0;$('lvlUp').disabled=lvl>=maxLv();}
/* out of walking into building, on the storey you stand on (the user's rule) */
function buildHere(){let l=0;try{const F=fpLotUp(),L=F&&lotAt(F,fp.p,fp.y);if(L)l=Math.max(0,Math.min(maxLv(),storeyOf(L.H,F)));}catch(e){}const q=fp;exitFP();if(fp)return;/* where he stands: q as exitFP leaves it (out of the rocket, off his seat) */FPB=q?{w:fpbWorld(),p:q.p.clone(),f:q.f.clone(),y:q.y,swim:!!q.swim,pitch:q.pitch,tp:q.tp,front:q.front}:null;if(l!==lvl)setLvl(l,true);}
/* back from the building menu: he's still where he was when it was opened, whatever you looked at meanwhile (the user's rule). Built on? Then the nearest free place beside it, on the same side of the walls and on the same floor if there's one */
var FPB=null;const fpbWorld=()=>here()+'|'+active;
function backHere(){const B=FPB;FPB=null;if(!B||B.w!==fpbWorld()){enterFP();return;}let p=B.p,y=B.y;if(y!=null){y=Math.max(y,groundH(p));/* the ground may have been raised; lowered: he drops */
    if(!B.swim&&fpBlocked(p,y)>0){const[e1,e2]=basisAt(p);let best=null,bv=1e9;for(let r=.25;r<=8&&bv>=100;r+=.25)for(let a=0;a<16;a++){const d=p.clone().addScaledVector(e1,Math.cos(a*Math.PI/8)*r/R).addScaledVector(e2,Math.sin(a*Math.PI/8)*r/R).normalize(),g=Math.max(y,groundH(d));if(waterDist(d)<.3||fpBlocked(d,g)>0)continue;const v=r+(fpCross(p,d,g)?100:0)+(g-fpGround(d,g)>1?200:0)+(g>y+1?50:0);if(v<bv){bv=v;best=[d,g];}}if(best)[p,y]=best;}}
  enterFP(p,p.clone().add(B.f));fp.y=y;fp.pitch=B.pitch;fp.tp=B.tp;fp.front=B.front;}
function setLvl(n,force){
  if(n<0)return;if(n>maxLv()&&!force)return toast('That\'s the top');
  if(n===lvl&&!force)return;lvl=n;drag=null;pending=null;clearGhost();hoverKey='~';hl.visible=marker.visible=foot.visible=selBox.visible=false;rebuild();updLvl();setHint();
}
$('lvlUp').onclick=()=>setLvl(lvl+1);$('lvlDn').onclick=()=>setLvl(lvl-1);

/* ---------- HUD ---------- */
function hintFor(){
  if(tool==='connect')return fillPick?'Now click the side of the other building that faces it':'Click the side of a building, then the side of the building across from it';
  if(tool==='skybridge')return skyFrom?'Now click the door on the other building · click the first door again to cancel':`Click a door, then the door it should connect to · ₵${SKY_PRICE} a metre · works between floors and over long distances`;
  if(tool==='pin')return'Click the ground to mark it on your map · click a pin to remove it';if(tool==='pick'&&CUZ.on)return'Customize: click a thing to change its style, colours or pictures';if(tool==='pick')return'Select: click a thing for its storage and sell buttons · drag it to move it · middle-click marks it on the map · drag a wall to slide it, drag its end to stretch it · click a lot to resize it';if(tool==='look')return'Drag to move around · turn on Select (top bar) to change things · pick a card to build';if(moving&&tool==='item')return moving.copy!=null?`Copying ${ITEM_BY[moving.rec.type]?.name}${CREATIVE||!moving.copy?'':` · ₵${fmt(moving.copy)} each`} · click puts one down · right click turns it · Esc stops`:`Moving ${ITEM_BY[moving.rec.type]?.name} · click where it should go · right click turns it · Esc cancels`;
  if(tool==='lot')return`Click open ground to lay a ${lotSize} × ${lotSize} lot · right-drag or R turns it 5° · ₵${fmt(lotPrice(lotSize,lotSize))}`;
  if(tool==='wall'&&WALL_BY[wallStyle]?.fence)return'Drag along a lot\'s grid lines to build a fence · gates are under House, Doors';if(tool==='wall')return`Drag along a lot's grid lines to build walls`+(lvl?' · needs a wall or floor below':'');
  if(tool==='floor')return`Click or drag a rectangle on a lot to lay floor · click or drag over a connector's tiles to change them`;
  if(tool==='level')return lvStep()?'Click beside a raised or lowered part to put steps there':'Drag over the part of the lot to raise or lower';
  if(tool==='roof')return lvl?'Click a building to roof all of it, or drag over the part you want':'Go up to the level above your walls (▲), then click the building to roof it';
  if(tool==='path')return'Drag over the ground to paint a path · Shift: straight · Shift + wheel: width';
  if(tool==='delete')return'Furniture and doors go to Storage · walls and floors are refunded · trees, bushes and rocks that grew here are cleared away';
  if(tool==='select')return'Drag a box over lots and things to copy: from one corner to the other';
  if(tool==='cell')return CELL.C?`Click to put it down · ${CELL.cost(CELL.C)} · R turns it`:'';
  if(tool==='paste')return clip?`Click to paste · R turns it · ${clipTxt()}`:'Copy something with Select first';
  if(tool==='door')return'Click a wall to fit the door';
  if(tool==='window')return'Click a wall to fit the window · it replaces a door there';
  if(ITEM_BY[itemType].line)return'Click on a lot, where it starts';
  if(ITEM_BY[itemType].fac)return'Goes on a lot'+(facHubs[ITEM_BY[itemType].fac]?', onto a belt or at its end':ITEM_BY[itemType].fac==='lift'?', at the end of a belt':'')+' · right click turns it · Esc stops';
  return ITEM_BY[itemType].bridge?'Put the middle over a lake or river · right click or R turns it':ITEM_BY[itemType].stairs?'Stairs go on a lot and climb to the level above · right click turns 90°':'Place anywhere outside, or on a lot tile · right click turns 90° · Esc stops';
}
function setHint(s){$('hint').textContent=s||hintFor();}
/* hold (ms): a message that has to be read stays that long; others wait behind it */
let toastT;const TQ={till:0,q:[],on:0};var toastInfo=()=>false;/* just news, neither done nor refused: ink instead of pink (10d-cues-menus) */function toast(s,good,hold){if(CREATIVE)s=crTxt(s);const now=performance.now();if(now<TQ.till&&!hold){if(TQ.q.length<5)TQ.q.push([s,good]);if(!TQ.on)TQ.on=setTimeout(tqNext,TQ.till-now);return;}if(hold)TQ.till=now+hold;const t=$('toast');t.textContent=s;t.classList.toggle('good',!!good);t.classList.toggle('info',!good&&toastInfo(s));t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),hold||2200);}
function tqNext(){TQ.on=0;TQ.till=0;const m=TQ.q.shift();if(!m)return;toast(...m);if(TQ.q.length)TQ.on=setTimeout(tqNext,2000);}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function card(act,on,ic,name,price,extra=''){return`<button class="card${on?' on':''}" data-act="${act}"><span class="ic" style="${ic.style||''}">${ic.txt||''}</span><span class="n">${esc(name)}</span>${extra}${price?`<span class="p">${typeof price==='string'?esc(price):'₵'+fmt(price)}</span>`:''}</button>`;}
const lotIcon={};for(const n of LOT_SIZES)lotIcon[n]=cv(96,96,(c,w,h)=>{c.drawImage(stoneTex.image,0,0,w,h);c.strokeStyle='rgba(255,244,192,.8)';c.lineWidth=1.5;for(let k=0;k<=n;k++){const p=8+k*(w-16)/n;c.beginPath();c.moveTo(p,8);c.lineTo(p,h-8);c.moveTo(8,p);c.lineTo(w-8,p);c.stroke();}}).toDataURL();
function renderTray(){if(typeof beltRender==='function')beltRender();setHint();}
/* the Customize button: on what's selected or in your hand at once, else on the next thing you click */
function cuzMark(){$('bCust').classList.toggle('on',CUZ.on);$('bCust').setAttribute('aria-pressed',CUZ.on);const p=tool==='pick'&&!CUZ.on;$('bPick').classList.toggle('on',p);$('bPick').setAttribute('aria-pressed',p);}
function cuzSet(on){const hand=!moving&&(tool==='item'||tool==='door'||tool==='window'),s=popSel&&{...popSel},r=$('pop').getBoundingClientRect(),x=s&&!$('pop').hidden?r.left-14:innerWidth/2,y=s&&!$('pop').hidden?r.top+24:innerHeight/3;CUZ.on=on;
  if(hand){cuzMark();renderTray();if(on&&tool==='item'&&!styMore(ITEM_BY[itemType]))toast(`Nothing to customize on the ${ITEM_BY[itemType].name.toLowerCase()} · click something else`);return;}
  setTool(on?'pick':'look');const o=on&&s&&(s.kind==='items'?objs.items.get(s.key):s.kind==='doors'||s.kind==='windows'?cuzWallObj(s):null);if(o)openPop(o,x,y);else if(on&&selWall)walPan();else if(on)toast('Customize · click a thing to change how it looks',true);}
/* a door or window hangs in its wall's group */
function cuzWallObj(s){let d=null;objs.walls.get(s.key)?.traverse(q=>{if(!d&&q.userData.kind===s.kind)d=q;});return d;}
$('bCust').onclick=()=>{cuzSet(!CUZ.on);canvas.focus();};
function setTool(t){handSign('');if(HANG)HANG.id='';if(CUZ.on){if(t==='look')t='pick';else if(!['pick','item','door','window'].includes(t))CUZ.on=false;}if(t==='look'&&selDefault)t='pick';closePop();if(t!=='pick')deselectWall();skyFrom=null;fillPick=null;if(moving)cancelMove();if(t!=='pick')deselectLot();tool=t;cuzMark();$('bDel').classList.toggle('on',t==='delete');$('bDel').setAttribute('aria-pressed',t==='delete');$('bPin').classList.toggle('on',t==='pin');$('bPin').setAttribute('aria-pressed',t==='pin');clearGhost();hoverKey='~';hl.visible=marker.visible=foot.visible=selBox.visible=false;canvas.style.cursor='';overlay.visible=!(t==='look'||t==='pick')||lvl>0;renderTray();}
/* three views: walls down (low cutaway walls), walls up, and every level at once */
function setView(v){viewMode=v;const wasCut=cutaway,wasAll=showAll;cutaway=v!=='all';showAll=false;
  const NAME={down:'Walls down',up:'Two far sides up',all:'Walls up'},NEXT={down:'up',up:'all',all:'down'};document.querySelectorAll('#views [data-v]').forEach(x=>x.hidden=x.dataset.v!==v);
  $('views').title=`${NAME[v]} · click for ${NAME[NEXT[v]].toLowerCase()} (C)`;$('views').setAttribute('aria-label','Wall view: '+NAME[v].toLowerCase());
  rebuild(['walls']);if(wasAll!==showAll)for(const m of Object.values(objs))for(const o of m.values())o.visible=showAll||o.userData.l<=lvl;}
const cycleView=()=>setView({down:'up',up:'all',all:'down'}[viewMode]);
$('views').onclick=()=>{cycleView();canvas.focus();};
function toggleAll(){setView(viewMode==='all'?'down':'all');}
function toggleCut(){cycleView();}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;setTool(tool==='item'||tool==='door'||tool==='window'?'look':tool);});
$('bPick').onclick=()=>{const c=CUZ.on;CUZ.on=false;if(tool==='pick'&&!c){selDefault=false;saveSelDef();setTool('look');}else{selDefault=true;saveSelDef();setTool('pick');}canvas.focus();};
$('bDel').onclick=()=>{setTool(tool==='delete'?'look':'delete');canvas.focus();};
$('tray').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)doAct(b.dataset.act);});
/* every pick in the build menu (belt, core boxes, storage) goes through here */
function doAct(act){if(act==='tool:prints'){setTool('look');bprOpen();return;}const[k,v,n]=act.split(':');
  if(k==='sell'){const x=ITEM_BY[v]||DOOR_BY[v]||WIN_BY[v];if(!x||!stored(v))return;begin();changed();state.storage[v]--;lookGone(v,n?lookList(v,state.storage[v]+1)[+n-1]:null);if(!state.storage[v])delete state.storage[v];const half=ncbGone(v)?0:Math.floor(SPZ.sold(()=>x.price)/2);/* what came with the city's first plot brings nothing (13c3) */state.credits+=half;commit();renderTray();toast(`Sold ${x.name} · +₵${fmt(half)}`,true);return;}
  /* clicking the selected card again deselects it */
  if((k==='item'&&tool==='item'&&itemType===v)||(k==='door'&&tool==='door'&&doorType===v)||(k==='win'&&tool==='window'&&windowType===v)||(k==='tool'&&tool===v&&v!=='look'&&!(v==='wall'&&isFence({style:wallStyle})))){setTool('look');canvas.focus();return;}
  if(k==='tool'&&v==='fence'){if(tool==='wall'&&isFence({style:wallStyle})){setTool('look');canvas.focus();return;}wallStyle=BELT.lastF||'fpicket';setTool('wall');renderTray();}else if(k==='tool'&&v==='wall'&&isFence({style:wallStyle})){wallStyle=BELT.lastW||'log';if(tool!=='wall')setTool('wall');renderTray();}
  else if(k==='tool')setTool(v);else if(k==='wset'){BELT.fs='w:'+v;renderTray();}else if(k==='lv'){LVT=v;hoverKey='~';renderTray();}else if(k==='rf'){ROOF.shape=v;ROOF.hand=1;hoverKey='~';renderTray();}else if(k==='rfm'){ROOF.mat=v;ROOF.color=null;hoverKey='~';BELT.key='';renderTray();}else if(k==='snap'){lotSnapNext();renderTray();}else if(k==='lot'){lotSize=+v;hoverKey='~';renderTray();}else if(k==='wall'){wallStyle=v;BELT[isFence({style:v})?'lastF':'lastW']=v;renderTray();}else if(k==='skyst'){skyStyle=v;renderTray();}else if(k==='floor'){floorStyle=v;renderTray();}
  else if(k==='item'){itemType=v;rot=0;ROTH=0;setTool('item');if(CUZ.on&&!styMore(ITEM_BY[v]))toast(`Nothing to customize on the ${ITEM_BY[v].name.toLowerCase()}`);}else if(k==='door'){doorType=v;setTool('door');}else if(k==='win'){windowType=v;setTool('window');}canvas.focus();}
$('bPin').onclick=()=>setTool(tool==='pin'?'look':'pin');$('bUndo').onclick=()=>undo();$('bRedo').onclick=()=>redo();

function arm(b,label,fn){let tm;return()=>{if(!b.classList.contains('warn')){if(label()===false)return;b.classList.add('warn');tm=setTimeout(()=>{b.classList.remove('warn');commit();},3000);return;}
  clearTimeout(tm);b.classList.remove('warn');fn();};}

$('bWorlds').onclick=()=>{$('worlds').hidden=!$('worlds').hidden;renderWorlds();};$('bWorldsX').onclick=()=>{$('worlds').hidden=true;canvas.focus();};
$('wlist').addEventListener('input',e=>{if(e.target.matches('[data-cs]')){cSize=+e.target.value;e.target.nextElementSibling.textContent=cSize+' m';}});
$('wlist').addEventListener('click',e=>{const th=e.target.closest('[data-th]');if(th){if(!th.disabled){cTheme=th.dataset.th;renderWorlds();}return;}
  const b=e.target.closest('[data-w]');if(!b)return;const k=+b.dataset.k,w=b.dataset.w;
  if(w==='new'){creating=k;renderWorlds();return;}if(w==='cancelnew'){creating=null;renderWorlds();return;}
  if(w==='create'){creating=null;flush();enterWorld(Object.assign(starter(cSize,cTheme),{name:`World ${k+1}`}),k);save();toast(`New ${cSize} m world created`,true);$('worlds').hidden=true;return;}
  if(w==='save'){flush();toast('World saved',true);renderWorlds();}
  else if(w==='play'){const st=slotState(k);if(!st)return toast('That save could not be read');flush();enterWorld(st,k);save();toast(`Playing ${st.name}`,true);$('worlds').hidden=true;}
  else if(w==='copy'){const st=JSON.parse(JSON.stringify(state));st.name=(state.name||'World')+' copy';st.savedAt=Date.now();localSet(a=>{a.worlds[k]=st;});push(k,st);renderWorlds();toast('Copy saved',true);}
  else if(w==='over'){if(!armed2(b,'Replace it?'))return;const st=JSON.parse(JSON.stringify(state));st.name=slotMeta(k)?.name||st.name;st.savedAt=Date.now();localSet(a=>{a.worlds[k]=st;});push(k,st);renderWorlds();toast('Overwritten with this world',true);}
  else if(w==='del'){if(!armed2(b,'Delete forever?'))return;localSet(a=>{delete a.worlds[k];});delete cloudMeta['w'+k];if(cloudReady){const at=docPath(k);writeChain=writeChain.then(()=>cloud.doc(at).delete()).catch(()=>{});}renderWorlds();toast('World deleted');}
});
$('wlist').addEventListener('change',e=>{const i=e.target.closest('.wn');if(!i||i.tagName!=='INPUT')return;const k=+i.dataset.k,name=i.value.trim().slice(0,28)||`World ${k+1}`;
  if(k===active){state.name=name;commit();flush();}else{const st=slotState(k);if(st){st.name=name;st.savedAt=Date.now();localSet(a=>{a.worlds[k]=st;});push(k,st);}}renderWorlds();});
$('wlist').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('wn'))e.target.blur();e.stopPropagation();});
addEventListener('pagehide',()=>{try{flush();}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{flush();}catch(e){}});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight,false);composer.setSize(innerWidth,innerHeight);farBlur.uniforms.uRes.value.set(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});



