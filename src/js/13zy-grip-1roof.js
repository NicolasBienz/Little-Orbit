/* ---------- a roof's handles (13zy-grip-0core) ----------
   Four edges (drawn to whole tiles and to walls, else steps of 10 cm; Shift = both sides alike, Alt = no snapping), its height at the ridge, the edge past the walls at a corner (ball), and how round it is, halfway up the slope (ball).
   While the height is the usual one for its width it follows the width. Any size goes: rw and rd are tiles, fractions too. */
{const W2=(F,gi,gj,y)=>lp(F,gi,gj,y),odd=r=>Math.round(r.rot||0)&1,auto=r=>r.ht==null||Math.abs(r.ht-roofDims({...r,ht:undefined}).ht)<.03;
const ROUND=v=>Math.round(v*1e4)/1e4;let K=null;/* {key, r0, n} */
const sel=()=>{const k=popSel&&popSel.kind==='items'?popSel.key:null,r=k&&state.items[k];return r&&r.type==='roof'&&r.lot&&LF.has(r.lot)?k:null;};
const cur=k=>K&&K.key===k?K.n:state.items[k];
const list=k=>{const r=cur(k),F=LF.get(r.lot),f=footRect(r),d=roofDims(r),y=lotY(r)+.12,o=(d.ov+.45)/T,cx=(f.x0+f.x1)/2,cy=(f.y0+f.y1)/2,dir=(a,b)=>W2(F,cx+a*.2,cy+b*.2,y).sub(W2(F,cx,cy,y)).normalize(),up=F.c.clone(),L=[];
  for(const[id,a,b]of[['x0',-1,0],['x1',1,0],['y0',0,-1],['y1',0,1]])L.push({id,k:'a',m:0,p:W2(F,a?(a<0?f.x0-o:f.x1+o):cx,b?(b<0?f.y0-o:f.y1+o):cy,y),d:dir(a,b),tip:(a?!odd(r):!!odd(r))?'Width':'Length'});
  const h=d.s.flat?d.ht:d.ht;L.push({id:'h',k:'A',m:2,p:W2(F,cx,cy,y+h+1.05),d:up,tip:'Height'});
  const e=(d.ov+.10)/T;L.push({id:'o',k:'o',m:0,p:W2(F,f.x1+e,f.y1+e,y),d:dir(1,1),tip:'Edges past the walls'});
  if(!d.s.flat){const q=d.s.ridge!=null?d.s.ridge:.5,u=-d.W/2+d.W*q*.5,v=0,H=(roofAt(r,u,v)??h/2)+.10,a=(r.rot||0)*Math.PI/2,X=u*Math.cos(a)+v*Math.sin(a),Z=-u*Math.sin(a)+v*Math.cos(a);L.push({id:'c',k:'o',m:1,p:W2(F,cx+X/T,cy+Z/T,lotY(r)+H),d:up,tip:'Sharp to round'});}
  return L;};
/* lines worth stopping at: whole tiles, walls of the storey below, the edges of the other roofs here */
const lines=(r,x)=>{const s=new Set(),l=(r.l||0);for(const w of Object.values(state.walls))if(w.lot===r.lot&&((w.l||0)===l-1||(w.l||0)===l))for(const t of[0,1])s.add(ROUND(wallP(w,t)[x?0:1]));for(const q of Object.values(state.items))if(q.type==='roof'&&q.lot===r.lot&&(q.l||0)===l&&q!==r){const f=footRect(q);s.add(ROUND(x?f.x0:f.y0));s.add(ROUND(x?f.x1:f.y1));}return s;};
const draw=(k,n)=>{K.n=n;state.items[k]=n;removeObj('items',k);addObj('items',k,n);};
const size=(r,x0,x1,y0,y1)=>{const o=odd(r),n={...r},a=auto(r);n[o?'rd':'rw']=ROUND(x1-x0);n[o?'rw':'rd']=ROUND(y1-y0);n.gx=ROUND((x0+x1)/2);n.gy=ROUND((y0+y1)/2);delete n.cut;delete n.trim;if(a){delete n.ht;n.ht=roofDims(n).ht;}return n;};
GRIP.add({id:'roof',sel,sig:k=>{const r=cur(k);return k+JSON.stringify([r.gx,r.gy,r.rw,r.rd,r.ht,r.cv,r.ov,r.rot,r.shape,lotY(r)]);},list,
 take:k=>{const r=state.items[k];if(storeBlocks(r.lot))return false;K={key:k,r0:r,n:r,f:footRect(r),d:roofDims(r),F:LF.get(r.lot),LX:lines(r,1),LY:lines(r,0)};},
 pull:(k,h,t,e)=>{const r=K.r0,d=K.d,F=K.F,free=e&&e.altKey;let n=null,s='';
  if(h.id[0]==='x'||h.id[0]==='y'){const x=h.id[0]==='x',hi=h.id[1]==='1',M=x?F.w:F.h,f=K.f,L=[...(x?K.LX:K.LY),...Array.from({length:M+1},(_,i)=>i)];let a=x?f.x0:f.y0,b=x?f.x1:f.y1;const both=e&&e.shiftKey,v=GRIP.snap((hi?b:a)+(hi?1:-1)*t/T,L,.13,.05,free);
    if(hi){const q=cl(v,both?(a+b)/2+.25:a+.5,M);if(both){const g=Math.min(q-b,a);a-=g;b+=g;}else b=q;}else{const q=cl(v,0,both?(a+b)/2-.25:b-.5);if(both){const g=Math.min(a-q,M-b);a-=g;b+=g;}else a=q;}
    n=x?size(r,a,b,f.y0,f.y1):size(r,f.x0,f.x1,a,b);const q=roofDims(n);s=`${GRIP.m(q.W)} × ${GRIP.m(q.D)}`;}
  else if(h.id==='h'){const v=cl(Math.round((d.ht+t)*20)/20,d.s.flat?0:.2,d.s.flat?1.2:8);n={...r,ht:ROUND(v)};s=`${GRIP.m(v)} high`+(d.s.flat||d.s.ring===2?'':` · ${Math.round(Math.atan2(v,d.W*Math.max(d.s.ridge??.5,1-(d.s.ridge??.5)))*180/Math.PI)}°`);}
  else if(h.id==='o'){const v=cl(Math.round((d.ov+t/Math.SQRT2)*20)/20,0,1.2);n={...r,ov:ROUND(v)};s=`${GRIP.m(v)} past the walls`;}
  else if(h.id==='c'){let v=cl(d.cv+t/Math.max(.35,d.ht*.30),-1,1);v=Math.abs(v)<.09&&!free?0:Math.round(v*20)/20;n={...r,cv:ROUND(v)};s=v<-.05?`Hollow ${Math.round(-v*100)} %`:v>.05?`Round ${Math.round(v*100)} %`:'Straight';}
  if(n)draw(k,n);return s;},
 back:k=>{if(!K)return;const r=K.r0;draw(k,r);K=null;},
 drop:k=>{const{r0,n}=K;K=null;state.items[k]=r0;if(JSON.stringify(r0)===JSON.stringify(n)){return;}begin();changed();delete state.items[k];removeObj('items',k);const F=LF.get(n.lot);[n.i,n.j]=tileOf(F,[n.gx,n.gy]);let q=roofTrim({...n});let nk=itemKeyFor(q);while(nk!==k&&state.items[nk]){q.uid=(q.uid||'')+'b';nk=itemKeyFor(q);}state.items[nk]=q;addObj('items',nk,q);if(popSel){popSel.key=nk;const b=$('popB');if(b&&$('rfShapes')&&!$('pop').hidden){b.innerHTML=roofPop(q);roofWire({kind:'items',key:nk},q);}}commit();}});
}
