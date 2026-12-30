"""The wardrobe with the real mouse and real keys in the test browser (tools/items/up.sh; tools/clothes/wdr.js in it first).
   python3 tools/clothes/wdr.py 1280,720 out.jpg : every tab, a piece, a style, a colour, take off, dice, save, name, night, put on, throw away, turn, zoom, keys, Cancel, Esc. Says what failed; the picture is of a full outfit."""
import sys,os,json,urllib.request as U
P=os.environ.get('UP_PORT','8771');bad=[];n=0
def post(p,b):return U.urlopen(U.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=280).read()
ev=lambda s:post('/eval',s).decode()
J=lambda s:json.loads(ev('JSON.stringify(%s)'%s) or 'null')
def ok(what,x,note=''):
    global n;n+=1
    if not x:bad.append(what);print('FAILED',what,note)
def at(q,i=0):
    r=J("(()=>{const e=document.querySelectorAll(%s)[%d];if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,h=document.elementFromPoint(x,y);return [x,y,!!h&&(h===e||e.contains(h)||h.contains(e)),b.width,b.height];})()"%(json.dumps(q),i))
    ok('there and on top: '+q,r and r[2],r);return r
def click(q,i=0,button=None):
    r=at(q,i)
    if r:post('/do',json.dumps([["move",r[0],r[1],2],["click",r[0],r[1]]+([button] if button else [])]))
    ev('DRW(1)')
W=lambda:J('CLO.me.wear')or{}
size=sys.argv[1];post('/size',size);ev("CLO.me.wear=null;WDR.no=0;if(!document.getElementById('custom').hidden)custClose(true);CLO.outfits().length=0;CLO.outSave();custOpen();showChar();WDR.tab;1");ev('DRW(2)')
for t,s,i in[('hat','hat','beanie'),('neck','neck','scarf'),('coat','coat','bomber'),('bottom','bottom','jeans'),('shoes','shoes','sneaker'),('gloves','gloves','gloves')]:
    click('#wdTabs [data-t=%s]'%t);click('.wdC[data-id=%s]'%i);ok('wears '+i,s in W() and W()[s][0]==i,W())
click('.wdS',2);a=W()['gloves'][1];ok('style',a==J("CLO.L.gloves.styles[2].id"),a)
click('.wdP [data-c="#f2c230"]');ok('colour',W()['gloves'][2][0]=='#f2c230',W())
click('.wdP .def');ok('first colour',not W()['gloves'][2] or W()['gloves'][2][0] is None,W())
click('#wdOff');ok('take off','gloves' not in W())
over=J("[...document.querySelectorAll('#wd button,#wd b,#wd .nm')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).overflow!=='visible')).map(e=>e.className+':'+e.textContent.slice(0,20))");ok('no text cut off',not over,over)
out=J("['#wdDice','#cuOk','#cuCancel','#wdOff','#wdTabs [data-t=body]'].filter(q=>{const b=document.querySelector(q).getBoundingClientRect();return b.width&&(b.right>innerWidth||b.bottom>innerHeight||b.left<0||b.top<0);})");ok('all inside',not out,out)
b4=W();click('.wdO.add');ok('outfit kept',J('CLO.outfits().length')==1)
click('#wdDice');ok('dice',W()!=b4 and len(W())>1,W())
click('.wdO:not(.add) .im');ok('outfit put on',W()==b4,W())
click('.wdO .nm[data-a=n]');post('/do',json.dumps([["key","Control+a"]]+[["key",k] for k in 'Rainy']+[["key","Enter"]]));ok('named',J('CLO.outfits()[0].n')=='Rainy',J('CLO.outfits()[0].n'))
click('.wdO .mn');ok('night',J('CLO.outfits()[0].t')=='night')
y=J('WDR.yt');r=at('#wdStage');post('/do',json.dumps([["move",r[0],r[1],2],["down"],["move",r[0]+120,r[1],6],["up"]]));ok('turned',abs(J('WDR.yt')-y-1.32)<.2,J('WDR.yt')-y)
post('/do',json.dumps([["wheel",-400]]));ok('closer',J('WDR.zt')>.4,J('WDR.zt'));post('/do',json.dumps([["wheel",900]]))
click('#wdTabs [data-t=hat]');post('/do',json.dumps([["key","e"]]));ok('E = next tab',J('WDR.tab')=='face');post('/do',json.dumps([["key","q"]]))
ev("document.querySelector('.wdC.on').focus()");post('/do',json.dumps([["key","ArrowLeft" if J("(()=>{const a=document.querySelector('.wdC.on').getBoundingClientRect(),b=document.querySelector('.wdC').getBoundingClientRect();return a.top<b.top+9;})()") else "ArrowUp"],["key","Enter"]]));ev('DRW(1)');ok('arrow and Enter',W().get('hat',['none'])[0]!='beanie',W())
if len(sys.argv)>2:ev("CLO.me.wear="+json.dumps(b4)+";WDR.set({...CLO.me.wear});DRQ();DRW(40)");open(sys.argv[2],'wb').write(post('/shot',''))
r=at('.wdO .dl');post('/do',json.dumps([['click',r[0],r[1]]]));ok('asks first',J('CLO.outfits().length')==1);post('/do',json.dumps([['js',"document.querySelector('.wdO .dl').click();document.querySelector('.wdO .dl')?.click();1"]]));ok('thrown away',J('CLO.outfits().length')==0)
sn=J('WDR.sn');click('#cuCancel');ok('Cancel puts it back',J("CLO.me.wear")==json.loads(sn),W());ok('shut',J("document.getElementById('custom').hidden"))
print('%s: %d checks, %d failed'%(size,n,len(bad)))
