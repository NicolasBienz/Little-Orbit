"""Chairs at tables with the real mouse:  python3 tools/build/chairs.py PORT [part,...]      (page: sh tools/build/start.sh PORT, then r.sh file tools/build/chairs.js)
place: six kinds of chairs round tables of several shapes, says where each went and what runs through what. Pictures in /tmp/s/ch_*.jpg"""
import sys,json,os,base64
B=os.path.dirname(os.path.abspath(__file__));A=sys.argv[:];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
os.makedirs('/tmp/s',exist_ok=True)
CH=[('chair',''),('chair','windsor'),('chair','cafe'),('chair','throne'),('chair','steel'),('nchair','captain'),('chair','papasan'),('nchair','club'),('bench','plank')]
def hold(t,s=''):
    ev("setTool('look');chrLook('%s','%s');doAct('item:%s');STEP(2);1"%(t,s,t))
def at(x,y):return J("JSON.stringify(BMP(%f,%f))"%(x,y))
def put(x,y):
    q=at(x,y);do(['move',q[0]-25,q[1]-15],['move',*q]);i=wait([])
    if not i or not i['hov'] or i['hov']['bad']:return 'NO %.1f,%.1f %s'%(x,y,i and i['hov'])
    n=i['n'];do(['down'],['up']);j=info();return '' if j['n']==n+1 else 'NOT PLACED %s'%j['t']
def pic(name,ang=.5,d=3.4,h=2.3,f=42):
    ev("FAST(0);STEP(1);1")
    r=ev("(()=>{const F=LF.get('tst');return __t.shot(lp(F,5+Math.sin(%f)*%f/T,5+Math.cos(%f)*%f/T,%f),lp(F,5,5,.4),%d)})()"%(ang,d,ang,d,h,f))
    ev("FAST(1)")
    if 'base64,' in r:open('/tmp/s/ch_%s.jpg'%name,'wb').write(base64.b64decode(r.split('base64,')[1].strip('"')))
    else:print('no picture',r[:200])
TABS={'round':[('table','pedestal',5,5)],'bistro':[('table','bistro',5,5)],'wide':[('table','gate',5,5)],'farm':[('table','',5,5)],'long':[('table','',4.65,5),('table','',5.35,5)],'picnic':[('table','picnic',5,5)]}
def place(only=None):
    for n,(tn,T_) in enumerate(TABS.items()):
        for t,s in CH:
            if only and only!=tn:continue
            ev("chrTab(%s)"%json.dumps([list(q) for q in T_]));hold(t,s);b=[]
            for x,y in ((5,5.55),(5,4.45),(5.6 if tn!='long' else 5.95,5),(4.4 if tn!='long' else 4.05,5)):
                r=put(x,y);r and b.append(r)
            ev("setTool('look');STEP(1);1");print('==',tn,t+'/'+s,'; '.join(b));print(ev('chrSay()'),flush=True)
            if s in('windsor','throne','captain','plank'):pic(tn+'_'+t+s)
NOW="JSON.stringify(chrAll().map(q=>[q[0],q[1].type,+(+q[1].gx).toFixed(2),+(+q[1].gy).toFixed(2),q[1].rot||0]))"
def undo(name):# after BMK('a') before it
    ev("STEP(2);BMK('b');1");do(['key','Control+z']);r=ev("BMQ('a')");do(['key','Control+y']);q=ev("BMQ('b')");print('   %s: undo %s · redo %s'%(name,r[:200],q[:200]))
