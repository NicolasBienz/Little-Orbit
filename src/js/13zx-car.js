/* ---------- the car: the user's own orange Beetle, "Escarabajo" ----------
   This file: what it looks like, its measures and its moving parts. 13zy-car-drive.js: driving it. 13zy-car-cabin.js: getting in and out, him at the wheel, the view from inside, its sounds.
   Axes: metres; the origin on the ground in the middle between the axles; +z the way it drives, +y up, +x the driver's LEFT. The driver sits on the left (+x). Measures: CARM.
   carModel(look) → Group g; g.userData.car = C:
     C.set({...}) only what changes: doorL doorR hood lid 0..1 (open) · steer -1..1 (+1 full left: the front wheels turn CARM.lock, the steering wheel with them) · roll [fl,fr,rl,rr] how far each wheel has turned (radians, + forward) ·
        sus [fl,fr,rl,rr] metres a wheel stands above where it rests · gear 'n' '1' '2' '3' '4' 'r' or [x,z] -1..1 · hand 0..1 (handbrake pulled) · gas brake clutch 0..1 · wip 0..1 (the wipers' way) · lights 0 off, 1 side lights, 2 headlights ·
        stop, left, right, rev, dome, horn 0|1 · kmh · fuel 0..1
     C.P the parts (Groups, turned about their own hinge) · C.look
   The user's photo is the model: orange paint, a chrome strip down the middle of the bonnet, louvres before the windscreen, chrome bumpers with a black stripe, amber lights on the wings, black lattice wheels, black running boards, a plate from Ecuador. */
