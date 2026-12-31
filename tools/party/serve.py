"""The test browser of tools/items/serve.py with TWO pages in one browser, for a host and a guest: everything as there; a path that starts with /b goes to the second page (/b/eval, /b/shot, /b/hand, /b/again, /b/errs).
/b/open opens it (another player: ?u=B, with saves of his own). Both have the stand-in for the online side, tools/party/fake.js. Start: python3 -u tools/party/serve.py WEB PORT"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));s=open(os.path.join(D,'..','items','serve.py')).read()
def sub(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
sub("PG=B.new_page(viewport={'width':w,'height':h})","PG=B.new_context(viewport={'width':w,'height':h}).new_page()")
sub("    return load()\n","    PG.add_init_script(open(FAKE).read())\n    return load()\n")
sub("HTTPServer(('127.0.0.1',PORT),H).serve_forever()","")
FAKE=os.path.join(D,'fake.js');exec(compile(s,'serve.py','exec'))
PB=None;EB=[]
class H2(H):
    def do_POST(self):
        global PG,ERR,PB
        if not self.path.startswith('/b/'):return H.do_POST(self)
        self.path=self.path[2:];a,e=PG,ERR
        try:
            if self.path=='/open':
                if PB:PB.close()
                PB=a.context.new_page();PB.set_viewport_size({'width':720,'height':405});EB.clear()
                PB.on('pageerror',lambda x:EB.append('PAGE '+str(x)[:400]));PB.on('console',lambda m:m.type=='error' and 'icon ' not in m.text[:6] and EB.append(m.text[:600]))
                PB.add_init_script("(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400);window.cancelAnimationFrame=clearTimeout;let L=null;const ev=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);Object.defineProperty(Document.prototype,'pointerLockElement',{get:()=>L,configurable:true});Element.prototype.requestPointerLock=function(){L=this;ev();return Promise.resolve();};Document.prototype.exitPointerLock=function(){if(L){L=null;ev();}};})()")
                PG,ERR=PB,EB;PB.add_init_script("window.__u='B';"+open(FAKE).read()+"\nlocalStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));")
                r=load()
                b=str(r).encode();self.send_response(200);self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
            if self.path=='/close':
                PB=PB and PB.close();self.send_response(200);self.send_header('Content-Length','2');self.end_headers();self.wfile.write(b'ok');return
            PG,ERR=PB,EB;H.do_POST(self)
        finally:PG,ERR=a,e
HTTPServer(('127.0.0.1',PORT),H2).serve_forever()
