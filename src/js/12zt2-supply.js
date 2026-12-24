/* ---------- Supply: crates & sacks, water pipes & the gauge panel, small conveyor belts (skills f1, f2, fs: the branch between Factory and Food, 12zs) ----------
   The user's rules:
   · Ingredients in a crate ('fcrate') and seeds in sacks ('fpallet') never go bad. They work like the fridge, without electricity: 12v5 (FR_BOX) keeps the contents, only the models are here.
   · Pipes ('fwpipe', drag to lay a run of them) and a gauge panel ('fgauge', the water main) bring water to WATER_USE: washstand, toilet, bathtub, shower. Without water those still work, but then not again for
     24 in-game hours (rec.wt = orbNow() when it was used, so time slept counts). A new thing that wants water: one entry in WATER_USE and a call to tapReady / tapUsed where it's used.
     A pipe takes one small square of a lot (key '…|p'), lies under things and through walls, and joins by itself whatever is on the four squares round it: pipes, a gauge panel, a thing that wants water.
     It also joins the pipe on the same square one storey up or down (if either of them ends there), and brings water to a thing right above it: then a riser is drawn. tapIndex works it all out, twice a second:
     WTR.pipes (square → {key, m: which sides 1 +x, 2 +y, 4 -x, 8 -y, up}), WTR.wet (keys of things with water), WTR.load (gauge panel → how many things it feeds).
   · Pipes run under the floor: they're only seen in build mode with pipes in hand or a pipe selected (the user's rule; plumbShow in 13zx-plumb). WTR.show; pipeShow takes a piece's model out of the scene. Things that want water have a
     connector at their side (13zx-plumb): the nearest pipe that touches the thing is drawn on to it.
   · Small belts ('sbelt', 'sbturnl', 'sbturnr') carry only plates of food (12v4), at counter height. Right click with a plate in hand puts it on, right click on a plate takes it. At the end of the line they queue; a belt that
     leads into a fridge puts them in it while there's room. The plates are in profile.sbelts[world][item key] = [{k plate, e goes off at (ms), p 0..1 along the piece}], front first, so they're saved and undo can't copy them;
     when a piece is gone its plates go back to the bag (sbSec). Factory belts and machines know nothing of these, and the other way round. */

/* ================= drawing kit: shapes with a colour each, joined into one mesh with an ink line ================= */
var SUPG={},SUP_Q=new THREE.Matrix4();
class SupKit{constructor(){this.L=[];}
  add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){g=g.index?g.toNonIndexed():g.clone();for(const n in g.attributes)if(n!=='position'&&n!=='normal')g.deleteAttribute(n);g.applyMatrix4(SUP_Q.compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz)));
    const n=g.attributes.position.count,C=new Float32Array(n*3),q=new THREE.Color(c);for(let i=0;i<n;i++)C.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(C,3));this.L.push(g);return this;}
  b(w,h,d,c,x,y,z,rx,ry,rz,r=.012){return this.add(BTH.box(w,h,d,Math.min(r,w*.3,h*.3,d*.3)),c,x,y,z,rx,ry,rz);}
  c(r,h,c,x,y,z,rx,ry,rz,r2=r,n=20){return this.add(new THREE.CylinderGeometry(r2,r,h,n),c,x,y,z,rx,ry,rz);}
  s(r,c,x,y,z,sx=1,sy=1,sz=1,n=16){/* n: how round (a nail: 6) */return this.add(new THREE.SphereGeometry(r,n,Math.round(n*.75)),c,x,y,z,0,0,0,sx,sy,sz);}
  t(R,r,c,x,y,z,rx=0,ry=0,rz=0,a=Math.PI*2,n=24){return this.add(new THREE.TorusGeometry(R,r,10,n,a),c,x,y,z,rx,ry,rz);}
  tube(P,r,c,n=24,m=8){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new V3(...p))),n,r,m),c);}
  geo(){return mergeGeometries(this.L);}}
/* the mesh (toon, or metal) and its ink; the shapes are made once per name */
function supMesh(g,name,build,o={}){let S=SUPG[name];if(!S){const K=new SupKit();build(K);const geo=K.geo(),ink=new THREE.BufferGeometry();ink.setAttribute('position',geo.attributes.position);smoothSeamNormals(ink);S=SUPG[name]={geo,ink};}
  const M=machMats(),w=new THREE.Group(),m=new THREE.Mesh(S.geo,o.metal?machMetal():M.toon);m.castShadow=m.receiveShadow=true;w.add(m);if(o.ink!==false){const k=new THREE.Mesh(S.ink,supInk(o.ink||.009));k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};w.add(k);}g.add(w);return w;}
var SUP_INK={};function supInk(w){if(!SUP_INK[w]){SUP_INK[w]=TOOL_INK.clone();SUP_INK[w].uniforms.uW.value=w;}return SUP_INK[w];}

