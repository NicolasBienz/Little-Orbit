/* ---------- wild plants: ferns, broad-leaved plants, grass tufts, wildflowers and flowering bushes ----------
   They grow in little patches all over New Home (genPlants, run once per planet: new ones get them when they're made,
   one you already have gets them the next time you arrive). They're natural like trees and rocks: laying a lot clears
   them, you walk straight through them, and they sway in the breeze. Each plant is two merged meshes (leaves with a
   veined leaf texture, and blossoms), shaped from its variant (rec.v) and a seed taken from where it stands */
const PLANT_NAMES=['Fern','Leafy plant','Tall grass','Wildflowers','Flowering bush'];
/* scatter plants over a planet in little patches, clear of water, lots and other things */
function genPlants(st,have=0){if(noNature(st)){st.plants=1;return;}const R0=(st.size||20)/2,keepR=R;R=R0;let n=have;/* have: wild plants already there (a top-up) */
  try{const things=Object.values(st.items).filter(x=>!x.lot).map(x=>[new V3(...x.p),RAD[x.type]||.8]),lots=Object.values(st.lots||{}).map(prepLot);
    const patches=Math.round(Math.min(60,Math.round(R0*R0*.09))*(st.lush||1));
    for(let k=0;k<patches*20&&n<patches*5;k++){const c=new V3().randomDirection();if(waterDist(c,st.water)<1)continue;
      const v0=Math.floor(Math.random()*5),cnt=3+Math.floor(Math.random()*4);
      for(let q=0;q<cnt;q++){const t=new V3().randomDirection();t.addScaledVector(c,-t.dot(c)).normalize();const d=c.clone().applyAxisAngle(new V3().crossVectors(c,t).normalize(),Math.random()*1.6/R0);
        if(waterDist(d,st.water)<.5)continue;if(lots.some(F=>insideLot(F,d,.8)))continue;if(things.some(([p,rr])=>d.distanceTo(p)*R0<rr+.3))continue;
        const f=new V3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();
        /* mostly the patch's own kind, now and then another */
        const v=Math.random()<.75?v0:Math.floor(Math.random()*5);
        st.items['wp'+Date.now().toString(36)+(n++)]={type:'wplant',v,sc:+(.8+Math.random()*.5).toFixed(2),p:d.toArray(),f:f.toArray()};things.push([d,.3]);}}
  }finally{R=keepR;}st.plants=1;}
