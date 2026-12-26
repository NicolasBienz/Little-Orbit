/* ---------- a chair goes with the table beside it ----------
   A seat in your hand within half a tile of a table (also one you're moving) turns to the table's nearest side and slides up to its real edge, its front a little under the top (seatTurn, called by backTurn in 12w-lot-grid): in the
   middle of the side, or shared out evenly along a longer one (as many as have room), round a round table at every eighth of a turn. Turned by hand (R) it stays where the grid puts it, unless it looks at the table like that.
   P.tuck = where it goes (gx, gy off the small squares; kept in the save like any other place). lotFits lets a seat stand partly under a table it looks at (tuckOk), and two seats side by side count by their own width.
   tabShape(rec): the outline of its top, seen from above, in its own frame (metres): {top, P: corners, w, d, round}. tuckOf(rec): how far in front of a seat's middle the table's edge is, and how high its top: null = no table there */
const TUCK={on:new Set('chair nchair bench nbench mdbench'.split(' ')),slide:new Set('chair nchair'.split(' ')),under:.045,C:{}};
const isSeat=rec=>TUCK.on.has(rec.type)&&!rec.y;
const isTable=it=>!it.y&&!it.bp&&!BACKED.has(it.type)&&!ITEM_BY[it.type]?.stairs&&!isSeat(it)&&!ITEM_BY[it.type]?.wall&&styTopOf(it)>.62&&styTopOf(it)<1;
function tabShape(rec){const def=ITEM_BY[rec.type],s=rec.sz||1,top=styTopOf(rec)/s,ck=rec.type+'|'+(def.sty?styKey(rec):'');let q=TUCK.C[ck];
  if(!q){const ms=modelMiss.n,L=[],v=new V3();try{const o=def.make(def.sty?{...rec,sz:1}:{});o.updateMatrixWorld(true);o.traverse(m=>{const p=m.isMesh&&!m.isInstancedMesh&&!m.userData.ink&&!m.userData.fine&&m.geometry.attributes.position;if(!p)return;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.y>top-.05&&v.y<top+.012)L.push([v.x,v.z]);}});}catch(e){}
    if(L.length<3){const b=footBox({...rec,sz:1});L.length=0;L.push([b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]);}
    /* the hull round them */L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=A=>{const H=[];for(const p of A){while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>1e-9)break;H.pop();}H.push(p);}H.pop();return H;},P=half(L).concat(half(L.slice().reverse()));
    const X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);let ar=0;P.forEach((p,i)=>{const n=P[(i+1)%P.length];ar+=(p[0]*n[1]-n[0]*p[1])/2;});
    q={P,x0,x1,z0,z1,round:Math.abs(ar)/((x1-x0)*(z1-z0))<.88&&Math.abs((x1-x0)-(z1-z0))<.12};if(ms===modelMiss.n)TUCK.C[ck]=q;}
  return s===1?{...q,top}:{P:q.P.map(p=>[p[0]*s,p[1]*s]),x0:q.x0*s,x1:q.x1*s,z0:q.z0*s,z1:q.z1*s,round:q.round,top:top*s};}
/* from (x, z) along (dx, dz): how far to where it enters the outline; null: never. -1: it starts inside */
function tabHit(S,x,z,dx,dz){let a=-1e9,b=1e9;const P=S.P;for(let i=0;i<P.length;i++){const p=P[i],n=P[(i+1)%P.length],nx=n[1]-p[1],nz=p[0]-n[0],c=(p[0]-x)*nx+(p[1]-z)*nz,v=dx*nx+dz*nz;/* outward normal (nx, nz) */if(Math.abs(v)<1e-9){if(c<0)return null;continue;}const t=c/v;if(v<0)a=Math.max(a,t);else b=Math.min(b,t);}return a>b?null:a<0?b<0?null:-1:a;}
/* a place on the lot (tiles) in the thing's own frame (metres), and back; a direction */
const inFrame=(rec,gx,gy)=>{const c=itemC(rec),t=(rec.rot||0)*Math.PI/2,u=(gx-c[0])*T,v=(gy-c[1])*T,cs=Math.cos(t),sn=Math.sin(t);return[u*cs-v*sn,u*sn+v*cs];};
const offFrame=(rec,x,z)=>{const c=itemC(rec),t=(rec.rot||0)*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t);return[c[0]+(x*cs+z*sn)/T,c[1]+(z*cs-x*sn)/T];};
/* how far in front of the seat's middle that table's edge is */
function tuckAt(rec,it,S=tabShape(it)){const c=itemC(rec),[x,z]=inFrame(it,c[0],c[1]),a=((rec.rot||0)-(it.rot||0))*Math.PI/2;return tabHit(S,x,z,Math.sin(a),Math.cos(a));}
/* its real outline on the lot in metres [x0, x1, y0, y1], when it's turned by whole quarters */
const realRect=rec=>{const r=rec.rot||0;if(Math.abs(r-Math.round(r))>.01)return null;const b=footBox(rec),c=itemC(rec),P=[offFrame(rec,b.x0,b.z0),offFrame(rec,b.x1,b.z1)];return[Math.min(P[0][0],P[1][0])*T,Math.max(P[0][0],P[1][0])*T,Math.min(P[0][1],P[1][1])*T,Math.max(P[0][1],P[1][1])*T];};
const tuckOk=(a,b)=>{const s=isSeat(a)?a:isSeat(b)?b:null,o=s===a?b:a;if(!s)return false;if(isSeat(o)){/* two seats: by their real size, not by whole squares */const p=itemC(s),q=itemC(o),A=realRect(s),B=realRect(o);if(A&&B)return!(A[0]<B[1]-.02&&A[1]>B[0]+.02&&A[2]<B[3]-.02&&A[3]>B[2]+.02);const f=footBox(s),g=footBox(o);return Math.hypot(p[0]-q[0],p[1]-q[1])*T>(f.x1-f.x0+g.x1-g.x0)/2-.03;}
  if(!isTable(o))return false;const d=tuckAt(s,o);return d!=null&&d>.09&&d<1.3;};
