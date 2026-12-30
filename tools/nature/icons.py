# the bag pictures images/ic_<key>.webp of what you carry (13zx-nature.js), photographed in the test browser: `sh tools/items/r.sh file tools/nature/held.js`, then `python3 tools/nature/icons.py sheet.jpg icons` from the repo root (without "icons": only the sheet; a third word: only those, `planks,bricks`)
import subprocess,base64,io,sys
from PIL import Image
K=dict(sticks=(.1,.15),pebbles=(.5,.3),leaves=(.0,.0),rope=(.62,-.5),wood=(.35,.75),stone=(.4,.4),iron=(.5,.4),copper=(.5,.4),gold=(.5,.4),crystal=(.35,.4),appleseed=(.25,.2),food=(.25,.3),fabricator=(.3,.45),computer=(.35,.5),
  planks=(.45,.5),bricks=(.4,.5),bolts=(.7,.3),glass=(.12,.35),metal=(.4,.5),plastic=(.4,.4),chips=(.8,.6),toys=(.25,.7),chairs=(.3,.55),lamps=(.1,.3),motors=(.35,.6),robots=(.15,.35),drill=(.15,.35),potion=(.25,.2),vigor=(.25,.2),bandage=(.45,.4),adrenaline=(.2,.4,-.75),starmetal=(.2,.2),
  arstone=(.1,.4),arcartoon=(.1,.4),arknight=(.1,.4),arrobot=(.1,.4),fspoiled=(.15,.2),seedbag=(.15,.12),mcampana=(.15,.2),mseta=(.3,.3),mestre=(.1,.25),mgrulla=(.35,.6),mcristal=(.2,.3),mhollin=(.1,.2),mpolvo=(.3,.15),mtinta=(.1,.25),mtornillo=(.35,.4,-.6),mpiedra=(.1,.25),mcera=(.2,.2),sunflower=(.1,.2),fberry=(.1,.1),tberry=(.1,.1),powl=(.3,.15),
  **{p:(.12,.35,-.75) for p in 'ksword claymore flamberge estoc katana nodachi oniblade scythe poleaxe'.split()},**{p:(.12,.0,.0) for p in 'daggers daisho'.split()},**{'mace':(.15,.4,-.75),'bhammer':(.2,.65,-.7),'gloves':(.1,.5,-.35),'knuckles':(.45,-.35,.25),'cbat':(.05,1.05,-.7),'pencil':(.1,.3,-.75)}, # 13zx-weapons
  arplate=(.1,.4),arcarbon=(.1,.4),arpower=(.1,.4),shround=(.12,.5),shriot=(.1,.5),shtower=(.1,.5),shenergy=(.15,.45),
  grapple=(.15,.35,.45),scanner=(.15,-1.15,-.4),jetpack=(.1,2.6),chainsaw=(.12,.35,-.75),nunchucks=(.12,.3,.0),mangual=(.12,.35,-.45),whip=(.12,.25,.0),taser=(.15,.45,.0),kunai=(.12,.3,-.6),shuriken=(.45,.2,.0),
  **{p:(.3,.15) for p in 'ppluma plucie prana pswift pmoon pmight pstone pluck ppulgar pgigante prayo pburbuja phielo pnada pespejo pdragon parco'.split()})
ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else list(K)
out=[]
for k in ONLY:
    a,b,z=(*K[k],0)[:3]
    r=subprocess.run(['curl','-s','-m','60','-X','POST','--data-binary',f"HSHOT('{k}',640,{a},{b},null,{z})",'localhost:8771/eval'],capture_output=True,text=True).stdout
    if 'base64,' not in r:print(k,r[:300]);continue
    im=Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());
    if k.startswith('ar') and k!='arc':im=im.crop((0,0,im.width,round(im.height*.60)));im=im.crop(im.getchannel('A').getbbox()) # the head and chest: the whole suit is too small to read
    out.append((k,im))
    if len(sys.argv)>2:
        s=156/max(im.size);q=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);o=Image.new('RGBA',(160,160));o.paste(q,((160-q.width)//2,(160-q.height)//2));p=f'images/ic_{k}.webp';o.save(p,quality=84,method=6,alpha_quality=90)
        import os;print(k,os.path.getsize(p),end=' ')
S=Image.new('RGB',(12*150,-(-len(out)//12)*200),'#2b3658')
for i,(k,im) in enumerate(out):
    x,y=i%12*150,i//12*200
    for t,dx,dy in((140,5,5),(36,57,155)):
        q=im.resize((max(1,round(im.width*t/max(im.size))),max(1,round(im.height*t/max(im.size)))),Image.LANCZOS);S.paste(q,(x+dx+(t-q.width)//2,y+dy+(t-q.height)//2),q)
S.save(sys.argv[1],quality=90)
