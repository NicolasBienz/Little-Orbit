/* ---------- a restaurant that runs (13n5c) ----------
   Works for any place: on Bolon Doña Meche runs it (13n5d), on a planet of your own you do (13n5f). It knows nothing of either: all it gets is V, where everything stands:
   V={id, at (13n5's place name, if it has one), R, root, seats:[{p,f,t,tp}], till:{p,f}, queue:[{p,f}], hatch:{p,f,put:[points],back:{p,f}}, cook:[{p,f,st, pass:{p,f,put}?}], sink:{p,f}, drop:{p,f}? (where tubs are put down, else at the sink), stack:{p,f,put}?,
      rest:[{p,f}], door:{p,f}, owner:{p,f}, board:point?, menu:[ids], plates:24, open:()=>bool, way, floor, free}.  A cook place with a pass of its own (a grill outside) hands its dishes out there, not at the hatch.
   rstNew(V) once · rstTick(V,dt,t) every frame · rstDay(V) a new day (everything cleared, the numbers at 0) · rstEnd(V) taken down.
   Guests: function*rstVisit(V,N), a whole visit as a script for pplStep: the line, the board, ordering and paying, a table, waiting, eating, the tip, home. Returns how happy he was (0..1), or -1 if he left without eating.
     What he feels is in G (V.G, N.rg): G.st 'line' 'order' 'seek' 'wait' 'eat' 'done'; G.hap.
   Staff: rstHire(V,N,role), role owner | cashier | waiter | cook | dish; rstFire(V,N). They pick what to do from V.jobs (RST_ROLE: what each role does, most urgent first).
   V.jobs: {k, p,f (where to go now), secs, pose, step, for:G, t0, who}. The kinds, step by step (rstDone moves a job on; it's given back until the last step is over):
     greet  a guest in line · seat  shown to a table · calm  an angry one · order  at the till: takes the order, the guest pays
     cook   at the stove (j.d one dish), then to the hatch · serve  at the hatch (everything of one order), then to the guest
     clear  at the table (all its dirty plates, tips), then to the sink · wash  at the sink (up to 6 plates), then to the clean ones
   The player does the same: rstFind(V,me,kinds) → a free job, rstTake(V,me,j), go to j.p, rstDone(V,me,j) → j (next step) or null (over); me={me:1}. rstDrop(V,j) gives one back. V.hand(who) → [point, facing] says where what he carries is drawn (rstHold).
     rstServe(V,who,j,G2): sets it before somebody else: the wrong dish.
   V.st: guests, served, lost, takings, tips, refund, hap[] (the last 20), stars 0..5, plates (clean), dirty (at the sink), t. V.on(what,data): 'pay' 'tip' 'serve' 'lost' 'clear' ... for sounds, coins, messages.
   Dishes are RSP (13n5e). */
/* drink: a cook job at the bar, anybody can pour one; a + is only for when it has waited too long */const RST_ROLE={owner:['calm','order+','serve+','greet','seat','clear+'],cashier:['order'],waiter:['serve','clear','drink'],cook:['cook'],dish:['wash','drink','clear']};
const RST_T={order:2.6,serve0:1.1,serve1:1.5,clear0:1.3,clear1:1.4,greet:2.2,seat:2,calm:4.5,wash:1.5,wash1:1.2,cook1:.7};
/* the dishes: 13n5e's, or plain stand-ins (a test without that file) */
const RSD=()=>typeof RSP!=='undefined'&&RSP&&RSP.put?RSP:RSD0;
var RSD0={menu:[['bolon','Bolón mixto',6,9,'stove'],['encebollado','Encebollado',8,10,'stove'],['ceviche','Ceviche',9,8,'cold'],['arroz','Arroz con menestra',10,12,'grill'],['jugo','Jugo de mora',3,4,'bar','drink'],['cafe','Café',2,4,'bar','drink'],['flan','Flan',4,5,'cold','dessert']].map(([id,name,price,secs,st,kind='dish'])=>({id,name,price,secs,st,kind})),
  own:()=>null,g:{},put(id,p,f,root){const T=RSD0;if(!T.gd){T.gd=new THREE.CylinderGeometry(.13,.10,.025,16);T.gd.translate(0,.013,0);T.gb=new THREE.SphereGeometry(.07,10,7);T.gb.translate(0,.05,0);T.m=[0xfaf6ee,0xd8963a,0x8a5a3a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6}));}const o=new THREE.Group(),a=new THREE.Mesh(T.gd,T.m[0]),b=new THREE.Mesh(T.gb,T.m[1]);o.add(a,b);if(id==='tray')a.scale.set(1.5,1,1.2);root.add(o);let k=0;const h={get k(){return k;},set k(v){k=v;if(id==='tray'||id==='tip'){b.visible=false;return;}b.scale.setScalar(Math.max(.05,1-v));a.material=T.m[v>=1?2:0];},at(p,f){o.position.copy(p);const u=p.clone().normalize(),z=f.clone().addScaledVector(u,-f.dot(u)).normalize();o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(z),u,z));},vis(v){o.visible=v;},free(){o.removeFromParent();}};h.at(p,f);h.k=0;return h;},pic:()=>null};
