"""python3 blender/atlantis/make_sea.py [name ...] [--view folder] [--shots '[[90,0,1,[0,0,.3],36],...]'] [--size 800,560] [--tex] [--dry]   makes models/far/sea_<name>.bin (all of them without names); --view: also a sheet of pictures of each"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fishparts import ALL, FISH
import importlib
for m in ('reef', 'swimmers', 'oddities', 'giants', 'squids'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py')): importlib.import_module(m)
def main(a):
    view = a[a.index('--view') + 1] if '--view' in a else None; sh = eval(a[a.index('--shots') + 1]) if '--shots' in a else None; W, H = [int(x) for x in a[a.index('--size') + 1].split(',')] if '--size' in a else (520, 360); names = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--view', '--shots', '--size'))] or list(ALL); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'far')
    for n in names:
        t = time.time(); s = ALL[n](); s.bake(); t1 = time.time(); s.save(os.path.join(out, 'sea_%s.bin' % n)) if '--dry' not in a else None; print('  %.1f s to make, %.1f s to save' % (t1 - t, time.time() - t1))
        if view: s.view(os.path.join(view, n + '.jpg'), sh or getattr(s, 'shots', None) or FISH, W=W, H=H, plain='--plain' in a); 
        if '--tex' in a: from PIL import Image; import io; im = Image.open(io.BytesIO(s.wcol)); im.save(os.path.join(view, n + '_c.png')); Image.open(io.BytesIO(s.wdet)).save(os.path.join(view, n + '_d.png'))
if __name__ == '__main__': main(sys.argv[1:])
