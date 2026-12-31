"""Pose by pose: he, and beside him what the others see (mirror.js, poses.js).   UP_PORT=8832 python3 tools/friends/poses.py out.jpg [columns] name name ...   (no names: all of them)
Prints per pose how different the two pictures are, the size of its rows in bytes, and errors."""
import subprocess,json,sys,io,base64,os
from PIL import Image,ImageDraw,ImageFont
P=os.environ.get('UP_PORT','8771')
def ev(js):return subprocess.run(['curl','-s','-m','280','-X','POST','--data-binary','@-','localhost:%s/eval'%P],input=js,capture_output=True,text=True).stdout
A=sys.argv[1:];out=A.pop(0);cols=int(A.pop(0)) if A and A[0].isdigit() else 4;N=A or ev('Object.keys(window.POSE).join(" ")').strip().strip("'\"").split()
C=[];W=H=0
for n in N:
    r=ev('POSRUN(%s)'%json.dumps(n));r=r.strip()
    try:
        if r[:1] in'\'"':r=r[1:-1]
        d=json.loads(r.replace("\\'","'"))
    except Exception as e:print(n,'?',r[:400]);continue
    print(n,d['d'],'bytes usual %s most %s'%tuple(d['b']),' '.join(d['er']),d['row'][:900])
    for i,(a,b) in enumerate(zip(d['me'],d['it']+[None]*9)):
        im=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') if x else None for x in(a,b)];C.append((n+(' %d'%(i+1) if len(d['me'])>1 else ''),im));W,H=im[0].size
if C:
    rows=(len(C)+cols-1)//cols;o=Image.new('RGB',(cols*(2*W+12),rows*(H+22)),'white');x=ImageDraw.Draw(o)
    try:F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    except Exception:F=None
    for i,(l,(a,b)) in enumerate(C):
        X=(i%cols)*(2*W+12);Y=i//cols*(H+22);x.text((X+4,Y+3),l+'   he | the other',fill='black',font=F);o.paste(a,(X,Y+20))
        if b:o.paste(b,(X+W+2,Y+20))
        else:x.text((X+W+30,Y+H//2),'nobody',fill='red',font=F)
    o.save(out,quality=88);print(out,o.size)
