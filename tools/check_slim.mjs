/* Is the code that goes online (build.py leaves its comments out) the same code? Compares game.js with the slim copy, token by token and line by line.
     node tools/check_slim.mjs game.js dist-artifact/packs/code.json      (or dist/game.js; needs acorn: `npm root -g`, or ACORN=/path/to/node_modules) */
import {createRequire} from 'module';import fs from 'fs';import {execSync} from 'child_process';import {gunzipSync} from 'zlib';
let acorn;for(const d of[process.env.ACORN,'/opt/node-tools/node_modules',execSync('npm root -g').toString().trim(),process.cwd()+'/node_modules']){if(!d)continue;try{acorn=createRequire(d+'/x.js')('acorn');break;}catch(e){}}
if(!acorn){console.log('check_slim: no acorn here');process.exit(2);}
/* the copy for claude.ai sits in a pack: gzip, then written as text; undone by the page's own `bin` (src/loader.js) */
const bin=f=>{const h=fs.readFileSync(f.replace(/packs\/[^/]*$/,'index.html'),'utf8'),i=h.indexOf('const DIG=');return new Function(h.slice(i,h.indexOf('async function unpack',i))+'return bin;')();};
const S=process.argv.slice(2,4).map(f=>{const t=fs.readFileSync(f,'utf8');return f.endsWith('.json')?gunzipSync(bin(f)(JSON.parse(t)['code/game'])).toString('utf8'):t;});
/* the tokenizer alone can't tell a pattern from a division in every place: the parser can. One file after the other, only numbers are kept of each token (start, end, line, kind): with whole tokens it took over 4 GB */
const KD=new Map(),toks=s=>{const A=[];let at=0,ln=1;acorn.parse(s,{ecmaVersion:'latest',sourceType:'module',onToken:k=>{while(at<k.start){if(s.charCodeAt(at)===10)ln++;at++;}if(!KD.has(k.type))KD.set(k.type,KD.size);A.push(k.start,k.end,ln,KD.get(k.type));}});return Float64Array.from(A);};
const L=S.map(toks),N=L.map(l=>l.length/4);
let bad=N[0]!==N[1]?'a different number of tokens: '+N:'';
for(let i=0;i<Math.min(...N)*4&&!bad;i+=4){const[a,b]=L,x=S[0].slice(a[i],a[i+1]),y=S[1].slice(b[i],b[i+1]);if(a[i+3]!==b[i+3]||x!==y||a[i+2]!==b[i+2])bad=`line ${a[i+2]}: ${x.slice(0,80)} | line ${b[i+2]}: ${y.slice(0,80)}`;}
console.log(bad?'check_slim: NOT the same code. '+bad:`check_slim: the same ${N[0]} tokens, ${((S[0].length-S[1].length)/1048576).toFixed(2)} MB of comments left out`);process.exit(bad?1:0);
