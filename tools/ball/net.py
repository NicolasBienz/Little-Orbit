"""Basketball with a friend: two pages in one browser (python3 -u tools/friends/serve.py WEB PORT runs already).   python3 tools/ball/net.py PORT part …     join · both (both on the court, pass, shoot, take) · match N (both played by the computer's head, N v N) · look (one plays, the other looks on) · leave · pic NAME"""
import sys,os,time,json
H=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1:];PORT=A.pop(0);sys.argv=['use.py',PORT];sys.path.insert(0,os.path.join(H,'../friends'));import use
ev=use.ev;st=lambda w:json.loads(ev(w,'NBST()'));bad=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'BAD  ')+n,'' if c else str(x)[:600],flush=True);bad.append(n) if not c else 0
def until(f,t=8):
    e=time.time()+t
    while time.time()<e:
        if f():return True
        time.sleep(.15)
    return False
def fl(f):
    for w in'ab':ev(w,open(os.path.join(H,f)).read())
def live(v=1):
    for w in'ab':ev(w,'LIVE(0);NBLIVE(%d)'%v)
def pic(n):
    for w in'ab':
        ev(w,'BPIC()');open('/tmp/net_%s_%s.jpg'%(n,w),'wb').write(use.urllib.request.urlopen(use.urllib.request.Request('http://localhost:%s%s/shot'%(PORT,'/b' if w=='b' else ''),b''),timeout=120).read())
while A:
    p=A.pop(0);t0=time.time()
    if p=='join':
        pass
        u0=use.ev
        def e2(w,js):
            if js=='USEhouse()':js="window.KC=PUT('balhalf',5,5,0,{lk:{s:'indoor'}});DONE();1"
            return u0(w,js)
        use.ev=e2;use.join();use.ev=u0;fl('net.js');live()
    elif p=='fns':fl('net.js');live()
    elif p=='both':
        for w,x in('a',-1),('b',1.5):ev(w,'BPL.on&&BPL.leave();BPAT(%s,1)'%x)
        print(ev('a','BPL.start(KCT())'));time.sleep(1);print(ev('b','BPL.start(KCT())'))
        ok('both there',until(lambda:len(st('a')['A'])==2 and len(st('b')['A'])==2),(st('a'),st('b')));ok('one runs it',st('a')['run'] and not st('b')['run'],(st('a'),st('b')))
        ok('the host has the ball in both',until(lambda:st('a')['held']=='h'==st('b')['held']),(st('a'),st('b')))
        ev('a',"BPL.act(BPL.on,'pass')");ok('a pass reaches the friend',until(lambda:st('b')['held']=='1' and st('a')['held']=='1'),(st('a'),st('b')));time.sleep(.6)
        pic('hold');a,b=st('a'),st('b');ok('the ball is at one place',sum((p-q)**2 for p,q in zip(a['b'][::2],b['b'][::2]))<.5,(a,b))
        ev('b',"BPL.act(BPL.on,'cross');1");time.sleep(1);ev('b',"BPL.on.hold=1;BPL.act(BPL.on,'shoot');const a=BPL.on.me.act;if(a)a.auto=a.TR;a&&a.k");ok('his shot falls in both',until(lambda:'made' and ev('b','BPL.on.st.made')=='1',5),st('b'));ok('and comes back to him',until(lambda:st('b')['held']=='1' and st('a')['held']=='1'),(st('a'),st('b')))
        ev('b',"BPL.act(BPL.on,'pass')");ok('a pass back',until(lambda:st('b')['held']=='h' and st('a')['held']=='h'),(st('a'),st('b')))
    elif p in('bad','good'):
        for w in'ab':ev(w,'Object.assign(LINE_WIRE,%s);1'%('{ms:130,jit:60,loss:.25}' if p=='bad' else '{ms:30,jit:10,loss:0}'))
    elif p=='on':
        for w,x in('a',-1),('b',1.5):ev(w,'BPL.on||(BPAT(%s,1),BPL.start(KCT()))'%x);time.sleep(.8)
    elif p=='match':
        n=A.pop(0);ev('b',"(()=>{if(!BPL.on)BPL.start(KCT());BPL.menu(BPL.on);const g=BPL.pro().g;g.n=%s;g.fr=0;BPL.play(BPL.on);return 1})()"%n);ok('a game in both',until(lambda:st('a')['m'] and st('b')['m']),(st('a'),st('b')))
        for w in'ab':ev(w,'BAUTO(1);NBSEEN.length=0;1')
        e=time.time()+60;L=[];df=0;k=0
        while time.time()<e:
            a,b=st('a'),st('b');k+=1;L.append((a['m'],b['m'],a['held'],b['held']))
            if not a['m'] or not b['m']:break
            if a['m'][0]=='end':break
            time.sleep(1)
            if k%6==0:print('  ',a['m'],b['m'],a['held'],b['held'],a['ms'],b['ms'],flush=True)
            if k==8:pic('match')
        time.sleep(1);a,b=st('a'),st('b');ok('the score is the same',a['m'] and b['m'] and a['m'][1]==b['m'][1],(a,b));ok('somebody scored',a['m'] and a['m'][1]!='0:0',(a,b));print(ev('a','NBSEEN.join("|")'));print(ev('b','NBSEEN.join("|")'))
    elif p=='look':
        ev('b','BPL.on&&BPL.leave();BPAT(3,4)');ok('the game ends when he leaves',until(lambda:not st('a')['m']),st('a'));ev('a','BAUTO(0);BPL.menuOff();BPL.match(BPL.on,{n:2,to:11,lv:1});1');ok('whoever looks on sees the ball and three more',until(lambda:(lambda q:q.get('look') and q['look'][0][1]==3)(st('b'))),(st('a'),st('b')));time.sleep(2);pic('look');print(ev('b','BPL.start(KCT())+" "+!!BPL.on'))
    elif p=='leave':
        ev('a','BPL.on&&BPL.leave()');ok('nothing left',until(lambda:st('b').get('look')==[]),st('b'))
    elif p=='pic':pic(A.pop(0))
    print(p,round(time.time()-t0),'s',flush=True)
print('thrown',[ev(w,'window.NBERR||""') for w in'ab']);print('errors',[use.post(w,'errs')[-900:] for w in'ab']);print('BAD',bad)
