/* ---------- the game's files (models, pictures, sounds) ----------
   They sit beside the page (models/, images/, sounds/) and are fetched from here; build.py writes the list in. Names are 'kind/name': model/tree, img/ps_killer, snd/ui-click, far/magic, food/ramen, deco/hlrifle_lite.
   ASSET.start()    everything the game can't start without (the group 'start' of NEED in build.py, the cartoon font), with the progress on the loading screen: a bar of the bytes that have really arrived.
                    A picture is NOT waited for unless 'start' names it: a new family of pictures comes after the title by itself
   ASSET.has(k)     is there such a file · ASSET.names('snd') all of a kind
   ASSET.bytes(k)   its bytes if they're here already (an ArrayBuffer, yours to keep), else null
   ASSET.load(k)    a promise of its bytes; goes ahead of whatever is being fetched in the background
   ASSET.free(k)    let its bytes go once they've been used
   ASSET.uri(n)     picture n as a data: address, for <img> and CSS ('' if there's no such picture); works from any file, however early (imgUri in 12zs is the same). If it isn't here yet: a clear dot that asks for it and
                    turns into the picture on the page by itself. Don't keep that address (ASSET.here(n) tells), and never draw it on a canvas or give it to a texture: use ASSET.when
   ASSET.when(n,f)  f(address of picture n), at once if it's here, else as soon as it has come (a lost connection is tried again until it works)
   ASSET.owe(n)     the same clear dot for a picture the game draws itself but can't yet; ASSET.give(n,address) hands it in
   ASSET.code()     runs the game's own code: game.js beside the page or, on claude.ai where room is short, 'code/game' out of a pack (unpacked here, then handed to the browser as a module)
   ASSET.rest()     quietly fetches the others in the background, group by group (not 'floor' and 'late': big and only wanted in one place) */
