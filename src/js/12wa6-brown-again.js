/* ---------- brown houses that turned white ----------
   On Dec 25 the online game made Whitewashed shiplap ('wship') of the old plank wall for some hours; its successor is Cabin planks ('wplnk', WL_OLD). A wall that is 'wship' now and is 'plank' at the same place in one of the
   account's older copies (SAVEG.baks, 04b, and the account's current one) becomes 'wplnk'; so do a roof's own wall (`rec.wl`) and a connector's (`fill.wall`). Without such a copy nothing changes: somebody may have chosen white.
   Once a planet: the mark is `state.wplk`, set only when the account has answered. Runs some seconds after the game is up, WPK.MS ms a frame, one copy a frame. Undoing to before it brings back a state without the mark, so it's done again.
   A copy counts only if it is of this game (gid) and this planet (size), and the lot stood at the same place. Test: tools/saves/white.py */
var WPK={MS:2,at:0,st:null,g:null,n:0};
function*wpkRun(st,id){const old=[],here=[];let gid=profile.gid;
  for(const[k,w]of Object.entries(st.walls||{}))if(w.style==='wship')here.push(['walls',k,w,'style']);for(const[k,f]of Object.entries(st.fills||{}))if(f.wall==='wship')here.push(['fills',k,f,'wall']);
  for(const[k,r]of Object.entries(st.items||{}))if(r.wl==='wship')here.push(['items',k,r,'wl']);
  if(here.length){for(const t of Object.keys(SAVEG.baks).sort((a,b)=>b-a)){const B=SAVEG.baks[t];let q=0;if(!B[id])continue;if(B.profile)try{q=JSON.parse(B.profile.p).gid;}catch(e){}if(!q||q===gid)old.push(B[id]);yield 1;}
    if(cloudMeta[id])old.push(cloudMeta[id]);}
  const near=(a,b)=>a&&b&&a.c&&b.c&&Math.abs(a.c[0]-b.c[0])+Math.abs(a.c[1]-b.c[1])+Math.abs(a.c[2]-b.c[2])<1e-4,todo=new Set(here),red=new Set();let fills=false;
  for(const d of old){if(!todo.size)break;if(!d.data||!d.data.includes('"plank"'))continue;let o=null;try{o=JSON.parse(d.data);}catch(e){}yield 1;if(!o||(o.size||20)!==(st.size||20))continue;
    for(const h of todo){const[kind,k,r,f]=h,x=o[kind]&&o[kind][k];if(!x||x[f]!=='plank'||r[f]!=='wship'||st[kind][k]!==r)continue;if(r.lot&&!near(st.lots[r.lot],o.lots&&o.lots[r.lot]))continue;
      todo.delete(h);r[f]='wplnk';WPK.n++;if(kind==='walls')red.add(k);else if(kind==='fills')fills=true;else{removeObj('items',k);addObj('items',k,r);yield 2;}}yield 1;}
  for(const k of red){if(st.walls[k]){removeObj('walls',k);addObj('walls',k,st.walls[k]);}yield 2;}if(fills)rebuildFills();st.wplk=1;if(here.length!==todo.size)save();}
function wpkTick(){const now=performance.now();if(!state||state.wplk||now<WPK.at)return;
  if(!SAVEG.known||!cloudReady||STORE.lock||flight||moving||drag||!WL.by.wplnk){WPK.at=now+1000;WPK.g=null;return;}
  if(WPK.st!==state||!WPK.g){if(WPK.st!==state){WPK.st=state;WPK.at=now+4000;WPK.g=null;return;}const id=state.visit?(state.visit==='nhome'?'nhome':''):'w'+active;if(!id){state.wplk=1;return;}WPK.g=wpkRun(state,id);}
  const t0=now;do{if(WPK.g.next().done){WPK.g=null;return;}}while(performance.now()-t0<WPK.MS);}
