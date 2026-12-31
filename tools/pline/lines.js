/* after tools/items/lot.js: a second lot, a windmill and a generator in the open, and one line of the style window.PLS ('m' if not set) between them */
(()=>{const out=[];try{const s=window.PLS||'m',c=new V3(...state.lots.tst.c),e=basisAt(c);const at=(x,y)=>c.clone().addScaledVector(e[0],x/R).addScaledVector(e[1],y/R).normalize();window.AT_=at;
delete state.plines;for(const k in state.items)if(!state.items[k].lot&&/^fwind|^fcoal|^fsolar/.test(state.items[k].type))delete state.items[k];
state.plv=1;const w=Object.keys(ITEM_BY).filter(k=>enUnits(k)>0);out.push(w.join(' '));
const mk=(t,p)=>{const k='i'+Math.random().toString(36).slice(2,8);state.items[k]={type:t,p:p.toArray(),f:e[0].toArray()};return k;};const F=LF.get('tst'),half=F.w*T/2;
const W=window.WK=mk(w.find(k=>/wind/.test(k))||w[0],at(half+(window.PLD||16),4));rebuild();commit();
const t0=performance.now(),p=PLINE.plan({s,a:{k:'i',key:W},b:{k:'l',l:'tst'}});out.push('plan '+(performance.now()-t0).toFixed(1)+' ms '+JSON.stringify([p.ok,p.why,p.len,p.cost,p.rec&&p.rec.n.length]));
if(p.rec){const k=window.PK=PLINE.put(p.rec);commit();out.push(k+' '+JSON.stringify(state.plines[k]));}
out.push(JSON.stringify([...PLINE.nets().N.values()].map(n=>({l:n.lots,li:n.lines,k:n.K.length,h:PLINE.power(n).have}))));}catch(x){out.push(x.stack)}return out.join('\n')})()
