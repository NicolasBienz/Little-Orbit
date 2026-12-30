"""strip.py out.jpg cols width 'js that sets step i up (i = number)' n  ['camera js returning a data url']  labels from the js' answer"""
import subprocess,base64,sys,io,os
from PIL import Image,ImageDraw
out,cols,W,js,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5]);cam=sys.argv[6];P=os.environ.get('UP_PORT','8771')
def ev(j):return subprocess.run(['curl','-s','-m','280','-X','POST','--data-binary','@-','localhost:%s/eval'%P],input=j,capture_output=True,text=True).stdout
ims=[]
for i in range(n):
    l=ev(js.replace('$i',str(i)));r=ev(cam)
    if 'base64,' not in r:print(r[:400]);continue
    m=Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB');m=m.resize((W,int(m.height*W/m.width)),Image.LANCZOS);d=ImageDraw.Draw(m);d.rectangle((0,0,8+6.2*len(l[:60]),14),fill=(0,0,0));d.text((3,1),l[:60],fill=(255,255,255));ims.append(m)
if ims:
    h=ims[0].height;o=Image.new('RGB',(W*cols,h*((len(ims)+cols-1)//cols)))
    for i,m in enumerate(ims):o.paste(m,(i%cols*W,i//cols*h))
    o.save(out,quality=80);print(out,o.size)
