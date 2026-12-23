/* contact sheets of things, each drawn alone, with its triangles (t) and meshes (m):
   CAT(from, to, cols, list)   the build menu's items by number, or your own list of items / {id, name, make}
   ONE(id, looks, cols)        one item in several looks: ONE('table',[{s:'farm'},{s:'round',a:'walnut'}]); no looks = every style it has
   TURN(id, look, n)           one item from n sides
   cat.js makes its own small renderer: load the page again now and then, or the browser runs out of memory */
(()=>{const W=300,tr=window.CTR||(window.CTR=(()=>{const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,W);r.toneMapping=THREE.ACESFilmicToneMapping;return r;})());
const s=new THREE.Scene();s.background=new THREE.Color(0xe9e4d8);s.add(new THREE.AmbientLight(0xffffff,1.35));const dl=new THREE.DirectionalLight(0xffffff,2.6);dl.position.set(3,5,4);s.add(dl);const cm=new THREE.PerspectiveCamera(30,1,.05,300);
window.CATL=[...ITEMS.filter(x=>!x.hide)];
const draw=(cv,x,X,Y,make,label,ang=.54)=>{let n=0,m=0;try{const g=make();s.add(g);g.updateMatrixWorld(true);try{g.userData.anim&&g.userData.anim(1.3);}catch(e){}g.traverse(o=>{if(o.isMesh&&o.geometry&&o.visible){const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1);n+=c;m++;}});
   const b=new THREE.Box3();g.traverse(o=>{if(o.isMesh&&o.visible){const q=new THREE.Box3().setFromObject(o);if(isFinite(q.min.x)&&isFinite(q.max.x))b.union(q);}});const sz=b.getSize(new V3()).length()||1,c=b.getCenter(new V3());cm.position.copy(c).add(new V3(Math.sin(ang)*1.75,.62,Math.cos(ang)*1.75).normalize().multiplyScalar(sz*1.9));cm.lookAt(c);tr.render(s,cm);x.drawImage(tr.domElement,X,Y);s.remove(g);}
  catch(e){x.fillStyle='#c00';x.fillText(String(e).slice(0,46),X+4,Y+60);while(s.children.length>2)s.remove(s.children[2]);}
  x.fillStyle='#000';x.fillText(label+' · '+Math.round(n)+'t '+m+'m',X+3,Y+W+14);};
const sheet=(n,cols,f)=>{const cv=document.createElement('canvas');cv.width=Math.min(cols,n)*W;cv.height=Math.ceil(n/cols)*(W+20);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.font='12px sans-serif';for(let i=0;i<n;i++)f(i,cv,x,i%cols*W,Math.floor(i/cols)*(W+20));return cv.toDataURL('image/jpeg',.88);};
window.CAT=(a,b,cols=6,L=CATL)=>{const l=L.slice(a,b);return sheet(l.length,cols,(i,cv,x,X,Y)=>draw(cv,x,X,Y,()=>l[i].make({type:l[i].id,l:0,rot:0}),l[i].id+' · '+(l[i].name||'').slice(0,22)));};
window.ONE=(id,looks,cols=4)=>{const d=ITEM_BY[id],L=looks||(d.sty?d.sty.styles.map(q=>({s:q.id})):[{}]);return sheet(L.length,cols,(i,cv,x,X,Y)=>draw(cv,x,X,Y,()=>d.make({type:id,l:0,rot:0,lk:L[i]}),JSON.stringify(L[i]).replace(/["{}]/g,'')));};
window.TURN=(id,look,n=6)=>sheet(n,3,(i,cv,x,X,Y)=>draw(cv,x,X,Y,()=>ITEM_BY[id].make({type:id,l:0,rot:0,lk:look}),i+'',.54+i/n*Math.PI*2));
return CATL.length;})()
