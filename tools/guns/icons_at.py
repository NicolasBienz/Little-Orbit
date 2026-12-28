"""the attachments' pictures: python3 tools/guns/icons_at.py PORT [--sheet out.jpg] [--put] [id ...]; --put writes images/ic_at_*.webp. Loads look.js, icons.js, attach.js into the test browser on PORT"""
import base64,io,json,os,sys,urllib.request
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));a=sys.argv[1:];port=a.pop(0);sheet=None;put='--put' in a
if put:a.remove('--put')
if '--sheet' in a:i=a.index('--sheet');sheet=a[i+1];del a[i:i+2]
def ev(js):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%port,data=js.encode()),timeout=300).read().decode()
for f in('look.js','icons.js','attach.js'):ev(open(D+'/'+f).read()+';1')
L=[]
for k in a or ev('Object.keys(GAT.A).join()').strip().strip('"').split(','):
    r=ev('ATICON(%s)'%json.dumps(k)).strip().strip('"')
    if ',' not in r:print(k,r[:300]);continue
    b=base64.b64decode(r.split(',')[1]);L.append(Image.open(io.BytesIO(b)).convert('RGBA'));print(k,len(b))
    if put:open(D+'/../../images/ic_%s.webp'%k,'wb').write(b)
if sheet:
    W=Image.new('RGB',(7*170,(len(L)+6)//7*170),(233,217,176))
    for i,m in enumerate(L):W.paste(m,(i%7*170+5,i//7*170+5),m)
    W.save(sheet,quality=90)
