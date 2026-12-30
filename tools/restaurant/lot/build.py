"""The diner from an empty lot, in build mode with the real mouse:  python3 tools/restaurant/lot/build.py PORT      (page: tools/build/start.sh)
walls dragged, a door, the room clicked and labelled Diner, furniture placed one by one; says what the room still needs after each. Leaves a diner on the lot 'tst' (then start.js, hand.py). Pictures /tmp/s/bd_*.jpg"""
import sys,json,os
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../build');A=sys.argv[:];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
os.makedirs('/tmp/s',exist_ok=True)
def at(x,y,h=.05):return J("JSON.stringify(BMP(%f,%f,%f))"%(x,y,h))
def shot(n):
    ev('FAST(0);STEP(2);1');open('/tmp/s/bd_%s.jpg'%n,'wb').write(urllib.request.urlopen(urllib.request.Request('http://localhost:%s/shot'%P,data=b'')).read());ev('FAST(1)')
def drag(a,b):
    p,q=at(*a),at(*b);do(['move',p[0]-6,p[1]],['move',*p]);ev('STEP(2)');do(['down'],['move',(p[0]+q[0])//2,(p[1]+q[1])//2,4],['move',*q,5]);ev('STEP(2)');do(['up']);ev('STEP(2)')
def btn(css):
    q=J("(()=>{const e=document.querySelector('%s');if(!e)return'null';const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,e===h||e.contains(h)?'':'covered by '+(h&&(h.id||h.className))])})()"%css)
    if not q:print('no button',css);return
    if q[2]:print(css,q[2])
    do(['click',q[0],q[1]]);ev('STEP(2)')
miss=lambda:ev("for(let i=0;i<60;i++){STEP(1,.05);if(RSL.on)rslTick(.05);}RSL.V?'needs ['+RSL.V.miss.join(', ')+'] seats '+RSL.V.seats.length:'no diner'")
ev("rslStop();delete profile.rst;BMR();state.walls={};state.doors={};state.floors={};delete state.lots.tst.rm;delete state.lots.tst.rs;delete state.lots.tst.rn;rebuild();commit();BMV(5,6.6,{d:30,p:1.1});STEP(60,.05);TL.length=0;1")
ev('state.credits=20000;1');c0=J('state.credits');
# the card in the build belt, then a click on the bare lot; off again and on in the panel
ev("setTool('look');doAct('rlabel');STEP(2);1");p=at(5,5);do(['click',*p]);ev('STEP(4)');print('card, lot clicked:',ev("rmLot()+' '+($('rmPan').hidden?'no panel':$('rmPan').innerText.replace(/\\n+/g,' | '))"));shot('lot')
btn('#rmPan [data-r=unlabel]');print('off:',ev("rmLot()"));btn('#rmPan [data-r=label]');print('on:',ev("rmLot()"),miss(),ev("$('rmPan').innerText.replace(/\\n+/g,' | ')"));shot('lot2');ev("setTool('look');closePop();1")
ev("doAct('tool:wall');STEP(3);1")
drag((1,2),(9,2));drag((9,2),(9,8));drag((9,8),(1,8));drag((1,8),(1,2));print('walls',ev("Object.keys(state.walls).length+' '+BMT()"))
ev("doAct('door:'+Object.keys(DOOR_BY).find(k=>!DOOR_BY[k].open&&!DOOR_BY[k].gate&&!DOOR_BY[k].slow&&avail(DOOR_BY[k])));STEP(3);1");p=at(4.5,8,.8);do(['move',p[0]-5,p[1]],['move',*p]);ev('STEP(4)');do(['down'],['up']);print('door',ev("Object.keys(state.doors).length+' '+BMT()"))
ev("setTool('pick');closePop();STEP(2);1");p=at(5.2,5.2);do(['click',*p]);ev('STEP(4)');print('room menu',ev("$('rmPan')&&!$('rmPan').hidden?$('rmPan').innerText.replace(/\\n+/g,' | '):'none'"));shot('room')
print('labelled',miss(),ev("$('rmPan').innerText.replace(/\\n+/g,' | ')"));shot('needs');ev("setTool('look');closePop();1")
for t,L in(('stove',[(2,2.3)]),('kcounter',[(3,2.3)]),('sink',[(4.2,2.3)]),('fridge',[(1.4,3.4)]),('kcounter',[(2.4,4.3),(3.1,4.3),(6.4,6.9)]),('table',[(6,3.6),(7.7,3.6),(6,5.3),(7.7,5.3)]),('chair',[(x,y+d) for x in(6,7.7) for y in(3.6,5.3) for d in(.45,-.45)])):
    ev("setTool('look');doAct('item:%s');STEP(2);1"%t);n=0
    for x,y in L:
        q=at(x,y);do(['move',q[0]-12,q[1]-6],['move',*q]);i=wait([]);k=i['n']
        if not i['hov'] or i['hov']['bad']:print('  no room',t,x,y,i['hov']);continue
        do(['down'],['up']);n+=info()['n']-k
    print(t,n,'of',len(L),miss(),flush=True)
ev("setTool('look');STEP(1);1");print('cost ₵%d'%(c0-J('state.credits')),ev("BMT()+' '+JSON.stringify(state.lots.tst.rm)"));shot('done')
