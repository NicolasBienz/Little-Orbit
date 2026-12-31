/* The host builds while his friend looks on (visit.py, case built): load it in page A after world.js. HST(n) does step n and says which it was; '' = there is none. HSTn() = how many. Everybody stands at HSTat() (a direction), so that both see the near shapes. */
(()=>{const W=window,ID='fb';let C0=null;const G=()=>{profile.credits=Math.max(profile.credits||0,3e6);if(state.credits!=null)state.credits=profile.credits;for(const k of['wood','stone','iron','glass','leaf','metal','coal','crystal','gold','copper'])profile.res[k]=Math.max(profile.res[k]||0,5000);};
const wall=(i,j,d,l=0,st='log')=>{state.walls[wk(ID,i,j,d,l)]={lot:ID,i,j,d,l,style:st};},put=(type,gx,gy,rot=0,o={})=>{const r={type,lot:ID,l:0,i:Math.floor(gx),j:Math.floor(gy),gx,gy,rot,...o};if(!ITEM_BY[type])return null;state.items[itemKeyFor(r)]=r;return r;};
const hang=(type,i,j,rot,o={})=>{const r={type,lot:ID,l:0,i,j,rot,...o};if(!ITEM_BY[type])return null;const k=itemKeyFor(r);state.items[k]=r;return k;};
const pull=(o,k)=>{const P=PULL.go(o,k),y=P.why||P.W&&P.W.why||'';PULL.end(P);return y;},pic=()=>Object.keys(state.items).find(k=>state.items[k].lot===ID&&state.items[k].type==='painting');
const at=(x,y)=>{const e=basisAt(C0);return C0.clone().addScaledVector(e[0],x/R).addScaledVector(e[1],y/R).normalize();};
const roofs=()=>{for(const k in state.items)if(state.items[k].lot===ID&&state.items[k].type==='roof')delete state.items[k];};
const S=[
 ['a lot',()=>{const rec={c:C0.toArray(),ex:basisAt(C0)[0].toArray(),w:10,h:10};clearNature(rec);state.lots[ID]=rec;}],
 ['a house with doors, windows, a roof and things in it',()=>{for(let i=2;i<8;i++){wall(i,2,0);wall(i,7,0);}for(let j=2;j<7;j++){wall(2,j,1);wall(8,j,1);wall(5,j,1);}for(let i=2;i<8;i++)for(let j=2;j<7;j++)state.floors[fk(ID,i,j,0)]={lot:ID,i,j,l:0,style:'oak'};
   state.doors[wk(ID,8,4,1,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].gate)};state.doors[wk(ID,5,5,1,0)]={type:Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].gate)};state.windows[wk(ID,6,2,0,0)]={type:Object.keys(WIN_BY)[0]};state.windows[wk(ID,3,7,0,0)]={type:Object.keys(WIN_BY)[1]};
   put('bed',7.17,3.17,0);put('table',3.5,4.5,0);put('chair',3.5,5.5,2);put('mlampf',6.5,5.5,0);hang('painting',4,3,3);const r=roofRect(ID,1,2,2,7,6);state.items[itemKeyFor(r)]=r;}],
 ['a wall pulled out by two',()=>pull(PULL.mk.wall(wk(ID,8,2,1,0)),1)],
 ['the other wall pushed in',()=>pull(PULL.mk.wall(wk(ID,2,2,0,0)),1)],
 ['the lot made bigger',()=>pull(PULL.mk.lot(ID,'px'),2)],
 ['the lot made smaller, the house pushed in',()=>pull(PULL.mk.lot(ID,'nx'),-2)],
 ['a higher ceiling',()=>{const L={...state.lots[ID],fh:{0:1}};state.lots[ID]=L;}],
 ['other walls, another floor, another door, the lamp in another colour',()=>{const ws=Object.keys(WALL_BY).filter(k=>!WALL_BY[k].fence),fs=Object.keys(FLOOR_BY);for(const k in state.walls)if(state.walls[k].lot===ID)state.walls[k]={...state.walls[k],style:ws[5]};for(const k in state.floors)if(state.floors[k].lot===ID)state.floors[k]={...state.floors[k],style:fs[4]};
   for(const k in state.doors)if(k.startsWith(ID))state.doors[k]={...state.doors[k],type:Object.keys(DOOR_BY).filter(q=>!DOOR_BY[q].gate)[2]};for(const k in state.items)if(state.items[k].type==='mlampf'&&state.items[k].lot===ID)state.items[k]={...state.items[k],col:'#ff5a5a',sw:1};}],
 ['the picture hung lower, the table turned',()=>{const k=pic();if(k)state.items[k]={...state.items[k],hy:-.4};const t=Object.keys(state.items).find(k=>state.items[k].lot===ID&&state.items[k].type==='table');if(t)state.items[t]={...state.items[t],rot:1};}],
 ['a raised corner and a pool',()=>{const L=state.lots[ID],h={},w={};for(let i=0;i<2;i++)for(let j=8;j<10;j++)h[i+','+j]=.5;for(let i=4;i<7;i++)for(let j=8;j<10;j++){h[i+','+j]=-1;w[i+','+j]=1;}state.lots[ID]={...L,hs:h,wt:w};}],
 ['a storey above, open to the sky',()=>{roofs();for(const w of Object.values(state.walls))if(w.lot===ID&&!w.l&&w.d<2&&!(w.d===1&&w.i===3)){const n={...w,l:1};state.walls[wk(ID,n.i,n.j,n.d,1)]=n;}autoRoof([ID],0);}],
 ['a windmill and a power line to the lot',()=>{const w=Object.keys(ITEM_BY).filter(k=>enUnits(k)>0).find(k=>/wind/.test(k)),half=state.lots[ID].w*T/2;state.items.fbmill={type:w,p:at(half+15,3).toArray(),f:basisAt(C0)[0].toArray()};rebuild();commit();const p=PLINE.plan({s:'m',a:{k:'i',key:'fbmill'},b:{k:'l',l:ID}});if(!p.rec)return p.why;W._fbL=PLINE.put(p.rec);}],
 ['the line in another style',()=>{const r=state.plines[W._fbL];const q=PLINE.plan({s:'w',a:{k:'i',key:'fbmill'},b:{k:'l',l:ID}},W._fbL);if(!q.rec)return q.why;PLINE.put(q.rec,W._fbL);}],
 ['the line taken away',()=>{delete state.plines[W._fbL];PLINE.redo(W._fbL);}],
 ['a path past the lot',()=>{const e=basisAt(C0),L=[];for(let i=0;i<=24;i++)L.push(at(-8+i*.8,-(state.lots[ID].h*T/2+2.5)));state.paths=[...(state.paths||[]),{m:Object.keys(PATH_BY)[1]||Object.keys(PATH_BY)[0],w:1.6,s:1,p:pathPack(L)}];pathWeeds(state.paths[state.paths.length-1]);pathSync();}],
 ['a lake',()=>{const q=at(0,state.lots[ID].h*T/2+9);state.water={...state.water,lakes:[...(state.water.lakes||[]),[...q.toArray(),3.2]]};}],
 ['a statue twice as big, a car, a tree',()=>{const s=Object.keys(ITEM_BY).find(k=>/^statue|statue$/.test(k));if(s)put(s,state.lots[ID].w-1.5,1.5,0,{sz:2});state.items.fbtree={type:'pine',p:at(-(state.lots[ID].w*T/2+4),2).toArray(),f:basisAt(C0)[0].toArray(),t0:1};}],
 ['a label on the lot',()=>{state.lots[ID]={...state.lots[ID],rs:1,rn:'The Test'};}],
 ['everything taken down',()=>{for(const t of['items','walls','floors'])for(const k in state[t])if(state[t][k].lot===ID)delete state[t][k];for(const t of['doors','windows'])for(const k in state[t])if(k.startsWith(ID))delete state[t][k];delete state.items.fbmill;delete state.items.fbtree;delete state.lots[ID];delete state.paths;pathSync();}],
];
W.HSTn=()=>S.length;W.HSTat=d=>{C0=new V3(...d).normalize();const e=basisAt(C0);return JSON.stringify(C0.clone().addScaledVector(e[1],-13/R).normalize().toArray());};
W.HST=n=>{if(!S[n])return'';try{G();begin();changed();const y=S[n][1]();rebuild();commit();return S[n][0]+(typeof y==='string'&&y?' ('+y+')':'');}catch(e){return S[n][0]+' EXC '+e.stack.slice(0,300);}};
return S.length+' steps';})()
