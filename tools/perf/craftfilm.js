/* craftfilm.js: the two halves of craftfilm.py's work inside the browser. Before the page's own scripts: what slowcard.js doesn't count (new WebGL contexts, reading a 2D canvas back, writing one as a file, when the film's canvas is drawn).
   Afterwards, in the game's own scope: CF.* (what the player has, what is open, what the film shows). The same file does both: it looks whether the game is there yet */
if(!window.__t)(()=>{'use strict';
const now=performance.now.bind(performance),O=Object.assign({ctx:0},window.CRAFTFILM||{}),X=window.__CX={O,GL:[],CV:[],DR:[],EV:[],on:1},
 by=()=>(new Error().stack||'').split('\n').slice(3).map(x=>(x.match(/at (?:async )?(?:Object\.|new )?([\w.$<>\[\] ]+?)(?: \(| \[as|$)/)||[])[1]||(x.match(/:(\d+:\d+)\)?$/)||[])[1]||'?').slice(0,14).join('<');
/* a new WebGL context: on Windows the browser waits for the card's process, O.ctx ms with all three.js asks of it at once */
{const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const g=this.__k===undefined&&/webgl/.test(k),t=now();if(this.__k===undefined)this.__k=k;const r=f.call(this,k,o);if(g){while(now()-t<O.ctx);X.GL.push({t,ms:now()-t,id:this.id||this.className||'',by:by()});}return r;};}
for(const[P,L]of[[CanvasRenderingContext2D.prototype,['getImageData','putImageData','createImageData']],[HTMLCanvasElement.prototype,['toDataURL','toBlob']]])for(const n of L){const f=P[n];P[n]=function(...a){const t=now();try{return f.apply(this,a);}finally{const c=this.canvas||this;X.CV.push({t,ms:now()-t,n,w:c.width,h:c.height,by:by()});}};}
/* the film's canvas: drawn by its own context, or pasted into it */
const mark=c=>{if(c&&c.id==='craftCv'){const L=X.DR,t=now();if(!L.length||t-L[L.length-1]>4)L.push(t);}};
for(const n of['drawElements','drawArrays']){const f=WebGL2RenderingContext.prototype[n];WebGL2RenderingContext.prototype[n]=function(...a){const r=f.apply(this,a);mark(this.canvas);return r;};}
{const f=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...a){const r=f.apply(this,a);mark(this.canvas);return r;};}
for(const n of['click','keydown'])addEventListener(n,e=>{X.EV.push({n,t:now(),at:e.timeStamp,k:e.code||'',id:e.target&&(e.target.id||e.target.dataset&&e.target.dataset.c)||''});},true);
})();
else(()=>{const S=window.__SC,D=o=>o&&o.userData||{},q=f=>{try{return f();}catch(e){return'EXC '+e.stack;}},vis=k=>!$(k).hidden;
/* slowcard.js takes the first canvas for the game's own, but a small one is made before it (02): named, and given what's drawn, the right way round */
{const m=renderer.getContext(),n=S.ctx.get(m),L=[...S.ctx].filter(x=>x[0]!==m);S.ctx.clear();S.ctx.set(m,n);for(const[k,v]of L)S.ctx.set(k,v);}
S.desc=(o,m)=>{const L=[];let p=o,n=0;while(p&&p!==scene&&n++<9){const u=D(p),s=p.name||(typeof u.key==='string'?u.key:'')||u.kind||u.type||'';if(s&&L.length<4)L.push(String(s).slice(0,24));if(!p.parent)L.push('^'+(p===vmScene?'hands':p.type+' '+p.name));p=p.parent;}const g=o.geometry||{};return(o.type+' '+L.join('<')+' ('+Object.keys(g.attributes||{}).map(k=>k.slice(0,3)).join(' ')+(g.morphAttributes&&g.morphAttributes.position?' MORPH':'')+(o.isInstancedMesh?' INST':'')+(o.isSkinnedMesh?' SKIN':'')+') | '+m.type+(m.name?':'+m.name:'')+' s'+m.side+(m.isShaderMaterial?' '+m.fragmentShader.replace(/\s+/g,' ').slice(0,90):'')).slice(0,260);};
/* a cooking film is played in the world itself: each of its pictures counts too */let ck=-1;
{const f=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,s,g,m,o,gr){const n=renderer.info.render.frame;if(n!==ck&&KCK&&s===scene){ck=n;const L=__CX.DR,t=performance.now();if(!L.length||t-L[L.length-1]>4)L.push(t);}S.o=o;S.m=m;try{return f.call(this,c,s,g,m,o,gr);}finally{S.o=null;}};}
let ph='title';S.phase=()=>ph;
window.CF={ph:p=>{ph=p;return p;},
 title:()=>!!(window.__t&&vis('title')&&!window.modelsPending&&(TRD.ready||!intro)&&!TRD.it),
 play:()=>q(()=>{homeFill();endIntro({quiet:1});$('title').hidden=true;document.body.classList.remove('title');SET.vol=70;ph='walk';return here()+' '+state.name+' level '+profile.level+' dev '+DEV_BUILD+' creative '+CREATIVE;}),
 give:n=>q(()=>{for(const k in n)profile.res[k]=(profile.res[k]||0)+n[k];saveProfile();renderInv();return JSON.stringify(n);}),
 skill:id=>q(()=>{const c=RECIPES.find(x=>x.id===id);if(c&&c.skill&&craftLocked(c)){(profile.skills=profile.skills||{})[c.skill]=1;}return !!c&&!craftLocked(c);}),
 need:id=>{const c=RECIPES.find(x=>x.id===id);return c?JSON.parse(JSON.stringify(c.need)):null;},
 films:()=>RECIPES.filter(c=>!(c.id==='rope'||c.store||c.quick||c.id==='hoverboard')).map(c=>c.id+(craftLocked(c)?'(locked)':'')+(WKB[c.id]?'(bench)':'')),
 now:()=>q(()=>({t:performance.now(),film:vis('craft')||!!(fp&&fp.hs&&fp.hs.k==='cook'),txt:$('craftT').textContent,inv:vis('inv'),k:IVP.k,held:heldItem(),hs:!!(fp&&fp.hs),have:Object.fromEntries(['axe','pickaxe','hammer','spear','hoe','drill','arstone'].concat(CF.w?[CF.w]:[]).map(k=>[k,profile.res[k]||0])),left:gpuLeft(),tkq:TGL.q?TGL.q.length:0,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,prog:renderer.info.programs.length,ready:typeof CFR==='object'?CFR.info():null,mem:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,gl:__CX.GL.length})),
 /* a kitchen beside him, as in tools/worlds/check/dishes.js: worktop, oven, microwave and what makes their electricity */
 kitchen:()=>q(()=>{if(state.items.kt0)return 'there';const d=fp.p.clone(),[a,b]=basisAt(d),put=(k,t,x,z)=>{const p=d.clone().addScaledVector(a,x/R).addScaledVector(b,z/R).normalize(),r={type:t,p:p.toArray(),f:b.clone().negate().addScaledVector(p,b.dot(p)).normalize().toArray()};state.items[k]=r;addObj('items',k,r);};Object.keys(KC_ST).forEach((t,i)=>put('kt'+i,KC_ST[t].ty[0],(i-1)*1.4,1.7));put('kt8','fcoalgen',-4,-5);put('kt9','fcoalgen',4,-5);return Object.keys(KC_ST).map(t=>t+':'+(kcNear(t)?'near':'far')).join();}),
 /* once round, a picture each 10°: what the test has put down has been seen, as it has for whoever put it there himself */
 turn:()=>q(()=>{let n=0;const s=()=>{if(++n>36||!fp)return;fp.f.applyAxisAngle(fp.p,Math.PI/18).normalize();requestAnimationFrame(s);};s();return 1;}),
 view:v=>q(()=>{for(let i=0;i<3&&SET.view!==v;i++)togglePerson();return SET.view;}),
 look:dx=>q(()=>{if(fp)fpLook(dx,0);return 1;}),hold:i=>q(()=>{hotSelect(i);return heldItem();})};
return'CF';})()
