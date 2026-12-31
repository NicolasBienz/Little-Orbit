/* Little Orbit as a program of its own. The page is the same as online: it is served from disk under orbit://game/, saves are files (preload.js), newer games come from GitHub (update.js), Discord shows that you play (discord.js), window.js = windowed, borderless, fullscreen. */
const { app, BrowserWindow, protocol, net, shell, session, screen, ipcMain } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), { newest } = require('./update'), { discord } = require('./discord'), { standing } = require('./window');
const TEST = process.env.ORBIT_TEST;   /* a folder: its own data, for tests */
if (TEST) app.setPath('userData', TEST);
protocol.registerSchemesAsPrivileged([{ scheme: 'orbit', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu');   /* laptops with two graphics chips: the fast one */
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'WebRtcHideLocalIpsWithMdns');   /* playing with friends: two computers in one home find each other (13zy-co-0line) */
app.userAgentFallback = app.userAgentFallback.replace(/\s(Electron|Little-?Orbit)\/\S+/gi, '');   /* other computers needn't be told which program this is */
if (!app.requestSingleInstanceLock()) app.quit(); else {
  let win = null; app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  const SINCE = Date.now(), dc = discord(); app.on('will-quit', () => dc.end());
  app.whenReady().then(async () => {
    const data = app.getPath('userData'), bundled = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(__dirname, 'game'), root = path.join(data, 'game'); fs.mkdirSync(root, { recursive: true });
    const file = path.join(data, 'window.json'), W = standing(file, screen, TEST && !fs.existsSync(file));
    const sp = new BrowserWindow({ ...W.near({ width: 460, height: 260 }), frame: false, resizable: false, backgroundColor: '#12122b', show: !TEST });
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
    win = new BrowserWindow({ ...W.bounds, show: false, backgroundColor: '#000000', autoHideMenuBar: true, title: 'Little Orbit', icon: path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: false, contextIsolation: true, nodeIntegration: false, backgroundThrottling: true, spellcheck: false, additionalArguments: ['--saves=' + path.join(data, 'saves'), '--since=' + SINCE] } });
    win.removeMenu(); win.on('page-title-updated', e => e.preventDefault()); W.take(win, m => win.webContents.send('win', m));
    /* what the game's own page asks for, and no other: what Discord shows (discord.js looks at every word of it), and the window. 'win' answers how it stands */
    const ours = e => { const f = e.senderFrame; return !win.isDestroyed() && e.sender === win.webContents && f && !f.parent && f.url.startsWith('orbit://game/'); };
    ipcMain.on('discord', (e, o) => { if (ours(e)) dc.show(o); }); ipcMain.on('win', (e, m) => { if (ours(e)) { W.set(m); e.sender.send('win', W.mode()); } });
    win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F12' && i.control && i.shift) win.webContents.toggleDevTools(); });
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('orbit://game/')) e.preventDefault(); });
    win.once('ready-to-show', () => { W.show(); if (!sp.isDestroyed()) sp.destroy(); });
    win.loadURL('orbit://game/');
  });
}
