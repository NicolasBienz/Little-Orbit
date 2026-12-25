# Economy plan (proposal, 25 Dec): NOTHING of this is in the game until the user says yes
- Target for every playstyle: ₵100 a minute × 10^((rank-1)/9), ×1.29 a rank: 6,000 an hour at rank 1, 60,000 at rank 10 (after ~7.4 h).
- Businesses (factory, restaurant, hotel, zoo, park): one unit = ₵1,500 × 1.15^(units owned), earns ₵20 a minute by itself; own work there pays half the target. Fits the target within 6 % on average (econ2.py).
- One count for all kinds of business: machine or hotel room 1, restaurant worker 2, enclosure 3, ride or assembly line 4. Five separate counts = 132,000 an hour instead of 58,000 at 7.4 h.
- Factory goods then pay about a quarter (metal plate 1,200 → 300). Home market today: at most 5,722 a minute (sum of PMK), payback of a metal plate line about 32 min.
- To correct: Bolon's jobs up to ×1.9 at the top (RATE 85..520), Pip up to ×1.5 (pipRate 100..650), Mecharis rank 10 ÷1.5. The Maze has never been measured.
- Open: does a business earn in full while he works elsewhere? (full: a miner with a business makes 91,000 at 7.4 h)

## Second round: resources count too (the user's wish, 26 Dec UTC). Replaces "goods pay a quarter" above
- An hour = cash + what the resources sell for; the target is for both together. Cash part: mining 40 %, farming 30 %, magic 30 %, killer 50 %.
- One price rule: a made thing = its materials at market price + minutes of work × the target of the rank that can make it. So buying, digging or making all pay the same.
- Iron, copper, coal, sand, stone ₵1 everywhere (iron is 8 in the bag and 1 on a belt today); a lump dug by hand gives about 8 times as many. Big machines a third as fast; metal plate ₵1,060 (500 ore, 53 machine minutes at ₵20).
- V8 ~4,700, processor ~5,200, fusion core ~8,400. Lumbra's potions ~1,600 (260 today). Big Bertha ~8,500 with 3 metal plates in it (18,000 from ₵764 of material today).
- Market planet = the user's name for the Corner Store city (`store`, 13c), which is built: eight alien shopkeepers (`MSHOPS`, `#mshop`). They only sell, at 15 times the worth or more; they buy nothing yet.
  To add: each buys the goods of its planet at full price, the others at 80 %; buying 20 % dearer than selling; a price falls as he sells and comes back; no counter for weapons and potions made by him yet; swapping.
