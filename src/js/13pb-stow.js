/* ---------- planets you have left are put away (13pb) ----------
   The big planets (Mecharis, Bolon, Lumbra, Atlantis, Inkwell) are built once and kept: building them again would take seconds. But each is 20 to 60 MB of shapes, in memory and once more on the graphics
   card. So a few seconds after you've landed somewhere else their shapes come off the card (three.js sends them again by itself when they're next drawn), and the big ones are zipped by the browser, beside
   the game, one at a time (about a third of the size). The moment you launch for that planet again they're unzipped (stowBack), long before you arrive; the landing waits for it (worldWork, 13pa).
   Nothing of a planet's own code has to know: the things stay where they are, only their numbers are out for a while. What must not be put away: a shape something outside the planet uses as well
   (kept shapes of MGC and whatever else the scene shows are left alone by themselves), or one whose numbers are read while you're away: geometry.userData.keep=1. */
var STW={W:{},t:0,n:0/* frames so far */,MIN:20000/* smaller lists stay: not worth it */};
const STW_ON={mecharis:()=>MEC,bolon:()=>BOL,magic:()=>MAG,atlantis:()=>ATL,noir:()=>IKW};
/* kept as blobs: those lie with the browser, outside the game's own memory, and it may move them to the disk */const stwPack=(u,z)=>new Response(new Blob([u]).stream().pipeThrough(z));
function stowWorld(id){const X=STW_ON[id](),g=X.g;if(!g||STW.W[id])return;const S=STW.W[id]={g,A:[],back:0,ok:false,q:[],busy:0},geo=new Set(),out=new Set();
  g.traverse(o=>{if(o.geometry)geo.add(o.geometry);});for(const c of scene.children)if(c!==g)c.traverse(o=>{if(o.geometry)out.add(o.geometry);});
  const held=new Set();for(const k in MGC){const v=MGC[k];for(const q of v&&v.isBufferGeometry?[v]:v&&typeof v==='object'?Object.values(v):[])if(q&&q.isBufferGeometry)held.add(q);}
  S.q=[...geo].filter(q=>!out.has(q));for(const q of S.q)if(!q.boundingSphere)q.computeBoundingSphere();/* nobody can work it out while it's away */const seen=new Map();
  for(const q of S.q){if(held.has(q)||q.userData.keep||typeof CompressionStream==='undefined')continue;for(const a of[...Object.values(q.attributes),q.index]){if(!a||!a.array||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==THREE.StaticDrawUsage||a.array.byteLength<STW.MIN)continue;
      const e=seen.get(a.array);if(e)e.a.push(a);else{const n={a:[a],T:a.array.constructor,z:null};seen.set(a.array,n);S.A.push(n);}}}
  /* a list that something outside uses under another shape stays too */
  for(const q of[...out,...held])for(const a of[...Object.values(q.attributes),q.index]){const e=a&&a.array&&seen.get(a.array);if(e)S.A.splice(S.A.indexOf(e),1),seen.delete(a.array);}
  /* its pictures come off the card too, if nothing else shows them (what's painted stays in the page, so they go up again by themselves) */
  const pics=(r,to)=>r.traverse(o=>{for(const m of o.material?[].concat(o.material):[]){for(const k in m)if(m[k]&&m[k].isTexture)to.add(m[k]);if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;for(const t of Array.isArray(v)?v:[v])if(t&&t.isTexture)to.add(t);}}}),T=new Set(),TO=new Set();
  pics(g,T);for(const c of scene.children)if(c!==g)pics(c,TO);for(const m of minis.values())if(m.g)pics(m.g,TO);
  for(const t of T)if(!TO.has(t)&&!t.isRenderTargetTexture&&!t.isVideoTexture&&t.image&&(t.image.data||t.image.width))S.q.push(t);
  stowZip(S);}
async function stowZip(S){S.busy=1;try{while(S.q.length&&!S.back)await new Promise(r=>setTimeout(r,60));/* first they all come off the card */
    for(const e of S.A){if(S.back)break;const u=e.a[0].array,z=await stwPack(new Uint8Array(u.buffer,u.byteOffset,u.byteLength),new CompressionStream('gzip')).blob();if(S.back)break;e.z=z;for(const a of e.a)a.array=new e.T(0);}}
  catch(e){console.warn('put away',e);}S.busy=0;}
/* true when all of it is there again; the first call starts it */
function stowBack(id){const S=STW.W[id];if(!S)return true;if(S.ok){delete STW.W[id];if(STW_ON[id]().on)S.g.visible=true;gpuAsk(S.g);return true;}if(!S.back){S.back=1;S.q=[];stowUnzip(S);}return false;}
async function stowUnzip(S){while(S.busy)await new Promise(r=>setTimeout(r,5));
  await Promise.all(S.A.filter(e=>e.z).map(async e=>{for(let n=0;;n++)try{const v=new e.T(await stwPack(e.z,new DecompressionStream('gzip')).arrayBuffer());for(const a of e.a)a.array=v;e.z=null;return;}catch(x){if(n>3)throw x;}})).catch(e=>console.error('unpacking',e));
  /* if it was drawn half empty meanwhile, the card has to get it anew */S.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});S.ok=true;}
function stowTick(dt){STW.n++;for(const id in STW.W){const S=STW.W[id];for(let n=0;n<25&&S.q.length;n++)S.q.pop().dispose();
    const X=STW_ON[id]();if(X.on){if(!stowBack(id))S.g.visible=false;}else if(S.ok/* unpacked, but you didn't stay */||flight&&flight.dest===id||PREP.id===id&&rkInside&&ENG.cine)stowBack(id);}
  if(STW.off/* tests that jump from planet to planet: tools/worlds/go.js */||flight||LND.on||intro||rkInside&&ENG.cine){STW.t=0;return;}STW.t+=dt||0;if(STW.t<5)return;STW.t=0;/* one planet at a time, once you've stood somewhere for a while */
  for(const id in STW_ON){const X=STW_ON[id]();if(X.done&&!X.on&&!STW.W[id]){stowWorld(id);break;}}}
