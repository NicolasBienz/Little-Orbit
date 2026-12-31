/* the rules by script (after lot.js): who shares energy with whom, what moves along, what steps aside, what is paid back; "ok" or "FAIL" per line */
(()=>{const out=[],say=(n,ok,x)=>out.push((ok?'ok   ':'FAIL ')+n+(x!==undefined?'  '+x:''));const r0=composer.render;composer.render=()=>{};try{
if(fp)exitFP();const c=new V3(...state.lots.tst.c),e=basisAt(c),at=(x,y)=>c.clone().addScaledVector(e[0],x/R).addScaledVector(e[1],y/R).normalize();
const clean=()=>{state.plines={};state.plv=1;for(const k in state.items)if(!state.items[k].lot&&enUnits(state.items[k].type)!==0)delete state.items[k];for(const l of Object.keys(state.lots))if(l!=='tst'){delete state.lots[l];}rebuild();commit();};
const mk=(t,p,x)=>{const k='i'+Math.random().toString(36).slice(2,8);state.items[k]={type:t,p:p.toArray(),f:e[0].toArray(),...x};return k;},h=LF.get('tst').w*T/2,L=()=>Object.keys(PLINE.all()),done=()=>{rebuild();commit();};
const lay=(s,a,b,c)=>{const p=PLINE.plan({s,a,b,c});if(!p.ok)return p.why||'?';const k=PLINE.put(p.rec);commit();return k;};const have=l=>PLINE.lotNet?PLINE.power(PLINE.lotNet(l)).have:0;
clean();let w=mk('fwind',at(h+14,4));done();say('a maker far off gives a lot nothing',!have('tst'),have('tst'));
state.items[w].p=at(h+2,4).toArray();done();say('one within 3 m gives',have('tst')>0,have('tst'));
state.items[w].p=at(h+14,4).toArray();done();let k=lay('w',{k:'i',key:w},{k:'l',l:'tst'});say('a line carries it',have('tst')>0,k);const n0=JSON.stringify(PLINE.all()[k]);
let m=crHave();changed();state.items[w].p=at(h+14,8).toArray();done();say('the maker moves, the line goes along',L().length===1&&have('tst')>0,'paid '+(m-crHave()));say('its record changed',n0!==JSON.stringify(PLINE.all()[k]));
begin();changed();state.items[w].p=c.clone().negate().toArray();done();say('too far: taken down, paid back',!L().length&&!have('tst'));
undo();say('undo brings both back',L().length===1&&have('tst')>0);
let p;delete state.items[w];done();say('the maker is gone: so is the line',!L().length);
clean();w=mk('fwind',at(h+24,0));done();k=lay('w',{k:'i',key:w},{k:'l',l:'tst'});p=PLINE.all()[k].n;const mid=new V3(...p[p.length>>1]);
state.lots.two={...JSON.parse(JSON.stringify(state.lots.tst)),c:at(h+13,0).toArray(),w:3,h:3,name:'Two'};done();
const R1=PLINE.all()[k];say('a new lot over the poles: they step aside or the line goes',!R1||R1.n.every(q=>![...LF.values()].some(F=>insideLot(F,new V3(q[0],q[1],q[2]),0))),R1?'aside, '+R1.n.length+' poles':'taken down');
clean();w=mk('fwind',at(h+14,4));state.lots.two={...JSON.parse(JSON.stringify(state.lots.tst)),c:at(-h-14,0).toArray(),w:3,h:3,name:'Two'};done();lay('w',{k:'i',key:w},{k:'l',l:'tst'});say('the other lot has no line',!have('two'));k=lay('u',{k:'l',l:'tst'},{k:'l',l:'two'});say('lot to lot',have('two')===have('tst')&&have('two')>0,k);
const w2=mk('fwind',at(h+14,-8));done();k=L()[0];const lp1=lay('c',{k:'i',key:w2},{k:'p',l:k,p:PLINE.all()[k].n[0].slice(0,3)});say('a line to a pole of another line joins them',PLINE.all()[lp1]&&PLINE.power(PLINE.lotNet('tst')).have>enUnits('fwind'),lp1+' '+have('tst'));
PLINE.take(k);commit();say('that line cut: who hung on it is still valid or gone',L().every(x=>PLINE.E.has(x)),L().length+' left');
clean();w=mk('fwind',at(h+14,4));mk('ffridge' in ITEM_BY?'ffridge':'fridge',c,{lot:'tst',i:2,j:2,rot:0});delete state.plv;delete state.plines;done();let t0=performance.now();for(let i=0;i<60;i++)PLINE.tick(.05);const G=PLINE.all();say('an old planet gets its present',Object.values(G).length>0&&Object.values(G).every(r=>r.fr&&r.s==='u'&&!r.pd)&&have('tst')>0,Object.values(G).length+' lines');
k=L()[0];m=crHave();if(k){crTake(-PLINE.take(k));commit();say('it earns nothing',crHave()===m);}for(let i=0;i<60;i++)PLINE.tick(.05);say('and is given once',!L().length,L().length);
}catch(x){out.push('FAIL '+x.stack)}finally{composer.render=r0;}return out.join('\n');})()
