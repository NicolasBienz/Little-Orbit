#!/bin/sh
# names declared twice at the top of the game's one shared scope (the later file wins without a word): sh dup.sh game.js
# needs eslint (npm i -g eslint). Run it after merging branches: each branch alone can be fine.
D=$(mktemp -d); cp "$1" "$D/d.mjs"; echo "export default [{files:['**/*.mjs'],languageOptions:{ecmaVersion:'latest',sourceType:'module'},rules:{'no-redeclare':['error',{builtinGlobals:false}]}}];" > "$D/c.mjs"
cd "$D" && node --max-old-space-size=4000 "$(npm root -g)/eslint/bin/eslint.js" -c c.mjs --no-inline-config -f json d.mjs | python3 -c "
import json,sys
L=[(m['line'],m['message']) for m in json.load(sys.stdin)[0]['messages']]
print('declared twice:',L or 'nothing')"
rm -rf "$D"
