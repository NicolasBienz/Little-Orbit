/* ---------- doors ----------
   A door type (list in 12w5) is {id, name, price, set, w, h (the opening it needs, metres), fins (finishes it comes in), fr (frame finish, or 'same'), hw (handle finish),
   gl (glass), build(K)}. build draws the frame and one or more leaves with the kit K below; every leaf says how it moves (swing, slide, fold, roll...). doorProto builds a
   type once per combination of finishes, merged to one mesh a material, and every door of that kind in the world shares those shapes.
   state.doors[wall key] = {type, x (0: middle of that wall piece, else metres along it: T1/2 = on the joint with the next piece), fin, fr, hw, gl, flip (handle on the
   other side), turn (inside out)}. doorMap() says which wall pieces a door's opening cuts, so a door can stand between two pieces, or be wider than one. */

/* ---- finishes: real woods (grain pictures from tools/textures/wood_grain.py, coloured dark pores -> light wood), satin paint, plastic, metal ---- */
var DFIN={},DFIN_L=[
 ['oak','Oak','w','oak',[0x5d3f22,0xb08049,0xd3a972]],['loak','Light oak','w','oak',[0x957448,0xd0ab7c,0xe9d0a8]],['doak','Dark oak','w','oak',[0x1f130b,0x5a3b22,0x7d5836]],['walnut','Walnut','w','fine',[0x24150c,0x5f3e26,0x8a6040]],
 ['dwal','Dark walnut','w','fine',[0x160d08,0x3a2417,0x573824]],['mahog','Mahogany','w','fine',[0x2a0f09,0x6e2d1c,0x9a4c30]],['teak','Teak','w','fine',[0x54351c,0x9a6a3a,0xc0905a]],['cherry','Cherry','w','soft',[0x6b3320,0xa65f3c,0xc88a60]],
 ['birch','Birch','w','soft',[0xb08f66,0xddc69e,0xf2e4c8]],['pine','Pine','w','pine',[0x9a6a34,0xdcb47c,0xf0d6a6]],['honey','Honey pine','w','pine',[0x7a4517,0xc4823c,0xe0a860]],['grey','Grey-washed oak','w','oak',[0x57534d,0x98928a,0xbdb8af]],
 ['wash','White-washed oak','w','oak',[0x9c958b,0xd6d0c6,0xf0ece5]],['wenge','Wenge','w','fine',[0x0c0908,0x2b211c,0x43352d]],['ebon','Black-stained oak','w','oak',[0x050505,0x1d1c1c,0x302e2d]],
 ['white','White','p',0xf2f0ea],['cream','Cream','p',0xe9dfc8],['lgrey','Light grey','p',0xc6c8c7],['greige','Greige','p',0xb3a999],['sand','Sand','p',0xcdb793],['anth','Anthracite','p',0x3a3f44],['black','Black','p',0x1a1b1d],['navy','Navy','p',0x22324c],
 ['dusty','Dusty blue','p',0x6d8698],['sage','Sage','p',0x8a9a7e],['forest','Forest green','p',0x2b4738],['burg','Burgundy','p',0x5c2029],['brick','Brick red','p',0x8d3b30],['ochre','Ochre','p',0xb98a3c],['cocoa','Cocoa','p',0x5b4334],
 ['plw','White plastic','l',0xf4f5f5],['plc','Cream plastic','l',0xece5d2],['plg','Grey plastic','l',0x8e9498],['plb','Black plastic','l',0x232528],['plo','Oak-look plastic','l','oak',[0x8a5e30,0xb98650,0xcf9f68]],
 ['bsteel','Black steel','m',0x1d1f22,.42,.72],['steel','Brushed steel','m',0xb7bcc0,.30,.92],['alu','Aluminium','m',0xd3d7da,.38,.85],['galu','Grey aluminium','m',0x51575c,.42,.75],['walu','White aluminium','m',0xeef0f0,.45,.15],['bronze','Bronze','m',0x5e4630,.40,.85],
 ['brass','Brass','m',0xc79c48,.26,.95],['copper','Copper','m',0xb26a46,.28,.95],['iron','Wrought iron','m',0x2a2826,.72,.62],['rust','Rusted steel','m',0x7a452b,.85,.35]];
for(const[id,name,k,a,b,c]of DFIN_L)DFIN[id]=k==='w'||(k==='l'&&b)?{id,name,k,g:a,ramp:b}:{id,name,k,c:a,r:b,m:c};
/* the ways a door can be offered in: all woods, all paints, both... */
var DSETS={W:DFIN_L.filter(f=>f[2]==='w').map(f=>f[0]),P:DFIN_L.filter(f=>f[2]==='p').map(f=>f[0]),L:DFIN_L.filter(f=>f[2]==='l').map(f=>f[0]),M:['bsteel','galu','alu','walu','bronze','brass','copper'],H:['bsteel','steel','brass','bronze','copper','iron']};
var DGLASS={clear:'Clear',frost:'Frosted',reed:'Reeded',smoke:'Smoked',bronze:'Bronze tint'};
var DGR={},DGN={},DFM=new Map();
function grainPix(n,fn){const E=DGR[n]||(DGR[n]={d:null,w:[]});if(E.d)return fn(E.d);E.w.push(fn);if(E.im)return;E.im=new Image();
  E.im.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(E.im,0,0);const p=x.getImageData(0,0,512,1024).data,d=new Uint8Array(512*1024);for(let i=0;i<d.length;i++)d[i]=p[i*4];E.d=d;const w=E.w;E.w=[];for(const f of w)f(d);};const u=imgUri('wd_'+n);if(u)E.im.src=u;}
function grainLut(ramp){const L=new Uint8Array(768),C=ramp.map(c=>[c>>16&255,c>>8&255,c&255]);for(let i=0;i<256;i++){const v=i/255,k=v<.46?Math.max(0,(v-.10)/.36):1+Math.min(1.25,(v-.46)/.36),a=C[k<1?0:1],b=C[k<1?1:2],f=k<1?k:k-1;for(let j=0;j<3;j++)L[i*3+j]=Math.max(0,Math.min(255,a[j]+(b[j]-a[j])*f));}return L;}
function grainTex(n,ramp){const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.fillStyle='#'+ramp[1].toString(16).padStart(6,'0');x.fillRect(0,0,512,1024);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  grainPix(n,d=>{const L=grainLut(ramp),im=x.createImageData(512,1024),p=im.data;for(let i=0;i<d.length;i++){const k=d[i]*3,q=i*4;p[q]=L[k];p[q+1]=L[k+1];p[q+2]=L[k+2];p[q+3]=255;}x.putImageData(im,0,0);t.needsUpdate=true;});return t;}
function grainNrm(n){if(DGN[n])return DGN[n];const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,512,1024);const t=DGN[n]=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  grainPix(n,d=>{const im=x.createImageData(512,1024),p=im.data,W=512,H=1024;for(let j=0;j<H;j++){const u=((j+H-1)%H)*W,v=((j+1)%H)*W,r=j*W;for(let i=0;i<W;i++){const nx=(d[r+(i+W-1)%W]-d[r+(i+1)%W])*.9,ny=(d[v+i]-d[u+i])*.9,q=(r+i)*4;p[q]=128+Math.max(-110,Math.min(110,nx));p[q+1]=128+Math.max(-110,Math.min(110,ny));p[q+2]=235;p[q+3]=255;}}x.putImageData(im,0,0);t.needsUpdate=true;});return t;}
/* the material of a finish (shared by everything painted with it) */
function finMat(id){let m=DFM.get(id);if(m)return m;const f=DFIN[id]||DFIN.oak;
  if(f.ramp){m=new THREE.MeshStandardMaterial({map:grainTex(f.g,f.ramp),normalMap:grainNrm(f.g),roughness:f.k==='l'?.42:.56,metalness:0});m.normalScale.setScalar(f.k==='l'?.18:.55);}
  else m=new THREE.MeshStandardMaterial({color:f.c,roughness:f.k==='m'?f.r:f.k==='l'?.30:.50,metalness:f.k==='m'?f.m:0});
  m.name='fin_'+id;DFM.set(id,m);return m;}
/* a small picture of a finish for its button */
var FINPIC={};
function finPic(id){if(FINPIC[id])return FINPIC[id];const f=DFIN[id];if(!f)return'';if(!f.ramp){const h='#'+f.c.toString(16).padStart(6,'0');return f.k==='m'?`linear-gradient(135deg,${h},#ffffff55 45%,${h} 60%)`:h;}
  const E=DGR[f.g];if(!E||!E.d){grainPix(f.g,()=>{});return'#'+f.ramp[1].toString(16).padStart(6,'0');}const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),im=x.createImageData(48,48),L=grainLut(f.ramp);for(let j=0;j<48;j++)for(let i=0;i<48;i++){const k=E.d[(300+j*5)*512+130+i*4]*3,q=(j*48+i)*4;im.data[q]=L[k];im.data[q+1]=L[k+1];im.data[q+2]=L[k+2];im.data[q+3]=255;}x.putImageData(im,0,0);return FINPIC[id]=`center/cover url(${c.toDataURL()})`;}
