/* The small map, for tests (tools/items/README.md, tools/worlds/go.js first):
   MMGO(id)          to a planet ('nhome': a new home with a house of several rooms, a lake, a path and trees), daylight
   MMPIC('corner'|'big'|'inv',{zoom})   only the map, as it lies on the page (the world itself isn't drawn: quick) -> png;  sh tools/items/pic.sh
   MMWALK(n,step,turn)   n pictures of the corner map while he walks and turns, side by side
   MMCOST(n)         ms a frame of the map: mean, and the longest (renderMap alone, waited for with gl.finish) */
(()=>{
window.MMHOUSE=()=>{const id='tst',W=(i,j,d,st='wbrik')=>{const k=wk(id,i,j,d,0);state.walls[k]={lot:id,i,j,d,l:0,style:WALL_BY[st]?st:'log'};return k;},door=k=>state.doors[k]={type:Object.keys(DOOR_BY)[0],x:0};
 for(let i=1;i<9;i++)for(let j=1;j<8;j++)state.floors[fk(id,i,j,0)]={lot:id,i,j,l:0,style:i<4?'oak':j<4?(FLOOR_BY.planks?'planks':'oak'):(FLOOR_BY.tile?'tile':FLOOR_BY.checker?'checker':'oak')};
 for(let i=1;i<9;i++){const a=W(i,1,0),b=W(i,8,0);if(i===6)door(b);if(i===2)door(a);}for(let j=1;j<8;j++){W(1,j,1);W(9,j,1);const c=W(4,j,1);if(j===2||j===6)door(c);}for(let i=4;i<9;i++){const c=W(i,4,0);if(i===7)door(c);}
 PUT('bed',2.5,3,0);PUT('table',6.5,2.5,0);PUT('sofa',6.5,6,0);PUT('campfire',.5,9.4,0);};
window.MMGO=(w,o={})=>{if(w!=='nhome'){const r=GOTO(w,o);NODRAW(20);return r;}
 profile.homeBoom=1;if(!profile.newHome||(profile.newHome.size||0)<50){STORE.set(HKEY,null);createNewHome({name:'New Home',size:64,water:18});}registerNewHome();const r=GOTO('nhome');
 if(!state.lots.tst){let c=null;for(let k=0;k<400&&!c;k++){const q=FIB[(k*37)%1500];if(q.angleTo(fp.p)*R<60&&waterDist(q)>15&&waterDist(q)<19)c=q.clone();}c=c||new V3(.2,.9,.3).normalize();const e=basisAt(c)[0];
  for(const k in state.items){const p=state.items[k].p;if(p&&new V3(...p).normalize().angleTo(c)*R<13.5&&state.items[k].type!=='wreck')delete state.items[k];}
  state.lots.tst={c:c.toArray(),ex:e.toArray(),w:10,h:10,owner:'you'};rebuild();window.L_=(a,b,y=0)=>lp(LF.get('tst'),a,b,y);let n=0;window.PUT=(type,gi,gj,rot=0,x={})=>{const q={type,lot:'tst',l:0,i:Math.floor(gi),j:Math.floor(gj),gx:gi,gy:gj,rot,...x},k=itemKeyFor(q);state.items[k]=q;return k;};
  MMHOUSE();const P=[];for(let t=0;t<=30;t++)P.push(L_(6.5+Math.sin(t*.22)*1.6,9.6+t*.42).normalize());state.paths=(state.paths||[]).concat([{m:'gravel',w:2,s:0,f:.35,p:pathPack(P)}]);rebuild();commit();pathSync(true);
  state.items.rk2={type:'wreck',p:L_(13,3).normalize().toArray(),f:e.toArray(),land:1};delete state.items.myrocket;rebuild();}
 TPME(L_(6.5,11.2).normalize(),{at:L_(6.5,5)});SUNUP(.62);NODRAW(20);return r;};
const only=f=>{const r=composer.render;composer.render=()=>{};try{return f();}finally{composer.render=r;}};
window.MMPIC=(m='corner',o={})=>{const cv=renderer.domElement;const inv=m==='inv';if(inv){if($('inv').hidden)openInv();document.body.classList.add('invopen');if(o.zoom)INVZ=o.zoom;}else{if(!$('inv').hidden)closeInv();if((m==='big')!==mapBig){mapBig=m==='big';$('minimap').classList.toggle('big',mapBig);}}
 MPR.r=null;if(CIN.on)cinSkip();if(typeof MMAP!=='undefined'){MMAP.ms=1e5;if(!o.keep){MMAP.job=null;/* sheets made during NODRAW are empty */if(MMAP.sh[m])MMAP.sh[m].ok=false;}}const n=o.n||(typeof MMAP!=='undefined'?8:5);let out='';for(let i=0;i<n;i++){if(inv){if(typeof INVRT!=='undefined')INVRT.at=0;}else MAPRT.n=0;renderer.setRenderTarget(null);renderer.setClearColor(0x6f8a94,1);renderer.clear();(inv?invMapFrame:renderMap)();if(typeof MMAP!=='undefined'&&!MMAP.busy()&&i>1)break;}
 const e=$(inv?'invMap':'minimap'),r=e.getBoundingClientRect(),k=cv.width/innerWidth,c=document.createElement('canvas');c.width=Math.round(r.width);c.height=Math.round(r.height);const x=c.getContext('2d');x.drawImage(cv,r.left*k,r.top*k,r.width*k,r.height*k,0,0,c.width,c.height);
 for(const s of['cmpMap','mmCv','invMapPins']){const q=$(s);if(q&&e.contains(q)&&q.width>2){const b=q.getBoundingClientRect();if(b.width>2)x.drawImage(q,b.left-r.left,b.top-r.top,b.width,b.height);}}return o.cv?c:c.toDataURL('image/png');};
window.MMWALK=(n=8,step=.8,turn=.12)=>{const L=[];for(let i=0;i<n;i++){const f=fp.f.clone();fp.p.addScaledVector(f,step/R).normalize();fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize().applyAxisAngle(fp.p,turn);L.push(MMPIC('corner',{cv:1,keep:i>0,n:typeof MMAP!=='undefined'?6:1}));}const c=document.createElement('canvas'),w=L[0].width;c.width=w*n;c.height=w;const x=c.getContext('2d');L.forEach((q,i)=>x.drawImage(q,i*w,0));return c.toDataURL('image/png');};
window.MMCOST=(n=60,mv=.1)=>{const gl=renderer.getContext(),px=new Uint8Array(4);let s=0,m=0;const A=[];MMPIC('corner');for(let i=0;i<n;i++){fp.p.addScaledVector(fp.f,mv/R).normalize();fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();const t=performance.now();renderMap();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const d=performance.now()-t;s+=d;A.push(d);if(d>m)m=d;}A.sort((a,b)=>a-b);return JSON.stringify({mean:+(s/n).toFixed(2),p95:+A[Math.floor(n*.95)].toFixed(1),max:+m.toFixed(1)});};
return'MMGO MMPIC MMWALK MMCOST';})()
