/* ---------- the new enclosures in the shop ---------- (13zx-biz-zoo-2xmenu) every entry of ZOX.P becomes a thing with its styles. A style is drawn a part at a time ahead of use (warm), its animals' skins as well: nothing stops when one is placed. */
{
const V3=THREE.Vector3;
for(const id in ZOX.P){const D=ZOX.P[id];D.id=id;for(const k in D.st)D.st[k].id=k;
 ZOX.item(id,D.name,D.price,{rad:D.S*.63,bp:D.bp||{wood:18,rock:12,iron:4}});
 const F=D.S,make=q=>(rec,L)=>{const g=new THREE.Group(),key=id+'_'+q.id;if(!MGC[key])for(const _ of BZ.geo(key,K=>q.draw(K)));mgAdd(g,key,null);mgPick(g,[F,D.pick||1.15,F],...(q.pick||[]));
   if(rec&&rec.p&&!rec.lot){const m=mgAdd(g,'foot'+id,K=>K.box(F-.06,1.04,F-.06,bm(BM.ashlar,0xb8a88c),{y:-1.0}));m.castShadow=false;}
   const Z=new ZOX.Pen(g,D,q,L||{}),mv=q.more?q.more(g,(n,x,y,z,to=g)=>{const k=key+n;if(!MGC[k])for(const _ of BZ.geo(k,q.parts[n]));return mgAdd(to,k,null,x,y,z);}):null;g.userData.anim=t=>{if(mv)mv(t);Z.run();};return g;};
 const rows=[['c',D.coatn||'Coat',D.coat[0],D.coat[1],1],...(D.rows||[])];
 zxStyled(id,{ink:0,farAt:60,styles:Object.values(D.st).map(q=>({id:q.id,name:q.name,from:q.from,ink:0,fins:rows,*warm(){const key=id+'_'+q.id;yield*BZ.geo(key,K=>q.draw(K));for(const n in q.parts||{})yield*BZ.geo(key+n,q.parts[n]);for(const k of D.kinds)yield*ZOX.grow(k);},...zxOld(make(q))}))});}
}
