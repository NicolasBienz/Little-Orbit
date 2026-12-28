"""python3 tile.py scene.png OUT.png [sheet.png] [OUT.ico]: the scene on a rounded night-sky tile, 1024 px; the rocket's nose stands out over the edge."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
N=1024;S=Image.open(sys.argv[1]).convert('RGBA').resize((N,N),Image.LANCZOS)
y,x=np.mgrid[0:N,0:N]/N
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
col=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
sky=mix(col('#5a35c9'),col('#140f3d'),np.hypot(x-.62,y-.30)/.85);sky=mix(sky,col('#e0459b'),.55*np.exp(-((x-.16)**2+(y-.12)**2)/.05));sky=mix(sky,col('#18b6d8'),.45*np.exp(-((x-.95)**2+(y-.92)**2)/.07))
T=Image.fromarray(sky.astype('uint8')).convert('RGBA');d=ImageDraw.Draw(T);random.seed(5)
def star(cx,cy,r):d.polygon([(cx+(r if k%2==0 else r*.22)*math.sin(k*math.pi/4),cy-(r if k%2==0 else r*.22)*math.cos(k*math.pi/4)) for k in range(8)],fill=(255,246,214,255))
for _ in range(46):
    a,b,r=random.random()*N,random.random()*N,random.choice((2,2.5,3.5,5));d.ellipse((a-r,b-r,a+r,b+r),fill=(255,255,255,random.randint(120,230)))
for a,b,r in((165,250,34),(905,560,28),(405,120,24),(880,870,22)):star(a,b,r)
m=54;A=Image.new('L',(N*2,N*2));ImageDraw.Draw(A).rounded_rectangle((m*2,m*2,(N-m)*2,(N-m)*2),radius=430,fill=255);A=A.resize((N,N),Image.LANCZOS)
B=Image.new('L',(N*2,N*2));ImageDraw.Draw(B).rounded_rectangle((m*2+34,m*2+34,(N-m)*2-34,(N-m)*2-34),radius=398,fill=255);B=B.resize((N,N),Image.LANCZOS)
O=Image.new('RGBA',(N,N));O.paste(Image.new('RGBA',(N,N),(18,12,38,255)),(0,0),A);O.paste(T,(0,0),B)
sh=Image.new('RGBA',(N,N));sh.paste(Image.new('RGBA',(N,N),(10,4,40,150)),(10,22),S.getchannel('A'));sh=sh.filter(ImageFilter.GaussianBlur(20));sa=Image.fromarray((np.asarray(sh.getchannel('A'))*(np.asarray(B)/255.)).astype('uint8'));sh.putalpha(sa);O.alpha_composite(sh)
clip=np.asarray(A).astype(float)/255;clip[(y<.55)&(x>.5)]=1;S.putalpha(Image.fromarray((np.asarray(S.getchannel('A'))*clip).astype('uint8')));O.alpha_composite(S);O.save(sys.argv[2])
# as small as in the taskbar: closer up, no clouds, trees or stars to blur it
def small(k):
    z=Image.new('RGBA',(N,N));z.paste(Image.new('RGBA',(N,N),(18,12,38,255)),(0,0),A);z.paste(Image.fromarray(sky.astype('uint8')).convert('RGBA'),(0,0),B)
    q=S.resize((1300,1300),Image.LANCZOS).crop((190,130,190+N,130+N)) if k>20 else S.crop((432,190,1024,782)).resize((N,N),Image.LANCZOS);a=np.asarray(q.getchannel('A'))*(np.asarray(A)/255.);q.putalpha(Image.fromarray(a.astype('uint8')));z.alpha_composite(q);return z.crop((40,40,N-40,N-40)).resize((k,k),Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6,60,0))
at=lambda k:small(k) if k<=40 else O.resize((k,k),Image.LANCZOS)
if len(sys.argv)>4:Z=(256,128,96,64,48,40,32,24,20,16);I=[at(k) for k in Z];I[0].save(sys.argv[4],sizes=[(k,k) for k in Z],append_images=I[1:],bitmap_format='bmp')
if len(sys.argv)>3:  # a sheet to look at: large and as small as Windows shows it
    P=Image.new('RGB',(1000,640),'#20242c');P.paste('#e8ecf2',(640,320,1000,640));q=O.resize((620,620),Image.LANCZOS);P.paste(q,(10,10),q)
    for j in(0,320):
        X=655
        for k in(128,64,48,32,16):q=at(k);P.paste(q,(X,j+60),q);X+=k+10
    P.save(sys.argv[3])
