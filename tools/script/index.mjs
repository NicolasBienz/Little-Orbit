/* The index of the folder script/ : node tools/script/index.mjs [--dry]
   Writes script/README.md, the README.md of every folder, and the line at the top and at the bottom of every page (index, folder, page before, page after). May run as often as you like.
   Pages are found by themselves: <folder>/<two digits>-<name>.md, their title is the first line. What it can't know (a few words about each folder and each character) stands in index-data.mjs.
   make() gives {path: text} without writing anything; check.mjs uses it to see whether the index is up to date. */
import fs from'fs';import path from'path';import{quotes}from'./find.mjs';import{folders,people}from'./index-data.mjs';
export const ROOT=new URL('../../script/',import.meta.url).pathname;
const isNav=l=>/\[Index\]\(\.\.\/README\.md\)/.test(l),esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* a page without its lines of links */
export const bare=t=>{const L=t.split('\n').filter((l,i,A)=>!(isNav(l)||l.trim()==='---'&&A.slice(i+1).every(x=>!x.trim()||isNav(x))));return L.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n';};
/* the #place GitHub gives a heading */
export const slug=h=>h.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_`]/g,'').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').trim().replace(/\s/g,'-');
const plainH=h=>h.replace(/\*/g,'').trim(),link=(t,u)=>`[${t.replace(/([[\]])/g,'\\$1')}](${u})`,n1=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
const count=t=>quotes(t).filter(([,q])=>q.replace(/\[[^\]]*\]\([^)]*\)/g,'').replace(/[\s\u0004·|←→↑,.]+/g,'')).length;
export function make(){const out={},F=[],err=[];
 for(const[id,name,what,when]of folders){const dir=ROOT+id+'/',P=fs.readdirSync(dir).filter(f=>/^\d\d.*\.md$/.test(f)).sort().map(f=>{const t=bare(fs.readFileSync(dir+f,'utf8')),L=t.split('\n'),m=L[0].match(/^# (.*)$/);if(!m)err.push(id+'/'+f+': no title');const seen={},H=L.slice(1).filter(l=>/^## /.test(l)).map(l=>{const h=l.slice(3),s=slug(h),k=seen[s]=(seen[s]??-1)+1;return{h:plainH(h),s:k?s+'-'+k:s};});
   return{f,id:id+'/'+f.slice(0,-3),t,title:m?m[1]:f,H,n:count(t)};});F.push({id,name,what,when,P,n:P.reduce((a,p)=>a+p.n,0)});}
 for(const d of fs.readdirSync(ROOT,{withFileTypes:true}))if(d.isDirectory()&&!folders.some(f=>f[0]===d.name))err.push('the folder '+d.name+' is not in index-data.mjs');
 const all=F.flatMap(f=>f.P.map(p=>({...p,F:f})));
 /* on which pages somebody speaks: [{p, h: the heading with his name, n how often}] */
 const where=(names,only)=>{const L=names.split('|').filter(Boolean),plus=L.filter(x=>x[0]==='+').map(x=>x.slice(1)),N=L.filter(x=>x[0]!=='+'),fo=only&&only.split('|');for(const x of plus)if(!all.some(p=>p.id===x))err.push('no such page: '+x);
  if(!L.length)return[];const A=N.map(esc).join('|'),say=N.length&&new RegExp(`\\*\\*(?:${A}):\\*\\*`,'g'),cell=N.length&&new RegExp(`\\|\\s*\\*?(?:${A})(?:, [^|*]*)?\\*?\\s*(?=\\|)`,'g'),hd=N.length&&new RegExp(`^(?:${A})(?:, .*)?$`,'i');
  return all.filter(p=>!fo||fo.includes(p.F.id)).map(p=>{const n=N.length?(p.t.match(say)||[]).length+(p.t.match(cell)||[]).length:0,h=N.length&&p.H.find(h=>hd.test(h.h));return{p,n:n||(plus.includes(p.id)?1:0),h};}).filter(x=>x.n);};
 const who={};/* page -> names */const cast=Object.entries(people).map(([f,L])=>[f,L.map(([name,what,names,only,short])=>{const W=where(names,only);if(names&&!W.length)err.push('speaks nowhere: '+name);for(const w of W)(who[w.p.id]=who[w.p.id]||[]).push([short||name,w.n]);return{name,what,W,all:!names};})]);
 const ref=(p,h)=>p.id+'.md'+(h?'#'+h.s:'');
 /* the pages: the line of links at the top and at the bottom */
 F.forEach((f,i)=>f.P.forEach((p,j)=>{const a=f.P[j-1],b=f.P[j+1],g=F[i+1],nav=[`[Index](../README.md) › [${f.name}](README.md)`,a?`← [${a.title}](${a.f})`:'',b?`[${b.title}](${b.f}) →`:g?`[${g.name}](../${g.id}/README.md) →`:''].filter(Boolean).join(' · ');
  const L=p.t.split('\n');out[f.id+'/'+p.f]=[L[0],'',nav,...L.slice(1).join('\n').trimEnd().split('\n'),'','---','',nav,''].join('\n');}));
 /* the page of every folder */
 F.forEach((f,i)=>{const a=F[i-1],b=F[i+1],C=(cast.find(c=>c[0]===f.id)||[0,[]])[1].filter(c=>!c.all);
  out[f.id+'/README.md']=[`# ${f.name}`,'',[`[Index](../README.md)`,a?`← [${a.name}](../${a.id}/README.md)`:'',b?`[${b.name}](../${b.id}/README.md) →`:''].filter(Boolean).join(' · '),'',f.when,'',
   '| Page | What is on it | Who speaks | Lines |','|---|---|---|---|',
   ...f.P.map(p=>{const w=(who[p.id]||[]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]),s=w.length>7?w.slice(0,6).join(', ')+' and others':w.join(', ')||(/\*\*YOU:\*\*/.test(p.t)?'You':'The screen');return`| ${link(p.title,p.f)} | ${p.H.map(h=>link(h.h,p.f+'#'+h.s)).join(' · ')} | ${s} | ${p.n} |`;}),'',
   ...(C.length?['## Who you meet here','','| Who | | Pages |','|---|---|---|',...C.map(c=>`| ${c.name} | ${c.what.replace(/\]\((?=\d\d-)/g,'](../')} | ${c.W.map(w=>link(w.p.title,(w.p.F===f?w.p.f:'../'+w.p.id+'.md')+(w.h?'#'+w.h.s:''))).join(' · ')} |`),'']:[])].join('\n');});
 /* the index */
 const N=F.reduce((a,f)=>a+f.n,0);
 out['README.md']=['# The script of Little Orbit','',`Everything that anybody says in the game, and everything there is to read in it: ${n1(N)} lines on ${all.length} pages. Click a folder, then a page. Every page has links at its top and bottom: back to this index, and to the page before and after.`,'',
  '- [Where it happens](#where-it-happens)','- [Find a line](#find-a-line)','- [How to read a page](#how-to-read-a-page)','- [Who speaks](#who-speaks)','- [Change a line](#change-a-line)','',
  '## Where it happens','','*In the order in which you get there.*','','| Folder | What happens there | Pages | Lines |','|---|---|---|---|',...F.map(f=>`| [${f.name}](${f.id}/README.md) | ${f.what} | ${f.P.length} | ${n1(f.n)} |`),'',
  '## Find a line','',
  '- **By its words:** press <kbd>/</kbd> on GitHub and type `path:script/` and a few words of the line in quotes, for example `path:script/ "three hundred teapots"`.',
  '- **By the name of a page:** press <kbd>t</kbd> on GitHub and type a part of it, for example `turkey`.',
  '- **By who says it:** look in the list [Who speaks](#who-speaks) and click one of the pages.','',
  '## How to read a page','',
  '- *Slanted words* tell when it happens and what somebody does. They are not in the game.',
  '- **PIP:** says who speaks. **YOU:** is the player, Little. **SCREEN:** is a message on the screen, **SIGN:** a sign you can read.',
  '- What you can answer stands in a list. The line below it, a step to the right, is what comes back.',
  '- [Words in square brackets] change in the game: [your name], [how many].',
  '- A / between two lines means that one or the other is said. A dot · parts the pieces of one message.',
  '- The lines are exactly as in the game, with their mistakes.','',
  'Not here: names and prices of things in the building menu, what skills and things are worth in numbers, the settings, and the words on buttons.','',
  '## Who speaks','','*Everybody with a name, planet by planet, in the order in which you meet them. The links lead to every page on which they speak.*','',
  ...cast.flatMap(([id,L])=>{const f=F.find(f=>f.id===id);return[`### ${f.name}`,'','| Who | | Pages |','|---|---|---|',...L.map(c=>`| ${c.name} | ${c.what} | ${c.all?'all of them':c.W.map(w=>link(w.p.title,ref(w.p,w.h))).join(' · ')} |`),''];}),
  '## Change a line','',
  'Open its page, click the pencil, write your own words and click *Commit changes*. The game doesn\'t change by itself: tell Claude that you have changed the script, and your words go into the game.',''].join('\n');
 return{out,err,F,all,cast,N};}
if(process.argv[1]&&process.argv[1].endsWith('index.mjs')){const{out,err,F,all,cast,N}=make();for(const e of err)console.log(e);let k=0;
 for(const[f,t]of Object.entries(out)){const p=ROOT+f;if(fs.existsSync(p)&&fs.readFileSync(p,'utf8')===t)continue;k++;if(!process.argv.includes('--dry'))fs.writeFileSync(p,t);}
 console.log(`${N} lines, ${all.length} pages in ${F.length} folders, ${cast.reduce((a,c)=>a+c[1].length,0)} characters and groups · ${k} files ${process.argv.includes('--dry')?'would change':'written'}`);process.exit(err.length?1:0);}
