/* ---------- the crafting films, made ready beforehand ----------
   On the click on Craft everything used to happen at once: a drawing canvas of its own, the tool cut in its three pieces, the tools' big shader built while the page stood still; then the rope's shader in the
   middle of the film, and right after it all the same again for the pictures of the looks, the tool in your hands and the ink line round it. Every shader that nobody asked for in time stops the game for
   a moment (on Windows 50 to 300 ms). Now each of these is a small job, done a bit at a time:
     menu        what turns in the crafting panel (12z5)
     film        the Diary's small canvas (12t: the films play on it, 12's craftPaste puts the picture in its box) and the shaders of tool, rope and ink there
     hand        the tools and gloves in your hands (if the title was too short for it), what the ink line round them needs (toolOutlinePass, 12c); Little himself, his fists and the tool in them
     water       not for a film, but it fell into the middle of one: the drops, the wet spot and the splash of the first fish that jumps near you, or of your own jump into a lake (12y, 12z6)
     tool:<id>   one tool's three pieces and the look you wear, sent to that canvas by drawing them once, unseen · suit:<id> the same for a suit (12s4)
     cook:<id>   a dish's film, played in the world itself (12v8): its models, every shape of its script one by one, then the table is laid once, unseen, for its shaders. While its recipe is open beside the station it's made on
   The first three behind the title once Play is ready, or when you stand still (cfrTick, after invWarmTick); a tool as soon as you have what it takes, or its recipe is open in the panel.
   cfrStart(kind,go) (playCraft, 12): the film begins at once if its jobs are done. If not, they're done now, a bit a frame, while the game goes on, and it begins after that (after CFR.max seconds whatever happens).
   A new film: add a job here that draws once what it shows, and name it in `needs`. Nothing in the film itself may make a canvas, a shader or a big shape. Measure with tools/perf/craftfilm.py.
   cfrShader(R,o,cam,sc[,rt,flat]) asks for the shaders of what's under o as renderer R will draw it with cam in the scene sc (its lamps) on rt, and gives the new ones; cfrBuilt(R): has the driver finished all of R's. CFR.info(): what's done, for tests */
var CFR={max:8,done:new Set(),its:{},t:0,still:0,look:0,due:[],info(){return{done:[...this.done],open:Object.keys(this.its)};}};
/* flat: true colours, not the world's exposure (as the crafting panel draws) */
function cfrShader(R,o,cam,sc,rt=null,flat){const t=R.getRenderTarget(),m=R.toneMapping,had=new Set(R.info.programs);R.setRenderTarget(rt);if(flat)R.toneMapping=THREE.NoToneMapping;
  try{R.compile(o,cam,sc);}finally{R.setRenderTarget(t);R.toneMapping=m;}return R.info.programs.filter(p=>!had.has(p));}
