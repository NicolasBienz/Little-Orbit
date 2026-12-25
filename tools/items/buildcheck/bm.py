import json,sys,urllib.request,base64,os,time
P=int(os.environ.get('UP_PORT','8771'))
def req(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:%d/%s'%(P,p),data=b.encode()),timeout=280).read()
def ev(js):
    r=req('eval',js).decode()
    return r
def js(x):
    r=ev('JSON.stringify(%s)'%x)
    try:return json.loads(r)
    except Exception:return r
def hand(*L):return req('hand',json.dumps(L)).decode()
