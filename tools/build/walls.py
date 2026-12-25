"""Every wall through a player's hands:  python3 tools/build/walls.py PORT [id,id] > log    (page prepared by start.sh)
a closed room drawn by dragging, undo and redo of it, a door and a window by clicking, their undo, a half and a third high wall, short pieces, a curve, another wall joined on at a corner, selecting, destroying; wood exact. A picture of each: /tmp/s/w_<id>.jpg"""
import sys,json,os
B=os.path.dirname(os.path.abspath(__file__));A=sys.argv[:];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
N=lambda:J("JSON.stringify([Object.keys(state.walls).length,Object.keys(state.doors).length,Object.keys(state.windows||{}).length,matHave('wood'),state.credits,Object.keys(state.floors).length])")
def pt(i,j,h=.05):return J("JSON.stringify(BMP(%s,%s,%s))"%(i,j,h))
def drag(a,b):
    p,q=pt(*a),pt(*b);do(['move',*p],['down'],['move',(p[0]+q[0])//2,(p[1]+q[1])//2,3],['move',*q,3],['up']);return ev('STEP(1);BMT()')
ids=A[2].split(',') if len(A)>2 else J("JSON.stringify(wallSets().flatMap(q=>q[2].map(x=>x.id)))")
def test(id,other):
    bad=[]
    def exp(w,ok,x=''):
        if not ok:bad.append(w+(' (%s)'%x if x!='' else ''))
        return ok
    def same(n,w):
        q=ev("BMQ('%s')"%n);exp(w,q=='same',q[:260])
    ev("BMR();state.walls={};state.floors={};state.doors={};state.windows={};rebuild();commit();BMV();TL.length=0;Object.assign(WSZ,{h:1,len:1,curve:0,bend:90});setTool('look');if(tool!=='wall')doAct('tool:wall');doAct('wall:%s');setView('down');STEP(3);BMK('a');1"%id);do(['move',400,300],['move',420,310,3])
    n0=N()
    for a,b in(((3,2),(7,2)),((7,2),(7,5)),((7,5),(3,5)),((3,5),(3,2))):t=drag(a,b)
    n=N();exp('room: 14 walls',n[0]==14,'%s %s'%(n[0],t));w=n0[3]-n[3];exp('wood',w==(140 if id=='log' else 0),w);exp('room not closed',n[5]>0 or 'closed' in t,'%d floors · %s'%(n[5],t));exp('money for walls',n[4]==n0[4])
    st=set(json.loads(ev("JSON.stringify(Object.values(state.walls).map(w=>w.style))") or '[]'));exp('style',st=={id},st)
    ev("BMK('b');1")
    for i in range(4):do(['key','Control+z'])
    same('a','undo of the room')
    for i in range(4):do(['key','Control+y'])
    same('b','redo of the room')
    ev("setView('all');STEP(4);1")
    # a door in front, a window in the back wall seen from inside, over the front one
    D=ev("DOORS.find(x=>avail(x)&&!x.gate&&!x.open&&(x.price||0)>0)?.id");D=D if D and D!='undefined' else 'flush'
    p=pt(5.5,5,1.1);dp=J("DOOR_BY['%s']?.price||0"%D);ev("doAct('door:%s');STEP(2);1"%D);c=N();do(['move',p[0]-8,p[1]],['move',*p]);ev('STEP(8)');do(['down'],['up']);n=N()
    if exp('door not placed',n[1]==1,ev('BMT()')):exp('door price',c[4]-n[4]==dp,'%s, paid %s'%(dp,c[4]-n[4]))
    W=ev("WINDOWS.find(avail).id");wp=J("WIN_BY['%s'].price||0"%W);p=pt(3.5,5,1.6);ev("doAct('win:%s');STEP(2);1"%W);c=N();do(['move',p[0]-8,p[1]],['move',*p]);ev('STEP(8)');do(['down'],['up']);n=N()
    if exp('window not placed',n[2]==1,ev('BMT()')):exp('window price',c[4]-n[4]==wp,'%s, paid %s'%(wp,c[4]-n[4]))
    do(['key','Control+z'],['key','Control+z']);same('b','undo of door and window');do(['key','Control+y'],['key','Control+y']);n=N();exp('redo of door and window',n[1]==1 and n[2]==1)
    ev("setView('down');STEP(4);1")
    # low, short, curved, and another wall on its corner
    ev("setTool('look');doAct('tool:wall');doAct('wall:%s');WSZ.h=2;STEP(1);BMT();1"%id);c=N();t=drag((1,2),(1,5));n=N();exp('half walls',n[0]-c[0]==3,'%s %s'%(n[0]-c[0],t))
    ev("WSZ.h=3;WSZ.len=3;STEP(1);1");c=n;t=drag((9,5),(9,6.6667));n=N();exp('third walls',n[0]-c[0]==2,'%s %s'%(n[0]-c[0],t))
    ev("Object.assign(WSZ,{h:1,len:1,curve:1,bend:90});STEP(1);1");c=n;t=drag((8,1),(10,3));n=N();exp('curve',n[0]>c[0],t)
    ev("Object.assign(WSZ,{curve:0});doAct('wall:%s');STEP(1);1"%other);c=n;t=drag((7,2),(9,2));n=N();exp('other wall on the corner',n[0]-c[0]==2,'%s %s'%(n[0]-c[0],t))
    ev("setView('all');STEP(4);1")
    # select one, let go, destroy one
    ev("setTool('pick');STEP(1);BMT();1");p=pt(6.5,5,1.2);do(['click',*p]);exp('click does not select the wall',ev("''+!!selWall")=='true');do(['click',*p]);exp('second click does not let go',ev("''+!selWall")=='true')
    ev("BMK('c');setTool('delete');STEP(1);1");c=N();do(['move',p[0]-6,p[1]],['move',*p]);do(['down'],['up']);n=N();exp('destroy',n[0]==c[0]-1,'%s %s'%(n[0]-c[0],ev('BMT()')));exp('wood back',n[3]-c[3]==(10 if id=='log' else 0),n[3]-c[3]);do(['key','Control+z']);same('c','undo of destroy')
    ev("setTool('look');STEP(1);1")
    if os.environ.get('PIC','1')=='1':
        import base64
        r=ev("(()=>{FAST(0);STEP(2,.05);const g=(i,j,h)=>lp(LF.get('tst'),i,j,h),u=__t.shot(g(9.6,9.6,4.6),g(4.6,3.2,.7),44);const v=__t.shot(g(5.0,4.6,1.7),g(5.6,2.0,1.3),70);FAST(1);return u+'|'+v;})()")
        for k,q in enumerate(r.split('|')):
            if ',' in q:open('/tmp/s/w_%s_%d.jpg'%(id,k),'wb').write(base64.b64decode(q.split(',')[1]))
    e=[l for l in post('/errs','').split('\n') if l and '404' not in l and l!='none']
    if e:bad.append('ERRORS '+' / '.join(e)[:300])
    return('BAD ' if bad else 'ok  ')+id+' · '+'; '.join(bad)
for k,id in enumerate(ids):
    try:print(test(id,ids[(k+7)%len(ids)] if len(ids)>1 else 'log'),flush=True)
    except Exception as e:print('CRASH',id,repr(e)[:300],flush=True)
