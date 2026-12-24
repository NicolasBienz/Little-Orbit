# Lumbra, the wizard's planet: plan

What there is: the story (four towers, the Great Candle, the Snuffer, the dawn, the dragon), 6 kinds of foes, 11 ingredients, 12 potions, a village, a wishing well.
What's missing: the player never casts a spell. One finger shot, no choices, nothing to get better at, and when the story is over nothing asks you to stay.

## The loop
draw a glyph → something happens in the world → that solves somebody's problem → honour, money, Insight → stars on the map (new spells, and knots that change them) → harder problems.

## The one idea everything hangs on: you DRAW magic
The candle wand in hand: a tap of the left button casts the spell you have ready; hold it and the view stands still while the wand draws a line of light in the air; let go and the drawing is read.
A cleaner drawing is a stronger spell (Good, Great, Perfect). Every spell has one stroke. The spell book (R) shows them and picks one without drawing. Mana is wax: the wand itself burns down and grows again.
Spells meet: rain + frost, rain + bolt, light + mirror, wind + fire, wax + frost...

## Files (13om .. 13oz, names lux/LUX, saved in profile.mag.lx; career, orders, shop: PW 'magic')
13om core: spells table, wand, drawing, reading glyphs, mana, spell book · 13on spells: what each does, and what they do together · 13oo classes, outfits, familiars · 13op the star map ·
13oq career, orders, gathering · 13or school, exams, duels · 13os storms, rifts, pages of the lost spell, the tower of your own, the finale

## Goals
short: an order, a lesson, a rift · middle: next rank, next star, a page, a room of the tower · long: 12 pages, the dark ring in the sky closed with the great spell, then stars.

## Order
1 wand, drawing, first spells · 2 all spells + combinations · 3 star map · 4 classes + familiars · 5 career + orders · 6 school + duels · 7 rifts, storms, pages, finale · 8 tower + living there. Each played by a bot and looked at before the next.

## Done, and how to check it
All of 13om–13os is built. What was tried: the whole story in one go on a fresh save (tools/headless/stin.sh, then story.js, talk.js, climb.js, chain.js), all four towers, the Snuffer, the chains, the dawn; every lesson and exam; every order scene; a rift, a storm, the great casting and its film; saving and loading with an open order.
In a test without drawing the Snuffer's body keeps its small size: call `MAG.ac.apagador.P.g.updateMatrixWorld(true)` every step, or his hands are read in the wrong place.