const rsRow=(V,id)=>V.row[id]||(V.row[id]=RSD().menu.find(m=>m.id===id)||RSD().own&&RSD().own(id)||{id,name:id,price:5,secs:8,st:'stove',kind:'dish'});
const _rsA=new THREE.Vector3(),_rsB=new THREE.Vector3(),_rsC=new THREE.Vector3();
/* a point beside another: along the ground, x to the right of f, z along f */
function rsAt(p,f,x,z,y=0){const u=p.clone().normalize(),r=u.clone().cross(f).normalize();return p.clone().addScaledVector(r,-x).addScaledVector(f,z).addScaledVector(u,y);}
const rsSpot=(V,p,f)=>({p,f,at:V.at||V.id});
const rsH=(V,id,p,f)=>{const h=RSD().put(id,p,f,V.root);V.hs.add(h);h.id0=id;h.p0=p.clone();h.f0=f.clone();return h;},rsFree=(V,h)=>{if(h){V.hs.delete(h);h.mv=null;h.free();}},rsPut=(h,p,f)=>{h.p0.copy(p);if(f)h.f0.copy(f);h.at(h.p0,h.f0);};
/* sets something down: from where it is to there, in a little arc */
function rsMove(V,h,p,f,T=.45){if(!h)return;h.mv={a:h.p0.clone(),b:p.clone(),f:f||h.f0,t:0,T};V.mv.add(h);}
function rstNew(V){V.row={};V.hs=new Set();V.mv=new Set();V.jobs=[];V.G=[];V.Q=[];V.staff=[];V.t=0;V.plates0=V.plates||24;V.menu=V.menu&&V.menu.length?V.menu:RSD().menu.map(m=>m.id);V.T={};
  for(const l of[V.queue,V.rest,V.cook,[V.till,V.door,V.owner,V.sink,V.drop,V.hatch,V.hatch.back,V.stack]])for(const s of l)if(s&&!s.at)s.at=V.at||V.id;
  for(const s of V.seats){const t=V.T[s.t]||(V.T[s.t]={t:s.t,s:[]});t.s.push(s);if(!s.at)s.at=V.at||V.id;s.T=t;s.dirt=0;}
  /* from where you serve a seat: beside the chair, away from the neighbours */for(const s of V.seats){let b=null,bd=-1,be=1;for(const e of[1,-1]){const q=rsAt(s.p,s.f,e*.62,.05);let d=9;for(const o of V.seats)if(o!==s)d=Math.min(d,o.p.distanceTo(q));if(d>bd){bd=d;b=q;be=e;}}s.sv=rsSpot(V,b,s.tp.clone().sub(b).normalize());/* and where the owner has a word with him: a step further back, out of the waiter's way */const o=rsAt(s.p,s.f,be*.72,-.55);s.so=rsSpot(V,o,rsToward(o,s.p));}
  V.slots=V.hatch.put.map((p,i)=>({p,i,h:V.hatch,d:null}));for(const c of V.cook)if(c.pass){c.pass.at=c.at;c.slots=c.pass.put.map((p,i)=>({p,i,h:c.pass,d:null}));}
  rstDay(V);return V;}
function rstDay(V){for(const h of V.hs)h.free();V.hs.clear();V.mv.clear();for(const G of V.G)if(G.N.rg===G)G.N.rg=null;for(const j of V.jobs)j.off=1;V.jobs=[];V.G=[];V.Q=[];for(const s of V.seats){s.dirt=0;s.pl=s.dr=s.th=null;s.tip=0;if(s.who&&!s.who.me)s.who=null;}for(const c of V.cook){c.who=null;if(c.slots)for(const q of c.slots)q.d=null;}for(const q of V.slots)q.d=null;V.sinkH=V.stackH=null;
  for(const N of V.staff){N.hold=null;N.tray=null;N.tub=0;N.J=null;N.TH=null;}V.st={guests:0,served:0,lost:0,takings:0,tips:0,refund:0,hap:[],stars:0,plates:V.plates0,dirty:0,t:0,mins:0};
  if(V.stack&&V.stack.put){V.stackH=rsH(V,'stack',V.stack.put,V.stack.f);V.stackH.k=1;}if(V.sinkPut){V.sinkH=rsH(V,'tub',V.sinkPut,V.sink.f);V.sinkH.k=0;}}
function rstEnd(V){rstDay(V);for(const h of V.hs)h.free();V.hs.clear();V.staff=[];V.dead=1;}
const rsOn=(V,k,d)=>{if(V.on)V.on(k,d);};
/* ================= the jobs ================= */
function rsJob(V,k,o){const j={k,step:0,t0:V.t,who:null,secs:RST_T[k]||1,...o};V.jobs.push(j);return j;}
const rsOver=(V,j)=>{j.off=1;const i=V.jobs.indexOf(j);if(i>=0)V.jobs.splice(i,1);if(j.who){j.who.J=null;j.who=null;}if(j.stn){j.stn.who=null;j.stn=null;}};
/* is it possible now, and by him? */
function rsCan(V,j,who){if(j.who||j.off)return false;if(j.k==='cook')return(j.row.kind==='drink'||V.st.plates>0)&&!!rsStn(V,j,who);if(j.k==='clear'||j.k==='calm'||j.k==='greet')return true;return true;}
/* a free place to cook it: the nearest with somebody whose place it is, or anybody's */
function rsStn(V,j,who){let b=null,bd=1e9;for(const c of V.cook){if(c.who||c.st!==j.row.st)continue;if(c.out&&!(who&&who.out)||!c.out&&who&&who.out)continue;const d=who&&who.p?who.p.distanceTo(c.p):0;if(d<bd){bd=d;b=c;}}if(!b&&!V.cook.some(c=>c.st===j.row.st&&!c.out))for(const c of V.cook)if(!c.who&&!c.out&&!(who&&who.out))return c;return b;}
/* how pressing: seconds it's been waiting, by kind */
const rsAge=(V,j)=>V.t-j.t0;
function rstFind(V,who,kinds){for(const k0 of kinds){const plus=k0.endsWith('+'),k=plus?k0.slice(0,-1):k0;let b=null,bv=-1e9;for(const j of V.jobs){if(j.k!==(k==='drink'?'cook':k)||j.who||j.off||k==='drink'&&j.row.st!=='bar')continue;const a=rsAge(V,j);/* the one the player is after is left to him for a while */if(j===V.mine&&!(who&&who.me)&&V.me&&a<45)continue;
      /* the owner steps in only where it has waited too long */if(plus&&!(k==='serve'?a>14:k==='order'?a>7&&V.Q.length>3||!V.staff.some(n=>n.role==='cashier'):k==='clear'?rsClean(V)<2||a>40:1))continue;if(!rsCan(V,j,who))continue;const v=a-(who&&who.p?who.p.distanceTo(j.p)*.8:0)-(k==='cook'&&j.row.st==='bar'?12:0);if(v>bv){bv=v;b=j;}}if(b)return b;}return null;}
