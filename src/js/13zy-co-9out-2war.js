/* ---------- playing with friends: the War Zone for several (13zy-co-9out-2war) ---------- the design: tools/friends/PLAN.md, "Step 3"; the trip there 9out-0trip, the foes on the line 9out-1foes
   The world itself: spartaNew (13f) makes it from chance, so the host's is sent (COT.W.sparta): water, places of the front, boulders, pines and columns. The ruins between them (13zx-sparta sppPlace) follow from it and are the same everywhere. */
var COZ={};
{
const V3=THREE.Vector3,C=CO.C,KIND=new Set(['ssafe','scol','bed','bathtub','sink','boulder','pine']),SEAT=17.5;
const vec=(a,n=3)=>Array.isArray(a)&&a.length>=n&&a.every(x=>typeof x==='number'&&isFinite(x)),unit=a=>{if(!vec(a))return null;const l=Math.hypot(a[0],a[1],a[2]);return l>.5&&l<2?Math.abs(l-1)<1e-6?a.slice(0,3)/* to the last digit: the ruins are worked out from it */:[a[0]/l,a[1]/l,a[2]/l]:null;};
COT.W.sparta={is:d=>!!C.obj(d)&&Array.isArray(d.wzr),
  make:()=>spartaNew(),
  pack:st=>({water:st.water,landing:st.landing,spSafe:st.spSafe,spBoss:st.spBoss,wzr:st.wzr,I:Object.entries(st.items).filter(([,r])=>KIND.has(r.type)).map(([k,r])=>[k,r.type,r.p,r.f,r.h||0])}),
  /* trust nothing: another computer sent it */
  clean:d=>{d=C.val(d,30000,7);if(!C.obj(d)||!Array.isArray(d.I)||!Array.isArray(d.wzr)||!C.obj(d.water))return null;const st={v:2,size:500,theme:'earth',sparta:1,name:'Sparta',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},nature:1,loose:1,plantsV:99,water:{v:6,lakes:(Array.isArray(d.water.lakes)?d.water.lakes:[]).filter(a=>vec(a,4)&&unit(a.slice(0,3))&&a[3]>0&&a[3]<200).slice(0,60),rivers:[],target:.05}};
    for(const k of['landing','spSafe','spBoss'])if(!(st[k]=unit(d[k])))return null;
    if(d.wzr.length!==12)return null;st.wzr=[];for(const q of d.wzr){const o=C.obj(q)&&unit(q.d),h=o&&unit(q.h);if(!h)return null;st.wzr.push({d:o,h,r:C.num(q.r,4,40,18)});}
    const t0=Date.now()-1e7;for(const q of d.I.slice(0,1500)){if(!Array.isArray(q)||typeof q[0]!=='string'||!/^s\d{1,5}$/.test(q[0])||!KIND.has(q[1]))continue;const p=unit(q[2]),f=unit(q[3]);if(!p||!f)continue;const r={type:q[1],p,f,t0};if(q[1]!=='boulder'&&q[1]!=='pine')r.placed=1;if(q[4])r.h=C.num(q[4],.3,8,2);st.items[q[0]]=r;}
    return st;},
  /* guest i's rocket: in a row behind the plaza, his friends' beside it, clear of ruins, trees and water */
  seat:(st,i)=>{const Rr=st.size/2,d=new V3(...st.spSafe).normalize(),h=new V3(...st.wzr[0].d);h.addScaledVector(d,-h.dot(d)).normalize();const x=new V3().crossVectors(h,d).normalize(),R0=R;R=Rr;try{const B=sppPlace(st).filter(o=>o.d.angleTo(d)*Rr<34).map(o=>[o.d,SPP[o.k].r]);for(const r of Object.values(st.items))if(r.type!=='ssafe'){const p=new V3(...r.p);if(p.angleTo(d)*Rr<34)B.push([p,RAD[r.type]||.8]);}for(const q of st.wzr)B.push([new V3(...q.d),q.r]);
      const at=(a,m)=>d.clone().multiplyScalar(Math.cos(m/Rr)).addScaledVector(h.clone().multiplyScalar(-Math.cos(a)).addScaledVector(x,Math.sin(a)),Math.sin(m/Rr)).normalize(),ok=p=>waterDist(p,st.water)>3&&B.every(([q,r])=>q.angleTo(p)*Rr>r+1.7);
      /* each has a slice of his own, so nobody has to know where the others are */const a0=(i%2?1:-1)*Math.ceil((i-1)/2)*.36*(i===1?0:1);let best=null;for(const m of[0,1.6,3.2,4.8,6.4]){for(const a of[0,.09,-.09])if(ok(at(a0+a,SEAT+m))){best=at(a0+a,SEAT+m);break;}if(best)break;}best=best||at(a0,SEAT+8);const f=d.clone().addScaledVector(best,-d.dot(best)).normalize();return{d:best.toArray(),f:f.toArray()};}finally{R=R0;}}};
}
