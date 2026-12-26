/* a turned belt in a copied lot, pasted in four directions: same length, same joins */
TEST_((is,log)=>{const sel=(x,y)=>{setTool('pick');STEP(1);CK_(x,y);STEP(1);return popSel&&popSel.key;};
CLR_();BT.m='a';BT.wd=BELT_W[1];BT.h=0;AIM_();PUT('floader',6/3+.1667,14/3+.1667,0,{cfg:{t:'wood'}});PUT('ffab',14/3+.1667,10/3+.1667,1,{});PUT('fsell',22/3+.1667,18/3+.1667,0);DONE();facIndex();
TAKE_('fbelt');STEP(1);CK_(7.6,14);CK_(11.7,10.3);STEP(1);CK_(16.4,10.4);CK_(21.4,18.2);STEP(1);setTool('look');
const lk=lot=>{const o=[];for(const N of FAC.nodes.values())if(N.rec&&N.rec.lot===lot)o.push(N.kind+':'+(N.out||N.outs||[]).length);return o.sort().join();};
const len=lot=>Object.values(state.items).filter(r=>r.lot===lot&&r.path).map(r=>{const s=beltShape(r);return s.lane.L.toFixed(3)+(s.bad||'');}).sort().join();
log('here '+len('tst')+' | '+lk('tst'));const c=makeClip({c:new V3(...state.lots.tst.c)},{lots:['tst'],items:[]});log('clip needs '+JSON.stringify(clipNeed(c)));
for(let r=0;r<4;r++){const n0=new Set(Object.keys(state.lots));clip=JSON.parse(JSON.stringify(c));pasteRot=r;const f0=LF.get('tst'),q=f0.c.clone().applyAxisAngle(f0.ex.clone().normalize(),.9+r*.45).normalize();
 let P;try{P=clipPlan(q,r*Math.PI/2);log('plan '+r+' '+(P&&(P.bad||P.why||'ok')));applyPaste(P);}catch(e){log('ERR '+e.stack.slice(0,300));continue;}DONE();facIndex();const id=Object.keys(state.lots).find(k=>!n0.has(k));if(!id){log('no lot '+r);continue;}log('rot '+r+' '+len(id)+' | '+lk(id));is('same belts '+r,len(id),len('tst'));is('same links '+r,lk(id),lk('tst'));}
clip=null;});
