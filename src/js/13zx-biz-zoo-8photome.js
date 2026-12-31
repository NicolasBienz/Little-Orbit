/* ---------- you at the photo wall ---------- (13zx-biz-zoo-8photome)
   Right click on a photo wall (13zx-biz-zoo-4h): you walk round it, step on its lower rail behind and put your face through the big hole. Third person: the camera looks at the wall's front, so you see your face in the picture (P: from behind, then your own eyes, out through the hole). A step, a jump or
   a right click brings you back to where you stood. It costs nothing and earns nothing; in a zoo that is open a visitor who has time comes and takes a picture of you (ZPH.ask, 13zx-biz-zoo-8photo).
   ZPH.on = you: {key, o, r the wall, y its style, C the way round it (a curve in the wall's metres), u how far on it, k how far in the hole, out on the way back, back where you came from, yaw which way he faces, hc the middle of his head in his own frame}. fp.sit = {zph:1} holds you meanwhile:
   fp.p and fp.y are put so that the usual camera's eye is in the hole. The picture's holes are made for people: he is a little smaller in it (SM, like in the big wheel), and stands .285 high, on the rail. No hat, no tool in the hand. */
{
const V3=THREE.Vector3,V=(x=0,y=0,z=0)=>new V3(x,y,z),cl=BZV.cl,rnd=BZV.rnd,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);},SM=.76,RH=.284,EY=1.6,PI=Math.PI,_a=V(),_b=V(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),UP=V(0,1,0);
cues({/*cues*/
zpGo:'foley-fabric-slide .22 r1.2 ~.05 + foley-stone-touch .10 r1.2 @.30',       /* round the wall */
zpUp:'foley-wood-touch .24 r.9 + foley-fabric-slide .20 r1.1 @.12',               /* onto the rail, face into the hole */
zpDown:'foley-fabric-slide .20 r1.15 + foley-wood-touch .16 r1.05 @.10',          /* and down again */
/*end*/});
const sty=r=>(r.lk&&r.lk.s)||'savanna',W=(o,x,y,z,v=V())=>o.localToWorld(v.set(x,y,z)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* the zoo it stands in, if one is open */
const zoo=k=>{for(const Z of BZV.B)if(Z.kind==='zoo'&&Z.ready&&!Z.bye&&!Z.gone)for(const f of Z.zt||[])if(f.key===k)return{V:Z,f};return null;};
/* is there room for him at this spot of the wall's metres? */
const free=(o,x,z)=>{const p=W(o,x,.02,z),l=p.length(),d=p.divideScalar(l),g=fpGround(d,l-R,.42);return fpBlocked(d,l-R)<=.02&&Math.abs(g-(l-R))<.45;};
/* round the nearer side; null: no way behind it */
const way=(o,y)=>{const hx=ZTP[y].a[0],me=o.worldToLocal(fp.p.clone().multiplyScalar(R+(fp.y||0))),L=[me.clone()];if(!free(o,hx,-1.0))return null;
 if(me.z>-.40){const S=[-1.50,1.62].filter(x=>free(o,x,-.25)&&free(o,x,-.95)).sort((a,b)=>Math.abs(me.x-a)-Math.abs(me.x-b));if(!S.length)return null;const x=S[0],f=Math.sign(x);if(me.z>.60||me.x*f<1.1)L.push(V(x*.96,0,.45));L.push(V(x*.93,0,-.80));}
 L.push(V(hx,0,-.90));return new THREE.CatmullRomCurve3(L,false,'centripetal');};
const say=t=>{toast(t);return false;};
const enter=q=>{const{o,r,k}=q,y=sty(r);if(ZPH.on||!ZTP[y]||!fp||fp.sit||fp.hs||fp.inRocket||fp.board||fp.swim||fp.jy||flight||PET.carry||BOL.ride)return false;const z=zoo(k);if(z&&z.f.pw&&z.f.pw.st!=='ask')return say('Somebody is looking through it');
 o.updateWorldMatrix(true,true);const C=way(o,y);if(!C)return say('No room to get behind it');if(z&&z.f.pw)ZPH.over(z.f,z.f.pw);const F=ZTX.dir({key:k,o,r},0,1),l=C.getLength(),h=wa(o,fp.f);
 ZPH.on={key:k,o,r,y,C,u:0,k:0,t:0,in:0,out:0,T:cl(l/4.6,.25,1.5),yaw:h,vy:h,hc:null,cd:2.55,ask:rnd(1.2,3),back:{p:fp.p.clone(),y:fp.y,f:fp.f.clone(),pi:fp.pitch}};fp.sit={key:'zph',f:F.clone().addScaledVector(fp.p,-F.dot(fp.p)).normalize(),hy:fp.y,x:0,zo:0,zph:1};fp.vy=0;fp.kick=null;fp.emote=null;fp.roll=null;if(CRH.on)CRH.on=false;EAR.cue('zpGo',o.position,14,{});return false;};
/* which way a direction looks in the wall's frame: 0 = like the wall, + to its left */
const wa=(o,f)=>{const d=_a.copy(f).applyQuaternion(_q.copy(o.getWorldQuaternion(_q2)).invert());return Math.atan2(d.x,d.z);},aw=(o,a,v)=>v.set(Math.sin(a),0,Math.cos(a)).applyQuaternion(o.getWorldQuaternion(_q2));
const leave=()=>{const Z=ZPH.on;if(!Z||Z.out)return;Z.out=1;if(Z.k>.3)EAR.cue('zpDown',Z.o.position,14,{});call(Z,0);};
/* he is himself again, where he was. bad: at once, wherever he is */
const end=()=>{const Z=ZPH.on;if(!Z)return;ZPH.on=null;call(Z,0);avatar.scale.setScalar(1);hat(Z,1);if(Z.o.userData.ht)Z.o.userData.ht.on=0;if(!fp){return;}if(fp.sit&&fp.sit.zph)fp.sit=null;fp.p.copy(Z.back.p);fp.y=Z.back.y;fp.vy=0;fp.f.copy(Z.back.f).addScaledVector(fp.p,-Z.back.f.dot(fp.p)).normalize();fp.pitch=Z.back.pi;fp.lp=null;fp.camL=null;lastP.copy(fp.p);};
const hat=(Z,on)=>{const m=TOON.av&&TOON.av.clM;if(!m)return;if(on){if(Z.hm){Z.hm.visible=true;Z.hm=null;}}else if(!Z.hm&&m.visible){Z.hm=m;m.visible=false;}};
/* somebody of the zoo takes his picture */
const call=(Z,on)=>{if(on){const z=zoo(Z.key);if(z&&!z.f.pw&&!z.f.busy&&!(z.V.zs&&z.V.zs.st!=='ask')&&LIT.dayK>=.2){Z.P=ZPH.ask(z.V,z.f);Z.pf=z.f;}else Z.ask=2;}else if(Z.P){if(!Z.P.off)ZPH.over(Z.pf,Z.P);Z.P=null;Z.ask=rnd(9,16);}};
/* ================= each frame ================= */
const FACE=-.40;/* from where the camera looks at him: a little from the side, past whoever takes the picture */
const tick=dt=>{const Z=ZPH.on;if(!Z)return;const o=Z.o;if(!fp||!fp.sit||!fp.sit.zph||objs.items.get(Z.key)!==o||state.items[Z.key]!==Z.r||sty(Z.r)!==Z.y||fp.inRocket||flight||VIT.down||fp.hs||NEED.trip){end();return;}
 Z.t+=dt;if(fp.vy>0&&Z.t>.2)leave();fp.vy=0;fp.flipT=null;fp.emote=null;needAdd('cozy',-(SIT_COMFORT/60+100/NEED_LAST.cozy)*dt);/* it's no seat */
 if(!Z.out){if(Z.u<1)Z.u=Math.min(1,Z.u+dt/Z.T);else if(Z.k<1){if(!Z.k)EAR.cue('zpUp',o.position,14,{});Z.k=Math.min(1,Z.k+dt/.50);}else{Z.in+=dt;if(Z.P){if(Z.P.off)call(Z,0);else if(Z.P.near&&Z.P.st==='ask')Z.P.st='a';}else if((Z.ask-=dt)<0)call(Z,1);}}
 else if(Z.k>0)Z.k=Math.max(0,Z.k-dt/.30);else if(Z.u>0)Z.u=Math.max(0,Z.u-dt/(Z.T*.7));else{end();return;}
 const H=o.userData.ht;if(H)H.on=Z.k>.6&&!Z.out?1:0;if(Z.k>0)hat(Z,0);else hat(Z,1);
 const k=sm(Z.k),A=Z.C.getPoint(sm(Z.u),_b),D=ZTP[Z.y],[hx,hy]=D.a;
 /* which way he faces: along his way, then out of the hole */let a=0;if(Z.k<.02){const t=Z.C.getTangent(cl(sm(Z.u),.02,.98),_a);a=Math.atan2(t.x,t.z)+(Z.out?PI:0);if(Z.u<=.02&&!Z.out)a=Z.yaw;}Z.yaw+=wrap(a-Z.yaw)*(1-Math.exp(-dt*(Z.k>0?14:11)));Z.px=A.x;Z.py=A.y;Z.pz=A.z;
 /* the eye: along with him, or straight to where the wall is seen from */const tp=fp.tp,w=tp?sm((Z.u*Z.T+Z.k*.5)/(Z.T+.5)):k,P0=tp?Z.C.getPoint(0,_a):A,E=W(o,P0.x+(hx-P0.x)*w,P0.y+EY+(hy-P0.y-EY)*w,P0.z+(D_Z-P0.z)*w,V()),U=_a.set(0,1,0).applyQuaternion(o.getWorldQuaternion(_q2));
 E.addScaledVector(U,-(EY-.55));const l=E.length();fp.p.copy(E).divideScalar(l);fp.sit.hy=fp.y=l-R+(fp.cr||0);aw(o,0,fp.sit.f).addScaledVector(fp.p,-fp.sit.f.dot(fp.p)).normalize();lastP.copy(fp.p);
 /* the look follows until he is in; then the mouse has it */if(Z.in<.02||Z.out||Z.look!==fp.tp+'|'+fp.front){let g;if(tp){g=Z.out&&Z.u<.6?wa(o,Z.back.f):fp.front&&!Z.fr?FACE:FACE+PI;}else g=Z.k>0&&!(Z.out&&Z.k<.3)?0:Z.out&&Z.u<.35?wa(o,Z.back.f):Z.yaw;if(Z.look==null){Z.look=fp.tp+'|'+fp.front;Z.fr=0;}else if(Z.look!==fp.tp+'|'+fp.front){/* P: his face, his back, his own eyes */Z.look=fp.tp+'|'+fp.front;Z.fr=fp.front?1:0;fp.pitch=0;Z.vy=g=fp.tp?FACE+PI:0;}
  Z.vy+=wrap(g-Z.vy)*(1-Math.exp(-dt*(tp?6:9)));aw(o,Z.vy,fp.f).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.pitch+=(0-fp.pitch)*Math.min(1,dt*6);}else Z.vy=wa(o,fp.f);};
const D_Z=ZTP.B-.075;/* where his own eyes are: behind the ring */
ZPH.tick=tick;ZPH.leave=leave;ZPH.end=end;
/* ================= how he stands ================= his feet on the rail, bent to the hole, both hands on the boards. All in the wall's frame */
const POS=ZPH.pose={ub:.68,pit:1.30,kick:-.08,spread:.02,yaw:.11,el:.4,hx:.27,hy:-.15,hz:-.115};
/* a hand on the boards. His arms are bent along with his back after they have been worked out (laBody, 12s1): so the place is bent the other way first */
const BC=V(-.0255,.38,-.07),X1=V(1,0,0),Z1=V(0,0,1),palm=(T,i,p,iq,w)=>{const s=i?1:-1,m=T.mov.worldToLocal(p).multiplyScalar(1/LITTLE.S);m.y+=.5;m.sub(BC).applyQuaternion(iq).add(BC);const d=(x,y,z)=>{const v=V(x*s,y,z).applyQuaternion(iq);v.x*=s;return v;};return{w,m,pole:V(1,-.6,-.5),palm:d(0,0,1),dir:d(-.24,1,.02)};};
const stand=r=>{const Z=ZPH.on,o=Z.o,T=TOON.av,k=sm(Z.k),D=ZTP[Z.y],[hx,hy]=D.a,s=1-(1-SM)*k,rh=RH*s,q=o.getWorldQuaternion(_q2),f=Z.P?Z.P.face:0,t=Z.t;Object.assign(r,{sit:false,air:false,vy:0,flip:null,roll:null,wr:null,wall:0,emote:null,eat:null,trip:null,headYaw:0,headPitch:0});
 const go=Z.k<=0;r.speed=go&&Z.u<1?1:0;r.run=go&&Z.u<1?.75:0;avatar.quaternion.copy(q).multiply(_q.setFromAxisAngle(UP,Z.yaw));avatar.scale.setScalar(s);W(o,Z.px,Z.py,Z.pz,avatar.position);if(go)return r;
 /* his head fills the hole: as far through as the ball goes */const hz=ZTP.B+ZTP.F-Math.sqrt(Math.max(.001,rh*rh-ZTP.HA[0]*ZTP.HA[0])),c=(Z.hc||V(-.064,1.12,-.108)).clone().multiplyScalar(s).applyAxisAngle(UP,Z.yaw),e=W(o,Z.px+(hx-c.x-Z.px)*k,Z.py+(hy-c.y-Z.py)*k+.09*Math.sin(PI*k),Z.pz+(hz-c.z-Z.pz)*k,_a);avatar.position.copy(e);
 const w=Math.sin(t*1.5),tilt=f===2?.12*Math.sin(t*9):f===3?.10*Math.sin(t*12):f?.10*Math.sin(t*4):.05*w,look=cl(wrap(fp.tp?Z.vy+PI:0),-.5,.5);
 const iq=new THREE.Quaternion().setFromAxisAngle(Z1,tilt*k).multiply(_q.setFromAxisAngle(X1,POS.ub*k)).invert();T.mov.updateWorldMatrix(true,false);
 r.dv={kick:POS.kick*k,flut:0,spread:POS.spread*k,yaw:(POS.yaw+.16*look+.06*Math.sin(t*.8))*k,pit:(POS.pit+.10*Math.sin(t*1.1))*k,ab:.1,pi:.2,el:POS.el,ub:[POS.ub*k,0,tilt*k],sy:1+.05*Math.sin(PI*k)+(f===3?.02*Math.sin(t*16):0),an:0,
  hands:[0,1].map(i=>palm(T,i,W(o,hx+(i?1:-1)*POS.hx,hy+POS.hy,ZTP.B+POS.hz),iq,sm(k*1.6-.4)))};return r;};
/* ================= hooks: after every other file has added its own ================= */
queueMicrotask(()=>{POKE.bzphoto=['Look through','',[],enter];
 {const z0=zenSt;zenSt=function(st){const r=z0(st);return ZPH.on&&fp&&!r.zen&&TOON.av?stand(r):r;};}
 {const a0=avatarUpdate;const body=()=>{const Z=ZPH.on,T=TOON.av;if(!T||!avatar.visible||Z.k<=0)return;avatar.updateMatrixWorld(true);Z.hc=avatar.worldToLocal(T.head.localToWorld(V(0,.27,0)));};avatarUpdate=function(dt){a0(dt);if(ZPH.on)safe(body);};}
 {const t0=pokeTick;pokeTick=function(dt){t0(dt);safe(tick,dt);};}
 {const s0=sofaStand;sofaStand=function(){if(ZPH.on){leave();return;}return s0();};}
 /* the build menu, the main menu: from where he stood */{const x0=exitFP;exitFP=function(t){if(ZPH.on)end();return x0(t);};}
 {const i0=fpInteract;fpInteract=function(how){if(ZPH.on&&!dlg){if(how!=='click')leave();return;}return i0(how);};}
 /* out of the hole he sees what's before the wall, no further round than his head goes */{const l0=fpLook;fpLook=function(mx,my){l0(mx,my);const Z=ZPH.on;if(!Z||!fp||fp.tp)return;const a=wa(Z.o,fp.f),b=cl(a,-.95,.95);if(a!==b)aw(Z.o,b,fp.f).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.pitch=cl(fp.pitch,-.7,.7);};}
 /* the wall fills the picture; further off while somebody takes one of him, so that both are in it */{const u0=updateCamera,t=V(),l=V(),u=V(),c=V(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),eye=dt=>{const Z=ZPH.on;if(!fp||!fp.tp||Z.k<=0||flight||scope)return;const far=Z.P&&Z.P.near&&!Z.P.off?3.5:2.55;Z.cd+=(far-Z.cd)*Math.min(1,dt*3);u.set(0,1,0).applyQuaternion(Z.o.getWorldQuaternion(q));W(Z.o,-.06,1.06,ZTP.B,t);l.copy(fp.f).addScaledVector(u,-fp.f.dot(u)).normalize().multiplyScalar((fp.front?-1:1)*Math.cos(fp.pitch)).addScaledVector(u,Math.sin(fp.pitch));
  c.copy(t).addScaledVector(l,-Math.min(Z.cd,Math.max(1.2,(fp.camL||9)-.2))).addScaledVector(u,.10);const g=c.length(),h=R+groundH(c.clone().divideScalar(g))+.30;if(g<h)c.multiplyScalar(h/g);const k=sm(Z.k);camera.position.lerp(c,k);camera.up.copy(u);m.lookAt(c,t,u);camera.quaternion.slerp(q.setFromRotationMatrix(m),k);camera.updateMatrixWorld();};updateCamera=function(dt){u0(dt);if(ZPH.on)safe(eye,dt);};}
 /* the raised view comes down as long as he is there */{const l0=lotCamWanted;lotCamWanted=function(){return !ZPH.on&&l0();};}
 {const v0=vmRenderPass;vmRenderPass=function(m){if(ZPH.on)return;return v0(m);};}
 {const b0=updateBpTip0;let was='';updateBpTip0=function(el){const Z=ZPH.on;if(!Z){if(was){was='';}return b0(el);}if(Z.k<1||Z.out){el.classList.remove('on');was='';return;}const h='<b>Photo wall</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Step back</span></div>';if(was!==h||!el.querySelector('kbd')){el.innerHTML=h;was=h;}el.classList.add('on');};}
});
}