/* ================= the crate and the sacks ================= */
const CR_W=0xc98a4c,CR_L=0xdca163,CR_D=0x8f5a2c,CR_I=0x4a4e57;
{const A=(id,o)=>Object.assign(ITEM_BY[id],o);
 A('fcrate',{price:40,make(rec){const g=new THREE.Group(),lid=new THREE.Group(),box=new THREE.Group();
   supMesh(g,'crate',K=>{const W=.72,y0=.05,sl=[.115,.255,.395,.535];K.b(W-.05,.05,W-.05,CR_D,0,.055,0);
     /* slats all round, with a gap between them; corner posts, a frame at the foot and the top */for(const[i,y]of sl.entries())for(const s of[-1,1]){const c=i%2?CR_L:CR_W;K.b(W-.07,.118,.030,c,0,y,s*(W/2-.03));K.b(.030,.118,W-.07,i%2?CR_W:CR_L,s*(W/2-.03),y,0);}
     for(const x of[-1,1])for(const z of[-1,1]){K.b(.085,.60,.085,CR_D,x*(W/2-.035),.32,z*(W/2-.035));/* iron corners with a nail in them */for(const y of[.075,.565]){K.b(.098,.055,.098,CR_I,x*(W/2-.035),y,z*(W/2-.035),0,0,0,.008);K.s(.011,0xd8dce4,x*(W/2-.035),y,z*(W/2+.014),1,1,1,6);K.s(.011,0xd8dce4,x*(W/2+.014),y,z*(W/2-.035),1,1,1,6);}}
     for(const s of[-1,1]){/* a cross plank and a rope handle on each side */K.b(.030,.50,.075,CR_D,s*(W/2-.008),.32,0,s*.62,0,0);K.tube([[s*(W/2+.012),.47,-.12],[s*(W/2+.055),.44,-.10],[s*(W/2+.070),.395,0],[s*(W/2+.055),.44,.10],[s*(W/2+.012),.47,.12]],.013,0xe8cf96,12,6);for(const z of[-.12,.12])K.s(.022,0xd9bb78,s*(W/2+.012),.47,z,1,1,1,10);}
     /* a painted board on the front: an apple */K.b(.30,.27,.018,0xfff0d2,0,.325,W/2-.008,0,0,0,.006);K.s(.066,0xd8403a,-.030,.315,W/2+.002,1,1.12,.16);K.s(.066,0xd8403a,.030,.315,W/2+.002,1,1.12,.16);K.b(.012,.050,.010,CR_D,.004,.400,W/2+.006,0,0,-.18,.003);K.s(.030,0x5faa4a,.040,.408,W/2+.004,1.25,.55,.28,10);K.s(.012,0xffd9c8,-.050,.345,W/2+.013,.9,1.5,.4,8);
     /* straw to lie on */K.b(W-.14,.05,W-.14,0xe9c764,0,.335,0,0,0,0,.02);for(let i=0;i<18;i++){const a=i*2.39996,q=.26*Math.sqrt((i+.5)/18);K.c(.010,.13,i%3?0xf4d985:0xcfa742,q*Math.cos(a),.366,q*Math.sin(a),1.35,a*3.1,.25*Math.sin(i*7),.004,5);}});
   lid.position.set(0,.625,-.33);g.add(lid);supMesh(lid,'cratelid',K=>{for(let i=0;i<4;i++)K.b(.735,.036,.168,i%2?CR_L:CR_W,0,.018,.088+i*.179);for(const x of[-.24,.24])K.b(.075,.026,.66,CR_D,x,.047,.355);for(const x of[-.24,.24])for(const z of[.09,.27,.45,.62])K.s(.010,0xd8dce4,x,.062,z,1,1,1,6);K.b(.10,.030,.040,CR_I,0,.016,.722,0,0,0,.006);});
   g.add(box);box.visible=false;supOpen(g,rec,box,(i,W)=>W.position.set(-.215+.143*(i%4),.375+.045*(i>>2===0),-.20+.20*(i>>2)),e=>{lid.rotation.x=-1.95*e;},.02);return g;}});
 A('fpallet',{price:60,make(rec){const g=new THREE.Group(),box=new THREE.Group(),sk=[];supMesh(g,'pallet',K=>{for(const x of[-.44,0,.44])K.b(.10,.085,.92,CR_D,x,.045,0);for(let i=0;i<5;i++)K.b(1.06,.034,.150,i%2?CR_L:CR_W,0,.104,-.39+i*.195);for(const x of[-.44,0,.44])for(let i=0;i<5;i++)K.s(.010,0xd8dce4,x,.122,-.39+i*.195);});
   /* four open sacks, each with a stripe of its own; the seeds stand in their mouths */[[-.25,-.21,0xd8403a],[.25,-.21,0x4a8fc4],[-.25,.23,0x5faa4a],[.25,.23,0xe8a52c]].forEach(([x,z,c],i)=>{const w=supMesh(g,'sack'+i,K=>supSack(K,c,i));w.position.set(x,.121,z);w.rotation.y=[.10,-.14,-.06,.16][i];sk.push(w);});
   g.add(box);box.visible=true;supOpen(g,rec,box,(i,W)=>{const s=i%4,n=Math.floor(i/4),a=n*2.094+s*.8;W.position.set([-.25,.25,-.25,.25][s]+.068*Math.cos(a),.555,[-.21,-.21,.23,.23][s]+.068*Math.sin(a));W.rotation.set(.25*Math.sin(a*2),a,.12);W.scale.multiplyScalar(.95);},(e,v)=>{sk.forEach((w,i)=>{const q=v*.012*(i%2?1:-1);w.scale.set(1+.05*e-q,1-.06*e+q,1+.05*e-q);});},0,1);return g;}});}
/* a sack of coarse cloth: a soft square body, a stripe round it, the mouth rolled over */
function supSack(K,col,i){const S=(r,y,n=3.2)=>BTH.sup(r,r*.94,y,n,40),C=i%2?0xd8bd86:0xe0c793,wob=(R,k)=>R.map((r,j)=>r.map((p,t)=>{const a=t/40*6.283,q=1+k*(.030*Math.sin(a*5+j*.8+i)+.018*Math.sin(a*3-j+i*2));return[p[0]*q,p[1],p[2]*q];}));
  const B=wob([S(.02,.004),S(.165,.006),S(.205,.030),S(.232,.095),S(.240,.17)],1),B2=wob([S(.2405,.17),S(.2395,.245)],1),T=wob([S(.2395,.245),S(.226,.32),S(.200,.375),S(.182,.405,2.6)],1);K.add(BTH.loft(B),C);K.add(BTH.loft(B2),col);K.add(BTH.loft(T),C);
  /* the roll, the inside and a heap of seeds in it */const R=[];for(let q=0;q<=8;q++){const a=-1.9+q/8*4.4;R.push(BTH.sup(.188-.032*Math.sin(a),.180-.032*Math.sin(a),.415-.030*Math.cos(a)*1.05,2.5,40));}K.add(BTH.loft(R),0xf0dcae);K.add(new THREE.SphereGeometry(.165,24,10,0,6.284,0,1.5),0x9a6a34,0,.362,0,0,0,0,1,.36,.96);
  for(let q=0;q<26;q++){const a=q*2.39996,r=.135*Math.sqrt((q+.5)/26);K.s(.016,q%3?0xc9924a:0xe8c06a,r*Math.cos(a),.362+.060*Math.sqrt(Math.max(0,1-(r/.165)**2)),r*Math.sin(a),1.2,.7,.8);}
  /* a wheat ear stamped on the front */K.b(.008,.10,.006,0x7a5426,0,.115,.2215,.10,0,0,.002);for(let q=0;q<3;q++)for(const s of[-1,1])K.s(.013,0x7a5426,s*.016,.110+q*.022,.2235,.55,1.1,.35);}
/* opens (and shows what's in it) while its panel is up, like the fridge door: pose(e how far, v how fast) */
function supOpen(g,rec,box,at,pose,gap,always){let e=0,v=0,l=0,ver=-1,try0=0,was=false,id=null;g.userData.anim=t=>{const dt=Math.min(.05,Math.max(0,t-l));l=t;const open=!!(rec&&rec.fid&&FR.fid===rec.fid);v+=((open?1:0)-e)*(open?80:110)*dt;v*=Math.pow(open?.002:.0002,dt);e+=v*dt;if(e<0&&!always){e=0;v=0;}
    if(was!==open){was=open;supBoxSound(rec.type,open);}pose(e,v);const see=always||e>gap;box.visible=see;if(see&&rec&&rec.fid&&(ver!==FR.v||id!==rec.fid||try0&&t>try0)){ver=FR.v;id=rec.fid;try0=frFill(box,rec.fid,at)?0:t+.4;}};g.userData.anim(0);}
function supBoxSound(type,open){try{if(type==='fcrate'){if(open){sample('lum-creak',{rate:1.5,g:.22,dur:.5});sample('foley-wood-slide',{rate:1.2,g:.35});}else sample('impact-medium-soft',{at:.14,rate:1.15,g:.45});}else sample('foley-fabric-slide',{rate:open?1.15:.95,g:.45});}catch(e){}}

