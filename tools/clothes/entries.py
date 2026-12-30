"""The ways into the wardrobe, with real clicks and keys (tools/items/lot.js and tools/clothes/wdr.js loaded first): the inventory's button, the piece of furniture (doors, Esc keeps the clothes, Cancel puts them back)."""
import os,json,urllib.request as U
P=os.environ.get('UP_PORT','8771')
def post(p,b):return U.urlopen(U.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=100).read().decode()
J=lambda s:json.loads(post('/eval','JSON.stringify(%s)'%s) or 'null')
bad=0
def ok(w,x,n=''):
    global bad;bad+=not x;print('ok    ' if x else 'FAILED',w,n if not x else '')
do=lambda *a:post('/do',json.dumps(list(a)))
def click(q):
    r=J("(()=>{const b=document.querySelector('%s').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];})()"%q);ok('to click: '+q,r[2]>0,r);do(['move',r[0],r[1],2],['click',r[0],r[1]])
up=lambda:J("!document.getElementById('custom').hidden&&!!WDR.on")
post('/eval',"if(!document.getElementById('custom').hidden)custClose(true);CLO.me.wear={hat:['beanie','plain',[]]};openInv();document.body.classList.add('invopen');1")# the hands that pull it up need real animation frames, this browser has none
for i in range(20):
    post('/eval','STEP(6,.05);1')
    if J("getComputedStyle(document.getElementById('custBtn')).visibility==='visible'&&(b=>b.top>0&&b.bottom<innerHeight)(document.getElementById('custBtn').getBoundingClientRect())"):break
click('#custBtn');ok('inventory button opens it',up())
click('#wdTabs [data-t=neck]');click('.wdC[data-id=scarf]');do(['key','Escape']);post('/eval','STEP(3,.05);1')
ok('Esc shuts it',not up());ok('and keeps the scarf','neck'in J('CLO.me.wear'))
post('/eval',"if(typeof closeInv==='function')closeInv();STEP(5,.05);PUT('wardrobe',5,5);DONE();window.WK=Object.keys(state.items).find(k=>state.items[k].type==='wardrobe');WRDUSE.go(WK);STEP(16,.05);1")
ok('furniture opens it',up())
click('#wdTabs [data-t=coat]');click('.wdC[data-id=bomber]');ok('coat on','coat'in J('CLO.me.wear'));click('#cuCancel');post('/eval','STEP(6,.05);1')
ok('Cancel shuts it',not up());ok('and the coat is off again','coat'not in J('CLO.me.wear'));ok('doors shut',J('WRDUSE.k')is None)
post('/eval',"WRDUSE.go(WK);STEP(16,.05);1");do(['key','Escape']);post('/eval','STEP(6,.05);1');ok('Esc from the furniture',not up())
ok('no Esc menu behind',J("document.getElementById('menuWrap').hidden!==false"))
print(bad,'failed')
