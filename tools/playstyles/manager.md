# Manager, from an empty save (27 Dec 2026)

## Variety (27 Dec, later)
- Groups of the day: twelve tasks instead of three (13n5fd1b). Each group has two of its own and a third that changes: wedding (confetti, plates + flowers or tables), football club (drinks to the tables, plates), football team (bags up to the rooms, beds), brass band (four bells rung back in order, towels), school class (three questions: which animal, greens), photo club (a picture while the animal looks up, boards), collectors (price tags, cheapest first, goods), knitting circle (a hand off the bus, goods), birthday (balloons tied off in time, food), scouts (flags hidden from the booth, wood). Goods are taken from what he owns most of or can pick up anywhere.
- Pay is as before: 410 at the start of a business at 100 % (school class, knitting circle, birthday each measured 410), nothing extra for a task. All ten played by a stand-in; brass band, collectors, photo club and birthday by real mouse and keys.
- The three first buses differ: Planet Tours, then two of scouts (all want the same), builders (one after the other), knitting circle (two goods). 279, 301 (made a little cheaper since) and 280 a visit.
- Not tested: a person's time for each task (bot: 5 to 15 s of clicks without walking), two groups in a row on a big lot.

## Round two: the first quarter of an hour
A bus with five passengers lands beside him (13n5fd3), stone comes faster from the cracks (12f), the first business is a lunch counter of 4 x 4 squares with two seats (₵1,360) whose crate is ordered at the till. Money taken in, what was spent not taken off; minute 0 = landed with ₵4,000. `MGO('rest')`, `MGO('hotel')`; `{old:1}` = the way of before.

| min | Restaurant before | now | Hotel before | now |
|---|---|---|---|---|
| 5 | 0 | 560 | 0 | 560 |
| 10 | 0 | 1,327 | 0 | 840 |
| 15 | 0 | 1,482 | 0 | 840 |
| 20 | 336 | 2,031 | 732 | 2,054 |
| 30 | 4,229 | 5,299 | 3,958 | 5,643 |
| 45 | 9,426 | 12,821 | 11,010 | 12,264 |
| 60 | 16,007 | 21,047 | 16,404 | 17,983 |

First money: minute 2. First own guest served: 7.3 (before 17 restaurant, 12 to 17 the others). The restaurant now has a limit too (`BZV.rstMost`, a tile in its books): without it the earlier start gave 23,400 to 26,800 after an hour. About ₵2,000 to 3,000 of its 21,047 went back into ingredients.
The minutes for gathering, building and the bus are set (95 + 85 + 20 s gathering at 95 stone a minute, 35 s a bus, 75 s building), the restaurant itself is played tick by tick. The bus: about 280 a visit, measured; nobody played the whole quarter of an hour by hand.
Three staffed businesses, idle owner: 210 a minute in the first five minutes, 264 in the next eight (was 450); two: 172 and 218; the same three with him at work in the hotel: 678.
Ladder from the second business to the end by script (tools/biz/goals.js): 15 of 15. The tenth guest who goes on (mg8) took 24 minutes with a store and a hotel; a hotel now sends twice as many into the store (not timed again).
Still repetitive: the three buses are alike but for people and goods · from minute 11 to 17 he breaks stone and builds the bigger place · a lunch counter has one table to look after.

## After the ladder, the group of the day and the new balance
Bot `manager.js` (MGO('rest'|'hotel'|'store'|'zoo'|'park'), MTO(minute), MTAB()), a person's time with gathering, building, flights and films in it, all businesses from the same start (minute 0 = landed with ₵4,000). Money taken in from customers and goals, what was spent not taken off. One run each; two runs of the same differ by up to 25 % (restaurant 16,000 to 18,000, park 20,100 to 21,400).

