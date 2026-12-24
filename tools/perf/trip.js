/* memory over many flights (tools/perf/trip.sh runs it). TRIPW(tag) marks what is made from now on; TRIPL(n) = what is still alive of it after a collection: shapes by the world they were made on (MB, how many) and the biggest ones with where they were made */
(()=>{const G=[],sa=THREE.BufferGeometry.prototype.setAttribute,seen=new WeakSet();let tag='start',on=0;
window.TRIPW=t=>{tag=t;return t;};window.TRIPS=v=>on=v;
THREE.BufferGeometry.prototype.setAttribute=function(n,a){if(!seen.has(this)){seen.add(this);G.push([new WeakRef(this),tag,on?(new Error().stack||'').split('\n').slice(2,9).map(x=>(x.match(/at (?:Object\.|new )?([\w.$<>* ]+)/)||[])[1]).join('<'):'']);}return sa.call(this,n,a);};
window.TRIPL=(n=8)=>{const T={},B=[],ar=new Set();for(let i=G.length;i--;){const g=G[i][0].deref();if(!g){G.splice(i,1);continue;}let b=0;for(const a of[...Object.values(g.attributes),g.index]){const x=a&&(a.array||a.data&&a.data.array);if(x&&!ar.has(x)){ar.add(x);b+=x.byteLength;}}const t=T[G[i][1]]=T[G[i][1]]||[0,0];t[0]+=b/1048576;t[1]++;B.push([b,G[i][1],G[i][2]]);}
 const S={};for(const[b,t,s]of B){const k=t+' '+s,q=S[k]=S[k]||[0,0];q[0]+=b/1048576;q[1]++;}
 return Object.entries(T).map(([k,v])=>k+' '+v[0].toFixed(1)+'MB/'+v[1]).join(', ')+(n?'\n'+Object.entries(S).sort((a,b)=>b[1][0]-a[1][0]).slice(0,n).map(([k,v])=>'   '+v[0].toFixed(2)+'MB '+v[1]+'x '+k).join('\n'):'');};
window.TRIPGEO=()=>{const o=[];for(const[w]of G){const g=w.deref();if(g)for(const a of[...Object.values(g.attributes),g.index]){const x=a&&(a.array||a.data&&a.data.array);if(x)o.push(x.buffer);}}return o;};
const SI=window.setInterval,CI=window.clearInterval,iv=new Map();window.setInterval=(f,t,...a)=>{const i=SI(f,t,...a);iv.set(i,tag+' '+t+' '+String(f).slice(0,60));return i;};window.clearInterval=i=>{iv.delete(i);CI(i);};
window.TRIPT=()=>{const w=here();const I=renderer.info,n=(o)=>{let k=0;o.traverse(()=>k++);return k;};return JSON.stringify({here:w,geo:I.memory.geometries,tex:I.memory.textures,prog:I.programs.length,scene:n(scene),anims:anims.length,intervals:[...iv.values()]});};
/* looks round for real, so that what's in view goes to the graphics card */
window.TRIPD=()=>{for(let i=0;i<4;i++){if(fp){fp.yaw=(fp.yaw||0)+1.57;}STEP(1,.05);}return 1;};return'ok';})()
