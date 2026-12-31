/* The poses for poses.py: POSE[name] = {set() before, go() starts it, t seconds of the pictures, o how it's looked at (mirror.js), each(t) every frame, end()}. After mirror.js, on the lot of tools/items/lot.js.
   What he does here he does the way a player does it: keys, clicks, things put on the lot and used. */
(()=>{/* files that come over the line can't come while a pose is made */try{PHN.load().catch(()=>{});for(const k in OGD)for(const n of OGD[k].m||[])ogGet(n);}catch(e){}const P=window.POSE={},E=window.ECHO,dn=window.DOWN,up=window.UP,V=THREE.Vector3;
const quiet=()=>{for(const k of[...keys])up(k);};
/* he stands on the lot, everything of before is over */
const at=window.POSAT=(x=2,y=5,look=[2,30,1])=>{quiet();E.st=null;E.o.side=2;try{if(!$('inv').hidden)closeInv();}catch(e){}try{if(!$('menuWrap').hidden)closeMenu();}catch(e){}try{if(fp.hs)hsStop();}catch(e){}if(CAR.on)carDrop();if(fp.board)boardOff();if(fp.sit)sofaStand();Object.assign(fp,{sit:null,swim:0,vy:0,lp:null,dash:null,wr:null,kick:null,emote:null,tp:true});
  VIT.use=null;NEED.trip=null;AXE.chop=PICK.mine=null;SWT.C=null;WPN.A=null;WGUN.up=WGUN.hold=WGUN.q=false;USH.T=0;LIA.S.id=null;LIA.S.k=0;profile.jet=0;TPME(L_(x,y).normalize(),{at:L_(...look)});fp.pitch=-.12;E.side();RUNQ(.8);};
/* n frames without pictures */const run=window.POSGO=s=>{const r=renderer.render;renderer.render=()=>{};try{RUNQ(s,1/40);}finally{renderer.render=r;}};
const hold=window.HOLD=(k,n=5)=>{if(k)profile.res[k]=Math.max(profile.res[k]||0,n);if(!profile.hot)profile.hot=Array(6).fill(null);profile.hot[0]=k||null;profile.hotSel=0;hotSig='';renderHot();run(.6);return heldItem();};
const ev=(on,b=0)=>{const c=canvas.getBoundingClientRect(),o={button:b,buttons:on?b?2:1:0,clientX:c.width/2,clientY:c.height/2,bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse'};canvas.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',o));canvas.dispatchEvent(new MouseEvent(on?'mousedown':'mouseup',o));if(!on&&!b)canvas.dispatchEvent(new MouseEvent('click',o));};
/* clicks at these seconds */const clicks=(...L)=>{const T=L.map(t=>[t,0]);return t=>{for(const q of T){if(q[1]===0&&t>=q[0]){q[1]=1;ev(1);}else if(q[1]===1&&t>=q[0]+.07){q[1]=2;ev(0);}}};};
const clear=()=>{for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];state.walls={};state.floors={};DONE();};
/* a thing on the lot; he 1.2 m before it */
const thing=(type,o={},x=5.5,y=5.5)=>{clear();const k=PUT(type,x,y,o.rot||0,o);DONE();for(let i=0;i<4;i++)finRun(1e9);run(.6);return k;};
window.POSRUN=n=>{const c=P[n];if(!c)return'no such pose '+n;const er=[];let f;E.sz=[];try{(c.set||at)();f=E.film(c.go||null,c.t||[.2],{...c.o,each:c.each});}catch(e){er.push(String(e.stack).slice(0,700));}try{c.end&&c.end();quiet();ev(0);ev(0,2);}catch(e){er.push('end '+e.message);}
  const s=[...E.sz].sort((a,b)=>a-b);return JSON.stringify({n,er,d:f?E.diff(f):[],b:[s[s.length>>1],s[s.length-1]],row:c.say?E.last:'',me:f?f.me.map(c=>c&&c.toDataURL('image/jpeg',.88)):[],it:f?f.it.map(c=>c&&c.toDataURL('image/jpeg',.88)):[]});};
