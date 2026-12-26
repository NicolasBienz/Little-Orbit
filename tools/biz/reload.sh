#!/bin/sh
# a store and a hotel guest in the middle of it all, the page loaded again: label, name, workers, shelves, unmade beds and coins stay   (UP_PORT; after tools/items/lot.js and biz.js)
r="sh $(dirname "$0")/../items/r.sh"
$r eval 'BHOUSE("store",{n:4});BSTOCK(4,50);state.lots.tst.bn="Corner";commit();BSTAFF("store",{cashier:1});let i=0;while(i++<4000&&!BZV.C.L.some(N=>N.cart&&N.cart.length))BRUN(.2);saveProfile();save();try{saveNow&&saveNow();}catch(e){}window.SUM=()=>JSON.stringify([state.lots.tst&&state.lots.tst.bz,state.lots.tst&&state.lots.tst.bn,Object.values(state.items).filter(r=>SHELF[r.type]).reduce((a,r)=>a+(frOf(r.fid)?.s||[]).reduce((b,q)=>b+(q?frAll(q):0),0),0),bzSave("store").staff,bzSave("store").open,Math.round(state.credits),bzSave("store").tot]);"carrying "+BZV.C.L.filter(N=>N.cart&&N.cart.length).length+" "+SUM()'
curl -s -m 280 -X POST localhost:$UP_PORT/again; echo
