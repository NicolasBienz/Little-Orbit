/* Is the code that goes online (build.py leaves its comments out) the same code? Compares game.js with the slim copy, token by token and line by line.
     node tools/check_slim.mjs game.js dist-artifact/packs/code.json      (or dist/game.js; needs acorn: `npm root -g`, or ACORN=/path/to/node_modules) */
import {createRequire} from 'module';import fs from 'fs';import {execSync} from 'child_process';import {gunzipSync} from 'zlib';
let acorn;for(const d of[process.env.ACORN,'/opt/node-tools/node_modules',execSync('npm root -g').toString().trim(),process.cwd()+'/node_modules']){if(!d)continue;try{acorn=createRequire(d+'/x.js')('acorn');break;}catch(e){}}
if(!acorn){console.log('check_slim: no acorn here');process.exit(2);}
/* the copy for claude.ai sits in a pack: gzip, then base85 as Python writes it */
const un85=s=>{const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~',n=s.length,u=Buffer.alloc(Math.floor(n*4/5)+4),c=i=>i<n?A.indexOf(s[i]):84;let o=0;for(let i=0;i<n;i+=5,o+=4)u.writeUInt32BE((((c(i)*85+c(i+1))*85+c(i+2))*85+c(i+3))*85+c(i+4),o);return u.subarray(0,Math.floor(n*4/5));};
const S=process.argv.slice(2,4).map(f=>{const t=fs.readFileSync(f,'utf8');return f.endsWith('.json')?gunzipSync(un85(JSON.parse(t)['code/game'])).toString('utf8'):t;}),T=S.map(s=>acorn.tokenizer(s,{ecmaVersion:'latest',sourceType:'module',locations:true}));
/* the tokenizer alone can't tell a pattern from a division in every place: the parser can */
const L=S.map(s=>{const t=[];acorn.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true,onToken:t});return t;});
let bad=L[0].length!==L[1].length?'a different number of tokens: '+L.map(l=>l.length):'';
for(let i=0;i<Math.min(L[0].length,L[1].length)&&!bad;i++){const[a,b]=[L[0][i],L[1][i]];if(a.type!==b.type||S[0].slice(a.start,a.end)!==S[1].slice(b.start,b.end)||a.loc.start.line!==b.loc.start.line)bad=`line ${a.loc.start.line}: ${S[0].slice(a.start,a.end).slice(0,80)} | line ${b.loc.start.line}: ${S[1].slice(b.start,b.end).slice(0,80)}`;}
console.log(bad?'check_slim: NOT the same code. '+bad:`check_slim: the same ${L[0].length} tokens, ${((S[0].length-S[1].length)/1048576).toFixed(2)} MB of comments left out`);process.exit(bad?1:0);
