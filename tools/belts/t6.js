(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
try{CLR_();BT.h=0;
/* 2-way splitter in a belt: goes on being fed; its menu; deleted: the belt heals */
TAKE_('fbelt');CK_(4,8);CK_(16,8);CK_(16,8);TAKE_('fsplit2');CK_(10,8);say('cut: '+NODES_()+' wy '+Object.values(state.items).find(r=>r.type==='fsplit2')?.wy);setTool('look');STEP(1);
{const p=SQS(10,8,.15);CLICKAT(p[0],p[1]);STEP(1);const b=[...document.querySelectorAll('#popB [data-b]')];say('menu: '+b.map(x=>x.textContent+(x.className==='on'?'*':'')).join(', '));if(b[2]){b[2].click();STEP(1);say('ahead + right → '+NODES_()+' wy '+Object.values(state.items).find(r=>r.type==='fsplit2')?.wy);}try{closePop();}catch(e){}}
setTool('delete');STEP(1);CK_(10,8,.15);say('splitter deleted: '+BELTS().join(' ; '));say(NODES_());
undo();STEP(1);say('undo: '+BELTS().length+' things');CK_(6,8);say('a piece of belt deleted: '+BELTS().join(' ; '));say(NODES_());
/* moving a belt: click it, Move */
CLR_();TAKE_('fbelt');CK_(6,7);CK_(12,7);CK_(12,10);KEY_('Enter');setTool('look');STEP(1);{const p=SQS(9,7);CLICKAT(p[0],p[1]);STEP(1);}
say('belt menu: '+[...document.querySelectorAll('#popB button')].map(x=>x.textContent).join(', ')+' | icons '+[...document.querySelectorAll('.objIc,.oic,[data-oi]')].map(x=>x.title||x.getAttribute('aria-label')).join(','));
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