/* glass and other special materials */
var DM={};
function dMat(id){if(DM[id])return DM[id];const S=o=>new THREE.MeshStandardMaterial(o),D=THREE.DoubleSide;let m;
  if(id==='g_clear')m=S({color:0xdcebee,transparent:true,opacity:.17,roughness:.04,metalness:.05,depthWrite:false,side:D});
  else if(id==='g_frost')m=S({color:0xeef5f6,transparent:true,opacity:.80,roughness:.75,depthWrite:false,side:D});
  else if(id==='g_smoke')m=S({color:0x181d21,transparent:true,opacity:.66,roughness:.05,metalness:.1,depthWrite:false,side:D});
  else if(id==='g_bronze')m=S({color:0x6b4a2c,transparent:true,opacity:.48,roughness:.05,metalness:.1,depthWrite:false,side:D});
  else if(id==='g_reed'){const c=cv(64,8,(x,w,h)=>{const im=x.createImageData(w,h);for(let i=0;i<w;i++){const u=(i%16)/16*2-1,nx=-u*.75;for(let j=0;j<h;j++){const q=(j*w+i)*4;im.data[q]=128+nx*127;im.data[q+1]=128;im.data[q+2]=255*Math.sqrt(1-nx*nx*.9);im.data[q+3]=255;}}x.putImageData(im,0,0);}),t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,1);m=S({color:0xdfecee,transparent:true,opacity:.46,roughness:.16,metalness:.05,normalMap:t,depthWrite:false,side:D});}
  else if(id==='edge')m=S({color:0x7fb8a4,transparent:true,opacity:.75,roughness:.1});
  else if(id==='rub')m=S({color:0x141516,roughness:.9});
  else if(id==='dark')m=S({color:0x060607,roughness:1});
  else if(id==='led')m=S({color:0,emissive:0xffd9a0,emissiveIntensity:1.5});
  else if(id==='ledc')m=S({color:0,emissive:0x3fe8ff,emissiveIntensity:2.2});
  else if(id==='ledm')m=S({color:0,emissive:0xff3fb4,emissiveIntensity:2.2});
  else if(id==='paper')m=S({color:0xf7f0dd,roughness:.95,emissive:0xfff0cc,emissiveIntensity:.10,side:D});
  else if(id==='cement'){const c=cv(256,256,(x,w,h)=>{x.fillStyle='#a3a19b';x.fillRect(0,0,w,h);for(let i=0;i<620;i++){const r=14+Math.random()*52,a=Math.random();x.fillStyle=`rgba(${a<.5?'235,234,228':'110,110,108'},${.010+Math.random()*.018})`;x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,r,r*.6,Math.random()*3,0,7);x.fill();}for(let i=0;i<4200;i++){x.fillStyle=Math.random()<.5?'rgba(80,80,80,.10)':'rgba(250,250,246,.12)';x.fillRect(Math.random()*w,Math.random()*h,1.4,1.4);}for(let i=0;i<90;i++){x.fillStyle='rgba(40,40,42,.40)';x.fillRect(Math.random()*w,Math.random()*h,1.3,1.3);}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3);m=S({map:t,roughness:.82});}
  else if(id==='stone'){/* dressed limestone: soft clouds, speckles, a few pits */const c=cv(256,256,(x,w,h)=>{x.fillStyle='#bdb5a4';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){const r=6+Math.random()*30;x.fillStyle=`rgba(${Math.random()<.5?'236,228,208':'128,118,100'},${.02+Math.random()*.05})`;x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,r,r*.6,Math.random()*3,0,7);x.fill();}for(let i=0;i<5200;i++){const g=Math.random();x.fillStyle=g<.5?'rgba(90,82,68,.20)':g<.9?'rgba(250,246,234,.20)':'rgba(60,54,44,.42)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*1.6,1+Math.random()*1.6);}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.1,3.3);m=S({map:t,roughness:.92});}
  else if(id==='mesh'){const c=cv(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(40,42,44,1)';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*8,0);x.lineTo(i*8,h);x.moveTo(0,i*8);x.lineTo(w,i*8);x.stroke();}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(26,78);m=S({map:t,color:0xffffff,transparent:true,opacity:.85,roughness:.8,depthWrite:false,side:D});}
  else if(id==='wire'){const c=cv(128,128,(x,w,h)=>{x.fillStyle='rgba(210,228,226,.24)';x.fillRect(0,0,w,h);x.strokeStyle='rgba(70,76,78,.95)';x.lineWidth=2;for(let i=-128;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.moveTo(i+128,0);x.lineTo(i,128);x.stroke();}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,12);m=S({map:t,transparent:true,roughness:.12,depthWrite:false,side:D});}
  else if(id==='haz'){const c=cv(128,128,(x,w,h)=>{x.fillStyle='#e8b21c';x.fillRect(0,0,w,h);x.fillStyle='#17181a';for(let i=-1;i<3;i++){x.beginPath();x.moveTo(i*64,128);x.lineTo(i*64+32,128);x.lineTo(i*64+160,0);x.lineTo(i*64+128,0);x.fill();}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,9);m=S({map:t,roughness:.6});}
  else if(id.startsWith('st_')){/* stained glass, drawn for a pane of a given shape */const t=tex(stainedCv(id.slice(3)));m=S({map:t,transparent:true,opacity:.95,roughness:.18,metalness:.05,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16,depthWrite:false,side:D});}
  else m=S({color:0xffffff});m.name='dm_'+id;return DM[id]=m;}
/* leaded lights: 'fan' a tulip under rays, 'deco' stepped diamonds, 'lead' plain diamond quarries */
function stainedCv(k){return cv(256,512,(x,w,h)=>{const C=['#c7e3e0','#e9efd9','#d7e8ee','#f0ead2'],J=['#b3392f','#2f6fae','#e0a93a','#3f8a55','#7a4a9a','#d97a3a'];x.fillStyle='#dfeae4';x.fillRect(0,0,w,h);const P=(pts,c)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*w,p[1]*h):x.moveTo(p[0]*w,p[1]*h));x.closePath();x.fillStyle=c;x.fill();x.strokeStyle='#2b2b2b';x.lineWidth=5;x.stroke();};
  if(k==='lead'){for(let j=-1;j<13;j++)for(let i=-1;i<5;i++){const a=(i+(j&1)*.5)/4,b=j/12;P([[a,b],[a+.125,b+1/12],[a,b+2/12],[a-.125,b+1/12]],C[(i*3+j*5+40)%4]);}}
  else if(k==='deco'){for(let r=0;r<6;r++){const y=r/6;P([[0,y],[.5,y],[.5,y+1/6],[0,y+1/6]],C[r%4]);P([[.5,y],[1,y],[1,y+1/6],[.5,y+1/6]],C[(r+2)%4]);}for(const[s,c]of[[.42,J[1]],[.30,J[2]],[.18,J[0]],[.07,J[2]]])P([[.5,.5-s],[.5+s*.95,.5],[.5,.5+s],[.5-s*.95,.5]],c);for(const y of[.1,.9])P([[.5,y-.06],[.62,y],[.5,y+.06],[.38,y]],J[3]);}
  else{for(let i=0;i<9;i++){const a=i/8;P([[.5,.62],[a-.0625,-.02],[a+.0625,-.02]],C[i%4]);}P([[0,.55],[.5,.62],[0,1]],C[1]);P([[1,.55],[.5,.62],[1,1]],C[1]);P([[0,1],[.5,.62],[1,1]],C[0]);
    P([[.5,.98],[.46,.6],[.5,.36],[.54,.6]],J[3]);for(const s of[-1,1]){P([[.5,.9],[.5+s*.34,.66],[.5+s*.4,.50],[.5+s*.18,.66]],J[3]);P([[.5,.40],[.5+s*.20,.30],[.5+s*.24,.12],[.5+s*.06,.22]],J[0]);}P([[.5,.42],[.41,.27],[.5,.08],[.59,.27]],J[5]);}
  x.strokeStyle='#2b2b2b';x.lineWidth=12;x.strokeRect(0,0,w,h);});}

/* ---- shapes ---- */
var DK=null;{
const AX=[[1,2],[2,0],[0,1]],V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* a box with a fine rounded edge: 24 corners, one normal per side, the edges between them shade like a curve */
const boxPos=(S,b)=>{const p=[],n=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const[q,r]=AX[a];for(let c=0;c<4;c++){const P=[0,0,0],N=[0,0,0];P[a]=s*S[a];P[q]=(c&1?1:-1)*(S[q]-b);P[r]=(c&2?1:-1)*(S[r]-b);N[a]=s;p.push(P);n.push(N);}}return[p,n];};
const BOX_I=(()=>{const[p]=boxPos([1,1,1],.2),I=[],id=(a,sg)=>{const[q,r]=AX[a];return(a*2+(sg[a]>0?1:0))*4+(sg[q]>0?1:0)+(sg[r]>0?2:0);},tri=(i,j,k)=>{const A=V(...p[i]),B=V(...p[j]),C=V(...p[k]),n=B.clone().sub(A).cross(C.clone().sub(A)),m=A.clone().add(B).add(C);n.dot(m)>0?I.push(i,j,k):I.push(i,k,j);},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
  for(let f=0;f<6;f++)quad(f*4,f*4+1,f*4+3,f*4+2);
  for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const c=3-a-b;for(const s of[-1,1])for(const t of[-1,1]){const g=u=>{const q=[0,0,0];q[a]=s;q[b]=t;q[c]=u;return q;};quad(id(a,g(-1)),id(a,g(1)),id(b,g(1)),id(b,g(-1)));}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(id(0,[x,y,z]),id(1,[x,y,z]),id(2,[x,y,z]));return I;})();
const geo=(p,n,i,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);return g;};
const dBox=(w,h,d,b=.0025)=>{const S=[w/2,h/2,d/2],[p,n]=boxPos(S,Math.min(b,S[0]*.9,S[1]*.9,S[2]*.9));return geo(p.flat(),n.flat(),BOX_I);};
/* a moulding: a profile [[o, z]...] (o: outward from the line, z: off the face), run along points [x, y] (anticlockwise), mitred at the corners. uv: grain along the run */
const dSweep=(pts,closed,prof,ou=0)=>{const n=pts.length,m=closed?n:n-1,N2=[],p=[],nn=[],uv=[],I=[];for(let k=0;k<m;k++){const a=pts[k],b=pts[(k+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;N2.push([(b[1]-a[1])/l,-(b[0]-a[0])/l,l]);}
  const mit=k=>{const a=closed?N2[(k-1+m)%m]:N2[Math.max(0,k-1)],b=closed?N2[k%m]:N2[Math.min(m-1,k)],d=1+a[0]*b[0]+a[1]*b[1];return[(a[0]+b[0])/Math.max(d,.3),(a[1]+b[1])/Math.max(d,.3)];},M=pts.map((_,k)=>mit(k)),
   sn=[];for(let i=0;i+1<prof.length;i++){const a=prof[i],b=prof[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;sn.push([-(b[1]-a[1])/l,(b[0]-a[0])/l,l]);}
  let run=0;for(let k=0;k<m;k++){const k1=(k+1)%n,nk=N2[k];let ac=0;for(let i=0;i+1<prof.length;i++){const s=sn[i],sm=(a,b)=>{if(!b)return a;const d=a[0]*b[0]+a[1]*b[1];if(d<.6)return a;const l=Math.hypot(a[0]+b[0],a[1]+b[1]);return[(a[0]+b[0])/l,(a[1]+b[1])/l];},s0=sm(s,sn[i-1]),s1=sm(s,sn[i+1]),b0=p.length/3;
      for(const[q,pi,sv,ru]of[[k,i,s0,run],[k1,i,s0,run+nk[2]],[k1,i+1,s1,run+nk[2]],[k,i+1,s1,run]]){const[o,z]=prof[pi];p.push(pts[q][0]+M[q][0]*o,pts[q][1]+M[q][1]*o,z);nn.push(nk[0]*sv[0],nk[1]*sv[0],sv[1]);uv.push((ac+(pi>i?s[2]:0))/.6+ou,ru/1.8+k*.21);}
      const A=V(p[b0*3],p[b0*3+1],p[b0*3+2]),B=V(p[b0*3+3],p[b0*3+4],p[b0*3+5]),C=V(p[b0*3+6],p[b0*3+7],p[b0*3+8]),D=V(p[b0*3+9],p[b0*3+10],p[b0*3+11]),nr=C.clone().sub(A).cross(D.clone().sub(B)),want=V(nk[0]*s[0],nk[1]*s[0],s[1]);
      if(nr.dot(want)>0)I.push(b0,b0+1,b0+2,b0,b0+2,b0+3);else I.push(b0,b0+2,b0+1,b0,b0+3,b0+2);ac+=s[2];}run+=nk[2];}
  const g=geo(p,nn,I,uv);g.userData.uvok=1;return g;};
const rectP=(w,h,y0=-h/2)=>[[w/2,y0],[w/2,y0+h],[-w/2,y0+h],[-w/2,y0]],/* anticlockwise from the bottom right */
 archP=(w,h,rise=w/2,n=18,y0=0)=>{const P=[[w/2,y0]],r=(w*w/4+rise*rise)/(2*rise),cy=y0+h-r,a0=Math.asin(Math.min(1,w/2/r)),a=rise>w/2-1e-6&&rise<=w/2+1e-6?Math.PI/2:a0;for(let k=0;k<=n;k++){const t=a-2*a*k/n;P.push([r*Math.sin(t),cy+r*Math.cos(t)]);}P.push([-w/2,y0]);return P;},
 inset=(pts,o)=>{const n=pts.length;return pts.map((p,k)=>{const a=pts[(k-1+n)%n],b=pts[(k+1)%n],e=(q,r)=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return[(r[1]-q[1])/l,-(r[0]-q[0])/l];},u=e(a,p),v=e(p,b),d=Math.max(.3,1+u[0]*v[0]+u[1]*v[1]);return[p[0]-(u[0]+v[0])/d*o,p[1]-(u[1]+v[1])/d*o];});},
 shp=(pts,holes=[])=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));for(const h of holes)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1]))));return s;},
 circP=(r,n=32,x=0,y=0)=>[...Array(n)].map((_,k)=>[x+r*Math.cos(k/n*2*Math.PI),y+r*Math.sin(k/n*2*Math.PI)]),
 plate=(pts,d,holes,b=.002)=>{const g=new THREE.ExtrudeGeometry(shp(pts,holes),{depth:Math.max(.0005,d-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:12});g.translate(0,0,-d/2+b);return g;};
const CYL_=(r,l,n=18,r2=r)=>new THREE.CylinderGeometry(r2,r,l,n),LAT=(P,n=24)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),n);

