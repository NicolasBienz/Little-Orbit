import json,urllib.request,sys
W=["js","WW()"]
st=[["click",640,360],W,["key","1"],W,W,["down"],W,W,["up"],W,["key","r"],W,W,W,W,W,W,W,["down","right"],W,["up","right"],W,["key","2"],W,W,["down"],["js","STEP(2,.03)"],["up"],W,["down"],["js","STEP(2,.03)"],["up"],W,W,W,W,W,W,["down"],["js","STEP(2,.03)"],["up"],W,["key","r"],W]
st=[s if s!=W else ["js","WW()"] for s in st]
for s in st:
    r=urllib.request.urlopen(urllib.request.Request('http://localhost:8771/do',json.dumps([s]).encode()),timeout=120).read().decode()
    print(s[0],s[1:] if s[0]!='js' else '',r[:140])
