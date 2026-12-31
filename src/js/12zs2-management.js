/* ---------- the Food and Management branches (profession Manager) ----------
   Food level 1..3 (fd1..fd3); Store, Restaurant, Hotel, Zoo: k2..k5 in the skill tree. The parks are decoration; the businesses (machine:1) earn
   by themselves through autoHarvest (12v), like the Factory's machines. Models: blender/machines/make_manage.py ->
   models/m_fount|picnic|stall|diner|hotel|zoo, shown by machineModel (12zs). Build menu tab 'Management' */
for(const n of['m_fount','m_picnic','m_stall','m_diner','m_hotel','m_zoo'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
  const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
/* steam curling up from (x,y,z) */
function mgSteam(g,x,y,z,n=3){const P=[];for(let i=0;i<n;i++)P.push(sp(g,skm(0xffffff,{transparent:true,opacity:.55,roughness:1}),x,y,z,.03));
  return t=>P.forEach((p,i)=>{const k=(t*.45+i/n)%1;p.position.set(x+Math.sin(k*5+i*2)*.03,y+k*.34,z);p.scale.setScalar(.018+k*.045);p.visible=k<.93;});}
const MG_ITEMS=[
  {id:'mgfount',name:'Fountain',cat:'home',th:'earth',price:250,skill:'k1',make(){const g=new THREE.Group();machineModel('m_fount',g);
    /* drops running down the arcs of water, and the jet on top */
    const m=skm(0xeafaff,{roughness:.2,emissive:0x9fe3ff,emissiveIntensity:.35}),D=[];for(let i=0;i<24;i++)D.push(sp(g,m,0,.2,0,.03));const J=[];for(let i=0;i<5;i++)J.push(sp(g,m,0,1.2,0,.03));
    g.userData.anim=t=>{D.forEach((d,i)=>{const inn=i%2,k=(t*.95+i*.413)%1,a=(i>>1)*Math.PI/4*3+(inn?0:Math.PI/8),r=inn?.30+.17*Math.sqrt(k):.52+.22*Math.sqrt(k),y=inn?.97-.43*k*k:.53-.35*k*k;d.position.set(Math.cos(a)*r,y+.03,Math.sin(a)*r);d.scale.setScalar(.018+.02*k);});
      J.forEach((d,i)=>{const k=(t*1.1+i/5)%1,a=i*2.5;d.position.set(Math.cos(a)*.14*k,1.2+1.1*k*(1-k),Math.sin(a)*.14*k);d.scale.setScalar(.03*(1-.4*k));});};return g;}},
  {id:'mgpicnic',name:'Picnic table',cat:'home',th:'earth',price:120,skill:'k1',make(){const g=new THREE.Group();machineModel('m_picnic',g);return g;}},
  {id:'mgstall',name:'Market stall',cat:'home',th:'earth',price:500,skill:'k2',machine:1,grow:30,value:6,make(){const g=new THREE.Group(),P=machineModel('m_stall',g);g.userData.anim=t=>machSpin(P.Coin,.9*Math.sin(t*1.3));return g;}},
  {id:'mgdiner',name:'Bar counter',cat:'home',th:'earth',price:900,skill:'k3',machine:1,grow:30,value:12,make(){const g=new THREE.Group(),P=machineModel('m_diner',g),s1=mgSteam(g,.56,1.12,-.06),s2=mgSteam(g,-.15,1.16,0,2);
    g.userData.anim=t=>{machGlow(P.Glow,Math.sin(t*2.6)>-.2?1.25:.7);s1(t);s2(t+.4);};return g;}},
  {id:'mghotel',name:'Hotel front desk',cat:'home',th:'earth',price:1200,skill:'k4',machine:1,grow:30,value:16,make(){const g=new THREE.Group(),P=machineModel('m_hotel',g);
    g.userData.anim=t=>{/* someone rings the bell now and then */const k=Math.max(0,1-((t%7)/.7));machSpin(P.Bell,.22*k*Math.sin(t*38));machGlow(P.Glow,1.15);};return g;}},
  {id:'mgzoo',name:'Penguin enclosure',cat:'home',th:'earth',price:1800,skill:'k5',machine:1,grow:30,value:28,make(){const g=new THREE.Group(),P=machineModel('m_zoo',g);
    /* the penguins waddle on the spot, hop now and then, and look about */
    g.userData.anim=t=>{['PenA','PenB','PenC'].forEach((n,i)=>{const X=P[n];if(!X)return;const ea=zMeal(g)/* being fed: they jump for it (13zy-zoo-herds) */,u=t+i*1.7,go=ea||Math.sin(u*.55)>-.25?1:.15,h=Math.max(ea*Math.max(0,Math.sin(u*5.2)),1-Math.abs(((u*.31)%1)-.5)*14,0);X.w.quaternion.setFromAxisAngle(_mgY,.35*Math.sin(u*.7+i));X.w.rotateZ(.13*go*Math.sin(u*5));X.w.position.copy(X.p);X.w.position.y+=.14*h+.012*go*Math.abs(Math.sin(u*5));});};return g;}}];
var _mgY=new V3(0,1,0);
for(const x of MG_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}Object.assign(RAD,{mgfount:1,mgpicnic:.95,mgstall:.95,mgdiner:1.1,mghotel:1.2,mgzoo:1.45});
/* Food (the Manager's branch): each level teaches dishes (PLATES in 12v4). Management is a branch of its own beside it; whoever has Food whole has it too, and it shares Food's free points */
/* how many dishes a level teaches: counted, new ones come in by themselves (those learned on Bolon have no Food skill) */const fdN=id=>RECIPES.filter(r=>r.sec==='food'&&r.skill===id).length;
SKILL_TREES.push({id:'food',name:'Food',col:'#ff9a5a',nodes:[
  {id:'fd1',name:'Food level 1',cost:1,items:[],icon:'cook1',desc:'You learn to cook burritos, popcorn, omelettes, garden salad, bolón mixto, pancakes, cheeseburgers and fish & chips',get got(){return`You can now cook ${fdN('fd1')} dishes: burritos, popcorn, omelettes, garden salad, bolón mixto, pancakes, cheeseburgers, fish & chips and ${fdN('fd1')-8} more`;}},
  {id:'fd2',name:'Food level 2',cost:1,items:[],icon:'cook2',desc:'You learn to cook ramen, pizza, spaghetti, fondue, pumpkin soup, kebabs and apple pie',get got(){return`You can now cook ramen, pizza, spaghetti, fondue, pumpkin soup, kebabs, apple pie and ${fdN('fd2')-7} more`;}},
  {id:'fd3',name:'Food level 3',cost:1,items:[],icon:'cook3',desc:'You learn to cook lasagna, sushi, carrot cake, ceviche, churros, banana splits and whole roasted turkey',get got(){return`You can now cook lasagna, sushi, carrot cake, ceviche, churros, banana splits, whole roasted turkey and ${fdN('fd3')-7} more`;}}]},
 {id:'manage',name:'Management',col:'#5fd08a',mix:['food'],pool:'food',nodes:[
  {id:'k2',name:'Store',cost:1,items:['mgstall'],desc:'A market stall'},
  {id:'k3',name:'Restaurant',cost:1,items:['mgdiner'],desc:'A bar counter with stools'},
  {id:'k4',name:'Hotel',cost:1,items:['mghotel'],desc:'A front desk with a room key for every guest'},
  {id:'k5',name:'Zoo',cost:1,items:['mgzoo'],desc:'A penguin enclosure'}]});
for(const T of SKILL_TREES.slice(-2)){T.nodes.forEach((n,i)=>{n.tree=T;n.prev=i?T.nodes[i-1].id:null;SKILL_BY[n.id]=n;});}
BCATS.push(['manage','Management']);BROOMS.manage=[['mgpark','Park',['mgfount','mgpicnic']],['mgbiz','Businesses',['mgstall','mgdiner','mghotel','mgzoo']]];BEMPTY.manage='Unlock Management builds in the skill tree: press K';
setTimeout(()=>{for(const x of MG_ITEMS)try{iconFor(x);}catch(e){}},0);
