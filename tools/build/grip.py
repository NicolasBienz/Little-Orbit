"""The handles you pull (13zy-grip-*) with the real mouse: python3 tools/build/grip.py PORT OUT.jpg roof|stairs|wall   (lot.js, sun.js, tools/roofs/set.js loaded)
Prints what each handle says while it's pulled and what the record is afterwards; undo at the end must give back the start."""
import json,urllib.request,sys,time
P,OUT,WHAT=sys.argv[1],sys.argv[2],sys.argv[3]
def do(*st,path='do'):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/{path}',json.dumps(list(st)).encode()),timeout=60).read().decode()
def js(c):return do(['js',c])
def shot(n):open(n,'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/shot',b''),timeout=60).read())
CAM="const F_=LF.get('tst');cam.f.copy(lp(F_,5,5,0)).normalize();cam.t.copy(F_.ez).negate();cam.dist=17;cam.pitch=.75;"
SET={'roof':"closePop();RCLR();RHOUSE([[3,3,7,7]],{shape:'gable',ht:2.4});if(fp)exitFP();"+CAM+"setTool('pick');setLvl(1,true);CUZ.on=false;1",
 'stairs':"closePop();for(const k in state.items)delete state.items[k];{const r={type:'stairs',lot:'tst',l:0,i:5,j:5,rot:0,lk:{s:'country'}};state.items[itemKeyFor(r)]=r;}STY.all=0;DONE();STY.all=1;if(fp)exitFP();"+CAM+"cam.f.copy(lp(F_,5.5,7,0)).normalize();cam.dist=11;cam.pitch=.6;setLvl(0,true);setTool('pick');1"}
AT={'roof':"[5,4,3.9]",'stairs':"[5.5,5.5,1.2]"}
PULL={'roof':[('x1',90,0),('y0',0,-70),('h',0,-60),('c',0,-25),('o',30,20)],'stairs':[('r',40,0),('l',-60,0),('f',0,60),('r',260,0),('f',0,-40),('r',-40,0),('l',-90,0)]}
REC={'roof':"JSON.stringify((r=>[r.gx,r.gy,r.rw,r.rd,r.ht,r.cv,r.ov])(Object.values(state.items).find(r=>r.type==='roof')))",'stairs':"JSON.stringify(Object.values(state.items).filter(r=>r.type==='stairs').map(r=>[r.i,r.j,r.rot,r.sw,r.so,r.sl,r.lk&&r.lk.r]))"}
print(js(SET[WHAT]));time.sleep(1.5);js('const rr=renderer.render;renderer.render=()=>{};for(let i=0;i<60;i++)STEP(1,.05);renderer.render=rr;STEP(2,.03)')
x,y=json.loads(js("JSON.stringify((a=>{const p=lp(LF.get('tst'),...a).project(camera);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];})(%s))"%AT[WHAT]))
do(['click',x,y]);js('STEP(3,.03)');print('handles',js("JSON.stringify([popSel&&popSel.key,GRIP.L.map(h=>h.id).join()])"));r0=js(REC[WHAT]);print(r0);shot(OUT)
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
