(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
try{CLR_();BT.h=0;
/* moving a belt with what's joined to it: its menu's Move */
TAKE_('fbelt');CK_(6,7);CK_(12,7);CK_(12,10);KEY_('Enter');setTool('look');STEP(1);{const p=SQS(9,7);CLICKAT(p[0],p[1]);STEP(1);}
say('sel '+JSON.stringify([...document.querySelectorAll('#pop button,.oIc button,#objI button')].map(x=>(x.title||x.getAttribute('aria-label')||x.textContent||'').trim()).slice(0,16)));
const k0=Object.keys(state.items).find(k=>state.items[k].type==='fbelt');say('key '+k0);
startMove(k0);
STEP(1);say('moving '+!!moving+' tool '+tool);
if(moving){MV(9,9);say('hover bad '+(hover&&hover.bad)+' '+(hover&&hover.why||''));CK_(9,9);say('moved: '+BELTS().join(' ; '));say(NODES_());}
/* a hub moved along the belt it cuts */
CLR_();TAKE_('fbelt');CK_(4,8);CK_(16,8);CK_(16,8);TAKE_('fsplit3');CK_(8,8);setTool('look');const ks=Object.keys(state.items).find(k=>state.items[k].type==='fsplit3');
startMove(ks);STEP(1);if(moving){MV(12,8);say('splitter to 12: bad '+(hover&&hover.bad)+' '+(hover&&hover.why||'')+' cut '+JSON.stringify(hover&&hover.cut||null));CK_(12,8);say(BELTS().join(' ; '));say(NODES_());}
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
