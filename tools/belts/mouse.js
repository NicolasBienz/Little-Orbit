(()=>{const out=[];try{
/* build mode over the test lot */
if(fp)exitFP();const F=LF.get('tst');
window.MOUSE=(x,y,t,o={})=>{const r=canvas.getBoundingClientRect(),e=new PointerEvent(t,{clientX:x,clientY:y,button:0,buttons:t==='pointerup'||t==='pointermove'&&!o.down?0:1,bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',isPrimary:true,...o});(o.el||canvas).dispatchEvent(e);};
window.CLICKAT=(x,y)=>{MOUSE(x,y,'pointermove');STEP(1);MOUSE(x,y,'pointerdown');MOUSE(x,y,'pointerup');(document.elementFromPoint(x,y)||canvas).dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true}));STEP(1);};
/* where a point of the lot is on the screen */
window.SCRX=(a,b,h=0)=>{const p=L_(a,b,h).clone();if(p.length()<R*.5)p.multiplyScalar(R);const q=p.project(camera);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight,q.z];};
out.push('fp '+!!fp+' tool '+tool+' size '+innerWidth+'x'+innerHeight+' dist '+(typeof dist!=='undefined'?dist:'?'));
}catch(e){out.push(e.stack)}return out.join('\n')})()