/* ================= water: pipes, the gauge panel, and what needs it ================= */
var WATER_USE={sink:1,toilet:1,bathtub:1,shower:1},WTR={t:0,pipes:new Map(),wet:new Set(),load:new Map(),sig:'',n:0};
const DROP_SVG='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3c4 6 8 10 8 14.500a8 8 0 0 1-16 0C6 13 10 9 14 3Z" fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M10 17.500a4 4 0 0 0 3 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const PIPE_D=[[1,0],[0,1],[-1,0],[0,-1]],sqKey=(lot,l,x,y)=>lot+'|'+l+'|'+x+','+y,sqOf=rec=>{const c=itemC(rec);return[Math.floor(c[0]*3+1e-4),Math.floor(c[1]*3+1e-4)];};
/* the squares a thing covers */
function sqList(rec){const f=footRect(rec),L=[];for(let x=Math.round(f.x0*3);x<Math.round(f.x1*3);x++)for(let y=Math.round(f.y0*3);y<Math.round(f.y1*3);y++)L.push([x,y]);return L;}
/* which of the four sides of square (x, y) join something (extra: squares about to get a pipe) */
function pipeMask(lot,l,x,y,extra){let m=0;PIPE_D.forEach(([a,b],i)=>{const k=sqKey(lot,l,x+a,y+b);if(WTR.pipes.has(k)||WTR.dev.has(k)||extra&&extra.has(k))m|=1<<i;/* 16 up: a thing is there, the pipe reaches in under it; 256 up: a gauge panel, right to its main */const d=!WTR.pipes.has(k)&&!(extra&&extra.has(k))&&WTR.dev.get(k);if(d)m|=(state.items[d]?.type==='fgauge'?256:16)<<i;});return m;}
WTR.dev=new Map();
function tapIndex(){const P=new Map(),dev=new Map(),G=[],wet=new Set(),load=new Map();
  for(const k in state.items){const r=state.items[k];if(r.bp||!r.lot)continue;const d=ITEM_BY[r.type];if(!d)continue;if(d.pipe){const[x,y]=sqOf(r);P.set(sqKey(r.lot,r.l||0,x,y),{key:k,r,lot:r.lot,l:r.l||0,x,y,m:0,up:0});}
    else if(WATER_USE[r.type]||r.type==='fgauge'){const L=sqList(r);for(const[x,y]of L)dev.set(sqKey(r.lot,r.l||0,x,y),k);if(r.type==='fgauge')G.push([k,r,L]);}}
  WTR.pipes=P;WTR.dev=dev;const n1=m=>(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1);
  for(const p of P.values())p.m=pipeMask(p.lot,p.l,p.x,p.y);
  /* a storey up: the pipe right above, if one of the two ends there, or a thing that wants water standing over it with no pipe of its own */
  for(const p of P.values()){const q=P.get(sqKey(p.lot,p.l+1,p.x,p.y));if(q&&(n1(p.m)<2||n1(q.m)<2)){p.up=1;q.dn=1;}else if(!q&&n1(p.m)<2){const d=dev.get(sqKey(p.lot,p.l+1,p.x,p.y));if(d){p.up=2;p.over=d;}}}
  /* from every gauge panel along its pipes; panels on the same pipes share the count */
  const seen=new Set();for(const[gk,r,L]of G){if(load.has(gk))continue;const fed=new Set(),mains=[gk],Q=[],go=k=>{const p=P.get(k);if(p&&!seen.has(k)){seen.add(k);Q.push(p);}},touch=k=>{const d=dev.get(k);if(!d)return;const t=state.items[d].type;if(t==='fgauge'){if(!mains.includes(d)){mains.push(d);for(const[x,y]of sqList(state.items[d]))round(state.items[d],x,y);}}else fed.add(d);};
    const round=(r,x,y)=>{const l=r.l||0;go(sqKey(r.lot,l,x,y));for(const[a,b]of PIPE_D){const k=sqKey(r.lot,l,x+a,y+b);go(k);touch(k);}};for(const[x,y]of L)round(r,x,y);
    while(Q.length){const p=Q.pop();touch(sqKey(p.lot,p.l,p.x,p.y));for(const[a,b]of PIPE_D){const k=sqKey(p.lot,p.l,p.x+a,p.y+b);go(k);touch(k);}if(p.up===1)go(sqKey(p.lot,p.l+1,p.x,p.y));if(p.dn)go(sqKey(p.lot,p.l-1,p.x,p.y));if(p.up===2)fed.add(p.over);}
    for(const d of fed)wet.add(d);for(const m of mains)load.set(m,fed.size);}
  WTR.wet=wet;WTR.load=load;plumbIndex(P,dev);for(const p of P.values()){const o=objs.items.get(p.key);if(o&&o.userData.pipeSet)o.userData.pipeSet(p.m,p.up);}}
