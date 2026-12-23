#!/usr/bin/env python3
# hot.py src/js/13zx-sparta.js name [name ...]     put new versions of these top-level functions into the running test browser without loading the page again (functions, and a var with a line of its own; wrappers need up.sh reload)
import sys,re,os,urllib.request
src=open(sys.argv[1]).read().split('\n');want=set(sys.argv[2:]);out=[];cur=None
top=re.compile(r'^(function|var|const|let|class|\{|/\*|async)')
for l in src:
    if top.match(l):
        m=re.match(r'^(?:function\*?\s*|var\s+)([\w$]+)',l);cur=m.group(1) if m else None
        if cur in want:out.append(re.sub(r'^function(\*?)\s*([\w$]+)',r';\2=function\1 \2',re.sub(r'^var\s+',';',l),count=1));want_hit=cur;continue
    elif cur in want:out.append(l)
js='\n'.join(f'try{{{n};}}catch(e){{globalThis.{n}=null;}}' for n in want)+'\n'+'\n'.join(out)+"\n;'hot '+"+str(len(out))
r=urllib.request.urlopen(urllib.request.Request('http://localhost:'+os.environ.get('UP_PORT','8771')+'/eval',data=js.encode()),timeout=200);print(r.read().decode()[:400])
