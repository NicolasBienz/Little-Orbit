"""Pictures of the test lot (lot.js): shots.py out.jpg '[[[eye],[target],fov], ...]' [width of each]     points are [tiles across, tiles deep, metres up] on the 10 x 10 lot.
Two pictures a row. UP_PORT: another test browser. ALL=1: drawn with every pass, the way the player sees it (glow, colours of light: without it a shader that writes its colour by itself, like 13zx-glow, looks wrong;
the first picture may lack things whose shaders aren't ready: take it twice)."""
import subprocess,base64,sys,json,io,os
from PIL import Image
V=json.loads(sys.argv[2]);W=int(sys.argv[3]) if len(sys.argv)>3 else 800;P=os.environ.get('UP_PORT','8771');ims=[]
for e,t,f in V:
    draw="__t.shot(g(E),g(A),F)" if not os.environ.get('ALL') else "(()=>{const e=g(E),C=camera,p=C.position.clone(),q=C.quaternion.clone(),u=C.up.clone(),v=C.fov,put=(a,b)=>{C.fov=b;C.updateProjectionMatrix();C.updateMatrixWorld(true);};C.position.copy(e);C.up.copy(e).normalize();C.lookAt(g(A));put(0,F);composer.render();const d=renderer.domElement.toDataURL('image/jpeg',.9);C.position.copy(p);C.quaternion.copy(q);C.up.copy(u);put(0,v);return d;})()"
    js="(()=>{const E=%s,A=%s,F=%s,g=a=>lp(LF.get('tst'),a[0],a[1],a[2]);STEP(2,.05);return %s;})()"%(json.dumps(e),json.dumps(t),f,draw)
    r=subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary',js,'localhost:%s/eval'%P],capture_output=True,text=True).stdout
    if 'base64,' not in r:print(r[:600]);continue
    ims.append(Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB'))
if ims:
    w,h=ims[0].size;h2=int(h*W/w);n=min(2,len(ims));o=Image.new('RGB',(W*n,h2*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims):o.paste(m.resize((W,h2),Image.LANCZOS),(i%n*W,i//n*h2))
    o.save(sys.argv[1],quality=90)
