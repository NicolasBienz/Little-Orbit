/* ---------- roofs, as in The Sims 4 ----------
   The Roof tool (it replaced the ceiling tiles): pick a shape on the belt, then drag over the lot, or just click a building and it fits the whole of it.
   A roof is a thing on the lot (state.items, type 'roof'), so saving, undo, copying and moving work as for the rest: it stands on the storey you're on
   (`l`: one above the walls it covers; you can go one storey higher than you can build, for this), middle gx/gy, rw × rd tiles in its own frame (ridge
   along z), rot quarter turns, and its looks: shape (ROOFS), ht height (m), cv −1 hollow (pagoda) … 0 straight … 1 round, ov overhang (m), mat (ROOF_MATS), color.
   Click one for its panel (roofPop). Gable ends take the look of the walls below. No floor, no ceiling: underneath you see its boards and rafters (the user's rule). You can walk on them (roofTops); what is solid: 13zx-roofs3 */
var ROOFS=[{id:'gable',name:'Gable',k:.85},{id:'hip',name:'Hip',ring:1,k:.8},{id:'shed',name:'Lean-to',ridge:1,k:.45},{id:'saltbox',name:'Saltbox',ridge:.32,k:.95},{id:'gambrel',name:'Barn',k:1.15,pts:[[0,0],[.36,.68],[1,1]]},
 {id:'mansard',name:'Mansard',ring:1,k:1.05,pts:[[0,0],[.26,.76],[1,1]]},{id:'pagoda',name:'Pagoda',ring:1,k:1.1,cv:-.85,ov:.75},{id:'barrel',name:'Barrel',k:1,cv:1,ov:.2},{id:'dome',name:'Dome',ring:2,k:1.05,cv:1,ov:.05},
 {id:'cone',name:'Turret',ring:2,k:2.1,ov:.2},{id:'witch',name:'Witch\'s hat',ring:2,k:2.7,cv:-.7,ov:.45},{id:'flat',name:'Flat',flat:1,k:.25,ov:.15}],
 ROOF_BY=Object.fromEntries(ROOFS.map(r=>[r.id,r])),ROOF={shape:'gable',mat:'clay',color:null},
 ROOF_COLORS=[0xc4603a,0x8f3b32,0x5d6b7b,0x3a4552,0x8a6240,0xd0a859,0x3f8a80,0x5b8a4a,0x7a4f8f,0xe9e2d2,0x2b2833,0xd94f6a],
 ROOF_MATS=[{id:'clay',name:'Clay tiles',c:0xc4603a},{id:'scale',name:'Round tiles',c:0x3f8a80},{id:'slate',name:'Slate',c:0x5d6b7b},{id:'shake',name:'Wood shingles',c:0x8a6240},{id:'thatch',name:'Thatch',c:0xd0a859},{id:'seam',name:'Metal',c:0x5d6b7b},{id:'log',name:'Planks',c:0x8a6240},{id:'glass',name:'Glass',c:0xe9e2d2},{id:'neon',name:'Neon panels',c:0x2b2833}],
 ROOF_MBY=Object.fromEntries(ROOF_MATS.map(r=>[r.id,r]));
