import time,subprocess,base64,io,sys
from PIL import Image,ImageChops
def ev(js):return subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:8771/eval'],input=js,capture_output=True,text=True).stdout
S=sys.argv[1]
def f(p):return ev(open(p).read())
ev('seasonDev("summer");window.PLD=26;window.SUNK=.55;1');f('tools/items/sun.js');f('tools/pline/steps.js')
rows=[]
for s,d in(('m',9),('w',9),('c',9),('t',15)):
    ev("window.PLS='%s';delete state.plines;PLINE.redo();1"%s);f('tools/pline/lines.js');[(ev('STEP(2,.05);1'),time.sleep(.6)) for _ in range(4)];ev("STEPPIC('%s',%s,0)"%(s,d));time.sleep(1.5)
    L=[]
    for mid in(0,0,1):
        t=ev("STEPPIC('%s',%s,%d)"%(s,d,mid));L.append(Image.open(io.BytesIO(base64.b64decode(t.split('base64,')[1].strip().strip('"')))).convert('RGB'))
    a,b=L[1],L[2];dx=ImageChops.difference(a,b).convert('L');n=sum(1 for v in dx.tobytes() if v>40);print(s,'px that differ',n,'of',a.width*a.height)
    w,h=a.size;box=(w//2-h//2,0,w//2+h//2,h);rows.append((a.crop(box),b.crop(box)))
h=rows[0][0].height;o=Image.new('RGB',(h*4,h*2))
for i,(a,b) in enumerate(rows):o.paste(a,(i%2*2*h,i//2*h));o.paste(b,(i%2*2*h+h,i//2*h))
o.save(S+'/steps.jpg',quality=92)