/* ---- on foot ---- */
P.stand={t:[.2]};P.walk={go:()=>dn('KeyW'),t:[.5,.7]};P.run={go:()=>{dn('ShiftLeft');dn('KeyW');},t:[.6,.75]};P.back={go:()=>dn('KeyS'),t:[.6]};
P.jump={go:()=>dn('Space'),t:[.1,.3,.5]};P.double={go:()=>{dn('Space');},each:t=>{if(t>.12&&t<.17)up('Space');if(t>.25&&t<.3)dn('Space');},t:[.35,.5,.65,.8]};
P.crouch={go:()=>dn('KeyC'),t:[.5]};P.crawl={go:()=>{dn('KeyC');dn('KeyW');},t:[.7,.9]};P.slide={go:()=>{dn('ShiftLeft');dn('KeyW');},each:t=>{if(t>.6&&t<.65)dn('KeyC');},t:[.8,1,1.2]};
P.dash={go:()=>{dn('KeyW');},each:t=>{if(t>.4&&t<.45)dn('AltLeft');},t:[.5,.6,.75]};P.look={go:()=>{fp.pitch=.8;},t:[.4]};P.emote={go:()=>emoteGo(),t:[.3,.8,1.4,2.2]};P.trip={go:()=>needTrip(),t:[.3,.8,1.6]};
for(const id of['stretch','yawn','shiver','nails','hold'])P['idle_'+id]={go:()=>{const S=LIA.S;S.id=id;S.t=0;S.dur=4;S.out=0;S.k=.01;},t:[1.2],each:()=>{if(LIA.S.id&&LIA.S.id!==id)LIA.S.id=id;}};
P.zen={go:()=>openMenu&&openMenu(),t:[1,2.5],end:()=>closeMenu()};P.phoneless={go:()=>useHand(null,avatar.localToWorld(new V(-.2,.95,.6)),1.2),t:[.5]};
/* ---- tools and weapons ---- */
const strike=(k,t=[.05,.25,.45,.7],each=[0],o)=>{P[k]={set:()=>{at();const h=hold(k);if(h!==k)throw new Error('holds '+h);},go:()=>{P[k].f=clicks(...each);},each:s=>P[k].f(s),t,o,end:()=>hold(null)};};
for(const k of['axe','pickaxe','hammer','hoe','spear'])strike(k);
strike('ksword',[.1,.3,.55,.8,1.1],[0,.35,.75]);strike('gloves',[.1,.3,.6],[0,.35]);strike('nunchucks',[.15,.5],[0,.3]);strike('shround',[.1,.4],[0]);strike('daggers',[.1,.4],[0,.3]);strike('whip',[.15,.35],[0]);strike('kunai',[.1,.3],[0]);strike('scanner',[.2,.5],[0]);strike('taser',[.2],[0]);
P.bhammer={set:()=>{at();hold('bhammer');},go:()=>ev(1),t:[.4,1.4,1.75],each:t=>{if(t>1.5&&t<1.54)ev(0);},end:()=>hold(null)};P.chainsaw={set:()=>{at();hold('chainsaw');},go:()=>ev(1),t:[.3,.8,1.4],end:()=>{ev(0);run(.3);hold(null);}};
P.drill={set:()=>{at();hold('drill');},go:()=>ev(1),t:[.2,.6,1],end:()=>{ev(0);run(.3);hold(null);}};
P.fingergun={set:()=>{at();hold(null);},go:()=>{wgHold();},t:[.3,.5,.8],each:t=>{if(t>.6)WGUN.hold=false;},end:()=>wgAway()};
for(const k of['cowboy','broom','gc_pump','lmgbelt','rktube'])P[k]={set:()=>{at();hold(k);},go:()=>ev(1),t:[.1,.4],each:t=>{if(t>.15)ev(0);},end:()=>hold(null),say:1};
P.reload={set:()=>{at();hold('cowboy');ev(1);run(.1);ev(0);run(.6);},go:()=>{dn('KeyR');},t:[.4,.9],end:()=>hold(null)};
/* ---- in his hands ---- */
for(const k of['f_burger','potion','f_ramen','ffish','stone'])P['hold_'+k]={set:()=>{at();hold(k);},t:[.2],end:()=>hold(null)};
P.eat={set:()=>{at();profile.needs&&(profile.needs.food=20);hold('f_burger');},go:()=>useItem('f_burger'),t:[.4,1,1.8,2.6],end:()=>hold(null)};P.potion={set:()=>{at();hold('potion');profile.hp=20;},go:()=>useItem('potion'),t:[.3,.6,1],end:()=>hold(null)};P.bandage={set:()=>{at();hold('bandage');profile.hp=20;},go:()=>useItem('bandage'),t:[.6,2,4],end:()=>hold(null)};
P.bag={go:()=>openInv(),t:[.3,.7,1.5],end:()=>{closeInv();run(1);},o:{dist:3.6}};
let pk=null;P.phone={set:()=>{at();pk=thing('phone',{},2,7);run(2);},go:()=>{const k=pk,o=objs.items.get(k),C=phoneOf(o);if(!C)throw new Error('no phone');phuTake({key:k,o,C,rec:state.items[k],side:1,d:.9});},t:[.5,1.6,2.5],end:()=>{phuBack();run(1.5);clear();}};
/* ---- sitting, lying, washing ---- */
const seat=(n,type,o={},view={},k=0)=>{P['sit_'+n]={set:()=>{at();const key=thing(type,o),ob=objs.items.get(key),rec=state.items[key],S=stySeat(rec)||(type==='chair'&&{h:.52,at:[[0,.02,0]]});if(!S)throw new Error('no seat '+type);const sz=rec.sz||1,[x,z,t=0]=S.at[Math.min(k,S.at.length-1)];
  sofaSit({key,k,x:x*sz+Math.sin(t)*.02,y:Math.max(0,S.h*sz-(S.soft?.47:.40)),zo:z*sz+Math.cos(t)*.02-.13,a:t,o:ob,st:{...S,sh:S.sh??S.h*sz}},1);run(1.2);},t:[.2],o:view,end:()=>{at();clear();}};};
