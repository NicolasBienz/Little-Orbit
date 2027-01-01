/* ---------- the three pictures of the house menu (13zy-bmenu-1scenes) ----------
   Drawn by hand in SVG, 640 × 340, ink outline and flat colour like the menu icons (no faces). BMN.SCN = [[id, name, () => svg]].
   Everything that can be clicked is H(to, label, drawing, x, y): `to` as BMN.to reads it ('i:bed' takes it in hand, 'r:house:kitchen' opens a room, 'c:factory' a category, 't:wall' a tool); a second word after a space is another
   thing it also stands for (its glow). What stands on the floor is drawn from its foot up. A new thing: draw it where it belongs, one H. Which of them can't be built yet is greyed by 13zy-bmenu-1house. */
{
const K='#14112b',R=(x,y,w,h,f,r=0,m='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`,P=(d,f,m='')=>`<path d="${d}" fill="${f}" ${m}/>`,C=(x,y,r,f,m='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`,E=(x,y,a,b,f,m='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`,
 L=(d,w=1.6,c=K)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,N='stroke="none"',S=(d,o=.16,c='#14112b')=>`<path d="${d}" fill="${c}" opacity="${o}" stroke="none"/>`,G=(x,y,s,k=1)=>`<g transform="translate(${x} ${y})${k!==1?` scale(${k})`:''}">${s}</g>`,
 H=(to,n,s,x=0,y=0,k=1)=>`<g class="hp" data-to="${to}" data-n="${n}" tabindex="0" role="button" aria-label="${n}">${x||y||k!==1?G(x,y,s,k):s}</g>`,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rnd=s=>{let a=s;return()=>((a=(a*16807)%2147483647)/2147483647);};
const sky=(id,a,b,c,seed)=>{const q=rnd(seed);return`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="640" height="340" fill="url(#${id})" stroke="none"/>`+rep(46,()=>C((q()*640).toFixed(0),(q()*190).toFixed(0),(.5+q()*1.1).toFixed(1),'#fff',`stroke="none" opacity="${(.35+q()*.6).toFixed(2)}"`));};
/* little worlds in the sky */const moon=(x,y,r,f,f2,ring)=>`<g opacity=".95">${ring?`<ellipse cx="${x}" cy="${y}" rx="${r*1.9}" ry="${r*.45}" fill="none" stroke="${ring}" stroke-width="3" transform="rotate(-18 ${x} ${y})"/>`:''}${C(x,y,r,f,'stroke-width="2"')}${S(`M${x-r*.2} ${y-r}a${r} ${r} 0 1 1 0 ${2*r}a${r*1.25} ${r*1.25} 0 0 0 0 ${-2*r}`,.22)}${C(x-r*.4,y-r*.2,r*.2,f2,N)}${C(x-r*.05,y+r*.4,r*.14,f2,N)}</g>`;
const ground=(f,f2)=>P('M-10 332Q320 268 650 332V350H-10Z',f)+P('M-10 340Q320 280 650 340V350H-10Z',f2,N);
const tuft=(x,y,c='#2f7a3a')=>L(`M${x-4} ${y}q0-5-3-8M${x} ${y}v-9M${x+4} ${y}q0-5 3-8`,1.8,c);

/* ================= the house, cut open ================= */
function house(){
 const F1=200,F0=296;/* the two floors */
 const tiles=(x,y,w,h,s,c)=>{let d='';for(let i=s;i<w;i+=s)d+=`M${x+i} ${y}v${h}`;for(let j=s;j<h;j+=s)d+=`M${x} ${y+j}h${w}`;return L(d,.8,c);};
 const planks=(x,y,w,h=8)=>R(x,y,w,h,'#b9753f')+L(rep(Math.floor(w/26),i=>`M${x+18+i*26} ${y}v${h}`),1.2);
 const logs=(x,y,w,h)=>{const n=Math.round(h/12.5),q=h/n;return rep(n,i=>R(x,y+i*q,w,q,i%2?'#c98a4b':'#d6995a',5,'stroke-width="1.6"')+L(`M${x+10+(i*37)%50} ${y+i*q+q*.55}h${22+(i*13)%20}`,1.1,'#9c6430'));};
 return sky('bmS1','#1d1a4a','#5a3f8f','#f09a6a',7)+moon(596,42,20,'#ff9f6b','#d9743f','#ffe0a0')+moon(36,52,12,'#7fd3e0','#4aa3b8')+
 H('t:lot','Lot',ground('#5fae4e','#4b9440')+tuft(30,322)+tuft(64,318)+tuft(604,321)+tuft(622,325)+P('M70 304H574V316Q320 296 70 316Z','#a9a3b4')+R(70,302,504,12,'#c3bdcc',2)+L(rep(16,i=>`M${98+i*31} ${302+(i%2)*6}v6`)+'M70 308H574',1.2))+
 /* the walk to the door */H('t:path','Paths',P('M470 312h44q6 14 34 30h-92q16-14 14-30Z','#d8c9a0')+L('M474 320h46M466 330h68M494 312v8M484 320v10M512 320l4 10',1.3))+
 /* rooms, their back walls */
 H('r:house:bathroom','Bathroom',R(98,110,108,90,'#8fd3cf')+tiles(98,150,108,50,12,'#63aeb0')+R(98,146,108,5,'#e9fffb',0,'stroke-width="1.2"'))+
 H('r:house:bedroom','Bedroom',R(212,110,196,90,'#b99be0')+rep(9,i=>R(222+i*21,110,8,90,'#a988d6',0,N))+R(212,192,196,8,'#8a68bd',0,'stroke-width="1.2"'))+
 H('r:house:kitchen','Kitchen',R(98,208,140,88,'#f3c667')+rep(7,i=>rep(4,j=>C(110+i*20,220+j*20+(i%2)*9,2,'#e2a840',N)))+R(98,288,140,8,'#c98a3a',0,'stroke-width="1.2"'))+
 H('r:house:stairs','Stairs & bridges',R(238,208,60,88,'#e79a76'))+
 H('r:house:living','Living room',R(298,208,112,88,'#79bd8b')+L(rep(7,i=>`M${312+i*15} 208v80`),1,'#5fa574')+R(298,288,112,8,'#4d8f66',0,'stroke-width="1.2"'))+
 /* attic: storage of the house */
 H('t:roof','Roof',P('M62 110L142 34H506L586 110Z','#c9483f')+rep(5,j=>{const y=110-j*15.2,x0=62+j*16+4,x1=586-j*16-4,n=Math.round((x1-x0)/22);return rep(n,i=>P(`M${(x0+i*(x1-x0)/n).toFixed(1)} ${y-15}h${((x1-x0)/n).toFixed(1)}v9q-${((x1-x0)/n/2).toFixed(1)} 10-${((x1-x0)/n).toFixed(1)} 0Z`,(i+j)%3?'#d9584c':'#b93c36','stroke-width="1.2"'));})+R(136,28,376,9,'#8d2f2c',4)+R(56,105,536,9,'#8a5a33',3))+
 H('r:house:storage','Storage',P('M236 105V84q0-34 64-34t64 34v21Z','#5f3a24')+rep(6,i=>L(`M${246+i*20} 105V${[74,61,54,54,61,74][i]}`,1,'#7a4c30'))+R(228,100,144,6,'#b9753f',1)+/* a chest, a barrel, a shelf */P('M246 100V84q0-9 18-9t18 9v16Z','#c07a48')+L('M246 86h36M253 77v23M275 77v23',2,'#2c2747')+R(260,83,8,8,'#ffd24a',1,'stroke-width="1.300"')+P('M290 100q-4-13 0-26h20q4 13 0 26Z','#d6995a')+L('M289 81h22M289 93h22',2.200,'#4a4e57')+L('M300 74v26',1,'#9c6430')+R(318,64,34,36,'#8a4f2c',1)+R(321,67,28,9,'#4a2c1a',0,N)+R(321,79,28,9,'#4a2c1a',0,N)+R(321,91,28,7,'#4a2c1a',0,N)+R(323,69,6,7,'#f0664f',0,'stroke-width="1"')+R(331,70,8,6,'#7fd9f2',0,'stroke-width="1"')+C(344,73,3,'#7ee06a','stroke-width="1"')+R(324,82,9,6,'#ffd24a',0,'stroke-width="1"')+C(341,85,3,'#ff8fb4','stroke-width="1"'))+
 H('r:house:chimneys','Chimneys',R(176,8,30,42,'#c26a4a')+L('M176 20h30M176 32h30M176 43h30M190 12v8M184 20v12M198 20v12M190 32v11',1.2)+R(171,3,40,8,'#8a4630',2)+`<g fill="#e9e2f2" opacity=".8" stroke="none"><circle cx="196" cy="-4" r="7"/></g>`)+
 /* the wall seen from outside */
 H('t:wall','Walls',logs(410,110,154,90)+logs(410,206,154,90)+rep(2,j=>rep(7,i=>C(565,117+i*12.6+j*96,5.5,'#e9b877','stroke-width="1.4"')))+R(92,110,7,186,'#b87a40'))+
 H('r:house:windows','Windows',R(428,126,46,46,'#8a4f2c',3)+R(433,131,36,36,'#ffe48a',1)+L('M451 131v36M433 149h36',2.4)+S('M433 131h36l-36 30Z',.35,'#fff')+R(424,170,54,8,'#f4ead4',2)+R(418,128,9,42,'#4c9f8d',1)+R(475,128,9,42,'#4c9f8d',1)+L('M418 137h9M418 146h9M418 155h9M475 137h9M475 146h9M475 155h9',1.1)+
   C(526,150,21,'#8a4f2c')+C(526,150,15.5,'#ffe48a')+L('M526 134.500v31M510.500 150h31',2.2)+S('M514 142a16 16 0 0 1 22-5l-20 18Z',.35,'#fff'))+
 H('r:house:doors','Doors',R(468,226,46,70,'#7a4526',3)+P('M473 296v-52q0-13 18-13t18 13v52Z','#3f8fb0')+P('M479 262v-15q0-9 12-9t12 9v15Z','#ffe48a','stroke-width="1.6"')+L('M491 238v24',1.6)+R(480,268,22,21,'#357a98',2,'stroke-width="1.4"')+C(503,266,2.6,'#ffd24a','stroke-width="1.3"')+R(462,296,58,7,'#cfc6d8',2))+
 H('r:house:pillars','Pillars',P('M440 216h102l-9-14h-84Z','#c9483f')+R(436,214,110,6,'#f4ead4',2)+rep(2,i=>{const x=443+i*86;return R(x,220,10,70,'#f7efe0',1)+L(`M${x+3.500} 224v62M${x+6.800} 224v62`,1,'#c9bda6')+R(x-3,219,16,5,'#f4ead4',1)+R(x-3,289,16,7,'#f4ead4',1);}))+
 H('r:house:lights','Lights & signs',L('M424 236h8',2.4)+P('M418 240h13l-2 17h-9Z','#ffe48a')+P('M416 240l8.500-8 8.500 8Z','#2c2747')+C(424.500,249,14,'#ffe48a','stroke="none" opacity=".28"'))+
 /* floors */
 H('t:floor','Floor',planks(92,200,472,8)+planks(92,296,370,8))+
 L('M209 110v90M238 208v26M298 208v26',5)+L('M409 110v90M409 208v88',4)+
 /* ---- bathroom ---- */
 H('i:shower','Shower',R(-14,-4,28,4,'#e8f3f6',1)+R(-13,-66,26,62,'#dff6ff',1,'opacity=".55"')+L('M-9 -62V-10M-9 -62h10',2.4,'#5b6a86')+P('M-4 -62h12l-3 -5h-6Z','#aeb9cc')+L('M-1 -56v30M2 -56v34M5 -56v28',1.3,'#5fb6e8')+S('M4 -64h7l-16 52h-7Z',.5,'#fff'),119,200)+
 H('i:toilet','Toilet',R(-10,-30,17,16,'#fff',3)+P('M-11 -14h22q1 8-7 10v4h-10v-4q-5-2-5-10Z','#fff')+R(-12,-17,24,4,'#e3e9f2',2)+C(-6,-26,1.500,'#aeb9cc',N),146,200)+
 H('r:house:mirrors','Mirrors',C(0,0,8.500,'#ffd24a')+C(0,0,6,'#cfeefa','stroke-width="1.3"')+S('M-4 2L3 -5l2 2L-2 5Z',.8,'#fff'),169,160)+
 H('i:sink','Sink',P('M-10 -24h20q0 9-7 10v14h-6v-14q-7-1-7-10Z','#fff')+L('M0 -24v-5h4',2.2,'#5b6a86'),169,200)+
 H('i:bathtub','Bathtub',P('M-15 -20h30q0 15-7 16h-16q-7-1-7-16Z','#fff')+R(-17,-23,34,4,'#eef3fa',2)+L('M-9 -4l-2 4M9 -4l2 4',2.600,'#c99a35')+rep(4,i=>C(-9+i*6,-25-(i%2)*3,4,'#e6fbff','stroke-width="1.200"'))+L('M15 -23v-9h-5',2.200,'#5b6a86'),189,200,.96)+
 /* ---- bedroom ---- */
 H('i:wardrobe','Wardrobe',R(-17,-60,34,57,'#a5623a',2)+R(-20,-64,40,6,'#8a4f2c',2)+L('M0 -58v55')+R(-13,-54,10,45,'#c07a48',1,'stroke-width="1.300"')+R(3,-54,10,45,'#c07a48',1,'stroke-width="1.300"')+C(-2.500,-30,1.400,'#ffd24a',N)+C(2.500,-30,1.400,'#ffd24a',N)+L('M-14 -3v3M14 -3v3',3),236,200)+
 H('i:clight','Ceiling light',L('M0 0v9',2)+P('M-9 17q0-9 9-9t9 9Z','#f0664f')+E(0,18,5,2.500,'#ffe48a','stroke-width="1.200"')+S('M-8 20L-24 54H24L8 20Z',.18,'#fff3b8'),300,110)+
 H('i:bed','Bed',R(-38,-40,7,40,'#8a4f2c',3)+R(34,-24,6,24,'#8a4f2c',2)+R(-32,-16,68,10,'#a5623a')+R(-32,-24,67,10,'#fff',3)+R(-30,-31,20,10,'#fdf6e3',4)+P('M-10 -26q24-4 45 0v14q-22 3-45 0Z','#4c78c9')+L('M4 -28v15M19 -28v15',1.200,'#dfe9ff')+L('M-10 -26v14',1.400),312,200,1.12)+
 H('i:nightstand','Nightstand',R(-8,-17,16,14,'#c07a48',1)+L('M-8 -10h16')+C(0,-13,1.200,'#ffd24a',N)+C(0,-6.500,1.200,'#ffd24a',N)+L('M-6 -3v3M6 -3v3',2.200),374,200)+
 H('i:mlampt','Table lamp',L('M0 0v-8',2.400)+P('M-7 -8h14l-4 -10h-6Z','#ffe48a')+R(-4,-1.500,8,2,'#2c2747',1,'stroke-width="1"'),374,182)+
 H('r:house:paintings','Paintings',R(-12,-12,24,24,'#ffd24a',1)+R(-8.500,-8.500,17,17,'#7fc7e8',0,'stroke-width="1.300"')+P('M-8.500 8.500V3l6-7 5 6 3-3 3 4v5.500Z','#4b9440','stroke-width="1"')+C(4,-4.500,2,'#ffe48a',N),272,143)+
 H('r:house:houseplants','House plants',P('M-7 -13h14l-2 13h-10Z','#e07a4a')+rep(5,i=>`<g transform="rotate(${-52+i*26} 0 -13)">${P('M0 -13q-5 -12 0 -23q5 11 0 23Z','#4fa85a','stroke-width="1.300"')}</g>`),395,200)+
 /* ---- kitchen ---- */
 H('i:fridge','Fridge',R(-12,-56,24,54,'#dfe8ef',4)+L('M-12 -36h24')+L('M7 -50v9M7 -31v12',2.400,'#5b6a86')+R(-9,-2,4,2,'#2c2747')+R(5,-2,4,2,'#2c2747')+S('M-9 -53h5v48h-5Z',.5,'#fff'),114,296)+
 H('i:cupboard','Cupboard',rep(2,i=>R(-22+i*22,-9,22,18,'#4c9f8d',1)+R(-18+i*22,-6,14,12,'#5fb5a2',1,'stroke-width="1.200"')+C(-2+i*4,4,1.200,'#ffd24a',N)),158,225)+
 H('i:kcounter','Kitchen counter',R(-16,-25,32,25,'#4c9f8d',1)+R(-18,-29,36,5,'#f4ead4',1)+L('M0 -24v24M-5 -14v5M5 -14v5',1.500),147,296)+
 H('i:microwave','Microwave',R(-10,-13,20,13,'#e6dff2',2)+R(-7,-10,11,7,'#2c2747',1,'stroke-width="1.100"')+C(7,-8,1.200,'#f0664f',N)+C(7,-4.500,1.200,'#7ee06a',N),146,267)+
 H('i:stove','Stove',R(-13,-28,26,28,'#f0664f',2)+R(-9,-17,18,12,'#2c2747',2,'stroke-width="1.300"')+R(-6,-14,12,6,'#ffb347',1,N)+rep(3,i=>C(-7+i*7,-22.500,1.700,'#fff','stroke-width="1"'))+R(-14,-31,28,4,'#2c2747',1)+P('M-7 -31v-8h12v8Z','#aeb9cc','stroke-width="1.400"')+L('M5 -37h7',2.200)+L('M-3 -42q3-3 0-6M3 -42q3-3 0-6',1.500,'#fff'),177,296)+
 H('i:chair','Chair',R(-5.500,-14,11,4,'#c07a48',1)+R(-7.500,-31,4,31,'#a5623a',1)+R(3,-11,3.500,11,'#a5623a',1),200,296)+
 H('i:table','Table',R(-15,-22,30,5,'#d6995a',2)+L('M-10 -17v17M10 -17v17',3.400)+L('M-10 -17v17M10 -17v17',1.400,'#c07a48')+E(0,-23.500,7,2.200,'#fff','stroke-width="1.200"')+C(-2,-26,2.600,'#f0664f','stroke-width="1"')+C(2.500,-26,2.600,'#7ee06a','stroke-width="1"'),219,296)+
 /* ---- stairs ---- */
 H('r:house:stairs','Stairs & bridges',P('M242 296V286h9v-11h9v-11h9v-11h9v-11h9v-11h9v-12h0v77Z','#c07a48')+rep(6,i=>R(241+i*9,284-i*11,10.500,3.500,'#f0c890',1,'stroke-width="1.200"'))+L('M243 262L295 200',3.400)+L('M243 262L295 200',1.300,'#ffd24a')+L('M248 257v26M266 235v26M284 213v26',1.500))+
 /* ---- living room ---- */
 H('i:tvset','Television',R(-13,-9,26,9,'#8a4f2c',1)+R(-15,-29,30,19,'#2c2747',3)+R(-12,-26,24,13,'#7fd9f2',1,'stroke-width="1.200"')+S('M-10 -25h8l-8 9Z',.6,'#fff')+L('M-5 -29l-5-8M5 -29l5-8',1.600),317,296)+
 H('i:sofa2','Sofa',R(-22,-29,44,20,'#e0567f',6)+R(-18,-16,36,10,'#f27a9c',3)+R(-27,-21,11,18,'#c9406a',5)+R(16,-21,11,18,'#c9406a',5)+L('M0 -16v10')+L('M-20 -3v3M20 -3v3',3),366,296)+
 H('i:mlampf','Floor lamp',L('M0 0v-46',2.600)+E(0,-1,6,2,'#2c2747','stroke-width="1"')+P('M-9 -44h18l-5 -13h-8Z','#ffe48a'),401,296)+
 H('i:jukebox','Jukebox',P('M-9 0v-25q0-10 9-10t9 10v25Z','#8f5bd6')+P('M-6 -14v-10q0-7 6-7t6 7v10Z','#ffd24a','stroke-width="1.200"')+L('M-6 -10h12M-6 -6h12',1.400,'#7ff6ff'),340,296,.9)+
 H('t:fence','Fences',rep(5,i=>P(`M${578+i*13} ${320+i}v-27l4.500-6 4.500 6v27Z`,'#fdf6e3','stroke-width="1.600"'))+L('M574 303h68M574 313h68',3.200)+L('M575 303h66M575 313h66',1,'#fdf6e3'))+
 H('r:house:gardenplants','Garden plants',rep(3,i=>C(24+i*17,312-(i%2)*6,13,['#4fa85a','#5fbf6a','#458f50'][i]))+C(20,308,2.600,'#ffd24a',N)+C(40,302,2.600,'#ff8fb4',N)+C(56,309,2.600,'#fff',N)+L('M12 324h58',2));}

/* ================= the garden ================= */
function garden(){
 const crop=(x,y,k)=>k===0?L(`M${x} ${y}v-15`,2,'#c99a35')+rep(3,i=>E(x-(i%2?2:-2),y-9-i*4,2.200,3.200,'#ffd24a','stroke-width="1"')):k===1?P(`M${x-1.500} ${y-4}l1.500 7 1.500-7Z`,'#ff9a3c','stroke-width="1"')+L(`M${x} ${y-4}l-4-8M${x} ${y-4}v-10M${x} ${y-4}l4-8`,1.700,'#3f9a4a'):E(x,y-3,6,5,'#ff8a3c','stroke-width="1.300"')+L(`M${x} ${y-8}v-3M${x-2.500} ${y-7}q-1 4 0 8M${x+2.500} ${y-7}q1 4 0 8`,1.100);
 return sky('bmS2','#2b4f9a','#6fb4e0','#ffe2a8',19)+moon(70,46,22,'#ffb0c8','#e07a9c','#fff0c0')+moon(566,34,11,'#b8a0ff','#8a6fe0')+
 P('M-10 232Q120 168 300 214Q480 214 650 176V350H-10Z','#8fcf6a')+H('t:level','Raise & lower',P('M-10 226Q70 184 160 196Q240 214 300 214L250 246L-10 262Z','#79bf58')+L('M150 210q30-4 60 4M170 222q30-2 56 4',1.500,'#5fa544'))+
 P('M-10 262Q300 206 650 246V350H-10Z','#6fbc50')+P('M-10 312Q320 280 650 306V350H-10Z','#559f40',N)+
 /* road and car behind */
 H('r:house:road','Road',P('M356 210Q490 176 650 182V212Q490 208 372 238Z','#4a4658')+L('M374 224Q490 192 640 197',2.200,'#fff3c4').replace('/>',' stroke-dasharray="12 9"/>'))+
 H('r:house:cars','Cars',P('M-31 -7q0-10 12-12 6-12 21-12t21 13q9 1 9 11Z','#f08a2c')+P('M-15 -19q5-8 14-8v8ZM2 -27q10 0 14 9l-14-1Z','#cfeefa','stroke-width="1.400"')+L('M-30 -9H31',1.300)+[-17,18].map(x=>C(x,-5,7,'#2c2747')+C(x,-5,3,'#e6dff2','stroke-width="1"')).join('')+C(-28,-12,2.200,'#ffe48a','stroke-width="1"'),486,206,1.35)+
 H('r:house:rockets','Rockets',R(-26,-5,52,5,'#aeb9cc',1)+P('M-11 -10q-6-34 11-58q17 24 11 58Z','#f7efe0')+P('M-7.500 -50q3-10 7.500-18q4.500 8 7.500 18Z','#f0664f')+C(0,-36,5,'#7fd9f2')+P('M-11 -22l-9 14v6l9-7ZM11 -22l9 14v6l-9-7Z','#f0664f')+R(-6,-11,12,5,'#5b6a86',1),590,184,1.45)+
 /* trees */
 H('i:gtree','Tree',P('M-5 0q3-18 0-36h10q-3 18 0 36Z','#a5623a')+C(-15,-42,15,'#4fa85a')+C(15,-42,15,'#458f50')+C(0,-58,18,'#5fbf6a')+C(0,-40,14,'#4fa85a',N)+rep(4,i=>C(-15+i*10,-46-(i%2)*11,2.600,'#f0664f','stroke-width="1"')),44,250,1.5)+
 H('i:pine','Pine',R(-4,-12,8,12,'#a5623a')+P('M-20 -10L0 -40L20 -10Z','#2f7f5a')+P('M-16 -28L0 -56L16 -28Z','#3a9468')+P('M-11 -46L0 -70L11 -46Z','#46a878'),112,232,1.45)+
 /* pool */
 P('M196 236q30 24 4 52t-8 60h54q-12-30 12-58t-12-54Z','#3aa0d8')+H('r:house:stairs','Stairs & bridges',P('M-44 2q44-36 88 0l-4 7q-40-26-80 0Z','#c07a48')+L('M-34 -6v-15M-18 -14v-15M0 -17v-15M18 -14v-15M34 -6v-15',2.600)+L('M-38 -19q38-27 76 0',3)+L('M-38 2q38-26 76 0',1.200,'#f0c890'),222,300,1.2)+
 H('r:house:gardenplants','Garden plants',R(-12,-4,24,4,'#e07a4a',1)+L('M0 -4v-8',3)+C(0,-19,8.500,'#4fa85a')+C(0,-33,6.500,'#5fbf6a')+C(0,-43,4.500,'#4fa85a'),128,274,1.25)+
 H('r:house:sports','Sports',E(0,0,11,3,'#3f4a63')+R(-2.2,-62,4.4,62,'#8f9bb0',1,'stroke-width="1.800"')+R(-19,-86,38,26,'#fffaf0',2)+R(-7,-76,14,10,'none',0,'stroke="#e0453f" stroke-width="2"')+L('M-8 -61L-5 -47H5L8 -61M-3 -61L0 -47L3 -61M-7 -54H7',1.3)+E(0,-61,9,2.4,'none','stroke="#f08a2c" stroke-width="2.600"')+C(17,-6,7,'#f08a2c')+L('M10 -6h14M17 -13v14M12 -11q5 5 0 10M22 -11q-5 5 0 10',1.1),226,227,.95)+
 H('r:house:fountains','Fountains',E(0,-4,32,8,'#c3bdcc')+E(0,-7,27,5.500,'#5fc4ec','stroke-width="1.400"')+R(-4,-30,8,23,'#d9d3e2',2)+E(0,-30,15,4.500,'#c3bdcc')+E(0,-31.500,11,2.600,'#5fc4ec','stroke-width="1.100"')+L('M0 -32v-13M0 -45q-9-3-12 11M0 -45q9-3 12 11M-13 -29q-7 6-7 19M13 -29q7 6 7 19',2,'#bfeeff'),330,262,1.45)+
 H('i:flag','Flag',L('M0 0v-70',3.200)+C(0,-72,2.800,'#ffd24a','stroke-width="1.200"')+P('M2 -68q12-6 22 0t20 0v24q-10 6-20 0t-22 0Z','#fff')+rep(3,i=>P(`M2 ${-64+i*8}q12-6 22 0t20 0v3.500q-10 6-20 0t-22 0Z`,'#e0453f',N))+P('M2 -68q8-4 16-2v11q-8-2-16 1Z','#3a5fc0','stroke-width="1.200"'),396,240,1.25)+
 H('i:statue','Statue',R(-13,-10,26,10,'#aaa4b8',1)+R(-10,-15,20,6,'#c3bdcc',1)+P('M-6 -15q-2-14 0-22q-7-3-4-12l3 6q3-3 7-3t7-6l4-7q3 8-4 14q2 16 0 30Z','#d9d3e2')+C(0,-50,5.500,'#d9d3e2'),276,238,1.2)+
 H('i:well','Well',R(-15,-16,30,16,'#aaa4b8',2)+L('M-15 -8h30M-6 -16v8M6 -16v8M-10 -8v8M1 -8v8M10 -8v8',1.200)+L('M-12 -16v-20M12 -16v-20',3)+P('M-20 -34L0 -50L20 -34Z','#c9483f')+L('M0 -36v12',1.400)+R(-4,-25,8,7,'#a5623a',1,'stroke-width="1.300"'),168,262,1.35)+
 H('i:flowers','Flowers',rep(5,i=>L(`M${-14+i*7} 0v${-9-(i%2)*4}`,2,'#3f9a4a')+C(-14+i*7,-12-(i%2)*4,4,['#ff8fb4','#ffd24a','#fff','#b79bff','#ff7a6b'][i],'stroke-width="1.300"')+C(-14+i*7,-12-(i%2)*4,1.300,'#14112b',N)),58,276,1.35)+
 H('i:campfire','Campfire',L('M-11 0L10 -6M11 0L-10 -6',5)+L('M-10 0L9 -5.500M10 0L-9 -5.500',2.400,'#a5623a')+P('M-8 -6q-2-9 4-13q0 5 3 6q0-8 4-12q7 9 5 15q-1 5-7 5t-9-1Z','#ff9a3c')+P('M-3 -6q-1-5 3-8q4 4 3 8Z','#ffe48a',N),50,322,1.5)+
 H('i:bench','Bench',R(-18,-10,36,4,'#d6995a',1)+R(-18,-21,36,4,'#d6995a',1)+R(-18,-16,36,3.500,'#d6995a',1)+L('M-14 -21v21M14 -21v21',2.600),120,322,1.45)+
 H('r:house:party','Party',R(-20,-15,40,5,'#fff',1)+P('M-19 -10h38v5q-5 5-9.500 0t-9.500 0-9.500 0-9.500 0Z','#ff8fb4')+L('M-15 -6v6M15 -6v6',2.400)+R(-6,-22,12,7,'#fdf6e3',1,'stroke-width="1.300"')+L('M0 -22v-4',1.600,'#f0664f')+rep(3,i=>L(`M17 -15q${-2+i*3}-12 ${-7+i*8}-22`,1.100)+E(10+i*8,-43+(i%2)*-5,5.500,7,['#ff7a6b','#7fd9f2','#ffd24a'][i],'stroke-width="1.400"')),356,330,1.45)+
 H('i:telescope','Telescope',L('M0 -14l-9 14M0 -14l9 14M0 -14v14',2.200)+`<g transform="rotate(-32 0 -17)">${R(-14,-21,24,8,'#4c78c9',2)+R(9,-23,7,12,'#ffd24a',1)}</g>`,292,328,1.4)+
 /* the farm */
 H('r:house:farm','Farm',P('M424 336L452 280H650V336Z','#8a5a33')+L('M446 296H640M436 316H640',2,'#6e4526')+rep(8,i=>G(470+i*23,294,crop(0,0,0),1.35))+rep(8,i=>G(458+i*25,315,crop(0,0,1),1.4))+rep(7,i=>G(450+i*29,334,crop(0,0,2),1.35)))+
 H('i:scarecrow','Scarecrow',L('M0 0v-34M-14 -25h28',3)+P('M-9 -28h18l2 17h-22Z','#4c78c9')+L('M-14 -25h6M8 -25h6',5,'#4c78c9')+C(0,-34,5.500,'#f0c890')+P('M-9 -37h18l-4-8h-10Z','#a5623a'),560,276,1.35)+
 H('i:coop','Chicken coop',R(-17,-20,34,16,'#d9584c',1)+L('M-8 -20v16M8 -20v16',1.200)+P('M-21 -19L0 -34L21 -19Z','#f4ead4')+R(-5,-16,10,12,'#2c2747',4,'stroke-width="1.400"')+L('M-13 -4v4M13 -4v4',2.600)+L('M5 -4l9 5',2.200),610,268,1.3)+
 H('i:chicken','Chicken',P('M-8 -7q-4-5-4-10q5 4 8 4q2 0 3-4q1-4 5-4t4 5q0 10-8 10t-8-1Z','#fff')+P('M8 -13l5 1.500l-5 1.500Z','#ff9a3c','stroke-width="1"')+P('M1 -21q1-4 3-1q2-3 3 1Z','#e0453f','stroke-width="1"')+L('M-2 -5v5M2 -5v5',1.500,'#c97a1c'),400,332,1.6)+
 H('r:house:lights','Lights & signs',L('M0 0v-46',3.400)+P('M-8 -46h16l-2.500-14h-11Z','#ffe48a')+P('M-10 -60L0 -69L10 -60Z','#2c2747')+C(0,-52,15,'#ffe48a','stroke="none" opacity=".3"'),444,268,1.35);}

/* ================= the town: every other kind of thing has its house here ================= */
function town(){
 const win=(x,y,n,m,dx,dy,w,h,f,f2)=>rep(m,j=>rep(n,i=>R(x+i*dx,y+j*dy,w,h,(i*3+j*5)%4?f:f2,0,'stroke-width="1"')));
 const awn=(x,y,w,a,b)=>{const n=Math.round(w/9),q=w/n;return rep(n,i=>P(`M${(x+i*q).toFixed(1)} ${y}h${q.toFixed(1)}v8q-${(q/2).toFixed(1)} 6-${q.toFixed(1)} 0Z`,i%2?a:b,'stroke-width="1.200"'));};
 const sign=(x,y,w,t,f,c='#fff')=>R(x-w/2,y-7,w,13,f,3,'stroke-width="1.600"')+`<text x="${x}" y="${y+3}" text-anchor="middle" font-size="9.500" font-weight="700" fill="${c}" stroke="none">${t}</text>`;
 return sky('bmS3','#160f3a','#43307f','#e0709a',31)+moon(320,30,15,'#ffe48a','#e0b84a')+moon(560,60,10,'#7fd3e0','#4aa3b8','#ffb0c8')+
 /* neon city, far behind */
 H('c:city','Neon City',R(236,92,30,190,'#2a2060')+R(262,56,34,226,'#352a78')+R(292,104,32,180,'#241b56')+win(241,100,3,12,8,13,4.500,7,'#ff5fd2','#7ff6ff')+win(267,66,3,15,9,13,5,7,'#7ff6ff','#ffd24a')+win(297,112,3,11,9,13,5,7,'#b79bff','#ff5fd2')+L('M279 56V36',2.200)+C(279,34,2.600,'#ff5f7a','stroke-width="1"')+R(262,150,34,15,'#14112b',2)+L('M267 157q5-6 10 0t10 0h5',2,'#3cff9a'))+
 /* magic */
 H('c:magic','Magic',P('M352 270l5-86h34l5 86Z','#7a5bb8')+L('M356 210h38M354 232h41M353 252h43M366 184v26M381 210v22M367 232v20',1.200)+P('M346 186L374 118L402 186Z','#4a3fa8')+C(374,114,3.400,'#ffd24a','stroke-width="1.300"')+P('M366 240v-13q0-8 8-8t8 8v13Z','#ffe48a')+P('M371 156l1.600-4.500 1.600 4.500 4.500 1.600-4.500 1.600-1.600 4.500-1.600-4.500-4.500-1.600Z','#ffd24a','stroke-width="1"')+E(418,244,13,20,'#2a2060')+E(418,244,9,15.500,'#8f6bff','stroke-width="1.200"')+L('M418 233q7 4 4 11t-7 5-1-8',1.800,'#d9c8ff')+R(404,262,28,6,'#aaa4b8',1))+
 /* the park */
 H('r:manage:mgpark','Theme park',L('M197 270L176 206L155 270',3.600)+C(176,206,37,'none','stroke-width="4.500"')+`<circle cx="176" cy="206" r="37" fill="none" stroke="#ffd24a" stroke-width="1.800"/>`+L(rep(4,i=>{const a=i*Math.PI/4,c=Math.cos(a)*37,s=Math.sin(a)*37;return`M${(176-c).toFixed(1)} ${(206-s).toFixed(1)}L${(176+c).toFixed(1)} ${(206+s).toFixed(1)}`;}),1.500)+rep(8,i=>{const a=i*Math.PI/4+.39,x=176+Math.cos(a)*37,y=206+Math.sin(a)*37;return P(`M${(x-6).toFixed(1)} ${y.toFixed(1)}h12l-2 8h-8Z`,['#ff7a6b','#7fd9f2','#ffd24a','#7ee06a'][i%4],'stroke-width="1.300"');})+C(176,206,5,'#f0664f'))+
 ground('#5a6b8f','#465578')+
 /* mine */
 H('c:mining','Mining',P('M-10 316Q-6 222 44 216Q96 212 112 306Z','#8d7f94')+L('M10 244l14 10-4 14M70 228l-8 16 12 12M94 258l-10 12',1.500)+P('M30 306v-32q0-21 21-21t21 21v32Z','#1c1833')+L('M28 306v-34M74 306v-34M24 270h54',5.500)+L('M28 306v-34M74 306v-34M24 270h54',2.600,'#c07a48')+C(51,260,3.400,'#ffe48a','stroke-width="1.200"')+L('M34 312L50 296M68 314L56 296M36 308h28M42 302h16',1.700)+P('M36 296h28l-4 11h-20Z','#5b6a86')+P('M39 296l5-7 5 4 5-6 7 9Z','#7ff6ff','stroke-width="1.200"')+C(43,308,2.800,'#2c2747')+C(57,308,2.800,'#2c2747')+P('M88 296l5-13 6 9 5-6 3 15Z','#b79bff','stroke-width="1.300"'))+
 /* supply */
 H('c:supply','Supply',R(-17,-17,17,17,'#d6995a',1)+R(1,-17,17,17,'#c98a4b',1)+R(-8,-33,17,16,'#e0ab6c',1)+L('M-17 -17l17 17M1 -17l17 17M-8 -33l17 16',1.300)+L('M-22 0h45M-20 4h41',2.800)+L('M26 2V-20q0-6 6-6h6',7)+L('M26 2V-20q0-6 6-6h6',3.600,'#5fa8c4'),134,312)+
 /* factory */
 H('c:factory','Factory',R(486,152,17,70,'#b9584a')+R(510,168,15,54,'#a84c40')+L('M486 166h17M510 181h15',4,'#f4ead4')+`<g fill="#d9d0ee" opacity=".85" stroke="none"><circle cx="498" cy="142" r="8"/><circle cx="508" cy="130" r="10"/><circle cx="523" cy="156" r="7"/><circle cx="533" cy="146" r="8"/></g>`+P('M462 290V222l22-16v16l22-16v16l22-16v16l22-16v84Z','#c9705a')+L('M462 238h88M462 254h88M462 270h88',1,'#9c4a3a')+rep(3,i=>R(470+i*26,230,17,15,'#ffe48a',1)+L(`M${478.500+i*26} 230v15M${470+i*26} 237.500h17`,1.300))+R(504,258,26,32,'#2c2747',1)+L('M504 265h26M504 272h26M504 279h26',1.300,'#5b6a86')+R(462,281,46,6,'#2c2747',3)+rep(3,i=>R(467+i*14,273,8,8,['#aeb9cc','#ff9a3c','#7ff6ff'][i],1,'stroke-width="1.200"'))+rep(4,i=>C(468+i*11,284,1.700,'#aeb9cc',N)))+
 /* Inkwell: ink on paper, no colour */
 H('c:cartoon','Cartoon',P('M566 296q-6-46 0-78q26-8 52 0q6 40 0 78Z','#f1ede2')+P('M558 222q34-44 68 0q-34-14-68 0Z','#2a2725')+P('M572 246q7-9 14 0v12h-14ZM598 246q7-9 14 0v12h-14Z','#2a2725')+L('M579 242v16M572 251h14M605 242v16M598 251h14',1.300,'#f1ede2')+P('M583 296v-20q0-9 9-9t9 9v20Z','#8d867a')+C(598,283,1.500,'#14112b',N)+L('M614 208q14-6 9-19t8-14',2.400)+L('M626 296v-36q0-8 7-8',2.600)+C(633,256,4,'#f1ede2'))+
 /* the street: restaurant, hotel, store, zoo */
 H('r:manage:mgfood','Restaurant',R(196,238,66,66,'#f3c667')+R(196,230,66,9,'#c9483f',1)+awn(198,253,62,'#fff','#e0453f')+R(203,270,22,20,'#ffe48a',1)+P('M208 290v-9h12v9Z','#fff','stroke-width="1.100"')+P('M234 304v-31q0-3 3-3h13q3 0 3 3v31Z','#8a4f2c')+C(249,288,1.500,'#ffd24a',N)+sign(229,246,50,'DINER','#2c2747','#ffd24a'))+
 H('r:manage:mghot','Hotel',R(270,206,58,100,'#6aa0c9')+R(265,200,68,8,'#f4ead4',2)+win(277,222,3,3,17,18,10,12,'#ffe48a','#39577a')+P('M290 306v-24h18v24Z','#8a4f2c')+L('M299 282v24')+awn(284,276,30,'#fff','#3a5fc0')+sign(299,213,42,'HOTEL','#c9406a'))+
 H('r:manage:mgsto','Store',R(336,246,62,60,'#8fd3a8')+P('M332 248h70l-5-12h-60Z','#4c9f8d')+awn(336,258,62,'#fff','#4c9f8d')+R(342,274,28,22,'#dff6ff',1)+R(346,286,6,10,'#ff7a6b',0,'stroke-width="1.100"')+R(354,283,6,13,'#ffd24a',0,'stroke-width="1.100"')+C(365,291,4,'#7fd9f2','stroke-width="1.100"')+R(376,274,16,32,'#357a68',1)+R(379,278,10,14,'#ffe48a',1,'stroke-width="1.100"')+sign(367,250,42,'STORE','#2c2747','#7ff6ff'))+
 H('r:manage:mgzo','Zoo',R(405,250,9,56,'#c07a48',1)+R(446,250,9,56,'#c07a48',1)+P('M402 252q28-22 56 0v-9q-28-22-56 0Z','#ffd24a')+`<text x="430" y="247" text-anchor="middle" font-size="10" font-weight="700" fill="#14112b" stroke="none">ZOO</text>`+L('M419 306v-34M425 306v-38M431 306v-39M437 306v-38M442 306v-34M414 292h32',2)+P('M418 300q-1-9 5-11q-1-5 3-5q5 1 4 6q5 3 4 10Z','#2c2747','stroke-width="1.200"')+E(425,297,2.600,4,'#fff',N))+
 H('r:house:lights','Lights & signs',L('M0 0v-40q0-7-7-7',3)+P('M-12 -47h10l-1.500 9h-7Z','#ffe48a','stroke-width="1.400"')+C(-7,-40,12,'#ffe48a','stroke="none" opacity=".3"'),188,318)+
 H('r:house:road','Road',P('M170 316Q320 298 470 312L480 330Q320 314 160 334Z','#3a3648')+L('M176 324Q320 306 470 321',2,'#fff3c4').replace('/>',' stroke-dasharray="10 8"/>'))+
 /* what stands behind the works */H('r:factory:fpower','Power',L('M0 0v-52',3.400)+rep(3,i=>`<g transform="rotate(${i*120+14} 0 -53)">${P('M-2.500 -53q-4-15 1-29q6 13 4 29Z','#f7efe0','stroke-width="1.300"')}</g>`)+C(0,-53,3.200,'#f0664f','stroke-width="1.300"'),446,238);}
BMN.SCN=[['house','House',house],['garden','Garden',garden],['town','Town',town]];
}
