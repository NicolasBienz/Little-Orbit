/* newplanet.js: what newplanet.py asks of the game itself (runs in the game's own scope): NP.* */
(()=>{const S=window.__SC,D=o=>o&&o.userData||{};
const TOP=()=>[[groups.items,'items'],[groups.walls,'walls'],[groups.floors,'floors'],[groups.lots,'lots'],[avatar,'avatar'],[BOL.g,'Bolon'],[ATL.g,'Atlantis'],[MEC.g,'Mecharis'],[MAG.g,'Lumbra'],[IKW.g,'Inkwell'],[planet,'planet'],[water,'water'],...[...minis.values()].map(m=>[m.g,'copy of '+m.id])];
S.desc=(o,m)=>{const L=[];let q=o,n=0;while(q&&q!==scene&&n++<12){const u=D(q),s=q.name||(typeof u.key==='string'?u.key:'')||u.kind||u.type||'';if(s&&L.length<4)L.push(String(s).slice(0,30));const t=TOP().find(x=>x[0]===q);if(t){L.push('^'+t[1]);break;}if(!q.parent)L.push('^'+(q===vmScene?'hands':q===riScene?'cockpit':q.type+' '+q.name));q=q.parent;}
  const it=state.items[D(o).key];const I=o.geometry?Object.entries(o.geometry.attributes).filter(([k,a])=>{const A=a.isInterleavedBufferAttribute?a.data.array:a.array;return A&&!a.normalized&&!(A instanceof Float32Array);}).map(e=>e[0]):[];return(o.type+' '+(it?it.type+' ':'')+L.join('<')+(I.length?' whole:'+I:'')+' | '+m.type+(m.name?':'+m.name:'')+(m.color?' #'+m.color.getHexString():'')+' s'+m.side+(m.transparent?' transparent':'')).slice(0,240);};
{const f=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,s,g,m,o,gr){S.o=o;S.m=m;try{return f.call(this,c,s,g,m,o,gr);}finally{S.o=null;}};}
S.phase=()=>flight?(flight.debris?'debris ':flight.boom&&!flight.boom.go?'boom ':'fly ')+flight.t.toFixed(2):LND.on?'held:'+LND.ph:rkInside?(ENG.cine?'start '+ENG.cine.t.toFixed(1):'inside'):fp&&fp.dive?'climb':fp?'walk':'title';
const q=f=>{try{return f();}catch(e){return'EXC '+e.stack;}};
window.NP={
 /* the title is up and all it prepares is done */
 title:()=>!!(window.__t&&!$('title').hidden&&!window.modelsPending&&(TRD.ready||!intro)&&!TRD.it),
 /* Play, without the opening film or the landing */
 play:()=>q(()=>{homeFill();endIntro({quiet:1});$('title').hidden=true;document.body.classList.remove('title');SET.vol=70;return here()+' '+state.name+' fp '+!!fp+' credits '+state.credits;}),
 /* a rocket that flies, and every planet open but none seen */
 able:(lv=MAXLEVEL)=>q(()=>{profile.level=Math.max(profile.level||0,lv);profile.story=STORY_WORLDS.map(w=>w.id);profile.mazeSplit=1;profile.mazeFree=1;saveProfile();const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w&&!w[1].land){const p=new V3(...w[1].p),s=nearestShore(p,1.6)||p;w[1].p=s.toArray();const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s));if(f.lengthSq()>1e-6)w[1].f=f.normalize().toArray();w[1].land=1;delete w[1].float;removeObj('items',w[0]);addObj('items',w[0],w[1]);}try{rkRefit();}catch(e){}return'level '+profile.level+' visited '+Object.keys(profile.visited||{});}),
 inside:()=>q(()=>{if(!rkInside)enterRocketNow();RI.seat='pilot';return!!rkInside;}),
 go:d=>q(()=>{if(d==='nhome'&&!WORLDS.nhome)createNewHome({name:'New Home',size:50,water:20});CLAS.go=d;const r=launchTo(d);return d+' '+r+' '+JSON.stringify(worldRow(d))+' been '+been(d);}),
 now:()=>q(()=>JSON.stringify({w:here(),fly:!!flight,held:LND.on?LND.ph:'',in:!!rkInside,dive:!!(fp&&fp.dive),cine:!!ENG.cine,cin:!!CIN.on,dlg:!!dlg,t:performance.now(),prog:renderer.info.programs.length,left:gpuLeft(),miss:modelMiss.n,pend:window.modelsPending||0,mouse:mousePanel()?1:0,boom:!!(flight&&flight.boom&&flight.boom.canGo&&!flight.boom.go)})),
 out:()=>q(()=>{try{if(CIN.on)cinSkip();}catch(e){}exitRocket();return!!rkInside;}),
 look:(dx,dy)=>q(()=>{if(fp&&!rkInside)fpLook(dx,dy);return 1;}),
 keep:()=>q(()=>{if(typeof svqFlush==='function')svqFlush();try{if(state.visit)save();else flush();}catch(e){}saveProfile();if(typeof svqFlush==='function')svqFlush();const O={};for(const k of(window.orbitSaves?orbitSaves.keys():Object.keys(localStorage)))O[k]=window.orbitSaves?orbitSaves.get(k):localStorage.getItem(k);return JSON.stringify(O);}),
 info:()=>q(()=>JSON.stringify({gfx:GFX.q,sh:renderer.shadowMap.enabled,mem:renderer.info.memory,prog:renderer.info.programs.length,scene:(()=>{let n=0;scene.traverse(()=>n++);return n;})(),first:!!(profile.visited||{})[here()],par:!!renderer.extensions.has('KHR_parallel_shader_compile')}))};
if(typeof SMO==='object'){SMO.dbg=1;smoHook();renderer.debug.checkShaderErrors=false;}/* as for players */return'NP';})()
