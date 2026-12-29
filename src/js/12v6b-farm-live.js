/* ---------- the farm's animals are solid ---------- (11c: LIV) cow, bull, turkey, hen and hive, wherever they stand (your farm, Pip's, a city lot): their bodies where they walk now, instead of a round post in the middle of their patch.
   Measured on the models (12v6, 13zx-creatures2) in metres at size 1. The cow's neck follows her head down to the grass (A.gz). */
{const T=new Set(['cow','bull','turkey','chicken','beehive']),L=()=>itemsNear('beasts',r=>T.has(r.type)&&!r.bp,500),_e=new V3();
const LEG=(z,x,h,r)=>[[x,r,z,x,h,z,r],[-x,r,z,-x,h,z,r]];
const CAT=[[0,.98,-.42,0,.98,.30,.36],[0,1.16,.52,0,1.36,.72,.20],[0,1.38,.80,0,1.26,1.02,.17],...LEG(.34,.18,.62,.10),...LEG(-.46,.18,.62,.10)],EAT=[CAT[0],[0,.92,.55,0,.62,.82,.20],[0,.52,.92,0,.30,1.06,.17],...CAT.slice(3)];
const S={cow:{up:CAT,dn:EAT},bull:{up:CAT,dn:EAT},turkey:{up:[[0,.42,-.10,0,.44,.08,.20],[0,.60,.17,0,.86,.22,.09]]},chick:{up:[[0,.11,-.01,0,.12,.02,.07]]},chicken:{up:[[0,.27,-.07,0,.30,.04,.12],[0,.38,.09,0,.50,.11,.06]]},beehive:{up:[[0,.30,0,0,.80,0,.34]]}};
LIV.add({k:'farm',types:[...T],n:()=>L().k.length,
 pos(i,v){const E=L(),o=objs.items.get(E.k[i]);if(!o||!o.parent||o.visible===false&&!o.userData.hzOff)return false;v.setFromMatrixPosition(o.matrixWorld);},
 at(i,B){const E=L(),k=E.k[i],o=objs.items.get(k);if(!o||!o.parent||state.items[k]!==E.r[i])return false;const A=o.userData.an;B.t=E.r[i].type;if(!A){B.A=null;B.p.setFromMatrixPosition(o.matrixWorld);const e=o.matrixWorld.elements;B.f.set(e[8],e[9],e[10]);if(B.t!=='beehive')return false;return true;}
  const e=A.r.matrixWorld.elements;B.A=A;B.p.set(e[12],e[13],e[14]);B.f.set(e[8],e[9],e[10]);B.s=Math.hypot(e[8],e[9],e[10])*(B.t==='turkey'&&A.B&&A.B.g.visible?A.B.g.scale.z:B.t==='turkey'&&A.C?A.C.g.scale.z:1);return true;},
 caps(i,B){const A=B.A,Q=S[B.t==='turkey'&&A&&A.ck?'chick':B.t];return Q.dn&&A&&A.gz>.5?Q.dn:Q.up;}});
}
