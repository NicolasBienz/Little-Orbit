"""Pictures of moments at a table: tables.py out.jpg 'cond JS (V,G) => bool' ... (after start.js, tables.js). Runs the restaurant until the condition holds for some guest at a table, then looks at that table.
A condition may start with a number of seconds to go on after it: '1.2:G.st==="read"'. UP_PORT: another test browser.
'!cond' looks at somebody of the staff instead (V,N,j = his job): '!j&&j.k=="cook"&&N.pose=="ckchop"'; '?cond' at a point: the condition returns [point, facing] (the chalkboard: '?RSL.chalk&&[RSL.chalk.g.position,V.door.f.clone().negate()]')."""
import subprocess,base64,sys,io,os
from PIL import Image
P=os.environ.get('UP_PORT','8771');ims=[]
def ev(js):return subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:%s/eval'%P],input=js,capture_output=True,text=True).stdout
for c in sys.argv[2:]:
    w=0;cam='1.25,.95,.75,.30'
    if c.startswith('@'):cam,c=c[1:].split('@',1)
    if ':' in c[:5] and c[0] in '0123456789:':w,c=c.split(':',1);w=w or 0
    who=c[0] if c[0] in '!?' else ''
    if who:
        c=c[1:]
        ev("window.__MK=(()=>{const f="+("(V,N,j)=>(%s)"%c if who=='!' else "(V)=>(%s)"%c)+";return V=>{"+("const N=V.staff.find(N=>f(V,N,N.J));return N&&[N.p.clone(),N.f.clone()];" if who=='!' else "return f(V);")+"};})();0")
        r=ev("""(()=>{let q=null,n=0;while(!q&&n++<4000){RUN(.05);q=__MK(RSL.V);}if(!q)return 'never';RUN(%s,.033);q=__MK(RSL.V)||q;const p=q[0],u=p.clone().normalize(),F=q[1].clone(),r=u.clone().cross(F).normalize(),[a,b,h,y]=[%s];const e=p.clone().addScaledVector(F,a).addScaledVector(r,b).addScaledVector(u,h),t=p.clone().addScaledVector(u,y).addScaledVector(F,.2);fp.p.copy(e.clone().normalize());camera.position.copy(e);RUN(.04,.02);if(RSP.tick)RSP.tick(.02);STEP(1,.001);const s=__t.shot(e,t,46);return n+' '+s;})()"""%(w,cam))
    else:r=ev("""(()=>{const f=(V,G,s)=>(%s);let g=null,n=0;while(!g&&n++<6000){RUN(.05);const V=RSL.V;g=V.G.find(G=>G.seat&&f(V,G,G.seat));}if(!g)return 'never';const s=g.seat;RUN(%s,.033);const u=s.tp.clone().normalize(),r=u.clone().cross(s.f).normalize(),[a,b,h,y]=[%s];const e=s.tp.clone().addScaledVector(s.f,a).addScaledVector(r,b).addScaledVector(u,h),t=s.tp.clone().addScaledVector(u,y).addScaledVector(s.f,-.25);fp.p.copy(e.clone().normalize());camera.position.copy(e);RUN(.04,.02);if(RSP.tick)RSP.tick(.02);STEP(1,.001);const q=__t.shot(e,t,46);return n+' '+q;})()"""%(c,w,cam))
    if 'base64,' not in r:print(c[:50],r[:300]);continue
    print(c[:50],r.strip('"')[:6]);ims.append(Image.open(io.BytesIO(base64.b64decode(r.split('base64,')[1].strip().strip('"')))).convert('RGB'))
W=640
if ims:
    w,h=ims[0].size;h2=int(h*W/w);n=min(3,len(ims));o=Image.new('RGB',(W*n,h2*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims):o.paste(m.resize((W,h2),Image.LANCZOS),(i%n*W,i//n*h2))
    o.save(sys.argv[1],quality=88)
