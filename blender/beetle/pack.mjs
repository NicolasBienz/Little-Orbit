// The car's file: node pack.mjs raw.glb out.glb      (called by make_beetle.py --pack; needs tools/node_modules above it: PACKDIR)
// In: a mesh for each part~material (make_beetle.py), part~material~fine = small things, only drawn when you're beside it; ~lip = the rolled edges of its panels, not in mid and far; ~in = not in far.
// Out: ONE mesh whose list of triangles is near, fine, mid and far one after the other over the same points, so the light versions cost next to nothing.
// A point's colour says what it is: r how light (baked shade), g which material, b which part, a whether something of the car is over it (no snow there); the names stand in the node's extras {parts, mats, n: [how long each list is]}.
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await S.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const [,,src,dst]=process.argv,set=JSON.parse(process.env.LODS||'{}');
// how far a triangle may lie from the true skin in metres, and what a turned normal counts (metres for a normal one unit off): shiny things need better ones
const E={near:.0009,mid:.0065,far:.030,...set},NW={near:1,mid:4,far:7},SHINY={paint:.016,wing:.016,chrome:.010,glass:.012,inpaint:.006,mirror:.01},MIN={mid:.05,far:.22},SMALL={lens:.05,amber:.03,red:.03};
// what isn't there from further away
const gone={mid:(p,m)=>/^(needle|gas|brake|clutch|gear|hand|belt|boot|motor)/.test(p)||/^(piping|bulb|dial|badge|emblem|radio|mat|strap|tread|boot)/.test(m),far:(p,m)=>/^(needle|gas|brake|clutch|gear|hand|belt|steer|wip|boot|motor|lant)/.test(p)||!/^(paint|wing|chrome|black|dark|rubber|tyre|rim|glass|lens|amber|red|rev|white|plate)/.test(m)||m==='redk'};
const doc=await io.read(src),parts=[],mats=[],P=[],N=[],C=[],L={near:[],fine:[],mid:[],far:[]};const id=(l,n)=>{let i=l.indexOf(n);if(i<0)i=l.push(n)-1;return i;};const T={},group=new Map();
for(const n of doc.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const [part,mat,lip]=n.getName().split('~'),k=part+'~'+mat;if(!group.has(k))group.set(k,[part,mat,[]]);group.get(k)[2].push([me,lip==='fine'?0:lip==='lip'?1:lip==='in'?2:3]);}
for(const [part,mat,L0] of group.values()){
  // all of it in one list, equal points become one; use = how far away a point is still wanted (0 beside it, 1 near, 2 mid, 3 far)
  const key=new Map(),keep=[],use=[];let I=[];const e=[0,0,0,0];
  for(const [me,lv] of L0){const pr=me.listPrimitives()[0],p0=pr.getAttribute('POSITION').getArray(),n0=pr.getAttribute('NORMAL').getArray(),c0=pr.getAttribute('COLOR_0'),i0=pr.getIndices().getArray(),q=p0.length/3,to=new Uint32Array(q);
    for(let i=0;i<q;i++){const c=c0.getElement(i,e),s=Math.round(c[0]*255),cv=c[1]>.5?1:0,k=[p0[i*3],p0[i*3+1],p0[i*3+2]].map(v=>Math.round(v*2e4)).join()+'|'+[n0[i*3],n0[i*3+1],n0[i*3+2]].map(v=>Math.round(v*60)).join()+'|'+(s>>3)+cv;let j=key.get(k);if(j===undefined){key.set(k,j=keep.length);keep.push([p0[i*3],p0[i*3+1],p0[i*3+2],n0[i*3],n0[i*3+1],n0[i*3+2],s,cv]);use.push(lv);}to[i]=j;use[j]=Math.max(use[j],lv);}
    for(const i of i0)I.push(to[i]);}
  const c=keep.length,p=new Float32Array(c*3),a=new Float32Array(c*4);keep.forEach((v,j)=>{for(let k=0;k<3;k++){p[j*3+k]=v[k];a[j*4+k]=v[3+k];}a[j*4+3]=v[6]/255;});I=Uint32Array.from(tri(I));
  const size=S.getScale(p,3),go=(I,l,f)=>{const w=(SHINY[mat]||.004)*NW[l]/size;return S.simplifyWithAttributes(I,p,3,a,4,[w,w,w,.004/size],null,0,E[l],['ErrorAbsolute',...f])[0];};
  const near=E.near?go(I,'near',[]):I,least=i=>{const t=i-i%3;return Math.min(use[near[t]],use[near[t+1]],use[near[t+2]]);},plain=n=>Uint32Array.from(near).filter((_,i)=>least(i)>=n),out={near:plain(1),fine:Uint32Array.from(near).filter((_,i)=>!least(i))};for(const [l,n] of[['mid',2],['far',3]])out[l]=gone[l](part,mat)||size<(l==='far'&&SMALL[mat]||MIN[l])?new Uint32Array(0):go(plain(n),l,SMALL[mat]?[]:['Prune']);
  const [map,u]=MeshoptEncoder.reorderMesh(near.slice(),true,true),pi=id(parts,part),mi=id(mats,mat),k0=P.length/3;P.length=(k0+u)*3;N.length=(k0+u)*3;C.length=(k0+u)*4;
  for(let i=0;i<c;i++){const j=map[i];if(j===0xffffffff)continue;for(let k=0;k<3;k++){P[(k0+j)*3+k]=p[i*3+k];N[(k0+j)*3+k]=a[i*4+k];}C[(k0+j)*4]=Math.round(a[i*4+3]*255);C[(k0+j)*4+1]=mi;C[(k0+j)*4+2]=pi;C[(k0+j)*4+3]=keep[i][7]*255;}
  const x=part.endsWith('|m')||/^(doorL|lf0|si0|lr0|si2|rv0)/.test(part)?2:part==='wh'?4:1;for(const l in L){for(const i of out[l])L[l].push(k0+map[i]);(T[l]??={})[part.split('|')[0]+'/'+mat]=((T[l][part.split('|')[0]+'/'+mat])||0)+out[l].length/3*x;}}
