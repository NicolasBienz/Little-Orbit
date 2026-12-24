# dry run, writes nothing into the project: what the pictures inside a model would weigh saved smaller
import json,struct,io,sys,gzip
from PIL import Image
def parts(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);off=20+n+8
    return b,J,off
for p in sys.argv[1:]:
    b,J,off=parts('models/'+p+'.glb');tot=len(b);z=min(tot,len(gzip.compress(b,9)));sv={}
    print(p,'%d KB'%(tot//1024),'online %d KB'%(z*4/3/1024))
    for g in J.get('images',[]):
        v=J['bufferViews'][g['bufferView']];o=off+v.get('byteOffset',0);d=b[o:o+v['byteLength']];im=Image.open(io.BytesIO(d));r=[]
        for k,(mx,fmt,q) in {'webp 90 same size':(9999,'WEBP',90),'webp 85 at 1024':(1024,'WEBP',85),'jpeg 88 at 1024':(1024,'JPEG',88)}.items():
            i=im.convert('RGB') if fmt=='JPEG' else im.copy()
            if max(i.size)>mx:i=i.resize((i.width*mx//max(i.size),i.height*mx//max(i.size)),Image.LANCZOS)
            f=io.BytesIO();i.save(f,fmt,quality=q);r.append('%s: %d KB'%(k,len(f.getvalue())//1024));sv[k]=sv.get(k,0)+len(d)-len(f.getvalue())
        print('   ',g.get('name','')[:30],im.format,im.mode,im.size,'%d KB'%(len(d)//1024),'→',', '.join(r))
    print('    saves online:',{k:'%d KB'%(v*4/3/1024) for k,v in sv.items()})
