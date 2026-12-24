(()=>{const out=[];for(const c of Object.keys(BROOMS)){let r=[];try{r=beltRooms(c);}catch(e){out.push(c+' THROWS '+e.message);continue;}
  out.push('## '+c+' ('+r.length+' rooms)');for(const q of r)out.push('  '+q.name+': '+q.list.map(e=>e.x.name+(e.x.sty?'('+e.x.sty.styles.length+')':'')).join(', '));}
return out.join('\n');})()
