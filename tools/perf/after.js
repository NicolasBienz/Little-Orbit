/* AF(world): after a landing, plays 10 s on from the moment the O2 view ends: long frames, models asked for, empty things */
(()=>{window.AF=()=>__t.evalT(`(()=>{const RT=()=>new Event('x').timeStamp;const r0=renderer.render;renderer.render=()=>{};const pn=performance.now.bind(performance);let mix=0,A=0;performance.now=()=>pn()+(mix?RT()-A:0);
let held=[],open=[],n=0,m0=null,add=0;const a0=addObj;try{
 for(let i=0;i<900;i++){const was=LND.on;A=RT();mix=1;STEP(1,.05);mix=0;const d=RT()-A;(was?held:open).push(d);if(!LND.on){if(m0===null)m0=modelMiss.n;if(++n>=100)break;}}
}finally{renderer.render=r0;performance.now=pn;}
const empty={};for(const[k,o]of objs.items){let c=0;o.traverse(q=>{if(q.isMesh||q.isPoints||q.isSprite)c++;});if(!c&&state.items[k]){const t=state.items[k].type;empty[t]=(empty[t]||0)+1;}}
const top=L=>L.map((d,i)=>[i,Math.round(d)]).filter(x=>x[1]>40).map(x=>x.join(':')).join(' ');
return here()+' held '+held.length+' frames, slow '+top(held)+' | open '+open.length+' frames avg '+(open.reduce((a,b)=>a+b,0)/open.length).toFixed(1)+' slow '+top(open)+' | asked after '+(modelMiss.n-m0)+' pending '+(window.modelsPending||0)+' empty '+JSON.stringify(empty)+' of '+objs.items.size;})()`);return'ok';})()
