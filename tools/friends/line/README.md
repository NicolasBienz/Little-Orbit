# Testing the direct line (LINE, `src/js/13zy-co-0line.js`)

LINE knows nothing of the game, so it is tested in empty pages. The public meeting points can't be reached from the workspace: the real server programs of all three kinds run here instead.

Once, in a new empty folder **outside the repo** (that's strangers' code: nothing of it is ever committed):

    mkdir -p DIR && cd DIR && echo '{"private":true}' > package.json
    npm install --ignore-scripts --no-audit --no-fund peer@1.0.2 bittorrent-tracker@11.2.3 aedes@1.2.0 ws@8.23.1

Then (all print a line per check and end with `DONE: n ok, m failed`; ports 8801 to 8806):

    node tools/friends/line/test.js DIR [case ...]              pages of one browser, about 12 minutes in all, a case 5 to 90 s
    node tools/friends/line/test.js DIR long                    ten minutes with seven guests (MIN=3 shorter): memory, load, nothing lost
    xvfb-run -a node tools/friends/line/electron.js DIR desktop/node_modules/.bin/electron [case ...]     two Electrons, windows as in desktop/main.js. `covered`: both windows hidden for 8 minutes
    IP=.../ip IPLIB=.../lib node tools/friends/line/homes.js DIR [case ...]      as root: two homes behind routers, with delay, slow upload, loss (homes.py, network namespaces). IP = iproute2's `ip` if it isn't installed: apt-get download iproute2 libbpf1 libelf1t64 libmnl0 libcap2 libtirpc3t64, then dpkg -x each into a folder

| script | cases |
|---|---|
| `test.js` | `each` kind of meeting point alone · `all3` with version and being sent home · `dead2` two of three dead or silent · `dead` all, and back again · `wrong` code · `closed` by button, window, reload · `crash` of host and guest · `restart` of the host with the same code, of the meeting point · `full` 7 guests and the 8th · `cut` the line breaks, 4 MB on the way · `often` twenty times in a row · `hogged` pages that are too busy to do anything · `gone` no way back · `first` the first "in" lost · `knocks` a thousand of them, lines without a word · `hostile` rubbish, floods, zip bomb over the line · `letters` old and forged ones at the meeting point |
| `electron.js` | `in` `hidden` `busy` (the page stands still 20 s) `frozen` (the whole program) `close` `kill` `covered` |
| `homes.js` | `ordinary` routers · `symmetric` = no way through · `same` home · `walled` the same with a firewall like Windows' on both computers · `slow` upload with 5 MB on the way · `seven` guests at once · `cable` out, and another address |

**Two real games over the real line** (everything else is tested with `wire.js` in its place), from a test copy (`tools/test_build.py`) that is served on WEB:

    for k in "peerjs 8802" "tracker 8803" "mqtt 8804" "stun 8807"; do node tools/friends/line/servers.js DIR $k & done
    LOCAL=1 python3 -u tools/friends/serve.py WEB PORT

Then as with `wire.js`: `CO.open()` in the first page, `CO.visit(code)` in the second (after its opening film), `LINE.tell()` in both. `LINE.test.cut(CO.L)` breaks the guest's line.

What none of this shows: whether the public meeting points let us in (after opening a planet, `LINE.tell()` in the console lists which are up), real routers, the real Windows firewall (does it ask? see 6. in the header of the source file), IPv6 (this kernel has none).