/* ---- the kit one door is drawn with ---- */
DK=function(def,sel,dep){const K={def,W:def.w,H:def.h,dep,F:new THREE.Group(),leaves:[],D:def.D||.044,B:null,L:finMat(sel.fin),Fr:finMat(sel.fr),M:finMat(sel.hw),G:dMat('g_'+sel.gl),sel};let sd=7;for(const c of def.id)sd=(sd*31+c.charCodeAt(0))%2147483647;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;K.rnd=rnd;
  /* put(group, shape, material, x, y, z, {rx, ry, rz, gr: grain 'v' up, 'h' across, 'z' through, 'r' run (its own), off: same offset = one piece of wood}) */
  const put=K.put=(g,ge,m,x=0,y=0,z=0,o={})=>{const q=new THREE.Mesh(ge,m);q.position.set(x,y,z);q.rotation.set(o.rx||0,o.ry||0,o.rz||0);q.userData.gr=o.gr||'v';q.userData.off=o.off||[rnd(),rnd()];if(o.us)q.userData.us=o.us;g.add(q);return q;};
  K.box=(g,w,h,d,m,x,y,z,o)=>put(g,dBox(w,h,d,o&&o.b),m,x,y,z,o);K.dBox=dBox;K.sweep=dSweep;K.rectP=rectP;K.archP=archP;/* a wall panel with an arch (its line A, from archP) cut out of its foot */K.archFill=(W,H,A,d)=>plate([[W/2,0],[W/2,H],[-W/2,H],[-W/2,0],...A.slice().reverse()],d,[],0);K.inset=inset;K.plate=plate;K.circP=circP;K.shp=shp;
  const both=K.both=fn=>{fn(1);fn(-1);};
  /* -- the frame round the opening. style: mod (flat casing), min (slim, no casing), cls (moulded casing), craft (thick head board), rust (heavy timbers), none -- */
  K.J=.034;K.frame=(style='mod',o={})=>{const F=K.F,W=K.W,H=o.H||K.H,J=K.J=o.J??(style==='min'?.026:style==='rust'?.07:.034),m=o.m||K.Fr,dp=dep+(style==='min'?.012:0);
    for(const s of[-1,1])if(o.slot!==s&&o.slot!==2)K.box(F,J,H,dp,m,s*(W/2-J/2),H/2,0);else for(const z of[-1,1])K.box(F,J,H,(dp-.056)/2,m,s*(W/2-J/2),H/2,z*(dp/2-(dp-.056)/4));K.box(F,W-2*J,J,dp,m,0,H-J/2,0,{gr:'h'});
    if(o.sill!==0)K.box(F,W-2*J,.014,dp*.92,o.sillM||(DFIN[sel.fr].k==='w'?m:K.M),0,.007,0,{gr:'h'});
    const P=[[W/2-.008,0],[W/2-.008,H-.008],[-W/2+.008,H-.008],[-W/2+.008,0]],z0=dp/2;
    const PR={mod:[[0,-.004],[0,.012],[.002,.014],[.058,.014],[.060,.012],[.060,-.004]],cls:[[0,-.004],[0,.010],[.004,.014],[.012,.016],[.018,.012],[.050,.014],[.056,.018],[.062,.024],[.072,.028],[.080,.026],[.084,.020],[.084,-.004]],rust:[[0,-.004],[0,.030],[.006,.036],[.104,.036],[.110,.030],[.110,-.004]],craft:[[0,-.004],[0,.016],[.002,.018],[.093,.018],[.095,.016],[.095,-.004]],slim:[[0,-.004],[0,.008],[.0015,.0095],[.0385,.0095],[.04,.008],[.04,-.004]]}[style];
    if(PR&&style!=='craft')both(s=>put(F,dSweep(P,false,PR.map(([a,b])=>[a,b+z0]),rnd()),m,0,0,0,{ry:s<0?Math.PI:0,gr:'r'}));
    if(style==='craft')both(s=>{for(const x of[-1,1])K.box(F,.095,H,.02,m,x*(W/2+.0395),H/2,s*(z0+.008));K.box(F,W+.24,.15,.028,m,0,H+.067,s*(z0+.011),{gr:'h'});K.box(F,W+.29,.024,.050,m,0,H+.154,s*(z0+.020),{gr:'h'});K.box(F,W+.22,.018,.036,m,0,H+.001,s*(z0+.014),{gr:'h'});});
    if(style==='cls'&&o.plinth!==0)both(s=>{for(const x of[-1,1])K.box(F,.094,.19,.034,m,x*(W/2+.034),.095,s*(z0+.012),{b:.005});});
    if(o.cornice)both(s=>{const C=[[0,0],[.010,.004],[.016,.016],[.024,.022],[.040,.034],[.048,.052],[.052,.056],[.052,.070]];const y=H+.080,w=W+.18;K.box(F,w-.02,.11,.024,m,0,y+.055,s*(z0+.010),{gr:'h'});for(let k=0;k<4;k++)K.box(F,w+k*.030,.020,.034+k*.016,m,0,y+.115+k*.019,s*(z0+.012+k*.008),{gr:'h',b:.006});});
    if(o.rub!==0&&style!=='rust'&&style!=='none')for(const s of[-1,1])K.box(F,.004,H-J,.010,dMat('rub'),s*(W/2-J-.001),(H-J)/2,0,{b:.001});
    K.x0=-(W/2-J-.003);K.x1=-K.x0;K.lw=K.x1-K.x0;K.y0=.018;K.lh=H-J-.003-K.y0;return K;};
  /* -- a leaf: its own group with the drawing centred on x and standing on y=0. pose(o, e, s): how it stands when e (0 shut … 1 open) open, s: which way you walk through -- */
  const leaf=K.leaf=(px,py,pz,cx,pose,o={})=>{const c=new THREE.Group();c.position.set(cx,0,0);const L={c,p:[px,py,pz],pose,...o};K.leaves.push(L);return c;};
  /* hinged at x (dir 1: hinge on its left, -1: on its right), w wide */
  K.swing=(o={})=>{const w=o.w||K.lw,dir=o.dir||1,mx=o.max||1.45,x=o.x??(dir>0?K.x0:K.x1),lag=o.lag||0,z=o.z||0;const c=leaf(x,o.y??K.y0,z,dir*(w/2+(o.piv||0)),(g,e,s)=>{const k=lag?Math.max(0,(e-lag)/(1-lag)):e;g.rotation.y=dir*s*k*mx;});c.userData={w,h:o.h||K.lh,ls:dir};if(!o.noh)K.hinges(x,o.y??K.y0,o.h||K.lh,o.hn);return c;};
  /* sliding by dx (o.z: which track) */
  K.slide=(x,w,dx,o={})=>{const lag=o.lag||0,y=o.y??K.y0,c=leaf(x,y,o.z||0,0,(g,e)=>{const k=Math.min(1,Math.max(0,Math.abs(e)));g.position.x=x+dx*k;});c.userData={w,h:o.h||K.lh,ls:o.ls||1};return c;};
  K.hinges=(x,y,h,n=3)=>{for(let k=0;k<n;k++){const yy=y+h*(n===2?[.12,.88][k]:[.10,.52,.90][k]);both(s=>{put(K.F,CYL_(.0075,.095,12),K.M,x,yy,s*(K.D/2+.006));for(const t of[-1,1])put(K.F,CYL_(.0048,.010,10,.0025),K.M,x,yy+t*.0525,s*(K.D/2+.006),{rx:t<0?Math.PI:0});});}};
  /* -- woodwork on a leaf -- */
  K.slab=(c,m=K.L,o={})=>{const{w,h}=c.userData;return K.box(c,w,h,o.d||K.D,m,0,h/2,0,{gr:o.gr||'v',b:o.b||.003});};
  K.boards=(c,n,m=K.L,o={})=>{const w=o.w||c.userData.w,h=o.h||c.userData.h,y=o.y||0,x0=(o.x||0)-w/2,bw=w/n,d=o.d||K.D;for(let k=0;k<n;k++){const j=1+(o.un?(rnd()-.5)*o.un:0);K.box(c,bw-.0012,h*j,d,m,x0+bw*(k+.5),y+h*j/2,o.z||0,{b:o.b||.005});}};
  K.hboards=(c,n,m=K.L,o={})=>{const w=o.w||c.userData.w,h=o.h||c.userData.h,y=o.y||0,bh=h/n;for(let k=0;k<n;k++)K.box(c,w,bh-(o.gap||.0012),o.d||K.D,m,o.x||0,y+bh*(k+.5),o.z||0,{gr:'h',b:o.b||.004});};
  /* stiles and rails with openings. rows from the top: {f: share of the height left, n: openings side by side, t: filling, ms: width of the bars between}. returns the openings */
  K.sr=(c,o={})=>{const{w,h}=c.userData,m=o.m||K.L,st=o.st??.105,sl=o.sl??st,sr=o.sr??st,top=o.top??st,bot=o.bot??.20,rail=o.rail??.10,d=o.d||K.D,R=o.rows||[{f:1,n:1,t:'S'}],free=h-top-bot-rail*(R.length-1),sum=R.reduce((a,r)=>a+r.f,0),one=o.one?[rnd(),rnd()]:null,P=(bw,bh,x,y,g)=>K.box(c,bw,bh,d,m,x,y,0,{gr:one?'v':g,off:one,b:o.b??.002});
    P(sl,h,-w/2+sl/2,h/2,'v');P(sr,h,w/2-sr/2,h/2,'v');const iw=w-sl-sr,cx=(sl-sr)/2;P(iw,bot,cx,bot/2,'h');P(iw,top,cx,h-top/2,'h');let y=h-top;const cells=[];
    R.forEach((r,i)=>{const rh=free*r.f/sum,n=r.n||1,ms=r.ms??.09,cw=(iw-ms*(n-1))/n;for(let k=0;k<n;k++){const x=cx-iw/2+cw/2+k*(cw+ms),q={x,y:y-rh/2,w:cw,h:rh,t:r.t,g:r.g};cells.push(q);if(k)P(ms,rh,x-cw/2-ms/2,y-rh/2,'v');if(r.t!=='-')K.fill(c,q,{d,m,...o,...r});}y-=rh;if(i<R.length-1){P(iw,rail,cx,y-rail/2,'h');y-=rail;}});return cells;};
  /* what goes in an opening: R raised panel, S flat (shaker) panel, C moulded flat panel, G glass, L louvres, T tongue and groove, N nothing */
  K.fill=(c,q,o={})=>{const d=o.d||K.D,m=o.m||K.L,pm=o.pm||m,{x,y,w,h}=q,t=q.t,P=rectP(w,h);
    if(t==='S'){K.box(c,w+.012,h+.012,.012,pm,x,y,0,{b:.001});}
    else if(t==='C'||t==='R'){both(s=>put(c,dSweep(P,true,[[-.022,.008],[-.021,.013],[-.016,.017],[-.010,.017],[-.006,.020],[0,d/2]],rnd()),m,x,y,0,{ry:s<0?Math.PI:0,gr:'r'}));
      if(t==='C')K.box(c,w-.02,h-.02,.017,pm,x,y,0,{b:.001});else{const bv=Math.min(.045,w*.2,h*.2),I=inset(P,.02);const off=[rnd(),rnd()];both(s=>{put(c,dSweep(I,true,[[-bv-.004,.0165],[-bv,.0135],[0,.0075]],rnd()),pm,x,y,0,{ry:s<0?Math.PI:0,gr:'r'});});K.box(c,w-.04-2*bv-.006,h-.04-2*bv-.006,.033,pm,x,y,0,{b:.0006,off});}}
    else if(t==='G'){const gm=o.gm||K.G;put(c,new THREE.PlaneGeometry(w,h),gm,x,y,0,{gr:'u'});both(s=>put(c,dSweep(P,true,o.sq?[[-.012,.004],[-.012,.010],[-.0105,.0115],[0,.0115]]:[[-.014,.003],[-.013,.009],[-.009,.013],[-.004,.014],[0,d/2-.002]],rnd()),o.bead||m,x,y,0,{ry:s<0?Math.PI:0,gr:'r'}));
      if(o.mun){const[nx,ny]=o.mun,mw=o.mw||.022,md=o.md||d*.72;for(let i=1;i<nx;i++)K.box(c,mw,h,md,m,x-w/2+w*i/nx,y,0,{b:.005});for(let j=1;j<ny;j++)for(let i=0;i<nx;i++)K.box(c,w/nx-mw,mw,md,m,x-w/2+w*(i+.5)/nx,y-h/2+h*j/ny,0,{gr:'h',b:.005});}}
    else if(t==='L'){const n=Math.max(3,Math.round(h/(o.lp||.042))),g=new THREE.BoxGeometry(w+.006,.052,.0075);for(let k=0;k<n;k++)put(c,g,pm,x,y-h/2+h*(k+.5)/n,0,{rx:.62,gr:'h'});for(const s of[-1,1])K.box(c,.010,h,d*.9,m,x+s*(w/2-.005),y,0);}
    else if(t==='T'){const n=Math.max(2,Math.round(w/.095));for(let k=0;k<n;k++)K.box(c,w/n-.001,h,.022,pm,x-w/2+w*(k+.5)/n,y,0,{b:.004});both(s=>put(c,dSweep(P,true,[[-.010,.009],[-.008,.016],[0,d/2-.001]],rnd()),m,x,y,0,{ry:s<0?Math.PI:0,gr:'r'}));}
    else if(t==='M'){put(c,new THREE.PlaneGeometry(w,h),dMat('mesh'),x,y,0,{gr:'u'});both(s=>put(c,dSweep(P,true,[[-.012,.001],[-.011,.008],[0,.010]],rnd()),m,x,y,0,{ry:s<0?Math.PI:0,gr:'r'}));}};
  K.glass=(c,w,h,x,y,m=K.G,z=0)=>put(c,new THREE.PlaneGeometry(w,h),m,x,y,z,{gr:'u'});
  /* -- hardware. x: where on the leaf; dir: which way the lever points -- */
  const Z=K.D/2;
  K.lever=(c,x,y=1.0,o={})=>{const dir=o.dir||-Math.sign(x)||1,m=o.m||K.M,k=o.k||'sq',zf=o.z||Z;both(s=>{const z=s*zf;
      if(k==='sq'){K.box(c,.052,.052,.008,m,x,y,z+s*.004,{b:.002});put(c,CYL_(.0085,.044,14),m,x,y,z+s*.028,{rx:Math.PI/2});K.box(c,.132,.017,.013,m,x+dir*.056,y,z+s*.050,{b:.004});if(!o.nokey){K.box(c,.052,.052,.007,m,x,y-.085,z+s*.0035,{b:.002});put(c,CYL_(.0088,.012,14),dMat('dark'),x,y-.082,z+s*.004,{rx:Math.PI/2});}}
      else{put(c,CYL_(.027,.008,28,.025),m,x,y,z+s*.004,{rx:s*Math.PI/2});put(c,CYL_(.0088,.040,16),m,x,y,z+s*.026,{rx:Math.PI/2});put(c,new THREE.SphereGeometry(.0098,14,10),m,x,y,z+s*.048);put(c,CYL_(.0085,.108,16),m,x+dir*.054,y,z+s*.048,{rz:Math.PI/2});put(c,new THREE.SphereGeometry(.0085,14,10),m,x+dir*.108,y,z+s*.048);
        if(!o.nokey){put(c,CYL_(.026,.007,28,.024),m,x,y-.085,z+s*.0035,{rx:s*Math.PI/2});put(c,CYL_(.0085,.010,14),dMat('dark'),x,y-.080,z+s*.004,{rx:Math.PI/2});K.box(c,.005,.018,.008,dMat('dark'),x,y-.094,z+s*.0042,{b:.001});}}});};
  /* a lever on a long plate (plastic and old inner doors) */
  K.plateLever=(c,x,y=1.0,o={})=>{const m=o.m||K.M;both(s=>K.box(c,.036,.235,.008,m,x,y-.05,s*(Z+.004),{b:.004}));K.lever(c,x,y,{k:'r',nokey:1,...o});both(s=>{put(c,CYL_(.0085,.012,14),dMat('dark'),x,y-.090,s*(Z+.005),{rx:Math.PI/2});K.box(c,.005,.018,.010,dMat('dark'),x,y-.104,s*(Z+.005),{b:.001});});};
  K.knob=(c,x,y=1.0,o={})=>{const m=o.m||K.M,r=o.r||1;both(s=>{if(o.front&&s<0)return;put(c,LAT([[0,0],[.030,0],[.030,.004],[.026,.008],[.013,.011],[.011,.016],[.011,.030],[.017,.037],[.026,.045],[.0295,.054],[.0275,.063],[.020,.070],[.010,.073],[0,.0735]].map(([a,b])=>[a*r,b*r]),28),m,x,y,s*Z,{rx:s*Math.PI/2});
      if(!o.nokey){put(c,CYL_(.012,.004,18),m,x,y-.09,s*(Z+.002),{rx:Math.PI/2});put(c,CYL_(.0042,.006,12),dMat('dark'),x,y-.086,s*(Z+.002),{rx:Math.PI/2});K.box(c,.0045,.014,.006,dMat('dark'),x,y-.095,s*(Z+.002),{b:.0008});}});};
  /* a long pull bar: y0..y1, square or round */
  K.bar=(c,x,y0,y1,o={})=>{const m=o.m||K.M,L=y1-y0,off=o.off||.058,r=o.r||.0135,zf=o.z||Z;both(s=>{if(o.front&&s<0)return;const z=s*(zf+off);if(o.sq)K.box(c,.030,L,.020,m,x,(y0+y1)/2,z,{b:.003});else{put(c,CYL_(r,L,20),m,x,(y0+y1)/2,z);for(const yy of[y0,y1])put(c,CYL_(r,.004,20,r*.7),m,x,yy+(yy===y0?-.002:.002),z,{rx:yy===y0?Math.PI:0});}
      for(const yy of[y0+L*.12,y1-L*.12]){if(o.sq)K.box(c,.022,.022,off,m,x,yy,s*(zf+off/2),{b:.002});else{put(c,CYL_(r*.62,off,14),m,x,yy,s*(zf+off/2),{rx:Math.PI/2});put(c,CYL_(r*1.1,.005,18),m,x,yy,s*(zf+.0025),{rx:Math.PI/2});}}});};
  /* a flush pull for sliding doors */
  K.flush=(c,x,y=1.0,o={})=>{const m=o.m||K.M,zf=o.z||Z;both(s=>{if(o.r)put(c,CYL_(.030,.004,28),m,x,y,s*(zf+.001),{rx:Math.PI/2}),put(c,CYL_(.024,.004,28),dMat('dark'),x,y,s*(zf+.0016),{rx:Math.PI/2});else{K.box(c,.040,.150,.005,m,x,y,s*(zf+.001),{b:.0015});K.box(c,.026,.128,.005,dMat('dark'),x,y,s*(zf+.0014),{b:.001});}});};
  K.kick=(c,y,h,o={})=>{const w=(o.w||c.userData.w)-.05,m=o.m||K.M;both(s=>{K.box(c,w,h,.0022,m,0,y+h/2,s*(Z+.001),{b:.0008});for(const a of[-1,1])for(const b of[-1,1])put(c,new THREE.SphereGeometry(.0035,8,6),m,a*(w/2-.014),y+h/2+b*(h/2-.014),s*(Z+.0024));});};
  K.letter=(c,y=1.0,o={})=>{const m=o.m||K.M;both(s=>{K.box(c,.270,.072,.007,m,o.x||0,y,s*(Z+.0035),{b:.003});K.box(c,.222,.040,.005,dMat('dark'),o.x||0,y,s*(Z+.0055),{b:.001});K.box(c,.216,.034,.006,m,o.x||0,y+.001,s*(Z+.0075),{b:.003});});};
  K.knocker=(c,y=1.45,o={})=>{const m=o.m||K.M,x=o.x||0;put(c,LAT([[0,0],[.030,0],[.031,.006],[.024,.013],[.020,.022],[.012,.030],[0,.032]],24),m,x,y,Z,{rx:Math.PI/2});put(c,new THREE.TorusGeometry(.046,.0068,12,32),m,x,y-.040,Z+.020,{rx:-.10});put(c,new THREE.SphereGeometry(.0125,16,12),m,x,y-.086,Z+.022);put(c,CYL_(.015,.012,18),m,x,y-.088,Z+.006,{rx:Math.PI/2});};
  K.spy=(c,y=1.52,x=0)=>both(s=>{put(c,CYL_(.010,.004,18),K.M,x,y,s*(Z+.002),{rx:Math.PI/2});put(c,new THREE.SphereGeometry(.006,12,8),dMat('dark'),x,y,s*(Z+.002));});
  /* a forged strap hinge from the hinge side */
  K.strap=(c,y,len,o={})=>{const w=c.userData.w,Z=o.z||K.D/2,dir=c.userData.ls,m=o.m||finMat('iron'),h=o.h||.050,x0=-dir*w/2,P=[[0,-h/2],[len*.72,-h*.36],[len*.80,-h*.62],[len*.88,-h*.40],[len,0],[len*.88,h*.40],[len*.80,h*.62],[len*.72,h*.36],[0,h/2]].map(p=>[p[0]*dir,p[1]]);if(dir<0)P.reverse();
    both(s=>{if(o.front&&s<0)return;put(c,plate(P,.005,[],.0015),m,x0,y,s*(Z+.0025));for(const t of[.07,.27,.47,.66,.84])put(c,new THREE.SphereGeometry(.0078,8,3,0,Math.PI*2,0,Math.PI/2),m,x0+dir*len*t,y,s*(Z+.005),{rx:s*Math.PI/2});put(c,CYL_(.011,h*1.15,14),m,x0,y,s*(Z+.006));});};
  /* a thumb latch: plate, bowed grip, thumb piece */
  K.thumb=(c,x,y=1.05,o={})=>{const m=o.m||finMat('iron');const P=[[-.018,-.13],[0,-.15],[.018,-.13],[.014,-.06],[.014,.06],[.022,.085],[0,.115],[-.022,.085],[-.014,.06],[-.014,-.06]];both(s=>{put(c,plate(P,.005,[],.0015),m,x,y,s*(Z+.0025));const C=new THREE.CatmullRomCurve3([V(0,.045,0),V(0,.035,.034),V(0,-.03,.046),V(0,-.09,.032),V(0,-.105,0)]);put(c,new THREE.TubeGeometry(C,20,.0075,10),m,x,y,s*(Z+.004),{ry:s<0?Math.PI:0});K.box(c,.030,.008,.040,m,x,y+.062,s*(Z+.024),{b:.003,rx:s*.25});});};
  K.ring=(c,x,y=1.02,o={})=>{const m=o.m||finMat('iron');both(s=>{put(c,LAT([[0,0],[.045,0],[.045,.004],[.034,.010],[.012,.014],[.012,.024],[0,.026]],20),m,x,y,s*Z,{rx:s*Math.PI/2});put(c,new THREE.TorusGeometry(.052,.0075,12,30),m,x,y-.046,s*(Z+.022));});};
  K.stud=(c,x,y,r=.011,m=finMat('iron'),front)=>both(s=>{if(front&&s<0)return;put(c,new THREE.ConeGeometry(r,r*.9,4),m,x,y,s*(Z+r*.45),{rx:s*Math.PI/2});});
  K.closer=(c)=>{const{w,h,ls}=c.userData,m=K.M;K.box(c,.23,.052,.044,m,-ls*(w/2-.22),h-.055,Z+.022,{b:.006});K.box(c,.24,.016,.007,m,-ls*(w/2-.17),h-.018,Z+.062,{rz:ls*.22,b:.002});};
  /* a rivet head */const RV=new THREE.SphereGeometry(1,7,3,0,Math.PI*2,0,Math.PI/2);K.rivet=(c,x,y,z,r=.0085,m=K.M)=>{const q=put(c,RV,m,x,y,z,{rx:Math.sign(z)*Math.PI/2});q.scale.set(r,r*.7,r);return q;};
  K.lx=c=>c.userData.ls*(c.userData.w/2-.062);return K;};
