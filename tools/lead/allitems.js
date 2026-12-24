/* every thing of the build menu made once: what throws, what comes out empty */
window.AI={i:0,bad:[],empty:[],n:0,list:Object.values(ITEM_BY).filter(x=>!x.hide&&(typeof avail!=='function'||avail(x)))};
window.AIGO=ms=>{const t0=performance.now();while(AI.i<AI.list.length&&performance.now()-t0<ms){const x=AI.list[AI.i++];AI.n++;
  try{const d=new V3(0,1,0).toArray(),rec={type:x.id,p:d,f:basisAt(new V3(0,1,0))[0].toArray()};if(x.grow)rec.t0=Date.now()-1e9;const o=x.make===LATER?makeItem(rec):makeItem(rec);let m=0,v=0;o.traverse(c=>{if(c.isMesh||c.isInstancedMesh||c.isSprite||c.isLine){m++;v+=c.geometry&&c.geometry.attributes.position?c.geometry.attributes.position.count:0;}});if(!m||!v)AI.empty.push(x.id+(o.children.length?'':' (no children)'));}
  catch(e){AI.bad.push(x.id+': '+String(e.message||e).slice(0,90));}}
  return JSON.stringify([AI.i,AI.list.length,AI.bad,AI.empty]);};
'items '+AI.list.length;
