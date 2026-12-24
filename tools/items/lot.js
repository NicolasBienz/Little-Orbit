(()=>{const out=[];try{endIntro();$('title').hidden=true;
profile.homeBoom=1;if(!profile.newHome||(profile.newHome.size||0)<50){STORE.set(HKEY,null);createNewHome({name:'New Home',size:64,water:0});}registerNewHome();profile.visited=profile.visited&&typeof profile.visited==='object'?profile.visited:{};
if(here()!=='nhome'||R<20){try{if(fp)exitFP();}catch(e){}const st=WORLDS.nhome.load();st.visit='nhome';enterWorld(st,active);}
const c=new V3(.2,.9,.3).normalize(),e=basisAt(c)[0];
for(const k in state.items)if(state.items[k].p&&new V3(...state.items[k].p).normalize().angleTo(c)*R<22&&state.items[k].type!=='wreck')delete state.items[k];
for(const k of Object.keys(state.lots))delete state.lots[k];for(const k in state.items)if(state.items[k].lot)delete state.items[k];state.walls={};state.floors={};state.doors={};
state.lots.tst={c:c.toArray(),ex:e.toArray(),w:10,h:10};state.water={lakes:[],rivers:[],v:6};rebuild();commit();
const F=LF.get('tst');if(!fp){const d=lp(F,5,11,0);enterFP(d,null);}
out.push('here '+here()+' F.s '+F.s+' R '+R+' lot '+F.w+'x'+F.h+' T '+T+' wall '+WALL_H);
window.L_=(a,b,y=0)=>lp(LF.get('tst'),a,b,y);window.NN=0;
/* put a thing down as the game would */
window.PUT=(type,gi,gj,rot=0,o={})=>{const r={type,lot:'tst',l:0,i:Math.floor(gi),j:Math.floor(gj),gx:gi,gy:gj,rot,...o};if(r.path&&!r.bid)r.bid='b'+(++NN);const k=itemKeyFor(r);state.items[k]=r;return k;};
window.DONE=()=>{rebuild();commit();try{facIndex();}catch(e){return e.stack}return FAC.nodes.size+' nodes';};
}catch(e){out.push(e.stack)}return out.join('\n')})()