var roofMat;
/* its measures, defaults filled in: W across the ridge, D along it (metres) */
function roofDims(r){const s=ROOF_BY[r.shape]||ROOFS[0],W=(r.rw||2)*T,D=(r.rd||3)*T,ht=r.ht??Math.max(.25,Math.min(6,Math.round(s.k*(s.ring?Math.min(W,D):W)/2*20)/20));return{s,W,D,ht:s.ridge===1&&r.ht==null?s.k*W:s.flat&&r.ht==null?s.k:ht,cv:r.cv??s.cv??0,ov:r.ov??s.ov??.35};}
/* how it climbs from the eave (s 0) to the ridge (s 1): [s, height 0..1] */
function roofLerp(P,s){for(let i=1;i<P.length;i++)if(s<=P[i][0]){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(s-a[0])/Math.max(1e-6,b[0]-a[0]);}return P[P.length-1][1];}
function roofProf(d){const B=d.s.pts||[[0,0],[1,1]],k=Math.abs(d.cv);if(k<.03)return B;const N=14,o=[];for(let i=0;i<=N;i++){const t=i/N,s=d.cv>0?1-Math.cos(t*Math.PI/2):Math.sin(t*Math.PI/2),b=roofLerp(B,s),c=d.cv>0?Math.sqrt(Math.max(0,1-(1-s)*(1-s))):1-Math.sqrt(Math.max(0,1-s*s));o.push([s,b+(c-b)*k]);}return o;}
/* the top of the sheet over (x, z) in its own frame, above the storey's floor; null beside it */
function roofAt(r,x,z){const d=roofDims(r),{s,W,D,ht,ov}=d;if(Math.abs(x)>W/2+ov||Math.abs(z)>D/2+ov)return null;const P=roofProf(d),h=q=>q<=0?0:ht*roofLerp(P,Math.min(1,q));
  if(s.flat)return .14;if(s.ring===2){const q=Math.hypot(x/(W/2),z/(D/2));return q>1?.12:h(1-q)+.1;}if(s.ring){const m=Math.min(W,D)/2;return h(Math.min(W/2-Math.abs(x),D/2-Math.abs(z))/m)+.1;}
  const xr=W*((s.ridge??.5)-.5);return h(x<=xr?(x+W/2)/Math.max(.01,xr+W/2):(W/2-x)/Math.max(.01,W/2-xr))+.1;}
/* wall and ceiling pictures cover one tile; over a whole gable they have to repeat */
var _rfW=new Map();function roofRep(m){let o=_rfW.get(m);if(!o){o=m.clone();if(m.map){o.map=m.map.clone();o.map.wrapS=o.map.wrapT=THREE.RepeatWrapping;o.map.needsUpdate=true;}_rfW.set(m,o);}return o;}
/* the model */
var roofModel;
/* the walls it stands on decide what its gable ends look like */
/* rec.wl: the wall the player chose for it; none = like the house */
function roofWallId(rec){let w=rec&&rec.wl;if(w){if(typeof WL_OLD!=='undefined'&&WL_OLD[w])w=WL_OLD[w];if(WMATS[w]&&WALL_BY[w]&&!WALL_BY[w].fence)return w;}if(!rec||!rec.lot||!rec.l)return'log';const c=footRect(rec),n={};for(const w of Object.values(state.walls))if(w.lot===rec.lot&&(w.l||0)===rec.l-1&&w.i>=c.x0-.1&&w.i<=c.x1+.1&&w.j>=c.y0-.1&&w.j<=c.y1+.1)n[w.style]=(n[w.style]||0)+1;
  const k=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];return k&&WMATS[k[0]]?k[0]:'log';}
function roofWallOf(rec){return WMATS[roofWallId(rec)].body;}
{const def={id:'roof',name:'Roof',cat:'roof',th:'earth',price:0,over:1,roof:1,colors:ROOF_COLORS,make:rec=>roofModel(rec&&rec.shape?rec:{shape:ROOF.shape,mat:ROOF.mat,color:ROOF.color??undefined},rec&&rec.lot&&(rec.l||rec.wl)&&state?roofWallOf(rec):null)};ITEMS.push(def);ITEM_BY.roof=def;HULL_NO.add?.('roof');}
const roofLook=r=>Object.fromEntries(['rw','rd','shape','ht','cv','ov','mat','color','wl'].filter(k=>r[k]!=null).map(k=>[k,r[k]]));
/* ---- where it goes ---- */
function roofFoot(rec,c,r){const odd=Math.round(r)&1,w=(odd?rec.rd:rec.rw)||1,h=(odd?rec.rw:rec.rd)||1;return{x0:c[0]-w/2,x1:c[0]+w/2,y0:c[1]-h/2,y1:c[1]+h/2,w:w*3,h:h*3,dx:0,dy:0};}
{const f0=footRect;footRect=function(rec,c,r){return rec.type==='roof'?roofFoot(rec,c||itemC(rec),r??(rec.rot||0)):f0(rec,c,r);};
 const l0=lotFits;lotFits=function(F,rec,k,o){if(rec.type!=='roof')return l0(F,rec,k,o);const f=footRect(rec),e=1e-4;return f.x0<-e||f.y0<-e||f.x1>F.w+e||f.y1>F.h+e?{ok:false,why:'edge',f}:{ok:true,why:'',f};};
 const s0=snapOrigin;snapOrigin=function(rec,gi,gj,r,F){if(rec.type!=='roof')return s0(rec,gi,gj,r,F);const f=roofFoot(rec,[0,0],r),w=f.w/3,h=f.h/3;return[cl(Math.round(gi-w/2),0,Math.max(0,F.w-w))+w/2,cl(Math.round(gj-h/2),0,Math.max(0,F.h-h))+h/2];};
 const k0=itemKeyFor;itemKeyFor=function(rec){return rec.type==='roof'?fk(rec.lot,rec.i,rec.j,rec.l)+'|r'+Math.round(rec.gx*2)+','+Math.round(rec.gy*2)+(rec.uid||''):k0(rec);};}
