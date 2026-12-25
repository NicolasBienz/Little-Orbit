/* The walls' list: their sections in the build menu and in the connector's panel, their card pictures, and the three old walls that are gone.
   WALL_SETS (12wa) = the sections. A card's picture is images/wi_<id>.webp, a photograph of the real wall (python3 tools/walls/icons.py PORT [id ...]); without one the card shows the wall's plain colour.
   WL_OLD: Plank wall, Fieldstone and Timber frame were too simple (the user's words): once their successor exists they leave the list, and whatever was built with them is built with it: old saves, blueprints,
   houses the game lays out itself. wlRenew(st) does that for anything with walls and connectors in it; rebuild and makeWall go through it too, so nothing slips past. */
var WL_OLD={plank:'wship',stone:'wfield',tudor:'wtimb'};
function wlNow(id){const n=WL_OLD[id];return n&&typeof WL!=='undefined'&&WL&&WL.by[n]?n:id;}
function wlRenew(st){if(!st||typeof WL==='undefined'||!WL)return st;for(const w of Object.values(st.walls||{}))if(w&&WL_OLD[w.style])w.style=wlNow(w.style);for(const f of Object.values(st.fills||{}))if(f&&WL_OLD[f.wall])f.wall=wlNow(f.wall);return st;}
const wallIcon=def=>{const u=ASSET.uri('wi_'+def.id);return u?`background-image:url(${u})`:`background:${def.col}`;};
/* the walls you can choose now, a section at a time: [id, name, walls] */
const wallSetOf=x=>x.set||(x.id==='log'?'wood':'old');
function wallSets(){const L=WALLS.filter(x=>!x.fence&&!isFence({style:x.id})&&avail(x)&&wlNow(x.id)===x.id);return WALL_SETS.map(([id,n])=>[id,n,L.filter(x=>wallSetOf(x)===id)]).filter(q=>q[2].length);}
function wallCards(B){const S=wallSets(),c=S.find(q=>'w:'+q[0]===B.fs)||(S.length===1?S[0]:null);
  if(!c){B.fs=null;return S.map(([id,n,L])=>{const on=L.find(x=>x.id===wallStyle),x=on||L.find(x=>x.wl)||L[0];return{key:'wset:'+id,act:'wset:'+id,name:n,price:`${L.length} ${L.length===1?'style':'styles'}`,icon:iconUrl(x.icon),css:x.icon,fset:'w:'+id,on:!!on};});}
  B.path='Walls › '+c[1];return c[2].map(s=>{const wood=s.id==='log'&&!CREATIVE;return{key:'wall:'+s.id,act:'wall:'+s.id,name:s.name,price:wood?LOG_WOOD+' wood each':'Free',sub:wood?`you have ${matHave('wood')}`:'',icon:iconUrl(s.icon),css:s.icon,on:wallStyle===s.id};});}
/* which faces of a piece look into a closed room: [face 1, face -1] */
var _wiV=new THREE.Vector3();
function wallIns(rec,q){const F=LF.get(rec.lot);if(!F)return[false,false];const m=wallP(rec,.5);_wiV.set(0,0,1).applyQuaternion(q);const a=_wiV.dot(F.ex)*.14/T,b=_wiV.dot(F.ez)*.14/T;return[1,-1].map(s=>inRoom(rec.lot,rec.l||0,m[0]+a*s,m[1]+b*s));}
/* the Log cabin wall gets a real picture as well */if(ASSET.has('img/wi_log'))Object.defineProperty(WALL_BY.log,'icon',{configurable:true,enumerable:true,get:()=>`background-image:url(${ASSET.uri('wi_log')})`,set(){}});
