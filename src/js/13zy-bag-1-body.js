/* ---------- him and his bag: one pose for everything (13zy-bag-1-body) ----------
   Every moment of the bag is one pose P (IBG.KEYS, all numbers), written by the film that runs (-2-acts) and always mixed from the one before, so any act can be left at any moment.
   It's written on a stage of its own: he stands in the middle and looks along +z at the bag, metres, and +x is the side the camera is on (S.s = 1: his left. -1: all mirrored, hands swapped). The whole stage is turned by S.yaw * P.yaw against the way he walks (S.yaw from where the camera is: IBG.face), so from behind you see him and the bag from the side.
     body  drop x z (down, aside, ahead) an (leans forward) rl (sideways) tn (turned by himself) sy (stretched) ux uy uz (spine) pit hy (head down, to the camera) lid
     feet  fax fay faz fat fao (the far foot: place, heel up, toes out), fb.. (the camera's side), fk how much they're planted
     hands a = the far one, b = the camera's: x y z, fingers dx dy dz, palm px py pz, cu closed 0..1, w how much it's led
     bag   bx by bz, by_ its turn (0 = its front to the camera), rx rl_ (tips away from him, to the side), sq (squashed < 1), sc size, op lid, k0 k1 buckles, tp things sticking out, wd wide, gt gathered, shz shx leaning top, tw twisted, cr crumpled, hd his head is held in the middle of ball 0, and four balls in it that push the cloth out: q0..q3 (u away from him, h up, w to the camera, r) in the bag's own frame
   IBG.pt(P,u,h,w) → a point of the bag on the stage (u away from him, h up, w to the camera): so a hand stays in it however it rocks.
   In every frame: littleAnim asks IBG.step (the state S = T.bag), which gives st.mv (13zy-moves: body and feet); after his body stands IBG.place puts gloves (T.ck, 12v8), bag, straps and things where they belong. */
{
const K=IBG.kit,{V,mix,cl,ss,PI}=K,Q4=()=>new THREE.Quaternion(),X_=V(1,0,0),X0=-.0476,Z0=-.07;
const D={drop:0,x:0,z:0,an:0,rl:0,tn:0,sy:1,ux:0,uy:0,uz:0,pit:0,hy:0,lid:0,yaw:0,k:1,
 fax:-.13,fay:0,faz:-.05,fat:0,fao:.42,fbx:.13,fby:0,fbz:.06,fbt:0,fbo:.42,fk:1,
 ax:-.2,ay:.42,az:.05,adx:0,ady:-1,adz:.1,apx:1,apy:0,apz:0,acu:.15,aw:1,bx_:.2,by1:.42,bz_:.05,bdx:0,bdy:-1,bdz:.1,bpx:-1,bpy:0,bpz:0,bcu:.15,bw:1,
 bx:0,by:0,bz:.61,by_:0,rx:0,rl_:0,sq:1,sc:1,op:0,k0:0,k1:0,tp:0,wd:0,gt:0,shz:0,shx:0,tw:0,cr:0,hd:0};
for(let i=0;i<4;i++)for(const c of['u','h','w','r'])D['q'+i+c]=0;
const KEYS=IBG.KEYS=Object.keys(D);IBG.D0=D;
IBG.pose=()=>({...D});const copy=(a,b)=>{for(const k of KEYS)a[k]=b[k];return a;},lerp=(a,b,k)=>{for(const n of KEYS)a[n]+=(b[n]-a[n])*k;return a;};Object.assign(IBG,{copy,lerp});
/* the bag's frame on the stage */
const _e=new THREE.Euler(),_q=Q4(),_q3=Q4(),_q2=Q4(),_m=new THREE.Matrix4(),_v=V(),_w=V();
const bagQ=(P,q)=>q.setFromEuler(_e.set(P.rx,0,P.rl_,'XYZ')).multiply(_q3.setFromAxisAngle(_v.set(0,1,0),PI/2+P.by_));
IBG.pt=(P,u,h,w,out=V())=>{const s=P.sc,W=s/Math.sqrt(P.sq);bagQ(P,_q);out.set(-u*W,h*s*P.sq,w*W);return out.applyQuaternion(_q).add(_w.set(P.bx,P.by,P.bz));};
/* a hand somewhere: n 'a' (far) or 'b' (the camera's side), p a point, d the way the fingers point, q the way the palm looks */
IBG.hand=(P,n,p,d,q,cu)=>{if(n==='a'){P.ax=p.x;P.ay=p.y;P.az=p.z;P.adx=d[0];P.ady=d[1];P.adz=d[2];P.apx=q[0];P.apy=q[1];P.apz=q[2];if(cu!=null)P.acu=cu;P.aw=1;}else{P.bx_=p.x;P.by1=p.y;P.bz_=p.z;P.bdx=d[0];P.bdy=d[1];P.bdz=d[2];P.bpx=q[0];P.bpy=q[1];P.bpz=q[2];if(cu!=null)P.bcu=cu;P.bw=1;}};
IBG.ball=(P,i,u,h,w,r)=>{const n='q'+i;P[n+'u']=u;P[n+'h']=h;P[n+'w']=w;P[n+'r']=r;};
/* a spring for what follows after */
IBG.spr=(o,to,f,z,dt)=>{const w=f*2*PI,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){o.v+=(w*w*(to-o.x)-2*z*w*o.v)*h;o.x+=o.v*h;}return o.x;};
const FT=(P,n,s)=>{const x=P['f'+n+'x']*s,o=P['f'+n+'o'];return{p:[X0+x,P['f'+n+'y'],Z0+P['f'+n+'z']],th:P['f'+n+'t'],tw:o,kx:.45};};
/* → the layer of 13zy-moves */
IBG.mv=(S)=>{const P=S.P,s=S.s,far=FT(P,'a',s),near=FT(P,'b',s);return{k:P.k,drop:P.drop,x:P.x*s,z:P.z,ax:X_,an:P.an,sy:P.sy,ub:[P.ux,P.uy*s,P.uz*s*-1],pit:-P.pit*1.6,yaw:P.hy*s,lid:P.lid,...(S.legs===false?S.T&&S.T.stLeg?{feet:[],fk:Math.max(.001,Math.min(1,S.T.sit))}:{}:{feet:s>0?[far,near]:[near,far],fk:P.k*P.fk})};};
/* the rest, once his body stands: called at the end of littleHeld */
const _g=V(),_d=V(),_p=V(),_iq=Q4();
/* on its way over his shoulder the bag goes round his head, never through it (it showed in the hollows of his eyes): the bag, a box, and the hand that swings it are pushed out of the ball of his head */
const offHead=(T,S,P)=>{const h=T.head,M=T.mov,B=S.B,s=S.s,sc=P.sc,W=sc/Math.sqrt(P.sq),top=(B.H+(B.d&&B.d.top||.13))*sc*P.sq,r=.215*LITTLE.S*M.scale.x;if(!h)return;
  _g.set(0,.27*h.scale.y,0).applyQuaternion(h.quaternion).add(h.position).add(h.parent.parent.position/* his hips: .7 down */).multiply(M.scale).applyQuaternion(M.quaternion).add(M.position);_g.x*=s;
  bagQ(P,_q);_p.copy(_g).sub(_d.set(P.bx,P.by,P.bz)).applyQuaternion(_q2.copy(_q).invert());_w.set(cl(_p.x,-(B.rx+.02)*W,(B.rx+.02)*W),cl(_p.y,0,top),cl(_p.z,-(B.rz+.03)*W,(B.rz+.03)*W));
  const d=_w.distanceTo(_p);if(d>=r)return;if(d<.02)_d.set(0,0,-1);else _d.copy(_w).sub(_p).multiplyScalar(1/d).applyQuaternion(_q);const k=r-d;P.bx+=_d.x*k;P.by+=_d.y*k;P.bz+=_d.z*k;P.bx_+=_d.x*k;P.by1+=_d.y*k;P.bz_+=_d.z*k;};