/* on somebody else's planet the water simply runs */
const tapMine=()=>dnaMine()||state.visit==='store';
/* in-game hours until rec can be used again, 0 = ready */
function tapWait(rec,key){if(rec.wt==null||!tapMine()||WTR.wet.has(key))return 0;const D=dayLen(),w=orbNow()-rec.wt;return w<0||w>=D?0:(D-w)/D*24;}
function tapReady(rec,key){if(!WATER_USE[rec.type])return true;tapIndex();const h=tapWait(rec,key);if(h<=0)return true;toast(`${ITEM_BY[rec.type].name}: no water for another ${Math.ceil(h)} h · pipes from a gauge panel end the wait`);try{sample('props-drip',{rate:.8,g:.4});sample('mechanical-latch-light',{rate:.9,g:.2});}catch(e){}return false;}
function tapUsed(rec,key){if(!WATER_USE[rec.type]||!tapMine())return;if(WTR.wet.has(key)){if(rec.wt!=null)delete rec.wt;return;}rec.wt=orbNow();save();}
function tapLine(rec,key){if(!WATER_USE[rec.type]||!tapMine())return'';if(WTR.wet.has(key))return`<small class="pwOn wtOn">${DROP_SVG}Running water</small>`;const h=tapWait(rec,key);return`<small class="pwOff">${DROP_SVG}${h>0?`Ready in ${Math.ceil(h)} h`:'No pipes · once every 24 h'}</small>`;}
function tapTip(T){return T&&T.it?tapLine(T.it,T.key):'';}
{const u0=needUse;needUse=function(){if(HS.ask||(fp&&fp.hs))return u0();const T=needThing();if(!T||!WATER_USE[T.it.type])return u0();if(!tapReady(T.it,T.key))return true;const r=u0();if(r)tapUsed(T.it,T.key);return r;};}
/* its little line in the build menu's popup too */
{const f0=openPop;openPop=function(o,x,y){const r=f0(o,x,y);try{const k=o.userData.key,rec=o.userData.kind==='items'&&state.items[k];if(rec&&!rec.bp&&(WATER_USE[rec.type]||rec.type==='fgauge')&&popSel){tapIndex();const h=rec.type==='fgauge'?gaugeLine(k):tapLine(rec,k);if(h&&!$('popB').querySelector('.wtP')){$('popB').insertAdjacentHTML('afterbegin',`<p class="wtP">${h}</p>`);if($('pop').hidden){$('pop').hidden=false;popPlace(x,y);}}}}catch(e){console.warn(e);}return r;};}
function gaugeLine(k){const n=WTR.load.get(k)||0;return`<small class="${n?'pwOn wtOn':'pwOff'}">${DROP_SVG}${n?`Water for ${n} thing${n>1?'s':''}`:'Not joined to anything yet'}</small>`;}
/* ---- the pipe: copper, with a brass collar where pieces meet. In lot directions, whatever way the piece is turned ---- */
const PIPE_Y=.075,PIPE_R=.046,PIPE_C=0xd9824e,PIPE_B=0xe9bb52,PIPE_DARK=0xa85c34;
function pipeShape(K,m,up,R0){const PIPE_R=R0||.046,H=1/3,y=PIPE_Y,n=(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1),ax=i=>[PIPE_D[i][0],PIPE_D[i][1]],ang=i=>Math.atan2(PIPE_D[i][0],PIPE_D[i][1]);
  /* a stretch from distance a to b along side i, and a collar at c */const run=(i,a,b,r=PIPE_R,c=PIPE_C)=>{const[u,v]=ax(i),q=(a+b)/2;K.add(new THREE.CylinderGeometry(r,r,b-a,18,1,r===PIPE_R).rotateX(Math.PI/2).rotateY(ang(i)),c,u*q,y,v*q);},ring=(i,c,w=.045,r=PIPE_R+.014)=>run(i,c-w/2,c+w/2,r,PIPE_B),foot=(x,z)=>{K.b(.030,y,.10,PIPE_DARK,x,y/2,z,0,0,0,.006);};
  const S=[0,1,2,3].filter(i=>m>>i&1),E=i=>m>>(i+8)&1?H*2:m>>(i+4)&1?H+.075:H+.002;for(const i of S)if(m>>(i+4)&17)ring(i,H-.02,.05);
  if(n===2&&S[1]-S[0]!==2&&!up){/* round the corner in one bend */const[a,b]=S,[u,v]=ax(a),[p,q]=ax(b),c=[u+p,v+q],B=.20,P=[];for(let k=0;k<=10;k++){const w=k/10*Math.PI/2,s=1-Math.sin(w),t=1-Math.cos(w);P.push([u*B*s+p*B*t,y,v*B*s+q*B*t]);}K.tube(P,PIPE_R,PIPE_C,16);for(const i of S){run(i,B-.005,E(i));ring(i,B);}return;}
  if(n===2&&S[1]-S[0]===2&&!up){run(S[0],0,E(S[0]));run(S[1],0,E(S[1]));const[u,v]=ax(S[0]);K.add(new THREE.TorusGeometry(PIPE_R+.004,.012,10,20).rotateY(ang(S[0])),PIPE_B,0,y,0);return;}
  if(!n&&!up){/* on its own: a short piece, capped */run(0,0,.20);run(2,0,.20);for(const i of[0,2]){ring(i,.205,.05,PIPE_R+.016);K.s(PIPE_R+.006,PIPE_B,PIPE_D[i][0]*.23,y,0,.6,1,1);}return;}
  for(const i of S){run(i,0,E(i));ring(i,.105,.05);}
  K.s(.076,PIPE_B,0,y,0);
  if(up){K.c(PIPE_R,WALL_H+.02,PIPE_C,0,y+WALL_H/2,0);K.c(PIPE_R+.014,.05,PIPE_B,0,y+.11,0);K.c(PIPE_R+.014,.05,PIPE_B,0,WALL_H/2,0);K.c(PIPE_R+.030,.020,PIPE_B,0,WALL_H-.05,0);}
  else if(n===1){/* the end of the line: a little red tap wheel */K.c(.016,.085,PIPE_B,0,y+.09,0);K.t(.050,.011,0xd8403a,0,y+.135,0,Math.PI/2,0,0,Math.PI*2,20);K.b(.095,.012,.014,0xd8403a,0,y+.135,0,0,0,0,.003);K.b(.014,.012,.095,0xd8403a,0,y+.135,0,0,0,0,.003);K.s(.016,0xffe6a8,0,y+.142,0);}}
var pipeCols=()=>[PIPE_C,PIPE_B],pipeLook=null;/* 13zx-factory: pipes in styles */
function pipeModel(m,up,lk){if(pipeLook){const q=pipeLook(m,up,lk);if(q)return q;}const g=new THREE.Group();supMesh(g,`pipe${m},${up?1:0}`,K=>pipeShape(K,m,up?1:0),{metal:true,ink:.008});return g;}
/* is this model the one standing in the world (or inside the one that does: styles, 13zx-power) */function supMine(g){const o=objs.items.get(g.userData.key);return !!o&&(o===g||o.userData.zxo===g);}
/* the pictures on the dials */
function dialTex(){if(WTR.dial)return WTR.dial;const c=cv(256,256,(x,w,h)=>{x.fillStyle='#fff6de';x.fillRect(0,0,w,h);x.translate(128,128);x.lineWidth=16;const a0=Math.PI*.80,a1=Math.PI*2.20;for(const[p,q,k]of[[0,.18,'#ff6a4a'],[.18,.8,'#6fcf62'],[.8,1,'#ffc83a']]){x.beginPath();x.arc(0,0,92,a0+(a1-a0)*p,a0+(a1-a0)*q);x.strokeStyle=k;x.stroke();}
    x.strokeStyle='#14112b';x.lineCap='round';for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10,r=i%5?80:70;x.lineWidth=i%5?5:9;x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);x.lineTo(Math.cos(a)*100,Math.sin(a)*100);x.stroke();}
    x.fillStyle='#3a9bdc';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(0,34);x.bezierCurveTo(22,62,24,86,0,88);x.bezierCurveTo(-24,86,-22,62,0,34);x.fill();x.stroke();});return WTR.dial=tex(c);}
