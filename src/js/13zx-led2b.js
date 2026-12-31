/* ---------- strip lights: where a wall strip hangs and how long it is (13zx-led2b) ----------
   rec.ln = its real length in metres, worked out when it's put down: the length chosen in its looks (row ln), or what is free on that wall at that height: it ends at the corner, at a door's or a window's frame, at the next strip, never in them (LST.fit).
   In the hand it moves in steps of 5 cm and catches the ends and the middle of the free stretch, the ceiling and the floor. Upright (row di) it is as long as the wall is high at most.
   Everything goes through the walls' own rules (12w-lot-grid): these are wrappers that only look at LST.wall things.
     style: y = its usual middle over the floor · e: [down, up] how far it reaches from there · s: what the wall gets of its light: {y source, h how far off the wall, k how strong, up/dn 0 = nothing that way} (LST.beside)
   One switch and one look for all that belong together: LST.kin. */
LST.wall=new Set();
{const ZW=MIR_BACK,YM=1.5,q6=x=>Math.round(x*1e6)/1e6,sty=(rec,L)=>{const d=ITEM_BY[rec.type];return d.sty.by[(L||styLook(d,rec)).s];};
LST.ZW=ZW;LST.YM=YM;
/* upright? some styles only lie */LST.up=(L,st)=>L.di==='v'&&!(st&&st.hid&&st.hid.includes('di'));
/* a picture for a button: nobody has put it anywhere */LST.shot=rec=>!rec||rec.ln==null&&rec.lot==null;
const high=rec=>rec.lot&&LF.has(rec.lot)?SH(rec.lot,rec.l)-.022-hangUp(rec)-.012:WALL_H-.06;
LST.ln=(rec,L)=>{const w=rec&&rec.ln>0?rec.ln:+(L.ln||2);return LST.up(L,sty({type:'ledstrip'},L))?Math.min(w,high(rec||{})):w;};
/* ---- its measures without drawing it ---- */
const ext=(rec,L)=>{L=L||styLook(ITEM_BY[rec.type],rec);const st=sty(rec,L),h=LST.ln(rec,L)/2,[a,b]=st.e;return LST.up(L,st)?{x0:-b,x1:a,y0:YM-h,y1:YM+h,z1:st.z||.03}:{x0:-h,x1:h,y0:st.y-a,y1:st.y+b,z1:st.z||.03};};
LST.ext=ext;
{const f0=footBox;footBox=function(rec){if(!LST.wall.has(rec.type))return f0(rec);const q=ext(rec);return{x0:q.x0,x1:q.x1,z0:ZW,z1:ZW+q.z1};};}
{const b0=hangBox;hangBox=function(rec){if(!LST.wall.has(rec.type))return b0(rec);const q=ext(rec);return{y0:q.y0,y1:q.y1};};}
/* right up to the ceiling and down to the floor */
{const l0=hangLim;hangLim=function(rec){if(!LST.wall.has(rec.type))return l0(rec);const b=hangBox(rec),u=hangUp(rec),lo=Math.max(.012,.012-u)-b.y0,hi=SH(rec.lot,rec.l)-.0215-u-b.y1;return lo>hi?[(lo+hi)/2,(lo+hi)/2]:[lo,hi];};}
/* two upright ones may stand 10 cm apart */
{const k0=itemKeyFor;itemKeyFor=function(rec){const k=k0(rec);if(!LST.wall.has(rec.type)||rec.gx==null)return k;const t=(rec.rot||0)*Math.PI/2;return k+'~'+Math.round(((rec.gx-rec.i-.5)*Math.cos(t)-(rec.gy-rec.j-.5)*Math.sin(t))*200);};}
/* ---- the free stretches of the wall it hangs on, round s, in pieces of wall. o.y: [y0, y1] another height · o.free: never mind what hangs there ---- */
const runs=LST.runs=(rec,self,s,o={})=>{const L=hangLie(rec),len=L.r%1?Math.SQRT2:1,u=1/(T*len),e=.0605*u,y0=o.y?o.y[0]:L.y0,y1=o.y?o.y[1]:L.y1,B=[],Q={L,u,R:[],B};
  const one=i=>{const k=L.key(i),w=state.walls[k];if(!w||isFence(w)||w.bp||w.d===4||w.h&&y1>wallH(w)-.05)return null;const p=wallPart(w),a=i+(p?wallA(w):0),b=i+(p?wallB(w):1),n=b-a;for(const q of doorsOn(k)||[])if(y0<q.h+.06)B.push([a+q.t0*n-e,a+q.t1*n+e,'open']);for(const q of winHoles(w))if(y0<q[3]+.06&&y1>q[2]-.06)B.push([a+q[0]*n-e,a+q[1]*n+e,'open']);return[a,b];};
  const i0=Math.floor(s+1e-6),c=one(i0),far=o.far||9;if(!c)return Q;let[a,b]=c;for(let i=i0-1;i>i0-far&&Math.abs(a-i-1)<1e-6;i--){const q=one(i);if(!q||Math.abs(q[1]-i-1)>1e-6)break;a=q[0];}for(let i=i0+1;i<i0+far&&Math.abs(b-i)<1e-6;i++){const q=one(i);if(!q||Math.abs(q[0]-i)>1e-6)break;b=q[1];}
  if(L.cross)for(let i=Math.ceil(a-1e-6);i<=Math.floor(b+1e-6);i++){const w=state.walls[L.cross(i)];if(w&&!isFence(w)){const d=w.style==='log'?.112:.0425;B.push([i-d,i+d,'cross']);}}
  if(!o.free)hangNear(rec,self,L,q=>{if(q.y0<y1-.011&&q.y1>y0+.011)B.push([q.m-q.h,q.m+q.h,'taken']);return false;});
  B.sort((p,q)=>p[0]-q[0]);let x=a;for(const q of B){if(q[0]>x+1e-6)Q.R.push([x,Math.min(q[0],b)]);x=Math.max(x,q[1]);if(x>=b)break;}if(x<b-1e-6)Q.R.push([x,b]);Q.a=a;Q.b=b;return Q;};
/* stands it with its middle at m (pieces of wall along its line) */
const stand=(rec,L,m)=>{const F=LF.get(rec.lot),r=L.r,th=r*Math.PI/2;if(r%1){const D=WALL_DIR[L.d||(r===.5||r===2.5?3:2)],c0=itemC(rec),off=L.m-(c0[0]-Math.sin(th)*.5),x=m-off,line=+L.line.split('|')[1];rec.gx=q6(x+Math.sin(th)*.5);rec.gy=q6(line+D[1]*x+Math.cos(th)*.5);}
  else{const c=itemC(rec),hz=r%2===0,off=L.m-(hz?c[0]:c[1]);if(hz)rec.gx=q6(m-off);else rec.gy=q6(m-off);}[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);return rec;};
/* rec (standing on its wall, hy set) with the mouse at s along it → the same with its place and ln, or null: no room */
LST.fit=(rec,self,s,o={})=>{const n={...rec};delete n.ln;const d=ITEM_BY[n.type],K=styLook(d,n),up=LST.up(K,sty(n,K)),{L,u,R}=runs(n,self,s),want=up?2*L.h:+(K.ln||2)*u,min=up?want-1e-6:.249*u;let r=null,bd=1e9;for(const q of R){if(q[1]-q[0]<min)continue;const e=s<q[0]?q[0]-s:s>q[1]?s-q[1]:0;if(e<bd){bd=e;r=q;}}if(!r||bd>.6)return null;
  const w=Math.min(want,r[1]-r[0]-2e-5),h=w/2,A=r[0]+h+1e-5,B=r[1]-h-1e-5,st=.05*u;let m=o.keep?cl(s,A,B):cl(A+Math.round((s-A)/st)*st,A,B);if(!o.keep){let e=.13*u;for(const t of[A,B,(A+B)/2]){const q=Math.abs(t-s);if(q<e){e=q;m=t;}}}
  if(!up)n.ln=Math.floor(w/u*1000+.02)/1000;else n.ln=LST.ln(n,K);return stand(n,L,m);};
/* ---- in the hand ---- */
{const p0=paintSpot;paintSpot=function(lot,F,gi,gj,l,what,aim){if(!what||!LST.wall.has(what.type))return p0.apply(this,arguments);const w={...what};delete w.ln;const q=p0.call(this,lot,F,gi,gj,l,w,aim);LST.sp=null;if(q.side<0)return q;const n={...w,...q.rec,rot:q.side},L=hangLie(n);let s;
   if(q.side%1){const i=cl(Math.floor(gi),0,F.w-1),j=cl(Math.floor(gj),0,F.h-1),a=gi-i,b=gj-j;s=i+(q.side===1.5||q.side===3.5?(a+b)/2:(a+1-b)/2);}else s=q.side%2===0?gi:gj;if(aim)s-=HANG.ox;
   if(aim&&!aim.low&&!HANG.k){const want=aim.y-HANG.oy-(L.y0+L.y1)/2+(n.hy||0),[lo,hi]=hangLim(n);if(Math.abs(want-hi)<.11||want>hi)hangSet(n,hangFit(n,hi));else if(Math.abs(want-lo)<.07||want<lo)hangSet(n,hangFit(n,lo));}
   const z=LST.fit(n,moving?.key,s);if(!z){const b=runs(n,moving?.key,s),why=b.B.find(t=>s>=t[0]&&s<=t[1])?.[2]||(b.R.length?'taken':'nowall');if(why==='taken')HANG.by=null;return{...q,rec:hangSet({...q.rec},n.hy),bad:true,why};}
   const rec=hangSet({lot,l,gx:z.gx,gy:z.gy,i:z.i,j:z.j,ln:z.ln},z.hy),y=hangWhy({...w,...rec,rot:q.side},moving?.key),G=hangLie({...w,...rec,rot:q.side}),hz=q.side%2===0,c=Math.max(1,Math.ceil(G.h*6-.15));LST.sp=rec;
   const hl=q.side%1?q.hl:hz?{x0:G.m-G.h,x1:G.m+G.h,y0:q.hl.y0,y1:q.hl.y1,w:c,h:1}:{x0:q.hl.x0,x1:q.hl.x1,y0:G.m-G.h,y1:G.m+G.h,w:1,h:c};return{rec,side:q.side,bad:!!y,why:y,hl};};}
{const m0=placeModel;placeModel=function(def,extra,sz,bad){if(!LST.wall.has(def.id))return m0.apply(this,arguments);return m0(def,{...extra,ln:LST.sp?LST.sp.ln:+(styLook(def,moving?moving.rec:styNew(def)).ln||2)},sz,bad);};}
/* ---- a placed one after its style, length or direction changed: fitted again, its middle where it was ---- */
LST.refit=key=>{const r=state.items[key];if(!r||!r.lot)return key;const n=hangSet({...r},hangFit(r,r.hy||0)),z=LST.fit(n,key,hangLie(r).m,{keep:1});if(!z)return key;if(z.ln===r.ln&&z.gx===r.gx&&z.gy===r.gy&&(z.hy||0)===(r.hy||0))return key;removeObj('items',key);Object.assign(r,z);if(!z.hy)delete r.hy;const k=itemKeyFor(r),to=k!==key&&!state.items[k]?k:key;if(to!==key){delete state.items[key];state.items[to]=r;}addObj('items',to,r);if(popSel&&popSel.key===key){popSel.key=to;if(OI.sel)OI.o=null;}return to;};
/* ---- what lies round it: how far its light has wall to fall on, the ceiling, the floor, their colours ---- */
const wallTint=k=>{const w=state.walls[k],m=w&&WMATS[w.style];return LST.tint(m&&m.body);},floorTint=f=>LST.tint(f&&FMATS[f.style||f.type]);
/* S: {y, h, k, up, dn} in the model's metres · ln, up → cards for LST.wash */
LST.beside=(rec,L,S,ln,up)=>{const hl=ln/2,at=rec.lot&&LF.has(rec.lot)&&rec.gx!=null,z=ZW+.0035,k=S.k||1,W=.60,C=[],ax=up?2:1,half=0,mul=(c,s)=>c.map(v=>v*s);let eL=.36,eR=.36,yu=S.y+W,yd=S.y-W,c=[.72,.70,.66],yc=null,yf=null,cc=null,cf=null,dl=W,dr=W;
  if(at){const G=hangLie(rec),o=hangUp(rec)+(rec.hy||0),q=runs(rec,null,G.m,{free:1,y:up?[G.y0,G.y1]:[Math.max(.1,G.y0-.2),G.y1+.2]}),r=q.R.find(t=>t[0]<=G.m&&t[1]>=G.m)||[G.m-G.h,G.m+G.h],i=Math.floor(itemC(rec)[0]+1e-6),j=Math.floor(itemC(rec)[1]+1e-6),fw=G.r===0||G.r===3||G.r===.5||G.r===3.5,a=(G.m-r[0])/q.u,b=(r[1]-G.m)/q.u;c=wallTint(G.key(Math.floor(G.m)));
    if(up){dl=Math.min(W,fw?a:b);dr=Math.min(W,fw?b:a);}else{const x=Math.max(0,(fw?a:b)-hl),y=Math.max(0,(fw?b:a)-hl);eL=Math.min(eL,x);eR=Math.min(eR,y);}
    const top=SH(rec.lot,rec.l)-.0215-o,bot=(state.floors[fk(rec.lot,i,j,rec.l)]?.04:.015)-o;yu=Math.min(yu,top);yd=Math.max(yd,bot);const fu=state.floors[fk(rec.lot,i,j,(rec.l||0)+1)],fd=state.floors[fk(rec.lot,i,j,rec.l||0)];if(!up&&fu&&top-S.y<W){yc=top;cc=[.72,.70,.66];}if(!up&&fd&&S.y-bot<W){yf=bot;cf=floorTint(fd);}}
  const hf=S.half?1:0,card=(o,a,b,x,d,h,c)=>C.push({o,a,b,x,d,h,hl,c,ax,half:hf});
  if(up){card([-dl,LST.YM-hl,z],[0,ln,0],[dl+dr,0,0],[-hl,hl],[-dl,dr],S.h,mul(c,k));return C;}
  const X=-hl-eL,l=ln+eL+eR,x=[X,hl+eR];if(S.up===0)yu=S.y;if(S.dn===0)yd=S.y;if(yu>yd+.01)card([X,yd,z],[l,0,0],[0,yu-yd,0],x,[yd-S.y,yu-S.y],S.h,mul(c,k));
  if(yc!=null&&S.up!==0)card([X,yc-.003,ZW],[l,0,0],[0,0,W],x,[-S.h,W-S.h],Math.max(.03,yc-S.y),mul(cc,k*(S.kc||1)));if(yf!=null&&S.dn!==0)card([X,yf+.004,ZW],[l,0,0],[0,0,W],x,[-S.h,W-S.h],Math.max(.03,S.y-yf),mul(cf,k));return C;};
/* a lot with an odd and an even side: along the one way the wave starts half a wave later, so it meets itself in the corners */
LST.half=rec=>{const F=rec&&rec.lot&&LF.get(rec.lot);return F&&(F.w+F.h)%2&&Math.round((rec.rot||0)*2)%4===2?1:0;};
/* walls, floors or doors changed near it: only its soft light is laid anew */
LST.look=()=>{const v=(ROOM.ver||0)+'/'+(ROOM.dv||0);if(LST.ver===v)return;LST.ver=v;for(const[k,o]of objs.items){const w=o.userData.wash,r=w&&state.items[k];if(r&&w.userData.lay){const g=LST.cardG(w.userData.lay(r));if(g!==w.geometry)w.geometry=g;}}};
{const t0=LED.tick;let t=0;LED.tick=dt=>{t0(dt);if((t+=dt)>1){t=0;safe(LST.look);}};}
/* ================= those that belong together ================= the same thing in the same room at the same height, lying (upright ones and those alone: only itself) */
LST.kin=key=>{const r=state.items[key];if(!r||!LST.wall.has(r.type)||!r.lot)return[];const d=ITEM_BY[r.type],L=styLook(d,r);if(LST.up(L,sty(r,L)))return[];const q=ROOM.lamps.get(key),g=q&&q.gid,y=hangLie(r),mid=(y.y0+y.y1)/2,O=[];for(const[k,it]of Object.entries(state.items)){if(k===key||it.type!==r.type||it.lot!==r.lot||(it.l||0)!==(r.l||0)||it.bp)continue;const p=ROOM.lamps.get(k);if((p&&p.gid||0)!==(g||0))continue;const L2=styLook(d,it);if(LST.up(L2,sty(it,L2)))continue;const z=hangLie(it);if(Math.abs((z.y0+z.y1)/2-mid)<.12&&(g||z.line===y.line))O.push(k);}return O;};
{const u0=lampUse;lampUse=function(){const t=lampThing(),r=u0.apply(this,arguments);if(r&&t&&LST.wall.has(t.it.type)){for(const k of LST.kin(t.key))state.items[k].sw=t.it.sw;save();}return r;};}
}
