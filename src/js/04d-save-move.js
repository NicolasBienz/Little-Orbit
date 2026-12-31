/* ---------- taking your game along (04d) ---------- from the online game to the Windows app (desktop/): Settings, Gameplay.
   Copy save puts everything STORE holds on the clipboard, as packed text (gzip, base64, SMV.TAG in front). Load save is only in the app: online the account's own
   copy would win anyway (04b). What was there before a Load is kept whole under SMV.OLD. The copies go past STORE's own names (STORE.raw), so creative's game comes along. */
const SMV={TAG:'LITTLE-ORBIT-SAVE:',OLD:'neon-orbit-moved-away',app:!!window.orbitSaves};
{const pipe=async(b,S)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
SMV.pack=async()=>{const B=STORE.raw,o={};for(const k of STORE.keys())if(k!==SMV.OLD&&!/-broken$/.test(k)){const t=B.get(k);if(t!=null)o[k]=t;}const z=await pipe(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('gzip'));let s='';for(let i=0;i<z.length;i+=8190)s+=btoa(String.fromCharCode(...z.subarray(i,i+8190)));return SMV.TAG+s;};
SMV.open=async t=>{t=String(t).replace(/\s+/g,'');if(!t.startsWith(SMV.TAG))return null;try{const s=atob(t.slice(SMV.TAG.length)),b=Uint8Array.from(s,c=>c.charCodeAt(0)),o=JSON.parse(new TextDecoder().decode(await pipe(b,new DecompressionStream('gzip'))));
  if(!o||!o['neon-orbit-profile'])return null;JSON.parse(o['neon-orbit-profile']);for(const k in o)if(!k.startsWith('neon-orbit')||typeof o[k]!=='string')return null;return o;}catch(e){return null;}};
/* the game that's open is put away, o takes its place, the page starts again on it */
SMV.take=async o=>{const B=STORE.raw,old={};for(const k of STORE.keys())if(k!==SMV.OLD){const t=B.get(k);if(t!=null)old[k]=t;}B.set(SMV.OLD,JSON.stringify(old));STORE.lock=true;
  try{for(const k in o)B.set(k,o[k]);for(const k in old)if(!(k in o))B.del(k);}catch(e){for(const k in o)if(!(k in old))B.del(k);for(const k in old)B.set(k,old[k]);STORE.lock=false;throw e;}location.reload();};
const row=document.createElement('div');row.className='smv';row.innerHTML='<b>Your save</b><button id="smvC">Copy save</button>'+(SMV.app?'<button id="smvL">Load save</button>':'')+'<span class="mnote" id="smvN" role="status"></span><textarea id="smvT" hidden spellcheck="false" aria-label="Your save as text"></textarea>';$('menuGame').appendChild(row);
const note=t=>{$('smvN').textContent=t;},box=$('smvT');for(const n of['keydown','keyup','keypress'])box.addEventListener(n,e=>{if(e.key!=='Escape')e.stopPropagation();});
$('smvC').onclick=async()=>{try{flush();saveProfile();const t=await SMV.pack();let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){box.hidden=false;box.value=t;box.focus();box.select();try{ok=document.execCommand('copy');}catch(e2){}if(ok){box.hidden=true;box.value='';}}
  note(ok?'Copied. In the Windows game: Settings, Load save':'Press Ctrl+C to copy the text below');}catch(e){console.warn(e);note('That didn’t work. Your game is unchanged');}};
if(SMV.app){let got=null;const go=async(b,o)=>{if(!armed2(b,'Replace this game? Click again')){got=o;return;}got=null;note('Loading…');try{await SMV.take(o);}catch(x){console.warn(x);note('That didn’t work. Your game is unchanged');}};
$('smvL').onclick=async e=>{const b=e.target;/* his game is put away while he visits a friend */if(COV.on){note('Fly home first');return;}/* the second click: at once, a big save takes a while to unpack */if(got&&armed===b)return go(b,got);let t=box.hidden?'':box.value;if(!t)try{t=await navigator.clipboard.readText();}catch(e2){}const o=await SMV.open(t||'');
  if(!o){box.hidden=false;box.value='';box.focus();note('No save found. Press Copy save in the online game first, or paste it here and press Load save again');return;}
  note('');go(b,o);};}}
