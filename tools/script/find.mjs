/* Every string of src/js and src/loader.js, and the words of src/page.html and desktop/splash.html (the first window of the Windows game), that could be read by a player, with where it stands and what it is handed to.
   node tools/script/find.mjs [file or part of its name] [word]     prints file:line.n  context  text
   collect() gives all strings (a chain of + is one string, `${…}` and variables in it are holes), isText(e) says which of them look like language.
   check.mjs builds on it. Needs eslint (npm i -g eslint): acorn comes with it, as in tools/lead/lint.mjs. */
import fs from'fs';import{execSync}from'child_process';import{createRequire}from'module';import{pathToFileURL}from'url';
export const SRC=new URL('../../src/js/',import.meta.url).pathname;
const rq=createRequire(fs.realpathSync(execSync('which eslint').toString().trim())),acorn=rq('acorn');
const name=n=>!n?'':n.type==='Identifier'?n.name:n.type==='MemberExpression'?name(n.object)+'.'+(n.computed?'[]':n.property.name||''):n.type==='CallExpression'?name(n.callee)+'()':n.type==='ChainExpression'?name(n.expression):n.type==='ThisExpression'?'this':'';
/* {f file, l line, c column, n which string of that line, ctx what it's handed to ('fn:pipTalk>pipSay(0)'), p parts: text or {h:'expression'}} */
export function collect(D=SRC,only){const out=[],want=f=>!only||f.includes(only),read=f=>fs.existsSync(D+f)?fs.readFileSync(D+f,'utf8'):'';
 const code=(f,s,l0=0)=>{
  let A;try{A=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true,ranges:true});}catch(e){console.error(f,'does not parse:',e.message);return;}
  const mine=[],add=(n,p,ctx,sub)=>{const q=[];/* '{name}' in a line is filled in later: a hole too */p=p.flatMap(x=>typeof x==='string'&&/\{[a-z]\w{0,11}\}/i.test(x)&&!/[;=]/.test(x)?x.split(/(\{[a-z]\w{0,11}\})/i).filter(Boolean).map(y=>/^\{\w+\}$/.test(y)?{h:y}:y):[x]);for(const x of p)if(typeof x==='string'&&typeof q[q.length-1]==='string')q[q.length-1]+=x;else q.push(x);mine.push({f,l:n.loc.start.line+l0,c:n.loc.start.column+(sub||0)*1e-3,r:n.range,ctx,p:q});};
  const src=n=>s.slice(...n.range),isStr=n=>n.type==='Literal'&&typeof n.value==='string'||n.type==='TemplateLiteral',plus=n=>n.type==='BinaryExpression'&&n.operator==='+';
  const leaves=n=>plus(n)?[...leaves(n.left),...leaves(n.right)]:[n];
  const parts=(L,ctx,inner)=>{const p=[];for(const n of L){if(n.type==='Literal'&&typeof n.value==='string')p.push(n.value);else if(n.type==='TemplateLiteral')n.quasis.forEach((q,i)=>{p.push(q.value.cooked??q.value.raw);if(i<n.expressions.length){p.push({h:src(n.expressions[i])});inner.push(n.expressions[i]);}});else{p.push({h:src(n)});inner.push(n);}}return p;};
  const walk=(n,ctx)=>{if(!n||typeof n.type!=='string')return;const on=x=>walk(x,ctx);
   if(plus(n)){const L=leaves(n);if(L.some(isStr)){const inner=[];add(n,parts(L,ctx,inner),ctx);for(const x of inner)walk(x,ctx+'>hole');return;}}
   /* 'Hey!|Hello you!|Nice hat.' is three lines */if(n.type==='Literal'&&typeof n.value==='string'&&n.value.includes('|')){const L=n.value.split('|');if(L.every(t=>/\S/.test(t))&&L.filter(t=>/[!?.…]$/.test(t.trim())).length>L.length*.6){L.forEach((t,i)=>add(n,[t],ctx+'>split',i));return;}}
   if(isStr(n)){const inner=[];add(n,parts([n],ctx,inner),ctx);for(const x of inner)walk(x,ctx+'>hole');return;}
   if(n.type==='TaggedTemplateExpression'){walk(n.quasi,ctx+'>'+name(n.tag)+'`');return;}
   if(n.type==='CallExpression'||n.type==='NewExpression'){const c=n.callee,nm=name(c);
    if(c.type==='MemberExpression'&&c.object.type==='Literal'&&typeof c.object.value==='string'&&c.property.name==='split'&&n.arguments[0]?.type==='Literal'&&n.arguments[0].value){c.object.value.split(n.arguments[0].value).forEach((t,i)=>add(c.object,[t],ctx+'>split',i));return;}
    walk(c,ctx);n.arguments.forEach((a,i)=>walk(a,ctx+'>'+nm+'('+i+')'));return;}
   if(n.type==='VariableDeclarator'){on(n.id);walk(n.init,ctx+'>='+(n.id.name||'{}'));return;}
   if(n.type==='FunctionDeclaration'){for(const p of n.params)on(p);walk(n.body,ctx+'>fn:'+(n.id?.name||''));return;}
   if(n.type==='AssignmentExpression'){on(n.left);walk(n.right,ctx+'>='+name(n.left));return;}
   if(n.type==='Property'||n.type==='MethodDefinition'||n.type==='PropertyDefinition'){if(n.computed)on(n.key);walk(n.value,ctx+'>.'+(n.key.name??n.key.value??''));return;}
   if(n.type==='BinaryExpression'&&/^[=!]==?$/.test(n.operator)){walk(n.left,ctx+'>==');walk(n.right,ctx+'>==');return;}
   if(n.type==='SwitchCase'){walk(n.test,ctx+'>==');n.consequent.forEach(on);return;}
   if(n.type==='MemberExpression'&&n.computed){on(n.object);walk(n.property,ctx+'>[]');return;}
   if(n.type==='ImportDeclaration'||n.type==='ExpressionStatement'&&n.directive)return;
   for(const k in n){if(k==='type'||k==='loc'||k==='range'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))for(const x of v)on(x);else if(v&&typeof v.type==='string')on(v);}};
  walk(A,'');
  mine.sort((a,b)=>a.l-b.l||a.c-b.c||b.r[1]-a.r[1]);let l=0,i=0;for(const e of mine){if(e.l!==l){l=e.l;i=0;}e.n=++i;out.push(e);}};
 for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')&&want(f)).sort())/* the block that holds the whole game opens in 00 and closes in 14 */code(f,(f.startsWith('14-')?'{':'')+read(f)+(f.startsWith('00-')?'\n}':''));
 if(want('loader.js'))code('loader.js',read('../loader.js'));
 /* the words of src/page.html (main menu, loading picture, Esc menu) and of the Windows game's first window; ctx = the ids they stand in */
 for(const p of['../page.html','../../desktop/splash.html']){const f=p.replace(/.*\//,''),s=read(p),st=[];if(!s||!want(f))continue;let l=1,n=0,last=0;for(const m of s.matchAll(/<!--[\s\S]*?-->|<![a-z][^>]*>|<(script|style)\b[\s\S]*?<\/\1>|<\/?([a-z][\w-]*)([^<>]*)>|[^<]+/gi)){const t=m[0],at=m.index;l+=s.slice(last,at).split('\n').length-1;last=at;if(m[1]==='script'&&f!=='page.html')code(f,t.replace(/^<[^>]*>|<\/script>$/g,''),l-1);if(m[2]){const g=m[2].toLowerCase();if(t[1]==='/'){const i=st.map(x=>x.g).lastIndexOf(g);if(i>=0)st.length=i;}else if(!/\/>$/.test(t)&&!/^(input|br|img|link|meta|hr)$/.test(g))st.push({g,id:(t.match(/\bid="([^"]+)"/)||t.match(/\bdata-m="([^"]+)"/)||[])[1]});}
   else if(t[0]!=='<'&&/\S/.test(t))out.push({f,l,c:0,n:++n,ctx:'page'+st.map(x=>x.id?'>#'+x.id:'').join('')+'>'+(st[st.length-1]?.g||''),p:[t.trim()],r:[at,at+t.length]});}}
 return out;}
