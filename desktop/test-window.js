/* The window of the real app (window.js), with a page of a few lines instead of the game: windowed, borderless, fullscreen, the keys, what it remembers, screens that are gone. Prints ok or WRONG. 1 min.
     Windows:  ORBIT_TEST=C:\some\folder node test-window.js                 (APP = the built program)
     here:     ORBIT_TEST=/tmp/w xvfb-run -a -s "-screen 0 1600x900x24" sh -c "openbox & sleep 1; node test-window.js"        without a window manager (apt: openbox, xdotool) nothing can be big. SCALE=1.5 = Windows' 150 %
     node test-window.js alone      only window.js with a pretend window, a second
     PICS=folder keeps the pictures of the screen in each mode, to look at
   The keys are real ones where xdotool is, else (and with KEYS=electron) they come from Electron. */
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process'), { read, standing } = require('./window');
const data = process.env.ORBIT_TEST, file = path.join(data || '.', 'window.json'), APP = process.env.APP, S = +process.env.SCALE || 1, nap = ms => new Promise(r => setTimeout(r, ms)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, n = 2) => ['x', 'y', 'width', 'height'].every(k => Math.abs(a[k] - b[k]) <= n);
let bad = 0; const ok = (what, yes, more) => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + what + (yes ? '' : ' ' + JSON.stringify(more))); };
const LIN = process.platform === 'linux', X = LIN && process.env.KEYS !== 'electron' && spawnSync('xdotool', ['version']).status === 0;

/* screens that aren't here: the file is made to fit them */
function screens() {
  const scr = (id, x, y, w, h, bar = 48) => ({ id, bounds: { x, y, width: w, height: h }, workArea: { x, y, width: w, height: h - bar } }), A = scr(1, 0, 0, 1920, 1080), B = scr(2, 1920, -200, 2560, 1440)/* 4K at 150 % */, C = scr(3, -1280, 0, 1280, 720), T = scr(4, 0, 0, 853, 480)/* 720p at 150 % */;
  const f = (o, all = [A]) => read(typeof o === 'string' ? o : JSON.stringify(o), all, all[0]), w = { mode: 'windowed', big: 'fullscreen', max: false, x: 100, y: 50, width: 1000, height: 600 };
  const first = { mode: 'windowed', big: 'borderless', max: true, bounds: { x: 320, y: 156, width: 1280, height: 720 } };
  ok('the first time, and with nonsense in the file: maximized, in the middle', ['', '{}', 'null', '[]', '5', '{"x":1', '{"mode":"huge","big":7,"x":"1","y":null,"width":{},"height":true}', '{"x":1e99,"y":0,"width":1000,"height":600}'].every(t => same(f(t), first)), f('{}'));
  ok('as it was', same(f(w), { mode: 'windowed', big: 'fullscreen', max: false, bounds: { x: 100, y: 50, width: 1000, height: 600 } }), f(w));
  ok('on the second screen, right or left, higher or lower', same(f({ ...w, x: 3000, y: -150 }, [A, B]).bounds, { x: 3000, y: -150, width: 1000, height: 600 }) && f({ ...w, x: -1200 }, [A, B, C]).bounds.x === -1200);
  ok('that screen is gone: the middle of the first one, the size stays', same(f({ ...w, x: 3000, y: -150 }).bounds, { x: 460, y: 216, width: 1000, height: 600 }), f({ ...w, x: 3000, y: -150 }).bounds);
  ok('half outside is his choice, out of reach is not', f({ ...w, x: 1700 }).bounds.x === 1700 && f({ ...w, x: -800 }).bounds.x === -800 && [{ x: 1850 }, { x: -950 }, { y: 1020 }, { y: -60 }].every(o => { const b = f({ ...w, ...o }).bounds; return b.x === 460 && b.y === 216; }));
  ok('never bigger than the screen, never tiny', same(f({ ...w, x: 0, y: 0, width: 5000, height: 3000 }).bounds, { x: 0, y: 0, width: 1920, height: 1032 }) && same(f({ ...w, width: 3, height: 3 }).bounds, { x: 480, y: 246, width: 960, height: 540 }) && same(f({ ...w, x: 0, y: 0 }, [T]).bounds, { x: 0, y: 0, width: 853, height: 432 }));
  ok('F11 goes to the big one he had', f({ mode: 'fullscreen' }).big === 'fullscreen' && f({ mode: 'windowed', big: 'fullscreen' }).big === 'fullscreen' && f({ mode: 'borderless', big: 'fullscreen' }).big === 'borderless');
}

