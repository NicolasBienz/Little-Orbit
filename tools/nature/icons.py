# the bag pictures images/ic_<key>.webp of what you carry (13zx-nature.js), photographed in the test browser: `sh tools/items/r.sh file tools/nature/held.js`, then `python3 tools/nature/icons.py sheet.jpg icons` from the repo root (without "icons": only the sheet)
import subprocess,base64,io,sys
from PIL import Image
K=dict(sticks=(.1,.15),pebbles=(.5,.3),leaves=(.0,.0),rope=(.62,-.5),wood=(.35,.75),stone=(.4,.4),iron=(.5,.4),copper=(.5,.4),gold=(.5,.4),crystal=(.35,.4),appleseed=(.25,.2),food=(.25,.3),fabricator=(.3,.45),computer=(.35,.5))
out=[]
for k,(a,b) in K.items():
    r=subprocess.run(['curl','-s','-m','60','-X','POST','--data-binary',f"HSHOT('{k}',640,{a},{b})",'localhost:8771/eval'],capture_output=True,text=True).stdout
    if 'base64,' not in r:print(k,r[:300]);continue
    im=Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());out.append((k,im))
    if len(sys.argv)>2:
        s=156/max(im.size);q=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);o=Image.new('RGBA',(160,160));o.paste(q,((160-q.width)//2,(160-q.height)//2));p=f'images/ic_{k}.webp';o.save(p,quality=84,method=6,alpha_quality=90)
        import os;print(k,os.path.getsize(p),end=' ')
S=Image.new('RGB',(7*260,2*260+60),'#2b3658')
for i,(k,im) in enumerate(out):
    s=240/max(im.size);q=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);S.paste(q,(i%7*260+(260-q.width)//2,i//7*260+(260-q.height)//2),q)
    q=im.resize((max(1,round(im.width*s/6)),max(1,round(im.height*s/6))),Image.LANCZOS);S.paste(q,(i*60+10,525),q)
S.save(sys.argv[1],quality=90)
