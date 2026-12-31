/* Tests of the planet's way over and of the visit (13zy-co-2world, 13zy-co-3visit). Load it in both pages of serve.py, after tools/party/two.js (LIVE).
   FRDnow() = how this page stands.   Host: FRDsend() sends his planet as it is to the other page, for the comparison only.   Guest: FRDdiff() = what differs from it (up to 12 of them; '' = nothing).
   FRDkeep() = the visitor's own game: a short sum of every save he has (take it before and after a visit: it must be the same). */
(()=>{const W=window;W.CO_TEST=1;const B=W._frB||(W._frB=new BroadcastChannel('fr-test'));B.onmessage=e=>{W._frP=e.data;W._frT=performance.now();};
const sum=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return(h>>>0).toString(36)+':'+t.length;};
W.FRDnow=()=>JSON.stringify({role:CO.role,st:CO.st,why:CO.why,k:+(+CO.k||0).toFixed(2),here:here(),cov:COV.stat(),cow:COW.stat(),fl:flight?flight.dest+' '+flight.t.toFixed(2):0,lnd:LND.on?LND.ph+' '+Math.round(LND.k*100):0,fp:fp?fp.inRocket?'rocket':fp.sit?'sits':'feet':0,intro:intro?intro.menu?'title':'film':0,eng:!!ENG.cine,who:[...CO.P.values()].map(p=>[p.id,p.n,p.here,p.ms,p.rk?1:0]),lv:profile.level,items:Object.keys(state.items).length});
W.FRDsend=()=>{const p=COW.pack();B.postMessage(JSON.parse(JSON.stringify(p)));return p.n;};
W.FRDdiff=()=>{if(!W._frP)return'nothing to compare with';const D=COW.diff(W._frP),by={};for(const d of D){const k=d[0]+' '+(d[2]===null?'too much':d[3]===undefined?'missing':'other');by[k]=(by[k]||0)+1;}return D.length?JSON.stringify(by)+'\n'+D.slice(0,12).map(d=>JSON.stringify(d)).join('\n'):'';};
W.FRDkeep=()=>{const o={};for(const k of STORE.keys())if(!/friends-settings|settings$/.test(k))o[k]=sum(STORE.raw.get(k)||'');return JSON.stringify(o);};
return'ok';})()
