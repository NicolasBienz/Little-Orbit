# a dish cooked with the real mouse: food2hand.py f_smoothie kcounter [tp] [Space = skip the film] -> aims, menu, Cook, film, takes one; pictures in $OUT/hand_<dish>.jpg
# The game as players get it: UP_DIR=/tmp/tp UP_WEB=8775 UP_PORT=8781 DEV=0 sh tools/items/up.sh, page at 1280,720, right after a reload: eval 'window.__R=renderer.render;1', then lot.js, sun.js, tools/bolon/play/pl.js, eval 'profile.skills={fd1:1,fd2:1,fd3:1}'. The test browser hands out no animation frames: this lets all but the main loop's through.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../bolon/play'))
from pd import *
from PIL import Image;import io
S=os.environ.get('OUT','/tmp/');ims=[];SG=-1
ev('window.requestAnimationFrame=f=>/run\\(\\[n\\],8\\)/.test(f.toString())?setTimeout(f,0):0;1')
def step(n=10,dt=.05):
    r=ev('(()=>{const r=__R;renderer.render=()=>{};try{for(let i=0;i<%d;i++)STEP(1,%g);}catch(e){return e.stack}finally{renderer.render=r;}return 1})()'%(n,dt))
    if r.strip()!='1':print('STEP',r[:600])
def shot():
    ev('renderer.render=__R;STEP(1,.02);STEP(1,.02);1');ims.append(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request('http://localhost:%d/shot'%P,data=b''),timeout=60).read())).convert('RGB').resize((640,360)))
DISH,TYPE=sys.argv[1],sys.argv[2];TP=len(sys.argv)>3
print(ev('''(()=>{const V3=THREE.Vector3;for(const k in state.items)if(state.items[k].lot==="tst")delete state.items[k];PUT("%s",5,3);PUT("fcoalgen",2,8);PUT("fcoalgen",8,8);rebuild();commit();try{facIndex();}catch(e){}
for(let i=0;i<40&&(STY.jobs.length||STY.wait.size);i++){styWork(60);for(const k of[...STY.wait.keys()])if(!STY.jobs.length)styDone(k);}for(const k in FOOD_ING)profile.res[k]=0;profile.res["%s"]=0;
for(const k in PLATES["%s"].need)profile.res[k]=PLATES["%s"].need[k];const o=objs.items.get(Object.keys(state.items).find(k=>state.items[k].type==="%s")),p=o.localToWorld(new V3(0,0,1.15));fp.hs=null;fp.sit=null;fp.tp=%s;fp.p.copy(p).normalize();fp.y=null;fp.f.copy(o.position).addScaledVector(fp.p,-o.position.dot(fp.p)).normalize();fp.pitch=-.4;STEP(6,.05);return state.credits+" "+STY.wait.size})()'''%(TYPE,DISH,DISH,DISH,TYPE,'true' if TP else 'false')))
do([['move',640,360]])
if ev('!!document.pointerLockElement')!='true':lc();step(6)
A='''JSON.stringify((()=>{const o=Object.entries(state.items).find(e=>e[1].type==="%s"),w=objs.items.get(o[0]).localToWorld(new THREE.Vector3(0,.7,0)),e=camera.position,v=w.clone().sub(e),u=fp.p,h=v.dot(u),f=v.clone().addScaledVector(u,-h),d=f.length();f.normalize();const r=new THREE.Vector3().crossVectors(fp.f,u);return[Math.atan2(f.dot(r),f.dot(fp.f))*57.3,(Math.atan2(h,d)-fp.pitch)*57.3]})())'''%TYPE
for _ in range(12):
    a=json.loads(ev(A))
    if abs(a[0])<1.5 and abs(a[1])<1.5:break
    c=lambda x:max(-12,min(12,x))
    q=float(ev('fp.pitch'));turn(c(a[0]),SG*c(a[1]));
    if (float(ev('fp.pitch'))-q)*a[1]<0:SG=-SG
print('aim at',a)
step(8);print("aim",ev("$(\"bpTip\")?.innerText"));shot();rc();step(12);[ev("STEP(1,.05)") for _ in range(3)];shot()
B='''JSON.stringify([...document.querySelectorAll("%s")].filter(e=>e.offsetWidth&&%s).map(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,(e.innerText||e.title||"").slice(0,40),!!e.disabled]}))'''
ev('document.querySelectorAll("#inv [data-k],#inv [data-id],#inv [data-c]").forEach(e=>{if([e.dataset.k,e.dataset.id,e.dataset.c].some(x=>x&&x.includes("%s")))e.scrollIntoView({block:"center"})});1'%DISH)
t=json.loads(ev(B%('#inv [data-k],#inv [data-id],#inv [data-c]','[e.dataset.k,e.dataset.id,e.dataset.c].some(x=>x&&x.includes("%s"))'%DISH)));print('tiles',t[:3])
if t:do([['click',t[0][0],t[0][1]]]);step(3);shot()
b=json.loads(ev(B%('#invItem button','/Cook|Craft|Make/.test(e.innerText)')) );print('btn',b[:3])
if b:
    do([['click',b[0][0],b[0][1]]])
    for i in range(25):
        step(1)
        if ev('!!KCK')=='true':break
        import time;time.sleep(.4)
    print('film',ev('!!KCK'));step(50);shot()
    if len(sys.argv)>4:do([['hold',sys.argv[4]]]);step(30);do([['let',sys.argv[4]]]);step(6);print('after key film',ev('!!KCK'))
    for i in range(12):
        step(20)
        if ev('!!KCK')=='false':break
step(10);shot();print('plates',ev('[profile.res.%s,JSON.stringify(profile.stacks||0).slice(0,300)]+""'%DISH)[:400])
rc();step(14);print('taken',ev('profile.res.%s'%DISH))
W=Image.new('RGB',(1280,360*((len(ims)+1)//2)))
for i,m in enumerate(ims):W.paste(m,(i%2*640,i//2*360))
W.save(S+'hand_%s.jpg'%DISH,quality=85)
