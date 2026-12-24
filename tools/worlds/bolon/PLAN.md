# Bolon: the Manager's career (13n5g..k)

**What there is:** five places full of life, five owners (NPCs), each with one three-errand trial shift that pays ₵80 and gives a licence. After that: the same errand again. No growth, no skill, no goal, nothing to come back for.

**The loop:** look at the board, take a shift, clock in with the owner, a few minutes of real work that you get better at, a result card (stars, streak, tips), pay and level points, something new opens.

**The career:** 10 ranks (career points AND levels in several places). Every place has a level 0 to 5: Trainee, Regular, Star, Shift leader, Partner, and a skill per kind of shift (0 to 5) that makes it easier and pays more.
**The board** on the plaza: today's hours and pay per place, busy days, special shifts (13n5h).
**The long goal:** La Gran Sartén, a frying pan as big as a house beside the plaza. A piece is added with every rank; at rank 10 the festival, the biggest bolón in the galaxy, everybody is there.

**The restaurant:** dishwasher (rhythm), waiter (memory, several plates, balance), cook (several pans, timing), cashier (till and change), shift leader (you give the orders). Rush hour, wedding, football team, critic in disguise, power cut, inspector. Regulars with names and favourite dishes. Recipes from Doña Meche for the diner at home.
**At home:** better workers with the career, catering orders, the franchise sign.

## The shared shift engine (13n5g-career.js; its header is the manual)

    BRC.def({id:'dish',at:'food',n:'Dishwasher',ic:svg,lv:0,secs:170,goal:14,start(S){},tick(S,dt){},marks(S){return[…]},use(S,m){},key(S,code){},hud(S){},end(S){}})
      lv      the level at that place that opens it        goal   how many good tasks a very good shift has (stars are measured by it)
      marks   what can be used now: {p:world point, t:'Table 4', a:'Serve', ic:svg?, c:'#ffd84a'?, hurry:0..1?, far:metres?, r:reach 2.3?, d:yours}. The engine draws them, finds the one he looks at, shows the tip; right click → use(S,m)
      key     every key while the shift runs (code as in KeyboardEvent, 'Click' for the left button); return true if it's yours
      hud     short html for the middle of the shift's bar (your own state)
    S         {id,at,def, t,T,left, lv (level at the place 0..5), sk (his skill at this kind of shift 0..5), hard (1..2.2), ev (event id or null), ok,bad,run,best,tips, x:{} yours}
    BRC.good(S,{p,t:'Perfect!',q:0..1,tip:₵,n:1})   a task well done: number, sound, streak      BRC.bad(S,{p,t:'Wrong table'})   a mistake: the streak ends      BRC.tip(S,c,p)
    BRC.go(id,{ev})   BRC.stop()   BRC.on = S or null   BRC.pick('food') the owner's choice of shifts   BRC.lv(at)   BRC.skill(id)   BRC.has(at,lv)
    BRC.event({id:'wedding',at:'food',n:'Wedding',ic:svg,lv:2,pay:1.6,hard:1.4,for:['waiter','cook']})   a special shift that now and then hangs on the board
    BRC.perk({id,at,lv,t:'Workers walk 10% faster'})   what a level brings (shown on the place's card)
