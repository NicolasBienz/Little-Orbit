# every model: file size, what it costs online (gzip + base64), triangles, pictures inside
import json,struct,os,glob,gzip,io,sys
from PIL import Image
rows=[]
def glb(p):
    b=open(p,'rb').read()
    if b[:4]!=b'glTF':return None
    n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);off=20+n+8;tri=0;im=[]
    A=J.get('accessors',[])
    for m in J.get('meshes',[]):
        for q in m['primitives']:
            i=q.get('indices');c=A[i]['count'] if i is not None else A[q['attributes']['POSITION']]['count'];tri+=c//3
    ims=0
    for g in J.get('images',[]):
        if 'bufferView' in g:
            v=J['bufferViews'][g['bufferView']];d=b[off+v.get('byteOffset',0):off+v.get('byteOffset',0)+v['byteLength']];ims+=len(d)
            try:im.append('%dx%d'%Image.open(io.BytesIO(d)).size)
            except Exception as e:im.append('?')
    an=len(J.get('animations',[]))
    return tri,im,ims,an
tot={}
for root,ds,fs in os.walk('models'):
    for f in fs:
        p=os.path.join(root,f);s=os.path.getsize(p)
        if f=='ORDER' or f.endswith('.md') or f.endswith('.txt'):continue
        z=len(gzip.compress(open(p,'rb').read(),9));g=glb(p) if f.endswith('.glb') else None
        rows.append((s,min(z,s)*4/3,p,g));k=root;tot[k]=tot.get(k,[0,0,0]);tot[k][0]+=1;tot[k][1]+=s;tot[k][2]+=min(z,s)*4/3
rows.sort(key=lambda r:-r[1])
for s,o,p,g in rows[:int(sys.argv[1])]:
    print('%6.0f KB file %6.0f KB online  %-38s %s'%(s/1024,o/1024,p[7:],('%7d triangles, pictures %s = %.0f KB, %d animations'%(g[0],' '.join(g[1]) or 'none',g[2]/1024,g[3])) if g else ''))
print()
for k,v in sorted(tot.items(),key=lambda x:-x[1][2]):print('%-24s %4d files %7.1f MB, online %7.1f MB'%(k,v[0],v[1]/1048576,v[2]/1048576))
print('all',sum(v[0] for v in tot.values()),'%.1f'%(sum(v[1] for v in tot.values())/1048576),'%.1f'%(sum(v[2] for v in tot.values())/1048576))
