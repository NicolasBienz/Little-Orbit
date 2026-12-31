/* What friends cost the HOST's game on the planet that stands open (meant for a big real save), without a second game: a guest is an empty frame in this page with wire.js alone. He knocks, asks for the planet, says he's there and sends the host's own pose back twelve times a second.
   In a page of tools/friends/serve.py (wire.js is there already), after tools/lead/fast.js and tools/friends/world.js:
     HCG(n)     so many guests from now on (0 sends all home; the planet is opened when it isn't)         HCGS()   how many are in, how much came to each
     HCP() from now on every one of CO.tick, CO.pulse and what comes in is timed; HCPR() = the list: times called, ms in all, the longest one
     HCM(k=300) starts to measure k frames without drawing, HCR() = what came out so far: frames, ms mean, median, worst twentieth, worst; ms a second spent on letters */
(()=>{const G=[],W=window;let row=null,iv=0,M=null,want=0;
const o0=COP.out;const catchRow=()=>{if(COP.out&&!COP.out.hc){const f=COP.out;COP.out=r=>{row=r;f(r);};COP.out.hc=1;}};
const add=()=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9px;width:1px;height:1px';document.body.append(f);const w=f.contentWindow,g={f,in:0,n:0,b:0,st:'',i:G.length};G.push(g);if(!w.LINE_WIRE){g.st='no wire.js in the frame';return;}
  const L={};w.LINE_WIRE(L);w.LINE_WIRE.search=2e4;const u='hostcost'+String(g.i).padStart(8,'0');
  g.L=L.join(CO.see().code,{v:CO.V,n:'Guest '+(g.i+1),u,l:{}},{state:(s,why)=>{g.st=s+(why?' '+why:'');if(s==='open'&&!g.w){g.w=1;g.L.send('r',{k:'want',d:1});}},msg:(ch,m)=>{g.n++;if(m&&m.k==='pl'){g.pl=JSON.stringify(m.d).length;g.L.send('r',{k:'here',d:1});g.in=1;}else g.b+=JSON.stringify(m).length;}});};
W.HCG=n=>{catchRow();if(!CO.role)CO.open();want=n;clearInterval(iv);iv=setInterval(()=>{if(CO.st!=='open')return;while(G.length>want){const g=G.pop();if(g.L)g.L.close();g.f.remove();}if(G.length<want&&(!G.length||G[G.length-1].in))add();
    if(row)for(const g of G)if(g.in){const r=[...row];r[0]=Math.round(CO.now?CO.now():Date.now());g.L.send('u',{k:'p',d:r});}},83);return CO.st+' '+G.length;};
W.HCGS=()=>JSON.stringify([CO.st,G.map(g=>[g.st,g.in,g.pl||0,g.n,g.b])]);
const NO=()=>{};
W.HCM=(k=300)=>{catchRow();const T=[],r=renderer.render;let t0=performance.now();M={k,T,t0,done:0};const s=setInterval(()=>{const n=performance.now(),d=Math.min(.1,(n-t0)/1000);t0=n;renderer.render=NO;try{STEP(1,Math.max(.012,d));}finally{renderer.render=r;}T.push(performance.now()-n);if(T.length>=k){clearInterval(s);M.done=1;}},16);return'measuring';};
W.HCR=()=>{if(!M)return'nothing';const s=[...M.T].sort((a,b)=>a-b),q=p=>s.length?s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(1):'-';return(M.done?'done ':'')+s.length+' frames · mean '+(s.reduce((a,b)=>a+b,0)/Math.max(1,s.length)).toFixed(2)+' · median '+q(.5)+' · 95 % '+q(.95)+' · worst '+q(.999);};
const Q=new Map(),tim=(n,f)=>function(...a){const t=performance.now();try{return f.apply(this,a);}finally{const d=performance.now()-t,q=Q.get(n)||Q.set(n,[0,0,0]).get(n);q[0]++;q[1]+=d;q[2]=Math.max(q[2],d);}};let on=0;
W.HCP=()=>{Q.clear();if(on)return'again from nothing';on=1;for(const w of['tick','pulse'])CO[w].forEach((f,i)=>{CO[w][i]=tim(w+' '+i+' '+String(f).replace(/\s+/g,' ').slice(0,70),f);});if(CO.msg)CO.msg=tim('msg',CO.msg);COW.pack=tim('COW.pack',COW.pack);return'timed';};
W.HCPR=()=>[...Q].sort((a,b)=>b[1][1]-a[1][1]).map(([n,q])=>q[0]+'× '+q[1].toFixed(1)+' ms · longest '+q[2].toFixed(1)+' · '+n).join('\n');
return'HCG HCGS HCM HCR HCP HCPR';})()
