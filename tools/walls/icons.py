# The walls' cards in the build menu, images/wi_<id>.webp: photographs of the real walls.
# Test browser up (sh tools/items/up.sh), then:  python3 tools/walls/icons.py SHEET.jpg [id,id,...] [--put]
# Without ids: every wall of the kit. Without --put only the sheet is made. Afterwards build again (python3 build.py), the game reads the pictures at its start.
import subprocess,base64,io,sys,os,json
from PIL import Image
A=[a for a in sys.argv[1:] if a!='--put'];PUT='--put' in sys.argv;PORT=os.environ.get('BPORT','8771')
def ev(js):return subprocess.run(['curl','-s','-m','90','-X','POST','--data-binary','@-',f'localhost:{PORT}/eval'],input=js,capture_output=True,text=True).stdout.strip()
for f in('tools/items/lot.js','tools/items/sun.js','tools/walls/look.js'):ev(open(f).read())
ids=A[1].split(',') if len(A)>1 else json.loads(ev("JSON.stringify(Object.keys(WL.by))"))
out=[]
for k in ids:
    r=ev(f"WICON('{k}')")
    if 'base64,' not in r:print(k,'FAILED',r[:200]);continue
    im=Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB');h=im.height;s=round(h*.93);im=im.crop(((im.width-s)//2,(h-s)//2,(im.width-s)//2+s,(h-s)//2+s)).resize((192,192),Image.LANCZOS);out.append(im)
    if PUT:p=f'images/wi_{k}.webp';im.save(p,quality=82,method=6);print(k,os.path.getsize(p))
if out:
    n=min(8,len(out));S=Image.new('RGB',(n*200,-(-len(out)//n)*200),'#2b3658')
    for i,im in enumerate(out):S.paste(im,(i%n*200+4,i//n*200+4))
    S.save(A[0],quality=90)
