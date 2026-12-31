/* ---------- crafting: its sections fold ---------- (13zy-craft-fold)
   In the whole list (tab All, no search, not at a kitchen thing or in the sea) a click on a section's heading shuts it or opens it again; the number beside it = how many things are in it. SET.cf {section: 1 shut, 0 open} keeps it.
   Weapons, firearms and armour begin shut for whoever has never been to the War Zone or The Maze: someone new sees tools, gadgets, potions and food at once and not ninety greyed weapons first. */
{const WAR=new Set(['weapons','guns','armour']),all=()=>!CSR.q&&!CSEC&&!KCF&&!SEAC.on;
const shut=id=>{const v=(SET.cf||{})[id];return v!=null?!!v:WAR.has(id)&&!been('sparta')&&!been('maze');};
const s0=craftSections;craftSections=function(L){let h=s0(L);if(!all())return h;
 for(const[id,n,col,art]of CRAFT_SECS){const a=`<section class="cSec" style="--c:${col}"><h4>${secSvg(art)}${n}</h4>`,i=h.indexOf(a);if(i<0)continue;const e=h.indexOf('</div></section>',i),s=shut(id),k=h.slice(i,e).split(' data-c="').length-1;
  h=h.slice(0,i)+`<section class="cSec${s?' shut':''}" style="--c:${col}"><h4 data-f="${id}" role="button" tabindex="0" aria-expanded="${!s}">${secSvg(art)}${n}<i>${k}</i><svg class="cFold" viewBox="0 0 28 28" aria-hidden="true"><path d="m7 10.500 7 7 7-7"/></svg></h4>`+(s?'</section>'+h.slice(e+16):h.slice(i+a.length));}
 return h;};
const flip=h=>{const id=h.dataset.f;SET.cf={...SET.cf,[id]:shut(id)?0:1};saveSet();cue('tab');craftGridRender();const q=$('invCraft').querySelector(`[data-f="${id}"]`);if(q)q.focus({preventScroll:true});},hd=e=>e.target.closest&&e.target.closest('h4[data-f]');
$('invCraft').addEventListener('click',e=>{const h=hd(e);if(h)flip(h);});
$('invCraft').addEventListener('keydown',e=>{const h=(e.code==='Enter'||e.code==='Space')&&hd(e);if(h){e.preventDefault();e.stopPropagation();flip(h);}});}
