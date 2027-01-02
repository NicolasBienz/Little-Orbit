"""The other tools of the Structure tab through a player's hands:  python3 tools/build/structure.py PORT [part,part]    (page prepared by start.sh)
parts: floors doors windows fences lots levels roofs connect sky bridges paths copy blueprint. Each step: what changed, the price, undo gives back exactly what was, redo exactly what it made."""
import sys,json,os
B=os.path.dirname(os.path.abspath(__file__));A=sys.argv[:];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
CNT="JSON.stringify([Object.keys(state.walls).length,Object.keys(state.doors).length,Object.keys(state.windows||{}).length,matHave('wood'),state.credits,Object.keys(state.floors).length,matHave('stone'),Object.keys(state.lots).length,Object.keys(state.items).length,Object.keys(state.fills||{}).length,Object.keys(state.bridges||{}).length,(state.paths||[]).length])"
KEY=['walls','doors','windows','wood','credits','floors','stone','lots','items','fills','bridges','paths']
bad=[];nok=0
def pt(i,j,h=.05):return J("JSON.stringify(BMP(%s,%s,%s))"%(i,j,h))
def drag(a,b,h=.05):
    p,q=pt(*a,h),pt(*b,h);do(['move',*p],['down'],['move',(p[0]+q[0])//2,(p[1]+q[1])//2,3],['move',*q,3],['up'])
def click(i,j,h=.05):
    p=pt(i,j,h);do(['move',p[0]-7,p[1]],['move',*p]);ev('STEP(6)');do(['down'],['up'])
def step(name,act,want,show=False):
    """want: {counter: change}; every counter not named must stay as it was"""
    global nok
    ev("BMT();BMK('s');1");a=J(CNT);act();ev('STEP(2)');b=J(CNT);t=ev('BMT()');d={k:y-x for k,x,y in zip(KEY,a,b) if x!=y};no=[]
    for k in set(d)|set(want):
        w=want.get(k,0)
        if w=='any':
            if not d.get(k):no.append(k+' unchanged')
        elif isinstance(w,str):pass
        elif d.get(k,0)!=w:no.append('%s %s, not %s'%(k,d.get(k,0),w))
    if d:
        ev("BMK('e');1");do(['key','Control+z']);q=ev("BMQ('s')")
        if q!='same':no.append('undo: '+q[:200])
        do(['key','Control+y']);q=ev("BMQ('e')")
        if q!='same':no.append('redo: '+q[:200])
    if no:bad.append(name);print('BAD',name,'·','; '.join(no),'·',t[:160],flush=True)
    else:
        nok+=1
        if show:print('ok ',name,d,t[:100],flush=True)
    return d
def house(w='wbrik',i=3,j=2,a=4,b=3,lot='tst'):
    ev("(()=>{const W=(i,j,d)=>{const r={lot:'%s',i,j,d,l:0,style:'%s'};state.walls[wk(r.lot,i,j,d,0)]=r;};for(let q=0;q<%d;q++){W(%d+q,%d,0);W(%d+q,%d,0);}for(let q=0;q<%d;q++){W(%d,%d+q,1);W(%d,%d+q,1);}rebuild();commit();return 1;})()"%(lot,w,a,i,j,i,j+b,b,i,j,i+a,j))
def clean():ev("BMR();state.walls={};state.floors={};state.doors={};state.windows={};state.fills={};state.bridges={};state.paths=[];try{pathSync();}catch(e){}for(const k in state.lots)if(k!=='tst')delete state.lots[k];const L=state.lots.tst;delete L.hs;delete L.wt;L.w=L.h=10;rebuild();commit();BMV();Object.assign(WSZ,{h:1,len:1,curve:0,bend:90});setLevel&&lvl&&setLevel(0);setTool('look');setView('all');STEP(3);1".replace("const L=state.lots.tst;delete L.hs;delete L.wt;L.w=L.h=10;","{const L=state.lots.tst;delete L.hs;delete L.wt;L.w=L.h=10;}").replace("setLevel&&lvl&&setLevel(0);","setLvl(0,true);"))
PT={}
def spot(n=4,it=None):
    """moves the mouse to open ground where a lot of n squares fits; the camera looks for it"""
    for off in range(24,170,9):
        ev("BMV(5,5,{off:%d});STEP(2);1"%off)
        for x,y in((640,250),(480,280),(800,280),(640,330)):
            do(['move',x-6,y],['move',x,y]);ev('STEP(1)')
            if ev("''+!!(hover&&!hover.bad&&(hover.rec||hover.plan&&!hover.plan.bad))")=='true':return x,y
    print('   no room for',n)
    return 640,250
def wet():
    """moves the mouse over a river or lake where the bridge in hand fits"""
    ev("""window.WETL=(()=>{const o=[];for(let i=0;i<2600;i++){const y=1-2*(i+.5)/2600,a=i*2.399963,r=Math.sqrt(1-y*y),d=new V3(Math.cos(a)*r,y,Math.sin(a)*r);if(waterAt(d))o.push(d);}return o;})();1""")
    n=J("WETL.length")
    for k in range(0,n,max(1,n//40)):
        ev("(()=>{const d=WETL[%d];cam.f.copy(d);cam.t.addScaledVector(d,-cam.t.dot(d)).normalize();cam.dist=26;STEP(2);})()"%k)
        for r in range(4):
            do(['move',634,358],['move',640,360]);ev('STEP(1)')
            if ev("''+!!(hover&&!hover.bad)")=='true':return
            do(['key','r'])
    print('   no water for it',n,ev("JSON.stringify(hover)")[:200])
def press(css):post('/hand',json.dumps([['press',css]]));ev('STEP(2)')
def two():
    """two small lots 8 m apart, each with a room of brick and a door facing the other"""
    clean();ev("""(()=>{const L=state.lots.tst;L.w=L.h=4;const F=prepLot(L),d=lp(F,2,2-7,0).normalize(),ex=F.ex.clone();ex.addScaledVector(d,-ex.dot(d)).normalize();state.lots.tsu={c:d.toArray(),ex:ex.toArray(),w:4,h:4};for(const k in state.items){const r=state.items[k];if(r.p&&new V3(...r.p).angleTo(d)*R<8)delete state.items[k];}
      for(const lot of['tst','tsu'])for(let q=0;q<4;q++)for(const[i,j,D]of[[q,0,0],[q,4,0],[0,q,1],[4,q,1]])state.walls[wk(lot,i,j,D,0)]={lot,i,j,d:D,l:0,style:'wbrik'};
      state.doors[wk('tst',1,0,0,0)]={type:DOORS.find(x=>avail(x)&&!x.gate&&!x.open).id};state.doors[wk('tsu',1,4,0,0)]={type:DOORS.find(x=>avail(x)&&!x.gate&&!x.open).id};rebuild();commit();setView('all');BMV(2,1,{d:26});STEP(3);return 1;})()""")
def at(lot,i,j,h=.05):return J("(()=>{camera.updateMatrixWorld();const v=lp(LF.get('%s'),%s,%s,%s).clone().project(camera);return JSON.stringify([Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)])})()"%(lot,i,j,h))
def cl2(lot,i,j,h=.05):p=at(lot,i,j,h);do(['move',p[0]-6,p[1]],['move',*p]);ev('STEP(4)');do(['down'],['up'])
def floors():
    clean();ids=J("JSON.stringify(FLOORS.filter(x=>avail(x)&&!x.hide).map(x=>x.id))")
    for n,f in enumerate(ids):
        i,j=2+(n*2)%6,2+(n//3*2)%4;ev("doAct('floor:%s');if(tool!=='floor')doAct('tool:floor');STEP(1);1"%f);price=J("(FLOOR_BY['%s'].price||0)"%f);was=J("JSON.stringify([%d,%d].flatMap(a=>[%d,%d].map(b=>state.floors['tst|'+a+'|'+b+'|0']?1:0)).reduce((a,b)=>a+b,0))"%(i,i+1,j,j+1))
        if n and was:ev("state.floors={};rebuild();commit();1")
        step('floor '+f,lambda:drag((i+.5,j+.5),(i+1.5,j+1.5)),{'floors':4,'credits':-4*price})
    print('floors',len(ids),flush=True)
    step('floor other kind over it',lambda:(ev("doAct('floor:oak');1"),drag((i+.5,j+.5),(i+1.5,j+1.5))),{'credits':'?'},True)
PT['floors']=floors
def doors():
    clean();house();ids=J("JSON.stringify(DOORS.filter(x=>avail(x)&&!x.gate).map(x=>[x.id,x.price||0]))")
    for id,pr in ids:
        ev("setTool('look');doAct('door:%s');STEP(1);1"%id);step('door '+id,lambda:click(4.5,5,1),{'doors':1,'credits':-pr});ev("undo();STEP(1);1")
    print('doors',len(ids),flush=True)
PT['doors']=doors
def windows():
    clean();house();ids=J("JSON.stringify(WINDOWS.filter(avail).map(x=>[x.id,x.price||0]))")
    for id,pr in ids:
        ev("setTool('look');doAct('win:%s');STEP(1);1"%id);step('window '+id,lambda:click(5.5,5,1.5),{'windows':1,'credits':-pr});ev("undo();STEP(1);1")
    print('windows',len(ids),flush=True)
PT['windows']=windows
def fences():
    clean();ids=J("JSON.stringify(WALLS.filter(x=>x.fence&&avail(x)).map(x=>[x.id,x.price||0]))");g=J("JSON.stringify(DOORS.filter(x=>x.gate&&avail(x)).map(x=>[x.id,x.price||0]))")
    for id,pr in ids:
        ev("state.walls={};state.doors={};rebuild();commit();setTool('look');doAct('tool:fence');doAct('wall:%s');STEP(1);1"%id);step('fence '+id,lambda:drag((3,5),(7,5)),{'walls':4,})
        if g:
            ev("doAct('door:%s');STEP(1);1"%g[len(id)%len(g)][0]);step('gate in '+id,lambda:click(4.5,5,.4),{'doors':1,'credits':-g[len(id)%len(g)][1]})
    print('fences',len(ids),'gates',len(g),flush=True)
PT['fences']=fences
def lots():
    """the one lot of the menu (2 x 2): laid, chosen at once, a side pulled out and in, undo"""
    clean();ev("setTool('look');doAct('tool:lot');renderTray();STEP(2);1");C=J("JSON.stringify(beltList().map(c=>c.name+' '+c.price))");print('   cards',C,flush=True)
    S0=set(J("JSON.stringify(Object.keys(state.lots))"));st0=J("''+state.credits");x,y=spot(2);ev('STEP(4)');do(['down'],['up']);ev('STEP(4)');N=[k for k in J("JSON.stringify(Object.keys(state.lots))") if k not in S0]
    if len(N)!=1:print('BAD lot not laid',ev("(TL||[]).slice(-3).join()"));return
    id=N[0];q=lambda:J("JSON.stringify((L=>L?[L.w,L.h,state.credits,selLot==='%s',tool,arrows.children.length]:null)(state.lots['%s']))"%(id,id));r=q();ok=r[:2]==[2,2] and r[3] and r[4]=='pick' and r[5]>0 and st0-r[2]==100
    print('ok' if ok else 'BAD','laid',r,'coins paid',st0-r[2],flush=True)
    at=lambda sd,k=0:J("(()=>{const F=LF.get('%s'),S=SIDES['%s'],a=arrows.children.find(a=>a.userData.side==='%s');scene.updateMatrixWorld(true);const p=a.getWorldPosition(new V3());p.addScaledVector(F[S.ax],S.s*%f*T).project(camera);return JSON.stringify([(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]);})()"%(id,sd,sd,k))
    def pull(sd,k,want,paid):
        a=q();p0=at(sd);p1=at(sd,k);do(['move',*p0],['down'],['move',(p0[0]+p1[0])/2,(p0[1]+p1[1])/2]);ev('STEP(2)');do(['move',*p1]);ev('STEP(2)');do(['up']);ev('STEP(3)');b=q();print('ok' if b[:2]==want and a[2]-b[2]==paid and b[3] else 'BAD','pull',sd,k,b,'coins',a[2]-b[2],flush=True)
    ev("cam.dist=30;cam.f.copy(LF.get('%s').c);STEP(20);1"%id)
    pull('px',2,[4,2],100);pull('pz',1,[4,3],100);pull('nx',1,[5,3],75)
    a=q();p0=at('px');p1=at('px',-3);do(['move',*p0],['down'],['move',(p0[0]+p1[0])/2,(p0[1]+p1[1])/2]);ev('STEP(2)');do(['move',*p1]);ev('STEP(2)');do(['up']);ev('STEP(3)');b=q();print('ok' if b[:2]==[2,3] and b[2]-a[2]>=0 else 'BAD','smaller',b,'coins back',b[2]-a[2],flush=True)
    do(['key','Control+z']);ev('STEP(3)');print('ok' if q()[:2]==[5,3] else 'BAD','undo',q(),flush=True)
PT['lots']=lots
def levels():
    clean();O=J("JSON.stringify(LV_OPTS.map(o=>[o[0],o[1],o[2]]))");ev("1")
    D={k:'?' for k in('credits','stone','wood','items')};hs=lambda:J("Object.keys(state.lots.tst.hs||{}).length+Object.keys(state.lots.tst.wt||{}).length*100")
    def one(id,n,f,want):
        ev("doAct('lv:%s');if(tool!=='level')doAct('tool:level');STEP(1);1"%id);step(n,f,D,True);h=hs()
        if h!=want:bad.append(n);print('BAD',n,'changed squares',h,'not',want,flush=True)
    for id,n,v in O:
        if isinstance(v,(int,float)) and v:clean();one(id,n,lambda:drag((3.5,2.5),(5.5,4.5)),9)
    clean();U=[o for o in O if o[2]==1][0];one(U[0],U[1],lambda:drag((3.5,2.5),(5.5,3.5)),6)
    for id,n,v in O:
        if v in('stone','wood'):one(id,n,lambda:click(4.5 if v=='stone' else 3.5,4.5),6)
    print('   steps',ev("Object.values(state.items).filter(r=>r.lot==='tst').map(r=>r.type).join(' ')"))
    clean();W=[o for o in O if o[2]==-1][0];one(W[0],W[1],lambda:drag((3.5,2.5),(5.5,4.5)),9)
    for id,n,v in O:
        if v=='water':one(id,n,lambda:click(4.5,4.2,-1),909)
    for id,n,v in O:
        if v=='dry':one(id,n,lambda:click(4.5,4.2,-.5),9)
    for id,n,v in O:
        if v==0 or 'level' in n:one(id,n,lambda:drag((3.5,2.5),(5.5,4.5),-1),0)
PT['levels']=levels
def roofs():
    S=J("JSON.stringify(ROOFS.map(x=>x.id))");M=J("JSON.stringify(ROOF_MATS.map(x=>x.id))")
    for n in range(max(len(S),len(M))):
        s,m=S[n%len(S)],M[n%len(M)];clean();house();ev("setLvl(1,true);doAct('rf:%s');doAct('rfm:%s');if(tool!=='roof')doAct('tool:roof');STEP(2);1"%(s,m));step('roof %s %s'%(s,m),lambda:click(5,3.5,3),{'items':1,'credits':'?'},True);ev("setLvl(0,true);1")
PT['roofs']=roofs
def roofwall():
    clean();house();ev("setLvl(1,true);doAct('rf:gable');doAct('rfm:clay');if(tool!=='roof')doAct('tool:roof');STEP(2);1");click(5,3.5,3);ev("setTool('pick');cuzSet(true);STEP(2);1")
    q=J("JSON.stringify(BMO(Object.keys(state.items).find(k=>state.items[k].type==='roof')))")
    if not q:print('BAD roof wall: the roof is nowhere to click');return
    do(['move',*q],['down'],['up']);ev('STEP(2)');n=J("document.querySelectorAll('#rfWal button').length") or 0;ok=0;w=[]
    if not n:bad.append('roofwall');print('BAD roof wall: no row',ev("[tool,popSel&&popSel.key,CUZ.on,$('pop').hidden].join()"));return
    for i in range(n):
        ev("(()=>{const b=document.querySelectorAll('#rfWal button')[%d];b.id='rfw_t';b.scrollIntoView({block:'nearest',inline:'nearest'});return 1})()"%i);press('#rfw_t');r=J("JSON.stringify([$('rfw_t').dataset.rw,Object.values(state.items).find(r=>r.type==='roof').wl||'',$('rfw_t').classList.contains('on')])")
        ev("$('rfw_t').id='';STEP(2);1");ok+=r[0]==r[1] and r[2]
        if not(r[0]==r[1] and r[2]):w.append(r[0])
    print('roof wall: %d of %d buttons'%(ok,n),'not:'+','.join(w) if w else '');ev("cuzSet(false);setLvl(0,true);1")
PT['roofwall']=roofwall
def pipes():
    clean();ev("state.water={lakes:[],rivers:[],v:6};doAct('item:fwpipe');STEP(3);1")
    a,b,c=J("JSON.stringify([BMP(2.5,4.5),BMP(5.5,4.5),BMP(7.5,4.5)])");n0=J("state.credits");do(['move',*a],['down'],['move',*b,6],['move',*c,6],['up']);ev('STEP(3)')
    print('pipes dragged on the lot: ',ev("JSON.stringify(Object.values(state.items).filter(r=>r.type==='fwpipe').map(r=>[r.gx??r.i,r.gy??r.j]))"),'paid',n0-J("state.credits"),ev('BMT()'))
    do(['move',*b],['down','right'],['up','right']);ev('STEP(2)');print('   right click takes one out:',ev("Object.values(state.items).filter(r=>r.type==='fwpipe').length+' left'"))
    do(['key','Control+z']);print('   undo:',ev("Object.values(state.items).filter(r=>r.type==='fwpipe').length+''"))
    ev("BMV(5,5,{off:20});doAct('item:fwpipe');STEP(3);1");a,b=J("JSON.stringify([[-14,0],[-14,8]].map(q=>{const v=lp(LF.get('tst'),q[1]/2+3,q[0]/2+14,0).normalize().multiplyScalar(R).project(camera);return[Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)];}))")
    do(['move',640,330],['down'],['move',700,300,6],['move',760,280,6],['up']);ev('STEP(3)');print('pipes dragged over open ground:',ev("JSON.stringify(Object.values(state.items).filter(r=>r.type==='fwline').map(r=>+r.len.toFixed(1)))"),ev('BMT()'))
PT['pipes']=pipes
def connect():
    for fl in('oak','fcarr'):
        two();ev("floorStyle='%s';doAct('tool:connect');STEP(1);1"%fl)
        def f():cl2('tst',2,0.3);cl2('tsu',2,3.5);ev('STEP(3)')
        f();c=J("fillEdit?fillDue(fillEdit):-1")
        if c<0:bad.append('connect');print('BAD connector: no panel ·',ev('BMT()'),flush=True);continue
        step('connector '+fl,lambda:press('#fillOk'),{'fills':1,'credits':-c},True)
        ev("setTool('delete');STEP(1);1");step('connector destroyed',lambda:cl2('tst',2,-1.6),{'fills':-1,'credits':'?'},True)
PT['connect']=connect
def sky():
    for st in('','log'):
        two();ev("skyStyle='%s';doAct('tool:skybridge');STEP(1);1"%st);step('sky bridge '+st,lambda:(cl2('tst',1.5,0,1),cl2('tsu',1.5,4,1)),{'bridges':1,'credits':'any'},True)
PT['sky']=sky
def bridges():
    clean();print('   river',ev("""(()=>{const F=LF.get('tst'),c=lp(F,5,5,0).normalize(),A=c.clone().applyAxisAngle(F.ex,1.5).normalize(),b=F.ex.clone(),P=[];b.addScaledVector(A,-b.dot(A)).normalize();const u=new V3().crossVectors(A,b).normalize();for(let k=-5;k<=5;k++){const d=A.clone().applyAxisAngle(u,k*.1);P.push([...d.toArray(),1.4]);}state.water={lakes:[],rivers:[P],v:6};for(const k in state.items){const r=state.items[k];if(r.p&&new V3(...r.p).normalize().angleTo(A)*R<22)delete state.items[k];}rebuild();commit();STEP(3);return !!waterAt(A);})()"""))
    for id in J("JSON.stringify(ITEMS.filter(x=>x.bridge&&avail(x)&&!x.hide).map(x=>x.id))"):
        ev("setTool('look');doAct('item:%s');STEP(3);1"%id);ev("for(let i=0;i<200&&!hover;i++)STEP(1);1");pr=J("ITEM_BY['%s'].price||0"%id)
        def f():wet();do(['down'],['up'])
        step('bridge '+id,f,{'items':1,'credits':-pr},True)
    ev("state.water={lakes:[],rivers:[],v:6};rebuild();commit();1")
PT['bridges']=bridges
def paths():
    clean();ev("BMV(5,5,{off:28});STEP(1);1")
    for m in J("JSON.stringify(PATH_M.map(x=>x.id||x[0]))"):
        ev("doAct('tool:path');STEP(1);PB.mat!=null&&(PB.m='%s');1"%m) if 0 else ev("if(tool!=='path')doAct('tool:path');STEP(1);1")
        break
    ev("PB.mode='paint';pathPan();1");n=J("document.querySelectorAll('#pathPan button').length");print('   buttons of the panel',n,ev("[...document.querySelectorAll('#pathPan button')].map(b=>b.title||b.textContent||b.ariaLabel).join(' | ').slice(0,500)"))
    step('path',lambda:do(['move',560,260],['down'],['move',640,280,4],['move',720,300,4],['up']),{'paths':1,'credits':'?','items':'?'},True)
PT['paths']=paths
def blue():
    clean();house();ev("setTool('pick');STEP(1);1");n0=J("bprList().length");click(1.5,7.5) if 0 else click(1.5,1.5)
    print('   lot menu:',ev("$('pop').hidden?'none':$('popB').innerText.replace(/\\n/g,' | ')"));press('#popB [data-p="bprint"]') if ev("''+!!document.querySelector('#popB [data-p=\"bprint\"]')")=='true' else print('   buttons',ev("[...document.querySelectorAll('#popB button')].map(b=>b.outerHTML.slice(0,80)).join(' ')"))
    ev('STEP(3)');n1=J("bprList().length");print('   blueprints',n0,'→',n1,ev('BMT()'))
    ev("doAct('tool:prints');STEP(2);1");press('#bprints .pri');cost=ev("JSON.stringify(clipNeed())");c=J("JSON.stringify(clipNeed())")
    step('blueprint placed '+cost,lambda:(spot(10),do(['down'],['up'])),{'lots':1,'walls':14,'credits':-c['cr'],'stone':-c.get('stone',0),'wood':-c.get('wood',0),'items':'?'},True)
    ev("doAct('tool:prints');STEP(2);1");press('#bprints [data-del]');press('#bprints [data-del]');print('   after delete',ev("''+bprList().length"));ev("bprClose();1")
PT['blueprint']=blue
def blueparts():
    """a lot with things made of parts (computer, elevator, automatic door): pasting takes the parts, undo gives them back, without them it says so"""
    clean();house();K="['mchip','emotor','sframe','pscreen']"
    print('   ',ev("""(()=>{const D=DOORS.find(d=>d.auto);for(const k of %s)profile.res[k]=50;const it=(t,i,j)=>state.items['tst|'+i+'|'+j+'|0']={type:t,lot:'tst',i,j,l:0,rot:0};it('dcomp',3,3);it('elevator',5,3);const w=Object.keys(state.doors)[0];if(w)state.doors[w].type=D.id;rebuild();commit();return 'door '+w+' '+D.id+JSON.stringify(D.parts);})()"""%K))
    bag=lambda:ev("JSON.stringify(%s.map(k=>profile.res[k]||0))"%K)
    ev("setTool('pick');STEP(1);1");click(1.5,1.5);press('#popB [data-p="bprint"]');ev('STEP(3)')
    ev("doAct('tool:prints');STEP(2);1");press('#bprints .pri');print('   needs',ev("JSON.stringify(clipNeed())"));print('   bag chips motors frames screens',bag())
    spot(10);do(['down'],['up']);print('   pasted',bag(),'lots',ev("Object.keys(state.lots).length"),ev('BMT()'));do(['key','Control+z']);print('   undone',bag());do(['key','Control+y']);print('   redone',bag());do(['key','Control+z'])
    ev("profile.res.mchip=0;setTool('look');doAct('tool:prints');STEP(2);1");press('#bprints .pri');n=ev("Object.keys(state.lots).length");spot(10);do(['down'],['up']);print('   without chips: lots',n,'→',ev("Object.keys(state.lots).length"),bag(),ev('BMT()'))
    ev("bprClose();setTool('look');1")
PT['blueparts']=blueparts
def copy():
    clean();house(i=1,j=1,a=2,b=2);ev("state.lots.tst.w=state.lots.tst.h=4;rebuild();commit();BMV(2,3.5,{d:26});setTool('look');doAct('tool:select');STEP(2);1");drag((-.5,.5),(4.5,4.5));ev('STEP(2)');print('   ',ev("$('pop').hidden?'no menu':$('popB').innerText.slice(0,90)"));press('#popB [data-p="copy"]')
    c=J("JSON.stringify(clip?clipNeed():{cr:-1,stone:0,wood:0})");ev("doAct('tool:paste');STEP(1);1");step('paste %s'%c,lambda:(spot(4),do(['down'],['up'])),{'lots':1,'walls':8,'credits':-c['cr'],'stone':-c.get('stone',0),'wood':-c.get('wood',0),'items':'?'},True)
PT['copy']=copy
def hang():
    """what hangs on a wall"""
    clean();house()
    for id in J("JSON.stringify(ITEMS.filter(x=>x.wall&&avail(x)&&!x.hide).map(x=>x.id))"):
        ev("setView('all');doAct('item:%s');STEP(3);for(let i=0;i<200&&!STY.geo.size;i++)STEP(1);1"%id);pr=J("ITEM_BY['%s'].price||0"%id);p=pt(4.5,5,1.3)
        def f():
            for k in range(60):
                do(['move',p[0]-6+k%3,p[1]],['move',*p]);ev('STEP(6)')
                if ev("''+!!hover")=='true':break
            do(['down'],['up'])
        step('hang '+id,f,{'items':1,'credits':-pr});ev("undo();STEP(1);1")
        if ev("''+Object.values(state.items).filter(r=>r.lot==='tst').length")!='0':ev("for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];rebuild();commit();1")
    print('hung',flush=True)
PT['hang']=hang
if __name__=='__main__':
    for p in (A[2].split(',') if len(A)>2 else PT):
        print('==',p,flush=True)
        try:PT[p]()
        except Exception as e:print('CRASH',p,repr(e)[:400],flush=True)
    e=[l for l in post('/errs','').split('\n') if l and '404' not in l and l!='none']
    print('errors',' / '.join(e)[:600] or 'none','·',nok,'ok ·',len(bad),'bad',flush=True)
