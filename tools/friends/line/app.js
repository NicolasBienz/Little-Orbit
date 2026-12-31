/* An Electron like ours (window settings as in desktop/main.js) with an empty page under orbit://game and LINE in it, for electron.js. Hears lines of JSON on stdin: {i, js} runs something in the page, {i, do: 'hide'|'show'|'close'|'quit'} does it to the window; answers {i, v} */
const { app, BrowserWindow, protocol, session } = require('electron'), fs = require('fs'), path = require('path');
app.setPath('userData', process.env.UD); app.setName('LittleOrbit');
protocol.registerSchemesAsPrivileged([{ scheme: 'orbit', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const out = o => process.stdout.write('@@' + JSON.stringify(o) + '\n');
app.whenReady().then(async () => {
  protocol.handle('orbit', q => new Response(q.url.endsWith('/line.js') ? fs.readFileSync(path.join(__dirname, '../../../src/js/13zy-co-0line.js'), 'utf8') + '\nwindow.LINE=LINE;' : '<!doctype html><title>x</title><body><script type=module src=/line.js></script>', { headers: { 'Content-Type': q.url.endsWith('.js') ? 'text/javascript' : 'text/html' } }));
  const may = p => ['pointerLock', 'fullscreen', 'clipboard-sanitized-write', 'clipboard-read'].includes(p), asked = new Set(); session.defaultSession.setPermissionRequestHandler((w, p, cb) => { asked.add(p); cb(may(p)); }); session.defaultSession.setPermissionCheckHandler((w, p) => may(p));
  const w = new BrowserWindow({ show: true, width: 500, height: 300, webPreferences: { sandbox: false, contextIsolation: true, nodeIntegration: false, backgroundThrottling: true, spellcheck: false } }); w.webContents.on('console-message', e => /Security Warning/.test(e.message) || out({ say: String(e.message).slice(0, 300) })); await w.loadURL('orbit://game/'); await w.webContents.executeJavaScript('new Promise(r=>{const f=()=>window.LINE?r(1):setTimeout(f,20);f()})');
  let rest = ''; process.stdin.on('data', d => { rest += d; for (let i; (i = rest.indexOf('\n')) >= 0;) { const o = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); (async () => { let v; if (o.js) try { v = await w.webContents.executeJavaScript(o.js); } catch (e) { v = 'error ' + e; } else if (o.do === 'asked') v = [...asked]; else if (o.do === 'quit') app.quit(); else w[o.do](); out({ i: o.i, v }); })(); } });
  out({ ready: 1 });
});
app.on('window-all-closed', () => app.quit());