seat('chair','chair');seat('sofa','sofa');seat('club','nchair');seat('bench','bench');seat('bar','htbar');seat('table','bgtable');seat('booth','rqbooth');
const scene_=(n,type,k,t,o={},view={})=>{P[n]={set:()=>{at();const key=thing(type,o),ob=objs.items.get(key),q=ob.localToWorld(new V(0,0,1.3));TPME(q.clone().normalize(),{at:ob.position.clone()});fp.tp=true;E.side();hsStart(k,k==='sink'||k==='shower'?'use':'in',ob,key);},t,o:view,end:()=>{at();clear();}};};
scene_('bath','bathtub','bath',[1,3,6,9]);scene_('toilet','toilet','wc',[1,3,6]);scene_('bed','bed','bed',[1,2.5,5,8],{},{dist:3.6});scene_('shower','shower','shower',[1,3]);scene_('sink','sink','sink',[1,2.5]);
/* ---- riding ---- */
P.board={set:()=>{at();clear();const k='board1';state.items[k]={type:'hoverboard',p:L_(3,6).normalize().toArray(),f:[0,0,1]};DONE();run(.4);boardOn(k);run(.6);E.side();},go:()=>dn('KeyW'),t:[.2,.9,1.3],each:t=>{if(t>.6)dn('KeyA');},end:()=>{quiet();boardOff();delete state.items.board1;DONE();},say:1};
P.jetpack={set:()=>{at();profile.res.jetpack=1;profile.jet=1;E.look();run(.3);},go:()=>{dn('Space');fp.vy=5;fp.jy=.01;},t:[.2,.8,1.4],each:t=>{if(t>.5)dn('KeyW');},end:()=>{quiet();run(2);profile.jet=0;}};
P.jetstand={set:()=>{at();profile.res.jetpack=1;profile.jet=1;E.look();run(.3);},t:[.2],o:{ang:2.4},end:()=>{profile.jet=0;}};
P.car={set:()=>{at();clear();const k='car_t',p=L_(4,6).normalize();state.items[k]={type:'beetle',p:p.toArray(),f:basisAt(p)[0].toArray()};DONE();for(let i=0;i<4;i++)finRun(1e9);run(.5);carEnter(k);run(6);E.o.side=5;E.side();},go:()=>dn('KeyW'),each:t=>{if(t>.5)dn('KeyA');},t:[.2,1.2],o:{dist:3,ang:.9,up:1.6},end:()=>{quiet();carDrop();delete state.items.car_t;DONE();},say:1};
for(const[n,t]of[['piano','piano'],['guitar','guitar'],['drums','drums']])P[n]={set:()=>{at();const key=thing(t),ob=objs.items.get(key),q=ob.localToWorld(new V(0,0,1.6));TPME(q.clone().normalize(),{at:ob.position.clone()});fp.tp=true;E.side();if(!MPL.start(ob,key))throw new Error('does not play');run(1.5);},go:()=>{for(const k of['KeyA','KeyD'])dn(k);},t:[.3,.6],end:()=>{quiet();try{MPL.leave&&MPL.leave();}catch(e){}at();clear();},say:1};
/* ---- along a wall ---- */
P.wallride={set:()=>{at(1.6,1,[1.6,30,1]);clear();for(let j=0;j<9;j++)for(const l of[0,1]){const w={lot:'tst',i:1,j,d:1,l,style:'log'};state.walls[segKey(w)]=w;}DONE();run(.4);TPME(L_(1.35,.6).normalize(),{at:L_(1.0,30,1.6)});fp.tp=true;E.o.side=3;E.side();run(.2);},go:()=>{dn('ShiftLeft');dn('KeyW');},each:t=>{if(t>.35&&t<.4)dn('Space');},t:[.6,.8,1],end:()=>{quiet();at();clear();},o:{ang:1.9},say:1};
P.push={set:()=>{at();E.st={wall:1};run(.3);},t:[.3]};
P.grapple={set:()=>{at(3,8,[3,1,2.6]);clear();for(let i=0;i<8;i++)for(const l of[0,1]){const w={lot:'tst',i,j:1,d:0,l,style:'log'};state.walls[segKey(w)]=w;}DONE();HOLD('grapple');run(.6);fp.pitch=.34;fp.tp=true;E.side();run(.2);},go:()=>toolClick(),t:[.16,.3,.5,.75,1],end:()=>{GRP.m=null;HOLD(null);at();clear();},o:{ang:2.2,dist:4.2},say:1};
P.dash2={...P.dash,t:[.48,.53,.6,.7,.8],o:{ang:1.5,dist:4.4,up:1.6}};P.slide2={...P.slide,o:{ang:1.5,dist:3.6}};
/* ---- in the water ---- a lake is dug for it 20 m from the lot; w: what he wears for it (13m8) */
const sea=w=>{at();clear();const c=L_(2,26).normalize();state.water.lakes=[[c.x,c.y,c.z,8]];state.water.v=(state.water.v||0)+1;rebuild();commit();profile.dive={};for(const k of w||[]){profile.res[k]=1;profile.dive[OGD[k].sl]=k;}OG.ver++;TPME(c,{at:L_(2,40)});fp.tp=true;fp.pitch=0;try{oxFull();}catch(e){}run(1.2);E.look();E.side();run(.3);},
 dry=()=>{quiet();hold(null);profile.dive={};OG.ver++;state.water.lakes=[];state.water.v++;rebuild();commit();at();E.look();};
