"""A business from an empty lot, in build mode with the real mouse:  python3 tools/biz/build.py PORT store|hotel|zoo|park
page: tools/items/lot.js, tools/biz/biz.js, tools/lead/fast.js, tools/build/bm.js. The card in the build belt, a click on the lot, then every missing thing from the list in the lot's panel (a click there = in the hand), placed with the mouse; walls dragged, a door. Prints the list after each step; pictures /tmp/s/bz_<kind>_*.jpg"""
import sys,json,os
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../build');A=sys.argv[:];K=A[2];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
os.makedirs('/tmp/s',exist_ok=True)
def at(x,y,h=.05):return J("JSON.stringify(BMP(%f,%f,%f))"%(x,y,h))
def shot(n):
    ev('FAST(0);STEP(2);1');open('/tmp/s/bz_%s_%s.jpg'%(K,n),'wb').write(urllib.request.urlopen(urllib.request.Request('http://localhost:%s/shot'%P,data=b'')).read());ev('FAST(1)')
def drag(a,b):
    p,q=at(*a),at(*b);do(['move',p[0]-6,p[1]],['move',*p]);ev('STEP(2)');do(['down'],['move',(p[0]+q[0])//2,(p[1]+q[1])//2,4],['move',*q,5]);ev('STEP(2)');do(['up']);ev('STEP(2)')
def btn(css):
    q=J("(()=>{const e=document.querySelector('%s');if(!e)return'null';e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,e===h||e.contains(h)?'':'covered by '+(h&&(h.id||h.className))])})()"%css)
    if not q:print('no button',css);return False
    if q[2]:print(css,q[2])
    do(['click',q[0],q[1]]);ev('STEP(2)');return True
pan=lambda:ev("rmPaint();$('rmPan').hidden?'no panel':$('rmPan').innerText.replace(/\\n+/g,' | ')")
def lot(arm=''):# a click on bare ground of the lot opens its panel (a click soon after another one counts as a double click: then once more)
    for i in range(4):
        ev("setTool('look');closePop();setTool('pick');STEP(9,.1);%s1"%arm);p=at(3,9.2);do(['move',p[0]+9,p[1]],['click',*p]);ev('STEP(6);for(let i=0;i<30;i++)bzTick(.05);STEP(3);1')
        if ev("!$('rmPan')||$('rmPan').hidden").lower()!='true':return
    print('  the panel does not open')
def put(xy,rot=0):
    q=at(*xy);do(['move',q[0]-12,q[1]-6],['move',*q]);i=wait([]);k=i['n']
    if not i['hov'] or i['hov']['bad']:print('  no room',xy,i['hov'])
    do(['down'],['up']);return info()['n']-k
ev("bzStop();delete profile.bzn;BMN.set('belt');BMR();state.walls={};state.doors={};state.floors={};for(const k of['rm','rs','rn','bz','bn'])delete state.lots.tst[k];rebuild();commit();BMV(5,6.6,{d:30,p:1.1});STEP(60,.05);TL.length=0;state.credits=20000;1")
c0=J('state.credits')
lot("if(!BZV.arm)doAct('bzl:%s');"%K);print('card, lot clicked:',ev("state.lots.tst.bz+' '+BMT()"),pan())
btn('#rmPan [data-r=unlabel]');print('off:',ev("String(state.lots.tst.bz)"),pan());shot('four');btn('#rmPan [data-r=bz][data-k=%s]'%K);ev('for(let i=0;i<40;i++)bzTick(.05);1');print('on:',ev("state.lots.tst.bz"),pan());shot('needs')
q=J("(()=>{const r=$('bzName').getBoundingClientRect();return JSON.stringify([r.x+20,r.y+r.height/2])})()");do(['click',*q],*[['key',c] for c in 'TheCorner'],['key','Enter']);print('name',ev("state.lots.tst.bn"))
PL={'store':[('shtill',(3,5.5)),('shshelf',(4.5,2.6)),('shshelf',(6,2.6))],'hotel':[('mghotel',(7,5)),('bed',(2.5,3.6))],'zoo':[('bgticket',(5,8)),('mgzoo',(3,3)),],'park':[('bgticket',(5,8)),('bgcarou',(4,3.4))]}[K]
if K in('store','hotel'):
    ev("setTool('look');closePop();doAct('tool:wall');STEP(3);1");drag((1,2),(9,2));drag((9,2),(9,8));drag((9,8),(1,8));drag((1,8),(1,2))
    if K=='hotel':drag((4,2),(4,6));drag((4,6),(1,6))
    door="doAct('door:'+Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow&&avail(DOOR_BY[k])));STEP(3);1"
    for x,y in [(5.5,8)]+([(2.5,6)] if K=='hotel' else []):
        ev(door);p=at(x,y,.8);do(['move',p[0]-5,p[1]],['move',*p]);ev('STEP(4)');do(['down'],['up']);ev("setTool('look');1")
    print('walls',ev("Object.keys(state.walls).length+' doors '+Object.keys(state.doors).length+' '+BMT()"))
for t,xy in PL:
    lot();ok=btn('#rmPan [data-get="item:%s"]'%t);n=put(xy) if ok else 0;print(t,'from the list' if ok else 'NOT in the list','placed',n,ev('BMT()'),flush=True);lot();print('  ',pan())
ev("setTool('look');for(let i=0;i<40;i++)bzTick(.05);STEP(1);1");print('cost ₵%d'%(c0-J('state.credits')),ev("BSTAT('%s')+BMT()"%K));lot();shot('done')
if btn('#rmPan [data-r=bzb]'):ev('STEP(3);1');print('books',ev("$('bizPan')?.innerText.replace(/\\n+/g,' | ')"));shot('books');do(['key','Escape']);print('closed',ev("$('bizPan').hidden"))
do(['key','Control+z']);print('undo',ev("BSTAT('%s').slice(0,60)"%K));do(['key','Control+y'])
