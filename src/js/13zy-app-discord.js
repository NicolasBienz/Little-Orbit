/* ---------- "Playing Little Orbit" in Discord ---------- only in the Windows app: window.orbitApp.discord(o) (desktop/preload.js) hands o to the Discord that's open on this computer (desktop/discord.js). In a browser there is no orbitApp and this file does nothing.
   DISCORD_ID = the "Application ID" of the game on Discord's developer page (17 to 20 digits; desktop/README.md says how to get it). '' = nothing is sent and there's no switch. It and the texts are part of the game: changing them needs no new installer.
   Only where he is and since when. NOTHING PERSONAL: a planet not in ON (his own, a party) has a name somebody typed, so it never goes out; a new planet of the game needs its word there. No name of a person, no link.
   Settings, Gameplay: "Show on Discord" (SET.discord, on until he switches it off; off = it's gone from Discord at once). The icon is the application's own; image:'name' would show a picture uploaded on Discord's page instead. */
const DISCORD_ID='1588582821205639324';
if(DISCORD_ID&&window.orbitApp&&window.orbitApp.discord){
const ON={home:'On',pip:'On',noir:'In',store:'At the',sparta:'In the',maze:'In',atlantis:'On',magic:'On',bolon:'On',mecharis:'On',mining:'At the'},
place=()=>{const h=here(),d=flight&&flight.dest,space=PLD.on||intro&&intro.cock;/* the flight to the porthole after Play (13j) */if(!$('title').hidden||intro&&intro.menu&&!space)return'In the main menu';if(d)return ON[d]?'Flying to '+(/the$/.test(ON[d])?'the ':'')+worldName(d):d==='nhome'?'Flying home':'Flying through space';if(space)return'In space';
  return ON[h]?ON[h]+' '+worldName(h):h==='nhome'?'On their own planet':'Out and about';};
let last='';const tell=()=>{const o=SET.discord===false?null:{id:DISCORD_ID,details:place(),start:window.orbitApp.since},k=JSON.stringify(o);if(k===last)return;last=k;window.orbitApp.discord(o);};
const row=document.createElement('label');row.className='chk';row.innerHTML='<input id="sDisc" type="checkbox"> Show on Discord';$('sOrb').closest('label').after(row);
$('sDisc').checked=SET.discord!==false;$('sDisc').onchange=e=>{SET.discord=e.target.checked;saveSet();safe(tell);};
setInterval(()=>safe(tell),2000);}