P.swim={set:()=>sea(),go:()=>{},each:t=>{if(t>.5)dn('KeyW');},t:[.3,1.2,1.9],end:dry,o:{ang:1.2,up:.7,at:.5}};
P.dive={set:()=>{sea();fp.pitch=-.8;},go:()=>dn('KeyW'),each:t=>{if(t>1.6)fp.pitch=0;if(t>3){up('KeyW');}},t:[.5,1.2,2.4,3.8],end:dry,o:{ang:1.2,up:.7,at:.5}};
P.divegear={set:()=>{sea(['dvflippers','dvsuit','dvtank2','dvmask','dvweights','dvvest']);fp.pitch=-.8;},go:()=>dn('KeyW'),each:t=>{if(t>1.6)fp.pitch=0;},t:[.5,1.6,2.8],end:dry,o:{ang:1.2,up:.7,at:.5}};
P.scooter={set:()=>{sea(['dvflippers','dvbrass']);hold('dvscooter');fp.pitch=-.6;run(.4);},go:()=>{dn('KeyW');ev(1);},each:t=>{if(t>1.2)fp.pitch=0;},t:[.6,1.8],end:()=>{ev(0);dry();},o:{ang:1.2,up:.7,at:.5}};
P.splash={set:()=>{sea();const c=L_(2,26).normalize();fp.y=3.2;fp.vy=0;fp.jy=.01;},t:[.3,.62,.9],end:dry,o:{ang:1.2,up:.9,at:.6}};
/* ---- looks ---- c: his body, w: what he wears (garment, which of its styles), t: a tool in a style */
const LK_=[[{lskin:'#e2a878',lshoe:'#2f6fd0',leye:'black',bag:'bindle'},{hat:['fedora',1],coat:['trench',1],bottom:['suitpants',1],shoes:['smart',1],neck:['tie',2]},['axe','viking']],
 [{lskin:'#7a4630',lshoe:'#a3000f',leye:'white',pupil:'pie',pupCol:'#2a6fbf',bag:'carpet'},{full:['dress',2],hat:['sunhat',2],shoes:['sandals',1],wrist:['bracelet',1]},['pickaxe','antler']],
 [{lskin:'#28272b',lshoe:'#e0a020',leye:'black',bag:'duffel'},{full:['dungarees',1],top:['tee',2],hat:['flatcap',3],gloves:['workgloves',1],shoes:['boots',2],face:['moustache',1]},['hammer','war']],
 [{lskin:'#b7d36a',lshoe:'#5a2f8a',leye:'white',pupil:'dot',bag:'satchel'},{coat:['puffer',3],bottom:['jeans',2],hat:['beanie',4],neck:['scarf',2],gloves:['mittens',2],shoes:['snowboots',1]},['spear','trident']],
 [{lskin:'#c9c6cf',lshoe:'#111111',leye:'black',bag:'doctor'},{full:['evening',1],hat:['silkhat',0],face:['monocle',1],back:['cape',2]},['ksword','crystal']],
 [{lskin:'#28272b',lshoe:'#a3000f',leye:'black',bag:'ruck'},{full:['swim',2],face:['shades',2],shoes:['flipflops',1],back:['wings',1]},['hoe','claw']]];
