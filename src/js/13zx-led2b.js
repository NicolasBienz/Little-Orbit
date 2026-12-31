/* ---------- strip lights: where a wall strip hangs, how long it is, what its light falls on (13zx-led2b) ----------
   rec.ln = its real length in metres, worked out when it's put down: the length chosen in its looks (row ln), or what is free on that wall at that height: it ends at the corner, at a door's or a window's frame, at the next strip, never in them (LST.fit).
   In the hand it moves in steps of 5 cm and catches the ends and the middle of the free stretch, the ceiling and the floor. Upright (row di) it is as long as the wall is high at most.
   Everything goes through the walls' own rules (12w-lot-grid): these are wrappers that only look at LST.wall things.
     a style (13zx-led3): y = its usual middle over the floor · e: [down, up] how far it reaches from there, or a function of the look · z: how far it stands out · top: it belongs under the ceiling and jumps there from further away · hid: rows it hasn't got
       s: what the walls get of its light: {dy source over its middle, h how far off the wall, k how strong, up/dn 0 = nothing that way} (LST.beside)
   LST.lay cuts a card of light on a ceiling or a floor to the room it is in.
   One switch and one look for all that belong together: LST.kin. */
LST.wall=new Set();LST.foot=new Map();LST.box=new Map()/* wall things whose measures are known without drawing them: rec → {x0, x1, y0, y1, z1} */;LST.C0=2.94;
{const PI=Math.PI,ZW=MIR_BACK,YM=1.5,q6=x=>Math.round(x*1e6)/1e6,sty=(rec,L)=>{const d=ITEM_BY[rec.type];return d.sty.by[(L||styLook(d,rec)).s];};
LST.ZW=ZW;LST.YM=YM;
/* upright? some styles only lie */LST.up=(L,st)=>L.di==='v'&&!(st&&st.hid&&st.hid.includes('di'));
/* a picture for a button: nobody has put it anywhere */LST.shot=rec=>!LST.hand&&(!rec||rec.ln==null&&rec.lot==null);LST.hand=0;
/* the underside over it: an old ceiling tile hangs 2 cm lower than the floor above */
const roofY=rec=>SH(rec.lot,rec.l)-(rec.i!=null&&state.floors[fk(rec.lot,rec.i,rec.j,rec.l||0)+'|c']?.0415:.0215);LST.drop=rec=>rec&&rec.lot&&LF.has(rec.lot)&&state.floors[fk(rec.lot,...tileOf(LF.get(rec.lot),itemC(rec)),rec.l||0)+'|c']?.02:0;
const high=rec=>rec.lot&&LF.has(rec.lot)?roofY(rec)-hangUp(rec)-.014:WALL_H-.06,ee=(st,L)=>typeof st.e==='function'?st.e(L):st.e;
LST.ln=(rec,L)=>{const w=rec&&rec.ln>0?rec.ln:+(L.ln||2);return LST.up(L,sty({type:'ledstrip'},L))?Math.min(w,high(rec||{})):w;};
/* ---- its measures without drawing it ---- */
const ext=(rec,L)=>{L=L||styLook(ITEM_BY[rec.type],rec);const st=sty(rec,L),h=LST.ln(rec,L)/2,[a,b]=ee(st,L);return LST.up(L,st)?{x0:-b,x1:a,y0:YM-h,y1:YM+h,z1:st.z||.03}:{x0:-h,x1:h,y0:st.y-a,y1:st.y+b,z1:st.z||.03};};
LST.ext=ext;
{const f0=footBox;footBox=function(rec){const B=LST.box.get(rec.type);if(!B&&!LST.wall.has(rec.type))return f0(rec);const q=B?B(rec):ext(rec);return{x0:q.x0,x1:q.x1,z0:ZW,z1:ZW+q.z1};};}
{const b0=hangBox;hangBox=function(rec){const B=LST.box.get(rec.type);if(!B&&!LST.wall.has(rec.type))return b0(rec);const q=B?B(rec):ext(rec);return{y0:q.y0,y1:q.y1};};}
/* on ceilings and floors: exactly the small squares it is drawn for, so lines meet */
{const f0=footBox;footBox=function(rec){const F=LST.foot.get(rec.type);if(!F)return f0(rec);const[w,h]=F(styLook(ITEM_BY[rec.type],rec)),a=w*T/6,b=h*T/6;return{x0:-a,x1:a,z0:-b,z1:b};};}
/* how high the ceiling is over its foot (drawn at LST.C0) */LST.ceilY=rec=>rec&&rec.lot&&LF.has(rec.lot)?roofY(rec)-(lotY(rec)-LY(rec.lot,rec.l)):LST.C0;
/* right up to the ceiling and down to the floor */
{const l0=hangLim;hangLim=function(rec){if(!LST.wall.has(rec.type))return l0(rec);const b=hangBox(rec),u=hangUp(rec),lo=Math.max(.012,.012-u)-b.y0,hi=roofY(rec)-u-b.y1;return lo>hi?[(lo+hi)/2,(lo+hi)/2]:[lo,hi];};}
/* two upright ones may stand 10 cm apart */
{const k0=itemKeyFor;itemKeyFor=function(rec){const k=k0(rec);if(!LST.wall.has(rec.type)||rec.gx==null)return k;const t=(rec.rot||0)*PI/2;return k+'~'+Math.round(((rec.gx-rec.i-.5)*Math.cos(t)-(rec.gy-rec.j-.5)*Math.sin(t))*200);};}
/* ---- the free stretches of the wall it hangs on, round s, in pieces of wall. o.y: [y0, y1] another height · o.free: never mind what hangs there · o.solid: nor doors and windows ----
   → {R: [[from, to]], B: what is in the way [from, to, why], O: doors and windows [from, to, foot, top], u: pieces a metre, L: hangLie} */
const runs=LST.runs=(rec,self,s,o={})=>{const L=hangLie(rec),len=L.r%1?Math.SQRT2:1,u=1/(T*len),e=.0605*u,y0=o.y?o.y[0]:L.y0,y1=o.y?o.y[1]:L.y1,B=[],O=[],Q={L,u,R:[],B,O};
  const one=i=>{const k=L.key(i),w=state.walls[k];if(!w||isFence(w)||w.bp||w.d===4||w.h&&y1>wallH(w)-.05)return null;const p=wallPart(w),a=i+(p?wallA(w):0),b=i+(p?wallB(w):1),n=b-a;for(const q of doorsOn(k)||[])O.push([a+q.t0*n-e,a+q.t1*n+e,0,q.h+.06]);for(const q of winHoles(w))O.push([a+q[0]*n-e,a+q[1]*n+e,q[2]-.06,q[3]+.06]);return[a,b];};
  const i0=Math.floor(s+1e-6),c=one(i0),far=o.far||9;if(!c)return Q;let[a,b]=c;for(let i=i0-1;i>i0-far&&Math.abs(a-i-1)<1e-6;i--){const q=one(i);if(!q||Math.abs(q[1]-i-1)>1e-6)break;a=q[0];}for(let i=i0+1;i<i0+far&&Math.abs(b-i)<1e-6;i++){const q=one(i);if(!q||Math.abs(q[0]-i)>1e-6)break;b=q[1];}
  if(!o.solid)for(const q of O)if(q[2]<y1&&q[3]>y0)B.push([q[0],q[1],'open']);
  if(L.cross)for(let i=Math.ceil(a-1e-6);i<=Math.floor(b+1e-6);i++){const w=state.walls[L.cross(i)];if(w&&!isFence(w)){const d=w.style==='log'?.112:.0425;B.push([i-d,i+d,'cross']);}}
  if(!o.free)hangNear(rec,self,L,q=>{if(q.y0<y1-.011&&q.y1>y0+.011)B.push([q.m-q.h,q.m+q.h,'taken']);return false;});
  B.sort((p,q)=>p[0]-q[0]);let x=a;for(const q of B){if(q[0]>x+1e-6)Q.R.push([x,Math.min(q[0],b)]);x=Math.max(x,q[1]);if(x>=b)break;}if(x<b-1e-6)Q.R.push([x,b]);Q.a=a;Q.b=b;return Q;};
/* stands it with its middle at m (pieces of wall along its line) */
const stand=(rec,L,m)=>{const F=LF.get(rec.lot),r=L.r,th=r*PI/2;if(r%1){const D=WALL_DIR[L.d||(r===.5||r===2.5?3:2)],c0=itemC(rec),off=L.m-(c0[0]-Math.sin(th)*.5),x=m-off,line=+L.line.split('|')[1];rec.gx=q6(x+Math.sin(th)*.5);rec.gy=q6(line+D[1]*x+Math.cos(th)*.5);}
  else{const c=itemC(rec),hz=r%2===0,off=L.m-(hz?c[0]:c[1]);if(hz)rec.gx=q6(m-off);else rec.gy=q6(m-off);}[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);return rec;};
/* rec (standing on its wall, hy set) with the mouse at s along it → the same with its place and ln, or null: no room */
LST.fit=(rec,self,s,o={})=>{const n={...rec};delete n.ln;const d=ITEM_BY[n.type],K=styLook(d,n),up=LST.up(K,sty(n,K)),{L,u,R}=runs(n,self,s),want=up?2*L.h:+(K.ln||2)*u,min=up?want-1e-6:.249*u;let r=null,bd=1e9;for(const q of R){if(q[1]-q[0]<min)continue;const e=s<q[0]?q[0]-s:s>q[1]?s-q[1]:0;if(e<bd){bd=e;r=q;}}if(!r||bd>.6)return null;
  const w=Math.min(want,r[1]-r[0]-2e-5),h=w/2,A=r[0]+h+1e-5,B=r[1]-h-1e-5,st=.05*u;let m=o.keep?cl(s,A,B):cl(A+Math.round((s-A)/st)*st,A,B);if(!o.keep){let e=.13*u;for(const t of[A,B,(A+B)/2]){const q=Math.abs(t-s);if(q<e){e=q;m=t;}}}
  if(!up)n.ln=Math.floor(w/u*1000+.02)/1000;else n.ln=LST.ln(n,K);return stand(n,L,m);};
/* its height: up to the ceiling when it's nearly there, down to the floor */
const toTop=(n,want,o={})=>{const[lo,hi]=hangLim(n),st=sty(n),t=st.top?.42:.11;return Math.abs(want-hi)<t||want>hi?hi:!st.top&&Math.abs(want-lo)<.07||want<lo?lo:o.v??want;};
/* ---- in the hand ---- */
{const p0=paintSpot;paintSpot=function(lot,F,gi,gj,l,what,aim){if(!what||!LST.wall.has(what.type))return p0.apply(this,arguments);const w={...what};delete w.ln;const q=p0.call(this,lot,F,gi,gj,l,w,aim);LST.sp=null;if(q.side<0)return q;const n={...w,...q.rec,rot:q.side},L=hangLie(n);let s;
   if(q.side%1){const i=cl(Math.floor(gi),0,F.w-1),j=cl(Math.floor(gj),0,F.h-1),a=gi-i,b=gj-j;s=i+(q.side===1.5||q.side===3.5?(a+b)/2:(a+1-b)/2);}else s=q.side%2===0?gi:gj;if(aim)s-=HANG.ox;
   if(!HANG.k){const want=aim&&!aim.low?aim.y-HANG.oy-(L.y0+L.y1)/2+(n.hy||0):n.hy||0,v=toTop(n,want,{v:n.hy||0});if(v!==(n.hy||0))hangSet(n,hangFit(n,v));}
   const z=LST.fit(n,moving?.key,s);if(!z){const b=runs(n,moving?.key,s),why=b.B.find(t=>s>=t[0]&&s<=t[1])?.[2]||(b.R.length?'taken':'nowall');if(why==='taken')HANG.by=null;return{...q,rec:hangSet({...q.rec},n.hy),bad:true,why};}
   const rec=hangSet({lot,l,gx:z.gx,gy:z.gy,i:z.i,j:z.j,ln:z.ln},z.hy),y=hangWhy({...w,...rec,rot:q.side},moving?.key),G=hangLie({...w,...rec,rot:q.side}),hz=q.side%2===0,c=Math.max(1,Math.ceil(G.h*6-.15));LST.sp=rec;
   const hl=q.side%1?q.hl:hz?{x0:G.m-G.h,x1:G.m+G.h,y0:q.hl.y0,y1:q.hl.y1,w:c,h:1}:{x0:q.hl.x0,x1:q.hl.x1,y0:G.m-G.h,y1:G.m+G.h,w:1,h:c};return{rec,side:q.side,bad:!!y,why:y,hl};};}
{const m0=placeModel;placeModel=function(def,extra,sz,bad){if(!LST.wall.has(def.id)){LST.hand=1;try{return m0.apply(this,arguments);}finally{LST.hand=0;}}return m0(def,{...extra,ln:LST.sp?LST.sp.ln:+(styLook(def,moving?moving.rec:styNew(def)).ln||2)},sz,bad);};}
/* ---- a placed one after its style, length or direction changed: fitted again, its middle where it was ---- */
LST.refit=key=>{const r=state.items[key];if(!r||!r.lot)return key;const q={...r};let hy=r.hy||0;if(sty(q).top){const v=toTop(q,hy);if(v!==hy)hy=v;}const n=hangSet(q,hangFit(q,hy)),z=LST.fit(n,key,hangLie(r).m,{keep:1});if(!z)return key;if(z.ln===r.ln&&z.gx===r.gx&&z.gy===r.gy&&(z.hy||0)===(r.hy||0))return key;removeObj('items',key);Object.assign(r,z);if(!z.hy)delete r.hy;const k=itemKeyFor(r),to=k!==key&&!state.items[k]?k:key;if(to!==key){delete state.items[key];state.items[to]=r;}addObj('items',to,r);if(popSel&&popSel.key===key){popSel.key=to;if(OI.sel)OI.o=null;}return to;};
/* ================= what its light falls on ================= */
const wallTint=k=>{const w=state.walls[k],m=w&&WMATS[w.style];return LST.tint(m&&m.body);},flTint=f=>LST.tint(FMATS[f.style]||FMATS.oak),PLAIN=[1,1,1],
/* the ceiling (or the floor) of one tile: [its colour, its height over the storey], null: there is none */
under=(lot,i,j,l,kind)=>{if(kind==='f'){const f=state.floors[fk(lot,i,j,l)];return f&&!overStairs(f)?[flTint(f),.0435+(l?0:lvAt(lot,i,j))]:null;}const c=state.floors[fk(lot,i,j,l)+'|c'];if(c&&!overStairs(c))return[flTint(c),SH(lot,l)-.0435];const f=state.floors[fk(lot,i,j,l+1)];return f&&!overStairs(f)?[flTint(f),SH(lot,l)-.0235]:null;},
/* the part of a convex shape on the inner side of a line */cut=(P,a,b,c)=>{const O=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=a*p[0]+b*p[1]-c,e=a*q[0]+b*q[1]-c;if(d>=0)O.push(p);if(d>=0!==e>=0){const t=d/(d-e);O.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}return O;};
/* a rectangle of light in the model's x and z, on the ceiling ('c') or the floor ('f') → its pieces [{P corners 0..1 (none: all of it), c colour, y over the model's foot}]: only where there is one, only in this room. at: a place in the room, model x and z */
LST.lay=(rec,x0,x1,z0,z1,kind,at=[0,0])=>{const F=rec&&rec.lot&&LF.get(rec.lot);if(!F)return[{c:PLAIN,y:null}];const lot=rec.lot,l=rec.l||0,c=itemC(rec),th=(rec.rot||0)*PI/2,cs=Math.cos(th),sn=Math.sin(th),to=(x,z)=>[c[0]+(x*cs+z*sn)/T,c[1]+(z*cs-x*sn)/T],Q=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(p=>to(...p)),w=x1-x0,h=z1-z0,
   back=p=>{const u=(p[0]-c[0])*T,v=(p[1]-c[1])*T;return[Math.round(((u*cs-v*sn)-x0)/w*1e4)/1e4,Math.round(((u*sn+v*cs)-z0)/h*1e4)/1e4];},X=Q.map(p=>p[0]),Y=Q.map(p=>p[1]),id=roomTris(lot,l).id,me=id.get(rmTri(...to(...at))),O=[],y0=lotY(rec)-LY(lot,l)+(rec.hy||0);let all=1;
   for(let i=Math.floor(Math.min(...X)+1e-6);i<Math.max(...X)-1e-6;i++)for(let j=Math.floor(Math.min(...Y)+1e-6);j<Math.max(...Y)-1e-6;j++){if(i<0||j<0||i>=F.w||j>=F.h){all=0;continue;}const s=[0,1,2,3].map(t=>id.get(i+','+j+','+t)===me),n=s.filter(Boolean).length,u=n&&under(lot,i,j,l,kind);if(!u){all=0;continue;}
     let P=Q;for(const e of[[1,0,i],[-1,0,-i-1],[0,1,j],[0,-1,-j-1]])if(P.length)P=cut(P,...e);if(P.length<3)continue;if(n===4){O.push({P:P.map(back),c:u[0],y:u[1]-y0});continue;}all=0;
     /* a slanted wall goes through it: quarter by quarter */const m=[i+.5,j+.5],K=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];s.forEach((ok,t)=>{if(!ok)return;let p=P;for(const[a,b]of[[K[t],K[(t+1)%4]],[K[(t+1)%4],m],[m,K[t]]]){const A=a[1]-b[1],B=b[0]-a[0];if(p.length)p=cut(p,A,B,A*a[0]+B*a[1]);}if(p.length>2)O.push({P:p.map(back),c:u[0],y:u[1]-y0});});}
   if(all&&O.length>1&&O.every(e=>e.c===O[0].c&&Math.abs(e.y-O[0].y)<1e-4))return[{c:O[0].c,y:O[0].y}];return O;};
