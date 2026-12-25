/* Packs models for claude.ai, where room is short (build.py --artifact calls it): the same numbers in a better order, normals only as what differs from what the shape says. src/unmodel.js explains the format and unpacks it.
     node tools/packmodel.mjs outfolder a.glb b.glb ...     outfolder/<sha1 of the glb>.bin = packed (build.py zips it) · .json = {size, sha: of the model as the game gets it}
   Every model is unpacked again here and compared with the original, piece by piece: numbers, triangles, pictures. One that isn't exactly the same stops the build. */
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {createHash} from 'crypto';import {fileURLToPath} from 'url';import {MeshoptDecoder as D} from 'meshoptimizer';
await D.ready;const here=path.dirname(fileURLToPath(import.meta.url)),{unmodel,unmodelNormals}=new Function(fs.readFileSync(here+'/../src/unmodel.js','utf8')+';return{unmodel,unmodelNormals};')();
const T={5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},B={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},MO=['EXT_meshopt_compression','KHR_meshopt_compression'];
const z=b=>zlib.deflateSync(b,{level:9}).length,moOf=v=>v.extensions&&MO.map(k=>v.extensions[k]).find(Boolean);
/* a glb: its contents and every buffer view as plain bytes */
function read(b){const jl=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+jl)),off=28+jl;return{J,V:(J.bufferViews||[]).map(v=>{const e=moOf(v);if(!e){const o=off+(v.byteOffset||0);return{out:new Uint8Array(b.subarray(o,o+v.byteLength)),st:v.byteStride||0};}
  const src=new Uint8Array(b.subarray(off+(e.byteOffset||0),off+(e.byteOffset||0)+e.byteLength)),out=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(out,e.count,e.byteStride,src,e.mode,e.filter);return{out,st:e.byteStride,src,e};})};}
function sorted(u,n,st,c,d){const w=st/c,A=new({1:Uint8Array,2:Uint16Array,4:Uint32Array}[c])(u.slice().buffer);for(let k=0;k<d;k++)for(let i=A.length-1;i>=w*(k+1);i--)A[i]-=A[i-w];if(d){const s=32-c*8;for(let i=0;i<A.length;i++){const x=A[i]<<s>>s;A[i]=(x<<1)^(x>>31);}}
  const q=new Uint8Array(A.buffer),o=new Uint8Array(q.length);let p=0;for(let b=0;b<st;b++)for(let i=0;i<n;i++)o[p++]=q[i*st+b];return o;}
