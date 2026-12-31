/* about 20 messy poles in rows before the player on foot: what the lines add with the middle shape and without */
(()=>{const o=[];try{delete state.plines;PLINE.redo();const c=new V3(...state.lots.tst.c),e=basisAt(c),d=(x,y)=>c.clone().addScaledVector(e[0],x/R).addScaledVector(e[1],y/R).normalize();if(!fp)enterFP(d(10,0),d(14,0));fp.p.copy(d(10,0));let n=0;
for(let r=0;r<8&&n<20;r++){const y=(r%2?1:-1)*(1.6+1.7*(r>>1)),p=PLINE.plan({s:'m',a:{k:'g',p:d(13,y)},b:{k:'g',p:d(31,y)}});if(p.ok){PLINE.put(p.rec);n+=p.rec.n.length;}}
fp.f.copy(d(14,0).sub(fp.p)).addScaledVector(fp.p,-fp.p.dot(d(14,0).sub(fp.p))).normalize();STEP(6,.05);
const i=(composer.renderer||renderer).info,G=PLINE.G,run=()=>{i.autoReset=false;i.reset();composer.render();const r=[i.render.calls,i.render.triangles];i.autoReset=true;return r;},m0={...PLINE.MIDD};
const see=()=>{PLINE.dirty();PLINE.look(.001);const a=run();G.visible=false;const b=run();G.visible=true;return(a[0]-b[0])+' draws, '+(a[1]-b[1])+' triangles';};
o.push('messy poles '+n);for(const k in m0)PLINE.MIDD[k]=1e3;o.push('without middle: '+see());Object.assign(PLINE.MIDD,m0);o.push('with middle:    '+see());}catch(x){o.push(x.stack)}return o.join('\n')})()
