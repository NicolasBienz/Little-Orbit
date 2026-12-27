"""the badges side by side, large and as small as on the cards: sheet2.py <badges dir> <out.jpg>"""
import sys
from PIL import Image
N=['killer','automator','wizard','miner','explorer','manager','roleplayer','completionist'];o=Image.new('RGB',(1600,960),'#141c30')
for i,n in enumerate(N):
    p=Image.open(f'{sys.argv[1]}/ps_{n}.webp').convert('RGBA');b=p.resize((390,390),Image.LANCZOS);o.paste(b,(5+i%4*400,5+i//4*400),b);s=p.resize((80,80),Image.LANCZOS);o.paste(s,(20+i*120,840),s)
o.save(sys.argv[2],quality=92)
