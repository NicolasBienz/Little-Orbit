"""python3 tools/perf/tree.py prof.json game.js [least ms] [depth] : a profile from start.py as a tree of calls (whole time, and in brackets what waits for the graphics card: the software renderer makes that many times longer than it is)"""
import json,sys,re
P=json.load(open(sys.argv[1]));js=open(sys.argv[2]).read();L=float(sys.argv[3]) if len(sys.argv)>3 else 40;D=int(sys.argv[4]) if len(sys.argv)>4 else 9
line=[(js[:m.start()].count('\n')+1,m.group(1)) for m in re.finditer(r'__TF\("([^"]+)"\)',js)]
def filed(n):
    r='00'
    for l,f in line:
        if l<=n:r=f[:-3]
        else:break
    return r
N={n['id']:n for n in P['nodes']};T={}
for s,d in zip(P['samples'],P['timeDeltas']):T[s]=T.get(s,0)+d/1000
sys.setrecursionlimit(9000);GPU={'onFirstUse','texImage2D','texSubImage2D','drawElements','drawArrays','drawElementsInstanced','compileShader','linkProgram','getProgramParameter','getShaderPrecisionFormat','getProgramInfoLog','getActiveUniform','bufferData','clear','readPixels','(program)','getExtension','getContext'}
def tot(i):
    n=N[i];t=T.get(i,0);g=t if n['callFrame']['functionName'] in GPU else 0
    for c in n.get('children',[]):a,b=tot(c);t+=a;g+=b
    n['t'],n['g']=t,g;return t,g
def show(ids,ind):
    M={}
    for i in ids:
        c=N[i]['callFrame'];u=c['url'];k=((c['functionName'] or '(anon)')+' '+(filed(c['lineNumber']+1)+':%d'%(c['lineNumber']+1) if 'game.js' in u else u.split('/')[-1]))
        m=M.setdefault(k,[0,0,[]]);m[0]+=N[i]['t'];m[1]+=N[i]['g'];m[2]+=N[i].get('children',[])
    for k,(t,g,ch) in sorted(M.items(),key=lambda x:-x[1][0]):
        if t-g<L:continue
        print('  '*ind+'%.0f (%.0f) %s'%(t,g,k))
        if ind<D:show(ch,ind+1)
root=P['nodes'][0]['id'];tot(root);show(N[root].get('children',[]),0)
