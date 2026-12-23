"""Round badges for the picker: python3 badge.py <renders dir> <out dir>. Sunburst and halftone in the playstyle's colour,
a thick ink ring; the picture is cut off by the ring at the bottom and pops out over it at the top. Perks: just trimmed."""
import sys,math,os
from PIL import Image,ImageDraw,ImageFilter,ImageChops
SRC,OUT=sys.argv[1],sys.argv[2];S=1440;C=S//2;INK=(23,19,43)
COL=dict(killer=('#ff8a72','#e2452f'),builder=('#8fe0ff','#3aa7dc'),automator=('#ffd79a','#f0953c'),wizard=('#d9b8ff','#9a63ea'),miner=('#cfd9ea','#8b9ab8'),explorer=('#a6f3f0','#2fb6c4'),manager=('#c2f0a8','#5cbf55'),roleplayer=('#ffc2de','#ee6fa6'),completionist=('#fff0a8','#f6b72c'),community=('#ffd0ea','#ff7ac8'))
def rgb(h):return tuple(int(h[i:i+2],16) for i in(1,3,5))
def disc(r,col):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).ellipse((C-r,C-r+DY,C+r,C+r+DY),fill=255);return m
DY=int(S*.02);RR=int(S*.425)
for n,(a,b) in COL.items():
    f=f'{SRC}/{n}.png'
    if not os.path.exists(f):continue
    a,b=rgb(a),rgb(b);bg=Image.new('RGB',(S,S),a);d=ImageDraw.Draw(bg)
    for k in range(14):
        t0,t1=math.tau*(k+.08)/14,math.tau*(k+.58)/14;d.polygon([(C,C+DY*6)]+[(C+math.cos(t)*S,C+DY*6+math.sin(t)*S) for t in(t0,(t0+t1)/2,t1)],fill=tuple((x*2+y)//3 for x,y in zip(a,b)))
    st=S//44
    for j in range(int(S/st*1.2)):
        for i in range(S//st+2):
            x,y=i*st+(j%2)*st/2,j*st*.866;v=(y/S-.38)/.62
            if v>0:r=st*.62*min(1,v*1.05);d.ellipse((x-r,y-r,x+r,y+r),fill=b)
    out=Image.new('RGBA',(S,S),(0,0,0,0));out.paste(INK,(0,0),disc(RR+34,0));out.paste((255,250,236),(0,0),disc(RR+16,0));out.paste(INK,(0,0),disc(RR,0));inner=disc(RR-14,0);out.paste(bg,(0,0),inner)
    p=Image.open(f).convert('RGBA');k=S*.965/p.width;p=p.resize((int(p.width*k),)*2,Image.LANCZOS);q=Image.new('RGBA',(S,S),(0,0,0,0));q.paste(p,((S-p.width)//2,(S-p.height)//2+int(S*.0)))
    # visible: inside the ring, or anywhere above the middle (it breaks out of the frame)
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).rectangle((0,0,S,int(S*.47)),fill=255);m=ImageChops.lighter(m,inner);q.putalpha(ImageChops.multiply(q.getchannel('A'),m))
    out=Image.alpha_composite(out,q).resize((448,448),Image.LANCZOS);out.save(f'{OUT}/ps_{n}.webp',quality=86,method=6)
for n in('swim','run','jump','warp','scout'):
    f=f'{SRC}/{n}.png'
    if os.path.exists(f):
        p=Image.open(f).convert('RGBA');bb=p.getbbox();p=p.crop(bb);s=max(p.size);q=Image.new('RGBA',(s,s),(0,0,0,0));q.paste(p,((s-p.width)//2,(s-p.height)//2));q.resize((160,160),Image.LANCZOS).save(f'{OUT}/pk_{n}.webp',quality=86,method=6)
