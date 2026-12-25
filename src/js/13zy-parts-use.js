/* ---------- the big machines in the menu and the skill tree ---------- (13zx-machines.js makes them, 13zw-parts.js says what they make)
   The small Fabricator and Combiner (one tile) are only in old saves, storages and blueprints now: they go on working as before, but nobody can buy one. */
{const no=new Set(['ffab','fcomb']);ITEM_BY.ffab.name='Small fabricator';ITEM_BY.fcomb.name='Small combiner';for(const k of no)ITEM_BY[k].hide=1;
 const OR=['bdrill','bpump','bsmelt','bfab','brefi','bcomb','bmanu'],B=BROOMS.factory.find(q=>q[0]==='fmach');
 if(B){const io=B[2].filter(k=>!no.has(k)&&!OR.includes(k));B[1]='In & out';B[2]=io;BROOMS.factory.splice(BROOMS.factory.indexOf(B),0,['fbig','Machines',OR.filter(k=>ITEM_BY[k])]);}
 const T=SKILL_TREES.find(t=>t.id==='factory'),N=SKILL_BY.f7,own=['bpump','brefi','bmanu'].filter(k=>ITEM_BY[k]);N.name='Machines';N.items=['bfab','bsmelt','bcomb','bdrill'].filter(k=>ITEM_BY[k]);N.desc='Ore becomes bars, sheets, screws, wire and then advanced parts: an Ore drill, a Smelter, a Fabricator and a Combiner';
 const n={id:'f8',name:'Oil & assembly',cost:1,items:own,desc:'Oil becomes plastic, rubber and rocket fuel, and advanced parts become engines, processors and fusion cores: an Oil pump, a Refinery and an Assembly line',tree:T,prev:'f7'};T.nodes.push(n);SKILL_BY.f8=n;for(const k of own)ITEM_BY[k].skill='f8';
 /* on Mecharis they come with the ranks, as the small ones did. Its own deposits and pumps bring the ore there */
 delete MCF_BR.ffab;delete MCF_BR.fcomb;Object.assign(MCF_BR,{bfab:3,bsmelt:3,bcomb:5,brefi:6,bmanu:8});for(const k of['bdrill','bpump'])if(ITEM_BY[k])ITEM_BY[k].noMec=1;}
