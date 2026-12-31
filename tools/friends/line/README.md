# Testing the direct line (LINE, `src/js/13zy-co-0line.js`)

LINE knows nothing of the game, so it is tested in empty pages. The public meeting points can't be reached from the workspace: the real server programs of all three kinds run here instead.

Once, in a new empty folder **outside the repo** (that's strangers' code: nothing of it is ever committed):

    mkdir -p DIR && cd DIR && echo '{"private":true}' > package.json
    npm install --ignore-scripts --no-audit --no-fund peer@1.0.2 bittorrent-tracker@11.2.3 aedes@1.2.0 ws@8.23.1

Then (all print a line per check and end with `DONE: n ok, m failed`; ports 8801 to 8807):

    node tools/friends/line/test.js DIR [case ...]              pages of one browser, about 9 minutes in all, a case 5 to 90 s
    node tools/friends/line/test.js DIR long                    ten minutes with seven guests (MIN=3 shorter): memory, load, nothing lost
    xvfb-run -a node tools/friends/line/electron.js DIR desktop/node_modules/.bin/electron [case ...]     two Electrons, windows as in desktop/main.js. `covered`: both windows hidden for 8 minutes
    IP=.../ip IPLIB=.../lib node tools/friends/line/homes.js DIR [case ...]      as root: two homes behind routers, with delay, slow upload, loss (homes.py, network namespaces). IP = iproute2's `ip` if it isn't installed: apt-get download iproute2 libbpf1 libelf1t64 libmnl0 libcap2 libtirpc3t64, then dpkg -x each into a folder

| script | cases |
|---|---|
| `test.js` | `each` kind of meeting point alone · `all3` with version and being sent home · `dead2` two of three dead or silent · `dead` all, and back again · `wrong` code · `closed` by button, window, reload · `crash` of host and guest · `restart` of the host with the same code, of the meeting point · `full` 7 guests and the 8th · `cut` the line breaks, 4 MB on the way · `gone` no way back · `first` the first "in" lost · `knocks` a thousand of them, lines without a word · `hostile` rubbish, floods, zip bomb over the line · `letters` old and forged ones at the meeting point |
| `electron.js` | `in` `hidden` `busy` (the page stands still 20 s) `frozen` (the whole program) `close` `kill` `covered` |
| `homes.js` | `ordinary` routers · `symmetric` = no way through · `same` home · `slow` upload with 5 MB on the way · `seven` guests at once · `cable` out, and another address |

What none of this shows: whether the public meeting points let us in (after opening a planet, `LINE.tell()` in the console lists which are up), real routers, Windows' firewall (in the same home the two computers find each other by mDNS, UDP 5353), IPv6 (this kernel has none).
