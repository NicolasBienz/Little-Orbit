THE USER'S WORDS (29 Dec): "armour should only appear as a wearable option in the class selection in the enemy world. In the normal worlds, you choose clothes."
What the lead promised them: armour will only be wearable in the class selection on the enemy worlds; everywhere else you pick clothes instead (others build those: clothes-base.md, don't touch).

Your branch: claude/items-classarmor. New file src/js/13zy-class-5armor.js, small hooks in 12s4-armor, 13zy-class-1edit, 13zy-class-0room, 13zx-weapons-l6-suits, the inventory.

WHERE IT IS NOW
- 12s4-armor (header = manual): `ARMORS`, `profile.armor` = what he wears, `armorWear(k)` puts on and off from the bag anywhere, `armorHp()`, the buff, `armorTick` dresses him. 13zx-tools9b-suits and 13zx-weapons-l6-suits: three more suits with speed, jump, melee, heavy steps. 13m8 (water gear and armour never together), 13f9d Armory, 13i3, 13zy-car-upgrades, 13zz9-economy and others ask profile.armor: grep all of them.
- The class screen before a flight to the War Zone or the Maze: 13zy-class-0room (the weapon room), -1edit (`CLAS`, `profile.cl`, `clasBegin`, `clasEnd`, `profile.clOn`), -2play, 13zy-arms-* (pages, attachments, perks), css z-class.css, notes/fights.md "Weapon room and classes".

WHAT TO BUILD
1. In the class screen a place for armour beside the weapons and items: every suit he has made (bag or weapon room; Creative: all), with its real picture, its numbers (health, speed, jump, melee) and "None". Each of the five classes keeps its own suit. His figure on the screen wears it. The suits can lie in the weapon room like weapons (a section "Armour" there).
2. Up there (War Zone, Maze; also trips begun from there) he wears the suit of his class; when he comes home, faints, closes the page, flies on or whatever ends the class, it comes off by itself and is back where it was: never lost, never doubled, however the visit ends (as clasBegin/clasEnd do it for weapons).
3. Everywhere else armour can't be put on: in the bag it's a thing like others (its panel: numbers, "For the War Zone and the Maze" as the only words), no click or right click wears it. Whoever wears one in an old save has it back in the bag at the first start, health capped, no message but one short toast. The buff, the health bar and everything that counts with armour follow by themselves. Water gear and armour no longer have to exclude each other at home.
4. Other places with fights (Lumbra's creatures, the mine, Atlantis' sharks, purple monsters on the space station or wherever they come at home): find out how much they counted on armour and write it into your report with numbers; change nothing there.
5. The crafting page for armour stays as it is (made at home, for the enemy worlds). Friends see each other's armour only up there.

TESTS: tools/weapons/ or tools/items: old saves wearing each of the seven suits; go up and come back in every way there is (flight, faint, reload in the middle, Creative, no weapon room, suit sold or given away meanwhile, class changed in between); counts of every suit before and after; health with and without; real clicks on the class screen at three window sizes; the Champion and the Red Monster take the same damage as before with the same suit. Notes: notes/fights.md; the rule for CLAUDE.md in your report. Pictures in tools/lead/open/classarmor/ on your branch.
