"""rows.py out.jpg  'kind habit {opts}' ...   film strips under each other, 8 pictures a row (UP_PORT: another test browser)"""
import sys,os,json,base64,io,urllib.request
from PIL import Image
P=os.environ.get('UP_PORT','8771');out,*L=sys.argv[1:];R=[]
for a in L:
    k,h,o=(a.split(' ',2)+['','{}'])[:3] if a[0]!='=' else ('','','');o=o or '{}'
    js=a[1:] if a[0]=='=' else "HAB('%s','%s',Object.assign({n:8,cols:8,w:230,hh:170,skip:4},%s))"%(k,h,o)
    s=urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%P,data=js.encode()),timeout=120).read().decode()
    if 'base64,' in s:R.append(Image.open(io.BytesIO(base64.b64decode(s.split('base64,')[1].strip().strip('"')))))
    else:print(a[:50],'->',s[:300])
if R:
    S=Image.new('RGB',(max(i.width for i in R),sum(i.height for i in R)));y=0
    for i in R:S.paste(i,(0,y));y+=i.height
    S.save(out,quality=86)
