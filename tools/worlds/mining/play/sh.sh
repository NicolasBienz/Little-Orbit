S=${S:-/tmp/mplay}; curl -s -X POST localhost:8771/shot -o $S/${1:-p}.jpg
