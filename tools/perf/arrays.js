/* which big lists of numbers are alive, and who made them (page file: load it before the flights): ARRS(20) = by the line of calls that made them, MB; ARRG() = only those no shape uses */
(()=>{const L=[],st=()=>(new Error().stack||'').split('\n').slice(3,40).map(l=>(l.match(/at (?:new )?([\w$.*<> ]+?) \(/)||[])[1]).filter(n=>n&&!/^(window\.|Object\.|Proxy|Reflect|Module)/.test(n)).slice(0,7).join(' <');
 const add=r=>{if(r.byteLength>1e5)L.push([new WeakRef(r.buffer),r.byteLength,st(),r.constructor.name]);return r;};
 for(const n of['Float32Array','Uint8Array','Uint16Array','Uint32Array','Int16Array','Int8Array','Int32Array','Float64Array','Uint8ClampedArray','ArrayBuffer']){const T=globalThis[n];
  if(n!=='ArrayBuffer'){const s=T.prototype.slice;Object.defineProperty(T.prototype,'slice',{value:function(...a){return add(s.apply(this,a));},configurable:true,writable:true});}
  globalThis[n]=new Proxy(T,{construct(t,a,nt){const r=Reflect.construct(t,a);if(n==='ArrayBuffer')return r;return a[0]instanceof ArrayBuffer?(r.byteLength>1e5?add(r):r):add(r);}});}
 /* three.js compares a list's constructor with these names */for(const n of['Float32Array','Uint8Array','Uint16Array','Uint32Array','Int16Array','Int8Array','Int32Array','Float64Array','Uint8ClampedArray'])Object.defineProperty(globalThis[n].prototype,'constructor',{value:globalThis[n],configurable:true,writable:true});
 window.ARRS=(k=20,noGeo)=>{const M=new Map(),seen=new Set(),G=new Set();let tot=0;if(noGeo&&window.TRIPGEO)for(const b of window.TRIPGEO())G.add(b);
  for(const[w,b,s,n]of L){const q=w.deref();if(!q||seen.has(q)||G.has(q))continue;seen.add(q);const e=M.get(s+' '+n)||[0,0];e[0]+=q.byteLength;e[1]++;tot+=q.byteLength;M.set(s+' '+n,e);}
  return'alive '+(tot/1048576).toFixed(0)+' MB\n'+[...M].sort((a,b)=>b[1][0]-a[1][0]).slice(0,k).map(([s,e])=>(e[0]/1048576).toFixed(1)+' MB '+e[1]+'x '+s).join('\n');};})();'ok'
