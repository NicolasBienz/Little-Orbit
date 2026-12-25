cd /home/user/Little-Orbit; r="sh tools/items/r.sh"
$r file tools/items/lot.js >/dev/null; $r file tools/items/sun.js>/dev/null; $r file tools/items/buildcheck/scn.js; $r file tools/items/buildcheck/bm.js; mkdir -p /tmp/bm
$r eval "seasonDev('summer');weatherDev&&0;for(const w of['store','noir','magic','bolon','sparta','maze','atlantis','mining','pip'])profile.visited[w]=1;for(const k in state.items)delete state.items[k];BMS.house();state.credits=1e6;state.storage={};undoStack.length=redoStack.length=0;Object.keys(profile.skills).length+' '+beltRooms('house').map(R=>R.id+R.list.length).join(' ')"
$r hand '[["key","b"],["step",4]]'; $r eval "undoStack.length=0;state.credits=1e6;'building '+!fp"
