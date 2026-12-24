"""pics.py PORT [images folder]: the pictures of the restaurant's dishes (order bubbles), taken from the game in the test browser on Bolon: images/ds_<id>.webp.
Take the old files away first, or the game hands those back."""
import base64,io,json,os,sys,urllib.request
from PIL import Image
P=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else "images"
def ev(js):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/eval',data=js.encode()),timeout=55).read().decode()
ids=json.loads(ev('JSON.stringify(BOL.rst.menu)'));tot=0;L=[]
for i in ids:
    u=ev(f"RSP.pic('{i}')").strip().strip('"');b=base64.b64decode(u.split(',',1)[1]);m=Image.open(io.BytesIO(b)).convert('RGBA');L.append(m.copy())
    bb=m.getbbox();print(i,m.size,bb,end=' ')
    if max(m.size)>160:m.thumbnail((160,160),Image.LANCZOS)
    m.save(f'{out}/ds_{i}.webp',quality=88,method=6);n=os.path.getsize(f'{out}/ds_{i}.webp');tot+=n;print(n)
print('total',tot)
