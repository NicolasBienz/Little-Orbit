/* ---------- playing with friends: the War Zone, what lies about (13zy-co-9out-3war) ---------- on top of 2war
   Props: what a raid (13f9h) draws anew every frame (wzPut) without anybody owning it: heaps, ash, flames, torches, sacks. The host's drawing is listened to for one frame, five times a second, and sent ('zx': [[which, place in cm, turn, size]...]); a guest draws the same, moved smoothly from one list to the next.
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
COF.raid=(P,k,stars,z)=>{if(!COT.host())return;for(const[id,p]of COF.all())if(id!=='h'&&wzDist(p,P.d)<P.r+60)CO.send('zr',[P.i,k,stars,z.k,z.p||''],{to:id});};
CO.kind('zr',{from:'host',clean:d=>Array.isArray(d)&&d.length===5&&wzRaidKinds.k.includes(d[1])&&wzRaidKinds.z.includes(d[3])?[C.int(d[0],0,6),d[1],C.int(d[2],0,3),{k:d[3],p:d[4]==='mplate'?'mplate':'sframe'}]:null,do:([i,k,s,z])=>{if(COT.guest()&&WF.P&&WF.P[i]&&WF.P[i].d)wzRaidPrize(WF.P[i],k,s,z);}});
COF.END.push(()=>{A=B=null;TAP=null;was='';});
}
