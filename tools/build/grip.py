"""The handles you pull (13zy-grip-*) with the real mouse: python3 tools/build/grip.py PORT OUT.jpg roof|stairs|wall|low|room|two|corner|round|up   (lot.js, sun.js, tools/roofs/set.js loaded)
Prints what each handle says while it's pulled and what the record is afterwards; undo at the end must give back the start."""
import json,urllib.request,sys,time
P,OUT,WHAT=sys.argv[1],sys.argv[2],sys.argv[3]
def do(*st,path='do'):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/{path}',json.dumps(list(st)).encode()),timeout=60).read().decode()
def js(c):return do(['js',c])
def shot(n):open(n,'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/shot',b''),timeout=60).read())
CAM="const F_=LF.get('tst');cam.f.copy(lp(F_,5,5,0)).normalize();cam.t.copy(F_.ez).negate();cam.dist=17;cam.pitch=.75;"
SET={'roof':"closePop();RCLR();RHOUSE([[3,3,7,7]],{shape:'gable',ht:2.4});if(fp)exitFP();"+CAM+"setTool('pick');setLvl(1,true);CUZ.on=false;1",
 'stairs':"closePop();for(const k in state.items)delete state.items[k];{const r={type:'stairs',lot:'tst',l:0,i:5,j:5,rot:0,lk:{s:'country'}};state.items[itemKeyFor(r)]=r;}STY.all=0;DONE();STY.all=1;if(fp)exitFP();"+CAM+"cam.f.copy(lp(F_,5.5,7,0)).normalize();cam.dist=11;cam.pitch=.6;setLvl(0,true);setTool('pick');1"}
