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
ev("BYT.enemies();BYT.gl(0);seasonDev('summer');BRY.fresh();fp.tp=false;1")
do(['move',640,300],['down'],['up']);ev('document.pointerLockElement||lockPointer();STEP(4);1')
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
        for h in(None,'axe','fapple',gun):
            for kind,l,b in(('good',2,'fberry'),('bad',2,'tberry'),('bush',2,None),('fern',1,None),('daisy',0,None)):
                r=pick(kind,h,tp)
                if not r:print('--- none free:',kind);continue
                d=r['d'];good=d['leaves']==l*G and all((2<=d[q]<=4) if q==b else d[q]==0 for q in('fberry','tberry')) and r['held']==r['h']
                ok('%s %s with %s'%('3rd' if tp else '1st',kind,h),good,'%s %s'%(d,r['say'])+('' if good else ' '+r['why']))
if 'grow' in sys.argv or len(sys.argv)<2:
    r=pick('good');k=r['k'];w=lambda s:J("(()=>{const r=state.items['%s'];r.bt-=%d;STEP(2);return[brWhen(r),objs.items.get('%s').children[0].children[0].geometry.index.count]})()"%(k,s,k))
    ok('berries gone after picking',w(0)[0]=='',w(0));ev("BYT.go('%s');TL.length=0;1"%k);do(['down','right'],['up','right']);ok('at once again: nothing',J('TL')!=[],J('TL'))
    ok('back bit by bit',[w(301)[0],w(420)[0],w(481)[0]]==['g','h','r'])
print('bad:',bad);ev('BYT.gl(1);1');print(post('errs',''))