/* the wall round it inside x0..x1, y0..y1 (the model's metres), without doors and windows: [[x0, x1, y0, y1], ...]. y: where the light is; it doesn't reach past a window to what is on the other side of it. null: only the free stretch it hangs in */
const footY=rec=>state.floors[fk(rec.lot,rec.i,rec.j,rec.l||0)]?.04:.015,bits=LST.bits=(rec,x0,x1,y0,y1,y)=>{const G=hangLie(rec),o=hangUp(rec)+(rec.hy||0),q=runs(rec,null,G.m,{free:1,solid:y==null?0:1}),r=q.R.find(t=>t[0]<=G.m&&t[1]>=G.m)||[G.m-G.h,G.m+G.h],fw=G.r===0||G.r===3||G.r===.5||G.r===3.5,X=m=>(fw?m-G.m:G.m-m)/q.u;
  x0=Math.max(X(fw?r[0]:r[1]),x0);x1=Math.min(X(fw?r[1]:r[0]),x1);y0=Math.max(y0,footY(rec)-o);y1=Math.min(y1,roofY(rec)-o);if(y==null)return[[x0,x1,y0,y1]];
  const O=q.O.map(e=>[Math.min(X(e[0]),X(e[1])),Math.max(X(e[0]),X(e[1])),e[2]-o,e[3]-o]).filter(e=>e[0]<x1&&e[1]>x0&&e[2]<y1&&e[3]>y0),E=[...new Set([x0,x1,...O.flatMap(e=>[e[0],e[1]]).filter(v=>v>x0&&v<x1)])].sort((p,q)=>p-q),B=[];
  for(let i=0;i+1<E.length;i++){const m=(E[i]+E[i+1])/2;let u=y1,d=y0;for(const e of O)if(m>e[0]&&m<e[1]){if((e[2]+e[3])/2>y)u=Math.min(u,Math.max(y,e[2]+.03));else d=Math.max(d,Math.min(y,e[3]-.03));}if(u>d+.01&&E[i+1]>E[i]+1e-4)B.push([E[i],E[i+1],d,u]);}return B;};
