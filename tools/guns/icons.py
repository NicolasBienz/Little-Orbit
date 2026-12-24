"""the guns' pictures: python3 tools/guns/icons.py PORT id [id ...] [--sheet out.jpg] [--put]: the test browser on PORT draws them (icons.js), --put writes images/ic_<id>.webp"""
import base64,io,os,sys,urllib.request
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));a=sys.argv[1:];port=a.pop(0);put='--put' in a;sheet=None
if put:a.remove('--put')
if '--sheet' in a:i=a.index('--sheet');sheet=a[i+1];del a[i:i+2]
def ev(js):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%port,data=js.encode()),timeout=100).read().decode()
ev(open(D+'/icons.js').read());L=[]
for k in a:
    r=ev('GICON("%s")'%k)
    if 'base64,' not in r:print('no picture:',k,r[:200]);continue
    b=base64.b64decode(r.split('base64,')[1].strip('" \n'));L.append(Image.open(io.BytesIO(b)).convert('RGBA'));print(k,len(b),end='  ')
    if put:open(D+'/../../images/ic_%s.webp'%k,'wb').write(b)
print()
if sheet and L:
    n=7;W=Image.new('RGB',(n*180,-(-len(L)//n)*180),(43,54,88))
    for i,m in enumerate(L):W.paste(m,((i%n)*180+10,(i//n)*180+10),m)
    W.save(sheet,quality=90)
