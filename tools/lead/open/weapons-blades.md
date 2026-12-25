# claude/weapons-blades (W1): newest first

## SHIELDS AND ARMOUR (finished, pushed)
- shround, shriot, shtower, shenergy (13zx-weapons-b5-shields, looks in -l5, guard in d-guard); arplate, arcarbon, arpower (13zx-tools9b-suits, effects in 13zx-weapons-l6-suits).
- Not tried: the sounds by ear, the Red Monster with a shield, a real soldier's arrow (only `GRD.missile` by hand), the raised view of lots, two players online, the suits together with every weapon.
- The suits have one look each, like the older four.

# claude/weapons-blades (W1): THE START (a faster start of the online copy)

## FINISHED (pushed, last code commit 85e1f1c0)
- A pictures out of the start, D loading bar, B packs by need, C models that come when asked for (02-models.js), guard for placing things.
- After that (85e1f1c0, not reported to the lead in detail yet): cockpit, roadrunner, asteroid and item pictures come after the title (`PLAY_M`, `playWait` in 13j; Play waits, "Getting the rocket ready…");
  the line goes to what is needed first (loader.js: `back` 0 asked for, 1 soon, 2 the rest, two at a time); the menu music lets the models go first (12z3).
- Measured with tools/perf/wait.py, online copy, first visit: title at 5 Mbit/s 20.4 s (50.6 at the very start), at 20 Mbit/s 7.8 s, 9.95 MiB by the title.
  Big save at 5 Mbit/s: title 21.8 s, Play to planet 16.4 s. Second visit (local test server, --warm): title 3.0 s, 0.01 MiB fetched.
- Checked on that build: gate OK, check_slim same, artcheck 1095 files 0 different, late.py 0 left, cut.py, lint; line dead from the title (new player, Creative); Maze with its own packs failing for 45 s: the landing waits, then all is there.

## HALF DONE
1. A second visit. The browser kept everything on the local test server; whether claude.ai's answers let it keep the packs is not known. Missing: look at the cache headers there (or time a second visit online).
2. The title in 15 s at 5 Mbit/s (now about 20). By the title: code 5.9 MiB, packs 2, vendor .9, pictures .7, page .4. The code is the big part; it was agreed not to split it by world. Not tried: shorter names in the code (check_slim compares token by token, so it would need another check).

## NOT STARTED
- Looking at pictures of title, Play, New Home and every planet at landing, 3 s and 15 s after it, at 5 Mbit/s with the online copy. All slow runs so far had drawing switched off.
- Slow flights to Bolon, Lumbra, Inkwell, Mecharis, Sparta, Atlantis, the mine, Pip and New Home (only the Maze and the store were flown slowly, the store before 85e1f1c0).
- Letting him walk while far things still come, and fetching by distance from the rocket (now: all models his planet uses must be there before the landing ends).
- Something nice to look at on the loading screen.

## FAULTS YOU KNOW OF
- Paste/blueprints use the same guard as single things (05, `modelsHand`), but only single things were tried (jukebox, statue).
- Walls and floors of logs are not in `modelsFor`: that's why logs and logs_cartoon stay in 'start'. Don't move them without adding that.
- Pip's far farm fills in late in the sky (2 crop models a new player asks for after landing); the late copy had about 4% more triangles in one comparison.
- latemodels.py lists a few harmless differences: windmill (random blade angle), picture lengths off by one step, the fridge's far copy (added by its animation; read in the code, not tested).

## HOW TO CHECK
    python3 build.py && python3 build.py --artifact
    DEV=0 python3 tools/test_build.py dist-artifact TB; python3 tools/test_build.py dist-artifact TA
    DEV=0 LATE=1 python3 tools/test_build.py . TL; DEV=0 python3 tools/test_build.py . TE
    python3 tools/perf/wait.py TB --mbit 20,5,0 [--save dump.json] [--warm]
    python3 tools/perf/latehome.py TB out.jpg tiPlay|tiCre [dump.json]
    python3 tools/perf/lateflight.py TA maze,store 5 [cut]          # cut knows maze, store, nhome (OWN in the file)
    python3 tools/perf/latemodels.py TL TE; python3 tools/perf/late.py TE; python3 tools/perf/cut.py TB
