(()=>{LAB.noon();gfxSet('medium');LAB.stand(2.5,2.5,2.5,1.2);RUNQ(1.2);STEP(2);const A=[];const shot=(gi,gj,ti,tj,p,lab)=>{LAB.stand(gi,gj,ti,tj);fp.pitch=p;RUNQ(.5);STEP(1);const c=HV0(420,300);const x=c.getContext('2d');x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.font='bold 14px sans-serif';x.strokeText(lab,6,16);x.fillText(lab,6,16);A.push(c);};
/* the real picture: through the composer */
window.HV0=(w,h)=>{camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(1);renderer.setSize(w,h,false);composer.setPixelRatio(1);composer.setSize(w,h);renderer.toneMappingExposure=LIT.exp;composer.render();const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(renderer.domElement,0,0,w,h);return cv;};
const lamps=v=>{for(const k of[HK.l1,HK.l2,HK.l3])if(state.items[k])state.items[k].sw=v;ROOM.lampT=0;RUNQ(1);};
lamps(0);shot(2.6,3.4,2.2,1.5,-.1,'closed, no lamp');shot(5.6,3.5,6,1.2,-.1,'two windows, no lamp');shot(6.5,5.5,2,4.8,-.1,'one window far away');shot(4.5,.3,5.5,1.5,-.05,'outside');window.NLOG=[LIT.exp,LIT.expT,LIT.avg];
lamps(1);shot(2.6,3.4,2.2,1.5,-.1,'closed, its lamp on');shot(5.6,3.5,6,1.2,-.1,'two windows, lamp on');shot(6.5,5.5,2,4.8,-.1,'one window + ceiling light');shot(4.5,.3,5.5,1.5,-.05,'outside, lamps on');
for(const k of[HK.l1,HK.l2,HK.l3])delete state.items[k].sw;ROOM.lampT=0;
const cv=document.createElement('canvas');cv.width=1680;cv.height=600;const x=cv.getContext('2d');A.forEach((c,i)=>x.drawImage(c,(i%4)*420,Math.floor(i/4)*300));return cv.toDataURL('image/jpeg',.9);})()
