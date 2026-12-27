# The War Zone, a game of its own (for the Killer)

**What there is.** A sun-baked planet of 500 m, a safe plaza, 140 soldiers in eight looks who all do one thing (walk up and bump you), the Champion on the
far side with his drum fight. One gun. Nothing to win but the Champion, nothing kept, nobody to talk to. Measured: 187 draws, 1.4 M triangles among soldiers,
381 / 2.3 M on the plaza, 16 ms of script a frame in the test browser. The new game must stay at or under that.

**The joke that holds it together.** Everybody in Sparta is cross because nobody has slept for years: something crows all night. They drum to stay awake, and fight
because they're overtired. That something is the Bronze Rooster, a clockwork giant in his Coop. He's the enemy behind the war; when he's silenced they all fall asleep.

**The loop.** Plaza (weapons, contracts, food, bed) → go out, the front's next place is marked → beat its garrison in its own kind of mission → pay, water, a medal,
a place with a catapult that throws you back or forth → better weapons → next place, harder soldiers. In between: patrols, bounties, counter-attacks, the arena.

1. **The gun and the tank** (13f1): six water weapons beside the finger gun, on a wheel (hold Q; tap = the last one). The finger gun is free and endless; the others drink from
   one tank, filled by soldiers' dropped canteens, the plaza's fountain and lakes. So: fight well → water → bigger toys. Plume = critical, knee = he slips, strap = the shield falls off.
   Soaked soldiers slip, sneeze, shake their helmets empty. Combo counter: the longer, the more pay.
2. **Soldiers with jobs** (13f2, 13f3): squads with an officer. Shield wall, swordsman who leaps, slinger, archer with sucker arrows you can shoot down, banner, belly-charger, officer.
   Officer down → they run with their arms up. Everything is announced half a second or more before. Then dogs of clay, chariot, catapult, bronze elephant.
3. **The front** (13f4, 13f5): eight places in a fixed order round the planet, each a different mission; kept in `PW.S('sparta')`, counter-attacked, linked by catapults.
4. **The arena** (13f6): waves, crowd, a bonus out of three every third wave, best score; the shooting range beside the plaza.
5. **The camp** (13f7): quartermaster, general, medic, trainer, somebody to laugh with, a tent with bed, tub and food; freed prisoners join up and come along.
6. **The career** (13f8): ten ranks, medals, contracts, six named champions to hunt. (13f9) the Rooster, the feast, then harder campaigns for stars.

**Numbers.** Level of a place 1..9: health ×(1 + .22 a level), damage ×(1 + .12 a level). First place about 3 minutes, Champion after about 2 hours, Rooster after 4 to 5.

## A stranger's first quarter of an hour (Normal)
- Three marked soldiers stand 30 m from the rocket, the goal says "Left click: finger gun": the first splash after about 10 seconds. Snore Camp in 1 to 2 minutes, with the first weapon; then the General (contracts) and the Quartermaster. `play.py` for 14 minutes: 4 places, rank 3, knocked out once at Rubble Hill.
- Fixed: the list began with "Beat the Spartan Champion", two hours away, over the first real goal; on the planet only the front's own goals show now (12q8). "You came to back at the landing spot" → "You woke up at the landing spot" (12q7).
- Checked: signs on the plaza (Doc, General, Quartermaster, Giggle, bed, tub, washstand, bread); reload and flying back keep the count, money and places taken (a camp half cleared starts afresh).
- Open: nothing found. Not played: arena, ranges, Champion, Rooster.
