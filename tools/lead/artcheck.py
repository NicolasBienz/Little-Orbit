#!/usr/bin/env python3
"""The online copy (dist-artifact) in a real browser: does it start, and does it hand out every model, picture and sound exactly as it lies in the repo?
   A model may be packed differently (build.py: bare): then what the game makes of it is compared, point by point: shapes, names, places, materials, pictures, bones, movements.
   A small picture comes out of an animated .webp (build.py: film) without its colour profile: then its data and its pixels are compared.
   python3 build.py --artifact && python3 tools/lead/artcheck.py [picture.png]        prints the errors, the time to the title and any file that differs"""
import functools,hashlib,http.server,json,re,sys,threading,time,os
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
CHROME='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=here));threading.Thread(target=srv.serve_forever,daemon=True).start()
want=json.loads(re.search(r'const LIST=(\{.*?\}),SIZE',open(here+'/index.html',encoding='utf-8').read()).group(1))
files={k:v[0] for k,v in want.items()};want={k:hashlib.sha256(open(os.path.join(here,v[0]),'rb').read()).hexdigest() for k,v in want.items()}
SHAPES='''async L=>{const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js'),THREE=T;%s
const nums=a=>a.isInterleavedBufferAttribute||a.array.length!==a.count*a.itemSize?Array.from({length:a.count*a.itemSize},(_,i)=>a[['getX','getY','getZ','getW'][i%%a.itemSize]](i/a.itemSize|0)):a.array;
const read=async b=>{const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);const G=await new Promise((ok,no)=>l.parse(b,'',ok,no)),o=[],put=(n,v)=>o.push([n,v]);
 G.scene.traverse(q=>{const n=q.name||q.type;put(n+' node',[q.type,q.name,q.children.length,q.matrix.elements.join(),JSON.stringify(q.userData)].join('|'));if(q.isMesh){const g=floatGeo(q.geometry);g.computeVertexNormals();for(const k of Object.keys(g.attributes).sort())put(n+' '+k+' '+g.attributes[k].itemSize+g.attributes[k].normalized,nums(g.attributes[k]));if(g.index)put(n+' index '+g.index.array.constructor.name,g.index.array);
  for(const m of[q.material].flat())put(n+' material',[m.type,m.name,m.flatShading,m.vertexColors,m.side,m.transparent,m.alphaTest,m.roughness,m.metalness,m.color&&m.color.getHexString(),!!m.map,!!m.normalMap].join());if(q.skeleton){put(n+' bones',q.skeleton.bones.map(b=>b.name).join());q.skeleton.boneInverses.forEach((m,i)=>put(n+' bone '+i,m.elements));}}});
 for(const a of G.animations)for(const t of a.tracks){put(a.name+t.name+' times',t.times);put(a.name+t.name+' values',t.values);}
 for(const i of G.parser.json.images||[])if(i.bufferView!=null)put('picture',new Uint8Array(await G.parser.getDependency('bufferView',i.bufferView)));return o;};
const bad=[];for(const[k,u]of L){try{const A=await read(await(await fetch(u)).arrayBuffer()),B=await read(await ASSET.load(k));ASSET.free(k);if(A.length!==B.length){bad.push(k+': parts '+A.length+' '+B.length);continue;}
 for(let i=0;i<A.length;i++){const[n,a]=A[i],[m,b]=B[i];let ok=n===m&&a.length===b.length;if(ok)if(typeof a==='string')ok=a===b;else for(let j=0;j<a.length;j++)if(!Object.is(a[j],b[j])){ok=false;break;}if(!ok){bad.push(k+': '+n+' / '+m);break;}}}catch(e){bad.push(k+': '+e.stack.slice(0,400));}}return bad;}'''