/* tiles a..c × b..d of a lot as a roof of the shape in hand: its ridge along the longer side */
function roofRect(lot,l,a,b,c,d){const w=c-a+1,h=d-b+1,F=LF.get(lot),gx=a+w/2,gy=b+h/2,rec={type:'roof',lot,l,gx,gy,rot:w>=h?1:0,rw:Math.min(w,h),rd:Math.max(w,h),shape:ROOF.shape,mat:ROOF.mat};if(ROOF.color!=null)rec.color=ROOF.color;[rec.i,rec.j]=tileOf(F,[gx,gy]);const D=roofDims(rec);rec.ht=D.ht;rec.cv=D.cv;rec.ov=D.ov;return rec;}
/* the building under tile (i, j): the box round every room joined to it, one storey down; or this storey's floor; or just the tile */
function roofAuto(lot,l,i,j){const F=LF.get(lot);let S=new Set();if(l>0)for(const c of roomTris(lot,l-1)){const q=c.split(',');S.add(q[0]+','+q[1]);}/* where the building goes on upwards there's no roof */if(l>0&&S.size){const U=new Set();for(const c of roomTris(lot,l)){const q=c.split(',');U.add(q[0]+','+q[1]);}if(!U.has(i+','+j))for(const k of U)S.delete(k);}if(!S.has(i+','+j)){S=new Set();for(const f of Object.values(state.floors))if(f.lot===lot&&(f.l||0)===l&&!f.ceil)S.add(f.i+','+f.j);}
  if(!S.has(i+','+j))return[i,j,i,j];const q=[[i,j]],seen=new Set([i+','+j]);let a=i,b=j,c=i,d=j;while(q.length){const[x,y]=q.pop();a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+u)+','+(y+v);if(S.has(k)&&!seen.has(k)){seen.add(k);q.push([x+u,y+v]);}}}const Q=[a,b,Math.min(c,F.w-1),Math.min(d,F.h-1)];/* not a plain rectangle: a roof with wings (roofWings, 13zx-roofs) */if(seen.size<(c-a+1)*(d-b+1))Q.S=[...seen].map(k=>k.split(',').map(Number));return Q;}
function roofHover(P){if(!P){if(drag?.type!=='roof')hideAll();return;}const i=cl(Math.floor(P.gi),0,P.F.w-1),j=cl(Math.floor(P.gj),0,P.F.h-1);let q;
  if(drag?.type==='roof'){if(P.lot!==drag.lot)return;drag.ci=i;drag.cj=j;}q=drag?.type==='roof'&&(drag.ci!==drag.si||drag.cj!==drag.sj)?rect(drag):roofAuto(P.lot,lvl,drag?.type==='roof'?drag.si:i,drag?.type==='roof'?drag.sj:j);
  const k='roof'+P.lot+q+ROOF.shape+ROOF.mat+ROOF.color;if(k===hoverKey)return;hoverKey=k;const L=(q.S?roofWings(P.lot,lvl,q.S):[roofRect(P.lot,lvl,...q)]).map(roofTrim),rec=L[0],bad=storeBlocks(P.lot);setHL(P.F,...q,bad);clearGhost();for(const r of L){const o=ghostReal(roofModel(r,roofWallOf(r)),bad);frameOnLot(o,P.F,r.gx,r.gy,lotY(r)+.02,r.rot);ghost.add(o);}hover={rec,more:L.slice(1),bad,why:bad?'notyours':''};
  setHint(`${q[2]-q[0]+1} × ${q[3]-q[1]+1} tiles · click to build · or drag to choose the size`);}
