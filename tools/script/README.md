# The script of the game (`script/`)

`script/` holds every line that anybody says or that stands somewhere to read, for the user: he reads it on GitHub, judges it and rewrites lines there. Nothing in the game loads it.

    node tools/script/check.mjs      # is the folder still right? ends with "ok" (about 10 seconds)
    node tools/script/index.mjs      # writes the index, the folders' lists and the links on every page again

Both need eslint (`npm i -g eslint`), like the lint: its parser reads `src/js` and `src/loader.js`; the words of `src/page.html` and `desktop/splash.html` are read as well.

## After a change in the game

`check.mjs` tells three things; `check.mjs --missing 13t2`, `--old` or `--links` tells only one of them, for one file:

- **`missing: 13t2-pip-jobs.js:134.1 …`** A new text of the game stands on no page. Write it on the page where the player meets it. If it is no script (the name of a thing, a button, a stat, code), add it to `not-script.json`: to `rules` if there will be more of its kind (`file`, `ctx` = what the string is handed to, `text`: regular expressions; `why` says what they are), else to `lines` under its reason. A rule that is no longer used is reported too.
- **Words in a picture or a model** (a painting, a wall, the telephone) are seen by no program. Whoever adds such a picture writes them into `not-script.json` under `painted` (file: words) and on `script/14-everywhere/07-signs.md`.
- **`not in the game any more: script/03-pips-planet/02-small-talk.md:14 …`** The line was changed or taken out in `src/js` (put the new words on the page), or somebody has changed it on the page (next part).
- **`link goes nowhere`, `no such place`, `the index is old`**: `index.mjs`, then look again.

Then `index.mjs`, and commit `script/`.

## The user has rewritten lines on the pages

`git log -p script/` shows what stood there before and what stands there now. Find the old words with `node tools/script/find.mjs "" "some of the old words"` or grep (in the source `'` may be `\'` or `’`, and what stands in [square brackets] on the page is a variable), change them in `src/js`, build, and run `check.mjs`: it must say "ok" again.

## How a page is written

- `# Title` on the first line; `index.mjs` writes the line of links below it and at the bottom. File names: `NN-name.md`, no umlauts or spaces; the number is the place in the folder. A new folder or character goes into `index-data.mjs`.
- *Italics* are ours: when it happens, what somebody does. Everything else outside headings and links is a quote and must stand in `src/js` word for word, with its mistakes.
- `**PIP:** line`. YOU = what the player can answer (what comes back stands below it, two spaces to the right), SCREEN = a message, SIGN, LETTER, TITLE.
- `[words in brackets]` = what changes (a name, a number). Never one bracket inside another.
- ` / ` between lines of which one is said, ` · ` between the pieces of one message (as in the game).
- In a table every cell is a quote, except the head and what is in italics.
- No names of files, no code, nothing technical. Not on the pages on purpose: how the achievement "Secret" is earned.

`find.mjs` collects the strings, `check.mjs` compares, `index.mjs` + `index-data.mjs` make the index, `not-script.json` says what is left out and why.
