# Inkwell, the noir town (13s to 13s9)

Who it's for: the Roleplayer. You're somebody here: detective, reporter, piano player. Two halves: the TOWN (13s to 13s4) and ROLES AND CASES (13s5 to 13s9, its own plan).

**The ball.** 64 m, was 13. Fountain Square on top, Blot Street south, Tramline Avenue round it (r 45, the tram), Margin Row outside that (r 61), an elevated railway round everything (r 75),
the harbour in the east, Plume Manor on its hill in the north, St Serif's in the north-east. South, the blank page (42 m): land nobody has drawn yet, where the player builds.
Old saves: the office and everything the player built move onto the page with the same distances; Slim's alley and its pond stand at the end of Old Street.

**First five minutes.** Splash into Slim's pond, Slim talks, Old Street leads up under the railway into the lights: rain, a sax from The Wet Quill, a tram ringing by.

**Places** (`INK_AT`): bar, office, paper, theatre, police, pawn, hotel, diner, tailor, docks, station, manor, church, square, alley1 (Slim), alley2, quay, page, edge.
**People** (`INK_WHO`): 20 named, about 16 without a name. Rubber-hose ink bodies; Slim and the newsboy stay flat because they were only ever drawn once, from the front.

**Look.** Everything is hatched by its own light: lines follow the surface and keep their width on the screen (`inkT`). Lamplight is baked into the ground's numbers, so a hundred lamps cost nothing.
**Night** most of the time, day only when the sun stands high (a white circle).
**Living there.** A room at Hotel Vellum (bed, wash), food at Dot's, the bar's warm corner, the tram to sit in, the train round the town.
**Budget.** Frame time at most Bolon's. Shapes are made during the flight (`inkWork`).

Order: streets and plain houses · rooms · people and days · tram, train, rain, light, sound · living there · tests.

## As a stranger: the first half hour (27 Dec, played with keys and mouse on an empty save, ₵4,000)
- Landing 13 s, Slim 5 m away calls you over, hat after about a minute; the first clue (glass over the floor) is in your hands at minute 2. A case: 7 to 8 minutes for a person (a bot that never thinks needs 2), ₵750 to 1,000 = about 120 a minute; the cab ₵60 for a 35 s fare.
- **Fixed: everybody walked through the walls, and the trail of drops led you against them.** The ways are worked out in flight, and there `R` is still the size of the world you left: `bkPen` / `bkFloor` measured at the wrong height and saw no wall (796 of 1,886 floor spots of the bar stood in one). `stepR(INK_R,J)` (13n) sets R for the work; Bolon, Lumbra, Mecharis and Atlantis use it too. Check: every way in `INKC` from the door to the back wall, `fpBlocked` along it.
- Fixed: the trail knows whether you're inside or only stand outside against the wall, and is looked for again when you go through a door (`myRoom`, 13s5d); "Talk" no longer shows for somebody behind a wall (`INR.see`, 13s5c); Slim's very first talk has a sign; signs at letters, board and bed only say what a click does right now ("Not before dark"); what a fare paid stands under the meter instead of behind it.
- A wrong name costs you the case and the paper says so; next one from Slim or with N. A case is kept over a reload and a flight.
- Meal at Dot's ₵40 (55 food), basin and bed upstairs in Nib & Sons (your office): all work. Nothing on the screen tells a new one that he has an office until he asks Slim what goes on.
- Not checked: reporter, musician, magician (played by the tests of noir-you), the story's end, the chase over the roofs.