const rsClean=V=>V.seats.reduce((n,s)=>n+(!s.who&&!s.dirt?1:0),0);
function rstTake(V,who,j){if(j.who||j.off)return null;j.who=who;j.tt=V.t;who.J=j;if(j.k==='cook'){const c=rsStn(V,j,who);if(!c){j.who=null;who.J=null;return null;}c.who=who;j.stn=c;j.p=c.p;j.f=c.f;j.pose={stove:pick(['stir','flip']),grill:'flip',cold:'chop',bar:'cook'}[c.st]||'cook';if(j.row.kind!=='drink'){V.st.plates--;j.plate=1;}rsOn(V,'cook',j);}return j;}
/* gives it back unfinished: what he had taken along is on its way again */
function rstDrop(V,j){const w=j.who;if(!w)return;w.J=null;j.who=null;if(j.off)return;if(j.k==='cook'){if(j.stn){j.stn.who=null;j.stn=null;}if(j.plate){V.st.plates++;j.plate=0;}if(j.h){rsFree(V,j.h);j.h=null;}j.step=0;}else if(j.k==='serve'&&(j.step||w.carry)){w.carry=null;/* back to the hatch */for(const d of j.o.d){const q=rsSlot(V,V.slots);d.q=q;if(q)q.d=d;if(d.h){rsPut(d.h,q?q.p:V.hatch.put[0],V.hatch.f);d.h.vis(true);}}j.step=0;const q=j.o.d[0].q||V.slots[0];rsHatchAt(V,j,q);}else if(j.k==='clear'&&j.step){rsSink(V,w);rsOver(V,j);}else if(j.k==='wash'&&j.step){V.st.plates+=j.n;rsOver(V,j);}rsHands(V,w);}
function rsHands(V,w){w.hold=null;if(w.tray){rsFree(V,w.tray);w.tray=null;}if(w.TH){rsFree(V,w.TH);w.TH=null;}w.tub=0;}
const rsSlot=(V,S)=>S.find(q=>!q.d);
/* where you stand for a place on the hatch */
function rsHatchAt(V,j,q){const h=q.h,o=_rsA.copy(h.p).sub(h.put[(h.put.length-1)>>1]);const u=_rsB.copy(h.p).normalize();o.addScaledVector(u,-o.dot(u));const n=_rsC.copy(h.f);const k=o.dot(n);j.p=q.p.clone().addScaledVector(n,k);j.p.multiplyScalar(h.p.length()/j.p.length());j.f=h.f;}
function rsSink(V,w){V.st.dirty+=w.tub||0;w.tub=0;}
/* what's done where he stands now; → the job if it goes on somewhere else, null when it's over */
function rstDone(V,who,j){if(!j||j.off||j.who!==who)return null;const G=j.for,s=j.k+j.step;j.t1=V.t;
  if(j.k==='greet'){G.hap+=.10;G.hi=1;rsOn(V,'greet',j);}
  else if(j.k==='seat'){G.hap+=.05;}
  else if(j.k==='calm'){G.hap+=.18;G.pat+=55;G.cross=0;G.calm=1;rsOn(V,'calm',j);}
  else if(j.k==='order'){G.ordered=1;V.st.takings+=G.cost;G.paid=G.cost;rsOn(V,'pay',G);rsOrder(V,G);}
  else if(s==='cook0'){j.step=1;j.secs=RST_T.cook1;j.pose='put';const S=j.stn.pass?j.stn.slots:V.slots;j.S=S;const q=rsSlot(V,S);j.h=rsH(V,j.d.id,V.hand?V.hand(who)[0]:who.p,j.f);if(q){q.d=j.d;j.d.q=q;j.q=q;}else j.q=null;j.pass=j.stn.pass;j.stn.who=null;j.stn=null;const h=j.pass||V.hatch.back||V.hatch,p=q||S[0];if(j.pass)rsHatchAt(V,j,p);else{const m=h.p.clone().sub(V.hatch.put[(V.hatch.put.length-1)>>1]),u=h.p.clone().normalize();m.addScaledVector(u,-m.dot(u));const n=h.f;j.p=p.p.clone().addScaledVector(n,m.dot(n));j.p.multiplyScalar(h.p.length()/j.p.length());j.f=h.f;}who.hold='plates';who.TH=j.h;j.pose='put';return j;}
  else if(s==='cook1'){/* no room on the hatch: he waits with it in his hands */if(!j.q){const q=rsSlot(V,j.S);if(!q)return j;q.d=j.d;j.d.q=q;j.q=q;}who.TH=null;who.hold=null;j.d.h=j.h;j.h=null;rsMove(V,j.d.h,j.q.p,j.q.h===V.hatch?V.hatch.f:j.q.h.f);j.d.st='ready';j.d.t=V.t;rsReady(V,j.d.o);rsOn(V,'ready',j);}
  else if(s==='serve0'){/* onto the tray: what stands here; the rest of the order may wait at another pass */const h=(j.o.d.find(d=>d.q)||{}).q?.h;for(const d of j.o.d)if(d.q&&d.q.h===h){d.q.d=null;d.q=null;V.mv.delete(d.h);d.h.mv=null;}who.hold='tray';if(!who.tray)who.tray=rsH(V,'tray',who.p||j.p,j.f);who.carry=j.o.d.filter(d=>!d.q);rsOn(V,'take',j);const m=j.o.d.find(d=>d.q);if(m){rsHatchAt(V,j,m.q);return j;}j.step=1;j.secs=RST_T.serve1;const S=G.seat;j.p=S.sv.p;j.f=S.sv.f;j.pose='put';return j;}
  else if(s==='serve1'){rsGive(V,who,j,G,1);}
  else if(s==='clear0'){/* one plate after the other; the player all at once */const T=j.T,L=T.s.filter(q=>q.dirt&&!q.who);const take=q=>{q.dirt=0;who.tub=(who.tub||0)+(q.pl?1:0);for(const h of['pl','dr','th'])if(q[h]){rsFree(V,q[h]);q[h]=null;}if(q.tip){V.st.tips+=q.tip;rsOn(V,'tip',{who,c:q.tip,s:q});q.tip=0;}};
    const near=(who.me?L:L.sort((a,b)=>a.sv.p.distanceTo(j.p)-b.sv.p.distanceTo(j.p)).slice(0,1));near.forEach(take);who.hold='tub';if(!who.TH)who.TH=rsH(V,'tub',who.p||j.p,j.f);who.TH.k=Math.min(1,who.tub/8);rsOn(V,'clear',j);const m=who.me?null:T.s.filter(q=>q.dirt&&!q.who).sort((a,b)=>a.sv.p.distanceTo(j.p)-b.sv.p.distanceTo(j.p))[0];
    if(m&&who.tub<8){j.p=m.sv.p;j.f=m.sv.f;return j;}T.job=null;if(T.s.some(q=>q.dirt&&!q.who))rsClear(V,T);j.step=1;j.secs=RST_T.clear1;{const w=V.drop||V.sink;j.p=w.p;j.f=w.f;}j.pose='put';return j;}
  else if(s==='clear1'){rsSink(V,who);rsHands(V,who);rsOn(V,'sink',j);}
  else if(s==='wash0'){j.step=1;V.st.dirty-=j.n;if(V.stack){j.secs=RST_T.wash1;j.p=V.stack.p;j.f=V.stack.f;j.pose='put';who.hold='plates';who.TH=rsH(V,'stack',who.p||j.p,j.f);who.TH.k=Math.min(1,j.n/12);return j;}V.st.plates+=j.n;}
  else if(s==='wash1'){V.st.plates+=j.n;rsHands(V,who);rsOn(V,'plates',j);}
  rsOver(V,j);return null;}