/* a window that only keeps count, as Windows does it: everything at once, and setMinimumSize puts the frame back on (Chromium: SizeConstraintsChanged). Two screens; moved = Windows key + Shift + arrow */
function pretend() {
  const scr = (id, x) => ({ id, bounds: { x, y: 0, width: 1920, height: 1080 }, workArea: { x, y: 0, width: 1920, height: 1032 } }), all = [scr(1, 0), scr(2, 1920)], at = b => all.find(d => b.x + b.width / 2 >= d.bounds.x && b.x + b.width / 2 < d.bounds.x + 1920) || all[0], L = {}, said = [], f = path.join(require('os').tmpdir(), 'orbit-window-' + process.pid + '.json');
  const win = { full: false, max: false, b: null, frame: true, log: [], isDestroyed: () => false, isMinimized: () => false, isFullScreen: () => win.full, isMaximized: () => win.max && !win.full, isFocused: () => true, isEnabled: () => true,
    getBounds: () => win.full ? win.big : win.max ? at(win.b).workArea : win.b, getNormalBounds: () => win.full ? win.big : win.b, setBounds: b => { win.log.push('bounds'); win.b = { ...b }; go('move'); }, setMinimumSize: () => { win.log.push('least'); if (win.full) win.frame = 'on a big window'; }, show: () => {},
    setFullScreen: y => { win.log.push(y ? 'big' : 'small'); if (y && !win.full) win.big = at(win.b).bounds; win.full = y; go('resize'); }, maximize: () => { win.log.push('max'); win.max = true; go('maximize'); }, unmaximize: () => { win.log.push('unmax'); win.max = false; go('unmaximize'); }, on: (e, g) => (L[e] ||= []).push(g), webContents: { on: (e, g) => (L[e] ||= []).push(g) } }, go = (e, ...a) => (L[e] || []).forEach(g => g(...a));
  const press = (key, more) => { let stop = false; go('before-input-event', { preventDefault: () => { stop = true; } }, { type: 'keyDown', key, ...more }); return stop; }, kept = () => JSON.parse(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, '{"max":true,"x":100,"y":80,"width":1000,"height":600}'); const W = standing(f, { getAllDisplays: () => all, getPrimaryDisplay: () => all[0], getDisplayMatching: at }, false); win.b = W.bounds; W.take(win, m => said.push(m)); W.show();
  ok('as Windows does it: starts maximized', win.max && !win.full && W.mode() === 'windowed'); win.log.length = 0; ok('F11: nothing but one call, borderless the first time', press('F11') && win.full && W.mode() === 'borderless' && same(win.log.filter(x => x !== 'least'), ['big']), win.log);
  win.log.length = 0; W.set('fullscreen'); ok('borderless to fullscreen: the window isn’t touched', same(win.log, []) && W.mode() === 'fullscreen'); press('F11', { isAutoRepeat: true }); ok('F11 held down: once', win.full);
  for (const m of ['huge', null, undefined, 5, ['windowed'], '__proto__']) W.set(m); ok('nothing else is a mode', win.full && W.mode() === 'fullscreen' && kept().mode === 'fullscreen', kept());
  press('F11'); ok('back: maximized, nothing moved', win.max && !win.full && !win.log.includes('bounds') && same(win.b, { x: 100, y: 80, width: 1000, height: 600 }), [win.log, win.b]); ok('AltGr + Enter, Enter: not for the window', !press('Enter', { alt: true, control: true }) && !press('Enter') && !win.full && press('Enter', { alt: true }) && win.full);
  win.big = all[1].bounds; go('move'); go('close'); ok('moved to the other screen while big: there next time', kept().mode === 'fullscreen' && kept().max && kept().x === 1920 + 460, kept()); W.set('windowed'); ok('… and there when it gets small, maximized', win.max && !win.full && at(win.b) === all[1], win.b);
  win.unmaximize(); win.setBounds({ x: 2000, y: 50, width: 1100, height: 700 }); W.set('borderless'); W.set('windowed'); ok('not maximized: exactly where it was', !win.max && same(win.b, { x: 2000, y: 50, width: 1100, height: 700 }), win.b); ok('never a frame on a big window', win.frame === true, win.frame); ok('the page hears of each change, once', same(said, ['borderless', 'fullscreen', 'windowed', 'fullscreen', 'windowed', 'borderless', 'windowed']), said);
  fs.rmSync(f, { force: true });
}

