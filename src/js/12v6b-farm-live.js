/* ---------- the farm's animals are solid ---------- (11c: LIV) cow, bull, turkey, hen and hive, wherever they stand (your farm, Pip's, a city lot): their shape hangs on their bones (12v6: A.b, the hens' kit: A.H.B), so it goes along when they graze, peck, lie or flap. */
{const T=new Set(['cow','bull','turkey','chicken','beehive']),L=()=>itemsNear('beasts',r=>T.has(r.type)&&!r.bp,500);
const legs=(x,f,b,r)=>[['L',1],['R',-1]].flatMap(([k,s])=>[['LegF'+k,[s*x,r,f],'Body',[s*x,.56,f],r],['LegB'+k,[s*x,r,b],'Body',[s*x,.56,b],r]]);
const an=i=>{const o=objs.items.get(L().k[i]);return o&&o.userData.an||null;};
const S={cow:[['Body',[0,.90,-.30],'Body',[0,.91,.29],.33],['Body',[0,1.05,.42],'Head',[0,1.20,.68],.165],['Head',[0,1.28,.70],'Head',[0,1.08,.94],.17],...legs(.215,.36,-.38,.09),/* the churn beside it */['Prop_churn',[.62,.10,.42],'Prop_churn',[.62,.42,.42],.13]],
 bull:[['Body',[0,.90,-.28],'Body',[0,.90,.30],.37],['Body',[0,1.05,.46],'Head',[0,1.16,.76],.175],['Head',[0,1.24,.80],'Head',[0,1.04,1.04],.175],...legs(.23,.41,-.39,.10)],
 turkey:[['Body',[0,.43,-.10],'Body',[0,.46,.10],.25],['Body',[0,.66,.22],'Head',[0,.84,.25],.08],['Head',[0,.94,.27],'Head',[0,.92,.38],.09],['Body',[0,.52,-.30],'Fan5',[0,.95,-.36],.10]],
 chick:[['Chick_Body',[0,.15,-.07],'Chick_Body',[0,.16,.01],.09],['Chick_Head',[0,.31,.08],'Chick_Head',[0,.31,.10],.10]],
 hen:[['Body',[0,.29,-.09],'Body',[0,.31,.07],.12],['NeckA',[0,.40,.09],'NeckB',[0,.48,.13],.06],['Head',[0,.56,.16],'Head',[0,.555,.20],.062],['Tail',[0,.42,-.17],'Tail',[0,.48,-.22],.06]],
 rooster:[['Body',[0,.29,-.09],'Body',[0,.32,.07],.125],['NeckA',[0,.42,.09],'NeckB',[0,.53,.13],.07],['Head',[0,.62,.16],'Head',[0,.615,.20],.066],['Tail',[0,.46,-.18],'Tail',[0,.68,-.24],.08]],
 hive:[['Hive',[0,.30,0],'Hive',[0,.82,0],.36]]};
LIV.add({k:'farm',types:[...T],roam:['cow','bull','turkey','chicken'],n:()=>L().k.length,
 pos(i,v){const E=L(),o=objs.items.get(E.k[i]);if(!o||!o.parent||!o.userData.an)return false;const e=o.userData.an.r.matrixWorld.elements;v.set(e[12],e[13],e[14]);},
 at(i,B){const E=L(),k=E.k[i],o=objs.items.get(k);if(!o||!o.parent||state.items[k]!==E.r[i])return false;const A=o.userData.an;if(!A)return false;B.t=E.r[i].type;B.A=A;const M=A.r.matrixWorld,e=M.elements;B.p.set(e[12],e[13],e[14]);B.f.set(e[8],e[9],e[10]);B.s=B.f.length();
  if(A.H){B.rig=A.H.B;B.mx=A.H.m.matrixWorld;B.q=A.kind==='rooster'?S.rooster:S.hen;}else if(A.ck&&A.C){B.rig=A.C.b;B.s*=A.C.g.scale.z;B.q=S.chick;}else{B.rig=A.b;if(B.t==='turkey')B.s*=A.B.g.scale.z;B.q=B.t==='beehive'?S.hive:S[B.t];}return true;},
 limbs:(i,B)=>B.q,
 /* what they do about you: 13zx-farmlife */hit(i,h){const A=an(i);if(A)A.be?FLF.sting(A):FLF.hit(A,h);},name(i){const r=L().r[i];return r&&ITEM_BY[r.type]?(HENS[r.lk&&r.lk.s]||ITEM_BY[r.type]).name:'';},
 likes(i){const A=an(i),r=L().r[i];return A&&A.lf&&A.lf.on&&!(r.t0&&A.p>=1)?FLF.LIKE[r.type]:null;},feed(i,h){const A=an(i);return!!A&&FLF.POSE[A.lf.K.herd].feed(A,h);},mouth(i,v){const A=an(i);if(A)FLF.POSE[A.lf.K.herd].mouth?FLF.POSE[A.lf.K.herd].mouth(A,v):FLF.mouthOf(A,v);}});
}