/* it stands before him now; right: is it what he ordered? */
function rsGive(V,who,j,G,right){const S=G.seat,o=j.o;who.hold=null;who.carry=null;if(who.tray){rsFree(V,who.tray);who.tray=null;}if(!S||G.gone){for(const d of o.d){rsFree(V,d.h);if(d.row.kind!=='drink')V.st.dirty++;}return;}
  for(const d of o.d){const dr=d.row.kind==='drink',p=dr?rsAt(S.tp,S.f,.19,.10):S.tp.clone(),h=dr?'dr':'pl';if(S[h])rsFree(V,S[h]);S[h]=d.h;rsMove(V,d.h,p,S.f);d.st='served';}G.right=right;G.served=V.t;if(!right)G.hap-=.45;if(who.me)G.byMe=1;rsOn(V,'serve',{G,who,right});}
function rstServe(V,who,j,G2){if(j.k!=='serve'||j.step!==1||j.who!==who)return;const G1=j.for;if(G1===G2)return rstDone(V,who,j);/* the other one gets it; the first one's is cooked again */rsGive(V,who,j,G2,0);const o2=G2.o;if(o2)for(const q of V.jobs.slice())if(q.o===o2&&q!==j)rsVoid(V,q);rsOver(V,j);rsOrder(V,G1);return null;}
/* everything that hangs on an order that's gone */
function rsVoid(V,j){if(j.k==='serve'){for(const d of j.o.d){if(d.q){d.q.d=null;d.q=null;}if(d.h){rsFree(V,d.h);d.h=null;if(d.row.kind!=='drink')V.st.dirty++;}}if(j.who){const w=j.who;w.carry=null;rsHands(V,w);}}
  if(j.k==='cook'){if(j.q){j.q.d=null;}if(j.h){rsFree(V,j.h);j.h=null;}if(j.plate)V.st.plates++;if(j.who){j.who.TH=null;j.who.hold=null;}}rsOver(V,j);}
