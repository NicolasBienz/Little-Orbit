#!/bin/sh
# names used but never defined, and names declared twice: sh tools/lead/lint.sh [game.js]      (fetches eslint by itself where it isn't there; it works in a folder of its own)
H=$(cd "$(dirname "$0")" && pwd);F=$(realpath "${1:-$H/../../game.js}");W=${LINT_DIR:-/tmp/orbit-lint};mkdir -p "$W" && cd "$W" || exit 1
NE=;for d in "$(npm root -g 2>/dev/null)" /opt/node-tools/node_modules "$W/node_modules"; do [ -f "$d/eslint/bin/eslint.js" ] && NE=$d/eslint && break; done
[ -n "$NE" ] || { npm i --prefix "$W" --no-audit --no-fund eslint@9 >/dev/null 2>&1; NE=$W/node_modules/eslint; }
N=lint$$;cp "$F" "$N.mjs";cp "$H/eslint.config.mjs" .
timeout 170 node --max-old-space-size=4000 "$NE/bin/eslint.js" -c eslint.config.mjs --no-inline-config -f json "$N.mjs" > "$N.json"
python3 - "$N" <<'PY'
import json,re,sys,collections
n=sys.argv[1]; src=open(f'{n}.mjs').read(); d=json.load(open(f'{n}.json')); c=collections.Counter(); at={}; tw=[]
for m in d[0]['messages']:
    if m.get('fatal'): print('FATAL',m['message'],m['line'])
    if m.get('ruleId')=='no-redeclare': tw.append((m['message'].split("'")[1],m['line']))
    if m.get('ruleId')=='no-undef':
        k=m['message'].split("'")[1]; c[k]+=1; at.setdefault(k,m['line'])
G=set(re.findall(r'(?:globalThis|window)\.([A-Za-z_$][\w$]*)\s*=(?!=)',src))
print('really undefined:',[(k,v,at[k]) for k,v in c.items() if k not in G],'(ASSET, claude, wmThumb are fine)')
print('declared twice (the second one silently replaces the first):',tw)
PY
rm -f "$N.mjs" "$N.json"
