/* a brand-new player from the title to standing on the planet, nothing drawn:  r.sh file tools/lead/newgame.js;  r.sh eval 'NEWGAME(50000)'  (call it again until it says "stands") */
window.__ng=window.__ng||{f:0,log:[],picked:0,play:0};
window.NEWGAME=(ms=45000)=>{const r=renderer.render;renderer.render=()=>{};const t0=performance.now(),S=window.__ng,say=s=>{if(S.log[S.log.length-1]!==s)S.log.push(s);};let slow=[];
  if(!S.err){S.err=[];window.addEventListener('error',e=>S.err.push(String(e.message).slice(0,160)));const c0=console.error;console.error=(...a)=>{S.err.push(a.map(String).join(' ').slice(0,200));c0(...a);};}
  try{if(!S.play){S.play=1;$('tiPlay').click();}
    while(performance.now()-t0<ms){const t=performance.now();STEP(1,.05);const d=performance.now()-t;S.f++;if(d>250)slow.push(S.f+': '+d.toFixed(0));
      const p=$('psPick');if(p&&!p.hidden&&!S.picked&&S.f%20===0){const c=p.querySelector('[data-ps],.psCard,button');if(c){c.click();STEP(1,.05);const ok=[...p.querySelectorAll('button')].find(b=>/confirm|start|ok/i.test(b.textContent)&&!b.disabled);if(ok){ok.click();S.picked=1;say('picked '+(c.dataset.ps||c.textContent.trim().slice(0,20)));}}}
      say((intro?'intro '+Object.keys(intro).filter(k=>intro[k]===true||k==='op'&&intro[k]).join(','):'')+(fp?' fp'+(fp.dive?' dive':'')+(fp.inRocket?' in rocket':'')+(fp.swim?' swim':''):'')+' '+document.body.className);
      if(fp&&!intro&&!fp.dive&&!CIN.on&&S.f>200){S.st=(S.st||0)+1;if(S.st>60){say('stands');break;}}}}
  catch(e){say('THREW '+String(e.stack).slice(0,300));}finally{renderer.render=r;}
  return JSON.stringify({frames:S.f,log:S.log.slice(-14),err:[...new Set(S.err)].filter(e=>!/404/.test(e)).slice(0,6),slow:slow.slice(0,8),credits:state.credits,where:here(),st:profile.styles});};1;
