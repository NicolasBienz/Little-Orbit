/* ---------- firearms: ready before they are drawn ----------
   The first time a gun is seen its shape has to be worked out (30 ms and more), its hands and arms made, and all of it sent to the graphics card. That happens here instead, GW.ms a frame, as soon as he owns one (D.make runs once a slice, so it must draw the same every time and wrap no K method twice):
   the near shape, the light one, then the model in his hands. GUN.want(id,near) asks for a gun somebody else is about to carry; GUN.ready(id,near) says whether it's there. */
{const GW=GUN.warm={ms:2.5,q:[],n:0,done:new Set()};const VM=()=>GUN.VM;
GUN.ready=(id,near)=>GK.geo.has(id+(near?'':'~'));
GUN.want=(id,near)=>{if(!GUN.L[id])return true;if(GUN.ready(id,near))return true;if(!GW.q.some(q=>q[0]===id&&q[1]===!!near))GW.q.push([id,!!near]);return false;};
const look=()=>{for(const id in GUN.L)if(profile.res[id]>0&&!GW.done.has(id)){GW.done.add(id);GW.q.push([id,true],[id,false],[id,'vm']);}};
const step=()=>{if((GW.n=(GW.n+1)%60)===1)look();const q=GW.q[0];if(!q)return;const[id,k]=q;if(!GUN.L[id]&&!GK.extra[id]){GW.q.shift();return;}
  if(k==='vm'){if(!GUN.vmMake())return;GW.q.shift();const V=VM(),D=GUN.L[id];if(!V.it[id]){const m=V.it[id]=gunModel(id,true,true,.0019/((D.hold&&D.hold.fp&&D.hold.fp.s)||.92));m.visible=false;V.root.add(m);gpuAsk(m,false,true);gpuAsk(V.H.map(h=>h.g),false,true);gpuAsk(V.arm,false,true);}return;}
  const S=GUN.S,ms=S.D&&S.D.gid===id&&id!==S.id?7:GW.ms;/* what he has just screwed on and holds: he sees the bare gun till it's done */
  if(!handWarm(ms))return;
  if(gunGeoSlice(id,k,ms))GW.q.shift();};
{const s0=spearUpdate;spearUpdate=function(dt){try{if(!document.hidden)step();}catch(e){GW.q.shift();console.warn('gun warm-up',e);}return s0(dt);};}
GW.step=step;}
