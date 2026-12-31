/* One of every kind of thing on the host's planet: what changes there by itself, and what the guest's own game would change (13zy-co-2world: COW.stat()). Load it in the host's page after world.js; tools/friends/things.py drives it.
   FTHput(0,0) once before the friend comes: it makes the lot and takes the planet's water away (nothing in the game does that while somebody is there).
   FTHgo() at both: he stands at the lot's edge, so that both see the near shapes. FTHlist() = how many kinds. FTHput(from, n) = the lot 'fth' with the kinds from..from+n on it (what hangs on walls gets a wall, buildings stand round the lot), those before are taken away. → {n put, L their names, no: what threw}. */
(()=>{const W=window,SKIP=new Set(['wreck','mailbox','marmot']);
const kinds=()=>Object.values(ITEM_BY).filter(d=>!SKIP.has(d.id)&&!d.hide).map(d=>d.id);W.FTHlist=()=>kinds().length;
W.FTHput=(from,n,w=18,h=18)=>{const id='fth',no=[],L=kinds().slice(from,from+n),c=new V3(.25,.92,.3).normalize(),e=basisAt(c)[0];
  for(const t of['items','walls','floors'])for(const k of Object.keys(state[t]||{}))if(state[t][k].lot===id||state[t][k].fth)delete state[t][k];
  if(!state.lots[id]){for(const k of Object.keys(state.items))if(state.items[k].p&&k!=='myrocket'&&new V3(...state.items[k].p).normalize().angleTo(c)*R<(w+6)*T)delete state.items[k];state.water={v:6,lakes:[],rivers:[]};state.lots[id]={c:c.toArray(),ex:e.toArray(),w,h};rebuild();}
  const F=LF.get(id),ws=Object.keys(WALL_BY).find(k=>!WALL_BY[k].fence);let x=0,y=1.2,row=0,wi=0,ring=0;for(let i=0;i<w;i++)for(const j of[0,1])state.walls[wk(id,i,j,0,0)]={lot:id,i,j,d:0,l:0,style:ws};
  for(const type of L)try{const d=ITEM_BY[type],t0=Date.now()-(d.grow?1e10:0);
    if(d.wall){const r={type,lot:id,l:0,i:wi%w,j:0,rot:0};wi++;state.items[itemKeyFor(r)]=r;continue;}
    if(d.build||d.machine||BR[type]&&BR[type][0]>12){const a=ring++*.42,q=c.clone().multiplyScalar(Math.cos((w*T*.5+16)/R)).addScaledVector(e.clone().multiplyScalar(Math.cos(a)).addScaledVector(basisAt(c)[1],Math.sin(a)),Math.sin((w*T*.5+16)/R)).normalize();state.items['fth'+type]={type,p:q.toArray(),f:basisAt(q)[0].toArray(),fth:1,t0};continue;}
    const r={type,lot:id,l:0,i:2,j:2,gx:2.5,gy:2.5,rot:0},f=footRect(r),fw=f.x1-f.x0,fh=f.y1-f.y0;if(x+fw>w-.1){x=0;y+=row+.4;row=0;}if(y+fh>h){no.push(type+' no room');continue;}
    r.gx=x+(r.gx-f.x0)+.05;r.gy=y+(r.gy-f.y0);r.i=Math.floor(r.gx);r.j=Math.floor(r.gy);if(d.grow)r.t0=t0;x+=fw+.3;row=Math.max(row,fh);state.items[itemKeyFor(r)]=r;}catch(q){no.push(type+' '+String(q).slice(0,60));}
  rebuild();commit();COW.restless.clear();return JSON.stringify({n:L.length,no,on:Object.keys(state.items).length});};
W.FTHgo=()=>{const F=LF.get('fth');if(!F)return'no lot';if(!fp)enterFP(lp(F,F.w/2,F.h+.6,0).normalize(),null);fp.p.copy(lp(F,F.w/2,F.h+.6,0).normalize());fp.y=0;return'ok';};
return kinds().length+' kinds';})()
