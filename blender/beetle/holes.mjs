// Are there holes in the light versions?   node holes.mjs beetle.glb      (make_beetle.py --pack runs it after every build)
// Draws the depth of each version from nine sides and says where the near one shows painted steel and a lighter one something else or nothing, in a patch thicker than the light version may be off.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';await MeshoptDecoder.ready;
const node=(await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}).read(process.argv[2])).getRoot().listNodes().find(n=>n.getExtras().parts);
const {parts,mats,n:[nNear,nFine,nMid,nFar]}=node.getExtras(),pr=node.getMesh().listPrimitives()[0],pos=pr.getAttribute('POSITION'),col=pr.getAttribute('COLOR_0'),idx=pr.getIndices(),M=node.getWorldMatrix(),e=[];
const at=i=>{pos.getElement(i,e);return [0,1,2].map(k=>M[k]*e[0]+M[4+k]*e[1]+M[8+k]*e[2]+M[12+k]);},what=i=>{col.getElement(i,e);return [parts[Math.round(e[2]*255)],mats[Math.round(e[1]*255)]];};
/** the triangles of one version, both halves of the car, without glass and without what only some looks have */
function version(from,n){const T=[];for(let i=from;i<from+n;i+=3){const v=[0,1,2].map(j=>idx.getScalar(i+j)),[part,mat]=what(v[0]);if(mat==='glass'||part.includes('+'))continue;const A=v.map(at),steel=mat==='paint'||mat==='wing';T.push({A,part,mat,steel});if(part.endsWith('|m')||/^(doorL|lf0|si0|lr0|si2|rv0)/.test(part))T.push({A:A.map(q=>[-q[0],q[1],q[2]]),part,mat,steel});}return T;}
const W=700,H=420,PX=.0065,MID=[0,.75,0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v);return v.map(q=>q/l);};
/** which triangle is seen at each pixel (6.5 mm wide), looking at the car from direction D */
function draw(T,D){const z=new Float32Array(W*H).fill(99),id=new Int32Array(W*H).fill(-1),r=unit(cross([0,1,1e-4],D)),u=cross(D,r);
  T.forEach(({A},t)=>{const [p,q,o]=A.map(a=>{const w=a.map((v,k)=>v-MID[k]);return [dot(w,r)/PX+W/2,H/2-dot(w,u)/PX,-dot(w,D)];}),area=(q[0]-p[0])*(o[1]-p[1])-(q[1]-p[1])*(o[0]-p[0]);if(Math.abs(area)<1e-6)return;
    const lo=k=>Math.max(0,Math.ceil(Math.min(p[k],q[k],o[k]))),hi=(k,m)=>Math.min(m-1,Math.floor(Math.max(p[k],q[k],o[k])));
    for(let y=lo(1);y<=hi(1,H);y++)for(let x=lo(0);x<=hi(0,W);x++){const a=((q[0]-x)*(o[1]-y)-(q[1]-y)*(o[0]-x))/area,b=((o[0]-x)*(p[1]-y)-(o[1]-y)*(p[0]-x))/area,c=1-a-b;if(a<-1e-6||b<-1e-6||c<-1e-6)continue;const d=a*p[2]+b*q[2]+c*o[2],k=y*W+x;if(d<z[k]){z[k]=d;id[k]=t;}}});
  return {id,point:k=>{const x=k%W,y=(k-x)/W;return [0,1,2].map(j=>(MID[j]+r[j]*(x-W/2)*PX+u[j]*(H/2-y)*PX-D[j]*z[k]).toFixed(2)).join();}};}
const near=version(0,nNear+nFine),SIDES=[[1,.02,0],[0,.05,1],[0,.05,-1],[0,1,.02],[.7,.25,.7],[.7,.3,-.7],[.8,.6,.1],[.15,.6,.8],[.2,.6,-.8]].map(unit);let found=0;
for(const [name,T,thick] of [['mid',version(nNear+nFine,nMid),2],['far',version(nNear+nFine+nMid,nFar),6]])for(const D of SIDES){
  const A=draw(near,D),B=draw(T,D),bad=(x,y)=>{const k=y*W+x,a=A.id[k];return a>=0&&near[a].steel&&!(B.id[k]>=0&&T[B.id[k]].steel);},seen=new Uint8Array(W*H);
  for(let y=thick;y<H-thick;y++)for(let x=thick;x<W-thick;x++){if(seen[y*W+x]||!bad(x,y))continue;let all=true;for(let j=-thick;j<=thick&&all;j++)for(let i=-thick;i<=thick&&all;i++)all=bad(x+i,y+j);if(!all)continue;
    const st=[[x,y]];let n=0;seen[y*W+x]=1;while(st.length){const [a,b]=st.pop();n++;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Y=b+j;if(X>=0&&Y>=0&&X<W&&Y<H&&!seen[Y*W+X]&&bad(X,Y)){seen[Y*W+X]=1;st.push([X,Y]);}}}
    const b=T[B.id[y*W+x]];found++;console.log(`HOLE in ${name}: ${(n*PX*PX*1e4).toFixed(0)} cm2 at ${A.point(y*W+x)} (${near[A.id[y*W+x]].part}), seen there: ${b?b.part+'/'+b.mat:'nothing'}`);}}
console.log('holes in the light versions:',found);
