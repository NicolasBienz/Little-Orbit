/* ---------- playing with friends: the War Zone, what lies about (13zy-co-9out-3war) ---------- on top of 2war
   Props: what a raid (13f9h) draws anew every frame (wzPut) without anybody owning it: heaps, ash, flames, torches, sacks. The host's drawing is listened to for one frame, five times a second, and sent ('zx': [[which, place in cm, turn, size]...]); a guest draws the same, moved smoothly from one list to the next.
   A friend's water ('zy', quick: [weapon, look, from in cm, flight in cm a second, fall, seconds, size, colour]): flies at everybody's, wets nobody; his blows go their own way ('zh', 1foes). Guns show in his hands already (4people).
   A raid's end ('zr'): each who stood there gets the prize in his own game, by his own rank (wzRaidPrize, 13f9h). */
{
const V3=THREE.Vector3,Q4=THREE.Quaternion,C=CO.C,rnd=Math.round,PROP=['rdHeap','rdAsh','rdFire','rdTorch','rdSack'],MAX=48,_p=new V3(),_q=new Q4(),_s=new V3(),_m=new THREE.Matrix4();
let TAP=null;{const f0=window.wzPut;window.wzPut=function(k,M){if(TAP&&TAP.length<MAX){const i=PROP.indexOf(k);if(i>=0){M.decompose(_p,_q,_s);TAP.push([i,rnd(_p.x*100),rnd(_p.y*100),rnd(_p.z*100),rnd(_q.x*1e3),rnd(_q.y*1e3),rnd(_q.z*1e3),rnd(_q.w*1e3),rnd(_s.x*100)]);}}return f0.apply(this,arguments);};}
let t=0,was='',old=0;CO.tick.push(dt=>{if(!COF.on||!COT.host()){TAP=null;was='';return;}if(TAP){const s=JSON.stringify(TAP);if(s!==was||TAP.length&&(old+=.2)>3){was=s;old=0;for(const id of COT.L.keys())CO.send('zx',TAP,{to:id});}TAP=null;}else if((t-=dt)<0){t=.17;TAP=[];}});
let A=null,B=null,bt=0;const row=a=>Array.isArray(a)&&a.length===9&&a.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<1e6)&&PROP[a[0]]?{k:PROP[a[0]],p:new V3(a[1],a[2],a[3]).divideScalar(100),q:new Q4(a[4],a[5],a[6],a[7]).normalize(),s:C.num(a[8],10,300)/100}:null;
CO.kind('zx',{from:'host',clean:d=>Array.isArray(d)&&d.length<=MAX?d.map(row).filter(q=>q&&isFinite(q.q.x)):null,do:L=>{if(!COT.guest())return;A=B;B=L;bt=performance.now();}});
/* the nearest one of the same kind in the list before is where it came from */
const from=q=>{let b=null,bd=1.7;for(const o of A||[])if(o.k===q.k){const d=o.p.distanceTo(q.p);if(d<bd){bd=d;b=o;}}return b;};
{const f0=wzFrontTick;wzFrontTick=window.wzFrontTick=function(dt,me,C0){const r=f0(dt,me,C0);if(COF.on&&COT.guest()&&B&&B.length){const k=Math.min(1,(performance.now()-bt)/210);for(const q of B){if(q.o===undefined)q.o=from(q);const o=q.o;if(o&&k<1){_p.copy(o.p).lerp(q.p,k);_q.copy(o.q).slerp(q.q,k);}else{_p.copy(q.p);_q.copy(q.q);}wzPut(q.k,_m.compose(_p,_q,_s.setScalar(q.s)));}}return r;};}
/* ================= a friend's water ================= */
const WP=['can','hose','balloon','bubble','hydrant','bucket'],LK=['drop','ball','soap','jet','big'],SN=[['impact-deep-hard',.3,1.9],['pop-large-out',.1,2],['whoosh-fast-soft',.4,1.15],['pop-large-bubble',.4,1.2],['bol-water',.4,1.5],['whoosh-medium-hard',.45,.85]],SH=[],sT=new Map();let ht=0;
COF.shot=o=>{if(o.k!=='bit'&&SH.length<22&&o.p){const w=WP.indexOf(o.w||(o.k==='jet'?'hydrant':'')),k=LK.indexOf(o.k||'drop');if(w>=0&&k>=0)SH.push([w,k,rnd(o.p.x*100),rnd(o.p.y*100),rnd(o.p.z*100),rnd(o.v.x*100),rnd(o.v.y*100),rnd(o.v.z*100),rnd((o.g??5)*10),rnd((o.T||2)*50),rnd((o.r||.06)*200),o.c===undefined?-1:o.c|0]);}};
CO.tick.push(dt=>{if((ht-=dt)>0||!SH.length)return;ht=.09;if(COF.on)CO.send('zy',SH.splice(0,18),{u:1,at:1});SH.length=0;});
CO.kind('zy',{from:'any',pass:1,clean:d=>Array.isArray(d)&&d.length<=18&&d.every(a=>Array.isArray(a)&&a.length===12&&a.every(x=>Number.isInteger(x)&&Math.abs(x)<2e7)&&WP[a[0]]&&LK[a[1]])?d:null,do:(L,by)=>{if(!COF.on||!COT.same(by)||!SP.live)return;const now=performance.now();
  for(const a of L){const p=new V3(a[2],a[3],a[4]).divideScalar(100),v=new V3(a[5],a[6],a[7]).divideScalar(100);if(Math.abs(p.length()-R)>40||v.length()>60||WZP.L.length>400)continue;if(fp&&p.distanceTo(camera.position)>110)continue;
    if(now-(sT.get(by)||0)>140){sT.set(by,now);const s=SN[a[0]];wzFoeSnd(p,s[0],s[1],s[2],36);}
    const k=LK[a[1]],r=C.num(a[10],4,120)/200,s=wzShot({p,v,k,g:C.num(a[8],-20,300)/10,T:C.num(a[9],2,300)/50,r,by:2,...(a[11]>=0?{c:a[11]&0xffffff}:{})});
    s.tick=o=>{const l=o.p.length(),u=_p.copy(o.p).divideScalar(l);let end=l<R+Math.max(0,groundH(u))+.03;if(!end)for(const E of SP.list)if(!E.dead&&!E.ally&&E.api&&u.dot(E.p)>.9999&&E.api.pos().distanceTo(o.p)<(E.api.r||.6)*.9){end=true;break;}if(end)wzBurst(o.p.clone(),u.clone(),{big:k==='ball'||k==='big'?1.4:k==='soap'?.4:.12});return end;};}}});