Object.assign(ITEM_BY.fgauge,{name:'Gauge panel',price:90,make(rec){const g=new THREE.Group();
  supMesh(g,'gaugeB',K=>{const E=0x4f8f94,Ed=0x35686d;for(const x of[-.44,.44]){K.b(.075,1.16,.075,CR_I,x,.60,-.02);K.b(.15,.035,.26,CR_I,x,.018,0);for(const z of[-.09,.09])K.s(.014,0xd8dce4,x,.038,z);}
    /* the enamel board, riveted */K.b(1.00,.60,.055,E,0,1.02,0,0,0,0,.022);K.b(.92,.52,.012,Ed,0,1.02,.026,0,0,0,.005);for(const x of[-.46,.46])for(const y of[.76,1.28])K.s(.015,0xf2d58a,x,y,.030);K.b(1.06,.040,.13,CR_I,0,1.335,.01);});
  supMesh(g,'gaugeP',K=>{/* the main: out of the ground, up to the valve, a pipe to each dial, and out along the floor both ways */const C=PIPE_C,B=PIPE_B,z=.055;K.c(.062,.56,C,0,.28,z);K.c(.090,.030,B,0,.015,z);K.c(.078,.045,B,0,.13,z);K.s(.095,B,0,.50,z);K.c(.050,.18,B,0,.50,z+.10,Math.PI/2);
    K.tube([[0,.52,z],[0,.63,z],[0,.70,z],[0,.76,z]],.034,C,10);for(const s of[-1,1]){K.tube([[0,.50,z],[s*.14,.50,z],[s*.27,.51,z],[s*.325,.58,z],[s*.33,.70,z],[s*.33,.84,z]],.024,C,26);K.c(.032,.030,B,s*.33,.78,z);}
    /* the dials' rims */K.t(.185,.024,B,0,1.03,.052,0,0,0,Math.PI*2,40);for(const s of[-1,1])K.t(.098,.017,B,s*.33,.95,.050,0,0,0,Math.PI*2,30);K.c(.040,.030,B,.33,1.19,.045,Math.PI/2);K.b(.20,.050,.010,0xfff0d2,-.33,1.20,.036,0,0,0,.004);for(let i=0;i<4;i++)K.b(.022,.022,.006,[0xd8403a,0xe8a52c,0x5faa4a,0x4a8fc4][i],-.39+i*.040,1.20,.043,0,0,0,.002);},{metal:true});
  /* along the floor to both sides: shown with the pipes */{const u=supMesh(g,'gaugeU',K=>{for(const s of[-1,1]){K.add(new THREE.CylinderGeometry(PIPE_R,PIPE_R,.50,18).rotateZ(Math.PI/2),PIPE_C,s*.25,PIPE_Y,0);K.add(new THREE.CylinderGeometry(PIPE_R+.014,PIPE_R+.014,.045,18).rotateZ(Math.PI/2),PIPE_B,s*.22,PIPE_Y,0);}},{metal:true});u.userData.under=1;}
  /* the valve wheel you'd love to turn */const wh=new THREE.Group();wh.position.set(0,.50,.255);g.add(wh);supMesh(wh,'gaugeW',K=>{K.t(.115,.018,0xd8403a,0,0,0,0,0,0,Math.PI*2,30);for(let i=0;i<3;i++)K.b(.022,.22,.020,0xd8403a,0,0,0,0,0,i*Math.PI/3,.006);K.s(.032,PIPE_B,0,0,.006);});
  const nd=[],fm=WTR.fm||(WTR.fm=new THREE.MeshBasicMaterial({map:dialTex()}));for(const[x,y,r]of[[0,1.03,.180],[-.33,.95,.094],[.33,.95,.094]]){const f=new THREE.Mesh(new THREE.CircleGeometry(r,40),fm);f.position.set(x,y,.047);g.add(f);const n=new THREE.Group();n.position.set(x,y,.060);n.scale.setScalar(r/.180);g.add(n);supMesh(n,'gaugeN',K=>{K.b(.017,.150,.008,0x14112b,0,.055,0,0,0,0,.003);K.c(.020,.014,0xd8403a,0,0,.004,Math.PI/2);},{ink:false});nd.push(n);}
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.030,18,12),new THREE.MeshBasicMaterial({color:0x3a4450,toneMapped:false}));lamp.position.set(.33,1.19,.060);g.add(lamp);
  let a=[-2.1,-2.1,-2.1],l=0,w=0,had=0,kick=0;const ph=Math.random()*9;g.userData.anim=t=>{const dt=Math.min(.1,Math.max(0,t-l));l=t;const k=supMine(g)?WTR.load.get(g.userData.key)||0:rec&&rec.lot?0:3;if(k!==had){if(k>had&&l>1)kick=1;had=k;}kick=Math.max(0,kick-dt*.8);
    /* the needle climbs with every thing it feeds (into the yellow from nine on), and never sits quite still */const T0=k?-1.45+2.9*(1-Math.exp(-k*.34)):-2.12,J=k?.030*Math.sin(t*9+ph)+.022*Math.sin(t*23+ph)+.5*kick*Math.sin(t*14):.006*Math.sin(t*2);a[0]+=(T0-a[0])*Math.min(1,dt*3);a[1]+=((k?-.3+.55*Math.sin(t*.9+ph):-2.12)-a[1])*Math.min(1,dt*3);a[2]+=((k?.35+.35*Math.sin(t*1.4+ph*2):-2.12)-a[2])*Math.min(1,dt*3);
    nd.forEach((n,i)=>{n.rotation.z=-(a[i]+J*(i?1.6:1));});w+=dt*kick*4;wh.rotation.z=w;lamp.material.color.set(k?0x7dff6a:0xff5a3a).multiplyScalar(k?1.15+.15*Math.sin(t*3):.55+.45*((t*1.2)%1<.5));};g.userData.anim(0);return g;}});
{const add=x=>{ITEMS.push(x);ITEM_BY[x.id]=x;};
 add({id:'fwpipe',name:'Water pipe',cat:'home',th:'earth',price:5,skill:'f2',pipe:1,over:1,quarter:1,make(rec){const g=new THREE.Group(),T=new THREE.Group();g.add(T);T.rotation.y=-((rec&&rec.rot)||0)*Math.PI/2;let sig='';const set=(m,up)=>{const s=m+','+(up?1:0);if(s===sig)return;sig=s;T.clear();T.add(pipeModel(m,up,rec&&rec.lk));};g.userData.pipeSet=set;/* out of sight = out of the scene, so nothing aims at it either */g.userData.pipeShow=on=>{if(on!==!!T.parent){if(on)g.add(T);else g.remove(T);}};if(rec&&rec.lot&&!WTR.show)g.remove(T);const p=rec&&rec.lot&&rec.gx!=null?WTR.pipes.get(sqKey(rec.lot,rec.l||0,...sqOf(rec))):null;if(rec&&rec.lot)WTR.t=0;set(p?p.m:rec&&rec.lot?0:5,p?p.up:0);/* shaped as before when the lot is redrawn */return g;}});
 /* ---- the small belts ---- */
 for(const[id,name,price,kind]of[['sbelt','Small belt',15,'s'],['sbturnl','Small belt turn (left)',20,'l'],['sbturnr','Small belt turn (right)',20,'r']])add({id,name,cat:'home',th:'earth',price,skill:'fs',sbelt:kind,quarter:1,make(){const g=new THREE.Group();supMesh(g,'sb'+kind,K=>sbShape(K,kind));supMesh(g,'sbm'+kind,K=>sbMetal(K,kind),{metal:true,ink:.006});const m=new THREE.Mesh(sbSurface(kind),sbMat());m.receiveShadow=true;g.add(m);return g;}});}
BCATS.push(['supply','Supply']);BROOMS.supply=[['spkeep','Storage',['fcrate','fpallet']],['spwater','Water',['fwpipe','fgauge']],['spbelt','Small belts',['sbelt','sbturnl','sbturnr']]];BEMPTY.supply='Unlock Supply builds in the skill tree: press K';
setTimeout(()=>{for(const k of['fcrate','fpallet','fwpipe','fgauge','sbelt','sbturnl','sbturnr','shower'])try{iconFor(ITEM_BY[k]);}catch(e){}try{renderTray();}catch(e){}},0);

/* ---- laying pipes: press and drag along the floor ---- */
function pipeDown(){const def=ITEM_BY[itemType];if(!def?.pipe||moving||!hover||hover.free||!hover.rec||hover.why==='notyours')return false;const r=hover.rec,[x,y]=sqOf(r);tapIndex();drag={type:'pipe',lot:r.lot,l:lvl,L:[],S:new Set(),x,y,cx:pointer?.x,cy:pointer?.y};hl.visible=false;pipeAdd(x,y);pipeGhost();return true;}
function pipeAdd(x,y){const D=drag,F=LF.get(D.lot);if(!F||x<0||y<0||x>=F.w*3||y>=F.h*3)return;const k=sqKey(D.lot,D.l,x,y);if(D.S.has(k))return;D.S.add(k);if(!WTR.pipes.has(k))D.L.push([x,y]);}
/* the run goes from where you pressed to the pointer with one corner at most (never a staircase); it starts out the way you first dragged, and dragging back shortens it */
function pipeMove(){const D=drag,P=pickLot();if(!P||P.lot!==D.lot)return;const x=Math.floor(P.gi*3),y=Math.floor(P.gj*3);if(x===D.ex&&y===D.ey)return;D.ex=x;D.ey=y;const a=x-D.x,b=y-D.y;if(!a&&!b)D.h=null;else if(D.h==null||!a||!b)D.h=Math.abs(a)>=Math.abs(b);
  D.L=[];D.S=new Set();pipeAdd(D.x,D.y);const go=(n,f)=>{for(let i=1;i<=Math.abs(n);i++)f(i*Math.sign(n));};if(D.h){go(a,i=>pipeAdd(D.x+i,D.y));go(b,i=>pipeAdd(x,D.y+i));}else{go(b,i=>pipeAdd(D.x,D.y+i));go(a,i=>pipeAdd(D.x+i,y));}pipeGhost();}
