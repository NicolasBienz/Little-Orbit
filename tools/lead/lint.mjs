// names used but never defined, and names declared in more than one file of src/js (they share one scope): node tools/lead/lint.mjs   (or sh tools/lead/lint.sh)
// Each file is read on its own, so it's quick, needs little memory, and works even when the whole doesn't parse. Needs eslint (npm i -g eslint): acorn and eslint-scope come with it.
import fs from'fs';import{execSync}from'child_process';import{createRequire}from'module';
const rq=createRequire(fs.realpathSync(execSync('which eslint').toString().trim())),acorn=rq('acorn'),scope=rq('eslint-scope'),D=new URL('../../src/js/',import.meta.url).pathname,at={},use={};
const G=new Set(('window document navigator location history localStorage sessionStorage console performance Math JSON Object Array String Number Boolean Symbol Map Set WeakMap WeakSet Date Promise Proxy Reflect RegExp Error TypeError RangeError Infinity NaN undefined isNaN isFinite parseInt parseFloat '+
 'encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape eval globalThis Function BigInt Intl atob btoa structuredClone crypto TextEncoder TextDecoder Float32Array Float64Array Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array Int32Array ArrayBuffer DataView '+
 'setTimeout clearTimeout setInterval clearInterval setImmediate requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback queueMicrotask fetch Request Response Headers URL URLSearchParams Blob File FileReader FormData Image Audio AudioContext OfflineAudioContext webkitAudioContext '+
 'AudioBuffer AudioParam GainNode MediaRecorder MediaStream HTMLElement HTMLCanvasElement HTMLVideoElement HTMLImageElement HTMLInputElement HTMLTextAreaElement HTMLSelectElement Element Node NodeList Event CustomEvent KeyboardEvent MouseEvent PointerEvent WheelEvent TouchEvent MutationObserver ResizeObserver '+
 'IntersectionObserver getComputedStyle matchMedia innerWidth innerHeight devicePixelRatio addEventListener removeEventListener dispatchEvent alert confirm prompt open close focus screen Worker SharedArrayBuffer Atomics WebGL2RenderingContext WebGLRenderingContext ImageData ImageBitmap createImageBitmap OffscreenCanvas '+
 'DOMParser XMLSerializer DOMMatrix DOMRect Path2D CSS FontFace FontFaceSet BroadcastChannel MessageChannel AbortController DecompressionStream CompressionStream ReadableStream WeakRef FinalizationRegistry arguments caches indexedDB self top parent frames name event visualViewport scrollTo Option '+
 'ASSET claude').split(' '));/* ASSET: src/loader.js; claude: the page on claude.ai */
const names=p=>!p?[]:p.type==='Identifier'?[p.name]:p.type==='ObjectPattern'?p.properties.flatMap(q=>names(q.value||q.argument)):p.type==='ArrayPattern'?p.elements.flatMap(names):p.type==='AssignmentPattern'?names(p.left):p.type==='RestElement'?names(p.argument):[];
const gt=new Set();let bad=0;
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')).sort()){let s=fs.readFileSync(D+f,'utf8');if(f.startsWith('00-'))s+='\n}';if(f.startsWith('14-'))s='{'+s;let A;
  try{A=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true,ranges:true});}catch(e){console.log(f,'does not parse alone:',e.message);bad++;continue;}
  for(const m of s.matchAll(/\b(?:globalThis|window)\.([A-Za-z_$][\w$]*)\s*=[^=]/g))gt.add(m[1]);
  const M=scope.analyze(A,{ecmaVersion:2022,sourceType:'module'}),mod=M.globalScope.childScopes[0],tops=[mod];if(/^(00-|14-)/.test(f)){/* the block that holds the whole game opens in 00 and closes in 14 */for(const c of mod.childScopes)if(c.type==='block'&&c.block===A.body.find(n=>n.type==='BlockStatement'&&n.range[1]-n.range[0]>s.length*.5))tops.push(c);}
  for(const t of tops)for(const v of t.variables){const d=v.defs[0];if(!d)continue;(at[v.name]=at[v.name]||{})[f]=v.defs.length>1&&d.type==='Variable'?'twice':d.type;if(v.defs.length>1)console.log(`declared twice in ${f}: ${v.name} (lines ${v.defs.map(q=>q.name.loc.start.line)})`);}
  for(const r of M.globalScope.through){const n=r.identifier;/* typeof x is allowed */if(s.slice(Math.max(0,n.range[0]-7),n.range[0]).replace(/[\s(]/g,'').endsWith('typeof'))continue;const u=use[n.name]=use[n.name]||{n:0,f,l:n.loc.start.line};u.n++;}}
const L=Object.entries(at).filter(([,v])=>Object.keys(v).length>1);
for(const[x,v]of L)console.log('declared in two files (the later one wins without a word):',x,'·',Object.keys(v).join(' · '));
const U=Object.entries(use).filter(([x])=>!at[x]&&!G.has(x)&&!gt.has(x));
for(const[x,u]of U)console.log(`not defined: ${x} · ${u.n}× · first ${u.f}:${u.l}`);
console.log(`declared twice: ${L.length} · not defined: ${U.length} (fine when the use stands behind a typeof)${bad?' · files that do not parse: '+bad:''}`);