/* what he ordered goes to the kitchen, a slip for each thing */
function rsOrder(V,G){const o=G.o={G,t:V.t,d:[]};for(const id of G.want){const row=rsRow(V,id),d={id,row,o,st:'new',h:null,q:null};o.d.push(d);rsJob(V,'cook',{d,row,o,for:G,p:V.hatch.back?V.hatch.back.p:V.hatch.p,f:V.hatch.f,secs:row.secs,pose:'cook'});}}
/* all of it is there: somebody can take it to him */
function rsReady(V,o){if(o.off||!o.d.every(d=>d.st==='ready'))return;const j=rsJob(V,'serve',{o,for:o.G,p:V.hatch.p,f:V.hatch.f,secs:RST_T.serve0,pose:'take'});rsHatchAt(V,j,o.d[0].q);o.j=j;o.up=V.t;}
function rsClear(V,T){if(T.job&&!T.job.off&&!(T.job.who&&T.job.step))return;const s=T.s.find(q=>q.dirt&&!q.who);if(!s){T.job=null;return;}T.job=rsJob(V,'clear',{T,p:s.sv.p,f:s.sv.f,secs:RST_T.clear0,pose:'take'});}
/* ================= staff ================= */
function rstHire(V,N,role){N.role=role;N.staff=1;N.tub=0;N.J=null;if(!V.staff.includes(N))V.staff.push(N);N.nr=V.staff.filter(n=>n.role===role).indexOf(N);N.hire=(N.hire||0)+1;N.cmd=null;N.way=null;N.g=rstWork(V,N,role,N.hire);return N;}
function rstFire(V,N){if(N.J)rstDrop(V,N.J);rsHands(V,N);V.staff=V.staff.filter(n=>n!==N);N.role=null;N.g=null;N.cmd=null;}
const RS_HOME={cashier:V=>V.till,cook:(V,N)=>N.out?V.cook.find(c=>c.out):V.cook.filter(c=>!c.out)[N.nr%V.cook.filter(c=>!c.out).length],dish:V=>V.sink,owner:V=>V.owner,waiter:(V,N)=>V.rest[N.nr%V.rest.length]};
const RS_IDLE={cashier:['wipe','count','stand','hips'],cook:['chop','stir','wipe','brow','hips'],dish:['wipe','brow','hips'],owner:['hips','wait','look','count'],waiter:['wait','note','stand','hips']};
function*rstWork(V,N,role,hn){const K=RST_ROLE[role];while(!V.dead&&N.hire===hn){const j=N.J&&!N.J.off?N.J:rstFind(V,N,K);if(!j){/* nothing to do: to his place, and something for the hands */const h=RS_HOME[role](V,N)||V.rest[0];if(N.p.distanceTo(h.p)>.9){yield{go:h};continue;}const e=V.t+pR(2.5,5);yield{until:()=>V.t>e||!!rstFind(V,N,K),pose:pick(RS_IDLE[role]),f:h.f};continue;}
    if(j.who!==N&&!rstTake(V,N,j)){yield{wait:.3};continue;}let n=0;
    while(!j.off&&j.who===N&&n++<40){const G=j.for;if(j.k==='greet'||j.k==='calm'||j.k==='seat')rsMeet(V,j);if(N.p.distanceTo(j.p)>.45||_rsA.copy(N.p).sub(j.p).lengthSq()>.05)yield{go:rsSpot(V,j.p,j.f),run:N.hold==='tray'?1:1.12};if(j.off||j.who!==N)break;
      if(G&&G.N&&(j.k==='greet'||j.k==='calm'||j.k==='order'||j.k==='seat'))N.look3=G.N.p;let c;yield c={wait:j.secs*pR(.85,1.2),pose:j.pose,f:j.k==='greet'||j.k==='calm'?rsToward(j.p,G.N.p):j.f,each:(dt,t)=>{if(j.off)c.wait=0;else if(j.k==='order'||j.k==='greet'||j.k==='calm'||j.k==='seat')N.open=Math.sin(V.t*13)>.1?t+.09:0;}};N.look3=null;if(!j.off&&j.who===N&&!rstDone(V,N,j))break;if(j.k==='cook'&&j.step===1&&!j.q&&n>1)yield{wait:.8,pose:'stand'};}
    N.look3=null;if(j.off||j.who!==N){N.carry=null;if(N.tub)rsSink(V,N);rsHands(V,N);if(N.J===j)N.J=null;}else if(n>=40)rstDrop(V,j);}}
const rsToward=(a,b)=>{const u=_rsA.copy(a).normalize(),v=b.clone().sub(a);return v.addScaledVector(u,-v.dot(u)).normalize();};
/* beside whoever it's about */
function rsMeet(V,j){const N=j.for.N,s=j.for.seat;if(s&&(j.k!=='greet')){j.p=s.so.p;j.f=s.so.f;return;}const f=N.f,q=rsAt(N.p,f,.75,.25);j.p=q;j.f=rsToward(q,N.p);}
/* ================= a guest ================= */
function rsWant(V,N){const M=V.menu.map(id=>rsRow(V,id)),D=M.filter(m=>m.kind==='dish'),B=M.filter(m=>m.kind==='drink'),S=M.filter(m=>m.kind==='dessert'),w=[];w.push((Math.random()<.18&&S.length?pick(S):pick(D.length?D:M)).id);if(B.length&&Math.random()<.62)w.push(pick(B).id);return w;}
function rsLeave(V,G,lost){const N=G.N;G.gone=1;G.st='done';const i=V.Q.indexOf(G);if(i>=0)V.Q.splice(i,1);if(G.o)G.o.off=1;for(const j of V.jobs.slice())if(j.for===G)rsVoid(V,j);if(G.o&&!G.served)for(const d of G.o.d){/* half of it was waiting at the hatch */if(d.q){d.q.d=null;d.q=null;}if(d.h&&d.st!=='served'){rsFree(V,d.h);d.h=null;if(d.row.kind!=='drink')V.st.dirty++;}}if(lost&&!G.lost){G.lost=1;V.st.lost++;if(G.paid){V.st.takings-=G.paid;V.st.refund+=G.paid;G.paid=0;}rsHap(V,0);rsOn(V,'lost',G);}
  if(G.seat){const s=G.seat;G.seat=null;if(s.who===N)s.who=null;if(s.pl||s.dr){s.dirt=1;for(const h of[s.pl,s.dr])if(h)h.k=1;}if(s.dirt)rsClear(V,s.T);}
  if(G.bub)rsBub(V,G,null);if(N.rg===G)N.rg=null;const k=V.G.indexOf(G);if(k>=0)V.G.splice(k,1);}
