/* the mailbox's styles in one sheet (after r.sh file cat.js): MBSHEET({flag:1,door:.28,n:5}) · MBSHEET(o,['tin','fish']) */
(()=>{window.MBSHEET=(o,only,cols=5)=>{const D=ITEM_BY.mailbox,m0=D.make,mk=function(r,...a){const g=m0.call(D,r,...a);MBX.pose(g.userData.parts,MBX.of(r),o);g.userData.anim=null;return g;};const L=only||D.sty.styles.map(s=>s.id);return CAT(0,L.length,cols,L.map(s=>({id:s,name:'',make:()=>mk({type:'mailbox',lk:{s}})})));};
/* near: MBNEAR('tin',{flag:1,...},[[[x,y,z],distance,angle,up]...]) */
window.MBNEAR=(s,o,V,cols=3)=>{const D=ITEM_BY.mailbox,m0=D.make;D.make=function(r,...a){const g=m0.call(D,r,...a);MBX.pose(g.userData.parts,MBX.of(r),o);return g;};try{return CLOSE('mailbox',{s},V,cols);}finally{D.make=m0;}};return 'ok';})()
