/* ---------- models as they travel to claude.ai ----------
   Only in the online copy (build.py --artifact puts it into the loader, packed models have a 3 in the list); tools/packmodel.mjs packs them and checks that every number comes back exactly as it was.
   The packed file: length of the head (4 bytes), the head {g the model's own list of contents, b bytes of numbers, v pieces}, then the pieces' bytes, in order. A piece begins with [how, where it goes, ...]:
     r length                                 as it is (pictures, small things)
     m count, stride, length, mode, filter    meshopt's own packing (triangles, mostly)
     a count, stride, word, d                 numbers sorted byte by byte, d times the difference to the one before
     n count, stride, parts                   normals. They follow from the shape: worked out here from the triangles (parts: [vertices, where the positions are, their type, step, how to weigh a triangle, triangle lists]),
                                              so only what's off by a hair was packed: two smaller directions, then the largest, which follows from those two
   No Math.acos or Math.hypot: browsers may round those differently. */
function unmodel(u,D){
  const T={5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},hl=new DataView(u.buffer,u.byteOffset).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl)));
  let j=JSON.stringify(H.g);const J=new TextEncoder().encode(j),jl=(J.length+3)&~3,at=28+jl,file=new Uint8Array(at+H.b),W=new DataView(file.buffer),out=new Uint8Array(H.b);let p=4+hl;const late=[];
  for(const v of H.v){const[how,o,n,st,x,y,z]=v;
    if(how==='r'){out.set(u.subarray(p,p+n),o);p+=n;}
    else if(how==='m'){D.decodeGltfBuffer(out.subarray(o,o+n*st),n,st,u.subarray(p,p+x),y,z);p+=x;}
    else if(how==='a'){for(let b=0;b<st;b++)for(let i=0,q=o+b;i<n;i++,q+=st)out[q]=u[p++];
      if(y){const A=new(x===1?Uint8Array:x===2?Uint16Array:Uint32Array)(out.buffer,o,n*st/x),w=st/x;for(let i=0;i<A.length;i++)A[i]=(A[i]>>>1)^-(A[i]&1);for(let d=0;d<y;d++)for(let i=w*(y-d);i<A.length;i++)A[i]+=A[i-w];}}
    else{late.push([v,p]);p+=n*6;}}
  for(const[[,o,n,st,parts],s]of late){const N=new Int16Array(out.buffer,o,n*st/2),w=st/2;let a=0;
    for(const[m,po,pt,ps,how,tris]of parts){const S=how===4?null:unmodelNormals(new T[pt](out.buffer,po),ps,m,how,tris.map(([io,it,c])=>new T[it](out.buffer,io,c)));let l0=0,l1=0,l2=511;
      for(let i=0;i<m;i++){let x=l0,y=l1,z=l2;if(S){x=S[i*3];y=S[i*3+1];z=S[i*3+2];}let l=Math.sqrt(x*x+y*y+z*z);if(l>1e-9){x/=l;y/=l;z/=l;}else{x=y=0;z=1;}
        const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z),big=ax>=ay&&ax>=az?0:ay>=az?1:2,q=s+a+i,r=c=>{const k=u[q+c*n]|u[q+(c+3)*n]<<8;return(k>>>1)^-(k&1);};
        const f=big===0?y:x,g=big===2?y:z,k0=r(0)+Math.round(f*511),k1=r(1)+Math.round(g*511),k2=r(2)+Math.round(((big===0?x:big===1?y:z)<0?-1:1)*Math.sqrt(Math.max(0,261121-k0*k0-k1*k1)));
        l0=big===0?k2:k0;l1=big===1?k2:big===0?k0:k1;l2=big===2?k2:k1;const e=(a+i)*w,full=k=>k<0?-(-k<<6|-k>>3):k<<6|k>>3;N[e]=full(l0);N[e+1]=full(l1);N[e+2]=full(l2);}
      a+=m;}}
  file.set(out,at);W.setUint32(0,0x46546C67,true);W.setUint32(4,2,true);W.setUint32(8,file.length,true);W.setUint32(12,jl,true);W.setUint32(16,0x4E4F534A,true);file.fill(32,20,20+jl);file.set(J,20);W.setUint32(20+jl,H.b,true);W.setUint32(24+jl,0x004E4942,true);return file.buffer;}
/* the sum of the triangles' directions at every vertex. how: 0 big triangles count more, 1 by the angle there, 2 all the same, 3 by the angle, and vertices at one place together */
function unmodelNormals(P,w,n,how,tris){const S=new Float64Array(n*3);let G=null;
  if(how===3){G=new Int32Array(n);const M=new Map();for(let i=0;i<n;i++){const k=(P[i*w]+32768)*4294967296+(P[i*w+1]+32768)*65536+P[i*w+2]+32768;let g=M.get(k);if(g===undefined)M.set(k,g=i);G[i]=g;}}
  const angle=(x,y)=>{const c=Math.max(-1,Math.min(1,-x/(y||1))),a=Math.abs(c),r=(((-.0187293*a+.074261)*a-.2121144)*a+1.5707288)*Math.sqrt(1-a);return c<0?3.141592653589793-r:r;};
  for(const I of tris)for(let t=0;t+2<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],x0=P[b*w]-P[a*w],y0=P[b*w+1]-P[a*w+1],z0=P[b*w+2]-P[a*w+2],x1=P[c*w]-P[b*w],y1=P[c*w+1]-P[b*w+1],z1=P[c*w+2]-P[b*w+2],x2=-x0-x1,y2=-y0-y1,z2=-z0-z1;
    let X=y0*z1-z0*y1,Y=z0*x1-x0*z1,Z=x0*y1-y0*x1;if(how){const l=Math.sqrt(X*X+Y*Y+Z*Z)||1;X/=l;Y/=l;Z/=l;}
    let A=1,B=1,C=1;if(how&1){const l0=Math.sqrt(x0*x0+y0*y0+z0*z0),l1=Math.sqrt(x1*x1+y1*y1+z1*z1),l2=Math.sqrt(x2*x2+y2*y2+z2*z2);A=angle(x0*x2+y0*y2+z0*z2,l0*l2);B=angle(x1*x0+y1*y0+z1*z0,l1*l0);C=angle(x2*x1+y2*y1+z2*z1,l2*l1);}
    const i=(G?G[a]:a)*3,j=(G?G[b]:b)*3,k=(G?G[c]:c)*3;S[i]+=X*A;S[i+1]+=Y*A;S[i+2]+=Z*A;S[j]+=X*B;S[j+1]+=Y*B;S[j+2]+=Z*B;S[k]+=X*C;S[k+1]+=Y*C;S[k+2]+=Z*C;}
  if(G)for(let i=n-1;i>=0;i--){const g=G[i];if(g!==i){S[i*3]=S[g*3];S[i*3+1]=S[g*3+1];S[i*3+2]=S[g*3+2];}}return S;}
