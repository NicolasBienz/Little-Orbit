import sys
from PIL import Image
ims=[Image.open(f).convert('RGBA') for f in sys.argv[2:]];s=480;n=min(3,len(ims));rows=(len(ims)+n-1)//n
o=Image.new('RGB',(s*n,s*rows),'#8fb4c8')
for i,im in enumerate(ims):
    im=im.resize((s,s),Image.LANCZOS);o.paste(im,((i%n)*s,(i//n)*s),im)
o.save(sys.argv[1],quality=90)
