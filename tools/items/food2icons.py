"""food2icons.py [id ...]: the slot pictures of the new dishes and the lemons, from F2ICON (food2.js, already loaded): an ink line round it, 256 px (lemons 160) -> images/ic_<id>.webp, each under 5 KB"""
import sys,os,io,base64,json,urllib.request
from PIL import Image,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','images')
ev=lambda js:urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%os.environ.get('UP_PORT','8771'),data=js.encode()),timeout=100).read().decode()
V={'f_smoothie':{'el':.3},'f_lemonade':{'el':.3},'f_hotchoc':{'el':.45},'f_cappu':{'el':.75},'f_shake':{'el':.22},'f_icecream':{'el':.12},'f_tacos':{'el':.42,'az':.55},'f_hotdog':{'el':.75,'ry':-.45},'f_steak':{'el':.75},'f_breakfast':{'el':.95},'f_bakedfish':{'el':.85},'f_paella':{'el':.8},'f_curry':{'el':.75},'f_tart':{'el':.75},'f_cheesecake':{'el':.42,'ry':-1.1},'f_avotoast':{'el':.85},'f_donuts':{'el':.75},'f_tomsoup':{'el':.7},'f_chowder':{'el':.65},'f_granola':{'el':.7},'flemon':{'el':.4,'ink':1.2}}
ids=sys.argv[1:] or json.loads(ev('JSON.stringify(Object.keys(FOOD2.P))'))+['flemon']
for k in ids:
    s=ev('F2ICON(%s,768,%s)'%(json.dumps(k),json.dumps(V.get(k,{}))));im=Image.open(io.BytesIO(base64.b64decode(s.split('base64,')[1].strip().strip('"')))).convert('RGBA');W=10
    im=im.crop(im.getbbox());f=700/max(im.size);im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS);c=Image.new('RGBA',(760,760));c.paste(im,((760-im.width)//2,(760-im.height)//2));im=c
    a=im.getchannel('A').filter(ImageFilter.GaussianBlur(W/2)).point(lambda v:min(255,max(0,(v-14)*14))).filter(ImageFilter.GaussianBlur(1))
    o=Image.new('RGBA',im.size,(20,14,18,255));o.putalpha(a);o.alpha_composite(im);b=o.getbbox();o=o.crop(b);n=int(max(o.size)*1.02);q=Image.new('RGBA',(n,n));q.paste(o,((n-o.width)//2,(n-o.height)//2))
    n=160 if k=='flemon' else 256;p=os.path.join(R,'ic_'+k+'.webp')
    for sz in (208,184,168,152):
        z=q.resize((min(n,sz),)*2,Image.LANCZOS)
        for Q in range(82,48,-4):
            z.save(p,quality=Q,method=6,alpha_quality=50)
            if os.path.getsize(p)<=3600:break
        if os.path.getsize(p)<=3600:break
    print(k,z.size[0],Q,os.path.getsize(p))
