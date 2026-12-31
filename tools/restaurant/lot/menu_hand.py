# the menu card with real mouse and keys (player's build: DEV=0): UP_PORT=8783 python3 menu_hand.py [out folder]   after lot.js, house.js, menu.js, start.js
# books at the till -> Menu card -> click on and off, full, search, filters, drag onto the card, reorder, drag off, price, dish of the day, keys, looks, Fill, Clear, Esc back to the books; right click on the board and a table card; then an evening is served from the card
import json,os,sys,urllib.request
P=os.environ.get('UP_PORT','8783');OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp';bad=[]
def post(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=100).read()
def ev(c):
    r=post('/eval',c).decode()
    if r.startswith('EXC'):sys.exit(r[:500])
    return r
js=lambda c:json.loads(ev('JSON.stringify(%s)'%c))
def hand(*L):
    r=post('/hand',json.dumps(L)).decode()
    if r!='ok':bad.append(r);print('!!',r)
def shot(n):open('%s/%s.jpg'%(OUT,n),'wb').write(post('/shot',''))
def ck(n,ok,x=''):
    print('ok ' if ok else 'BAD',n,x)
    if not ok:bad.append(n)
box=lambda s:js('(e=>{e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height]})(document.querySelector(%s))'%json.dumps(s))
L=lambda:js('RMC.list(rslSave())')
SL=lambda i:'#rmcPan .sl[data-d=%s]'%i
LN=lambda i:'#rmcPan .ln[data-l=%s] .nm'%i
def drag(a,b):
    x,y=box(a)[:2];hand(['drag',x,y,b[0],b[1]])
