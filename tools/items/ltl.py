#!/usr/bin/env python3
"""ltl.py out.jpg 'js that gives a data URL' : saves the picture (UP_PORT: the test browser, see README.md)"""
import base64,os,sys,urllib.request
b=urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%os.environ.get('UP_PORT','8771'),data=sys.argv[2].encode()),timeout=280).read().decode()
k=b.find('base64,')
if k<0:print(b[:600]);sys.exit(1)
d=b[k+7:].split('"')[0].strip()
open(sys.argv[1],'wb').write(base64.b64decode(d+'='*(-len(d)%4)));print(sys.argv[1],len(d)*3//4)