SET['wall']=SET['low']="closePop();GRIP.room.off();for(const k in state.items)delete state.items[k];RCLR();RHOUSE([[3,3,7,7]],{shape:'gable',ht:2.4});for(const[t,x,y]of[['sofa',5,4],['table',5,6]])if(ITEM_BY[t]){const r={type:t,lot:'tst',l:0,i:x|0,j:y|0,gx:x+.5,gy:y+.5,rot:0};state.items[itemKeyFor(r)]=r;}DONE();if(fp)exitFP();"+CAM+"cam.f.copy(lp(F_,5,6.5,0)).normalize();setLvl(0,true);setTool('pick');deselectWall();CUZ.on=false;1";SET['room']=SET['wall'];SET['two']=SET['wall'].replace('[[3,3,7,7]]','[[2,3,7,6]]').replace("['table',5,6]","['table',5,5]").replace('DONE()',"{for(const j of[3,4,5])state.walls[wk('tst',4,j,1,0)]={lot:'tst',i:4,j,d:1,l:0,style:'brick'};state.doors[wk('tst',4,4,1,0)]={type:DOORS[0].id};state.windows[wk('tst',5,3,0,0)]={type:Object.keys(WIN_BY)[0]};}DONE()")
AT={'round':"[4.5,5.5,.1]",'corner':"[4.5,5.5,.1]",'up':"[4.5,5.5,.1]",'roof':"[5,4,3.9]",'stairs':"[5.5,5.5,1.2]",'wall':"[5.5,3,.35]",'room':"[4.5,5.5,.1]",'two':"[6.2,4.5,.1]"}
# corner: a room with a cut and a round corner; up: a storey stands on it; high: part of the ground is raised
SET['corner']=SET['room'].replace('DONE()',"{for(const k of[wk('tst',3,3,0,0),wk('tst',3,3,1,0),wk('tst',6,3,0,0),wk('tst',7,3,1,0)])delete state.walls[k];const c=[['tst',3,4,3],['tst',6,3,2]];for(const[l,i,j,d]of c)state.walls[wk(l,i,j,d,0)]={lot:l,i,j,d,l:0,style:'brick',...(CRV[d]||{})};}DONE()")
SET['up']=SET['room'].replace('DONE()',"{for(const[i,j,d]of[[3,3,0],[4,3,0],[5,3,0],[6,3,0]])state.walls[wk('tst',i,j,d,1)]={lot:'tst',i,j,d,l:1,style:'brick'};}DONE()")
SET['round']=SET['corner'].replace("state.walls[wk(l,i,j,d,0)]={lot:l,i,j,d,l:0,style:'brick',...(CRV[d]||{})}","{const w=d===3?{i:3.5,j:3.5,cv:[.5,-.5,Math.PI/2,Math.PI/2,0,1],cg:'a1'}:{i:6.5,j:3.5,cv:[.5,.5,Math.PI/2,Math.PI/2,0,1],cg:'a2'};Object.assign(w,{lot:l,d:4,l:0,style:'brick'});state.walls[segKey(w)]=w;}")
for k in('corner','round','up'):SET[k]=SET[k].replace('closePop();',"window.CRV=window.CRV||{};closePop();",1)
PULL={'round':[('mv',100,0),('px',90,0),('nz',0,-50),('px',-60,0)],'corner':[('mv',100,0),('px',90,0),('nz',0,-50),('px',-60,0)],'up':[('mv',100,0),('px',90,0),('nz',0,50),('h',0,-50)],'two':[('mv',-40,0),('mv',160,0),('nx',-90,0),('mv',-160,60),('nx',70,0)],'wall':[('h',0,-20),('h',0,45),('move',0,-45),('end',120,0),('h',0,-70)],'room':[('px',130,0),('nz',0,-50),('mv',-130,0),('mv',-60,60),('h',0,-50)],'roof':[('x1',90,0),('y0',0,-70),('h',0,-60),('c',0,-25),('o',30,20)],'stairs':[('r',40,0),('l',-60,0),('f',0,60),('r',260,0),('f',0,-40),('r',-40,0),('l',-90,0)]}
REC={'wall':"JSON.stringify([Object.values(state.walls).length,Object.values(state.walls).map(w=>w.i+w.j*9+(w.h||0)+w.d*3).reduce((a,b)=>a+b,0),Object.values(state.floors).length,Object.values(state.items).filter(r=>r.lot).map(r=>[r.type,r.gx,r.gy,r.rw,r.rd]),state.lots.tst.fh||0])",'room':"JSON.stringify([Object.values(state.walls).length,Object.values(state.walls).map(w=>w.i+w.j*9+(w.h||0)+w.d*3).reduce((a,b)=>a+b,0),Object.values(state.floors).length,Object.values(state.items).filter(r=>r.lot).map(r=>[r.type,r.gx,r.gy,r.rw,r.rd]),state.lots.tst.fh||0])",'roof':"JSON.stringify((r=>[r.gx,r.gy,r.rw,r.rd,r.ht,r.cv,r.ov])(Object.values(state.items).find(r=>r.type==='roof')))",'stairs':"JSON.stringify(Object.values(state.items).filter(r=>r.type==='stairs').map(r=>[r.i,r.j,r.rot,r.sw,r.so,r.sl,r.lk&&r.lk.r]))"}
REC['two']=REC['room'].replace(',state.lots',',Object.keys(state.doors).length,Object.keys(state.windows).length,state.credits,state.lots');REC['round']=REC['corner']=REC['up']=REC['room'];print(js(SET[WHAT]));time.sleep(1.5);js('const rr=renderer.render;renderer.render=()=>{};for(let i=0;i<60;i++)STEP(1,.05);renderer.render=rr;STEP(2,.03)')
x,y=json.loads(js("JSON.stringify((a=>{const p=lp(LF.get('tst'),...a).project(camera);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];})(%s))"%AT[WHAT]))
do(['click',x,y]);do(['click',x,y]) if WHAT in('room','two','corner','round','up') else 0;js("canvas.dispatchEvent(new MouseEvent('dblclick',{clientX:%f,clientY:%f}))"%(x,y)) if WHAT in('room','two','corner','round','up') else 0;js('STEP(3,.03)');print('handles',js("JSON.stringify([popSel&&popSel.key,GRIP.L.map(h=>h.id).join()])"));r0=js(REC[WHAT]);print(r0);shot(OUT)
W="JSON.stringify((h=>{if(!h)return null;const p=h.p.clone().project(camera);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];})(GRIP.L.find(h=>h.id==='%s')))"
n=0
for id,dx,dy in PULL[WHAT]:
    js('STEP(2,.03)');q=json.loads(js(W%id))
    if not q:print(id,'MISSING');continue
    do(['move',*q]);js('STEP(1,.03)');tip=js("GRIP.tag&&!GRIP.tag.hidden?GRIP.tag.textContent:'-'");do(['down']);T=[]
    for k in(.4,.8,1):do(['move',q[0]+dx*k,q[1]+dy*k]);js('STEP(1,.03)');T.append(js("GRIP.tag&&!GRIP.tag.hidden?GRIP.tag.textContent:'-'"))
    ms=js("GRIP.on?Math.round(GRIP.on.ms):'not pulling'");shot(OUT.replace('.jpg','_%d.jpg'%n)) if len(sys.argv)>4 else 0;do(['up']);js('STEP(2,.03)');n+=1;print(id,tip,T,ms,'ms',js(REC[WHAT]))
shot(OUT.replace('.jpg','2.jpg'))
for i in range(n):do(['key','Control+z'])
js('STEP(2,.03)');r1=js(REC[WHAT]);print('undo',r1,'ok' if r1==r0 else 'BAD')
