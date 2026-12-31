"""The test browser of tools/items/serve.py with TWO pages in one browser and a line between them (wire.js in place of the real one): tools/party/serve.py with another stand-in. A path that starts with /b goes to the second page: /b/open opens it (another player with saves of
his own), /b/eval, /b/do, /b/hand, /b/shot, /b/again, /b/errs, /b/close.   Start: python3 -u tools/friends/serve.py WEB PORT      LOCAL=1 in front: the real line, over meeting points in this computer (tools/friends/line/README.md)"""
import os,tempfile
D0=os.path.dirname(os.path.abspath(__file__));__file__=os.path.join(D0,'..','party','serve.py');_s=open(__file__).read();_a="FAKE=os.path.join(D,'fake.js')";assert _s.count(_a)==1
_w=os.path.join(D0,'wire.js')
if os.environ.get('LOCAL'):
    _t=open(_w).read();_f=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False);_f.write('window.LINE_LOCAL=1;\n'+_t);_f.close();_w=_f.name
# the line's sockets stand in a sandboxed frame: the lines that fill localStorage before the page starts mean the page, not the frame
_b="exec(compile(s,'serve.py','exec'))";_c='\\nlocalStorage.setItem(';assert _s.count(_b)==1 and _s.count(_c)==1
exec(compile(_s.replace(_a,'FAKE=_w').replace(_b,"s=s.replace('add_init_script(\"localStorage','add_init_script(\"if(self===top)localStorage');"+_b).replace(_c,'\\nif(self===top)localStorage.setItem('),__file__,'exec'))