function tuckOf(rec){if(!rec||!rec.lot||!isSeat(rec))return null;let b=null;for(const it of Object.values(state.items)){if(it.lot!==rec.lot||(it.l||0)!==(rec.l||0)||it===rec||!styTopOf(it)||!isTable(it))continue;const c=itemC(rec),k=itemC(it);if(Math.hypot(c[0]-k[0],c[1]-k[1])>2)continue;const S=tabShape(it),d=tuckAt(rec,it,S);if(d!=null&&d>=0&&d<.7&&(!b||d<b.d))b={d,top:S.top};}return b;}
function seatTurn(P){const rec={type:itemType,lot:P.lot,l:lvl,...(moving?moving.rec.lk?{lk:moving.rec.lk}:{}:styNew(ITEM_BY[itemType])),sz:moving?.rec.sz||lookSz(itemType)};let b=null,bd=.6*T;
  for(const[k,it]of Object.entries(state.items)){if(it.lot!==P.lot||(it.l||0)!==lvl||k===moving?.key||!isTable(it))continue;const c=itemC(it);if(Math.hypot(c[0]-P.gi,c[1]-P.gj)>3)continue;
    const S=tabShape(it),[x,z]=inFrame(it,P.gi,P.gj),e=Math.max(S.x0-x,x-S.x1,S.z0-z,z-S.z1);if(e<bd){bd=e;b={it,S,x,z};}}
  if(!b)return;const{it,S,x,z}=b,f=footBox(rec),E=stySeat(rec),wd=f.x1-f.x0,mx=(S.x0+S.x1)/2,mz=(S.z0+S.z1)/2,/* arms don't go under a top: they stop at its edge */front=E&&E.arm||wd>.6&&wd<.95?f.z1+.015:Math.max(.14,Math.min(f.z1,E&&E.fr||.2)-TUCK.under),L=[];
  if(S.round&&wd<.8){const a=Math.round(Math.atan2(x-mx,z-mz)/(Math.PI/4))*Math.PI/4,h=tabHit(S,mx+Math.sin(a)*4,mz+Math.cos(a)*4,-Math.sin(a),-Math.cos(a)),r=4-h+front;L.push({x:mx+Math.sin(a)*r,z:mz+Math.cos(a)*r,a:a+Math.PI,d:0});}
  else{const W=S.x1-S.x0,D=S.z1-S.z0,ds=[S.z1-z,x-S.x0,z-S.z0,S.x1-x],inside=Math.min(...ds)>0,/* 0 front, 1 left, 2 back, 3 right */
      out=ds.map(q=>-q),i=inside?ds.indexOf(Math.min(...ds)):out.indexOf(Math.max(...out)),al=i%2===0,len=al?W:D,m=al?mx:mz,u=(al?x:z)-m,n=Math.max(1,Math.floor((len-.10)/(wd+.04))),C=[0];for(let j=0;j<n;j++)C.push((j-(n-1)/2)*(len-.10)/n);
    const v=C.reduce((p,q)=>Math.abs(q-u)<Math.abs(p-u)-1e-6?q:p),dx=[0,1,0,-1][i],dz=[-1,0,1,0][i],sx=al?m+v:i===1?S.x0-4:S.x1+4,sz=al?i===0?S.z1+4:S.z0-4:m+v,h=tabHit(S,sx,sz,dx,dz)??4,q=h-front;L.push({x:sx+dx*q,z:sz+dz*q,a:Math.atan2(dx,dz)});}
  const g=L[0],r4=((g.a/(Math.PI/2)+(it.rot||0))%4+4)%4,r=Math.round(r4*2)/2%4;if(Math.abs(r-r4)>.02&&Math.abs(r-r4)<3.98)return;if(ROTH&&Math.round(rot)%8!==Math.round(r*2)%8)return;
  const c=offFrame(it,g.x,g.z),R6=v=>Math.round(v*1e6)/1e6;if(c[0]<.05||c[1]<.05||c[0]>P.F.w-.05||c[1]>P.F.h-.05)return;rot=Math.round(r*2)%8;P.tuck=[R6(c[0]),R6(c[1])];}
