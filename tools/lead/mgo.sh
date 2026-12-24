#!/bin/sh
# mgo.sh branch... : merges those branches into the tree it's run in; stops at a conflict in src
for b in "$@"; do git merge --no-edit -q origin/claude/items-$b > /tmp/op/mg-$b.log 2>&1 && echo "$b ok" && continue
 U=$(git diff --name-only --diff-filter=U | grep -v "^game.js$\|^index.html$"); if [ -z "$U" ]; then python3 build.py | tail -1; git add -A; git commit -qm "try: $b"; echo "$b: only generated files, rebuilt"; else echo "$b CONFLICT $U"; for f in $U; do grep -n "^<<<<<<<\|^=======\|^>>>>>>>" $f; done; break; fi; done