function rsHap(V,h){const L=V.st.hap;L.push(h);if(L.length>20)L.shift();V.st.stars=Math.max(0,Math.min(5,L.reduce((a,b)=>a+b,0)/L.length*5.4));}
const RS_BAD=t=>t<18?['menu','sit','menu','chat']:t<45?['sit','chat','sit','menu']:t<75?['drum','call','sit']:['drum','call','drum'];
function*rstVisit(V,N){if(V.dead||V.open&&!V.open()||V.Q.length>=V.queue.length)return-1;const G={N,st:'line',t0:V.t,hap:.72+pR(-.08,.08),pat:N.kid?95:pR(105,150),want:null,served:0,paid:0,cost:0};N.rg=G;N.mood=.2;V.G.push(G);V.Q.push(G);V.st.guests++;N.item=0;
  const gone=()=>G.gone||V.dead;
  /* the line */let cur=-1;for(;;){if(gone())return-1;const i=V.Q.indexOf(G),s=V.queue[Math.min(i,V.queue.length-1)];if(i!==cur){const far=cur<0;cur=i;yield{go:s};if(far){G.tl=V.t;if(V.Q.indexOf(G)>0)rsJob(V,'greet',{for:G,p:N.p.clone(),f:s.f,pose:'greet'});}continue;}if(i===0)break;const w=V.t-(G.tl||V.t);N.mood=w>50?-.5:w>28?-.1:.2;if(w>G.pat*.75){N.mood=-1;yield{wait:1.6,pose:'cross'};rsLeave(V,G,1);yield{go:V.door};N.mood=0;return-1;}yield{wait:.4,pose:w>30?'cross':(N.i+Math.floor(V.t/7))%3?'stand':'hips',f:s.f};}
  for(const j of V.jobs.slice())if(j.k==='greet'&&j.for===G&&!j.who)rsOver(V,j);const w1=V.t-(G.tl||V.t);G.hap-=Math.max(0,w1-20)/95;
  /* the board: what shall it be? */G.st='order';if(V.board)N.look3=V.board;/* who stood in line knows already */yield{wait:w1>8?pR(.5,1.1):pR(1.4,2.8),pose:'order',f:V.queue[0].f};N.look3=null;if(gone())return-1;G.want=rsWant(V,N);G.cost=G.want.reduce((a,id)=>a+rsRow(V,id).price,0);rsBub(V,G,G.want[0]);const oj=rsJob(V,'order',{for:G,p:V.till.p,f:V.till.f,pose:'pay'}),tO=V.t;
  yield{until:()=>gone()||G.ordered||V.t-tO>G.pat*.6,pose:'pay',f:V.queue[0].f};if(gone())return-1;if(!G.ordered){N.mood=-1;rsLeave(V,G,1);yield{go:V.door};N.mood=0;return-1;}G.hap-=Math.max(0,V.t-tO-8)/90;const qi=V.Q.indexOf(G);if(qi>=0)V.Q.splice(qi,1);rsBub(V,G,null);
  /* a table: clean, near, and not too lonely */G.st='seek';let s=null,t0=V.t;for(;;){if(gone())return-1;s=rsSeat(V,N,V.t-t0>16);if(s)break;if(V.t-t0>42){N.mood=-1;yield{wait:1.2,pose:'cross'};rsLeave(V,G,1);yield{go:V.door};N.mood=0;return-1;}yield{go:V.rest[(N.i||0)%V.rest.length]};yield{wait:1.5,pose:'look'};}
  if(s.dirt)G.hap-=.25;s.who=N;G.seat=s;G.tw=V.t;G.st='walk';if(V.owner){const sj=rsJob(V,'seat',{for:G,p:s.sv.p,f:s.sv.f,pose:'greet'});sj.till=V.t+4;}yield{go:s};if(gone())return-1;
  /* sat down: everything until he gets up is in one command */let pt=0,eat=0,T=0,tail=0,say=0;const bites=N.bite||0;let c;yield c={sit:s,wait:1e9,pose:'sit',each:(dt,t)=>{const go=()=>{c.wait=0;};if(gone()){go();return;}pt-=dt;const mates=s.T.s.some(q=>q!==s&&q.who&&q.who.p);
    if(c.pose==='chat')N.open=Math.sin(V.t*11+(N.i||0))>.2&&Math.sin(V.t*.9+(N.i||0)*2)>0?t+.09:0;
    if(!G.served){G.st='wait';const w=V.t-G.tw;if(!G.o||!G.o.d)return;N.mood=G.calm&&w<G.pat-20?0:w>75?-1:w>48?-.55:w>30?-.1:.25;if(pt<=0){const L=RS_BAD(w);c.pose=pick(L);if(c.pose==='chat'&&!mates)c.pose='sit';pt=pR(3,7);}rsBub(V,G,w>24?(w>58?'!':G.want[0]):null);
      if(w>58&&!G.cross&&!G.calm){G.cross=1;rsJob(V,'calm',{for:G,p:s.sv.p,f:s.sv.f,pose:'talk'});}if(w>G.pat){N.mood=-1;G.up=1;go();}return;}
    if(!eat){eat=V.t;G.st='eat';rsBub(V,G,null);const w=G.served-G.tw;G.hap-=Math.max(0,w-30)/115;N.mood=Math.max(-1,Math.min(1,G.hap*2.2-1));T=rsRow(V,G.want[0]).kind==='dessert'?pR(13,18):pR(20,32);c.pose='eat';pt=pR(5,9);if(!G.right){c.pose='call';pt=2;}}
    const k=Math.min(1,(V.t-eat)/T);if(k<1){if(s.pl)s.pl.k=Math.min(.98,Math.floor(k*9)/9);if(s.dr)s.dr.k=Math.min(.98,Math.floor(k*5)/5);if(pt<=0){const L=c.pose!=='eat'?['eat']:['eat','cut','eat'];if(c.pose==='eat'){if(s.dr)L.push('drink');if(mates)L.push('chat','chat');}c.pose=pick(L);pt=c.pose==='eat'?pR(5,9):c.pose==='chat'?pR(3,5):pR(1.8,2.8);}return;}
    if(!tail){tail=1;pt=0;if(s.pl)s.pl.k=1;if(s.dr)s.dr.k=1;const h=G.hap=Math.max(0,Math.min(1,G.hap));N.mood=Math.max(-1,Math.min(1,h*2.4-1.1));G.tip=h>.58?Math.max(1,Math.round(G.cost*(.08+(h-.58)*.55))):0;c.pose='napkin';pt=2;return;}
    if(pt>0)return;tail++;if(tail===2){c.pose=G.hap>.7?'full':'sit';pt=pR(2.4,4.5);}else if(tail===3&&G.tip){c.pose='tip';pt=1.7;s.tip=G.tip;s.th=rsH(V,'tip',rsAt(s.tp,s.f,-.20,.12),s.f);s.th.k=Math.min(1,G.tip/6);}else go();}};
  if(gone())return-1;if(G.up){rsLeave(V,G,1);N.mood=-1;yield{wait:.8,pose:'cross'};yield{go:V.door};N.mood=0;return-1;}
  const h=G.hap;V.st.served++;rsHap(V,h);rsOn(V,'bye',G);rsLeave(V,G,0);yield{go:V.door};N.mood=h>.6?.5:0;return h;}