/* climbing leaves and flowers round a line of points: n leaves a metre within r of it */
DK.vine=(K,g,pts,n,r,ms,sz=.036)=>{const C=new THREE.CatmullRomCurve3(pts),L=C.getLength(),N=Math.round(n*L),P=ms.map(()=>[[],[],[]]),v=[V(),V(),V(),V()].map(()=>new THREE.Vector3()),q=new THREE.Quaternion(),e=new THREE.Euler(),d=new THREE.Vector3();for(let i=0;i<N;i++){const p=C.getPointAt(K.rnd());d.set(K.rnd()-.5,K.rnd()-.5,K.rnd()-.5).normalize().multiplyScalar(r*(.55+.45*K.rnd()));e.set(K.rnd()*6.3,K.rnd()*6.3,K.rnd()*6.3);q.setFromEuler(e);const s=sz*(.7+K.rnd()*.7),[a,no,ix]=P[Math.floor(K.rnd()*ms.length)],b=a.length/3;v[0].set(0,-s,0);v[1].set(s*.55,0,s*.22);v[2].set(0,s,0);v[3].set(-s*.55,0,s*.22);const nn=d.clone().normalize();for(const u of v){u.applyQuaternion(q).add(p).add(d);a.push(u.x,u.y,u.z);no.push(nn.x,nn.y+.25,nn.z);}ix.push(b,b+1,b+2,b,b+2,b+3);}
  ms.forEach((m,i)=>{if(P[i][0].length)K.put(g,geo(...P[i]),m);});return C;};