/* a figure (F: LST.field) on its wall, its middle at y */LST.figWall=(rec,F,y,h,k=1)=>{const w=F.x1-F.x0,d=F.y1-F.y0,z=ZW+.0035,at=rec.lot&&LF.has(rec.lot)&&rec.gx!=null,c=at?wallTint(hangLie(rec).key(Math.floor(hangLie(rec).m))):PLAIN;return(at?bits(rec,F.x0,F.x1,y+F.y0,y+F.y1,y):[[F.x0,F.x1,y+F.y0,y+F.y1]]).map(([a,b,e,f])=>({o:[F.x0,y+F.y0,z],a:[w,0,0],b:[0,d,0],x:[0,0],d:[0,0],h,hl:-1,c,k,n:[0,0,1],ax:0,half:0,P:[[a,e],[b,e],[b,f],[a,f]].map(p=>[(p[0]-F.x0)/w,(p[1]-y-F.y0)/d])}));};
/* S: {y source in the model's metres, h, k, up, dn} · ln, up → cards for LST.wash */
LST.beside=(rec,L,S,ln,up)=>{const hl=ln/2,at=rec.lot&&LF.has(rec.lot)&&rec.gx!=null,z=ZW+.0035,k=S.k||1,W=.60,C=[],ax=up?2:1,half=S.half?1:0,card=(o,a,b,x,d,h,c,n,P)=>C.push({o,a,b,x,d,h,hl,c,k,n,ax,half,...(P?{P}:{})}),FR=[0,0,1];
  if(!at){if(up)card([-.5,YM-hl,z],[0,ln,0],[1,0,0],[-hl,hl],[-.5,.5],S.h,PLAIN,FR);else{const u=S.up===0?0:.36,d=S.dn===0?0:.5;card([-hl-.3,S.y-d,z],[ln+.6,0,0],[0,u+d,0],[-hl-.3,hl+.3],[-d,u],S.h,PLAIN,FR);}return C;}
  const G=hangLie(rec),c=wallTint(G.key(Math.floor(G.m))),o=hangUp(rec)+(rec.hy||0),top=roofY(rec)-o,bot=footY(rec)-o;
  if(up){for(const[l,n,d,u]of bits(rec,-W,W,YM-hl,YM+hl,null))card([l,d,z],[0,u-d,0],[n-l,0,0],[d-YM,u-YM],[l,n],S.h,c,FR);return C;}
  const B=bits(rec,-hl-.36,hl+.36,S.dn===0?S.y:S.y-W,S.up===0?S.y:S.y+W,S.y),x0=Math.min(...B.map(e=>e[0])),x1=Math.max(...B.map(e=>e[1]));if(!B.length)return C;for(const[l,n,d,u]of B)card([l,d,z],[n-l,0,0],[0,u-d,0],[l,n],[d-S.y,u-S.y],S.h,c,FR);
  for(const[kind,on]of [['c',S.up!==0&&top-S.y<W],['f',S.dn!==0&&S.y-bot<W]])if(on)for(const e of LST.lay(rec,x0,x1,ZW,ZW+W,kind,[0,0]))if(e.y!=null)card([x0,e.y,ZW],[x1-x0,0,0],[0,0,W],[x0,x1],[-S.h,W-S.h],Math.max(.03,Math.abs(e.y-S.y)),e.c,[0,kind==='c'?-1:1,0],e.P);
  return C;};
