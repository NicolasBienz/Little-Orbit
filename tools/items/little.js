/* Little by himself, close up, without the game's picture: LTL([{lskin,lshoe,leye,pupil,mouth,hat,...},...],{w,h,f,y,dist,ang,up,gap,lit}) -> a jpg as data URL
   (own small renderer: quick even on a busy machine). y the height looked at (his head's middle is about 1.12, his shoes .1), ang from the side in degrees, up from above.
   sh tools/items/r.sh file tools/items/little.js ; python3 tools/items/ltl.py out.jpg 'LTL([...],{...})' */
window.LTL=(L,o={})=>{const{w=1000,h=420,f=20,y=1.12,dist=2.6,ang=0,up=0,gap=.62,lit=1,bg='#8fb3a8'}=o;
  const Q=window.LTLR||(window.LTLR={r:new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),c:new THREE.PerspectiveCamera(20,1,.05,50)});const r=Q.r;r.setPixelRatio(1);r.setSize(w,h,false);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=renderer.toneMapping;r.toneMappingExposure=renderer.toneMappingExposure;
  const S=new THREE.Scene();S.background=new THREE.Color(bg);const s=new THREE.DirectionalLight(0xfff2dd,2.4*lit);s.position.set(-2,4,5);S.add(s,new THREE.HemisphereLight(0xdfeaff,0x7a6a58,1.5*lit));
  const G=[];L.forEach((c,i)=>{const C0=TOON.cfg;TOON.cfg={...C0,model:'little',top:'none',hat:'none',mouth:'grin',leye:'black',...c};let T;try{T=newToon();}finally{TOON.cfg=C0;}for(let k=0;k<20;k++)toonAnim(T,.05,{speed:0,held:null,use:null,seat:null});const g=new THREE.Group();g.add(T.root);g.position.x=(i-(L.length-1)/2)*gap;g.rotation.y=ang*Math.PI/180;S.add(g);G.push(T);if(c.fn)c.fn(T);});
  const c=Q.c;c.fov=f;c.aspect=w/h;c.position.set(0,y+Math.sin(up*Math.PI/180)*dist,Math.cos(up*Math.PI/180)*dist);c.lookAt(0,y,0);c.updateProjectionMatrix();S.updateMatrixWorld(true);r.render(S,c);const u=r.domElement.toDataURL('image/jpeg',.92);S.clear();return u;};
'ok'
