import sys
from PIL import Image
n=sys.argv[1:];c=2;r=(len(n)+1)//2;w=960
W=Image.new('RGB',(c*w,r*540))
for i,m in enumerate(n):W.paste(Image.open(f'/tmp/w/{m}.jpg').resize((w,540)),((i%c)*w,i//c*540))
W.save('/tmp/w/s.jpg',quality=85)
