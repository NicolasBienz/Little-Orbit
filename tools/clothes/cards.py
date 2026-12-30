"""Every piece of a slot on the wardrobe screen, put on with the real mouse, one after the other (tools/items/up.sh; tools/clothes/wdr.js in the browser first).
   python3 tools/clothes/cards.py 1280,720 bottom out.jpg [first,last] : says which card can't be reached or doesn't put its piece on, and whether each of its styles draws; the picture is the last one on."""
import sys,os,json,urllib.request as U
P=os.environ.get('UP_PORT','8771');bad=[];n=0
def post(p,b):return U.urlopen(U.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=120).read()
ev=lambda s:post('/eval',s).decode()
J=lambda s:json.loads(ev('JSON.stringify(%s)'%s) or 'null')
size,slot,out=sys.argv[1:4];post('/size',size)
ev("CLO.me.wear=null;WDR.no=0;if(!document.getElementById('custom').hidden)custClose(true);custOpen();showChar();1");ev('DRW(2)')
def click(q):
    global n;n+=1
    r=J("(()=>{const e=document.querySelector(%s);if(!e)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,h=document.elementFromPoint(x,y);return[x,y,!!h&&(h===e||e.contains(h)||h.contains(e))]})()"%json.dumps(q))
    if not r or not r[2]:bad.append('not there or hidden: '+q);return
    post('/do',json.dumps([["move",r[0],r[1],1],["click",r[0],r[1]]]))
tab=J("CLO.O.map(i=>CLO.L[i]).find(g=>g.slot==='%s')&&[...document.querySelectorAll('#wdTabs [data-t]')].map(e=>e.dataset.t)"%slot)
click('#wdTabs [data-t=%s]'%(slot if slot in tab else 'shoes'));ev('DRW(1)')
ids=J("CLO.O.filter(i=>CLO.L[i].slot==='%s'&&!CLO.L[i].old)"%slot)
if len(sys.argv)>4:a,b=map(int,sys.argv[4].split(','));ids=ids[a:b]
for i in ids:
    click('.wdC[data-id=%s]'%i);w=J("(CLO.me.wear||{})['%s']"%slot)
    if not w or w[0]!=i:bad.append('not put on: '+i)
    k=J("[CLO.L['%s'].styles.length,document.querySelectorAll('.wdS').length]"%i)
    if k[0]!=k[1]:bad.append('styles %s %s'%(i,k))
ev('DRW(3)');bad+=['draws nothing: '+k for k in J('Object.keys(CLO.err)')]
open(out,'wb').write(post('/shot',''))
print(size,slot,len(ids),'pieces,',n,'clicks,',len(bad),'failed',*bad[:9],sep=' ')