| min | Restaurant before | after | Hotel before | after | Store before | after* | Zoo before | after | Park before | after |
|---|---|---|---|---|---|---|---|---|---|---|
| 5, 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 15 | 0 | 0 | 0 | 0 | 0 | 0 | 57 | 558 | 217 | 827 |
| 20 | 758 | 336 | 112 | 732 | 148 | 501 | 237 | 2,813 | 456 | 2,527 |
| 30 | 4,025 | 4,229 | 336 | 3,958 | 372 | 2,934 | 597 | 5,663 | 971 | 4,650 |
| 45 | 9,319 | 9,426 | 644 | 11,010 | 873 | 9,246 | 1,152 | 10,246 | 1,838 | 12,203 |
| 60 | 18,246 | 16,007 | 896 | 16,404 | 1,351 | 17,039 | 1,692 | 18,390 | 2,516 | 20,128 |

\* A store buys what it sells: about ₵8,900 of the 17,039 went to the supplier; the other run 16,385.

- Standing still beside four workers: new restaurant 88 a minute against 436 for one who plays along; known one (400 guests) 368 against 534. Before: 643 against 640.
- Three businesses with staff on one planet, he does nothing: about 450 a minute together after ten minutes (limit of one then 324).
- Goals reached in the hour: five or six of the fifteen (first guest, three at once, full house, a worker, a group, 4 stars); four to five groups an hour.

What is new: 13n5fd0 (his own work, guests who go on, ladder), 13n5fd1 (group of the day), 13n5fd2 (supplier, which planet sells it).

Still repetitive: ten to seventeen minutes of stone, building and flying before the first guest, nothing earned till then · serving, washing and clearing by hand till the second worker (over 100 plates washed in the hour) · every group is the same three tasks (put four up, hand something over, tidy), only things and people change · tickets and greetings at zoo and park · the store's crate each day.

Not tested: a human player · the second business within the hour (no bot buys one) · a group while he is on another planet · on a real slow machine · multiplayer.

## Before (how it was, and what came of it)
Players' build. Everything below comes from bots; times are stretched to a person's (building clicks, walks, flights, menus added). Pip: real keys and mouse by a bot. Bolon: the shift bot (85 % skill, 35 s between shifts, its time × 1.15). City: the plan bot, streets walked with 12 s per job. Hotel, zoo, park: five-minute measurements of a finished place, not a whole hour. The first 4.4 minutes (beach, axe, rocket, landing) are the same for all and not counted: minute 0 = landed on New Home with ₵4,000. Bolon has 3 minutes of flight in it; the city and Pip start on arrival (add 3).

## Side by side

Money earned (what was spent on the business not taken off) / level / what's new. City: earned = after the materials of contracts were paid. "About" = between two measured minutes.

| min | Restaurant at home | Jobs on Bolon | District in the city | Pip |
|---|---|---|---|---|
| 5 | 0, breaking stone | 0, on the way, trial | about 700, two flats | 735, L3, rank 1 |
| 10 | 0, furnished (min 10.4) | 626, L2, first job | 1,329, rank 2, landmark | 1,610, L5, rank 2 |
| 15 | 0, buying ingredients; open at 17 | 1,191, L3, cook | 2,325, rank 3 | 2,610, L6 |
| 30 | about 4,000, L4, fetching goods again | 4,819, L6, hotel | about 8,000, rank 4 | about 7,000, L9, rank 3 |
| 45 | 11,408, L5 | 9,884, L7, rank 4 | about 12,500 | about 11,600, L11, rank 4 |
| 60 | about 23,500, L6, 2 workers | 15,084, L8 | 17,649, L6 | about 17,700, L12, rank 5 |
| 90 | not played | 28,620, L10 | about 30,600, L8 | not played |
| rate at the end | 758 to 1,177 a minute | 450 to 600 | 300 to 400 | 300 to 450 |

Own business at home, five minutes each, finished place (R 32 planet, rank 1):

| what | things + walls | a minute | pays back |
|---|---|---|---|
| Restaurant, 8 seats, no walls | 669 | about 640, alone | 2 minutes, plus the ingredients' trip |
| Restaurant, 4 workers, owner stands still | 669 + 20,600 | 643 | 33 min |
| Store, 3 shelves / 10 shelves with cashier | 300 / 1,413 | 38 / 116 to 125 | about 10 min |
| Hotel, 2 bare rooms / 4 good rooms | 2,000 / 4,378 | 17 / 58 | 2 h / 75 min |
| Zoo, 1 / 2 / 4 habitats and a farm | 740 / 2,474 / 5,809 | 22 / 33 / 85 | 35 / 75 / 68 min |
| Theme park, 1 / 2 / 4 rides | 2,640 / 6,640 / 9,551 | 57 / 106 / 79 | 46 / 63 / 120 min |

