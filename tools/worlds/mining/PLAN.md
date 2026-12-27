# The Mining facilities, above ground: the camp (files 13g6…13g9, names MC…)

**As it was**: an empty desert, a pit, caves, a crate with a drill, veins that pay the same for ever. No people, nothing to sell to, nothing to work towards, nowhere to sleep.

**What you see when you land**: you stand on the landing pad of a little 1930s mining town in a hollow of the red rock. Before you the pit, and over it, on two legs, the rusty Great Drill. To the left and right a ring of wooden houses round a square with a fire, a water tower and washing lines. A mole in a bowler hat waves: the foreman.

**The loop** (3 to 6 minutes): take a contract from the board → get the ore below (veins, digging: the other session) → choose what to do with it: sell it raw to Penny (prices change by the day), smelt it (bellows, pour, quench: how good the bars are depends on you), cut the gems at the wheel, crack geodes → the money goes into a better pick, lamp, pack, or into the Great Drill.
**Decide**: sell now or smelt; which contract against the clock; coal for steel or for the drill; upgrade or next stage.

**Goals**: short = the contract; middle = the next rank, the next drill stage; long = drill stage 10 (Heart of the planet), the skeleton in the museum, Mine Baron (rank 10), then stars.

**Career**: 10 ranks, Trainee to Mine Baron. First in 5 minutes, last after 6 to 10 hours.
**The Great Drill**: 10 stages; each one changes how it looks and ends in a short film. 3 → Level 2, 6 → Level 3, 10 → the Heart.
**Crew**: 9 with names (foreman, assayer, smith, smelter master, cook, curator, engineer, wash house, old prospector), 10 miners with a day of their own, a canary. Each named one has favours for you.
**Claims**: your own rigs on surface veins; you empty the hoppers.
**Living**: your bunk, stew, a barrel bath, a latrine, cards by the fire.
**Every day**: new prices, new contracts, the prospector's treasure map, now and then something happens (rush order, payday, dust devil).

## The site
Everything above ground is in the camp's own metres: `mcP(x,z)` → direction, `mcXZ(d)` back. The camp's middle is 40 m from the pit's middle, z points to the pit, x to the left when you look at the pit. The ground is level (height 0) within 24 m.
Landing pad (0,12) · headframe with the shaft (-12,15) · the Great Drill bridges the pit, its middle at (0,40) · smelter (-17,2) · rails from headframe to smelter.
Old saves: the site turns round the pit until there's no water, no way out of the caves and nothing the player built on it.

## Order
1 ground + houses + collisions · 2 crew · 3 smelter, assay, workshop, contracts, career (kit) · 4 the Great Drill · 5 gem wheel, geodes, museum · 6 living there · 7 claims, treasure map, favours, events · 8 play it as a stranger, polish, speed.

## A stranger's first half hour (27 December, real mouse and keys, 1280x720, empty save, rank 2 and level 2 after about 9 minutes)
- Lands on the pad, sees the foreman's mark, is met half way; board → lift → iron in the third minute. The lump's name and the glint teach the pickaxe by themselves; 21 iron in 70 s. Surprise in minute 5: somebody knocks, five right clicks, Dusty digs along.
- Two contracts handed in at minute 7 (₵650 and rank 2), bars through the panel's Smelt button straight at the furnace, 16 s of hand work. ₵500 → 1,820 in 15 minutes without selling ore: about 90 a minute in cash plus goods.
- Fixed: in the lift at the top the goals fell back to 0 / 20 until he stepped out (`PW.prog` counts the pack until it's unloaded); the drill's sign said "Drill" but one click did nothing (now "Hold to drill", the crate's message too); the rocket's sign lay on the goals and on other marks at the edge (08, 12zw).
- Reloaded with ore in the pack 20 m down: at home after Play, contracts as they were, the ore is safe on the next landing.
- All 33 signs of the camp clicked twice (tools/worlds/stranger/signs.js): each does what it says.
- Open: "Get a drill" (a goal of the whole game) stands above "Meet the foreman"; both have a mark, so nobody gets lost.
