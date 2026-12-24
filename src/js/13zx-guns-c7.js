/* ---------- how shotguns, marksman and sniper rifles sound (13zx-guns-c7; made by tools/guns/sounds_c.py, sources in tools/guns/sounds.md) ----------
   gcSnd(event,{g,rate,at}) plays what a track calls for: a piece of the one file 'gc-mech', or a sound the game already has. GC.SHOT[id] = [file, speed, loudness] of the shot itself */
{
const GC=window.GC,CUT={/*TAB*/tick:[0.05,0.045],latch:[0.155,0.108],open:[0.323,0.183],shut:[0.567,0.142],pop:[0.769,0.15],shellin:[0.979,0.15],pumpb:[1.189,0.195],pumpf:[1.444,0.209],levo:[1.713,0.179],levc:[1.952,0.172],boltu:[2.184,0.125],boltb:[2.369,0.154],boltf:[2.584,0.184],boltd:[2.828,0.09],magout:[2.978,0.2],magin:[3.238,0.197],slap:[3.495,0.17],slam:[3.725,0.192],clank:[3.977,0.218],cock:[4.255,0.115],case:[4.43,0.512],shell:[5.002,0.259],ping:[5.321,0.816],drop:[6.197,0.097],wind:[6.353,0.23],ram:[6.643,0.27],rod:[6.973,0.344],pour:[7.377,0.326],squeak:[7.764,0.304],junk:[8.128,0.408],blow:[8.596,0.511],leaves:[9.167,0.402],rub:[9.629,0.302],trig:[9.991,0.06]/*END*/};
/* other names for the same pieces, [piece, speed, loudness], and what is already in the game: [file] */
const SAME={round:0,bang:0,rodout:['rod',1,1],rodin:['rod',.85,1],click:['trig'],tap:['drop',.8,.8],junk1:['junk',.9],junk2:['junk',1.3],junk3:['junk',1.8,.7],squeak2:['squeak',.85],breath:['blow',.8,.5],shh:['blow',1.5,.8],hum:0,ouch:['blow',1.7,1.2],oops:0},
 OWN={cloth:['foley-fabric-slide',1.25,.35],whoosh:['whoosh-fast-soft',.9,.5],whoosh2:['whoosh-fast-soft',.7,.3],flint:['gc-flint',1,.8],toot:['bol-horn',1.5,.35]};
GC.CUT=CUT;
globalThis.gcSnd=(n,o={})=>{const g=o.g??1,r=(o.rate||1)*(1+(Math.random()-.5)*.05),at=o.at||0;let a=OWN[n];if(a)return sample(a[0],{at,rate:a[1]*r,g:a[2]*g});a=SAME[n];if(a===0)return;const k=a?a[0]:n,c=CUT[k];if(!c)return;sample('gc-mech',{at,off:c[0],dur:c[1],rate:(a?.[1]||1)*r,g:(a?.[2]??1)*g});};
GC.SHOT={dbl:['gc-boom',1,.8],saw:['gc-boom',1.14,.85],lev:['gc-boom',.92,.75],pump:['gc-thump',1,.8],semi:['gc-thump',1.12,.72],drum:['gc-thump',1.28,.6],blun:['gc-blun',1.08,.85],musk:['gc-blun',1.3,.8],
 west:['gc-crack',.90,.7],ping:['gc-crack',.98,.7],east:['gc-crack',1.05,.7],dmr:['gc-crack',1.2,.6],bull:['gc-crack',1.32,.58],side:['gc-snap',1,.6],pull:['gc-snap',1.18,.6],wood:['gc-snipe',1.08,.8],hush:['gc-hush',1,.5],one:['gc-huge',1.12,.9],huge:['gc-huge',1,.95]};
}
'c7';