async function real() {
  const { _electron } = require('playwright'); if (!data) throw new Error('ORBIT_TEST = a folder for the test'); fs.rmSync(data, { recursive: true, force: true });
  const dir = path.join(data, 'game', 'aaaaaaaaaaaa'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(data, 'game', 'current'), 'aaaaaaaaaaaa'); fs.writeFileSync(path.join(dir, 'files.json'), JSON.stringify({ commit: 'x', date: Date.now() + 1e11, files: { 'index.html': 'x' } }));
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><title>x</title><body style="margin:0;height:100vh;background:#245"><canvas id="c" width="400" height="300"></canvas><select id="s"><option>a<option>b</select><script>
    window.N=0;window.K=[];window.M=[];orbitApp.onWin(m=>M.push(m));orbitApp.win();addEventListener('keydown',e=>K.push(e.code));setInterval(()=>N++,50);document.querySelector('#c').onclick=e=>e.target.requestPointerLock();</script>`);
  let app, w; const kept = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return {}; } };
  const ev = async (f, a) => { for (let n = 0; ; n++) try { return await app.evaluate(f, a); } catch (e) { if (n > 3 || !/garbage collected/.test(e.message)) throw e; await nap(100); } };   /* Playwright loses an answer now and then */
  const open = async o => {
    fs.writeFileSync(file, typeof o === 'string' ? o : JSON.stringify(o));
    app = await _electron.launch({ executablePath: APP || require('electron'), args: [...(APP ? [] : [__dirname]), '--no-sandbox', ...(S > 1 ? ['--force-device-scale-factor=' + S] : [])], env: { ...process.env }, timeout: 60000 });
    /* what it looked like in the moment it appeared */
    await ev(({ app, BrowserWindow }) => { if (globalThis.SEEN) return; const all = globalThis.SEEN = [], see = x => { if (x.isVisible()) all.push('late'); x.on('show', () => all.push([x.isFullScreen(), x.isMaximized(), x.getBounds()])); }; BrowserWindow.getAllWindows().forEach(see); app.on('browser-window-created', (e, x) => see(x)); });
    for (let i = 0; i < 100 && !(w = app.windows().find(x => x.url().startsWith('orbit:'))); i++) await nap(100); if (!w) throw new Error('no window'); await w.waitForFunction(() => window.M && M.length); await till(s => s.shown);
  };
  const state = async () => { const s = await look(); if (LIN && s.full) s.min = /_HIDDEN/.test(spawnSync('xprop', ['-id', String(s.id), '_NET_WM_STATE'], { encoding: 'utf8' }).stdout);   /* X11: Electron itself doesn't know it of a big one */ return s; };
  const look = () => ev(({ BrowserWindow, screen }) => { const x = BrowserWindow.getAllWindows().find(q => q.webContents.getURL().startsWith('orbit:')), b = x.getBounds(), d = screen.getDisplayMatching(b); return { id: x.getNativeWindowHandle().readUInt32LE(0), shown: x.isVisible(), full: x.isFullScreen(), max: x.isMaximized(), min: x.isMinimized(), focus: x.isFocused(), b, nb: x.getNormalBounds(), least: x.getMinimumSize(), scr: d.bounds, area: d.workArea, seen: globalThis.SEEN }; });
  const till = async f => { let s; for (let i = 0; i < 60; i++) { s = await state(); if (f(s)) return s; await nap(100); } return { ...s, not: true }; };
  const act = (f, a) => ev(({ BrowserWindow }, [t, a]) => new Function('win', 'BrowserWindow', 'a', t)(BrowserWindow.getAllWindows().find(q => q.webContents.getURL().startsWith('orbit:')), BrowserWindow, a), [f, a]);
  const key = async (k, mod) => { if (X) spawnSync('xdotool', ['key', (mod ? mod + '+' : '') + (k === 'Enter' ? 'Return' : k)]); else await act(`for(const type of['keyDown','keyUp'])win.webContents.sendInputEvent({type,keyCode:a[0],modifiers:a[1]})`, [k, mod ? [mod] : []]); await nap(500); };
  const says = () => w.evaluate(() => M.at(-1)), covers = s => s.full && near(s.b, s.scr);
  /* a picture of the screen he plays on, as anybody would see it: how much of its four edges, in %, has the colour of the page. A title bar or a taskbar hasn't. null = this computer gives no picture */
  const picture = () => ev(async ({ BrowserWindow, desktopCapturer, screen }) => {
    const x = BrowserWindow.getAllWindows().find(q => q.webContents.getURL().startsWith('orbit:')), d = screen.getDisplayMatching(x.getBounds()), k = d.scaleFactor;
    const L = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(d.size.width * k), height: Math.round(d.size.height * k) } }).catch(() => []), g = (L.find(q => q.display_id === String(d.id)) || {}).thumbnail; if (!g || g.isEmpty()) return null;
    const { width, height } = g.getSize(), b = g.toBitmap(), mine = (x, y) => { const i = (y * width + x) * 4; return Math.abs(b[i] - 0x55) + Math.abs(b[i + 1] - 0x44) + Math.abs(b[i + 2] - 0x22) < 12; }, part = (n, f) => { let c = 0; for (let i = 0; i < n; i++) c += f(i); return Math.floor(c / n * 100); };
    return { top: part(width, i => mine(i, 0)), bottom: part(width, i => mine(i, height - 1)), left: part(height, i => mine(0, i)), right: part(height, i => mine(width - 1, i)), bar: d.workArea.y + d.workArea.height < d.bounds.y + d.bounds.height, png: g.toPNG().toString('base64') }; });
  let nPic = 0; const seen = async (what, big) => { const good = r => big ? Math.min(r.top, r.bottom, r.left, r.right) >= 99 : r.top < 50 && (!r.bar || r.bottom < 50); let r; for (let i = 0; i < 12 && (r = await picture()) && !good(r); i++) await nap(400);
    if (!r) return console.log('      (no picture of the screen to be had here)'); const png = r.png; delete r.png; if (process.env.PICS) { fs.mkdirSync(process.env.PICS, { recursive: true }); fs.writeFileSync(path.join(process.env.PICS, `${++nPic}-${what.replace(/\W+/g, '-')}.png`), Buffer.from(png, 'base64')); }
    ok(`a picture of the screen, ${what}: ` + (big ? 'the page from edge to edge, nothing else' : 'the title bar is there' + (r.bar ? ', the taskbar too' : '')), good(r), r); };

  await open('{}'); let s = await till(s => s.max);
  ok('the first start: maximized, a frame, the taskbar stays', s.max && !s.full && await says() === 'windowed', s); ok('least size 960 x 540', same(s.least, [Math.min(960, s.area.width), Math.min(540, s.area.height)]), s.least);
  if (!s.focus) await act('win.focus()'); const can = (await till(s => s.focus)).focus; if (!can) console.log('      (this computer gives the window no focus: keys and going to another program can’t be looked at)');
  const n0 = await w.evaluate(() => N); await seen('windowed', false);
  await w.evaluate(() => orbitApp.win('borderless')); s = await till(covers); ok('borderless from the page: the whole screen', covers(s), s); ok('… kept at once, and the page is told', kept().mode === 'borderless' && await says() === 'borderless', [kept(), await says()]);
  if (can) await seen('borderless', true);
  await w.evaluate(() => orbitApp.win('fullscreen')); await nap(400); s = await state(); ok('fullscreen: too', covers(s) && kept().mode === 'fullscreen' && await says() === 'fullscreen', s);
  for (const m of ['huge', null, 5, ['windowed'], { toString: () => 'windowed' }, '__proto__']) await w.evaluate(m => { try { orbitApp.win(m); } catch (e) {} }, m).catch(() => {}); await nap(300); ok('nothing else is a mode', covers(await state()) && await says() === 'fullscreen');
  await act('win.webContents.focus()'); await w.click('#c'); await nap(400); const lock = await w.evaluate(() => !!document.pointerLockElement); await key('Escape'); const free = await w.evaluate(() => !document.pointerLockElement); await key('Escape'); s = await state();
  ok('Esc: gives the mouse back' + (lock ? '' : ' (it was never held here)') + ', never ends fullscreen, reaches the page', free && covers(s) && await says() === 'fullscreen' && (!can || await w.evaluate(() => K.includes('Escape'))), [lock, free, s, await w.evaluate(() => K)]);
  if (can || !X) {
    await key('F11'); s = await till(s => s.max); ok('F11: the window, maximized again', s.max && !s.full && await says() === 'windowed', s); await seen('windowed again', false); await key('F11'); s = await till(covers); ok('F11: the big one he had last', covers(s) && await says() === 'fullscreen', s); if (can) await seen('fullscreen', true);
    await key('Enter', 'alt'); s = await till(s => !s.full); ok('Alt + Enter: the window', !s.full && await says() === 'windowed', s); await key('Enter', 'alt'); s = await till(covers); ok('Alt + Enter: big again', covers(s) && await says() === 'fullscreen', s);
    ok('the page never sees those keys', await w.evaluate(() => !K.some(k => /F11|Enter/.test(k))), await w.evaluate(() => K)); await key('Enter'); ok('… Enter alone it does', await w.evaluate(() => K.includes('Enter')));
  }
  if (can) {
    /* another program: here another window that takes the focus */
    const away = async () => { await act('if(globalThis.O)O.destroy();globalThis.O=new BrowserWindow({width:300,height:200,x:20,y:20});O.focus()'); await till(s => !s.focus); await nap(900); return state(); }, back = async () => { await act('O.destroy();O=null;win.isMinimized()?win.restore():0;win.focus()'); return till(s => s.focus && !s.min); };
    s = await away(); ok('fullscreen, he goes to another program: it makes way', s.min, s); s = await back(); await nap(300); s = await state(); ok('… and comes back big', covers(s) && await says() === 'fullscreen', s); await seen('fullscreen after minimizing', true);
    if (X) { await act('win.focus()'); spawnSync('xdotool', ['key', 'super']); s = await away(); ok('… but not after the Windows key (a picture of the screen)', !s.min && s.full, s); await back(); await nap(1600); }
    await w.evaluate(() => orbitApp.win('borderless')); await nap(300); s = await away(); ok('borderless: it stays where it is', !s.min && s.full && s.shown, s); await back();
    /* the list of a <select> must not count as another program */await w.evaluate(() => orbitApp.win('fullscreen')); await w.click('#s'); await nap(900); s = await state(); ok('fullscreen: an opened list in the settings is no other program', !s.min && covers(s), s); await key('Escape'); await nap(200);
  }
  ok('the page was never loaded again', await w.evaluate(n => N > n + 20, n0));
  await w.evaluate(() => orbitApp.win('windowed')); await till(s => s.max); await act('win.unmaximize()'); await till(s => !s.max && !s.full); await nap(300); await act('win.setBounds(a)', { x: 20, y: 30, width: 980, height: 560 });   /* fits on a screen of 1024 x 768 too, as GitHub's Windows has it */ await nap(500); const put = (await state()).b; await app.close();
  ok('closed: size and place are written down', near(kept(), put) && kept().max === false && kept().mode === 'windowed' && kept().big === 'fullscreen', [kept(), put]);

  let b = kept(); for (let i = 0; i < 3; i++) { await open(b); await nap(500); s = await state(); await app.close(); b = kept(); } ok('three more starts: there again, not a pixel off', near(s.b, put, 0) && !s.max && !s.full && near(b, put, 0), [s.b, put, b]);
  await open({ ...b, mode: 'borderless', max: true }); s = await till(covers); ok('starts borderless, and was so when it appeared', covers(s) && await says() === 'borderless' && s.seen.some(x => x[0] && near(x[2], s.scr)) && !s.seen.some(x => x !== 'late' && !x[0] && x[2].width > 460), s);
  await w.evaluate(() => orbitApp.win('windowed')); s = await till(s => s.max); ok('… behind it the maximized window', s.max && !s.full, s); await act('win.unmaximize()'); s = await till(s => !s.max); await nap(300); s = await state(); ok('… and behind that the size he had', near(s.b, put), [s.b, put]); await app.close();
  await open({ mode: 'windowed', max: false, x: 9000, y: 9000, width: 1000, height: 600 }); s = await state(); ok('its screen is gone: where he can see it', s.b.x >= s.area.x && s.b.y >= s.area.y && s.b.x + s.b.width <= s.area.x + s.area.width && s.b.y + s.b.height <= s.area.y + s.area.height, s); await app.close();
  await open('{"mode":'); s = await till(s => s.max); ok('a broken file: as the first time', s.max && !s.full, s); const all = await ev(({ screen }) => screen.getAllDisplays().map(d => d.bounds)); await app.close();
  if (all.length < 2) return console.log('      (one screen here: nothing seen of a second one)');
  const B = all.at(-1), on2 = { mode: 'windowed', big: 'borderless', max: false, x: B.x + 60, y: B.y + 60, width: 1000, height: 600 }; await open(on2); await w.evaluate(() => orbitApp.win('borderless')); s = await till(covers); ok('second screen: big there, and only there', covers(s) && near(s.b, B), s); await seen('second screen', true);
  await act('globalThis.O=new BrowserWindow({width:300,height:200,x:a.x+40,y:a.y+40});O.focus()', all[0]); await till(s => !s.focus); await nap(900); s = await state(); ok('borderless: he clicks on the first screen, it stays', !s.min && near(s.b, B), s); await act('O.destroy();win.focus()'); await app.close();
  ok('… and is there the next time', kept().mode === 'borderless' && kept().x >= B.x, kept()); await open(kept()); s = await till(covers); ok('… at once', near(s.b, B), s); await w.evaluate(() => orbitApp.win('windowed')); await nap(800); s = await state(); ok('… and small again where it was', near(s.b, on2), s.b); await app.close();
}
process.on('unhandledRejection', e => { console.log('WRONG thrown', e && e.stack || e); process.exit(1); });
(async () => { screens(); pretend(); if (process.argv[2] !== 'alone') await real(); console.log(bad ? `WRONG: ${bad}` : 'all ok'); process.exit(bad ? 1 : 0); })();
