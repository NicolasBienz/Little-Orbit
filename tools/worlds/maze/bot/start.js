/* stand outside a lair's gate, take the weapon, walk in */
window.DOOR=(k,w)=>{if(w==='none')w=null;else profile.res[w]=1;const b=profile.hot||profile.hotbar;b[0]=w;profile.hp=hpMax();const s=LAIR(k);return s+' held '+heldItem()+' pen '+mazePen(fp.p,.4).toFixed(2)+' '+Object.keys(profile).filter(x=>/hot/i.test(x))+' tp '+fp.tp;};
