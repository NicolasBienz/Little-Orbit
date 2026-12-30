"""A label taken off by hand, real mouse and keys:  python3 tools/restaurant/lot/unlabel.py PORT [kind,kind,...] [picture folder]
page: tools/build/start.sh PORT; then biz.js, hard.js (tools/biz), start.js, house.js as window.HOUSE, unlabel.js. For each kind: the name over the lot opens the panel; the red button; Ctrl+Z; the card in each of the three build menus, then a click on the lot, on what stands on it, or on the name; put back by its card: the same name. 'ok' or what was wrong."""
import sys,json,urllib.request,os
P=sys.argv[1];KS=(sys.argv[2] if len(sys.argv)>2 and sys.argv[2] else 'rst,store,hotel,zoo,park').split(',');OUT=sys.argv[3] if len(sys.argv)>3 else ''
def post(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,p),data=b if isinstance(b,bytes) else b.encode()),timeout=280).read()
ev=lambda c:post('/eval',c).decode()
do=lambda *L:post('/do',json.dumps(list(L))).decode()
st=lambda:json.loads(ev("for(let i=0;i<14;i++){rslTick(.05);bzTick(.05);}STEP(9,.05);ST()"))
def shot(n):
    if OUT:os.makedirs(OUT,exist_ok=True);ev('FAST(0);STEP(3);1');open(OUT+'/'+n+'.jpg','wb').write(post('/shot',b''));ev('FAST(1)')
def at(js):
    r=json.loads(ev(js) or 'null')
    return r
def click(q):do(['move',q[0]-7,q[1]-3],['move',q[0],q[1]],['js','STEP(3,.05)'],['down'],['up'],['js','STEP(3,.05)'])
TAG="(()=>{STEP(9,.05);const e=document.querySelector('#rmTags .lb');if(!e)return'null';const r=e.getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()"
LOOP="for(let i=0;i<40;i++){beltLast=performance.now()-50;beltLoop();}STEP(3,.05);"
BLAB="(()=>{const e=[...document.querySelectorAll('.blab')].find(e=>e.offsetWidth&&e.innerText.trim().startsWith('%s'));if(!e)return'null';const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y-70;return x<150||x>innerWidth-150?'null':JSON.stringify([x,y,document.elementFromPoint(x,y)?.closest('#dock')?'':'covered'])})()"
ARR="(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')==='Slide the belt right'&&e.offsetWidth);if(!e)return'null';const r=e.getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()"
def card(m,name):
    """to the card by hand: the belt slides with its arrow; in the other two menus the cards of a lot stand behind the card Lot"""
    if m!='belt':
        q=at("UBTN('%s')"%name)
        if q:return q
        q=at("UBTN('Lot','.bmC')")
        if not q:return None
        click(q);ev('STEP(4,.05)');return at("UBTN('%s','.bmC')"%name)
    for i in range(12):
        ev(LOOP+'1');q=at(BLAB%name)
        if q:return q
        a=at(ARR)
        if not a:return None
        click(a)
PAN="(()=>{const e=document.querySelector('#rmPan [data-r=unlabel]');if(!e)return'null';e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,e.contains(h)?'':'covered'])})()"
NAME={'rst':'Restaurant','store':'Store','hotel':'Hotel','zoo':'Zoo','park':'Theme park'}
for k in KS:
    bad=[];s=json.loads(ev("UI('%s')"%k));n0=s['n'];name=s['tags']
    def exp(what,ok,x=''):
        if not ok:bad.append('%s (%s)'%(what,x))
        return ok
    def gone(how):
        s=st();exp(how+': still labelled',s['of'] is None,s);exp(how+': something built changed',s['n']==n0,s['n']);exp(how+': no toast',('Label removed · '+NAME[k]) in s['t'],s['t']);exp(how+': the name stays',not s['tags'],s['tags']);exp(how+': no choice in the panel','Hotel' in s['pan'] and 'Remove' not in s['pan'],s['pan'])
    def back(how):
        ev('for(let i=0;i<200;i++){rslTick(.05);bzTick(.05);}1');s=st();exp(how+': not back',s['of']==k,s);exp(how+': name',s['tags']==name,s['tags']);exp(how+': closed',str(s['open'])==str(s0),s['open'])
    s=st();s0=s['open'];name=s['tags'];exp('not open',str(s0)=='1',s0)
    q=at(TAG);click(q);s=st();exp('the name does not open the panel','Remove label' in s['pan'],s['pan']);shot(k+'_panel')
    q=at(PAN)
    if exp('no button in the panel',q):
        if q[2]:exp('button',0,q[2])
        click(q);gone('panel');shot(k+'_off');do(['key','Control+z']);back('undo');do(['key','Control+y']);exp('redo',st()['of'] is None);do(['key','Control+z']);back('undo 2')
    for i,m in enumerate(['belt','house','desk']):
        ev("closePop();BMN.set('%s');setTool('pick');BELT.cat='structure';BELT.view='cat';BELT.sub=BELT.room=null;BELT.key='';BMN.at={k:'build'};renderTray();for(let i=0;i<12;i++){beltLast=performance.now()-50;beltLoop();}STEP(3,.05);TL.length=0;1"%m)
        q=card(m,'Remove label')
        if not exp(m+': no card',q):continue
        if q[2]:exp(m+': card',0,q[2])
        shot(k+'_card_'+m);click(q);s=st();exp(m+': not in hand',s['arm']==1,s)
        q=at(TAG) if i==1 else at("JSON.stringify(BMP(%s))"%('.7,.7' if i==0 else 'LF.get("tst").w/2,LF.get("tst").h/2,1'))
        do(['move',q[0],q[1]]);st();shot(k+'_armed_'+m);click(q);gone(m)
        q=card(m,NAME[k])
        if not exp(m+': no card to put it back',q):continue
        click(q);ev('STEP(3,.05)');q=at("JSON.stringify(BMP(.7,.7))");click(q);s=st()
        s=st();exp(m+': put back',s['of']==k,s);ev("for(let i=0;i<200;i++){rslTick(.05);bzTick(.05);}closePop();1");back(m+' put back')
    ev("BMN.set('house')");print(k,'ok' if not bad else 'WRONG:\n   '+'\n   '.join(bad),flush=True)
print('errors:',post('/errs',b'').decode())