A hotel or a park on the starter planet (R 20) had no guests at all with lots of 14 and 16 squares: too big for it. On R 32 they came.

## Minute by minute, the best one (restaurant)
0 to 10 pickaxe and stone (350 for a lot of 5 × 6) · 10.4 furnished for ₵669 · 10 to 17 to Bolon and the city for ingredients · 17 open, 605 a minute at once · 22 out of corn, guests leave, 1.8 stars · 34 second trip · 34 to 46 alone, 400 to 890 a minute · 46 cashier and cook, up to 1,177 · 58 ₵22,596 taken in.

## Waits, walks, being lost
- The game never said that a Manager can start a business before he has a house: goals were pickaxe, rocket level 3, skill point, house. (Now: "Open a business of your own".)
- The ingredients of the dish he can cook are on two other planets. No screen says which before he flies.
- Before he has unlocked it nothing said that Bolon is his planet. (Now on that goal.)
- The first big lot is five minutes of the same boulder.

## Too repetitive
- Stone for a lot: 5 to 6 minutes of one action. Serving alone: 12 minutes in a row. Pip: ten jobs of 7 to 30 seconds, each done 9 to 11 times in the hour; only pies, pump, show, raising and honey broke it, 7 times in all. City from minute 23: plot, two flats, contract, again; only the contract is something new. Bolon is the best here: a new kind of shift about every 4 minutes up to minute 71.

## Not tested
The goals' path to its end (only to the house: walls, door and bed cost ₵370, about minute 5 of a person's time after 90 stone) · farming at home as a trade · a whole hour of store, hotel, zoo or park from nothing · the new big signs and big lots · how it feels by hand: nobody human played this.

## Ideas (* = the best two)
1. * **The first week.** The Manager's goals as a small ladder with his own business: 3 guests, a full room, a critic, the first worker, a second business. Cures: nobody tells him where to begin, and the hour of serving without a turn.
2. * **A rush a day.** Once every in-game day a bus stops at one business (a wedding, a school class at the zoo, a football team at the hotel) and asks for something you have to prepare. Cures: standing still beside four workers earns as much as playing.
3. **A supplier.** A phone call on the way: Bolon's market sends one crate a day for the price plus a delivery fee. Cures: the seven minutes' flight whenever corn runs out.
4. **A crossed business.** Hotel guests eat at your restaurant, zoo visitors buy at your store: a second business is worth more than a bigger first one. Cures: the store, hotel and zoo are not worth building beside a restaurant.
5. **Tenants with a trade.** In the city a tenant asks for a shop to work in; give him one and the street gets a new sort of visitor. Cures: the city's plot, two flats, contract round after minute 23.
6. **Boulders with a seam.** Hitting the crack that shows gives 15 stone instead of 5. Cures: the stone.

## Played by hand, third round (27 Dec 2026)
tools/biz/rush_hand.py (THIRD= which third task, HIDE=1, HELLO=1), real keys and mouse, one run or two each:
- School class at the zoo: quiz 3 of 3 (now nobody is asked for twice while there are other animals: it asked "Capybaras, Llamas, Capybaras" of three), greens, badges on 5 of 5 children as they get off.
- Scouts at the park: 8 sticks, four flags, salutes 5 of 5. The flags were a guess: "Seen from the booth" came only after the click, 10 clicks in vain of 14, the four stood by the mercy of the fourth try. Now the tip says "in sight" before (looked up 3 times a second at most): 3 of 4 hidden at the first click in a spot without it.
- Football team at the hotel: 4 bags in two walks, made beds, towels, all there when they came.
Not played: the football club's drinks in the restaurant (same task as the bags), handshakes at the hotel, balloons and shears.
