# side.py OLDFOLDER NEWFOLDER OUT.jpg name name ...   old on the left, new on the right (names without .jpg; none = all)
import sys,os
from PIL import Image,ImageDraw
a,b,o,*n=sys.argv[1:];n=n or sorted(f[:-4] for f in os.listdir(a) if f.endswith('.jpg'))
C=2;W,H=480,315;S=Image.new('RGB',(W*2*C+10,-(-len(n)//C)*(H+4)));d=ImageDraw.Draw(S)
for i,k in enumerate(n):
    x,y=(i%C)*(W*2+10),i//C*(H+4)
    for q,f in enumerate((a,b)):
        try:S.paste(Image.open(f'{f}/{k}.jpg').resize((W,H)),(x+q*W,y))
        except Exception as e:print(k,e)
    d.text((x+4,y+4),k,fill='#ff0')
S.save(o,quality=88)