/* right click with pipes in hand: that piece comes out (into the storage, like everything) */
function pipeOut(){if(tool!=='item'||!ITEM_BY[itemType]?.pipe||moving)return false;const P=pickLot();if(!P)return true;tapIndex();const p=WTR.pipes.get(sqKey(P.lot,lvl,Math.floor(P.gi*3),Math.floor(P.gj*3)));if(p){begin();changed();del('items',p.key);commit();tapIndex();try{sample('mechanical-latch-light',{rate:.85,g:.3});}catch(e){}keepPlacing();}return true;}
const pipeHave=()=>{const p=ITEM_BY.fwpipe.price;return stored('fwpipe')+(p?Math.floor(state.credits/p):1e9);};
function pipeGhost(){const D=drag,F=LF.get(D.lot),have=pipeHave();clearGhost();D.L.forEach(([x,y],i)=>{const o=ghostReal(pipeModel(pipeMask(D.lot,D.l,x,y,D.S),0,styNew(ITEM_BY.fwpipe).lk),i>=have),rec={lot:D.lot,l:D.l,i:Math.floor(x/3),j:Math.floor(y/3),gx:(x+.5)/3,gy:(y+.5)/3};frameOnLot(o,F,rec.gx,rec.gy,lotY(rec)+.01,0);ghost.add(o);});}
function pipeUp(D){clearGhost();hoverKey='~';const F=LF.get(D.lot),have=pipeHave(),L=D.L.slice(0,Math.max(0,have));if(!D.L.length){const p=WTR.pipes.get(sqKey(D.lot,D.l,D.x,D.y)),o=p&&objs.items.get(p.key);if(o){/* a click on a laid pipe: its menu */setTool('pick');openPop(o,D.cx||innerWidth/2,D.cy||innerHeight/2);return;}updateHover();return;}if(!L.length){toast(`Not enough credits · a pipe costs ₵${ITEM_BY.fwpipe.price}`);updateHover();return;}
  begin();changed();let paid=0;const q=v=>Math.round(v*1e6)/1e6;for(const[x,y]of L){const rec={lot:D.lot,l:D.l,type:'fwpipe',...styNew(ITEM_BY.fwpipe),rot:0,gx:q((x+.5)/3),gy:q((y+.5)/3)};[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);const key=itemKeyFor(rec);if(state.items[key])continue;if(stored('fwpipe')>0)state.storage.fwpipe--;else{state.credits-=ITEM_BY.fwpipe.price;paid+=ITEM_BY.fwpipe.price;}state.items[key]=rec;addObj('items',key,rec);}
  tapIndex();commit();try{sample('mechanical-latch-light',{rate:1.2,g:.3});if(L.length>2)sample('mechanical-ratchet-heavy',{at:.06,rate:1.6,g:.18,dur:.3});}catch(e){}toast(`${L.length} pipe${L.length>1?'s':''}${paid?` · ₵${fmt(paid)}`:''}${L.length<D.L.length?' · not enough credits for the rest':''}`,true);renderTray();keepPlacing();}

