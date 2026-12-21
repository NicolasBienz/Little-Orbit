/* ---------- wild plants: ferns, broad-leaved plants, grass tufts, wildflowers and flowering bushes ----------
   They grow in little patches all over New Home (genPlants, run once per planet: new ones get them when they're made,
   one you already have gets them the next time you arrive). They're natural like trees and rocks: laying a lot clears
   them, you walk straight through them, and they sway in the breeze. Each plant is two merged meshes (leaves with a
   veined leaf texture, and blossoms), shaped from its variant (rec.v) and a seed taken from where it stands */
const PLANT_U={uT:{value:0}};
const plantLeafTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),w=64,h=128;x.fillStyle='#fff';x.fillRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(.8,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,225,.7)';x.lineWidth=2.5;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=1.2;x.strokeStyle='rgba(255,255,220,.4)';
  for(let v=14;v<h-6;v+=12)for(const sx of[-1,1]){x.beginPath();x.moveTo(w/2,v);x.quadraticCurveTo(w/2+sx*w*.2,v+5,w/2+sx*w*.45,v+15);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
/* the breeze: the higher up a plant a vertex is, the more it sways, each plant out of step with its neighbours */
function plantSway(m,amp=1){m.onBeforeCompile=sh=>{sh.uniforms.uT=PLANT_U.uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 wp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;float ph=dot(wp,vec3(1.7,2.3,1.1));float h=max(transformed.y,0.);
     transformed.x+=h*h*(${(.12*amp).toFixed(4)})*sin(uT*1.6+ph);transformed.z+=h*h*(${(.09*amp).toFixed(4)})*sin(uT*1.3+ph*1.7);}`);};m.customProgramCacheKey=()=>'plantsway'+amp;return m;}
const PLANT_LEAF_M=plantSway(new THREE.MeshStandardMaterial({vertexColors:true,map:plantLeafTex,side:THREE.DoubleSide,roughness:.7}));
/* bushes are taller and woodier, so they sway less */
const BUSH_LEAF_M=plantSway(new THREE.MeshStandardMaterial({vertexColors:true,map:plantLeafTex,side:THREE.DoubleSide,roughness:.75}),.3);
/* the bush's ink line: a slightly fatter shell of its puffs, drawn back faces only, so a dark rim shows round the edge */
const BUSH_INK_M=plantSway(new THREE.MeshBasicMaterial({color:0x12210f,side:THREE.BackSide}),.3);
const BUSH_BLOOM_M=plantSway(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.55}),.3);
const PLANT_BLOOM_M=plantSway(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.55}));
/* a leaf blade: a strip that leaves the stem at angle tilt (from upright) and droops by bend, widest a little below
   the middle, pointing out along yaw */
function leafBlade(len,wid,tilt,bend,yaw,col,o={}){const N=6,pos=[],uv=[],cl=[],idx=[],c=new THREE.Color(col),tip=new THREE.Color(o.tip??col);
  let p=new V3(0,o.y||0,0),a=tilt;const pts=[];for(let k=0;k<=N;k++){pts.push(p.clone());const t=k/N;a=tilt+bend*t*t;p=p.clone().add(new V3(Math.sin(a)*len/N,Math.cos(a)*len/N,0));}
  for(let k=0;k<=N;k++){const t=k/N,w=wid*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.05+.02)),.75)*(o.base?1:1)+(o.stem&&t<.15?0:0),q=pts[k];
    const cc=c.clone().lerp(tip,t);for(const s of[-1,1]){pos.push(q.x,q.y,s*w/2);uv.push(s<0?0:1,t);cl.push(cc.r,cc.g,cc.b);}}
  for(let k=0;k<N;k++){const a0=k*2;idx.push(a0,a0+1,a0+2,a0+1,a0+3,a0+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);
  g.rotateY(yaw);g.computeVertexNormals();return g.toNonIndexed();}   /* non-indexed like the blobs, so they merge */
function plantBlob(r,col,x,y,z,detail=1){const g=new THREE.IcosahedronGeometry(r,detail).toNonIndexed();g.deleteAttribute('uv');const c=new THREE.Color(col),n=g.attributes.position.count,cl=new Float32Array(n*3);
  for(let i=0;i<n;i++){const k=.85+.3*Math.random();cl[i*3]=c.r*k;cl[i*3+1]=c.g*k;cl[i*3+2]=c.b*k;}g.setAttribute('color',new THREE.BufferAttribute(cl,3));
  const uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=.5;uv[i*2+1]=.5;}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.translate(x,y,z);g.computeVertexNormals();return g;}
/* a flower head: five petals round a centre, facing up (tilted a little) */
function flowerHead(x,y,z,r,col,tilt,yaw){const out=[];for(let k=0;k<5;k++){const g=leafBlade(r,r*.8,Math.PI/2-.25,.15,k/5*Math.PI*2,col);out.push(g);}
  out.push(plantBlob(r*.32,0xf4c430,0,.01,0,0));const m=mergeGeometries(out,false);m.rotateZ(tilt);m.rotateY(yaw);m.translate(x,y,z);return m;}
const PLANT_NAMES=['Fern','Leafy plant','Tall grass','Wildflowers','Flowering bush'];
const FLOWER_COLS=[0xe8456b,0xf2c53d,0x9b62d9,0xfafafa,0xf0873a,0x4d8de8];
function makePlant(rec){const v=rec?.v??0,sc=rec?.sc||1;
  /* a seed from where it stands, so the same plant always looks the same */
  let seed=rec?.p?Math.abs(Math.sin(rec.p[0]*91.7+rec.p[1]*47.3+rec.p[2]*13.1))*1e4:7;const rnd=()=>{seed=(seed*16807+11)%2147483647;return(seed%10000)/10000;};
  const L=[],B=[];const G=new THREE.Group();
  if(v===0){const n=7+Math.floor(rnd()*3);for(let k=0;k<n;k++)L.push(leafBlade(.5+rnd()*.25,.13,.35+rnd()*.5,1.0,k/n*6.28+rnd()*.4,0x2f6b2a,{tip:0x5b9a3c}));}
  else if(v===1){const n=7+Math.floor(rnd()*3);for(let k=0;k<n;k++)L.push(leafBlade(.32+rnd()*.12,.22,.6+rnd()*.35,.55,k/n*6.28+rnd()*.5,0x3d7f35,{tip:0x79b04a}));}
  else if(v===2){const n=14+Math.floor(rnd()*6);for(let k=0;k<n;k++)L.push(leafBlade(.45+rnd()*.4,.035,.05+rnd()*.35,.5,rnd()*6.28,0x6f9a3a,{tip:0xc8c46a}));}
  else if(v===3){const col=FLOWER_COLS[Math.floor(rnd()*FLOWER_COLS.length)],n=5+Math.floor(rnd()*3);
    for(let k=0;k<5;k++)L.push(leafBlade(.18+rnd()*.08,.07,.9+rnd()*.4,.4,rnd()*6.28,0x467f34));
    for(let k=0;k<n;k++){const yaw=rnd()*6.28,tilt=.05+rnd()*.25,h=.32+rnd()*.25;L.push(leafBlade(h,.014,tilt,.1,yaw,0x4f8a38));
      const x=Math.sin(tilt)*h*Math.cos(yaw),z=-Math.sin(tilt)*h*Math.sin(yaw),y=Math.cos(tilt)*h;B.push(flowerHead(x,y,z,.085+rnd()*.025,col,tilt*.6,yaw));}}
  else{/* flowering bush: one of three puffy cartoon clumps made in Blender (blender/bush/make_bush.py, about 1.5 tall, ink-lined),
     shared by every bush, turned to its own angle, with flowers dotted over its upper half */
    const col=FLOWER_COLS[Math.floor(rnd()*FLOWER_COLS.length)],which=Math.floor(rnd()*3),turn=rnd()*6.28,n=9+Math.floor(rnd()*6);
    useModel('bush',sc=>{const src=sc.getObjectByName('Bush'+which)||sc.children[0];const m=new THREE.Mesh(src.geometry,BUSH_LEAF_M);m.rotation.y=turn;
      m.userData.own=1;m.castShadow=true;m.onBeforeRender=()=>{PLANT_U.uT.value=performance.now()/1000;};G.add(m);
      const ink=sc.getObjectByName('Bush'+which+'Ink');if(ink){const o=new THREE.Mesh(ink.geometry,BUSH_INK_M);o.rotation.y=turn;o.userData.own=1;G.add(o);}});
    for(let k=0;k<n;k++){const a=rnd()*6.28,e=.2+rnd()*1.15,x=Math.cos(a)*Math.cos(e)*.84,z=Math.sin(a)*Math.cos(e)*.84,y=.6+Math.sin(e)*.72;
      B.push(flowerHead(x,y,z,.09+rnd()*.025,col,(Math.PI/2-e)*.7,-a));}}
  if(L.length){const m=new THREE.Mesh(mergeGeometries(L,false),PLANT_LEAF_M);m.onBeforeRender=()=>{PLANT_U.uT.value=performance.now()/1000;};G.add(m);L.forEach(g=>g.dispose());}
  if(B.length){const m=new THREE.Mesh(mergeGeometries(B,false),v===4?BUSH_BLOOM_M:PLANT_BLOOM_M);G.add(m);B.forEach(g=>g.dispose());}
  G.scale.setScalar(sc);G.traverse(o=>{if(o.isMesh){o.userData.own=1;o.castShadow=true;}});return G;}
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
