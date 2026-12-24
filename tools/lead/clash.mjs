// names declared in more than one file of src/js (they share one scope): works even when the whole doesn't parse yet, which is when you need it.  node tools/lead/clash.mjs
import fs from'fs';import path from'path';import{execSync}from'child_process';import{createRequire}from'module';
const bin=fs.realpathSync(execSync('which eslint').toString().trim())/* needs eslint (npm i -g eslint): acorn comes with it */,acorn=createRequire(bin)('acorn'),D=new URL('../../src/js/',import.meta.url).pathname,at={};
const names=p=>!p?[]:p.type==='Identifier'?[p.name]:p.type==='ObjectPattern'?p.properties.flatMap(q=>names(q.value||q.argument)):p.type==='ArrayPattern'?p.elements.flatMap(names):p.type==='AssignmentPattern'?names(p.left):p.type==='RestElement'?names(p.argument):[];
const vars=(n,f)=>{/* var inside blocks and loops reaches the top too */if(!n||typeof n!=='object')return;if(Array.isArray(n)){for(const q of n)vars(q,f);return;}if(/Function|ClassBody/.test(n.type||''))return;if(n.type==='VariableDeclaration'&&n.kind==='var')for(const d of n.declarations)for(const x of names(d.id))f(x,'var');for(const k in n)if(k!=='type'&&typeof n[k]==='object')vars(n[k],f);};
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')).sort()){let s=fs.readFileSync(D+f,'utf8');if(f.startsWith('00-'))s+='\n}';if(f.startsWith('14-'))s='{'+s;let A;
  try{A=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true});}catch(e){console.log(f,'does not parse alone:',e.message);continue;}
  const put=(x,k)=>{((at[x]=at[x]||{})[f]=k);};const B=A.body.flatMap(n=>n.type==='BlockStatement'&&/^(00-|14-)/.test(f)?n.body:[n]);
  for(const n of B){if(n.type==='FunctionDeclaration')put(n.id.name,'function');else if(n.type==='ClassDeclaration')put(n.id.name,'class');else if(n.type==='VariableDeclaration'&&n.kind!=='var')for(const d of n.declarations)for(const x of names(d.id))put(x,n.kind);}
  vars(A,put);}
const L=Object.entries(at).filter(([,v])=>Object.keys(v).length>1);
for(const[x,v]of L)console.log(x,'·',Object.entries(v).map(([f,k])=>k+' in '+f).join(' · '));console.log('declared in more than one file:',L.length);