const cfrBuilt=R=>invwReady(R);
{
const TOOLS=['axe','pickaxe','hammer','hoe','spear'],isFilm=k=>TOOLS.includes(k)||!!ARMORS[k];
/* a stand-in: o in the material m */
const as=(o,m)=>({traverse:f=>f(gpuAs(o,{material:{value:m}})),traverseVisible(){}});
/* wait for the driver, then look at each new shader once: that asks for all its numbers */
function*settle(R,L){while(!cfrBuilt(R))yield 1;for(const p of L){try{p.getUniforms();p.getAttributes();}catch(e){}yield;}}
/* drawn once on the Diary's canvas, unseen */
const show=o=>{const D=diaryRen(),c=D.cam;diarySize();c.position.set(0,.36,1.4);c.near=.02;c.far=20;c.updateProjectionMatrix();c.lookAt(0,.36,0);D.sc.add(o);try{D.r.render(D.sc,c);}finally{D.sc.remove(o);}};
const J={
  *menu(){const P=[];ivpScene();yield;for(const k of['axe','rope']){const o=lhMake(k);yield;if(o){P.push(...cfrShader(renderer,o,IVP.cam,IVP.sc,null,true));yield;}}yield*settle(renderer,P);},
  *film(){const P=[],D=diaryRen();yield;const g=new THREE.BufferGeometry();for(const m of[tkMat(0),tkRopeM(),tkInkW(.7)]){P.push(...cfrShader(D.r,new THREE.Mesh(g,m),D.cam,D.sc));yield;}yield*settle(D.r,P);},
  *hand(){const P=[],rt=composer.renderTarget1,S=new Set(),L=[];for(const g of vmCam.children)g.traverse(o=>{if(!o.isMesh||o.userData.ink)return;let h=0;for(let a=o;a;a=a.parent)if(a.userData.fpHand)h=1;const m=h?o.material.side===THREE.BackSide?null:o.userData.maskH||TO.mH:o.userData.maskM||TO.mA,k=m&&m.type+m.customProgramCacheKey()+m.side+(m.vertexShader||'').length;if(m&&!S.has(k)){S.add(k);L.push([o,m]);}});
    for(const[o,m]of L){P.push(...cfrShader(renderer,as(o,m),vmCam,vmScene,rt));yield;}P.push(...cfrShader(renderer,TO.scene,TO.cam,TO.scene));yield;gpuAsk(vmCam,false,true);yield;const T=TOON.av;if(T){lhFists(T);/* three.js turns the side round before it draws a shadow; the title asked for it as it was, and gpuAsk asks only once */T.root.traverse(o=>{const d=o.customDepthMaterial,m=o.material;if(!d||Array.isArray(m))return;const s=m.shadowSide??[1,0,2][m.side];if(d.side!==s){d.side=s;GQ.sm.delete(d);}});gpuAsk(snwOff(T.root));}gpuAsk(snwOff(lhMake('axe')));yield*settle(renderer,P);},
  *water(){if(!SPL.sets[0])SPL.sets[0]=splSet();yield;if(!SPL.D)SPL.D=splDrops();yield;gpuAsk([SPL.sets[0].g,SPL.D.m,new THREE.Mesh(WATER_GEO,WATER_MAT)]);yield;
    /* every wet spot has a material of its own and throws it away; this one stays, and with it the shader */gpuAsk(CFR.wet=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),new THREE.MeshBasicMaterial({map:splatTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4})));},
  *tool(t){const a=axeClone(true,tkCraft(t));yield;show(a);yield;const id=tkLook(t);if(id!==TGL.T[t][0].id){const o=tkModel(t,id,.7);yield;show(o);}},
  *suit(k){const S=suitStage(k);if(!S)return;const{r}=diaryRen(),E=new THREE.Scene(),cut=p=>{r.clippingPlanes=p;r.render(E,S.cm);}/* the shaders asked for are for as many cuts as in the last picture */;S.sc.add(new THREE.Mesh(S.bitG,S.mat));yield;
    diarySize();const P=cfrShader(r,S.sc,S.cm,S.sc);yield;S.dummy.visible=false;try{cut([S.pl]);for(const o of S.suit)P.push(...cfrShader(r,o,S.cm,S.sc));}finally{cut([]);}yield;yield*settle(r,P);
    S.pl.constant=S.ink.uniforms.uCut.value=S.H/2;S.dummy.visible=true;r.render(S.sc,S.cm);yield;S.dummy.visible=false;try{r.clippingPlanes=[S.pl];r.render(S.sc,S.cm);}finally{cut([]);S.bitG.dispose();}},
  *cook(id){const N=kcNear(KC_OF[id]),F=[id.slice(2),'bits','bits2'],t=performance.now();if(!N)return;while(F.filter(f=>!foodGet(f)).length){if(performance.now()-t>12e3)return;yield 1;}
    const lay=()=>{const K=new Cook(id,kcFr(id),N.o,N.rec);scene.remove(K.G);DISH_ACT[id](K);K.hat0=KT.hat(K);kcStool(K);return K;},Q=new Map(),s0=supMesh;
    /* first only which shapes it asks for */supMesh=(g,n,b)=>{if(!SUPG[n])Q.set(n,b);const w=new THREE.Group();g.add(w);return w;};try{lay();}finally{supMesh=s0;}yield;for(const[n,b]of Q){if(!SUPG[n])supMesh(new THREE.Group(),n,b);yield;}
    const K=lay(),B=K.bits,p=new V3();yield;B.puff(p);B.puff(p,{steam:1});B.splat(p,0xffffff);B.star(p,new V3());/* solid things cast a shadow (13e's sweep would see to it) */K.G.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!o.userData.noShadow&&!m.isShaderMaterial&&!m.transparent&&m.side!==THREE.BackSide)o.castShadow=true;});
    gpuAsk(K.G);/* the hat on his head, and the dish in his hand afterwards */gpuAsk([K.hat0,lhMake(id)].filter(Boolean).map(snwOff));const t1=performance.now();do yield 1;while(gpuLeft()&&performance.now()-t1<5e3);/* its shapes go, but not its materials: each keeps its shader */B.m.geometry.dispose();for(const o of K.own)if(!o.isMaterial)o.dispose();}
};
const needs=k=>KC_OF[k]?['cook:'+k]:['film',TOOLS.includes(k)?'tool:'+k+':'+tkLook(k):'suit:'+k];
/* a bit of the first of these jobs that isn't done, ms milliseconds of it at most. True: all are done */
const run=(L,ms)=>{const t0=performance.now();for(const n of L)for(;!CFR.done.has(n);){const[j,a]=n.split(':'),it=CFR.its[n]||(CFR.its[n]=J[j](a));let r;try{r=it.next();}catch(e){console.warn('crafting film',n,e);r={done:true};}
      if(r.done){CFR.done.add(n);delete CFR.its[n];}else if(r.value||performance.now()-t0>=ms)return false;}return true;};
