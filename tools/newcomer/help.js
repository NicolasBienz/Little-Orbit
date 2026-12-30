(()=>{window.NEAR=(re,n=5)=>Object.entries(state.items).filter(([k,x])=>re.test(x.type)&&!x.lot&&(!ITEM_BY[x.type]?.grow||growP(x,ITEM_BY[x.type].grow)>=1)).map(([k,x])=>({k,t:x.type,d:+(fp.p.angleTo(objs.items.get(k)?.position||new V3(...(x.p||[0,1,0])))*R).toFixed(1)})).sort((a,b)=>a.d-b.d).slice(0,n);
window.POS=k=>objs.items.get(k).position.clone();
window.LOOK=(p,up=0)=>{const q=p.clone().add(p.clone().normalize().multiplyScalar(up));LOOKAT(q);STEP(1,.05);const h=ripeAt&&ripeAt(5);return JSON.stringify({aim:h&&h.rec&&h.rec.type,tip:$('bpTip')&&!$('bpTip').hidden&&$('bpTip').textContent});};
window.GONEAR=(re,stop=1.6,up=.2,i=0)=>{const a=NEAR(re)[i];if(!a)return'none '+re;const p=POS(a.k),g=GO(p.clone().normalize(),stop);return JSON.stringify([a,g])+LOOK(p,up);};return 'help';})()
