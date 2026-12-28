/* the ladder's later goals, each reached the way a player reaches it (13n5fd0), after town.js and ladder.js: GOALS() → every goal with what it had when it fell and what it paid. Two, then three businesses stand beside each other; long counts (100, 500 guests, 100 who go on, 15 groups) are set to two before the end and the last ones really come */
(()=>{const W=window,ST=k=>Object.fromEntries(BZV.K[k].roles.slice(0,2).map(r=>[r.id,1])),A=k=>[k,{n:4,nice:1},ST(k)];
W.GOALS=()=>{const out=[],G=()=>bzG(),D=()=>Object.keys(G().d),until=(id,max)=>{const c=state.credits,n=BZV.net||0;let t=0;const before=JSON.stringify(BZV.STEP.find(s=>s[0]===id)[2]());while(!G().d[id]&&t<max){if(W.GKEEP)GKEEP();LRUN(1,.1);t+=1;}out.push(`${id} ${G().d[id]?'reached':'NOT reached'} after ${t} s, before ${before}, next ${BZV.stepNow()?.[0]}, cash +${Math.round(state.credits-c)}`);return G().d[id];};
 delete profile.bzg;TOWN([A('store'),A('hotel')]);for(const q of['mg1','mg2','mg3','mgtb','mgrs','mg4','mg5','mg6'])G().d[q]=1;G().s=1;
 until('mg7',20);G().x=0;W.GKEEP=()=>{for(const k of BZV.ORD)BZV.care[k]=1;};until('mg8',1500);
 const S=bzSave('hotel');S.tot.served+=Math.max(0,97-BZV.servedAll());until('mg9',600);
 /* a group, prepared by its own marks */const grp=k=>{LRUSH(k,0);LDOIT();let t=0;while(BZV.party()&&t++<420)LRUN(1,.1);return t;};
 G().gg=3;const g=grp('hotel');out.push('group through after '+g+' s, well prepared '+G().gg);until('mg10',10);
 S.unl=(S.unl||0);while(BZV.K.hotel.roles.length&&(()=>{let n=0;for(const k in profile.bzn.nhome)n+=profile.bzn.nhome[k].unl||0;return n;})()<4){state.credits+=2e5;if(!bzHire('hotel')&&!bzHire('store'))break;}until('mg11',5);
 const d=JSON.stringify(G());TOWN([A('store'),A('hotel'),['zoo',{n:2,nice:1},ST('zoo')]]);profile.bzg=JSON.parse(d);until('mg12',30);
 G().x=98;until('mg13',400);bzSave('hotel').tot.served+=Math.max(0,497-BZV.servedAll());until('mg14',400);G().gg=14;grp('zoo');until('mg15',10);delete W.GKEEP;return out.join('\n')+'\ndone '+D().length+' of '+BZV.STEP.length;};return'goals';})()