# a picture that lost its colour profile (they are all sRGB): the drawing's data must be the same byte for byte, and so must every pixel the browser makes of it
PICS='''async L=>{const bad=[],parts=b=>{const v=new DataView(b),o=[];for(let i=12;i+8<=b.byteLength;){const n=v.getUint32(i+4,true),t=String.fromCharCode(...new Uint8Array(b,i,4));if(t!=='ICCP'&&t!=='VP8X')o.push([t,...new Uint8Array(b,i+8,n)].join());i+=8+n+(n&1);}return o.join('|');},
px=async b=>{const m=await createImageBitmap(new Blob([b],{type:'image/webp'})),c=new OffscreenCanvas(m.width,m.height).getContext('2d');c.drawImage(m,0,0);return[m.width,m.height,c.getImageData(0,0,m.width,m.height).data];};
for(const[k,u]of L){try{const a=await(await fetch(u)).arrayBuffer(),b=await ASSET.load(k);ASSET.free(k);if(parts(a)!==parts(b)){bad.push(k+': other data');continue;}const[w,h,p]=await px(a),[x,y,q]=await px(b);if(w!==x||h!==y||p.some((n,i)=>n!==q[i]))bad.push(k+': other pixels');}catch(e){bad.push(k+': '+e.message);}}return bad;}'''
with sync_playwright() as P:
    b=P.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360});err=[];bad=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and 'favicon' not in str(m.location.get('url')) and err.append(m.text[:300]+' '+str(m.location.get('url'))));pg.on('response',lambda r:r.status>=400 and bad.append(r.url))
    pg.add_init_script("{const f=requestAnimationFrame;window.requestAnimationFrame=g=>setTimeout(()=>f(g),400);}")
    t=time.time();pg.goto(f'http://127.0.0.1:{srv.server_port}/dist-artifact/index.html');pg.wait_for_function("!document.getElementById('boot')",timeout=240000);print('started after %.0f s'%(time.time()-t))
    pg.wait_for_function("!document.getElementById('title').hidden",timeout=240000);print('title after %.0f s'%(time.time()-t))
    if sys.argv[1:]:time.sleep(8);pg.screenshot(path=sys.argv[1],timeout=120000)
    b.close()
    # the files by themselves: the loader on an empty page
    b=P.chromium.launch(executable_path=CHROME);pg=b.new_page();page=open(here+'/dist-artifact/index.html',encoding='utf-8').read();i=page.index('window.ASSET=');u=f'http://127.0.0.1:{srv.server_port}/dist-artifact/empty.html';blank=lambda r:r.fulfill(content_type='text/html',body=re.search(r'<script type="importmap">.*?</script>',page).group(0));pg.route(u,blank);pg.goto(u)
    code=page[i:page.index('})();',page.index('fail(e){',i))+5];pg.evaluate(code)
    got=pg.evaluate("""async K=>{const o={};for(const k of K){try{const h=await crypto.subtle.digest('SHA-256',await ASSET.load(k));ASSET.free(k);o[k]=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){o[k]=e.message;}}return o;}""",list(want))
    shapes=[k for k in want if got[k]!=want[k] and files[k].endswith('.glb')];lib=re.search(r'function floatGeo\(.*?\n.*?return g;\}',open(here+'/src/js/02-models.js',encoding='utf-8').read(),re.S).group(0)
    pg=b.new_page();pg.route(u,blank);pg.goto(u);pg.evaluate(code)   # a new page: a pack forgets what was read from it
    err+=pg.evaluate(SHAPES%lib,[[k,'/'+files[k]] for k in shapes]);print(len(shapes),'models packed differently, compared as the game reads them')
    pics=[k for k in want if got[k]!=want[k] and files[k].endswith('.webp')];pg=b.new_page();pg.route(u,blank);pg.goto(u);pg.evaluate(code);err+=pg.evaluate(PICS,[[k,'/'+files[k]] for k in pics]);print(len(pics),'pictures without their colour profile, compared by data and by pixels')
    b.close()
diff=[k+' '+got[k][:80] for k in want if got[k]!=want[k] and k not in shapes and k not in pics]
print(len(want),'files compared, different:',len(diff),diff[:10]);print('not found:',sorted(set(bad))[:10]);print('errors:',err[:10]);sys.exit(bool(diff or err or bad))
