#!/usr/bin/env python3
# oldlot.py SAVE.json WITHPLOT.json OUT.json [LOT]   makes a save in which the player bought a city lot where the Builder's district stands today (lots plot3 5 12 13 15 20):
# SAVE without one (a5f76af), WITHPLOT = a save whose plot has a house (eb68248), its house moves to LOT. Then WORLDS=store check.sh OUT.json, and look: SVPIC('plot3','top')
import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]));new=sys.argv[4] if len(sys.argv)>4 else 'plot3'
k=[x for x in a if x.endswith('store-v1')][0];st=json.loads(a[k]);src=json.loads(b[k])
o=[i for i,l in src['lots'].items() if l.get('owner')][0]
for l in st['lots'].values():l.pop('owner',None)
st['lots'][new]['owner']='you'
for t in('walls','floors','items','doors','windows'):
    for q,v in src[t].items():
        if not(v.get('lot')==o or q.startswith(o+'|')):continue
        v=json.loads(json.dumps(v))
        if v.get('lot'):v['lot']=new
        st[t][q.replace(o+'|',new+'|')]=v
st['items']={q:v for q,v in st['items'].items() if v.get('sale')!=new}
a[k]=json.dumps(st);json.dump(a,open(sys.argv[3],'w'));print(new,sum(v.get('lot')==new for v in st['walls'].values()),'walls')