var CARM={L:3.98,F:1.90,B:-2.08,W:1.52,H:1.47,WB:2.35,lock:.60,r:.315,tw:.185,
 wheel:[[.640,1.175],[-.640,1.175],[.660,-1.175],[-.660,-1.175]],
 hip:{l:[.33,.46,-.28],r:[-.33,.46,-.28],b:[0,.47,-.98]},eye:[.33,1.17,-.16],
 sw:{p:[.33,.87,.17],ax:[0,.55,-.835],r:.20},gear:{p:[0,.34,.10],top:[0,.66,-.02]},hand:{p:[0,.36,-.12]},pedal:{clutch:[.43,.36,.60],brake:[.33,.36,.60],gas:[.20,.34,.62]},
 door:{hinge:[.71,.80,.47],back:-.46,sill:.31,top:1.36,handle:[.76,.86,-.36],max:1.15},floor:.30,
 lamp:{f:[[.53,.66,1.52],[-.53,.66,1.52]],r:[[.62,.62,-1.86],[-.62,.62,-1.86]]},pipe:[[.18,.24,-2.02],[-.18,.24,-2.02]]};
{
/* a stand-in of boxes until the real one is drawn: same axes, same parts, same C */
const mt=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.5,...o});
window.carStandIn=look=>{const g=new THREE.Group(),P={},M={o:mt(0xf26a12),k:mt(0x1a1a1c),c:mt(0xd8dde2,{metalness:.8,roughness:.2}),g:mt(0x9fc6d8,{transparent:true,opacity:.3}),s:mt(0x2a2522),l:mt(0xfff3d0),r:mt(0xb01818)};
 const box=(p,w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);p.add(q);return q;},part=(n,x,y,z,p=g)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return P[n]=q;};
 box(g,1.30,.06,3.5,0,.29,-.1,M.k);box(g,1.24,.50,.95,0,.62,1.30,M.o);box(g,1.24,.55,1.0,0,.64,-1.45,M.o);box(g,1.14,.05,1.55,0,1.44,-.45,M.o);for(const s of[-1,1]){box(g,.05,.50,.30,s*.56,1.18,-1.10,M.o);box(g,.28,.30,.75,s*.62,.55,1.18,M.o);box(g,.28,.30,.75,s*.62,.55,-1.18,M.o);box(g,.18,.03,1.5,s*.68,.29,0,M.k);}
 box(g,1.10,.40,.02,0,1.18,.44,M.g);box(g,1.0,.34,.02,0,1.18,-1.22,M.g);box(g,1.44,.09,.06,0,.46,1.86,M.c);box(g,1.44,.09,.06,0,.46,-2.04,M.c);box(g,1.16,.22,.06,0,.86,.44,M.k);
 for(const s of[-1,1]){box(g,.44,.10,.46,s*.33,.40,-.28,M.s);const b=box(g,.44,.55,.09,s*.33,.70,-.55,M.s);b.rotation.x=-.2;}box(g,1.0,.10,.42,0,.42,-.98,M.s);
 for(const[n,s]of[['doorL',1],['doorR',-1]]){const[x,y,z]=CARM.door.hinge,d=part(n,s*x,0,z);box(d,.05,.56,.92,0,.61,-.46,M.o);box(d,.04,.05,.92,0,1.36,-.46,M.o);box(d,.02,.44,.86,0,1.12,-.46,M.g);box(d,.03,.02,.12,s*.03,.86,-.82,M.c);}
 const h=part('hood',0,.98,.62);box(h,.80,.05,1.05,0,-.08,.52,M.o);const e=part('lid',0,.98,-1.42);box(e,.70,.05,.55,0,-.18,-.24,M.o).rotation.x=-.8;
 CARM.wheel.forEach(([x,z],i)=>{const st=part('st'+i,x,CARM.r,z),w=part('wh'+i,0,0,0,st),t=new THREE.Mesh(new THREE.CylinderGeometry(CARM.r,CARM.r,CARM.tw,20),M.k);t.rotation.z=Math.PI/2;w.add(t);box(w,CARM.tw+.01,.05,.40,0,0,0,M.c);});
 {const S=CARM.sw,q=part('steerAx',...S.p);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...S.ax).normalize());const w=part('steer',0,0,0,q);w.add(new THREE.Mesh(new THREE.TorusGeometry(S.r,.012,8,28),M.k));box(w,S.r*2,.02,.02,0,0,0,M.c);}
 {const q=part('gear',...CARM.gear.p);box(q,.02,.34,.02,0,.17,0,M.c);const k=part('hand',...CARM.hand.p);box(k,.02,.02,.22,0,0,-.11,M.c);for(const n in CARM.pedal){const d=part(n,...CARM.pedal[n]);box(d,.06,.08,.02,0,0,0,M.k);}}
 for(const[i,p]of CARM.lamp.f.entries())P['lf'+i]=box(g,.18,.18,.05,...p,M.l);for(const[i,p]of CARM.lamp.r.entries())P['lr'+i]=box(g,.10,.16,.05,...p,M.r);
 const C={P,look,set(o){const D=CARM.door.max;if('doorL'in o)P.doorL.rotation.y=-o.doorL*D;if('doorR'in o)P.doorR.rotation.y=o.doorR*D;if('hood'in o)P.hood.rotation.x=-o.hood*1.0;if('lid'in o)P.lid.rotation.x=o.lid*1.0;
  if('steer'in o){P.st0.rotation.y=P.st1.rotation.y=o.steer*CARM.lock;P.steer.rotation.z=o.steer*4.4;}if(o.roll)o.roll.forEach((a,i)=>P['wh'+i].rotation.x=a);if(o.sus)o.sus.forEach((y,i)=>P['st'+i].position.y=CARM.r+y);
  if('hand'in o)P.hand.rotation.x=o.hand*.45;for(const k of['gas','brake','clutch'])if(k in o)P[k].position.z=CARM.pedal[k][2]+o[k]*.05;}};
 g.userData.car=C;return g;};
}
var carModel=window.carStandIn;
/* the item: Build → House → Cars. It stands on open ground or on a lot; right click gets in (13zy-car-cabin.js) */
{const it={id:'beetle',name:'Escarabajo',cat:'home',th:'earth',price:12000,make(rec){return carModel(rec&&rec.lk||{});}};/* players get it once the real model stands in for the boxes: window.CAR_REAL, set by carModel's file */if(!DEV_BUILD&&!window.CAR_REAL)it.hide=1;ITEMS.push(it);ITEM_BY.beetle=it;RAD.beetle=1.9;
 if(!it.hide){const i=BROOMS.house.findIndex(r=>r[0]==='rockets');BROOMS.house.splice(i+1,0,['cars','Cars',['beetle']]);}}