IBG.place=(T,S,dt)=>{const P=S.P,s=S.s,L=LITTLE.S,U=T.U,M=T.mov;T.root.rotation.y=P.yaw*(S.yaw||0);S.rot=1;
  if(P.rl||P.tn){M.quaternion.premultiply(_q.setFromAxisAngle(_v.set(0,0,1),-P.rl*s*P.k)).premultiply(_q.setFromAxisAngle(_v.set(0,1,0),P.tn*s*P.k));}
  if(P.hd>.001){IBG.pt(P,P.q0u,P.q0h,P.q0w,_g);_g.x*=s;_p.set(X0-.0168,.42,Z0-.038).multiply(M.scale).applyQuaternion(M.quaternion).add(M.position);M.position.addScaledVector(_g.sub(_p),P.hd);}
  /* ---- the bag ---- */
  if((S.ph==='open'&&S.t<.49||S.ph==='close')&&P.sc>.02)offHead(T,S,P);
  const B=S.B,g=B.g;g.visible=P.sc>.02;const sh=P.sq,W=1/Math.sqrt(sh);
  if(g.visible){bagQ(P,_q);if(s<0){_q.y*=-1;_q.z*=-1;}g.position.set(P.bx*s,P.by,P.bz);g.quaternion.copy(_q);g.scale.set(P.sc*W,P.sc*sh,P.sc*W);
    const D=B.D;D.uS.value.set(-P.shz*s,P.shx,P.tw,P.cr);D.uW.value=P.wd;for(let i=0;i<4;i++){const n='q'+i;D.uB.value[i].set(-P[n+'u']*s,P[n+'h'],P[n+'w'],Math.max(0,P[n+'r']));}
    /* a glove that's down in it: the cloth goes round it */for(const n of['a','b']){const i=n==='a'?2:3,q=D.uB.value[i];if(q.w>.001)continue;_p.set(n==='a'?P.ax:P.bx_,n==='a'?P.ay:P.by1,n==='a'?P.az:P.bz_).sub(_g.set(P.bx,P.by,P.bz)).applyQuaternion(bagQ(P,_q2).invert());const u=-_p.x/(P.sc*W),h=_p.y/(P.sc*sh),w=_p.z/(P.sc*W),k=(n==='a'?P.aw:P.bw)*ss(B.H+.03,B.H-.07,h)*ss(0,.08,h)*(1-ss(B.rx,B.rx+.05,Math.abs(u)))*(1-ss(B.rz-.02,B.rz+.04,Math.abs(w)));if(k>.02)q.set(-u*s,h,w,.118*k);}
    B.gt=P.gt;B.set(P.op,P.k0,P.k1,S.wag?S.wag.x:0);if(P.gt)D.uG.value=Math.max(D.uG.value,P.gt);
    /* what sticks out: it bobs up as the lid goes, and jogs when the bag is knocked */
    for(const t of B.tops){const u=t.userData.at,k=(t.userData.hid?0:1)*cl(P.tp*1.35-u.ph*.05);t.visible=k>.03;if(!t.visible)continue;_p.set(u.x,u.y-(1-k)*.30+.012*Math.sin(S.t*0+u.ph)+(S.jog?S.jog.x*(.5+.5*Math.sin(u.ph*3)):0),u.z);IBG.bend(B,_p);t.position.copy(_p);t.rotation.set(u.rx+P.shx*.8+.5*(S.jog?S.jog.x*Math.sin(u.ph*7)*6:0),u.ph,u.rz+P.shz*.8*s+(S.jog?S.jog.x*Math.cos(u.ph*5)*6:0));t.scale.setScalar(u.s*(.5+.5*k));}
    g.updateMatrix();IBG.strapStep(B,Math.min(dt,.05),g.matrix,S.floor||0);
    if(S.after)S.after(S,P,g);}
  /* ---- his gloves ---- */
  M.updateMatrix();_m.copy(M.matrix).invert();_iq.copy(M.quaternion).invert();const C=T.ck=T.bgC||(T.bgC=[{P:V(),Q:Q4(),w:0,g:0,cu:0},{P:V(),Q:Q4(),w:0,g:0,cu:0}]);
  for(const n of['a','b']){const a=n==='a',i=(a?s>0?0:1:s>0?1:0),c=C[i];_p.set((a?P.ax:P.bx_)*s,a?P.ay:P.by1,a?P.az:P.bz_);S['h'+n]=(S['h'+n]||V()).copy(_p);_p.applyMatrix4(_m);_p.y+=.5*L;c.P.copy(_p).multiplyScalar(1/L);
    _d.set((a?P.adx:P.bdx)*s,a?P.ady:P.bdy,a?P.adz:P.bdz).applyQuaternion(_iq);_g.set((a?P.apx:P.bpx)*s,a?P.apy:P.bpy,a?P.apz:P.bpz).applyQuaternion(_iq);if(_d.lengthSq()<1e-4)_d.set(0,-1,0);c.Q.copy(kcGlove(i,_d,_g));c.cu=cl(a?P.acu:P.bcu);c.g=c.cu>.6?1:0;c.w=cl(a?P.aw:P.bw)*P.k;S['i'+n]=i;}
  U.uCurl.value.set(C[0].cu*C[0].w,C[1].cu*C[1].w);if(P.lid>0)U.uLid.value=Math.max(U.uLid.value,P.lid);
  /* his mouth: MO = index in LITTLE_MOUTHS, null = his own */
  if(S.mo!=null){if(T.bgM==null)T.bgM=U.uMouth.value;U.uMouth.value=S.mo;}else if(T.bgM!=null){U.uMouth.value=T.bgM;T.bgM=null;}
  /* ---- a thing in his hand ---- */
  const it=S.it;if(it&&it.o){it.o.visible=it.k>.02;if(it.o.visible){const h=S['h'+(it.n||'b')];it.o.position.copy(h);if(it.off)it.o.position.add(_p.set(it.off[0]*s,it.off[1],it.off[2]));if(it.r){it.o.rotation.set(it.r[0],it.r[1]*s,it.r[2]*s,'YXZ');}it.o.scale.setScalar((it.s||1)*it.k);}}
  /* ---- what flies about ---- */
  for(const f of S.fly){if(!f.on)continue;f.t+=dt;if(f.t>f.T){f.on=0;f.o.visible=false;continue;}if(f.path)f.path(f,dt);else{f.v.y-=f.gr*dt;f.o.position.addScaledVector(f.v,dt);if(f.o.position.y<f.r){f.o.position.y=f.r;if(f.v.y<-.6){f.v.y*=-.42;f.v.x*=.6;f.v.z*=.6;f.w*=.6;if(f.hit)f.hit(f);}else{f.v.set(0,0,0);f.w=0;}}f.o.rotateOnAxis(f.ax,f.w*dt);}
    const u=f.t/f.T,k=Math.min(1,f.t/.08)*(1-ss(.82,1,u));f.o.scale.setScalar(Math.max(.001,f.s*k));f.o.visible=true;}
};
IBG.clear=(T,S)=>{T.root.rotation.y=0;if(T.bgM!=null){T.U.uMouth.value=T.bgM;T.bgM=null;}if(T.ck===T.bgC){T.ck=null;T.U.uCurl.value.set(0,0);}T.U.uLid.value=0;if(S){S.B&&(S.B.g.visible=false);for(const f of S.fly){f.on=0;f.o.visible=false;}IBG.drop(S);S.k=0;S.ph='';if(S.chain)S.chain.visible=false;if(S.moth)S.moth.visible=false;}};
/* the thing in his hand is let go */
IBG.drop=S=>{if(S.it&&S.it.o){S.it.o.visible=false;S.it.o.removeFromParent();}S.it=null;};
/* a small thing through the air: from p with speed v (stage, not mirrored: x is turned here) */
IBG.toss=(T,S,n,p,v,o={})=>{let f=S.fly.find(q=>!q.on&&q.n===n);if(!f){if(S.fly.length>9)return null;const m=IBG.thing(n);if(!m)return null;f={n,o:m,v:V(),ax:V()};S.fly.push(f);T.root.add(m);try{snwOff(m);heroWear(m);}catch(e){}}
  f.on=1;f.t=0;f.T=o.T||1.1;f.o.position.set(p.x*S.s,p.y,p.z);f.v.set(v[0]*S.s,v[1],v[2]);f.gr=o.g==null?7.5:o.g;f.s=o.s||1;f.r=o.r==null?-9:o.r;f.w=o.w==null?9:o.w;f.ax.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();f.o.quaternion.setFromAxisAngle(f.ax,Math.random()*6);f.hit=o.hit||null;f.path=o.path||null;f.o.visible=true;f.o.scale.setScalar(.001);return f;};
}
