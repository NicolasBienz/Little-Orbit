#!/bin/sh
# names used but never defined: sh lint.sh game.js
cd /tmp/op && cp "$1" "lint$$.mjs" && NE=$(npm root -g)/eslint
timeout 110 node --max-old-space-size=4000 $NE/bin/eslint.js -c eslint.config.mjs --no-inline-config -f json "lint$$.mjs" > "lint$$.json"
python3 - "lint$$" <<'PY'
import json,re,sys,collections
n=sys.argv[1]; src=open(f'/tmp/op/{n}.mjs').read(); d=json.load(open(f'/tmp/op/{n}.json')); c=collections.Counter(); at={}
for m in d[0]['messages']:
    if m.get('fatal'): print('FATAL',m['message'],m['line'])
    if m.get('ruleId')=='no-undef':
        k=m['message'].split("'")[1]; c[k]+=1; at.setdefault(k,m['line'])
G=set(re.findall(r'(?:globalThis|window)\.([A-Za-z_$][\w$]*)\s*=(?!=)',src))
print('really undefined:',[(k,v,at[k]) for k,v in c.items() if k not in G])
PY
rm -f "lint$$.mjs" "lint$$.json"
