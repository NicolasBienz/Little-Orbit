"""berryfilm.py out.jpg 'setup js' n secs cols ['x,y,z,fov,h']: n pictures from beside him, secs apart (berries.js; BYT.side)"""
import sys,subprocess,io,base64
from PIL import Image
out,setup,n,dt,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]);v=sys.argv[6] if len(sys.argv)>6 else '';L=[]
R=lambda js:subprocess.run(['sh','tools/items/r.sh','eval',js],capture_output=True,text=True).stdout
print(R(setup)[:500])
for i in range(n):
    r=R('STEP(%d,%f);BYT.side(%s)'%(max(1,round(dt/.04)),dt/max(1,round(dt/.04)),v))
    if 'base64,' in r:L.append(Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB'))
    else:print(r[:300])
w,h=L[0].size;O=Image.new('RGB',(w*cols,h*((n+cols-1)//cols)))
for i,m in enumerate(L):O.paste(m,(i%cols*w,i//cols*h))
O.thumbnail((1900,1900));O.save(out,quality=85)