window.ASSET=(()=>{
  const LIST=/*@list*/{}/*list@*/,SIZE=/*@sizes*/{}/*sizes@*//* bytes of each pack */,[NEED,ORDER]=/*@need*/[]/*need@*/,GRP=NEED.map(([g,r])=>[g,new RegExp(r)]),need=k=>GRP.find(g=>g[1].test(k))[0]/* its group, NEED in build.py: when it's needed */,AT_ONCE=8;
  const got={},jobs={},uris={},used={},queue=[],here={}/* the start's files: bytes of each that have arrived */;let busy=0,sum=0,most=0;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)),boot=()=>document.getElementById('boot');
  /* on claude.ai (build.py --artifact) models, pictures and sounds come in packs. Models: json files of {'kind/name': its bytes as text} (gzipped first: LIST's third number is 2), because .glb files aren't served there */
  const packs={};
  async function get(url){const r=await fetch(url);if(!r.ok)throw new Error(r.status+' '+url);if(!(url in here)||!r.body)return r;
    here[url]=0;return new Response(r.body.pipeThrough(new TransformStream({transform(c,o){here[url]+=c.length;bar();o.enqueue(c);}})));}
  /* never backwards, also when a file has to be fetched again */
  function bar(){let n=0;for(const u in here)n+=here[u];const v=Math.min(100,Math.floor(n/sum*100)),e=v>most&&document.querySelector('#boot .lb');if(e){most=v;e.style.setProperty('--p',v);e.setAttribute('aria-valuenow',v);}}
  const say=s=>{const b=boot();if(b)b.textContent=s;};
  /* bytes written as text: `text` in build.py explains it */
  const DIG=new Uint16Array(2048),R=/*@pairs*/[]/*pairs@*/;{let n=0;for(let c=32;c<127;c++)if(c!==34&&c!==92)DIG[c]=n++;n*=n;for(let i=0;i<R.length;i+=2)for(let k=0;k<R[i+1];k++)DIG[R[i]+k]=n++;}
  /* without those letters (DENSE false in build.py): base85 as Python's b85encode writes it, 5 letters for 4 bytes */
  const A85=new Uint8Array(128);[...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~'].forEach((c,i)=>A85[c.charCodeAt(0)]=i);
  function un85(s){const n=s.length,u=new Uint8Array(Math.floor(n*4/5)),c=i=>i<n?A85[s.charCodeAt(i)]:84;for(let i=0,o=0;i<n;i+=5,o+=4){const v=(((c(i)*85+c(i+1))*85+c(i+2))*85+c(i+3))*85+c(i+4);u[o]=v/16777216;u[o+1]=v>>>16;u[o+2]=v>>>8;u[o+3]=v;}return u;}
  function bin(s){if(!R.length)return un85(s);const n=s.length,u=new Uint8Array(Math.ceil(n*5/3)),dig=()=>{const c=s.charCodeAt(i++);return c<128?DIG[c]*93+DIG[s.charCodeAt(i++)]:DIG[c];};let i=1,o=0;while(i<n){const h=dig(),v=(h*10322+dig())*10322+dig(),l=v>>>0;u[o]=v/4294967296;u[o+1]=l>>>24;u[o+2]=l>>>16;u[o+3]=l>>>8;u[o+4]=l;o+=5;}return u.slice(0,o-s[0]);}
  async function unpack(url,k,zip){const P=await(packs[url]=packs[url]||get(url).then(r=>r.json()).catch(e=>{delete packs[url];throw e;}));const u=bin(P[k]);delete P[k];return zip?new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():u.buffer;}
  /* small sounds: end to end in one .mp3 (LIST: 3, where it begins). It's let go once all of them have been taken; asked for again, it comes again */
  async function cut(url,at,size){const P=await(packs[url]=packs[url]||get(url).then(r=>r.arrayBuffer()).then(b=>{if(b.byteLength!==SIZE[url])throw new Error('only part of '+url+' arrived');return{b,n:Object.keys(LIST).filter(k=>LIST[k][0]===url).length};}).catch(e=>{delete packs[url];throw e;}));
    const b=P.b.slice(at,at+size);if(!--P.n)delete packs[url];return b;}
  /* small pictures: the frames of one animated .webp (LIST: 4, which frame): `film` in build.py. The n-th frame is found by walking the file, and becomes a .webp of its own again */
  async function still(url,nth){const P=await(packs[url]=packs[url]||get(url).then(r=>r.arrayBuffer()).then(b=>{const v=new DataView(b),at=[];if(b.byteLength<12||v.getUint32(4,true)+8>b.byteLength)throw new Error('only part of '+url+' arrived');
      for(let o=12;o+8<=b.byteLength;){const n=v.getUint32(o+4,true);if(v.getUint32(o)===0x414E4D46/* ANMF */)at.push([o+24,o+8+n]);o+=8+n+(n&1);}return{b,v,at,n:Object.keys(LIST).filter(k=>LIST[k][0]===url).length};}).catch(e=>{delete packs[url];throw e;}));
    if(!P.at[nth])throw new Error('picture '+nth+' is missing in '+url);let[o,end]=P.at[nth],size=12,clear=0;const put=[];
    while(o+8<=end){const t=P.v.getUint32(o),n=P.v.getUint32(o+4,true),m=8+n+(n&1);if(t===0x414C5048/* ALPH */)clear=18;if(t===0x414C5048||t===0x56503820||t===0x5650384C/* VP8, VP8L */){put.push([o,m]);size+=m;}o+=m;}
    const u=new Uint8Array(size+clear),w=new DataView(u.buffer);w.setUint32(0,0x52494646);w.setUint32(4,u.length-8,true);w.setUint32(8,0x57454250);let i=12;
    if(clear){w.setUint32(12,0x56503858);w.setUint32(16,10,true);u[20]=16;u.set(new Uint8Array(P.b,P.at[nth][0]-10,6),24);i=30;}/* VP8X: see-through, and the frame's own width and height */
    for(const[a,m]of put){u.set(new Uint8Array(P.b,a,m),i);i+=m;}if(!--P.n)delete packs[url];return u.buffer;}
  async function fetchIt(k){const[url,size,packed,at]=LIST[k];for(let n=0;;n++){try{const b=packed===3?await cut(url,at,size):packed===4?await still(url,at):packed?await unpack(url,k,packed===2):await(await get(url)).arrayBuffer();if(b.byteLength!==size)throw new Error('only part of '+url+' arrived');return b;}
    catch(e){if(n>=3)throw e;await sleep(400*Math.pow(3,n));}}}
  /* who goes first (back): 0 = somebody waits for it · 1 = wanted soon (what Play and your planet need, then pictures on the screen) · 2 = the rest, quietly, two at a time. None is begun while something more urgent is under way, or they'd share the line */
  const under=[0,0,0];
  function pump(){while(busy<AT_ONCE&&queue.length){const b=queue[0].back;if(b&&under[0]||b>1&&(under[1]||under[2]>1))return;const j=queue.shift();j.lv=b;under[b]++;busy++;fetchIt(j.k).then(b=>{got[j.k]=b;j.ok(b);},e=>{delete jobs[j.k];j.no(e);}).finally(()=>{busy--;under[j.lv]--;pump();});}}
  const line=j=>{let i=0;while(i<queue.length&&queue[i].back<=j.back)i++;queue.splice(i,0,j);};
  function load(k,back=0){if(!LIST[k])return Promise.reject(new Error('no such file: '+k));if(got[k])return Promise.resolve(got[k]);
    const J=jobs[k];if(J){if(back<J.back){J.back=back;const i=queue.indexOf(J);if(i>=0){queue.splice(i,1);line(J);pump();}else if(J.lv>back){under[J.lv]--;under[J.lv=back]++;}}return J.p;}
    const j=jobs[k]={k,back};j.p=new Promise((ok,no)=>{j.ok=ok;j.no=no;});line(j);pump();return j.p;}
  /* a whole group, unless the start has read it already */
  const group=(f,back)=>{for(const[,k]of Object.keys(LIST).map(k=>[ORDER.indexOf(need(k)),k]).filter(e=>f(ORDER[e[0]],e[0])).sort((a,b)=>a[0]-b[0]))if(!got[k]&&!jobs[k]&&!used[k])load(k,back).catch(e=>console.warn(e.message));};
  const free=k=>{delete got[k];delete jobs[k];used[k]=1;};
  const kind=k=>k.slice(0,k.indexOf('/')),names=t=>Object.keys(LIST).filter(k=>kind(k)===t).map(k=>k.slice(t.length+1));
  /* pictures that aren't here yet: DOT+name stands for one (see uri above) */
  const DOT='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#pic=',waits={};
  function uri(n){const k='img/'+n;if(uris[n]!==undefined)return uris[n];if(!got[k]){if(!LIST[k])return'';when(n,u=>sweep(n,u));return DOT+n;}const u=new Uint8Array(got[k]);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
      free(k);return uris[n]='data:image/webp;base64,'+btoa(s);}
  function when(n,f){const k='img/'+n,W=waits[n];if(W){W.push(f);return;}if(!LIST[k]||uris[n]!==undefined||got[k]){f(uri(n));return;}waits[n]=[f];
    const ask=()=>load(k,1).then(()=>{const u=uri(n);for(const g of waits[n].splice(0))try{g(u);}catch(e){console.error(e);}delete waits[n];},e=>{console.warn(e.message);setTimeout(ask,8000);});ask();}
  const owe=n=>{if(uris[n]!==undefined)delete uris[n];if(!waits[n])waits[n]=[u=>sweep(n,u)];return DOT+n;},give=(n,u)=>{uris[n]=u;const W=waits[n]||[];delete waits[n];for(const g of W)try{g(u);}catch(e){console.error(e);}};
  const turn=(e,a,n)=>when(n,u=>{const v=e.getAttribute(a);if(v&&v.includes(DOT+n))e.setAttribute(a,v.replace(DOT+n,u));});
  function sweep(n,u){for(const a of['src','href','style'])for(const e of document.querySelectorAll('['+a+'*="#pic='+n+'"]')){const v=e.getAttribute(a),w=v.split(DOT+n).join(u);/* not a longer name */if(w!==v&&!/^[\w-]/.test(v.split(DOT+n)[1]))e.setAttribute(a,w);}}
  /* an old address put on the page once more */
  document.addEventListener('load',e=>{const t=e.target,a=t.tagName==='IMG'?'src':t.tagName==='image'?'href':'',v=a&&t.getAttribute(a);if(v&&v.startsWith(DOT))turn(t,a,v.slice(DOT.length));},true);
  return{has:k=>!!LIST[k],names,load,bytes:k=>got[k]||null,free,uri,when,owe,give,here:n=>uris[n]!==undefined||!!got['img/'+n],
    async start(){const must=Object.keys(LIST).filter(k=>need(k)==='start');for(const k of must){const u=LIST[k][0];if(!(u in here)){here[u]=0;sum+=SIZE[u]||LIST[k][1];}}
      const font=Promise.race([Promise.all([document.fonts.load('600 16px Fredoka'),document.fonts.load('16px "Orbit Icons"','📍')]).catch(()=>{}),sleep(4000)]);
      await Promise.all(must.map(k=>load(k,1)));await font;for(const u in here)delete here[u];},
    async code(){const k='code/game';if(!LIST[k])return import('./game.js');const b=got[k]||await load(k);free(k);/* the line is free while the code starts: what Play needs, before the pictures the page will ask for */group(g=>g==='play'||g==='things',1);const u=URL.createObjectURL(new Blob([b],{type:'text/javascript'}));
      try{return await import(u);}catch(e){if(!/module/i.test(e.message)||!/fetch|load|import/i.test(e.message))throw e;/* a page that may not run code from a blob: the same as a script of the page itself */
        return new Promise((ok,no)=>{const s=document.createElement('script'),end=f=>x=>{removeEventListener('error',bad);f(x);},bad=end(x=>no(x.error||new Error(x.message)));ASSET.ran=end(ok);addEventListener('error',bad);s.type='module';s.textContent=new TextDecoder().decode(b)+'\n;ASSET.ran();';document.head.append(s);});}
      finally{URL.revokeObjectURL(u);}},
    rest(){group((g,i)=>i<ORDER.indexOf('floor'),2);},
    fail(e){console.error(e);ASSET.failed=e;say(e.inGame?'Something went wrong while starting Little Orbit. Reload the page to try again. ('+e.message+')':location.protocol==='file:'?'Little Orbit can’t start from a double-clicked file. Run “python3 -m http.server” in its folder and open localhost:8000':'Little Orbit couldn’t load. Check your connection and reload the page.');}};
})();
