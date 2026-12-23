/* FGO(x,z,{tp,look}): stand in his nest's metres, looking at a point there; FSH(cols,rows,w,h) sheets of the player's own view */
(()=>{window.NN=a=>drgN(a[0],a[2],a[1]);window.FGO=(x,z,o={})=>{const u=drgN(x,z).normalize();fp.p.copy(u);fp.y=magH(u)+.02;fp.vy=0;if(fp.up)fp.up=u.clone();lastP.copy(u);const l=NN(o.look||[0,.8,0]);fp.f.copy(l).addScaledVector(u,-l.dot(u)).normalize();const d=l.clone().sub(u.clone().multiplyScalar(MAG_R+fp.y+1.5));fp.pitch=Math.asin(d.normalize().dot(u));fp.tp=!!o.tp;MAG.calm=1;};
window.PAGE=(name)=>{const{w,h}=__S;OWN(name);};return 'fgo';})()