DK.CYL=CYL_;DK.LAT=LAT;DK.V=V;DK.geo=geo;}

/* ---- building a type once: everything a leaf or the frame is made of, merged per material ---- */
/* (in steps: doorPiece one mesh into by, doorMerge one material's pieces; the styles do them a few milliseconds a frame, 12w8b2). BAKE_PRE: f(mesh) before it's taken */
var BAKE_PRE=[];const _bkM=new THREE.Matrix4();
function doorPiece(o,inv,by,gs=1){for(const f of BAKE_PRE)f(o);{const M=_bkM;const g=o.geometry.clone();if(!g.index){const n=g.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);g.setIndex(I);}M.multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(M);if(M.determinant()<0){const X=g.index.array;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}}
    for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n)&&!(n==='color'&&o.material.vertexColors))g.deleteAttribute(n);
    /* wood grain from where each point really is, in metres (0.6 x 1.8 m a picture), offset per piece of wood */
    const gr=o.userData.gr,wood=o.material.map&&o.material.name.startsWith('fin_');if(o.material.userData.iso&&gr!=='u'&&gr!=='w'&&!g.userData.uvok)triUV(g,gr==='h'?0:gr==='z'?2:1,...(wood?o.userData.off:[0,0]));else if(!g.attributes.uv||(gr!=='u'&&!g.userData.uvok)){const P=g.attributes.position,N=g.attributes.normal,n=P.count,U=new Float32Array(n*2),G=gr==='h'?0:gr==='z'?2:1,[ou,ov]=wood?o.userData.off:[0,0];
      for(let i=0;i<n;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],a=Math.abs(N.getX(i)),b=Math.abs(N.getY(i)),c=Math.abs(N.getZ(i)),ax=a>b?(a>c?0:2):(b>c?1:2);let u,v;if(gr==='w'){U[i*2]=.5+(ax===0?p[2]:p[0])/2;U[i*2+1]=ax===1?.5+p[2]:p[1]/3;continue;}if(ax===G){u=p[(ax+1)%3];v=p[(ax+2)%3]*.3;}else{u=p[3-ax-G]+(ax===0?.11:N.getZ(i)<0?.23:0);v=p[G];}U[i*2]=u/.6*gs+ou;U[i*2+1]=v/1.8*gs+ov;}g.setAttribute('uv',new THREE.BufferAttribute(U,2));}
    /* finer grain for small things (12w8b) */else if(gs!==1&&wood&&!o.material.userData.iso&&gr!=='u'){const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*gs,U.getY(i)*gs);}
    /* a finer pattern on this one piece (us) */if(o.userData.us&&gr!=='u'){const U=g.attributes.uv,k=o.userData.us;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*k,U.getY(i)*k);}
    (by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g);}}
