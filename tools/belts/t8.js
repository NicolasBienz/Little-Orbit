(()=>{const out=[];out2.length=0;const say=s=>out.push(s);
try{CLR_();
/* pieces from old saves: turns, ramps up and down, the old raised belts */
const S=n=>(n+.5)/3,old=(t,x,y,r,o={})=>PUT(t,S(x),S(y),r,o);
old('floader',4,4,0,{res:'stone'});old('fbelt',4,5,0);old('fbelt',4,6,0);old('fturnl',4,7,0);old('fbelt',5,7,1);old('fbelt',6,7,1);old('fturnr',7,7,1);old('fbelt',7,8,0);old('fsell',7,9,0);
old('frampu',12,5.5,0);old('fbelt',12,7,0,{el:.7});old('fbelt',12,8,0,{el:.7});old('frampd',12,9.5,0);old('fbelt',12,11,0);
DONE();say(BELTS().join(' ; '));say(NODES_());say(RUN_(200));
}catch(e){out.push(e.stack)}return out.concat(out2).join('\n')})()
