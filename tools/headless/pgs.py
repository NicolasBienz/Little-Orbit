#!/usr/bin/env python3
# pgs.py out.jpg cols js1 js2 ... : runs each piece of JS, draws a real frame, takes a picture of the page; pastes them into one sheet
import sys,urllib.request,io
from PIL import Image
def post(p,b):
    return urllib.request.urlopen(urllib.request.Request('http://localhost:8770/'+p,data=b.encode()),timeout=200).read()
out,cols,js=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
W=int(__import__('os').environ.get('PW','640'));ims=[]
for j in js:
    r=post('eval',"(()=>{"+j+";renderer.render=__rr;try{STEP(1,.02);}finally{renderer.render=()=>{};}return 0;})()")
    if r!=b'0':print(j[:60],r[:300])
    im=Image.open(io.BytesIO(post('shot','')));h=round(im.height*W/im.width);ims.append(im.resize((W,h),Image.LANCZOS))
h=ims[0].height;S=Image.new('RGB',(W*cols,h*((len(ims)+cols-1)//cols)))
for i,im in enumerate(ims):S.paste(im,((i%cols)*W,(i//cols)*h))
S.save(out,quality=88)