/* sv: where each piece starts (its first vertex), for the light shapes */
function doorMerge(m,l,g0){const g=g0||(l.length>1?mergeGeometries(l):l[0]),sv=new Uint32Array(l.length);let n=0;l.forEach((q,i)=>{sv[i]=n;n+=q.attributes.position.count;});g.computeBoundingSphere();g.computeBoundingBox();Object.defineProperty(g.userData,'sv',{value:sv,enumerable:false,configurable:true});return[g,m];}
function doorBake(root,gs=1){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),L=[];root.traverse(o=>{if(o.isMesh)L.push(o);});for(const o of L)doorPiece(o,inv,by,gs);return[...by].map(([m,l])=>doorMerge(m,l));}
/* the finishes a door is really in */
function doorSel(def,rec={}){const fins=doorFins(def);let fin=fins.includes(rec.fin)?rec.fin:null;if(!fin&&rec.color!=null&&!rec.fin){/* doors from before finishes existed had a plain colour: the nearest one */const c=new THREE.Color(rec.color);let b=9;for(const id of fins){const f=DFIN[id],q=new THREE.Color(f.ramp?f.ramp[1]:f.c),d=Math.hypot(c.r-q.r,c.g-q.g,c.b-q.b);if(d<b){b=d;fin=id;}}}
  fin=fin||def.fd||fins[0];const fr=DFIN[rec.fr]?rec.fr:def.fr&&def.fr!=='same'?def.fr:fin;return{fin,fr,hw:DFIN[rec.hw]?rec.hw:def.hw||'steel',gl:DGLASS[rec.gl]?rec.gl:def.gl||'clear'};}
function doorFins(def){return def._f||(def._f=(def.fins||'WP').split(',').flatMap(k=>DSETS[k]||(DFIN[k]?[k]:[...k].flatMap(c=>DSETS[c]||[]))));}
var DPROTO=new Map();
function doorProto(def,rec,dep,style){const s=doorSel(def,rec),k=[def.id,s.fin,s.fr,s.hw,s.gl,dep.toFixed(2),style||''].join('|');let p=DPROTO.get(k);if(p)return p;const K=DK(def,s,dep);K.style=style;K.B=WMATS[style]&&!WALL_BY[style]?.fence&&!/^log/.test(style)?WMATS[style].body:K.Fr;def.build(K);
  p={F:doorBake(K.F),L:K.leaves.map(l=>({m:doorBake(l.c.parent?l.c.parent:(()=>{const g=new THREE.Group();g.add(l.c);return g;})()),p:l.p,pose:l.pose,inst:l.inst})),post:K.post};p.glass=K.G&&[p.F,...p.L.map(l=>l.m)].flat().some(([,m])=>m===K.G);
  for(const[g,m]of[p.F,...p.L.map(l=>l.m)].flat())g.userData.door=1;DPROTO.set(k,p);return p;}
/* a door standing in its own frame of reference: x across, y up from the floor, z out of the wall. U.pose(e, s): how far open, which way */
function doorModel(def,rec={},dep=.17,style){const p=doorProto(def,rec,dep,def.body||def.id==='fgate'?style:''),g=new THREE.Group(),add=(q,L)=>{for(const[ge,m]of L){const o=new THREE.Mesh(ge,m);o.castShadow=!m.transparent;o.receiveShadow=true;q.add(o);}};add(g,p.F);
  const Q=p.L.map(l=>{const q=new THREE.Group();q.position.set(...l.p);add(q,l.m);g.add(q);return[q,l.pose];});g.userData.pose=(e,s=-1)=>{for(const[q,f]of Q)if(f)f(q,e,s);};g.userData.pose(0,-1);return g;}

