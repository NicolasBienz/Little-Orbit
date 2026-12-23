(()=>{const F=()=>LF.get('L1');
/* a bathroom and a bedroom in one: three walls and a doorway side */
LAB.put(0,[1,1],[5,1],'plaster');LAB.put(0,[1,1],[1,4],'plaster');LAB.put(0,[5,1],[5,4],'plaster');LAB.put(0,[1,4],[5,4],'plaster');
for(let i=1;i<5;i++)for(let j=1;j<4;j++)state.floors[fk('L1',i,j,0)]={lot:'L1',l:0,i,j,style:'oak'};
window.PUTI=(type,gi,gj,rot=0,x={})=>{const rec={type,lot:'L1',l:0,rot,...x};const c=snapOrigin(rec,gi,gj,rot,F());rec.gx=c[0];rec.gy=c[1];const[i,j]=tileOf(F(),c);rec.i=i;rec.j=j;const k=itemKeyFor(rec);const fit=lotFits('items',rec,null);state.items[k]=rec;return k+' '+JSON.stringify(fit&&(fit.ok||fit.why));};
window.HK={};
const out=[];for(const[t,a,b,r]of[['bathtub',2.0,1.45,0],['toilet',3.5,1.35,0],['sink',4.55,1.3,0],['bed',2.2,3.2,1],['pod',4.1,3.4,0]]){const q=PUTI(t,a,b,r);out.push(t+':'+q);HK[t]=q.split(' ')[0];}
rebuild();commit();
window.HV=(cam,w,h)=>{const pc=new THREE.PerspectiveCamera(cam.fov||45,w/h,.05,7000);pc.position.copy(cam.p);if(cam.q)pc.quaternion.copy(cam.q);else{pc.up.copy(F().c);pc.lookAt(cam.l);}pc.updateMatrixWorld();scene.updateMatrixWorld(true);renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(w,h,false);const ex=renderer.toneMappingExposure;renderer.toneMappingExposure=1.1;__rr.call(renderer,scene,pc);renderer.toneMappingExposure=ex;const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(renderer.domElement,0,0,w,h);return cv;};
/* run a scene k ('bath_in' is started by hsStart) and film it: n pictures over sec seconds; views: 'film' or [x,y,z, lx,ly,lz] in the thing's own frame */
window.HSTRIP=(type,k,ph,sec,n,views,w=300,h=260,cols=8,pre)=>{const o=objs.items.get(HK[type]);if(!o)return'no '+type;renderer.render=()=>{};if(pre)pre(o);const cv=document.createElement('canvas');const rows=Math.ceil(n/cols)*views.length;cv.width=w*cols;cv.height=h*rows;const x=cv.getContext('2d');let t=0;const dt=1/30;for(let i=0;i<n;i++){const T0=sec[0]+(sec[1]-sec[0])*i/(n-1||1);while(t<T0-1e-6){STEP(1,dt);t+=dt;}
 views.forEach((v,vi)=>{const cam=v==='film'?{p:camera.position,q:camera.quaternion,fov:camera.fov}:{p:o.localToWorld(new V3(v[0],v[1],v[2])),l:o.localToWorld(new V3(v[3],v[4],v[5])),fov:v[6]||40};const c=HV(cam,w,h),r=Math.floor(i/cols)*views.length+vi;x.drawImage(c,(i%cols)*w,r*h);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.font='bold 13px sans-serif';const s=(fp&&fp.hs?fp.hs.k+'_'+fp.hs.ph+' '+fp.hs.t.toFixed(2):'- '+(fp&&fp.sit?'sit':''));x.strokeText(s,(i%cols)*w+5,r*h+15);x.fillText(s,(i%cols)*w+5,r*h+15);});}
 renderer.render=__rr;return cv.toDataURL('image/jpeg',.86);};
return out.join(' | ')})()
