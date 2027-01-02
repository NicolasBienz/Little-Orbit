/* ---------- the house menu: every type of the thing that was clicked, with all its styles (13zy-bmenu-3kin) ----------
   (the user's wish of 2 Jan 2027.) A click on a thing in the drawn house takes it in hand as before, and the cards show what there is of it: for each type a line (name, price, how many in storage) and under it a card for every style.
   Chips over the cards: All, and each type alone. BMN.at = {k:'kin', to, cat, room, sub}: to = what was clicked ('i:bed', 'r:house:windows'), sub = one type.
   KIN: things of the same kind that are items of their own ('i:tvset' → the wall television too); what isn't in it is its only type. ROOMS: rooms that are one kind of thing (windows, mirrors, pillars ...); a real room (Kitchen) shows its things as ever.
   A card of a style: act 'item:bed' as any, with e.sty = the style's id; BMN.pick keeps that style for the thing (styKeep, 12w8b) and takes it in hand, looking as on its picture. Only when the house is the chosen menu. Test: tools/build/kin.js. */
{
const KIN=['mlampf mlampt mlampa','clight cspot ledceil','tvset tvwall','jukebox recplayer radio musbox','chair barstool bench','sofa2 sofa','kcounter kcounter1','bathtub','wardrobe stdrawer','nightstand stdrawer','cupboard stcab','bench chair','pine gtree pltree','gtree pine pltree','flowers pldrift plrose plgrass plring','campfire fireplace','chicken coop turkey cow bull','coop chicken','table pabuffet','microwave coffeemaker','stove hood','bathmat rug'].map(s=>s.split(' ')),
 ROOMS=new Set('windows stairs pillars chimneys mirrors paintings houseplants gardenplants fountains lights storage cars rockets road party sports'.split(' '));
const all=()=>{const m=new Map();for(const[c]of BCATS)for(const r of BMN.rooms(c))for(const e of r.list)if(!m.has(e.x.id))m.set(e.x.id,e);return m;};
/* the types, as entries of the rooms */
const types=A=>{const[k,a,b]=A.to.split(':'),M=all();if(k==='r'){const r=BMN.rooms(a).find(q=>q.id===b);return r?r.list:[];}
  return(KIN.find(l=>l[0]===a)||KIN.find(l=>l.includes(a))||[a]).filter((v,i,l)=>l.indexOf(v)===i).sort((p,q)=>(q===a)-(p===a)).map(id=>M.get(id)).filter(Boolean);};
const held=e=>e.kind==='item'?tool==='item'&&itemType===e.x.id:e.kind==='win'?tool==='window'&&windowType===e.x.id:tool==='door'&&doorType===e.x.id;
const cardsOf=e=>{const x=e.x,E=entryOf(e),n=stored(x.id),head={n:x.name,t:[E.price,n?`${n} in storage`:''].filter(Boolean).join(' · ')};if(!x.sty||x.sty.styles.length<2)return[{...E,sub:E.sub}];
  const L=styLast(x),on=held(e);return x.sty.styles.map((s,i)=>{const cur=s.id===L.s,ok=styOpen(s),rec=cur?styNew(x):{type:x.id,lk:{s:s.id}};return{...E,key:E.act+'~'+s.id,sty:s.id,name:s.name||x.name,price:ok?E.price:'',sub:ok?'':styWhy(s).replace(/^./,c=>c.toUpperCase()),lock:!ok,look:JSON.stringify(rec.lk||0),model:()=>x.make(rec),on:on&&cur,head:i?null:head};});};
const v0=BMN.view;BMN.view=()=>{const A=BMN.at;if(A.k!=='kin')return v0();const T=types(A),one=T.find(e=>e.x.id===A.sub),[k,a]=A.to.split(':');
  const title=k==='r'?BMN.rooms(a).find(r=>r.id===A.room)?.name||'':T[0]?.x.name||'',chips=T.length>1?[{go:{...A,sub:null},name:'All',on:!one},...T.map(e=>({go:{...A,sub:e.x.id},name:e.x.name,on:e===one}))]:[];
  const cards=(one?[one]:T).flatMap(cardsOf);/* plain things after one with styles: a line of their own, or they'd look like its styles */cards.forEach((c,i)=>{if(!c.sty&&i&&cards[i-1].sty)c.head={n:T.length>1?'More':'',t:''};});return{title,chips,cards,opts:'',em:cards.length?'':'Nothing here yet'};};
const g0=BMN.go;BMN.go=(at,quiet)=>{if(at.k==='kin'){BELT.cat=at.cat;BELT.room=at.room;BELT.sub=null;BELT.view='cat';BELT.home=null;}g0(at,quiet);};
const t0=BMN.to;BMN.to=to=>{const[k,a,b]=to.split(':');if(BMN.kind()!=='house'||!BMN.open(to))return t0(to);
  if(k==='r'&&ROOMS.has(b)&&BMN.rooms(a).find(r=>r.id===b)?.list.some(e=>e.x.sty)){if(tool!=='look'&&tool!=='pick')setTool('look');BMN.go({k:'kin',to,cat:a,room:b,sub:null});return;}
  if(k==='i'){const r=BMN.roomOf(a),e=r&&all().get(a);if(e){const was=held(e),A=BMN.at;/* clicked again: out of his hand, the list stays */BMN.go({k:'kin',to,cat:r.cat,room:r.room,sub:null},1);if(!(was&&!(A.k==='kin'&&A.to===to)))BMN.pick(entryOf(e));return;}}
  return t0(to);};
const p0=BMN.pick;BMN.pick=e=>{if(!e.sty)return p0(e);const m=/^(item|win):(.+)/.exec(e.act),x=m[1]==='item'?ITEM_BY[m[2]]:WIN_BY[m[2]],s=x.sty.by[e.sty];if(!styOpen(s)){toast(styWhy(s).replace(/^./,c=>c.toUpperCase()));return;}
  const h=m[1]==='item'?tool==='item'&&itemType===x.id:tool==='window'&&windowType===x.id;if(h&&e.on){setTool('look');return;}STY.take=null;if(styLast(x).s!==e.sty)styKeep(x,styLook(x,{type:x.id,lk:{s:e.sty}}));
  if(h){hoverKey='~';updateHover();cue('tap');renderTray();}else p0({...e,sty:null,on:false});};
}
