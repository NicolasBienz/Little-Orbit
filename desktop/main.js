/* Little Orbit as a program of its own. The page is the same as online: it is served from disk under orbit://game/, saves are files (preload.js), newer games come from GitHub (update.js), Discord shows that you play (discord.js). */
const { app, BrowserWindow, protocol, net, shell, session, ipcMain } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), { newest } = require('./update'), { discord } = require('./discord');
const TEST = process.env.ORBIT_TEST;   /* a folder: its own data, for tests */
if (TEST) app.setPath('userData', TEST);
protocol.registerSchemesAsPrivileged([{ scheme: 'orbit', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu');   /* laptops with two graphics chips: the fast one */
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit(); else {
  let win = null; app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  /* what the game's own page wants shown in Discord (discord.js looks at every word of it) */
  const SINCE = Date.now(), dc = discord(); app.on('will-quit', () => dc.end());
  ipcMain.on('discord', (e, o) => { const f = e.senderFrame; if (win && !win.isDestroyed() && e.sender === win.webContents && f && !f.parent && f.url.startsWith('orbit://game/')) dc.show(o); });
  app.whenReady().then(async () => {
    const data = app.getPath('userData'), bundled = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(__dirname, 'game'), root = path.join(data, 'game'); fs.mkdirSync(root, { recursive: true });
    const sp = new BrowserWindow({ width: 460, height: 260, frame: false, resizable: false, backgroundColor: '#12122b', show: !TEST });
    await sp.loadFile(path.join(__dirname, 'splash.html'));
    const say = (a, b) => { if (!sp.isDestroyed()) sp.webContents.executeJavaScript(`show(${+a},${+b})`).catch(() => {}); };
    const dir = path.resolve(await newest({ get: (u, o) => net.fetch(u, o), root, bundled, say })); say(0, 0);
    protocol.handle('orbit', async q => {
      const u = new URL(q.url), f = path.resolve(dir, '.' + decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
      if (u.host !== 'game' || !f.startsWith(dir + path.sep) || !fs.existsSync(f)) return new Response('', { status: 404 });
      const r = await net.fetch(pathToFileURL(f).toString()), h = new Headers(r.headers), ty = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.json': 'application/json' }[path.extname(f)];
      if (ty) h.set('Content-Type', ty); return new Response(r.body, { status: 200, headers: h });
    });
    /* the game asks for nothing but the mouse, fullscreen and the clipboard */
    const may = p => ['pointerLock', 'fullscreen', 'clipboard-sanitized-write', 'clipboard-read'].includes(p);
    session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(may(p))); session.defaultSession.setPermissionCheckHandler((w, p) => may(p));
    win = new BrowserWindow({ width: TEST ? 640 : 1280, height: TEST ? 360 : 720, show: false, backgroundColor: '#000000', autoHideMenuBar: true, title: 'Little Orbit', icon: path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: false, contextIsolation: true, nodeIntegration: false, backgroundThrottling: true, additionalArguments: ['--saves=' + path.join(data, 'saves'), '--since=' + SINCE] } });
    win.removeMenu(); win.on('page-title-updated', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (i.key === 'F12' && i.control && i.shift) win.webContents.toggleDevTools(); });
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('orbit://game/')) e.preventDefault(); });
    win.once('ready-to-show', () => { if (!TEST) { win.maximize(); win.show(); } if (!sp.isDestroyed()) sp.destroy(); });
    win.loadURL('orbit://game/');
  });
}
