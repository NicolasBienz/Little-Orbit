# dishes eaten out of the bag with real keys and mouse, one in first and one in third person -> $OUT/eat.jpg
# The game as players get it: UP_DIR=/tmp/tp UP_WEB=8775 UP_PORT=8781 DEV=0 sh tools/items/up.sh, page at 1280,720, right after a reload: eval 'window.__R=renderer.render;1', then lot.js, sun.js, tools/bolon/play/pl.js, eval 'profile.skills={fd1:1,fd2:1,fd3:1}'. The test browser hands out no animation frames: this lets all but the main loop's through.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../bolon/play'))
from pd import *
from PIL import Image;import io
S=os.environ.get('OUT','/tmp/');ims=[];SG=-1
ev('window.requestAnimationFrame=f=>/^(frame|loop|tick|animate)$/.test(f.name)?0:setTimeout(()=>f(performance.now()),16);1')
import time
def step(n=10,dt=.05):
    r=ev('(()=>{const r=__R;renderer.render=()=>{};try{for(let i=0;i<%d;i++)STEP(1,%g);}catch(e){return e.stack}finally{renderer.render=r;}return 1})()'%(n,dt))
    if r.strip()!='1':print('STEP',r[:600])
def shot():
    ev('renderer.render=__R;STEP(1,.02);STEP(1,.02);1');ims.append(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request('http://localhost:%d/shot'%P,data=b''),timeout=60).read())).convert('RGB').resize((640,360)))

B='''JSON.stringify([...document.querySelectorAll('#inv .bs[title*="'+PLATES.%s.n+'"]')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,e.className]}))'''
for DISH,tp in(('f_smoothie','false'),('f_tacos','true')):
    ev('profile.res.%s=2;needs().food=20;fp.hs=null;fp.pitch=0;fp.tp=%s;1'%(DISH,tp));step(6)
    if ev('!!document.pointerLockElement')!='true':do([['move',640,300]]);lc();step(6)
    ev('$("inv").hidden||closeInv();1');step(10);key('i');step(14);[ev('renderer.render=__R;STEP(1,.05)') for _ in range(4)]
    for _ in range(15):
        if ev('getComputedStyle($("inv")).visibility').strip('"')=='visible':break
        step(2);time.sleep(.2)
    time.sleep(.6);t=json.loads(ev(B%DISH));print(DISH,t[:2]);shot()
    if not t:continue
    do([['move',t[0][0],t[0][1]],['down','right'],['up','right']]);step(3)
    print('use',ev('VIT.use&&VIT.use.k'))
    for q in range(5):step(7);shot()
    step(40);print('left',ev('[profile.res.%s,needs().food.toFixed(1),$("inv").hidden]+""'%DISH))
W=Image.new('RGB',(1920,360*((len(ims)+2)//3)))
for i,m in enumerate(ims):W.paste(m,(i%3*640,i//3*360))
W.save(S+'eat.jpg',quality=85)
