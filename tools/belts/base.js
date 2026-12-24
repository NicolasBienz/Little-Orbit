(()=>{const out=[];try{
if(fp)exitFP();for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];rebuild();commit();FAC.dirty=true;
Object.assign(profile.res,{stone:500,wood:500,iron:100,food:100});
cam.f.copy(L_(5,5,0).normalize());cam.dist=17;for(let i=0;i<20;i++)STEP(1,.1);
window.SQS=(x,y,h=0)=>SCRX((x+.5)/3,(y+.5)/3,h+.25);
window.MV=(x,y,h=0)=>{const p=SQS(x,y,h);MOUSE(p[0],p[1],'pointermove');STEP(1);return p;};
window.CK_=(x,y,h=0,o)=>{const p=SQS(x,y,h);const el=document.elementFromPoint(p[0],p[1]);if(el!==canvas)out2.push('  (over '+(el&&(el.id||el.className||el.tagName))+' at '+x+','+y+')');CLICKAT(p[0],p[1]);return p;};
window.out2=[];window.BELTS=()=>Object.entries(state.items).filter(([k,r])=>r.lot==='tst').map(([k,r])=>r.type+' '+(r.path?JSON.stringify(r.path):'')+' @'+[r.gx,r.gy].map(v=>v==null?v:(v*3-.5).toFixed(1))+' r'+(r.rot||0)+(r.eh?' eh'+r.eh:''));
window.HINT=()=>($('hint')?$('hint').textContent:'')+'';
const vis=[];for(const[x,y]of[[5,5],[5,12],[15,5],[15,20],[25,10],[25,25],[10,25]]){const p=SQS(x,y);const el=document.elementFromPoint(p[0],p[1]);vis.push(x+','+y+': '+p[0].toFixed(0)+','+p[1].toFixed(0)+' '+(el===canvas?'ok':(el&&(el.id||el.className||el.tagName))));}
out.push(vis.join(' | '));
}catch(e){out.push(e.stack)}return out.join('\n')})()
