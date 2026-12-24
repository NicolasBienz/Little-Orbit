#!/usr/bin/env python3
"""After `git merge` stopped with conflicts: merges the long lines several people hooked into, word by word (git only compares whole lines).
   python3 tools/lead/hookmerge.py            every conflicted file under src/ and tools/; game.js and index.html are generated: ours is taken, build.py writes them anew
Two additions at the same place are both kept (ours first) and shown: read those lines. A place both sides changed differently stays a conflict and is shown as well."""
import subprocess,re,tempfile,os,sys
G=lambda*a:subprocess.run(['git',*a],capture_output=True)
root=G('rev-parse','--show-toplevel').stdout.decode().strip();os.chdir(root)
files=G('diff','--name-only','--diff-filter=U').stdout.decode().split()
tok=lambda s:re.findall(r'[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|\n|[ \t]+|.',s)
def three(o,b,t,*opt):
    d=tempfile.mkdtemp();P=[]
    for n,s in(('o',o),('b',b),('t',t)):
        p=os.path.join(d,n);open(p,'w',encoding='utf-8',newline='').write(s);P.append(p)
    r=subprocess.run(['git','merge-file','-p',*opt,*P],capture_output=True);return r.returncode,r.stdout.decode('utf-8')
esc=lambda x:x.replace('\\','\\\\').replace('\n','\\n');une=lambda x:re.sub(r'\\(.)',lambda m:'\n' if m[1]=='n' else m[1],x)
def fine(o,b,t):
    J=lambda s:''.join(esc(x)+'\n' for x in tok(s))
    n,r=three(J(o),J(b),J(t),'--diff3','--marker-size=9')
    out=[];both=[];hard=0;L=r.split('\n');L.pop();i=0;K=lambda q:''.join(une(x) for x in q)
    while i<len(L):
        if L[i].startswith('<<<<<<<<<'):
            A=[];B=[];T=[];i+=1
            while not L[i].startswith('|||||||||'):A.append(L[i]);i+=1
            i+=1
            while L[i]!='=========':B.append(L[i]);i+=1
            i+=1
            while not L[i].startswith('>>>>>>>>>'):T.append(L[i]);i+=1
            i+=1;a,b2,c=K(A),K(B),K(T);before=K(out[-14:])
            if b2=='' or a.startswith(b2) and c.startswith(b2):
                # both added here: keep both; what they share at the start or end once
                x,y=a[len(b2):],c[len(b2):];both.append((before,x,y));out.append(esc(b2+x+(y if y!=x else '')))
            elif a.endswith(b2) and c.endswith(b2):x,y=a[:len(a)-len(b2)],c[:len(c)-len(b2)];both.append((before,x,y));out.append(esc(x+(y if y!=x else '')+b2))
            else:hard+=1;return None,[(before,'OURS '+a,'BASE '+b2,'THEIRS '+c)],hard
            continue
        out.append(L[i]);i+=1
    return K(out),both,hard
left=0
for f in files:
    if f in('game.js','index.html'):
        G('checkout','--ours','--',f);G('add',f);continue
    S=[G('show',f':{k}:{f}').stdout.decode('utf-8') for k in(2,1,3)]
    n,r=three(S[0],S[1],S[2],'--diff3','--marker-size=9');L=r.split('\n');out=[];i=0;bad=0
    while i<len(L):
        if L[i].startswith('<<<<<<<<<'):
            A=[];B=[];T=[];i+=1
            while not L[i].startswith('|||||||||'):A.append(L[i]);i+=1
            i+=1
            while L[i]!='=========':B.append(L[i]);i+=1
            i+=1
            while not L[i].startswith('>>>>>>>>>'):T.append(L[i]);i+=1
            i+=1;m,both,hard=fine('\n'.join(A),'\n'.join(B),'\n'.join(T))
            if m is None:
                bad+=1;print(f'{f}: STILL A CONFLICT  ...'+' | '.join(x[-160:] if k==0 else x[:500] for k,x in enumerate(both[0])));out+=['<<<<<<< ours',*A,'||||||| base',*B,'=======',*T,'>>>>>>> theirs']
            else:
                out+=m.split('\n')
                for q in both:print(f'{f}: both added after …{q[0][-70:]!r}\n     ours:   {q[1][:260]}\n     theirs: {q[2][:260]}')
            continue
        out.append(L[i]);i+=1
    open(f,'w',encoding='utf-8',newline='').write('\n'.join(out))
    if bad:left+=bad
    else:G('add',f);print(f'{f}: merged')
print('conflicts left:',left)