function roofBuild(rec0){const L=[rec0,...(hover&&hover.rec===rec0&&hover.more||[])];begin();changed();for(const rec of L){const F=LF.get(rec.lot),f=footRect(rec);while(state.items[itemKeyFor(rec)])rec.uid=(rec.uid||'')+'b';const key=itemKeyFor(rec);
  /* the old flat ceiling tiles under it go */for(const[k,t]of Object.entries(state.floors))if(t.ceil&&t.lot===rec.lot&&(t.l||0)===rec.l-1&&t.i>=f.x0-.1&&t.i<f.x1&&t.j>=f.y0-.1&&t.j<f.y1)delete state.floors[k];
  state.items[key]=rec;}rebuild();commit();toast('Roof built · Customize (top bar) changes its shape, height, curve and tiles',true);}
/* picking the Roof tool takes you up above the highest walls, if you're still down among them */
/* the Roof tool goes up to the storey the roof stands on, and back to where you were as soon as you take something else in hand (a bed bought after the roof belongs downstairs), unless you went to another storey yourself */
{let back=null;const s0=setTool;setTool=function(t){const r=s0.apply(this,arguments);if(t==='roof'&&state){let m=-1;for(const w of Object.values(state.walls))m=Math.max(m,w.l||0);if(m>=lvl){back={from:lvl,to:m+1,st:state};setLvl(m+1);}}
 else if(back&&!['pick','look','delete'].includes(t)){if(back.st===state&&lvl===back.to)setLvl(back.from);back=null;}return r;};}
/* ---- its panel ---- */
/* the row Wall: only for a roof that makes one */
function roofWalls(r){if(!roofGables(r).length)return'';const L=WALLS.filter(w=>!w.fence&&(avail(w)||w.id===r.wl));return`<div class="rfS rfWT">Wall</div><div class="rfRow rfWal rfS" id="rfWal" role="group" aria-label="Wall"><button data-rw="" class="${r.wl?'':'on'}">Like the house</button>${L.map(w=>`<button data-rw="${w.id}" class="${w.id===r.wl?'on':''}" title="${esc(w.name)}" aria-label="${esc(w.name)}" style="${esc(w.icon||'')}"></button>`).join('')}</div>`;}
function roofPop(r){const d=roofDims(r),F=LF.get(r.lot),R=(id,n,mi,mx,st,v)=>`<label class="szl rfS">${n} <span id="${id}T"></span><input id="${id}" type="range" min="${mi}" max="${mx}" step="${st}" value="${v}"></label>`;
  return`<div class="rfRow" id="rfShapes" role="group" aria-label="Shape">${ROOFS.map(s=>`<button data-rs="${s.id}" class="${s.id===r.shape?'on':''}">${esc(s.name)}</button>`).join('')}</div>
<div class="rfRow rfMats" id="rfMats" role="group" aria-label="Tiles">${ROOF_MATS.map(m=>`<button data-rm="${m.id}" class="${m.id===(r.mat||'clay')?'on':''}" title="${esc(m.name)}" aria-label="${esc(m.name)}" style="background-image:url(${roofPic(m.id)})"></button>`).join('')}</div>`+roofWalls(r)
+R('rfH','Height',d.s.flat?0:.2,d.s.flat?1.2:6,.05,d.ht)+(d.s.flat?'':R('rfC','Sharp to round',-1,1,.05,d.cv))+R('rfO','Edges past the walls',0,1.2,.05,d.ov)+R('rfW','Width',1,Math.max(F.w,F.h),1,r.rw)+R('rfD','Length',1,Math.max(F.w,F.h),1,r.rd)
+`<div class="rfRow"><button data-rf="turn">⟳ Turn the ridge</button><button data-rf="rm" class="warnb">Remove roof</button></div>`;}
var _rfP={};var roofPic;
function roofWire(sel,rec){let key=sel.key;const F=LF.get(rec.lot),$t=(id,s)=>{const e=$(id+'T');if(e)e.textContent=s;},txt=()=>{const d=roofDims(rec);$t('rfH',d.ht.toFixed(2)+' m');$t('rfC',d.cv<-.1?'hollow':d.cv>.1?(d.cv>.8?'round':'soft'):'sharp');$t('rfO',d.ov.toFixed(2)+' m');$t('rfW',rec.rw+' tiles');$t('rfD',rec.rd+' tiles');},re=()=>{removeObj('items',key);addObj('items',key,rec);txt();},done=()=>{changed();commit();begin();};txt();begin();
  /* wider or longer: it stays where it is, moved only as far as the lot's edge makes it */
  const place=()=>{delete rec.cut;delete rec.trim;const f=roofFoot(rec,[0,0],rec.rot||0),w=f.w/3,h=f.h/3;rec.gx=cl(Math.round((rec.gx-w/2)*2)/2,0,F.w-w)+w/2;rec.gy=cl(Math.round((rec.gy-h/2)*2)/2,0,F.h-h)+h/2;[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);const n=itemKeyFor(rec);if(n!==key&&!state.items[n]){delete state.items[key];removeObj('items',key);key=n;state.items[key]=rec;popSel.key=key;}re();};
  for(const[id,f]of[['rfH',v=>{rec.ht=v;re();}],['rfC',v=>{rec.cv=Math.abs(v)<.06?0:v;re();}],['rfO',v=>{rec.ov=v;re();}],['rfW',v=>{const o=rec.rw;rec.rw=v;const f=roofFoot(rec,[0,0],rec.rot||0);if(f.w/3>F.w||f.h/3>F.h){rec.rw=o;$(id).value=o;return;}place();}],['rfD',v=>{const o=rec.rd;rec.rd=v;const f=roofFoot(rec,[0,0],rec.rot||0);if(f.w/3>F.w||f.h/3>F.h){rec.rd=o;$(id).value=o;return;}place();}]]){const e=$(id);if(e){e.oninput=()=>{if(state.items[key]===rec)f(+e.value);};e.onchange=done;}}
  $('popB').onclick=e=>{const b=e.target.closest('button');if(!b||state.items[key]!==rec)return;if(b.dataset.rs){const s=ROOF_BY[b.dataset.rs];rec.shape=ROOF.shape=s.id;delete rec.ht;delete rec.cut;delete rec.cv;delete rec.ov;const d=roofDims(rec);rec.ht=d.ht;rec.cv=d.cv;rec.ov=d.ov;re();done();$('popB').innerHTML=roofPop(rec);roofWire({kind:'items',key},rec);}
    else if(b.dataset.rm){rec.mat=ROOF.mat=b.dataset.rm;rec.color=ROOF.color=ROOF_MBY[rec.mat].c;for(const q of $('rfMats').children)q.classList.toggle('on',q===b);re();done();}
    else if(b.dataset.rw!=null){if(b.dataset.rw)rec.wl=b.dataset.rw;else delete rec.wl;for(const q of $('rfWal').children)q.classList.toggle('on',q===b);re();done();}
    else if(b.dataset.rf==='turn'){delete rec.cut;rec.rot=((rec.rot||0)+1)%4;[rec.rw,rec.rd]=[rec.rd,rec.rw];delete rec.trim;$('rfW').value=rec.rw;$('rfD').value=rec.rd;re();done();}
    else if(b.dataset.rf==='rm'){begin();del('items',key);closePop();commit();toast('Roof removed',true);}};}
