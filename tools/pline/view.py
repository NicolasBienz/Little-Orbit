"""Pictures of the test line (lot.js, sun.js, lines.js first): view.py out.jpg '[[[eye x,y,up],[at x,y,up],fov], ...]' [width of each]     points in metres from the lot's middle, up from the ground.
PRE: JS run before (e.g. another style), ALL=0: without the finishing passes."""
import json,os,sys,subprocess,base64,io
from PIL import Image
V=json.loads(sys.argv[2]);W=int(sys.argv[3]) if len(sys.argv)>3 else 760;P=os.environ.get('UP_PORT','8771');ims=[]
def ev(js):return subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:%s/eval'%P],input=js,capture_output=True,text=True).stdout
if os.environ.get('PRE'):print(ev(os.environ['PRE'])[:900])
for e,t,f in V:
    js="(()=>{const g=a=>AT_(a[0],a[1]).multiplyScalar(R+a[2]);STEP(3,.05);const C=camera,p=C.position.clone(),q=C.quaternion.clone(),u=C.up.clone(),v=C.fov,put=b=>{C.fov=b;C.updateProjectionMatrix();C.updateMatrixWorld(true);};C.position.copy(g(%s));C.up.copy(C.position).normalize();C.lookAt(g(%s));put(%s);PLINE.look(.016);%s;const d=renderer.domElement.toDataURL('image/jpeg',.92);C.position.copy(p);C.quaternion.copy(q);C.up.copy(u);put(v);return d;})()"%(json.dumps(e),json.dumps(t),f,'renderer.render(scene,C)' if os.environ.get('ALL')=='0' else 'composer.render()')
    r=ev(js)
    if 'base64,' not in r:print(r[:900]);continue
    ims.append(Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB'))
if ims:
    w,h=ims[0].size;h2=int(h*W/w);n=min(2,len(ims));o=Image.new('RGB',(W*n,h2*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims):o.paste(m.resize((W,h2),Image.LANCZOS),(i%n*W,i//n*h2))
    o.save(sys.argv[1],quality=90)
