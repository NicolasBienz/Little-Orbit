"""The test browser of tools/items/serve.py with TWO pages in one browser and a line between them (wire.js in place of the real one): tools/party/serve.py with another stand-in. A path that starts with /b goes to the second page: /b/open opens it (another player with saves of
his own), /b/eval, /b/do, /b/hand, /b/shot, /b/again, /b/errs, /b/close.   Start: python3 -u tools/friends/serve.py WEB PORT"""
import os
D0=os.path.dirname(os.path.abspath(__file__));__file__=os.path.join(D0,'..','party','serve.py');_s=open(__file__).read();_a="FAKE=os.path.join(D,'fake.js')";assert _s.count(_a)==1
exec(compile(_s.replace(_a,"FAKE=os.path.join(D0,'wire.js')"),__file__,'exec'))