post('/size',os.environ.get('SIZE','960,540'));W,H=[int(x) for x in os.environ.get('SIZE','960,540').split(',')]
ev('profile.skills=Object.assign(profile.skills||{},{fd1:1,fd2:1,fd3:1});1')
ev('START({cook:2,waiter:2,cashier:1,dish:1},{food:400});RUN(20);SET.vol=0;1');cap=js('RMC.cap(rslSave())');l=L();print('cap',cap,'card',l)
ck('untouched card is full',len(l)==min(cap,js('rslMenuAll().length')))
ev('rslOpen();1');hand(['step',4]);shot('m-books');hand(['press','#rstPan [data-f=card]']);ck('page open, books shut',js('[RMC.isOpen(),$("rstPan").hidden]')==[True,True]);shot('m-page')
off=[i for i in js('rslMenuAll()') if i not in l]
hand(['press',SL(off[0])]);ck('full: nothing goes on',L()==l and js('document.querySelector(".rcC").classList.contains("no")'))
hand(['press',SL(l[0])]);ck('a click takes it off',l[0] not in L());hand(['press',SL(off[0])]);ck('and another goes on',off[0] in L() and len(L())==cap)
hand(['press','#rmcPan .ln .rm']);a=L();ck('the cross takes one off',len(a)==cap-1)
hand(['press','#rmcPan .rcQ input'],['type','pie']);ck('typing (e and i too) keeps it open',js('[RMC.isOpen(),document.querySelector("#rmcPan input").value]')==[True,'pie']);ck('search',js('[...document.querySelectorAll("#rmcPan .sl b")].every(b=>/pie/i.test(b.textContent))'))
hand(['key','Backspace'],['key','Backspace'],['key','Backspace'])
hand(['press','#rmcPan [data-f="se:d"]']);ck('filter Desserts',js('[...document.querySelectorAll("#rmcPan .sl")].every(b=>RMC.sec(b.dataset.d)==="d")'))
hand(['press','#rmcPan [data-f="se:"]'],['press','#rmcPan [data-f="lv:3"]']);ck('filter Level 3',js('[...document.querySelectorAll("#rmcPan .sl")].every(b=>RMC.lv(b.dataset.d)===3)'));hand(['press','#rmcPan [data-f="lv:3"]'],['press','#rmcPan [data-f="cn:"]']);ck('filter Can cook now',js('document.querySelectorAll("#rmcPan .sl.out").length')==0);hand(['press','#rmcPan [data-f="cn:"]'])
new=[i for i in js('rslMenuAll()') if i not in a][0];c=box('#rmcPan .rcC');drag(SL(new),(c[0],c[1]));ck('dragged onto the card',new in L())
m=[i for i in L() if js('RMC.sec("%s")'%i)=='m']
if len(m)>1:
    b=box(LN(m[0]));drag(LN(m[-1]),(b[0],b[1]-b[3]*.35));n=[i for i in L() if js('RMC.sec("%s")'%i)=='m'];ck('reordered by hand',n[0]==m[-1],n)
    ev('document.querySelector(%s).focus();1'%json.dumps(LN(n[0])));hand(['key','ArrowDown']);k=[i for i in L() if js('RMC.sec("%s")'%i)=='m'];ck('and with the arrow keys',k[1]==n[0]);n=k
    drag(LN(n[0]),(box('#rmcPan .rcL')[0],H//2));ck('dragged off the card',n[0] not in L())
i=L()[0];p=js('rslPrice("%s")'%i);hand(['press','#rmcPan [data-f="up:%s"]'%i]);ck('dearer',js('rslPrice("%s")'%i)>p);hand(['press','#rmcPan [data-f="dn:%s"]'%i]);ck('cheaper',js('rslPrice("%s")'%i)==p)
hand(['press','#rmcPan [data-f="ho:%s"]'%i]);ck('dish of the day',js('RSL.hot(rslSave())')==i)
for k in ['bistro','plain']:hand(['press','#rmcPan [data-f="lk:%s"]'%k]);ck('look '+k,js('rslSave().mc.l')==k)
hand(['press','#rmcPan [data-f="cl:"]']);ck('Clear',L()==[]);shot('m-empty');ck('empty: nobody is served',js('(RUN(1),RSL.V.bare)'));ev('RUN(1);RSL.V.bare')
hand(['press','#rmcPan [data-f="fi:"]']);ck('Fill for me',len(L())==cap,js('RMC.mix()'))
hand(['press',SL(L()[-1])]);mine=L();hand(['key','Escape']);ck('Esc goes back to the books',js('[RMC.isOpen(),$("rstPan").hidden,$("menuWrap").hidden]')==[False,False,True]);hand(['key','Escape']);ck('and Esc again to the game',js('[$("rstPan").hidden,$("menuWrap").hidden]')==[True,True])
# in the world: stand before the board, look at it
def look(at,frm):
    ev("fp.p.copy(%s).normalize();fp.y=RSL.V.floor(fp.p);STEP(4,.03);1"%frm)
    for k in range(6):# turns till the crosshair is on it, as one does
        ev("(()=>{aimCenter();const u=fp.p,a=%s.clone().sub(ray.ray.origin).normalize(),d=ray.ray.direction,g=v=>v.clone().addScaledVector(u,-v.dot(u)).normalize(),x=g(d),y=g(a);const w=Math.atan2(new THREE.Vector3().crossVectors(x,y).dot(u),x.dot(y));fp.f.applyAxisAngle(u,w).normalize();fp.pitch+=Math.asin(a.dot(u))-Math.asin(d.dot(u));STEP(3,.03);return 1})()"%at)
ev('fp.tp=false;1');look('RSL.V.board.clone()','RSL.V.queue[0].p.clone().addScaledVector(RSL.V.queue[0].f,-1.1)');r=js('(o=>o&&o.k)(rslReach())');ck('aimed at the board',r=='menu',r);ck('the words under the crosshair',"Write the menu" in js('$("bpTip").textContent'),js('$("bpTip").textContent'));shot('m-board')
hand(['down',W//2,H//2,'right'],['up',W//2,H//2,'right']);ck('right click opens the page',js('RMC.isOpen()'));hand(['key','KeyE']);ck('E closes it',not js('RMC.isOpen()') and js('$("rstPan")?$("rstPan").hidden:true'))
# an evening from the card
r=js('''(()=>{const S=rslSave(),on=new Set(RMC.list(S)),b={},D={...S.day};let n=0;RUN(150);for(const k in S.sold)b[k]=S.sold[k];Object.assign(D,S.day);RUN(300,.05,()=>{for(const G of RSL.V.G)if(G.want)for(const id of G.want)if(PLATES[id]&&!on.has(id))n++;});const s={};for(const k in S.sold)if((S.sold[k]||0)>(b[k]||0))s[k]=S.sold[k]-(b[k]||0);return{off:n,sold:s,served:S.day.served-(D.served||0),took:S.day.takings-(D.takings||0),same:RMC.list(S).join()===[...on].join()}})()''')
ck('an evening: only dishes from the card',r['off']==0 and all(k in mine for k in r['sold']) and r['served']>0,r);ck('his card stays as he wrote it',r['same'] and L()==mine)
print('page errors:',post('/errs','').decode());print('ALL OK' if not bad else 'BAD: %s'%bad)