window.cfrRun=run;
const mine=k=>(profile.res[k]||0)>0;
/* the films that may come next: what you can make now and don't have */
const due=()=>{const L=[];for(const c of RECIPES)if(TOOLS.includes(c.id)&&!mine(c.id)&&!craftLocked(c)&&have(c.need))L.push(...needs(c.id));return L;};
const quiet=dt=>{if(intro)return!!(intro.menu&&TRD.ready&&!gpuLeft()&&INVW.i>=INVW_STEPS.length);const s=fp&&!LND.on&&!flight&&!fp.dive&&!keys.size&&!AXE.chop&&!PICK.mine&&(fp.swim||Math.abs(fp.vy||0)<.01);CFR.still=s?CFR.still+dt:0;return CFR.still>.6;};
const playing=()=>!$('craft').hidden;
window.cfrTick=dt=>{if(playing()){MINI_GAP=2;/* no new picture of another world (14) */return;}if(window.modelsPending||INVH.seq)return;
  if(!$('inv').hidden){const k=IVP.k,c=k&&(isFilm(k)||KC_OF[k]&&DISH_ACT[k]&&kcNear(KC_OF[k]))&&RECIPES.find(x=>x.id===k);run([...(c&&!craftLocked(c)?needs(k):[]),'menu','film','hand'],3);return;}
  if(!quiet(dt))return;CFR.t+=dt;if(CFR.t<.06)return;CFR.t=0;if((CFR.look-=.06)<=0){CFR.look=1;CFR.due=profile?due():[];}
  run(['menu','hand',...(profile&&TOOLS.every(mine)?[]:['film']),...CFR.due,...(state&&state.water?['water']:[])],0);};
{const w0=invWarmTick;invWarmTick=function(dt){w0(dt);safe(cfrTick,dt);};}
/* while a film plays nothing is built for the sky either (13d, 13pa): one thing on another world can take a tenth of a second. It goes on where it was */
{const o0=orbTick;orbTick=function(){if(!playing())o0();};
 const r0=readyTick,idle={next:()=>({done:false,value:1})};readyTick=function(){const it=TRD.it;if(!it||intro||!playing())return r0();TRD.it=idle;try{r0();}finally{if(TRD.it===idle)TRD.it=it;}};}
window.cfrStart=(kind,go)=>{const t0=performance.now(),L=needs(kind),step=()=>{let ok=true;try{ok=run(L,6);}catch(e){console.warn('crafting film',e);}if(ok||performance.now()-t0>CFR.max*1000)return go();
    /* it waits with its first words on the empty table */const m=ARMORS[kind]?kind==='arstone'?'Lashing it together…':'Hammering it into shape…':'Laying out the haft…';if($('craftT').textContent!==m)$('craftT').textContent=m;requestAnimationFrame(step);};step();};
/* a dish the same way; until it's ready the panel stays open */
{let on=0;const c0=kcCook;kcCook=function(id){const c=RECIPES.find(r=>r.id===id),n='cook:'+id;if(on)return true;if(CFR.done.has(n)||!c||!fp||fp.hs||KCK||!DISH_ACT[id]||!TOON.tpl||kcWhy(id)||craftLocked(c)||!have(c.need))return c0(id);
  const t0=performance.now(),open=!$('inv').hidden,step=()=>{let ok=true;try{ok=run([n],8);}catch(e){console.warn('cooking film',e);}if(ok||performance.now()-t0>CFR.max*1000){on=0;/* closed meanwhile: never mind */if(!open||!$('inv').hidden)c0(id);return;}requestAnimationFrame(step);};on=1;step();return true;};}
}
