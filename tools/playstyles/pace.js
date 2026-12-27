/* pace.js: one ruler for every playstyle. Load it into the test browser after the virtual clock (tools/headless/vclock.js or tools/worlds/newcomer/vclock.js), before the first step of play.
   PACE.go('miner','plain digging')  starts at minute 0 with what he has now. From then on it samples by itself, once a second of the game's clock (it hangs on frame()).
   PACE.did('dig')                   what he does just now, in one word ('walk','dig','talk','cook','menu','wait','fight',...): kept until the next did(). Films, flights and menus it sees itself.
   PACE.skip(sec)                    adds time a person would need that the bot didn't take (reading, aiming, choosing): honest minutes.
   PACE.note('text')                 a line in the log with the minute.
   PACE.sum()                        the table: every 5 minutes: cash earned, worth of the goods in his bag, both together a minute, XP level, skills, house level, ranks; the times of the first things; how the time was spent; the longest stretch of one and the same thing.
   PACE.raw()                        all of it as JSON (save it as /tmp/ps/<style>-<approach>.json: tools/playstyles/table.py puts them side by side). */
{const K=()=>state?state.credits||0:0,goods=()=>{let w=0;for(const k in profile.res){const n=profile.res[k];if(typeof n==='number'&&n>0)w+=n*(itemWorth(k)||0);}return Math.round(w);},ranks=()=>{const o={};for(const w in PW.W)try{const r=PW.rank(w);if(r>1)o[w]=r;}catch(e){}return o;};
const P=window.PACE={R:null,go(style,how=''){P.R={style,how,t:0,extra:0,S:[],F:{},N:[],D:{},run:[],best:{d:'',n:0},in:0,out:0,c0:K(),cl:K(),g0:goods(),lv0:profile.xp||0,d:'walk',cur:['',0],gain:{}};P.last=performance.now();P.res={...profile.res};P.snap();return'go '+style+' '+how;},
 did(d){if(P.R)P.R.d=d;return d;},skip(s){const R=P.R;if(R){R.t+=s;R.extra+=s;P.spend(R.d,s);}return s;},note(s){const R=P.R;if(R)R.N.push([+(R.t/60).toFixed(1),s]);return s;},
 spend(d,s){const R=P.R;R.D[d]=(R.D[d]||0)+s;if(R.cur[0]===d)R.cur[1]+=s;else R.cur=[d,s];if(R.cur[1]>R.best.n)R.best={d,n:R.cur[1],at:Math.round((R.t-R.cur[1])/60)};},
 first(k){const R=P.R;if(!(k in R.F))R.F[k]=+(R.t/60).toFixed(1);},
 snap(){const R=P.R;R.S.push({m:Math.round(R.t/60),cash:Math.round(K()),in:Math.round(R.in),out:Math.round(R.out),goods:goods(),L:xpLevel(profile.xp||0).L,xp:(profile.xp||0)-R.lv0,sk:Object.keys(profile.skills||{}).length,pts:skillPoints(),house:profile.level||0,ranks:ranks(),at:here()});},
 tick(){const R=P.R;if(!R)return;const n=performance.now(),dt=(n-P.last)/1000;if(dt<1)return;P.last=n;if(dt>120)return;/* a jump of the clock is not play */
  const c=K();if(P.st===state){if(c>R.cl)R.in+=c-R.cl;else R.out+=R.cl-c;}P.st=state;R.cl=c;
  for(const k in profile.res){const a=profile.res[k],b=P.res[k]||0;if(typeof a==='number'&&a>b){R.gain[k]=(R.gain[k]||0)+a-b;P.first('first '+k);}P.res[k]=a;}
  const m=Math.floor(R.t/60);R.t+=dt;const film=!!CIN.on,d=flight?'flight':film?'film':fp&&typeof mousePanel==='function'&&mousePanel()?'menu':R.d;P.spend(d,dt);
  for(const q of[100,1000,1e4,1e5])if(R.in+Math.max(0,goods()-R.g0)>=q)P.first('earned '+q);const L=xpLevel(profile.xp||0).L;for(const q of[2,3,5,8,10,15,20])if(L>=q)P.first('level '+q);const r=ranks();for(const w in r)P.first(w+' rank '+r[w]);P.first('on '+here());
  if(Math.floor(R.t/300)>Math.floor((R.t-dt)/300))P.snap();},
 sum(){const R=P.R;P.snap();let s=`${R.style} · ${R.how} · ${(R.t/60).toFixed(1)} min (${Math.round(R.extra/60)} added)\n min  cash     in    out   goods  ₵/min  Lv sk pts house ranks at\n`,a=null;for(const q of R.S){const v=q.in+q.goods-R.g0;s+=`${q.m} ${q.cash} ${q.in} ${q.out} ${q.goods} ${a&&q.m>a.m?Math.round((v-a.v)/(q.m-a.m)):'-'} ${q.L} ${q.sk} ${q.pts} ${q.house} ${JSON.stringify(q.ranks)} ${q.at}\n`;a={m:q.m,v};}
  const T=R.t||1;s+='time: '+Object.entries(R.D).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+Math.round(v/T*100)+'%').join(', ')+`\nlongest stretch of one thing: ${R.best.d} ${Math.round(R.best.n/60)} min\nfirst: `+Object.entries(R.F).filter(([k])=>!/^first/.test(k)).map(([k,v])=>k+' '+v).join(', ')+'\ngot most: '+Object.entries(R.gain).map(([k,n])=>[k,n,Math.round(n*(itemWorth(k)||0))]).sort((a,b)=>b[2]-a[2]).slice(0,10).map(q=>q.join(' ')).join(', ')+'\n'+R.N.map(q=>q.join(' ')).join('\n');return s;},
 raw(){P.snap();return JSON.stringify(P.R);}};
if(!window.PACEon){window.PACEon=1;const s0=window.STEP;window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){s0(1,dt);try{window.PACE.tick();}catch(e){window.PACEerr=e.stack;}}};}}'pace ready'