LK_.forEach(([c,w,t],i)=>{let k0,l0;P['look'+i]={set:()=>{at();if(Object.keys(profile.dive||{}).length){profile.dive={};OG.ver++;}k0={...TOON.cfg};l0=profile.toolLook;const W={};for(const s in w){const G=CLO.L[w[s][0]],q=G.styles[Math.min(w[s][1],G.styles.length-1)];W[s]=[G.id,q.id];}Object.assign(TOON.cfg,c,{wear:CLO.clean(W)});profile.toolLook={...(l0||{}),[t[0]]:t[1]};TOON.av.root.removeFromParent();TOON.av=null;run(.1);TOON.av.wear=TOON.cfg.wear;HOLD(t[0]);E.look();run(.6);},t:[.3],o:{ang:.5,dist:2.7},end:()=>{HOLD(null);profile.toolLook=l0;for(const k in TOON.cfg)delete TOON.cfg[k];Object.assign(TOON.cfg,k0);TOON.av.root.removeFromParent();TOON.av=null;run(.2);E.look();}};
 P['look'+i+'b']={...P['look'+i],o:{ang:2.5,dist:2.7}};P['bag'+i]={...P['look'+i],go:()=>openInv(),t:[.8,1.6],o:{dist:3.6,ang:.6},end:()=>{closeInv();run(1);P['look'+i].end();}};});
/* ---- parties' ---- */
for(let i=0;i<3;i++)P['dance'+i]={go:()=>{E.st=()=>({mv:PTY.dancePose(performance.now()/500%48+i*8),held:null});},t:[.6]};P.clap={go:()=>{E.st=()=>({mv:PTY.clapPose(performance.now()/1e3),held:null});},t:[.6]};
return Object.keys(P).join(' ');})()
