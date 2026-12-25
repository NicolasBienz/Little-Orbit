/* ---------- the game's files (models, pictures, sounds) ----------
   They sit beside the page (models/, images/, sounds/) and are fetched from here; build.py writes the list in. Names are 'kind/name': model/tree, img/ps_killer, snd/ui-click, far/magic, food/ramen, deco/hlrifle_lite.
   ASSET.start()    everything the game can't start without (models, pictures, the cartoon font), with the progress on the loading screen
   ASSET.has(k)     is there such a file · ASSET.names('snd') all of a kind
   ASSET.bytes(k)   its bytes if they're here already (an ArrayBuffer, yours to keep), else null
   ASSET.load(k)    a promise of its bytes; goes ahead of whatever is being fetched in the background
   ASSET.free(k)    let its bytes go once they've been used
   ASSET.uri(n)     picture n as a data: address, for <img> and CSS ('' if there's no such picture); works from any file, however early (imgUri in 12zs is the same)
   ASSET.code()     runs the game's own code: game.js beside the page or, on claude.ai where room is short, 'code/game' out of a pack (unpacked here, then handed to the browser as a module)
   ASSET.rest()     quietly fetches the others in the background (not the ones in LATER: big and only wanted in one place) */
/*@unmodel*/window.ASSET=(()=>{
  const LIST=/*@list*/{}/*list@*/,BOOT=['code','model','img'],LATER=/^snd\/music-(boss|berg)|^img\/fl_(?!icons)/,AT_ONCE=8;
  const got={},jobs={},uris={},used={},queue=[];let busy=0,sum=0,done=0;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)),boot=()=>document.getElementById('boot');
  /* on claude.ai (build.py --artifact) models, pictures and sounds come in packs: json files of {'kind/name': its bytes as text} (models gzipped first: LIST's third number is 2; models packed by tools/packmodel.mjs before that: 3, src/unmodel.js unpacks them), because .glb files aren't served there */
  const packs={};
  async function get(url){const r=await fetch(url);if(!r.ok)throw new Error(r.status+' '+url);return r;}
  /* bytes written as text: `text` in build.py explains it */
  const DIG=new Uint16Array(2048),R=/*@pairs*/[]/*pairs@*/;{let n=0;for(let c=32;c<127;c++)if(c!==34&&c!==92)DIG[c]=n++;n*=n;for(let i=0;i<R.length;i+=2)for(let k=0;k<R[i+1];k++)DIG[R[i]+k]=n++;}
  /* without those letters (DENSE false in build.py): base85 as Python's b85encode writes it, 5 letters for 4 bytes */
  const A85=new Uint8Array(128);[...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~'].forEach((c,i)=>A85[c.charCodeAt(0)]=i);
  function un85(s){const n=s.length,u=new Uint8Array(Math.floor(n*4/5)),c=i=>i<n?A85[s.charCodeAt(i)]:84;for(let i=0,o=0;i<n;i+=5,o+=4){const v=(((c(i)*85+c(i+1))*85+c(i+2))*85+c(i+3))*85+c(i+4);u[o]=v/16777216;u[o+1]=v>>>16;u[o+2]=v>>>8;u[o+3]=v;}return u;}
  function bin(s){if(!R.length)return un85(s);const n=s.length,u=new Uint8Array(Math.ceil(n*5/3)),dig=()=>{const c=s.charCodeAt(i++);return c<128?DIG[c]*93+DIG[s.charCodeAt(i++)]:DIG[c];};let i=1,o=0;while(i<n){const h=dig(),v=(h*10322+dig())*10322+dig(),l=v>>>0;u[o]=v/4294967296;u[o+1]=l>>>24;u[o+2]=l>>>16;u[o+3]=l>>>8;u[o+4]=l;o+=5;}return u.slice(0,o-s[0]);}
  async function unpack(url,k,zip){const P=await(packs[url]=packs[url]||get(url).then(r=>r.json()).catch(e=>{delete packs[url];throw e;}));const u=bin(P[k]);delete P[k];if(!zip)return u.buffer;const b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(zip<3)return b;
    const D=(await import('./vendor/three/addons/libs/meshopt_decoder.module.js')).MeshoptDecoder;await D.ready;return unmodel(new Uint8Array(b),D);}
  async function fetchIt(k){const[url,size,packed]=LIST[k];for(let n=0;;n++){try{const b=packed?await unpack(url,k,packed>1&&packed):await(await get(url)).arrayBuffer();if(b.byteLength!==size)throw new Error('only part of '+url+' arrived');return b;}
    catch(e){if(n>=3)throw e;await sleep(400*Math.pow(3,n));}}}
  function pump(){while(busy<AT_ONCE&&queue.length){const j=queue.shift();busy++;fetchIt(j.k).then(b=>{got[j.k]=b;j.ok(b);},e=>{delete jobs[j.k];j.no(e);}).finally(()=>{busy--;pump();});}}
  function load(k,back){if(!LIST[k])return Promise.reject(new Error('no such file: '+k));if(got[k])return Promise.resolve(got[k]);
    const J=jobs[k];if(J){if(!back){const i=queue.indexOf(J);if(i>0)queue.unshift(queue.splice(i,1)[0]);}return J.p;}
    const j=jobs[k]={k};j.p=new Promise((ok,no)=>{j.ok=ok;j.no=no;});back?queue.push(j):queue.unshift(j);pump();return j.p;}
  const free=k=>{delete got[k];delete jobs[k];used[k]=1;};
  const kind=k=>k.slice(0,k.indexOf('/')),names=t=>Object.keys(LIST).filter(k=>kind(k)===t).map(k=>k.slice(t.length+1));
  return{has:k=>!!LIST[k],names,load,bytes:k=>got[k]||null,free,uri(n){const k='img/'+n;if(uris[n]!==undefined)return uris[n];if(!got[k])return'';const u=new Uint8Array(got[k]);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
      free(k);return uris[n]='data:image/webp;base64,'+btoa(s);},
    async start(){const must=Object.keys(LIST).filter(k=>BOOT.includes(kind(k))&&!/^img\/(pt_|fs_|pn_|fl_(?!icons))/.test(k)/* the paths' pictures can come later (12w8), a floor's when it's first seen (01c) */);for(const k of must)sum+=LIST[k][1];const text=boot().textContent;
      const font=Promise.race([Promise.all([document.fonts.load('600 16px Fredoka'),document.fonts.load('16px "Orbit Icons"','📍')]).catch(()=>{}),sleep(4000)]);
      await Promise.all(must.map(k=>load(k,1).then(()=>{done+=LIST[k][1];const b=boot();if(b)b.textContent=text+' '+Math.floor(done/sum*100)+'%';})));await font;},
    async code(){const k='code/game';if(!LIST[k])return import('./game.js');const b=got[k]||await load(k);free(k);const u=URL.createObjectURL(new Blob([b],{type:'text/javascript'}));
      try{return await import(u);}catch(e){if(!/module/i.test(e.message)||!/fetch|load|import/i.test(e.message))throw e;/* a page that may not run code from a blob: the same as a script of the page itself */
        return new Promise((ok,no)=>{const s=document.createElement('script'),end=f=>x=>{removeEventListener('error',bad);f(x);},bad=end(x=>no(x.error||new Error(x.message)));ASSET.ran=end(ok);addEventListener('error',bad);s.type='module';s.textContent=new TextDecoder().decode(b)+'\n;ASSET.ran();';document.head.append(s);});}
      finally{URL.revokeObjectURL(u);}},
    rest(){for(const k in LIST)if(!LATER.test(k)&&!got[k]&&!jobs[k]&&!used[k]/* what the start has read already isn't fetched again */)load(k,1).catch(e=>console.warn(e.message));},
    fail(e){console.error(e);ASSET.failed=e;const b=boot();if(b)b.textContent=e.inGame?'Something went wrong while starting Little Orbit. Reload the page to try again. ('+e.message+')':location.protocol==='file:'?'Little Orbit can’t start from a double-clicked file. Run “python3 -m http.server” in its folder and open localhost:8000':'Little Orbit couldn’t load. Check your connection and reload the page.';}};
})();
