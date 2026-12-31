/* after lot.js, sun.js and lines.js: the line taken away again, build mode from above, HXY(x, y, up) = where a spot (metres from the lot's middle) is on the page */
(()=>{delete state.plines;PLINE.redo();state.credits=4000;if(fp)exitFP();const d=AT_(window.UPX||16,0);cam.f.copy(d);cam.t.copy(basisAt(new V3(...state.lots.tst.c))[1]);cam.t.addScaledVector(cam.f,-cam.t.dot(cam.f)).normalize();cam.dist=window.UPD||30;STEP(12,.05);
window.HXY=(x,y,h=0)=>{const p=AT_(x,y).multiplyScalar(R+h).project(camera),r=cvRect();return[Math.round(r.left+(p.x+1)/2*r.width),Math.round(r.top+(1-p.y)/2*r.height)];};
return JSON.stringify({maker:HXY(10+(window.PLD||16),4,1),lot:HXY(5,2),mid:HXY(16,-4),tool,fp:!!fp});})()
