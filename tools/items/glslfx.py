#!/usr/bin/env python3
"""glslfx.py game.js src/js/12s-little.js NAME... > fx.js : window.FXN = what changed in those shader strings (const NAME=`...`) between the build the test browser has loaded and the
source: LTL([{fn:T=>LTLFX(T,FXN)}]) shows the new ones without a build (little.js)"""
import json,re,sys
old,new=open(sys.argv[1]).read(),open(sys.argv[2]).read();L=[]
for n in sys.argv[3:]:
    a,b=[re.search('const '+n+'=`(.*?)`;',t,re.S).group(1) for t in (old,new)]
    if a!=b:L.append([a,b])
print('window.FXN=%s;FXN.length'%json.dumps(L))
