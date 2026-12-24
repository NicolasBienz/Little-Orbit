# build, load, go to Atlantis
sh tools/items/up.sh reload 2>&1 | grep -v "test build" | tail -3; sh tools/worlds/atlantis/in.sh
