/* 13h10f: the hearts of a mini boss. At 3/4, 1/2 and 1/4 of his health a red heart jumps out of him towards you; walk over it: +25 health (it waits while you have it all). It lies there 16 s (it blinks at the end) and goes when he's gone.
   Without them only somebody who never makes a mistake would see the end of a fight, for every blow takes about 20 of your 100. MBS.heart(B) throws one, MBS.hearts(dt) moves them (from MBS.fx). */
{const L=[];let G=null,M=null,I=null;const v=new THREE.Vector3(),w=new THREE.Vector3(),ro=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
const shape=()=>{if(G)return;const s=new THREE.Shape();s.moveTo(0,-.30);s.bezierCurveTo(-.10,-.20,-.36,-.04,-.36,.14);s.bezierCurveTo(-.36,.34,-.08,.36,0,.17);s.bezierCurveTo(.08,.36,.36,.34,.36,.14);s.bezierCurveTo(.36,-.04,.10,-.20,0,-.30);
 G=new THREE.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelThickness:.09,bevelSize:.07,bevelSegments:4,curveSegments:10});G.translate(0,0,-.05);G.deleteAttribute('uv');G.deleteAttribute('normal');G=mergeVertices(G,1e-4);G.computeVertexNormals();M=new THREE.MeshStandardMaterial({color:0xe0202c,roughness:.35,emissive:0x7a0610,emissiveIntensity:.5});I=inkMat(.03);};
MBS.heart=B=>{if(!scene||!state.maze)return;shape();const m=new THREE.Group(),a=new THREE.Mesh(G,M);m.add(a,new THREE.Mesh(G,I));const u=B.p.clone(),d=fp?fp.p.clone().addScaledVector(u,-fp.p.dot(u)):new THREE.Vector3().randomDirection().cross(u);if(d.lengthSq()<1e-6)d.set(1,0,0).cross(u);d.normalize().applyAxisAngle(u,(Math.random()<.5?-1:1)*(.5+Math.random()*.5));
 scene.add(m);L.push({m,B,u,d,y:(B.D.mid||2)+.6,vy:5,t:0,k:3.6});sample('gd-pop',{g:.5,rate:.8});};
MBS.hearts=dt=>{for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;let end=o.t>16||o.B.hp<=0||o.B.off||!state.maze;
 if(!end){const g=Math.max(0,groundH(o.u))+.62;if(o.y>g||o.vy>0){o.vy-=13*dt;o.y=Math.max(g,o.y+o.vy*dt);v.copy(o.u).addScaledVector(o.d,o.k*dt/R).normalize();if(!(mazePen(v,.6)>0)){o.u.copy(v);o.d.addScaledVector(o.u,-o.d.dot(o.u)).normalize();}if(o.y<=g&&o.vy<0){o.vy=o.vy<-3?-o.vy*.4:0;o.k*=.4;}}
  if(fp&&!VIT.down&&profile.hp<hpMax()-1&&o.t>.35&&o.y-(fp.y||0)<1.8&&o.u.angleTo(fp.p)*R<1.25&&(fp.y||0)<o.y+1){heal(25);cue('mazeBeat');end=true;}
  const b=o.vy?0:.08*Math.sin(o.t*3.2),q=1+.10*Math.max(0,Math.sin(o.t*7));o.m.position.copy(o.u).multiplyScalar(R+o.y+b);o.m.quaternion.setFromUnitVectors(Y,o.u).multiply(ro.setFromAxisAngle(Y,o.t*2.2));o.m.scale.setScalar(Math.min(1,o.t*5)*q);o.m.visible=o.t<13||Math.sin(o.t*22)>-.2;}
 if(end){if(o.m.parent)o.m.parent.remove(o.m);L.splice(i,1);}}};
MBS.HL=L;}
