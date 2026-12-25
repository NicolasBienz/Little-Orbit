# Inkwell, YOU: who you are there and what you live through

**Today**: 13 m radius, one office, one alley, Slim and a newsboy with seven lines between them. Nothing to do, nothing to earn, no reason to come back.

**The loop**: put on a hat (a role) → take a job → walk the town: look, ask, compare, choose your words → decide (accuse, print, play) → the town answers next morning (paper, letters, what people say to you) → money, a name, a better office.

**First five minutes**: Slim calls you over. He has a card with nothing on it: "Who d'you want to be?" You pick a hat. The first job is ten steps away and takes three minutes.

| Role | What your hands do | What you decide |
|---|---|---|
| Detective | magnifying glass: footprints, prints to match, torn letters to put together; tailing; a chase | whom you believe, what you pin to the board, whom you name and with what proof |
| Reporter | a real camera: your own picture is on tomorrow's front page | which quotes, which headline: true, kind or loud |
| Jazz musician | rhythm on stage, played on recorded instruments, band members join as layers | set list, risk (solos), whom you hire |
| Stage magician | misdirection: the house's eyes follow your right hand, the left does the work | three tricks a night, encore or not, how sharp-eyed a house |

The chase over the roofs (13s9f): for every hat from rank 2, once a game day, from Inspector Grubb or after a closed case. The taxi (13zy-inkwell-taxi): fifth hat, Cab driver; the game's own car and driving, six kinds of passenger (`KIND`), a meter. Test: playtaxi.js (`TGO`, `TBOT`, `TPIC`, `TIN`). Later: smooth-talking gangster.

**Cases that are always fair** (`INRC`, plain logic, no graphics; checked by a solver over thousands of seeds):
1. 4–5 suspects with checkable traits (sole, fingerprint, hand, what they carry) and a statement each (where, with whom).
2. The culprit alone fits all the scene's traces, has the motive, and has a story that something contradicts.
3. No single clue is enough; every innocent is cleared by at least one clue you can get.
4. One innocent lies too, for a harmless reason you can find out; one trace is a false trail, and something tells you so.
5. You can always finish: right and proven, right but thin (a smaller fee), wrong (the town remembers, the real one sends you a card).

**Five kinds of cases** (13s9g, 13s9j; the engine is the same, `C.kind` changes what happened, one trace and what your hands do): theft · `pen` letters nobody signed, compared by handwriting · `coat` a ransom: leave the bag, hide, read the build of whoever fetches it (from rank 2) · `pet` an animal led away: prints through the streets, a stray's turn off halfway. The town remembers: whoever was in an old case says something about it once, and about a change of hat. Tests: solve.mjs, `PLAYCS(5,3,'pet')`, clock.js (`CLOCK()` minutes and pay by rank).

**Stake-out** (13s9j, header = manual): a kind of case from rank 3 ('watch'): somebody comes back at night and tries the door; you watch through the blinds and click on them at the handle. Test: `SKO.test=true; SKO.step(dt)`.

**No two evenings alike** (13s9i, header = manual): the third job done in one hat, and every second one after it (never two within six minutes), brings something small: somebody wants a word, a rumour that's true (a thing lies there), or the weather turns and the next job pays 20% more. Test: `INREV.dev('word'|'rumour'|'sky')`.

**Talk**: trust and fear a person, memory of what you said, promised, did. Ask, press, bluff, charm, show a clue, gift. What you can choose depends on role, name and what you know.

**A name in this town**: streets, police, papers, underworld: -100..100; doors, prices, tips and words change with it. 10 ranks, contracts of the role you wear.

**Your life**: the office gets better, bed and wash and coffee there, letters under the door every morning, friends and invitations.

**The big story** (8 cases by hand, over all roles): things circled in red are gone the next morning. Red is the only colour here, and it's a correcting pencil. Somebody is saving ink. Who draws Inkwell, and what goes on the empty page at the edge? You choose.

**Order**: 1 cast, talk, memory, names, portraits · 2 case engine + solver · 3 searching, comparing, board, accusing · 4 reporter · 5 musician · 6 life, letters, career · 7 the story · 8 more roles.
**With TOWN**: `INK_AT`, `INK_WHO`; stand-ins until the streets are there.
