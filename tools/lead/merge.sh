#!/bin/sh
# merges every agent's branch that has something new into the lead branch, up to its newest finished commit (subjects that start with "WIP" at a branch's tip are left out);
# stops at a conflict hookmerge.py can't solve. Lint, build and check are separate steps: tools/lead/after.sh
cd "$(dirname "$0")/../.." || exit 1
git checkout -q -- game.js index.html 2>/dev/null; git fetch -q origin
for b in ${*:-items-decor items-nature weapons-blades items-magic items-bath world-atlantis items-city world-inkwell-cases world-mining-deep items-creatures world-maze items-sparta-maze world-mining-camp items-business items-machines items-roofs items-tools items-farm world-mecharis items-seats items-stairs items-kitchen2}; do
  c=$(git log --first-parent -60 --format='%h %s' origin/claude/$b 2>/dev/null | awk '{w=tolower($2);if(w~/^wip/){f="";next}if(w=="merge"){if(!f)f=$1;next}print (f?f:$1);exit}'); [ -z "$c" ] && continue # a merge on top of unfinished work is left out too
  t=$(git rev-list --count $c..origin/claude/$b); n=$(git rev-list --count HEAD..$c); [ "$t" -gt 0 ] && echo "   ($b: $t unfinished commit(s) left out)"; [ "$n" = 0 ] && continue
  echo "== $b $(git log -1 --format='%h %ar %s' $c | cut -c1-150)"; git merge --no-edit -m "Merge claude/$b ($c)" $c 2>&1 | grep -E "CONFLICT|Already|files changed|error"
  if [ -n "$(git diff --name-only --diff-filter=U)" ]; then python3 tools/lead/hookmerge.py | cut -c1-560; [ -n "$(git diff --name-only --diff-filter=U)" ] && { echo "CONFLICT LEFT"; exit 1; }; git commit -q --no-edit; fi
done
git log --oneline -1 | cat
