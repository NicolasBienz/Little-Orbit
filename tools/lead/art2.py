from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);g=b.new_page(viewport={'width':640,'height':360});E=[]
    g.on('pageerror',lambda e:E.append(str(e)[:200]));g.on('response',lambda r:r.status>=400 and E.append(str(r.status)+' '+r.url[-60:]))
    g.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}))")
    t=time.time();g.goto('http://localhost:8831/index.html',wait_until='domcontentloaded')
    try:g.wait_for_function("window.ASSET&&(ASSET.failed||document.body.classList.contains('title')&&!document.getElementById('title').hidden)",timeout=230000);time.sleep(4)
    except Exception as e:E.append('timeout')
    print(round(time.time()-t),g.evaluate("[!!ASSET.failed,document.body.className].join()"),E[:5]);g.screenshot(path='/tmp/op/art.jpg',type='jpeg');b.close()