/* ================= small conveyor belts ================= */
const SB_Y=.80,SB_W=.175,SB_V=.42,SB_GAP=.36,SB_END=.175,SB_S=.133;/* height of the belt, half its width, metres a second, between two plates, from the last plate's middle to the end, the plate's size */
var SBT={nodes:new Map(),sq:new Map(),fr:new Map(),t:0,s:0,g:null,dr:new Map(),dirty:0,miss:{},mat:null};
/* the way through a small belt, in its own frame (y up, in at z = -1/3, ahead is +z, local +x is its left): a line or a quarter circle; sbAt: position and heading at p (0..1) */
const SB_H=1/3,sbRoute=kind=>kind==='s'?{len:2*SB_H}:{c:kind==='l'?SB_H:-SB_H,a0:kind==='l'?Math.PI:0,a1:Math.PI/2,len:Math.PI/2*SB_H};
function sbAt(r,p){if(r.c==null)return[0,-SB_H+2*SB_H*p,0];const a=r.a0+(r.a1-r.a0)*p,d=Math.sign(r.a1-r.a0);return[r.c+Math.cos(a)*SB_H,-SB_H+Math.sin(a)*SB_H,Math.atan2(-Math.sin(a)*d,Math.cos(a)*d)];}
/* a cross-section [across, up] carried along the piece's route */
function sbSweep(kind,prof,closed=true){const R=sbRoute(kind),n=kind==='s'?1:12,rings=[];for(let i=0;i<=n;i++){const[x,z,h]=sbAt(R,i/n),nx=Math.cos(h),nz=-Math.sin(h);rings.push(prof.map(([u,y])=>[x+nx*u,y,z+nz*u]));}
  const P=[],q=(a,b,c,d)=>P.push(...a,...c,...b,...b,...c,...d),m=prof.length;for(let i=0;i<n;i++)for(let k=0;k<m-(closed?0:1);k++)q(rings[i][k],rings[i][(k+1)%m],rings[i+1][k],rings[i+1][(k+1)%m]);
  if(closed)for(const[r,f]of[[rings[0],1],[rings[n],0]])for(let k=1;k+1<m;k++)f?P.push(...r[0],...r[k],...r[k+1]):P.push(...r[0],...r[k+1],...r[k]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;}
const sbCirc=(u,y,r,n=10)=>[...Array(n)].map((_,i)=>{const a=-i/n*Math.PI*2;return[u+r*Math.cos(a),y+r*Math.sin(a)];});
function sbShape(K,kind){const w=SB_W+.028,y=SB_Y;/* cream enamel trough with rounded shoulders, a red pinstripe */K.add(sbSweep(kind,[[-w,y+.010],[w,y+.010],[w+.012,y-.006],[w+.010,y-.055],[w-.030,y-.095],[-w+.030,y-.095],[-w-.010,y-.055],[-w-.012,y-.006]]),0xfff2d8);for(const s of[-1,1])K.add(sbSweep(kind,[[s*(w+.010),y-.028],[s*(w+.024),y-.028],[s*(w+.022),y-.044],[s*(w+.009),y-.044]].slice()[s>0?'slice':'reverse']()),0xd8403a);}
function sbMetal(K,kind){const w=SB_W+.022,y=SB_Y,[x,z,h]=sbAt(sbRoute(kind),.5),B=0xe9bb52,D=0x6a6f7a;for(const s of[-1,1])K.add(sbSweep(kind,sbCirc(s*w,y+.030,.0125)),B);/* the rails */
  /* one slim leg in the middle on a round foot */K.c(.024,y-.10,0xd6dae2,x,(y-.09)/2,z);K.c(.110,.020,0xd6dae2,x,.012,z,0,0,0,.100,28);K.c(.050,.040,0xd6dae2,x,.036,z,0,0,0,.028,20);K.c(.036,.026,B,x,.30,z);K.add(new THREE.CylinderGeometry(.095,.030,.07,20),0xd6dae2,x,y-.125,z);
  for(const p of[.12,.5,.88]){const[a,b,q]=sbAt(sbRoute(kind),p);for(const s of[-1,1])K.c(.008,.030,B,a+Math.cos(q)*s*w,y+.014,b-Math.sin(q)*s*w,0,0,0,.008,8);}}
/* the moving belt: dark scales, like at a sushi bar */
function sbMat(){if(SBT.mat)return SBT.mat;const c=cv(128,128,(x,w,h)=>{x.fillStyle='#35323c';x.fillRect(0,0,w,h);for(let j=-1;j<=4;j++)for(let i=-1;i<=2;i++){const cx=(i+(j%2?.5:0))*64,cy=j*32;x.beginPath();x.arc(cx,cy,34,0,Math.PI);x.closePath();x.fillStyle=(i+j)%2?'#4a4653':'#423e4b';x.fill();x.strokeStyle='#1d1b22';x.lineWidth=4;x.stroke();}}),t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return SBT.mat=new THREE.MeshToonMaterial({map:t});}
var SB_SURF={};function sbSurface(kind){if(SB_SURF[kind])return SB_SURF[kind];const R=sbRoute(kind),L=R.len,n=kind==='s'?2:14,P=[],U=[],I=[];for(let i=0;i<=n;i++){const[x,z,h]=sbAt(R,i/n);for(const s of[-1,1]){P.push(x+Math.cos(h)*s*SB_W,SB_Y+.013,z-Math.sin(h)*s*SB_W);U.push(s<0?0:2,-i/n*L/.175);}if(i){const b=(i-1)*2;I.push(b,b+2,b+1,b+1,b+2,b+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return SB_SURF[kind]=g;}
/* ---- which belt leads where: a belt takes plates in at its back, from the belt that ends there ---- */
const SB_DATA=()=>{const A=profile.sbelts||(profile.sbelts={}),w=here();return A[w]||(A[w]={});};
function sbIndex(){const N=new Map(),sq=new Map(),fr=new Map();for(const k in state.items){const r=state.items[k];if(r.bp||!r.lot||r.y)continue;const kind=ITEM_BY[r.type]?.sbelt;if(kind){const[x,y]=sqOf(r),q=((Math.round(r.rot||0)%4)+4)%4,n={k,r,kind,x,y,q,out:kind==='l'?(q+1)%4:kind==='r'?(q+3)%4:q,route:sbRoute(kind)};n.len=n.route.len;N.set(k,n);sq.set(sqKey(r.lot,r.l||0,x,y),n);}else if(r.type==='fridge')for(const[x,y]of sqList(r))fr.set(sqKey(r.lot,r.l||0,x,y),r);}
  for(const n of N.values()){const[a,b]=FAC_D[n.out],s=sqKey(n.r.lot,n.r.l||0,n.x+a,n.y+b),m=sq.get(s);n.next=m&&m!==n&&m.q===n.out?m:null;n.fridge=n.next?null:fr.get(s)||null;}SBT.nodes=N;SBT.sq=sq;}
/* room in a fridge for plate k */
function sbFrRoom(rec,k){const F=frOf(rec.fid);return!F||F.s.some(q=>!q||q.k===k);}
function sbIntoFridge(rec,c){const F=frMake(rec),now=Date.now();frAge(F,now);let i=F.s.findIndex(q=>q&&q.k===c.k);if(i<0)i=F.s.indexOf(null);if(i<0)return false;btPut((F.s[i]||(F.s[i]={k:c.k,b:[]})).b,[[1,Math.max(1,c.e-now)]]);FR.v++;if(FR.fid===rec.fid)frRender();return true;}
/* one plate back into the bag, with its clock */
function sbToBag(c){freshSync();if(foodOld(c.k))btPut(profile.fresh.b[c.k]||(profile.fresh.b[c.k]=[]),[[1,c.e]]);profile.res[c.k]=(profile.res[c.k]||0)+1;}
function sbTick(dt){if(!state||!profile)return;SBT.t-=dt;if(SBT.t<=0){SBT.t=.4;sbIndex();}const D=profile.sbelts&&profile.sbelts[here()];if(SBT.mat)SBT.mat.map.offset.y=(SBT.mat.map.offset.y+SB_V*dt/.175)%1;
  if(D){for(const k in D){const n=SBT.nodes.get(k),L=D[k];if(!n)continue;for(let i=0;i<L.length;i++){const c=L[i];let lim;
        if(i)lim=L[i-1].p-SB_GAP/n.len;else if(n.next){const M=D[n.next.k],b=M&&M.length?M[M.length-1].p*n.next.len:9;lim=1-Math.max(0,SB_GAP-b)/n.len;}else lim=n.fridge&&sbFrRoom(n.fridge,c.k)?1:1-SB_END/n.len;
        if(c.p<lim)c.p=Math.min(lim,c.p+SB_V*dt/n.len);}
      const c=L[0];if(c&&c.p>=1-1e-6){if(n.next){L.shift();c.p=0;(D[n.next.k]||(D[n.next.k]=[])).push(c);SBT.dirty=1;}else if(n.fridge&&sbIntoFridge(n.fridge,c)){L.shift();saveProfile();const o=objs.items.get(k);if(o)sbSnd('in',o.getWorldPosition(new V3()));}}
      if(!L.length)delete D[k];}}
  SBT.s-=dt;if(SBT.s<=0){SBT.s=1;sbSec();}sbDraw(D);}
/* once a second: what went off, and belts that are gone */
function sbSec(){const A=profile.sbelts;if(!A)return;const now=Date.now(),w=here(),calm=!flight&&!intro&&!moving&&!drag;let chg=0,back=0;for(const W in A){const D=A[W];for(const k in D){const L=D[k];for(let i=L.length-1;i>=0;i--)if(L[i].e<=now){spoilNote(L[i].k,1);L.splice(i,1);chg=1;}if(!L.length){delete D[k];continue;}
      const id=W+k,here_=W===w&&SBT.nodes.has(k);if(here_)delete SBT.miss[id];else if((W===w?calm:W==='home'&&profile.homeBoom)&&(SBT.miss[id]=(SBT.miss[id]||0)+1)>2){for(const c of L){sbToBag(c);back++;}delete D[k];delete SBT.miss[id];chg=1;}}if(W!==w&&!Object.keys(D).length)delete A[W];}
  if(back)toast(`The plate${back>1?'s':''} from the belt ${back>1?'are':'is'} in your bag`,true);if(chg||SBT.dirty&&++SBT.dirty>5){SBT.dirty=0;saveProfile();if(chg){hotSig='';renderHot();if(!$('inv').hidden)renderBag();}}}
/* every frame, walking or building (13-loop) */var supErr=0;
function supTick(dt){try{WTR.t-=dt;if(WTR.t<=0&&state&&state.items){WTR.t=.5;tapIndex();}plumbTick();sbTick(dt);}catch(e){if(!supErr){supErr=1;console.error(e);}}}
/* the plates themselves, near you */
function sbDraw(D){if(!SBT.g){SBT.g=new THREE.Group();scene.add(SBT.g);}for(const q of SBT.dr.values())q.on=0;const v=_sbV;
  if(D&&!flight)for(const k in D){const n=SBT.nodes.get(k),o=objs.items.get(k);if(!n||!o||!o.visible||o.position.distanceTo(camera.position)>45)continue;o.updateMatrixWorld();for(const c of D[k]){let q=SBT.dr.get(c);if(!q||!q.m){const t=performance.now();if(q&&t<q.t)continue;const m=plateMake(c.k);SBT.dr.set(c,q={m,t:t+500,on:0});if(!m)continue;m.scale.setScalar(SB_S);m.traverse(x=>{x.raycast=()=>{};x.castShadow=!x.userData.ink;});m.rotation.y=0;q.a=(c.p*7.3+n.x)%6.28;SBT.g.add(m);}
      q.on=1;const[x,z,h]=sbAt(n.route,Math.max(0,Math.min(1,c.p)));q.m.position.copy(o.localToWorld(v.set(x,SB_Y+.018,z)));q.m.quaternion.copy(o.quaternion).multiply(_sbQ.setFromAxisAngle(_sbUp,h+q.a));}}
  for(const[c,q]of SBT.dr)if(!q.on&&q.m){SBT.g.remove(q.m);SBT.dr.delete(c);}else if(!q.on&&!q.m&&performance.now()>q.t+3000)SBT.dr.delete(c);}
const _sbV=new V3(),_sbQ=new THREE.Quaternion(),_sbUp=new V3(0,1,0);
function sbSnd(w){try{if(w==='on'){sample('foley-glass-slide',{rate:1.7,g:.22,dur:.25});sample('impact-light-soft',{at:.05,rate:1.7,g:.4});}else if(w==='off')sample('foley-glass-slide',{rate:1.9,g:.28,dur:.3});else if(w==='in'){sample('foley-plastic-slide',{rate:1.1,g:.25});sample('mechanical-latch-light',{at:.12,rate:.9,g:.25});}}catch(e){}}
/* ---- right click: take the plate you're looking at, or put the one in your hand on the belt ---- */
const sbCan=()=>fp&&!dlg&&!fp.hs&&!fp.inRocket&&!fp.dive&&!fp.swim&&!fp.board&&!(fp.sit&&(fp.sit.bed||fp.sit.bath||fp.sit.wc))&&!NEED.trip&&!VIT.down&&!(PET&&PET.carry)&&dnaMine();
function sbAim(){if(!sbCan()||!SBT.nodes.size)return null;aimCenter();const r=ray.ray,D=profile.sbelts&&profile.sbelts[here()];let b=null;if(D)for(const k in D)for(const c of D[k]){const q=SBT.dr.get(c);if(!q||!q.m)continue;const p=_sbV.copy(q.m.position).addScaledVector(_sbN.copy(q.m.position).normalize(),.05),d=p.distanceTo(r.origin);if(d>4)continue;const e=r.distanceToPoint(p);if(e<.19&&(!b||e<b.e))b={e,c,k,d};}
  const x=labCropAt(),n=x&&SBT.nodes.get(x.key);if(b){/* not through a wall */const w=pickObj([groups.walls],b.d-.2);if(!w)return{plate:b.c,key:b.k};}
  if(!n)return null;const o=objs.items.get(x.key),h=ray.intersectObject(o,true)[0];let p=.5;if(h){o.worldToLocal(_sbV.copy(h.point));let bd=9;for(let i=0;i<=20;i++){const[a,z]=sbAt(n.route,i/20),d=Math.hypot(a-_sbV.x,z-_sbV.z);if(d<bd){bd=d;p=i/20;}}}return{belt:n,p};}
const _sbN=new V3();
/* a free place on that piece as near p as can be, or null */
function sbRoom(n,p){const D=profile.sbelts&&profile.sbelts[here()]||{},L=D[n.k]||[],g=SB_GAP/n.len,ok=q=>L.every(c=>Math.abs(c.p-q)>=g-.001)&&!(n.next&&(D[n.next.k]||[]).some(c=>c.p*n.next.len+(1-q)*n.len<SB_GAP-.001));let mx=n.next?1:1-SB_END/n.len;/* room for the ones coming on from the belt before */
  for(let i=0;i<=24;i++)for(const s of[-1,1]){const q=Math.min(mx,Math.max(0,p+s*i/24));if(ok(q))return q;}return null;}
function sbPut(n,p){const k=heldItem();if(!foodPlate(k)||!(profile.res[k]>0))return false;const q=sbRoom(n,p);if(q==null){toast('No room on this piece of the belt');return true;}freshSync();const now=Date.now(),L=profile.fresh.b[k],b=L&&L.length?btTake(L,1)[0]:[1,now+FOOD_LASTS];profile.res[k]--;const D=SB_DATA(),A=D[n.k]||(D[n.k]=[]);A.push({k,e:b[1],p:q});A.sort((a,b)=>b.p-a.p);saveProfile();hotSig='';renderHot();spearThrust=.35;sbSnd('on');return true;}
function sbTake(k,c){const D=SB_DATA(),L=D[k],i=L?L.indexOf(c):-1;if(i<0)return;const H=profile.hot,s=profile.hotSel||0,has=(profile.res[c.k]||0)>0;if(!has&&!bagHasRoom()&&!H.includes(null)){toast('Your bag is full');return;}
  L.splice(i,1);if(!L.length)delete D[k];sbToBag(c);if(!H.includes(c.k)&&H[s]==null)H[s]=c.k;saveProfile();hotSig='';renderHot();if(!$('inv').hidden)renderBag();sbSnd('off');}
{const f0=fpInteract;fpInteract=function(how){if(how==='key'){const A=sbAim();if(A){if(A.plate){sbTake(A.key,A.plate);return;}if(foodPlate(heldItem())){sbPut(A.belt,A.p);return;}if(!(fp.sit)){toast('Only plates of food go on a small belt');return;}}}return f0(how);};}
/* the lines under the crosshair */
function supTip(){const rc='<kbd class="rc" aria-label="Right click"></kbd>',A=sbAim();if(A){if(A.plate)return`<b>${esc(foodPlate(A.plate.k)?nameOf(A.plate.k):'Food')}</b> · ${leftTxt(Math.max(0,A.plate.e-Date.now()))}<div class="keys"><span>${rc}Take it</span></div>`;const h=heldItem();return`<b>${ITEM_BY[A.belt.r.type].name}</b>${A.belt.fridge?' · into the fridge':''}${foodPlate(h)?`<div class="keys"><span>${rc}Put the ${esc(nameOf(h).toLowerCase())} on it</span></div>`:''}`;}
  if(!frFree())return'';const x=labCropAt();if(x&&x.rec.type==='fgauge')return`<b>Gauge panel</b>${gaugeLine(x.key)}`;return'';}
{const f0=updateBpTip0;let was='';updateBpTip0=function(el){const h=supTip();if(h){if(was!==h||!el.querySelector('b')){el.innerHTML=h;was=h;}el.classList.add('on','frT');return;}if(was){was='';el.classList.remove('frT');}return f0(el);};}
