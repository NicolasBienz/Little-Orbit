"""Headless screenshots of the test build (tools/test_build.py, served from /tmp/t on port 8765; setup.sh starts it).
Starts a game, optionally runs JS, then saves shots. Examples:
  python3 tools/shoot.py out.jpg                                   # the default first view
  python3 tools/shoot.py out.jpg --js "__t.TOON.cfg.model='little'" --wait 2000
  python3 tools/shoot.py out.jpg --page                            # a screenshot of the whole page (menus, HUD)
Without --page it renders the scene from --eye/--at (world coords, JSON) or, by default, from in front of the player
(--ang radians around them, --dist metres, --h look height). Prints page errors."""
import asyncio,argparse,base64,json,os
from playwright.async_api import async_playwright
ap=argparse.ArgumentParser();ap.add_argument('out');ap.add_argument('--js',default='');ap.add_argument('--wait',type=int,default=1500)
ap.add_argument('--page',action='store_true');ap.add_argument('--ang',type=float,default=0);ap.add_argument('--dist',type=float,default=3)
ap.add_argument('--h',type=float,default=.6);ap.add_argument('--fov',type=float,default=40);ap.add_argument('--w',type=int,default=1280);ap.add_argument('--hgt',type=int,default=800)
A=ap.parse_args()
async def main():
  async with async_playwright() as p:
    ar=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']
    try:b=await p.chromium.launch(args=ar)
    except Exception:b=await p.chromium.launch(executable_path=next(x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome')if os.path.exists(x)),args=ar)
    pg=await b.new_page(viewport={'width':A.w,'height':A.hgt});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error'and errs.append(m.text[:400]))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3500)
    await pg.evaluate("document.getElementById('tiPlay').click()");await pg.wait_for_timeout(1000)
    await pg.evaluate("document.getElementById('introSkip')&&document.getElementById('introSkip').click()");await pg.wait_for_timeout(2500)
    await pg.evaluate("(()=>{const T=__t;T.fp||T.enterFP();T.fp.tp=true;})()")
    if A.js:await pg.evaluate(A.js)
    await pg.wait_for_timeout(A.wait)
    if A.page:await pg.screenshot(path=A.out)
    else:
      u=await pg.evaluate(f"""(()=>{{const T=__t,av=T.avatar;av.updateMatrixWorld(true);const up=av.position.clone().normalize(),
        fw=T.fp.f.clone().addScaledVector(up,-T.fp.f.dot(up)).normalize(),rt=new T.V3().crossVectors(fw,up),hc=av.position.clone().addScaledVector(up,{A.h});
        return T.shot(hc.clone().addScaledVector(fw,Math.cos({A.ang})*{A.dist}).addScaledVector(rt,Math.sin({A.ang})*{A.dist}),hc,{A.fov})}})()""")
      open(A.out,'wb').write(base64.b64decode(u.split(',')[1]))
    print(json.dumps(errs[:8]));await b.close()
asyncio.run(main())
