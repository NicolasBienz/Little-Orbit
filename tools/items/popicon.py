"""popicon.py in.png: the picture of POPICON() (popcorn.js) cut out, a line of ink round it, 256 px -> images/ic_f_popcorn.webp"""
import sys,os
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGBA');W=12
a=im.getchannel('A').filter(ImageFilter.GaussianBlur(W/2)).point(lambda v:min(255,max(0,(v-14)*14))).filter(ImageFilter.GaussianBlur(1))
o=Image.new('RGBA',im.size,(20,14,18,255));o.putalpha(a);o.alpha_composite(im)
b=o.getbbox();assert b[0]>0 and b[1]>0 and b[2]<im.width and b[3]<im.height,'cut off';o=o.crop(b);n=int(max(o.size)*1.02)
q=Image.new('RGBA',(n,n));q.paste(o,((n-o.width)//2,(n-o.height)//2));q.resize((256,256),Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','images','ic_f_popcorn.webp'),quality=88,method=6)