function*tri(I){for(let i=0;i<I.length;i+=3)if(I[i]!==I[i+1]&&I[i+1]!==I[i+2]&&I[i]!==I[i+2]){yield I[i];yield I[i+1];yield I[i+2];}}
const d=new Document(),b=d.createBuffer(),ac=(t,a)=>d.createAccessor().setType(t).setArray(a).setBuffer(b),sc=d.createScene(),v=P.length/3,at={POSITION:ac('VEC3',new Float32Array(P)),NORMAL:ac('VEC3',new Float32Array(N)),COLOR_0:ac('VEC4',new Uint8Array(C)).setNormalized(true)};
{const all=[...L.near,...L.fine,...L.mid,...L.far],pr=d.createPrimitive().setIndices(ac('SCALAR',v>65535?new Uint32Array(all):new Uint16Array(all)));for(const k in at)pr.setAttribute(k,at[k]);sc.addChild(d.createNode('car').setMesh(d.createMesh('car').addPrimitive(pr)).setExtras({parts,mats,n:[L.near.length,L.fine.length,L.mid.length,L.far.length]}));}
await d.transform(quantize({quantizePosition:15,quantizeNormal:10,quantizeColor:8,quantizationVolume:'scene'}));d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});await io.write(dst,d);
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);for(const l in T)console.log(l,Math.round(sum(T[l])),process.env.LIST?Object.entries(T[l]).sort((a,b)=>b[1]-a[1]).slice(0,+process.env.LIST).map(([k,n])=>k+':'+n).join(' '):'');console.log(v,'points,',parts.length,'parts,',mats.length,'materials,',(fs.statSync(dst).size/1024).toFixed(0)+' KB');
