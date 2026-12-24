/* ---------- Inkwell's people (13s2) ----------
   INK_WHO[id] {n name, at the place he belongs to, job, look, voice (pitch in Hz), p() where he is now (world point), f() which way he looks, on() is he out}.
   For the cases (13s5…): inkGo(id, place id or point, {run, then}) sends somebody somewhere · inkHold(id, secs) keeps him where he is (0 lets him go) · inkFace(id, point) ·
   inkMood(id, 'smile'|'frown'|'o'|'talk'|'laugh') · inkNear(metres) → the id of whoever you're looking at · inkTalk(id) = what a right click on him does (INR.talk(id) if there is one).
   Until they have bodies they stand at their place's door. */
var INK_WHO={};{const W=(id,n,at,job,voice,look={})=>{const o=INK_WHO[id]={id,n,at,job,voice,look,q:null,h:0,p:()=>o.q?o.q.clone():(INK_AT[o.at]||INK_AT.square).at(),f:()=>{const A=INK_AT[o.at];return A&&A.L?A.L.F.z.clone():new THREE.Vector3(0,0,1);},on:()=>true};};
  W('slim','Slim','alley1','fixer',150);W('newsie','The newsboy','square','newsboy',420);W('vera','Vera Vellum','bar','singer',300);W('moe','Moe','bar','barman',140);W('fingers','Fingers','bar','pianist',190);
  W('inspector','Inspector Grubb','police','inspector',120);W('sarge','Sergeant Boot','police','policeman',135);W('editor','Mrs Column','paper','editor',250);W('snap','Snap','paper','photographer',270);W('tailor','Mr Hemm','tailor','tailor',210);
  W('pawn','Uncle Tick','pawn','pawnbroker',165);W('madame','Madame Plume','manor','rich lady',280);W('butler','Quill','manor','butler',130);W('captain','Captain Bilge','docks','captain',100);W('clerk','Miss Key','hotel','clerk',310);
  W('cook','Dot','diner','cook',240);W('conductor','Mr Punch','station','conductor',175);W('padre','Father Serif','church','organist',145);W('boss','Mr Blot','bar','nobody knows',85);W('actor','Rex Reel','theatre','actor',200);}
function inkGo(id,to,o={}){const N=INK_WHO[id];if(!N)return false;N.q=(to&&to.isVector3?to.clone():(INK_AT[to]||INK_AT.square).at());if(o.then)setTimeout(o.then,0);return true;}
function inkHold(id,s){const N=INK_WHO[id];if(N)N.h=s;}
function inkFace(id,p){}
function inkMood(id,m){const N=INK_WHO[id];if(N)N.mood=m;}
function inkNear(m=3){if(!fp)return null;const me=fp.p.clone().multiplyScalar(R+(fp.y||0));let b=null,bd=m;for(const id in INK_WHO){const d=INK_WHO[id].p().distanceTo(me);if(d<bd){bd=d;b=id;}}return b;}
function inkTalk(id){if(typeof INR!=='undefined'&&INR.talk)return INR.talk(id);}