/* ---- where the openings are ---- */
var DMAP=null,DMV=0,DOOR_E=new Map();/* how far open the slow ones are */
function doorT1(w){return T*wallLen(w);}
/* a door's opening on its wall: c its middle and hw half its width, in wall pieces from the start of its own */
function doorSpan(w,d){const def=DOOR_BY[d.type]||DOOR_BY.plankdoor,T1=doorT1(w),W=def?.w||1;return{def,T1,W,H:def?.h||2.1,c:.5+(d.x||0)/T1,hw:W/2/T1};}
function doorMap(){const S=state.doors;let n=0;for(const _ in S)n++;if(DMAP&&DMAP.s===S&&DMAP.v===DMV&&DMAP.n===n&&DMAP.w===state.walls)return DMAP.m;const m=new Map();
  for(const k in S){const w=state.walls[k],d=S[k];if(!w)continue;const q=doorSpan(w,d),pa=q.def?.pass||[-q.W/2,q.W/2],fl=(!!d.flip)!==(!!d.turn),p0=(fl?-pa[1]:pa[0])/q.T1,p1=(fl?-pa[0]:pa[1])/q.T1;
    for(let i=Math.floor(q.c-q.hw+1e-4);i<=Math.ceil(q.c+q.hw-1e-4)-1;i++){const wk2=i?wallStep(w,i):k;(m.get(wk2)||m.set(wk2,[]).get(wk2)).push({k,d,def:q.def,t0:Math.max(0,q.c-q.hw-i),t1:Math.min(1,q.c+q.hw-i),p0:q.c+p0-i,p1:q.c+p1-i,h:q.H,own:!i});}}
  DMAP={s:S,v:DMV,n,w:state.walls,m};return m;}
function doorsOn(k){return doorMap().get(k)||null;}
/* can you walk through it now? */
function doorPass(q){return !!(q.def?.open||q.d.bp||(openDoors.has(q.k)&&(!q.def?.slow||(DOOR_E.get(q.k)??1)>.55)));}
/* is this spot along wall piece k (t, 0..1) in an open doorway? pad: metres kept clear at each side */
function doorGap(k,t,T1,pad=.02){const L=doorsOn(k);if(!L)return false;for(const q of L)if(t>q.p0+pad/T1&&t<q.p1-pad/T1&&doorPass(q))return true;return false;}
/* can this door stand at x on wall w? every piece it covers must be there and free, and no other wall may join inside the opening. returns '' or what's wrong */
function doorWhy(w,key,def,x,ig){const T1=doorT1(w),c=.5+x/T1,hw=(def.w||1)/2/T1,m=.05/T1,gate=!!def.gate,D=WALL_DIR[w.d||0];if(w.h&&!gate)return'The wall is too low for a door';if(w.d===4&&w.cv[2]&&(hw*T1)**2/2/Math.abs(arcOf(w).r)/T>.135)return'The wall curves too much for this door';if(!!gate!==isFence(w))return gate?'Gates go in a fence':'Only a gate goes in a fence';
  for(let i=Math.floor(c-hw+1e-4);i<=Math.ceil(c+hw-1e-4)-1;i++){const k=i?wallStep(w,i):key,r=state.walls[k];if(!r||r.bp||isFence(r)!==gate)return'The wall is too short for it';
    for(const q of doorsOn(k)||[])if(q.k!==ig&&q.t0<c+hw-i+m&&q.t1>c-hw-i-m)return'There is a door in the way';
    if(!gate)for(const q of winHoles(r))if(q[0]<c+hw-i+m&&q[1]>c-hw-i-m)return'There is a window in the way';
    /* another wall meeting it inside the opening */if(i>c-hw+1e-3&&i<c+hw-1e-3){const gi=w.i+D[0]*i,gj=w.j+D[1]*i;for(let d=0;d<4;d++)if(d!==(w.d||0)&&(state.walls[wk(w.lot,gi,gj,d,w.l)]||state.walls[wk(w.lot,gi-WALL_DIR[d][0],gj-WALL_DIR[d][1],d,w.l)]))return'Another wall joins there';}}
  return'';}
/* where a door goes with the mouse at t (0..1) along wall piece key: the middle of the piece, or the joint with its neighbour (kept on the piece before the joint) */
function doorSpot(w,key,def,t){const T1=doorT1(w),L=[],add=(k,x,d)=>{const r=state.walls[k];if(r)L.push({key:k,x,w:r,d,why:doorWhy(r,k,def,x)});};add(key,0,Math.abs(t-.5));if(state.walls[wallStep(w,1)])add(key,T1/2,Math.abs(t-1));if(state.walls[wallStep(w,-1)])add(wallStep(w,-1),T1/2,Math.abs(t));
  L.sort((a,b)=>a.d-b.d);const best=L[0];if(best&&best.why&&best.d>.18){const o=L.find(q=>!q.why);if(o)return o;}return best;}
/* a door over a deep pit, or against raised ground: not without steps there (a tile beside a door can't be lowered either, 12w3) */
function doorPit(w,def){if(def.gate||w.l)return'';for(const[i,j]of lvSides(w)){const h=lvAt(w.lot,i,j);if(!h||Object.values(state.items).some(t=>t.lot===w.lot&&!t.l&&t.i===i&&t.j===j&&(t.type==='steps'||ITEM_BY[t.type]?.stairs)))continue;if(h<-.6)return'The ground is too low beside it · put steps there first';if(h>.3)return'The ground is too high beside it';}return'';}
/* doors that lost part of their wall go to the storage */
function doorsFix(){let n=0;for(const k of Object.keys(state.doors)){const w=state.walls[k],d=state.doors[k];if(w&&!(w.h&&!isFence(w))&&!doorSpanBroken(w,k,d))continue;if(d.bp)bpRefund(d.bp);else stash(d.type);delete state.doors[k];n++;if(w)wallRedraw(k);}if(n)toast(`${n===1?'A door':n+' doors'} went to your storage`,true);return n;}
function doorSpanBroken(w,k,d){const q=doorSpan(w,d);if(DOOR_BY[d.type]&&isFence(w)!==!!DOOR_BY[d.type].gate)return true;for(let i=Math.floor(q.c-q.hw+1e-4);i<=Math.ceil(q.c+q.hw-1e-4)-1;i++)if(i&&!state.walls[wallStep(w,i)])return true;return false;}
/* ---- cut-away walls: a door shows only up to the cut ---- */
var DCUT=new Map();
function doorClip(g,Y){const k=g.uuid+'|'+Y.toFixed(3);let o=DCUT.get(k);if(o)return o;if(g.boundingBox&&g.boundingBox.max.y<=Y)return g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,X=g.index,p=[],n=[],u=[],get=i=>[P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),U?U.getX(i):0,U?U.getY(i):0];
  for(let t=0;t<X.count;t+=3){const A=[get(X.getX(t)),get(X.getX(t+1)),get(X.getX(t+2))],R=[];if(A.every(v=>v[1]>=Y))continue;if(A.every(v=>v[1]<=Y))R.push(...A);else for(let i=0;i<3;i++){const a=A[i],b=A[(i+1)%3];if(a[1]<=Y)R.push(a);if((a[1]-Y)*(b[1]-Y)<0){const f=(Y-a[1])/(b[1]-a[1]);R.push(a.map((v,j)=>v+(b[j]-v)*f));}}
    for(let i=1;i+1<R.length;i++)for(const v of[R[0],R[i],R[i+1]]){p.push(v[0],v[1],v[2]);n.push(v[3],v[4],v[5]);u.push(v[6],v[7]);}}
  o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(DCUT.size>400)DCUT.clear();DCUT.set(k,o);return o;}
function doorCut(m,h){m.traverse(o=>{if(!o.isMesh)return;const y=o.parent===m?0:o.parent.position.y;const g=doorClip(o.geometry,h-y);if(!g.attributes.position.count)o.visible=false;else if(g!==o.geometry){o.geometry=g;o.material=doorCutM(o.material);}});}
/* seen from above, the cut shows the inside of the leaf: draw both sides of it */
var DCUTM=new Map();function doorCutM(m){if(m.side===THREE.DoubleSide)return m;let c=DCUTM.get(m);if(!c){c=m.clone();c.side=THREE.DoubleSide;c.name=m.name;DCUTM.set(m,c);}if(c.map!==m.map)c.map=m.map;return c;}

/* ---- placing one: the mouse picks the wall and where along it: the middle of a piece or the joint between two ---- */
var DOOR_LAST={};/* the finishes last chosen for each kind, used for the next one */
function doorHover(P,wo,wr,e,key){const def=DOOR_BY[doorType],w=state.walls[key],F=LF.get(e.lot);if(!def||!F){hideAll();hover=null;return;}let gi=P&&P.gi,gj=P&&P.gj;
  if(wo){const f=isFence(wr)&&fenceAt(),p=f&&f.o===wo?f.p:ray.intersectObject(wo,true)[0]?.point;if(p){gi=p.dot(F.ex)/T+F.w/2;gj=p.dot(F.ez)/T+F.h/2;}}
  const S=w?doorSpot(w,key,def,wallLocal(w,gi,gj)[0]):null,k='d'+(S?S.key+'|'+S.x:key)+doorType+(S?S.why:'')+JSON.stringify(DOOR_LAST[doorType]||0);if(k===hoverKey)return;hoverKey=k;hl.visible=false;const why=S?S.why||doorPit(S.w,def):def.gate?'Gates go in a fence':'Doors go in a wall';hover={key:S?S.key:key,x:S?S.x:0,bad:!!why,why};
  clearGhost();const r=S?S.w:e,dg=ghostReal(makeDoor({...r,style:r.style},doorType,WALL_H,null,{...DOOR_LAST[doorType],x:S?S.x:0,turn:S&&!def.open&&doorOut(r)<0?1:0}),!!why);
  /* the leaf sits inside the thicker wall: draw the preview on top, or the wall hides it */
  dg.traverse(m=>{if(!m.isMesh)return;const f=x=>{const c=x.clone();c.onBeforeCompile=x.onBeforeCompile;c.customProgramCacheKey=x.customProgramCacheKey;c.polygonOffset=true;c.polygonOffsetFactor=-60;c.polygonOffsetUnits=-400;return c;};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material);});
  if(def.gate&&S&&!r.l&&typeof lvWallBase==='function'){const b=lvWallBase(r);if(b)dg.position.addScaledVector(F.c,b);}ghost.add(dg);setHint(why||`${def.name} · ${S.x?'between two wall pieces':'in the middle of the piece'}`);}
