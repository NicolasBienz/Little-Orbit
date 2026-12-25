"""The Red Monster fought with real mouse and keys, the player's own input path: hand.py PORT seconds ['{"see":.85}']   (after start and boss.js; hand.js says what decides). Prints what happened: each hit, each eye, how it ended."""
import sys,json,time,http.client
P,SECS=int(sys.argv[1]),float(sys.argv[2]);O=json.loads(sys.argv[3]) if len(sys.argv)>3 else {};O['secs']=SECS
C=http.client.HTTPConnection('localhost',P,timeout=110)
def post(p,b):
    C.request('POST',p,b.encode());return C.getresponse().read().decode()
import os;print(post('/eval',open(os.path.dirname(os.path.abspath(__file__))+'/hand.js').read()))
# the frames are run by HT alone; the mouse is brought back to the middle where the page doesn't see it
print(post('/eval',"window.RSTEP=window.RSTEP||STEP;window.STEP=()=>0;window.HRR=window.HRR||renderer.render;renderer.render=()=>{};if(!window.HMV){window.HMV=1;addEventListener('mousemove',e=>{if(window.HBACK){e.stopImmediatePropagation();}},true);}HAND(%s)"%json.dumps(O)))
x,y=320,180;L=[['js','window.HBACK=1'],['move',x,y],['js','window.HBACK=0']];t0=time.time();W=float(O.get('wall',105))
try:
    while time.time()-t0<W:
        full=post('/do',json.dumps(L+[['js','HT()']]));r=full.split('\n')[-1]
        try:q=json.loads(r)
        except Exception:print('?',full[:700]);break
        if 'end' in q:print(json.dumps(q,indent=0)[:30000]);break
        L=[]
        if q['dx'] or q['dy']:
            if not(20<x+q['dx']<620 and 20<y+q['dy']<340):L+=[['js','window.HBACK=1'],['move',320,180],['js','window.HBACK=0']];x,y=320,180
            x+=q['dx'];y+=q['dy'];L.append(['move',max(1,min(638,x)),max(1,min(358,y))])
        for e in q['ev']:L.append(e)
    else:print('wall time',post('/eval','JSON.stringify({t:HW.t,log:HW.log})')[:30000])
finally:
    post('/do',json.dumps([['up'],['let','KeyW'],['let','ShiftLeft'],['let','Space']]));post('/eval','window.STEP=RSTEP;renderer.render=HRR;1')
