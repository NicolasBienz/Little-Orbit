/* Does the folder script/ still say what the game says?   node tools/script/check.mjs [--missing [part of a file name]] [--old] [--links]
   (a) every line quoted on the pages stands in src/js (else: the game's line was changed, or somebody rewrote it on the page: git log -p script/ shows the old words)
   (b) every string of src/js that looks like language (find.mjs) stands on a page, or tools/script/not-script.json says why not
   (c) every link and every #place it points to is there.   Ends with "ok" and 0, or lists what's wrong and ends with 1.
   What is a quote on a page: everything outside headings, links and *italics*, without the **NAME:** in front. [words in square brackets] stand for what changes. */
import fs from'fs';import path from'path';import{collect,isText,norm,show,SRC}from'./find.mjs';
const ROOT=new URL('../../script/',import.meta.url).pathname,arg=process.argv.slice(2),opt=k=>{const i=arg.indexOf(k);return i<0?null:arg[i+1]&&!arg[i+1].startsWith('--')?arg[i+1]:'';},only=arg.some(a=>a.startsWith('--'));
const pages=[];(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))if(f.isDirectory())walk(d+f.name+'/');else if(f.name.endsWith('.md'))pages.push(d+f.name);})(ROOT);pages.sort();
const un=t=>t.replace(/\\([\\*_`~+#>.|-])/g,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
/* the quotes of one page: [line number, text] */
export function quotes(t){const out=[],L=t.split('\n');const ital=s=>s.replace(/\\\*/g,'\u0003').replace(/\*\*[^*]+\*\*/g,m=>/^\*\*[^*]*:\*\*$/.test(m)?'':m).replace(/\*[^*]+\*/g,'\u0004').replace(/\u0003/g,'\\*');
 L.forEach((s,i)=>{if(!s.trim()||/^#|^<|^\|?\s*:?-{3}/.test(s.trim()))return;const cell=x=>{x=ital(x.replace(/^\s*((- )+|\d+\. )/,'')).replace(/^[\s\u0004]+|[\s\u0004]+$/g,'');if(!x)return;out.push([i+1,un(x)]);};
  if(s.trim().startsWith('|')){if(/^\s*\|[\s:|-]+\|\s*$/.test(L[i+1]||''))return;/* the table's head */s.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).forEach(cell);}else cell(s);});return out;}
if(process.argv[1]&&process.argv[1].endsWith('check.mjs')){
 const E=collect(),face=t=>t.replace(/^!\w+ /,''),H='\u0001';let bad=0;
 const src=E.map(e=>face(norm(show(e,()=>H))));const whole=new Set(src),big=src.filter(t=>/[A-Za-zÀ-ÿ]{2}/.test(t)&&t.length<6000).join('\u0002');
 const segs=t=>norm(t).split(/\[[^\]]*\]/).map(x=>x.trim()).filter(x=>/[A-Za-zÀ-ÿ0-9]/.test(x));
 const inOrder=S=>{let i=-1;const k=S.reduce((a,b)=>b.length>a.length?b:a,'');for(;;){i=big.indexOf(k,i+1);if(i<0)return false;const a=big.lastIndexOf('\u0002',i)+1,b=big.indexOf('\u0002',i),t=big.slice(a,b<0?undefined:b);let p=0,ok=true;for(const s of S){const j=t.indexOf(s,p);if(j<0){ok=false;break;}p=j+s.length;}if(ok)return true;i=b<0?big.length:b;}};
 const stands=q=>{const n=norm(q);if(!/[A-Za-zÀ-ÿ]/.test(n))return true;if(whole.has(n))return true;const S=segs(q);if(!S.length)return true;if(S.length===1&&whole.has(S[0])||inOrder(S))return true;/* put together from several strings: each piece of it */return S.length>1&&S.every(x=>{x=x.replace(/^[\s·:,.]+|[\s·:,]+$/g,'');return!x||whole.has(x)||big.includes(x);});};
 const said=new Set();let all='',nq=0;
 for(const p of pages){const t=fs.readFileSync(p,'utf8'),rel=path.relative(ROOT,p),index=p.endsWith('README.md');all+='\u0002'+norm(un(t.replace(/\\\*/g,'*')));
  if(!index){for(const[l,q0]of quotes(t)){nq++;/* *own words* in the middle of a line part two quotes */for(const q of q0.split('\u0004').map(x=>x.replace(/^[\s\/·]+|[\s\/·]+$/g,'')).filter(x=>x&&(!/\]\([^)]*\)/.test(x)||/* links are ours */x.replace(/\[[^\]]*\]\([^)]*\)/g,'').replace(/[\s·|←→↑,.]+/g,'')))){const P=[q,...q.split(' / '),...q.split(' / ').flatMap(x=>x.split(' · '))];for(const x of P)said.add(norm(x));if((!only||opt('--old')!=null)&&!stands(q)&&!q.split(' / ').every(x=>stands(x)||x.split(' · ').every(stands))){bad++;console.log(`not in the game any more: script/${rel}:${l}  ${q}`);}}}}
  if(!only||opt('--links')!=null)for(const m of t.matchAll(/\]\(([^)\s]+)\)/g)){const[f,h]=m[1].split('#');if(/^https?:/.test(f))continue;const to=f?path.resolve(path.dirname(p),decodeURI(f)):p;if(!fs.existsSync(to)){bad++;console.log(`link goes nowhere: script/${rel}  ${m[1]}`);continue;}
   if(h){const ids=[...fs.readFileSync(to,'utf8').matchAll(/^#+\s+(.*)$/gm)].map(x=>x[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').trim().replace(/\s/g,'-'));if(!ids.includes(h)){bad++;console.log(`no such place: script/${rel}  ${m[1]}`);}}}}
 if(!only||opt('--missing')!=null){const f=opt('--missing')||'',N=JSON.parse(fs.readFileSync(new URL('not-script.json',import.meta.url),'utf8')),R=N.rules.map(r=>({f:r.file&&new RegExp(r.file),c:r.ctx&&new RegExp(r.ctx),t:r.text&&new RegExp(r.text),n:0,r})),X=new Set(Object.values(N.lines||{}).flat().map(norm)),seen=new Set();let miss=0,n=0,out=0,lab=0;
  E.forEach((e,i)=>{if(f&&!e.f.includes(f)||!isText(e))return;const t=src[i];n++;const r=R.find(r=>(!r.f||r.f.test(e.f))&&(!r.c||r.c.test(e.ctx))&&(!r.t||r.t.test(t)));if(r){r.n++;out++;return;}if(X.has(t.replaceAll(H,'[]'))){out++;return;}
   if(said.has(t))return;const raw=show(e,()=>H).replace(/<svg[\s\S]*?<\/svg>/g,'');let S;
   if(/<\/?[a-z][^<>]*>/i.test(raw)){/* a window or a panel: only its sentences count, not the names of its buttons and fields */S=raw.replace(/<kbd[^>]*>[^<]*<\/kbd>/gi,H).replace(/<\/?(b|i|em|u|strong|span|br)\b[^<>]*>/gi,m=>/^<br/i.test(m)?' ':'').split(/<[^<>]*>/).flatMap(x=>norm(x).split(H)).map(x=>x.replace(/^[\s·:,.]+|[\s·:,]+$/g,'')).filter(x=>{const w=(x.match(/[A-Za-zÀ-ÿ'-]{2,}/g)||[]).length;return w>=4||w>=2&&/[.!?]$/.test(x);});if(!S.length){lab++;out++;return;}}
   else S=t.split(H).map(x=>x.replace(/^[\s·:,.]+|[\s·:,]+$/g,'')).filter(x=>(x.match(/[A-Za-zÀ-ÿ]/g)||[]).length>3);if(!S.length)S=[t.split(H).reduce((a,b)=>b.length>a.length?b:a,'').trim()];if(S.every(x=>all.includes(x)))return;
   miss++;bad++;console.log(`missing: ${e.f}:${e.l}.${e.n}  ${e.ctx.split('>').slice(-2).join('>')}  ${show(e).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/\s+/g,' ').slice(0,300)}`);});
  if(!f)for(const r of R)if(!r.n)console.log('rule without use:',JSON.stringify(r.r));
  console.log(`${n} strings look like language · ${out} are no script · ${miss} missing`);}
 console.log(`${nq} lines on ${pages.length} pages · ${bad?bad+' problems':'ok'}`);process.exit(bad?1:0);}