/* a seat: clean before dirty, an empty table before a shared one (but he doesn't mind company), near before far */
/* those he came with (N.grp.L, 13n5b2) sit together; the first of them looks for a table with room for all */
function rsSeat(V,N,any){let b=null,bv=1e9;const M=N.grp&&N.grp.L.length>1?N.grp.L:null,mine=M?new Set(V.seats.filter(s=>s.who&&s.who!==N&&M.includes(s.who)).map(s=>s.T)):null,need=M&&!mine.size?Math.min(4,M.length):1;for(const s of V.seats){if(s.who||s.dirt&&!any)continue;const room=s.T.s.filter(q=>!q.who&&(any||!q.dirt)).length;const n=s.T.s.filter(q=>q.who).length,d=s.T.s.some(q=>q.dirt);const v=N.p.distanceTo(s.p)*.22+(s.dirt?20:0)+(d?6:0)+(n?(n<3?0:2.5):0)+Math.random()*9-(mine&&mine.has(s.T)?40:0)+(room<need?12:0);if(v<bv){bv=v;b=s;}}return b;}
/* ================= every frame ================= */
function rstTick(V,dt,t){if(V.dead)return;V.t+=dt;V.st.t+=dt;
  for(const h of V.mv){const m=h.mv;if(!m){V.mv.delete(h);continue;}m.t+=dt;const k=Math.min(1,m.t/m.T),e=k*k*(3-2*k);h.p0.copy(m.a).lerp(m.b,e);h.p0.addScaledVector(_rsA.copy(h.p0).normalize(),.07*Math.sin(k*Math.PI));h.f0.copy(m.f);h.at(h.p0,h.f0);if(k>=1){h.mv=null;V.mv.delete(h);}}
  /* taken away in the middle of it: his order, his place in line, his chair */for(const G of V.G.slice()){const N=G.N;if(N.gone||N.rg!==G||!N.g||V.has&&!V.has(N)){if(N.rg===G||!N.rg||N.gone)rsLeave(V,G,0);else V.G.splice(V.G.indexOf(G),1);}}
  /* two who want the same place push each other off it for ever: near enough counts */for(const L of[V.staff,V.G])for(const o of L){const N=o.N||o,c=N.cmd&&N.cmd.go;if(!c||!N.way||N.p.distanceTo(c.p)>.55+Math.abs(N.p.length()-c.p.length())){N.nr0=0;continue;}N.nr0=(N.nr0||0)+dt;if(N.nr0>.9){N.nr0=0;N.at=c.at;N.cmd=null;N.way=null;if(c.f)N.ft=c.f;}}
  V.tk=(V.tk||0)-dt;if(V.tk<=0){V.tk=.5;for(const j of V.jobs.slice()){if(j.till&&V.t>j.till&&!j.who)rsOver(V,j);else if(j.k==='greet'&&!j.who&&V.t-j.t0>25)rsOver(V,j);else if(j.k==='calm'&&(j.for.served||j.for.gone))rsOver(V,j);else if(j.who&&j.who.me&&V.t-(j.t1||j.tt)>90)rstDrop(V,j);}
    for(const k in V.T){const T=V.T[k];if(!T.job||T.job.off)if(T.s.some(q=>q.dirt&&!q.who)&&!T.s.some(q=>q.dirt&&q.who===undefined))rsClear(V,T);}
    if(V.st.dirty>0&&!V.jobs.some(j=>j.k==='wash'&&(!j.who||j.step===0))){const n=Math.min(6,V.st.dirty);if(n>=3||V.st.plates<V.plates0*.6||!V.G.length)rsJob(V,'wash',{n,p:V.sink.p,f:V.sink.f,secs:RST_T.wash*n,pose:'wash'});}
    if(V.sinkH)V.sinkH.k=Math.min(1,V.st.dirty/10);if(V.stackH)V.stackH.k=V.st.plates/V.plates0;}
  if(!V.late)rstLate(V);/* the bubbles' pictures, one now and then before anybody needs them */if((V.pt=(V.pt||0)-dt)<0&&(V.pi||0)<V.menu.length){V.pt=.4;rsBubTx(V.menu[V.pi=V.pi||0]);V.pi++;}}
