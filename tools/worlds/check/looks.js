/* Tool looks: each can be put on once its planet has been landed on, shows in the hand in first and third person, and changes nothing but the look:  LOOKSCHK() */
window.LOOKSCHK=()=>{const o=[],P=profile,v0=P.visited,l0=P.toolLook,h0=P.hot.slice();const r=renderer.render;renderer.render=()=>{};
const tris=g=>{let n=0;g&&g.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3;});return Math.round(n);};
for(const t in TGL.T){if(t==="gear")continue;/* the kit's own list, no looks */const bad=[];let n=0;for(const D of TGL.T[t]){P.visited={};P.toolLook={};if(D.from){tkSet(t,D.id);if(tkLook(t)===D.id)bad.push(D.id+' open before the landing');P.visited={[D.from]:1};}
 tkSet(t,D.id);if(tkLook(t)!==D.id){bad.push(D.id+' cannot be put on ('+D.from+')');continue;}const g=tkModel(t,D.id);if(!g||tris(g)<20){bad.push(D.id+' no model');continue;}const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3());if(!isFinite(s.y)||s.y<.05)bad.push(D.id+' size '+s.toArray());
 try{const L=lhMake(t);if(L&&!tris(L))bad.push(D.id+' empty in the hand');}catch(e){bad.push(D.id+' '+e.message);}n++;}
 o.push(t.padEnd(10)+n+' of '+TGL.T[t].length+' looks right'+(bad.length?' · '+bad.join(', '):''));}
P.visited=v0;P.toolLook=l0;P.hot=h0;renderer.render=r;return o.join('\n');};'LOOKSCHK'
