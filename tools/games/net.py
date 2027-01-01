"""Darts, pool, table tennis with a friend: two pages in one browser (python3 -u tools/friends/serve.py WEB PORT runs already).
python3 tools/games/net.py PORT TYPE part …     join · play (one starts alone, the friend joins) · auto SECONDS (both played by the computer's head, the state must agree) · look (one plays, the other looks on) · leave · pic NAME"""
import sys,os,time,json
H=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1:];PORT=A.pop(0);TYPE=A.pop(0);sys.argv=['use.py',PORT];sys.path.insert(0,os.path.join(H,'../friends'));import use
ev=use.ev;st=lambda w:json.loads(ev(w,'GST()'));bad=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'BAD  ')+n,'' if c else str(x)[:900],flush=True);bad.append(n) if not c else 0
def until(f,t=8):
    e=time.time()+t
    while time.time()<e:
        if f():return True
        time.sleep(.15)
    return False
def live():
    for w in'ab':ev(w,open(os.path.join(H,'net.js')).read());ev(w,'LIVE(0);GLIVE(1)')
def pic(n):
    for w in'ab':
        ev(w,'GPIC()');open('/tmp/net_%s_%s.jpg'%(n,w),'wb').write(use.urllib.request.urlopen(use.urllib.request.Request('http://localhost:%s%s/shot'%(PORT,'/b' if w=='b' else ''),b''),timeout=120).read())
Z={'gamdart':2.2,'gamdarts':2.2}.get(TYPE,1.9);X=0 if Z>2 else 0
while A:
    p=A.pop(0);t0=time.time()
    if p=='join':
        u0=use.ev
        def e2(w,js):
            if js=='USEhouse()':js="window.KC=PUT('%s',5,5,0,{});DONE();1"%TYPE
            return u0(w,js)
        use.ev=e2;use.join();use.ev=u0;live()
    elif p=='js':live()
    elif p=='play':
        ev('a','GAM.on&&GAM.leave();GGO(.3,%s)'%Z);ev('b','GAM.on&&GAM.leave();GGO(-.6,%s)'%(Z+.3));print(ev('a','(()=>{const r=GAM.start(GKEY());GAM.pro(GAM.on.W.k).o.op=1;GAM.play(GAM.on);return r})()'))
        ok('the friend sees him play the computer',until(lambda:st('b')['V']==1 and st('b')['g']),(st('a'),st('b')));time.sleep(.5);pic('see')
        print(ev('b','GAM.start(GKEY())'));ok('a game for two in both',until(lambda:st('a')['A'][1] and st('a')['A'][1][0]=='1' and st('b')['on'] and st('b')['me']==1 and st('b')['g'] and not st('b')['menu']),(st('a'),st('b')))
    elif p=='auto':
        n=float(A.pop(0))
        for w in'ab':ev(w,'GAM.auto=1')
        e=time.time()+n;k=0
        while time.time()<e:
            time.sleep(1);k+=1;a,b=st('a'),st('b')
            if k%8==0:print('  ',a['n'],b['n'],a['ph'],b['ph'],json.dumps(a['g'])[:170],flush=True)
            if k==6:pic('auto')
            if a['g'] and a['g'].get('done',-1)>=0:break
        for w in'ab':ev(w,'GAM.auto=0')
        same=lambda:(lambda a,b:a['n']==b['n'] and a['g']==b['g'])(st('a'),st('b'));ok('both agree',until(same,12),(st('a'),st('b')))
    elif p=='look':
        ev('b','GAM.on&&GAM.leave();GGO(-1.2,%s)'%(Z+.5));ok('the one left is told',until(lambda:not st('a')['A'][1]),st('a'));ev('a','GAM.play(GAM.on)');ok('whoever looks on sees two players',until(lambda:st('b')['V']==1 and st('b')['g'] and st('b')['A'][1]),(st('a'),st('b')));time.sleep(2);pic('look')
    elif p=='host':
        ev('a','GAM.leave()');ok('the friend goes on alone when he who ran it leaves',until(lambda:st('b')['on'] and not st('b')['A'][0]),st('b'));print(ev('b','GAM.play(GAM.on);1'));ok('and plays',until(lambda:st('b')['me']==0 and st('b')['own'] and st('b')['g']),st('b'))
    elif p=='leave':
        for w in'ab':ev(w,'GAM.on&&GAM.leave()')
        ok('nothing left',until(lambda:st('a')['V']==0==st('b')['V']),(st('a'),st('b')))
    elif p=='pic':pic(A.pop(0))
    print(p,round(time.time()-t0),'s',flush=True)
for w in'ab':print(w,'errors:',st(w)['err'])