COF.raid=(P,k,stars,z)=>{if(!COT.host())return;for(const[id,p]of COF.all())if(id!=='h'&&wzDist(p,P.d)<P.r+60)CO.send('zr',[P.i,k,stars,z.k,z.p||''],{to:id});};
CO.kind('zr',{from:'host',clean:d=>Array.isArray(d)&&d.length===5&&wzRaidKinds.k.includes(d[1])&&wzRaidKinds.z.includes(d[3])?[C.int(d[0],0,6),d[1],C.int(d[2],0,3),{k:d[3],p:d[4]==='mplate'?'mplate':'sframe'}]:null,do:([i,k,s,z])=>{if(COT.guest()&&WF.P&&WF.P[i]&&WF.P[i].d)wzRaidPrize(WF.P[i],k,s,z);}});
/* ================= the Rooster ================= his rings (13f9c) go over the ground and hit whoever they cross, not only the one he looks at */
COF.ring=u=>{if(COT.guest())return true;COF.ev('r',u,[u.x,u.y,u.z].map(x=>rnd(x*1e5)/1e5),200);return false;};COF.EV.r=a=>{const u=COF.vec(a);if(u&&u.lengthSq()>.5&&window.wzRooRing)wzRooRing(u.normalize(),1);};
COF.ringHit=(E,q,r)=>{if(COT.guest())return;q.b=q.b||{};COF.each(id=>{const c=WZ.C;if(q.b[id]||!c.can||!c.me)return;if(Math.abs(wzDist(q.u,c.me)-r)>=.65)return;q.b[id]=1;if((fp.y||0)<.45){const k=new V3();wzToward(q.u,c.me,k);wzStrikeMe(E,12,k,{kick:5,up:4});}});};
/* peace: each who was there is paid for the war he helped to end; his own war is over too if he had come as far himself */
COF.peace=P=>{if(!COT.host()||!P)return;for(const[id,p]of COF.all())if(id!=='h'&&wzDist(p,P.d)<P.r+110)CO.send('zq',wzF().k||0,{to:id});};let pt=-1e9;
CO.kind('zq',{from:'host',clean:d=>C.int(d,0,99),do:k=>{if(!COT.guest()||!SP.live||performance.now()-pt<3e4)return;pt=performance.now();const f=PW.S('sparta').f||(PW.S('sparta').f={t:0,l:{},k:0}),mine=f.t>=8&&!f.pe;if(mine){f.pe=1;f.l={};}if(WF.hf)WF.hf.pe=1;wzPeaceFor(Math.min(k,f.k||0));PW.save();}});
COF.END.push(()=>{A=B=null;TAP=null;was='';SH.length=0;});
}
