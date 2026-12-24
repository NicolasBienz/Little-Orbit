/* FUZZ_(seed, rounds): a factory with everything in it, and at random: run it, take a piece away, turn it, change its speed or its bends, put a splitter in, take it out, undo, redo, change a recipe, reload the save, empty a container.
   After every step the ledger has to be the same as before. Gives the first steps that broke it, or "clean" */
window.FBUILD_=()=>{CLR_();Object.assign(profile.res,{stone:4000,wood:4000,iron:4000,food:4000,planks:0,bricks:0,bolts:0,glass:0,metal:0,plastic:0,chips:0,toys:0,chairs:0,lamps:0,motors:0,robots:0});
  const S=n=>(n+.5)/3,put=(t,x,y,r=0,o)=>PUT(t,S(x),S(y),r,o),run=(t,m,...p)=>{const[x,y]=p[0];return put(t,x,y,0,{path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});};
  /* a: iron -> fab metal, wood -> fab planks..., both into a combiner -> chairs */
  put('floader',3,2,0,{res:'wood'});run('fbelt2','r',[3,3],[3,5]);put('ffab',3,7,0,{recipe:'planks'});run('fbelt','r',[3,9],[3,14],[5,14]);
  put('floader',13,2,0,{res:'stone'});run('fbelt','r',[13,3],[13,5]);put('ffab',13,7,0,{recipe:'bolts'});run('fbelt3','r',[13,9],[13,14],[9,14]);put('fcomb',7,14,0,{recipe:'chairs'});run('fbelt','r',[7,16],[7,19]);put('fmeter',7,20);run('fbelt','r',[7,21],[7,22]);put('fsell',7,23);
  /* b: iron over a splitter, one way into a container, one way up and dropped into storage */
  put('floader',18,2,0,{res:'iron'});run('fbelt3','r',[18,3],[18,8]);put('fsplit3',18,9);run('fbelt','r',[18,10],[18,13]);put('fbuffer',18,15);run('fbelt','r',[18,17],[18,20],[14,20]);put('fsell',13,20);
  run('fbelt','r',[19,9],[23,9],[23,17,1.75]);put('fstore',23,18);run('fbelt','r',[17,9],[16,9],[16,17]);put('fsmart',16,18,0,{fl:['iron','none','over']});run('fbelt','r',[15,18],[11,18]);put('fstore',10,18);
  /* c: a loop with a merger */put('floader',22,22,0,{res:'food'});run('fbelt','r',[22,23],[22,24]);put('fmerge',22,25,0,{pr:0});run('fbelt','r',[22,26],[22,28],[27,28],[27,25],[23,25]);
  return DONE();};
window.FUZZ_=(seed,rounds=60)=>{let s=seed;const rnd=()=>(s=s*48271%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],log=[],bad=[];const say0=toast;FBUILD_();SOLD_.n={};SOLD_.cr=0;undoStack.length=redoStack.length=0;let saved=null;const sp=saveProfile;
  const keep=()=>{saveProfile();saved={p:JSON.stringify(profile),s:JSON.stringify(SOLD_.n)};};
  RAN_(400);let L=LED_();const mine=()=>Object.entries(state.items).filter(([,r])=>r.lot==='tst');
  const ops={run(){RAN_(20+Math.floor(rnd()*200));},del(){const[k,r]=pick(mine());del('items',k);undoStack.length;return r.type;},
    b(){const B=mine().filter(([,r])=>r.path);if(!B.length)return;const[k,r]=pick(B),w=pick(['turn','t:fbelt','t:fbelt2','t:fbelt3','m:r','m:c','m:s']);return r.type+' '+w+' '+facCfgDo(k,r,w);},
    cut(){const B=[...FAC.nodes.values()].filter(N=>N.belt&&N.rec.path&&N.lanes[0].L>2);if(!B.length)return;const N=pick(B),d=ITEM_BY.fmeter;begin();changed();const s=N.lanes[0].L*(.35+.3*rnd()),a=laneAt(N.lanes[0],s,{}),p=facLot(N.rec,a.x,a.y,a.z,N.c,N.b),r={type:pick(['fmeter','fsplit2','fsmart']),lot:'tst',l:0,i:Math.floor(p[0]/2),j:Math.floor(p[1]/2),gx:p[0]/2,gy:p[1]/2,rot:0},k=itemKeyFor(r);if(state.items[k])return'-';state.items[k]=r;addObj('items',k,r);facPlaced(r,{k:N.k,s});commit();return r.type;},
    uncut(){const H=mine().filter(([,r])=>facHubs[ITEM_BY[r.type].fac]);if(H.length)del('items',pick(H)[0]);},
    undo(){undo();},redo(){redo();},
    recipe(){const M=[...FAC.nodes.values()].filter(N=>facMakes(N.kind));if(!M.length)return;const N=pick(M);N.rec.recipe=pick(N.kind==='comb'?['toys','chairs','lamps','motors']:['planks','bricks','bolts','glass','metal','plastic']);commit();return N.rec.recipe;},
    load(){const N=[...FAC.nodes.values()].filter(N=>N.kind==='loader');if(!N.length)return;const n=pick(N);n.rec.res=pick(Object.keys(ATOM_));return n.rec.res;},
    reload(){/* the page is closed and opened: what was saved last comes back */keep();RAN_(Math.floor(rnd()*30));const q=JSON.parse(saved.p);for(const k of Object.keys(profile))delete profile[k];Object.assign(profile,q);SOLD_.n=JSON.parse(saved.s);FAC.nodes.clear();FAC.rt.clear();FAC.fall.length=0;FAC.carry.clear();FAC.world=null;undoStack.length=redoStack.length=0;},
    world(){/* off to another world and back */facSave();FAC.nodes.clear();FAC.rt.clear();FAC.world=null;}};
  const names=['run','run','run','del','b','b','cut','cut','uncut','undo','undo','redo','recipe','load','reload','world'];
  toast=()=>{};try{for(let i=0;i<rounds;i++){const o=pick(names);let q='';try{q=ops[o]();}catch(e){bad.push(i+' '+o+' threw '+e.stack.slice(0,300));break;}FAC.dirty=true;RAN_(2);const n=LED_();log.push(o+(q?':'+q:''));
      if(!SAME_(L,n)){bad.push(`step ${i} ${log[log.length-1]}: ${L.map(v=>+v.toFixed(2))} -> ${n.map(v=>+v.toFixed(2))} (after ${log.slice(-4,-1).join(', ')})`);L=n;if(bad.length>3)break;}}}finally{toast=say0;}
  return 'seed '+seed+': '+(bad.length?bad.join('\n   '):'clean, sold '+JSON.stringify(SOLD_.n));};
FBUILD_()+'\n'+NODES_()
