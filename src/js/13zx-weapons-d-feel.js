/* ---------- melee weapons: what a hit looks and sounds like (WPN.FEEL) ----------
   One table for all of them. FEEL[kind]: what flies off where it lands, how long it stops, how the body answers. OF: which weapon is of which kind (a new weapon with no row is a 'blade'). MAT: what somebody is made of adds its own sound and splinters.
     cut  the ink slash, × its size (0 = none) · streak, star, puff, chip  how many, for a light blow (a big one: half as many again) · pow  × the burst · stop  × the short stop when it lands · re, big  how the body answers a light and a big blow (WPF.react: nod, lean, spin) · snd  a sound of its own on top
   WPN.marks(E,p,{W,id,big,ko,bl (blocked),dir,roll,stun,up}) draws it, WPN.matSnd(E,big) the sound of what was hit, WPN.matOf(E) → its row in MAT. An enemy says what it's made of with `mat` on itself or on the entry in ENEMIES; else it's worked out here.
   Everything goes through WPN.bits (one draw a shape). The weapon's own `cut`, `star`, `powC`, `cutC`, `pow`, `sound` still count. */
{
const rr=(a,b)=>a+Math.random()*(b-a);
WPN.FEEL={
 blade:{cut:.95,streak:4,star:0,puff:0,pow:1,stop:1,re:'nod',big:'lean'},
 great:{cut:1.35,streak:6,star:0,puff:3,pow:1.15,stop:1.15,re:'lean',big:'spin'},
 point:{cut:0,streak:6,star:0,puff:0,pow:.85,stop:.9,re:'nod',big:'lean',along:1},
 blunt:{cut:0,streak:0,star:4,puff:2,pow:1.1,stop:1.15,re:'lean',big:'spin'},
 maul:{cut:0,streak:4,star:7,puff:6,pow:1.15,stop:1.35,re:'lean',big:'lean'},
 glove:{cut:0,streak:0,star:3,puff:4,pow:1.1,stop:1.2,re:'lean',big:'lean',squash:1},
 fist:{cut:0,streak:3,star:2,puff:0,pow:1,stop:.9,re:'nod',big:'lean'},
 chain:{cut:0,streak:3,star:4,puff:1,pow:1,stop:1.1,re:'lean',big:'spin',snd:()=>WPN.snd('spr-rattle',{g:.22,rate:rr(1.15,1.35),dur:.24,at:.03})},
 lash:{cut:.7,streak:5,star:0,puff:1,pow:.9,stop:.8,re:'nod',big:'spin'},
 zap:{cut:0,streak:4,star:2,puff:0,pow:1,stop:.8,re:'nod',big:'nod'},
};
const OF={claymore:'great',nodachi:'great',flamberge:'great',scythe:'great',poleaxe:'great',estoc:'point',kunai:'point',pencil:'point',mace:'blunt',cbat:'blunt',nunchucks:'chain',mangual:'chain',bhammer:'maul',gloves:'glove',knuckles:'fist',whip:'lash',taser:'zap',shround:'blunt',shriot:'glove',shtower:'maul',shenergy:'zap'};
WPN.feelOf=id=>WPN.FEEL[OF[id]||'blade'];
const s2=(n,g,r,at)=>WPN.snd(n,{g,rate:r*rr(.93,1.07),at:at||0});
WPN.MAT={
 flesh:{},
 armour:{bit:'streak',c:'#ffd98a',n:4,snd:k=>{s2('kn-impact-metal-light-000',.26*k,.92);s2('mechanical-latch-heavy',.14*k,1.6);}},
 stone:{bit:'chip',c:'#b4aea2',n:6,snd:k=>{s2('impact-medium-soft',.34*k,1.75);s2('ck-chop',.24*k,.52);}},
 bone:{bit:'chip',c:'#f3ead2',n:5,snd:k=>{s2('ck-chop',.28*k,1.95);s2('ck-chop',.18*k,1.5,.05);}},
 wood:{bit:'chip',c:'#c08a4a',n:5,snd:k=>{s2('ck-chop',.30*k,.82);s2('impact-medium-soft',.22*k,1.5);}},
};
const WOOD=new Set(['dummy','target']),BY={bones:'bone',mimic:'wood',hoax:'wood',gargoyle:'stone'};
WPN.matOf=E=>{const X=E.E||E.grp||E,m=E.mat||(typeof X.mat==='string'?X.mat:null);if(WPN.MAT[m])return WPN.MAT[m];const id=typeof X.id==='string'?X.id:typeof X.kind==='string'?X.kind:'';if(BY[id])return WPN.MAT[BY[id]];if(WOOD.has(id))return WPN.MAT.wood;if(X.kv&&X.role)return WPN.MAT.armour;return WPN.MAT.flesh;};
WPN.matSnd=(E,big)=>{const m=WPN.matOf(E);if(m.snd)m.snd(big?1.25:1);};
WPN.marks=(E,p,o)=>{const W=o.W,K=WPN.feelOf(o.id),big=o.big,q=big?1.5:1,n=x=>Math.round(x*q),d=o.dir;
 WPN.bits('pow',p,1,{size:(big?.62:.42)*(W.pow||1)*K.pow,c:o.bl?'#bcd4ff':W.powC||'#fff3b0'});
 if(o.bl){WPN.bits('streak',p,7,{c:'#ffe9a8',spd:5,size:.16});return;}
 if(K.cut&&W.cut!==0)WPN.bits('cut',p,1,{size:(big?1.25:.95)*K.cut,roll:o.roll||0,c:W.cutC||'#ffffff'});
 if(K.streak)WPN.bits('streak',p,n(K.streak),{c:W.cutC||W.powC||'#ffffff',spd:K.along?7:5,size:.15,dir:K.along?d:undefined});
 if(K.star||o.stun>.8)WPN.bits('star',p,Math.max(n(K.star),o.stun>.8?5:0),{up:3,spd:2.4,size:big?.15:.12});
 if(K.puff)WPN.bits('puff',p,n(K.puff),{spd:2.2,up:.6,size:big?.26:.18,life:.45});
 const m=WPN.matOf(E);if(m.bit)WPN.bits(m.bit,p,n(m.n),{c:m.c,spd:3.6,up:2.4,size:.08});
 if(K.snd)K.snd();
 if(!o.ko){if(K.squash&&big)WPF.squash(E);else if(!(o.up>=4))/* those are thrown up (WPF.toss) */WPF.react(E,big?K.big:K.re,d,.75+.5*(W.weight||.5));}};
/* ---- where the metal comes from when you go to the War Zone before the mines ---- a beaten soldier's armour: iron, now and then copper; a captain gives more, and gold. (The four strongest weapons need a star metal: the Champion, the Maze's chests.) */
if(typeof WZ!=='undefined'&&WZ.on)WZ.on('down',E=>{if(CREATIVE||E.ally)return;const c=E.role==='cap'||E.role==='fat',o={iron:c?1:Math.random()<.22?1:0,copper:Math.random()<(c?.5:.1)?1:0,gold:c&&Math.random()<.35?1:0},k=buffMul('loot'),t=[];for(const q in o){const n=Math.floor(o[q]*k+(o[q]?Math.random()*.99:0));if(n>0){profile.res[q]=(profile.res[q]||0)+n;t.push('+'+n+' '+q);}}if(t.length){PW.float(E.p.clone().multiplyScalar(R+1.2),t.join('  '),'#d8dde6');hotSig='';}});
}
