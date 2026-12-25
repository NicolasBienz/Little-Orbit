window.ROUND=(k,w="mace",secs=200,o={})=>{WAITF(()=>!VIT.down&&profile.hp>0,12);profile.hp=hpMax();NEED.st=100;if(GUN.L[w])for(const k in GUN.L){}if(window.AM0)AM0(w);window.BB&&BB.hp<=0&&(BB=null);const s=DOOR(k,w);TOBOSS(11);WAITF(()=>BB.st==='fight',12);const h=BB.hp;HZ();const r=HAND(secs,o);return r;};

window.AM0=w=>{const D=GUN.L[w];if(D)profile.res[GUN.AMMO[D.ammo][0]]=400;};