export const show=(e,H=h=>'${'+h+'}')=>e.p.map(x=>typeof x==='string'?x:H(x.h)).join('');
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',middot:'·',hellip:'…',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',times:'×',ndash:'–',mdash:'—',deg:'°',thinsp:' ',shy:''};
/* how two texts are compared: no tags, no entities, plain quotes, single spaces */
export const norm=t=>t.replace(/<br\s*\/?>/gi,' ').replace(/<\/?[a-z][^<>]*>/gi,'').replace(/&#(\d+);/g,(m,d)=>String.fromCharCode(d)).replace(/&([a-z]+);/gi,(m,k)=>ENT[k]??m).replace(/[’‘ʼ]/g,"'").replace(/[“”„]/g,'"').replace(/…/g,'...').replace(/[–—]/g,'-').replace(/[\s\u00a0\u2009\u202f]+/g,' ').trim();
/* does it look like something to read? two words, or one with a sentence's mark behind it; not code, css, a font, names of files or colours */
export const isText=e=>{const t=norm(show(e,()=>'\u0001'));if(!/[A-Za-zÀ-ÿ]{2}/.test(t)||/^#[0-9a-f]{3,8}$/i.test(t))return false;
 if(/[{}]|;\s*$|;[a-z-]+:|=>|\bvec[234]\b|gl_|#define|\bfloat |\breturn\b.*;|\bvar\(--|rgba?\(|\bpx\b|^\s*[.#][A-Za-z][\w-]*([ ,.:>#[]|$)|^https?:|=\s*"|\.(js|glb|mp3|webp|png|bin|json)$|\b\d{3} \d+px\b|system-ui|sans-serif|,\s?serif|monospace/.test(t.replace(/\u0001/g,''))||!/\s/.test(t)&&/[a-z\u0001][_\/][a-z\u0001]/i.test(t)||/* sounds, transforms, lists of codes */(/(^|[+|] ?)[a-z]+-[\w-]+(\|[\w-]+)* (r|o|~)?\.?\d/.test(t)||/^(-?[A-G][#b]?[\dmaj]*(:[\d.]+)?|-(:[\d.]+)?|[ |]+)+$|^[a-z]+(:[a-z0-9]+)+$|^(translate|rotate|scale|blur|brightness|matrix|skew)[XYZ3d]*\(|^\(pointer|^[A-Z0-9]{1,6}(,[A-Z0-9]{1,6})+$/.test(t)))return false;
 const w=t.replace(/\u0001/g,' ').match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*/g)||[];
 if(w.length>=2){if(/^[a-z0-9_$ .,:|/()*+>~\u0001-]+$/.test(t)&&w.filter(x=>/^[a-z]{2,}$/.test(x)).length<2)return false;return true;}
 return w.length===1&&(/^\W*[A-ZÀ-Ý¡¿][a-zà-ÿ']+[!?.]+"?$/.test(t)||/^"?[A-Za-z' ]+[!?]"?$/.test(t));};
/* the pages: what's written with a stroke before it or as &lt; */
export const un=t=>t.replace(/\\([\\*_`~+#>.|-])/g,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
/* the quotes of one page: [line number, text] */
export function quotes(t){const out=[],L=t.split('\n');const ital=s=>s.replace(/\\\*/g,'\u0003').replace(/\*\*[^*]+\*\*/g,m=>/^\*\*[^*]*:\*\*$/.test(m)?'':m).replace(/\*[^*]+\*/g,'\u0004').replace(/\u0003/g,'\\*');
 L.forEach((s,i)=>{if(!s.trim()||/^#|^<|^\|?\s*:?-{3}/.test(s.trim())||s.includes('[Index](../README.md)')/* the line of links that index.mjs writes */)return;const cell=x=>{x=ital(x.replace(/^\s*((- )+|\d+\. )/,'')).replace(/^[\s\u0004]+|[\s\u0004]+$/g,'');if(!x)return;out.push([i+1,un(x)]);};
  if(s.trim().startsWith('|')){if(/^\s*\|[\s:|-]+\|\s*$/.test(L[i+1]||''))return;/* the table's head */s.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).forEach(cell);}else cell(s);});return out;}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const[,,f,q]=process.argv;for(const e of collect(SRC,f))if(isText(e)){const t=show(e);if(!q||t.toLowerCase().includes(q.toLowerCase()))console.log(`${e.f}:${e.l}.${e.n}  ${e.ctx.split('>').slice(-2).join('>')}  ${t.replace(/\s+/g,' ')}`);}}
