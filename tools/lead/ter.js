(()=>{const at=(p,f,r,z,h)=>{const u=p.clone().normalize(),F=f.clone().addScaledVector(u,-f.dot(u)).normalize(),X=u.clone().cross(F).normalize();return p.clone().addScaledVector(F,z).addScaledVector(X,r).addScaledVector(u,h);};
window.TNEAR=(sel)=>{const V=BOL.rst,L=PPL.L.filter(N=>N.rg&&N.rg.seat&&sel(N));return L;};
window.TVIEW=(L,d=1.7,h=.75)=>{const o=[];for(const N of L.slice(0,6)){const X=1;o.push([at(N.p,N.f,d*X,.35,h),at(N.p,N.f,0,.12,.45),N.i+' '+N.pose+' sq '+(N.sq||0).toFixed(2)+' up '+(N.up||0).toFixed(2)+' '+(N.cmd?Object.keys(N.cmd).join('/'):'')+' r'+Math.round(N.rg.seat.r||0),46]);}return o;};
return 'ter ok';})()
