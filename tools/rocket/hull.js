/* pictures of the rocket alone, drawn with its own small renderer (load once: sh tools/items/r.sh file tools/rocket/hull.js):
   RKS([[kind, level, look, view], ...], cols, w, h)   kind junk patched intact big; view [angle, up, distance, height looked at, fov]
   then  sh tools/items/pic.sh 'RKS([["big",10,{},[.5,.1,5.6,1.05]]],1)' out.jpg       window.RKSUN=[x,y,z] = where the light comes from, RKNIGHT=1 = night */
(()=>{let r=null,s,cm,dl,hl;
const mk=()=>{r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.toneMapping=THREE.ACESFilmicToneMapping;s=new THREE.Scene();s.background=new THREE.Color(0x8fa3b0);hl=new THREE.HemisphereLight(0xdfe8ff,0x3a3040,1.3);s.add(hl);dl=new THREE.DirectionalLight(0xffffff,2.3);s.add(dl);cm=new THREE.PerspectiveCamera(30,1,.03,60);};
window.RKR=()=>r;
window.RKS=(L,cols=4,w=300,h=420)=>{if(!r)mk();try{if(typeof rkBakeAll==='function')rkBakeAll();}catch(e){}r.setSize(w,h);const N=window.RKNIGHT;s.background.set(N?0x0b1020:0x8fa3b0);hl.intensity=N?.35:1.3;dl.intensity=N?.45:2.3;dl.color.set(N?0x9ab8ff:0xffffff);dl.position.set(...(window.RKSUN||[3,5,4]));
 const cv=document.createElement('canvas');cv.width=cols*w;cv.height=Math.ceil(L.length/cols)*h;const x=cv.getContext('2d');cm.aspect=w/h;
 L.forEach(([k,lv,look,v],i)=>{const g=k==='junk'?rocketModel('junk'):myRocket(Object.assign({wings:'classic',win:'classic',ant:'classic',fin:'matte',st:[],kl:lv},look||{}),k);g.position.y=.33;s.add(g);
  const[a=.5,u=.1,d=k==='big'?6.6:5.2,y=k==='big'?1.4:1.05,f=30]=v||[];cm.fov=f;cm.updateProjectionMatrix();cm.position.set(Math.sin(a)*Math.cos(u)*d,y+Math.sin(u)*d,Math.cos(a)*Math.cos(u)*d);cm.lookAt(0,y,0);r.render(s,cm);x.drawImage(r.domElement,i%cols*w,Math.floor(i/cols)*h);s.remove(g);
  x.font='13px sans-serif';x.fillStyle='#fff';x.fillText(k+' '+lv,i%cols*w+5,Math.floor(i/cols)*h+15);});return cv.toDataURL('image/jpeg',.9);};
/* every level and what the player can choose, on one sheet */
window.RKALL=()=>RKS([['junk',0],['patched',1],['intact',2],...[3,4,5,6,7,8,9,10].map(n=>['big',n]),['big',10,{},[3.6]],['big',6,{body:'#2b2f3a',paint:'#ffb400',fin:'metal'}],['big',3,{body:'#7fc8ff',paint:'#f2f2f2',fin:'gloss',wings:'swept'}],['intact',2,{body:'#ffffff',paint:'#1f6fe8',wings:'round',win:'triple'}],['big',3,{body:'#ff9ad8',paint:'#8a3dff',wings:'big',ant:'dish',st:[{k:'⭐',a:.9,y:1,s:.3}]}]],8,250,400);
return 'ok';})()
