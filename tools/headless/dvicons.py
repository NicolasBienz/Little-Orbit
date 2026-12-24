"""the diving gear's pictures: python3 dvicons.py PORT [key ...] [--sheet out.jpg] [--put]: asks the test browser on PORT (serve.py) for them (dvicons.js), makes a sheet, --put writes images/ic_<key>.webp"""
import base64,io,json,os,sys,time,urllib.request
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));a=sys.argv[1:];port=a.pop(0);sheet=None;put='--put' in a
if put:a.remove('--put')
if '--sheet' in a:i=a.index('--sheet');sheet=a[i+1];del a[i:i+2]
def ev(js,t=300):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%port,data=js.encode()),timeout=t).read().decode()
ev(open(D+'/dvicons.js').read())
for _ in range(60):
    r=ev('DVIC.ready()')
    if r.strip('" \n')=='':break
    time.sleep(1)
keys=a or json.loads(ev('JSON.stringify(DVIC.keys)'));L=[]
for i in range(0,len(keys),4):
    r=ev('DVIC(%s)'%json.dumps(keys[i:i+4]));r=json.loads(r)
    if isinstance(r,str):r=json.loads(r)
    for k,u in r.items():
        if not u:print('no picture:',k);continue
        b=base64.b64decode(u.split(',')[1]);L.append((k,Image.open(io.BytesIO(b)).convert('RGBA')));print(k,len(b))
        if put:open(D+'/../../images/ic_%s.webp'%k,'wb').write(b)
if sheet:
    n=7;W=Image.new('RGB',(n*150,((len(L)+n-1)//n)*150),(43,54,88))
    for i,(k,m) in enumerate(L):
        m=m.resize((140,140),Image.LANCZOS);W.paste(m,((i%n)*150+5,(i//n)*150+5),m)
    W.save(sheet,quality=90)
