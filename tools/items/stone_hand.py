# stone a minute on his own planet, by real keys and mouse: UP_PORT=.. python3 tools/items/stone_hand.py aim|plain [seconds] [tp]   (a new game on New Home; tools/bolon/play/pl.js loaded)
# aim = the crosshair goes to the seam as soon as one is open (.3 s to see it, a person's error of a few cm); plain = the middle of the rock, as it always was
import sys,os,json,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../bolon/play'))
from pd import *
M=sys.argv[1];SECS=float(sys.argv[2]) if len(sys.argv)>2 else 120;TP='tp' in sys.argv;random.seed(5)
lk=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../restaurant/lot/hand.py')).read();exec(lk[lk.index("def look(js):"):lk.index("def lock():")])
print(ev('''window.QBN=()=>{let b=null,d=1e9;const me=fp.p.clone();for(const[k,r]of Object.entries(state.items)){if(r.type!=='boulder'||r.lot||growP(r,120)<1)continue;const p=new THREE.Vector3(...r.p).normalize(),q=p.angleTo(me)*R;if(q<d){d=q;b=k;}}return b};
window.QBP=()=>{const o=objs.items.get(SBK);return o?new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()):null};window.QBS=()=>{const o=objs.items.get(SBK),N=PICK.cracks.get(SBK);return N&&N.seam&&N.seam.t>.05?o.localToWorld(N.seam.lp.clone()):null};
profile.res.pickaxe=1;profile.hot=profile.hot||[];1'''));
ev("fp.tp=%s;profile.hot=['pickaxe',null,null,null,null,null];profile.hotSel=0;1"%('true' if TP else 'false'))
do([['move',640,300],['down'],['up']]);ev('document.pointerLockElement||lockPointer();1');step(4)
print('in hand',ev('heldItem()'),'pointer',ev('!!document.pointerLockElement'))
T=0;s0=int(ev('profile.res.stone||0'));n=0;h=0
def adv(s):
    global T;step(max(1,round(s/.05)));T+=s
while T<SECS:
    ev('window.SBK=QBN();1');n+=1;w=walk('QBP()',1.45,12);T+=w[1] if isinstance(w,(list,tuple)) else 1
    look('QBP()');adv(.15);t0=T
    while T-t0<14:
        if ev("growP(state.items[SBK],120)<1").lower()=='true':break
        if M=='aim' and ev('!!QBS()').lower()=='true' and ev('window.SQ===(QBS().x+QBS().y)').lower()!='true':
            adv(.3);e=[random.gauss(0,.05) for _ in range(3)];[look('QBS().add(new THREE.Vector3(%f,%f,%f))'%tuple(e)) for _ in range(3)];adv(.05);ev('window.SQ=QBS()?QBS().x+QBS().y:0;1')
        q0=ev('JSON.stringify([PICK.cracks.get(SBK)?.n,profile.res.stone])');do([['down']]);h+=1
        while True:
            adv(.05)
            if ev('!PICK.mine||PICK.mine.hit').lower()=='true':break
        do([['up']])
        while ev('!!PICK.mine').lower()=='true':adv(.05)
        if ev('JSON.stringify([PICK.cracks.get(SBK)?.n,profile.res.stone])')==q0:do([['hold','KeyS']]);adv(.15);do([['let','KeyS']]);look('QBS()||QBP()');adv(.2)   # nothing hit: half a step back
s=int(ev('profile.res.stone'))-s0;print(M,'tp' if TP else 'fp','%.0f s, %d boulders, %d blows, %d stone = %.0f a minute'%(T,n,h,s,s/T*60))
