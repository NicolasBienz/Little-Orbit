#!/usr/bin/env python3
# trip.py out.jpg cols every "JS that starts it" "JS step(n frames) returning '' while going on" n_pics : film strip of the page while a bot plays
import sys,urllib.request,io,os
from PIL import Image,ImageDraw
def post(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:8770/'+p,data=b.encode()),timeout=200).read()
out,cols,start,step,n=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5]);W=int(os.environ.get('PW','480'));ims=[];txt=[]
print(post('eval',start).decode()[:300])
for i in range(n):
    r=post('eval',step).decode();txt.append(r[:400]);post('eval',"(()=>{renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);composer.setPixelRatio(1);composer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();const w=renderer.render;renderer.render=__rr;try{STEP(1,.0167);}finally{renderer.render=()=>{};}return 0;})()")
    im=Image.open(io.BytesIO(post('shot','')));h=round(im.height*W/im.width);im=im.resize((W,h),Image.LANCZOS);ImageDraw.Draw(im).text((6,h-14),str(i),fill=(255,255,0));ims.append(im)
    if 'END' in r:break
h=ims[0].height;S=Image.new('RGB',(W*cols,h*((len(ims)+cols-1)//cols)))
for i,im in enumerate(ims):S.paste(im,((i%cols)*W,(i//cols)*h))
S.save(out,quality=86)
for i,t in enumerate(txt):print(i,t.replace('\n',' | ')[:220])
