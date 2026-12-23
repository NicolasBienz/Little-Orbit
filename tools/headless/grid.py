import sys;from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);W=int(1500/c);ims=[Image.open(x) for x in f];H=int(W*ims[0].height/ims[0].width);r=(len(f)+c-1)//c;I=Image.new('RGB',(W*c,H*r))
for i,a in enumerate(ims):I.paste(a.resize((W,H)),((i%c)*W,(i//c)*H))
I.save(o,quality=88)