/* which side of a wall is outdoors, as a door's front faces (its +z): 1, or -1 when the front would look into the room. Closed rooms are inside; with none, the side towards the middle of the lot is */
function doorOut(w){if((w.d||0)>1)return 1;const F=LF.get(w.lot);if(!F)return 1;const D=WALL_DIR[w.d||0],N=WALL_N[w.d||0],ax=F.ex.clone().multiplyScalar(D[0]).addScaledVector(F.ez,D[1]),z=new V3().crossVectors(ax,F.c),n=F.ex.clone().multiplyScalar(N[0]).addScaledVector(F.ez,N[1]),s=z.dot(n)>0?1:-1,[A,B]=lvSides({...w,d:w.d||0}),C=new Set(roomCells(w.lot,w.l||0).map(q=>q[0]+','+q[1])),a=C.has(A.join()),b=C.has(B.join());
  /* B is the tile on the n side */let front;if(a!==b)front=a?1:-1;else{const m=wallP(w,.5);front=(m[0]-F.w/2)*N[0]+(m[1]-F.h/2)*N[1]>=0?1:-1;}return front*s;}
function doorPlace(){const h=hover;if(!h?.key)return;const dd=DOOR_BY[doorType],{key}=h;if(h.why)return toast(h.why);const old=state.doors[key],fs=stored(doorType)>0,dp=dd.price||0;if(!fs&&state.credits<dp)return toast(`Not enough credits · ${dd.name} costs ₵${fmt(dp)}`);if(!fs&&dd.parts&&prtMiss(dd))return toast(prtMiss(dd));
  begin();changed();if(old)stash(old.type);const d={type:doorType,...DOOR_LAST[doorType]};if(h.x)d.x=h.x;delete d.turn;if(!dd.open&&doorOut(state.walls[key])<0)d.turn=1;state.doors[key]=d;if(fs)state.storage[doorType]--;else{state.credits-=dp;prtPay(dd);if(dp)toast(`${dd.name} built · ₵${fmt(dp)}`,true);}
  if(old)toast(`Door replaced · the old ${DOOR_BY[old.type]?.name||'door'} is in your storage`,true);wallRedraw(key);commit();if(fs||old)renderTray();keepPlacing();}
/* ---- a selected door's menu: what it, its frame, its handle and its glass are made of ---- */
var DFRAMES=['same','white','cream','lgrey','anth','black','oak','doak','walnut','honey','wash','bsteel','alu','bronze'];
function doorPop(rec,def){const s=doorSel(def,rec),row=(t,k,L,cur,nm)=>`<div class="dfr"><b>${t}</b><span>${esc(nm)}</span></div><div class="dsw">${L.map(id=>`<button data-df="${k}:${id}" title="${esc(id==='same'?'Same as the door':k==='gl'?DGLASS[id]:DFIN[id].name)}" aria-label="${esc(id==='same'?'Same as the door':k==='gl'?DGLASS[id]:DFIN[id].name)}" class="${cur===id?'on':''}${id==='same'?' same':''}" style="background:${id==='same'?finPic(s.fin):k==='gl'?{clear:'#dff1f5aa',frost:'#f2f6f6',reed:'repeating-linear-gradient(90deg,#cfe2e6 0 3px,#f4fbfc 3px 6px)',smoke:'#23292e',bronze:'#7b5836'}[id]:finPic(id)}"></button>`).join('')}</div>`;
  const F=doorFins(def),nm=id=>DFIN[id]?.name||'',fr=DFIN[rec.fr]?rec.fr:def.fr==='same'||!def.fr?'same':def.fr,glass=doorProto(def,rec,.17,'').glass;
  return(def.id==='fgate'?''/* looks like the fence it stands in */:row(def.open?'Frame':'Door','fin',F,s.fin,nm(s.fin)))+(def.gate||def.open?'':row('Frame','fr',DFRAMES,fr==='same'?'same':fr,fr==='same'?'Same as the door':nm(fr)))+(def.open?'':row(def.gate?'Fittings':'Handle','hw',DSETS.H,s.hw,nm(s.hw)))+(glass?row('Glass','gl',Object.keys(DGLASS),s.gl,DGLASS[s.gl]):'')
    +(def.open?'':`<div class="dfb"><button data-df="flip:1">⇆ Handle side</button><button data-df="turn:1">⟲ Turn round</button></div>`);}
function doorPopClick(sel,b){const rec=state.doors[sel.key],def=rec&&DOOR_BY[rec.type];if(!def)return;const[k,v]=b.dataset.df.split(':');begin();changed();if(k==='flip'||k==='turn'){if(rec[k])delete rec[k];else rec[k]=1;}else if(k==='fr'&&v==='same'){if(def.fr==='same'||!def.fr)delete rec.fr;else rec.fr=doorSel(def,rec).fin;}else rec[k]=v;if(k==='fin')delete rec.color;
  const L={};for(const q of['fin','fr','hw','gl','flip'])if(rec[q]!=null)L[q]=rec[q];DOOR_LAST[rec.type]=L;wallRedraw(sel.key);commit();$('popB').innerHTML=doorPop(rec,def);}
/* the same kind of menu for things that come in finishes: def.fpop = [[key in rec, label, finishes, the usual one]...] */
function finPop(rec,def){return def.fpop.map(([k,t,L,d])=>{const cur=DFIN[rec[k]]?rec[k]:d;return`<div class="dfr"><b>${t}</b><span>${esc(DFIN[cur]?.name||'')}</span></div><div class="dsw">${L.map(id=>`<button data-df="${k}:${id}" title="${esc(DFIN[id].name)}" aria-label="${esc(DFIN[id].name)}" class="${cur===id?'on':''}" style="background:${finPic(id)}"></button>`).join('')}</div>`;}).join('');}
function finPopClick(sel,b){const rec=state.items[sel.key],def=rec&&ITEM_BY[rec.type];if(!def)return;const[k,v]=b.dataset.df.split(':');begin();changed();rec[k]=v;removeObj('items',sel.key);addObj('items',sel.key,rec);commit();$('popB').innerHTML=sizeRow(rec)+finPop(rec,def);sizeWire(sel,rec);}
/* would this wall piece run into a doorway that stands on a joint? */
function doorJoin(s){const m=doorMap(),D=WALL_DIR[s.d||0];for(const[gi,gj]of[[s.i,s.j],[s.i+D[0],s.j+D[1]]])for(let d=0;d<4;d++){if(d===(s.d||0))continue;const L=m.get(wk(s.lot,gi,gj,d,s.l));if(L&&L.some(q=>q.t0<1e-6&&q.t1>.05&&!q.own))return true;const E=WALL_DIR[d],K2=m.get(wk(s.lot,gi-E[0],gj-E[1],d,s.l));if(K2&&K2.some(q=>q.t1>1-1e-6&&q.t0<.95))return true;}return false;}
{const s0=supported;supported=function(w){return s0(w)&&!doorJoin(w);};}
/* ---- its sound, by what it is: recorded samples ---- */
function doorNoise(open,k){const r=.96+Math.random()*.08;
  if(k==='slide'){sample('foley-wood-slide',{rate:(open?.92:1.0)*r,g:.42});if(!open)sample('mechanical-slider-heavy',{at:.0,rate:1.25*r,g:.34});else sample('impact-light-soft',{at:.46,rate:.7*r,g:.22});}
  else if(k==='glass'){sample('foley-glass-slide',{rate:.72*r,g:.26});sample('foley-wood-slide',{rate:1.25*r,g:.16});sample(open?'mechanical-latch-light':'impact-medium-soft',{at:open?0:.5,rate:.9*r,g:.3});}
  else if(k==='garage'){for(let i=0;i<5;i++)sample('mechanical-ratchet-heavy',{at:i*.42,rate:(open?.62:.56)*r,g:.30});sample('bass-rumble-short',{rate:1.1,g:.16});sample(open?'impact-medium-soft':'impact-heavy-soft',{at:open?2.0:2.1,rate:.8*r,g:.45});}
  else if(k==='shop'){doorSound(open,'wood');if(open)sample('props-shop-bell',{at:.08,rate:r,g:.30});}
  else if(k==='scifi'){sample('whoosh-fast-soft',{rate:.8*r,g:.4});sample('mechanical-lock-heavy',{off:open?.0:.2,rate:1.3*r,g:.32});}
  else if(k==='bead'){for(let i=0;i<7;i++)sample('impact-light-soft',{at:i*.05+Math.random()*.03,rate:2.2+Math.random()*1.1,g:.10});}
  else return false;return true;}
