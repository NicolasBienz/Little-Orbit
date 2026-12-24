/* 13t3: friendship */
function pipHearts(){return Math.min(10,Math.floor((PIP.S().fr||0)/100));}
function pipHeart(n,why){const S=PIP.S();n=Math.round(n);S.fr=Math.min(1000,(S.fr||0)+n);return n;}
