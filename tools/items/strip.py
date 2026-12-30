"""A film strip of one animal: strip.py out.jpg '{"i":0,"cam":[2.6,1.0,1.2],"at":[0,0.7,0],"fov":36,"n":10,"gap":0.4,"js":"what happens first","each":"before every picture","cols":5,"w":384,"fix":1}'
cam and at are in the animal's own metres (to its left, up, forward); fix 1: the camera stays where the animal was at first (feet that slide show). After livecheck.js. UP_PORT: the test browser."""
import subprocess,base64,sys,json,io,os
from PIL import Image,ImageDraw
if os.path.exists(sys.argv[1]):os.remove(sys.argv[1])
o={**dict(i=0,cam=[2.6,1.0,1.2],at=[0,.7,0],fov=36,n=10,gap=.4,js='',each='',cols=5,w=384,fix=1,cap="''"),**json.loads(sys.argv[2])};P=os.environ.get('UP_PORT','8771');ims=[]
def ev(js):
    r=subprocess.run(['curl','-s','-m','200','-X','POST','--data-binary','@-','localhost:%s/eval'%P],input='(()=>{%s})()'%js,capture_output=True,text=True).stdout
    return r
r=ev(o['js']+';LV.cm=null;return "ok"')
if 'ok' not in r:print(r[:800]);sys.exit(1)
for k in range(o['n']):
    r=ev("%s;LV.F(%d,1/30);const B=LV.body(%d);if(!B)return'no body';if(!LV.cm||!%d)LV.cm={p:B.p.clone(),l:B.l.clone(),u:B.u.clone(),f:B.f.clone()};const C=LV.cm,g=a=>C.p.clone().addScaledVector(C.l,a[0]).addScaledVector(C.u,a[1]).addScaledVector(C.f,a[2]);const A=B.A||{};const s=LV.shot(g(%s),g(%s),%s);return (%s)+'##'+s"%(o['each'],max(1,round(o['gap']*30)) if k else 2,o['i'],o['fix'],json.dumps(o['cam']),json.dumps(o['at']),o['fov'],o['cap']))
    if 'base64,' not in r:print(r[:600]);break
    c,b=r.split('##',1);m=Image.open(io.BytesIO(base64.b64decode(b.split('base64,')[1].strip().strip('"')))).convert('RGB');h=int(m.height*o['w']/m.width);m=m.resize((o['w'],h),Image.LANCZOS);ImageDraw.Draw(m).text((6,4),'%d  %s'%(k+1,c.strip('"')),fill=(0,0,0));ims.append(m)
if ims:
    w,h=ims[0].size;q=o['cols'];O=Image.new('RGB',(w*min(q,len(ims)),h*((len(ims)+q-1)//q)))
    for i,m in enumerate(ims):O.paste(m,(i%q*w,i//q*h))
    O.save(sys.argv[1],quality=86);print(sys.argv[1],O.size)
