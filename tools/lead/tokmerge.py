import re,subprocess,sys,os
# python3 tools/lead/tokmerge.py $(git diff --name-only --diff-filter=U): merges files in conflict word by word (our lines are long); prints what still clashed, keeps both there
def g(n,f): return subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True).stdout
for f in sys.argv[1:]:
    P=[]
    for n,k in((2,'o'),(1,'b'),(3,'t')):
        t=re.findall(r'\n|\w+|[^\w\n]',g(n,f)); p=f'/tmp/tm_{k}'; open(p,'w').write(''.join(('\\n' if x=='\n' else x)+'\n' for x in t)); P.append(p)
    r=subprocess.run(['git','merge-file','-p','--diff3',*P],capture_output=True,text=True)
    out=r.stdout
    print(f,'conflicts',r.returncode)
    if r.returncode:
        for m in re.finditer(r'<<<<<<<.*?\n(.*?)\|\|\|\|\|\|\|.*?\n(.*?)=======\n(.*?)>>>>>>>',out,re.S):
            for a in m.groups(): print('  ·',a.replace('\n','').replace('\\n','⏎')[:700])
            print()
    # both kept: ours then theirs, only right when they are pure additions
    out=re.sub(r'<<<<<<<[^\n]*\n(.*?)\|\|\|\|\|\|\|[^\n]*\n(.*?)=======\n(.*?)>>>>>>>[^\n]*\n',lambda m:m[1]+m[3],out,flags=re.S)
    open(f,'w').write(''.join('\n' if x=='\\n' else x for x in out.split('\n')))
