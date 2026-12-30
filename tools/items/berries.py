"""Leaves and berries, picked with a real mouse: python3 tools/items/berries.py   (a new game on New Home in the test browser of up.sh; berries.js is loaded by itself)
Every line is one check: OK or BAD with what came out."""
import json,sys,os,urllib.request
P=os.environ.get('UP_PORT','8771');D=os.path.dirname(os.path.abspath(__file__));bad=0
def post(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/%s'%(P,p),data=b.encode()),timeout=280).read().decode()
def ev(js):return post('eval',js)
def J(js):
    r=ev('JSON.stringify('+js+')')
    try:return json.loads(r)
    except Exception:return r
def do(*l):return post('do',json.dumps(l))
def ok(n,c,x=''):
    global bad;bad+=not c;print('OK ' if c else 'BAD',n,x,flush=True)
ev(open(D+'/lot.js').read());ev(open(D+'/berries.js').read())
ev("BYT.hold(null);BYT.enemies();BYT.gl(0);seasonDev('summer');BRY.fresh();fp.tp=false;1")
post('size','960,540');do(['move',480,300],['down'],['up']);ev('document.pointerLockElement||lockPointer();STEP(4);1')
print('pointer locked:',ev('!!document.pointerLockElement'));G=2 if J("skillHas('m1')") else 1
def pick(kind,held=None,tp=False,steps=26,go=True):
    ev("BYT.hold(%s);fp.tp=%s;STEP(4);1"%(json.dumps(held),'true' if tp else 'false'))
    k=J("BYT.find('%s')"%kind) if go else go
    if not k:return None
    ev("BYT.go('%s');BYT.enemies();TL.length=0;1"%k);a=J('BYT.bag()');W=ev("BYT.why('%s')"%k);do(['down','right'],['up','right']);ev('STEP(%d,.05);1'%steps);b=J('BYT.bag()')
    return dict(k=k,why=W,d={q:b[q]-a[q] for q in a},say=J('TL'),held=J('heldItem()'),h=held)
if 'pick' in sys.argv or len(sys.argv)<2:
    gun='cowboy'
    for tp in(False,True):
        ev('BYT.fresh();1')
        # (a daisy gives nothing, but a leafy plant right beside it may be picked)
        for h in(None,'axe','fapple',gun):
            for kind,l,b in(('good',2,'fberry'),('bad',2,'tberry'),('bush',2,None),('fern',1,None),('daisy',0,None)):
                r=pick(kind,h,tp)
                if not r:print('--- none free:',kind);continue
                d=r['d'];good=(d['leaves'] in(0,G) if kind=='daisy' else d['leaves']==l*G) and all((2<=d[q]<=4) if q==b else d[q]==0 for q in('fberry','tberry')) and r['held']==r['h']
                ok('%s %s with %s'%('3rd' if tp else '1st',kind,h),good,'%s %s'%(d,r['say'])+('' if good else ' '+r['why']))
if 'grow' in sys.argv or len(sys.argv)<2:
    ev('BYT.fresh();1');r=pick('good');k=r['k'];print('   ',r['d'],r['say'],r['why']);w=lambda s:J("(()=>{const r=state.items['%s'];r.bt-=%d*1000;STEP(8);return[brWhen(r),objs.items.get('%s').children[0].children[0].geometry.index.count]})()"%(k,s,k))
    ok('berries gone after picking',w(0)[0]=='',w(0));ev("BYT.go('%s');TL.length=0;1"%k);do(['down','right'],['up','right']);ok('at once again: nothing',J('TL')!=[],J('TL'))
    q=[w(301),w(420),w(481)];ok('back bit by bit',[x[0] for x in q]==['g','h','r'] and q[0][1]<q[2][1]*1.6,q)
def click(n=40):do(['down'],['up']);ev('STEP(%d,.05);1'%n)
if 'eat' in sys.argv or len(sys.argv)<2:
    ev("BYT.enemies();fp.tp=false;profile.needs&&0;needs().food=50;BYT.hold('fberry');profile.res.fberry=12;profile.res.tberry=7;profile.hp=hpMax();VIT.use=null;1")
    f0=J('needs().food');click();n=J("[needs().food,profile.res.fberry,buffList().map(b=>b.id)]");ok('5 good ones eaten',n[1]==7 and 1.7<n[0]-f0<2.7 and 'poisoned' not in n[2],[f0,n])
    ev("BYT.hold('tberry');profile.res.tberry=7;1");f0=J('needs().food');h0=J('hpNow()');click();n=J("[needs().food,profile.res.tberry,buffList().map(b=>b.id+' '+(b.left|0)),hpNow()]");ok('3 poisonous ones eaten',n[1]==4 and 'poisoned' in str(n[2]),[f0,h0,n])
    ev("BYT.enemies();STEP(500,.05);1");m=J("[hpNow(),hpMax(),+BRY.gr.toFixed(2)]");ok('half a minute: health down, he is green',m[1]*.5<=m[0]<h0-15 and m[2]>.9,m)
    ev("for(let i=0;i<14;i++){BYT.enemies();STEP(100,.05);}1");m=J("[hpNow(),hpMax(),+BRY.gr.toFixed(2),buffList().map(b=>b.id),VIT.down]");ok('after a minute: half at least, well again',m[0]>=m[1]*.499 and m[2]==0 and 'poisoned' not in m[3] and not m[4],m)
if 'owl' in sys.argv or len(sys.argv)<2:
    ev("window.D0=window.D0||Date.now;window.OFF=0;Date.now=()=>D0.call(Date)+OFF;BYT.enemies();fp.tp=false;delete profile.owl;needs().rest=60;needs().food=80;BYT.hold('powl');profile.res.powl=3;VIT.use=null;1")
    ev('TL.length=0;1');click(60);n=J("[owlLeft(),profile.res.powl,buffList().filter(b=>b.id==='owl').map(b=>b.tag),TL]");ok('potion drunk',86000<n[0]<=86400 and n[1]==2 and n[2]==['23 h'],n)
    ev("needs().rest=60;needs().food=80;1");ev("for(let i=0;i<10;i++){BYT.enemies();STEP(100,.1);}1");n=J('[needs().rest,needs().food]');ok('100 s: energy stays, hunger goes on',n[0]==60 and n[1]<79.5,n)
    ev("OFF=23.5*3600e3;STEP(3);1");n=J("[owlLeft()/60,buffList().filter(b=>b.id==='owl').map(b=>b.tag)]");ok('after 23.5 hours',29<n[0]<30.1 and n[1]==['29 min'],n)
    ev("VIT.use=null;1");click(60);n=J('[owlLeft()/3600,profile.res.powl]');ok('another one: 24 h again, not more',23.9<n[0]<=24 and n[1]==1,n)
    ev("OFF=0;profile.owl=Date.now()+20*3600e3;saveProfile();save();1");k=J("BYT.find('good',{keep:1})");ev("state.items['%s'].bt=Date.now();state.items['%s'].lt=Date.now();save();saveProfile();1"%(k,k));t=J('profile.owl')
    print(post('again',''));ev(open(D+'/lot.js').read());ev(open(D+'/berries.js').read());ev("BYT.gl(0);window.D0=Date.now;window.OFF=0;1");n=J("[profile.owl,state.items['%s']&&state.items['%s'].bt>0,profile.res.tberry,profile.res.fberry]"%(k,k));ok('game closed and opened: potion, bush, both stacks still there',n[0]==t and n[1] and n[2]>0 and n[3]>0,n)
    ev("Date.now=()=>D0.call(Date)+OFF;OFF=20.1*3600e3;TL.length=0;needs().rest=60;STEP(4);1");ev("for(let i=0;i<10;i++){BYT.enemies();STEP(100,.1);}1");n=J("[profile.owl||0,needs().rest,TL]");ok('worn off after 24 h: tired again',n[0]==0 and n[1]<59.7 and any('wore off' in x for x in n[2]),n)
    ev('Date.now=D0;1')
print('bad:',bad);ev('BYT.gl(1);1');print(post('errs',''))