/* undo and redo with a roof's panel open: the panel goes on with what is there now, or closes */
{const w=f=>function(){const k=popSel&&popSel.kind==='items'&&state.items[popSel.key]?.type==='roof'?popSel.key:null,r=f.apply(this,arguments);if(k&&popSel){const q=state.items[k];if(q&&q.type==='roof'){$('popB').innerHTML=roofPop(q);roofWire({kind:'items',key:k},q);}else closePop();}return r;};undo=w(undo);redo=w(redo);}
/* standing on one, and not walking in through its side */
function roofTops(F,id,d,out){for(const it of roofLots().get(id)||[]){const b=lotY(it);let h=.1;for(let n=0;n<3;n++){const g=lotPlaneAt(F,d,b+h);if(!g)break;const c=itemC(it),u=(g.gi-c[0])*T,v=(g.gj-c[1])*T,a=(it.rot||0)*Math.PI/2;/* nowhere near this one */if(Math.max(Math.abs(u),Math.abs(v))>Math.max(it.rw,it.rd)*T/2+(it.ov??.35)+1.5)break;const q=roofAt(it,u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a));if(q==null){h=null;break;}h=q;if(n===2&&!roofIn(it,(c[0]-F.w/2)*T+u,(c[1]-F.h/2)*T+v,b+h,1)){const s=roofSkin(it,u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a));out.push({h:g.h,stair:false,roof:it,u:g.h-(s?s[1]-s[0]:.1)});}}}}
