/* Farolito in the studio: FV(cols, [[ex,ey,ez, tx,ty,tz, fov], ...], setup, name) → sheet; places in his nest's metres */
(()=>{window.FARP=()=>{if(!DRG.P){DRG.P=new Pup(FOLK.farolito,{});for(const m of[DRG.P.m,DRG.P.i]){m.boundingSphere.center.set(0,0,0);m.boundingSphere.radius=16;}magG().add(DRG.P.g);drgCurl();}return DRG.P;};
window.FSTEP=(n,f)=>{const P=FARP();for(let i=0;i<n;i++){P.rest(P.T);if(f)f(P.T,P,i);P.step(1/30);}};
window.FV=(cols,L,w=640,h=420)=>{const rows=Math.ceil(L.length/cols);SHEET(cols,rows,w,h);for(const[ex,ey,ez,tx,ty,tz,fov=45,name='']of L)PUTC(W3(drgN(ex,ez,ey),drgN(tx,tz,ty),w,h,fov,{}),name);return SOUT();};return 'farv';})()
