/* Tests of the planet's way over and of the visit (13zy-co-2world, 13zy-co-3visit). Load it in both pages of serve.py, after tools/party/two.js (LIVE).
   FRDnow() = how this page stands.   Host: FRDsend() sends his planet as it is to the other page, for the comparison only.   Guest: FRDdiff() = what differs from it (up to 12 of them; '' = nothing).
   Host: FRDdraw(), guest: FRDsame() = the same for what is drawn (how many meshes and triangles, where, which colours).
   FRDkeep() = the visitor's own game: a short sum of every save he has (take it before and after a visit: it must be the same).
   FRDp0(), later FRDp1() at the visitor's: what the game changed by itself in the profile he visits with, and in his own one that is put away (only what earns from afar may change there). */
(()=>{const W=window;W.CO_TEST=1;if(W.LINE_WIRE)LINE_WIRE.search=2e4;/* two pages on a busy computer are slow */const B=W._frB||(W._frB=new BroadcastChannel('fr-test'));B.onmessage=e=>{if(e.data.drawn){W._frO=e.data.drawn;return;}W._frP=e.data;W._frT=performance.now();};
const sum=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return(h>>>0).toString(36)+':'+t.length;};
W.FRDnow=()=>JSON.stringify({role:CO.role,st:CO.st,why:CO.why,k:+(+CO.k||0).toFixed(2),here:here(),cov:COV.stat(),cow:COW.stat(),fl:flight?flight.dest+' '+flight.t.toFixed(2):0,lnd:LND.on?LND.ph+' '+Math.round(LND.k*100):0,fp:fp?fp.inRocket?'rocket':fp.sit?'sits':'feet':0,intro:intro?intro.menu?'title':'film':0,eng:!!ENG.cine,who:[...CO.P.values()].map(p=>[p.id,p.n,p.here,p.ms,p.rk?1:0]),lv:profile.level,items:Object.keys(state.items).length});
W.FRDsend=()=>{const p=COW.pack();B.postMessage(JSON.parse(JSON.stringify(p)));return p.n;};
W.FRDdiff=()=>{if(!W._frP)return'nothing to compare with';const D=COW.diff(W._frP),by={};for(const d of D){const k=d[0]+' '+(d[2]===null?'too much':d[3]===undefined?'missing':'other');by[k]=(by[k]||0)+1;}return D.length?JSON.stringify(by)+'\n'+D.slice(0,12).map(d=>JSON.stringify(d)).join('\n'):'';};
/* what is drawn: for every thing its place, how many meshes, their triangles and colours */
const drawn=()=>{const O={};for(const t in objs)for(const[k,o]of objs[t]){if(/^wz/.test(k)||!o||!o.traverse)continue;let n=0,tri=0,c=[];o.traverse(m=>{if(!m.isMesh)return;n++;const g=m.geometry;tri+=g&&g.attributes.position?(g.index?g.index.count:g.attributes.position.count):0;for(const q of[].concat(m.material||[]))if(q.color)c.push(q.color.getHexString());});const p=o.getWorldPosition(new THREE.Vector3());O[t+' '+k]=[p.toArray().map(x=>x.toFixed(2)).join(),n,tri,sum(c.sort().join())].join(' ');}return O;};
W.FRDdraw=()=>{B.postMessage({drawn:drawn()});return Object.keys(objs).map(t=>t+' '+objs[t].size).join(', ');};
W.FRDsame=()=>{const a=W._frO,b=drawn(),L=[];if(!a)return'nothing to compare with';for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k])L.push(k+(state.items[k.slice(6)]?' '+state.items[k.slice(6)].type:'')+': '+(a[k]||'not there')+' | '+(b[k]||'not drawn'));return L.length+' of '+Object.keys(b).length+'\n'+L.slice(0,14).join('\n');};
W.FRDkeep=()=>{const o={};for(const k of STORE.keys())if(!/friends-settings|settings$/.test(k))o[k]=sum(STORE.raw.get(k)||'');return JSON.stringify(o);};
/* two objects: every place where they differ, 'path: before > after' */
const unlike=(a,b,p='',L=[])=>{if(a===b||L.length>60)return L;if(!a||!b||typeof a!=='object'||typeof b!=='object'){L.push(p+': '+String(JSON.stringify(a)).slice(0,70)+' > '+String(JSON.stringify(b)).slice(0,70));return L;}for(const k of new Set([...Object.keys(a),...Object.keys(b)]))unlike(a[k],b[k],p+'.'+k,L);return L;};
const copy=o=>JSON.parse(JSON.stringify(o));
W.FRDp0=()=>{W._frK=copy(profile);W._frR=COV.kept()&&copy(COV.kept());return'ok';};
W.FRDp1=()=>'visiting: '+unlike(W._frK,copy(profile)).join(' | ')+'\nhis own: '+(COV.kept()?unlike(W._frR,copy(COV.kept())):unlike(W._frR,copy(profile))).join(' | ');
/* the page plays by itself, k times as fast as a clock, without drawing; 0 stops it (tools/party/two.js LIVE, quicker) */
let fiv=0;const fR=W.LIVE_R||renderer.render;W.FRDlive=k=>{clearInterval(fiv);if(typeof LIVE==='function')LIVE(0);renderer.render=fR;if(!k)return'off';let t0=performance.now();fiv=setInterval(()=>{const t=performance.now(),d=Math.min(2,(t-t0)/1000*k);t0=t;renderer.render=()=>{};try{for(let n=Math.max(1,Math.ceil(d/.1)),i=0;i<n;i++)STEP(1,d/n);}finally{renderer.render=fR;}},40);return'on';};
/* a small planet of his own with a rocket that flies: a new player as he is after an evening. He walks there afterwards */
W.FRDsmall=(name,size=50)=>{try{if(intro)endIntro({quiet:true});profile.level=Math.max(3,profile.level||0);profile.introDone=1;profile.homeBoom=1;if(!profile.newHome||(profile.newHome.size||0)<size){STORE.set(HKEY,null);createNewHome({name,size,water:20});}registerNewHome();if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(5,.05);GOTO('nhome');ORB.hold=0;return here()+' '+R+' '+Object.keys(state.items).length;}catch(e){return e.stack;}};
/* everything of his that is kept, as it is now in the browser */
W.FRDown=()=>{if(typeof svqFlush==='function')svqFlush();const o={};for(const k of STORE.keys())if(!/settings$/.test(k)){const t=STORE.raw.get(k);try{o[k]=JSON.parse(t);}catch(e){o[k]=t;}}return JSON.stringify(o);};
return'ok';})()
