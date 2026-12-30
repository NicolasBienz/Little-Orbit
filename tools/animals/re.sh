# build, load the new game in the test browser, go to Atlantis with the sea tools:  sh tools/animals/re.sh
cd "$(dirname "$0")/../.." || exit 1
sh tools/items/up.sh reload | tail -2 && sh tools/worlds/atlantis/in.sh | tail -4 && sh tools/items/r.sh file tools/animals/sea.js
