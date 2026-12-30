# strip.sh out.jpg kind habit '{options}'   a film strip of one habit (HAB in sea.js)
cd "$(dirname "$0")/../.." || exit 1
sh tools/items/pic.sh "HAB('$2','$3',${4:-{\}})" "$1"
