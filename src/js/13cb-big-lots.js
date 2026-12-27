/* ---------- big lots in the neon city (13cb) ----------
   The user's rule (27 Dec): zoos and theme parks need big lots, so the city sells bigger ones, with the catch that they only get one floor.
   BIGL.S = their sizes in tiles, along the avenues, the first ones nearest to where you land; bigPlace(st) finds them a place once for every save (st.bigV; the makers of the city, 13c, stay as they are, so everything else is where it was): off every avenue, plaza, lot, sign, the car park, the iceberg's lake and the
   district's triangle. Only the plain blocks of flats of the skyline (st.sky) make way, as they do for the lake. The front looks at its avenue.
   state.lots[id].one = 1: one floor. bigBad(id) = what stands too high on it: things and walls of storey 1 and up are put back (storeCheck). Allowed: a roof, the ceilings over closed rooms, and the walls of a room made higher (rm.h).
   One big lot AND one other lot each (storeSignNear, storeBuy, 13c). The sale sign says 1 FLOOR (13zx-shops). */
var BIGL={TW:24,S:[[16,16],[14,14],[12,12],[18,14],[16,14]]},bigPlace,bigBad;
{
const V=a=>new V3(a[0],a[1],a[2]).normalize();
bigPlace=st=>{if(!st||st.bigV)return st;const keep=R,R0=R=(st.size||STORE_SIZE)/2;try{const land=st.landing?V(st.landing):CITY_AVE[0].clone(),road=AVE_ROAD+AVE_WALK,B=[],plaza=[];
    for(const L of Object.values(st.lots||{}))B.push([V(L.c),T*Math.hypot(L.w,L.h)/2+1.5]);
    for(const it of Object.values(st.items||{}))if(it.p&&!it.lot)B.push([V(it.p),it.type==='cpark'?Math.hypot(PARK_W,PARK_D)/2+2:it.type==='ctower'?(it.w||8)*.75+1.5:it.type==='cboard'?4:it.type==='csale'?1.4:2]);
    for(const l of(st.water&&st.water.lakes)||[])B.push([V(l),(l[3]||0)+7]);
    const got=[];let n=0;
    for(const[w,h]of BIGL.S){let b=null,bd=1e9;const hw=w*T/2,hh=h*T/2;
      for(const A of CITY_AVE){const u=new V3(Math.abs(A.x)<.9?1:0,Math.abs(A.x)<.9?0:1,0).cross(A).normalize(),v=new V3().crossVectors(A,u),N=Math.round(2*Math.PI*R0/3);
        for(let k=0;k<N;k++){const th=k/N*2*Math.PI,q=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(v,Math.sin(th));for(const s of[-1,1]){const dir=A.clone().multiplyScalar(s),c=q.clone().multiplyScalar(Math.cos((road+hh+1.6)/R0)).addScaledVector(dir,Math.sin((road+hh+1.6)/R0)).normalize(),far=c.angleTo(land)*R0;
          /* not all in one place */const d=far+got.reduce((a,g)=>a+Math.max(0,70-g.angleTo(c)*R0)*1.5,0);if(d>=bd)continue;
          const ez=q.clone().addScaledVector(c,-q.dot(c)).normalize(),ex=new V3().crossVectors(c,ez).normalize(),at=(x,z)=>c.clone().multiplyScalar(R0).addScaledVector(ex,x).addScaledVector(ez,z).normalize();
          let bad=0;for(let i=-2;i<=2&&!bad;i++)for(let j=-2;j<=2&&!bad;j++){const p=at(i/2*(hw+.6),j/2*(hh+.6));if(aveDist(p)<road+.4)bad=1;else if(p.dot(NCB_C)>Math.cos(95/R0)){const[x,z]=ncbXZ(p);if(NCB_IN(x,z))bad=1;}}if(bad)continue;
          /* everything that stands: as a circle against the lot's own outline */const hit=(p,r)=>{if(p.dot(c)<.6)return false;const k=R0/p.dot(c),x=p.dot(ex)*k,z=p.dot(ez)*k;return Math.hypot(Math.max(0,Math.abs(x)-hw),Math.max(0,Math.abs(z)-hh))<r;};
          if(B.some(([p,r])=>hit(p,r)))continue;const sg=at(0,hh+1.1);if(aveDist(sg)<AVE_ROAD+.5)continue;/* as few flats as possible make way: each counts as BIGL.TW metres farther off */const d2=d+(st.sky||[]).reduce((a,t)=>a+(hit(V(t),Math.hypot(t[4],t[5])/2+1.5)?BIGL.TW:0),0);if(d2>=bd)continue;bd=d2;b={c,ex,ez,sg,hit,w,h};}}}
      if(!b)continue;got.push(b.c);B.push([b.c,T*Math.hypot(w,h)/2+1.5]);let id;do id='big'+(++n);while(st.lots[id]);const pr=LOT_PRICE(w,h);
      if(st.sky)st.sky=st.sky.filter(t=>!b.hit(V(t),Math.hypot(t[4],t[5])/2+1.5));
      st.lots[id]={c:b.c.toArray(),ex:b.ex.toArray(),w,h,sale:1,price:pr,one:1};const f=b.ez.clone().addScaledVector(b.sg,-b.ez.dot(b.sg)).normalize();st.items['csale_'+id]={type:'csale',p:b.sg.toArray(),f:f.toArray(),placed:1,sale:id,w,hh:h,price:pr,one:1};}
    st.bigV=1;return st;}finally{R=keep;}};
{const s0=storeState;storeState=function(...a){const st=s0(...a);if(st&&!st.bigV){bigPlace(st);try{STORE.set(SKEY,st);}catch(e){}}return st;};}
/* ---- one floor ---- */
bigBad=id=>{const L=state.lots[id];if(!L||!L.one)return null;const tall=(L.rm||[]).some(m=>m.h>1);let C=null;
  for(const k in state.items){const r=state.items[k];if(r.lot===id&&(r.l||0)>0&&!ITEM_BY[r.type]?.roof)return r;}
  for(const k in state.walls){const w=state.walls[k];if(w.lot===id&&(w.l||0)>0&&!(tall&&state.walls[wk(id,w.i,w.j,w.d||0,0)]))return w;}
  for(const k in state.floors){const f=state.floors[k];if(f.lot!==id||!((f.l||0)>0))continue;if((f.l||0)===1&&!k.endsWith('c')){C=C||new Set(roomCells(id,0).map(c=>c[0]+','+c[1]));if(C.has(f.i+','+f.j))continue;}else if(tall)continue;return f;}return null;};
{const s0=storeCheck;storeCheck=function(){if(storeHere()&&!storeBypass&&undoStack.length>storeLen)for(const id in state.lots)if(state.lots[id].one&&state.lots[id].owner==='you'&&bigBad(id)){let prev;try{prev=JSON.parse(undoStack[undoStack.length-1]);}catch(e){break;}const visit=state.visit;Object.assign(state,prev,{visit});undoStack.pop();storeLen=undoStack.length;rebuild();toast('One floor only on this lot');return false;}return s0();};}
}
