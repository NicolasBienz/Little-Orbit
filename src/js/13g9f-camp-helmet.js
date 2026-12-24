/* ---------- Mining facilities: the helmet you bought is on his head (13g9f) ----------
   Only while he's on this planet and has bought one (PW.up helmet ≥ 1: yellow, white steel, black with gold); his own hat is hidden meanwhile, never changed. The lamp on it grows with the lamp's level (13g4 gives the light).
   Not with a suit of armour or a diver's glass on. Little's head is a sphere of about .32 round (0, .37, 0) in the group hats are put in. */
const CMP_HELM=[null,['#ffc928','#e08a12'],['#f1f3f5','#9aa7b2'],['#33363f','#f0b93a']];
function cmpHelmet(lv,lamp){const g=new THREE.Group(),[col,trim]=CMP_HELM[lv],add=(par,geo,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,thin)=>{const m=inked(geo,c,thin);m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m;};
  /* up off his eyes, tipped back a little */g.position.set(0,.09,-.04);g.rotation.x=-.2;add(g,new THREE.SphereGeometry(1,32,12,0,6.2832,0,1.5708),col,0,.37,0,.345,.30,.35);
  /* the brim: longer in front */{const P=[];for(let i=0;i<=5;i++)P.push(new THREE.Vector2(.335+.075*i/5,-.012*i/5));for(let i=5;i>=0;i--)P.push(new THREE.Vector2(.335+.075*i/5,-.012*i/5-.024));P.push(P[0].clone());P.reverse();const b=new THREE.LatheGeometry(P,40),p=b.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),r=Math.hypot(p.getX(i),z),q=Math.max(0,z/r);p.setZ(i,z*(1+.16*q*q));p.setY(i,p.getY(i)-.02*q*q);}b.computeVertexNormals();add(g,b,trim,0,.375,0);}
  /* three ribs over the top */for(const x of[-.12,0,.12]){const r=.31*Math.sqrt(1-(x/.35)**2);add(g,new THREE.TorusGeometry(r,.02,8,24,2.5).rotateY(-Math.PI/2).rotateX(0),lv===3?trim:col,x,.37,0,1,.98,1.09,true).rotation.x=-.32;}
  /* the lamp */const s=1+.11*Math.min(4,lamp),L=new THREE.Group();L.position.set(0,.485,.33);L.rotation.x=-.12;L.scale.setScalar(s);g.add(L);add(L,new THREE.BoxGeometry(.13,.10,.05),'#5a4632',0,0,-.015,1,1,1,true);add(L,new THREE.CylinderGeometry(.075,.055,.07,24).rotateX(Math.PI/2),'#c9ced6',0,0,.03);
  const gl=new THREE.Mesh(new THREE.CircleGeometry(.062,24),new THREE.MeshBasicMaterial({color:new THREE.Color('#fff2c0').multiplyScalar(1.5)}));gl.position.z=.0665;L.add(gl);
  return g;}
{let av=null,sig='',G=null,own=null,t=0;
const off=()=>{if(G){G.removeFromParent();G.traverse(o=>{o.geometry?.dispose();});G=null;}for(const o of own||[])o.visible=true;own=null;sig='';};
const wear=()=>{const A=TOON.av,lv=MC.on&&typeof mnUp==='function'?Math.min(3,mnUp('helmet')):0,D=typeof ogWorn==='function'&&['dvhelm','dvmask','dvglass'].some(k=>{try{return ogWorn(k);}catch(e){return false;}}),s=lv&&A?.head&&!ARMORS[profile.armor]&&!D&&A.head.visible!==undefined?lv+'|'+Math.min(4,mnUp('lamp')):'';
  if(s===sig&&(!s||av===A&&G.parent===A.head))return;off();av=A;if(!s)return;sig=s;G=cmpHelmet(lv,+s.split('|')[1]);try{heroWear(G);}catch(e){}own=(A.head.userData.own||[]).filter(o=>o.visible);for(const o of own)o.visible=false;A.head.add(G);};
const t0=mcTick;mcTick=function(dt){t0(dt);if((t+=dt)<.3&&MC.on)return;t=0;if(MC.on||G)wear();};globalThis.__cmpHat=()=>G;}