/* a lot with an odd and an even side: along the one way the wave starts half a wave later, so it meets itself in the corners */
LST.half=rec=>{const F=rec&&rec.lot&&LF.get(rec.lot);return F&&(F.w+F.h)%2&&Math.round((rec.rot||0)*2)%4===2?1:0;};
/* walls, floors or doors changed near it: only its soft light is laid anew */
LST.look=()=>{const v=(ROOM.ver||0)+'/'+(ROOM.dv||0);if(LST.ver===v)return;LST.ver=v;for(const[k,o]of objs.items){const w=o.userData.wash,r=w&&state.items[k];if(r&&w.userData.lay){const g=LST.cardG(w.userData.lay(r));if(g!==w.geometry)w.geometry=g;}}};
{const t0=LED.tick;let t=0;LED.tick=dt=>{t0(dt);if((t+=dt)>1){t=0;safe(LST.look);}};}
/* where the lamp of the pool stands: a strip lights a room softly, so half way into the room and half way up, or it would burn a round spot on the wall. y: the strip's middle in the model → [height, further out than the tile's middle] */
LST.lampAt=(rec,y)=>{const h=rec.hy||0,r=rec.rot||0;let n=2;if(rec.lot&&LF.has(rec.lot)&&rec.gx!=null&&!(r%1)){const c=itemC(rec),D=[[0,1],[1,0],[0,-1],[-1,0]][r],i=Math.floor(c[0]+1e-6),j=Math.floor(c[1]+1e-6);n=1;while(n<3&&!state.walls[sideWall(rec.lot,i+D[0]*(n-1),j+D[1]*(n-1),rec.l||0,(r+2)%4)])n++;}return[Math.max(.8,Math.min(1.7,y+h))-h,Math.min(n*T/2,2.6)-T/2];};
/* ================= those that belong together ================= the same thing in the same room at the same height, lying (upright ones and those alone: only itself) */
LST.kin=key=>{const r=state.items[key];if(!r||!LST.wall.has(r.type)||!r.lot)return[];const d=ITEM_BY[r.type],L=styLook(d,r);if(LST.up(L,sty(r,L)))return[];const q=ROOM.lamps.get(key),g=q&&q.gid,y=hangLie(r),mid=(y.y0+y.y1)/2,O=[];for(const[k,it]of Object.entries(state.items)){if(k===key||it.type!==r.type||it.lot!==r.lot||(it.l||0)!==(r.l||0)||it.bp)continue;const p=ROOM.lamps.get(k);if((p&&p.gid||0)!==(g||0))continue;const L2=styLook(d,it);if(LST.up(L2,sty(it,L2)))continue;const z=hangLie(it);if(Math.abs((z.y0+z.y1)/2-mid)<.12&&(g||z.line===y.line))O.push(k);}return O;};
{const u0=lampUse;lampUse=function(){const t=lampThing(),r=u0.apply(this,arguments);if(r&&t&&LST.wall.has(t.it.type)){for(const k of LST.kin(t.key))state.items[k].sw=t.it.sw;save();}return r;};}
}
