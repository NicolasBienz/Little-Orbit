"""The test browser of tools/items/serve.py with TWO pages in one browser and a line between them (wire.js in place of the real one): tools/party/serve.py with another stand-in. A path that starts with /b goes to the second page: /b/open opens it (another player with saves of
his own), /b/eval, /b/do, /b/hand, /b/shot, /b/again, /b/errs, /b/close. A third, fourth ... player the same way: /c/open, /d/open (about 2 GB each).   Start: python3 -u tools/friends/serve.py WEB PORT      LOCAL=1 in front: the real line, over meeting points in this computer (tools/friends/line/README.md)"""
import os,tempfile
D0=os.path.dirname(os.path.abspath(__file__));__file__=os.path.join(D0,'..','party','serve.py');_s=open(__file__).read();_a="FAKE=os.path.join(D,'fake.js')";assert _s.count(_a)==1
_w=os.path.join(D0,'wire.js')
if os.environ.get('LOCAL'):
    _t=open(_w).read();_f=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False);_f.write('window.LINE_LOCAL=1;\n'+_t);_f.close();_w=_f.name
# the line's sockets stand in a sandboxed frame: the lines that fill localStorage before the page starts mean the page, not the frame
_b="exec(compile(s,'serve.py','exec'))";_c='\\nlocalStorage.setItem(';assert _s.count(_b)==1 and _s.count(_c)==1
for _x,_y in[("PB=None;EB=[]","PB=None;EB=[];PBS={};EBS={}"),("if not self.path.startswith('/b/'):return","_k=self.path[1:2];\n        if not(self.path[2:3]=='/'and _k in'bcdefgh'):return"),
    ("self.path=self.path[2:];a,e=PG,ERR","global EB;PB=PBS.get(_k);EB=EBS.setdefault(_k,[]);self.path=self.path[2:];a,e=PG,ERR"),("lambda x:EB","lambda x,EB=EB:EB"),("lambda m:m","lambda m,EB=EB:m"),("window.__u='B'","window.__u='\"+_k.upper()+\"'"),("finally:PG,ERR=a,e","finally:PG,ERR=a,e;PBS[_k]=PB")]:
    assert _s.count(_x)==1,_x;_s=_s.replace(_x,_y)
exec(compile(_s.replace(_a,'FAKE=_w').replace(_b,"s=s.replace('add_init_script(\"localStorage','add_init_script(\"if(self===top)localStorage');"+_b).replace(_c,'\\nif(self===top)localStorage.setItem('),__file__,'exec'))
