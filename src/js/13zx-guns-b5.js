/* ---------- firearms: how the submachine guns and automatic rifles sound ----------
   Shots: sounds/gb-<gun>.mp3 (tools/guns/sounds_b.py, sources in tools/guns/sounds.md). The works use recordings the game already has. A row: event: [[sample, volume, speed, delay], ...]; OWN = a gun's own ones */
{
const ALL={grab:[['foley-fabric-slide',.22,1.7],['impact-light-soft',.22,1.3]],cloth:[['foley-fabric-slide',.34,1.2]],drop:[['mechanical-latch-light',.24,.7,.05]],throw:[['whoosh-fast-soft',.34,1]],
 magout:[['mechanical-latch-light',.50,1.05],['foley-plastic-slide',.28,1.7,.03]],magin:[['foley-plastic-slide',.22,2],['mechanical-latch-heavy',.55,1.25,.03]],boltback:[['mechanical-slider-heavy',.42,1.9]],boltin:[['mechanical-switch-heavy',.50,1.1],['mechanical-lock-heavy',.18,1.7]],
 slap:[['impact-light-soft',.55,1],['mechanical-latch-light',.26,1.2]],clack:[['mechanical-switch-heavy',.40,1.4]],tick:[['mechanical-latch-light',.24,2]],tap:[['mechanical-latch-light',.30,1.5]],tink:[['kn-impact-metal-light-000',.24,1.15]],click:[['mechanical-latch-light',.30,1.7]],
 wind:[['mechanical-ratchet-heavy',.30,1.5]],whirl:[['whoosh-fast-soft',.32,1.3]],punch:[['impact-medium-soft',.50,1.2],['mechanical-latch-heavy',.25,1.3]],knock:[['impact-medium-soft',.30,1.6],['mechanical-latch-heavy',.40,1]],pat:[['impact-light-soft',.42,.85]],
 chime:[['kn-knife-slice',.25,1.3]],squeak:[['writing-eraser',.34,1.3]],rattle:[['mechanical-lock-heavy',.22,1.9],['kn-impact-metal-light-000',.12,.8,.05]],hiss:[['lum-hiss',.20,1.4]],twist:[['mechanical-ratchet-heavy',.24,1.2]],burp:[['lum-gulp',.40,.8]],buzz:[['an-bees',.16,1.2]],bell:[['gb-bell',.42,1]]},
 pz=r=>[['gb-pizz',.55,r]],
 OWN={fiddler:{shot:[['gb-fiddler',.62,1]],fiddle:[['gb-pizz',.45,.667],['gb-pizz',.42,.794,.05],['gb-pizz',.42,1,.10],['gb-pizz',.45,1.335,.15]],p1:pz(.667),p2:pz(.794),p3:pz(1),p4:pz(1.19)},
  plumber:{shot:[['gb-plumber',.62,1]],magin:[['mechanical-ratchet-heavy',.28,1.7],['mechanical-lock-heavy',.40,1.2,.05]],magout:[['mechanical-ratchet-heavy',.30,1.4]]},folder:{shot:[['gb-folder',.60,1]]},burp:{shot:[['gb-burp',.55,1]]},wasp:{shot:[['gb-wasp',.50,1]]},comet:{shot:[['gb-comet',.60,1]]},clicker:{shot:[['gb-clicker',.62,1]]},
  harvester:{shot:[['gb-harvester',.66,1]]},raven:{shot:[['gb-raven',.62,1]]},stub:{shot:[['gb-stub',.62,1]]},first:{shot:[['gb-first',.66,1]]},slugger:{shot:[['gb-slugger',.72,1]]},mule:{shot:[['gb-mule',.70,1]]},orbiter:{shot:[['gb-orbiter',.58,1]],magin:[['mechanical-latch-light',.45,1.4]]}};
for(const id in OWN){const D=GB.L[id];if(D)D.snd={...ALL,...OWN[id],...(D.snd||{})};if(window.GUN&&GUN.L&&GUN.L[id])GUN.L[id].snd=D.snd;}
GB.SND=OWN;
}
