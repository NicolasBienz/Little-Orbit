# items-farm: where it stands (Dec 25)

## FINISHED
- The Completionist's game (bb6f9734, lint and gate OK): Diary sections People, Creatures, Tools, Collections; 49 new achievements; milestones with a title for the profile;
  trophy cabinet, orbit globe, planet mobile. Files 13zy-diary-all / -folk / -prizes / -things (headers = manual), css/z-diary.css, tools/diary (portraits).

## HALF DONE
- The 7 special zoo and park shifts on Bolon: built, but their money and timing numbers are guesses. Missing: a stand-in player running each one.
  Check: `WORLD=bolon python3 tools/worlds/pip/play.py WEBPORT minutes out.txt [setup.js]` (tools/worlds/bolon/person.js).

## NOT STARTED
- A long real play as a completionist. The pages were judged from an old save (7f7b8f6, 61 things) and a middle state made by setting its counters (149 things).
- The lines for CLAUDE.md (in my report to the lead).

## NOT TESTED
- The title as a friend sees it through the account (`ti` in the public profile, cleaned in profClean).
- Old saves other than 7f7b8f6 with the new achievements.
- The pictures of people on a real New Home while playing (DCF.at.nhome).

## FAULTS I KNOW OF
- None in the game that I have seen and left.
- `sh tools/saves/check.sh` with WORLDS="" tours every planet; a blank, WORLDS=" ", opens the save only.
- In the test browser never wait with a loop on performance.now(): the clock can stand still there and the page hangs. Count frames.