/* what is carried goes where the hands are now. V.late = 1: the place calls this itself once the people have been posed (after pplDraw), so a tray never trails behind the hand */
function rstLate(V){for(const N of V.staff)rstHold(V,N);if(V.me)rstHold(V,V.me);rsBubs(V);}
/* what somebody carries goes where his hands are */
function rstHold(V,N){if(!N.tray&&!N.TH)return;const h=V.hand?V.hand(N):rsHand(N),p=h[0],f=h[1];if(N.TH)rsPut(N.TH,p,f);if(N.tray){rsPut(N.tray,p,f);const L=N.carry||[];L.forEach((d,i)=>{if(d.h)rsPut(d.h,rsAt(p,f,L.length>1?(i?.13:-.06):0,0,.025),f);});}}
/* in front of the chest, or where the people's own hands say (13n5a) */
function rsHand(N){const u=_rsA.copy(N.p).normalize(),s=N.sc||1,f=_rsB.copy(N.f).addScaledVector(u,-N.f.dot(u)).normalize();if(typeof pplHand==='function'&&N.V0!==0&&N.d<30){const a=pplHand(N,'l',new THREE.Vector3()),b=pplHand(N,'r',new THREE.Vector3());if(a&&b&&N.hold!=='tray')return[a.add(b).multiplyScalar(.5).addScaledVector(u,N.hold==='tub'?-.06:.02),f.clone()];if(b&&N.hold==='tray')return[b.addScaledVector(u,.05),f.clone()];}return[N.p.clone().addScaledVector(u,.66*s).addScaledVector(f,.32*s),f.clone()];}
/* ================= the bubble: a picture of what he wants ================= */
var RSB={tx:{}};
function rsBubTx(id){const c=RSB.tx[id];if(c)return c;const v=document.createElement('canvas');v.width=v.height=128;const x=v.getContext('2d'),T=RSB.tx[id]=new THREE.CanvasTexture(v);T.colorSpace=THREE.SRGBColorSpace;const base=()=>{x.clearRect(0,0,128,128);x.lineWidth=6;x.strokeStyle='#1c120c';x.fillStyle='#fffaf0';x.beginPath();x.ellipse(64,54,54,46,0,0,6.2832);x.fill();x.stroke();x.beginPath();x.moveTo(50,95);x.lineTo(60,122);x.lineTo(78,94);x.fill();x.beginPath();x.moveTo(49,96);x.lineTo(60,122);x.lineTo(79,95);x.stroke();};base();
  if(id==='!'){x.fillStyle='#c8302a';x.beginPath();x.moveTo(55,20);x.lineTo(73,20);x.lineTo(68,62);x.lineTo(60,62);x.fill();x.beginPath();x.arc(64,77,7.5,0,6.2832);x.fill();}
  else{const u=RSD().pic&&RSD().pic(id);const plate=()=>{x.fillStyle='#e8e0d0';x.beginPath();x.ellipse(64,64,36,14,0,0,6.2832);x.fill();x.stroke();x.fillStyle='#d8963a';x.beginPath();x.ellipse(64,50,22,18,0,0,6.2832);x.fill();x.stroke();};if(!u)plate();else{const im=new Image();im.onload=()=>{x.save();x.beginPath();x.ellipse(64,54,49,41,0,0,6.2832);x.clip();const s=Math.max(82/im.height,70/im.width);x.drawImage(im,64-im.width*s/2,54-im.height*s/2,im.width*s,im.height*s);x.restore();T.needsUpdate=true;};im.src=u;}}
  T.needsUpdate=true;return T;}
function rsBub(V,G,id){if((G.bub||null)===id)return;G.bub=id;if(!id&&G.spr){G.spr.removeFromParent();G.spr.material.dispose();G.spr=null;}else if(G.spr){G.spr.material.map=rsBubTx(id);}}
function rsBubs(V){const hide=V.quiet&&V.quiet(),cp=camera.position;for(const G of V.G){if(!G.bub)continue;const N=G.N,u=_rsA.copy(N.p).normalize(),d=N.p.distanceTo(cp);if(hide||d>15){if(G.spr)G.spr.visible=false;continue;}if(!G.spr){G.spr=new THREE.Sprite(new THREE.SpriteMaterial({map:rsBubTx(G.bub),transparent:true,depthWrite:false}));G.spr.raycast=()=>{};V.root.add(G.spr);G.bt=V.t;}const k=Math.min(1,(V.t-G.bt)/.25),s=.46*(k<1?k*(1.6-.6*k):1);G.spr.visible=true;G.spr.scale.set(s,s,1);G.spr.position.copy(N.p).addScaledVector(u,(G.seat&&G.st!=='walk'?1.22:1.72)*(N.sc||1)+.03*Math.sin(V.t*2.4));}}