const full=k=>k<0?-(-k<<6|-k>>3):k<<6|k>>3;
function pack(b){const{J,V}=read(b),g=structuredClone(J),acc=J.accessors||[],by=V.map(()=>[]);acc.forEach((a,i)=>a.bufferView!=null&&by[a.bufferView].push(i));let at=0;const off=V.map(v=>{const o=at;at+=(v.out.length+7)&~7;return o;}),pieces=[],data=[];
  g.bufferViews=(g.bufferViews||[]).map((v,i)=>{const o={...v,buffer:0,byteOffset:off[i],byteLength:V[i].out.length};if(o.extensions){o.extensions={...o.extensions};MO.forEach(k=>delete o.extensions[k]);if(!Object.keys(o.extensions).length)delete o.extensions;}return o;});
  g.buffers=[{byteLength:at}];for(const k of['extensionsUsed','extensionsRequired'])if(g[k]){g[k]=g[k].filter(x=>!MO.includes(x));if(!g[k].length)delete g[k];}
  const use=new Map();for(const m of J.meshes||[])for(const p of m.primitives){const n=p.attributes.NORMAL;if(n==null)continue;const u=use.get(n)||{pos:p.attributes.POSITION,ix:[],ok:true};if(p.indices==null||p.attributes.POSITION!==u.pos||(p.mode??4)!==4)u.ok=false;else if(!u.ix.includes(p.indices))u.ix.push(p.indices);use.set(n,u);}
  V.forEach((v,i)=>{const o=off[i],raw=v.out,C=[[['r',o,raw.length],raw]];
    if(v.e)C.push([['m',o,v.e.count,v.e.byteStride,v.src.length,v.e.mode,v.e.filter||'NONE'],v.src]);
    if(by[i].length){const a=acc[by[i][0]],c=B[a.componentType],st=v.st||c*NC[a.type],n=raw.length/st;if(Number.isInteger(n)&&st%c===0)for(const d of[0,1,2])C.push([['a',o,n,st,c,d],sorted(raw,n,st,c,d)]);}
    const N=normals(i);if(N)C.push(N);const best=C.map(c=>[z(c[1]),c]).reduce((x,y)=>y[0]<x[0]?y:x)[1];pieces.push(best[0]);data.push(best[1]);});
  function normals(i){const v=V[i],L=by[i].map(k=>[k,acc[k]]).sort((x,y)=>(x[1].byteOffset||0)-(y[1].byteOffset||0)),st=v.st,n=v.out.length/st;if(!L.length||st%2||!Number.isInteger(n))return null;let a=0;const K=new Int16Array(n*3),N=new Int16Array(v.out.slice().buffer),w=st/2;
    for(const[k,A]of L){if(A.componentType!==5122||A.type!=='VEC3'||!use.get(k)?.ok||(A.byteOffset||0)!==a*st)return null;a+=A.count;}if(a!==n)return null;
    for(let e=0;e<n;e++)for(let j=0;j<w;j++){const x=N[e*w+j];if(j>2){if(x)return null;continue;}const k=x<0?-(-x>>6):x>>6;if(full(k)!==x)return null;K[e*3+j]=k;}
    const res=new Uint8Array(n*6),parts=[];a=0;
    for(const[k,A]of L){const u=use.get(k),pa=acc[u.pos],pv=V[pa.bufferView],pc=B[pa.componentType],ps=(pv.st||pc*3)/pc,m=A.count;if(!T[pa.componentType]||pa.sparse||pa.count!==m||(pa.byteOffset||0)%pc)return null;
      const tri=u.ix.map(q=>{const I=acc[q],iv=V[I.bufferView];return[off[I.bufferView]+(I.byteOffset||0),I.componentType,I.count,new T[I.componentType](iv.out.slice().buffer,I.byteOffset||0,I.count)];}),P=new T[pa.componentType](pv.out.slice().buffer,pa.byteOffset||0);
      let best=null;for(const how of pa.componentType===5122?[0,1,2,3,4]:[0,1,2,4]){const S=how===4?null:unmodelNormals(P,ps,m,how,tri.map(t=>t[3])),r=new Uint8Array(m*6);
        for(let e=0;e<m;e++){let x,y,q;if(S){x=S[e*3];y=S[e*3+1];q=S[e*3+2];}else if(e){x=K[(a+e)*3-3];y=K[(a+e)*3-2];q=K[(a+e)*3-1];}else{x=y=0;q=511;}const l=Math.sqrt(x*x+y*y+q*q);if(l>1e-9){x/=l;y/=l;q/=l;}else{x=y=0;q=1;}
          const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(q),big=ax>=ay&&ax>=az?0:ay>=az?1:2,f=big===0?y:x,h=big===2?y:q,A3=(a+e)*3,k0=K[A3+(big===0?1:0)],k1=K[A3+(big===2?1:2)],k2=K[A3+big];
          [k0-Math.round(f*511),k1-Math.round(h*511),k2-Math.round(((big===0?x:big===1?y:q)<0?-1:1)*Math.sqrt(Math.max(0,261121-k0*k0-k1*k1)))].forEach((d,c)=>{const s=d<0?-2*d-1:2*d;r[e+c*m]=s&255;r[e+(c+3)*m]=s>>8;});}
        const s=z(r);if(!best||s<best.s*(how===3?.97:1))best={s,how,r};}
      for(let c=0;c<6;c++)res.set(best.r.subarray(c*m,c*m+m),c*n+a);parts.push([m,off[pa.bufferView]+(pa.byteOffset||0),pa.componentType,ps,best.how,tri.map(t=>t.slice(0,3))]);a+=m;}
    return[['n',off[i],n,st,parts],res];}
  const head=Buffer.from(JSON.stringify({g,b:at,v:pieces})),len=Buffer.alloc(4);len.writeUInt32LE(head.length);return Buffer.concat([len,head,...data]);}
/* the same model? every view's bytes, and all the rest of the contents */
function same(a,b){const A=read(a),C=read(b),bare=J=>{const g=structuredClone(J);delete g.buffers;for(const k of['extensionsUsed','extensionsRequired'])if(g[k]){g[k]=g[k].filter(x=>!MO.includes(x));if(!g[k].length)delete g[k];}
    for(const v of g.bufferViews||[]){delete v.byteOffset;delete v.byteLength;delete v.buffer;if(v.extensions){MO.forEach(k=>delete v.extensions[k]);if(!Object.keys(v.extensions).length)delete v.extensions;}}return JSON.stringify(g);};
  return bare(A.J)===bare(C.J)&&A.V.length===C.V.length&&A.V.every((v,i)=>Buffer.compare(Buffer.from(v.out),Buffer.from(C.V[i].out))===0);}
const[out,...files]=process.argv.slice(2),n={};fs.mkdirSync(out,{recursive:true});
for(const f of files){const b=fs.readFileSync(f),p=pack(b),back=Buffer.from(unmodel(new Uint8Array(p),D));if(!same(b,back)){console.error('packmodel: '+f+' does not come back the same');process.exit(1);}
  const name=out+'/'+createHash('sha1').update(b).digest('hex');fs.writeFileSync(name+'.bin',p);fs.writeFileSync(name+'.json',JSON.stringify({size:back.length,sha:createHash('sha256').update(back).digest('hex')}));}