def drag(k,dx,dy):# the thing k, dragged that far on the screen
    ev("setTool('pick');closePop();STEP(2);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(k))
    if not q:return print('   nowhere to grab',k)
    do(['move',*q],['down'],['move',q[0]+12,q[1]+6,2],['move',q[0]+dx,q[1]+dy,5]);wait([]);do(['up']);ev('STEP(2)')
def key(t,n=0):return J("JSON.stringify(chrAll().filter(q=>q[1].type==='%s').map(q=>q[0]))"%t)[n]
def setup(tab=('table','',5,5),s='windsor',P=((5,5.55),(5,4.45),(5.6,5),(4.4,5))):
    ev("chrTab(%s)"%json.dumps([list(tab)]));hold('chair',s)
    for p in P:r=put(*p);r and print('   ',r)
    ev("setTool('look');STEP(1);TL.length=0;1")
def edit():
    setup();print('start\n'+ev('chrSay()'));cr=J('state.credits')
    ev("BMK('a');1");drag(key('table'),170,-40);print('table moved\n'+ev('chrSay()'),ev(NOW),ev('BMT()'));undo('move table');pic('moved')
    ev("BMK('a');1");q=J("JSON.stringify(BMO(%s))"%json.dumps(key('table')));click(*q);print('selected',info()['pop']);do(['move',*q],['down','right'],['move',q[0]+40,q[1],3],['move',q[0]+180,q[1],4],['up','right']);print('table turned\n'+ev('chrSay()'),ev(NOW),ev('BMT()'));undo('turn table');pic('turned')
    setup();ev("BMK('a');1");drag(key('chair'),0,150);print('chair pulled away\n'+ev('chrSay()'));undo('move chair')
    drag(key('chair',3),0,-120);print('and near the table again\n'+ev('chrSay()'))
    print('money',(J('state.credits') or 0)-cr)
def edit2():
    setup(P=((5,5.55),));k=key('chair');ev("BMK('a');1");q=J("setTool('pick');STEP(2);JSON.stringify(BMO(%s))"%json.dumps(k));click(*q);B=J('STEP(1);BMB()') or [];cp=next((b for b in B if 'p:copy' in b['d']),None);print('copy icon',cp and cp['l'])
    if cp:click(cp['x'],cp['y'])
    for x,y in((5,4.45),(5.6,5)):print('  copy',x,y,put(x,y) or 'placed')
    ev("setTool('look');1");print(ev('chrSay()'));undo('one copy')
    k=key('chair');q=J("setTool('pick');STEP(2);JSON.stringify(BMO(%s))"%json.dumps(k));click(*q);ev("BMK('a');1");do(['move',*q],['down','right'],['up','right']);print('chair turned\n'+ev('chrSay()'),ev('BMT()'));undo('turn chair')
    ev("setTool('pick');closePop();STEP(1);1");k=key('chair');q=J("JSON.stringify(BMO(%s))"%json.dumps(k));click(*q);ev("BMK('a');1");B=J('STEP(1);BMB()') or [];print('icons',[b['l']+' '+b['d'] for b in B if b['id']=='objIcons'])
    b=next((b for b in B if b['id']=='objIcons' and 'store' in b['d'] or 'stash' in b['d']),None);b and click(b['x'],b['y']);print('chair to the storage\n'+ev('chrSay()'),ev('BMT()'));undo('storage')
def ghost():# the table in hand with its chairs, and a blueprint of it all
    setup();ev("setTool('pick');closePop();STEP(2);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(key('table')));do(['move',*q],['down'],['move',q[0]+12,q[1]+6,2],['move',q[0]+150,q[1]-20,5]);wait([]);ev("FAST(0);STEP(2);1")
    open('/tmp/s/ch_ghost.jpg','wb').write(urllib.request.urlopen(urllib.request.Request('http://localhost:%s/shot'%P,data=b'')).read());ev('FAST(1)');ev("BMK('a');1");do(['key','Escape']);do(['up']);ev('STEP(2)');print('escape\n'+ev('chrSay()'))
    setup();n0=J('Object.keys(state.lots).length');q=at(2,2);ev("setTool('pick');closePop();STEP(1);1");click(*q);print(ev("$('pop').hidden?'none':$('popB').innerText.replace(/\\n/g,' | ')")[:200])
    b=J("(()=>{const r=document.querySelector('#popB [data-p=\"bprint\"]')?.getBoundingClientRect();return r?JSON.stringify([r.x+r.width/2,r.y+r.height/2]):'null'})()");print('blueprint button',b)
    if b:
        click(*b);ev("STEP(3);doAct('tool:prints');STEP(2);1");b=J("(()=>{const r=document.querySelector('#bprints .pri').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()");click(*b)
        ev("BMV(5,5,{off:26,d:24,p:1.1});STEP(2);1");do(['move',600,330],['move',640,340]);wait([]);do(['down'],['up']);ev('STEP(3)')
        print('lots',n0,J('Object.keys(state.lots).length'),ev('BMT()'));print(ev("JSON.stringify(Object.entries(state.items).filter(q=>q[1].lot&&q[1].lot!=='tst').map(([k,r])=>[r.type,r.gx,r.gy,r.rot,isSeat(r)?tuckOf(r)?.d:0]))"));ev("for(const k in state.items)if(state.items[k].lot&&state.items[k].lot!=='tst')delete state.items[k];for(const k in state.lots)if(k!=='tst')delete state.lots[k];bprClose();rebuild();commit();1")
def room():# a table moved to where a chair has no room: the chair stays where it stood, or goes to the storage when the table stands there now
    for name,dx,dy in(('far',170,-40),('near',0,75)):
        setup(P=((5,5.55),(5,4.45)));ev("BMK('a');1");drag(key('table'),dx,dy);A=J(NOW);t=next(q for q in A if q[1]=='table');do(['key','Control+z']);ev('STEP(2)')
        gx,gy=t[2],t[3]+.55;ev("addObj('items','blk',state.items.blk={type:'crate',lot:'tst',l:0,gx:%f,gy:%f,rot:0,i:state.items[%s].i,j:state.items[%s].j});STEP(2);1"%(gx,gy,json.dumps(key('table')),json.dumps(key('table'))))
        print(name,'before',ev(NOW));ev("BMK('a');1");drag(key('table'),dx,dy);print('after',ev(NOW),'storage',ev("JSON.stringify((state.stash||state.storage||[]))")[:200],ev("$('toast')?.innerText"));undo(name);ev("removeObj('items','blk');delete state.items.blk;1")
PT={'room':room,'ghost':ghost,'place':place,'edit':edit,'edit2':edit2}
if __name__=='__main__':
    for p in (A[2] if len(A)>2 else 'place').split(','):
        k=p.split(':');PT[k[0]](*k[1:])
