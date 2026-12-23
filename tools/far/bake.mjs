// node bake.mjs in.b64 out.bin triangles [error in metres]: makes the far copy of a world (see README in CLAUDE.md, 13ok)
// out: u16 vertices, u16 triangles (all), u16 triangles that glow (the last ones), u16 0; then xyz i16 (1/100 m), rgb565 u16; corners u16
import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;const[,,inp,out,tgt,err='.45']=process.argv,B=Buffer.from(fs.readFileSync(inp,'utf8').trim(),'base64'),n=B.readUInt32LE(0),t=B.readUInt32LE(4);
const P=new Float32Array(B.buffer.slice(B.byteOffset+8,B.byteOffset+8+n*12)),C=new Uint8Array(B.buffer.slice(B.byteOffset+8+n*12,B.byteOffset+8+n*16)),I=new Uint32Array(B.buffer.slice(B.byteOffset+8+n*16,B.byteOffset+8+n*16+t*12));
function part(gl,target){/* weld corners that are in one place with (nearly) one colour */const M=new Map(),p=[],c=[],idx=[],mp=new Int32Array(n).fill(-1);const get=i=>{if(mp[i]>=0)return mp[i];const k=[Math.round(P[i*3]*40),Math.round(P[i*3+1]*40),Math.round(P[i*3+2]*40),C[i*4]>>4,C[i*4+1]>>4,C[i*4+2]>>4].join();let j=M.get(k);if(j==null){j=p.length/3;M.set(k,j);p.push(P[i*3],P[i*3+1],P[i*3+2]);c.push(C[i*4]/255,C[i*4+1]/255,C[i*4+2]/255);}return mp[i]=j;};
 for(let k=0;k<t;k++){const a=I[k*3],b=I[k*3+1],d=I[k*3+2];if((C[a*4+3]>0)!==gl)continue;const x=get(a),y=get(b),z=get(d);if(x!==y&&y!==z&&x!==z)idx.push(x,y,z);}
 const ix=new Uint32Array(idx),ps=new Float32Array(p),cs=new Float32Array(c);if(!ix.length)return{ix,ps,cs};const [r,e]=S.simplifyWithAttributes(ix,ps,3,cs,3,[.9,.9,.9],null,Math.min(ix.length,target*3),+err,['ErrorAbsolute','Prune']);console.log(gl?'glow':'solid',ix.length/3,'->',r.length/3,'error',e.toFixed(3));return{ix:r,ps,cs};}
const gt=Math.round(tgt*.12),A=part(false,tgt-gt),G=part(true,gt),V=new Map(),vp=[],oi=[],fc=[],KF=+process.env.FK||100;
/* corners by place only; every triangle has one colour */
for(const q of[A,G])for(let k=0;k<q.ix.length;k+=3){const T=[0,1,2].map(j=>{const i=q.ix[k+j],x=[0,1,2].map(a=>Math.max(-32767,Math.min(32767,Math.round(q.ps[i*3+a]*KF)))),h=x.join();let v=V.get(h);if(v==null){v=vp.length/3;V.set(h,v);vp.push(...x);}return v;});if(T[0]===T[1]||T[1]===T[2]||T[0]===T[2])continue;const f=a=>Math.max(0,Math.min(1,(q.cs[q.ix[k]*3+a]+q.cs[q.ix[k+1]*3+a]+q.cs[q.ix[k+2]*3+a])/3));oi.push(...T);fc.push(Math.round(f(0)*31)<<11|Math.round(f(1)*63)<<5|Math.round(f(2)*31));if(q===G)G.n=(G.n||0)+1;}
import zlib from 'zlib';
const nv=vp.length/3,nt=fc.length;if(nv>65535)throw'too many';const O=Buffer.alloc(8+nv*6+nt*8);O.writeUInt16LE(nv,0);O.writeUInt16LE(nt,2);O.writeUInt16LE(G.n||0,4);let o=8;/* each axis, index and colour as differences, so they pack well */
for(let a=0;a<3;a++){let l=0;for(let i=0;i<nv;i++){const v=vp[i*3+a];O.writeUInt16LE(v-l&65535,o);l=v;o+=2;}}{let l=0;for(const v of oi){O.writeUInt16LE(v-l&65535,o);l=v;o+=2;}}{let l=0;for(const v of fc){O.writeUInt16LE(v^l,o);l=v;o+=2;}}
/* low bytes, then high bytes */const Q=Buffer.alloc(O.length);O.copy(Q,0,0,8);const h=(O.length-8)/2;for(let i=0;i<h;i++){Q[8+i]=O[8+i*2];Q[8+h+i]=O[9+i*2];}
const Z=zlib.deflateSync(Q,{level:9});fs.writeFileSync(out,Z);console.log(nv,'vertices',nt,'triangles',O.length,'bytes, packed',Z.length);
