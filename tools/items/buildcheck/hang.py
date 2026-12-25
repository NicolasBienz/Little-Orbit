import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bm2 import *
reset(0,2.2);place('lights','clight',(5,4,0));print(S()['toast'])
c=js("BMS.card('lights','item:clight')");hand(['click',c[0],c[1]],['step',4]);a=js('BMS.out(5,13)');hand(['move',a[0]+6,a[1]+6],['step',3],['move',*a],['step',3],['click',*a],['step',2],['key','Escape']);print('outside',S()['toast'])
print('plgrass',up('gardenplants','plgrass',False));ev("setView('up');1");print('plherb',up('houseplants','plherb',True))
